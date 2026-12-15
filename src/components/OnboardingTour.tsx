"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { APP_META, type AppId, type GameState } from "@/lib/types";
import { CHAPTER_TITLES, questSteps } from "@/lib/quest";
import { storyChapter } from "@/lib/story";
import AppIcon from "./AppIcon";
import { usePhone } from "@/lib/usePhone";
import { WinControls } from "./VinsChrome";

// The tour is the mission panel for whichever chapter the player is in: it
// points at the app the next step needs and waits while the player does it.
// Every chapter gets its own short run of this, not just chapter 1.

interface Step {
  key: string;
  target: string | null;
  app?: AppId;
  title: string;
  body: string;
  done?: (g: GameState) => boolean;
}

const CHAPTER_INTRO: Record<number, { title: string; body: (n: number) => string }> = {
  1: {
    title: "這是你這學期的電腦",
    body: (n) =>
      `先和柏宇討論期中報告的題目。\n\n一共 ${n} 步,下面是會用到的 app。每一步要點的圖示會用黃框標出來,做完會自動往下。`,
  },
  2: {
    title: "練習靶場:第一次真正的 SQL Injection",
    body: (n) =>
      `題目定下來了。接下來這 ${n} 步,會讓你真的繞過一次沒做好的登入檢查,再回頭看懂自己做了什麼、該怎麼防。`,
  },
  3: {
    title: "北灣小舖:有授權的審查",
    body: (n) =>
      `林姐只同意大家讀她提供的紀錄。這 ${n} 步要釐清哪些是觀察結果，哪些還需要工程師查證。`,
  },
  4: {
    title: "整理報告",
    body: (n) => `再 ${n} 步就可以交件。先讀助教的提醒，再回信確認小組的結論。`,
  },
};

const CHAPTER_OUTRO: Record<number, { title: string; body: string }> = {
  1: {
    title: "第一個任務完成",
    body: "題目定好了,北灣小舖的案子也接下來了。\n\n之後右上角的「下一步」便利貼會跟著劇情更新,工作列右下角的色條是風險值,做了不該做的事它會變紅。卡住可以打開「AI 助手」。想重看這段,從左下角選單點「重新看一次導覽」。",
  },
  2: {
    title: "練習靶場結束",
    body: "你剛才做的事,專有名詞叫 SQL Injection,是現實中最常見的漏洞之一。接下來北灣小舖的委託會用到同一套觀念,只是這次換成正式授權的審查。",
  },
  3: {
    title: "審查告一段落",
    body: "把查證結果交給組員，記得註明哪些問題還要等店家確認。",
  },
  4: {
    title: "這學期到這裡",
    body: "報告交了,結局已經在路上。回頭看知識庫,應該集滿了不少卡片——那些觀念,比任何一個結局都更值得記住。",
  },
};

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
  const patchGame = useDesktopStore((s) => s.patchGame);
  const openApp = useDesktopStore((s) => s.openApp);
  const game = useDesktopStore((s) => s.game);
  const windows = useDesktopStore((s) => s.windows);
  const [i, setI] = useState(1);
  const phone = usePhone();
  // The step the player stepped back onto. Going back never auto-skips forward again.
  const [cameBack, setCameBack] = useState<number | null>(null);
  const autoTriggeredChapters = useRef<Set<number>>(new Set());
  // Keep the actual screen position, not a translation relative to a
  // changing app/icon anchor. CSS clamps it again whenever the card grows.
  const [placed, setPlaced] = useState<{ x: number; y: number } | null>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);
  const measureCard = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const measure = () => node.style.setProperty("--card-height", node.offsetHeight + "px");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const drag = {
    onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      if ((e.target as HTMLElement).closest("button")) return;
      const box = e.currentTarget.parentElement!.getBoundingClientRect();
      grab.current = { x: e.clientX - box.left, y: e.clientY - box.top };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: React.PointerEvent) {
      const d = grab.current;
      if (!d) return;
      setPlaced({ x: e.clientX - d.x, y: e.clientY - d.y });
    },
    onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
      const d = grab.current;
      grab.current = null;
      if (!d) return;
      const win = windows.filter(w => !w.minimized).sort((a,b) => b.zIndex - a.zIndex)[0];
      if (!win) return;
      const card = e.currentTarget.parentElement!;
      const x = Math.max(8, Math.min(innerWidth - card.offsetWidth - 8, e.clientX - d.x));
      const y = Math.max(8, Math.min(innerHeight - card.offsetHeight - 54, e.clientY - d.y));
      const right = win.x + win.width;
      if (x < right && x + card.offsetWidth > right - 96 && y < win.y + 40 && y + card.offsetHeight > win.y) {
        // Leave the foreground window's minimize/maximize/close controls usable.
        const before = right - 104 - card.offsetWidth;
        setPlaced({ x: before >= 8 ? before : right + 8, y });
      }
    },
    onPointerCancel: () => (grab.current = null),
  };

  const chapter = storyChapter(game);
  const quest = questSteps(chapter, game);
  const tourDone = game.flags[`tour_done_${chapter}`] === true;

  const intro = CHAPTER_INTRO[chapter] ?? CHAPTER_INTRO[1];
  const outro = CHAPTER_OUTRO[chapter] ?? CHAPTER_OUTRO[1];

  const STEPS: Step[] = [
    { key: "welcome", target: null, title: intro.title, body: intro.body(quest.length) },
    ...quest.map((q) => ({ key: q.id, target: `icon-${q.app}`, app: q.app, title: q.title, body: q.body, done: q.done })),
    { key: "outro", target: null, title: outro.title, body: outro.body },
  ];

  useEffect(() => {
    if (!phone && loaded && !tourDone && !autoTriggeredChapters.current.has(chapter)) {
      autoTriggeredChapters.current.add(chapter);
      setTourOpen(true);
    }
  }, [phone, loaded, tourDone, chapter, setTourOpen]);

  const [prevTourOpen, setPrevTourOpen] = useState(tourOpen);
  const [prevChapter, setPrevChapter] = useState(chapter);
  if (tourOpen !== prevTourOpen || chapter !== prevChapter) {
    setPrevTourOpen(tourOpen);
    setPrevChapter(chapter);
    if (tourOpen) {
      setPlaced(null);
      setI(1);
      setCameBack(null);
    }
  }

  const step = STEPS[Math.min(i, STEPS.length - 1)];

  function finish() {
    setTourOpen(false);
    patchGame({ flags: { ...useDesktopStore.getState().game.flags, [`tour_done_${chapter}`]: true } });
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

  const rect = useRect(step?.target ?? null, tourOpen && !phone);
  if (phone || !loaded || !tourOpen || !step || !quest.length) return null;

  const questIndex = quest.findIndex((q) => q.id === step.key);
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
  const tail = !placed && !!step.target && !!rect && !appOpen && !busy;
  const left = placed ? placed.x + "px" : !step.target ? "calc(50% - 170px)" :
    tail ? rect.right + 16 + "px" : "calc(100% - 360px)";
  const top = placed ? placed.y + "px" : !step.target ? "calc(50% - 150px)" :
    tail ? rect.top - 4 + "px" : "calc(100% - var(--card-height, 300px) - 64px)";
  const pos = {
    left: `clamp(8px, ${left}, calc(100% - 348px))`,
    top: `clamp(8px, ${top}, calc(100% - var(--card-height, 300px) - 54px))`,
  };
  const tailTop = tail ? Math.max(14, Math.min(rect.height / 2 - 2, 120)) : 20;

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
          key={step.key}
          ref={measureCard}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={pos}
          className="tour-card absolute pointer-events-auto rounded-[10px] t-border border-2 bg-[#f4f7fd] text-[#16233d] shadow-[0_18px_40px_-12px_rgba(10,30,80,0.55)]"
        >
          {tail && (
            <span
              className="absolute -left-[9px] w-0 h-0 border-y-[8px] border-y-transparent border-r-[9px]"
              style={{ top: tailTop, borderRightColor: "var(--win-border)" }}
            />
          )}

          <div {...drag} title="按住可以拖動" className="t-title flex items-center gap-2 pl-2.5 pr-1.5 h-8 rounded-t-[8px] text-white text-xs font-bold cursor-move select-none touch-none [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
            <span>{questIndex >= 0 ? `第 ${chapter} 章｜${CHAPTER_TITLES[chapter] ?? CHAPTER_TITLES[1]}` : step.key === "outro" ? "任務完成" : "開始之前"}</span>
            {questIndex >= 0 && <span className="ml-auto font-normal opacity-90">{questIndex + 1} / {quest.length}</span>}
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
              {quest.map((q, k) => {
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
                    {k < quest.length - 1 && (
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
