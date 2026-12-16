"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { activeQuest } from "@/lib/quest";

// The pay-off for finishing a step: a slip drops in, the tick draws itself and
// confetti flies out of it. It never takes a tap away from the game.
type Cheer = { key: number; title: string; index: number; total: number };

const COLORS = ["#ffd34e", "#ff6f61", "#4fd8ff", "#47c97a", "#ffffff", "#b79cff"];

export default function QuestCheer() {
  const game = useDesktopStore((s) => s.game);
  const quest = activeQuest(game);
  const last = useRef(quest);
  const count = useRef(0);
  const [cheer, setCheer] = useState<Cheer | null>(null);

  useEffect(() => {
    const prev = last.current;
    last.current = quest;
    if (!prev || !prev.step.done(game)) return;
    // forward within the same chapter only: a new chapter has its own title card,
    // and loading an older save is not an achievement
    if (quest && (quest.chapter !== prev.chapter || quest.index <= prev.index)) return;
    setCheer({ key: ++count.current, title: prev.step.title, index: prev.index, total: prev.total });
  }, [game, quest]);

  useEffect(() => {
    if (!cheer) return;
    const id = setTimeout(() => setCheer(null), 2900);
    return () => clearTimeout(id);
  }, [cheer]);

  const burst = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = burst.current;
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 48; i++) {
      const bit = document.createElement("span");
      const angle = (i / 48) * Math.PI * 2 + Math.random() * 0.3;
      const reach = 70 + Math.random() * 130;
      const x = Math.cos(angle) * reach * 1.25;
      const y = Math.sin(angle) * reach * 0.8;
      Object.assign(bit.style, {
        position: "absolute",
        width: `${5 + Math.random() * 5}px`,
        height: `${5 + Math.random() * 8}px`,
        borderRadius: i % 3 ? "2px" : "50%",
        background: COLORS[i % COLORS.length],
      });
      box.appendChild(bit);
      bit.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${x}px,${y}px) rotate(${i * 47}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${x * 1.1}px,${y + 90}px) rotate(${i * 80}deg)`, opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 500, delay: 180, easing: "cubic-bezier(.15,.7,.35,1)", fill: "both" },
      );
    }
    return () => box.replaceChildren();
  }, [cheer?.key]);

  if (!cheer) return null;
  return (
    <div key={cheer.key} role="status" className="pointer-events-none fixed inset-x-0 top-[19%] z-[15000] flex justify-center px-5">
      <div className="cheer relative w-full max-w-sm">
        <div ref={burst} aria-hidden className="absolute left-1/2 top-1/2" />
        <div className="relative flex items-center gap-3 rounded-2xl border-2 border-white bg-gradient-to-b from-[#2f7bff] to-[#1c4fc4] px-4 py-3 text-white shadow-[0_18px_40px_-10px_rgba(10,30,90,0.7)]">
          <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden>
            <circle cx="22" cy="22" r="20" fill="#47c97a" stroke="#fff" strokeWidth="2.5" />
            <path className="cheer-tick" pathLength="1" d="M12 23 L19.5 30 L33 15" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-[#bfe4ff]">{cheer.index === cheer.total ? "本章任務都完成了" : "任務完成"}</div>
            <div className="truncate text-base font-bold">{cheer.title}</div>
            <div className="mt-1.5 flex gap-1" aria-label={`第 ${cheer.index} 步，共 ${cheer.total} 步`}>
              {Array.from({ length: cheer.total }, (_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < cheer.index ? "bg-[#ffd34e]" : "bg-white/30"} ${i === cheer.index - 1 ? "cheer-pip" : ""}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
