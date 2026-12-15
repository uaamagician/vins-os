"use client";

import { useState, useSyncExternalStore } from "react";
import AppIcon from "./AppIcon";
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
      return hasProgress(g)
        ? `第 ${storyChapter(g)} 章　NT$${g.money.toLocaleString()}`
        : null;
    },
    () => null,
  );
}

// 首頁標題旁的主要按鈕:開始或繼續遊戲
export default function PlayButton() {
  const router = useRouter();
  const progress = useProgress();
  const [confirm, setConfirm] = useState(false);

  function startNew() {
    requestNewGame();
    router.push("/play");
  }

  return (
    <div className="save-actions">
      {progress && confirm ? (
        <>
          <button onClick={startNew} className="save-main save-reset">
            確定重新開始
          </button>
          <button onClick={() => setConfirm(false)} className="save-other">
            取消
          </button>
          <small role="status">目前進度會先備份，可從設定讀回。</small>
        </>
      ) : (
        <>
          <Link href="/play" className="save-main">
            <AppIcon id="folder" className="save-icon" />
            <span>
              {progress ? "繼續遊戲" : "開始遊戲"}
              <small>{progress ?? "進度會自動存在此瀏覽器"}</small>
            </span>
            <svg viewBox="0 0 16 16" width="16" fill="currentColor" aria-hidden>
              <path d="M4 2v12l10-6z" />
            </svg>
          </Link>
          {progress && (
            <button onClick={() => setConfirm(true)} className="save-other">
              <span aria-hidden>＋</span>開新遊戲
            </button>
          )}
        </>
      )}
    </div>
  );
}
