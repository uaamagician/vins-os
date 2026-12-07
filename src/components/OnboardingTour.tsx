"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";

interface Step {
  target: string | null; // data-tour value to spotlight, or null to center
  title: string;
  body: string;
}

const STEPS: Step[] = [
  { target: null, title: "👋 歡迎使用 VINS_OS", body: "這是你這學期要用的電腦。花一分鐘認識桌面上每個東西,之後忘記了也可以從左下角選單點「重新看一次導覽」。" },
  { target: "icon-mail", title: "✉️ 郵件", body: "案主的委託、同學的訊息、系統通知都在這裡。序章的第一條線索,就在收件匣裡。" },
  { target: "icon-browser", title: "🌐 Wave 瀏覽器", body: "查資料、讀課程平台的講義、看部落格教學,說明文件都在這裡找。" },
  { target: "icon-terminal", title: "⌨️ 終端機", body: "真正「動手」的地方。之後下指令查資料庫、做測試,都在這裡打字輸入。" },
  { target: "icon-notes", title: "📝 備忘錄", body: "卡關、不知道要幹嘛的時候點開它,裡面的任務清單會列出你現在該做的事。" },
  { target: "icon-assistant", title: "🤖 AI 助手", body: "問不出答案的時候可以問問看,不過它的回覆不一定可靠。" },
  { target: "icon-folder", title: "📁 資料夾", body: "下載的檔案、委託給你的素材,都會放在這裡。" },
  { target: "icon-knowledge", title: "📖 知識庫", body: "遊戲裡學到的資安觀念會自動收進這裡,想複習隨時點開看。" },
  { target: "icon-gigs", title: "💼 案源", body: "看現在有哪些委託可以接、報酬跟風險各是多少。" },
  { target: "icon-store", title: "🛍️ Wave 商店", body: "線上商店,可以買東西,也會看到朋友推薦的 App。" },
  { target: "icon-settings", title: "⚙️ 設定", body: "存檔、換桌布、調音量,都在這裡處理。" },
  { target: "story-note", title: "🧭 下一步便利貼", body: "桌面右上角這張便利貼隨時跟著劇情走,卡住時點一下,會直接帶你去該去的地方。" },
  { target: "status-island", title: "💰 狀態列", body: "右上角可以看風險值跟錢包。風險值越高,越容易被人注意到,點開還能看章節跟知識卡進度。" },
  { target: "taskbar-start", title: "▶️ VINS_OS 選單", body: "左下角這顆按鈕可以開啟所有應用程式、看存檔狀態,也可以在這裡安全關機。" },
  { target: null, title: "🎉 都認識完了!", body: "忘記的話,再打開這個選單就能重新看一次導覽。接下來,打開信箱看看今天有什麼新消息吧。" },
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
  const rect = useRect(step?.target ?? null, tourOpen);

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

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (e: KeyboardEvent) => {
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

  if (!loaded || !tourOpen) return null;

  const pad = 8;
  const spot = rect
    ? { left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }
    : null;

  // Card placement: prefer below the spotlight, flip above if it would overflow.
  const viewportW = typeof window === "undefined" ? 1280 : window.innerWidth;
  const viewportH = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardW = 300;
  let cardTop: number;
  let cardLeft: number;
  if (spot) {
    const below = spot.top + spot.height + 16;
    const fitsBelow = below + 170 < viewportH;
    cardTop = fitsBelow ? below : Math.max(16, spot.top - 170 - 16);
    cardLeft = Math.min(Math.max(16, spot.left), viewportW - cardW - 16);
  } else {
    cardTop = viewportH / 2 - 100;
    cardLeft = viewportW / 2 - cardW / 2;
  }

  return (
    <div className="fixed inset-0 z-[19000]">
      {/* Dim everything; punch a bright hole over the spotlighted element. */}
      <motion.div
        className="absolute inset-0 bg-black/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={next}
      />
      {spot && (
        <motion.div
          key={`spot-${i}`}
          className="absolute rounded-xl ring-2 ring-[#3ddc97] pointer-events-none"
          style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height, boxShadow: "0 0 0 9999px rgba(0,0,0,0.6)" }}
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
          style={{ top: cardTop, left: cardLeft, width: cardW }}
          className="absolute rounded-xl border border-[#1f232c] bg-[#0f1219] text-[#d8dbe6] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)] p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="font-mono text-[10px] text-[#5a5f6e] mb-1">
            導覽 {i + 1} / {STEPS.length}
          </div>
          <div className="font-semibold text-sm mb-1.5">{step.title}</div>
          <p className="text-xs text-[#9aa0b0] leading-5">{step.body}</p>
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
              <button
                onClick={next}
                className="text-xs px-3 py-1.5 rounded-md bg-[#3ddc97] text-[#0b0d12] font-medium hover:brightness-95"
              >
                {i >= STEPS.length - 1 ? "開始吧!" : "下一步"}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
