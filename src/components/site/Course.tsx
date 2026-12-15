"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CHAPTERS, type Chapter } from "@/lib/site/course";
import CampusCase from "./CampusCase";
import OrderLesson from "./OrderLesson";
import Explainer from "./Explainer";
import LearnBrowser from "./LearnBrowser";

const INDEX = "index";
const subscribe = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};

function Check({ question }: { question: Chapter["question"] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    feedback.current?.scrollIntoView({ block: "nearest" });
  }, [picked]);
  return (
    <div className="hud p-5 sm:p-7 flex flex-col gap-3">
      <p className="text-xl font-bold leading-9">{question.q}</p>
      {question.options.map((o, i) => (
        <button key={o} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`opt ${i !== picked ? "" : i === question.answer ? "opt-right" : "opt-wrong"}`}>
          <span className="font-mono text-[#4fd8ff] w-6 shrink-0">{String.fromCharCode(65+i)}</span>
          {o}
        </button>
      ))}
      {picked !== null && <p ref={feedback} className="leading-8 pt-3 scroll-mb-6 site-rise" aria-live="polite">{picked === question.answer ? "對。" : "不太對。"}{question.explain}</p>}
    </div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="font-hand text-2xl font-bold text-white">{children}</h3>;
}

export default function Course({ glossary }: { glossary: [string, string][] }) {
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => "");
  const current = CHAPTERS.findIndex((c) => c.id === hash);
  const at = current < 0 ? 0 : current;
  const chapter = CHAPTERS[at];

  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    // 章節列表自己捲到目前這一篇
    nav.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
    if (hash) document.getElementById("lesson")?.scrollIntoView({ block: "start" });
  }, [hash]);

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
      <nav ref={nav} aria-label="主題" className="lg:sticky lg:top-20 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:max-h-[calc(100dvh-6rem)] lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain">
        {CHAPTERS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} aria-current={hash !== INDEX && i === at ? "page" : undefined} className="row chapter">
            {c.title}
          </a>
        ))}
        <a href={`#${INDEX}`} aria-current={hash === INDEX ? "page" : undefined} className="row chapter">
          名詞與知識索引
        </a>
      </nav>

      <div id="lesson" className="min-w-0 scroll-mt-20">
        {hash === INDEX ? (
          <LearnBrowser glossary={glossary} />
        ) : (
          <article key={chapter.id} className="flex flex-col gap-12 site-rise">
            <header className="flex flex-col gap-4">
              <h2 className="font-hand text-3xl sm:text-4xl font-bold night-title w-fit">{chapter.title}</h2>
              <p className="text-xl leading-9 text-[#4fd8ff] max-w-prose">{chapter.lead}</p>
            </header>

            {chapter.id === "http" && <OrderLesson />}
            {chapter.scene && <Explainer key={chapter.scene} sceneId={chapter.scene} />}

            <CampusCase id={chapter.id} />

            {chapter.sections.map((s) => (
              <section key={s.h} className="flex flex-col gap-3 max-w-prose">
                <H>{s.h}</H>
                {s.p.map((t) => <p key={t} className="leading-9 text-[#d7e6ff]">{t}</p>)}
              </section>
            ))}

            {chapter.bad && chapter.good && (
              <section className="flex flex-col gap-4">
                <H>寫成程式大概長這樣</H>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2 min-w-0"><span className="text-[#ff5470]">會出事的寫法</span><pre className="code flex-1">{chapter.bad}</pre></div>
                  <div className="flex flex-col gap-2 min-w-0"><span className="text-[#4fd8ff]">改好之後</span><pre className="code flex-1">{chapter.good}</pre></div>
                </div>
              </section>
            )}

            <section className="flex flex-col gap-3 max-w-prose">
              <H>自己做網站的話,留意這幾件事</H>
              <ul className="list-disc pl-5 leading-9">
                {chapter.checks.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </section>

            <section className="flex flex-col gap-4">
              <H>很多人以為</H>
              {chapter.myths.map(([myth, truth]) => (
                <div key={myth} className="border-l-2 border-[#4fd8ff] pl-4 leading-8">
                  <p className="font-bold">「{myth}」</p>
                  <p className="text-[#9fc3ff]">{truth}</p>
                </div>
              ))}
            </section>

            {chapter.exam && (
              <section className="flex flex-col">
                <H>研究所常考</H>
                <p className="text-[#9fc3ff] leading-8 mb-2">先自己想一次,再點開看答案。</p>
                {chapter.exam.map(([q, a]) => (
                  <details key={q} className="group border-b border-white/15 py-3">
                    <summary className="cursor-pointer list-none flex justify-between gap-4 font-bold leading-8 [&::-webkit-details-marker]:hidden">
                      {q}
                      <span aria-hidden className="text-[#4fd8ff] transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 leading-9 text-[#d7e6ff] max-w-prose">{a}</p>
                  </details>
                ))}
              </section>
            )}

            <section className="flex flex-col gap-4">
              <H>課後自測</H>
              <Check key={chapter.id} question={chapter.question} />
            </section>

            <a href={process.env.NEXT_PUBLIC_BASE_PATH + "/play"} className="go self-start">進遊戲動手做</a>

            <div className="flex flex-wrap justify-between gap-3 border-t border-white/15 pt-6">
              {at > 0 ? <a href={`#${CHAPTERS[at - 1].id}`} className="chip">上一篇:{CHAPTERS[at - 1].title}</a> : <span />}
              {at + 1 < CHAPTERS.length ? (
                <a href={`#${CHAPTERS[at + 1].id}`} className="go">下一篇:{CHAPTERS[at + 1].title}</a>
              ) : (
                <a href={process.env.NEXT_PUBLIC_BASE_PATH + "/quiz"} className="go">去玩測驗</a>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
