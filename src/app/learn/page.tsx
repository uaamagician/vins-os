import Link from "next/link";
import PageShell from "@/components/site/PageShell";
import RequestJourney from "@/components/site/RequestJourney";
import LearnBrowser from "@/components/site/LearnBrowser";

export const metadata = { title: "先備知識 · VINS_OS" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-hand fs-2 font-bold text-[#7dffc3]">{title}</h2>
      <div className="leading-8 text-[#b9c0ea] max-w-prose flex flex-col gap-3">{children}</div>
    </section>
  );
}

const GLOSSARY: [string, string][] = [
  ["SQL", "跟資料庫「說話」用的語言,例如查詢、新增、修改資料。"],
  ["SQL 注入", "程式把使用者輸入直接拼進查詢,導致輸入變成指令的一部分的設計缺陷。這是「漏洞類型」的名字,防禦方法很明確。"],
  ["參數化查詢", "把「查詢的結構」和「使用者給的值」分開送給資料庫,值永遠只會被當成資料。是防注入最核心的做法。"],
  ["雜湊 / 加鹽", "密碼不該明文存放,而是存「單向運算後的結果」,並混入隨機的鹽,讓相同密碼不會得到相同結果。"],
  ["最小權限", "每個帳號、程式只拿到完成工作所需的最少權限。就算出問題,損害也被限制在小範圍。"],
  ["滲透測試", "取得書面授權後,模擬攻擊者檢查系統弱點,並交出報告的工作。有授權才叫測試。"],
  ["漏洞賞金", "企業公開邀請外部研究者在規範內找漏洞,找到並通報會得到獎金。要先讀規範,範圍外的不能碰。"],
  ["負責任揭露", "發現漏洞後,先私下通知擁有者並給他修補時間,而不是公開或利用它。"],
  ["釣魚", "偽裝成可信來源,誘騙你點連結、開附件或輸入密碼的手法。遊戲裡的假校方信就是例子。"],
  ["社交工程", "利用人的信任、急迫感與好奇心而不是技術漏洞來達成目的。"],
];

export default function LearnPage() {
  return (
    <PageShell title="先備知識" intro="不用先會寫程式也能玩。想知道「遊戲裡的事在現實是怎麼回事」,可以在這裡搜尋和翻閱。內容以觀念和防禦為主。">
        <Section title="先講規則">
          <p>
            這個遊戲裡所有「入侵」都只發生在你瀏覽器裡的一個假資料庫,不會連到任何真實網站。
            但現實中的規則完全不同:沒有擁有者的授權,就不能測試別人的系統。細節見下面的「授權與法律」。
          </p>
          <p>
            下面每一張知識卡,在遊戲裡的桌面「知識庫」也有,而且會隨著你讀講義、做案件、經歷事件逐張解鎖。
            這裡是全部攤開的版本,想要邊玩邊學可以先不要看。
          </p>
        </Section>

        <RequestJourney />

        <LearnBrowser glossary={GLOSSARY} />

        <Section title="遊戲操作先備">
          <ul className="list-disc pl-5 flex flex-col gap-1.5">
            <li>
              終端機是真實語法:<code className="font-mono text-[#7cc8ff]">curl [-i] [-X GET|POST] [-d &apos;k=v&apos;] &lt;url&gt;</code>
              發 HTTP 請求、<code className="font-mono text-[#7cc8ff]">sqlite3 &lt;db&gt;</code> 進 SQL 主控台、
              <code className="font-mono text-[#7cc8ff]">urlencode &lt;text&gt;</code> 轉編碼。
              輸入 <code className="font-mono text-[#7cc8ff]">help</code> 看完整清單,<code className="font-mono text-[#7cc8ff]">man &lt;指令&gt;</code> 看用法。
            </li>
            <li>卡關時的順序:瀏覽器的講義與部落格 → 終端機的分級提示(多失敗幾次會更明確)→ AI 助手。</li>
            <li>工作列右下角的色條代表你目前的處境,越偏紅越容易被注意到;聽歌、回信關心朋友、做審查或教學類案件可以讓它降下來。</li>
            <li>遊戲會自動存檔。左下角開始選單 →「關機」會存檔後回到主選單,下次按「繼續遊戲」接著玩。</li>
          </ul>
        </Section>

        <div className="flex flex-wrap items-center gap-5 pt-2">
          <Link href="/quiz" className="start-btn rounded-lg px-6 h-11 inline-flex items-center font-bold text-white">
            做小測驗
          </Link>
          <Link href="/lab" className="text-[#7cc8ff] hover:underline underline-offset-4">
            到練習場動手試
          </Link>
        </div>
    </PageShell>
  );
}
