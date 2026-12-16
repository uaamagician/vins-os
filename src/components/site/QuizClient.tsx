"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SITE_QUIZ, type SiteQuestion } from "@/lib/site/quiz";
import Confetti from "./Confetti";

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

// 一題一格:答對亮藍、答錯亮紅,目前這題是白色
function Track({ results, current }: { results: (boolean | undefined)[]; current: number }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`已作答 ${results.filter((r) => r !== undefined).length} 題，共 ${results.length} 題`}>
      {results.map((ok, i) => (
        <span key={i} className={`track ${ok === undefined ? (i === current ? "track-now" : "") : ok ? "track-ok" : "track-no"}`} />
      ))}
    </div>
  );
}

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
  const panel = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  const pool = SITE_QUIZ.filter((q) => topic === "全部" || q.topic === topic);
  const q = set?.[index];
  const picked = answers[index];
  const answered = picked !== undefined;

  // Navigate only on a user-initiated change, not on load or topic selection.
  useLayoutEffect(() => {
    if (!moved.current) return;
    if (set && answered) {
      next.current?.focus({ preventScroll: true });
      next.current?.parentElement?.scrollIntoView({ block: "nearest", behavior: "instant" });
      return;
    }
    const target = panel.current;
    if (!target) return;
    const focus = target.querySelector<HTMLElement>(set ? "h2" : '[aria-pressed="true"]');
    focus?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!set) {
      focus?.scrollIntoView({ block: "nearest", behavior: "instant" });
      moved.current = false;
    }
  }, [set, index, answered]);

  function start(list: SiteQuestion[]) {
    moved.current = true;
    setSet(deal(list));
    setIndex(0);
    setAnswers([]);
  }

  function pick(i: number) {
    if (!q || answered) return;
    setAnswers([...answers, i]);
  }

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable],header")) return;
      const n = /^[a-d]$/i.test(e.key) ? e.key.toUpperCase().charCodeAt(0) - 64 : Number(e.key);
      if (q && n >= 1 && n <= q.options.length) pick(n - 1);
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const results = set?.map((x, i) => (answers[i] === undefined ? undefined : answers[i] === x.answer)) ?? [];

  if (!set) {
    return (
      <div ref={panel} className="quiz-panel quiz-setup sheet">
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-[#9fc3ff]">選擇範圍</h2>
          <ul className="quiz-topics grid gap-2">
            {["全部", ...TOPICS].map((t, i) => (
              <li key={t} className="site-rise" style={{ animationDelay: `${i * 20}ms` }}>
                <button aria-pressed={t === topic} onClick={() => setTopic(t)} className="pick">
                  <span>{t === "全部" ? "綜合測驗" : t}</span>
                  <span className="tabular-nums text-sm text-[#9fc3ff]">{t === "全部" && "題庫 "}{SITE_QUIZ.filter((x) => t === "全部" || x.topic === t).length} 題</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="quiz-start">
          <p aria-live="polite">{topic === "全部" ? "綜合測驗" : topic}
            <span className="text-[#9fc3ff]">{Math.min(LENGTH, pool.length)} 題</span>
          </p>
          <button onClick={() => start(pool)} className="go">開始測驗</button>
        </div>
      </div>
    );
  }

  if (!q) {
    const wrong = set.filter((x, i) => answers[i] !== x.answer);
    const right = set.length - wrong.length;
    const byTopic = [...new Set(set.map((x) => x.topic))].map((t) => {
      const all = set.map((x, i) => ({ x, i })).filter(({ x }) => x.topic === t);
      return { t, total: all.length, ok: all.filter(({ x, i }) => answers[i] === x.answer).length };
    });
    return (
      <div ref={panel} className="quiz-panel flex flex-col gap-6">
        <div className="sheet">
          {right / set.length >= 0.6 && <Confetti />}
          <h2 tabIndex={-1} className="text-xl font-bold">測驗成績</h2>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="text-7xl font-bold leading-none text-white"><CountUp to={Math.round((right / set.length) * 100)} /><span className="text-2xl text-[#9fc3ff] ml-2">分</span></p>
            <p className="text-lg text-[#9fc3ff]">答對 {right} 題，共 {set.length} 題</p>
          </div>
          <Track results={results} current={-1} />
          <div className="quiz-retry flex flex-wrap items-center gap-3">
            <button className="go" onClick={() => start(set)}>再測一次</button>
            {wrong.length > 0 && <button className="chip" onClick={() => start(wrong)}>只練錯題（{wrong.length}）</button>}
            <button className="underline underline-offset-4 text-[#9fc3ff]" onClick={() => setSet(null)}>重選範圍</button>
          </div>
          <ul className="flex flex-col gap-3 border-t border-white/10 pt-5">
            {byTopic.map((r, i) => (
              <li key={r.t} className="grid grid-cols-[6rem_1fr_3.5rem] items-center gap-3">
                <span>{r.t}</span>
                <span className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <span className="grow-x block h-full rounded-full bg-[#4fd8ff]" style={{ width: `${(r.ok / r.total) * 100}%`, animationDelay: `${200 + i * 80}ms` }} />
                </span>
                <span className="text-right tabular-nums text-[#9fc3ff]">{r.ok} / {r.total}</span>
              </li>
            ))}
          </ul>
        </div>
        {wrong.length > 0 && <h2 className="text-xl font-bold text-white">答錯的題目</h2>}
        {wrong.map((x) => (
          <div key={x.q} className="border-l-2 border-[#ff5470] pl-4 leading-7">
            <p className="font-bold">{x.q}</p>
            <p className="text-[#4fd8ff]">正確答案:{x.options[x.answer]}</p>
            <p className="text-[#9fc3ff]">{x.explain}</p>
          </div>
        ))}
      </div>
    );
  }

  const correct = picked === q.answer;
  return (
    <div ref={panel} className="quiz-panel quiz-round flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[#9fc3ff] tabular-nums">第 {index + 1} 題，共 {set.length} 題</p>
        <span className="quiz-keys text-sm text-[#9fc3ff]">按 A–D 或 1–4 作答，Enter 繼續</span>
        <button onClick={() => setSet(null)} className="text-[#9fc3ff] underline underline-offset-4 hover:text-white">結束測驗</button>
      </div>
      <Track results={results} current={index} />
      <div key={q.q} className="sheet">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-[#4fd8ff]">{q.topic}</p>
          <h2 tabIndex={-1} className="text-lg sm:text-xl font-bold leading-7 sm:leading-8">{q.q}</h2>
        </div>
        <div className="flex flex-col gap-2.5">
          {q.options.map((o, i) => (
            <button
              key={o}
              disabled={answered}
              onClick={() => pick(i)}
              style={{ animationDelay: `${i * 35}ms` }}
              className={`answer site-rise ${answered ? (i === q.answer ? "answer-right" : i === picked ? "answer-wrong" : "answer-dim") : ""}`}
            >
              <kbd>{"ABCD"[i]}</kbd>
              <span className="flex-1">{o}</span>
              {answered && (i === q.answer || i === picked) && (
                <svg viewBox="0 0 24 24" className="mark w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-label={i === q.answer ? "正確答案" : "你的答案"}>
                  <path pathLength={1} d={i === q.answer ? "M4 13l5 5L20 7" : "M6 6l12 12M18 6L6 18"} />
                </svg>
              )}
            </button>
          ))}
        </div>
        {answered && (
          <div className="quiz-feedback border-t border-white/10" aria-live="polite">
            <p className="leading-7"><strong className="mr-2" style={{ color: correct ? "#4fd8ff" : "#ff5470" }}>{correct ? "正確" : "錯誤"}</strong>{q.explain}</p>
            <button ref={next} className="go" onClick={() => setIndex(index + 1)}>{index + 1 < set.length ? "下一題" : "查看成績"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
