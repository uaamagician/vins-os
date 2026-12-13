"use client";

import { useRef, useState } from "react";
import { KNOWLEDGE, type KnowledgeCard } from "@/lib/knowledge";
import { LESSONS, type Lesson } from "@/lib/site/lessons";

const ALL: (Lesson | KnowledgeCard)[] = [...KNOWLEDGE, ...LESSONS];
const TAGS = ["全部", ...new Set(ALL.map((c) => c.tag))];
const HUES = ["#7cc8ff", "#7dffc3", "#ffc857", "#ff6b8a", "#c79bff", "#ff9e6b", "#6be8ff", "#b8f26b", "#ffa3d7"];
const hue = (tag: string) => HUES[(TAGS.indexOf(tag) - 1) % HUES.length];

function tilt(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
  el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
}
const flat = (e: React.PointerEvent<HTMLElement>) => ["--rx", "--ry"].forEach((k) => e.currentTarget.style.removeProperty(k));

export default function LearnBrowser({ glossary }: { glossary: [string, string][] }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("全部");
  const [open, setOpen] = useState<Lesson | KnowledgeCard | null>(null);
  const [read, setRead] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  function show(c: Lesson | KnowledgeCard) {
    setOpen(c);
    setRead((r) => (r.includes(c.id) ? r : [...r, c.id]));
    dialog.current?.showModal();
  }
  const needle = query.trim().toLowerCase();
  const has = (...parts: string[]) => !needle || parts.join(" ").toLowerCase().includes(needle);
  const cards = ALL.filter((c) => (tag === "全部" || c.tag === tag) && has(c.title, c.summary, ...c.body, ...("list" in c ? (c.list ?? []) : [])));
  const terms = glossary.filter(([k, v]) => has(k, v));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <input
          type="search"
          aria-label="搜尋知識卡和名詞"
          placeholder="搜尋,例如:注入、密碼、授權"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="glass w-full rounded-full px-6 py-4"
        />
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <button key={t} aria-pressed={t === tag} onClick={() => setTag(t)} className="glow-btn rounded-full px-4 py-1.5" style={{ "--hue": t === "全部" ? "#e9edff" : hue(t), background: t === tag ? "var(--hue)" : "transparent", color: t === tag ? "#0a0c2a" : undefined } as React.CSSProperties}>
              {t}
            </button>
          ))}
        </div>
        <p className="text-[#b9c0ea]" aria-live="polite">找到 {cards.length} 張知識卡、{terms.length} 個名詞。已翻開 {read.length} / {ALL.length}。</p>
        <div className="h-2 rounded-full bg-[#2b2f66] overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#7dffc3] to-[#7cc8ff] transition-all duration-500" style={{ width: `${(read.length / ALL.length) * 100}%` }} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <div key={c.id} className="site-rise" style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
            <button onClick={() => show(c)} onPointerMove={tilt} onPointerLeave={flat} className="tilt w-full h-full min-h-48 rounded-2xl p-5 text-left flex flex-col gap-3" style={{ "--hue": hue(c.tag) } as React.CSSProperties}>
              <span className="flex justify-between" style={{ color: hue(c.tag) }}>
                {c.tag}
                {read.includes(c.id) && <span>看過了</span>}
              </span>
              <span className="text-xl font-bold leading-8">{c.title}</span>
              <span className="text-[#b9c0ea] leading-7">{c.summary}</span>
            </button>
          </div>
        ))}
      </div>

      <dialog ref={dialog} onClick={(e) => e.target === dialog.current && dialog.current?.close()} className="m-auto w-[min(40rem,92vw)] max-h-[85vh] rounded-3xl bg-[#161a45] text-[#e9edff] p-0 backdrop:bg-[#05061a]/75 backdrop:backdrop-blur-sm">
        {open && (
          <div key={open.id} className="site-pop p-6 sm:p-8 flex flex-col gap-4 leading-8 border-t-4" style={{ borderTopColor: hue(open.tag) }}>
            <p style={{ color: hue(open.tag) }}>{open.tag}</p>
            <h2 className="font-hand text-3xl font-bold leading-10">{open.title}</h2>
            {open.body.map((t) => <p key={t}>{t}</p>)}
            {"code" in open && open.code && <pre className="font-mono text-[13px] leading-7 bg-[#0a0c2a] rounded-lg px-4 py-3 overflow-x-auto">{open.code}</pre>}
            {"list" in open && open.list && <ul className="list-disc pl-5">{open.list.map((l) => <li key={l}>{l}</li>)}</ul>}
            <button onClick={() => dialog.current?.close()} className="glow-btn self-end rounded-lg px-5 py-2 font-bold">關閉</button>
          </div>
        )}
      </dialog>

      {terms.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-hand fs-2 font-bold text-[#7dffc3]">名詞表</h2>
          <dl className="divide-y divide-white/15 border-y border-white/15">
            {terms.map(([k, v]) => (
              <div key={k} className="flex gap-4 py-3">
                <dt className="font-bold w-28 shrink-0">{k}</dt>
                <dd className="text-[#b9c0ea] leading-7">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
