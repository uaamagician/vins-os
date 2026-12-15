"use client";

import { useEffect, useRef } from "react";
import { useDesktopStore } from "@/lib/store";

const noise = "0101░▒▓╳≠#$<>_?%&@*/{}";
const errors = ["VINS_OS // SIGNAL LOST", "WAVE :: ERR_0x4F", "SESSION OVERRIDDEN", "I/O ░▒▓ CORRUPT"];

// Decorative only. Never edit the game windows, intercept input or read their contents.
export default function Corruption() {
  const layer = useRef<HTMLCanvasElement>(null);
  const installed = useDesktopStore((s) => s.game.unlockedApps.includes("antivirus"));
  useEffect(() => {
    const canvas = layer.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const start = performance.now();
    let last = 0;

    function draw(now: number) {
      if (reduced.matches || document.hidden) return;
      frame = requestAnimationFrame(draw);
      const age = (now - start) / 1000;
      const attack = Math.max(0, Math.min(1, (3.8 - age) / 1.3));
      if (now - last < (attack ? 80 : 155)) return;
      last = now;
      const c = ctx!;
      const { width: w, height: h } = canvas;
      c.clearRect(0, 0, w, h);
      const step = w < 600 ? 15 : 18;
      c.font = `bold ${step - 2}px monospace`;
      for (let i = 0; i * step < w; i++) {
        const x = i * step;
        const edge = Math.abs(x / w - .5) * 2;
        const strength = Math.max(attack, edge ** 8 * .72);
        if (strength < .04) continue;
        const y = (age * (48 + i % 7 * 22) + i * 157) % (h + 12 * step);
        for (let j = 0; j < 12; j++) {
          c.globalAlpha = strength * (1 - j / 12);
          c.fillStyle = j === 0 ? "#fff4e3" : "#ff4156";
          c.fillText(noise[Math.floor(Math.random() * noise.length)], x, y - step * j);
        }
      }
      // Horizontal dropouts decay into occasional fragments at the edges.
      for (let i = 0; i < 2 + attack * 8; i++) {
        const y = Math.random() * h;
        const x = Math.random() * w;
        c.fillStyle = "#ff1a47";
        c.globalAlpha = .04 + attack * .18;
        c.fillRect(x - w * .32, y, w * .5, 1 + Math.random() * 9);
        if (attack && i % 2) {
          c.globalAlpha = attack * .8;
          c.fillText(errors[i % errors.length], x - 80, y);
        }
      }
    }
    function restart() {
      cancelAnimationFrame(frame);
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(restart);
    resize.observe(canvas);
    reduced.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
    };
  }, []);
  return (
    <div className="corruption pointer-events-none absolute inset-0 z-[18500] overflow-hidden">
      <canvas aria-hidden ref={layer} className="absolute inset-0 w-full h-full" />
      <div role="status" className="corruption-alert">
        <div className="font-mono text-xs tracking-widest text-[#ff8896]">VINS_OS　//　模擬資安事件</div>
        <strong data-message="系統遭入侵">系統遭入侵</strong>
        <div className="text-sm">{installed ? "開啟小盾防護，掃描並清除背景外傳程序。" : "到 Wave 商店安裝小盾防護，再進行全機掃描。"}</div>
      </div>
    </div>
  );
}
