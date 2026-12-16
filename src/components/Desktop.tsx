"use client";

import { AnimatePresence } from "framer-motion";
import { TASKBAR_H, useDesktopStore } from "@/lib/store";
import { useGameSave } from "@/lib/useGameSave";
import DesktopIcon from "./DesktopIcon";
import Window from "./Window";
import Taskbar from "./Taskbar";
import ToastHost from "./ToastHost";
import PhoneShell from "./PhoneShell";
import { usePhone } from "@/lib/usePhone";
import MusicEngine from "./MusicEngine";
import KnowledgeNote from "./KnowledgeNote";
import StoryGuideNote from "./StoryGuideNote";
import OnboardingTour from "./OnboardingTour";
import Corruption from "./effects/Corruption";
import { storyChapter } from "@/lib/story";
import ChapterCard from "./ChapterCard";
import StartFlow, { type Stage } from "./StartFlow";
import { useRef, useState } from "react";
import Wallpaper from "./Wallpaper";
import Seeds from "./effects/Seeds";
import QuestCheer from "./effects/QuestCheer";
import { THEMES, DEFAULT_PREFS } from "@/lib/prefs";
import AppRenderer from "./AppRenderer";
import ChatWatcher from "./ChatWatcher";
import ContextMenu from "./ContextMenu";
import StickyNotes from "./StickyNotes";
import { useContextMenu } from "@/lib/contextMenu";
import { desktopMenu } from "@/lib/menus";
import { useEffect } from "react";
import { AppId } from "@/lib/types";

const ALL_ICON_ORDER: AppId[] = [
  "mail",
  "chat",
  "browser",
  "notes",
  "terminal",
  "assistant",
  "folder",
  "trash",
  "wallet",
  "settings",
  "store",
  "gigs",
  "viewer",
  "archive",
  "antivirus",
  "music",
  "knowledge",
  "monitor",
  "pomodoro",
  "mines",
  "snake",
  "paint",
];

// These never needed a story trigger — always show them regardless of what
// an older save's unlockedApps array happened to contain at the time.
const ALWAYS_UNLOCKED: AppId[] = ["mail", "chat", "browser", "terminal", "assistant", "notes", "folder", "trash", "settings", "store", "gigs", "knowledge"];

const ICON_GRID_X = 24;
const ICON_GRID_Y = 24;
const ICON_GRID_STEP_Y = 112;
const ICON_GRID_STEP_X = 116;


function defaultIconPos(index: number) {
  const viewH = typeof window === "undefined" ? 700 : window.innerHeight;
  const perColumn = Math.max(1, Math.floor((viewH - TASKBAR_H - ICON_GRID_Y) / ICON_GRID_STEP_Y));
  const col = Math.floor(index / perColumn);
  const row = index % perColumn;
  return { x: ICON_GRID_X + col * ICON_GRID_STEP_X, y: ICON_GRID_Y + row * ICON_GRID_STEP_Y };
}

export default function Desktop() {
  useGameSave();
  const phone = usePhone();
  const [stage, setStage] = useState<Stage>("launch");
  const windows = useDesktopStore((s) => s.windows);
  const switching = useDesktopStore((s) => s.switching);
  const setSwitching = useDesktopStore((s) => s.setSwitching);
  const downOnDesktop = useRef(false);
  const [selected, setSelected] = useState<AppId[]>([]);
  const [band, setBand] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const bandStart = useRef<{ x: number; y: number } | null>(null);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);
  const iconPositions = useDesktopStore((s) => s.iconPositions);
  const moveIcon = useDesktopStore((s) => s.moveIcon);
  const prefs = useDesktopStore((s) => s.prefs);
  const risk = useDesktopStore((s) => s.game.risk);
  const infected = useDesktopStore((s) => s.game.flags.infected === true);
  const chapterSeen = useDesktopStore((s) => !!s.game.flags[`chapter_card_${storyChapter(s.game)}`]);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    if (phone) return;
    const { fitWindows } = useDesktopStore.getState();
    fitWindows();
    window.addEventListener("resize", fitWindows);
    return () => window.removeEventListener("resize", fitWindows);
  }, [phone]);

  // F5 refreshes the desktop instead of reloading the whole page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") useDesktopStore.getState().setSwitching(false);
      if (e.key !== "F5") return;
      e.preventDefault();
      setRefreshKey((k) => k + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const icons = ALL_ICON_ORDER.filter(
    (id) => ALWAYS_UNLOCKED.includes(id) || unlockedApps.includes(id)
  );
  const posOf = (id: AppId) => iconPositions[id] ?? defaultIconPos(icons.indexOf(id));

  // Dragging one of several selected icons carries the whole group.
  function move(id: AppId, x: number, y: number) {
    if (!selected.includes(id)) {
      setSelected([]);
      return moveIcon(id, x, y);
    }
    const from = posOf(id);
    const group = selected.map((s) => ({ id: s, ...posOf(s) }));
    // stop at the edge together, so the group keeps its shape
    const dx = Math.max(x - from.x, -Math.min(...group.map((g) => g.x)));
    const dy = Math.max(y - from.y, -Math.min(...group.map((g) => g.y)));
    group.forEach((g) => moveIcon(g.id, g.x + dx, g.y + dy));
  }

  // In the switcher every window shrinks into its own cell of a grid.
  function slotOf(i: number) {
    const w = windows[i];
    const cols = Math.ceil(Math.sqrt(windows.length));
    const rows = Math.ceil(windows.length / cols);
    const margin = 48;
    const gap = 32;
    const cellW = (window.innerWidth - margin * 2 - gap * (cols - 1)) / cols;
    const cellH = (window.innerHeight - TASKBAR_H - margin * 2 - gap * (rows - 1)) / rows;
    const scale = Math.min(0.7, cellW / w.width, cellH / w.height);
    const x = margin + (i % cols) * (cellW + gap) + cellW / 2 - (w.x + w.width / 2);
    const y = margin + Math.floor(i / cols) * (cellH + gap) + cellH / 2 - (w.y + w.height / 2);
    return { x, y, scale };
  }

  function stretch(e: React.PointerEvent<HTMLDivElement>) {
    const start = bandStart.current;
    if (!start) return;
    const x = Math.min(start.x, e.clientX);
    const y = Math.min(start.y, e.clientY);
    const w = Math.abs(e.clientX - start.x);
    const h = Math.abs(e.clientY - start.y);
    if (!band && w < 4 && h < 4) return;
    downOnDesktop.current = false; // a drag is not the "show desktop" click
    setBand({ x, y, w, h });
    const hit = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-tour^="icon-"]')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.left < x + w && r.right > x && r.top < y + h && r.bottom > y;
    });
    setSelected(hit.map((el) => el.dataset.tour!.slice(5) as AppId));
  }

  function release() {
    bandStart.current = null;
    setBand(null);
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#74b9f5] ${phone ? "phone h-dvh" : "h-screen"}`}
      style={THEMES[loaded ? prefs.theme : DEFAULT_PREFS.theme].vars as React.CSSProperties}
      onMouseDown={(e) => {
        downOnDesktop.current = e.button === 0 && e.target === e.currentTarget;
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 || e.target !== e.currentTarget) return;
        bandStart.current = { x: e.clientX, y: e.clientY };
        setSelected([]);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={stretch}
      onPointerUp={release}
      onPointerCancel={release}
      onClick={(e) => {
        // A click on bare desktop (not an icon, note or window) tucks every
        // open window into the taskbar so the desktop and its notes show; a
        // second click brings those same windows back, in the same stacking
        // order. Both press and release must land on the desktop: dragging a
        // window and letting go over empty space doesn't count.
        if (!downOnDesktop.current || e.target !== e.currentTarget) return;
        downOnDesktop.current = false;
        useDesktopStore.getState().toggleDesktop();
      }}
      onContextMenu={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("input, textarea")) return;
        useContextMenu.getState().openMenu(e, desktopMenu({ x: e.clientX, y: e.clientY }, refresh));
      }}
    >
      {loaded && (
        <>
          <Wallpaper kind={prefs.wallpaper} custom={prefs.customWallpaper} risk={risk} infected={infected} />
          <Seeds ash={infected || risk >= 70} count={phone ? 14 : 30} />

          {phone ? (
            <>
              <PhoneShell icons={icons} />
              <KnowledgeNote watchOnly />
            </>
          ) : (
            <>
              {icons.map((id, i) => {
                const pos = iconPositions[id] ?? defaultIconPos(i);
                return (
                  <DesktopIcon key={`${id}-${refreshKey}`} appId={id} x={pos.x} y={pos.y} selected={selected.includes(id)} onOpen={openApp} onMove={move} />
                );
              })}

              {/* Windows get their own layer, so however high their stacking
                  numbers climb they stay under the taskbar, the tour and menus. */}
              <div className={`absolute inset-0 pointer-events-none ${switching ? "z-[9990]" : "z-[5]"}`}>
                {switching && (
                  <div onClick={() => setSwitching(false)} className="absolute inset-0 pointer-events-auto bg-[#06122e]/60 backdrop-blur-sm">
                    <p className="pt-4 text-center text-[13px] text-white">
                      {windows.length ? "點一個視窗切換過去,按 ✕ 關掉,點空白處返回" : "目前沒有開啟的視窗"}
                    </p>
                  </div>
                )}
                <AnimatePresence>
                  {windows.map((w, i) => (
                    <Window key={w.id} win={w} slot={switching ? slotOf(i) : undefined}>
                      <AppRenderer appId={w.appId} />
                    </Window>
                  ))}
                </AnimatePresence>
              </div>

              {band && (
                <div
                  aria-hidden
                  className="fixed z-[4] pointer-events-none border border-[#bfe4ff] bg-[#2f7bff]/25 shadow-[0_0_12px_rgba(79,216,255,0.6)]"
                  style={{ left: band.x, top: band.y, width: band.w, height: band.h }}
                />
              )}

              <StickyNotes />
              <Taskbar />
              <KnowledgeNote />
              <StoryGuideNote />
            </>
          )}
          {infected && stage === "play" && chapterSeen && <Corruption />}
          <OnboardingTour />
          {stage === "play" && <ChapterCard />}
          {stage === "play" && <QuestCheer />}
          <MusicEngine />
          <ChatWatcher />
          <ToastHost />
          <ContextMenu />
        </>
      )}
      <StartFlow stage={stage} setStage={setStage} />
    </div>
  );
}
