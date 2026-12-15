import Link from "next/link";
import Signal from "@/components/effects/Signal";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";
import SiteFooter from "@/components/SiteFooter";
import NetField from "@/components/site/NetField";
import HomeDesktop from "@/components/site/HomeDesktop";
import { CHAPTERS } from "@/lib/site/course";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const TICKER = ["VINS_OS  //  NORTHBAY", "TLS 1.3", "GET /search   200 OK", "R-01  公開商品", "R-02  資料庫錯誤", "R-03  內部備註", "403 Forbidden", "SHA-256", "CASE STATUS  //  調查中"];

const lessons = [
  ["http", "查一本書", "在圖書館輸入書名後，瀏覽器送了什麼給伺服器？"],
  ["sqli", "讀懂搜尋結果", "搜尋框裡的文字，怎麼會改變資料庫的查詢方式？"],
  ["access", "核對店家的紀錄", "搜尋商品時出現內部備註，哪些資料應該只有店員能看？"],
  ["incident", "交一份調查報告", "怎麼把已經查證的事、還在調查的事分開寫？"],
];

const questions = [
  ["沒學過程式，從哪裡開始？", "先在上面的終端機按「查詢圖書館」，找找看回傳了哪些書名。進入遊戲後，打開 Wave 聊天，柏宇會跟你討論報告題目。"],
  ["上課可以怎麼分組？", "兩人一組，一人操作，一人記下看到的證據。讀完店家的信後，交換角色，討論哪些結論還需要更多資料才能確認。"],
  ["練習會連到真的商店嗎？", "圖書館和北灣小舖都是模擬情境。首頁聊天室和留言板是公開的，請勿張貼個資或密碼。"],
  ["怎麼接著上次的進度？", "用同一個瀏覽器回來，按「繼續遊戲」。換裝置前，先到遊戲設定匯出存檔，再到新裝置匯入。"],
];

export default function Home() {
  return (
    <div className="site home flex-1 flex flex-col">
      <div aria-hidden className="home-sky" style={{ backgroundImage: `url(${BASE}/wallpapers/bliss.jpg)` }} />
      <NetField tone="light" />
      <SiteNav />
      <main>
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-10">
          <section className="signal-hero mb-6">
            <div className="text-[#071f56] [text-shadow:0_1px_0_#ffffffbb]">
              <p className="font-bold tracking-widest text-sm">資安調查遊戲　／　北灣小舖事件</p>
              <h1 className="font-hand font-bold text-[clamp(1.75rem,9vw,3.65rem)] lg:text-[min(4.65vw,3.65rem)] leading-[1.22] mt-2">
                駭客入侵？<br />誰洩漏了你的訂單？
              </h1>
            </div>
            <Signal scene="home" />
            <div className="flex flex-col gap-4">
              <p className="leading-7 text-[#13203f] bg-white/70 backdrop-blur-md rounded-2xl border border-white/70 px-4 py-3">
                「藤椅一張，兩千四，對嗎？」詐騙電話打來，對方連訂單金額都知道。店家寄來三筆搜尋紀錄，編號 R-03 的那筆多了一行資料。你能查出原因嗎？
              </p>
              <PlayButton />
            </div>
          </section>
          <div className="practice-desk">
            <HomeDesktop />
          </div>
        </div>

        <div aria-hidden className="ticker font-mono text-sm text-[#8fe6ff]">
          <div>
            {[...TICKER, ...TICKER].map((t, i) => <span key={i}>{t}</span>)}
          </div>
        </div>

        <div className="flow mt-6">
          <div className="max-w-6xl mx-auto px-5 pt-12 sm:pt-20 pb-12">
            <section className="flow-sec grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ["/how-to-play", "玩法說明", "先熟悉桌面和任務提示"],
                ["/story", "故事背景", "認識組員和北灣小舖"],
                ["/quiz", "隨堂測驗", "檢查這堂課學會了什麼"],
                ["/board", "留言板", "和其他同學討論線索"],
              ].map(([href, title, note]) => (
                <Link key={href} href={href} className="frost bg-white/60 p-5 flex flex-col gap-2">
                  <h2 className="font-hand text-2xl font-bold text-[#0b3fa8]">{title}</h2>
                  <span>{note} →</span>
                </Link>
              ))}
            </section>
            <section className="flow-sec grid md:grid-cols-[1fr_2fr] gap-5">
              <div>
                <h2 className="font-hand text-3xl font-bold mb-3">隨堂講義</h2>
                <p>依照遊戲進度，選一題來讀。</p>
                <Link className="inline-block py-3 text-[#174da0] font-bold underline underline-offset-4" href="/learn">全部 {CHAPTERS.length} 篇講義 →</Link>
              </div>
              <ol className="border-t border-[#abbfd9]">
                {lessons.map(([id, title, question], i) => (
                  <li key={id}><Link href={`/learn#${id}`} className="flex gap-4 items-baseline py-4 border-b border-[#abbfd9] hover:bg-white">
                    <span className="font-mono text-[#2257ae]">0{i+1}</span>
                    <div className="flex-1"><strong className="text-lg">{title}</strong><p className="mt-1 leading-7">{question}</p></div>
                    <span aria-hidden>↗</span>
                  </Link></li>
                ))}
              </ol>
            </section>
            <section className="flow-sec grid md:grid-cols-[1fr_2fr] gap-5">
              <h2 className="font-hand text-3xl font-bold">常見問題</h2>
              <div>{questions.map(([q,a]) => <details key={q} className="border-b border-[#abbfd9]"><summary className="cursor-pointer py-4 font-bold">{q}</summary><p className="pb-5 leading-8">{a}</p></details>)}</div>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
