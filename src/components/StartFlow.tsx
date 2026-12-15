"use client";

import Launch from "./effects/Launch";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { hasProgress } from "@/lib/saves";
import NetField from "./site/NetField";
import TerminalWindow from "./TerminalWindow";
import { VinsMark } from "./VinsChrome";

export type Stage = "launch" | "boot" | "intro" | "play";

const TIPS = [
  "打開備忘錄，可以查看本章的任務進度。",
  "打開「下一步」，就能找到目前要用的程式。",
  "遊戲會自動存檔，下次可以接著玩。",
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
  const boot = useCallback(() => setStage("boot"), [setStage]);
  const afterBoot = useCallback(() => setStage(fresh ? "intro" : "play"), [fresh, setStage]);
  const play = useCallback(() => setStage("play"), [setStage]);
  return (
    <AnimatePresence>
      {stage === "launch" && <Launch key="launch" finish={boot} />}
      {stage === "boot" && <Boot key="boot" onDone={afterBoot} />}
      {stage === "intro" && <Intro key="intro" onDone={play} />}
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
      className="fixed inset-0 isolate z-[21000] flex flex-col items-center justify-center boot-field text-white"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <NetField />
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
      <div className="absolute bottom-3 sm:bottom-8 landscape:bottom-2 px-4 text-center text-xs text-white/70">{TIPS[tipIdx]}</div>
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
      if (e.target instanceof HTMLButtonElement || e.repeat) return;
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
      className="fixed inset-0 isolate z-[21000] boot-field text-white flex flex-col items-center justify-center px-6 cursor-pointer"
      onClick={next}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <NetField />
      <AnimatePresence mode="popLayout">
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 45, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -55, scale: 0.96 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <TerminalWindow title={`memory_0${i + 1}.log — ${i + 1}/${INTRO.length}`}>
            <div className="font-mono text-[13px] leading-relaxed">
              <div className="text-[#6f8fc0]">$ cat memory_0{i + 1}.log</div>
              <div className="mt-2 text-base font-semibold text-[#eef3ff]">{INTRO[i].big}</div>
              <div className="mt-2 text-[#b5c3e0] leading-relaxed">{INTRO[i].small}</div>
            </div>
          </TerminalWindow>
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 text-sm text-white/85">
        {last ? "點一下，進入桌面" : "點一下或按 Enter 繼續"}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
        className="absolute top-[max(0.5rem,env(safe-area-inset-top))] right-4 min-h-10 text-sm text-white/85 hover:text-white px-3 py-1 rounded-md border border-white/40 hover:bg-white/15"
      >
        略過
      </button>
    </motion.div>
  );
}
