"use client";

import { useEffect, useRef } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { doc, getDocFromServer, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { useDesktopStore } from "./store";
import { DEFAULT_GAME_STATE, GameState } from "./types";
import { clearNewGameRequest, newGameRequested, normalize, readAutosave, writeAutosave } from "./saves";

export function useGameSave() {
  const setUid = useDesktopStore((s) => s.setUid);
  const setGame = useDesktopStore((s) => s.setGame);
  const setLoaded = useDesktopStore((s) => s.setLoaded);
  const game = useDesktopStore((s) => s.game);
  const uid = useDesktopStore((s) => s.uid);
  const loaded = useDesktopStore((s) => s.loaded);
  const writableUid = useRef<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // load: newest of (cloud save, local autosave); never block on a cloud failure
  useEffect(() => {
    let finished = false;
    let disposed = false;
    let revision = 0;
    writableUid.current = null;
    setLoaded(false);
    const finish = (g: GameState | null) => {
      if (finished || disposed) return;
      finished = true;
      if (g) setGame(g);
      setLoaded(true);
    };

    // 主選單按了「開始新遊戲」:略過本機與雲端的舊存檔,從頭開始
    const fresh = newGameRequested();
    if (fresh) setGame({ ...DEFAULT_GAME_STATE, updatedAt: new Date().getTime() });
    const local = fresh ? null : readAutosave();
    // if sign-in or the cloud read is slow/broken, still start from the local save
    const fallback = setTimeout(() => finish(local ? local.game : null), 6000);

    const unsub = onAuthStateChanged(auth, async (user) => {
      const read = ++revision;
      writableUid.current = null;
      setUid(null);
      if (!user) {
        try {
          await signInAnonymously(auth);
        } catch (e) {
          if (disposed || read !== revision) return;
          console.error("anonymous sign-in failed", e);
          clearTimeout(fallback);
          finish(local ? local.game : null);
        }
        return;
      }
      setUid(user.uid);
      let cloud: GameState | null = null;
      try {
        const snap = await getDocFromServer(doc(db, "gameStates", user.uid));
        if (disposed || read !== revision || finished) return;
        if (snap.exists() && !fresh) cloud = normalize(snap.data() as Partial<GameState>);
      } catch (e) {
        if (disposed || read !== revision || finished) return;
        console.error("cloud load failed", e);
        clearTimeout(fallback);
        finish(local?.game ?? null);
        return;
      }
      clearTimeout(fallback);
      const best =
        cloud && local ? (cloud.updatedAt >= local.game.updatedAt ? cloud : local.game) : (cloud ?? local?.game ?? null);
      // If local play started on timeout, leave this session local-only.
      // Never upload a fallback snapshot over an unread server version.
      writableUid.current = user.uid;
      finish(best);
    });
    return () => {
      clearTimeout(fallback);
      disposed = true;
      writableUid.current = null;
      unsub();
    };
  }, [setUid, setGame, setLoaded]);

  // autosave: local immediately-ish, cloud best-effort
  useEffect(() => {
    if (!loaded || !useDesktopStore.getState().loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      writeAutosave(game);
      clearNewGameRequest();
      if (uid && writableUid.current === uid && auth.currentUser?.uid === uid) {
        setDoc(doc(db, "gameStates", uid), game).catch((e) => console.error("cloud save failed", e));
      }
    }, 500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [game, uid, loaded]);
}
