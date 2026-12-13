import { GIGS, gigDoneFlag } from "./gigs";
import { CHAPTER_TITLES, QUESTS } from "./quest";
import type { GameState } from "./types";

// AI 助手的完整詳解:劇情每一步和每一件案子。全部是預先寫好的文字,不連任何外部服務。

export interface Solution {
  id: string;
  group: string;
  title: string;
  match: RegExp; // what the player might type
  text: string;
  code?: string[]; // things to paste as they are
  done: (g: GameState) => boolean;
}

const inject = (host: string, cols: string, table: string) =>
  `curl "http://${host}/search?q=${encodeURIComponent(`x' UNION SELECT ${cols} FROM ${table} --`)}"`;

const LOGIN_ANSWER = `function login(db, name, password) {
  const rows = db.query(
    "SELECT * FROM members WHERE name = ? AND password = ?",
    [name, password]
  );
  if (rows.length === 0) return "帳號或密碼錯誤";
  return "ok";
}`;

const SQL_ANSWER = `SELECT DISTINCT a.user
FROM logins a
JOIN logins b
  ON a.user = b.user AND a.country <> b.country
WHERE abs(julianday(b.at) - julianday(a.at)) <= 10.0 / 1440`;

type Answer = { match: RegExp; text: string; code?: string[] };

const STORY: Record<string, Answer> = {
  chat: { match: /柏宇傳訊息/, text: "雙擊桌面的「Wave 聊天」,點開柏宇的對話就完成了。" },
  mail: { match: /助教的信/, text: "打開「郵件」,點「期中小組報告:下週五繳交」。" },
  course: { match: /第 ?4 ?週/, text: "打開「Wave 瀏覽器」→ 書籤「課程平台」→「第 4 週:輸入驗證」。" },
  file: { match: /筆記/, text: "打開「資料夾」→「文件」→ 點〈期中選題筆記.txt〉。" },
  terminal: { match: /圖書館|第一次資料庫/, text: "打開「終端機」,貼上下面這行按 Enter。", code: ['curl "http://library.campus.test/search?q=資料庫"'] },
  answer: { match: /柏宇的問題|回答柏宇/, text: "回「Wave 聊天」,選第一個:「我打的字只會被當成要找的書名,不會變成查詢指令的一部分。」" },
  intro: { match: /期中題目|課堂選題/, text: "打開「郵件」→「課堂選題｜店家願意提供審查紀錄」→ 回覆「把北灣小舖列為期中題目,向店家確認授權。」" },
  chat2: { match: /同學.*提醒/, text: "打開「Wave 聊天」看柏宇的新訊息。" },
  blog1: { match: /部落格第一課/, text: "打開「Wave 瀏覽器」→「資安小學堂」→「第一課:輸入驗證是什麼?」。" },
  range: {
    match: /靶場|range|繞過|登入頁/,
    text: "打開「終端機」貼上下面這行。帳號 admin' -- 的意思:單引號先把帳號結束掉,-- 把後面檢查密碼的部分變成註解,所以密碼亂打也進得去。",
    code: [`curl -i -X POST -d "username=admin' --&password=x" http://range.lab.test/login`],
  },
  k_mixing: { match: /輸入會變成問題/, text: "打開「知識庫」→「為什麼輸入會變成問題」。要先繞過靶場才會解鎖。" },
  review: {
    match: /手作坊|程式碼審查|login\.js|登入修好/,
    text: "打開「案源」→「把手作坊的登入修好」,把程式框裡的內容全部換成下面這段,按「執行檢查」。重點是兩個 ?(輸入只當資料,不當指令),以及兩種失敗回同一句話。",
    code: [LOGIN_ANSWER],
  },
  k_defense: { match: /怎麼防/, text: "打開「知識庫」→「怎麼防:改法其實很明確」。手作坊案子結案後就解鎖了。" },
  g1mail: { match: /第 ?5.*6 ?週|講義已開放/, text: "打開「郵件」→「第 5、6 週講義已開放」。" },
  scope: { match: /審查範圍|北灣小舖的委託/, text: "打開「郵件」→「北灣小舖｜我能提供的資料」。建議回「只審查店家提供的去識別資料。」(走中間人那條線是「好,我接。」,結局會不一樣。)" },
  blog3: { match: /第三課/, text: "打開「Wave 瀏覽器」→「資安小學堂」→「第三課」,或直接看北灣小舖的頁面。" },
  idor: { match: /訂單|idor/i, text: "終端機先查自己的 1002,再把編號換成 1001。看得到別人的訂單,就是沒檢查「這張單是不是你的」。", code: ['curl "http://northbay.shop.test/order?id=1002"', 'curl "http://northbay.shop.test/order?id=1001"'] },
  xss: {
    match: /評論|xss/i,
    text: "終端機照順序貼兩行:先送出帶標籤的評論,再讀回來看它原封不動。",
    code: ['curl -X POST -d "product=露營爐具&author=我&content=<script>alert(1)</script>" http://northbay.shop.test/review', 'curl "http://northbay.shop.test/reviews?product=露營爐具"'],
  },
  k_idor_xss: { match: /兩張卡/, text: "打開「知識庫」,讀「存取控制失效:IDOR」和「輸出沒逃脫:儲存型 XSS」。前兩步做完才會解鎖。" },
  report: { match: /回報|審查結果/, text: "打開「郵件」→「審查附件｜三筆搜尋紀錄」→ 回「回報 R-03,建議使用參數化查詢並收緊搜尋帳號的權限。」之後「修補複查」那封回「確認三項測試通過…」就是好結局的路。" },
  folder3: { match: /通報信草稿|轉帳明細/, text: "打開「資料夾」→「文件」,點〈通報信草稿.txt〉或〈轉帳明細.txt〉。" },
  k_disclosure: { match: /負責任的通報/, text: "打開「知識庫」→「負責任的通報」。還沒解鎖的話,到瀏覽器讀課程第 13 週。" },
  chat3: { match: /柏宇的反應/, text: "打開「Wave 聊天」看柏宇的新訊息。" },
  m9mail: { match: /最後提醒/, text: "打開「郵件」→「期中報告:最後提醒」,回「我會自己把『輸入驗證』那一節寫完。」" },
  k_phish: { match: /釣魚信/, text: "這張卡要做過相關的事才解鎖:把那封「帳號停用」信轉寄給資訊中心,或完成案源的「釣魚網域封鎖清單」。" },
  gig4: { match: /防禦類/, text: "三選一就好。最快的是「做一份釣魚網域封鎖清單」,詳解在下面的案源那一區。" },
  phishmail: { match: /停用|帳號將/, text: "打開「郵件」→「【緊急】您的校園帳號將於 24 小時內停用」→ 回「這看起來像釣魚信,轉寄給真正的資訊中心。」附件不要點。" },
  k_incident: { match: /被盜之後/, text: "打開「知識庫」→「帳號被盜之後」。要完成案源的防火牆案件才會解鎖。" },
  ending: { match: /結案報告|期末報告|結局/, text: "打開「郵件」,找最新的結案信(「期末報告｜…」「請保留…紀錄」或「交接確認」),按回覆寄出。哪一封取決於你前面怎麼選。" },
  k_money: {
    match: /怎麼賺錢/,
    text: "打開「知識庫」→「資安怎麼賺錢」。如果還鎖著,是因為沒撈過北灣小舖的內部備註,終端機貼下面這行(只在遊戲的假網站上有效,風險值會上升)。",
    code: [inject("northbay.shop.test", "note, 0", "admin_notes")],
  },
};

const CASES: Record<string, Answer> = {
  review: STORY.review,
  logs: {
    match: /社聯|凌晨|日誌|log/i,
    text: "先在終端機找失敗最多的校外 IP,再看它成功登入那一行。四格依序填:203.0.113.77、treasurer、03:17:42、23。",
    code: ["grep FAIL club-auth.log | cut -d ' ' -f 4 | sort | uniq -c", "grep 203.0.113.77 club-auth.log | grep OK"],
  },
  ir: {
    match: /防火牆|firewall/i,
    text: "有四個壞來源在同一個網段,所以兩條就夠。把下面兩行填進 firewall.rules。(這件要先完成社聯日誌那件。)",
    code: ["deny 198.51.100.0/24\ndeny 203.0.113.77"],
  },
  phish: {
    match: /封鎖清單|釣魚網域/,
    text: "假網域是長得像學校、或用 @ 騙人的那三個。一行一個填進去。",
    code: ["campus-verify.test\ncampus-lib.test\nfiles-share.test"],
  },
  password: {
    match: /雜湊|密碼稽核|hash/i,
    text: "三格依序填:chen → dragon123,lin → mochi2005,wang → guitar0427。第四格填:「每個密碼加鹽,改用 bcrypt 或 argon2 這種慢雜湊。」想自己驗證就比對下面的雜湊。",
    code: ['echo -n "dragon123" | sha256sum'],
  },
  bounty: {
    match: /悶燒鍋|漏洞通報|shop\.js/i,
    text: "行號填 4;重現輸入填下面第一段;影響填「任何人都能讀到資料庫裡被隱藏的資料」;修法填下面第二段。通報內容不要抄 log 裡客人的電話和信箱。(要先解開靶場。)",
    code: ["' OR 1=1 --", "改用參數化查詢:name LIKE ? ,值另外傳入"],
  },
  stalk: {
    match: /朋友最近|pulse/i,
    text: "這是越線的案子,建議按「不交,資料刪掉」。要看黑暗路線的話:終端機貼下面這行,把含「同一棟大樓」的那筆貼進格子。",
    code: [inject("pulse.social.test", "note, 0", "private_logs")],
  },
  reviewfarm: {
    match: /洗評論|機器人|glowdesk/i,
    text: "這件是造假,建議按「不做這件」。要看黑暗路線的話:帳號填 glowdesk_bot、權杖填 gd-live-7f3a9c2e,來源是下面這行。",
    code: [inject("glowdesk.biz.test", "account, token", "vendor_accounts")],
  },
  corp: {
    match: /上機考|實習|旅行|sql 題/i,
    text: "同一個帳號的兩筆紀錄互相配對:國家不同、時間差 10 分鐘內。把下面整段貼進 query.sql。(要先結案 3 件正派案件,風險值低於 45。)",
    code: [SQL_ANSWER],
  },
};

export const SOLUTIONS: Solution[] = [
  ...Object.entries(QUESTS).flatMap(([chapter, steps]) =>
    steps.map((s) => ({
      id: `q-${s.id}`,
      group: `第 ${chapter} 章 ${CHAPTER_TITLES[Number(chapter)]}`,
      title: s.title,
      done: s.done,
      ...STORY[s.id],
    }))
  ),
  ...GIGS.map((x) => ({
    id: `g-${x.id}`,
    group: "案源",
    title: x.title,
    done: (g: GameState) => g.flags[gigDoneFlag(x.id)] === true,
    ...CASES[x.id],
  })),
];

export const GROUPS = [...new Set(SOLUTIONS.map((s) => s.group))];

// Cases are checked first: their words are more specific than the story steps'.
export function findSolution(text: string): Solution | undefined {
  return [...SOLUTIONS].reverse().find((s) => s.match.test(text));
}
