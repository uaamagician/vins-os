import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";
import SiteFooter from "@/components/SiteFooter";
import AppTile from "@/components/AppTile";
import NetField from "@/components/site/NetField";
import HomeDesktop from "@/components/site/HomeDesktop";
import PacketLab from "@/components/site/PacketLab";
import { CHAPTERS } from "@/lib/site/course";
import type { AppId } from "@/lib/types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const TICKER = ["SYN → 443", "GET /search?q=SQL 200", "FAIL user=root ip=203.0.113.77", "DROP 198.51.100.14", "TLS 1.3 握手完成", "403 Forbidden", "sha256sum hashes.txt", "SELECT * FROM books WHERE title LIKE ?"];

const STORE_EXTRAS: { id: AppId; name: string; note: string }[] = [
  { id: "mines", name: "踩地雷", note: "經典的九乘九,右鍵插旗。第一下永遠不會踩到。" },
  { id: "snake", name: "封包貪食蛇", note: "吃封包、避開防火牆,吃越多跑越快。" },
  { id: "paint", name: "小畫家", note: "幾支筆、幾個顏色,畫完可以存成桌布。" },
  { id: "pomodoro", name: "番茄鐘", note: "專心二十五分鐘,休息五分鐘。" },
  { id: "monitor", name: "系統監視器", note: "看看電腦現在跑著哪些程式,有沒有不認識的。" },
];

const TRY_NOW = [
  { href: "/lab", title: "練習場", note: "送出請求、看回應:登入靶場、參數化對照、密碼強度、雜湊。", action: "動手試" },
  { href: "/quiz", title: "測驗", note: "猜猜看自己懂多少。注入、密碼、網路、法律都有,選完馬上告訴你為什麼。", action: "玩玩看" },
  { href: "/board", title: "留言板", note: "貼一張便條,跟其他訪客說你卡在哪。", action: "去留言" },
  { href: "/learn", title: "教學", note: "網站怎麼被打進來、又要怎麼擋,配動畫講給你看。", action: "去看看" },
];

const READ_FIRST = [
  { title: "教學", note: "網站、資料庫、SQL 是什麼,還有為什麼不能隨便測別人的網站。", href: "/learn" },
  { title: "玩法說明", note: "桌面上每個應用程式能做什麼,終端機要怎麼打字。", href: "/how-to-play" },
  { title: "故事背景", note: "你是誰,這學期發生了什麼事。", href: "/story" },
];

const FAQ = [
  { q: "這遊戲會真的攻擊網站嗎?", a: "不會。所有攻擊都只打在你瀏覽器裡的一個假資料庫,不會連到任何真實網站,也不會送出任何資料。" },
  { q: "完全不會寫程式也能玩嗎?", a: "可以。第一次進入遊戲會有手把手導覽,一路帶你做到第一章結束。之後桌面右上角的「下一步」便利貼會跟著劇情提醒你,終端機也會在你卡住時一條一條給提示。" },
  { q: "遊戲裡的錢是怎麼來的?", a: "委託付的是「測試結果」或「解決問題」的錢,不是資料本身。遊戲裡有正規案子、說不清楚的案子、匿名委託三種,後果各不相同,現實中的對照寫在「教學」。" },
  { q: "卡關了怎麼辦?", a: "先看桌面右上角的「下一步」便利貼,再翻瀏覽器裡的講義和論壇。終端機連續失敗幾次會自動給更明確的提示,備忘錄也列著任務清單。" },
  { q: "可以用手機玩嗎?", a: "遊戲本體是一台電腦桌面,要拖曳視窗、打指令,目前建議用電腦或平板。這個網站本身在手機上可以正常閱讀。" },
  { q: "進度會不見嗎?", a: "遊戲會自動存檔在這個瀏覽器。開始選單的「關機」會存檔並回到這裡,下次按「繼續遊戲」。換瀏覽器時,用設定裡的匯出與匯入存檔。" },
];

export default function Home() {
  return (
    <div className="site home flex-1 flex flex-col">
      <div aria-hidden className="home-sky" style={{ backgroundImage: `url(${BASE}/wallpapers/bliss.jpg)` }} />
      <NetField tone="light" />
      <SiteNav />

      <section
        className="relative flex flex-col"
      >
        <div className="flex-1 w-full max-w-6xl mx-auto px-5 pt-10 sm:pt-14 pb-10 flex flex-col gap-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10">
            <h1 className="glitch shrink-0 font-hand fs-1 font-bold text-[#0b2a6b]">
              查得到,<br />
              不代表可以看。
            </h1>
            <div className="flex flex-col gap-4 max-w-xl">
            <p className="leading-8 text-[#13203f] bg-white/60 backdrop-blur-md rounded-2xl border border-white/70 px-5 py-4">
              VINS_OS 是一款在瀏覽器裡玩的資安敘事遊戲。下面這台電腦現在就能用:點開信件回覆、在聊天室跟其他訪客說話、在終端機打指令,視窗可以拖著走。
            </p>
            <PlayButton />
            </div>
          </div>
          <PacketLab />
          <HomeDesktop />
        </div>

      </section>

      <div aria-hidden className="ticker font-mono text-sm text-[#8fe6ff]">
        <div>
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <main className="flow w-full mt-6">
        <div className="max-w-6xl mx-auto px-5 pt-24 pb-16 flex flex-col">
        <section className="flow-sec flex flex-col gap-8">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">小試身手</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRY_NOW.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="group flex flex-col gap-3 h-full frost p-5">
                  <span className="font-bold fs-2">{t.title}</span>
                  <span className="text-[#27365c] leading-7">{t.note}</span>
                  <span className="mt-auto font-bold text-[#1f5fd6] group-hover:underline underline-offset-4">{t.action}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="flow-sec flex flex-col gap-6">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">網站是怎麼出事的</h2>
          <p className="leading-8 text-[#27365c] max-w-prose">從你按下搜尋那一刻講起,一路講到被打進來之後怎麼辦。想看哪個就點哪個。</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <Link href={`/learn#${c.id}`} className="flex flex-col gap-1.5 h-full frost p-5">
                  <span className="font-bold text-lg">{c.title}</span>
                  <span className="text-[#27365c] leading-7">{c.lead}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="flow-sec grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-4 max-w-prose">
            <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">累了就去商店逛逛</h2>
            <p className="leading-8 text-[#27365c]">
              Wave 商店裡除了劇情會用到的工具,也有幾個跟主線無關的小程式。報告寫不下去的時候,掃個雷、畫張圖,番茄鐘響了再回來。
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {STORE_EXTRAS.map((a) => (
              <li key={a.id} className="flex gap-4 items-start">
                <AppTile id={a.id} size={44} />
                <span className="flex flex-col gap-1">
                  <span className="font-bold">{a.name}</span>
                  <span className="text-[#27365c] leading-7">{a.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flow-sec flex flex-col gap-8">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">第一次來的話,可以從這裡看起</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {READ_FIRST.map((p, i) => (
              <li key={p.href}>
                <Link href={p.href} className="group flex gap-4 h-full frost p-5">
                  <span className="font-mono font-bold text-[#1f5fd6] pt-0.5">{i + 1}</span>
                  <span className="flex flex-col gap-1.5">
                    <span className="font-bold group-hover:underline underline-offset-4">{p.title}</span>
                    <span className="text-[#27365c] leading-7">{p.note}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="flow-sec grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">常見問題</h2>
          <div className="flex flex-col divide-y divide-[#13203f]/15 border-y border-[#13203f]/15">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer font-bold list-none flex justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-[#1f5fd6] group-open:rotate-45 transition-transform" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-8 text-[#27365c] max-w-prose">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
