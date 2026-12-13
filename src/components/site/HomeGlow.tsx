"use client";

import { useEffect } from "react";

// 首頁的氣氛:緩緩飄上來的光點,以及一道跟著游標、跨過相鄰項目的光。
const MOTES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 4 + ((i * 7) % 9),
  duration: 16 + ((i * 5) % 17),
  delay: -((i * 13) % 31),
}));

export default function HomeGlow() {
  useEffect(() => {
    function move(e: PointerEvent) {
      document.querySelectorAll<HTMLElement>(".frost").forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    }
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  return (
    <div aria-hidden className="motes">
      {MOTES.map((m, i) => (
        <span key={i} style={{ left: `${m.left}%`, width: m.size, height: m.size, animationDuration: `${m.duration}s`, animationDelay: `${m.delay}s` }} />
      ))}
    </div>
  );
}
