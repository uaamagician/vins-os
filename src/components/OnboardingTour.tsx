"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { APP_META, type AppId, type GameState } from "@/lib/types";
import { FIRST_QUEST } from "@/lib/quest";
import AppIcon from "./AppIcon";
import { WinControls } from "./VinsChrome";

// The tour is the first quest itself: a small mission panel that points at
// whichever app the next step needs and waits while the player does it.

interface Step {
  key: string;
  target: string | null;
  app?: AppId;
  title: string;
  body: string;
  done?: (g: GameState) => boolean;
}

const STEPS: Step[] = [
  {
    key: "welcome",
    target: null,
    title: "這是你這學期的電腦",
    body: "不先介紹按鈕,直接做第一件事:跟組員把期中報告的題目定下來。\n\n一共 7 步,下面是會用到的 app。每一步要點的圖示會用黃框標出來,做完會自動往下。",
  },
  ...FIRST_QUEST.map((q) => ({ key: q.id, target: `icon-${q.app}`, app: q.app, title: q.title, body: q.body, done: q.done })),
  {
    key: "outro",
    target: null,
    title: "第一個任務完成",
    body: "題目定好了,北灣小舖的案子也接下來了。\n\n之後右上角的「下一步」便利貼會跟著劇情更新,工作列右下角的色條是風險值,做了不該做的事它會變紅。卡住可以打開「AI 助手」。想重看這段,從左下角選單點「重新看一次導覽」。",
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
  "text-xs px-4 py-1 rounded-[3px] font-bold text-white border border-[#1d4fb8] bg-gradient-to-b from-[#5fa2ff] to-[#2563d8] hover:brightness-110 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]";
const btnPlain =
  "text-xs px-3 py-1 rounded-[3px] border border-[#3c5a95] bg-gradient-to-b from-white to-[#dfe6f2] text-[#16233d] hover:brightness-105";

export default function OnboardingTour() {
  const loaded = useDesktopStore((s) => s.loaded);
  const tourOpen = useDesktopStore((s) => s.tourOpen);
  const setTourOpen = useDesktopStore((s) => s.setTourOpen);
  const tourDone = useDesktopStore((s) => s.game.flags.tour_done === true);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const openApp = useDesktopStore((s) => s.openApp);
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
  // Is a window lying on top of the icon this step points at? Then the ring
  // would float over that window's content, so leave it out and say how to
  // get to the icon instead.
  const covered =
    !!rect &&
    windows.some(
      (w) =>
        !w.minimized &&
        w.x < rect.right &&
        w.x + w.width > rect.left &&
        w.y < rect.bottom &&
        w.y + w.height > rect.top
    );
  const vw = typeof window === "undefined" ? 1280 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardW = 340;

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
      {rect && !appOpen && !passed && !covered && (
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
          className="absolute pointer-events-auto rounded-[10px] t-border border-2 bg-[#f4f7fd] text-[#16233d] shadow-[0_18px_40px_-12px_rgba(10,30,80,0.55)]"
        >
          {tail && (
            <span
              className="absolute -left-[9px] w-0 h-0 border-y-[8px] border-y-transparent border-r-[9px]"
              style={{ top: tailTop, borderRightColor: "var(--win-border)" }}
            />
          )}

          <div className="t-title flex items-center gap-2 pl-2.5 pr-1.5 h-8 rounded-t-[8px] text-white text-xs font-bold [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
            <span>{questIndex >= 0 ? "第一個任務|期中選題" : step.key === "outro" ? "任務完成" : "開始之前"}</span>
            {questIndex >= 0 && <span className="ml-auto font-normal opacity-90">{questIndex + 1} / {FIRST_QUEST.length}</span>}
            <span className={questIndex >= 0 ? "" : "ml-auto"}>
              <WinControls closeOnly onClose={finish} />
            </span>
          </div>

          <div className="flex gap-3 px-3.5 pt-3">
            {step.app && <AppIcon id={step.app} className="w-10 h-10 shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]" />}
            <div className="min-w-0">
              {step.app && <div className="text-[11px] text-[#5b6b88]">用「{APP_META[step.app].label}」</div>}
              <div className="font-bold text-[15px] leading-snug text-[#10254d]">{step.title}</div>
            </div>
          </div>
          <p className="px-3.5 pt-2 text-[12.5px] leading-[1.75] whitespace-pre-line text-[#33425f]">{step.body}</p>

          {step.key !== "outro" && (
            <div className="mx-3.5 mt-3 flex items-center">
              {FIRST_QUEST.map((q, k) => {
                const done = q.done(game);
                const current = k === questIndex;
                return (
                  <span key={q.id} className="flex items-center flex-1 last:flex-none">
                    <span
                      title={q.title}
                      className={`relative flex items-center justify-center w-7 h-7 rounded-md ${
                        current ? "bg-white ring-2 ring-[#ffcf3a]" : ""
                      } ${!done && !current ? "grayscale opacity-45" : ""}`}
                    >
                      <AppIcon id={q.app} className="w-5 h-5" />
                      {done && (
                        <span className="absolute -right-1 -bottom-1 w-3.5 h-3.5 rounded-full bg-[#2e9e3e] border border-white text-white text-[8px] leading-[12px] text-center">
                          ✓
                        </span>
                      )}
                    </span>
                    {k < FIRST_QUEST.length - 1 && (
                      <span className={`flex-1 h-0.5 mx-0.5 rounded ${done ? "bg-[#2e9e3e]" : "bg-[#cdd6e6]"}`} />
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {step.done && (
            <div className={`mx-3.5 mt-3 text-[11.5px] flex items-center gap-1.5 ${passed ? "text-[#23782f] font-bold" : "text-[#5b6b88]"}`}>
              {passed ? (
                <>✓ {cameBack === i ? "這一步已經完成了" : "完成"}</>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f2b230] animate-pulse" />
                  {appOpen
                    ? `在「${APP_META[step.app!].label}」裡完成,會自動往下`
                    : covered
                      ? `「${APP_META[step.app!].label}」被視窗蓋住了:點桌面空白處把視窗收起來`
                      : `先打開黃框標出的「${APP_META[step.app!].label}」`}
                </>
              )}
            </div>
          )}
          {step.app && covered && !appOpen && !passed && (
            <button
              onClick={() => openApp(step.app!)}
              className="mx-3.5 mt-2 flex items-center gap-1.5 text-[11.5px] font-bold text-[#1d4fb8] hover:underline"
            >
              <AppIcon id={step.app} className="w-4 h-4" />
              直接打開「{APP_META[step.app].label}」
            </button>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 px-3.5 py-2.5 border-t border-[#d4dcea] bg-[#e8eef8] rounded-b-[8px]">
            <button onClick={prev} disabled={i === 0} className={`${btnPlain} disabled:opacity-40 disabled:cursor-default`}>
              ‹ 上一步
            </button>
            <div className="flex items-center gap-2">
              {step.done && !passed && (
                <button onClick={next} className="text-[11px] text-[#3c5a95] hover:underline px-1">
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
