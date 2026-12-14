"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { APP_META, type AppId } from "@/lib/types";
import { unreadChat } from "@/lib/chat";
import { useMusic } from "@/lib/music";
import AppTile from "./AppTile";
import AppRenderer from "./AppRenderer";
import RiskMeter from "./RiskMeter";
import { useStoryHint } from "./StoryGuideNote";

// The same desktop, laid out the way a phone would: a home screen with a dock,
// one app at a time filling the screen, and a bar at the bottom to go home.

const DOCK: AppId[] = ["mail", "chat", "browser", "terminal"];
// The first page holds what the story sends you to; the rest follow.
const FIRST: AppId[] = ["gigs", "folder", "knowledge", "assistant", "notes", "store", "settings", "trash"];
const PER_PAGE = 12; // three rows of four

function Icon({ id, onOpen, label = true, tour = true }: { id: AppId; onOpen: (id: AppId) => void; label?: boolean; tour?: boolean }) {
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
      {label && <span className="text-[11px] text-white text-center leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">{APP_META[id].label}</span>}
    </button>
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
  const [page, setPage] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const pager = useRef<HTMLDivElement>(null);
  const sheet = useDragControls();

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

  const rest = icons.filter((id) => !DOCK.includes(id));
  const ordered = [...FIRST.filter((id) => rest.includes(id)), ...rest.filter((id) => !FIRST.includes(id))];
  const pages = Array.from({ length: Math.ceil(ordered.length / PER_PAGE) }, (_, i) => ordered.slice(i * PER_PAGE, (i + 1) * PER_PAGE));

  function open(id: AppId) {
    setDrawer(false);
    openApp(id);
  }

  // A swipe upward anywhere on the home screen pulls the drawer up.
  function swiped(_: unknown, info: PanInfo) {
    if (info.offset.y < -50 && Math.abs(info.offset.y) > Math.abs(info.offset.x)) setDrawer(true);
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

      <motion.div onPanEnd={swiped} className={`flex-1 min-h-0 flex-col touch-pan-x ${active ? "hidden" : "flex"}`}>
        <div className="flex-1 min-h-0 overflow-hidden px-4 pt-6 landscape:pt-2 [@media(max-height:700px)]:pt-3">
          <div className="mb-4 text-center text-white [text-shadow:0_1px_8px_rgba(10,40,90,0.55)] landscape:hidden [@media(max-height:700px)]:hidden">
            <div className="text-[64px] leading-none font-light tabular-nums">{time}</div>
            <div className="mt-1 text-[13px]">{date}</div>
          </div>
          {hint && (
            <button data-tour="story-note" onClick={hint.go} className="w-full text-left rounded-2xl bg-white/75 backdrop-blur-md border border-white/70 px-4 py-3 text-[#13306b] shadow-lg active:scale-[0.98]">
              <span className="flex justify-between text-[11px] font-bold">
                <span>🧭 下一步</span>
                <span className="opacity-70">{hint.title}</span>
              </span>
              <span className="mt-1 block text-[13px] leading-5 line-clamp-2">{hint.hint}</span>
            </button>
          )}
        </div>

        <div
          ref={pager}
          onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="shrink-0 flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {pages.map((apps, i) => (
            <div key={i} className="w-full shrink-0 snap-center grid grid-cols-4 landscape:grid-cols-8 content-end gap-y-4 justify-items-center px-4 pt-1">
              {apps.map((id) => (
                <Icon key={id} id={id} onOpen={open} />
              ))}
            </div>
          ))}
        </div>

        <div className="shrink-0 flex justify-center gap-2 py-2">
          {pages.length > 1 &&
            pages.map((_, i) => (
              <button key={i} aria-label={`第 ${i + 1} 頁`} onClick={() => pager.current?.scrollTo({ left: i * pager.current.clientWidth, behavior: "smooth" })} className={`h-1.5 rounded-full transition-all ${i === page ? "w-5 bg-white" : "w-1.5 bg-white/55"}`} />
            ))}
        </div>

        <button onClick={() => setDrawer(true)} className="shrink-0 pb-1 text-center text-[11px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)] landscape:hidden">
          <span aria-hidden className="block leading-3">︿</span>
          上滑看全部 app
        </button>
        <div className="mx-3 mb-2 shrink-0 flex justify-around rounded-[26px] bg-white/30 backdrop-blur-xl border border-white/40 py-2.5">
          {DOCK.map((id) => (
            <Icon key={id} id={id} onOpen={open} label={false} />
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {drawer && !active && (
          <motion.div key="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="absolute inset-0 z-10 bg-[#06122e]/45" />
        )}
        {drawer && !active && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-label="所有 app"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            drag="y"
            dragListener={false}
            dragControls={sheet}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 500) && setDrawer(false)}
            className="absolute inset-x-0 bottom-0 z-20 h-[78%] landscape:h-[92%] flex flex-col rounded-t-[28px] bg-[#0d1f4d]/80 backdrop-blur-2xl border-t border-white/30 pb-[env(safe-area-inset-bottom)]"
          >
            {/* only the grip drags the sheet, so the list below still scrolls */}
            <div onPointerDown={(e) => sheet.start(e)} className="shrink-0 touch-none cursor-grab pt-2.5 pb-3">
              <span className="mx-auto block h-1.5 w-12 rounded-full bg-white/70" />
              <div className="mt-2 text-center text-[13px] font-bold text-white">所有 app</div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain grid grid-cols-4 landscape:grid-cols-8 content-start gap-y-5 justify-items-center px-4 pb-6">
              {icons.map((id) => (
                <Icon key={id} id={id} onOpen={open} tour={false} />
              ))}
            </div>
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
          <button onClick={goHome} aria-label="回主畫面" className="h-6 shrink-0 flex items-center justify-center bg-[#0f1c3d]">
            <span className="block h-1.5 w-32 rounded-full bg-white/90" />
          </button>
        </section>
      ))}
    </div>
  );
}
