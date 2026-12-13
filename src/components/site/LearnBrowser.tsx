"use client";

import { useState } from "react";
import { KNOWLEDGE } from "@/lib/knowledge";

const TAGS = ["全部", ...new Set(KNOWLEDGE.map((c) => c.tag))];

export default function LearnBrowser({ glossary }: { glossary: [string, string][] }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("全部");
  const needle = query.trim().toLowerCase();
  const has = (...parts: string[]) => !needle || parts.join(" ").toLowerCase().includes(needle);
  const cards = KNOWLEDGE.filter((c) => (tag === "全部" || c.tag === tag) && has(c.title, c.summary, ...c.body, ...(c.list ?? [])));
  const terms = glossary.filter(([k, v]) => has(k, v));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <input
          type="search"
          aria-label="搜尋知識卡和名詞"
          placeholder="搜尋,例如:注入、密碼、授權"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-md border border-[#9db8ea] bg-white px-4 py-3"
        />
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <button
              key={t}
              aria-pressed={t === tag}
              onClick={() => setTag(t)}
              className={`rounded-full border px-4 py-1.5 ${t === tag ? "bg-[#1f5fd6] border-[#1f5fd6] text-white" : "bg-white border-[#9db8ea] hover:bg-[#dbe7fb]"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <p className="text-[#4a5878]" aria-live="polite">找到 {cards.length} 張知識卡、{terms.length} 個名詞。點標題展開內容。</p>
      </div>

      <div className="flex flex-col gap-3">
        {cards.map((c) => (
          <details key={c.id} className="rounded-lg bg-white border border-[#c9d9f3] p-5">
            <summary className="cursor-pointer">
              <span className="font-bold text-[#0b3fa8]">{c.title}</span>
              <span className="block text-[#4a5878] leading-7">{c.summary}</span>
            </summary>
            <div className="mt-4 flex flex-col gap-3 leading-8 max-w-prose">
              {c.body.map((t) => <p key={t}>{t}</p>)}
              {c.code && <pre className="font-mono text-[13px] leading-7 bg-[#121a2e] text-[#d8dbe6] rounded-md px-4 py-3 overflow-x-auto">{c.code}</pre>}
              {c.list && <ul className="list-disc pl-5">{c.list.map((l) => <li key={l}>{l}</li>)}</ul>}
              <p className="text-[#6b7590]">{c.hint ? `遊戲內解鎖:${c.hint}` : "遊戲內一開始就有這張卡。"}</p>
            </div>
          </details>
        ))}
      </div>

      {terms.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">名詞表</h2>
          <dl className="divide-y divide-[#d3e0f5] border-y border-[#d3e0f5]">
            {terms.map(([k, v]) => (
              <div key={k} className="flex gap-4 py-3">
                <dt className="font-bold w-28 shrink-0">{k}</dt>
                <dd className="text-[#4a5878] leading-7">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
