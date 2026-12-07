"use client";

import { useRef } from "react";
import { AppId, APP_META } from "@/lib/types";
import { useDesktopStore } from "@/lib/store";
import { ICON_SIZES } from "@/lib/prefs";
import { INCIDENT_CLOSURE } from "@/lib/incident";
import AppTile from "./AppTile";

const DRAG_THRESHOLD = 4;

export default function DesktopIcon({
  appId,
  x,
  y,
  onOpen,
  onMove,
}: {
  appId: AppId;
  x: number;
  y: number;
  onOpen: (id: AppId) => void;
  onMove: (id: AppId, x: number, y: number) => void;
}) {
  const meta = APP_META[appId];
  const iconSize = useDesktopStore((s) => s.prefs.iconSize);
  const newMessage = useDesktopStore((s) => appId === "assistant" && !s.game.readMail.includes(INCIDENT_CLOSURE));
  const px = ICON_SIZES.find((s) => s.id === iconSize)?.px ?? 48;
  const drag = useRef<{
    startX: number;
    startY: number;
    ox: number;
    oy: number;
    dragging: boolean;
  } | null>(null);

  const dragged = useRef(false);

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    dragged.current = false;
    const el = e.currentTarget;
    drag.current = { startX: e.clientX, startY: e.clientY, ox: x, oy: y, dragging: false };
    el.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.dragging = true;
    dragged.current = true;
    onMove(appId, Math.max(0, d.ox + dx), Math.max(0, d.oy + dy));
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (d?.dragging) e.preventDefault();
  }

  return (
    <button
      style={{ left: x, top: y }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onClick={(e) => { if (e.detail === 0 || (newMessage && !dragged.current)) onOpen(appId); }}
      onDoubleClick={() => onOpen(appId)}
      className="absolute flex flex-col items-center gap-1.5 w-20 p-2 rounded-md cursor-default select-none hover:bg-white/20 focus:bg-[#2f6fd8]/40 outline-none touch-none"
    >
      <span className="relative">
        <AppTile id={appId} size={px} />
        {newMessage && <span aria-label="有待處理的訊息" className="absolute -right-1 -top-1 z-10 size-3.5 rounded-full bg-[#e54843] ring-2 ring-white" />}
      </span>
      <span className="text-xs text-white text-center px-1.5 py-0.5 rounded [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">
        {meta.label}
      </span>
    </button>
  );
}
