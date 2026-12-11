import type { AppId, GameState } from "./types";
import { seenFlag } from "./chat";

// 第一章的第一個任務:跟柏宇一起把期中題目定下來。
// 每一步用到一個不同的 app,玩家是在做事的過程中認識桌面,不是先聽一輪介紹。

export interface QuestStep {
  id: string;
  app: AppId;
  title: string;
  body: string;
  note: string; // short line for the desktop sticky note
  done: (g: GameState) => boolean;
}

export const FIRST_QUEST: QuestStep[] = [
  {
    id: "chat",
    app: "chat",
    title: "柏宇傳訊息給你",
    body: "「Wave 聊天」是你跟同學聯絡的地方。雙擊桌面上的圖示打開,看柏宇說了什麼。",
    note: "打開 Wave 聊天,看柏宇的訊息。",
    done: (g) => g.flags[seenFlag("b1")] === true,
  },
  {
    id: "mail",
    app: "mail",
    title: "讀助教的信",
    body: "老師、助教和店家寄的正式信件都在「郵件」。打開它,讀「期中小組報告:下週五繳交」。",
    note: "去郵件讀助教的「期中小組報告」。",
    done: (g) => g.readMail.includes("m3"),
  },
  {
    id: "course",
    app: "browser",
    title: "讀第 4 週講義",
    body: "打開「Wave 瀏覽器」,點上方書籤的「課程平台」,再點「第 4 週:輸入驗證」。",
    note: "用瀏覽器打開課程平台的第 4 週講義。",
    done: (g) => g.flags["seen:wave://course/w4"] === true,
  },
  {
    id: "file",
    app: "folder",
    title: "打開柏宇的筆記",
    body: "柏宇把上課筆記傳到你的電腦了。打開「資料夾」,在「文件」裡點〈期中選題筆記.txt〉。",
    note: "到資料夾打開〈期中選題筆記.txt〉。",
    done: (g) => g.flags["file:期中選題筆記.txt"] === true,
  },
  {
    id: "terminal",
    app: "terminal",
    title: "第一次資料庫查詢",
    body: "打開「終端機」,輸入:\ncurl \"http://library.campus.test/search?q=資料庫\"\n按 Enter 送出。",
    note: "終端機:curl \"http://library.campus.test/search?q=資料庫\"",
    done: (g) => g.flags.lib_search === true,
  },
  {
    id: "answer",
    app: "chat",
    title: "回答柏宇的問題",
    body: "回到「Wave 聊天」。柏宇問你圖書館的查詢為什麼不怕亂輸入,選你覺得對的答案。",
    note: "回 Wave 聊天,回答柏宇的問題。",
    done: (g) => g.flags.talk_libreport === true,
  },
  {
    id: "intro",
    app: "mail",
    title: "接下期中題目",
    body: "助教寄來「課堂選題|店家願意提供審查紀錄」。在郵件裡打開它,選「把北灣小舖列為期中題目」回覆。",
    note: "回覆助教的「課堂選題」,接下題目。",
    done: (g) => g.flags.case_invited === true,
  },
];

// The quest only matters before the player has moved the story on some other way.
export function firstQuestActive(g: GameState) {
  return !g.flags.case_invited && !g.flags.rangePracticeBypassed && !g.readMail.includes("m5");
}

export function firstQuestStep(g: GameState): QuestStep | undefined {
  if (!firstQuestActive(g)) return undefined;
  return FIRST_QUEST.find((s) => !s.done(g));
}
