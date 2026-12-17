"use client";

import { useEffect, useRef, useState } from "react";

const WINS = [
  { id: "gigs", cls: "w1", src: "/hero/win-gigs.webp", w: 823, h: 623 },
  { id: "mail", cls: "w2", src: "/hero/win-mail.webp", w: 874, h: 572 },
] as const;

// 首頁第一屏的兩個視窗:電腦版可以拖著走,點一下會移到最上面
export default function HeroShots({ base }: { base: string }) {
  const [offset, setOffset] = useState<Record<string, { x: number; y: number }>>({
    gigs: { x: 0, y: 0 },
    mail: { x: 0, y: 0 },
  });
  const [order, setOrder] = useState<string[]>(["gigs", "mail"]);
  const drag = useRef<{ id: string; x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // 滑鼠在第一屏移動時,視窗和標題會輕輕跟著偏,遠近不同偏的量不同
  useEffect(() => {
    const hero = root.current?.closest<HTMLElement>(".key-hero");
    if (!hero) return;
    // 點擊特效鋪滿整片桌布(第一屏、手那一帶、桌面),不只第一屏
    const world = hero.closest<HTMLElement>(".home-world") ?? hero;
    const fine = matchMedia("(min-width: 1024px) and (pointer: fine)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const move = (e: PointerEvent) => {
      if (!fine.matches || calm.matches || drag.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
        hero.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
      });
    };
    const leave = () => {
      hero.style.setProperty("--mx", "0");
      hero.style.setProperty("--my", "0");
    };
    // 點一下空白處:冒出一圈波紋和幾個 0、1、狀態碼往外飛
    const GLYPHS = ["0", "1", "200", "OK", "GET", "R-03", "403", "SYN"];
    const burst = (e: PointerEvent) => {
      if (calm.matches) return;
      const t = e.target as HTMLElement;
      // 手本身也會有特效(它同時會照常示範查詢),其他按鈕、連結、視窗不會
      const hit = t.closest("a,button,input,textarea,summary,.key-win,.practice-desk section");
      if (hit && !hit.classList.contains("signal-hand")) return;
      // 貼在最上層、用視窗座標:點在導覽列下面也不會被切掉一半
      const box = document.createElement("span");
      box.className = "key-burst";
      box.setAttribute("aria-hidden", "true");
      box.style.left = `${e.clientX}px`;
      box.style.top = `${e.clientY}px`;
      box.innerHTML = '<i class="ring"></i><i class="ring r2"></i>';
      GLYPHS.forEach((g, i) => {
        const a = (i / GLYPHS.length) * Math.PI * 2 + Math.random() * 0.6;
        const d = 70 + Math.random() * 70;
        const b = document.createElement("b");
        b.textContent = g;
        b.style.setProperty("--dx", `${Math.cos(a) * d}px`);
        b.style.setProperty("--dy", `${Math.sin(a) * d}px`);
        box.append(b);
      });
      document.body.append(box);
      window.setTimeout(() => box.remove(), 1000);
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    world.addEventListener("pointerdown", burst);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      world.removeEventListener("pointerdown", burst);
    };
  }, []);

  return (
    <div className="key-shots" ref={root}>
      {WINS.map((win) => (
        <img
          key={win.id}
          className={`key-win ${win.cls}`}
          src={`${base}${win.src}`}
          alt=""
          width={win.w}
          height={win.h}
          draggable={false}
          style={{ zIndex: order.indexOf(win.id) + 1, translate: `${offset[win.id].x}px ${offset[win.id].y}px` }}
          onPointerDown={(e) => {
            if (!matchMedia("(min-width: 1024px)").matches) return;
            setOrder((o) => [...o.filter((id) => id !== win.id), win.id]);
            drag.current = { id: win.id, x: e.clientX - offset[win.id].x, y: e.clientY - offset[win.id].y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.id === win.id) setOffset((o) => ({ ...o, [win.id]: { x: e.clientX - d.x, y: e.clientY - d.y } }));
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        />
      ))}
    </div>
  );
}
