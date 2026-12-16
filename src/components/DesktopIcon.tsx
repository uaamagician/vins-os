"use client";

import { iconBurst } from "./effects/IconBurst";
import { useRef } from "react";
import { AppId, APP_META } from "@/lib/types";
import { useDesktopStore } from "@/lib/store";
import { ICON_SIZES } from "@/lib/prefs";
import AppTile from "./AppTile";
import { visibleMails } from "@/lib/story";
import { unreadChat } from "@/lib/chat";
import { useContextMenu } from "@/lib/contextMenu";
import { iconMenu } from "@/lib/menus";

const DRAG_THRESHOLD = 4;

export default function DesktopIcon({
  appId,
  x,
  y,
  selected = false,
  onOpen,
  onMove,
}: {
  appId: AppId;
  x: number;
  y: number;
  selected?: boolean;
  onOpen: (id: AppId) => void;
  onMove: (id: AppId, x: number, y: number) => void;
}) {
  const meta = APP_META[appId];
  const iconSize = useDesktopStore((s) => s.prefs.iconSize);
  const badge = useDesktopStore((s) => (appId === "chat" ? unreadChat(s.game).length : appId === "mail" ? visibleMails(s.game).filter(m => !s.game.readMail.includes(m.id)).length : 0));
  const px = ICON_SIZES.find((s) => s.id === iconSize)?.px ?? 48;
  const drag = useRef<{
    startX: number;
    startY: number;
    ox: number;
    oy: number;
    dragging: boolean;
  } | null>(null);

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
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
    onMove(appId, Math.max(0, d.ox + dx), Math.max(0, d.oy + dy));
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (d?.dragging) e.preventDefault();
  }

  return (
    <button
      data-tour={`icon-${appId}`}
      style={{ left: x, top: y }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onDoubleClick={(e) => { iconBurst(e.currentTarget); onOpen(appId); }}
      onContextMenu={(e) => useContextMenu.getState().openMenu(e, iconMenu(appId))}
      aria-label={meta.label}
      aria-pressed={selected}
      className={`vins-fadein absolute flex flex-col items-center gap-1.5 w-24 p-1.5 rounded-md cursor-default select-none outline-none touch-none ${
        selected ? "bg-[#2f7bff]/45 ring-1 ring-[#bfe4ff]" : "hover:bg-white/20 focus:bg-[#2f6fd8]/40"
      }`}
    >
      <span className="relative">
        <AppTile id={appId} size={px} badge={badge} />
        {badge > 0 && (
          <span className="absolute -top-1 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#e5532d] border-2 border-white text-white text-[10px] font-bold leading-4 text-center shadow">
            {badge}
          </span>
        )}
      </span>
      <span className="text-xs text-white text-center whitespace-nowrap px-1 py-0.5 rounded [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">
        {meta.label}
      </span>
    </button>
  );
}
