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
  const [playing, setPlaying] = useState(true);
  const reduced = useReducedMotion();
  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const steps = fixed ? scene.fixed : scene.attack;
  const step = steps[index] ?? steps[0];
  const color = step.bad ? "#d0705c" : "#cfae74";

  useEffect(() => {
    if (!playing || reduced) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % steps.length), index === steps.length - 1 ? 4600 : 3400);
    return () => clearTimeout(id);
  }, [playing, reduced, index, steps]);

  return (
    <figure className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
        <div className="flex gap-6">
          {[false, true].map((v) => (
            <button key={String(v)} aria-pressed={fixed === v} onClick={() => { setFixed(v); setIndex(0); setPlaying(true); }} className="tab">
              {v ? "修好之後" : "出問題時"}
            </button>
          ))}
        </div>
        <button onClick={() => setPlaying(!playing)} className="text-[#a8a091] hover:text-[#cfae74]">{playing ? "暫停" : "播放"}</button>
      </div>

      <div className="relative h-60 sm:h-72 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d="M17 38H83" stroke="rgba(239,234,224,0.14)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
          {step.from !== step.to && (
            <motion.path key={`${fixed}${index}`} d={`M${AT[step.from]} 38H${AT[step.to]}`} stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} />
          )}
        </svg>
        {scene.actors.map((a, i) => {
          const on = i === step.from || i === step.to;
          return (
            <div key={a.label} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 w-28" style={{ left: `${AT[i]}%`, top: "38%" }}>
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border flex items-center justify-center bg-[#171512] transition-all duration-700" style={{ borderColor: on ? color : "rgba(239,234,224,0.16)", boxShadow: on ? `0 0 0 6px ${color}1f, 0 0 40px -8px ${color}` : "none", color: on ? color : "#8a8376" }}>
                <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[a.kind]}</svg>
              </div>
              <span className="serif text-center text-sm">{a.label}</span>
            </div>
          );
        })}
        <motion.div
          key={`${fixed}${index}`}
          className="absolute w-[34%] -ml-[17%] bottom-4 flex justify-center"
          initial={{ left: `${AT[step.from]}%`, opacity: 0 }}
          animate={{ left: `${AT[step.to]}%`, opacity: 1 }}
          transition={{ duration: reduced ? 0 : 1.4, ease: [0.65, 0, 0.35, 1] }}
        >
          <span className="border-b px-2 pb-1 font-mono text-xs sm:text-sm text-center break-words" style={{ borderColor: color, color }}>{step.msg}</span>
        </motion.div>
      </div>

      <figcaption className="px-5 py-5 flex flex-col gap-4 border-t border-white/10">
        <p className="serif text-lg leading-8 min-h-16" aria-live="polite">{step.caption}</p>
        {step.screen && <pre className="code">{step.screen}</pre>}
        <div className="flex gap-1.5">
          {steps.map((s, i) => (
            <button key={i} aria-label={`第 ${i + 1} 步`} onClick={() => { setIndex(i); setPlaying(false); }} className="flex-1 py-2">
              <span className="block h-0.5 transition-colors duration-500" style={{ background: i <= index ? color : "rgba(239,234,224,0.14)" }} />
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
