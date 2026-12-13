"use client";

import { useEffect, useRef, useState } from "react";

const USERS = ["小明", "林姐", "admin"];
const STOPS = ["瀏覽器", "網站伺服器", "資料庫"];

// 純示意動畫:不真的查資料庫,只演出兩種寫法的差別。
export default function RequestJourney() {
  const [value, setValue] = useState("' OR 1=1 --");
  const [safe, setSafe] = useState(false);
  const [step, setStep] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function reset() {
    timers.current.forEach(clearTimeout);
    setStep(0);
  }
  function play() {
    reset();
    setStep(1);
    timers.current = [setTimeout(() => setStep(2), 900), setTimeout(() => setStep(3), 1800)];
  }

  const injected = !safe && /'\s*or\s+/i.test(value);
  const hit = (u: string) => injected || u === value;
  const color = injected ? "#ff5470" : "#4fd8ff";

  return (
    <div className="rounded-2xl bg-[#06122e] text-[#e9edff] p-5 sm:p-7 flex flex-col gap-6 shadow-[0_24px_50px_-24px_#1b1450]">
      <div className="flex flex-wrap gap-3 items-center">
        <input aria-label="帳號欄輸入" value={value} onChange={(e) => { setValue(e.target.value); reset(); }} className="flex-1 min-w-48 rounded-lg bg-[#030a1c] border border-[#1d3a6e] px-3 py-2 font-mono" />
        <div className="flex rounded-lg border border-[#1d3a6e] overflow-hidden">
          {[false, true].map((s) => (
            <button key={String(s)} aria-pressed={safe === s} onClick={() => { setSafe(s); reset(); }} className={`px-4 py-2 ${safe === s ? (s ? "bg-[#4fd8ff] text-[#030a1c]" : "bg-[#ff5470] text-[#030a1c]") : ""}`}>
              {s ? "參數化" : "字串拼接"}
            </button>
          ))}
        </div>
        <button onClick={play} className="glow-btn rounded-lg px-5 py-2 font-bold" style={{ "--hue": "#4fd8ff" } as React.CSSProperties}>送出</button>
      </div>

      <div className="relative grid grid-cols-3 text-center">
        <div className="absolute left-[16%] right-[16%] top-6 h-0.5 bg-[#1d3a6e]" />
        {step > 0 && (
          <span className="absolute top-[18px] w-3.5 h-3.5 -ml-[7px] rounded-full transition-all duration-700" style={{ left: `${16.6 + (step - 1) * 33.3}%`, background: color, boxShadow: `0 0 18px 6px ${color}` }} />
        )}
        {STOPS.map((s, i) => (
          <div key={s} className="relative flex flex-col items-center gap-2">
            <span className="w-12 h-12 rounded-xl border-2 flex items-center justify-center font-mono bg-[#030a1c] transition-all" style={{ borderColor: step > i ? color : "#1d3a6e", scale: step === i + 1 ? 1.2 : 1 }}>{i + 1}</span>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <pre className="font-mono text-[13px] leading-6 rounded-lg bg-[#030a1c] p-4 whitespace-pre-wrap break-all min-h-20">
        {step < 2 ? "伺服器還沒收到東西。" : safe ? (
          <>SELECT * FROM users WHERE username = ?{"\n"}參數:<span className="text-[#4fd8ff]">{JSON.stringify(value)}</span></>
        ) : (
          <>SELECT * FROM users WHERE username = &#39;<span style={{ color }}>{value}</span>&#39;</>
        )}
      </pre>

      <div className="grid grid-cols-3 gap-2" aria-live="polite">
        {USERS.map((u, i) => (
          <div key={u} className="rounded-lg border px-3 py-2 text-center transition-all duration-500" style={{ transitionDelay: `${i * 120}ms`, borderColor: step === 3 && hit(u) ? color : "#1d3a6e", background: step === 3 && hit(u) ? `${color}33` : "transparent" }}>
            {u}
          </div>
        ))}
      </div>
      <p className="leading-7 min-h-7" aria-live="polite">
        {step < 3 ? "按「送出」看結果。" : injected ? "你打的字變成了指令的一部分,整張表都被撈出來。" : USERS.includes(value) ? "只回傳符合的那一筆。" : "沒有叫這個名字的人,什麼都沒回傳。"}
      </p>
    </div>
  );
}
