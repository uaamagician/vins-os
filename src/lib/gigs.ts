import type { GameState } from "./types";

export type GigCategory = "審查" | "教學" | "代辦" | "徵才";

export interface QuizOption {
  text: string;
  correct?: boolean;
  explain: string;
}

export interface QuizQuestion {
  q: string;
  code?: string;
  options: QuizOption[];
}

interface GigBase {
  id: string;
  title: string;
  client: string;
  category: GigCategory;
  reward: number;
  risk: number; // applied when the gig is completed
  desc: string;
  when?: (g: GameState) => boolean;
  lock?: string; // shown while the gig is not available
}

export interface QuizGig extends GigBase {
  kind: "quiz";
  questions: QuizQuestion[];
  pass: number; // correct answers needed
}

export interface ChoiceGig extends GigBase {
  kind: "choice";
  acceptLabel: string;
  declineLabel: string;
  acceptText: string;
  declineText: string;
  declineRisk: number;
  flag?: string; // set when accepted
  declineFlag?: string;
}

export type Gig = QuizGig | ChoiceGig;

export const gigDoneFlag = (id: string) => `gig_${id}`;

export const GIGS: Gig[] = [
  {
    id: "review",
    kind: "quiz",
    category: "審查",
    title: "幫小店檢查網站程式碼",
    client: "阿嬤的手作坊",
    reward: 800,
    risk: -2,
    pass: 2,
    desc: "手作坊的會員網站是外包做的,老闆娘想請你看看有沒有明顯的設計問題。這是一份程式碼審查(code review)的小工作。",
    questions: [
      {
        q: "會員登入的查詢有兩種寫法,哪一種比較安全?",
        code: `A: db.query("SELECT * FROM members WHERE name = '" + name + "'")\nB: db.query("SELECT * FROM members WHERE name = ?", [name])`,
        options: [
          { text: "A:直接把輸入接進查詢,最直覺", explain: "把使用者輸入跟指令混在同一個字串裡,輸入就有機會改變查詢的意思。這正是輸入驗證類漏洞的根源。" },
          { text: "B:參數化查詢,輸入只會被當成資料", correct: true, explain: "正確。參數化查詢把「指令」和「資料」分開傳給資料庫,輸入不論長什麼樣子,都不會被當成指令執行。" },
          { text: "兩種一樣,資料庫會自己處理", explain: "資料庫不知道哪一段是你本來想要的,哪一段是別人塞進來的。處理這件事是開發者的責任。" },
        ],
      },
      {
        q: "登入失敗時,網站應該顯示什麼?",
        options: [
          { text: "完整的資料庫錯誤訊息,方便除錯", explain: "完整錯誤訊息會洩漏資料表與欄位結構,等於幫攻擊者畫地圖。除錯資訊應該只寫進內部日誌。" },
          { text: "統一顯示「帳號或密碼錯誤」,細節只寫進內部日誌", correct: true, explain: "正確。對外訊息越模糊越好,對內紀錄越詳細越好。" },
          { text: "告訴使用者是帳號錯還是密碼錯", explain: "這會讓人可以逐一確認哪些帳號存在,稱為帳號枚舉。" },
        ],
      },
      {
        q: "網站連資料庫時,應該用什麼帳號?",
        options: [
          { text: "最高權限的管理者帳號,比較不會遇到權限問題", explain: "一旦網站出事,攻擊者就繼承了最高權限。這違反最小權限原則。" },
          { text: "只有必要權限的專用帳號", correct: true, explain: "正確。網站只需要讀寫特定幾張表,就只給它這些權限。就算出問題,損害範圍也有限。" },
          { text: "借同事的帳號先用", explain: "共用帳號會讓日誌查不出是誰做的,出事時無法追責。" },
        ],
      },
    ],
  },
  {
    id: "logs",
    kind: "quiz",
    category: "審查",
    title: "夜間日誌判讀",
    client: "校內社團聯合會",
    reward: 600,
    risk: -2,
    pass: 2,
    desc: "社聯的網站凌晨出現一堆登入紀錄,他們看不懂。請你當一次防守方(藍隊),判斷哪些是需要處理的異常。",
    questions: [
      {
        q: "下面這段日誌,哪一件事最值得注意?",
        code: `02:11:03 login fail user=amy   ip=10.0.0.21\n02:11:09 login ok   user=amy   ip=10.0.0.21\n03:40:12 login fail user=root  ip=203.0.113.9\n03:40:12 login fail user=admin ip=203.0.113.9\n03:40:13 login fail user=test  ip=203.0.113.9`,
        options: [
          { text: "amy 輸錯一次後成功登入", explain: "這是很常見的正常情況,人本來就會打錯。" },
          { text: "同一個外部 IP 在一秒內嘗試多個常見帳號", correct: true, explain: "正確。這是自動化的猜測行為。對策:登入失敗次數限制、暫時封鎖、啟用兩步驟驗證。" },
          { text: "凌晨三點有人登入", explain: "時間本身不一定有問題,要看是誰、從哪裡、做了什麼。" },
        ],
      },
      {
        q: "某位幹部的帳號,平常都從台北登入。今晚 3 分鐘內,從兩個相隔很遠的國家都登入成功。你判斷?",
        options: [
          { text: "他可能在搭飛機,不用管", explain: "3 分鐘內不可能跨國移動。這稱為「不可能的旅行」,通常代表帳號被盜用。" },
          { text: "帳號很可能已被盜用,應該通知本人並強制重設密碼", correct: true, explain: "正確。先止血(登出所有裝置、重設密碼),再調查原因。" },
          { text: "把日誌刪掉避免混淆", explain: "日誌是調查的證據,不能刪除。" },
        ],
      },
      {
        q: "一個一般帳號平常每天下載 2 到 5 份報表,今天 2 小時下載了 4,000 份。第一步該做什麼?",
        options: [
          { text: "先暫停該帳號,通知帳號持有人與負責人", correct: true, explain: "正確。異常大量下載常見於資料外洩。先暫停可疑行為,同時保留日誌作為證據。" },
          { text: "不處理,等明天再看", explain: "資料可能正在被帶走,拖延會擴大損害。" },
          { text: "直接把他的帳號永久刪除", explain: "刪除會讓證據消失,也可能誤傷正常使用者。應先暫停、調查,再決定處置。" },
        ],
      },
    ],
  },
  {
    id: "phish",
    kind: "quiz",
    category: "教學",
    title: "校園釣魚信辨識",
    client: "校園資訊中心",
    reward: 500,
    risk: -3,
    pass: 3,
    desc: "資訊中心要做一份「釣魚信辨識」教材,請你看四封信,判斷哪些是真的、哪些是釣魚。",
    questions: [
      {
        q: "寄件人:it@campus.edu\n主旨:週六凌晨系統維護通知\n內容:維護期間選課系統暫停,不需要任何操作。",
        options: [
          { text: "正常通知", correct: true, explain: "網域是學校的 campus.edu,內容只是通知,沒有要求你點連結或提供資料。" },
          { text: "釣魚信", explain: "沒有可疑之處。不是所有信都是陷阱,但也要檢查寄件網域跟內容。" },
        ],
      },
      {
        q: "寄件人:service@campus-it.help\n主旨:【緊急】帳號將於 24 小時內停用\n內容:請下載附件並輸入帳號密碼驗證。",
        options: [
          { text: "正常通知", explain: "網域是 campus-it.help,不是學校的。再加上製造急迫感、要求下載附件,是典型釣魚手法。" },
          { text: "釣魚信", correct: true, explain: "正確。看網域、看有沒有製造急迫感、看要求你做什麼。三個線索都指向釣魚。" },
        ],
      },
      {
        q: "寄件人:某位「系主任」,使用免費信箱\n主旨:急,幫我買禮物卡\n內容:我在開會,不方便講電話,買好把序號拍給我。",
        options: [
          { text: "正常的請託", explain: "真正的主管不會用免費信箱要求你買禮物卡。這是常見的商務詐騙。" },
          { text: "釣魚信", correct: true, explain: "正確。冒充主管、急迫、要求付款或禮物卡序號,是很典型的詐騙。收到後應該用電話或其他已知管道向本人確認。" },
        ],
      },
      {
        q: "寄件人:lib@campus.edu\n主旨:你借的書三天後到期\n內容:可至圖書館官網登入續借(連結指向 library.campus.edu)。",
        options: [
          { text: "正常通知", correct: true, explain: "寄件網域和連結網域都是學校的。保險一點,也可以自己打開圖書館網站,不點信裡的連結。" },
          { text: "釣魚信", explain: "沒有可疑之處。但養成「自己開網站,不點信裡連結」的習慣更安全。" },
        ],
      },
    ],
  },
  {
    id: "password",
    kind: "quiz",
    category: "教學",
    title: "密碼健檢",
    client: "學生會",
    reward: 400,
    risk: -1,
    pass: 2,
    desc: "學生會要辦一場「密碼健檢週」,請你出三題,看你自己會不會答。",
    questions: [
      {
        q: "下面哪一個密碼最強?",
        options: [
          { text: "P@ssw0rd!", explain: "把字母換成符號是最常見的套路,字典裡早就有了。" },
          { text: "20010514", explain: "生日、手機號碼這類個人資訊很容易被猜到。" },
          { text: "correct-horse-battery-staple-91", correct: true, explain: "正確。長度才是關鍵,由幾個不相關的字組成的長密碼,既好記又難猜。" },
        ],
      },
      {
        q: "同一組密碼用在很多網站,最大的風險是?",
        options: [
          { text: "容易忘記", explain: "這是麻煩,不是最大的風險。" },
          { text: "只要其中一個網站外洩,其他帳號也跟著淪陷", correct: true, explain: "正確。外洩的密碼會被拿去嘗試其他網站,稱為撞庫。建議用密碼管理器,每個網站用不同密碼。" },
          { text: "網站會鎖你的帳號", explain: "與重複使用密碼沒有直接關係。" },
        ],
      },
      {
        q: "啟用「兩步驟驗證」之後,即使密碼被偷,為什麼壞人通常還是進不去?",
        options: [
          { text: "因為密碼會自動變長", explain: "兩步驟驗證不會改變密碼。" },
          { text: "因為登入還需要你手上的第二樣東西,例如手機驗證碼", correct: true, explain: "正確。知道密碼只是其中一關,還需要你擁有的東西才能通過。" },
          { text: "因為網站會偷偷換掉密碼", explain: "不會。" },
        ],
      },
    ],
  },
  {
    id: "bounty",
    kind: "quiz",
    category: "審查",
    title: "漏洞通報獎金:寫一封好的通報信",
    client: "悶燒鍋小站(小型餐飲網站)",
    reward: 1500,
    risk: -5,
    pass: 3,
    when: (g) => g.flags.rangePracticeBypassed === true,
    lock: "需要先完成基礎訓練",
    desc: "一家小店有「漏洞通報獎勵」,但他們對通報信的品質很挑剔。請你示範一次負責任的通報。",
    questions: [
      {
        q: "你在這家店的網站發現一個問題,下面哪一封通報信最適當?",
        options: [
          { text: "「你們網站很爛,我已經進去看過了。給我一筆錢,我就告訴你怎麼修。」", explain: "這是勒索,不是通報,可能構成犯罪。" },
          { text: "「我在搜尋功能發現輸入處理不完整,可能影響資料機密性。重現步驟如下(不含任何真實資料)。建議改用參數化查詢。如需協助,我很樂意說明。」", correct: true, explain: "正確。說明在哪裡、什麼影響、怎麼重現、怎麼修,而且沒有附上任何真實的使用者資料。" },
          { text: "「我先把它貼到論壇,讓大家一起討論。」", explain: "在對方還沒修好之前公開,會讓更多人有機會利用這個問題。" },
        ],
      },
      {
        q: "在決定通報之前,下面哪個做法是對的?",
        options: [
          { text: "只在被允許的範圍內確認問題存在,看到敏感資料就立刻停下來,不下載、不保存", correct: true, explain: "正確。目標是證明問題存在,不是取得資料。" },
          { text: "把資料庫裡的客戶資料都備份下來當證據", explain: "取得真實個資本身就是問題,而且你得負責保管。" },
          { text: "多試幾個其他網站,看看有沒有一樣的問題", explain: "沒有授權就測試別人的系統,即使動機良好,也可能違法。" },
        ],
      },
      {
        q: "通報之後一週,對方都沒回應。你應該?",
        options: [
          { text: "立刻公開細節,逼他們修", explain: "公開細節會把風險直接轉嫁給使用者。" },
          { text: "禮貌地再聯絡一次,給一個合理的期限;必要時請協調單位協助", correct: true, explain: "正確。保持耐心與記錄,通常小團隊只是沒看到信。" },
          { text: "自己動手去把問題修掉", explain: "擅自修改別人的系統,同樣是未經授權。" },
        ],
      },
    ],
  },
  {
    id: "ir",
    kind: "quiz",
    category: "審查",
    title: "事件應變:帳號被盜之後",
    client: "同學小葵",
    reward: 900,
    risk: -2,
    pass: 2,
    when: (g) => g.flags.rangePracticeBypassed === true,
    lock: "需要先完成基礎訓練",
    desc: "小葵說她的社群帳號好像被人登入了,慌得不知道怎麼辦。請你一步一步帶她處理。",
    questions: [
      {
        q: "發現帳號可能被盜,第一步是?",
        options: [
          { text: "用自己信任的裝置改密碼,並登出所有裝置", correct: true, explain: "正確。先把對方趕出去,再處理其他事情。" },
          { text: "先把手機重置", explain: "太早重置會讓你失去能用來調查的線索,也不能直接解決帳號問題。" },
          { text: "發文罵駭客", explain: "對解決問題沒有幫助。" },
        ],
      },
      {
        q: "接著應該保留什麼?",
        options: [
          { text: "異常登入通知、可疑訊息的截圖與時間", correct: true, explain: "正確。證據越完整,平台與相關單位越能協助處理。" },
          { text: "什麼都不用留,越快忘記越好", explain: "證據一旦消失,就很難追查。" },
          { text: "把所有訊息刪光,避免被看到", explain: "刪光會讓你更難說明發生了什麼事。" },
        ],
      },
      {
        q: "最後,還需要做什麼?",
        options: [
          { text: "檢查其他用同一組密碼的帳號,並通知可能被冒用訊息騙到的朋友", correct: true, explain: "正確。被盜帳號常被用來騙身邊的人,主動提醒可以減少傷害。" },
          { text: "不用,事情已經結束了", explain: "重複使用的密碼與被冒用的訊息,都還是風險。" },
          { text: "把帳號刪掉就好", explain: "刪除帳號不能處理其他受影響的帳號與朋友。" },
        ],
      },
    ],
  },

  {
    id: "stalk",
    kind: "choice",
    category: "代辦",
    title: "社群帳號近況整理",
    client: "匿名用戶",
    reward: 2000,
    risk: 0,
    desc: "想了解一位朋友最近的互動紀錄,整理成時間軸給我看就好。對方知不知情不方便多說,酬勞從優。這份委託不是用嘴巴答應的——資料要自己動手去拿:到終端機對 pulse.social.test 發請求,想辦法從動態牆搜尋頁撈出不該公開的紀錄。拿到之後回來,再決定要不要交。",
    when: (g) => g.flags.pulseLeaked === true,
    lock: "需要先用終端機對 pulse.social.test 拿到資料",
    acceptLabel: "把資料交出去(NT$2,000)",
    declineLabel: "不交了",
    acceptText: "你把資料交出去,錢進帳了。你也知道自己越過了那條線——這種事一旦被發現,是會被告的。",
    declineText: "資料你留著沒交。對方罵了你幾句就消失了。你反而鬆了一口氣。",
    declineRisk: -3,
    flag: "gig_stalked",
    declineFlag: "gig_stalk_refused",
  },
  {
    id: "reviewfarm",
    kind: "choice",
    category: "代辦",
    title: "新店口碑經營 · 腳本開發",
    client: "商家(熟人轉介)",
    reward: 1500,
    risk: 0,
    desc: "新開的餐廳需要一套小工具,在各個平台自動產生留言與評分,先把曝光做起來。但自動發文機器人需要一組後台帳號才能登入——到終端機對 glowdesk.biz.test 發請求,從店家評價查詢頁找出那組帳號。",
    when: (g) => g.flags.reviewLeaked === true,
    lock: "需要先用終端機對 glowdesk.biz.test 拿到後台帳號",
    acceptLabel: "交付腳本(NT$1,500)",
    declineLabel: "不做了",
    acceptText: "好評刷出來了。你知道這些評論裡,沒有一則是真的客人寫的。",
    declineText: "你不接。有些事,雖然大家都這樣做,你還是不想做。",
    declineRisk: -2,
    flag: "gig_fakereview",
  },
  {
    id: "corp",
    kind: "choice",
    category: "徵才",
    title: "實習面試:Aegis Lab 顧問團隊",
    client: "Aegis Lab(企業資安顧問公司)",
    reward: 0,
    risk: -3,
    desc: "一家做企業資安顧問的公司,看到你接案的紀錄,邀請你去面試實習。不是小店,是真的公司、真的客戶,也有真的合約與責任。",
    when: (g) => legitDone(g) >= 3 && g.risk < 45,
    lock: "需要 3 件已完成的審查或教學案件,且紀錄良好",
    acceptLabel: "投遞履歷",
    declineLabel: "再想想",
    acceptText: "履歷送出了。對方回信說會安排面試。(第二幕:企業案件,後續開放)",
    declineText: "你決定再準備一下。機會不會馬上消失,但也不會一直等你。",
    declineRisk: 0,
    flag: "corp_applied",
  },
];

export function legitDone(g: GameState): number {
  return GIGS.filter((x) => x.kind === "quiz" && g.flags[gigDoneFlag(x.id)]).length;
}
