"use client";

import AppIcon from "../AppIcon";
import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { KNOWLEDGE, type KnowledgeCard } from "@/lib/knowledge";
import { usePhone } from "@/lib/usePhone";

const TAG_STYLE: Record<KnowledgeCard["tag"], string> = {
  觀念: "bg-[#d3e1ff] text-[#2a4fb0]",
  防禦: "bg-[#d6f3df] text-[#1f7a42]",
  法律倫理: "bg-[#ffe3b0] text-[#8a5a08]",
  現實: "bg-[#f5d9ee] text-[#8a2c76]",
};

export default function KnowledgeApp() {
  const game = useDesktopStore((s) => s.game);
  const arg = useDesktopStore((s) => s.appArgs.knowledge);
  const [picked, setPicked] = useState<string | null>(null);
  const phone = usePhone();
  // on a phone the list and the card take turns
  const [reading, setReading] = useState(!!arg);

  const open = (c: KnowledgeCard) => c.unlock(game);
  const got = KNOWLEDGE.filter(open).length;
  const firstOpen = KNOWLEDGE.find(open);
  const curId = picked ?? (arg && KNOWLEDGE.some((c) => c.id === arg) ? arg : firstOpen?.id);
  const cur = KNOWLEDGE.find((c) => c.id === curId) ?? null;

  return (
    <div className="h-full flex flex-col bg-[#f3f7ff] text-[#1d2b4d] text-xs">
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-[#dbe6fb]">
        <span className="font-bold text-sm text-[#2a4fb0]">知識庫</span>
        <span className="text-[#6b7ba0]">讀講義、做案件、經歷事件,都會收集到新的知識卡</span>
        <span className="ml-auto flex items-center gap-2 text-[#6b7ba0]">
          <span className="w-24 h-1.5 rounded-full bg-[#dbe6fb] overflow-hidden">
            <span className="block h-full bg-[var(--accent)]" style={{ width: `${(got / KNOWLEDGE.length) * 100}%` }} />
          </span>
          {got} / {KNOWLEDGE.length}
        </span>
      </div>

      <div className="flex flex-1 min-h-0">
        <aside className={`overflow-y-auto border-r border-[#dbe6fb] bg-white/60 p-2 space-y-1 ${phone ? (reading ? "hidden" : "w-full") : "w-56 shrink-0"}`}>
          {KNOWLEDGE.map((c) => {
            const ok = open(c);
            return (
              <button
                key={c.id}
                onClick={() => {
                  setPicked(c.id);
                  setReading(true);
                }}
                className={`w-full text-left rounded-xl px-2.5 py-2 ${
                  curId === c.id ? "bg-white shadow-sm border border-[#c9d8f5]" : "border border-transparent hover:bg-white/80"
                } ${ok ? "" : "opacity-60"}`}
              >
                <div className="flex items-center gap-1.5 font-medium">
                  <AppIcon id="knowledge" className={`w-6 h-6 shrink-0 ${ok ? "" : "grayscale opacity-50"}`} />
                  <span className="truncate">{ok ? c.title : "還沒學到"}</span>
                </div>
                <div className="mt-0.5 text-[10px] text-[#6b7ba0] truncate">{ok ? c.tag : "???"}</div>
              </button>
            );
          })}
        </aside>

        <main className={`flex-1 min-w-0 overflow-y-auto p-5 ${phone && !reading ? "hidden" : ""}`}>
          {phone && (
            <button onClick={() => setReading(false)} className="mb-2 py-1 text-[13px] font-bold text-[#1f5fd6]">
              ‹ 全部知識卡
            </button>
          )}
          {cur && open(cur) ? (
            <article className="max-w-[60ch] space-y-3 leading-6">
              <div className="flex items-center gap-2">
                <span className={`px-2 rounded-full text-[10px] ${TAG_STYLE[cur.tag]}`}>{cur.tag}</span>
                <h2 className="font-bold text-base">{cur.title}</h2>
              </div>
              <p className="text-[#4a5a85] font-medium">{cur.summary}</p>
              {cur.body.map((p, i) => (
                <p key={i} className="text-[#35466d]">
                  {p}
                </p>
              ))}
              {cur.code && (
                <pre className="rounded-lg bg-[#1c2130] text-[#d8dbe6] p-3 overflow-x-auto text-[11px] leading-relaxed">{cur.code}</pre>
              )}
              {cur.list && (
                <ul className="list-disc pl-5 space-y-1 text-[#35466d]">
                  {cur.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </article>
          ) : cur ? (
            <div className="rounded-2xl bg-white border border-[#e3ebfb] p-4 text-[#6b7ba0] leading-6">
              <AppIcon id="knowledge" className="block w-10 h-10 mb-1 grayscale opacity-50" />
              這張知識卡還沒解鎖。
              <div className="mt-1 text-[#35466d]">線索:{cur.hint}</div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#e3ebfb] p-4 text-[#6b7ba0]">還沒有知識卡。</div>
          )}
        </main>
      </div>
    </div>
  );
}
