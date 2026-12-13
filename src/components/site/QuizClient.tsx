"use client";

import { useEffect, useState } from "react";
import { SITE_QUIZ, type SiteQuestion } from "@/lib/site/quiz";

const TOPICS = [...new Set(SITE_QUIZ.map((q) => q.topic))];
const LENGTH = 15;

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const deal = (list: SiteQuestion[]) =>
  shuffle(list).slice(0, LENGTH).map((q) => {
    const options = shuffle(q.options);
    return { ...q, options, answer: options.indexOf(q.options[q.answer]) };
  });

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let frame = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1400);
      setV(Math.round(to * (1 - (1 - p) ** 4)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <span className="tabular-nums">{v}</span>;
}

export default function QuizClient() {
  const [topic, setTopic] = useState("全部");
  const [set, setSet] = useState<SiteQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const pool = SITE_QUIZ.filter((q) => topic === "全部" || q.topic === topic);
  const q = set?.[index];
  const picked = answers[index];
  const answered = picked !== undefined;

  function start(list: SiteQuestion[]) {
    setSet(deal(list));
    setIndex(0);
    setAnswers([]);
  }

  useEffect(() => {
    function key(e: KeyboardEvent) {
      const n = Number(e.key);
      if (q && !answered && n >= 1 && n <= q.options.length) setAnswers([...answers, n - 1]);
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  if (!set) {
    return (
      <div className="panel max-w-2xl w-full mx-auto p-6 sm:p-10 flex flex-col gap-8 site-rise">
        <div className="flex flex-col gap-4">
          <h2 className="serif text-2xl">範圍</h2>
          <div className="flex flex-wrap gap-x-7 gap-y-3">
            {["全部", ...TOPICS].map((t) => (
              <button key={t} aria-pressed={t === topic} onClick={() => setTopic(t)} className="tab">{t}</button>
            ))}
          </div>
        </div>
        <span className="rule" key={topic} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[#a8a091]">共 {Math.min(LENGTH, pool.length)} 題,從 {pool.length} 題中抽出。</p>
          <button className="btn btn-gold" onClick={() => start(pool)}>開始測驗</button>
        </div>
      </div>
    );
  }

  if (!q) {
    const wrong = set.filter((x, i) => answers[i] !== x.answer);
    const right = set.length - wrong.length;
    return (
      <div className="max-w-2xl w-full mx-auto flex flex-col gap-8 site-rise">
        <div className="panel p-10 flex flex-col items-center gap-4 text-center">
          <p className="serif text-8xl sm:text-9xl text-[#cfae74]"><CountUp to={Math.round((right / set.length) * 100)} /></p>
          <span className="rule" />
          <p className="serif text-xl">答對 {right} 題,共 {set.length} 題</p>
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button className="btn btn-gold" onClick={() => setSet(null)}>再測一次</button>
            {wrong.length > 0 && <button className="btn" onClick={() => start(wrong)}>只做錯題</button>}
          </div>
        </div>
        {wrong.map((x) => (
          <div key={x.q} className="border-b border-white/10 pb-5 leading-8">
            <p className="serif text-lg">{x.q}</p>
            <p className="text-[#cfae74]">{x.options[x.answer]}</p>
            <p className="text-[#a8a091]">{x.explain}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl w-full mx-auto flex flex-col gap-5">
      <div className="flex items-baseline justify-between">
        <p className="serif"><span className="text-4xl text-[#cfae74] tabular-nums">{index + 1}</span><span className="text-[#a8a091]"> / {set.length}</span></p>
        <button onClick={() => setSet(null)} className="tab">結束測驗</button>
      </div>
      <div className="h-px bg-white/10" role="progressbar" aria-valuenow={index + 1} aria-valuemax={set.length}>
        <div className="h-px bg-[#cfae74] transition-all duration-700" style={{ width: `${((index + (answered ? 1 : 0)) / set.length) * 100}%` }} />
      </div>
      <div key={q.q} className="panel p-6 sm:p-10 flex flex-col site-rise">
        <p className="text-[#a8a091] mb-3">{q.topic}</p>
        <p className="serif text-2xl sm:text-3xl leading-[1.7] mb-6">{q.q}</p>
        {q.options.map((o, i) => (
          <button
            key={o}
            disabled={answered}
            onClick={() => setAnswers([...answers, i])}
            style={{ animationDelay: `${120 + i * 110}ms` }}
            className={`choice site-rise ${answered ? (i === q.answer ? "choice-right" : i === picked ? "choice-wrong" : "choice-dim") : ""}`}
          >
            <span className="serif text-[#cfae74] w-6 shrink-0">{"ABC"[i]}</span>
            {o}
          </button>
        ))}
        {answered && (
          <div className="site-rise flex flex-col gap-4 pt-5 border-t border-white/10" aria-live="polite">
            <p className="leading-8"><span className="serif text-lg mr-2" style={{ color: picked === q.answer ? "#cfae74" : "#d0705c" }}>{picked === q.answer ? "正確" : "錯誤"}</span>{q.explain}</p>
            <button autoFocus className="btn btn-gold self-end" onClick={() => setIndex(index + 1)}>{index + 1 < set.length ? "下一題" : "看成績"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
