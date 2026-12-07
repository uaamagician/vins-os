"use client";

import { useEffect } from "react";
import { TRACKS, lofi, useMusic } from "@/lib/music";
import { useDesktopStore } from "@/lib/store";

// Keep music playing when the player window closes.
export default function MusicEngine() {
  // Both audio engines start from the same user event that changes the store.
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    let activeTrack: (typeof TRACKS)[number] | undefined;
    let attempt = 0;
    let pendingSeek: number | undefined;
    let synthTimer: ReturnType<typeof setInterval> | undefined;
    let lastObservedAt = Date.now();

    function stopSynth() {
      if (synthTimer !== undefined) clearInterval(synthTimer);
      synthTimer = undefined;
      lofi.stop();
    }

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
      lastObservedAt = Date.now();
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
      const playbackChanged = changed || state.playing !== previous?.playing;
      const selected = TRACKS.find((item) => item.id === state.current);
      if (state.volume !== previous?.volume) lofi.setVolume(state.volume);

      if (playbackChanged) {
        stopSynth();
        if (state.playing && selected?.spec) {
          const current = selected.id;
          void lofi.start(selected.spec).catch(() => {
            const latest = useMusic.getState();
            if (!latest.playing || latest.current !== current) return;
            useMusic.setState({ playing: false });
            useDesktopStore.getState().pushToast("Lofi 音訊無法啟動，請重新點選歌曲。", "warn");
          });
          synthTimer = setInterval(() => useMusic.getState().tick(0.25), 250);
        }
      }
      if (changed) {
        ++attempt;
        audio.pause();
        pendingSeek = undefined;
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
      if (playbackChanged) {
        if (state.playing) play();
        else {
          ++attempt;
          audio.pause();
        }
      }
    }

    const unsubscribe = useMusic.subscribe(sync);
    sync(useMusic.getState());

    // Streamed playback can silently stall on a flaky connection: currentTime
    // stops moving but nothing fires "ended" or "error", so the UI looks fine
    // while no audio comes out. Reload the element and resume if that happens.
    const watchdog = setInterval(() => {
      if (!activeTrack || audio.paused || !useMusic.getState().playing) return;
      if (Date.now() - lastObservedAt < 4000) return;
      if (audio.currentTime >= activeTrack.len - 0.5) return;
      const resumeAt = audio.currentTime;
      pendingSeek = resumeAt;
      audio.load();
      play();
      lastObservedAt = Date.now();
    }, 2500);

    return () => {
      ++attempt;
      clearInterval(watchdog);
      unsubscribe();
      stopSynth();
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, []);

  return null;
}
