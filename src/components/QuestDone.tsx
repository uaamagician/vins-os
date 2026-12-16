"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { activeQuest } from "@/lib/quest";

// A quiet line above the bottom bar when a step is finished.
export default function QuestDone() {
  const game = useDesktopStore((s) => s.game);
  const quest = activeQuest(game);
  const last = useRef(quest);
  const [done, setDone] = useState("");

  useEffect(() => {
    const prev = last.current;
    last.current = quest;
    if (!prev || !prev.step.done(game)) return;
    // forward within the same chapter only: a new chapter has its own title card
    if (quest && (quest.chapter !== prev.chapter || quest.index <= prev.index)) return;
    setDone(prev.step.title);
  }, [game, quest]);

  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(""), 2200);
    return () => clearTimeout(id);
  }, [done]);

  if (!done) return null;
  return (
    <div role="status" className="vins-fadein pointer-events-none fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-[9999] flex justify-center px-6">
      <span className="max-w-full truncate rounded-full bg-[#0f2347]/85 px-3.5 py-1.5 text-xs text-white">✓ {done}</span>
    </div>
  );
}
