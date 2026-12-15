"use client";

import { useDesktopStore } from "@/lib/store";
import { storyChapter } from "@/lib/story";
import { CHAPTER_TITLES } from "@/lib/quest";
import Signal from "./effects/Signal";
import NetField from "./site/NetField";

// 每一章開場的過場畫面,只出現一次。learn 對應官網教學的篇目。
const CARDS: Record<number, { lines: string[]; learn: string; lesson: string }> = {
  1: {
    lines: ["十月。資安概論的期中報告下週五要交，你們這組連題目都還沒定。", "冠城已經在催了。", "你以為這只是一份作業。"],
    learn: "http",
    lesson: "網站怎麼運作",
  },
  2: {
    lines: ["冠城丟來一段靶場的錄影。", "密碼明明是錯的，畫面卻跳出「登入成功」。", "「我倒回去看了三次。你看得出哪裡有問題嗎？」"],
    learn: "sqli",
    lesson: "SQL 注入",
  },
  3: {
    lines: ["「我連名字都沒說，他就念出了訂單金額。」", "林姐接到客人的電話。工程師阿哲寄來三筆搜尋紀錄。", "其中一筆多了一行。這跟那通電話有關嗎？"],
    learn: "access",
    lesson: "存取控制",
  },
  4: {
    lines: ["學期剩兩週。報告、通報、你回過的每一封信，現在都要對得起來。", "有人會問你：「哪些是你查到的，哪些只是聽說的？」"],
    learn: "incident",
    lesson: "出事之後",
  },
};

export default function ChapterCard() {
  const loaded = useDesktopStore((s) => s.loaded);
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const chapter = storyChapter(game);
  const card = CARDS[chapter];
  const flag = `chapter_card_${chapter}`;
  if (!loaded || !card || game.flags[flag]) return null;

  return (
    <dialog
      ref={(node) => { if (node && !node.open) node.showModal(); }}
      onCancel={(e) => e.preventDefault()}
      aria-label={`第 ${chapter} 章 ${CHAPTER_TITLES[chapter]}`}
      onKeyDown={(e) => e.stopPropagation()}
      className="chapter-scene m-0 w-full h-dvh max-w-none max-h-none border-0 fixed inset-0 z-[20000] isolate overflow-y-auto text-[#d7e6ff] flex"
    >
      <NetField />
      <div aria-hidden className="vins-scanlines fixed inset-0 pointer-events-none" />
      <div key={chapter} className="chapter-copy m-auto min-w-0 w-full max-w-2xl px-5 py-8 sm:px-10 sm:py-12 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="site-rise font-mono tracking-widest text-[#4fd8ff]">第 {chapter} 章　/　VINS_OS</p>
            <h2 className="font-hand text-[clamp(2rem,8vw,3.5rem)] leading-tight mt-3 font-bold night-title" aria-label={CHAPTER_TITLES[chapter]}>
              {[...CHAPTER_TITLES[chapter]].map((char, i) => (
                <span key={i} aria-hidden className="chapter-glyph" style={{ animationDelay: `${i * 95}ms` }}>{char}</span>
              ))}
            </h2>
          </div>
          <div className="chapter-file" aria-hidden>
            <span>0{chapter}</span>
          </div>
        </div>
        <span aria-hidden className="chapter-beam grow-x block h-px bg-[#4fd8ff]" />
        <div className="chapter-motion">
          <Signal scene={chapter === 1 ? "keys" : chapter === 2 ? "login" : chapter === 3 ? "call" : "assemble"} />
        </div>
        {card.lines.map((line, i) => (
          <p key={line} className="site-rise text-pretty text-base sm:text-lg leading-8 sm:leading-9" style={{ animationDelay: `${350 + i * 520}ms` }}>{line}</p>
        ))}
        <div className="site-rise flex flex-wrap items-center gap-4 pt-4" style={{ animationDelay: `${350 + card.lines.length * 520}ms` }}>
          <button className="go" onClick={() => patchGame({ flags: { ...useDesktopStore.getState().game.flags, [flag]: true } })}>
            開始這一章
          </button>
          <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/learn/#${card.learn}`} target="_blank" rel="noreferrer" className="underline underline-offset-4 text-[#9fc3ff] hover:text-white">
            先看講義・{card.lesson} ↗
          </a>
        </div>
      </div>
    </dialog>
  );
}
