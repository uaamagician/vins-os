import type { GameState } from "./types";

export type MailTag = "系統" | "學業" | "人際" | "委託" | "調查" | "道德" | "結局";

export interface ReplyEffect {
  risk?: number;
  money?: number;
  flags?: string[];
  transaction?: { label: string; detail: string };
}

export interface ReplyOption {
  id: string;
  label: string;
  response: string;
  effect?: ReplyEffect;
}

export interface Attachment {
  name: string;
  size: string;
  flag: string; // set when the player downloads it
  risky?: boolean; // blocked by real-time antivirus
}

export interface Mail {
  id: string;
  from: string;
  address?: string;
  attachment?: Attachment;
  subject: string;
  body: string;
  tag: MailTag;
  when?: (g: GameState) => boolean;
  replyOptions?: ReplyOption[];
}

const replied = (g: GameState, mailId: string, optionId: string) => g.flags[`reply_${mailId}_${optionId}`] === true;
const repliedAny = (g: GameState, mailId: string) =>
  Object.keys(g.flags).some((k) => k.startsWith(`reply_${mailId}_`) && g.flags[k]);

type Ending = "good" | "dark" | "gray";

const endingMail: Record<Ending, string> = { good: "e_good", dark: "e_dark", gray: "e_gray" };
const endings: Ending[] = ["good", "dark", "gray"];
const finalReplyMail: Record<Ending, string> = { good: "case_close_good", dark: "case_close_dark", gray: "case_close_gray" };

function needsFinalReply(g: GameState, ending: Ending) {
  return endingReached(g) === null && availableEnding(g) === ending;
}

function availableEnding(g: GameState): Ending | null {
  const f = g.flags;
  if (f.repair_verified || g.readMail.includes("m15")) return "good";
  if (f.path_report && !repliedAny(g, "case_verify")) return null;
  if (f.path_greed && (f.took_second_job || g.risk >= 55)) return "dark";
  if (
    f.repair_handoff ||
    f.case_declined ||
    f.path_cautious ||
    (f.proof_withheld && replied(g, "m10", "ignore")) ||
    replied(g, "m14", "refuse")
  ) return "gray";
  return null;
}

export const MAILS: Mail[] = [
  {
    id: "m1",
    tag: "系統",
    from: "系統通知",
    subject: "歡迎使用 VINS_OS",
    body: "這是你這學期的電腦。\n\n同學的訊息在「Wave 聊天」,老師和店家的信在這裡,講義在「Wave 瀏覽器」的課程平台,檔案在「資料夾」。\n\n冠城好像已經傳訊息給你了,先去看看吧。\n\n不知道下一步要做什麼,看桌面右上角的「下一步」便利貼,或問問「AI 助手」小波。",
  },
  {
    id: "dept_calc",
    tag: "學業",
    from: "微積分(二) 課程助教",
    subject: "小考成績公布(請勿回信求分)",
    body: "本次小考平均 41 分,最高 98 分。最高分那位同學請不要再問能不能加分。\n\n謠傳「寫一題就會過」,助教不予置評。\n\n下週考重積分,座標轉換記得乘 Jacobian。",
  },
  {
    id: "dept_lab",
    tag: "學業",
    from: "電子電路實驗 助教",
    subject: "實驗室公約(第三次重申)",
    body: "1. 冒煙了先關電源,不要先拍照。\n2. 電阻色碼自己背,不要每顆都拿三用電表量。\n3. 「上一組留下來就是這樣」不能寫在結報裡。\n\n本週燒掉的 IC:7 顆。",
  },
  {
    id: "dept_web",
    tag: "學業",
    from: "前端工程設計 課程公告",
    subject: "期末專題:做一個網頁",
    body: "期末請做一個網頁,現場 demo。\n\n常見狀況先講在前面:\n- 「在我電腦上可以跑」不算可以跑。\n- 投影機解析度跟你的螢幕不一樣。\n- 不要到前一晚才發現手機版整個跑掉。",
  },
  {
    id: "m2",
    tag: "系統",
    from: "匿名部落格",
    subject: "你是不是對網站安全很好奇?",
    body: "我是寫「夜班筆記」的人，你昨天在那篇 SQL 的文章下面按了追蹤。\n\n想學網站安全的話，先別急著找洞。去校園圖書館查一本書，看清楚你打了什麼、它回了什麼，再到 Wave 的課程平台讀講義。要動手就用課堂給的靶場，那裡弄壞了沒關係。\n\n等你能跟別人講清楚「這次查詢為什麼是安全的」，回頭再來找我。",
  },
  {
    id: "m3",
    tag: "學業",
    from: "資訊安全概論 - 助教",
    subject: "期中小組報告:下週五繳交",
    body: "提醒大家，期中小組報告（主題：常見網站漏洞分類）下週五晚上十二點前上傳到課程平台。檔名請用「學號_姓名_題目」，沒照格式的我很難對成績。\n\n目前看繳交狀況，你們這組還沒有人交任何東西。\n\n講義在課程平台（瀏覽器輸入 wave://course），後面的週次會照進度開放。",
  },
  {
    id: "case_intro",
    tag: "學業",
    from: "資訊安全概論 - 助教",
    subject: "課堂選題｜店家願意提供審查紀錄",
    when: (g) => g.flags.talk_libreport === true,
    body: "冠城說你們組想寫輸入驗證，圖書館的查詢你也試過了。\n\n剛好有件事。學校附近那間賣二手家具的北灣小舖寫信到系上，老闆娘說客人接到詐騙電話，對方連他買了什麼、付了多少都講得出來。她懷疑跟網站的搜尋有關，因為有人看過搜尋頁跑出奇怪的東西。\n\n店家願意提供去識別的紀錄給學生看。要不要當期中題目由你決定。要做的話，第一步是跟店家確認授權範圍。冠城和小文我也會通知。課程靶場照樣可以另外練。",
    replyOptions: [
      {
        id: "contact",
        label: "把北灣小舖列為期中題目，向店家確認授權。",
        response: "收到。店長會說明可看的資料和限制。",
        effect: { flags: ["case_invited"] },
      },
    ],
  },
  {
    id: "m4",
    tag: "委託",
    from: "匿名部落格",
    subject: "靶場玩得怎麼樣?",
    when: (g) => g.flags.rangePracticeBypassed === true || g.readMail.includes("m5"),
    body: "靶場那題你解開了。\n\n我寫這個系列寫到這裡，通常會收到兩種信。一種問能不能多寫幾篇，另一種問「這招可以拿來賺錢嗎」。\n\n有個人一直在問我後面那一種。他說手上有委託，要我推薦人。我沒有推薦你，但他大概自己看得到誰在留言。收到他的信的話，先問一件事：店家知不知道這份委託。",
  },
  {
    id: "m5",
    tag: "委託",
    from: "中間人",
    subject: "北灣小舖",
    when: (g) => g.flags.rangePracticeBypassed === true || g.readMail.includes("m5"),
    body: "部落格那邊看到你的。不用管我叫什麼。\n\n北灣小舖，賣二手家具和露營用品。搜尋頁會吐出店裡的內部資料。有人要一份「這個洞真的存在」的證明，三千塊，三天內。\n\n做法我可以寄給你。授權書就別問了，小案子沒人在寫那個。你要自己跑去問店家也行，只是那樣這筆錢大概就沒了。",
    replyOptions: [
      {
        id: "accept",
        label: "好,我接。",
        response: "乾脆。要做什麼寫在 wave://job 了，弄完講一聲。不要留真名。",
        effect: { flags: ["took_job"] },
      },
      {
        id: "hesitate",
        label: "讓我再想想。",
        response: "可以。先把委託留著。你也可以直接向店家查證。",
      },
      {
        id: "verify",
        label: "先從北灣小舖的公開信箱確認授權。",
        response: "（你另外寫信給店家，詢問對方是否發過這份委託。）",
      },
    ],
  },
  {
    id: "case_scope",
    tag: "調查",
    from: "北灣小舖 · 店長",
    subject: "北灣小舖｜我能提供的資料",
    when: (g) => repliedAny(g, "m5") || g.flags.case_invited === true,
    body: "你好，我是北灣小舖的林姐。不好意思，我打字很慢。\n\n上禮拜有位客人打來，說接到詐騙電話，他還沒報名字，對方就把他買的東西一樣樣念出來，連付款金額都沒念錯。這兩天又有人說搜尋頁跑出看不懂的字。幫我做網站的工作室電話已經打不通了。\n\n我沒有委託什麼中間人，也不會叫匿名帳號去跟學生收資料。\n\n你如果願意幫忙，我請現在的維護工程師整理一段去識別的紀錄給你看。就只看那份資料，網站和正式的資料庫請不要碰。不方便的話直接跟我說，沒關係。",
    replyOptions: [
      {
        id: "review",
        label: "只審查店家提供的去識別資料。",
        response: "謝謝。紀錄整理好了，我另寄一封給你。",
        effect: { flags: ["case_review_open"] },
      },
      {
        id: "decline",
        label: "先停在這裡，請店家交由維護人員處理。",
        response: "我明白。我會請工程師接手，並通知你案件如何交接。",
        effect: { flags: ["case_declined"] },
      },
    ],
  },
  {
    id: "case_review",
    tag: "調查",
    from: "北灣小舖 · 維護工程師",
    subject: "審查附件｜三筆搜尋紀錄",
    when: (g) => g.flags.case_review_open === true,
    body: "你好，我是接手維護的阿哲。下面三筆是測試環境跑出來的，識別碼和時間都處理過。\n\nR-01　一般搜尋　　回傳 2 筆公開商品\nR-02　搜尋一個單引號　　資料庫錯誤\nR-03　特殊輸入　　回傳一筆內部備註\n\n我翻了搜尋程式，重點是這一行：\n\"SELECT * FROM items WHERE name LIKE '%\" + keyword + \"%'\"\n使用者打什麼就直接接進去。而且搜尋用的資料庫帳號，連內部表都讀得到。\n\n單看錯誤訊息還不能說資料外流了，但 R-03 已經夠我先把這版搜尋停掉。你會怎麼回報？",
    replyOptions: [
      {
        id: "recommend",
        label: "回報 R-03，建議使用參數化查詢並收緊搜尋帳號的權限。",
        response: "收到。你把實際輸出、推測的原因和修法分開了。我會請同事修正，改完後寄回驗證紀錄。",
        effect: { flags: ["path_report"] },
      },
      {
        id: "handoff",
        label: "轉交 R-03，請工程師確認範圍並接手驗證。",
        response: "沒問題。我們會保留紀錄並接手。通報裡保留這個識別碼就夠了。",
        effect: { flags: ["repair_handoff"] },
      },
    ],
  },
  {
    id: "case_verify",
    tag: "道德",
    from: "北灣小舖 · 維護工程師",
    subject: "修補複查｜搜尋和權限",
    when: (g) => g.flags.path_report === true,
    body: "修好的版本在測試環境跑過了。\n\nV-01　一般搜尋，結果跟以前一樣。\nV-02　輸入單引號和特殊字元，只被當成文字，查詢結構沒有變。\nV-03　用搜尋帳號讀內部表，被拒絕。\n\n這三項只能證明洞補起來了。之前有沒有人從這裡拿走資料，要看正式站的舊紀錄，那部分還在查。林姐一直問我「所以客人的資料到底有沒有流出去」，回信的時候麻煩把這兩件事分開講。",
    replyOptions: [
      {
        id: "verify",
        label: "確認三項測試通過，交回正式站歷史影響範圍的調查。",
        response: "收到。課堂案例可用去識別測試紀錄。我會請店長發正式回覆。",
        effect: { flags: ["repair_verified"] },
      },
      {
        id: "handoff",
        label: "把現有紀錄交回店家，暫緩確認修補。",
        response: "我會在交接單上標註這一點，請店家再安排一次獨立複查。",
        effect: { flags: ["repair_handoff"] },
      },
    ],
  },
  {
    id: "m6",
    tag: "學業",
    from: "林冠城(資安小組)",
    subject: "你最近是不是在忙別的",
    when: (g) => g.flags.rangePracticeBypassed === true || g.flags.case_invited === true,
    body: "欸，期中大綱我跟琪翔先頂著了。\n\n你這兩週幾乎沒出現在群組，助教問了第二次，我只好說你在查資料。\n\n沒有要唸你啦。真的太忙就講一聲，我們重分就好。突然消失比較可怕。",
    replyOptions: [
      {
        id: "support",
        label: "抱歉,我今晚上線一起弄。",
        response: "太好了,那我們等你,今晚十點開個會?",
        effect: { risk: -3, flags: ["group_ok"] },
      },
      {
        id: "distance",
        label: "這陣子真的沒空,先別算我。",
        response: "好......那我們這邊想辦法。你最近到底在忙什麼啊?",
        effect: { risk: 3, flags: ["group_cold"] },
      },
    ],
  },
  {
    id: "m7",
    tag: "人際",
    from: "小文",
    subject: "最近都約不到你",
    when: (g) => g.flags.rangePracticeBypassed === true || g.flags.case_invited === true,
    body: "你是不是又三餐吃超商？\n\n社團聚餐你沒來，訊息已讀不回，昨天在圖書館叫你你也沒聽到，盯著一個黑黑的視窗一直打字。\n\n沒事就好。只是你平常不會這樣。要不要吃飯，我知道後門新開一家麵店。",
    replyOptions: [
      {
        id: "warm",
        label: "最近是有點忙,這週找時間約。",
        response: "好啊,等你喔。別把自己逼太緊,有事都可以講。",
        effect: { risk: -3, flags: ["friend_warm"] },
      },
      {
        id: "distant",
        label: "最近比較忙,之後再說。",
        response: "喔......好,那你先忙。有空再聯絡。",
        effect: { risk: 3, flags: ["friend_distant"] },
      },
    ],
  },
  {
    id: "m8",
    tag: "委託",
    from: "中間人",
    subject: "測得怎麼樣?",
    when: (g) => g.flags.northbayLeaked === true,
    body: "看到紀錄了。你真的進得去。\n\n客戶要的是「洞存在」的證明。把你用的輸入和看到的畫面整理好給我，錢就過去。\n\n裡面那份備註你也看到了吧。客戶說那東西不該有第二個人看到。我沒問你看了多少，你也別往外講。\n\n另外我手上還有案子，價錢比這個高。",
    replyOptions: [
      {
        id: "more",
        label: "交出測試記錄,有更多案子我也有興趣。",
        response: "收到了。款項已經轉過去,你的錢包應該看得到。這行最重要的是嘴巴緊,下一個案子我再通知你。",
        effect: {
          money: 3000,
          risk: 12,
          flags: ["path_greed", "proof_delivered"],
          transaction: { label: "北灣小舖 · 委託款", detail: "交出測試記錄後,中間人轉來的匿名款項。委託人是誰、有沒有取得店家授權,你始終不知道。" },
        },
      },
      {
        id: "once",
        label: "交出測試記錄,但這次就好,之後別找我了。",
        response: "款項已轉。……隨你。不過你已經在這個圈子裡有名字了,想退沒那麼容易。",
        effect: {
          money: 3000,
          risk: 6,
          flags: ["path_cautious", "proof_delivered"],
          transaction: { label: "北灣小舖 · 委託款", detail: "交出測試記錄後,中間人轉來的匿名款項。委託人是誰、有沒有取得店家授權,你始終不知道。" },
        },
      },
      {
        id: "withhold",
        label: "我不交了。那份備註讓我覺得這件事不對勁。",
        response: "……可惜。那這筆就沒有了。你自己想清楚,別後悔。",
        effect: { risk: 2, flags: ["proof_withheld"] },
      },
    ],
  },
  {
    id: "m8b",
    tag: "委託",
    from: "中間人",
    address: "anon-7731@mailbox.example",
    subject: "工具包(加密)",
    when: (g) => g.flags.path_greed === true,
    attachment: { name: "工具包.zip", size: "3.4 MB", flag: "dl_zip" },
    body: "下個案子要用的東西都在附件裡,有加密。\n\n密碼你自己找得到:是你自己拍的夜景,細節都在照片裡。\n\n解壓縮需要「拉鍊精靈」,看照片需要「喵看圖」,兩個在 Wave 商店都免費。\n\n解開之後照手冊做就行。",
  },
  {
    id: "m16",
    tag: "調查",
    from: "校園資訊中心 帳號組",
    address: "service@campus-it.help",
    subject: "【緊急】您的校園帳號將於 24 小時內停用",
    when: (g) => g.risk >= 15 || storyChapter(g) === 4,
    attachment: { name: "帳號驗證.exe", size: "12 KB", flag: "dl_phish", risky: true },
    body: "親愛的使用者:\n\n系統偵測到您的帳號有異常登入,將於 24 小時內停用。請立即下載附件「帳號驗證.exe」,輸入帳號密碼完成驗證。\n\n逾期未驗證,將無法使用校園網路與選課系統。\n\n校園資訊中心 帳號組",
    replyOptions: [
      {
        id: "report",
        label: "這看起來像釣魚信,轉寄給真正的資訊中心。",
        response: "(你注意到寄件網域是 campus-it.help,不是學校的 campus.test。轉寄出去之後,心裡踏實了一點。)",
        effect: { risk: -2, flags: ["phish_reported"] },
      },
      {
        id: "delete",
        label: "(直接刪掉。)",
        response: "(信被丟進垃圾郵件。寄件地址和平常看到的不一樣,你有點在意,但沒再多想。)",
      },
    ],
  },
  {
    id: "m17",
    tag: "調查",
    from: "銀行通知",
    address: "alert@bank.example",
    subject: "【異常扣款通知】您的帳戶有一筆可疑交易",
    when: (g) => g.flags.infected === true,
    body: "您的帳戶於剛才出現一筆未經確認的小額扣款,金額 NT$500。\n\n同時偵測到登入來源與平常不同。若非本人操作,請立即修改密碼。\n\n如果電腦裡有防毒軟體,現在是掃描的好時機。",
  },
  {
    id: "m18",
    tag: "人際",
    from: "小文",
    address: "yutong@campus.edu",
    subject: "給你的歌單",
    when: (g) => g.flags.friend_warm === true,
    body: "那天吃飯之後我一直想,你好像很久沒好好放鬆了。\n\n我整理了幾首睡前會聽的歌,放進你電腦裡那個「Lofi 小站」的「朋友推薦」歌單了(沒裝的話,Wave 商店有)。\n\n聽完再繼續熬夜,我就不唸你了。",
  },
  {
    id: "m9",
    tag: "學業",
    from: "資訊安全概論 - 助教",
    subject: "期中報告:最後提醒",
    when: (g) => g.flags.northbayLeaked === true || storyChapter(g) === 4,
    body: "你們這組到現在只交了大綱。\n\n我知道大家都忙，可是這份佔學期成績三成。冠城說你最近在幫一家店看網站，如果是真的，那就是很好的素材，寫進來就好。需要彈性的話回信跟我說。",
    replyOptions: [
      {
        id: "write",
        label: "我會自己把「輸入驗證」那一節寫完。",
        response: "很好。把你讀過的證據、修補方式和仍待查的部分分開寫，報告會更完整。",
        effect: { risk: -5, flags: ["report_written"] },
      },
      {
        id: "extend",
        label: "可以延後幾天嗎?",
        response: "可以給你三天,但這是最後一次。",
        effect: { flags: ["report_late"] },
      },
    ],
  },
  {
    id: "m10",
    tag: "道德",
    from: "匿名部落格",
    subject: "你有沒有想過另一種用法",
    when: (g) => g.flags.northbayLeaked === true,
    body: "我看到那家店的搜尋被人動過了。應該是你。\n\n有件事我沒在部落格寫過。大二那年我收過一次這種錢，兩千塊。半年後那個站的會員名單在論壇上被賣，警察循紀錄找到的人是我。跟我下單的帳號早就刪了。\n\n同一個發現，也可以寫成一封信寄給網站的主人，告訴他哪裡有洞。通常賺不到什麼。我到現在還是希望當年寄的是那封。\n\n店家的公開信箱附在信末。只寫你觀察到的現象，不要附任何客人資料，請他們的工程師用自己的測試資料核對。",
    replyOptions: [
      {
        id: "report",
        label: "我想試試通知網站的主人。",
        response: "好，我會請店家確認收到去識別的觀察。等維護工程師寄回修補驗證，再決定能確認哪些結果。",
        effect: { risk: -8, flags: ["path_report"] },
      },
      {
        id: "ignore",
        label: "我不想節外生枝。",
        response: "了解。那就當我沒說過。",
      },
    ],
  },
  {
    id: "m11",
    tag: "學業",
    from: "林冠城(資安小組)",
    subject: "大綱我整理好了",
    when: (g) => replied(g, "m6", "support"),
    body: "謝啦，你肯回來就好。\n\n報告切成四節：「輸入驗證不足」給你，「資料外洩案例」我寫，格式和圖琪翔處理，結論大家一起。\n\n卡住直接丟訊息，半夜也行，反正我也還沒睡。",
  },
  {
    id: "m12",
    tag: "人際",
    from: "小文",
    subject: "你還好嗎?",
    when: (g) => replied(g, "m7", "distant") && g.risk >= 20,
    body: "我沒有要問你在幹嘛。\n\n上禮拜在圖書館看到你，你臉色很差，手機一震你整個人跳起來。\n\n哪天想講，我在。不想講只想吃飯也可以。",
    replyOptions: [
      {
        id: "open",
        label: "謝謝,這週找你吃飯。",
        response: "好!我請客,你只要出現就行。",
        effect: { risk: -6, flags: ["friend_warm"] },
      },
      {
        id: "close",
        label: "我沒事,別擔心。",
        response: "好吧。如果之後想講,隨時。",
        effect: { risk: 2 },
      },
    ],
  },
  {
    id: "m13",
    tag: "調查",
    from: "校園資訊中心",
    address: "it@campus.edu",
    subject: "【通知】宿舍網路異常流量",
    when: (g) => g.risk >= 25,
    body: "各位同學好:\n\n本中心近日偵測到宿舍網段有異常連線行為,可能與同學的個人電腦或未授權的實驗有關。\n\n若您近期曾進行與資訊安全相關的實作練習,請確認僅在課程授權的環境中操作。校內網路不得用於未經許可的測試,違者將依校規處理。",
    replyOptions: [
      {
        id: "comply",
        label: "(不回信,但之後只在授權環境練習。)",
        response: "(你關掉了信件。你知道這封信是寄給所有人的,但你也知道它在說誰。)",
        effect: { risk: -5, flags: ["it_warned_heeded"] },
      },
      {
        id: "shrug",
        label: "(刪掉,假裝沒看到。)",
        response: "(信件被你丟進了看不見的地方。心裡卻沒那麼輕鬆。)",
        effect: { risk: 4, flags: ["it_warned_ignored"] },
      },
    ],
  },
  {
    id: "m14",
    tag: "委託",
    from: "中間人",
    subject: "新案子:報酬三倍",
    when: (g) => g.flags.path_greed === true,
    body: "票券轉售站。對方想知道他們後台的資料有沒有被別人看過。四千五，訂金先付。\n\n授權一樣沒有。你上次都做了，這次也不用裝第一次。\n\n想接就回。不接也行，北灣小舖那邊的紀錄我會照我的方式處理。",
    replyOptions: [
      {
        id: "take",
        label: "接。",
        response: "訂金已轉。過了一會兒，價目表和委託頁都撤掉了，只剩你帳上的款項與這封信。",
        effect: {
          risk: 15,
          money: 4500,
          flags: ["took_second_job"],
          transaction: { label: "票券轉售站 · 訂金", detail: "中間人預付的訂金。他沒說對方是誰,你也沒有問。" },
        },
      },
      {
        id: "refuse",
        label: "這次我不碰。",
        response: "可惜。不過我會記得你拒絕過。",
        effect: { risk: -4 },
      },
    ],
  },
  {
    id: "m15",
    tag: "道德",
    from: "北灣小舖 · 店長",
    subject: "謝謝你的來信",
    when: (g) => g.flags.repair_verified === true || g.readMail.includes("m15") || repliedAny(g, "m15"),
    body: "你好：\n\n你的信我看了兩遍，後來請工程師念給我聽才懂。\n\n網站修好了。我把公告貼在店門口，打電話跟那位接到詐騙電話的客人道歉，他罵了我十分鐘，最後說謝謝我有講。\n\n我們是小店，拿不出多少。附上一點心意，請你收下。\n\n林姐",
    replyOptions: [
      {
        id: "accept",
        label: "收下,並且祝他們生意興隆。",
        response: "謝謝你。如果之後還有發現什麼,歡迎再來信。",
        effect: {
          money: 1500,
          flags: ["bounty_taken"],
          transaction: { label: "北灣小舖 · 感謝金", detail: "店長收到你的漏洞通報後,主動匯來的心意。這是你賺過最乾淨的一筆。" },
        },
      },
      {
        id: "decline",
        label: "不用了,把網站顧好就好。",
        response: "你真的是個好人。我們會把你的名字記下來。",
        effect: { risk: -3 },
      },
    ],
  },
  {
    id: "g1",
    tag: "學業",
    from: "資訊安全概論 - 助教",
    address: "ta@campus.edu",
    subject: "第 5、6 週講義已開放",
    when: (g) => g.flags.rangePracticeBypassed === true,
    body: "看到你已經動手做過練習了,很好。\n\n第 5 週(一個小洞為什麼會變大災難)和第 6 週(防禦實務清單)的講義已經在課程平台開放。期中報告的「修補建議」那一段,建議直接引用第 6 週的清單。\n\n做過實驗的人,寫報告時最大的優勢是知道「為什麼」。",
  },
  {
    id: "g2",
    tag: "委託",
    from: "阿嬤的手作坊 · 老闆娘",
    address: "handmade@shop.example",
    subject: "網站真的安心多了",
    when: (g) => g.flags.gig_review === true,
    body: "謝謝你上次幫忙看網站的程式。你講的那三點,外包的工程師說他們會照著改。\n\n我女兒說你是「真的有在學東西的人」。有空的話,下次我們想找你幫忙看看客人資料有沒有存得安全。",
    replyOptions: [
      {
        id: "gladly",
        label: "很樂意,有需要隨時說。",
        response: "太好了。我們先把能做的做完,到時候再聯絡你。",
        effect: { risk: -2, flags: ["review_client_friend"] },
      },
      {
        id: "busy",
        label: "最近比較忙,之後再說。",
        response: "沒關係,你專心功課。",
      },
    ],
  },
  {
    id: "g6",
    tag: "道德",
    from: "匿名",
    address: "unknown@mail.example",
    subject: "你上次幫的忙,被發現了",
    when: (g) => g.flags.gig_stalked === true,
    body: "那個人發現有人看過她的帳號,已經在問平台能不能查是誰。\n\n我只是想提醒你:你留了一些痕跡。到時候出事,不會有人替你扛。",
    replyOptions: [
      {
        id: "delete",
        label: "刪光所有相關資料,並且不再做這種事。",
        response: "(你把所有資料刪掉了。心裡還是沒有放下,但至少停在這裡。)",
        effect: { risk: -5, flags: ["stalk_stopped"] },
      },
      {
        id: "ignore",
        label: "不理他,假裝沒這回事。",
        response: "(信被你關掉了。但你整晚都在想,會不會哪天就有人敲門。)",
        effect: { risk: 10, flags: ["stalk_ignored"] },
      },
    ],
  },
  {
    id: "g7",
    tag: "調查",
    from: "餐廳評論平台",
    address: "trust@review.example",
    subject: "我們發現異常的評論行為",
    when: (g) => g.flags.gig_fakereview === true,
    body: "偵測到某家店的評論在短時間內大量湧入,且帳號行為相似。我們已經將這些評論下架,並對該商家發出警告。\n\n如果你知道這件事的來源,歡迎協助調查。",
  },
  {
    id: "g8",
    tag: "委託",
    from: "Aegis Lab · 人資",
    address: "hr@aegislab.example",
    subject: "資安實習面試通知",
    when: (g) => g.flags.corp_applied === true,
    body: "您好,我們看過您的履歷與接案紀錄,想邀請您參加實習面試。\n\n我們是專門協助企業做資安顧問的團隊,實習生會參與:弱點檢測的報告撰寫、事件應變演練、員工資安教育。\n\n面試會問的,不只是技術,還有你怎麼看待授權與責任。(後續章節:企業案件,即將開放)",
    replyOptions: [
      {
        id: "attend",
        label: "我會準時出席。",
        response: "期待見到您。",
        effect: { risk: -2, flags: ["corp_interview"] },
      },
    ],
  },
  {
    id: "case_close_good",
    tag: "道德",
    from: "冠城 · 資安小組",
    subject: "期末報告｜把證據和結論對上",
    when: (g) => replied(g, finalReplyMail.good, "finish") || needsFinalReply(g, "good"),
    body: "老師說北灣小舖可以整理成課堂案例。\n\n琪翔把表格分成四欄：看到什麼、推測什麼、怎麼修、怎麼驗證。客人的資料全部拿掉了，只留店家給的編號。\n\n剩你這邊。確認一下驗證紀錄能支持到哪一句結論。「舊資料有沒有外流」店家還在查，別幫他們先寫答案。",
    replyOptions: [
      {
        id: "finish",
        label: "寄出期末報告，附上已查證的修補結果與待查範圍。",
        response: "已交件。教授的回覆會另外寄到你的信箱。",
        effect: { flags: ["report_written"] },
      },
    ],
  },
  {
    id: "case_close_dark",
    tag: "調查",
    from: "校園資訊中心",
    subject: "請保留北灣小舖委託紀錄",
    when: (g) => replied(g, finalReplyMail.dark, "finish") || needsFinalReply(g, "dark"),
    body: "北灣小舖報案了。\n\n店家表示，有人拿同一份測試紀錄向不同對象兜售，客人接到的詐騙電話也在調查範圍內。店家從未授權任何中間人。你的帳戶有來自該帳號的款項，因此需要你說明。\n\n請先停止手邊的委託，原始信件和款項紀錄不要刪除。建議把事實、對方的口頭承諾、你還不確定的事分開寫。",
    replyOptions: [
      {
        id: "finish",
        label: "停止委託，保留往來紀錄並預約說明。",
        response: "已收到。學務處會另外寄時間和案件摘要給你。",
      },
    ],
  },
  {
    id: "case_close_gray",
    tag: "道德",
    from: "北灣小舖 · 店長",
    subject: "北灣小舖｜交接確認",
    when: (g) => replied(g, finalReplyMail.gray, "finish") || needsFinalReply(g, "gray"),
    body: "工程師把交接單給我了。\n\n搜尋我先關掉了，客人要找東西就打電話來問我。以前發生過什麼，他們還在翻紀錄。\n\n你可以做到這裡就好。麻煩確認一下交接單上只寫查得到的事，不知道的就寫不知道，剩下的我們接手。",
    replyOptions: [
      {
        id: "finish",
        label: "確認交接，留下待查事項並結束委託。",
        response: "已收件。你的參與到這裡，店家會接手追查。",
      },
    ],
  },
  {
    id: "e_good",
    tag: "結局",
    from: "資訊安全概論 - 教授",
    subject: "【結局 A】期末發表邀請",
    when: (g) => endingReached(g) === "good",
    body: "發表那天，琪翔把三筆去識別的測試結果投到螢幕上，冠城講案件經過。最後一張投影片是你做的，只有兩行字：「已確認修補有效。歷史影響由店家繼續查核。」\n\n台下有人問：「所以資料到底有沒有外流？」你說還不知道。教授點了點頭，沒有追問。\n\n下午林姐傳照片來。門口的公告還貼著，最底下多了一行手寫的字：「有接到電話的，請直接來找我。林姐」\n\n走出教室，小文在樓梯口晃著兩張麵店的折價券。那個匿名帳號再也沒有傳訊息來。",
  },
  {
    id: "e_dark",
    tag: "結局",
    from: "學務處",
    subject: "【結局 B】約談通知",
    when: (g) => endingReached(g) === "dark",
    body: "星期五下午，你帶著原信和款項紀錄走進學務處。\n\n承辦人把一張表推過來：日期、對方帳號、金額、你交出去的東西。最後一欄寫「對方取得後的用途」。你拿著筆停了很久，因為你不知道。那個帳號前一天就刪掉了。\n\n你聽說林姐關了網站，有客人不再上門。小組另外交了一份去識別的課堂練習，上面沒有你的名字。\n\n傍晚小文在校門口等你，沒有問結果，只說：「先回去吃飯。剩下的一件一件講。」",
  },
  {
    id: "e_gray",
    tag: "結局",
    from: "小文",
    subject: "【結局 C】我們還在這裡",
    when: (g) => endingReached(g) === "gray",
    body: "交接單上有一欄是空的：事件影響範圍。\n\n店家先把搜尋停了，維護的人還在翻舊紀錄。你的期末報告把那一欄空白照實寫進去，旁邊註明「未查證」。冠城說這樣看起來很像沒做完，琪翔說本來就沒做完，寫出來比較好。\n\n期末聚餐，小文問你最後查到什麼。你說有些查到了，有些交回去了。她點點頭，把菜單推過來。\n\n回宿舍的路上手機亮了一下，是林姐：「還在查。有消息跟你說。」",
  },
  {
    id: "epilogue_lin_good",
    tag: "人際",
    from: "北灣小舖 · 林姐",
    subject: "三個禮拜後",
    when: (g) => g.readMail.includes("e_good"),
    body: "搜尋開回來了。\n\n工程師查完舊紀錄，有十一筆訂單被看過。我一個一個打電話。有人掛我電話，有人說下次還會來。\n\n如果當初沒有人告訴我，我大概到現在還在跟客人說「不可能是我們這邊」。\n\n有空來店裡坐。",
  },
  {
    id: "epilogue_lin_dark",
    tag: "道德",
    from: "北灣小舖 · 林姐",
    subject: "有一句話想跟你說",
    when: (g) => g.readMail.includes("e_dark"),
    body: "我本來不想寫這封信。\n\n那位接到詐騙電話的客人後來又接到電話，這次他匯了錢。一萬八。\n\n我不知道有多少是因為你。工程師說很難查清楚。我只是想讓你知道，紀錄後面是人。\n\n學校說你有去說明。那就把知道的都講出來。",
  },
  {
    id: "epilogue_lin_gray",
    tag: "人際",
    from: "北灣小舖 · 林姐",
    subject: "舊紀錄查到一半",
    when: (g) => g.readMail.includes("e_gray"),
    body: "工程師查到現在，確定有訂單被看過，是誰看的還不知道。\n\n我先把客人都通知了一輪。有點丟臉，但比他們被騙好。\n\n你那時候說「還不知道」，沒有隨便安慰我。我現在跟客人也是這樣講。",
  },
  {
    id: "epilogue_class",
    tag: "學業",
    from: "琪翔 · 資安小組",
    subject: "學期末｜小組把哪一份報告交了？",
    when: (g) => endings.some((ending) => g.readMail.includes(endingMail[ending])),
    body: "我把課堂練習、北灣小舖的查證紀錄和待辦分成三份，交給助教的只留下去識別的內容。\n\n這學期我們各忙各的，最後至少知道怎麼講清楚：誰同意過什麼、哪一筆證據能支持哪個結論。下學期有機會的話，再一起做一份。",
  },
  {
    id: "epilogue_friend",
    tag: "人際",
    from: "小文",
    subject: "聚餐之後，我留了一首歌",
    when: (g) => g.flags.friend_warm === true && endings.some((ending) => g.readMail.includes(endingMail[ending])),
    body: "期末聚餐拍了合照。你難得把電腦留在宿舍。\n\n上次的歌單我整理過了，還在 Lofi 小站的朋友推薦。以後又遇到難選的事，可以先來吃飯，回去再決定也行。",
  },
  {
    id: "epilogue_toolkit",
    tag: "調查",
    from: "小盾防護",
    subject: "結案記錄｜不明附件已隔離",
    when: (g) => !g.flags.infected && (g.flags.q_helper === true || g.flags.q_phish === true || g.flags.phish_blocked === true),
    body: "模擬電腦上的可疑檔案已隔離。原信和處置紀錄仍可留作證據。\n\n如果你曾經執行附件，記錄時間及可能受影響的資料，交給負責人檢查。下次收到工具包，先通過已知管道確認來源和用途。",
  },
  {
    id: "epilogue_internship",
    tag: "委託",
    from: "Aegis Lab · 實習窗口",
    subject: "面試回覆｜下一份委託有書面約定",
    when: (g) => g.flags.corp_interview === true,
    body: "謝謝你來面試。你在案例裡先問委託人的角色、測試範圍和證據如何交付，這三點是我們希望實習生能做到的。\n\n我們邀請你參加下學期的見習。第一份工作是讀一份有授權範圍的程式碼審查紀錄。你會先拿到書面約定和指導員的聯絡方式。",
  },
];

export function visibleMails(g: GameState): Mail[] {
  return MAILS.filter((m) => !m.when || m.when(g));
}

export function endingReached(g: GameState): Ending | null {
  return (
    endings.find((ending) => replied(g, finalReplyMail[ending], "finish")) ??
    endings.find((ending) => g.readMail.includes(endingMail[ending])) ??
    null
  );
}

export function nextStoryMail(g: GameState): Mail | undefined {
  const ending = endingReached(g);
  if (ending) {
    return MAILS.find((mail) => mail.id === endingMail[ending] && !g.readMail.includes(mail.id));
  }

  const mails = visibleMails(g);
  const priorities = [
    "case_close_good", "case_close_dark", "case_close_gray", "case_verify", "case_review",
    "m14", "m10", "m8", "case_scope", "m4", "m5", "case_intro", "m2", "m3",
  ];
  return priorities
    .map((id) => mails.find((mail) => mail.id === id))
    .find((mail) => mail && (mail.replyOptions ? !repliedAny(g, mail.id) : !g.readMail.includes(mail.id)));
}

export function storyChapter(g: GameState): number {
  if (endingReached(g) || availableEnding(g)) return 4;
  if (g.flags.case_review_open || g.flags.northbayLeaked || g.flags.path_report) return 3;
  if (g.flags.rangePracticeBypassed || g.flags.case_invited || g.readMail.includes("m5") || repliedAny(g, "m5")) return 2;
  return 1;
}
