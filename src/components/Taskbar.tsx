"use client";

import { useDesktopStore } from "@/lib/store";
import { APP_META, AppId } from "@/lib/types";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { writeAutosave } from "@/lib/saves";
import AppIcon from "./AppIcon";
import { useContextMenu } from "@/lib/contextMenu";
import { taskbarMenu, windowMenu } from "@/lib/menus";
import AppTile from "./AppTile";
import StatusIsland from "./StatusIsland";
import { useStoryHint } from "./StoryGuideNote";
import { VinsMark } from "./VinsChrome";
import { avActive } from "@/lib/security";
import { TRACKS, useMusic } from "@/lib/music";

const ALWAYS_UNLOCKED: AppId[] = ["mail", "chat", "browser", "terminal", "assistant", "notes", "folder", "trash", "settings", "store", "gigs", "knowledge"];
const MENU_ORDER: AppId[] = ["mail", "chat", "browser", "notes", "terminal", "assistant", "folder", "wallet", "gigs", "viewer", "archive", "antivirus", "music", "monitor", "pomodoro", "mines", "snake", "paint", "knowledge", "store", "trash", "settings"];

export default function Taskbar() {
  const windows = useDesktopStore((s) => s.windows);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const openApp = useDesktopStore((s) => s.openApp);
  const money = useDesktopStore((s) => s.game.money);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const readMail = useDesktopStore((s) => s.game.readMail);
  const game = useDesktopStore((s) => s.game);
  const shield = game.flags.infected ? "bad" : avActive(game) ? "ok" : game.unlockedApps.includes("antivirus") ? "off" : null;
  const musicPlaying = useMusic((s) => s.playing);
  const musicCur = useMusic((s) => s.current);
  const hint = useStoryHint();
  const anyVisible = windows.some((w) => !w.minimized);
  const toggleDesktop = useDesktopStore((s) => s.toggleDesktop);
  const tuckedCount = useDesktopStore((s) => s.tucked.filter((id) => s.windows.some((w) => w.id === id && w.minimized)).length);
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [shuttingDown, setShuttingDown] = useState(false);
  const router = useRouter();

  function shutdown() {
    setMenuOpen(false);
    setShuttingDown(true);
    const m = useMusic.getState();
    if (m.playing) m.toggle();
    writeAutosave(useDesktopStore.getState().game);
    setTimeout(() => {
      useDesktopStore.setState({ windows: [], loaded: false });
      router.push("/");
    }, 1600);
  }

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }));
      setDate(now.toLocaleDateString("zh-TW", { month: "numeric", day: "numeric" }));
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  const menuApps = MENU_ORDER.filter((id) => ALWAYS_UNLOCKED.includes(id) || unlockedApps.includes(id));

  return (
    <>
      <AnimatePresence>
        {shuttingDown && (
          <motion.div
            key="shutdown"
            className="fixed inset-0 z-[30000] flex flex-col items-center justify-center bg-gradient-to-b from-[#1c3f8a] via-[#2f74ea] to-[#74b9f5] text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <VinsMark className="w-16 h-16 mb-5 drop-shadow-lg" />
            <div className="font-mono text-xl tracking-[0.25em]">VINS_OS</div>
            <div className="mt-3 text-sm text-white/85">正在關機…進度已自動存檔</div>
          </motion.div>
        )}
      </AnimatePresence>
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setMenuOpen(false)} />
          <div className="absolute bottom-[3.25rem] left-1.5 w-56 z-[9999] rounded-[10px] border-2 t-menu-border bg-[#f4f8ff] p-1.5 shadow-2xl vins-slide-in">
            <div className="flex items-center gap-2 px-2 py-1.5 mb-1 rounded-md t-menu-head text-xs font-bold text-white">
              <VinsMark className="w-5 h-5" />
              所有程式
            </div>
            {menuApps.map((id) => (
              <button
                key={id}
                onClick={() => {
                  openApp(id);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs text-[#1d2b4d] hover:bg-[var(--accent)] hover:text-white"
              >
                <AppTile id={id} size={22} />
                {APP_META[id].label}
              </button>
            ))}
            <div className="mt-1.5 pt-2 border-t border-[#c9d8f5] px-2 pb-1 text-[10px] text-[#5a6b8f] flex justify-between">
              <span>已讀信件 {readMail.length}</span>
              <span>NT${money.toLocaleString()}</span>
            </div>
            <button
              onClick={() => {
                setMenuOpen(false);
                useDesktopStore.getState().setTourOpen(true);
              }}
              className="mt-1 w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium text-[#1d2b4d] border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] hover:brightness-95"
            >
              🧭 重新看一次導覽
            </button>
            <button
              onClick={shutdown}
              className="mt-1 w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium text-white bg-gradient-to-b from-[#ff8a7a] to-[#d8453a] border border-[#b8352b] hover:brightness-110"
            >
              ⏻ 關機(回主選單)
            </button>
          </div>
        </>
      )}
      <div
        className="absolute bottom-0 left-0 right-0 h-11 t-task grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 pr-1.5 z-[9999]"
        onContextMenu={(e) => useContextMenu.getState().openMenu(e, taskbarMenu())}
      >
        <div className="min-w-0 flex items-center gap-1.5">
          <button
            data-tour="taskbar-start"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="開始選單"
          className={`ml-1.5 h-8 flex items-center gap-1.5 pl-1 pr-3 rounded-md text-[13px] font-bold text-white tracking-wide [text-shadow:0_1px_1px_rgba(0,30,90,0.5)] hover:bg-white/15 ${
            menuOpen ? "bg-white/20" : ""
          }`}
        >
          <VinsMark className="w-6 h-6 drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]" />
          VINS
        </button>
          <div className="min-w-0 flex items-center gap-2 overflow-x-auto">
          {windows.map((w) => (
            <button
              key={w.id}
              onClick={() => focusWindow(w.id)}
              onContextMenu={(e) => useContextMenu.getState().openMenu(e, windowMenu(w))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs border ${
                w.minimized
                  ? "t-taskbtn-off text-white/90"
                  : "t-taskbtn-on text-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
              } hover:brightness-110`}
            >
              <AppIcon id={w.appId} className="w-3.5 h-3.5" />
              {APP_META[w.appId].label}
            </button>
          ))}
          </div>
        </div>

        {/* The home bar: like a phone's, one tap goes back to the desktop and
            the next tap brings the same windows back. */}
        <button
          onClick={toggleDesktop}
          disabled={windows.length === 0}
          title={anyVisible ? "回桌面(再按一次叫回視窗)" : tuckedCount ? `叫回 ${tuckedCount} 個視窗` : "回桌面"}
          aria-label={anyVisible ? "回桌面" : "叫回視窗"}
          className="group relative h-9 w-28 flex items-center justify-center rounded-full hover:bg-white/15 disabled:hover:bg-transparent disabled:cursor-default"
        >
          <span
            className={`block h-1.5 rounded-full transition-all duration-300 shadow-[0_1px_2px_rgba(0,20,70,0.4)] ${
              !anyVisible && tuckedCount ? "w-10 bg-[#ffd34d]" : "w-16 bg-white"
            } ${windows.length === 0 ? "opacity-50" : "group-hover:w-20"}`}
          />
          {!anyVisible && tuckedCount > 0 && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 min-w-4 h-4 px-1 rounded-full bg-[#ffd34d] text-[#4a3a00] text-[10px] font-bold leading-4">
              {tuckedCount}
            </span>
          )}
        </button>

        <div className="min-w-0 h-full flex items-center justify-end gap-1.5">
        {hint && anyVisible && (
          <button
            onClick={hint.go}
            title={`下一步(${hint.title}):${hint.hint}`}
            className="vins-fadein h-8 max-w-[300px] min-w-0 flex items-center gap-1.5 pl-2 pr-3 rounded-md bg-[#d9f3ff] border border-[#9fd6ef] text-[11.5px] text-[#174a63] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] hover:brightness-105"
          >
            <span className="font-bold shrink-0">🧭 下一步</span>
            <span className="truncate">{hint.hint}</span>
          </button>
        )}
        <StatusIsland />
        <div className="flex items-center gap-2 text-white text-xs h-8 px-3 rounded-md t-clock border">
          {musicPlaying && (
            <button
              onClick={() => openApp("music")}
              title={`正在播放:${TRACKS.find((t) => t.id === musicCur)?.title ?? ""}`}
              className="text-sm leading-none animate-pulse"
            >
              🎵
            </button>
          )}
          {shield && (
            <button
              onClick={() => openApp("antivirus")}
              title={shield === "ok" ? "小盾防護:運作中" : shield === "off" ? "小盾防護:已關閉" : "小盾防護:偵測到異常!"}
              className={`text-sm leading-none ${shield === "bad" ? "animate-pulse" : ""}`}
            >
              {shield === "ok" ? "🛡️" : shield === "off" ? "⚠️" : "🚨"}
            </button>
          )}
          <span className="flex flex-col leading-[1.05] text-center">
            <span>{time}</span>
            <span className="text-[9px] opacity-80">{date}</span>
          </span>
        </div>
        </div>
      </div>
    </>
  );
}
