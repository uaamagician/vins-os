"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { WindowState, APP_META } from "@/lib/types";
import { TASKBAR_H, useDesktopStore } from "@/lib/store";
import AppIcon from "./AppIcon";
import { WinControls } from "./VinsChrome";
import { useContextMenu } from "@/lib/contextMenu";
import { windowMenu } from "@/lib/menus";

const MIN_W = 320;
const MIN_H = 220;

type Dir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const HANDLES: { dir: Dir; cls: string; cursor: string }[] = [
  { dir: "n", cls: "top-0 left-3 right-3 h-1.5", cursor: "ns-resize" },
  { dir: "s", cls: "bottom-0 left-3 right-3 h-1.5", cursor: "ns-resize" },
  { dir: "w", cls: "left-0 top-3 bottom-3 w-1.5", cursor: "ew-resize" },
  { dir: "e", cls: "right-0 top-3 bottom-3 w-1.5", cursor: "ew-resize" },
  { dir: "nw", cls: "top-0 left-0 w-3 h-3", cursor: "nwse-resize" },
  { dir: "ne", cls: "top-0 right-0 w-3 h-3", cursor: "nesw-resize" },
  { dir: "sw", cls: "bottom-0 left-0 w-3 h-3", cursor: "nesw-resize" },
  { dir: "se", cls: "bottom-0 right-0 w-4 h-4", cursor: "nwse-resize" },
];

export default function Window({
  win,
  slot,
  children,
}: {
  win: WindowState;
  /** Set while the switcher is open: where this window sits as a preview. */
  slot?: { x: number; y: number; scale: number };
  children: React.ReactNode;
}) {
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const moveWindow = useDesktopStore((s) => s.moveWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const resizeWindow = useDesktopStore((s) => s.resizeWindow);
  const toggleMaximize = useDesktopStore((s) => s.toggleMaximize);
  const isTop = useDesktopStore(
    (s) => Math.max(...s.windows.filter((w) => !w.minimized).map((w) => w.zIndex)) === win.zIndex
  );
  const drag = useRef<{ id: number; dir?: Dir; mx: number; my: number; rect: WindowState } | null>(null);

  // a window grows out of its desktop icon
  const [from] = useState(() => {
    const icon = document.querySelector(`[data-tour="icon-${win.appId}"]`)?.getBoundingClientRect();
    return icon
      ? { opacity: 0, scale: 0.12, x: icon.x + icon.width / 2 - (win.x + win.width / 2), y: icon.y + icon.height / 2 - (win.y + win.height / 2) }
      : { opacity: 0, scale: 0.92, x: 0, y: 0 };
  });

  if (win.minimized && !slot) return null;

  const meta = APP_META[win.appId];
  const maximized = !!win.restore;

  function begin(e: React.PointerEvent<HTMLDivElement>, dir?: Dir) {
    if (slot || maximized || !e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, dir, mx: e.clientX, my: e.clientY, rect: win };
  }

  function update(e: React.PointerEvent) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const { dir, rect: { x, y, width, height } } = start;
    const dx = e.clientX - start.mx;
    const dy = e.clientY - start.my;
    if (!dir) return moveWindow(win.id, x + dx, y + dy);

    // Keep the opposite edge anchored, even when the pointer leaves the desktop.
    const left = dir.includes("w") ? Math.max(0, Math.min(x + dx, x + width - MIN_W)) : x;
    const top = dir.includes("n") ? Math.max(0, Math.min(y + dy, y + height - MIN_H)) : y;
    const right = dir.includes("e") ? Math.min(window.innerWidth, x + Math.max(MIN_W, width + dx)) : x + width;
    const bottom = dir.includes("s") ? Math.min(window.innerHeight - TASKBAR_H, y + Math.max(MIN_H, height + dy)) : y + height;
    resizeWindow(win.id, left, top, right - left, bottom - top);
  }

  return (
    <motion.div
      initial={from}
      animate={slot ? { opacity: 1, ...slot } : { opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      onPointerMove={update}
      onLostPointerCapture={(e) => { if (drag.current?.id === e.pointerId) drag.current = null; }}
      onPointerDown={() => !slot && !isTop && focusWindow(win.id)}
      onContextMenu={(e) => {
        // Inside a window only text fields get the browser's own menu.
        const t = e.target as HTMLElement;
        if (t.closest("input, textarea, [contenteditable=true]")) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      className={`absolute pointer-events-auto flex flex-col overflow-hidden border-2 ${
        maximized ? "rounded-none" : "rounded-[10px]"
      } ${
        isTop
          ? "t-border shadow-[0_16px_40px_-8px_rgba(0,0,0,0.5)]"
          : "t-border-off shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)]"
      } bg-[#f3f7ff]`}
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      }}
    >
      <div
        onPointerDown={(e) => begin(e)}
        onDoubleClick={() => toggleMaximize(win.id)}
        onContextMenu={(e) => useContextMenu.getState().openMenu(e, windowMenu(win))}
        className={`flex items-center justify-between pl-2.5 pr-1.5 h-8 shrink-0 touch-none select-none ${
          maximized ? "cursor-default" : "cursor-move"
        } ${
          isTop ? "t-title" : "t-title-off"
        }`}
      >
        <span className="text-xs font-bold text-white flex items-center gap-2 [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
          <AppIcon opened id={win.appId} className="w-4 h-4 text-white" />
          <span>{meta.label}</span>
        </span>
        <WinControls
          onMin={() => minimizeWindow(win.id)}
          onMax={() => toggleMaximize(win.id)}
          onClose={() => closeWindow(win.id)}
          maximized={maximized}
        />
      </div>
      <div inert={!!slot} className="flex-1 overflow-auto bg-[#f3f7ff] text-[#1d2b4d]">{children}</div>
      {slot && (
        <div className="absolute inset-0 z-20">
          <button onClick={() => focusWindow(win.id)} aria-label={`切換到${meta.label}`} className="absolute inset-0 rounded-[8px] hover:bg-[#2f7bff]/15 hover:ring-[6px] hover:ring-inset hover:ring-[#4fd8ff]" />
          {/* drawn at full size however small the preview is */}
          <button
            onClick={() => closeWindow(win.id)}
            aria-label={`關閉${meta.label}`}
            className="absolute top-1 right-1 origin-top-right h-7 w-7 rounded-full bg-[#e5532d] border-2 border-white text-white text-sm font-bold leading-none shadow-lg"
            style={{ transform: `scale(${1 / slot.scale})` }}
          >
            ✕
          </button>
        </div>
      )}
      {!maximized &&
        HANDLES.map((h) => (
          <div
            key={h.dir}
            onPointerDown={(e) => begin(e, h.dir)}
            className={`absolute touch-none z-10 ${h.cls}`}
            style={{ cursor: h.cursor }}
          />
        ))}
    </motion.div>
  );
}
