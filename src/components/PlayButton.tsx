"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { storyChapter } from "@/lib/story";
import { hasProgress, readAutosave, requestNewGame } from "@/lib/saves";

const subscribe = () => () => {};

// 讀取瀏覽器裡的自動存檔　有進度就回傳摘要
function useProgress(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      const s = readAutosave();
      if (!s) return null;
      const g = s.game;
      return hasProgress(g) ? `第 ${storyChapter(g)} 章　NT$${g.money.toLocaleString()}` : null;
    },
    () => null
  );
}

const start = "play-btn";
const task = "play-alt";

// 首頁標題旁的主要按鈕:開始或繼續遊戲
export default function PlayButton() {
  const router = useRouter();
  const progress = useProgress();
  const [confirm, setConfirm] = useState(false);

  function startNew() {
    requestNewGame();
    router.push("/play");
  }

  const glyph = (
    <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor" aria-hidden>
      <path d="M5 3.5v13l11-6.5z" />
    </svg>
  );
  const note = !progress ? "進度會自動儲存在這個瀏覽器" : confirm ? "目前進度會先備份,之後可在設定裡讀回" : `存檔　${progress}`;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!progress ? (
        <Link href="/play" className={start}>{glyph}開始遊戲</Link>
      ) : confirm ? (
        <>
          <button onClick={startNew} className="play-btn play-danger">確定重新開始</button>
          <button onClick={() => setConfirm(false)} className={task}>取消</button>
        </>
      ) : (
        <>
          <Link href="/play" className={start}>{glyph}繼續遊戲</Link>
          <button onClick={() => setConfirm(true)} className={task}>開新遊戲</button>
        </>
      )}
      <span className="text-sm text-[#13203f] bg-white/70 backdrop-blur rounded-full px-3 py-1">{note}</span>
    </div>
  );
}
