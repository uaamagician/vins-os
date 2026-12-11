import type { GameState } from "./types";

// Wave 聊天:同學之間的即時訊息。郵件留給老師、店家這類正式往來,
// 日常的催促、閒聊和小組討論都在這裡發生,讓劇情不是只有收信。

export type ContactId = "boyu" | "wen" | "minhui";

export interface Contact {
  id: ContactId;
  name: string;
  status: string;
  color: string; // avatar background
  initial: string;
}

export const CONTACTS: Contact[] = [
  { id: "boyu", name: "陳柏宇", status: "資安小組|期中報告快來不及了", color: "#3f8cff", initial: "柏" },
  { id: "wen", name: "小文", status: "社團的,週末常去吃宵夜", color: "#ff7eb6", initial: "文" },
  { id: "minhui", name: "敏慧", status: "資安小組|負責排版和簡報", color: "#2e9e3e", initial: "敏" },
];

export interface ChatChoice {
  id: string;
  label: string;
  reply: string;
  // A "retry" answer gets a reply but leaves the question open, so the
  // player can pick again. Only the final answer is saved.
  retry?: boolean;
  effect?: { flags?: string[]; risk?: number };
}

export interface ChatMsg {
  id: string;
  contact: ContactId;
  text: string;
  when?: (g: GameState) => boolean;
  choices?: ChatChoice[];
}

const f = (name: string) => (g: GameState) => g.flags[name] === true;

export const CHAT: ChatMsg[] = [
  // ── 第一章:跟柏宇一起把期中題目定下來 ──
  {
    id: "b1",
    contact: "boyu",
    text: "欸,我們這組期中報告還沒選題 😭 助教剛剛寄信來催了,你去信箱看那封「期中小組報告」。",
  },
  {
    id: "b2",
    contact: "boyu",
    when: (g) => g.readMail.includes("m3"),
    text: "看到了吧,下週五就要交。老師說題目要跟講義有關。\n\n你開 Wave 瀏覽器,進「課程平台」,第 4 週講輸入驗證,我覺得很適合我們。",
  },
  {
    id: "b3",
    contact: "boyu",
    when: f("seen:wave://course/w4"),
    text: "讀完了嗎?我把上課抄的筆記丟到你的資料夾了,檔名〈期中選題筆記.txt〉,裡面有老師上課示範的指令。",
  },
  {
    id: "b4",
    contact: "boyu",
    when: f("file:期中選題筆記.txt"),
    text: "老師說先在學校的圖書館系統做一次「正常」的查詢,看輸入是怎麼被處理的。\n\n終端機打 curl \"http://library.campus.test/search?q=資料庫\",讀一下回傳的 SQL。",
  },
  {
    id: "b5",
    contact: "boyu",
    when: f("lib_search"),
    text: "查到了嗎?那我考你一題,報告要用 😆\n圖書館那個查詢,為什麼不怕別人在搜尋框亂打東西?",
    choices: [
      {
        id: "param",
        label: "因為我打的字只會被當成「要找的書名」,不會變成查詢指令的一部分。",
        reply: "對!講義說的「參數化查詢」就是這個。那題目就寫「輸入驗證」,我跟助教說一聲。",
        effect: { flags: ["talk_libreport"] },
      },
      {
        id: "boring",
        label: "因為圖書館的資料不重要,沒人想攻擊。",
        reply: "呃……第 4 週講義不是這樣說的 😅 重點不是資料重不重要,是輸入怎麼被處理。再想一下?",
        retry: true,
      },
      {
        id: "firewall",
        label: "因為學校有防火牆。",
        reply: "防火牆擋的是連線吧,正常從搜尋框送進去的字它擋不了。再想一下?",
        retry: true,
      },
    ],
  },
  {
    id: "b6",
    contact: "boyu",
    when: f("talk_libreport"),
    text: "助教回我了!她說剛好有一家「北灣小舖」在找學生幫忙看搜尋功能的紀錄,會直接寄信給你,記得回她。",
  },
  {
    id: "m_hi",
    contact: "minhui",
    when: f("talk_libreport"),
    text: "我是敏慧~柏宇說題目定了,我負責排版跟簡報。你那段寫「輸入驗證」對吧?寫好丟群組就好 🙌",
  },

  // ── 之後的章節:同學對你在做的事的反應 ──
  {
    id: "b7",
    contact: "boyu",
    when: f("case_invited"),
    text: "店長回信了嗎?記得只看店家給你的資料,別自己去測人家網站喔,助教上課講過很多次。",
  },
  {
    id: "b_range",
    contact: "boyu",
    when: (g) => g.flags.rangePracticeBypassed === true && !g.flags.case_invited,
    text: "你最近是不是在玩那個匿名部落格的靶場?我看了一下,上面有些話怪怪的,小心一點。",
  },
  {
    id: "b8",
    contact: "boyu",
    when: f("case_review_open"),
    text: "三筆紀錄我也看了,R-03 好可怕……內部備註直接被搜出來。這段可以當報告的案例嗎?",
  },
  {
    id: "b9",
    contact: "boyu",
    when: f("path_report"),
    text: "你寫給店家的回報我看了,好專業 👍 報告的「修補建議」直接引用這段。",
  },
  {
    id: "b10",
    contact: "boyu",
    when: (g) => g.flags.northbayLeaked === true && !g.flags.path_report,
    text: "你最近都在線上,可是群組都不回……還好嗎?有事可以講。",
  },
  {
    id: "w1",
    contact: "wen",
    when: (g) => g.readMail.includes("m3"),
    text: "這週五社團聚餐,你要來嗎~ 🍜",
    choices: [
      {
        id: "yes",
        label: "好啊,報告寫完就過去。",
        reply: "耶!我幫你留位子 😋",
        effect: { flags: ["dinner_yes"], risk: -1 },
      },
      {
        id: "busy",
        label: "這週有點忙,下次吧。",
        reply: "好吧~那下次一定喔。",
      },
    ],
  },
  {
    id: "w2",
    contact: "wen",
    when: f("case_invited"),
    text: "聽柏宇說你們題目選好了?加油加油,寫不完可以來社辦,有冷氣。",
  },
  {
    id: "w3",
    contact: "wen",
    when: f("friend_warm"),
    text: "歌單你聽了嗎 🎧 在 Lofi 小站的「朋友推薦」,睡前聽剛好。",
  },
  {
    id: "w4",
    contact: "wen",
    when: f("friend_distant"),
    text: "沒關係,你忙完再說。",
  },
  {
    id: "m2b",
    contact: "minhui",
    when: f("report_written"),
    text: "收到你的段落了,排好了!順便幫你把錯字改掉 😌",
  },
];

export const chatFlag = (msgId: string, choiceId: string) => `chat_${msgId}_${choiceId}`;
export const seenFlag = (msgId: string) => `chatseen:${msgId}`;

export function visibleChat(g: GameState, contact?: ContactId): ChatMsg[] {
  return CHAT.filter((m) => (!contact || m.contact === contact) && (!m.when || m.when(g)));
}

export function answeredChoice(g: GameState, m: ChatMsg): ChatChoice | undefined {
  return m.choices?.find((c) => g.flags[chatFlag(m.id, c.id)]);
}

export function unreadChat(g: GameState, contact?: ContactId): ChatMsg[] {
  return visibleChat(g, contact).filter((m) => !g.flags[seenFlag(m.id)] || (m.choices && !answeredChoice(g, m)));
}
