import { useEffect, useRef, useState } from "react";

type Case = [prompt: string, choices: [string, string], answer: 0 | 1, reason: string];

const cases: Record<string, Case> = {
  http: [
    "要確認瀏覽器是否收到內部備註，應先核對哪項資料？",
    ["瀏覽器送出的搜尋條件", "伺服器回傳的內容"],
    1,
    "搜尋條件只記錄使用者查了什麼。回應內容才顯示伺服器傳出了哪些資料，即使網頁沒有顯示這些欄位。",
  ],
  sqli: ["圖書館查不到 O'Connor 的書。要保留姓名原貌，你會怎麼設計查詢？", ["把完整姓名當查詢參數", "刪掉姓名裡的標點"], 0, "標點也是姓名的一部分。查詢結構先寫好，姓名另外當資料傳入，就不必改掉讀者的輸入。"],
  password: ["兩位同學碰巧用了相同密碼。系統分別產生不同的鹽，存下來的雜湊通常會怎樣？", ["相同", "不同"], 1, "鹽會和密碼一起參與計算。即使密碼一樣，使用不同的鹽，算出的結果通常也不同。"],
  hash: ["你和組員各有一份同名報告，SHA-256 摘要卻不同。能確定什麼？", ["兩份檔案的內容有差異", "有人故意竄改報告"], 0, "連多一個換行都可能改變摘要。摘要不同能證明位元組不同，卻無法告訴你是誰改的。"],
  crypto: ["系辦公開發獎名單，大家都能看，但要能驗證是系辦發布的。該用哪一種？", ["用全班共用密碼加密", "由系辦做數位簽章"], 1, "同學用事先確認過的系辦公鑰驗章，就能核對來源與內容。知道共用密碼的人都能重新加密檔案。"],
  auth: ["沒在登入，手機卻跳出校務系統的登入確認。你會怎麼做？", ["拒絕，從校方官方入口查看紀錄", "先同意，再看是哪台裝置"], 0, "一按同意，這次登入就可能通過。先拒絕，再核對帳號活動，遇到異常就聯絡學校資訊中心。"],
  access: ["小組雲端資料夾允許全班看，但只有組長能交件。組員能打開檔案，代表也能送出嗎？", ["可以，因為已經登入", "不行，交件要另外確認角色"], 1, "查看和交件是兩種權限。系統要在收到交件要求時，核對這位同學是不是該組組長。"],
  xss: ["社團留言板有人貼出 <b> 當作作業範例。你希望同學看到什麼？", ["完整的 <b> 字樣", "讓瀏覽器當成排版指令"], 0, "這裡是純文字留言板。把內容當文字顯示，才能保留範例，也避免留言改變頁面行為。"],
  csrf: ["選課系統收到退選要求，附有登入 Cookie。這就能證明同學按過退選嗎？", ["能，Cookie 就是本人同意", "不能，還要檢查請求來源與防偽憑證"], 1, "瀏覽器可能自動附上 Cookie。伺服器還要驗證請求，重要操作也可以請同學再次確認。"],
  https: ["班群裡的獎學金連結使用 HTTPS。你能直接判定是學校辦的嗎？", ["不能，還要核對校方公布的網址", "能，有加密就是校方網站"], 0, "HTTPS 保護你和該網址之間的傳輸。陌生網站也能使用 HTTPS，活動主辦方仍要另外查證。"],
  network: ["搶課時全班都連不上，有人說一定是網路攻擊。先看什麼？", ["班群裡有幾個人抱怨", "連線紀錄和往年尖峰流量"], 1, "多人同時搶課也會造成壅塞。把這次的流量與正常尖峰比較，才有依據繼續調查。"],
  system: ["學期結束，社團攝影已交完照片。相簿管理權限要怎麼處理？", ["保留到下次辦活動", "撤回已不需要的管理權限"], 1, "工作結束就重新檢查權限。若只需要看照片，保留閱讀權限即可。"],
  incident: ["北灣小舖的測試紀錄出現一行內部備註。哪一句能寫在報告的「已確認」欄？", ["測試結果包含內部備註", "詐騙者已下載全部訂單"], 0, "紀錄能證明這次測試回傳了什麼。誰拿過資料、涉及多少筆，還要查其他證據。"],
  law: ["社團同意你檢查測試站，正式站看起來一模一樣。授權也包含正式站嗎？", ["包含，因為兩站長得一樣", "先停下來確認書面範圍"], 1, "先核對獲准檢查的系統、時間和操作範圍。若要增加另一個網站，先取得該範圍的明確同意。"],
};

export default function CampusCase({ id }: { id: string }) {
  const [pick, setPick] = useState<number>();
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (pick !== undefined) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [pick]);
  const item = cases[id];
  if (!item) return null;
  const [prompt, choices, answer, reason] = item;
  return (
    <section className="campus-case flex flex-col gap-3 border-l-2 border-[#84ebdc] pl-4">
      <h3 className="text-[#84ebdc] font-bold">{id === "http" ? "北灣小舖｜搜尋紀錄分析" : "換你判斷"}</h3>
      {id === "http" && (
        <table className="text-sm text-left leading-6">
          <caption className="text-left pb-2 text-[#b8c6c8]">測試環境 · 公開商品搜尋</caption>
          <thead>
            <tr><th scope="col" className="py-2">紀錄</th><th scope="col">搜尋結果</th></tr>
          </thead>
          <tbody className="text-[#d7e6ff]">
            {["回傳 2 筆公開商品", "資料庫錯誤", "回傳 1 筆內部備註"].map((result, index) => (
              <tr key={result} className="border-t border-white/15">
                <th scope="row" className="font-mono py-2 font-normal">R-0{index + 1}</th>
                <td>{result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="text-lg leading-8">{prompt}</p>
      <div className="grid sm:grid-cols-2 gap-2">
        {choices.map((choice, i) => <button key={choice} className="lesson-choice text-left" aria-pressed={pick === i} onClick={() => setPick(i)}>{choice}</button>)}
      </div>
      <p ref={feedback} aria-live="polite" className="leading-7 scroll-mb-6">{pick !== undefined && <><strong className="text-[#84ebdc]">{pick === answer ? "答對了。" : "再想一下。"}</strong>{reason}</>}</p>
    </section>
  );
}
