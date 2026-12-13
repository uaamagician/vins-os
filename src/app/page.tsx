import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";
import HeroScene from "@/components/HeroScene";
import SiteWindow from "@/components/SiteWindow";
import SiteFooter from "@/components/SiteFooter";
import AppTile from "@/components/AppTile";
import HomeTerminal from "@/components/site/HomeTerminal";
import type { AppId } from "@/lib/types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const STORE_EXTRAS: { id: AppId; name: string; note: string }[] = [
  { id: "mines", name: "踩地雷", note: "經典的九乘九,右鍵插旗。第一下永遠不會踩到。" },
  { id: "snake", name: "封包貪食蛇", note: "吃封包、避開防火牆,吃越多跑越快。" },
  { id: "paint", name: "小畫家", note: "幾支筆、幾個顏色,畫完可以存成桌布。" },
  { id: "pomodoro", name: "番茄鐘", note: "專心二十五分鐘,休息五分鐘。" },
  { id: "monitor", name: "系統監視器", note: "看看電腦現在跑著哪些程式,有沒有不認識的。" },
];

const TRY_NOW = [
  { href: "/lab", title: "練習場", note: "送出請求、看回應:登入靶場、參數化對照、密碼強度、雜湊。", action: "動手試" },
  { href: "/quiz", title: "小測驗", note: "注入、存取控制、XSS、密碼、釣魚、法律。答完馬上看解說。", action: "開始作答" },
  { href: "/phishing", title: "釣魚信判讀", note: "八封信,分辨哪些是假的,並看出破綻在哪裡。", action: "打開收件匣" },
  { href: "/learn", title: "知識庫", note: "用關鍵字搜尋知識卡和名詞表。", action: "查資料" },
];

const READ_FIRST = [
  { title: "先備知識", note: "網站、資料庫、SQL 是什麼,以及為什麼測試前一定要有授權。大約十分鐘。", href: "/learn" },
  { title: "玩法說明", note: "桌面上每個應用程式能做什麼,終端機要怎麼打字。", href: "/how-to-play" },
  { title: "故事背景", note: "你是誰,這學期發生了什麼事。", href: "/story" },
];

const FAQ = [
  { q: "這遊戲會真的攻擊網站嗎?", a: "不會。所有攻擊都只打在你瀏覽器裡的一個假資料庫,不會連到任何真實網站,也不會送出任何資料。" },
  { q: "完全不會寫程式也能玩嗎?", a: "可以。第一次進入遊戲會有手把手導覽,一路帶你做到第一章結束。之後桌面右上角的「下一步」便利貼會跟著劇情提醒你,終端機也會在你卡住時一條一條給提示。" },
  { q: "遊戲裡的錢是怎麼來的?", a: "委託付的是「測試結果」或「解決問題」的錢,不是資料本身。遊戲裡有正規案子、說不清楚的案子、匿名委託三種,後果各不相同,現實中的對照寫在「先備知識」。" },
  { q: "卡關了怎麼辦?", a: "先看桌面右上角的「下一步」便利貼,再翻瀏覽器裡的講義和論壇。終端機連續失敗幾次會自動給更明確的提示,備忘錄也列著任務清單。" },
  { q: "可以用手機玩嗎?", a: "遊戲本體是一台電腦桌面,要拖曳視窗、打指令,目前建議用電腦或平板。這個網站本身在手機上可以正常閱讀。" },
  { q: "進度會不見嗎?", a: "遊戲會自動存檔在這個瀏覽器。開始選單的「關機」會存檔並回到這裡,下次按「繼續遊戲」。換瀏覽器時,用設定裡的匯出與匯入存檔。" },
];

export default function Home() {
  return (
    <div className="site flex-1 flex flex-col">
      <SiteNav />

      <section
        className="relative flex flex-col bg-cover bg-bottom min-h-[calc(100svh-3.5rem)]"
        style={{ backgroundImage: `url(${BASE}/wallpapers/bliss.jpg)` }}
      >
        <div className="flex-1 w-full max-w-6xl mx-auto px-5 pt-12 sm:pt-16 pb-10 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div className="flex flex-col gap-5 max-w-xl">
            <h1 className="font-hand fs-1 font-bold text-[#0b2a6b] [text-shadow:0_1px_0_rgba(255,255,255,0.6)]">
              查得到,<br />
              不代表可以看。
            </h1>
            <p className="leading-8 text-[#13203f] bg-white/70 backdrop-blur-sm rounded-lg px-4 py-3">
              VINS_OS 是一款在瀏覽器裡玩的資安敘事遊戲。你會拿到一台假的電腦,讀信、接案,在終端機裡搞懂 SQL Injection 是怎麼發生的,
              再決定查到的東西要交給誰。所有操作都只發生在遊戲內建的假資料庫上。
            </p>
            <p className="sm:hidden bg-[#fffbe6] border border-[#e3c86a] rounded-lg px-4 py-2">
              遊戲畫面是一台電腦桌面,建議用電腦或平板開啟。
            </p>
          </div>
          <HeroScene />
        </div>

        <div className="luna-task w-full">
          <div className="max-w-6xl mx-auto h-14 px-2 sm:px-5 flex items-center gap-2 sm:gap-3 text-white">
            <PlayButton />
          </div>
        </div>
      </section>

      <main className="w-full max-w-6xl mx-auto px-5">
        <section className="py-16 sm:py-20 border-b border-[#d3e0f5] flex flex-col gap-8">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">不進遊戲,現在就能試</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRY_NOW.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="group flex flex-col gap-3 h-full rounded-lg bg-white border border-[#c9d9f3] p-5 hover:border-[#1f5fd6]">
                  <span className="font-bold fs-2">{t.title}</span>
                  <span className="text-[#4a5878] leading-7">{t.note}</span>
                  <span className="mt-auto font-bold text-[#1f5fd6] group-hover:underline underline-offset-4">{t.action}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="py-16 sm:py-20 flex flex-col gap-14">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">你在這台電腦上做的事</h2>

          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="flex flex-col gap-3 max-w-prose">
              <h3 className="fs-2 font-bold">每天都有新的信</h3>
              <p className="leading-8 text-[#4a5878]">
                助教催期中報告,小文問你怎麼都不出來吃飯,匿名的中間人開了價。你回的每一封信,都會改變之後收到什麼。
              </p>
            </div>
            <SiteWindow title="郵件:北灣小舖">
              <div className="p-4 flex flex-col gap-3">
                <div>
                  <div className="font-bold">中間人</div>
                  <div className="text-[#4a5878]">寄給你</div>
                </div>
                <p className="leading-7">
                  部落格那邊把你的聯絡方式給我了。北灣小舖賣二手家具和露營用品,最近有人說搜尋頁會出現店家內部的資訊。委託人願意先談價錢,名字暫時不公開。
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 pt-1">
                  {["好,我接。", "讓我再想想。", "先從北灣小舖的公開信箱確認授權。"].map((r) => (
                    <span key={r} className="rounded-md border border-[#9db8ea] bg-[#eef4fc] px-3 py-1.5">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </SiteWindow>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="flex flex-col gap-3 max-w-prose lg:order-2">
              <h3 className="fs-2 font-bold">看懂一行查詢怎麼被保護</h3>
              <p className="leading-8 text-[#4a5878]">
                終端機連著一個假的資料庫。第一站是校園圖書館:它把你的關鍵字當成參數送出,打什麼符號都只會被當成文字。
                之後你會遇到寫得沒那麼好的系統,也會在講義和論壇裡讀到它們為什麼出事、該怎麼修。
              </p>
            </div>
            <div className="lg:order-1 min-w-0">
              <HomeTerminal />
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="flex flex-col gap-3 max-w-prose">
              <h3 className="fs-2 font-bold">查到之後,交給誰</h3>
              <p className="leading-8 text-[#4a5878]">
                交給付錢的人,寫信通知店家,或交回給助教寫進報告。每個選擇都會收到不同的信,學期末走向三個結局之一。
              </p>
            </div>
            <SiteWindow title="郵件:學期末">
              <ul>
                {[
                  ["資訊安全概論 教授", "期末發表邀請"],
                  ["學務處", "約談通知"],
                  ["小文", "我們還在這裡"],
                ].map(([from, subject]) => (
                  <li key={subject} className="flex items-center gap-3 px-4 py-3 border-b border-[#e3ebfb] last:border-0">
                    <span className="w-2 h-2 rounded-full bg-[#1f5fd6] shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-bold truncate">{from}</span>
                      <span className="block text-[#4a5878] truncate">{subject}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </SiteWindow>
          </div>
        </section>

        <section className="py-16 sm:py-20 border-t border-[#d3e0f5] grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-4 max-w-prose">
            <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">累了就去商店逛逛</h2>
            <p className="leading-8 text-[#4a5878]">
              Wave 商店裡除了劇情會用到的工具,也有幾個跟主線無關的小程式。報告寫不下去的時候,掃個雷、畫張圖,番茄鐘響了再回來。
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {STORE_EXTRAS.map((a) => (
              <li key={a.id} className="flex gap-4 items-start">
                <AppTile id={a.id} size={44} />
                <span className="flex flex-col gap-1">
                  <span className="font-bold">{a.name}</span>
                  <span className="text-[#4a5878] leading-7">{a.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="py-16 sm:py-20 border-t border-[#d3e0f5] flex flex-col gap-8">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">開始前,可以照這個順序讀</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {READ_FIRST.map((p, i) => (
              <li key={p.href}>
                <Link href={p.href} className="group flex gap-4 h-full rounded-lg bg-white border border-[#c9d9f3] p-5 hover:border-[#1f5fd6]">
                  <span className="font-mono font-bold text-[#1f5fd6] pt-0.5">{i + 1}</span>
                  <span className="flex flex-col gap-1.5">
                    <span className="font-bold group-hover:underline underline-offset-4">{p.title}</span>
                    <span className="text-[#4a5878] leading-7">{p.note}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="py-16 sm:py-20 border-t border-[#d3e0f5] grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">常見問題</h2>
          <div className="flex flex-col divide-y divide-[#d3e0f5] border-y border-[#d3e0f5]">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer font-bold list-none flex justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-[#1f5fd6] group-open:rotate-45 transition-transform" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-8 text-[#4a5878] max-w-prose">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
