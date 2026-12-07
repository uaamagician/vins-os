import SiteNav from "@/components/SiteNav";

export default function StoryPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0b0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16 flex flex-col gap-8">
        <h1 className="font-mono text-2xl font-semibold border-l-2 border-[#3ddc97]/50 pl-4">
          故事背景
        </h1>

        <div className="pl-4 flex flex-col gap-5 max-w-[62ch]">
          <p className="text-sm leading-7 text-[#c3c7d1]">
            主角是數位科技設計系的學生,一次無意間在瀏覽器上看到一篇講網站安全的教學部落格,
            好奇心讓他開始在練習靶場上動手試試看。
          </p>
          <p className="text-sm leading-7 text-[#c3c7d1]">
            故事不是一關一關排隊走的,而是好幾條線同時進行——學業、好奇心驅動的學習、
            後來出現的賺錢機會、以及一封讓一切變得不一樣的匿名信。你在桌面上做的每個選擇,
            都會影響事情最後走向哪裡。
          </p>
          <p className="text-sm leading-7 text-[#c3c7d1]">
            過程中有一個數字一直在背景累積:風險值。手法草率、貪心接案、留下太多痕跡,
            它就往上爬;懂得收手、謹慎處理,它會慢慢回落。它不會逼你做選擇,但會記得你做過的每一個。
          </p>
        </div>

        <div className="pl-4 border-t border-[#1f232c] pt-5">
          <p className="text-xs text-[#5a5f6e] font-mono">劇情內容仍在撰寫中,這個頁面會隨故事完成持續補上。</p>
        </div>
      </main>
    </div>
  );
}
