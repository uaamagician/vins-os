"use client";

import { useEffect, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { activeThreats, hasApp } from "@/lib/security";
import { APP_META } from "@/lib/types";

interface Proc {
  key: string;
  name: string;
  cpu: number;
  mem: number;
  up: number;
  kind: "system" | "app" | "threat";
  windowId?: string;
}

const SYSTEM: { name: string; cpu: number; mem: number }[] = [
  { name: "vins-kernel", cpu: 2, mem: 96 },
  { name: "desktop-shell", cpu: 3, mem: 142 },
  { name: "wave-sync", cpu: 1, mem: 38 },
];

// Small, stable-looking wobble so the numbers feel alive without jumping around.
function wobble(base: number, tick: number, seed: number) {
  return Math.max(0, base + Math.sin(tick * 0.7 + seed) * base * 0.35);
}

export default function MonitorApp() {
  const windows = useDesktopStore((s) => s.windows);
  const game = useDesktopStore((s) => s.game);
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const openApp = useDesktopStore((s) => s.openApp);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [tick, setTick] = useState(0);
  const [history, setHistory] = useState<number[]>([]);

  const threats = activeThreats(game);
  const infected = game.flags.infected === true;

  const procs: Proc[] = [
    ...SYSTEM.map((p, i) => ({ key: p.name, name: p.name, cpu: wobble(p.cpu, tick, i), mem: p.mem, up: 0, kind: "system" as const })),
    ...windows.map((w, i) => ({
      key: w.id,
      name: APP_META[w.appId].label,
      cpu: wobble(w.appId === "music" ? 6 : w.appId === "snake" ? 9 : 2.5, tick, i + 5),
      mem: 30 + ([...w.appId].reduce((s, ch) => s + ch.charCodeAt(0), 0) * 13) % 160,
      up: w.appId === "browser" ? wobble(4, tick, i) : 0,
      kind: "app" as const,
      windowId: w.id,
    })),
    ...threats.map((t, i) => ({ key: t.id, name: t.file, cpu: wobble(18, tick, i + 9), mem: 210, up: wobble(320, tick, i + 3), kind: "threat" as const })),
    ...(infected && threats.length === 0
      ? [{ key: "infected", name: "svc_update.exe", cpu: wobble(15, tick, 2), mem: 180, up: wobble(260, tick, 4), kind: "threat" as const }]
      : []),
  ];

  const totalCpu = Math.min(100, procs.reduce((s, p) => s + p.cpu, 0));
  const totalUp = procs.reduce((s, p) => s + p.up, 0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const [lastTick, setLastTick] = useState(tick);
  if (lastTick !== tick) {
    setLastTick(tick);
    setHistory((h) => [...h.slice(-39), totalCpu]);
  }

  function endTask(p: Proc) {
    if (p.kind === "system") {
      pushToast("這是系統程式,結束它電腦會當掉。", "warn", "monitor");
      return;
    }
    if (p.kind === "app" && p.windowId) {
      closeWindow(p.windowId);
      return;
    }
    pushToast(`${p.name} 結束後又自己啟動了。它可能設了開機自動執行,用防毒軟體隔離才有用。`, "bad", "monitor");
    if (hasApp(game, "antivirus")) openApp("antivirus");
  }

  const points = history.map((v, i) => `${(i / 39) * 100},${40 - (v / 100) * 38}`).join(" ");

  return (
    <div className="h-full flex flex-col bg-[#f3f6fb] text-[#13203f] text-xs">
      <div className="grid grid-cols-[1fr_auto] gap-3 p-3 bg-white border-b border-[#d8e0ee]">
        <div>
          <div className="flex justify-between mb-1">
            <span className="font-bold">CPU</span>
            <span className="tabular-nums">{totalCpu.toFixed(0)}%</span>
          </div>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full h-14 rounded bg-[#0f1a2e]">
            <polyline points={points} fill="none" stroke={totalCpu > 40 ? "#ff8a6b" : "#5fd47a"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="flex flex-col justify-center gap-1 min-w-[120px]">
          <span className="font-bold">網路上傳</span>
          <span className={`text-lg tabular-nums ${totalUp > 100 ? "text-[#d33b2c] font-bold" : ""}`}>{totalUp.toFixed(0)} KB/s</span>
          <span className="text-[#6b7590]">{totalUp > 100 ? "有程式正在大量往外傳資料" : "正常"}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full">
          <thead className="sticky top-0 bg-[#e8eef8] text-[#4a5878]">
            <tr>
              <th className="text-left font-medium px-3 py-1.5">程式</th>
              <th className="text-right font-medium px-2">CPU</th>
              <th className="text-right font-medium px-2">記憶體</th>
              <th className="text-right font-medium px-2">上傳</th>
              <th className="px-3" />
            </tr>
          </thead>
          <tbody>
            {procs.map((p) => (
              <tr key={p.key} className={`border-b border-[#e3e9f3] ${p.kind === "threat" ? "bg-[#fff0ec] text-[#a8341a]" : ""}`}>
                <td className="px-3 py-1.5">
                  {p.name}
                  {p.kind === "threat" && <span className="ml-2 font-bold">不明程式</span>}
                </td>
                <td className="text-right px-2 tabular-nums">{p.cpu.toFixed(1)}%</td>
                <td className="text-right px-2 tabular-nums">{p.mem} MB</td>
                <td className="text-right px-2 tabular-nums">{p.up ? `${p.up.toFixed(0)} KB/s` : "-"}</td>
                <td className="px-3 text-right">
                  <button onClick={() => endTask(p)} className="px-2 py-0.5 rounded border border-[#c9d3e6] bg-white hover:bg-[#eef3fb] text-[#13203f]">
                    結束工作
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
