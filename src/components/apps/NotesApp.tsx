"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import StoryNext from "../StoryNext";
import { QUESTS, questSteps, CHAPTER_TITLES } from "@/lib/quest";
import { endingReached, storyChapter } from "@/lib/story";

const ENDING_TEXT = {
  good: "結局 A · 期末發表邀請",
  dark: "結局 B · 約談通知",
  gray: "結局 C · 我們還在這裡",
} as const;

export default function NotesApp() {
  const openApp = useDesktopStore((s) => s.openApp);
  const notes = useDesktopStore((s) => s.game.notes);

  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [tab, setTab] = useState<"quests" | "notes">("quests");
  const ending = endingReached(game);
  const chapter = storyChapter(game);
  const quests = questSteps(chapter, game).map((step) => ({
    label: step.title, done: step.done(game),
  }));
  const doneCount = quests.filter((q) => q.done).length;
  const pct = quests.length ? Math.round((doneCount / quests.length) * 100) : 100;

  return (
    <div className="flex flex-col h-full text-sm bg-[#fff9da]">
      <div className="flex items-end gap-1 px-2 pt-2 bg-[#ffe98a]">
        {([["quests", "任務清單"], ["notes", "自由筆記"]] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-1.5 rounded-t-lg font-medium ${
              tab === id ? "bg-[#fff6c4] text-[#6b4a00]" : "bg-[#ffd966] text-[#8a6a1a] hover:bg-[#ffe07a]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "quests" ? (
        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-3">
            <StoryNext />
            <div className="mt-3 flex items-center justify-between text-[#6b4a00] mb-1">
              <span className="font-bold">第 {chapter} 章 · {CHAPTER_TITLES[chapter]}</span>
              <span>{ending ? "已結案" : `${doneCount} / ${quests.length}`}</span>
            </div>
            <div className="h-2 rounded-full bg-[#f0dc8a] overflow-hidden">
              <div className="h-full rounded-full bg-[#f5a623] transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
          {ending && (
            <div className="mb-3 rounded-lg bg-white/70 border-2 border-dashed border-[#f5a623] px-3 py-2 text-[#6b4a00] font-medium">
              {ENDING_TEXT[ending]}
            </div>
          )}
          <div className="space-y-1.5">
            {quests.map((q, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-lg px-2.5 py-2 bg-white/70 ${q.done ? "opacity-60" : "shadow-sm"}`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] shrink-0 ${
                    q.done ? "bg-[#4cc26b] border-[#4cc26b] text-white" : "border-[#d9b84a] text-transparent"
                  }`}
                >
                  ✓
                </span>
                <div className="min-w-0">
                  <div className={`text-[#4a3a10] ${q.done ? "line-through" : ""}`}>{q.label}</div>
                </div>
              </div>
            ))}
          </div>
          {chapter === 4 && (
            <details className="mt-4 bg-white/70 rounded-lg px-3">
              <summary className="cursor-pointer py-3 font-bold">課後練習（不影響交件）</summary>
              {QUESTS[4].filter((step) => step.id !== "m9mail" && step.id !== "ending").map((step) => (
                <button key={step.id} onClick={() => openApp(step.app, step.mailId)} className="block text-left py-3 border-t border-amber-200 w-full">
                  {step.title} →
                </button>
              ))}
            </details>
          )}
        </div>
      ) : (
        <textarea
          value={notes}
          onChange={(e) => patchGame({ notes: e.target.value })}
          placeholder="在這裡記下你的想法、線索、待辦..."
          className="flex-1 w-full px-4 py-2 resize-none outline-none text-[13px] text-[#4a3a10] placeholder:text-[#b99a44] bg-transparent"
          style={{
            lineHeight: "28px",
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, #ecd47a 27px, #ecd47a 28px)",
            backgroundAttachment: "local",
          }}
        />
      )}
    </div>
  );
}
