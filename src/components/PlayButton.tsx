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
      return hasProgress(g) ? `第 ${g.chapter} 章 · NT$${g.money.toLocaleString()}` : null;
    },
    () => null
  );
}

const primary =
  "px-5 py-2.5 rounded-sm bg-[#3ddc97] text-[#0b0d12] font-mono text-sm font-medium hover:bg-[#5de8ac]";
const secondary =
  "px-5 py-2.5 rounded-sm border border-[#216747]/60 text-[#195636] font-mono text-sm hover:bg-[#3ddc97]/10";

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
      <button onClick={startNew} className={primary}>
        開始遊戲
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => {
            if (confirm) startNew();
            else setConfirm(true);
          }}
          className={confirm ? "px-5 py-2.5 rounded-sm bg-[#ff7a6b] text-[#0b0d12] font-mono text-sm font-medium" : primary}
        >
          {confirm ? "確定?目前進度會先備份" : "開始新遊戲"}
        </button>
        {confirm ? (
          <button onClick={() => setConfirm(false)} className={secondary}>
            取消
          </button>
        ) : (
          <button onClick={() => router.push("/play")} className={secondary}>
            繼續遊戲
          </button>
        )}
      </div>
      <span className="font-mono text-[11px] text-[#5a5f6e]">
        目前存檔:{progress}
        {confirm && "　·　開始新遊戲不會刪掉它,之後可在遊戲內「設定 → 存檔」讀回來"}
      </span>
    </div>
  );
}
