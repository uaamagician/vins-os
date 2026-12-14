"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { APP_META, type AppId } from "@/lib/types";
import { unreadChat } from "@/lib/chat";
import { useMusic } from "@/lib/music";
import AppTile from "./AppTile";
import AppRenderer from "./AppRenderer";
import RiskMeter from "./RiskMeter";
import { useStoryHint } from "./StoryGuideNote";

// The same desktop, laid out the way a phone would: home pages you swipe through,
// one app at a time filling the screen, and a bar at the bottom that never leaves.

// The first page holds what the story sends you to; the rest follow.
const FIRST: AppId[] = ["mail", "chat", "browser", "terminal", "gigs", "folder", "knowledge", "assistant", "notes", "store", "settings", "trash"];
const PER_PAGE = 12; // three rows of four

function Icon({ id, onOpen, tour }: { id: AppId; onOpen: (id: AppId) => void; tour: boolean }) {
  const badge = useDesktopStore((s) => (id === "chat" ? unreadChat(s.game).length : 0));
  return (
    <button data-tour={tour ? `icon-${id}` : undefined} onClick={() => onOpen(id)} aria-label={APP_META[id].label} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
      <span className="relative">
        <AppTile id={id} size={46} />
        {badge > 0 && (
          <span className="absolute -top-1 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#e5532d] border-2 border-white text-white text-[10px] font-bold leading-4 text-center">
            {badge}
          </span>
        )}
      </span>
      <span className="text-[11px] text-white text-center leading-tight whitespace-nowrap [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">{APP_META[id].label}</span>
    </button>
  );
}

// Three rows of four per page. Swiping is read from the pointer, so it works with
// a finger and with a mouse alike.
function Pager({ ids, onOpen, onSwipeUp, tour = false, className = "", children }: { ids: AppId[]; onOpen: (id: AppId) => void; onSwipeUp?: () => void; tour?: boolean; className?: string; children?: React.ReactNode }) {
  const [page, setPage] = useState(0);
  const swiping = useRef(false);
  const count = Math.ceil(ids.length / PER_PAGE);
  const current = Math.min(page, count - 1);

  function swiped(_: unknown, info: PanInfo) {
    const { x, y } = info.offset;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) setPage(Math.max(0, Math.min(count - 1, current + (x < 0 ? 1 : -1))));
    else if (y < -50) onSwipeUp?.();
  }

  return (
    <motion.div
      onPointerDownCapture={() => (swiping.current = false)}
      onPanStart={() => (swiping.current = true)}
      onPanEnd={swiped}
      // a swipe that began on an icon must not also open it
      onClickCapture={(e) => swiping.current && e.stopPropagation()}
      className={`flex flex-col touch-none ${className}`}
    >
      {children}
      <div className="shrink-0 overflow-hidden">
        <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} inert={i !== current} className="w-full shrink-0 grid grid-cols-4 grid-rows-[repeat(3,4.25rem)] gap-y-3 landscape:gap-y-0 justify-items-center content-start px-4 pt-1">
              {ids.slice(i * PER_PAGE, (i + 1) * PER_PAGE).map((id) => (
                <Icon key={id} id={id} onOpen={onOpen} tour={tour} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="shrink-0 h-6 flex items-center justify-center gap-1">
        {count > 1 &&
          Array.from({ length: count }, (_, i) => (
            <button key={i} aria-label={`第 ${i + 1} 頁`} onClick={() => setPage(i)} className="p-1">
              <span className={`block h-1.5 rounded-full transition-all ${i === current ? "w-5 bg-white" : "w-1.5 bg-white/55"}`} />
            </button>
          ))}
      </div>
    </motion.div>
  );
}

export default function PhoneShell({ icons }: { icons: AppId[] }) {
  const windows = useDesktopStore((s) => s.windows);
  const openApp = useDesktopStore((s) => s.openApp);
  const goHome = useDesktopStore((s) => s.goHome);
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const playing = useMusic((s) => s.playing);
  const hint = useStoryHint();
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [drawer, setDrawer] = useState(false);
  const barSwiped = useRef(false);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false }));
      setDate(now.toLocaleDateString("zh-TW", { month: "long", day: "numeric", weekday: "long" }));
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  const active = windows.filter((w) => !w.minimized).sort((a, b) => b.zIndex - a.zIndex)[0];

  const ordered = [...FIRST.filter((id) => icons.includes(id)), ...icons.filter((id) => !FIRST.includes(id))];

  function open(id: AppId) {
    setDrawer(false);
    openApp(id);
  }

  // The bar goes home from an app; on the home screen it pulls the drawer up.
  function bar() {
    if (active) goHome();
    else setDrawer((d) => !d);
  }

  return (
    <div className="absolute inset-0 z-[5] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] select-none">
      <div className="h-7 shrink-0 flex items-center justify-between px-4 text-[12px] font-bold text-white bg-black/25 backdrop-blur-sm">
        <span className="tabular-nums">{time}</span>
        <span className="flex items-center gap-2">
          {playing && <span aria-label="正在播放音樂">🎵</span>}
          <RiskMeter risk={risk} className="w-10" />
          <span className="tabular-nums">NT${money.toLocaleString()}</span>
        </span>
      </div>

      <Pager ids={ordered} onOpen={open} onSwipeUp={() => setDrawer(true)} tour className={`flex-1 min-h-0 ${active ? "hidden" : ""}`}>
        <div className="flex-1 min-h-0 overflow-hidden px-4 pt-6 landscape:pt-1 [@media(max-height:700px)]:pt-3">
          <div className="mb-4 text-center text-white [text-shadow:0_1px_8px_rgba(10,40,90,0.55)] landscape:hidden [@media(max-height:700px)]:hidden">
            <div className="text-[64px] leading-none font-light tabular-nums">{time}</div>
            <div className="mt-1 text-[13px]">{date}</div>
          </div>
          {hint && (
            <button data-tour="story-note" onClick={hint.go} className="w-full text-left rounded-2xl bg-white/75 backdrop-blur-md border border-white/70 px-4 py-3 landscape:py-1.5 text-[#13306b] shadow-lg active:scale-[0.98]">
              <span className="flex justify-between text-[11px] font-bold">
                <span>🧭 下一步</span>
                <span className="opacity-70">{hint.title}</span>
              </span>
              <span className="mt-1 block text-[13px] leading-5 line-clamp-2 landscape:line-clamp-1">{hint.hint}</span>
            </button>
          )}
        </div>
      </Pager>

      <AnimatePresence>
        {drawer && !active && (
          <motion.div key="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="absolute inset-0 z-10 bg-[#06122e]/45" />
        )}
        {drawer && !active && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-label="所有 app"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="absolute inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-20 rounded-t-[28px] bg-[#0d1f4d]/85 backdrop-blur-2xl border-t border-white/30"
          >
            {/* drag the grip down to put the sheet away */}
            <motion.button onPanEnd={(_, info) => info.offset.y > 30 && setDrawer(false)} onClick={() => setDrawer(false)} aria-label="收起" className="block w-full touch-none pt-2.5 pb-3">
              <span className="mx-auto block h-1.5 w-12 rounded-full bg-white/70" />
              <span className="mt-2 block text-center text-[13px] font-bold text-white">所有 app</span>
            </motion.button>
            <Pager ids={ordered} onOpen={open} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* every open app stays mounted, so going home and back keeps what you typed */}
      {windows.map((w) => (
        <section key={w.id} aria-label={APP_META[w.appId].label} className={`flex-1 min-h-0 flex-col bg-[#f3f7ff] text-[#1d2b4d] select-text ${w.id === active?.id ? "flex vins-slide-in" : "hidden"}`}>
          <header className="h-11 shrink-0 grid grid-cols-[5rem_1fr_5rem] items-center t-title text-white">
            <button onClick={goHome} className="h-full text-left pl-3 text-[13px]">
              ‹ 主畫面
            </button>
            <span className="text-center text-sm font-bold truncate">{APP_META[w.appId].label}</span>
          </header>
          {hint && (
            <button onClick={hint.go} className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-left text-[11.5px] bg-[#d9f3ff] text-[#174a63] border-b border-[#9fd6ef]">
              <span className="font-bold shrink-0">🧭</span>
              <span className="truncate">{hint.hint}</span>
            </button>
          )}
          <div className="flex-1 min-h-0 overflow-auto">
            <AppRenderer appId={w.appId} />
          </div>
        </section>
      ))}

      <motion.button
        onPointerDownCapture={() => (barSwiped.current = false)}
        onPanStart={() => (barSwiped.current = true)}
        onPanEnd={(_, info) => info.offset.y < -20 && (active ? goHome() : setDrawer(true))}
        onClick={() => !barSwiped.current && bar()}
        aria-label={active ? "回主畫面" : "所有 app"}
        className="relative z-30 h-6 shrink-0 flex items-center justify-center bg-[#0f1c3d] touch-none"
      >
        <span className="block h-1.5 w-32 rounded-full bg-white/90" />
      </motion.button>
    </div>
  );
}
