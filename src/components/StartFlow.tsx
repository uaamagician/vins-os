"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { VinsMark } from "./VinsChrome";

export type Stage = "boot" | "play";

const TIPS = [
  "打開備忘錄，可以查看本章的任務進度。",
  "打開「下一步」，就能找到目前要用的程式。",
  "遊戲會自動存檔，下次可以接著玩。",
];

const BOOT_STEPS = ["載入系統核心", "掛載虛擬磁碟", "啟動 Wave 瀏覽器服務", "同步存檔", "準備桌面"];

export default function StartFlow({ stage, setStage }: { stage: Stage; setStage: (s: Stage) => void }) {
  return (
    <AnimatePresence>
      {stage === "boot" && <Boot key="boot" onDone={() => setStage("play")} />}
    </AnimatePresence>
  );
}

function Boot({ onDone }: { onDone: () => void }) {
  const loaded = useDesktopStore((s) => s.loaded);
  const [pct, setPct] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPct((p) => {
        const cap = loaded ? 100 : 88; // wait for the save to finish loading before the last stretch
        return Math.min(cap, p + (loaded ? 12 : 1.6) + Math.random() * 2);
      });
    }, 70);
    return () => clearInterval(id);
  }, [loaded]);

  useEffect(() => {
    const id = setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 2400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (pct >= 100 && loaded) {
      const id = setTimeout(onDone, 80);
      return () => clearTimeout(id);
    }
  }, [pct, loaded, onDone]);

  const step = BOOT_STEPS[Math.min(BOOT_STEPS.length - 1, Math.floor((pct / 100) * BOOT_STEPS.length))];

  return (
    <motion.div
      className="fixed inset-0 z-[20000] flex flex-col items-center justify-center bg-gradient-to-b from-[#1c3f8a] via-[#2f74ea] to-[#74b9f5] text-white"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 14 }}
        className="mb-6"
      >
        <VinsMark className="w-20 h-20 drop-shadow-[0_8px_16px_rgba(8,30,90,0.45)]" />
      </motion.div>
      <div className="font-mono text-3xl font-bold tracking-[0.25em]">VINS_OS</div>
      <div className="mt-1 text-xs text-white/70 tracking-widest">數位科技設計系 · 學生電腦</div>

      <div className="mt-10 w-64">
        <div className="h-2.5 rounded-full bg-white/25 border border-white/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-b from-[#9bf58f] to-[#3fbf3a] transition-[width] duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 text-center text-xs text-white/80 h-4">{step}…</div>
      </div>
      <div className="absolute bottom-3 px-3 text-center text-xs text-white/70">{TIPS[tipIdx]}</div>
    </motion.div>
  );
}
