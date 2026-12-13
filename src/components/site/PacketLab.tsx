"use client";

import { useEffect, useRef, useState } from "react";

// A network you can grab: drag or throw the machines, and drag the firewall off
// the attacker's path to see what it was holding back. Purely a drawing.

type Id = "user" | "dns" | "wall" | "web" | "db" | "evil";
interface Node { x: number; y: number; vx: number; vy: number }
interface Packet { path: Id[]; leg: number; t: number; bad: boolean; speed: number }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string }

const LABELS: Record<Id, string> = { user: "訪客", dns: "DNS", wall: "防火牆", web: "網站", db: "資料庫", evil: "攻擊者" };
const HOME: Record<Id, [number, number]> = { user: [0.08, 0.3], dns: [0.27, 0.16], wall: [0.45, 0.54], web: [0.67, 0.42], db: [0.9, 0.62], evil: [0.12, 0.8] };
const LINKS: [Id, Id][] = [["user", "dns"], ["dns", "wall"], ["user", "wall"], ["evil", "wall"], ["wall", "web"], ["web", "db"]];
const SHIELD = 58; // how close to the attack line the firewall must sit to catch it

export default function PacketLab() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [safe, setSafe] = useState(true);
  const [score, setScore] = useState({ blocked: 0, leaked: 0 });
  const api = useRef<{ volley: () => void; reset: () => void; toggleWall: () => void } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame = 0, last = 0, tick = 0, shake = 0, alarm = 0;
    let wasSafe = true, visible = true;
    const tally = { blocked: 0, leaked: 0 };
    const nodes = {} as Record<Id, Node>;
    let packets: Packet[] = [];
    let sparks: Spark[] = [];
    let held: { id: Id; dx: number; dy: number; px: number; py: number } | null = null;

    const place = () => (Object.keys(HOME) as Id[]).forEach((id) => (nodes[id] = { x: HOME[id][0] * w, y: HOME[id][1] * h, vx: 0, vy: 0 }));

    function size() {
      const ratio = Math.min(2, devicePixelRatio || 1);
      const box = canvas!.getBoundingClientRect();
      const first = w === 0;
      const sx = first ? 1 : box.width / w, sy = first ? 1 : box.height / h;
      w = box.width;
      h = box.height;
      canvas!.width = w * ratio;
      canvas!.height = h * ratio;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (first) place();
      else Object.values(nodes).forEach((n) => { n.x *= sx; n.y *= sy; });
      if (still) draw(0);
    }

    // Is the firewall standing between the attacker and the server?
    function guarding() {
      const a = nodes.evil, b = nodes.web, p = nodes.wall;
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
      return t > 0.05 && t < 0.95 && Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y) < SHIELD;
    }

    const send = (bad: boolean, speed = 0.011 + Math.random() * 0.008) =>
      packets.push({ path: bad ? ["evil", guarding() ? "wall" : "web", ...(guarding() ? [] : (["db"] as Id[]))] : ["user", "wall", "web", "db"], leg: 0, t: 0, bad, speed });

    const burst = (n: Node, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 4;
        sparks.push({ x: n.x, y: n.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
      }
    };

    function draw(now: number) {
      const step = Math.min(3, (now - last) / 16.7 || 1);
      last = now;
      tick += step;
      const protectedNow = guarding();
      if (protectedNow !== wasSafe) {
        wasSafe = protectedNow;
        setSafe(protectedNow);
      }
      if (!still) {
        if (Math.floor(tick / 38) !== Math.floor((tick - step) / 38)) send(false);
        if (Math.floor(tick / 55) !== Math.floor((tick - step) / 55)) send(true);
      }
      // thrown machines glide, slow down and bounce off the walls
      (Object.keys(nodes) as Id[]).forEach((id) => {
        const n = nodes[id];
        if (held?.id === id) return;
        n.x += n.vx * step;
        n.y += n.vy * step;
        n.vx *= 0.95;
        n.vy *= 0.95;
        if (n.x < 34 || n.x > w - 34) n.vx *= -0.85;
        if (n.y < 30 || n.y > h - 40) n.vy *= -0.85;
        n.x = Math.max(34, Math.min(w - 34, n.x));
        n.y = Math.max(30, Math.min(h - 40, n.y));
      });

      ctx!.save();
      ctx!.clearRect(0, 0, w, h);
      shake *= 0.86;
      alarm *= 0.97;
      ctx!.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

      // perspective floor grid, drifting toward the viewer
      ctx!.strokeStyle = "rgba(79,216,255,0.09)";
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      for (let i = -8; i <= 8; i++) {
        ctx!.moveTo(w / 2 + i * 26, h * 0.35);
        ctx!.lineTo(w / 2 + i * 150, h);
      }
      for (let i = 0; i < 9; i++) {
        const k = ((i + (still ? 0 : tick / 90)) % 9) / 9;
        const y = h * 0.35 + k * k * h * 0.65;
        ctx!.moveTo(0, y);
        ctx!.lineTo(w, y);
      }
      ctx!.stroke();

      for (const [a, b] of LINKS) {
        const p = nodes[a], q = nodes[b];
        ctx!.strokeStyle = a === "evil" ? "rgba(255,92,122,0.45)" : "rgba(79,216,255,0.4)";
        ctx!.lineWidth = 1.5;
        ctx!.setLineDash([6, 8]);
        ctx!.lineDashOffset = -tick * 0.6;
        ctx!.beginPath();
        ctx!.moveTo(p.x, p.y);
        ctx!.lineTo(q.x, q.y);
        ctx!.stroke();
      }
      ctx!.setLineDash([]);
      if (!protectedNow) {
        ctx!.strokeStyle = "rgba(255,92,122,0.9)";
        ctx!.lineWidth = 2.5;
        ctx!.beginPath();
        ctx!.moveTo(nodes.evil.x, nodes.evil.y);
        ctx!.lineTo(nodes.web.x, nodes.web.y);
        ctx!.stroke();
      }

      ctx!.globalCompositeOperation = "lighter";
      packets = packets.filter((p) => {
        p.t += p.speed * step;
        if (p.t >= 1) {
          p.t = 0;
          p.leg++;
        }
        if (p.leg >= p.path.length - 1) {
          const end = p.path[p.path.length - 1];
          if (p.bad) {
            const stopped = end === "wall";
            burst(nodes[end], stopped ? "255,210,90" : "255,70,100", stopped ? 12 : 28);
            if (stopped) tally.blocked++;
            else { tally.leaked++; shake = 9; alarm = 1; }
            setScore({ ...tally });
          }
          return false;
        }
        const a = nodes[p.path[p.leg]], b = nodes[p.path[p.leg + 1]];
        const color = p.bad ? "255,92,122" : "125,255,195";
        for (let i = 0; i < 6; i++) {
          const t = Math.max(0, p.t - i * 0.035);
          ctx!.fillStyle = `rgba(${color},${1 - i / 6})`;
          const s = 7 - i * 0.8;
          ctx!.fillRect(a.x + (b.x - a.x) * t - s / 2, a.y + (b.y - a.y) * t - s / 2, s, s);
        }
        return true;
      });
      sparks = sparks.filter((s) => (s.life -= 0.028 * step) > 0);
      for (const s of sparks) {
        s.x += s.vx * step;
        s.y += s.vy * step;
        ctx!.strokeStyle = `rgba(${s.color},${s.life})`;
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.moveTo(s.x, s.y);
        ctx!.lineTo(s.x - s.vx * 3, s.y - s.vy * 3);
        ctx!.stroke();
      }
      ctx!.globalCompositeOperation = "source-over";

      (Object.keys(nodes) as Id[]).forEach((id) => {
        const n = nodes[id];
        const hot = id === "evil" || ((id === "db" || id === "web") && alarm > 0.2);
        const color = hot ? "255,92,122" : id === "wall" ? "255,200,80" : "79,216,255";
        const r = 26;
        // glow, spinning hexagon, core
        const glow = ctx!.createRadialGradient(n.x, n.y, 4, n.x, n.y, r * 2.3);
        glow.addColorStop(0, `rgba(${color},${held?.id === id ? 0.7 : 0.42})`);
        glow.addColorStop(1, `rgba(${color},0)`);
        ctx!.fillStyle = glow;
        ctx!.fillRect(n.x - r * 2.3, n.y - r * 2.3, r * 4.6, r * 4.6);
        const hex = (radius: number, turn: number) => {
          ctx!.beginPath();
          for (let i = 0; i <= 6; i++) {
            const a = turn + (i * Math.PI) / 3;
            ctx!.lineTo(n.x + Math.cos(a) * radius, n.y + Math.sin(a) * radius);
          }
        };
        hex(r, 0);
        ctx!.fillStyle = "rgba(6,14,38,0.92)";
        ctx!.fill();
        ctx!.strokeStyle = `rgba(${color},0.95)`;
        ctx!.lineWidth = 2;
        ctx!.stroke();
        ctx!.strokeStyle = `rgba(${color},0.4)`;
        ctx!.setLineDash([10, 14]);
        hex(r + 8, tick / 60);
        ctx!.stroke();
        ctx!.setLineDash([]);
        if (id === "wall") {
          ctx!.strokeStyle = `rgba(${color},${protectedNow ? 0.5 : 0.15})`;
          ctx!.beginPath();
          ctx!.arc(n.x, n.y, SHIELD, 0, Math.PI * 2);
          ctx!.stroke();
        }
        ctx!.fillStyle = "#fff";
        ctx!.font = "bold 12px sans-serif";
        ctx!.textAlign = "center";
        ctx!.textBaseline = "middle";
        ctx!.fillText(LABELS[id], n.x, n.y);
      });
      ctx!.restore();
      if (alarm > 0.05) {
        ctx!.fillStyle = `rgba(255,40,80,${alarm * 0.14})`;
        ctx!.fillRect(0, 0, w, h);
      }
      if (!still && visible) frame = requestAnimationFrame(draw);
    }

    const at = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const hit = (x: number, y: number) => (Object.keys(nodes) as Id[]).find((id) => Math.hypot(nodes[id].x - x, nodes[id].y - y) < 36);
    function down(e: PointerEvent) {
      const p = at(e);
      const id = hit(p.x, p.y);
      if (!id) return;
      e.preventDefault();
      canvas!.setPointerCapture(e.pointerId);
      held = { id, dx: nodes[id].x - p.x, dy: nodes[id].y - p.y, px: p.x, py: p.y };
      nodes[id].vx = nodes[id].vy = 0;
      canvas!.style.cursor = "grabbing";
    }
    function move(e: PointerEvent) {
      const p = at(e);
      if (!held) {
        canvas!.style.cursor = hit(p.x, p.y) ? "grab" : "default";
        return;
      }
      const n = nodes[held.id];
      n.x = Math.max(34, Math.min(w - 34, p.x + held.dx));
      n.y = Math.max(30, Math.min(h - 40, p.y + held.dy));
      n.vx = (p.x - held.px) * 0.8;
      n.vy = (p.y - held.py) * 0.8;
      held.px = p.x;
      held.py = p.y;
      if (still) draw(0);
    }
    const up = () => {
      held = null;
      canvas.style.cursor = "default";
    };
    // Touch drags that start on a machine move it; elsewhere the page still scrolls.
    const touch = (e: TouchEvent) => {
      const box = canvas.getBoundingClientRect();
      if (hit(e.touches[0].clientX - box.left, e.touches[0].clientY - box.top)) e.preventDefault();
    };

    api.current = {
      volley: () => { for (let i = 0; i < 14; i++) send(true, 0.006 + i * 0.0012); if (still) draw(0); },
      reset: () => { place(); packets = []; tally.blocked = tally.leaked = 0; setScore({ ...tally }); if (still) draw(0); },
      toggleWall: () => {
        const off = guarding();
        nodes.wall.x = off ? w * 0.5 : HOME.wall[0] * w;
        nodes.wall.y = off ? h * 0.12 : HOME.wall[1] * h;
        nodes.wall.vx = nodes.wall.vy = 0;
        if (still) draw(0);
      },
    };

    const sizes = new ResizeObserver(size);
    const view = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !still) frame = requestAnimationFrame(draw);
    });
    size();
    sizes.observe(canvas);
    view.observe(canvas);
    if (!still) frame = requestAnimationFrame(draw);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("touchstart", touch, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      view.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("touchstart", touch);
    };
  }, []);

  const button = "rounded border border-[#4fd8ff]/50 px-3 py-1 text-[#cfeeff] hover:bg-[#4fd8ff] hover:text-[#04112e] transition";
  return (
    <section aria-label="可以拖拉的網路示意圖" className={`packet-lab ${safe ? "" : "breach"}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm text-white">
        <span className="font-bold">抓住機器拖拖看,甩出去也可以</span>
        <span role="status" className={safe ? "text-[#7dffc3]" : "text-[#ff8ba0] font-bold"}>
          {safe ? "防火牆擋在攻擊路線上" : "防火牆被移開了,資料正在外洩"}
        </span>
        <span className="font-mono tabular-nums text-[#9fb4e8]">擋下 {score.blocked}　漏掉 {score.leaked}</span>
        <span className="ml-auto flex gap-2">
          <button className={button} onClick={() => api.current?.toggleWall()}>{safe ? "拆掉防火牆" : "裝回防火牆"}</button>
          <button className={button} onClick={() => api.current?.volley()}>放一波攻擊</button>
          <button className={button} onClick={() => api.current?.reset()}>重排</button>
        </span>
      </div>
      <canvas ref={ref} className="block w-full h-[380px] sm:h-[420px]" />
    </section>
  );
}
