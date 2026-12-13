"use client";

import { useState } from "react";
import SiteWindow from "@/components/SiteWindow";
import { SITE_QUIZ, type SiteQuestion } from "@/lib/site/quiz";

const TOPICS = ["全部", ...new Set(SITE_QUIZ.map((q) => q.topic))];
const button = "rounded-md px-5 py-2 font-bold text-white bg-gradient-to-b from-[#4b95ff] to-[#1d56d0]";

export default function QuizClient() {
  const [topic, setTopic] = useState("全部");
  const [set, setSet] = useState<SiteQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  function start(list: SiteQuestion[]) {
    setSet([...list].sort(() => Math.random() - 0.5));
    setIndex(0);
    setAnswers([]);
  }

  if (!set) {
    return (
      <SiteWindow title="選擇範圍">
        <div className="p-5 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <button
                key={t}
                aria-pressed={t === topic}
                onClick={() => setTopic(t)}
                className={`rounded-full border px-4 py-1.5 ${t === topic ? "bg-[#1f5fd6] border-[#1f5fd6] text-white" : "border-[#9db8ea] hover:bg-[#dbe7fb]"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button className={`${button} self-start`} onClick={() => start(SITE_QUIZ.filter((q) => topic === "全部" || q.topic === topic))}>
            開始作答
          </button>
        </div>
      </SiteWindow>
    );
  }

  if (index >= set.length) {
    const wrong = set.filter((q, i) => answers[i] !== q.answer);
    return (
      <SiteWindow title="作答結果">
        <div className="p-5 flex flex-col gap-4">
          <p className="fs-2 font-bold">答對 {set.length - wrong.length} / {set.length} 題</p>
          {wrong.map((q) => (
            <div key={q.q} className="rounded-md border border-[#e3c86a] bg-[#fffbe6] p-4 leading-7">
              <p className="font-bold">{q.q}</p>
              <p>正確答案:{q.options[q.answer]}</p>
              <p className="text-[#4a5878]">{q.explain}</p>
            </div>
          ))}
          <div className="flex flex-wrap gap-3">
            {wrong.length > 0 && <button className={button} onClick={() => start(wrong)}>只重做錯題</button>}
            <button className="rounded-md px-5 py-2 border border-[#9db8ea]" onClick={() => setSet(null)}>換範圍</button>
          </div>
        </div>
      </SiteWindow>
    );
  }

  const q = set[index];
  const picked = answers[index];
  const answered = picked !== undefined;
  return (
    <SiteWindow title={`第 ${index + 1} / ${set.length} 題:${q.topic}`}>
      <div className="p-5 flex flex-col gap-3">
        <p className="fs-2 font-bold">{q.q}</p>
        {q.options.map((o, i) => (
          <button
            key={o}
            disabled={answered}
            onClick={() => setAnswers([...answers, i])}
            className={`text-left rounded-md border px-4 py-3 ${
              !answered ? "border-[#9db8ea] hover:bg-[#dbe7fb]" : i === q.answer ? "border-[#2e9e3e] bg-[#e5f8ea]" : i === picked ? "border-[#e5532d] bg-[#ffece8]" : "border-[#d3e0f5] opacity-60"
            }`}
          >
            {o}
          </button>
        ))}
        {answered && (
          <div className="flex flex-col gap-3" aria-live="polite">
            <p className="leading-8">{picked === q.answer ? "答對了。" : "答錯了。"}{q.explain}</p>
            <button className={`${button} self-start`} onClick={() => setIndex(index + 1)}>
              {index + 1 < set.length ? "下一題" : "看結果"}
            </button>
          </div>
        )}
      </div>
    </SiteWindow>
  );
}
