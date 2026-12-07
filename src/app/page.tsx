import Image from "next/image";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";

const screens = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/screens";

const investigation = [
  ["查信", "核對寄件地址和官方網址，找出哪裡對不上。"],
  ["止損", "讀取登入紀錄，移除陌生裝置並保護帳號。"],
  ["通報", "把原信、時間和處置整理成校方能查核的證據。"],
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f6f2e8] text-[#272721]">
      <SiteNav light />
      <main className="mx-auto max-w-6xl px-5 sm:px-9">
        <section className="grid items-center gap-8 border-b border-[#39392f]/30 pb-10 pt-10 md:grid-cols-[0.92fr_1.08fr] md:gap-10 md:pb-14 md:pt-16">
          <div>
            <p className="mb-4 border-l-2 border-[#9e3d2e] pl-3 text-sm font-semibold tracking-[0.16em] text-[#873527]">互動資安調查遊戲</p>
            <h1 className="text-[clamp(2.3rem,5vw,4rem)] font-black leading-[1.14] tracking-tight">
              從釣魚郵件<br />追查帳號入侵
            </h1>
            <p className="mb-6 mt-5 max-w-sm leading-8 text-[#4e4b40]">午夜前，一封假冒校方的停用通知正在班上流傳。你有一封轉寄信和一筆陌生登入紀錄。打開模擬電腦，查清楚發生了什麼。</p>
            <div className="flex flex-wrap items-center gap-4">
              <PlayButton light />
              <Link href="/story" className="text-sm font-medium underline decoration-[#a59680] underline-offset-4 hover:text-[#873527]">閱讀完整故事</Link>
            </div>
          </div>
          <figure className="border border-[#39392f]/35 bg-[#fffdf5] p-2 shadow-[5px_5px_0_#dfd8c9]">
            <Image src={screens + "/terminal.webp"} width={760} height={510} preload unoptimized alt="遊戲實機終端機，顯示模擬校園圖書館的 SQL 查詢指令與結果" className="w-full border border-[#39392f]/25" />
            <figcaption className="px-1 pb-1 pt-2 text-xs leading-5 text-[#595346]">遊戲實機 · 終端機與模擬圖書館查詢</figcaption>
          </figure>
        </section>
        <section aria-labelledby="case-title" className="grid gap-8 border-b border-[#39392f]/30 py-10 md:grid-cols-[0.95fr_1.05fr] md:items-center md:gap-12">
          <div>
            <h2 id="case-title" className="text-3xl font-black">午夜停用通知</h2>
            <p className="mt-3 leading-7 text-[#4e4b40]">從桌面上的紅點開啟調查指引。每完成一步，信箱就會收到下一份線索。</p>
            <ol className="mt-5 divide-y divide-[#39392f]/20 border-y border-[#39392f]/20">
              {investigation.map(([title, description]) => (
                <li key={title} className="grid grid-cols-[3rem_1fr] gap-2 py-3 text-sm leading-6">
                  <strong className="text-[#873527]">{title}</strong>
                  <span>{description}</span>
                </li>
              ))}
            </ol>
          </div>
          <Image src={screens + "/mail.webp"} width={1100} height={700} unoptimized alt="實際遊戲收件匣，顯示校園課程空間的可疑停用通知" className="w-full border border-[#39392f]/35" />
        </section>
      </main>
    </div>
  );
}
