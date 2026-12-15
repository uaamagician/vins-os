import PageShell from "@/components/site/PageShell";
import Course from "@/components/site/Course";

export const metadata = { title: "教學 · VINS_OS" };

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
    <PageShell study title="教學" intro="網站是怎麼被打進來的,又要怎麼擋?挑一個有興趣的看;雜湊、加密、網路和系統安全那幾篇,也整理了資安研究所常考的問題。這裡的系統都是假的,現實中沒有得到對方同意,不要拿別人的網站試。">
      <Course glossary={GLOSSARY} />
    </PageShell>
  );
}
