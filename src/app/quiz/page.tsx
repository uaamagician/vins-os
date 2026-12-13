import PageShell from "@/components/site/PageShell";
import QuizClient from "@/components/site/QuizClient";

export const metadata = { title: "小測驗 · VINS_OS" };

export default function QuizPage() {
  return (
    <PageShell title="小測驗" intro="選一個範圍作答,每題立刻告訴你對錯和原因,最後整理出錯題讓你重做。">
      <QuizClient />
    </PageShell>
  );
}
