import PageShell from "@/components/site/PageShell";
import "./quiz.css";
import QuizClient from "@/components/site/QuizClient";

export const metadata = { title: "測驗 · VINS_OS" };

export default function QuizPage() {
  return (
    <PageShell study title="測驗" intro="選一個主題，或從全部題目中抽 15 題。每題都有解說，測完可以重練錯題。">
      <QuizClient />
    </PageShell>
  );
}
