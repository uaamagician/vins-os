"use client";

import { AnimatePresence } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { useGameSave } from "@/lib/useGameSave";
import DesktopIcon from "./DesktopIcon";
import Window from "./Window";
import Taskbar from "./Taskbar";
import ToastHost from "./ToastHost";
import MusicEngine from "./MusicEngine";
import KnowledgeNote from "./KnowledgeNote";
import StoryGuideNote from "./StoryGuideNote";
import OnboardingTour from "./OnboardingTour";
import ChapterCard from "./ChapterCard";
import StartFlow, { type Stage } from "./StartFlow";
import { useRef, useState } from "react";
import Wallpaper from "./Wallpaper";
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
const TASKBAR_H = 44;

function defaultIconPos(index: number) {
  const viewH = typeof window === "undefined" ? 700 : window.innerHeight;
  const perColumn = Math.max(1, Math.floor((viewH - TASKBAR_H - ICON_GRID_Y) / ICON_GRID_STEP_Y));
  const col = Math.floor(index / perColumn);
  const row = index % perColumn;
  return { x: ICON_GRID_X + col * ICON_GRID_STEP_X, y: ICON_GRID_Y + row * ICON_GRID_STEP_Y };
}

export default function Desktop() {
  useGameSave();
  const [stage, setStage] = useState<Stage>("boot");
  const windows = useDesktopStore((s) => s.windows);
  const downOnDesktop = useRef(false);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);
  const iconPositions = useDesktopStore((s) => s.iconPositions);
  const moveIcon = useDesktopStore((s) => s.moveIcon);
  const prefs = useDesktopStore((s) => s.prefs);
  const risk = useDesktopStore((s) => s.game.risk);
  const infected = useDesktopStore((s) => s.game.flags.infected === true);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  // F5 refreshes the desktop instead of reloading the whole page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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

  return (
    <div
      className="relative w-full h-screen overflow-hidden bg-[#74b9f5]"
      style={THEMES[loaded ? prefs.theme : DEFAULT_PREFS.theme].vars as React.CSSProperties}
      onMouseDown={(e) => {
        downOnDesktop.current = e.button === 0 && e.target === e.currentTarget;
      }}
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

          {icons.map((id, i) => {
            const pos = iconPositions[id] ?? defaultIconPos(i);
            return (
              <DesktopIcon key={`${id}-${refreshKey}`} appId={id} x={pos.x} y={pos.y} onOpen={openApp} onMove={moveIcon} />
            );
          })}

          {/* Windows get their own layer, so however high their stacking
              numbers climb they stay under the taskbar, the tour and menus. */}
          <div className="absolute inset-0 z-[5] pointer-events-none">
            <AnimatePresence>
              {windows.map((w) => (
                <Window key={w.id} win={w}>
                  <AppRenderer appId={w.appId} />
                </Window>
              ))}
            </AnimatePresence>
          </div>

          <StickyNotes />
          <Taskbar />
          <KnowledgeNote />
          <StoryGuideNote />
          <OnboardingTour />
          <ChapterCard />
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
