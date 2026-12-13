"use client";

import { useState } from "react";
import { KNOWLEDGE, type KnowledgeCard } from "@/lib/knowledge";
import { LESSONS, type Lesson } from "@/lib/site/lessons";

const ALL: (Lesson | KnowledgeCard)[] = [...KNOWLEDGE, ...LESSONS];

export default function LearnBrowser({ glossary }: { glossary: [string, string][] }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const has = (...parts: string[]) => !needle || parts.join(" ").toLowerCase().includes(needle);
  const cards = ALL.filter((c) => has(c.tag, c.title, c.summary, ...c.body, ...("list" in c ? (c.list ?? []) : [])));
  const terms = glossary.filter(([k, v]) => has(k, v));

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <h2 className="serif text-3xl font-bold">名詞與知識索引</h2>
        <input type="search" aria-label="搜尋" placeholder="搜尋,例如:注入、密碼、授權" value={query} onChange={(e) => setQuery(e.target.value)} className="field" />
        <p className="text-[#a8a091]" aria-live="polite">{cards.length} 篇知識、{terms.length} 個名詞</p>
      </div>
      {terms.length > 0 && (
        <dl>
          {terms.map(([k, v]) => (
            <div key={k} className="flex gap-4 py-3 border-b border-white/10">
              <dt className="serif w-28 shrink-0 text-[#cfae74]">{k}</dt>
              <dd className="leading-7">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div>
        {cards.map((c) => (
          <details key={c.id} className="border-b border-white/10 py-4">
            <summary className="cursor-pointer">
              <span className="serif text-lg">{c.title}</span>
              <span className="block text-[#a8a091] leading-7">{c.summary}</span>
            </summary>
            <div className="mt-3 flex flex-col gap-3 leading-8 max-w-prose">
              {c.body.map((t) => <p key={t}>{t}</p>)}
              {"code" in c && c.code && <pre className="code">{c.code}</pre>}
              {"list" in c && c.list && <ul className="list-disc pl-5">{c.list.map((l) => <li key={l}>{l}</li>)}</ul>}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
