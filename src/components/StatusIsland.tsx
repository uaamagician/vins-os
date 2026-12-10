"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { KNOWLEDGE } from "@/lib/knowledge";
import RiskMeter, { riskTone } from "./RiskMeter";
import { WinControls } from "./VinsChrome";

// The player's situation (risk + wallet) lives in the taskbar tray next to the
// clock, like every other bit of system status; clicking it opens a small
// panel upward in the same window style as the rest of VINS_OS.
export default function StatusIsland() {
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const chapter = useDesktopStore((s) => s.game.chapter);
  const flags = useDesktopStore((s) => s.game.flags);
  const game = useDesktopStore((s) => s.game);
  const openApp = useDesktopStore((s) => s.openApp);
  const [open, setOpen] = useState(false);

  const tone = riskTone(risk);
  const learned = KNOWLEDGE.filter((c) => c.unlock(game)).length;
  const milestones = ["rangePracticeBypassed", "northbayLeaked", "path_report", "path_greed"].filter((k) => flags[k]).length;

  const go = (id: "settings" | "knowledge" | "gigs") => {
    openApp(id);
    setOpen(false);
  };
  const btn =
    "flex-1 py-1 rounded-md border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] text-[#1d2b4d] hover:brightness-95";

  return (
    <div className="relative h-full flex items-center select-none">
      <button
        data-tour="status-island"
        onClick={() => setOpen((v) => !v)}
        title={`目前處境:${tone.text}`}
        aria-expanded={open}
        className={`h-7 flex items-center gap-2 px-2.5 rounded-md text-[11px] text-white hover:bg-white/15 ${open ? "bg-white/20" : ""}`}
      >
        <RiskMeter risk={risk} className="w-12" />
        <span className="tabular-nums">NT${money.toLocaleString()}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setOpen(false)} />
          <div className="vins-slide-in absolute bottom-full right-0 mb-2.5 z-[9999] w-60 rounded-[10px] overflow-hidden border-2 t-border bg-[#f4f7fd] shadow-[0_18px_40px_-12px_rgba(10,30,80,0.55)] text-[11.5px] text-[#4a5b80]">
            <div className="t-title flex items-center justify-between pl-2.5 pr-1.5 h-8 text-white text-xs font-bold [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
              <span>目前處境</span>
              <WinControls closeOnly onClose={() => setOpen(false)} />
            </div>
            <div className="p-3 space-y-2.5">
              <div>
                <div className="flex justify-between mb-1">
                  <span>風險</span>
                  <span className="text-[#1d2b4d] font-bold">{tone.text}</span>
                </div>
                <RiskMeter risk={risk} className="w-full" />
              </div>
              {[
                ["章節", `第 ${chapter} 章`],
                ["錢包", `NT$${money.toLocaleString()}`],
                ["知識卡", `${learned} / ${KNOWLEDGE.length}`],
                ["里程碑", `${milestones} / 4`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span>{k}</span>
                  <span className="text-[#1d2b4d] font-bold tabular-nums">{v}</span>
                </div>
              ))}
              <div className="flex gap-1.5 pt-0.5">
                <button onClick={() => go("settings")} className={btn}>
                  詳細狀態
                </button>
                <button onClick={() => go("knowledge")} className={btn}>
                  知識庫
                </button>
                <button onClick={() => go("gigs")} className={btn}>
                  案源
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
