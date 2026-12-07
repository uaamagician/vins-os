import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";

const screens = process.env.NEXT_PUBLIC_BASE_PATH + "/screens";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f6f2e8] text-[#202d36]">
      <SiteNav />
      <main className="mx-auto max-w-6xl px-5 sm:px-9">
        <section className="grid items-center gap-8 py-12 md:grid-cols-[0.85fr_1.35fr] md:py-20">
          <div>
            <p className="mb-5 font-mono text-sm tracking-widest text-[#465a64]">VINS_OS ／ 校園資安故事</p>
            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">她的期中報告，<br/>真的要被刪了嗎？</h1>
            <p className="my-6 max-w-md leading-8">晚上十一點，語彤轉來一封停用通知。接手這台學生電腦，讀她收到的信，找出可疑之處，再決定怎麼回她。</p>
            <PlayButton />
          </div>
          <figure>
            <Image src={screens + "/desktop.webp"} width={1100} height={700} preload unoptimized alt="遊戲桌面上的 AI 助手圖示亮起紅色通知，旁邊有信箱與筆記工具" className="w-full rounded-lg border border-black/15 shadow-lg"/>
            <figcaption className="mt-3 text-sm text-[#495b62]">遊戲實機畫面 ／ 點桌面上的紅點，接起語彤的委託。</figcaption>
          </figure>
        </section>
        <section className="grid items-center gap-7 border-t border-[#bdc3bb] py-12 md:grid-cols-2 md:gap-14">
          <figure>
            <Image src={screens + "/mail.webp"} width={1100} height={700} unoptimized alt="遊戲收件匣，語彤的轉寄信列出寄件地址和她平常使用的課程網址" className="w-full rounded-lg border border-black/15"/>
          </figure>
          <div>
            <h2 className="text-2xl font-bold">讀一封信，做一次判斷</h2>
            <p className="my-4 max-w-md leading-8">寄件名稱看起來很熟。地址呢？把信上的線索帶回助手視窗，試著給同學一個建議。漏看線索時，助手會提醒你回頭看哪裡。</p>
            <Link href="/how-to-play" className="underline underline-offset-4">查看桌面操作說明</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
