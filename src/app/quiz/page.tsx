import PageShell from "@/components/site/PageShell";
import QuizClient from "@/components/site/QuizClient";

export const metadata = { title: "測驗 · VINS_OS" };

export default function QuizPage() {
  return (
    <PageShell paper="quiz" title="測驗" intro="選一個主題或做綜合測驗。每題作答後都有解說，最後還能單獨重練錯題。">
      <QuizClient />
    </PageShell>
  );
}
