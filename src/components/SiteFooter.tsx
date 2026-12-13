const COLUMNS: [string, string][] = [
  ["這個網站怎麼做的", "Next.js 和 TypeScript 寫的,練習用的資料庫是在瀏覽器裡跑的 SQLite,留言板和聊天室接 Firebase。"],
  ["你留下的東西", "留言和聊天是公開的,別貼真名、電話、密碼。測驗和練習場的輸入不會傳出去。"],
  ["動手之前", "沒有得到同意就入侵別人的電腦或系統,在台灣是犯罪(刑法第 358 到 360 條)。想練習就用這裡的假系統。"],
];

export default function SiteFooter() {
  return (
    <footer className="luna-task text-white mt-auto">
      <div className="max-w-5xl mx-auto px-5 py-8 flex flex-col gap-6">
        <div className="grid gap-6 md:grid-cols-3">
          {COLUMNS.map(([title, text]) => (
            <section key={title} className="flex flex-col gap-2">
              <h2 className="font-bold">{title}</h2>
              <p className="leading-7 text-white/80">{text}</p>
            </section>
          ))}
        </div>
        <p className="flex flex-wrap justify-between gap-3 border-t border-white/20 pt-4 text-white/80">
          <span>課程作業。劇情、人物與所有系統皆為虛構。</span>
          <a href="https://github.com/uaamagician/vins-os" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-white">在 GitHub 看原始碼</a>
        </p>
      </div>
    </footer>
  );
}
