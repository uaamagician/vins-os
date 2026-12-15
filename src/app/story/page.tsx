import NetField from "@/components/site/NetField";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const CHAPTERS = [
  ["第一章　期中前的練習", "十月,柏宇催大家交期中大綱。你在校園圖書館做了第一次資料庫查詢,又在 Wave 上找到匿名部落格和課程靶場。完成查詢後,助教給你店家的審查題目;完成課程靶場也會收到匿名作者的引介。"],
  ["第二章　北灣小舖的委託", "北灣小舖的林姐有個客人接到詐騙電話,對方連他買了什麼、付了多少錢都知道。同一時間,中間人開價請你看那家店的搜尋頁,卻交不出授權。柏宇在等你寫報告,小文也察覺你連聚餐都不去了。你可以先回覆同學,或向店家確認這份委託是誰的。"],
  ["第三章　紀錄要交給誰", "店家能提供授權範圍和去識別的資料,中間人則要求你交出紀錄。你決定要循正式管道驗證修補、將手上的資料交回店家,還是接受第二份來源不明的委託。每個選擇都會收到不同的後續來信。"],
  ["第四章　期末與結案", "搜尋頁終究得由店家處理。你需要交代自己做過什麼、有什麼證據,以及仍有哪些事待查。最後一封信會交代店家、學校和同學各自如何接手。"],
];

export const metadata = { title: "故事 · VINS_OS" };

export default function StoryPage() {
  return (
    <div className="site lit flex-1 flex flex-col">
      <NetField tone="light" />
      <SiteNav />
      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:py-20">
        <h1 className="font-hand fs-1 font-bold text-[#0b3fa8]">期中前收到的委託</h1>
        <p className="my-8 leading-8 text-[#4a5878] max-w-prose">
          你是數位科技設計系的學生。第一次接觸網站安全時,你只想完成期中報告。直到有人願意為紀錄出錢,你才需要弄清楚,誰有權委託你,又有誰能收下這些資料。
        </p>
        <ol className="flex flex-col gap-4">
          {CHAPTERS.map(([title, description]) => (
            <li key={title} className="rounded-lg bg-white border border-[#c9d9f3] p-5 sm:p-6">
              <h2 className="fs-2 font-bold text-[#13203f]">{title}</h2>
              <p className="mt-2 leading-8 text-[#4a5878]">{description}</p>
            </li>
          ))}
        </ol>
        <details className="mt-8 rounded-lg border border-[#e3c86a] bg-[#fffbe6] p-5 leading-8">
          <summary className="cursor-pointer font-bold">查看分支與結局(有劇透)</summary>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-[#4a5878]">
            <li>期末發表邀請。從店家的正式管道完成通報與複查,最後把已確認的修補與待查範圍寫進期末報告。</li>
            <li>約談通知。匿名委託繼續擴大,店家提報後,校方要求保留原信、款項及交付紀錄。</li>
            <li>我們還在這裡。在事情擴大前退出或暫緩確認,把已知資料和沒有查清楚的問題交回店家。</li>
          </ul>
        </details>
      </main>
      <SiteFooter />
    </div>
  );
}
