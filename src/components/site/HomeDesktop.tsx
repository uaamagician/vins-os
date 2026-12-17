"use client";

import Signal from "../effects/Signal";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import AppTile from "@/components/AppTile";
import LiveChat from "@/components/site/LiveChat";
import TermLine, { PROMPT } from "@/components/TermLine";
import { runCurl } from "@/lib/term/curl";
import { DEFAULT_GAME_STATE, type AppId } from "@/lib/types";

type WinId = "mail" | "term" | "chat";

const WINDOWS: Record<WinId, { title: string; icon: AppId; label: string; pos: string }> = {
  mail: { title: "郵件:收件匣", icon: "mail", label: "郵件", pos: "lg:left-[92px] lg:top-0 lg:w-[370px]" },
  term: { title: "終端機", icon: "terminal", label: "終端機", pos: "lg:right-0 lg:top-0 lg:w-[500px]" },
  chat: { title: "Wave 聊天室", icon: "chat", label: "聊天", pos: "lg:right-[70px] lg:top-[325px] lg:w-[360px]" },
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

const SEARCH = 'curl -i "http://library.campus.test/search?q=SQL"';
const FILES: Record<string, string> = {
  "readme.txt": "沙盒終端機:所有請求都在你的瀏覽器裡執行,只能連到 *.test 虛構主機。\n先讀 scope.txt 再開始。",
  "scope.txt": "授權範圍:library.campus.test 的公開查詢。\n範圍以外的主機,未取得書面同意前不得測試。",
};
const COMMANDS = ["help", "ls", "cat", "curl", "whoami", "uname", "date", "echo", "clear"];
const HELP = [
  "檔案   ls  cat <file>",
  "網路   curl [-i] <url>",
  "系統   whoami  uname -a  date  echo  clear",
  "↑↓ 瀏覽歷史,Tab 補完",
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
            <button onClick={() => { setOpen(i); setSeen([...seen, i]); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-left border-b border-[#e3ebfb] hover:bg-[#fff3c4]">
              <span className={`w-2 h-2 rounded-full shrink-0 ${seen.includes(i) ? "" : "bg-[#1f5fd6] vins-pulse"}`} />
              <span className="min-w-0">
                <span className={`block truncate ${seen.includes(i) ? "text-[#4a5878]" : "font-bold"}`}>{m.from}</span>
                <span className="block truncate text-[#4a5878]">{m.subject}</span>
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
      <button onClick={() => setOpen(null)} className="self-start text-[#1f5fd6] underline underline-offset-4">回收件匣</button>
      <div className="font-bold">{mail.from}:{mail.subject}</div>
      <p className="leading-7">{mail.body}</p>
      {picked === undefined ? (
        <div className="flex flex-wrap gap-2">
          {mail.replies.map((r, i) => (
            <button key={r.text} onClick={() => setReplies({ ...replies, [open]: i })} className="rounded-md border border-[#9db8ea] bg-[#eef4fc] px-3 py-1.5 hover:bg-[#1f5fd6] hover:text-white">
              {r.text}
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-md bg-[#fffbe6] border border-[#e3c86a] p-3 leading-7 site-rise" role="status">
          <p>{mail.replies[picked].back}</p>
          <button onClick={() => { const next = { ...replies }; delete next[open]; setReplies(next); }} className="text-[#1f5fd6] underline underline-offset-4">換一個回法</button>
        </div>
      )}
    </div>
  );
}

function Terminal({ run }: { run: number }) {
  const [typing, setTyping] = useState("");
  const [lines, setLines] = useState<string[]>(["VINS_OS  /  校園圖書館", "$ cat scope.txt", "練習範圍　公開館藏", "查詢關鍵字　SQL", "", "點一下手，看看圖書館回傳了什麼。"]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines, typing]);

  async function exec(raw: string, demo = false) {
    const line = raw.trim();
    if (!line) return;
    setHistory((h) => [...h, line]);
    setCursor(history.length + 1);
    if (!demo) setValue("");
    const [cmd, ...rest] = line.split(" ");
    const arg = rest.join(" ");
    if (cmd === "clear") return setLines([]);
    let out: string[];
    if (cmd === "help") out = HELP;
    else if (cmd === "ls") out = [Object.keys(FILES).join("   ")];
    else if (cmd === "cat") out = (FILES[arg] ?? `cat: ${arg || "?"}: 沒有這個檔案`).split("\n");
    else if (cmd === "whoami") out = ["student"];
    else if (cmd === "uname") out = [arg === "-a" ? "VINS 2.4.0-sandbox #1 wasm32 sql.js GNU/Linux" : "VINS"];
    else if (cmd === "date") out = [new Date().toString()];
    else if (cmd === "echo") out = [arg];
    else if (cmd === "curl") {
      try {
        out = (await runCurl(arg, DEFAULT_GAME_STATE)).lines;
      } catch {
        out = ["沙盒資料庫載入失敗,請重新整理頁面再試一次。"];
      }
    } else out = [`${cmd}: command not found`];
    setLines((l) => [...l, `${PROMPT} ${line}`, ...out]);
  }

  const demoSearch = useEffectEvent(() => { void exec(SEARCH, true); });
  useEffect(() => {
    if (!run) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.closest("section")?.scrollIntoView({
      behavior: reduced ? "instant" : "smooth", block: "nearest"
    });
    let n = 0;
    const timer = window.setInterval(() => {
      n += reduced ? SEARCH.length : 2;
      if (n >= SEARCH.length) {
        clearInterval(timer);
        setTyping("");
        demoSearch();
      } else setTyping(SEARCH.slice(0, n));
    }, reduced ? 1 : 42);
    return () => clearInterval(timer);
  }, [run]);
  return (
    <div className="bg-[#0c0f16]/90 text-[#c9d1e0] font-mono text-[12.5px] leading-6 px-3 py-2" onClick={(e) => { if (!(e.target as HTMLElement).closest("button") && matchMedia("(pointer:fine)").matches) input.current?.focus(); }}>
      <div ref={box} className="h-44 overflow-y-auto whitespace-pre-wrap break-all" aria-live="polite">
        {lines.map((l, i) => (
          <TermLine key={i} line={l} />
        ))}
        {typing && <div aria-hidden className="break-all text-[#7dffc3]">$ {typing}▌</div>}
      </div>
      {run > 0 && <span key={run} aria-hidden className="query-scan" />}
      <form className="flex gap-2 border-t border-[#2a3350] pt-1.5" onSubmit={(e) => { e.preventDefault(); exec(value); }}>
        <span className="text-[#5ee6a8]">$</span>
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
        {["help", "cat scope.txt", "uname -a"].map((c) => (
          <button key={c} onClick={() => exec(c)} className="rounded border border-[#394469] px-2 text-[12px] hover:border-[#7dffc3] hover:text-[#7dffc3]">{c}</button>
        ))}
      </div>
    </div>
  );
}

export default function HomeDesktop() {
  const [run, setRun] = useState(0);
  const [preview, setPreview] = useState<WinId>("term");
  const [order, setOrder] = useState<WinId[]>(["mail", "chat", "term"]);
  const [hidden, setHidden] = useState<WinId[]>([]);
  const [offset, setOffset] = useState<Record<WinId, { x: number; y: number }>>({ mail: { x: 0, y: 0 }, term: { x: 0, y: 0 }, chat: { x: 0, y: 0 } });
  const drag = useRef<{ id: WinId; x: number; y: number } | null>(null);

  const front = (id: WinId) => setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((w) => w !== id), id]));
  const show = (id: WinId) => { setPreview(id); setHidden((h) => h.filter((w) => w !== id)); front(id); };
  const query = () => { show("term"); setRun(r => r + 1); };
  const toggle = (id: WinId) => (hidden.includes(id) ? show(id) : setHidden((h) => [...h, id]));

  return (
    <div className="relative flex flex-col gap-4 lg:block lg:h-[580px]">
      <div className="grid grid-cols-4 border-y border-[#b9cae6] max-lg:bg-white/85 max-lg:backdrop-blur-sm lg:border-0 lg:flex lg:gap-4 lg:absolute lg:left-0 lg:top-1 lg:flex-col lg:w-20 text-[#10315d] lg:text-white">
        {(Object.keys(WINDOWS) as WinId[]).map((id) => (
          <button key={id} aria-pressed={id === preview} onClick={() => show(id)} className="relative flex flex-col items-center text-sm gap-1 rounded-md p-1 max-lg:py-3 max-lg:rounded-none max-lg:text-[#5a6e93] max-lg:aria-pressed:text-[#10315d] max-lg:aria-pressed:font-bold max-lg:drop-shadow-none max-lg:after:absolute max-lg:after:bottom-0 max-lg:after:inset-x-6 max-lg:after:h-[3px] max-lg:after:bg-[#1f5fd6] max-lg:after:scale-x-0 max-lg:aria-pressed:after:scale-x-100 max-lg:after:transition-transform lg:hover:bg-white/25 lg:hover:-translate-y-0.5 transition drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            <AppTile id={WINDOWS[id].icon} size={48} />
            <span>{WINDOWS[id].label}</span>
          </button>
        ))}
        <Link href="/board" className="relative flex flex-col items-center text-sm gap-1 rounded-md p-1 max-lg:py-3 max-lg:rounded-none max-lg:text-[#5a6e93] max-lg:aria-pressed:text-[#10315d] max-lg:aria-pressed:font-bold max-lg:drop-shadow-none max-lg:after:absolute max-lg:after:bottom-0 max-lg:after:inset-x-6 max-lg:after:h-[3px] max-lg:after:bg-[#1f5fd6] max-lg:after:scale-x-0 max-lg:aria-pressed:after:scale-x-100 max-lg:after:transition-transform lg:hover:bg-white/25 lg:hover:-translate-y-0.5 transition drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
          <AppTile id="notes" size={48} />
          <span>留言板</span>
        </Link>
      </div>

      {(Object.keys(WINDOWS) as WinId[]).map((id) => {

        return (
          <section
            key={id}
            aria-label={WINDOWS[id].title}
            onPointerDown={() => front(id)}
            style={{ zIndex: order.indexOf(id) + 1, translate: `${offset[id].x}px ${offset[id].y}px` }}
            className={`relative ${preview !== id ? "max-lg:hidden" : ""} lg:absolute w-full ${WINDOWS[id].pos} rounded-[10px] ${id === "term" ? "terminal-stage" : "overflow-hidden"} border-2 border-[#1f5fd6]/70 bg-white/75 backdrop-blur-xl text-[#13203f] shadow-[0_22px_50px_-14px_rgba(8,24,70,0.6)] site-pop ${hidden.includes(id) ? "lg:hidden" : ""}`}
          >
            {id === "term" && <Signal scene="home" onRun={query} run={run} />}
            <div
              className="luna-bar opacity-95 flex items-center justify-between pl-3 pr-1.5 h-8 text-white font-bold lg:cursor-move select-none lg:touch-none"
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
              {id === "term" && <button className="terminal-run" onClick={query}>▶ 查詢圖書館<span key={run} aria-hidden className={run ? "terminal-wave" : ""} /></button>}
              <button aria-label={`關閉${WINDOWS[id].label}`} onClick={() => toggle(id)} className="hidden lg:block w-6 h-6 rounded bg-[#d9532c] hover:brightness-110 leading-none">×</button>
            </div>
            {id === "term" ? <Terminal run={run} /> : id === "mail" ? <Mail /> : <LiveChat />}
          </section>
        );
      })}
    </div>
  );
}
