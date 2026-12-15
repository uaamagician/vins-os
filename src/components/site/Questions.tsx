"use client";

import { useState } from "react";
import Signal from "../effects/Signal";

export default function Questions({ items }: { items: string[][] }) {
  const [active, setActive] = useState(-1);
  const [run, setRun] = useState(0);
  function show(index: number) {
    setActive(index);
    setRun(n => n + 1);
  }
  return (
    <section className="flow-sec faq grid md:grid-cols-[1fr_2fr] gap-5">
      <div>
        <h2 className="font-hand text-3xl font-bold">常見問題</h2>
        <div className="faq-guide">
          <Signal scene="faq" label="點手指看下一個常見問題" run={run}
            onRun={() => show((active + 1) % items.length)} />
          <span aria-hidden>{active < 0 ? "點我看問題" : "下一題"}</span>
        </div>
      </div>
      <div>
        {items.map(([q, a], i) => (
          <div className="faq-line" key={q}>
            <button aria-expanded={active === i} aria-controls={`faq-${i}`}
              onClick={() => show(active === i ? -1 : i)}>
              {q}<i aria-hidden />
            </button>
            <div id={`faq-${i}`} aria-hidden={active !== i}>
              <p><span>{a}</span></p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
