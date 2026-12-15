import PageShell from "@/components/site/PageShell";
import QuizClient from "@/components/site/QuizClient";

export const metadata = { title: "測驗 · VINS_OS" };

export default function QuizPage() {
  return (
    <PageShell study title="測驗" intro="挑個範圍就可以開始。選完馬上知道對不對、為什麼,最後幫你整理答錯的題目。">
      <QuizClient />
    </PageShell>
  );
}
