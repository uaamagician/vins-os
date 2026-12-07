"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { hasProgress } from "@/lib/saves";
import TerminalWindow from "./TerminalWindow";

export type Stage = "boot" | "intro" | "play";

const TIPS = [
  "小提示:左下角的 VINS_OS 按鈕可以開啟應用程式選單。",
  "小提示:卡住的時候,備忘錄的任務清單會告訴你下一步。",
  "小提示:右上角的小膠囊點一下,可以看風險值和錢包。",
  "小提示:風險值越高,越容易被注意到。",
  "小提示:遊戲會自動存檔,關掉分頁也不會歸零。",
];

const BOOT_STEPS = ["載入系統核心", "掛載虛擬磁碟", "啟動 Wave 瀏覽器服務", "同步存檔", "準備桌面"];

const INTRO = [
  { big: "十月。", small: "學期過了一半。校園裡的桂花開了,期中考的氣氛也越來越濃。" },
  { big: "你是數位科技設計系的學生。", small: "這學期選了「資訊安全概論」。老師第一堂課就說:學這個,要先學倫理。" },
  { big: "深夜,宿舍。", small: "你在瀏覽器上看到一篇教學部落格,標題是「你是不是對網站安全很好奇?」" },
  { big: "接下來的每個選擇,都有後果。", small: "你可以當一個很會的學生,也可以當別的什麼。電腦就在你面前。" },
];

export default function StartFlow({ stage, setStage }: { stage: Stage; setStage: (s: Stage) => void }) {
  const game = useDesktopStore((s) => s.game);
  // 全新存檔才播序章;有進度的存檔開機完直接進桌面
  const fresh = !hasProgress(game);
  return (
    <AnimatePresence>
      {stage === "boot" && <Boot key="boot" onDone={() => setStage(fresh ? "intro" : "play")} />}
      {stage === "intro" && <Intro key="intro" onDone={() => setStage("play")} />}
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
        return Math.min(cap, p + (loaded ? 4 : 1.6) + Math.random() * 2);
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
      const id = setTimeout(onDone, 350);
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
        className="grid grid-cols-2 gap-1.5 mb-6"
      >
        {["#ff7da0", "#5fd35a", "#4aa8ff", "#ffc94d"].map((c, i) => (
          <motion.span
            key={c}
            className="w-11 h-11 rounded-xl border-2 border-white/80 shadow-lg"
            style={{ background: c }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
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
      <div className="absolute bottom-10 text-xs text-white/70">{TIPS[tipIdx]}</div>
    </motion.div>
  );
}

function Intro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const last = i === INTRO.length - 1;

  function next() {
    if (last) onDone();
    else setI(i + 1);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (i === INTRO.length - 1) onDone();
        else setI(i + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[20000] bg-[#0b0d12] text-[#d8dbe6] flex flex-col items-center justify-center px-6 cursor-pointer vins-grid-bg"
      onClick={next}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md cursor-default"
          onClick={(e) => e.stopPropagation()}
        >
          <TerminalWindow title={`memory_0${i + 1}.log — ${i + 1}/${INTRO.length}`}>
            <div className="font-mono text-[13px] leading-relaxed">
              <div className="text-[#5a7a8a]">$ cat memory_0{i + 1}.log</div>
              <div className="mt-2 text-base font-semibold text-[#d8dbe6]">{INTRO[i].big}</div>
              <div className="mt-2 text-[#9aa0b0] leading-relaxed">{INTRO[i].small}</div>
            </div>
          </TerminalWindow>
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 text-[11px] text-[#5a5f6e] font-mono">
        {last ? "點一下,進入桌面" : "點一下或按 Enter 繼續"}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
        className="absolute top-7 right-8 text-xs text-[#5a5f6e] hover:text-[#9aa0b0] font-mono"
      >
        略過
      </button>
    </motion.div>
  );
}
