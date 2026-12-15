"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import AppTile from "../AppTile";
import Signal from "./Signal";

const icons = [
  "mail",
  "browser",
  "chat",
  "folder",
  "notes",
  "terminal",
  "settings",
  "knowledge",
] as const;

export default function Launch({ finish }: { finish: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    const id = setTimeout(finish, 3400);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", key);
    };
  }, [finish]);

  return (
    <motion.div exit={{ opacity: 0, scale: reduced ? 1 : 1.24 }} transition={{ duration: reduced ? 0 : .44 }} className="signal-launch fixed inset-0 z-[22000] text-white grid place-items-center overflow-hidden">
      <div className="absolute inset-0">
        <Signal scene="launch" />
      </div>
      {icons.map((id, i) => (
        <div
          aria-hidden
          key={id}
          className="launch-icon"
          style={{ rotate: `${45 * i + 12}deg` }}
        >
          <div style={{ rotate: `${-45 * i - 12}deg` }}>
            <AppTile id={id} size={44} />
          </div>
        </div>
      ))}
      <strong className="launch-word font-mono text-4xl sm:text-6xl tracking-widest">
        VINS_OS
      </strong>
      <button
        autoFocus
        type="button"
        onClick={finish}
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 px-5 py-3 text-sm rounded-full bg-[#061332]/80 border border-white/50"
      >
        略過動畫
      </button>
    </motion.div>
  );
}
