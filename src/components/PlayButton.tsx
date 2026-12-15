"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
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

  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number | null>(null);
  const actions = useRef<HTMLDivElement>(null);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function enter(fresh: boolean) {
    if (timer.current !== null) return;
    const navigate = () => {
      if (fresh) requestNewGame();
      router.push("/play");
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return navigate();
    setLeaving(true);
    timer.current = window.setTimeout(navigate, 480);
  }

  function toggleConfirm() {
    setConfirm(!confirm);
  }

  useEffect(() => {
    // Only animate the labels. The two hit areas never move or wrap.
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      actions.current?.querySelectorAll("span,small").forEach(el => {
        el.animate([{ opacity: .35, translate: "0 4px" }, { opacity: 1, translate: "0 0" }],
          {duration: 230, easing: "ease-out"});
      });
    }
  }, [confirm]);

  return (
    <div className="save-actions" ref={actions} aria-busy={leaving}
      onKeyDown={e => { if (e.key === "Escape" && confirm && !leaving) toggleConfirm(); }}>
      {confirm ? (
        <button onClick={() => enter(true)} className="save-main save-reset" disabled={leaving}>
          <span>確定重新開始</span>
        </button>
      ) : (
        <Link href="/play" className="save-main" onNavigate={e => {
          e.preventDefault();
          enter(false);
        }}>
          <span>{progress ? "繼續遊戲" : "開始遊戲"}</span>
        </Link>
      )}
      {(progress || confirm) && (
        <button onClick={toggleConfirm} disabled={leaving} className="save-other">
          <span>{confirm ? "取消" : "開新遊戲"}</span>
        </button>
      )}
      <small role="status">{confirm ? "目前進度會先備份，可從設定讀回。" :
        progress ? "上次進度　" + progress : "進度會自動儲存在這個瀏覽器"}</small>
      {leaving && createPortal(
        <div className="game-entry" aria-hidden>
          {Array.from({ length: 14 }, (_, i) =>
            <i key={i} style={{ animationDelay: (i * 37 % 9) * 13 + "ms" }} />)}
        </div>, document.body)}
    </div>
  );
}
