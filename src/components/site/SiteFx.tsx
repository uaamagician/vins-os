"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const NOISE = "01<>/{}[]#$%&=+*ABCDEF";
const CARDS = ".frost, .pick, .row";

// 全站互動特效:標題解碼、卡片隨游標傾斜與打光。
export default function SiteFx() {
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const running = new Map<Text, { id: ReturnType<typeof setInterval>; text: string }>();

    // 只改文字節點的內容,不動 DOM 結構,React 之後照常更新
    function decode(el: Element) {
      for (const node of el.childNodes) {
        if (!(node instanceof Text) || running.has(node) || !node.data.trim()) continue;
        const text = node.data;
        let n = 0;
        const id = setInterval(() => {
          n += Math.max(0.5, text.length / 22);
          const done = n >= text.length;
          node.data = done ? text : text.slice(0, n) + [...text.slice(n)].map((c) => (/\s/.test(c) ? c : NOISE[Math.floor(Math.random() * NOISE.length)])).join("");
          if (done) { clearInterval(id); running.delete(node); }
        }, 30);
        running.set(node, { id, text });
      }
    }

    const seen = new WeakSet<Element>();
    const view = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { view.unobserve(e.target); decode(e.target); }
    }, { threshold: 0.6 });
    const watch = () => document.querySelectorAll(".site h1, .site h2").forEach((el) => {
      if (!seen.has(el)) { seen.add(el); view.observe(el); }
    });
    watch();
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });

    function move(e: PointerEvent) {
      document.querySelectorAll<HTMLElement>(CARDS).forEach((el) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
        el.style.setProperty("--rx", inside ? `${(0.5 - y / r.height) * 9}deg` : "0deg");
        el.style.setProperty("--ry", inside ? `${(x / r.width - 0.5) * 9}deg` : "0deg");
      });
    }
    addEventListener("pointermove", move, { passive: true });

    // 頁面最上面那條光:讀到哪裡
    const bar = document.body.appendChild(Object.assign(document.createElement("div"), { className: "site-progress", ariaHidden: "true" }));
    const scrolled = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      bar.style.scale = `${room > 0 ? Math.min(1, scrollY / room) : 0} 1`;
    };
    addEventListener("scroll", scrolled, { passive: true });
    scrolled();

    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("scroll", scrolled);
      bar.remove();
      view.disconnect();
      added.disconnect();
      running.forEach(({ id, text }, node) => { clearInterval(id); node.data = text; });
    };
  }, [path]);

  return null;
}
