import PageShell from "@/components/site/PageShell";
import LabClient from "@/components/site/LabClient";

export const metadata = { title: "練習場 · VINS_OS" };

export default function LabPage() {
  return (
    <PageShell study title="練習場" intro="直接在網頁上送出請求、看伺服器回什麼。所有系統都是虛構的,資料只在你的瀏覽器裡,怎麼試都不會影響遊戲進度。">
      <LabClient />
    </PageShell>
  );
}
