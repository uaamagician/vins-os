"use client";

import { useEffect, useRef } from "react";

// One burst from the top of the screen when a quiz goes well.
const COLORS = ["#ffd34e", "#ff6f61", "#4fd8ff", "#47c97a", "#ffffff", "#b79cff"];

export default function Confetti() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 80; i++) {
      const bit = document.createElement("span");
      const x = (Math.random() - 0.5) * innerWidth * 0.95;
      const up = 40 + Math.random() * 180;
      Object.assign(bit.style, {
        position: "absolute",
        width: `${6 + Math.random() * 5}px`,
        height: `${7 + Math.random() * 8}px`,
        borderRadius: i % 3 ? "2px" : "50%",
        background: COLORS[i % COLORS.length],
      });
      box.appendChild(bit);
      bit.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${x * 0.8}px,${-up}px) rotate(${i * 47}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${x}px,${innerHeight * 0.6}px) rotate(${i * 110}deg)`, opacity: 0 },
        ],
        { duration: 1600 + Math.random() * 900, delay: Math.random() * 200, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" },
      );
    }
    return () => box.replaceChildren();
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-1/2 top-[30%] z-50" />;
}
