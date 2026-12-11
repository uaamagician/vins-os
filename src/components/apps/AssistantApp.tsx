"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { GUIDES, availableGuides } from "@/lib/guides";
import StoryNext from "../StoryNext";
import { storyChapter } from "@/lib/story";
import RiskMeter from "../RiskMeter";
import AppIcon from "../AppIcon";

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
    return "工作列右下角的色條代表你被注意到的程度:綠色安全,偏黃、橘要小心,紅色很危險。做乾淨的事、好好過生活會讓它下降。";
  if (/錢|安全|賺|轉帳/.test(text)) {
    if (g.money === 0) return "你目前沒有任何收入。這不一定是壞事。";
    if (f.path_report) return "你拿到的錢裡,有一部分來自負責任的通報,那是乾淨的。其他的我就不評論了。";
    return `你的錢包有 NT$${g.money.toLocaleString()}。想想這些錢是誰付的、為什麼付,能不能對別人說得出口。`;
  }
  if (/報告|學業|助教|作業/.test(text)) return "把你實際做過的實驗寫進報告,是最好的素材。但別寫任何真實網站的名字。";
  if (/朋友|小文|人際/.test(text)) return "小文其實一直在觀察你。有些話,說出來並不會讓你變弱。";
  if (/法律|違法|警察|被抓/.test(text))
    return "在遊戲裡,所有的測試都只作用在虛構的沙盒。但現實中,未經授權測試別人的系統是違法的,請務必遵守。";
  return "這個我還在學習中。按下面的「今天要做什麼?」,我會依你的進度列出可以做的事,一步一步帶你。";
}

const SUGGESTIONS = ["風險值是什麼?", "怎麼避免中毒?", "我賺的錢安全嗎?"];

const card = "rounded-2xl rounded-tl-md bg-white border border-[#cfe2f6] shadow-[0_2px_6px_-2px_rgba(20,70,140,0.15)]";

// Declared at module level on purpose: a component defined inside render is a
// new type on every render, so React rebuilds its buttons. Pressing the mouse
// on a window re-renders the app (the window comes to the front), and the
// button released on would no longer be the one pressed — the click got lost.
function Ai({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="flex items-start gap-2 self-start w-full">
      <AppIcon id="assistant" className="w-7 h-7 shrink-0 mt-0.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]" />
      <div className={`${card} ${wide ? "flex-1 max-w-[88%]" : "max-w-[82%]"}`}>{children}</div>
    </div>
  );
}

export default function AssistantApp() {
  const game = useDesktopStore((s) => s.game);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      kind: "text",
      from: "ai",
      text: "嗨,我是小波。不知道下一步要做什麼就來問我,我會照你現在的進度列出能做的事,一次給一點提示。\n\n先說好:我的回答不一定都對,重要的事還是要自己判斷。",
    },
    { kind: "menu" },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Show what the player said right away, then answer after a short "typing".
  function say(mine: string | null, reply: Msg[]) {
    if (timer.current) clearTimeout(timer.current);
    if (mine) setMsgs((m) => [...m, { kind: "text", from: "me", text: mine }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, ...reply]);
    }, 550);
  }
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  function ask(text: string) {
    const t = text.trim();
    if (!t) return;
    setInput("");
    if (/做什麼|怎麼辦|下一步|卡住|提示|今天/.test(t)) {
      say(t, [{ kind: "text", from: "ai", text: "好,照你現在的進度,可以做這些:" }, { kind: "menu" }]);
      return;
    }
    say(t, [{ kind: "text", from: "ai", text: scriptedReply(t, game) }]);
  }

  function pick(id: string) {
    const g = GUIDES.find((x) => x.id === id);
    if (!g) return;
    say(`我想做:${g.title}`, [{ kind: "guide", id, step: 0, full: false }]);
  }

  function patchGuide(index: number, patch: Partial<{ step: number; full: boolean }>) {
    setMsgs((m) => m.map((x, i) => (i === index && x.kind === "guide" ? { ...x, ...patch } : x)));
  }

  const chip =
    "px-3 py-1 text-[11px] rounded-full border border-[#b8d3f2] bg-white text-[#2f5a94] hover:border-[#3f8cff] hover:bg-[#f0f7ff]";


  return (
    <div
      className="flex flex-col h-full text-sm text-[#16294a]"
      style={{ background: "linear-gradient(180deg,#dff0ff 0%,#f2f8ff 120px,#f7fbff 100%)" }}
    >
      <header className="flex items-center gap-3 px-4 pt-3 pb-2.5">
        <AppIcon id="assistant" className="w-12 h-12 drop-shadow-[0_3px_3px_rgba(20,70,140,0.3)]" />
        <div className="min-w-0 flex-1">
          <div className="font-black text-[17px] leading-tight">小波</div>
          <div className="text-[11px] text-[#5b7398]">這台電腦內建的小幫手 · 回答僅供參考</div>
        </div>
        <div className="hidden sm:flex flex-col items-end gap-1 text-[10.5px] text-[#4f6a95]">
          <span className="flex items-center gap-1.5">
            風險
            <RiskMeter risk={game.risk} className="w-16" />
          </span>
          <span>
            第 {storyChapter(game)} 章 · 錢包 NT${game.money.toLocaleString()}
          </span>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-3 flex flex-col gap-2.5">
        <StoryNext />
        {msgs.map((m, i) => {
          if (m.kind === "text") {
            return m.from === "ai" ? (
              <Ai key={i}>
                <div className="px-3.5 py-2.5 whitespace-pre-wrap leading-6 text-[13px]">{m.text}</div>
              </Ai>
            ) : (
              <div
                key={i}
                className="self-end max-w-[78%] px-3.5 py-2 rounded-2xl rounded-br-md text-white text-[13px] leading-6 bg-gradient-to-b from-[#4b95ff] to-[#2563d8] shadow-[0_1px_2px_rgba(16,48,95,0.3)]"
              >
                {m.text}
              </div>
            );
          }

          if (m.kind === "menu") {
            const list = availableGuides(game);
            return (
              <Ai key={i} wide>
                <div className="p-2">
                  <div className="px-1.5 pb-1.5 text-[11px] text-[#5b7398]">選一個,我帶你做:</div>
                  <div className="flex flex-col gap-1">
                    {list.map((g) => {
                      const done = g.done(game);
                      return (
                        <button
                          key={g.id}
                          onClick={() => pick(g.id)}
                          className={`flex items-start gap-2.5 text-left px-2.5 py-2 rounded-xl hover:bg-[#eef6ff] ${done ? "opacity-60" : ""}`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 shrink-0 rounded-full flex items-center justify-center text-[10px] text-white ${
                              done ? "bg-[#2e9e3e]" : "bg-[#f2b230]"
                            }`}
                          >
                            {done ? "✓" : "•"}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-bold text-[13px]">{g.title}</span>
                            <span className="block text-[11px] text-[#5b7398]">{g.blurb}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Ai>
            );
          }

          const g = GUIDES.find((x) => x.id === m.id)!;
          const lastHint = m.step >= g.hints.length - 1;
          return (
            <Ai key={i} wide>
              <div className="p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[13.5px]">{g.title}</span>
                  {!m.full && (
                    <span className="flex gap-1">
                      {g.hints.map((_, k) => (
                        <span key={k} className={`w-1.5 h-1.5 rounded-full ${k <= m.step ? "bg-[#3f8cff]" : "bg-[#cfe2f6]"}`} />
                      ))}
                    </span>
                  )}
                </div>
                <div className="text-[10.5px] text-[#5b7398]">{m.full ? "完整詳解" : `提示 ${m.step + 1} / ${g.hints.length}`}</div>
                <div className="leading-6 whitespace-pre-wrap text-[13px]">{m.full ? g.full : g.hints[m.step]}</div>
                {m.full && g.legal && (
                  <div className="rounded-xl bg-[#fff6dc] border border-[#efd27a] p-2.5 text-[12px] leading-5 text-[#6b4a00]">⚠ {g.legal}</div>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {!m.full && !lastHint && (
                    <button className={chip} onClick={() => patchGuide(i, { step: m.step + 1 })}>
                      再給我一點提示
                    </button>
                  )}
                  {!m.full ? (
                    <button className={chip} onClick={() => patchGuide(i, { full: true })}>
                      直接看詳解
                    </button>
                  ) : (
                    <button className={chip} onClick={() => patchGuide(i, { full: false, step: 0 })}>
                      回到提示
                    </button>
                  )}
                  <button className={chip} onClick={() => ask("今天要做什麼?")}>
                    換一件事
                  </button>
                </div>
              </div>
            </Ai>
          );
        })}
        {typing && (
          <Ai>
            <div className="px-3.5 py-3 flex gap-1" aria-label="小波正在輸入">
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  className="w-1.5 h-1.5 rounded-full bg-[#8fb3e6] animate-bounce"
                  style={{ animationDelay: `${k * 0.15}s` }}
                />
              ))}
            </div>
          </Ai>
        )}
      </div>

      <div className="border-t border-[#cfe2f6] bg-white/80 px-3 pt-2 pb-2.5 space-y-2">
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => ask("今天要做什麼?")}
            className="px-3 py-1 text-[11px] rounded-full font-bold text-[#5c4a12] border border-[#d9b84a] bg-gradient-to-b from-[#fff3c4] to-[#ffd96a] hover:brightness-105"
          >
            今天要做什麼?
          </button>
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)} className={chip}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask(input)}
            className="flex-1 bg-white border border-[#9fbde6] rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[#3f8cff] placeholder:text-[#9aabc8]"
            placeholder="問小波,例如:壓縮檔密碼在哪?"
          />
          <button
            onClick={() => ask(input)}
            className="px-4 py-1.5 text-xs rounded-lg font-bold text-white border border-[#1d4fb8] bg-gradient-to-b from-[#5fa2ff] to-[#2563d8] hover:brightness-105"
          >
            送出
          </button>
        </div>
      </div>
    </div>
  );
}
