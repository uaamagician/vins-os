import PageShell from "@/components/site/PageShell";
import LabClient from "@/components/site/LabClient";

export const metadata = { title: "練習場 · VINS_OS" };

export default function LabPage() {
  return (
    <PageShell paper="lab" title="練習場" intro="挑一個練習，改改輸入內容，看看回應有什麼不同。這裡用的是模擬資料，不會改動遊戲進度。">
      <LabClient />
    </PageShell>
  );
}
