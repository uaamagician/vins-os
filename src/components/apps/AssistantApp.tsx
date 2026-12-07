"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { GUIDES, availableGuides } from "@/lib/guides";
import RiskMeter from "../RiskMeter";

// 全部是預先寫好的腳本聊天,不連任何外部服務。
type Msg =
  | { kind: "text"; from: "me" | "ai"; text: string }
  | { kind: "menu" }
  | { kind: "guide"; id: string; step: number; full: boolean };

function scriptedReply(text: string, g: { risk: number; money: number; flags: Record<string, boolean> }) {
  const f = g.flags;
  if (/注入|sql|引號|登入|admin|帳號|union|搜尋|查詢/i.test(text)) {
    if (!f.rangePracticeBypassed)
      return "靶場的登入頁是把你填的內容直接拼進一段查詢,而圖書館查詢不是。先比較兩邊的差別,再讀部落格第一課與課程第 4 週。要我一步一步帶你,就按「今天要做什麼?」選「練習靶場」。";
    if (!f.northbayLeaked)
      return "北灣小舖的搜尋和靶場是同一類問題,但情境不一樣。部落格第三課有骨架,終端機失敗後會依次給提示。要我帶你想一遍,按「今天要做什麼?」選「北灣小舖的委託」。";
    return "這類問題的根源是「把使用者輸入直接拼進查詢」。真正的修法是參數化查詢,把輸入只當成資料,不當成指令。";
  }
  if (/接案|賺錢|案子|工作|講義|課程/.test(text))
    return "桌面上的「案源」有各種資安相關的委託。接之前先讀清楚內容和委託人是誰;不確定的話,翻一下桌面上的「知識庫」。講義在瀏覽器首頁的「課程平台」。";
  if (/商店|軟體|下載|安裝/.test(text)) return "桌面上有「Wave 商店」。圖片檢視器、壓縮檔工具、音樂都免費,小盾防護 NT$300。";
  if (/壓縮|zip|密碼/.test(text)) return "工具包.zip 的密碼不在信裡。中間人說那是「你自己拍的夜景」,細節在照片的詳細資料裡。需要先在商店裝「喵看圖」跟「拉鍊精靈」。";
  if (/病毒|防毒|附件|釣魚|中毒/.test(text)) {
    if (f.infected) return "你的電腦好像被入侵了。打開「小盾防護」做全機掃描並隔離,然後把密碼都改掉。";
    return "來路不明的附件和 .exe 不要隨便開。看寄件網域有沒有拼錯,最保險的是裝個防毒軟體,Wave 商店有「小盾防護」。";
  }
  if (/風險|risk|處境/.test(text))
    return "右上角的色條代表你被注意到的程度:綠色安全,偏黃、橘要小心,紅色很危險。做乾淨的事、好好過生活會讓它下降。";
  if (/錢|安全|賺|轉帳/.test(text)) {
    if (g.money === 0) return "你目前沒有任何收入。這不一定是壞事。";
    if (f.path_report) return "你拿到的錢裡,有一部分來自負責任的通報,那是乾淨的。其他的我就不評論了。";
    return `你的錢包有 NT$${g.money.toLocaleString()}。想想這些錢是誰付的、為什麼付,能不能對別人說得出口。`;
  }
  if (/報告|學業|助教|作業/.test(text)) return "把你實際做過的實驗寫進報告,是最好的素材。但別寫任何真實網站的名字。";
  if (/朋友|語彤|人際/.test(text)) return "語彤其實一直在觀察你。有些話,說出來並不會讓你變弱。";
  if (/法律|違法|警察|被抓/.test(text))
    return "在遊戲裡,所有的測試都只作用在虛構的沙盒。但現實中,未經授權測試別人的系統是違法的,請務必遵守。";
  return "這個我還在學習中。按下面的「今天要做什麼?」,我會依你的進度列出可以做的事,一步一步帶你。";
}

const SUGGESTIONS = ["風險值是什麼意思?", "怎麼避免中毒?", "我賺的這些錢安全嗎?"];

export default function AssistantApp() {
  const game = useDesktopStore((s) => s.game);
  const openApp = useDesktopStore((s) => s.openApp);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [hint, setHint] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      kind: "text",
      from: "ai",
      text: "語彤：「我從平常的書籤進去，報告還在。謝了！」信上的 campus-sync.example 跟學校的 campus.edu 不同。下次收到催你登入的信，也可以自己開啟原本的入口確認。",
    },
    { kind: "menu" },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (msgs.length > 2) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgs]);

  function ask(text: string) {
    const t = text.trim();
    if (!t) return;
    setInput("");
    if (/做什麼|怎麼辦|下一步|卡住|提示|今天/.test(t)) {
      setMsgs((m) => [
        ...m,
        { kind: "text", from: "me", text: t },
        { kind: "text", from: "ai", text: "好,依你現在的進度,可以做這些事:" },
        { kind: "menu" },
      ]);
      return;
    }
    setMsgs((m) => [...m, { kind: "text", from: "me", text: t }, { kind: "text", from: "ai", text: scriptedReply(t, game) }]);
  }

  function pick(id: string) {
    const g = GUIDES.find((x) => x.id === id);
    if (!g) return;
    setMsgs((m) => [...m, { kind: "text", from: "me", text: `我想做:${g.title}` }, { kind: "guide", id, step: 0, full: false }]);
  }

  function patchGuide(index: number, patch: Partial<{ step: number; full: boolean }>) {
    setMsgs((m) => m.map((x, i) => (i === index && x.kind === "guide" ? { ...x, ...patch } : x)));
  }

  const bubble = "max-w-[88%] rounded-2xl shadow-sm";
  const btn = "px-3 py-1 text-[11px] rounded-full border border-[#c9d8f5] bg-white text-[#4a5a85] hover:bg-[#eef4ff]";

  if (!game.flags.noticeReviewed) {
    const read = game.readMail.includes("forwardedNotice");
    return (
      <section className="h-full overflow-auto bg-[#f4f7fc] p-5 text-[#22334d]">
        <p className="text-xs text-[#536786]">語彤的求助信 · {read ? "回覆同學" : "查看線索"}</p>
        <h2 className="mt-2 text-xl font-bold">{read ? "你會怎麼回語彤？" : "有人要她在午夜前登入。"}</h2>
        <p className="my-4 text-sm leading-7">{read ? "你已讀過轉寄信。她問：「寄件人叫校園資訊中心，這樣可以放心嗎？」" : "語彤怕期中報告被刪掉。打開收件匣裡的「轉寄：課程空間即將停用」，比較寄件地址和平常上課的網址，再回來找我。"}</p>
        {read && <div className="grid gap-2">
          <button className={btn} onClick={() => setHint("任何人都可以把顯示名稱寫成「校園資訊中心」。再看看 @ 後面的網域，跟語彤書籤裡的一樣嗎？")}>寄件名稱是資訊中心，可以用信裡的入口。</button>
          <button className={btn} onClick={() => patchGame({ flags: { ...game.flags, noticeReviewed: true } })}>先從原本的課程書籤登入，向校方確認通知。</button>
        </div>}
        {hint && <p role="status" className="my-3 text-sm">{hint}</p>}
        <button className="mt-4 rounded-lg bg-[#285da5] px-4 py-2 text-sm text-white" onClick={() => openApp("mail")}>{read ? "再讀一次信" : "開啟收件匣"}</button>
      </section>
    );
  }

  return (
    <div className="flex flex-col h-full text-sm bg-[#f3f7ff] text-[#1d2b4d]">
      <div className="flex items-center gap-3 px-3 py-1.5 bg-white border-b border-[#dbe6fb] text-[10px] text-[#6b7ba0]">
        <span>章節 {game.chapter}</span>
        <span className="flex items-center gap-1.5">
          目前處境
          <RiskMeter risk={game.risk} className="w-16" />
        </span>
        <span>錢包 NT${game.money.toLocaleString()}</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {msgs.map((m, i) => {
          if (m.kind === "text") {
            return (
              <div
                key={i}
                className={`${bubble} px-3 py-2 whitespace-pre-wrap ${
                  m.from === "ai"
                    ? "bg-white border border-[#e3ebfb] self-start rounded-bl-md"
                    : "bg-[var(--accent)] text-white self-end rounded-br-md"
                }`}
              >
                {m.text}
              </div>
            );
          }

          if (m.kind === "menu") {
            const list = availableGuides(game);
            return (
              <div key={i} className={`${bubble} bg-white border border-[#e3ebfb] self-start rounded-bl-md p-2 w-[88%]`}>
                <div className="px-1 pb-1.5 text-[11px] text-[#6b7ba0]">選一個,我帶你做:</div>
                <div className="flex flex-col gap-1.5">
                  {list.map((g) => {
                    const done = g.done(game);
                    return (
                      <button
                        key={g.id}
                        onClick={() => pick(g.id)}
                        className={`text-left px-3 py-2 rounded-xl border hover:bg-[#eef4ff] ${
                          done ? "border-[#e3ebfb] opacity-65" : "border-[#c9d8f5]"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-medium">
                          {done && <span className="text-[#47c97a]">✓</span>}
                          {g.title}
                        </div>
                        <div className="text-[11px] text-[#6b7ba0]">{g.blurb}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          const g = GUIDES.find((x) => x.id === m.id)!;
          const lastHint = m.step >= g.hints.length - 1;
          return (
            <div key={i} className={`${bubble} bg-white border border-[#e3ebfb] self-start rounded-bl-md p-3 w-[88%] space-y-2`}>
              <div className="font-bold">{g.title}</div>
              {!m.full ? (
                <>
                  <div className="text-[10px] text-[#6b7ba0]">
                    提示 {m.step + 1} / {g.hints.length}
                  </div>
                  <div className="leading-6 whitespace-pre-wrap">{g.hints[m.step]}</div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {!lastHint && (
                      <button className={btn} onClick={() => patchGuide(i, { step: m.step + 1 })}>
                        再給我一點提示
                      </button>
                    )}
                    <button className={btn} onClick={() => patchGuide(i, { full: true })}>
                      給我完整詳解
                    </button>
                    <button className={btn} onClick={() => ask("今天要做什麼?")}>
                      回到選項
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-[10px] text-[#6b7ba0]">完整詳解</div>
                  <div className="leading-6 whitespace-pre-wrap">{g.full}</div>
                  {g.legal && (
                    <div className="rounded-xl bg-[#fff3e0] border border-[#f5d68a] p-2.5 text-[12px] leading-5 text-[#6b4a00]">
                      ⚠ {g.legal}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button className={btn} onClick={() => patchGuide(i, { full: false, step: 0 })}>
                      回到提示
                    </button>
                    <button className={btn} onClick={() => ask("今天要做什麼?")}>
                      回到選項
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-1.5 px-2 pt-2 flex-wrap">
        <button
          onClick={() => ask("今天要做什麼?")}
          className="px-3 py-1 text-[11px] rounded-full text-white bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0]"
        >
          今天要做什麼?
        </button>
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => ask(s)} className={btn}>
            {s}
          </button>
        ))}
      </div>
      <div className="flex gap-2 p-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask(input)}
          className="flex-1 bg-white border border-[#c9d8f5] rounded-full px-3 py-1.5 text-xs outline-none placeholder:text-[#9aa5c0]"
          placeholder="輸入訊息,或按上面的按鈕..."
        />
        <button
          onClick={() => ask(input)}
          className="px-4 py-1.5 text-xs rounded-full text-white bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0]"
        >
          送出
        </button>
      </div>
    </div>
  );
}
