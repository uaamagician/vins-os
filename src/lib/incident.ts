import type { GameState } from "./types";

export const INCIDENT_CLOSURE = "incidentClosed";

export const INCIDENT_STEPS = [
  {
    mailId: "forwardedNotice",
    flag: "noticeReviewed",
    title: "查證停用通知",
    inspect: "在信裡找出實際的寄件地址，再和小文平常用的課程網址比對。",
    evidence: "寄件地址：support@campus-sync.example。官方課程平台：campus.edu。",
    alternate: "回覆原信，請寄件人證明是校方。",
    explanation: "信上的網域和學校不同。從自己保存的入口登入，再透過官方管道查證，可以避開信裡提供的登入頁。",
    prompt: "小文問，寄件人寫著「校園資訊中心」，現在可以照信上說的登入嗎？",
    incorrect: "直接從信裡的入口登入。",
    correct: "自己開啟課程書籤，再向學校確認通知。",
    hint: "比較寄件地址 @ 後面的網域和小文平常使用的網址。顯示名稱可以自行填寫。",
    result: "小文用書籤登入，確認作業還在。她說自己早在轉寄前輸入過密碼。官方平台的安全頁面顯示一筆陌生登入，她把紀錄寄給你。",
  },
  {
    mailId: "unrecognizedLogin",
    flag: "accountContained",
    title: "保住帳號控制權",
    inspect: "從官方平台的安全紀錄，找出小文不認得的裝置，確認它是否還在線。",
    evidence: "22:41 是宿舍筆電。23:07 的陌生裝置仍有有效工作階段。",
    alternate: "只把登入通知標成已讀。",
    explanation: "改密碼處理已外流的憑證，撤銷工作階段會讓陌生裝置下線。多因素驗證則能降低下次被盜用的機會。",
    prompt: "密碼可能已外流，而且官方平台顯示陌生的工作階段仍在線。接下來怎麼處理？",
    incorrect: "刪除通知，等對方自己登出。",
    correct: "從官方平台改密碼、撤銷陌生工作階段，並啟用多因素驗證。",
    hint: "刪除郵件只會移除通知。已登入的裝置可能繼續使用帳號，需要到官方平台撤銷工作階段。",
    result: "小文撤銷了陌生工作階段。一名同學卻已收到從她帳號寄出的同款通知，校方需要一份能採取行動的通報。",
  },
  {
    mailId: "spreadConfirmed",
    flag: "incidentReported",
    title: "整理證據並通報",
    inspect: "把柏宇收到郵件的時間和網址，對照上一封信裡的登入紀錄。",
    evidence: "陌生裝置在 23:07 登入，柏宇在 23:09 收到同款通知。兩封信都指向 campus-sync.example。",
    alternate: "只告訴校方有人收到怪信，省略時間和原信。",
    explanation: "時間、寄件網域、原信和已執行的處置讓校方能查核紀錄，也能找到其他可能受影響的帳號。",
    prompt: "哪一種通報，能讓資訊中心查核可疑郵件的來源和影響範圍？",
    incorrect: "把原信轉到班群，請大家點開確認。",
    correct: "走校方通報管道，提供寄件網域、時間和已採取的處置。",
    hint: "公開轉寄會讓更多人接觸可疑入口。保留原信，經官方管道交給處理人員，通報時避免附上密碼或無關個資。",
    result: "資訊中心已回信。到收件匣查看「事件結案：23:07 的登入」，確認最後查到了什麼。",
  },
] as const;

export function nextIncidentStep(game: GameState) {
  return INCIDENT_STEPS.find((step) => !game.flags[step.flag]);
}
