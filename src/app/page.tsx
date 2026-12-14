import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";
import SiteFooter from "@/components/SiteFooter";
import HomeDesktop from "@/components/site/HomeDesktop";
import { CHAPTERS } from "@/lib/site/course";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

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
    <div className="site classroom flex-1 text-[#172e50]">
      <SiteNav />
      <main>
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <section className="grid gap-6 lg:grid-cols-[1fr_0.92fr] items-center py-7 sm:py-12">
            <div>
              <p className="text-sm font-bold tracking-widest text-[#2257ae]">資訊安全概論　／　期中分組作業</p>
              <h1 className="font-hand font-bold text-[clamp(1.8rem,4.5vw,3.25rem)] leading-[1.3] mt-3 mb-4">搜尋商品時，<br />誰能看見<span className="marker">店內備註</span>？</h1>
              <PlayButton />
            </div>
            <div className="assignment">
              <h2 className="font-hand text-2xl font-bold">這週的資安任務</h2>
              <p>北灣小舖寄來三筆搜尋紀錄。其中一筆多了一行只有店員才能看的備註。光憑這一行，能確定顧客資料外流了嗎？</p>
              <p>在 VINS_OS 模擬桌面裡，和同學一起讀信、查資料，再把你們的判斷寫進報告。</p>
              <div className="flex gap-6 text-[#174da0] font-bold underline underline-offset-4"><Link href="/how-to-play">遊戲操作說明</Link><Link href="/story">人物與背景</Link></div>
            </div>
          </section>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 mb-3">
            <h2 className="text-xl font-bold">課前試玩</h2>
            <p className="text-sm">在終端機按「查詢圖書館」，看看哪些書符合關鍵字。</p>
          </div>
          <div className="practice-desk" style={{ backgroundImage: `url(${BASE}/wallpapers/bliss.jpg)` }}>
            <HomeDesktop />
          </div>
          <section className="my-12 sm:my-16 grid md:grid-cols-[1fr_2fr] gap-5">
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
          <nav aria-label="課後活動" className="flex flex-wrap gap-x-6 items-center py-3 px-5 rounded-lg bg-[#dcedff] font-bold">
            <h2 className="mr-auto">下課前</h2>
            <Link className="py-3 underline underline-offset-4" href="/quiz">做隨堂測驗</Link>
            <Link className="py-3 underline underline-offset-4" href="/board">到留言板提問</Link>
          </nav>
          <section className="my-12 sm:my-16 grid md:grid-cols-[1fr_2fr] gap-5">
            <h2 className="font-hand text-3xl font-bold">常見問題</h2>
            <div>{questions.map(([q,a]) => <details key={q} className="border-b border-[#abbfd9]"><summary className="cursor-pointer py-4 font-bold">{q}</summary><p className="pb-5 leading-8">{a}</p></details>)}</div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
