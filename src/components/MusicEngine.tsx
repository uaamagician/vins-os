"use client";

import { useEffect } from "react";
import { TRACKS, lofi, useMusic } from "@/lib/music";
import { useDesktopStore } from "@/lib/store";

// Keep music playing when the player window closes.
export default function MusicEngine() {
  const current = useMusic((state) => state.current);
  const playing = useMusic((state) => state.playing);
  const volume = useMusic((state) => state.volume);
  const track = TRACKS.find((item) => item.id === current);

  useEffect(() => {
    if (!playing || !track?.spec) return;
    lofi.start(track.spec);
    const timer = setInterval(() => useMusic.getState().tick(0.25), 250);
    return () => {
      clearInterval(timer);
      lofi.stop();
    };
  }, [track, playing]);

  useEffect(() => {
    lofi.setVolume(volume);
  }, [volume]);

  // A stable element lets the store subscription call play() in the original
  // click or key event, which browsers with stricter media policies require.
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    let activeTrack: (typeof TRACKS)[number] | undefined;
    let attempt = 0;
    let pendingSeek: number | undefined;

    function reportError() {
      if (!activeTrack || !useMusic.getState().playing) return;
      useMusic.setState({ playing: false });
      useDesktopStore.getState().pushToast("音樂無法播放，請重新點選歌曲。", "warn");
    }

    function play() {
      const request = ++attempt;
      void audio.play().catch((error: DOMException) => {
        if (request === attempt && error.name !== "AbortError") reportError();
      });
    }

    function seek(seconds: number) {
      if (audio.readyState === 0) {
        pendingSeek = seconds;
      } else {
        audio.currentTime = Math.min(seconds, audio.duration);
      }
    }

    audio.addEventListener("loadedmetadata", () => {
      if (pendingSeek === undefined) return;
      seek(pendingSeek);
      pendingSeek = undefined;
    });
    audio.addEventListener("timeupdate", () => {
      if (activeTrack && pendingSeek === undefined) {
        useMusic.setState({ pos: Math.min(audio.currentTime, activeTrack.len) });
      }
    });
    audio.addEventListener("ended", () => {
      const finished = activeTrack;
      if (!finished) return;
      useMusic.getState().finishTrack();
      if (activeTrack === finished && useMusic.getState().playing) play();
    });
    audio.addEventListener("error", reportError);

    function sync(state: ReturnType<typeof useMusic.getState>, previous?: ReturnType<typeof useMusic.getState>) {
      const changed = !previous || state.current !== previous.current;
      if (changed) {
        ++attempt;
        audio.pause();
        pendingSeek = undefined;
        const selected = TRACKS.find((item) => item.id === state.current);
        activeTrack = selected?.audio ? selected : undefined;
        if (activeTrack?.audio) {
          audio.src = activeTrack.audio;
          if (state.pos > 0) seek(state.pos);
        } else if (audio.hasAttribute("src")) {
          audio.removeAttribute("src");
          audio.load();
        }
      }
      if (!activeTrack) return;
      audio.volume = state.volume;
      if (!changed && state.pos !== previous?.pos && state.pos !== Math.min(audio.currentTime, activeTrack.len)) {
        seek(state.pos);
      }
      if (changed || state.playing !== previous?.playing) {
        if (state.playing) play();
        else {
          ++attempt;
          audio.pause();
        }
      }
    }

    const unsubscribe = useMusic.subscribe(sync);
    sync(useMusic.getState());
    return () => {
      ++attempt;
      unsubscribe();
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, []);

  return null;
}
