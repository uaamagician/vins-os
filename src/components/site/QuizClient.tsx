"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_QUIZ, type SiteQuestion } from "@/lib/site/quiz";
import { burst } from "./fx";

const HUES = ["#7cc8ff", "#7dffc3", "#ffc857", "#ff6b8a", "#c79bff", "#ff9e6b", "#6be8ff", "#b8f26b", "#ffa3d7"];
const TOPICS = [...new Set(SITE_QUIZ.map((q) => q.topic))];
const hue = (topic: string) => HUES[TOPICS.indexOf(topic as SiteQuestion["topic"]) % HUES.length] ?? "#7cc8ff";
const tone = (h: string) => ({ "--hue": h }) as React.CSSProperties;
const BEST = "vins-os:quiz-best";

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
      <div className="flex flex-col gap-5">
        <button onClick={() => start(shuffle(SITE_QUIZ).slice(0, 10))} className="glow-btn glass rounded-2xl p-6 text-left site-rise" style={tone("#ffc857")}>
          <span className="block font-hand text-3xl font-bold">隨機挑戰 10 題</span>
          <span className="text-[#b9c0ea]">全範圍抽題,連續答對有加分。</span>
        </button>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t, i) => {
            const n = SITE_QUIZ.filter((x) => x.topic === t).length;
            return (
              <button key={t} onClick={() => start(SITE_QUIZ.filter((x) => x.topic === t))} className="glow-btn glass rounded-2xl p-5 text-left flex items-center gap-4 site-rise" style={{ ...tone(hue(t)), animationDelay: `${i * 60}ms` }}>
                <span className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center text-xl font-bold text-[#0a0c2a]" style={{ background: hue(t), boxShadow: `0 0 24px -4px ${hue(t)}` }}>{n}</span>
                <span>
                  <span className="block font-bold text-lg">{t}</span>
                  <span className="text-[#b9c0ea]">{n} 題</span>
                </span>
              </button>
            );
          })}
        </div>
        <button onClick={() => start(SITE_QUIZ)} className="self-start underline underline-offset-4 text-[#7cc8ff]">全部 {SITE_QUIZ.length} 題一次做完</button>
      </div>
    );
  }

  if (!q) {
    const wrong = set.filter((x, i) => answers[i] !== x.answer);
    const right = set.length - wrong.length;
    const ratio = right / set.length;
    const rank = ratio === 1 ? "滿分" : ratio >= 0.7 ? "通過" : "再練練";
    return (
      <div className="flex flex-col gap-6">
        <div className="glass rounded-3xl p-8 flex flex-wrap items-center justify-center gap-10 site-pop">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r="52" fill="none" stroke="#2b2f66" strokeWidth="12" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="#7dffc3" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${ratio * 327} 327`} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold">{right}/{set.length}</span>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-5xl font-bold tabular-nums">{score} 分</p>
            <p className="text-[#b9c0ea]">最高紀錄 {Math.max(best, score)} 分</p>
          </div>
          <span className="quiz-stamp font-hand text-4xl font-bold border-4 rounded-xl px-5 py-2" style={{ color: ratio >= 0.7 ? "#7dffc3" : "#ff6b8a" }}>{rank}</span>
        </div>
        {wrong.map((x) => (
          <div key={x.q} className="glass rounded-xl p-5 leading-7 border-l-4" style={{ borderLeftColor: hue(x.topic) }}>
            <p className="font-bold">{x.q}</p>
            <p className="text-[#7dffc3]">{x.options[x.answer]}</p>
            <p className="text-[#b9c0ea]">{x.explain}</p>
          </div>
        ))}
        <div className="flex flex-wrap gap-3">
          {wrong.length > 0 && <button className="glow-btn rounded-lg px-5 py-2 font-bold" style={tone("#ff6b8a")} onClick={() => start(wrong)}>只重做錯題</button>}
          <button className="glow-btn rounded-lg px-5 py-2 font-bold" onClick={() => setSet(null)}>回到選題</button>
        </div>
      </div>
    );
  }

  const wrongPick = answered && picked !== q.answer;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => setSet(null)} className="underline underline-offset-4 text-[#7cc8ff]">離開</button>
        <span key={combo} className="site-pop font-bold text-[#ffc857]">{combo > 1 ? `連對 ${combo} 題` : ""}</span>
        <span className="font-bold text-xl tabular-nums">{score} 分</span>
      </div>
      <div className="flex gap-1" role="progressbar" aria-valuenow={index + 1} aria-valuemax={set.length}>
        {set.map((x, i) => (
          <span key={x.q} className="h-2 flex-1 rounded-full transition-colors" style={{ background: answers[i] === undefined ? (i === index ? "#e9edff" : "#2b2f66") : answers[i] === x.answer ? "#7dffc3" : "#ff6b8a" }} />
        ))}
      </div>
      <div key={q.q} className="site-rise">
        <div className={`glass rounded-3xl p-6 sm:p-9 flex flex-col gap-4 border-t-4 ${wrongPick ? "quiz-shake" : ""}`} style={{ borderTopColor: hue(q.topic) }}>
          <p style={{ color: hue(q.topic) }}>{q.topic},第 {index + 1} 題 / 共 {set.length} 題</p>
          <p className="text-2xl font-bold leading-10">{q.q}</p>
          {q.options.map((o, i) => (
            <button
              key={o}
              ref={(el) => { buttons.current[i] = el; }}
              disabled={answered}
              onClick={() => pick(i)}
              className={`glow-btn flex items-center gap-4 text-left rounded-2xl px-4 py-4 ${answered && i !== q.answer && i !== picked ? "opacity-40" : ""}`}
              style={{ ...tone(!answered ? hue(q.topic) : i === q.answer ? "#7dffc3" : i === picked ? "#ff6b8a" : "#3b4180"), background: answered && i === q.answer ? "#7dffc32b" : answered && i === picked ? "#ff6b8a2b" : "transparent" }}
            >
              <kbd className="w-8 h-8 shrink-0 rounded-lg bg-white/10 flex items-center justify-center font-mono">{i + 1}</kbd>
              {o}
            </button>
          ))}
          {answered && (
            <div className="site-rise flex flex-col gap-3" aria-live="polite">
              <p className="leading-8"><strong style={{ color: wrongPick ? "#ff6b8a" : "#7dffc3" }}>{wrongPick ? "答錯了。" : "答對了。"}</strong>{q.explain}</p>
              <button autoFocus className="glow-btn self-start rounded-lg px-6 py-2 font-bold" style={tone("#ffc857")} onClick={() => setIndex(index + 1)}>
                {index + 1 < set.length ? "下一題" : "看結果"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
