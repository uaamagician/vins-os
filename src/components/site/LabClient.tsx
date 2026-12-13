"use client";

import { useState } from "react";
import SiteWindow from "@/components/SiteWindow";
import { dispatch } from "@/lib/term/curl";
import type { HttpRequest } from "@/lib/term/types";
import { DEFAULT_GAME_STATE } from "@/lib/types";

const input = "w-full rounded-md border border-[#9db8ea] bg-white px-3 py-2 text-[#13203f]";
const button = "rounded-md px-5 py-2 font-bold text-white bg-gradient-to-b from-[#4b95ff] to-[#1d56d0] disabled:opacity-50";
const screen = "font-mono text-[13px] leading-6 rounded-md bg-[#121a2e] text-[#d8dbe6] p-4 whitespace-pre-wrap break-all min-h-24";

interface Exchange {
  request: string;
  response: string;
}

// 練習場的請求跟遊戲裡是同一套後端,但不帶存檔:這裡怎麼試都不會改到遊戲進度。
async function send(req: HttpRequest): Promise<Exchange> {
  const form = new URLSearchParams(req.body).toString();
  const qs = new URLSearchParams(req.query).toString();
  const request = `${req.method} ${req.path}${qs ? `?${qs}` : ""} HTTP/1.1\nHost: ${req.host}${form ? `\n\n${form}` : ""}`;
  try {
    const out = await dispatch(req.host, req, DEFAULT_GAME_STATE);
    if ("error" in out) return { request, response: out.error };
    const r = out.response;
    const headers = Object.entries(r.headers).map(([k, v]) => `${k}: ${v}`);
    return { request, response: [`HTTP/1.1 ${r.status} ${r.statusText}`, ...headers, "", r.body].join("\n") };
  } catch {
    return { request, response: "沙盒資料庫載入失敗,請重新整理頁面再試一次。" };
  }
}

function ExchangeView({ value }: { value: Exchange | null }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="flex flex-col gap-1">
        <span className="font-bold text-sm">送出的請求</span>
        <pre className={screen}>{value?.request ?? "還沒送出。"}</pre>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-bold text-sm">收到的回應</span>
        <pre className={screen} aria-live="polite">{value?.response ?? "送出後會顯示在這裡。"}</pre>
      </div>
    </div>
  );
}

function LibraryTool() {
  const [q, setQ] = useState("資料庫");
  const [result, setResult] = useState<Exchange | null>(null);
  return (
    <>
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setResult(await send({ method: "GET", host: "library.campus.test", path: "/search", query: { q }, body: {}, rawBody: "", headers: {} }));
        }}
      >
        <input aria-label="書名關鍵字" value={q} onChange={(e) => setQ(e.target.value)} className={input} />
        <button className={`${button} shrink-0`}>查詢</button>
      </form>
      <ExchangeView value={result} />
      <p className="leading-8 text-[#4a5878]">試試在關鍵字後面加一個單引號。這個查詢是參數化的,所以符號只會被當成文字。</p>
    </>
  );
}

function LoginTool() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<Exchange | null>(null);
  return (
    <>
      <form
        className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
        onSubmit={async (e) => {
          e.preventDefault();
          setResult(await send({ method: "POST", host: "range.lab.test", path: "/login", query: {}, body: { username, password }, rawBody: "", headers: {} }));
        }}
      >
        <input aria-label="帳號" placeholder="帳號" value={username} onChange={(e) => setUsername(e.target.value)} className={input} />
        <input aria-label="密碼" placeholder="密碼" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        <button className={button}>登入</button>
      </form>
      <ExchangeView value={result} />
      <p className="leading-8 text-[#4a5878]">
        這個登入頁是刻意寫壞的。回應標頭裡的 x-debug-query 是後端實際執行的 SQL,看看你打的字跑到哪裡去了。
      </p>
    </>
  );
}

function CompareTool() {
  const [value, setValue] = useState("小明");
  return (
    <>
      <input aria-label="使用者輸入" value={value} onChange={(e) => setValue(e.target.value)} className={input} />
      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <span className="font-bold text-sm">字串拼接(危險)</span>
          <pre className={screen}>
            SELECT * FROM users{"\n"}WHERE username = &#39;<mark className="bg-[#ffb21e] text-[#13203f]">{value}</mark>&#39;
          </pre>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-bold text-sm">參數化查詢(安全)</span>
          <pre className={screen}>
            SELECT * FROM users{"\n"}WHERE username = ?{"\n\n"}參數:[ <mark className="bg-[#9fe8c7] text-[#13203f]">{JSON.stringify(value)}</mark> ]
          </pre>
        </div>
      </div>
      <p className="leading-8 text-[#4a5878]">
        輸入 <code className="font-mono">&#39; OR 1=1 --</code> 比較兩邊:左邊的句子結構變了,右邊只是多了一個奇怪的名字。
      </p>
    </>
  );
}

function EncodeTool() {
  const [text, setText] = useState("露營爐具 & 睡袋");
  return (
    <>
      <input aria-label="要編碼的文字" value={text} onChange={(e) => setText(e.target.value)} className={input} />
      <pre className={screen}>{encodeURIComponent(text)}</pre>
      <p className="leading-8 text-[#4a5878]">網址裡的空白、中文和 &amp; 這類符號要先編碼,伺服器才不會把它們當成分隔符號。</p>
    </>
  );
}

function PasswordTool() {
  const [pw, setPw] = useState("");
  const pool = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(pw) ? 33 : 0);
  const common = /password|p@ssw0rd|123456|qwerty|iloveyou|admin/i.test(pw);
  const bits = pw && !common ? Math.round(pw.length * Math.log2(pool)) : 0;
  const label = !pw ? "尚未輸入" : common ? "常見密碼,字典攻擊很快就中" : bits < 40 ? "弱" : bits < 70 ? "普通" : "強";
  return (
    <>
      <input aria-label="測試用密碼" placeholder="打一個假的密碼" value={pw} onChange={(e) => setPw(e.target.value)} className={input} autoComplete="off" />
      <div className="h-3 rounded-full bg-[#dbe7fb] overflow-hidden">
        <div className="h-full transition-all" style={{ width: `${Math.min(100, bits)}%`, background: bits < 40 ? "#e5532d" : bits < 70 ? "#e0a12b" : "#2e9e3e" }} />
      </div>
      <p className="font-bold" aria-live="polite">{label}{bits > 0 && `(約 ${bits} 位元)`}</p>
      <p className="leading-8 text-[#4a5878]">只在你的瀏覽器裡估算,不會送出或儲存。仍然請不要打你真正在用的密碼。估算沒有考慮你的個資,生日和名字實際上更好猜。</p>
    </>
  );
}

function HashTool() {
  const [text, setText] = useState("sunflower");
  const [rows, setRows] = useState<{ salt: string; hash: string }[]>([]);
  async function run(e: React.FormEvent) {
    e.preventDefault();
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + text));
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    setRows((r) => [{ salt, hash }, ...r].slice(0, 4));
  }
  return (
    <>
      <form className="flex gap-2" onSubmit={run}>
        <input aria-label="要雜湊的文字" value={text} onChange={(e) => setText(e.target.value)} className={input} />
        <button className={`${button} shrink-0`}>加鹽雜湊</button>
      </form>
      <pre className={screen}>{rows.length ? rows.map((r) => `salt=${r.salt}\nsha256=${r.hash}`).join("\n\n") : "按幾次按鈕,比較同一段文字的結果。"}</pre>
      <p className="leading-8 text-[#4a5878]">鹽不同,同一個密碼的雜湊就完全不同。這裡用 SHA-256 示範原理;實際保存密碼要用 bcrypt 或 Argon2 這類刻意算得慢的演算法。</p>
    </>
  );
}

const TOOLS = [
  { id: "library", name: "館藏查詢", Tool: LibraryTool },
  { id: "login", name: "登入靶場", Tool: LoginTool },
  { id: "compare", name: "拼接與參數化", Tool: CompareTool },
  { id: "encode", name: "網址編碼", Tool: EncodeTool },
  { id: "password", name: "密碼強度", Tool: PasswordTool },
  { id: "hash", name: "加鹽雜湊", Tool: HashTool },
];

export default function LabClient() {
  const [active, setActive] = useState(TOOLS[0].id);
  const current = TOOLS.find((t) => t.id === active) ?? TOOLS[0];
  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" className="flex flex-wrap gap-2">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={t.id === active}
            onClick={() => setActive(t.id)}
            className={`glow-btn rounded-full px-5 py-2 font-bold ${t.id === active ? "bg-[#7dffc3] text-[#0a0c2a]" : "glass"}`}
            style={{ "--hue": "#7dffc3" } as React.CSSProperties}
          >
            {t.name}
          </button>
        ))}
      </div>
      <SiteWindow title={current.name}>
        <div className="p-4 sm:p-6 flex flex-col gap-4">
          <current.Tool />
        </div>
      </SiteWindow>
    </div>
  );
}
