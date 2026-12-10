"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { hasProgress, readAutosave, requestNewGame } from "@/lib/saves";

const subscribe = () => () => {};

// 讀取瀏覽器裡的自動存檔:有進度就回傳摘要
function useProgress(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      const s = readAutosave();
      if (!s) return null;
      const g = s.game;
      return hasProgress(g) ? `第 ${g.chapter} 章,NT$${g.money.toLocaleString()}` : null;
    },
    () => null
  );
}

const start = "start-btn shrink-0 rounded-r-3xl rounded-l-lg pl-4 pr-6 h-11 font-bold italic text-white flex items-center gap-2";
const task = "task-btn shrink-0 rounded-md px-4 h-9 text-white";

function StartGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="w-5 h-5" aria-hidden>
      <rect x="1" y="1" width="8" height="8" rx="1.5" fill="#f25022" />
      <rect x="11" y="1" width="8" height="8" rx="1.5" fill="#7fba00" />
      <rect x="1" y="11" width="8" height="8" rx="1.5" fill="#00a4ef" />
      <rect x="11" y="11" width="8" height="8" rx="1.5" fill="#ffb900" />
    </svg>
  );
}

// Rendered inside the hero's taskbar: the green start button is the main call to action.
export default function PlayButton() {
  const router = useRouter();
  const progress = useProgress();
  const [confirm, setConfirm] = useState(false);

  function startNew() {
    requestNewGame();
    router.push("/play");
  }

  if (!progress) {
    return (
      <>
        <button onClick={startNew} className={start}>
          <StartGlyph />
          開始遊戲
        </button>
        <span className="ml-auto hidden sm:block text-white/85 pr-1">不用安裝,存檔留在這個瀏覽器</span>
      </>
    );
  }

  return (
    <>
      {confirm ? (
        <>
          <button onClick={startNew} className="shrink-0 rounded-md px-4 h-9 text-white font-bold bg-[#e5532d] border border-[#a8341a]">
            確定重新開始
          </button>
          <button onClick={() => setConfirm(false)} className={task}>
            取消
          </button>
        </>
      ) : (
        <>
          <button onClick={() => router.push("/play")} className={start}>
            <StartGlyph />
            繼續遊戲
          </button>
          <button onClick={() => setConfirm(true)} className={task}>
            開新遊戲
          </button>
        </>
      )}
      <span className="ml-auto hidden sm:block text-white/85 pr-1">
        {confirm ? "目前進度會先備份,之後可在設定裡讀回" : `存檔:${progress}`}
      </span>
    </>
  );
}
