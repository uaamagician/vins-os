"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore, type Toast } from "@/lib/store";
import { usePhone } from "@/lib/usePhone";

const STYLE: Record<Toast["kind"], { bar: string; icon: string }> = {
  info: { bar: "bg-[#6fb1ff]", icon: "💬" },
  good: { bar: "bg-[#47c97a]", icon: "✅" },
  warn: { bar: "bg-[#f5a623]", icon: "🛡️" },
  bad: { bar: "bg-[#e0452a]", icon: "🚨" },
};

function ToastItem({ t, phone }: { t: Toast; phone: boolean }) {
  const dismiss = useDesktopStore((s) => s.dismissToast);
  const openApp = useDesktopStore((s) => s.openApp);
  const away = phone ? { opacity: 0, y: -40 } : { opacity: 0, x: 40 };
  useEffect(() => {
    const id = setTimeout(() => dismiss(t.id), phone ? 4200 : 5200);
    return () => clearTimeout(id);
  }, [t.id, dismiss, phone]);
  const st = STYLE[t.kind];
  return (
    <motion.div
      layout
      role="status"
      initial={away}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={away}
      // a notification that came from an app takes you there
      onClick={() => { if (t.app) openApp(t.app); dismiss(t.id); }}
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
  const phone = usePhone();
  return (
    <div className="toast-host pointer-events-none fixed right-3 bottom-14 z-[9999] flex flex-col gap-2">
      <AnimatePresence>
        {/* a phone screen only has room for the newest one */}
        {(phone ? toasts.slice(-1) : toasts).map((t) => (
          <ToastItem key={t.id} t={t} phone={phone} />
        ))}
      </AnimatePresence>
    </div>
  );
}
