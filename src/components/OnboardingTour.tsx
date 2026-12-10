"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import type { GameState } from "@/lib/types";
import { FIRST_QUEST } from "@/lib/quest";
import AppIcon from "./AppIcon";

// The tour is the first quest itself: 小波 stands next to whichever app the
// next step needs and waits while the player does it. No lap around every icon.

interface Step {
  key: string;
  target: string | null;
  app?: string;
  title: string;
  body: string;
  done?: (g: GameState) => boolean;
}

const STEPS: Step[] = [
  {
    key: "welcome",
    target: null,
    title: "這是你這學期的電腦",
    body: "我是小波,住在這台電腦裡。\n\n我們不先介紹一堆按鈕,直接做第一件事:跟組員把期中報告的題目定下來。過程中會用到聊天、郵件、瀏覽器、資料夾和終端機,每一步我都會站在要用的東西旁邊。",
  },
  ...FIRST_QUEST.map((q) => ({ key: q.id, target: `icon-${q.app}`, app: q.app, title: q.title, body: q.body, done: q.done })),
  {
    key: "outro",
    target: null,
    title: "第一個任務完成",
    body: "題目定好了,北灣小舖的案子也接下來了。\n\n之後右上角的「下一步」便利貼會跟著劇情更新,旁邊的色條是風險值,做了不該做的事它會變紅。卡住就打開「AI 助手」找我。想重看這段,從左下角選單點「重新看一次導覽」。",
  },
];

function useRect(target: string | null, active: boolean) {
  const [rect, setRect] = useState<DOMRect | null>(null);
  useEffect(() => {
    if (!active || !target) return;
    function measure() {
      const el = document.querySelector(`[data-tour="${target}"]`);
      setRect(el ? el.getBoundingClientRect() : null);
    }
    measure();
    const id = setInterval(measure, 250);
    window.addEventListener("resize", measure);
    return () => {
      clearInterval(id);
      window.removeEventListener("resize", measure);
    };
  }, [target, active]);
  return active && target ? rect : null;
}

const btnPrimary =
  "text-xs px-3.5 py-1.5 rounded-md font-bold text-white border border-[#1d4fb8] bg-gradient-to-b from-[#5fa2ff] to-[#2563d8] hover:brightness-105 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]";
const btnPlain =
  "text-xs px-3 py-1.5 rounded-md border border-[#c9b56a] bg-gradient-to-b from-white to-[#f6eecb] text-[#5c4a12] hover:brightness-[1.03]";

export default function OnboardingTour() {
  const loaded = useDesktopStore((s) => s.loaded);
  const tourOpen = useDesktopStore((s) => s.tourOpen);
  const setTourOpen = useDesktopStore((s) => s.setTourOpen);
  const tourDone = useDesktopStore((s) => s.game.flags.tour_done === true);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const game = useDesktopStore((s) => s.game);
  const windows = useDesktopStore((s) => s.windows);
  const [i, setI] = useState(0);
  // The step the player stepped back onto. Going back never auto-skips forward again.
  const [cameBack, setCameBack] = useState<number | null>(null);
  const autoTriggered = useRef(false);

  useEffect(() => {
    if (loaded && !tourDone && !autoTriggered.current) {
      autoTriggered.current = true;
      setTourOpen(true);
    }
  }, [loaded, tourDone, setTourOpen]);

  const [prevTourOpen, setPrevTourOpen] = useState(tourOpen);
  if (tourOpen !== prevTourOpen) {
    setPrevTourOpen(tourOpen);
    if (tourOpen) {
      setI(0);
      setCameBack(null);
    }
  }

  const step = STEPS[i];

  function finish() {
    setTourOpen(false);
    patchGame({ flags: { ...useDesktopStore.getState().game.flags, tour_done: true } });
  }

  // Moving forward lands on the first step that still needs doing.
  function next() {
    const g = useDesktopStore.getState().game;
    let j = i + 1;
    while (j < STEPS.length - 1 && STEPS[j].done?.(g)) j++;
    if (j >= STEPS.length) finish();
    else {
      setI(j);
      setCameBack(null);
    }
  }

  function prev() {
    if (i === 0) return;
    setI(i - 1);
    setCameBack(i - 1);
  }

  const passed = tourOpen && step?.done ? step.done(game) : false;

  useEffect(() => {
    if (!passed || cameBack === i) return;
    const id = setTimeout(next, 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passed, i, cameBack]);

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowLeft" && e.altKey) prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourOpen, i]);

  const rect = useRect(step?.target ?? null, tourOpen);
  if (!loaded || !tourOpen || !step) return null;

  const questIndex = FIRST_QUEST.findIndex((q) => q.id === step.key);
  const appOpen = !!step.app && windows.some((w) => w.appId === step.app && !w.minimized);
  // With any window on screen, stay in the corner: the player is reading or
  // typing in there, and the yellow ring alone is enough to point at the icon.
  const busy = windows.some((w) => !w.minimized);
  const vw = typeof window === "undefined" ? 1280 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardW = 320;

  // Next to the icon while the player still has to open it; tucked in the
  // bottom-right corner once the app is open so it never covers the work.
  let pos: React.CSSProperties;
  let tail = false;
  if (!step.target) {
    pos = { left: vw / 2 - cardW / 2, top: Math.max(24, vh / 2 - 150) };
  } else if (rect && !appOpen && !busy) {
    tail = true;
    pos = { left: Math.min(rect.right + 16, vw - cardW - 12), top: Math.min(Math.max(12, rect.top - 4), vh - 300) };
  } else {
    pos = { right: 20, bottom: 64 };
  }
  const tailTop = rect && tail ? Math.max(14, Math.min(rect.top + rect.height / 2 - 6 - (pos.top as number), 120)) : 20;

  return (
    <div className="fixed inset-0 z-[19000] pointer-events-none">
      {rect && !appOpen && !passed && (
        <motion.div
          key={`ring-${step.key}`}
          className="absolute rounded-xl border-[3px] border-[#ffcf3a]"
          style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 }}
          initial={{ opacity: 0, scale: 1.15 }}
          animate={{ opacity: [0.95, 0.5, 0.95], scale: 1, boxShadow: ["0 0 0 0 rgba(255,207,58,0.6)", "0 0 0 10px rgba(255,207,58,0)", "0 0 0 0 rgba(255,207,58,0)"] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${step.key}-${tail}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{ ...pos, width: cardW }}
          className="absolute pointer-events-auto rounded-xl border border-[#d9c46a] bg-[#fffbe3] text-[#2b2410] shadow-[0_10px_30px_-8px_rgba(70,55,0,0.35)]"
        >
          {tail && (
            <span
              className="absolute -left-[7px] w-3 h-3 rotate-45 bg-[#fffbe3] border-l border-b border-[#d9c46a]"
              style={{ top: tailTop }}
            />
          )}
          <div className="flex items-start gap-2.5 p-3.5 pb-2">
            <AppIcon id="assistant" className="w-9 h-9 shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.2)]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#8a7432]">
                  {questIndex >= 0 ? `第一個任務 · ${questIndex + 1} / ${FIRST_QUEST.length}` : "小波"}
                </span>
                <button onClick={finish} className="text-[#8a7432] hover:text-[#2b2410] text-sm leading-none" title="關掉導覽">
                  ×
                </button>
              </div>
              <div className="font-bold text-[15px] mt-0.5">{step.title}</div>
            </div>
          </div>
          <p className="px-3.5 text-[12.5px] leading-[1.7] whitespace-pre-line text-[#4a3f1c]">{step.body}</p>

          {questIndex >= 0 && (
            <div className="flex gap-1 px-3.5 mt-2.5">
              {FIRST_QUEST.map((q, k) => (
                <span
                  key={q.id}
                  className={`h-1.5 flex-1 rounded-full ${
                    q.done(game) ? "bg-[#f2b230]" : k === questIndex ? "bg-[#f2b230]/45" : "bg-[#e9dfb4]"
                  }`}
                />
              ))}
            </div>
          )}

          {step.done && (
            <div className={`mx-3.5 mt-2.5 text-[11.5px] flex items-center gap-1.5 ${passed ? "text-[#2e7d32]" : "text-[#8a7432]"}`}>
              {passed ? (
                <>✓ {cameBack === i ? "這一步已經完成了" : "完成!"}</>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f2b230] animate-pulse" />
                  {appOpen ? "照上面說的做,完成後我會自動往下" : "我在旁邊等你"}
                </>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 px-3.5 py-3">
            <button
              onClick={prev}
              disabled={i === 0}
              className={`${btnPlain} disabled:opacity-40 disabled:cursor-default`}
            >
              ‹ 上一步
            </button>
            <div className="flex gap-2">
              {step.done && !passed && (
                <button onClick={next} className="text-[11px] text-[#8a7432] hover:underline px-1">
                  跳過這步
                </button>
              )}
              {(!step.done || (passed && cameBack === i)) && (
                <button onClick={next} className={btnPrimary}>
                  {i === 0 ? "開始" : i === STEPS.length - 1 ? "知道了" : "下一步 ›"}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
