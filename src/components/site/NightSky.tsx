"use client";

import { useEffect, useRef } from "react";

// 星星和慢慢上飄的 SQL 符號,游標靠近時星星會連線。
export default function NightSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glyphs = ["'", "--", ";", "SELECT", "?", "=", "1=1", "<>"];
    const dots = Array.from({ length: 90 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, p: Math.random() * 6, g: i < 16 ? glyphs[i % glyphs.length] : "" }));
    const mouse = { x: -999, y: -999 };
    let frame = 0;
    const size = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    function draw(t: number) {
      const { width: w, height: h } = canvas!;
      ctx!.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (d.g && !still) d.y = d.y < -0.05 ? 1.05 : d.y - 0.0004;
        const x = d.x * w, y = d.y * h;
        if (d.g) {
          ctx!.fillStyle = "rgba(125,255,195,0.22)";
          ctx!.font = "14px monospace";
          ctx!.fillText(d.g, x, y);
          continue;
        }
        ctx!.fillStyle = `rgba(233,237,255,${0.35 + 0.35 * Math.sin(t / 700 + d.p)})`;
        ctx!.beginPath();
        ctx!.arc(x, y, d.r, 0, 7);
        ctx!.fill();
        const near = Math.hypot(x - mouse.x, y - mouse.y);
        if (near < 150) {
          ctx!.strokeStyle = `rgba(124,200,255,${1 - near / 150})`;
          ctx!.beginPath();
          ctx!.moveTo(x, y);
          ctx!.lineTo(mouse.x, mouse.y);
          ctx!.stroke();
        }
      }
      if (!still) frame = requestAnimationFrame(draw);
    }
    size();
    draw(0);
    addEventListener("resize", size);
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", size); removeEventListener("pointermove", move); };
  }, []);
  return <canvas ref={ref} aria-hidden className="fixed inset-0 -z-10 pointer-events-none" />;
}
