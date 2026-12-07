import SiteNav from "@/components/SiteNav";
import PlayButton from "@/components/PlayButton";

export default function StoryPage() {
  return (
    <div className="flex-1 bg-[#101317] text-[#f1eee6]">
      <SiteNav />
      <main className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
        <p className="mb-4 text-sm font-semibold tracking-widest text-[#ffa691]">故事背景</p>
        <h1 className="text-4xl font-bold leading-tight">午夜停用通知</h1>
        <div className="my-7 space-y-5 leading-8 text-[#c1c6cf]">
          <p>離期中報告繳交只剩一晚。你的組員小文收到一封通知，說她的課程空間會在午夜被清除。她把信轉給你時，已經在那個頁面輸入過密碼。</p>
          <p>同一晚，官方平台出現陌生登入，柏宇也收到一封從小文帳號寄出的通知。你得從信箱拼出時間順序，幫小文取回帳號控制權，再決定哪些線索要交給資訊中心。</p>
          <p>校園事件結案後，還能繼續查其他資安委託。有人要求你交出測試紀錄，也有人請你循正式管道通報。委託人是誰、授權到哪裡，會影響後續發展。</p>
        </div>
        <PlayButton />
      </main>
    </div>
  );
}
