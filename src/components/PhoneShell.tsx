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
// Tapping the bar shows the open apps as cards; swiping it up goes home.

// The first page holds what the story sends you to; the rest follow.
const FIRST: AppId[] = ["mail", "chat", "browser", "terminal", "gigs", "folder", "knowledge", "assistant", "notes", "store", "settings", "trash"];
const PER_PAGE = 9; // three rows of three, so a new player already has two pages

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

// Three rows of three per page. Swiping is read from the pointer, so it works with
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
            <div key={i} inert={i !== current} className="w-full shrink-0 grid grid-cols-3 grid-rows-[repeat(3,4.25rem)] gap-y-3 landscape:gap-y-0 justify-items-center content-start px-6 pt-1">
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
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const switching = useDesktopStore((s) => s.switching);
  const setSwitching = useDesktopStore((s) => s.setSwitching);
  const deck = useRef<HTMLDivElement>(null);
  const cardSwiped = useRef(false);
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

  // open the cards on the app you were just in
  const activeId = active?.id;
  useEffect(() => {
    if (switching) deck.current?.querySelector(`[data-card="${activeId}"]`)?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [switching, activeId]);

  function tapBar() {
    setDrawer(false);
    setSwitching(!switching);
  }

  function pullBar() {
    if (switching || active) goHome();
    else setDrawer(true);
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

      <Pager ids={ordered} onOpen={open} onSwipeUp={() => setDrawer(true)} tour className={`flex-1 min-h-0 ${active || switching ? "hidden" : ""}`}>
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
        {drawer && !active && !switching && (
          <motion.div key="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="absolute inset-0 z-10 bg-[#06122e]/45" />
        )}
        {drawer && !active && !switching && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-label="所有 app"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="absolute inset-x-0 bottom-[calc(1.75rem+env(safe-area-inset-bottom))] z-20 rounded-t-[28px] bg-[#0d1f4d]/85 backdrop-blur-2xl border-t border-white/30"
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

      {switching && windows.length === 0 && (
        <button onClick={() => setSwitching(false)} className="flex-1 bg-[#06122e]/70 text-white text-sm">
          目前沒有開啟的 app
        </button>
      )}

      {/* every open app stays mounted, so switching and coming back keeps what you
          typed; the switcher only shrinks what is already there */}
      <div
        ref={deck}
        onClick={(e) => switching && e.target === e.currentTarget && setSwitching(false)}
        className={
          switching
            ? windows.length
              ? "flex-1 min-h-0 flex items-center gap-4 overflow-x-auto snap-x snap-mandatory px-[17%] bg-[#06122e]/70 backdrop-blur-md [scrollbar-width:none]"
              : "hidden"
            : active
              ? "flex-1 min-h-0 flex flex-col"
              : "hidden"
        }
      >
        {windows.map((w) => {
          const name = APP_META[w.appId].label;
          return (
            <div key={w.id} data-card={w.id} className={switching ? "w-full h-[76%] shrink-0 snap-center flex flex-col gap-2" : w.id === active?.id ? "flex-1 min-h-0 flex flex-col" : "hidden"}>
              {switching && (
                <div className="shrink-0 flex items-center justify-between text-white text-[13px] font-bold">
                  <span>{name}</span>
                  <button onClick={() => closeWindow(w.id)} aria-label={`關閉${name}`} className="h-7 w-7 rounded-full bg-white/20">
                    ✕
                  </button>
                </div>
              )}
              <div className={`relative flex-1 min-h-0 flex flex-col ${switching ? "overflow-hidden rounded-2xl shadow-2xl" : ""}`}>
                <section
                  aria-label={name}
                  inert={switching}
                  className={`flex flex-col bg-[#f3f7ff] text-[#1d2b4d] select-text ${switching ? "absolute top-0 left-0 origin-top-left w-[151.5%] h-[151.5%] scale-[0.66]" : "flex-1 min-h-0 vins-slide-in"}`}
                >
                  <header className="h-11 shrink-0 grid grid-cols-[5rem_1fr_5rem] items-center t-title text-white">
                    <button onClick={goHome} className="h-full text-left pl-3 text-[13px]">
                      ‹ 主畫面
                    </button>
                    <span className="text-center text-sm font-bold truncate">{name}</span>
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
                {/* tap a card to go there, flick it up to close it */}
                {switching && (
                  <motion.button
                    onPointerDownCapture={() => (cardSwiped.current = false)}
                    onPanStart={() => (cardSwiped.current = true)}
                    onPanEnd={(_, info) => info.offset.y < -70 && closeWindow(w.id)}
                    onClick={() => !cardSwiped.current && focusWindow(w.id)}
                    aria-label={`切換到${name}`}
                    className="absolute inset-0 touch-pan-x"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {switching && (
        <button onClick={goHome} className="shrink-0 py-2 bg-[#06122e]/70 text-white text-[13px]">
          回主畫面
        </button>
      )}

      <motion.button
        onPointerDownCapture={() => (barSwiped.current = false)}
        onPanStart={() => (barSwiped.current = true)}
        onPanEnd={(_, info) => info.offset.y < -20 && pullBar()}
        onClick={() => !barSwiped.current && tapBar()}
        aria-label="切換 app"
        className="relative z-30 h-7 shrink-0 flex items-center justify-center bg-[#0f1c3d] touch-none"
      >
        <span className="block h-1.5 w-32 rounded-full bg-white/90" />
      </motion.button>
    </div>
  );
}
