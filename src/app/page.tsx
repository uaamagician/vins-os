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
        <section className="grid items-center gap-10 py-12 md:grid-cols-[0.9fr_1.15fr] md:py-20">
          <div>
            <p className="mb-5 text-sm font-semibold tracking-widest text-[#ffa691]">VINS_OS ／ 互動資安調查遊戲</p>
            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">小文已經關掉信了。<br />誰還在登入？</h1>
            <p className="my-6 max-w-md leading-8 text-[#c1c6cf]">深夜，小文轉來一封「課程空間即將停用」的通知。她照著信上的指示做過一次。現在，課程平台顯示一台她從沒見過的裝置還在線。</p>
            <PlayButton />
          </div>
          <figure>
            <Image src={screens + "/desktop.webp"} width={1100} height={700} preload unoptimized alt="實際遊戲桌面，AI 助手圖示亮著紅色通知" className="w-full rounded-lg border border-white/20 shadow-xl"/>
            <figcaption className="mt-3 text-sm text-[#adb6c5]">遊戲實機畫面。點開有紅點的 AI 助手，找到第一封信。</figcaption>
          </figure>
        </section>
        <section className="grid items-center gap-7 border-t border-white/20 py-12 md:grid-cols-2 md:gap-14">
          <figure>
            <Image src={screens + "/mail.webp"} width={1100} height={700} unoptimized alt="實際遊戲收件匣，顯示小文轉寄的課程空間停用通知" className="w-full rounded-lg border border-white/20"/>
          </figure>
          <div>
            <h2 className="text-2xl font-bold">把兩封信和一筆登入紀錄拼起來</h2>
            <p className="my-4 max-w-md leading-8 text-[#c1c6cf]">用信箱找線索，回助手做判斷。你會練習辨認釣魚郵件、處理陌生登入，並挑出通報時該交給資訊中心的線索。</p>
            <Link href="/story" className="text-[#ffa691] underline underline-offset-4">閱讀故事背景</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
