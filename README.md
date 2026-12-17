https://uaamagician.github.io/vins-os/

# VINS_OS
厲害了
明天考機率喔喔喔喔喔喔喔
## 開發

```bash
npm install
npm run dev
```
拜託老師給我高分
需要在專案根目錄建立 `.env.local`(參考 `.env.example`),填入 Firebase 專案的 Web SDK 設定。

## 技術棧啊吧啊吧啊吧啊吧

- Next.js (App Router) + TypeScript + Tailwind CSS
- Firebase Authentication(匿名登入)+ Firestore(存檔)
- Firebase Cloud Functions(`functions/`)+ Gemini API,供 AI 助手使用(API 金鑰只存在 Cloud Function 的 Secret 裡,前端從不接觸)
- Zustand(前端狀態管理)+ Framer Motion(動畫)
- sql.js(瀏覽器端 SQLite),終端機裡的練習靶場用,所有「攻擊」都只作用在這個記憶體內的假資料庫

## 專案結構

- `src/app/` 外層網站(首頁、故事、玩法說明、關於)與 `/play` 遊戲入口
- `src/components/` 桌面、視窗系統、工作列、各應用程式元件
- `src/lib/` Firebase 設定、遊戲狀態型別、zustand store、存讀檔邏輯
- `functions/` AI 助手用的 Cloud Function(`assistantChat`),呼叫 Gemini API

## AI 助手(Gemini)部署
    不搞了老子不會用

誒不是他一直做不了有問題4. 部署前(或帳單被停用時),前端會呼叫失敗並自動 fallback 成內建罐頭回覆,遊戲仍可正常遊玩。
5. 如果 AI 助手曾經正常、後來突然都回罐頭台詞,先檢查 Firebase Console → 用量與帳單,
   Blaze 方案的帳單有可能被停用(可能原因:信用卡過期、達到預算警示自動停用等),
   重新啟用帳單後 Cloud Function 會自動恢復,不需要重新部署。

## 待辦

- [x] Firebase 後台啟用「匿名登入」(Authentication → Sign-in method → Anonymous)
- [x] Firebase 專案升級 Blaze 方案 + 部署 `assistantChat` Cloud Function
- [x] 第一章劇情(郵件、瀏覽器教學文、終端機練習靶場)
- [x] 桌面圖示美術(自繪 SVG 線條圖示,取代暫時用的 emoji)
- [ ] 第二章以後的劇情與終端機謎題(賺錢、調查、人際等故事線)
