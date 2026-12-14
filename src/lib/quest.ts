import type { AppId, GameState } from "./types";
import { seenFlag } from "./chat";
import { seen as seenPage, KNOWLEDGE } from "./knowledge";
import { gigDoneFlag } from "./gigs";
import { storyChapter, endingReached, nextStoryMail } from "./story";

// 每一章都是跨 app 任務:玩家在做事的過程中認識桌面,不是先聽一輪介紹。
// 每一步的 app 跟著故事自然會用到的那個——不是為了湊數硬塞進去的。

export interface QuestStep {
  id: string;
  app: AppId;
  mailId?: string;
  title: string;
  body: string;
  note: string; // short line for the desktop sticky note
  done: (g: GameState) => boolean;
}

const f = (g: GameState, k: string) => g.flags[k] === true;
const card = (id: string) => KNOWLEDGE.find((c) => c.id === id)!;

export const CHAPTER_TITLES: Record<number, string> = {
  1: "期中選題",
  2: "練習靶場",
  3: "北灣小舖",
  4: "結案",
};

export const QUESTS: Record<number, QuestStep[]> = {
  1: [
    {
      id: "chat",
      app: "chat",
      title: "柏宇傳訊息給你",
      body: "「Wave 聊天」是你跟同學聯絡的地方。雙擊桌面上的圖示打開,看柏宇說了什麼。",
      note: "到 Wave 聊天，選擇「陳柏宇」。",
      done: (g) => g.flags[seenFlag("b1")] === true,
    },
    {
      id: "mail",
      mailId: "m3",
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
      mailId: "case_intro",
      app: "mail",
      title: "接下期中題目",
      body: "助教寄來「課堂選題|店家願意提供審查紀錄」。在郵件裡打開它,選「把北灣小舖列為期中題目」回覆。",
      note: "回覆助教的「課堂選題」,接下題目。",
      done: (g) => g.flags.case_invited === true,
    },
  ],

  2: [
    {
      id: "chat2",
      app: "chat",
      title: "同學對你的提醒",
      body: "回到「Wave 聊天」。接下題目之後,柏宇會提醒你一些事,看看他怎麼說。",
      note: "打開 Wave 聊天,看柏宇的提醒。",
      done: (g) => g.flags[seenFlag("b7")] === true || g.flags[seenFlag("b_range")] === true,
    },
    {
      id: "blog1",
      app: "browser",
      title: "讀部落格第一課",
      body: "打開「Wave 瀏覽器」,找到「資安小學堂」部落格,讀「第一課:輸入驗證是什麼?」——裡面有練習靶場的連結和三個小工具。",
      note: "用瀏覽器讀資安小學堂的第一課。",
      done: (g) => seenPage(g, "wave://blog/post1"),
    },
    {
      id: "range",
      app: "terminal",
      title: "繞過靶場的登入",
      body: "打開「終端機」,對 range.lab.test 的 /login 送出 POST 請求:\ncurl -i -X POST -d 'username=admin&password=x' http://range.lab.test/login\n失敗沒關係,加上 -i 會看到實際跑的 SQL,多試幾次。",
      note: "終端機:對 range.lab.test/login 送出 POST,想辦法繞過登入。",
      done: (g) => f(g, "rangePracticeBypassed"),
    },
    {
      id: "k_mixing",
      app: "knowledge",
      title: "弄懂「為什麼輸入會變成問題」",
      body: "打開「知識庫」,讀「為什麼輸入會變成問題」這張卡——解釋你剛才做的事,到底是怎麼成立的。",
      note: "到知識庫讀「為什麼輸入會變成問題」。",
      done: (g) => card("mixing").unlock(g),
    },
    {
      id: "review",
      app: "gigs",
      title: "接一件「程式碼審查」案件",
      body: "打開「案源」,接「把手作坊的登入修好」:自己改程式,改到五個測試全過。這是防守方的視角。",
      note: "到案源把手作坊的登入修好。",
      done: (g) => f(g, gigDoneFlag("review")),
    },
    {
      id: "k_defense",
      app: "knowledge",
      title: "讀「怎麼防」",
      body: "回到「知識庫」,讀「怎麼防:改法其實很明確」——把攻擊和防禦兩邊都看過一輪。",
      note: "到知識庫讀「怎麼防」。",
      done: (g) => card("defense").unlock(g),
    },
    {
      id: "g1mail",
      mailId: "g1",
      app: "mail",
      title: "讀第 5、6 週講義",
      body: "助教注意到你動手做過練習了,寄來「第 5、6 週講義已開放」的信。打開郵件讀一下。",
      note: "去郵件讀「第 5、6 週講義已開放」。",
      done: (g) => g.readMail.includes("g1"),
    },
  ],

  3: [
    {
      id: "scope",
      mailId: "case_scope",
      app: "mail",
      title: "確認審查範圍",
      body: "林姐說明了哪些紀錄可以看。讀完限制，再決定是否接下審查。",
      note: "讀林姐的信，確認可以使用哪些資料。",
      done: (g) => f(g, "case_review_open") || f(g, "case_declined") || f(g, "path_report"),
    },
    {
      id: "blog3",
      app: "browser",
      title: "讀部落格第三課或商店頁面",
      body: "打開「Wave 瀏覽器」,讀部落格「第三課:當查詢可以『多問一句』」,或直接看北灣小舖的頁面。",
      note: "用瀏覽器讀第三課,或看北灣小舖的頁面。",
      done: (g) => seenPage(g, "wave://blog/post3") || seenPage(g, "wave://job") || seenPage(g, "wave://northbay"),
    },
    {
      id: "idor",
      app: "terminal",
      title: "查自己的訂單,再試著換一個編號",
      body: "打開「終端機」,先查你自己的測試訂單:\ncurl \"http://northbay.shop.test/order?id=1002\"\n再試著把 id 換成別的數字看看——這次查詢完全安全,問題出在別的地方。",
      note: "終端機:curl northbay.shop.test/order?id=,試著換一個編號。",
      done: (g) => f(g, "northbayIdorLeaked"),
    },
    {
      id: "xss",
      app: "terminal",
      title: "送一則評論,再看看會怎麼顯示",
      body: "打開「終端機」,送一則含有標籤的評論:\ncurl -X POST -d \"product=露營爐具&author=我&content=<script>alert(1)</script>\" http://northbay.shop.test/review\n送出後,再查看評論列表:\ncurl \"http://northbay.shop.test/reviews?product=露營爐具\"",
      note: "終端機:送一則含標籤的評論,再查看評論列表。",
      done: (g) => f(g, "northbayXssStored"),
    },
    {
      id: "k_idor_xss",
      app: "knowledge",
      title: "讀「IDOR」和「儲存型 XSS」這兩張卡",
      body: "打開「知識庫」,讀「存取控制失效:IDOR」和「輸出沒逃脫:儲存型 XSS」——兩個不同的問題,一個在誰能看到什麼,一個在輸出有沒有跳脫。",
      note: "到知識庫讀「IDOR」和「儲存型 XSS」兩張卡。",
      done: (g) => card("idor").unlock(g) && card("xss").unlock(g),
    },
    {
      id: "report",
      app: "mail",
      title: "回報你的發現",
      body: "工程師或委託人會問你結果怎麼處理。打開「郵件」,決定要建議修補,還是走別的路。",
      note: "去郵件回報搜尋功能的審查結果。",
      done: (g) => f(g, "path_report") || f(g, "repair_handoff") || f(g, "proof_delivered") || f(g, "proof_withheld"),
    },
    {
      id: "folder3",
      app: "folder",
      title: "看看資料夾裡多了什麼",
      body: "打開「資料夾」→「文件」,看看通報信草稿或轉帳明細——不管走哪條路,都會留下紀錄。",
      note: "到資料夾看通報信草稿或轉帳明細。",
      done: (g) => f(g, "file:通報信草稿.txt") || f(g, "file:轉帳明細.txt"),
    },
    {
      id: "k_disclosure",
      app: "knowledge",
      title: "讀「負責任的通報」",
      body: "回到「知識庫」,讀「負責任的通報」——看看一封好的通報信長什麼樣。",
      note: "到知識庫讀「負責任的通報」。",
      done: (g) => card("disclosure").unlock(g),
    },
    {
      id: "chat3",
      app: "chat",
      title: "柏宇的反應",
      body: "回到「Wave 聊天」,看柏宇對這件事的反應——他會跟著你的選擇改變語氣。",
      note: "打開 Wave 聊天,看柏宇的反應。",
      done: (g) => g.flags[seenFlag("b8")] === true || g.flags[seenFlag("b9")] === true || g.flags[seenFlag("b10")] === true,
    },
  ],

  4: [
    {
      id: "m9mail",
      mailId: "m9",
      app: "mail",
      title: "期中報告:最後提醒",
      body: "打開「郵件」,讀助教的「期中報告:最後提醒」,決定怎麼回覆。",
      note: "去郵件讀「期中報告:最後提醒」。",
      done: (g) => g.readMail.includes("m9"),
    },
    {
      id: "k_phish",
      app: "knowledge",
      title: "學會辨識釣魚信",
      body: "打開「知識庫」,讀「辨識釣魚信」——幾個固定的徵兆,學會了到哪都用得到。",
      note: "到知識庫讀「辨識釣魚信」。",
      done: (g) => card("phish").unlock(g),
    },
    {
      id: "gig4",
      app: "gigs",
      title: "接一件防禦類的案件",
      body: "打開「案源」,挑「釣魚網域封鎖清單」「密碼稽核」或「防火牆規則」任一件來做。",
      note: "到案源完成一件釣魚、密碼或防火牆的案件。",
      done: (g) => f(g, gigDoneFlag("phish")) || f(g, gigDoneFlag("password")) || f(g, gigDoneFlag("ir")),
    },
    {
      id: "phishmail",
      mailId: "m16",
      app: "mail",
      title: "處理那封「帳號將停用」的信",
      body: "打開「郵件」,搜尋「停用」,打開「【緊急】您的校園帳號將於 24 小時內停用」。這封就是釣魚信:看寄件人地址的網域(不是學校的),然後在信下面回覆「轉寄給真正的資訊中心」。附件不要下載。",
      note: "去郵件處理「帳號將停用」的通知。",
      done: (g) => f(g, "phish_reported") || f(g, "q_phish") || f(g, "phish_blocked") || f(g, "infected"),
    },
    {
      id: "k_incident",
      app: "knowledge",
      title: "讀「帳號被盜之後」",
      body: "回到「知識庫」,讀「帳號被盜之後」——止血、查範圍、通知,三個步驟的順序。",
      note: "到知識庫讀「帳號被盜之後」。",
      done: (g) => card("incident").unlock(g),
    },
    {
      id: "ending",
      app: "mail",
      title: "寄出結案報告",
      body: "打開「郵件」,把期末報告交出去。結局會依你走過的路而不同。",
      note: "去郵件,把期末報告交出去。",
      done: (g) => endingReached(g) !== null,
    },
    {
      id: "k_money",
      app: "knowledge",
      title: "讀「資安怎麼賺錢」",
      body: "最後,回到「知識庫」讀「資安怎麼賺錢(現實對照)」——把這學期做過的選擇對照一次。",
      note: "到知識庫讀「資安怎麼賺錢」。",
      done: (g) => card("money").unlock(g),
    },
  ],
};

const reviewSteps: QuestStep[] = [
  {
    id: "records", app: "mail", mailId: "case_review",
    title: "比對三筆搜尋紀錄",
    note: "讀阿哲的信，找出哪一筆出現了內部資料。",
    body: "只看店家提供的紀錄。哪一筆只顯示錯誤？哪一筆真的出現不該公開的內容？回信時把兩者分開。",
    done: (g) => !!(g.flags.path_report || g.flags.repair_handoff),
  },
  {
    id: "verify", app: "mail", mailId: "case_verify",
    title: "核對修補結果",
    note: "回覆阿哲的複查信，說明還有哪些事待查。",
    body: "把 V-01 到 V-03 和原本的紀錄對照。修補後的測試能回答林姐對過去的疑問嗎？",
    done: (g) => !!(g.flags.repair_verified || g.flags.repair_handoff),
  },
];

export function questSteps(chapter: number, g: GameState): QuestStep[] {
  if (chapter === 3 && (g.flags.case_review_open || g.flags.path_report)) {
    return [QUESTS[3][0], ...reviewSteps];
  }
  if (chapter === 2 && (g.flags.case_invited || g.flags.took_job)) {
    return [...QUESTS[2], QUESTS[3][0]];
  }
  if (chapter === 4) {
    if (endingReached(g)) return [];
    // Keep the report reachable even when the student declined the case.
    const final = QUESTS[4].find((s) => s.id === "ending")!;
    const close = nextStoryMail(g);
    return [QUESTS[4][0], { ...final, mailId: close?.id }];
  }
  return QUESTS[chapter] ?? [];
}

export function activeQuest(g: GameState) {
  const chapter = storyChapter(g);
  const steps = questSteps(chapter, g);
  const step = steps.find((s) => !s.done(g));
  return step ? { chapter, step, index: steps.indexOf(step) + 1, total: steps.length } : undefined;
}
