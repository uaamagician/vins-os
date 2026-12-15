import type { GameState } from "./types";

export type FileKind = "txt" | "doc" | "pdf" | "img" | "html" | "zip" | "exe" | "csv";

export interface FileItem {
  name: string;
  kind: FileKind;
  folder: string;
  size: string;
  when?: (g: GameState) => boolean;
  content: (g: GameState) => string;
}

export const ZIP_PASSWORD = "night-owl";

export const FILES: FileItem[] = [
  {
    name: "期中選題筆記.txt", kind: "txt", folder: "文件", size: "1 KB",
    when: (g) => g.flags["seen:wave://course/w4"] === true || g.flags["file:期中選題筆記.txt"] === true,
    content: () =>
      "(冠城傳來的上課筆記)\n\n期中報告:常見網站漏洞分類\n老師說題目要能「實際觀察」,不要只抄定義。\n\n老師上課示範:\n  curl \"http://library.campus.test/search?q=資料庫\"   ← 查校園圖書館的館藏(課堂授權)\n\n要觀察的:\n1. 我打的字被當成什麼?是「要找的內容」,還是查詢指令的一部分?\n2. 打奇怪的符號(像單引號)會怎樣?\n\n老師:只能在課堂給的環境練習,別人的網站不行!!!",
  },
  {
    name: "練習筆記.txt", kind: "txt", folder: "文件", size: "2 KB",
    content: (g) =>
      g.flags.rangePracticeBypassed
        ? "靶場帳號:admin / guest\n密碼猜不到,但帳號欄位可以動手腳——真的繞過去了。\n\n[自己的備註] 原來問題不在密碼,在於系統怎麼拼那句查詢。"
        : "靶場帳號:admin / guest\n密碼都猜不到,但帳號欄位好像有機會動手腳。再試試看。",
  },
  {
    name: "報告草稿.docx", kind: "doc", folder: "文件", size: "18 KB",
    content: (g) =>
      `《常見網站漏洞分類》期中報告(草稿)\n\n一、輸入驗證不足……${g.flags.report_written ? "(已完成,附上觀察與修補建議)" : ""}\n二、[待補]\n三、資料外洩案例……\n\n——這部分本來是我負責的。`,
  },
  {
    name: "課程大綱.pdf", kind: "pdf", folder: "文件", size: "240 KB",
    content: () =>
      "資訊安全概論 課程大綱\n\n第 1-3 週:資安基本概念與威脅模型\n第 4-6 週:網站常見漏洞(輸入驗證、權限控管)\n第 7 週:期中小組報告\n第 8-12 週:加密、身分驗證、事件應變\n第 13-15 週:負責任的漏洞通報與資安倫理\n\n注意:所有實作僅限課程授權環境。",
  },
  {
    name: "小組分工.txt", kind: "txt", folder: "文件", size: "1 KB",
    when: (g) => g.flags.group_ok === true,
    content: () => "報告分工\n- 冠城:資料外洩案例\n- 琪翔:格式整理、簡報\n- 我:輸入驗證不足\n\n每週三晚上十點線上討論。",
  },
  {
    name: "通報信草稿.txt", kind: "txt", folder: "文件", size: "2 KB",
    when: (g) => g.flags.path_report === true,
    content: () =>
      "寄給:北灣小舖店長\n\n您好,我在使用貴站搜尋功能時發現:搜尋欄位對輸入處理不完整,可能讓不該公開的資料被讀出。\n\n建議:改用參數化查詢,並檢查輸入內容。\n\n本信不附任何真實客戶資料。如需更多說明,我很樂意協助。",
  },
  {
    name: "轉帳明細.txt", kind: "txt", folder: "文件", size: "1 KB",
    when: (g) => g.flags.proof_delivered === true,
    content: (g) =>
      `北灣小舖 · 委託款 NT$3,000\n匯款方式:加密貨幣轉帳,無法追溯本名。\n${g.flags.took_second_job ? "票券轉售站 · 訂金 NT$4,500\n" : ""}${g.flags.infected ? "異常扣款 -NT$500(帳號遭盜用)\n" : ""}\n你把這筆錢花在哪裡,跟這筆錢是怎麼來的,可能一樣重要。`,
  },
  {
    name: "日記.txt", kind: "txt", folder: "文件", size: "3 KB",
    content: (g) =>
      g.risk >= 55
        ? "最近睡得很少。每次關上螢幕,都覺得自己好像做了不該做的事。\n但那些數字一直在增加,我停不下來。"
        : g.risk >= 25
        ? "好像有點上癮了。能做到別人做不到的事,感覺不壞。\n只是看到小文傳來的訊息,有點不知道該怎麼回。"
        : "這學期選了資安概論,老師說學這個要先學倫理。\n我還不太懂,但先把第一課讀完再說。",
  },
  {
    name: "微積分(二)筆記.txt", kind: "txt", folder: "文件", size: "4 KB",
    content: () =>
      "微積分(二)\n\n泰勒展開、偏微分、重積分。\n\n(空白)\n(空白)\n\n老師:「這題很簡單,留給各位回去想。」\n\n[自己的備註] 學長說考卷只要寫一題就會過。問題是哪一題。",
  },
  {
    name: "電子電路實驗_結報.doc", kind: "doc", folder: "文件", size: "96 KB",
    content: () =>
      "電子電路實驗 結報\n\n實驗五:運算放大器\n\n理論增益:10 倍\n實測增益:0.02 倍\n\n誤差分析:麵包板接觸不良、探棒沒校正、以及電源根本沒開。\n\n實驗心得:做完了,但不知道在幹嘛。(數位邏輯設計實驗明明就輕輕鬆鬆)\n\n助教批註:示波器上那條直線不叫「波形很穩定」。",
  },
  {
    name: "前端期末_待辦.txt", kind: "txt", folder: "文件", size: "1 KB",
    content: () =>
      "前端工程設計 期末:做一個網頁\n\n[x] 想題目\n[x] 改配色\n[x] 再改一次配色\n[ ] 手機版\n[ ] 圖示動畫\n[ ] 睡覺\n\n老師說:「能動就好。」(大家都知道不是真的)",
  },
  {
    name: "截圖.png", kind: "img", folder: "圖片", size: "420 KB",
    content: () => "終端機的截圖。",
  },
  {
    name: "宿舍窗外.jpg", kind: "img", folder: "圖片", size: "1.2 MB",
    content: () => "夜晚宿舍窗外的照片。",
  },
  {
    name: "社團合照.jpg", kind: "img", folder: "圖片", size: "2.4 MB",
    content: (g) => (g.flags.friend_warm ? "大家擠進同一張自拍,你笑得很自然。" : "社團的自拍合照。"),
  },
  {
    name: "路邊的貓.png", kind: "img", folder: "圖片", size: "860 KB",
    content: () => "宿舍樓下常客。圓滾滾的。",
  },
  ...[1, 2, 3, 4].map((n): FileItem => ({
    name: `機率筆記_${n}.jpg`, kind: "img", folder: "圖片", size: "500 KB",
    content: () => "機率筆記:變異數和共變異數。",
  })),
  {
    name: "部落格存檔.html", kind: "html", folder: "下載", size: "36 KB",
    when: (g) => g.flags.rangePracticeBypassed === true,
    content: () => "「過來人」的資安小學堂前三課存檔。\n\n你發現自己反覆回頭看同一段話:同一個發現,可以用在很不一樣的地方。",
  },
  {
    name: "北灣小舖_委託.txt", kind: "txt", folder: "下載", size: "1 KB",
    when: (g) => g.flags.took_job === true,
    content: () => "委託人:匿名(透過中間人)\n目標:northbay.biz 搜尋功能\n酬勞:NT$3,000\n備註:別留真實聯絡方式。",
  },
  {
    name: "校規節錄.pdf", kind: "pdf", folder: "下載", size: "98 KB",
    when: (g) => g.risk >= 25 || g.flags.it_warned_heeded === true || g.flags.it_warned_ignored === true,
    content: () => "校園資訊安全規範(節錄)\n\n第 7 條:未經授權,不得對校內外系統進行任何形式的測試。\n第 8 條:違反者依校規議處,情節重大者移送司法機關。",
  },
  {
    name: "感謝信.txt", kind: "txt", folder: "下載", size: "1 KB",
    when: (g) => g.flags.bounty_taken === true,
    content: () => "謝謝你的來信,我們已修好那個洞。\n\n——北灣小舖 全體同仁",
  },
  {
    name: "工具包.zip", kind: "zip", folder: "下載", size: "3.4 MB",
    when: (g) => g.flags.dl_zip === true,
    content: () => "中間人寄來的加密壓縮檔。需要用「拉鍊精靈」開啟,並輸入密碼。",
  },
  {
    name: "手冊.txt", kind: "txt", folder: "下載", size: "4 KB",
    when: (g) => g.flags.zip_extracted === true,
    content: () => "【工具包使用手冊】\n\n1. 先執行 setup_helper.exe 完成初始化。\n2. 連線清單.csv 裡是下個案子的目標。\n3. 全程不要留下真實資訊。\n\n(手冊刻意把「先執行」寫在第一條。)",
  },
  {
    name: "連線清單.csv", kind: "csv", folder: "下載", size: "2 KB",
    when: (g) => g.flags.zip_extracted === true,
    content: () => "目標,類型,備註\nticket-resale.example,票券轉售,後台疑似未設防\nshop-demo.example,購物網站,同北灣小舖外包商\n\n(全部都是虛構網址。)",
  },
  {
    name: "setup_helper.exe", kind: "exe", folder: "下載", size: "540 KB",
    when: (g) => g.flags.zip_extracted === true && g.flags.q_helper !== true,
    content: () => "未知發行者的可執行檔。圖示被改成看起來像系統工具。",
  },
  {
    name: "帳號驗證.exe", kind: "exe", folder: "下載", size: "12 KB",
    when: (g) => g.flags.dl_phish === true && g.flags.q_phish !== true,
    content: () => "從「校園帳號異常」那封信下載的附件。",
  },
];

export const ZIP_CONTENTS = ["手冊.txt", "連線清單.csv", "setup_helper.exe"];

export const IMAGE_META: Record<string, { taken: string; device: string; res: string; note?: string }> = {
  "機率筆記_1.jpg": { taken: "2026/10/18 21:01", device: "Phone Cam", res: "1200×1600" },
  "機率筆記_2.jpg": { taken: "2026/10/18 21:02", device: "Phone Cam", res: "1200×1600" },
  "機率筆記_3.jpg": { taken: "2026/10/18 21:03", device: "Phone Cam", res: "1200×1600" },
  "機率筆記_4.jpg": { taken: "2026/10/18 21:04", device: "Phone Cam", res: "1200×1600" },
  "截圖.png": { taken: "2026/10/09 22:14", device: "螢幕擷取", res: "1280×720" },
  "宿舍窗外.jpg": {
    taken: "2026/10/14 23:42",
    device: "Phone Cam",
    res: "3024×4032",
    note: `night-owl(拍的時候順手打的,別忘了)`,
  },
  "社團合照.jpg": { taken: "2026/10/20 19:03", device: "Phone Cam", res: "1200×1600" },
  "路邊的貓.png": { taken: "2026/10/22 07:55", device: "Phone Cam", res: "260×194" },
};
