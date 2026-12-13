"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AppTile from "@/components/AppTile";
import { runCurl } from "@/lib/term/curl";
import { DEFAULT_GAME_STATE, type AppId } from "@/lib/types";

type WinId = "mail" | "term" | "chat";

const WINDOWS: Record<WinId, { title: string; icon: AppId; label: string; pos: string }> = {
  mail: { title: "郵件:收件匣", icon: "mail", label: "郵件", pos: "lg:left-[92px] lg:top-0 lg:w-[370px]" },
  term: { title: "終端機", icon: "terminal", label: "終端機", pos: "lg:right-0 lg:top-0 lg:w-[500px]" },
  chat: { title: "Wave 聊天:小文", icon: "chat", label: "聊天", pos: "lg:right-[70px] lg:top-[325px] lg:w-[360px]" },
};

const MAILS = [
  {
    from: "中間人",
    subject: "北灣小舖",
    body: "北灣小舖賣二手家具和露營用品,最近有人說搜尋頁會出現店家內部的資訊。委託人願意先談價錢,名字暫時不公開。",
    replies: [
      { text: "好,我接。", back: "很好。訂金晚點匯。查到什麼直接傳給我,不用讓店家知道。(他沒有給你任何授權文件。)" },
      { text: "讓我再想想。", back: "可以。不過想這個案子的人不只你一個。" },
      { text: "先跟店家確認授權。", back: "北灣小舖店長:我們沒有委託中間人,也不會用匿名帳號向學生收資料。謝謝你先來問。" },
    ],
  },
  {
    from: "資安概論 助教",
    subject: "期中小組報告:下週五繳交",
    body: "提醒各組:報告請說明你們測了什麼、有沒有取得授權、發現的問題要怎麼修。只貼攻擊畫面不給分。",
    replies: [
      { text: "收到,我們會附授權說明。", back: "好。授權範圍記得寫清楚對象、時間和可以用的方法。" },
      { text: "可以晚兩天嗎?", back: "原則上不行。先交大綱給我,卡在哪裡一起看。" },
    ],
  },
  {
    from: "學校資訊中心",
    subject: "【緊急】信箱將於 1 小時後停用",
    body: "寄件人:it-support@campus-verify.test。請立即點此重新驗證密碼。",
    replies: [
      { text: "馬上點連結驗證", back: "你中招了:寄件網域不是 campus.test,還用時限催你。先確認網域,再決定要不要點。" },
      { text: "回報給資訊中心", back: "判斷正確。假網域加上時間壓力,是很典型的釣魚信。" },
    ],
  },
];

const CHAT: { them: string; choices: { text: string; next: number }[] }[] = [
  { them: "欸,你這週又不出來吃飯喔?", choices: [{ text: "在趕資安報告", next: 1 }, { text: "有人出錢請我查網站", next: 2 }] },
  { them: "好啦。那報告寫完請你喝飲料。在查什麼?", choices: [{ text: "別人的訂單看不看得到", next: 3 }] },
  { them: "出錢的是誰啊?你有看到他店裡的同意書嗎?", choices: [{ text: "……沒有", next: 3 }] },
  { them: "查得到不代表可以看吧。先問店家啦。", choices: [{ text: "重新聊一次", next: 0 }] },
];

const FILES: Record<string, string> = {
  "readme.txt": "歡迎。這是一台假的電腦,怎麼打都不會壞。\n試試 cat 備忘.txt,或 search 資料庫",
  "備忘.txt": "助教說:先有授權,才叫測試。\n題庫在 /quiz,練習場在 /lab。",
  "密碼.txt": "cat: 密碼.txt: 密碼不該寫在文字檔裡。",
};
const COMMANDS = ["help", "ls", "cat", "search", "curl", "whoami", "date", "echo", "clear"];
const HELP = [
  "help                 這份清單",
  "ls / cat <檔名>      看檔案",
  "search <關鍵字>      查校園圖書館",
  "curl <網址>          送出請求(只到 .test 假主機)",
  "whoami / date / echo / clear",
  "↑↓ 翻歷史,Tab 補完",
];

function Mail() {
  const [open, setOpen] = useState<number | null>(null);
  const [replies, setReplies] = useState<Record<number, number>>({});
  const [seen, setSeen] = useState<number[]>([]);
  if (open === null) {
    return (
      <ul>
        {MAILS.map((m, i) => (
          <li key={m.subject}>
            <button onClick={() => { setOpen(i); setSeen([...seen, i]); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-left border-b border-[#2c2822] hover:bg-[#2f2a22]">
              <span className={`w-2 h-2 rounded-full shrink-0 ${seen.includes(i) ? "" : "bg-[#cfae74] vins-pulse"}`} />
              <span className="min-w-0">
                <span className={`block truncate ${seen.includes(i) ? "text-[#a8a091]" : "font-bold"}`}>{m.from}</span>
                <span className="block truncate text-[#a8a091]">{m.subject}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  }
  const mail = MAILS[open];
  const picked = replies[open];
  return (
    <div className="p-3 flex flex-col gap-2 vins-fadein">
      <button onClick={() => setOpen(null)} className="self-start text-[#cfae74] underline underline-offset-4">回收件匣</button>
      <div className="font-bold">{mail.from}:{mail.subject}</div>
      <p className="leading-7">{mail.body}</p>
      {picked === undefined ? (
        <div className="flex flex-wrap gap-2">
          {mail.replies.map((r, i) => (
            <button key={r.text} onClick={() => setReplies({ ...replies, [open]: i })} className="rounded-md border border-[#4a4439] bg-[#24211d] px-3 py-1.5 hover:bg-[#cfae74] hover:text-[#15130f]">
              {r.text}
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-md bg-[#24201a] border border-[#8a7448] p-3 leading-7 site-rise" role="status">
          <p>{mail.replies[picked].back}</p>
          <button onClick={() => { const next = { ...replies }; delete next[open]; setReplies(next); }} className="text-[#cfae74] underline underline-offset-4">換一個回法</button>
        </div>
      )}
    </div>
  );
}

function Chat() {
  const [log, setLog] = useState<{ me: boolean; text: string }[]>([{ me: false, text: CHAT[0].them }]);
  const [node, setNode] = useState(0);
  const [typing, setTyping] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [log, typing]);
  function pick(text: string, next: number) {
    setTyping(true);
    setLog((l) => (next === 0 ? [] : [...l, { me: true, text }]));
    setTimeout(() => {
      setLog((l) => [...l, { me: false, text: CHAT[next].them }]);
      setNode(next);
      setTyping(false);
    }, 700);
  }
  return (
    <div className="flex flex-col">
      <div ref={box} className="h-36 overflow-y-auto p-3 flex flex-col gap-2" aria-live="polite">
        {log.map((m, i) => (
          <span key={i} className={`site-rise max-w-[85%] rounded-2xl px-3 py-1.5 ${m.me ? "self-end bg-[#cfae74] text-[#15130f]" : "self-start bg-[#24211d]"}`}>{m.text}</span>
        ))}
        {typing && <span className="self-start text-[#a8a091] vins-pulse">輸入中…</span>}
      </div>
      <div className="flex flex-wrap gap-2 p-2 border-t border-[#2c2822]">
        {!typing && CHAT[node].choices.map((c) => (
          <button key={c.text} onClick={() => pick(c.text, c.next)} className="rounded-full border border-[#4a4439] px-3 py-1 hover:bg-[#2f2a22]">{c.text}</button>
        ))}
      </div>
    </div>
  );
}

function Terminal() {
  const [lines, setLines] = useState<string[]>(["VINS_OS 終端機。打 help 看指令,再按 Enter。"]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines]);

  async function exec(raw: string) {
    const line = raw.trim();
    if (!line) return;
    setHistory((h) => [...h, line]);
    setCursor(history.length + 1);
    setValue("");
    const [cmd, ...rest] = line.split(" ");
    const arg = rest.join(" ");
    if (cmd === "clear") return setLines([]);
    let out: string[];
    if (cmd === "help") out = HELP;
    else if (cmd === "ls") out = [Object.keys(FILES).join("   ")];
    else if (cmd === "cat") out = (FILES[arg] ?? `cat: ${arg || "?"}: 沒有這個檔案`).split("\n");
    else if (cmd === "whoami") out = ["student(訪客)"];
    else if (cmd === "date") out = [new Date().toLocaleString("zh-TW")];
    else if (cmd === "echo") out = [arg];
    else if (cmd === "search" || cmd === "curl") {
      const url = cmd === "search" ? `"http://library.campus.test/search?q=${encodeURIComponent(arg)}"` : arg;
      try {
        out = (await runCurl(url, DEFAULT_GAME_STATE)).lines;
      } catch {
        out = ["沙盒資料庫載入失敗,請重新整理頁面再試一次。"];
      }
    } else out = [`${cmd}: command not found(打 help 看看)`];
    setLines((l) => [...l, `$ ${line}`, ...out]);
  }

  return (
    <div className="bg-[#0b0a09] text-[#d9d3c6] font-mono text-[13px] leading-6 px-3 py-2" onClick={() => input.current?.focus()}>
      <div ref={box} className="h-44 overflow-y-auto whitespace-pre-wrap break-all" aria-live="polite">
        {lines.map((l, i) => (
          <div key={i} className={l.startsWith("$ ") ? "text-[#cfae74]" : undefined}>{l || " "}</div>
        ))}
      </div>
      <form className="flex gap-2 border-t border-[#2c2822] pt-1.5" onSubmit={(e) => { e.preventDefault(); exec(value); }}>
        <span className="text-[#cfae74]">$</span>
        <input
          ref={input}
          aria-label="終端機指令"
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const i = Math.max(0, Math.min(history.length, cursor + (e.key === "ArrowUp" ? -1 : 1)));
              setCursor(i);
              setValue(history[i] ?? "");
            } else if (e.key === "Tab" && value) {
              const hit = COMMANDS.find((c) => c.startsWith(value));
              if (hit) { e.preventDefault(); setValue(`${hit} `); }
            }
          }}
          placeholder="help"
          className="flex-1 min-w-0 bg-transparent outline-none"
        />
      </form>
      <div className="flex flex-wrap gap-2 pt-2">
        {["help", "ls", "cat readme.txt", "search 資料庫"].map((c) => (
          <button key={c} onClick={() => exec(c)} className="rounded border border-[#4a4439] px-2 text-[12px] hover:border-[#cfae74] hover:text-[#cfae74]">{c}</button>
        ))}
      </div>
    </div>
  );
}

const BODY: Record<WinId, () => React.ReactNode> = { mail: Mail, term: Terminal, chat: Chat };

export default function HomeDesktop() {
  const [order, setOrder] = useState<WinId[]>(["mail", "chat", "term"]);
  const [hidden, setHidden] = useState<WinId[]>([]);
  const [offset, setOffset] = useState<Record<WinId, { x: number; y: number }>>({ mail: { x: 0, y: 0 }, term: { x: 0, y: 0 }, chat: { x: 0, y: 0 } });
  const drag = useRef<{ id: WinId; x: number; y: number } | null>(null);

  const front = (id: WinId) => setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((w) => w !== id), id]));
  const show = (id: WinId) => { setHidden((h) => h.filter((w) => w !== id)); front(id); };
  const toggle = (id: WinId) => (hidden.includes(id) ? show(id) : setHidden((h) => [...h, id]));

  return (
    <div className="relative flex flex-col gap-4 lg:block lg:h-[580px]">
      <div className="flex gap-4 lg:absolute lg:left-0 lg:top-1 lg:flex-col lg:w-20 text-white">
        {(Object.keys(WINDOWS) as WinId[]).map((id) => (
          <button key={id} onClick={() => show(id)} className="flex flex-col items-center gap-1 rounded-md p-1 hover:bg-white/10 hover:-translate-y-0.5 transition drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            <AppTile id={WINDOWS[id].icon} size={48} />
            <span>{WINDOWS[id].label}</span>
          </button>
        ))}
        <Link href="/board" className="flex flex-col items-center gap-1 rounded-md p-1 hover:bg-white/10 hover:-translate-y-0.5 transition drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
          <AppTile id="notes" size={48} />
          <span>留言板</span>
        </Link>
      </div>

      {(Object.keys(WINDOWS) as WinId[]).map((id) => {
        const Body = BODY[id];
        return (
          <section
            key={id}
            aria-label={WINDOWS[id].title}
            onPointerDown={() => front(id)}
            style={{ zIndex: order.indexOf(id) + 1, translate: `${offset[id].x}px ${offset[id].y}px` }}
            className={`relative lg:absolute w-full ${WINDOWS[id].pos} rounded-sm overflow-hidden border-2 border-[#cfae74] bg-[#1b1916] text-[#efeae0] shadow-[0_22px_50px_-14px_rgba(8,24,70,0.6)] site-pop ${hidden.includes(id) ? "hidden" : ""}`}
          >
            <div
              className="luna-bar flex items-center justify-between pl-3 pr-1.5 h-8 text-white font-bold lg:cursor-move select-none touch-none"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("button") || !matchMedia("(min-width: 1024px)").matches) return;
                drag.current = { id, x: e.clientX - offset[id].x, y: e.clientY - offset[id].y };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d?.id === id) setOffset((o) => ({ ...o, [id]: { x: e.clientX - d.x, y: e.clientY - d.y } }));
              }}
              onPointerUp={() => (drag.current = null)}
            >
              <span className="truncate text-sm">{WINDOWS[id].title}</span>
              <button aria-label={`關閉${WINDOWS[id].label}`} onClick={() => toggle(id)} className="w-6 h-6 rounded bg-[#7a3b30] hover:brightness-110 leading-none">×</button>
            </div>
            <Body />
          </section>
        );
      })}
    </div>
  );
}
