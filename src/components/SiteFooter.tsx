const SHEETS: { title: string; rows: [string, string][] }[] = [
  {
    title: "常見連接埠",
    rows: [["22", "SSH 遠端登入"], ["25", "SMTP 寄信"], ["53", "DNS 查網域"], ["80", "HTTP 網頁"], ["443", "HTTPS 加密網頁"], ["3306", "MySQL 資料庫"]],
  },
  {
    title: "HTTP 狀態碼",
    rows: [["200", "成功"], ["302", "暫時轉到別頁"], ["401", "還沒通過身分驗證"], ["403", "知道你是誰,但不給看"], ["404", "找不到"], ["500", "伺服器自己出錯"]],
  },
  {
    title: "好用的指令",
    rows: [["curl -I", "看回應標頭"], ["nslookup", "查網域的 IP"], ["ping", "看連不連得到"], ["traceroute", "看封包走過哪裡"], ["shasum -a 256", "算檔案的 SHA-256"], ["openssl rand", "產生亂數"]],
  },
];

export default function SiteFooter() {
  return (
    <footer className="foot mt-auto text-[#d7e6ff]">
      <div className="max-w-5xl mx-auto px-5 py-10 flex flex-col gap-8">
        <div className="grid gap-8 md:grid-cols-3">
          {SHEETS.map((s) => (
            <section key={s.title} className="flex flex-col gap-2">
              <h2 className="font-bold text-white">{s.title}</h2>
              <dl>
                {s.rows.map(([key, text]) => (
                  <div key={key} className="foot-row">
                    <dt className="font-mono text-[#4fd8ff]">{key}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <a href="https://github.com/uaamagician/vins-os" target="_blank" rel="noreferrer" className="self-end underline underline-offset-4 text-[#9fc3ff] hover:text-white">在 GitHub 看原始碼</a>
      </div>
    </footer>
  );
}
