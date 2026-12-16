"use client";

import { useEffect, useRef } from "react";

// Dandelion seeds drifting over the grass. The pointer (or a finger) pushes
// them aside, and a tap on bare wallpaper shakes a few more loose. When things
// have gone badly they turn to dark ash.
type Seed = { x: number; y: number; vx: number; vy: number; size: number; phase: number; life: number };

function sprite(ash: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.translate(32, 26);
  g.lineCap = "round";
  g.strokeStyle = ash ? "rgba(60,20,30,0.85)" : "rgba(255,255,255,0.95)";
  g.fillStyle = ash ? "#3a1620" : "#fff";
  g.shadowColor = ash ? "rgba(255,60,60,0.6)" : "rgba(20,60,110,0.55)";
  g.shadowBlur = 4;
  g.lineWidth = 1.5;
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i / 10) * Math.PI * 1.25 - 0.4;
    const x = Math.cos(a) * 22;
    const y = Math.sin(a) * 18;
    g.beginPath();
    g.moveTo(0, 4);
    g.quadraticCurveTo(x * 0.35, y * 0.8, x, y);
    g.stroke();
    g.beginPath();
    g.arc(x, y, 1.8, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.moveTo(0, 4);
  g.quadraticCurveTo(2, 18, 0, 28);
  g.stroke();
  g.beginPath();
  g.ellipse(0, 29, 2, 4, 0, 0, 7);
  g.fill();
  return c;
}

export default function Seeds({ count, ash = false }: { count: number; ash?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const art = sprite(ash);
    let w = 0, h = 0, frame = 0, last = 0;
    const pointer = { x: -999, y: -999 };
    const make = (x: number, y: number, life = Infinity): Seed => ({
      x, y, life,
      vx: 8 + Math.random() * 16,
      vy: -4 - Math.random() * 10,
      size: 14 + Math.random() * 20,
      phase: Math.random() * 7,
    });
    let seeds: Seed[] = [];

    function fit() {
      const ratio = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (!seeds.length) seeds = Array.from({ length: count }, () => make(Math.random() * w, Math.random() * h));
    }

    function draw(now: number) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      ctx!.clearRect(0, 0, w, h);
      seeds = seeds.filter((s) => s.life > 0);
      for (const s of seeds) {
        const dx = s.x - pointer.x, dy = s.y - pointer.y, near = Math.hypot(dx, dy);
        if (near < 110 && near > 0) {
          const push = (1 - near / 110) * 320 * dt;
          s.vx += (dx / near) * push;
          s.vy += (dy / near) * push;
        }
        // ease back to the breeze
        s.vx += (14 - s.vx) * dt * 0.6;
        s.vy += (-7 - s.vy) * dt * 0.6;
        s.x += (s.vx + Math.sin(now / 900 + s.phase) * 14) * dt;
        s.y += (s.vy + Math.cos(now / 1300 + s.phase) * 9) * dt;
        s.life -= dt;
        if (s.life === Infinity) {
          if (s.x > w + 30) s.x = -30;
          if (s.x < -60) s.x = w + 20;
          if (s.y < -40) s.y = h + 20;
          if (s.y > h + 40) s.y = -20;
        }
        ctx!.save();
        ctx!.translate(s.x, s.y);
        ctx!.rotate(Math.sin(now / 1100 + s.phase) * 0.35);
        ctx!.globalAlpha = Math.min(1, s.life / 1.2) * (0.55 + s.size / 80);
        ctx!.drawImage(art, -s.size / 2, -s.size / 2, s.size, s.size);
        ctx!.restore();
      }
      frame = requestAnimationFrame(draw);
    }

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const down = (e: PointerEvent) => {
      move(e);
      if ((e.target as Element).closest("button, a, input, textarea, section, nav, dialog, .pointer-events-auto")) return;
      for (let i = 0; i < 7; i++) {
        const s = make(pointer.x, pointer.y, 2.5 + Math.random() * 2);
        const a = (i / 7) * Math.PI * 2;
        s.vx = Math.cos(a) * 90;
        s.vy = Math.sin(a) * 90 - 30;
        seeds.push(s);
      }
      if (seeds.length > count + 35) seeds.splice(count, seeds.length - count - 35);
    };
    const leave = () => (pointer.x = pointer.y = -999);

    fit();
    frame = requestAnimationFrame(draw);
    addEventListener("resize", fit);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, true);
    addEventListener("pointerup", leave);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", fit);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down, true);
      removeEventListener("pointerup", leave);
    };
  }, [count, ash]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
