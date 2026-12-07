"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { KNOWLEDGE } from "@/lib/knowledge";
import RiskMeter, { riskTone } from "./RiskMeter";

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

  return (
    <div className="absolute top-3 right-4 z-[9000] select-none">
      <button
        data-tour="status-island"
        onClick={() => setOpen((v) => !v)}
        className={`ml-auto flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white/90 shadow-[0_6px_18px_rgba(0,40,110,0.25)] text-[11px] text-[#1d2b4d] transition-all ${
          open ? "rounded-2xl px-3 py-1.5" : "rounded-full px-3.5 py-1.5 hover:bg-white/90"
        }`}
        aria-expanded={open}
      >
        <span className="flex items-center gap-1.5">
          <RiskMeter risk={risk} className="w-14" />
        </span>
        <span className="w-px h-3 bg-[#c9d8f5]" />
        <span className="tabular-nums">NT${money.toLocaleString()}</span>
      </button>

      {open && (
        <div className="vins-slide-in mt-2 w-56 rounded-2xl bg-white/90 backdrop-blur-md border-2 border-white shadow-[0_10px_28px_rgba(0,40,110,0.3)] p-3 text-[11px] text-[#4a5b80] space-y-2.5">
          <div>
            <div className="flex justify-between mb-1">
              <span>目前處境</span>
              <span className="text-[#1d2b4d] font-medium">{tone.text}</span>
            </div>
            <RiskMeter risk={risk} className="w-full" />
          </div>
          <div className="flex justify-between">
            <span>章節</span>
            <span className="text-[#1d2b4d] font-medium">第 {chapter} 章</span>
          </div>
          <div className="flex justify-between">
            <span>知識卡</span>
            <span className="text-[#1d2b4d] font-medium">{learned} / {KNOWLEDGE.length}</span>
          </div>
          <div className="flex justify-between">
            <span>里程碑</span>
            <span className="text-[#1d2b4d] font-medium">{milestones} / 4</span>
          </div>
          <div className="flex gap-1.5 pt-0.5">
            <button
              onClick={() => {
                openApp("settings");
                setOpen(false);
              }}
              className="flex-1 py-1 rounded-full border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] text-[#1d2b4d] hover:brightness-95"
            >
              詳細狀態
            </button>
            <button
              onClick={() => {
                openApp("knowledge");
                setOpen(false);
              }}
              className="flex-1 py-1 rounded-full border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] text-[#1d2b4d] hover:brightness-95"
            >
              知識庫
            </button>
            <button
              onClick={() => {
                openApp("gigs");
                setOpen(false);
              }}
              className="flex-1 py-1 rounded-full border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] text-[#1d2b4d] hover:brightness-95"
            >
              案源
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
