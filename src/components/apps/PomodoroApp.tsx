"use client";

import { useEffect, useState } from "react";
import { useDesktopStore } from "@/lib/store";

type Mode = "focus" | "short" | "long";

const MODES: Record<Mode, { label: string; minutes: number; color: string }> = {
  focus: { label: "專心", minutes: 25, color: "#e2402a" },
  short: { label: "短休息", minutes: 5, color: "#2e9e3e" },
  long: { label: "長休息", minutes: 15, color: "#1f5fd6" },
};

function fmt(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function PomodoroApp() {
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [mode, setMode] = useState<Mode>("focus");
  const [remaining, setRemaining] = useState(MODES.focus.minutes * 60_000);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [rounds, setRounds] = useState(0);

  const total = MODES[mode].minutes * 60_000;
  const running = endsAt !== null;

  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => {
      const left = endsAt - Date.now();
      if (left > 0) {
        setRemaining(left);
        return;
      }
      clearInterval(id);
      setEndsAt(null);
      if (mode === "focus") {
        const done = rounds + 1;
        setRounds(done);
        const g = useDesktopStore.getState();
        g.patchGame({ risk: Math.max(0, g.game.risk - 2) });
        pushToast(`完成第 ${done} 顆番茄。起來走走,喝口水。`, "good");
        const nextMode: Mode = done % 4 === 0 ? "long" : "short";
        setMode(nextMode);
        setRemaining(MODES[nextMode].minutes * 60_000);
      } else {
        pushToast("休息結束,回來繼續吧。", "info");
        setMode("focus");
        setRemaining(MODES.focus.minutes * 60_000);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, mode, rounds, pushToast]);

  function pick(m: Mode) {
    setEndsAt(null);
    setMode(m);
    setRemaining(MODES[m].minutes * 60_000);
  }

  function toggle() {
    if (endsAt !== null) {
      setRemaining(endsAt - Date.now());
      setEndsAt(null);
    } else {
      setEndsAt(Date.now() + remaining);
    }
  }

  const r = 70;
  const circ = 2 * Math.PI * r;
  const progress = 1 - remaining / total;
  const color = MODES[mode].color;

  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 bg-[#fff6f2] text-[#13203f] p-4">
      <div className="flex gap-1 rounded-full bg-white border border-[#f0d6cc] p-1 text-xs">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => pick(m)}
            className={`px-3 py-1 rounded-full ${mode === m ? "text-white" : "text-[#6b5a55] hover:bg-[#fbeae4]"}`}
            style={mode === m ? { background: MODES[m].color } : undefined}
          >
            {MODES[m].label}
          </button>
        ))}
      </div>

      <div className="relative w-[180px] h-[180px]">
        <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
          <circle cx="90" cy="90" r={r} fill="none" stroke="#f3dcd4" strokeWidth="12" />
          <circle
            cx="90"
            cy="90"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            style={{ transition: "stroke-dashoffset 0.25s linear" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="font-mono text-3xl font-bold tabular-nums">{fmt(remaining)}</div>
          <div className="text-xs text-[#8a7a74]">{MODES[mode].label}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={toggle} className="px-5 py-1.5 rounded-full text-white font-bold hover:brightness-105" style={{ background: color }}>
          {running ? "暫停" : remaining < total ? "繼續" : "開始"}
        </button>
        <button onClick={() => pick(mode)} className="px-4 py-1.5 rounded-full border border-[#e6c9be] text-[#6b5a55] hover:bg-[#fbeae4]">
          重來
        </button>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-[#8a7a74]">
        今天完成
        {Array.from({ length: Math.max(4, rounds) }, (_, i) => (
          <span key={i} className={i < rounds ? "" : "opacity-25 grayscale"}>
            🍅
          </span>
        ))}
      </div>
    </div>
  );
}
