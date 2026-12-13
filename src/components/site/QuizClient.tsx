"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { SITE_QUIZ, type SiteQuestion } from "@/lib/site/quiz";
import { burst } from "./fx";

const TOPICS = [...new Set(SITE_QUIZ.map((q) => q.topic))];
const BEST = "vins-os:quiz-best";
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
  shuffle(list).map((q) => {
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
      const p = Math.min(1, (t - t0) / 1100);
      setV(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <span className="tabular-nums">{v}</span>;
}

export default function QuizClient() {
  const [set, setSet] = useState<SiteQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function start(list: SiteQuestion[]) {
    setSet(deal(list));
    setIndex(0);
    setAnswers([]);
    setScore(0);
    setCombo(0);
    try { setBest(Number(localStorage.getItem(BEST)) || 0); } catch {}
  }

  const q = set?.[index];
  const picked = answers[index];
  const answered = picked !== undefined;
  const results = set?.map((x, i) => (answers[i] === undefined ? undefined : answers[i] === x.answer)) ?? [];

  function pick(i: number) {
    if (!q || answered) return;
    setAnswers([...answers, i]);
    if (i !== q.answer) return setCombo(0);
    const next = score + 100 + combo * 20;
    setScore(next);
    setCombo(combo + 1);
    if (next > best) { try { localStorage.setItem(BEST, String(next)); } catch {} }
    const el = buttons.current[i];
    if (el) burst(el);
  }

  useEffect(() => {
    function key(e: KeyboardEvent) {
      const n = Number(e.key);
      if (q && n >= 1 && n <= q.options.length) pick(n - 1);
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  if (!set) {
    return (
      <div className="flex flex-col gap-10">
        <div className="hud flex flex-col items-center gap-6 py-10 px-5 text-center">
          <button onClick={() => start(shuffle(SITE_QUIZ).slice(0, 10))} className="core">
            <span className="text-2xl font-bold">開始</span>
            <span className="text-sm text-[#9fc3ff]">隨機 10 題</span>
          </button>
          <div className="flex flex-wrap justify-center gap-3">
            <button className="chip" onClick={() => start(shuffle(SITE_QUIZ).slice(0, 25))}>耐力賽 25 題</button>
            <button className="chip" onClick={() => start(SITE_QUIZ)}>全部 {SITE_QUIZ.length} 題</button>
          </div>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {TOPICS.map((t, i) => {
            const n = SITE_QUIZ.filter((x) => x.topic === t).length;
            return (
              <li key={t} className="site-rise" style={{ animationDelay: `${i * 50}ms` }}>
                <button onClick={() => start(SITE_QUIZ.filter((x) => x.topic === t))} className="row w-full flex items-center justify-between gap-4 py-4 px-3 text-left">
                  <span className="text-lg font-bold">{t}</span>
                  <span className="text-[#9fc3ff] tabular-nums">{n} 題</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (!q) {
    const wrong = set.filter((x, i) => answers[i] !== x.answer);
    const right = set.length - wrong.length;
    const ratio = right / set.length;
    return (
      <div className="flex flex-col gap-6">
        <div className="hud flex flex-wrap items-center justify-center gap-10 p-8 site-pop">
          <Ring results={results} current={-1}>
            <span className="text-4xl font-bold">{right}/{set.length}</span>
          </Ring>
          <div className="flex flex-col gap-2 text-center sm:text-left">
            <p className="glitch text-4xl font-bold" data-text={ratio === 1 ? "全數攔截" : ratio >= 0.7 ? "防線守住" : "防線被突破"}>{ratio === 1 ? "全數攔截" : ratio >= 0.7 ? "防線守住" : "防線被突破"}</p>
            <p className="text-6xl font-bold text-[#4fd8ff]"><CountUp to={score} /></p>
            <p className="text-[#9fc3ff]">最高紀錄 {Math.max(best, score)} 分</p>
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
          {wrong.length > 0 && <button className="chip chip-on" onClick={() => start(wrong)}>只重做錯題</button>}
          <button className="chip" onClick={() => setSet(null)}>回到選題</button>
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
          <p key={combo} className="site-pop text-2xl font-bold text-[#4fd8ff] min-h-8">{combo > 1 ? `連對 ×${combo}` : ""}</p>
        </div>
        <Ring results={results} current={index}>
          <span className="text-3xl font-bold tabular-nums">{score}</span>
          <span className="text-sm text-[#9fc3ff]">分</span>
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
            <button autoFocus className="chip chip-on self-start" onClick={() => setIndex(index + 1)}>
              {index + 1 < set.length ? "下一題" : "看結果"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
