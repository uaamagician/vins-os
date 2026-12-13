import Link from "next/link";
import PageShell from "@/components/site/PageShell";
import Explainer from "@/components/site/Explainer";
import LearnBrowser from "@/components/site/LearnBrowser";

export const metadata = { title: "先備知識 · VINS_OS" };

const GLOSSARY: [string, string][] = [
  ["SQL", "跟資料庫「說話」用的語言,例如查詢、新增、修改資料。"],
  ["SQL 注入", "程式把使用者輸入直接拼進查詢,導致輸入變成指令的一部分。"],
  ["參數化查詢", "把查詢的結構和使用者給的值分開送給資料庫。"],
  ["雜湊 / 加鹽", "密碼只存單向運算後的結果,並混入隨機的鹽。"],
  ["最小權限", "帳號和程式只拿到完成工作所需的權限。"],
  ["滲透測試", "取得書面授權後,模擬攻擊者檢查弱點並交出報告。"],
  ["漏洞賞金", "企業公開邀請研究者在規範內找漏洞並通報。"],
  ["負責任揭露", "先私下通知擁有者並給修補時間,不公開也不利用。"],
  ["社交工程", "利用信任、急迫感和好奇心,而不是技術漏洞。"],
];

export default function LearnPage() {
  return (
    <PageShell title="先備知識" intro="先看動畫,再看文字。選一個主題,比較「出事的版本」和「修好之後」差在哪一步。所有系統都是虛構的;現實中沒有擁有者授權,就不能測試。">
      <Explainer />
      <LearnBrowser glossary={GLOSSARY} />
      <div className="flex flex-wrap items-center gap-5">
        <Link href="/quiz" className="chip chip-on">做小測驗</Link>
        <Link href="/lab" className="chip">到練習場動手試</Link>
      </div>
    </PageShell>
  );
}
