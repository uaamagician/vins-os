import type { AppId } from "./types";

// Shown in an app's 「內容」 dialog (right-click → 內容).
export const APP_INFO: Record<AppId, { desc: string; version: string; size: string }> = {
  mail: { desc: "老師、助教、店家寄來的正式信件。", version: "3.2", size: "18 MB" },
  chat: { desc: "跟同學傳訊息。柏宇、敏慧、小文都在這裡。", version: "1.4", size: "26 MB" },
  browser: { desc: "Wave 瀏覽器。課程講義、部落格、論壇都從這裡看。", version: "7.0", size: "84 MB" },
  notes: { desc: "自己的筆記和任務清單。", version: "2.1", size: "3 MB" },
  terminal: { desc: "下指令的地方。只能連到課堂授權的練習環境和委託給的測試站。", version: "0.1", size: "1 MB" },
  assistant: { desc: "內建小幫手,照你的進度給提示。回答不一定都對。", version: "0.9 beta", size: "12 MB" },
  folder: { desc: "這台電腦裡的文件、圖片和下載。", version: "—", size: "—" },
  trash: { desc: "刪掉的檔案會先放在這裡。", version: "—", size: "—" },
  wallet: { desc: "收入和每一筆錢的來源。", version: "1.0", size: "4 MB" },
  settings: { desc: "存檔、外觀、瀏覽器設定。", version: "—", size: "—" },
  store: { desc: "下載其他軟體。", version: "5.3", size: "40 MB" },
  gigs: { desc: "資安相關的小委託。接之前先看清楚委託人。", version: "1.2", size: "9 MB" },
  knowledge: { desc: "學到的資安觀念會收進這裡。", version: "1.0", size: "6 MB" },
  viewer: { desc: "看照片,也能看照片的詳細資料。", version: "2.0", size: "14 MB" },
  archive: { desc: "開 .zip 壓縮檔。", version: "4.1", size: "7 MB" },
  antivirus: { desc: "攔截可疑附件、掃描和隔離檔案。", version: "11.0", size: "120 MB" },
  music: { desc: "聽歌。聽完一首心情會好一點。", version: "2.4", size: "33 MB" },
  mines: { desc: "九乘九的踩地雷。", version: "1.0", size: "1 MB" },
  snake: { desc: "吃封包、避開防火牆。", version: "1.0", size: "1 MB" },
  paint: { desc: "畫圖,畫完可以設成桌布。", version: "1.0", size: "5 MB" },
  pomodoro: { desc: "專心二十五分鐘,休息五分鐘。", version: "1.0", size: "2 MB" },
  monitor: { desc: "看這台電腦正在跑哪些程式。", version: "1.0", size: "8 MB" },
};
