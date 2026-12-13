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

export default function Explainer() {
  const [sceneId, setSceneId] = useState(SCENES[0].id);
  const [fixed, setFixed] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduced = useReducedMotion();
  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const steps = fixed ? scene.fixed : scene.attack;
  const step = steps[index] ?? steps[0];
  const color = step.bad ? "#ff5470" : "#4fd8ff";

  useEffect(() => {
    if (!playing || reduced) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % steps.length), index === steps.length - 1 ? 4200 : 3000);
    return () => clearTimeout(id);
  }, [playing, reduced, index, steps]);

  const go = (next: () => void) => { next(); setIndex(0); setPlaying(true); };

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" className="flex flex-wrap gap-2">
        {SCENES.map((s) => (
          <button key={s.id} role="tab" aria-selected={s.id === scene.id} onClick={() => go(() => { setSceneId(s.id); setFixed(false); })} className={`chip ${s.id === scene.id ? "chip-on" : ""}`}>
            {s.title}
          </button>
        ))}
      </div>

      <div className="hud flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex rounded-full border border-white/20 p-1">
            {[false, true].map((v) => (
              <button key={String(v)} aria-pressed={fixed === v} onClick={() => go(() => setFixed(v))} className="rounded-full px-5 py-1.5 font-bold transition-colors" style={fixed === v ? { background: v ? "#4fd8ff" : "#ff5470", color: "#030a1c" } : undefined}>
                {v ? "修好之後" : "出事的版本"}
              </button>
            ))}
          </div>
          <button onClick={() => setPlaying(!playing)} className="chip">{playing ? "暫停" : "播放"}</button>
        </div>

        <div className="relative h-64 sm:h-72 overflow-hidden grid-floor">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M17 38H83" stroke="#1d3a6e" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
            {step.from !== step.to && (
              <path key={`${scene.id}${fixed}${index}`} className="wire" d={`M${AT[step.from]} 38H${AT[step.to]}`} stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" fill="none" />
            )}
          </svg>
          {scene.actors.map((a, i) => {
            const on = i === step.from || i === step.to;
            return (
              <div key={`${scene.id}${a.label}`} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 w-28" style={{ left: `${AT[i]}%`, top: "38%" }}>
                <div className="relative">
                  {on && <span key={index} className="ring-ping" style={{ borderColor: color }} />}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 bg-[#06122e] flex items-center justify-center transition-all duration-500" style={{ borderColor: on ? color : "#1d3a6e", boxShadow: on ? `0 0 34px -6px ${color}` : "none", color: on ? color : "#7f9bd1", scale: on ? 1.08 : 1 }}>
                    <svg viewBox="0 0 48 48" className="w-10 h-10 sm:w-12 sm:h-12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[a.kind]}</svg>
                  </div>
                </div>
                <span className="text-center text-sm font-bold">{a.label}</span>
              </div>
            );
          })}
          <motion.div
            key={`${scene.id}${fixed}${index}`}
            className="absolute w-[34%] -ml-[17%] bottom-4 flex justify-center"
            initial={{ left: `${AT[step.from]}%`, opacity: 0, scale: 0.7 }}
            animate={{ left: `${AT[step.to]}%`, opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 1.2, ease: "easeInOut" }}
          >
            <span className="rounded-xl border px-3 py-1.5 font-mono text-xs sm:text-sm text-center break-words bg-[#030a1c]" style={{ borderColor: color, color, boxShadow: `0 0 24px -8px ${color}` }}>{step.msg}</span>
          </motion.div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-3 border-t border-white/10">
          <p className="text-lg leading-8 min-h-16" aria-live="polite">
            <strong className="mr-2 tabular-nums" style={{ color }}>{index + 1}/{steps.length}</strong>
            {step.caption}
          </p>
          <pre className="font-mono text-[13px] leading-6 min-h-20 whitespace-pre-wrap break-all rounded-lg bg-[#030a1c] p-3" style={{ color: step.screen ? "#cfe6ff" : "#43598a" }}>{step.screen || "// 這一步沒有要看的程式"}</pre>
          <div className="flex gap-2">
            {steps.map((s, i) => (
              <button key={i} aria-label={`第 ${i + 1} 步`} onClick={() => { setIndex(i); setPlaying(false); }} className="h-2.5 flex-1 rounded-full transition-colors" style={{ background: i <= index ? color : "#16294f" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
