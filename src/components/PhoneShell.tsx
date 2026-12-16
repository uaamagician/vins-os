"use client";

import { iconBurst } from "./effects/IconBurst";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { APP_META, type AppId } from "@/lib/types";
import { visibleMails } from "@/lib/story";
import { unreadChat } from "@/lib/chat";
import { useMusic } from "@/lib/music";
import AppIcon from "./AppIcon";
import { tapDelay } from "./InkIcon";
import AppTile from "./AppTile";
import AppRenderer from "./AppRenderer";
import RiskMeter from "./RiskMeter";
import { useStoryHint } from "./StoryGuideNote";

// Where the last tapped icon sat, so its app can grow out of it.
function aim(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  document.documentElement.style.setProperty("--open-x", `${r.x + r.width / 2}px`);
  document.documentElement.style.setProperty("--open-y", `${r.y + r.height / 2 - 28}px`);
}

// The same desktop, laid out the way a phone would: home pages you swipe through,
// one app at a time filling the screen, and a bar at the bottom that never leaves.
// Tapping the bar shows the open apps as cards; swiping it up goes home.

// The first page holds what the story sends you to; the rest follow.
const FIRST: AppId[] = ["mail", "chat", "browser", "terminal", "gigs", "folder", "knowledge", "assistant", "notes", "store", "settings", "trash"];
const PER_PAGE = 9; // three rows of three, so a new player already has two pages

function Icon({ id, onOpen, tour }: { id: AppId; onOpen: (id: AppId) => void; tour: boolean }) {
  const badge = useDesktopStore((s) => (id === "chat" ? unreadChat(s.game).length : id === "mail" ? visibleMails(s.game).filter(m => !s.game.readMail.includes(m.id)).length : 0));
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(waiting.current), []);
  return (
    <button data-tour={tour ? `icon-${id}` : undefined} onClick={(e) => { iconBurst(e.currentTarget); aim(e.currentTarget); clearTimeout(waiting.current); waiting.current = setTimeout(() => onOpen(id), tapDelay(id)); }} aria-label={APP_META[id].label} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
      <span className="relative">
        <AppTile id={id} size={46} badge={badge} />
        {badge > 0 && (
          <span className="absolute -top-1 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#e5532d] border-2 border-white text-white text-[10px] font-bold leading-4 text-center">
            {badge}
          </span>
        )}
      </span>
      <span className="text-[13px] font-medium text-white text-center leading-tight whitespace-nowrap [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">{APP_META[id].label}</span>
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
      <div className="phone-grid shrink-0 overflow-hidden">
        <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} inert={i !== current} className="w-full shrink-0 grid grid-cols-3 grid-rows-[repeat(3,4.75rem)] gap-y-3 landscape:gap-y-0 justify-items-center content-start px-6 pt-1">
              {ids.slice(i * PER_PAGE, (i + 1) * PER_PAGE).map((id) => (
                <Icon key={id} id={id} onOpen={onOpen} tour={tour} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="shrink-0 phone-pages h-11 flex items-center justify-center">
        {count > 1 &&
          Array.from({ length: count }, (_, i) => (
            <button key={i} aria-label={`第 ${i + 1} 頁`} aria-current={i === current ? "page" : undefined} onClick={() => setPage(i)} className="h-11 w-11 grid place-items-center">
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
  const selectedMail = useDesktopStore((s) => s.appArgs.mail);
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [guide, setGuide] = useState(false);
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
    <div className="absolute inset-0 z-[5] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] select-none">
      <div className="phone-status h-7 shrink-0 flex items-center justify-between px-4 text-[12px] font-bold text-white bg-black/25 backdrop-blur-sm">
        <span className="tabular-nums">{time}</span>
        <span className="flex items-center gap-2">
          {playing && <span aria-label="正在播放音樂">🎵</span>}
          <RiskMeter risk={risk} className="w-10" />
          <span className="tabular-nums">NT${money.toLocaleString()}</span>
        </span>
      </div>

      <Pager ids={ordered} onOpen={open} onSwipeUp={() => setDrawer(true)} tour className={`phone-home flex-1 min-h-0 ${active || switching ? "hidden" : ""}`}>
        <div className="phone-summary flex-1 min-h-0 px-4 flex flex-col justify-evenly">
          <div className="phone-clock text-center text-white [text-shadow:0_1px_8px_rgba(10,40,90,0.75)]">
            <div className="text-[58px] leading-none font-light tabular-nums">{time}</div>
            <div className="mt-1 text-sm">{date}</div>
          </div>
          {hint && (
            <button data-tour="story-note" onClick={hint.go} className="w-full text-left rounded-2xl bg-white/95 border border-white px-4 py-3 text-[#13306b] shadow-lg active:scale-[0.98]">
              <span className="flex justify-between text-xs font-bold text-[#285ba6]">
                <span>{hint.title} {hint.quest && ` · ${hint.quest.index}/${hint.quest.total}`}</span>
                <span>下一步 →</span>
              </span>
              <span className="mt-1 block text-base font-bold">{hint.quest?.step.title ?? hint.hint}</span>
              {hint.quest && <span className="phone-description mt-1 block text-sm leading-5 break-all line-clamp-2">{hint.hint}</span>}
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
            className="absolute inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] max-h-[75%] overflow-y-auto z-20 rounded-t-[28px] bg-[#0d1f4d]/85 backdrop-blur-2xl border-t border-white/30"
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
          const here = hint?.quest?.step.app === w.appId && (!hint.quest.step.mailId || selectedMail === hint.quest.step.mailId);
          return (
            <div key={w.id} data-card={w.id} className={switching ? "w-full h-[76%] shrink-0 snap-center flex flex-col gap-2" : w.id === active?.id ? "flex-1 min-h-0 flex flex-col" : "hidden"}>
              {switching && (
                <div className="shrink-0 flex items-center justify-between text-white text-[13px] font-bold">
                  <span>{name}</span>
                  <button onClick={() => closeWindow(w.id)} aria-label={`關閉${name}`} className="h-10 w-10 rounded-full bg-white/20">
                    ✕
                  </button>
                </div>
              )}
              <div className={`relative flex-1 min-h-0 flex flex-col ${switching ? "overflow-hidden rounded-2xl shadow-2xl" : ""}`}>
                <section
                  aria-label={name}
                  inert={switching}
                  className={`flex flex-col bg-[#f3f7ff] text-[#1d2b4d] select-text ${switching ? "absolute top-0 left-0 origin-top-left w-[151.5%] h-[151.5%] scale-[0.66]" : "flex-1 min-h-0 phone-open"}`}
                >
                  <header className="h-11 shrink-0 grid grid-cols-[5rem_1fr_5rem] items-center t-title text-white">
                    <button onClick={() => { setGuide(false); goHome(); }} className="h-full text-left pl-3 text-[13px]">
                      ‹ 主畫面
                    </button>
                    <span className="flex items-center justify-center gap-2 text-sm font-bold">
                      <AppIcon id={w.appId} className="w-6 h-6 shrink-0" opened={!switching && w.id === active?.id} />
                      <span className="truncate">{name}</span>
                    </span>
                    <button onClick={() => closeWindow(w.id)} className="h-full text-sm">關閉</button>
                  </header>
                  {hint && (
                    <div className="phone-hint flex shrink-0 items-stretch bg-[#eaf3ff] text-[#174581] border-b border-[#c0d4eb]">
                      <button onClick={() => setGuide(!guide)} aria-expanded={guide} className="flex-1 min-w-0 px-3 text-left text-sm py-2 truncate">
                        <strong>{hint.quest ? `${hint.quest.index}/${hint.quest.total}　` : ""}</strong>
                        {hint.quest?.step.title ?? hint.hint} {guide ? "⌃" : "⌄"}
                      </button>
                      <button onClick={() => { if (here) setGuide(!guide); else { setGuide(false); hint.go(); } }} className="shrink-0 border-l border-[#c0d4eb] px-4 font-bold text-sm">{here ? (guide ? "收起" : "提示") : "前往 →"}</button>
                    </div>
                  )}
                  {guide && hint && <p className="shrink-0 max-h-[25%] overflow-y-auto px-4 py-3 bg-white text-sm leading-6 break-words whitespace-pre-line">
                    {(hint.quest && (hint.quest.chapter === 1 || hint.quest.step.app === "mail") ? hint.quest.step.body : hint.hint).replace(/雙擊/g, "點一下").replace(/桌面上的/g, "主畫面上的")}
                  </p>}
                  <div data-app={w.appId} className="phone-app flex-1 min-h-0 overflow-auto">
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

      {switching && windows.length > 1 && (
        <button onClick={() => windows.forEach((w) => closeWindow(w.id))} className="absolute z-20 left-1/2 -translate-x-1/2 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] h-10 px-5 rounded-full bg-white/90 text-[#13306b] text-sm font-bold shadow-lg active:scale-95">
          全部關閉
        </button>
      )}

      {/* pictures only: home, the bar that switches apps, and the task list */}
      <nav aria-label="遊戲操作" className="phone-dock relative z-30 h-14 shrink-0 grid grid-cols-[1fr_1.4fr_1fr] items-center px-3 text-white bg-[#0f2347]/90 backdrop-blur-xl border-t border-white/15">
        <button aria-label="主畫面" aria-current={!active && !switching ? "page" : undefined} onClick={() => { setDrawer(false); setGuide(false); goHome(); }} className="dock-key">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.500 1.500H15v-6H9v6H5.500A1.500 1.500 0 0 1 4 19Z" /></svg>
        </button>
        <motion.button
          onPointerDownCapture={() => (barSwiped.current = false)}
          onPanStart={() => (barSwiped.current = true)}
          onPanEnd={(_, info) => info.offset.y < -20 && pullBar()}
          onClick={() => !barSwiped.current && tapBar()}
          aria-label="切換 app"
          aria-pressed={switching}
          className="dock-key touch-none"
        >
          <span className="relative block h-1.5 w-24 rounded-full bg-white shadow-[0_0_10px_rgba(143,230,255,0.55)]">
            {windows.length > 0 && (
              <span aria-label={`開著 ${windows.length} 個`} className="absolute -top-3.5 -right-3 min-w-5 h-5 px-1 rounded-full bg-[#4fd8ff] text-[#0b1c3d] text-[11px] font-bold leading-5 text-center">
                {windows.length}
              </span>
            )}
          </span>
        </motion.button>
        <button aria-label="任務清單" aria-current={active?.appId === "notes" && !switching ? "page" : undefined} onClick={() => { setGuide(false); open("notes"); }} className="dock-key">
          <svg viewBox="0 0 24 24" aria-hidden><path d="m3.500 6.500 1.800 1.800 3-3.300M3.500 16.500l1.800 1.800 3-3.300M12 7h8.500M12 17h8.500" /></svg>
        </button>
      </nav>
    </div>
  );
}
