import type { GameState } from "./types";

export const INCIDENT_STEPS = [
  {
    mailId: "forwardedNotice",
    flag: "noticeReviewed",
    title: "午夜停用通知",
    prompt: "小文問，寄件人寫著「校園資訊中心」，現在可以照信上說的登入嗎？",
    incorrect: "直接從信裡的入口登入。",
    correct: "自己開啟課程書籤，再向學校確認通知。",
    hint: "比較寄件地址 @ 後面的網域和小文平常使用的網址。顯示名稱可以自行填寫。",
    result: "小文從書籤登入，作業還在。但她想起自己稍早已在信裡的頁面輸入過密碼。官方平台隨後出現一筆陌生登入。",
  },
  {
    mailId: "unrecognizedLogin",
    flag: "accountContained",
    title: "陌生的登入工作階段",
    prompt: "密碼可能已外流，而且官方平台顯示陌生的工作階段仍在線。接下來怎麼處理？",
    incorrect: "刪除通知，等對方自己登出。",
    correct: "從官方平台改密碼、撤銷陌生工作階段，並啟用多因素驗證。",
    hint: "刪除郵件只會移除通知。已登入的裝置可能繼續使用帳號，需要到官方平台撤銷工作階段。",
    result: "小文撤銷了陌生工作階段。一名同學卻已收到從她帳號寄出的同款通知，校方需要一份能採取行動的通報。",
  },
  {
    mailId: "spreadConfirmed",
    flag: "incidentReported",
    title: "從小文帳號寄出的第二封信",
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
