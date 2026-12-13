export interface PhishMail {
  from: string;
  address: string;
  subject: string;
  body: string;
  link?: { text: string; href: string };
  attachment?: string;
  phish: boolean;
  clues: string[];
}

export const PHISH_MAILS: PhishMail[] = [
  { from: "學校資訊中心", address: "it-support@campus-verify.test", subject: "【緊急】您的信箱將於 1 小時後停用", body: "系統偵測到您的帳號異常,請立即重新驗證密碼,逾時恕不受理。", link: { text: "https://mail.campus.test/verify", href: "http://campus-verify.test/login" }, phish: true, clues: ["寄件網域是 campus-verify.test,不是學校的 campus.test", "連結文字和實際網址不一樣", "用時限製造急迫感"] },
  { from: "圖書館", address: "notice@library.campus.test", subject: "借閱到期提醒", body: "您借閱的《資料庫系統概論》將於三天後到期。可到館辦理,或自行從圖書館網站登入續借。", phish: false, clues: ["網域正確", "沒有要你點連結或提供密碼", "時間從容,而且請你自己走平常的管道"] },
  { from: "資安概論助教", address: "ta@course.campus.test", subject: "期中報告繳交格式", body: "期中報告請用 PDF,週五前上傳到課程平台。有問題可以在課堂上或回信詢問。", phish: false, clues: ["網域正確", "內容和你正在修的課一致", "沒有附件、沒有索取資料"] },
  { from: "快遞通知", address: "service@parce1-express.test", subject: "包裹地址不完整,請補繳運費", body: "您的包裹暫存中,請點連結填寫信用卡資料補繳 NT$45。", link: { text: "查詢包裹", href: "http://parce1-express.test/pay" }, phish: true, clues: ["網域用數字 1 假冒字母 l", "小額付款是為了騙信用卡資料", "你不一定有等任何包裹"] },
  { from: "小文", address: "wen.personal@freemail.test", subject: "幫我一下!!", body: "我現在在開會不方便講電話,可以先幫我買 3000 元點數卡,把序號拍給我嗎?晚點還你。", phish: true, clues: ["熟人的名字,但不是平常用的信箱", "要求買點數卡並傳序號", "刻意讓你不要打電話確認"] },
  { from: "北灣小舖", address: "service@northbay.shop.test", subject: "您的訂單 1002 已出貨", body: "您訂購的二手書桌已出貨。可登入官網的訂單查詢頁查看進度。", phish: false, clues: ["網域和官網一致", "訂單編號和你的訂單相符", "沒有要你從信裡登入或付款"] },
  { from: "獎學金辦公室", address: "scholarship@campus.test.apply-now.test", subject: "恭喜!您已獲得獎學金", body: "請開啟附件並啟用巨集,填妥匯款帳戶資料。", attachment: "獎學金申請表.docm", phish: true, clues: ["真正的網域是最右邊的 apply-now.test", "要求啟用巨集的 .docm 附件", "你沒申請卻中獎"] },
  { from: "課程平台", address: "no-reply@course.campus.test", subject: "有人回覆了你在討論區的提問", body: "王小明回覆了「JOIN 和子查詢的差別」。登入課程平台即可查看。", phish: false, clues: ["網域正確", "只是通知,沒有急迫或索取資料", "可以自己登入平台確認"] },
];
