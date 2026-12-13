import PageShell from "@/components/site/PageShell";
import Guestbook from "@/components/site/Guestbook";

export const metadata = { title: "留言板 · VINS_OS" };

export default function BoardPage() {
  return (
    <PageShell title="留言板" intro="貼一張便條,跟其他訪客說你卡在哪、學到什麼,或哪裡可以改。">
      <Guestbook />
    </PageShell>
  );
}
