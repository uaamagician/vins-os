"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useContextMenu } from "@/lib/contextMenu";

export default function ContextMenu() {
  const menu = useContextMenu((s) => s.menu);
  const dialog = useContextMenu((s) => s.dialog);
  const closeMenu = useContextMenu((s) => s.closeMenu);
  const closeProps = useContextMenu((s) => s.closeProps);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  // Keep the menu on screen: flip left/up when it would run off an edge.
  useLayoutEffect(() => {
    if (!menu || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const left = menu.x + r.width > window.innerWidth - 4 ? Math.max(4, menu.x - r.width) : menu.x;
    const top = menu.y + r.height > window.innerHeight - 4 ? Math.max(4, menu.y - r.height) : menu.y;
    setPos({ left, top });
  }, [menu]);

  useEffect(() => {
    if (!menu && !dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeMenu();
      closeProps();
    };
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeMenu();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("blur", closeMenu);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("blur", closeMenu);
    };
  }, [menu, dialog, closeMenu, closeProps]);

  return (
    <>
      {menu && (
        <div
          ref={ref}
          role="menu"
          onContextMenu={(e) => e.preventDefault()}
          className="fixed z-[30000] min-w-[188px] py-1 rounded-md border border-[#8a9bb8] bg-white shadow-[2px_4px_14px_rgba(16,32,70,0.28)] text-[12.5px] text-[#16233d] select-none"
          style={{
            left: pos?.left ?? menu.x,
            top: pos?.top ?? menu.y,
            visibility: pos ? "visible" : "hidden",
            backgroundImage: "linear-gradient(90deg,#eef3fb 0,#eef3fb 26px,#fff 26px)",
          }}
        >
          {menu.items.map((it, i) =>
            "sep" in it ? (
              <div key={i} className="my-1 ml-[30px] mr-1.5 h-px bg-[#d4dcea]" />
            ) : (
              <button
                key={i}
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  closeMenu();
                  it.onClick();
                }}
                className={`w-full flex items-center justify-between gap-6 pl-[34px] pr-4 py-[5px] text-left enabled:hover:bg-[#316ac5] enabled:hover:text-white disabled:text-[#a3acbd] ${
                  it.bold ? "font-bold" : ""
                } ${it.danger ? "text-[#c23b22]" : ""}`}
              >
                <span>{it.label}</span>
                {it.hint && <span className="text-[11px] opacity-60">{it.hint}</span>}
              </button>
            )
          )}
        </div>
      )}

      <AnimatePresence>
        {dialog && (
          <motion.div
            className="fixed inset-0 z-[29000] flex items-center justify-center bg-[#0b1d3a]/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={closeProps}
          >
            <motion.div
              initial={{ scale: 0.96, y: 6 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96 }}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-[340px] rounded-lg overflow-hidden t-border border-[3px] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.5)] bg-[#f3f6fb]"
            >
              <div className="t-title flex items-center justify-between px-2.5 py-1.5 text-white text-xs font-bold [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
                <span>{dialog.title}</span>
                <button
                  onClick={closeProps}
                  className="w-5 h-5 rounded-[3px] border border-white/70 bg-gradient-to-b from-[#e8826a] to-[#c4402a] leading-none text-[13px]"
                  aria-label="關閉"
                >
                  ×
                </button>
              </div>
              <div className="p-4 text-[12.5px] text-[#16233d]">
                <div className="flex items-center gap-3 pb-3 border-b border-[#d4dcea]">
                  <span className="w-11 h-11 flex items-center justify-center">{dialog.icon}</span>
                  <span className="font-bold text-[14px] break-all">{dialog.heading}</span>
                </div>
                <dl className="grid grid-cols-[84px_1fr] gap-x-3 gap-y-1.5 py-3">
                  {dialog.rows.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-[#5b6b88]">{k}</dt>
                      <dd className="break-all">{v}</dd>
                    </div>
                  ))}
                </dl>
                {dialog.note && (
                  <p className="pt-3 border-t border-[#d4dcea] text-[12px] leading-5 text-[#3d4b66] whitespace-pre-line">{dialog.note}</p>
                )}
                <div className="flex justify-end pt-3">
                  <button
                    onClick={closeProps}
                    className="px-5 py-1 rounded-[3px] border border-[#3c5a95] bg-gradient-to-b from-white to-[#dfe6f2] hover:brightness-105"
                  >
                    確定
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
