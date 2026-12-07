"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import type { GameState, WindowState } from "@/lib/types";
import { storyChapter } from "@/lib/story";

interface Ctx {
  game: GameState;
  windows: WindowState[];
}

interface Step {
  target: string | null; // data-tour value to spotlight, or null to center
  title: string;
  body: string;
  check?: (ctx: Ctx) => boolean; // when set, the step auto-advances once this becomes true instead of waiting for a click
  waitingLabel?: string; // small status line shown while check() is still false
}

const STEPS: Step[] = [
  { target: null, title: "👋 歡迎使用 VINS_OS", body: "這是你這學期要用的電腦。先花一分鐘認識桌面上每個東西,之後我會直接帶你操作,一路做到第一章結束。忘記的話,隨時可以從左下角選單點「重新看一次導覽」。" },
  { target: "icon-mail", title: "✉️ 郵件", body: "案主的委託、同學的訊息、系統通知都在這裡。" },
  { target: "icon-browser", title: "🌐 Wave 瀏覽器", body: "查資料、讀課程平台的講義、看部落格教學,說明文件都在這裡找。" },
  { target: "icon-terminal", title: "⌨️ 終端機", body: "真正「動手」的地方。之後下指令查資料庫、做測試,都在這裡打字輸入。" },
  { target: "icon-notes", title: "📝 備忘錄", body: "卡關、不知道要幹嘛的時候點開它,裡面的任務清單會列出你現在該做的事。" },
  { target: "icon-assistant", title: "🤖 AI 助手", body: "問不出答案的時候可以問問看,不過它的回覆不一定可靠。" },
  { target: "icon-folder", title: "📁 資料夾", body: "下載的檔案、委託給你的素材,都會放在這裡。" },
  { target: "icon-knowledge", title: "📖 知識庫", body: "遊戲裡學到的資安觀念會自動收進這裡,想複習隨時點開看。" },
  { target: "icon-gigs", title: "💼 案源", body: "看現在有哪些委託可以接、報酬跟風險各是多少,之後會用到。" },
  { target: "icon-store", title: "🛍️ Wave 商店", body: "線上商店,可以買東西,也會看到朋友推薦的 App,之後會用到。" },
  { target: "icon-settings", title: "⚙️ 設定", body: "存檔、換桌布、調音量,都在這裡處理。" },
  { target: "status-island", title: "💰 狀態列", body: "右上角可以看風險值跟錢包。風險值越高,越容易被人注意到。" },
  { target: "taskbar-start", title: "▶️ VINS_OS 選單", body: "左下角這顆按鈕可以開啟所有應用程式、看存檔狀態,也可以在這裡安全關機。" },
  {
    target: null,
    title: "🖐️ 接下來跟著做",
    body: "認識完桌面了,接下來不用我講,換你實際操作。我會一步一步看你完成,做到第一章結束為止。",
  },
  {
    target: "icon-mail",
    title: "第 1 步:打開郵件",
    body: "雙擊桌面上的「郵件」圖示,把它打開。",
    waitingLabel: "等你打開郵件…",
    check: ({ windows }) => windows.some((w) => w.appId === "mail"),
  },
  {
    target: "icon-mail",
    title: "第 2 步:讀第一封信",
    body: "點開「歡迎使用 VINS_OS」那一封,讀完它。信裡會提到終端機的第一個指令。",
    waitingLabel: "等你讀信…",
    check: ({ game }) => game.readMail.includes("m1"),
  },
  {
    target: "icon-terminal",
    title: "第 3 步:打開終端機",
    body: "雙擊桌面上的「終端機」圖示。",
    waitingLabel: "等你打開終端機…",
    check: ({ windows }) => windows.some((w) => w.appId === "terminal"),
  },
  {
    target: "icon-terminal",
    title: "第 4 步:第一次資料庫查詢",
    body: "在終端機輸入 connect school.library,按 Enter 連線;接著輸入 search 加一個書名關鍵字,例如 search 資料庫,再按 Enter。",
    waitingLabel: "等你完成查詢…",
    check: ({ game }) => game.flags.lib_search === true,
  },
  {
    target: "icon-mail",
    title: "第 5 步:回信箱接案子",
    body: "資料庫查詢完成後,信箱會收到助教的新信「課堂選題｜店家願意提供審查紀錄」。點開它,選「把北灣小舖列為期中題目」回覆。",
    waitingLabel: "等你回覆新信…",
    check: ({ game }) => game.flags.case_invited === true || storyChapter(game) >= 2,
  },
  {
    target: null,
    title: "🎉 第一章完成!",
    body: "你已經接下北灣小舖的案子,正式進入第二章。接下來桌面右上角的「下一步」便利貼會持續跟著劇情提示,其餘的 app 用到時也都會有說明。忘記怎麼操作,隨時從左下角選單重看這份導覽。",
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
    const id = setInterval(measure, 200);
    window.addEventListener("resize", measure);
    return () => {
      clearInterval(id);
      window.removeEventListener("resize", measure);
    };
  }, [target, active]);
  return active ? rect : null;
}

export default function OnboardingTour() {
  const loaded = useDesktopStore((s) => s.loaded);
  const tourOpen = useDesktopStore((s) => s.tourOpen);
  const setTourOpen = useDesktopStore((s) => s.setTourOpen);
  const tourDone = useDesktopStore((s) => s.game.flags.tour_done === true);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const game = useDesktopStore((s) => s.game);
  const windows = useDesktopStore((s) => s.windows);
  const [i, setI] = useState(0);
  const autoTriggered = useRef(false);

  useEffect(() => {
    if (loaded && !tourDone && !autoTriggered.current) {
      autoTriggered.current = true;
      setTourOpen(true);
    }
  }, [loaded, tourDone, setTourOpen]);

  // Reset to the first step whenever the tour transitions from closed to open.
  const [prevTourOpen, setPrevTourOpen] = useState(tourOpen);
  if (tourOpen !== prevTourOpen) {
    setPrevTourOpen(tourOpen);
    if (tourOpen) setI(0);
  }

  const step = STEPS[i];

  function finish() {
    setTourOpen(false);
    patchGame({ flags: { ...useDesktopStore.getState().game.flags, tour_done: true } });
  }

  function next() {
    if (i >= STEPS.length - 1) finish();
    else setI(i + 1);
  }

  function prev() {
    setI((v) => Math.max(0, v - 1));
  }

  const checkPassed = tourOpen && step?.check ? step.check({ game, windows }) : false;

  // Auto-advance once the real in-game action behind this step is detected.
  useEffect(() => {
    if (checkPassed) {
      const id = setTimeout(next, 500);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkPassed, i]);

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (step?.check) return; // interactive steps only advance from the real action
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "Escape") {
        finish();
      } else if (e.key === "ArrowLeft") {
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourOpen, i]);

  const rect = useRect(step?.target ?? null, tourOpen);

  if (!loaded || !tourOpen) return null;

  const pad = 8;
  const spot = rect
    ? { left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }
    : null;

  // Card placement: prefer below the spotlight, flip above if it would overflow.
  // Interactive steps open real windows that spawn near the icon area, so pin
  // those cards to a fixed corner instead of covering the thing to click.
  const viewportW = typeof window === "undefined" ? 1280 : window.innerWidth;
  const viewportH = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardW = 300;
  let cardTop: number;
  let cardLeft: number;
  if (step?.check) {
    cardLeft = viewportW - cardW - 20;
    cardTop = viewportH - 230;
  } else if (spot) {
    const below = spot.top + spot.height + 16;
    const fitsBelow = below + 170 < viewportH;
    cardTop = fitsBelow ? below : Math.max(16, spot.top - 170 - 16);
    cardLeft = Math.min(Math.max(16, spot.left), viewportW - cardW - 16);
  } else {
    cardTop = viewportH / 2 - 100;
    cardLeft = viewportW / 2 - cardW / 2;
  }

  return (
    <div className="fixed inset-0 z-[19000]" style={{ pointerEvents: step?.check ? "none" : "auto" }}>
      {/* Dim just enough for contrast; the wallpaper underneath should still read as daytime.
          Interactive steps skip the dimming entirely (and let clicks fall through) so an opened
          window reads normally while the player does the real action inside it. */}
      {!step?.check && (
        <motion.div
          className="absolute inset-0 bg-black/25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={next}
        />
      )}
      {spot && !step?.check && (
        <motion.div
          key={`spot-${i}`}
          className="absolute rounded-xl ring-2 ring-[#3ddc97] pointer-events-none"
          style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height, boxShadow: "0 0 0 9999px rgba(0,0,0,0.3)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{ top: cardTop, left: cardLeft, width: cardW, pointerEvents: "auto" }}
          className="absolute rounded-xl border border-[#1f232c] bg-[#0f1219] text-[#d8dbe6] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)] p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="font-mono text-[10px] text-[#5a5f6e] mb-1">
            導覽 {i + 1} / {STEPS.length}
          </div>
          <div className="font-semibold text-sm mb-1.5">{step.title}</div>
          <p className="text-xs text-[#9aa0b0] leading-5">{step.body}</p>
          {step.check && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#3ddc97]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3ddc97] animate-pulse" />
              {checkPassed ? "完成!繼續…" : step.waitingLabel ?? "等你完成這一步…"}
            </div>
          )}
          <div className="flex items-center justify-between mt-3.5">
            <button onClick={finish} className="text-[11px] text-[#5a5f6e] hover:text-[#9aa0b0]">
              略過導覽
            </button>
            <div className="flex gap-2">
              {i > 0 && (
                <button
                  onClick={prev}
                  className="text-xs px-3 py-1.5 rounded-md border border-[#2a2e38] text-[#9aa0b0] hover:bg-[#1a1d26]"
                >
                  上一步
                </button>
              )}
              {step.check ? (
                <button
                  onClick={next}
                  className="text-xs px-3 py-1.5 rounded-md border border-[#2a2e38] text-[#5a5f6e] hover:bg-[#1a1d26]"
                >
                  已經做過了,跳過
                </button>
              ) : (
                <button
                  onClick={next}
                  className="text-xs px-3 py-1.5 rounded-md bg-[#3ddc97] text-[#0b0d12] font-medium hover:brightness-95"
                >
                  {i >= STEPS.length - 1 ? "開始吧!" : "下一步"}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
