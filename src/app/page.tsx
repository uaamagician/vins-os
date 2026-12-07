import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";

const screens = process.env.NEXT_PUBLIC_BASE_PATH + "/screens";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#101317] text-[#f1eee6]">
      <SiteNav />
      <main className="mx-auto max-w-6xl px-5 sm:px-9">
        <section className="grid items-center gap-8 pb-12 pt-10 md:grid-cols-[0.85fr_1.3fr] md:gap-10 md:pb-16 md:pt-14">
          <div>
            <p className="mb-5 text-sm font-semibold tracking-widest text-[#ffa691]">互動資安調查遊戲</p>
            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">從釣魚郵件<br className="hidden sm:block" />追查帳號入侵</h1>
            <p className="my-6 max-w-md leading-8 text-[#c1c6cf]">一封偽裝成校方通知的郵件，一筆深夜的陌生登入。接手模擬電腦，核對寄件網域、處理帳號風險，再把證據交給資訊中心。</p>
            <PlayButton />
          </div>
          <figure>
            <Image src={screens + "/terminal.webp"} width={760} height={510} preload unoptimized alt="遊戲實機終端機，顯示模擬校園圖書館的資料庫查詢指令與結果" className="w-full rounded-lg border border-white/20 shadow-xl"/>
            <figcaption className="mt-3 text-sm text-[#adb6c5]">遊戲實機畫面。終端機顯示模擬圖書館的查詢指令、SQL 語句與結果。</figcaption>
          </figure>
        </section>
        <section className="grid items-center gap-7 border-t border-white/20 py-12 md:grid-cols-2 md:gap-14">
          <figure>
            <Image src={screens + "/mail.webp"} width={1100} height={700} unoptimized alt="實際遊戲收件匣，顯示小文轉寄的課程空間停用通知" className="w-full rounded-lg border border-white/20"/>
          </figure>
          <div>
            <h2 className="text-2xl font-bold">第一個事件：查證可疑來信</h2>
            <p className="my-4 max-w-md leading-8 text-[#c1c6cf]">用信箱找線索，回助手做判斷。你會練習辨認釣魚郵件、處理陌生登入，並挑出通報時該交給資訊中心的線索。</p>
            <Link href="/story" className="text-[#ffa691] underline underline-offset-4">閱讀故事背景</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
