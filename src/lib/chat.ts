import type { GameState } from "./types";

// Wave 聊天:同學之間的即時訊息。郵件留給老師、店家這類正式往來,
// 日常的催促、閒聊和小組討論都在這裡發生,讓劇情不是只有收信。

export type ContactId = "boyu" | "wen" | "minhui" | "lin" | "anon";

export interface Contact {
  id: ContactId;
  name: string;
  status: string;
  color: string; // avatar background
  initial: string;
}

export const CONTACTS: Contact[] = [
  { id: "boyu", name: "林冠城", status: "資安小組|期中報告快來不及了", color: "#3f8cff", initial: "冠" },
  { id: "wen", name: "小文", status: "社團的,週末常去吃宵夜", color: "#ff7eb6", initial: "文" },
  { id: "minhui", name: "梁琪翔", status: "資安小組|負責排版和簡報", color: "#2e9e3e", initial: "琪" },
  { id: "lin", name: "林姐", status: "北灣小舖|二手家具、露營用品", color: "#c9772e", initial: "林" },
  { id: "anon", name: "未知帳號", status: "這個帳號沒有公開任何資料", color: "#2b3040", initial: "?" },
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
  // ── 第一章:跟冠城一起把期中題目定下來 ──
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
    text: "我是琪翔~冠城說題目定了,我負責排版跟簡報。你那段寫「輸入驗證」對吧?寫好丟群組就好 🙌",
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
    id: "dept1",
    contact: "wen",
    text: "微積分不用怕啦,寫一題就會過 😎 我怕的是程式設計,那科才是真的硬。",
  },
  {
    id: "dept2",
    contact: "wen",
    text: "數位邏輯設計實驗輕輕鬆鬆,可是電子電路實驗我到現在不知道在幹嘛…又燒一顆 IC。",
  },
  {
    id: "dept3",
    contact: "wen",
    text: "對了我最愛人機界面設計了!所以前端期末的網頁,我先做了一顆很漂亮的按鈕。",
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
    text: "聽冠城說你們題目選好了?加油加油,寫不完可以來社辦,有冷氣。",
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
  // ── 林姐:事情對她來說不是作業 ──
  {
    id: "l1",
    contact: "lin",
    when: f("case_invited"),
    text: "你好,我是北灣小舖的林姐。助教說你們願意幫忙看搜尋功能。\n\n有件事我想先說:昨天一位客人打來,說接到詐騙電話,他還沒報名字，對方就念出了他上個月的訂單，連金額都對得上。我不懂電腦,可是我怕是從我這裡流出去的。",
    choices: [
      {
        id: "honest",
        label: "我只看您授權給我的資料。查到什麼、還不確定什麼,我會分開跟您說。",
        reply: "好。你這樣講我反而放心。以前做網站的人只會跟我說「沒問題啦」。",
        effect: { flags: ["lin_trust"] },
      },
      {
        id: "brush",
        label: "應該只是巧合吧,詐騙到處都有。",
        reply: "也許吧……可是他連金額都講得出來。你可以認真幫我看一下嗎?",
        retry: true,
      },
    ],
  },
  {
    id: "l2",
    contact: "lin",
    when: f("case_review_open"),
    text: "資料寄給你了。那裡面有客人的東西嗎?我這幾天都睡不好。",
    choices: [
      {
        id: "facts",
        label: "目前看的是測試紀錄。有沒有外流,要等舊的日誌查完才知道。",
        reply: "好,我等你。不用為了安慰我講好聽的。",
        effect: { flags: ["lin_honest"], risk: -2 },
      },
      {
        id: "calm",
        label: "放心,一定沒事。",
        reply: "你確定嗎?如果只是猜的,先不要這樣跟我說。",
        retry: true,
      },
    ],
  },
  {
    id: "l3",
    contact: "lin",
    when: f("repair_verified"),
    text: "工程師說修好了。我今天在店門口貼了公告,跟客人道歉,也請大家小心可疑電話。\n\n貼的時候手在抖,可是貼完覺得踏實多了。謝謝你。",
  },
  {
    id: "l4",
    contact: "lin",
    when: (g) => g.flags.repair_handoff === true && !g.flags.repair_verified,
    text: "交接單我收到了。維護的人下週才能來,我先把網站的搜尋關掉。生意會少一點,總比讓客人出事好。",
  },
  {
    id: "l5",
    contact: "lin",
    when: (g) => g.flags.proof_delivered === true && !g.flags.path_report,
    text: "又有兩位客人接到電話了。\n\n你如果知道什麼,拜託跟我說。",
    choices: [
      { id: "wait", label: "給我一點時間,我想清楚怎麼跟您說。", reply: "我等你。拜託不要太久。" },
      { id: "nothing", label: "我不清楚。", reply: "……好。我知道了。", effect: { risk: 4, flags: ["lin_lied"] } },
    ],
  },

  // ── 未知帳號:有人一直在看 ──
  {
    id: "a1",
    contact: "anon",
    when: (g) => g.flags.rangePracticeBypassed === true && !g.flags.case_declined,
    text: "靶場那一下做得不錯。\n\n不用查我是誰。重點是我知道你是誰,你上傳作業的檔名有寫學號。",
    choices: [
      { id: "how", label: "你怎麼知道的?", reply: "公開的東西拼一拼就有了。這就是我的工作。" },
      { id: "block", label: "不要再傳訊息給我。", reply: "可以。不過信箱裡那封,你還是會打開的。", effect: { risk: -2, flags: ["anon_blocked"] } },
    ],
  },
  {
    id: "a2",
    contact: "anon",
    when: f("took_job"),
    text: "接了就別拖。客戶三天內要看到東西。\n還有,不要跟同學講。",
    choices: [
      { id: "ok", label: "知道了。", reply: "很好。", effect: { risk: 3 } },
      { id: "paper", label: "我要先看到店家的書面授權。", reply: "……這一行沒有人在看那個。" },
    ],
  },
  {
    id: "a3",
    contact: "anon",
    when: (g) => g.flags.northbayLeaked === true && !g.flags.path_report,
    text: "看到了吧,後台那些東西。一份客戶名單值多少,你應該猜得到。",
    choices: [
      { id: "no", label: "我不賣資料。", reply: "現在不賣而已。", effect: { risk: -2 } },
      { id: "howmuch", label: "多少?", reply: "比你打工一個月多。想清楚再回我。", effect: { risk: 4 } },
    ],
  },
  {
    id: "a4",
    contact: "anon",
    when: f("path_report"),
    text: "聽說你寫信給店家了。可惜,以後不會再找你。\n\n順帶一提,打給那些客人的人,手上的名單不是我給的。這句信不信隨你。",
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
