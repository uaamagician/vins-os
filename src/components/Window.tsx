"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { WindowState, APP_META } from "@/lib/types";
import { useDesktopStore } from "@/lib/store";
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
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);

  if (win.minimized && !slot) return null;

  const meta = APP_META[win.appId];
  const maximized = !!win.restore;

  function onDragStart(e: React.MouseEvent) {
    focusWindow(win.id);
    if (maximized) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, ox: win.x, oy: win.y };
    window.addEventListener("mousemove", onDragMove);
    window.addEventListener("mouseup", onDragEnd);
  }
  function onDragMove(e: MouseEvent) {
    const d = dragRef.current;
    if (!d) return;
    moveWindow(win.id, d.ox + (e.clientX - d.startX), Math.max(0, d.oy + (e.clientY - d.startY)));
  }
  function onDragEnd() {
    dragRef.current = null;
    window.removeEventListener("mousemove", onDragMove);
    window.removeEventListener("mouseup", onDragEnd);
  }

  function startResize(dir: Dir, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (maximized) return;
    focusWindow(win.id);
    const start = { mx: e.clientX, my: e.clientY, x: win.x, y: win.y, w: win.width, h: win.height };

    function onMove(ev: MouseEvent) {
      const dx = ev.clientX - start.mx;
      const dy = ev.clientY - start.my;
      let { x, y, w, h } = start;
      if (dir.includes("e")) w = Math.max(MIN_W, start.w + dx);
      if (dir.includes("s")) h = Math.max(MIN_H, start.h + dy);
      if (dir.includes("w")) {
        w = Math.max(MIN_W, start.w - dx);
        x = start.x + (start.w - w);
      }
      if (dir.includes("n")) {
        h = Math.max(MIN_H, start.h - dy);
        y = Math.max(0, start.y + (start.h - h));
        h = start.h + (start.y - y);
      }
      resizeWindow(win.id, x, y, w, h);
    }
    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={slot ? { opacity: 1, ...slot } : { opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      onMouseDown={() => !slot && focusWindow(win.id)}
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
        onMouseDown={onDragStart}
        onDoubleClick={() => toggleMaximize(win.id)}
        onContextMenu={(e) => useContextMenu.getState().openMenu(e, windowMenu(win))}
        className={`flex items-center justify-between pl-2.5 pr-1.5 h-8 shrink-0 select-none ${
          maximized ? "cursor-default" : "cursor-move"
        } ${
          isTop ? "t-title" : "t-title-off"
        }`}
      >
        <span className="text-xs font-bold text-white flex items-center gap-2 [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
          <AppIcon id={win.appId} className="w-4 h-4 text-white" />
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
            onMouseDown={(e) => startResize(h.dir, e)}
            className={`absolute z-10 ${h.cls}`}
            style={{ cursor: h.cursor }}
          />
        ))}
    </motion.div>
  );
}
