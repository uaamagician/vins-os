"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SCENES, type ActorKind } from "@/lib/site/scenes";

const AT = [17, 50, 83];
const ICONS: Record<ActorKind, React.ReactNode> = {
  user: <><circle cx="24" cy="17" r="8" /><path d="M9 41c2-10 8-14 15-14s13 4 15 14" /></>,
  attacker: <><path d="M24 6c-11 0-14 10-14 18l-3 17 9-4 8 5 8-5 9 4-3-17c0-8-3-18-14-18z" /><path d="M16 23l6 2M32 23l-6 2" /></>,
  server: <><rect x="10" y="8" width="28" height="9" rx="2" /><rect x="10" y="20" width="28" height="9" rx="2" /><rect x="10" y="32" width="28" height="9" rx="2" /><path d="M15 12.5h2M15 24.5h2M15 36.5h2" /></>,
  db: <><ellipse cx="24" cy="11" rx="14" ry="5" /><path d="M10 11v26c0 3 6 5 14 5s14-2 14-5V11M10 20c0 3 6 5 14 5s14-2 14-5M10 29c0 3 6 5 14 5s14-2 14-5" /></>,
};

export default function Explainer({ sceneId }: { sceneId: string }) {
  const [fixed, setFixed] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const steps = fixed ? scene.fixed : scene.attack;
  const step = steps[index] ?? steps[0];
  const color = step.bad ? "#ff5470" : "#4fd8ff";

  const last = index === steps.length - 1;
  const running = playing && !last && !reduced;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 2 === steps.length) setPlaying(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, [running, index, steps]);

  function jump(i: number) {
    setPlaying(false);
    setIndex(i);
  }

  return (
    <section aria-label={scene.title} className="hud lesson-demo flex flex-col">
        <div className="flex items-center justify-between gap-2 p-3">
          <div className="flex gap-1">
            {[false, true].map(v => (
              <button key={String(v)} aria-pressed={fixed === v} onClick={() => { if (fixed !== v) { setFixed(v); jump(0); } }} className="lesson-choice">
                {v ? "修正後" : "修正前"}
              </button>
            ))}
          </div>
          {!reduced && <button className="lesson-choice" onClick={() => {
            if (last) setIndex(0);
            setPlaying(!running);
          }}>{running ? "暫停" : last ? "重播" : index ? "繼續" : "播放一次"}</button>}
        </div>

        <div className="relative h-44 sm:h-52 overflow-hidden grid-floor">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M17 34H83" stroke="#1d3a6e" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
            {step.from !== step.to && (
              <path key={`${scene.id}${fixed}${index}`} className="wire" d={`M${AT[step.from]} 34H${AT[step.to]}`} stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" fill="none" />
            )}
          </svg>
          {scene.actors.map((a, i) => {
            const on = i === step.from || i === step.to;
            return (
              <div key={`${scene.id}${a.label}`} className="absolute -translate-x-1/2 -translate-y-1/2 flex justify-center w-1/3" style={{ left: `${AT[i]}%`, top: "34%" }}>
                <div className="relative">
                  {on && <span key={index} className="ring-ping" style={{ borderColor: color }} />}
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl border-2 bg-[#06122e] flex items-center justify-center transition-all duration-500" style={{ borderColor: on ? color : "#1d3a6e", boxShadow: on ? `0 0 34px -6px ${color}` : "none", color: on ? color : "#7f9bd1", scale: on ? 1.08 : 1 }}>
                    <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[a.kind]}</svg>
                  </div>
                </div>
                <span className="text-center text-xs sm:text-sm font-bold">{a.label}</span>
              </div>
            );
          })}
          <motion.div
            key={`${scene.id}${fixed}${index}`}
            className="absolute h-2.5 w-2.5 -ml-1 top-[34%] -translate-y-1/2 rounded-full" aria-hidden style={{ background: color }}
            initial={{ left: `${AT[step.from]}%`, opacity: 1 }}
            animate={{ left: `${AT[step.to]}%`, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 1.2, ease: "easeInOut" }}
          />
          <div className="absolute bottom-2 inset-x-2 text-center font-mono text-sm break-all" style={{ color }}>
            {step.msg}
          </div>
        </div>
        <div className="p-3 sm:p-5 flex flex-col gap-3 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <button className="lesson-choice" disabled={!index} onClick={() => jump(index - 1)}>上一步</button>
            <span className="tabular-nums text-sm">{index + 1} / {steps.length}</span>
            <button className="lesson-choice" onClick={() => {
              if (last) setFixed(!fixed);
              jump(last ? 0 : index + 1);
            }}>{last ? fixed ? "看修正前" : "看修正後" : "下一步"}</button>
          </div>
          <div aria-live="polite">
            <p className="text-sm mb-1" style={{ color }}>
              {scene.actors[step.from].label}{step.from !== step.to && " → " + scene.actors[step.to].label}
            </p>
            <p className="leading-7">{step.caption}</p>
            {step.screen && <pre className="mt-3 font-mono text-[13px] leading-6 whitespace-pre-wrap break-all rounded-lg bg-[#101719] p-3">{step.screen}</pre>}
          </div>
        </div>
    </section>
  );
}
