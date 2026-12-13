"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { dispatch } from "@/lib/term/curl";
import type { HttpRequest } from "@/lib/term/types";

// Real form elements inside the in-game browser, wired to the exact same
// host routes the terminal's `curl` talks to — a player can find the same
// bugs by clicking and typing here, not only by learning curl syntax. The
// terminal stays the place for the full escalating hint ladder; these widgets
// just point back to it once something interesting happens.

async function call(host: string, method: "GET" | "POST", path: string, query: Record<string, string>, body: Record<string, string>) {
  const game = useDesktopStore.getState().game;
  const req: HttpRequest = { method, host, path, query, body, rawBody: "", headers: {} };
  const outcome = await dispatch(host, req, game);
  if ("error" in outcome) return { ok: false as const, message: outcome.error };
  if (outcome.patch) useDesktopStore.getState().patchGame(outcome.patch);
  const { status, statusText, headers, body: text } = outcome.response;
  const shown = [`HTTP/1.1 ${status} ${statusText}`, ...Object.entries(headers).map(([k, v]) => `${k}: ${v}`), "", text].join("\n");
  return { ok: true as const, status, body: shown, patch: outcome.patch, before: game };
}

const inputCls = "w-full rounded-lg border px-3 py-2 text-sm text-[#1d2b4d]";
const btnCls = "px-4 py-2 rounded-lg text-sm font-bold text-white bg-gradient-to-b from-[#4b95ff] to-[#1d56d0] disabled:opacity-50";
const resultCls = "rounded-lg bg-[#121a2e] text-[#d8dbe6] p-3 text-[11px] leading-relaxed whitespace-pre-wrap overflow-x-auto";
const noteCls = "text-[11.5px] text-[#4a5a85]";

export function LibrarySearchWidget() {
  const [q, setQ] = useState("");
  const [body, setBody] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim() || busy) return;
    setBusy(true);
    const r = await call("library.campus.test", "GET", "/search", { q }, {});
    if (r.ok) {
      setBody(r.body);
      if (r.patch?.flags?.lib_quote_tried && !r.before.flags.lib_quote_tried) {
        setNote("提示:你打的符號被當成一般文字處理了,查詢結構完全沒變——這就是參數化查詢。到終端機可以看到更完整的說明。");
      } else if (/['"-]/.test(q)) {
        setNote(null);
      } else {
        setNote("試著在關鍵字尾端加一個單引號(例如:資料庫'),看看會發生什麼事。");
      }
    } else {
      setBody(`錯誤:${r.message}`);
      setNote(null);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-xl border border-[#dbe6fb] p-4 space-y-3 bg-white/70">
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="輸入書名關鍵字,例如:資料庫" className={inputCls} />
        <button type="submit" disabled={busy} className={btnCls}>
          查詢
        </button>
      </div>
      {body && <pre className={resultCls}>{body}</pre>}
      {note && <p className={noteCls}>{note}</p>}
    </form>
  );
}

export function RangeLoginWidget() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [body, setBody] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = await call("range.lab.test", "POST", "/login", {}, { username, password });
    if (r.ok) {
      setBody(r.body);
      if (r.patch?.flags?.rangePracticeBypassed && !r.before.flags.rangePracticeBypassed) {
        setNote("你繞過登入了。到終端機打 man curl,或讀部落格第一課,看看發生了什麼事、下一步可以往哪裡查。");
      } else if (r.status === 401) {
        setNote("帳號或密碼不正確。密碼大概猜不到——但如果帳號欄本身能讓判斷式永遠成立呢?卡住的話,終端機會給更完整的分級提示。");
      } else {
        setNote(null);
      }
    } else {
      setBody(`錯誤:${r.message}`);
      setNote(null);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-xl border border-[#dbe6fb] p-4 space-y-2 bg-white/70">
      <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="帳號" className={inputCls} />
      <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密碼" className={inputCls} />
      <button type="submit" disabled={busy} className={`${btnCls} w-full`}>
        登入
      </button>
      {body && <pre className={resultCls}>{body}</pre>}
      {note && <p className={noteCls}>{note}</p>}
    </form>
  );
}

export const WIDGETS: Record<string, React.ComponentType> = {
  "library-search": LibrarySearchWidget,
  "range-login": RangeLoginWidget,
};
