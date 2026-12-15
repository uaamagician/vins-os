"use client";

import { useEffect, useRef } from "react";

// 背景的網路拓樸:節點彼此連線、封包沿線傳送,游標會接上附近節點,點一下送出一圈掃描波。
export default function NetField({ tone = "dark", intro = false }: { tone?: "dark" | "light"; intro?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const line = tone === "dark" ? "79,216,255" : "11,63,168";
    const hot = tone === "dark" ? "180,240,255" : "31,95,214";
    const LINK = 150, REACH = 220;
    const glyphs = ["SELECT", "200 OK", "0x7F", "--", "SYN", "ACK", "403", "SHA-256"];
    let w = 0, h = 0, frame = 0, last = 0;
    let nodes: { x: number; y: number; vx: number; vy: number; tag: string }[] = [];
    let packets: { a: number; b: number; t: number; speed: number }[] = [];
    let waves: { x: number; y: number; at: number }[] = [];
    const mouse = { x: -9999, y: -9999 };

    function size() {
      const ratio = Math.min(2, devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      canvas!.width = w * ratio; canvas!.height = h * ratio;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(110, Math.round((w * h) / 13000));
      nodes = Array.from({ length: count }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, tag: i % 11 === 0 ? glyphs[(i / 11) % glyphs.length] : "" }));
      packets = [];
      if (still) draw(0);
    }
    const stroke = (x1: number, y1: number, x2: number, y2: number, color: string, width: number) => {
      ctx!.strokeStyle = color;
      ctx!.lineWidth = width;
      ctx!.beginPath();
      ctx!.moveTo(x1, y1);
      ctx!.lineTo(x2, y2);
      ctx!.stroke();
    };
    // Use the real fingerprint position so the wave also lines up on narrow phones.
    const print = intro && !still ? canvas.parentElement?.querySelector(".print-scan")?.getBoundingClientRect() : null;
    const origin = print && print.bottom > 0 ? {
      x: print.left + print.width * .49, y: print.top + print.height * .46, at: performance.now(),
    } : null;
    function draw(now: number) {
      const step = Math.min(3, (now - last) / 16.7 || 1);
      last = now;
      ctx!.clearRect(0, 0, w, h);
      waves = waves.filter((v) => now - v.at < 1100);
      let sweep = -1000;
      if (origin && now - origin.at < 1380) {
        const t = Math.max(0, (now - origin.at) / 1380);
        sweep = (1 - (1 - t) ** 1.5) * Math.min(1440, Math.hypot(w, h * .8));
        const { x, y } = origin;
        ctx!.save();
        ctx!.globalAlpha = Math.sin(Math.PI * t) * .8;
        const glow = ctx!.createRadialGradient(x, y, Math.max(0, sweep - 105), x, y, sweep + 12);
        glow.addColorStop(0, "#247aff00");
        glow.addColorStop(.89, "#16e7dd47");
        glow.addColorStop(1, "#06c9ff00");
        ctx!.fillStyle = glow;
        ctx!.fillRect(0, 0, w, h);
        ctx!.translate(x, y);
        ctx!.strokeStyle = "#007cae";
        ctx!.setLineDash([1, 8, 1, 8, 12, 10]);
        ctx!.beginPath();
        ctx!.arc(0, 0, sweep, 0, Math.PI * 2);
        ctx!.stroke();
        ctx!.restore();
      }
      const pairs: [number, number][] = [];
      for (const n of nodes) {
        if (!still) { n.x += n.vx * step; n.y += n.vy * step; }
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) { pairs.push([i, j]); stroke(a.x, a.y, b.x, b.y, `rgba(${line},${0.28 * (1 - d / LINK)})`, 1); }
        }
        const near = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        let boost = 0;
        if (origin && sweep > 0) {
          const gap = sweep - Math.hypot(a.x - origin.x, a.y - origin.y);
          boost = Math.max(0, 1 - Math.abs(gap) / 145);
          if (boost > .25) {
            ctx!.font = "bold 11px monospace";
            ctx!.fillStyle = `rgba(0,111,185,${boost * .8})`;
            ctx!.fillText(i % 4 ? "01" : "R-03", a.x + 6, a.y + 14);
          }
        }
        if (near < REACH) { boost = Math.max(boost, 1 - near / REACH); stroke(a.x, a.y, mouse.x, mouse.y, `rgba(${hot},${boost * 0.85})`, 1.4); }
        for (const v of waves) {
          const gap = Math.abs(Math.hypot(a.x - v.x, a.y - v.y) - (now - v.at) * 0.6);
          if (gap < 40) boost = Math.max(boost, 1 - gap / 40);
        }
        ctx!.fillStyle = `rgba(${boost ? hot : line},${0.45 + boost * 0.55})`;
        const s = 3 + boost * 4;
        ctx!.fillRect(a.x - s / 2, a.y - s / 2, s, s);
        if (a.tag) { ctx!.font = "11px monospace"; ctx!.fillStyle = `rgba(${line},${0.35 + boost * 0.6})`; ctx!.fillText(a.tag, a.x + 7, a.y - 5); }
      }
      if (!still && pairs.length && packets.length < 16 && Math.random() < 0.25) {
        const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
        packets.push({ a, b, t: 0, speed: 0.012 + Math.random() * 0.018 });
      }
      packets = packets.filter((p) => (p.t += p.speed * step) < 1);
      for (const p of packets) {
        const a = nodes[p.a], b = nodes[p.b];
        const at = (t: number) => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t] as const;
        const [x1, y1] = at(Math.max(0, p.t - 0.28)), [x2, y2] = at(p.t);
        stroke(x1, y1, x2, y2, `rgba(${hot},0.95)`, 2.2);
      }
      for (const v of waves) {
        // requestAnimationFrame can be stamped before the pointer event.
        const age = Math.max(0, now - v.at);
        const life = age / 1100;
        const spread = 1 - Math.pow(1-life, 4);
        const radius = Math.min(360, w*.55);
        ctx!.save();
        ctx!.font = "bold 12px monospace";
        for (let i=0; i<(w<600 ? 38 : 78); i++) {
          const a = i*2.39996 + .15*life;
          const distance = radius * (.28+.72*((i*37)%81)/81);
          const dx = Math.cos(a)*distance, dy = Math.sin(a)*distance;
          const x = v.x+dx*spread, y = v.y+dy*spread;
          ctx!.globalAlpha = (1-life)**2;
          const shade = i%6===0 ? "#ff4466" : i%3 ? "rgb("+hot+")" : "#00c5cf";
          if (i%3) stroke(x-dx*.23*(1-spread), y-dy*.23*(1-spread), x,y,shade,1.6);
          else {
            ctx!.fillStyle = shade;
            ctx!.fillText("01/{}#"[Math.floor(i/3)%6],x,y);
          }
        }
        ctx!.restore();
        ctx!.strokeStyle = `rgba(${hot},${0.7 * (1 - age / 1100)})`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.arc(v.x, v.y, age * 0.6, 0, Math.PI * 2);
        ctx!.stroke();
      }
      if (!still) frame = requestAnimationFrame(draw);
    }
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = mouse.y = -9999; };
    const press = (e: PointerEvent) => { if (waves.length >= 4) waves.shift(); if (!still) waves.push({ x: e.clientX, y: e.clientY, at: performance.now() }); };
    size();
    if (!still) frame = requestAnimationFrame(draw);
    addEventListener("resize", size);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", press);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", press);
      document.removeEventListener("pointerleave", leave);
    };
  }, [tone, intro]);
  return <canvas ref={ref} aria-hidden className="fixed inset-0 w-full h-full z-[-1] pointer-events-none" />;
}
