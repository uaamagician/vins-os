import PageShell from "@/components/site/PageShell";
import QuizClient from "@/components/site/QuizClient";

export const metadata = { title: "測驗 · VINS_OS" };

export default function QuizPage() {
  return (
    <PageShell title="測驗" intro="選擇範圍後作答。每題作答後立即附上解說,最後列出答錯的題目。">
      <QuizClient />
    </PageShell>
  );
}
