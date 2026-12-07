import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BootLine from "@/components/BootLine";
import PlayButton from "@/components/PlayButton";

const THREADS = [
  { label: "學業", note: "交報告、小組作業,日常還是要過" },
  { label: "好奇", note: "部落格教學,從看懂原理開始" },
  { label: "賺錢", note: "有人開始願意付錢請你動手" },
  { label: "調查", note: "錢的另一頭,到底是誰" },
  { label: "人際", note: "朋友、教授,各自看到不同的你" },
];

const PATH = [
  { step: "STEP 1", title: "先備知識", note: "網站、資料庫、SQL 基礎,以及為什麼要有授權。十分鐘。", href: "/learn" },
  { step: "STEP 2", title: "玩法說明", note: "桌面上每個應用程式能做什麼,終端機怎麼用。", href: "/how-to-play" },
  { step: "STEP 3", title: "故事背景", note: "你是誰、這學期發生了什麼事。", href: "/story" },
];

const FAQ = [
  { q: "這遊戲會真的攻擊網站嗎?", a: "不會。所有「入侵」都只發生在你瀏覽器裡的一個假資料庫,不會連到任何真實網站,也不會送出任何資料。" },
  { q: "我完全不會寫程式可以玩嗎?", a: "可以。講義、部落格和終端機提示會一步一步帶你。遊戲裡學到的觀念會收進桌面上的「知識庫」。" },
  { q: "遊戲裡的錢是怎麼來的?為什麼查資料庫能賺錢?", a: "資料本身不值錢,付費的是「測試結果」或「解決問題」。遊戲裡有正規的案子、說不清楚的案子和匿名委託,每一種的後果都不同。現實對照在「先備知識」。" },
  { q: "卡關了怎麼辦?", a: "瀏覽器的講義與部落格 → 終端機失敗幾次後的分級提示 → 備忘錄任務清單 → AI 助手(目前是預設回覆)。" },
  { q: "進度會不見嗎?", a: "遊戲自動存檔在這個瀏覽器。開始選單的「關機」會存檔並回到這裡,之後按「繼續遊戲」。換瀏覽器要用設定裡的匯出/匯入存檔。" },
];

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-[#0b0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-20 flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <BootLine text="vins-os login: ready. loading session..." />
          <h1 className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight border-l-2 border-[#3ddc97]/50 pl-4">
            VINS_OS
          </h1>
          <p className="text-[#9aa0b0] max-w-xl leading-relaxed pl-4">
            一個數位科技設計系學生,某天在瀏覽器上看到一篇教學部落格開始的故事。
            登入後,你會接手他的電腦——信箱、瀏覽器、筆記、終端機都在桌面上。
            你怎麼用它們,決定了故事怎麼走。
          </p>
          <div className="flex items-start gap-5 pl-4 pt-2">
            <PlayButton />
            <Link href="/learn" className="text-sm text-[#9aa0b0] hover:text-[#d8dbe6] underline underline-offset-4 decoration-[#2a2e38] pt-2.5">
              先備知識
            </Link>
            <Link href="/story" className="text-sm text-[#9aa0b0] hover:text-[#d8dbe6] underline underline-offset-4 decoration-[#2a2e38] pt-2.5">
              了解故事背景
            </Link>
          </div>
        </div>

        <div className="border-t border-[#1f232c] pt-6">
          <div className="font-mono text-xs text-[#5a5f6e] mb-3">同時進行的故事線</div>
          <div className="flex flex-col divide-y divide-[#1a1d26]">
            {THREADS.map((t) => (
              <div key={t.label} className="flex items-baseline gap-4 py-2.5">
                <span className="font-mono text-sm text-[#d8dbe6] w-12 shrink-0">{t.label}</span>
                <span className="text-sm text-[#7a8094]">{t.note}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#1f232c] pt-6">
          <div className="font-mono text-xs text-[#5a5f6e] mb-3">開始前,建議這樣讀</div>
          <div className="grid sm:grid-cols-3 gap-3">
            {PATH.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="rounded border border-[#1f232c] bg-[#0f1219] p-4 hover:border-[#3ddc97]/40 flex flex-col gap-1.5"
              >
                <span className="font-mono text-xs text-[#3ddc97]">{p.step}</span>
                <span className="text-sm text-[#d8dbe6]">{p.title}</span>
                <span className="text-xs text-[#7a8094] leading-5">{p.note}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="border-t border-[#1f232c] pt-6">
          <div className="font-mono text-xs text-[#5a5f6e] mb-3">常見問題</div>
          <div className="flex flex-col divide-y divide-[#1a1d26]">
            {FAQ.map((f) => (
              <details key={f.q} className="py-3">
                <summary className="cursor-pointer text-sm text-[#d8dbe6]">{f.q}</summary>
                <p className="mt-2 text-sm text-[#7a8094] leading-6 max-w-[62ch]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </main>
      <footer className="text-center text-xs text-[#5a5f6e] py-6 font-mono">
        本作品僅供教學與課程作業使用,劇情與系統皆為虛構。
      </footer>
    </div>
  );
}
