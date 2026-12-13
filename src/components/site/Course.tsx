"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CHAPTERS, type Chapter } from "@/lib/site/course";
import Explainer from "./Explainer";
import LearnBrowser from "./LearnBrowser";

const INDEX = "index";
const subscribe = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};

function Check({ question }: { question: Chapter["question"] }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="panel p-5 sm:p-7 flex flex-col gap-2">
      <p className="serif text-xl leading-9 mb-2">{question.q}</p>
      {question.options.map((o, i) => (
        <button key={o} disabled={picked !== null} onClick={() => setPicked(i)} className={`choice ${picked === null ? "" : i === question.answer ? "choice-right" : i === picked ? "choice-wrong" : "choice-dim"}`}>
          <span className="serif text-[#cfae74] w-6 shrink-0">{"ABC"[i]}</span>
          {o}
        </button>
      ))}
      {picked !== null && <p className="leading-8 pt-3 site-rise" aria-live="polite">{picked === question.answer ? "正確。" : "再想想。"}{question.explain}</p>}
    </div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="serif text-2xl font-bold">{children}</h3>;
}

export default function Course({ glossary }: { glossary: [string, string][] }) {
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => "");
  const current = CHAPTERS.findIndex((c) => c.id === hash);
  const at = current < 0 ? 0 : current;
  const chapter = CHAPTERS[at];
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    if (hash) document.getElementById("lesson")?.scrollIntoView({ block: "start" });
  }, [hash]);

  const finish = () => setDone((d) => (d.includes(chapter.id) ? d : [...d, chapter.id]));

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
      <nav aria-label="章節" className="lg:sticky lg:top-20 flex lg:flex-col gap-1 overflow-x-auto pb-2">
        {CHAPTERS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} aria-current={hash !== INDEX && i === at ? "page" : undefined} className="chapter">
            <span className="serif tabular-nums w-7 shrink-0 text-[#cfae74]">{done.includes(c.id) ? "✓" : i + 1}</span>
            {c.title}
          </a>
        ))}
        <a href={`#${INDEX}`} aria-current={hash === INDEX ? "page" : undefined} className="chapter">
          <span className="w-7 shrink-0" />
          名詞與知識索引
        </a>
      </nav>

      <div id="lesson" className="min-w-0 scroll-mt-20">
        {hash === INDEX ? (
          <LearnBrowser glossary={glossary} />
        ) : (
          <article key={chapter.id} className="flex flex-col gap-12 site-rise">
            <header className="flex flex-col gap-4">
              <h2 className="serif text-3xl sm:text-4xl font-bold">{chapter.title}</h2>
              <p className="serif text-xl leading-9 text-[#cfae74] max-w-prose">{chapter.lead}</p>
              <ul className="list-disc pl-5 leading-8 text-[#a8a091]">
                {chapter.goals.map((g) => <li key={g}>{g}</li>)}
              </ul>
            </header>

            {chapter.scene && <Explainer key={chapter.scene} sceneId={chapter.scene} />}

            {chapter.sections.map((s) => (
              <section key={s.h} className="flex flex-col gap-3 max-w-prose">
                <H>{s.h}</H>
                {s.p.map((t) => <p key={t} className="leading-9 text-[#d9d3c6]">{t}</p>)}
              </section>
            ))}

            {chapter.bad && chapter.good && (
              <section className="flex flex-col gap-4">
                <H>程式碼對照</H>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2 min-w-0"><span className="text-[#d0705c]">有問題的寫法</span><pre className="code flex-1">{chapter.bad}</pre></div>
                  <div className="flex flex-col gap-2 min-w-0"><span className="text-[#cfae74]">修正後</span><pre className="code flex-1">{chapter.good}</pre></div>
                </div>
              </section>
            )}

            <section className="flex flex-col gap-3">
              <H>檢查清單</H>
              {chapter.checks.map((c) => (
                <label key={c} className="flex gap-3 py-2 border-b border-white/10 leading-7 cursor-pointer has-checked:text-[#8a8376] has-checked:line-through">
                  <input type="checkbox" className="mt-1.5 accent-[#cfae74]" />
                  {c}
                </label>
              ))}
            </section>

            <section className="flex flex-col gap-4">
              <H>常見誤解</H>
              {chapter.myths.map(([myth, truth]) => (
                <div key={myth} className="border-l border-[#cfae74] pl-4 leading-8">
                  <p className="serif">「{myth}」</p>
                  <p className="text-[#a8a091]">{truth}</p>
                </div>
              ))}
            </section>

            <section className="flex flex-col gap-4">
              <H>確認一下</H>
              <Check key={chapter.id} question={chapter.question} />
            </section>

            <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6">
              {at > 0 ? <a href={`#${CHAPTERS[at - 1].id}`} className="btn">上一章:{CHAPTERS[at - 1].title}</a> : <span />}
              {at + 1 < CHAPTERS.length ? (
                <a href={`#${CHAPTERS[at + 1].id}`} onClick={finish} className="btn btn-gold">下一章:{CHAPTERS[at + 1].title}</a>
              ) : (
                <a href={process.env.NEXT_PUBLIC_BASE_PATH + "/quiz"} className="btn btn-gold">做測驗</a>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
