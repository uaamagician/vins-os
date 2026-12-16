import NetField from "@/components/site/NetField";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import AppTile from "@/components/AppTile";
import { AppId } from "@/lib/types";

export const metadata = { title: "玩法說明 · VINS_OS" };

const BUILT_IN: { id: AppId; name: string; desc: string }[] = [
  { id: "chat", name: "Wave 聊天", desc: "組員冠城、琪翔和朋友小文會在這裡傳訊息給你。第一個任務就從冠城的訊息開始。" },
  { id: "mail", name: "郵件", desc: "老師、助教、店家這些正式往來的信。回信的選擇會改變之後的劇情。" },
  { id: "browser", name: "Wave 瀏覽器", desc: "看課程講義、部落格教學、論壇和新聞,卡關時的線索多半在這裡。" },
  { id: "terminal", name: "終端機", desc: "實際操作的地方。輸入指令跟目標互動,打到一半按 Tab 可以自動補完。" },
  { id: "notes", name: "備忘錄", desc: "自己記筆記,任務清單也在這裡。" },
  { id: "assistant", name: "AI 助手", desc: "住在電腦裡的小幫手「小波」。卡關就問它,劇情每一步和每件案子都有完整詳解。" },
  { id: "gigs", name: "案源", desc: "審查、應變、代辦、徵才四類委託。每件都要自己改程式、翻日誌或寫查詢,做完用「執行檢查」批改。" },
  { id: "knowledge", name: "知識庫", desc: "讀講義、做案件、經歷事件會解鎖知識卡,內容和「教學」是同一套。" },
  { id: "folder", name: "資料夾", desc: "下載的檔案和委託的素材都放這裡。" },
  { id: "trash", name: "垃圾桶", desc: "被刪掉的東西,可能藏著線索。" },
  { id: "wallet", name: "錢包", desc: "目前累積了多少錢,每一筆從哪裡來。" },
  { id: "store", name: "Wave 商店", desc: "下載軟體。裝好之後會出現在桌面和開始選單。" },
  { id: "settings", name: "設定", desc: "存檔、讀檔、匯出存檔、換桌布和主題色。遊戲也會自動存檔。" },
];

const STORE: { id: AppId; name: string; desc: string }[] = [
  { id: "viewer", name: "喵看圖", desc: "看照片,「詳細資料」裡有時藏著線索。" },
  { id: "archive", name: "拉鍊精靈", desc: "開 .zip 壓縮檔、輸入密碼解壓縮。解開之前,先看看裡面有什麼。" },
  { id: "antivirus", name: "小盾防護", desc: "攔截惡意附件、全機掃描、隔離危險檔案。要花錢買。" },
  { id: "monitor", name: "系統監視器", desc: "看正在執行的程式和網路用量,揪出不認識的程式。" },
  { id: "music", name: "Lofi 小站", desc: "聽完一首歌,風險值會下降一點點。" },
  { id: "pomodoro", name: "番茄鐘", desc: "專心二十五分鐘,完成一顆番茄風險值也會降一點。" },
  { id: "mines", name: "踩地雷", desc: "九乘九的經典小遊戲。" },
  { id: "snake", name: "封包貪食蛇", desc: "吃封包、避開防火牆。" },
  { id: "paint", name: "小畫家", desc: "隨手畫,畫好可以設成桌布。" },
];

function AppList({ items }: { items: { id: AppId; name: string; desc: string }[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-5 md:grid-cols-2">
      {items.map((a) => (
        <li key={a.id} className="flex gap-4 items-start">
          <AppTile id={a.id} size={44} />
          <span className="flex flex-col gap-1">
            <span className="font-bold">{a.name}</span>
            <span className="text-[#4a5878] leading-7">{a.desc}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function HowToPlayPage() {
  return (
    <div className="site lit flex-1 flex flex-col">
      <NetField tone="light" />
      <SiteNav />
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-14 sm:py-20 flex flex-col gap-12">
        <div className="flex flex-col gap-5">
          <h1 className="font-hand fs-1 font-bold text-[#0b3fa8]">玩法說明</h1>
          <p className="leading-8 text-[#4a5878] max-w-prose">
            先到 Wave 聊天讀冠城的訊息，接著找助教的信。畫面上的「下一步」會跟著你讀過的內容更新。
          </p>
          <p className="leading-8 text-[#27365c] max-w-prose">
            <strong>手機操作　</strong>點圖示開啟程式，左右滑動主畫面換頁。點上方的任務名稱看提示，按「前往」切換到下一個程式。底部三個圖示由左到右是回主畫面、切換程式、任務清單。
          </p>
          <p className="leading-8 text-[#27365c] max-w-prose">
            <strong>電腦操作　</strong>雙擊圖示開啟程式，拖曳標題列移動視窗。要重新看導覽，打開左下角的開始選單。
          </p>
        </div>

        <section className="flex flex-col gap-6">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">桌面上一開始就有的</h2>
          <AppList items={BUILT_IN} />
        </section>

        <section className="flex flex-col gap-6 pt-10 border-t border-[#d3e0f5]">
          <h2 className="font-hand fs-2 font-bold text-[#0b3fa8]">從 Wave 商店下載的</h2>
          <AppList items={STORE} />
        </section>

        <p className="rounded-lg bg-white border border-[#c9d9f3] px-5 py-4 leading-8 text-[#4a5878]">
          工作列右下角、時鐘旁邊會顯示風險值和錢包。風險值越高,越容易被人注意到;聽歌、關心朋友、做審查或教學類的案子都能讓它降下來。
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
