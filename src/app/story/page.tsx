import SiteNav from "@/components/SiteNav";

const CHAPTERS = [
  ["第一章　期中前的練習", "十月，柏宇催大家交期中大綱。你在校園圖書館做了第一次資料庫查詢，又在 Wave 上找到匿名部落格和課程靶場。完成查詢後，助教給你店家的審查題目；完成課程靶場也會收到匿名作者的引介。"],
  ["第二章　北灣小舖的委託", "中間人說，北灣小舖想請人看搜尋頁。他開得出價錢，卻交不出授權。柏宇在等你寫報告，小文也察覺你連聚餐都不去了。你可以先回覆同學，或向店家確認這份委託是誰的。"],
  ["第三章　紀錄要交給誰", "店家能提供授權範圍和去識別的資料，中間人則要求你交出紀錄。你決定要循正式管道驗證修補、將手上的資料交回店家，還是接受第二份來源不明的委託。每個選擇都會收到不同的後續來信。"],
  ["第四章　期末與結案", "搜尋頁終究得由店家處理。你需要交代自己做過什麼、有什麼證據，以及仍有哪些事待查。最後一封信會交代店家、學校和同學各自如何接手。"],
];

export default function StoryPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0b0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="mx-auto w-full max-w-2xl px-6 py-14">
        <h1 className="border-l-2 border-[#3ddc97]/50 pl-4 text-3xl font-semibold">期中前收到的委託</h1>
        <p className="my-6 leading-8 text-[#c3c7d1]">你是數位科技設計系的學生。第一次接觸網站安全時，你只想完成期中報告。直到有人願意為紀錄出錢，你才需要弄清楚，誰有權委託你，又有誰能收下這些資料。</p>
        <div className="divide-y divide-[#2a2e38] border-y border-[#2a2e38]">
          {CHAPTERS.map(([title, description]) => (
            <section key={title} className="py-5">
              <h2 className="font-semibold text-[#3ddc97]">{title}</h2>
              <p className="mt-2 leading-7 text-[#c3c7d1]">{description}</p>
            </section>
          ))}
        </div>
        <details className="mt-6 leading-7 text-[#c3c7d1]">
          <summary className="cursor-pointer font-semibold text-[#d8dbe6]">查看分支與結局（有劇透）</summary>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>期末發表邀請。從店家的正式管道完成通報與複查，最後把已確認的修補與待查範圍寫進期末報告。</li>
            <li>約談通知。匿名委託繼續擴大，店家提報後，校方要求保留原信、款項及交付紀錄。</li>
            <li>我們還在這裡。在事情擴大前退出或暫緩確認，把已知資料和沒有查清楚的問題交回店家。</li>
          </ul>
        </details>
      </main>
    </div>
  );
}
