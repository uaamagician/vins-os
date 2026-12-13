import NetField from "@/components/site/NetField";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata = { title: "關於 · VINS_OS" };

export default function CreditsPage() {
  return (
    <div className="site lit flex-1 flex flex-col">
      <NetField tone="light" />
      <SiteNav />
      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-14 sm:py-20 flex flex-col gap-6">
        <h1 className="font-hand fs-1 font-bold text-[#0b3fa8]">關於這個作品</h1>
        <div className="flex flex-col gap-4 max-w-prose leading-8 text-[#4a5878]">
          <p>
            這是一份前端的期末作業,風格參考了 Hypnospace Outlaw、Hacknet 等「模擬桌面」類型的作品,圖示、桌布與畫面為自行設計繪製,非商業用途。
          </p>
          <p>遊戲中的操作僅作用於遊戲內建的虛構練習環境,不會、也不能對任何真實網站或系統產生影響。</p>
          <p>網站標題使用霞鶩文楷,內文使用系統黑體,程式碼使用 Geist Mono。</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
