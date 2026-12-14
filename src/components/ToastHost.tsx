"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore, type Toast } from "@/lib/store";

const STYLE: Record<Toast["kind"], { bar: string; icon: string }> = {
  info: { bar: "bg-[#6fb1ff]", icon: "💬" },
  good: { bar: "bg-[#47c97a]", icon: "✅" },
  warn: { bar: "bg-[#f5a623]", icon: "🛡️" },
  bad: { bar: "bg-[#e0452a]", icon: "🚨" },
};

function ToastItem({ t }: { t: Toast }) {
  const dismiss = useDesktopStore((s) => s.dismissToast);
  useEffect(() => {
    const id = setTimeout(() => dismiss(t.id), 5200);
    return () => clearTimeout(id);
  }, [t.id, dismiss]);
  const st = STYLE[t.kind];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      onClick={() => dismiss(t.id)}
      className="pointer-events-auto cursor-pointer w-72 flex overflow-hidden rounded-xl bg-white/95 shadow-[0_8px_24px_rgba(20,40,100,0.3)] border border-[#dbe6fb] text-xs text-[#1d2b4d]"
    >
      <span className={`w-1.5 shrink-0 ${st.bar}`} />
      <span className="px-2.5 py-2.5 text-base leading-none">{st.icon}</span>
      <span className="py-2.5 pr-3 leading-relaxed">{t.text}</span>
    </motion.div>
  );
}

export default function ToastHost() {
  const toasts = useDesktopStore((s) => s.toasts);
  return (
    <div className="toast-host pointer-events-none fixed right-3 bottom-14 z-[9999] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} t={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
