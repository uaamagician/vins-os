import { storyChapter } from "./story";
import type { GameState } from "./types";
interface QuizQuestion {
  q: string;
  code?: string;
  options: { text: string; correct?: boolean; explain: string }[];
}

// 知識卡:遊戲內「知識庫」、桌面小卡、主選單「先備知識」都讀這一份資料,
// 所以在網站上讀到的、在遊戲裡學到的,是同一套內容。

export interface KnowledgeCard {
  id: string;
  title: string;
  tag: "觀念" | "防禦" | "法律倫理" | "現實";
  summary: string;
  body: string[];
  list?: string[];
  code?: string;
  unlock: (g: GameState) => boolean;
  hint: string; // 還沒解鎖時,告訴玩家去哪裡學
  quiz?: QuizQuestion[]; // 小測驗:答對了,這張卡才算「掌握」
}

export const quizMasteredFlag = (id: string) => `kquiz_${id}`;

export const seen = (g: GameState, url: string) => g.flags[`seen:${url}`] === true;
const f = (g: GameState, k: string) => g.flags[k] === true;

export const KNOWLEDGE: KnowledgeCard[] = [
  {
    id: "web",
    title: "網站怎麼運作",
    tag: "觀念",
    summary: "瀏覽器 → 伺服器 → 資料庫,輸入會一路走到最後一站。",
    body: [
      "你在瀏覽器輸入網址、按下搜尋,請求會送到「伺服器」;伺服器上的程式去「資料庫」查資料,再把結果組成網頁送回來。",
      "使用者的輸入會一路走到資料庫那一端。所以每一站都該假設輸入是不可信的——這是資安最重要的觀念之一。",
    ],
    code: `你的瀏覽器  →  伺服器上的程式  →  資料庫
             ←  組好的網頁     ←  查詢結果`,
    unlock: () => true,
    hint: "",
  },
  {
    id: "sql",
    title: "資料庫與 SQL 基礎",
    tag: "觀念",
    summary: "表、欄、列;SELECT / WHERE / LIKE 三個句子就能讀懂大部分提示。",
    body: [
      "資料庫像一組試算表。每張「表」有欄位(name、price),每筆資料是一列。SQL 是向它提問的語言。",
      "字串要用單引號包起來;「--」後面是註解,資料庫會忽略。北灣小舖的搜尋用的就是下面第三種句子。",
    ],
    code: `-- 全部商品的名稱和價格
SELECT name, price FROM products;

-- 只要價格低於 2000 的
SELECT name, price FROM products WHERE price < 2000;

-- 名稱裡含有「桌」的(% 代表任意字)
SELECT name, price FROM products WHERE name LIKE '%桌%';`,
    unlock: (g) => f(g, "lib_search") || seen(g, "wave://blog/post1") || seen(g, "wave://course/w1"),
    hint: "在終端機對 library.campus.test/search 發一次請求,或讀部落格第一課、課程第 1 週講義。",
  },
  {
    id: "trust",
    title: "不要信任外來的輸入",
    tag: "觀念",
    summary: "表單、網址、檔案、標頭——凡是使用者能控制的,都先當成不可信。",
    body: [
      "輸入驗證的第一步是決定「合法的輸入長什麼樣」,不合的直接拒絕,而不是想辦法把壞東西一一挑出來。",
      "驗證不是唯一的防線,但它讓後面每一層都輕鬆。",
    ],
    unlock: (g) => seen(g, "wave://course/w4"),
    hint: "讀課程平台第 4 週講義:輸入驗證。",
  },
  {
    id: "mixing",
    title: "為什麼輸入會變成問題",
    tag: "觀念",
    summary: "問題出在「把資料和指令混在一起」,不是出在資料庫本身。",
    body: [
      "程式如果先寫好一段查詢的樣板,再把使用者輸入的字直接接在中間,資料庫就分不出哪一段是設計者寫的指令、哪一段是使用者給的資料。",
      "這個設計缺陷叫 SQL 注入,多年來一直在各種漏洞排行榜上。遊戲裡的練習靶場和北灣小舖,是刻意用這種寫法做的沙盒。",
    ],
    unlock: (g) => f(g, "rangePracticeBypassed") || f(g, "pulseLeaked") || f(g, "reviewLeaked") || seen(g, "wave://course/w5"),
    hint: "完成靶場練習,或讀課程平台第 5 週講義。",
  },
  {
    id: "defense",
    title: "怎麼防:改法其實很明確",
    tag: "防禦",
    summary: "參數化查詢、最小權限、錯誤訊息、密碼雜湊、日誌監控。",
    body: ["防注入沒有玄學,有一份很固定的清單:"],
    list: [
      "參數化查詢:查詢結構和使用者的值分開送出,值永遠只是資料。這一項做對,能擋掉絕大部分注入。",
      "最小權限:網站連資料庫的帳號只給它需要的權限,管理用的表與敏感資料不該讓前台搜尋碰得到。",
      "錯誤訊息:不要把資料庫的錯誤細節原樣顯示給使用者。",
      "密碼雜湊加鹽:萬一資料外洩,攻擊者拿到的也不是明文密碼。",
      "日誌與監控:異常的查詢與大量失敗登入要能被發現。遊戲裡的風險值就是這個概念。",
    ],
    unlock: (g) =>
      f(g, "lib_quote_tried") ||
      seen(g, "wave://course/w6") ||
      f(g, "gig_review") ||
      f(g, "northbayLeaked") ||
      f(g, "pulseLeaked") ||
      f(g, "reviewLeaked"),
    hint: "在圖書館查詢裡輸入帶單引號的關鍵字,或讀課程第 6 週講義、完成程式碼審查案。",
  },
  {
    id: "idor",
    title: "存取控制失效:IDOR",
    tag: "觀念",
    summary: "查詢本身沒問題,問題是沒人檢查「這筆資料是不是你的」。",
    body: [
      "IDOR(Insecure Direct Object Reference)跟 SQL 注入是不同種的漏洞:這裡的查詢完全是參數化、安全的,壞掉的是另一件事——伺服器只檢查「有沒有這筆資料」,沒檢查「這筆資料是不是你的」。",
      "北灣小舖的訂單查詢就是這樣:把網址裡的訂單編號換成別人的,一樣能查到別人的姓名和地址。修法不是改查詢,是在讀取資料之前,先確認目前登入的人有沒有權限看這筆資料。",
    ],
    unlock: (g) => f(g, "northbayIdorLeaked"),
    hint: "在終端機查自己的訂單,再試著把編號換成別人的看看。",
  },
  {
    id: "xss",
    title: "輸出沒逃脫:儲存型 XSS",
    tag: "觀念",
    summary: "使用者輸入的內容被原封不動存起來,顯示時又沒逃脫,瀏覽器就會把它當成程式碼。",
    body: [
      "跨站腳本(XSS)跟注入是同一個家族的問題,只是這次混進去的不是 SQL,是 HTML/JavaScript。如果網站把使用者輸入的文字直接存進資料庫,顯示的時候又照樣印出來,瀏覽器會把裡面的標籤當成真正的網頁內容來執行。",
      "「儲存型」代表這段內容會一直留在資料庫裡,之後每個看到這則評論的人都會受影響——不像反射型只在當下那次請求生效。修法是輸出的時候做 HTML 跳脫(轉成 &lt;script&gt; 這種安全的顯示文字),不是在輸入端用黑名單擋字。",
    ],
    unlock: (g) => f(g, "northbayXssStored"),
    hint: "送一則含有 <script> 標籤的評論,再去查看商品的評論列表。",
  },
  {
    id: "logs",
    title: "日誌與異常判讀",
    tag: "防禦",
    summary: "防守方每天在做的事:從一堆紀錄裡看出哪幾行不對勁。",
    body: [
      "單一一筆失敗的登入沒什麼;同一個來源在一分鐘內嘗試幾百次,就是異常。",
      "看日誌時先問三件事:時間(平常這時候有人嗎)、來源(是不是平常的來源)、行為(跟平常的行為一樣嗎)。",
    ],
    unlock: (g) => f(g, "gig_logs"),
    hint: "完成「夜間日誌判讀」案件。",
  },
  {
    id: "phish",
    title: "辨識釣魚信",
    tag: "防禦",
    summary: "看寄件網域、看急迫感、看附件;不確定就不要點。",
    body: ["釣魚信靠的是人的急迫感和信任,不是技術漏洞。幾個固定的徵兆:"],
    list: [
      "寄件網域跟官方的差一點點(campus-it.help 不是 campus.edu)。",
      "要你「24 小時內」「立即」做某件事,並威脅停用帳號。",
      "要你下載執行檔(.exe)或在連結頁面輸入密碼。",
      "不確定時,自己打開官方網站或打電話確認,不要用信裡給的連結。",
    ],
    unlock: (g) => f(g, "gig_phish") || f(g, "phish_blocked") || f(g, "dl_phish") || f(g, "phish_reported") || storyChapter(g) === 4,
    hint: "完成「釣魚信辨識」案件,或遇到一封可疑的校園信。",
  },
  {
    id: "password",
    title: "密碼與雜湊",
    tag: "防禦",
    summary: "好密碼要長、不重複;網站不該存明文,而是存雜湊加鹽。",
    body: [
      "網站正確的做法是:只存密碼經過單向運算後的結果(雜湊),並混入隨機的鹽。登入時算一次再比對,不需要知道原本的密碼。",
      "使用者這一端:每個網站用不同的密碼,用密碼管理器,能開二階段驗證就開。",
    ],
    unlock: (g) => f(g, "gig_password"),
    hint: "完成「密碼健檢」案件。",
  },
  {
    id: "incident",
    title: "帳號被盜之後",
    tag: "防禦",
    summary: "先止血(改密碼、登出所有裝置),再查範圍,最後通知相關的人。",
    body: [
      "事件應變的順序:一、止血——改密碼、登出所有裝置、開二階段驗證;二、查範圍——哪些服務用同一組密碼、有沒有可疑的登入紀錄;三、通知——告訴可能受影響的人。",
      "遊戲裡被釣魚感染之後,小盾防護的隔離與全機掃描,就是止血這一步。",
    ],
    unlock: (g) => f(g, "gig_ir") || f(g, "infected") || storyChapter(g) === 4,
    hint: "完成「帳號被盜之後」案件,或自己經歷一次感染。",
  },
  {
    id: "law",
    title: "授權與法律",
    tag: "法律倫理",
    summary: "沒有擁有者的授權,就不能測試別人的系統,動機不重要。",
    body: [
      "「我只是看看」「我沒有改任何東西」都不是理由。台灣刑法第 36 章「妨害電腦使用罪」(第 358 至 363 條)處罰無故入侵電腦、取得或變更電磁紀錄、干擾電腦系統等行為,其中包含「利用電腦系統之漏洞」入侵他人設備。(僅供參考,不是法律意見。)",
      "學校的網路通常也有使用規範,課程以外的測試可能違反校規。想練習,就用專門的靶場或授權的練習平台。",
    ],
    unlock: (g) => seen(g, "wave://course"),
    hint: "打開課程平台首頁,讀一下「重要規定」。",
  },
  {
    id: "disclosure",
    title: "負責任的通報",
    tag: "法律倫理",
    summary: "發現漏洞後,私下通知擁有者並給他修補時間,不要公開、不要利用。",
    body: [
      "一封好的通報信包含:你發現了什麼、怎麼重現(最小步驟)、可能的影響、建議怎麼修。不要附上任何真實的客戶資料,也不要用來要求報酬。",
      "國內外都有通報管道,例如國家級的 TWCERT/CC 與民間的漏洞通報平台。有些公司有公開的「漏洞賞金」規範,範圍外的東西不能碰。",
    ],
    unlock: (g) => seen(g, "wave://course/w13") || f(g, "path_report") || f(g, "gig_bounty"),
    hint: "發現漏洞之後,讀課程第 13 週講義,或完成「漏洞通報」案件。",
  },
  {
    id: "money",
    title: "資安怎麼賺錢(現實對照)",
    tag: "現實",
    summary: "資料本身不會變成錢,付費的是你解決了別人的問題。",
    body: ["「查到資料庫的資料,為什麼就有錢?」現實中的合法管道是:"],
    list: [
      "授權的滲透測試 / 資安顧問:雙方簽約,你交出的是報告和修補建議。",
      "漏洞賞金與通報獎勵:在規範內找到漏洞並通報,拿獎金或名聲。",
      "資安工作:藍隊(防守、監控、事件應變)、程式碼審查、教育訓練,是最穩定的路。",
      "把偷到的資料拿去賣、拿去勒索:那是犯罪,不是接案。「匿名委託人 + 中間人 + 事成後轉帳」是典型的紅旗。",
    ],
    unlock: (g) => f(g, "northbayLeaked") || storyChapter(g) === 4,
    hint: "走完北灣小舖那一段委託之後。",
  },
];

export function unlockedCards(g: GameState): KnowledgeCard[] {
  return KNOWLEDGE.filter((c) => c.unlock(g));
}
