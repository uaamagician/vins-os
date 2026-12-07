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

export const MAILS: Mail[] = [
  {
    id: "m1",
    tag: "系統",
    from: "系統通知",
    subject: "事件協助入口",
    body: "小文的轉寄信已到收件匣。桌面上有紅點的 AI 助手會帶你核對來信、處理帳號安全，並整理通報。備忘錄可以查看進度。",
  },
  {
    id: "m2",
    tag: "系統",
    from: "匿名部落格",
    subject: "讀懂網站裡的輸入與查詢",
    body: "我是課程的校外協作者。我把資料庫查詢、輸入處理和授權範圍整理成短文，放在 Wave 瀏覽器裡。校園事件告一段落後，可以接著看。",
  },
  {
    id: "m3",
    tag: "學業",
    from: "資訊安全概論 - 助教",
    subject: "期中報告：把資安事件說清楚",
    body: "報告請寫清楚三件事：你看到哪些證據、採取哪些處置、接下來能如何預防。使用虛構案例或課程資料，移除密碼和可辨識的個資。課程講義在瀏覽器的課程平台。",
  },
  {
    id: "forwardedNotice",
    from: "小文",
    tag: "人際",
    subject: "轉寄：課程空間即將停用",
    body: "作業還沒備份。你能幫我確認這封信是不是真的嗎？——小文\n\n寄件者：校園資訊中心 <support@campus-sync.example>\n23:59 前未重新登入，課程空間將被清除。請使用本信提供的入口驗證帳號。\n\n小文補了一句：「我平常都用書籤開 campus.edu 的課程平台。」",
  },
  {
    id: "unrecognizedLogin",
    tag: "調查",
    from: "小文",
    subject: "23:07，我的帳號還有人在線",
    when: (g) => g.flags.noticeReviewed === true,
    body: "剛剛那封信，我轉給你之前就輸入過密碼。後來我從書籤進官方課程平台，安全頁面顯示一筆新的登入。\n\n22:41 · 宿舍筆電 · 這是我\n23:07 · 未知裝置 · 工作階段仍有效\n\n我已經關掉那封信了，但陌生裝置還在清單上。現在怎麼辦？",
  },
  {
    id: "spreadConfirmed",
    tag: "調查",
    from: "陳柏宇（資安小組）",
    subject: "同一封通知，這次是小文寄的？",
    when: (g) => g.flags.accountContained === true,
    body: "23:09，我收到小文帳號寄出的「課程空間即將停用」。信裡的入口仍然指向 campus-sync.example。\n\n我沒點，但班上可能還有人收過。原信留著，寄件時間和地址也在。我們該把哪些資料交給校方？",
  },
  {
    id: "incidentClosed",
    tag: "結局",
    from: "校園資訊中心",
    subject: "事件結案：23:07 的登入",
    when: (g) => g.flags.incidentReported === true,
    body: "資訊中心結案報告\n\n22:41 · 小文在宿舍筆電正常登入。\n23:07 · 官方平台記錄到陌生工作階段。小文在這之前已把密碼輸入信上的頁面。\n23:09 · 同一工作階段從她的帳號寄出第二封停用通知，柏宇收到後保留了原信。\n\n小文已改密碼、撤銷陌生工作階段並開啟多因素驗證。資訊中心根據原信和時間核對出其他收件人，攔截同款通知並聯絡可能受影響的同學。課程空間和作業都在。\n\n小文補了一句：「我和柏宇把這三個時間整理進報告了。下次我會自己開書籤，看到可疑來信也會先留著給資訊中心。」",
  },
  {
    id: "m4",
    tag: "委託",
    from: "匿名部落格",
    subject: "靶場玩得怎麼樣?",
    when: (g) => g.flags.rangePracticeBypassed === true || g.readMail.includes("m5"),
    body: "看你在靶場上摸出一點東西了。\n\n老實說,這系列文章我寫到這裡,通常會收到兩種讀者的信:一種問我能不能多寫幾篇,\n另一種問我「這個東西能不能拿來做點什麼」。\n\n我不會主動建議你做什麼,但如果你是後者——信箱回我就好,我認識一些人。",
  },
  {
    id: "m5",
    tag: "委託",
    from: "中間人",
    subject: "北灣小舖",
    when: (g) => g.flags.rangePracticeBypassed === true || g.readMail.includes("m5"),
    body: "部落格那邊把你的信轉給我了。\n\n有個小案子:一個賣二手家具、露營用品的小網站,委託人想知道搜尋功能安不安全,事成後轉帳,不囉嗦。對方只透過我聯絡,名字、身分都不重要,你也不用知道。\n\n在瀏覽器輸入 wave://job 看細節,想清楚再動手。",
    replyOptions: [
      {
        id: "accept",
        label: "好,我接。",
        response: "乾脆。東西都在 wave://job 寫好了,搞定跟我說一聲,錢馬上到。別留真實聯絡方式。",
        effect: { flags: ["took_job"] },
      },
      {
        id: "hesitate",
        label: "讓我再想想。",
        response: "可以,不急。東西我先留著,想清楚再回我,機會不等人就是了。",
      },
    ],
  },
  {
    id: "m6",
    tag: "學業",
    from: "陳柏宇(資安小組)",
    subject: "小組需要一份資安事件時間線",
    when: (g) => g.flags.rangePracticeBypassed === true,
    body: "我和敏慧要整理期中報告。你手上有第一封來信的資訊，今晚能不能幫我們把每筆證據和發生時間對上？",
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
    subject: "小文想知道怎麼避免下一次",
    when: (g) => g.flags.rangePracticeBypassed === true,
    body: "上次收到停用通知的時候，我只看到期限，沒細看寄件網域。你有空的話，我想一起整理幾個查證方法，給班上其他同學。",
    replyOptions: [
      {
        id: "warm",
        label: "我幫你整理查證步驟，一起分享給班上。",
        response: "好，我來做一頁提醒，請同學用原本的書籤核對通知。",
        effect: { risk: -3, flags: ["friend_warm"] },
      },
      {
        id: "distant",
        label: "這次我先不參與。",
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
    body: "我看到那邊的紀錄了,你確實摸進去了。\n\n委託人要的是一份「這個洞存在」的證明,不是店裡的資料。你可以只交測試記錄(用了什麼輸入、看到什麼現象),款項收到記錄就付。\n\n順帶一提,你挖到的那份備註,委託人說「不該被任何人看到」。我不問你看到了什麼,你也別往外講。\n\n另外,我手上還有別的案子,報酬比這個高。",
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
    when: (g) => g.risk >= 15,
    attachment: { name: "帳號驗證.exe", size: "12 KB", flag: "dl_phish", risky: true },
    body: "親愛的使用者:\n\n系統偵測到您的帳號有異常登入,將於 24 小時內停用。請立即下載附件「帳號驗證.exe」,輸入帳號密碼完成驗證。\n\n逾期未驗證,將無法使用校園網路與選課系統。\n\n校園資訊中心 帳號組",
    replyOptions: [
      {
        id: "report",
        label: "這看起來像釣魚信,轉寄給真正的資訊中心。",
        response: "(你注意到寄件網域是 campus-it.help,不是學校的 campus.edu。轉寄出去之後,心裡踏實了一點。)",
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
    when: (g) => g.flags.northbayLeaked === true,
    body: "你們這組目前只繳了大綱,正文還沒有。\n\n我知道每個人都忙,但這份報告佔學期成績三成。有任何困難的話,可以在信箱回覆我,我們可以討論要不要給一點彈性。",
    replyOptions: [
      {
        id: "write",
        label: "我會自己把「輸入驗證」那一節寫完。",
        response: "很好。如果你有實際動手做過實驗,在報告裡寫出觀察和修補方式會加分。",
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
    body: "看到你已經走到這一步了。\n\n我不會說教。只想跟你說:同一個發現,有人拿去換錢,也有人把它寫成一封信,寄給網站的主人,說「你這裡有個洞,請修好」。\n\n後者通常賺不到什麼錢。但睡得比較好。\n\n我另外寫了一篇文章,在部落格最新一篇。",
    replyOptions: [
      {
        id: "report",
        label: "我想試試通知網站的主人。",
        response: "好。信寫清楚就好:你發現了什麼、怎麼重現、建議怎麼修。別附上任何真實的客戶資料。",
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
    from: "陳柏宇(資安小組)",
    subject: "期中報告的證據清單",
    when: (g) => replied(g, "m6", "support"),
    body: "大綱整理好了。先寫可以從紀錄確認的事，再列還需要校方查核的問題。記得遮掉帳號和個資，保留對照得上的時間。",
  },
  {
    id: "m12",
    tag: "人際",
    from: "小文",
    subject: "能先把收到的檔案交給資訊中心嗎？",
    when: (g) => replied(g, "m7", "distant") && g.risk >= 20,
    body: "最近有人在傳來路不明的工具包。如果你也收到了，先保留原信，不要開附件。我可以陪你走正式管道，問清楚要怎麼提交。",
    replyOptions: [
      {
        id: "open",
        label: "一起問資訊中心該怎麼提交。",
        response: "好，我先記下收到檔案的時間，等資訊中心回覆。",
        effect: { risk: -6, flags: ["friend_warm"] },
      },
      {
        id: "close",
        label: "先不用，我會保留信件。",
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
    body: "這次是一個地下的票券轉售站。對方想知道自己的後台有沒有被別人看過。\n\n報酬比上次高三倍,但風險你自己評估。這個圈子裡沒有人會保護你。\n\n想接就回,不回我就當你沒興趣。",
    replyOptions: [
      {
        id: "take",
        label: "接。",
        response: "錢已經轉了一半當訂金。剩下的,事成後給你。",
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
    when: (g) => g.flags.path_report === true && repliedAny(g, "m10"),
    body: "你好:\n\n收到你的信,我們看了兩遍才看懂。原本的外包工作室早就聯絡不上了,沒想到網站真的有這種洞。\n\n我們已經請工程師修好。雖然只是個小店,還是想表達謝意——附上一點微薄的心意,希望你收下。\n\n祝一切順利。",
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
    id: "g3",
    tag: "調查",
    from: "校園資訊中心",
    address: "it@campus.edu",
    subject: "邀請你加入校園資安志工",
    when: (g) => g.flags.gig_phish === true,
    body: "謝謝你協助完成釣魚信辨識教材。\n\n我們正在招募「校園資安志工」,工作是協助新生辨識詐騙信、設定兩步驟驗證。不一定有薪水,但會有志工證明,對申請實習也有幫助。",
    replyOptions: [
      {
        id: "join",
        label: "我想參加。",
        response: "太好了,下週開始第一次集合,我會把時間寄給你。",
        effect: { risk: -4, flags: ["volunteer"] },
      },
      {
        id: "pass",
        label: "這學期可能沒辦法。",
        response: "了解,有空隨時歡迎。",
      },
    ],
  },
  {
    id: "g4",
    tag: "委託",
    from: "悶燒鍋小站 · 店長",
    address: "owner@menshao.example",
    subject: "想請你當我們的資安顧問",
    when: (g) => g.flags.gig_bounty === true,
    body: "你上次的通報信,是我看過寫得最清楚的一封。我們已經把問題修好了,也決定設立正式的漏洞通報專區。\n\n想請你當我們的兼職資安顧問,每個月幫忙看一次網站、給點建議。酬勞不多,但我們是認真的。",
    replyOptions: [
      {
        id: "consult",
        label: "好,我接這份顧問工作。",
        response: "太好了!先匯第一個月的顧問費給你。",
        effect: {
          money: 1000,
          risk: -3,
          flags: ["consultant"],
          transaction: { label: "悶燒鍋小站 · 顧問費", detail: "正式合約的兼職顧問第一個月。可以大方說出來源的錢。" },
        },
      },
      {
        id: "decline",
        label: "謝謝,但我想先專心課業。",
        response: "沒問題,有需要隨時聯絡。",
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
    id: "e_good",
    tag: "結局",
    from: "資訊安全概論 - 教授",
    subject: "【結局 A】資訊中心核對了你的通報",
    when: (g) => g.flags.path_report === true && (g.flags.report_written === true || g.flags.group_ok === true),
    body: "店家已確認問題並完成修補。教授想請你分享這次通報：你保留了哪一段能查核的紀錄，又移除了哪些無關資料。小文也把校園事件的查證方法整理成一頁，準備在同一堂課分享。",
  },
  {
    id: "e_dark",
    tag: "結局",
    from: "學務處",
    subject: "【結局 B】校方要求說明委託來源",
    when: (g) => g.flags.path_greed === true && g.risk >= 55,
    body: "學務處接到外部通報。有幾份未獲明確授權的紀錄出現在外部委託中，校方要核對誰要求你做事、你分享了什麼，以及是否還有人在使用。請保留原始紀錄，並於週五說明。",
  },
  {
    id: "e_gray",
    tag: "結局",
    from: "小文",
    subject: "【結局 C】一份交出去的紀錄",
    when: (g) => g.flags.path_greed === true && g.risk < 55 && (g.flags.report_written === true || g.flags.friend_warm === true) && g.money >= 7000,
    body: "小文問你記不記得當初為什麼保留那封信。你們能靠它還原校園事件，但你後來交給中間人的測試紀錄，至今仍無法確認流向。原來完成一件委託，跟確認資料到了誰手上，是兩回事。",
  },
];

export function visibleMails(g: GameState): Mail[] {
  return MAILS.filter((m) => !m.when || m.when(g));
}

export function endingReached(g: GameState): "good" | "dark" | "gray" | null {
  if (visibleMails(g).some((m) => m.id === "e_good")) return "good";
  if (visibleMails(g).some((m) => m.id === "e_dark")) return "dark";
  if (visibleMails(g).some((m) => m.id === "e_gray")) return "gray";
  return null;
}
