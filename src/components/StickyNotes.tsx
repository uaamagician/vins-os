"use client";

import { useRef } from "react";
import { useDesktopStore } from "@/lib/store";
import type { Sticky } from "@/lib/prefs";
import { useContextMenu } from "@/lib/contextMenu";

const COLORS: Record<Sticky["color"], { bg: string; bar: string; ink: string }> = {
  yellow: { bg: "#fff6b8", bar: "#f5e27a", ink: "#4a3f10" },
  pink: { bg: "#ffd9e6", bar: "#f7b3ca", ink: "#5a1f33" },
  blue: { bg: "#d8ecff", bar: "#a9d0f5", ink: "#13365c" },
  green: { bg: "#d9f5d3", bar: "#aee3a3", ink: "#1d4a17" },
};

// Notes the player writes on the desktop themselves. Saved with the other
// desktop preferences in this browser.
export default function StickyNotes() {
  const stickies = useDesktopStore((s) => s.prefs.stickies);
  const setPrefs = useDesktopStore((s) => s.setPrefs);
  const openMenu = useContextMenu((s) => s.openMenu);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);

  function update(id: number, patch: Partial<Sticky>) {
    const list = useDesktopStore.getState().prefs.stickies;
    setPrefs({ stickies: list.map((n) => (n.id === id ? { ...n, ...patch } : n)) });
  }
  function remove(id: number) {
    setPrefs({ stickies: useDesktopStore.getState().prefs.stickies.filter((n) => n.id !== id) });
  }

  return (
    <>
      {stickies.map((n) => {
        const c = COLORS[n.color];
        return (
          <div
            key={n.id}
            className="absolute z-[1] w-48 rounded-sm shadow-[0_6px_16px_-4px_rgba(0,0,0,0.35)] flex flex-col"
            style={{ left: n.x, top: n.y, background: c.bg, color: c.ink }}
            onContextMenu={(e) =>
              openMenu(e, [
                ...(["yellow", "pink", "blue", "green"] as const).map((col) => ({
                  label: { yellow: "黃色", pink: "粉紅", blue: "淺藍", green: "淺綠" }[col],
                  bold: col === n.color,
                  onClick: () => update(n.id, { color: col }),
                })),
                { sep: true as const },
                { label: "刪除便利貼", danger: true, onClick: () => remove(n.id) },
              ])
            }
          >
            <div
              className="h-5 flex items-center justify-end px-1 cursor-move touch-none"
              style={{ background: c.bar }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { id: n.id, dx: e.clientX - n.x, dy: e.clientY - n.y };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d?.id === n.id) update(n.id, { x: Math.max(0, e.clientX - d.dx), y: Math.max(0, e.clientY - d.dy) });
              }}
              onPointerUp={() => (drag.current = null)}
            >
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => remove(n.id)}
                className="w-4 h-4 leading-none text-[12px] opacity-60 hover:opacity-100"
                aria-label="刪除便利貼"
              >
                ×
              </button>
            </div>
            <textarea
              value={n.text}
              onChange={(e) => update(n.id, { text: e.target.value })}
              placeholder="寫點什麼……"
              className="h-28 resize-none bg-transparent px-2.5 py-2 text-[13px] leading-5 outline-none placeholder:opacity-50 font-[family-name:var(--font-wenkai)]"
            />
          </div>
        );
      })}
    </>
  );
}
