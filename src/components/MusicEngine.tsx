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

  useEffect(() => {
    if (!track?.audio) return;

    const audio = new Audio(track.audio);
    let disposed = false;
    const isCurrent = () => !disposed && useMusic.getState().current === track.id;

    function reportError() {
      if (!isCurrent() || !useMusic.getState().playing) return;
      useMusic.setState({ playing: false });
      useDesktopStore.getState().pushToast("音樂暫時無法播放，請再試一次。", "warn");
    }

    function setPlayback(shouldPlay: boolean) {
      if (shouldPlay) {
        void audio.play().catch((error: DOMException) => {
          if (error.name !== "AbortError") reportError();
        });
      } else {
        audio.pause();
      }
    }

    audio.addEventListener("timeupdate", () => {
      if (isCurrent()) useMusic.setState({ pos: Math.min(audio.currentTime, track.len) });
    });
    audio.addEventListener("ended", () => {
      if (!isCurrent()) return;
      useMusic.getState().finishTrack();
      if (isCurrent() && useMusic.getState().playing) setPlayback(true);
    });
    audio.addEventListener("error", reportError);

    const unsubscribe = useMusic.subscribe((state, previous) => {
      if (!isCurrent()) {
        audio.pause();
        return;
      }
      if (state.volume !== previous.volume) audio.volume = state.volume;
      if (state.pos !== previous.pos && state.pos !== Math.min(audio.currentTime, track.len)) {
        audio.currentTime = state.pos;
      }
      if (state.playing !== previous.playing) setPlayback(state.playing);
    });

    const state = useMusic.getState();
    audio.volume = state.volume;
    audio.currentTime = state.pos;
    setPlayback(state.playing);

    return () => {
      disposed = true;
      unsubscribe();
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [track]);

  return null;
}
