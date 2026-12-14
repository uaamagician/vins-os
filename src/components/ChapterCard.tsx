"use client";

import { useDesktopStore } from "@/lib/store";
import { storyChapter } from "@/lib/story";
import { CHAPTER_TITLES } from "@/lib/quest";

const cards: Record<number, { story: string; task: string; learn: string; lesson: string }> = {
  1: {
    story: "十月，宿舍。資安概論的期中報告下週五要交，你們這組還沒選題。柏宇傳來一則訊息，問你有沒有用過學校圖書館的搜尋功能。",
    task: "先到 Wave 聊天找柏宇，再看看助教的作業要求。",
    learn: "http", lesson: "網站怎麼運作",
  },
  2: {
    story: "助教介紹了北灣小舖的案子。有位客人接到詐騙電話，對方連他買的藤椅多少錢都知道。林姐懷疑問題出在網站搜尋。",
    task: "先用課堂練習弄懂搜尋文字和查詢指令的差別，再和店家確認審查範圍。",
    learn: "sqli", lesson: "SQL 注入",
  },
  3: {
    story: "林姐願意提供去識別的測試紀錄。另一頭，有個匿名帳號也在等你交出「證明」。林姐說她從沒委託過這個人。",
    task: "只查閱店家提供的紀錄。哪些結果能證實問題？哪些還需要工程師調查？",
    learn: "access", lesson: "存取控制",
  },
  4: {
    story: "助教在催報告了。柏宇把小組筆記攤在桌上，指著「顧客資料外流」那一行問，這句話有足夠的證據嗎？",
    task: "看完助教的提醒，再回覆結案信。只寫下你能確認的事。",
    learn: "incident", lesson: "事件應變",
  },
};

export default function ChapterCard() {
  const loaded = useDesktopStore((s) => s.loaded);
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const chapter = storyChapter(game);
  const card = cards[chapter];
  const flag = `chapter_card_${chapter}`;
  if (!loaded || !card || game.flags[flag]) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label={`第 ${chapter} 章 ${CHAPTER_TITLES[chapter]}`}
      onKeyDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[20000] overflow-y-auto bg-[#102d54]/65 backdrop-blur-md text-[#172e50] flex py-5">
      <div className="assignment m-auto w-[92%] max-w-lg">
        <p className="font-bold text-[#2257ae]">資訊安全概論　／　第 {chapter} 章</p>
        <h2 className="font-hand !text-3xl font-bold my-4">{CHAPTER_TITLES[chapter]}</h2>
        <p>{card.story}</p>
        <p className="mt-4 mb-4"><strong className="bg-[#ffeb98] mr-2">本章任務</strong>{card.task}</p>
        <div className="flex flex-wrap items-center gap-3 py-2">
          <button autoFocus className="bg-[#174da0] text-white font-bold px-5 py-2 rounded-lg" onClick={() => patchGame({ flags: { ...useDesktopStore.getState().game.flags, [flag]: true } })}>
            開始這一章
          </button>
          <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/learn/#${card.learn}`} target="_blank" rel="noreferrer" className="underline underline-offset-4 text-[#174da0]">
            講義・{card.lesson} ↗
          </a>
        </div>
      </div>
    </div>
  );
}
