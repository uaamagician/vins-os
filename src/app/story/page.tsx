import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";

export default function StoryPage() {
  return (
    <div className="flex-1 bg-[#f6f2e8] text-[#272721]">
      <SiteNav light />
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-9">
        <p className="mb-4 text-sm font-semibold tracking-widest text-[#873527]">故事檔案</p>
        <h1 className="text-4xl font-black leading-tight sm:text-5xl">午夜停用通知</h1>
        <p className="mb-7 mt-5 max-w-xl leading-8 text-[#4e4b40]">期中報告繳交前一晚，你的同組同學小文收到校方停用通知。一小段時間內，從她的帳號寄出的相同通知也出現在另一名同學的信箱。</p>
        <PlayButton light />
        <div className="mt-10 space-y-7 border-t border-[#39392f]/30 pt-7 leading-8">
          <section>
            <h2 className="text-xl font-bold">第一幕 · 截止前的來信</h2>
            <p className="mt-2 text-[#4e4b40]">通知寫著 23:59 前要再次驗證帳號，否則課程空間會被刪除。小文擔心作業交不了，輸入過密碼才把信轉來。你打開助手，從信上的寄件地址和她平常使用的課程網址開始比對。</p>
          </section>
          <section>
            <h2 className="text-xl font-bold">第二幕 · 還在線的陌生裝置</h2>
            <p className="mt-2 text-[#4e4b40]">課程空間和作業都在，但官方平台留下一筆 23:07 的陌生登入。你得根據安全頁面判斷哪些工作階段要撤銷、怎麼保護帳號，並留意是否已有其他人收到通知。</p>
          </section>
          <section>
            <h2 className="text-xl font-bold">第三幕 · 第二封信的來處</h2>
            <p className="mt-2 text-[#4e4b40]">23:09，柏宇從小文的帳號收到相同通知。兩封信的寄件方式不同，卻都指向同一個網域。你把來信、登入時間和已採取的處置交給資訊中心，讓校方查清楚傳播範圍。</p>
          </section>
          <details className="border border-[#39392f]/30 bg-[#fffdf5] p-4">
            <summary className="cursor-pointer font-bold">閱讀結局與後續委託</summary>
            <p className="mt-2 text-[#4e4b40]">資訊中心核對出陌生登入後的寄信紀錄，攔截同款通知並聯絡收件人。小文取回帳號，和柏宇把事件時間線整理成報告。後續你還能接觸北灣小舖的委託，練習在交付和通報前先確認誰有權授權、資料可以交給誰。</p>
          </details>
        </div>
      </main>
    </div>
  );
}
