"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { SITE_QUIZ, type SiteQuestion } from "@/lib/site/quiz";
import { burst } from "./fx";

const TOPICS = [...new Set(SITE_QUIZ.map((q) => q.topic))];
const LENGTH = 15;
const NOISE = "01<>[]{}#$%&*+=?/";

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

// 題目像解密一樣由亂碼收斂出來
function Decrypt({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 2)), 30);
    return () => clearInterval(id);
  }, [reduced, text]);
  const done = reduced || n >= text.length;
  return (
    <span aria-label={text}>
      <span aria-hidden>
        {done ? text : text.slice(0, n)}
        {!done && <span className="text-[#4fd8ff] opacity-60">{[...text.slice(n, n + 8)].map((_, i) => NOISE[(n * 7 + i * 5) % NOISE.length]).join("")}</span>}
      </span>
    </span>
  );
}

// 外圈每一段是一題,中間放分數
function Ring({ results, current, children }: { results: (boolean | undefined)[]; current: number; children: React.ReactNode }) {
  const r = 70, c = 2 * Math.PI * r, seg = c / results.length, gap = Math.min(6, seg * 0.25);
  return (
    <div className="relative w-32 h-32 shrink-0">
      <span className="radar" aria-hidden />
      <svg viewBox="0 0 160 160" className="relative w-full h-full -rotate-90" aria-hidden>
        {results.map((ok, i) => (
          <circle key={i} cx="80" cy="80" r={r} fill="none" strokeWidth={i === current ? 12 : 7} stroke={ok === undefined ? (i === current ? "#ffffff" : "#16294f") : ok ? "#4fd8ff" : "#ff5470"} strokeDasharray={`${seg - gap} ${c - seg + gap}`} strokeDashoffset={-i * seg} style={{ transition: "stroke 0.4s, stroke-width 0.3s" }} />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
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
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const pool = SITE_QUIZ.filter((q) => topic === "全部" || q.topic === topic);
  const q = set?.[index];
  const picked = answers[index];
  const answered = picked !== undefined;

  function start(list: SiteQuestion[]) {
    setSet(deal(list));
    setIndex(0);
    setAnswers([]);
  }

  function pick(i: number) {
    if (!q || answered) return;
    setAnswers([...answers, i]);
    const el = buttons.current[i];
    if (i === q.answer && el) burst(el);
  }

  useEffect(() => {
    function key(e: KeyboardEvent) {
      const n = Number(e.key);
      if (q && n >= 1 && n <= q.options.length) pick(n - 1);
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const results = set?.map((x, i) => (answers[i] === undefined ? undefined : answers[i] === x.answer)) ?? [];

  if (!set) {
    return (
      <div className="hud flex flex-col items-center gap-10 py-10 px-5 text-center site-rise">
        <div className="flex flex-wrap justify-center gap-3">
          {["全部", ...TOPICS].map((t) => (
            <button key={t} aria-pressed={t === topic} onClick={() => setTopic(t)} className={`chip ${t === topic ? "chip-on" : ""}`}>{t}</button>
          ))}
        </div>
        <button onClick={() => start(pool)} className="core my-4">
          <span className="text-2xl font-bold">開始</span>
          <span className="text-sm text-[#9fc3ff]">{Math.min(LENGTH, pool.length)} 題</span>
        </button>
      </div>
    );
  }

  if (!q) {
    const wrong = set.filter((x, i) => answers[i] !== x.answer);
    const right = set.length - wrong.length;
    const ratio = right / set.length;
    const verdict = ratio === 1 ? "全數攔截" : ratio >= 0.7 ? "防線守住" : "防線被突破";
    return (
      <div className="flex flex-col gap-6">
        <div className="hud flex flex-wrap items-center justify-center gap-10 p-8 site-pop">
          <Ring results={results} current={-1}>
            <span className="text-4xl font-bold">{right}/{set.length}</span>
          </Ring>
          <div className="flex flex-col gap-2 text-center sm:text-left">
            <p className="glitch text-4xl font-bold" data-text={verdict}>{verdict}</p>
            <p className="text-6xl font-bold text-[#4fd8ff]"><CountUp to={Math.round(ratio * 100)} /></p>
          </div>
        </div>
        {wrong.map((x) => (
          <div key={x.q} className="border-l-2 border-[#ff5470] pl-4 leading-7">
            <p className="font-bold">{x.q}</p>
            <p className="text-[#4fd8ff]">{x.options[x.answer]}</p>
            <p className="text-[#9fc3ff]">{x.explain}</p>
          </div>
        ))}
        <div className="flex flex-wrap gap-3">
          <button className="chip chip-on" onClick={() => setSet(null)}>再測一次</button>
          {wrong.length > 0 && <button className="chip" onClick={() => start(wrong)}>只做錯題</button>}
        </div>
      </div>
    );
  }

  const wrongPick = answered && picked !== q.answer;
  return (
    <div className="flex flex-col gap-6">
      {wrongPick && <span key={q.q} className="alarm" aria-hidden />}
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-6">
        <div className="flex flex-col gap-3 items-start">
          <button onClick={() => setSet(null)} className="chip">離開</button>
          <p className="text-[#9fc3ff]">{q.topic},第 {index + 1} / {set.length} 題</p>
        </div>
        <Ring results={results} current={index}>
          <span className="text-3xl font-bold tabular-nums">{index + 1}</span>
          <span className="text-sm text-[#9fc3ff]">/ {set.length}</span>
        </Ring>
      </div>

      <div key={q.q} className={`hud p-5 sm:p-8 flex flex-col gap-3 ${wrongPick ? "quiz-shake" : ""}`}>
        <span className="scan" aria-hidden />
        <p className="text-2xl font-bold leading-10 min-h-20"><Decrypt text={q.q} /></p>
        {q.options.map((o, i) => (
          <button
            key={o}
            ref={(el) => { buttons.current[i] = el; }}
            disabled={answered}
            onClick={() => pick(i)}
            style={{ animationDelay: `${200 + i * 90}ms` }}
            className={`opt site-rise ${answered ? (i === q.answer ? "opt-right" : i === picked ? "opt-wrong" : "opt-dim") : ""}`}
          >
            <kbd className="w-8 h-8 shrink-0 rounded border border-current flex items-center justify-center font-mono">{i + 1}</kbd>
            <span>{o}</span>
          </button>
        ))}
        {answered && (
          <div className="site-rise flex flex-col gap-3 pt-2" aria-live="polite">
            <p className="leading-8"><strong style={{ color: wrongPick ? "#ff5470" : "#4fd8ff" }}>{wrongPick ? "攔截失敗。" : "攔截成功。"}</strong>{q.explain}</p>
            <button autoFocus className="chip chip-on self-start" onClick={() => setIndex(index + 1)}>{index + 1 < set.length ? "下一題" : "看結果"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
