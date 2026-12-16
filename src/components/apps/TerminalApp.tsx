"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { usePhone } from "@/lib/usePhone";
import { activeQuest } from "@/lib/quest";
import { gigFiles } from "@/lib/gigs";
import { runPipeline, TEXT_TOOLS } from "@/lib/term/text";
import TermLine, { PROMPT } from "@/components/TermLine";
import { runCurl } from "@/lib/term/curl";
import { dotCommand, knownDatabases, runQuery } from "@/lib/term/sqlite";

// A real-syntax terminal: HTTP requests go through `curl`, SQL practice goes
// through a `sqlite3` console. Nothing here ever leaves the sql.js sandbox in
// src/lib/sandboxDb.ts — the hostnames all end in .test, the one TLD RFC 2606
// reserves for addresses that can never resolve to anything real.

type Mode = "shell" | "sqlite";

const FILES: Record<string, string> = {
  "scope.txt": `# 測試授權範圍
目標主機   library.campus.test(公開查詢)、range.lab.test(練習靶場)
允許行為   送出請求、觀察回應、記錄結果
禁止行為   對未列出的主機測試、下載或散布他人資料
備註       其他主機需取得擁有者書面同意`,
  "cheatsheet.md": `# 指令速查

## HTTP
curl [-i] [-X GET|POST] [-d 'k=v&k2=v2'] [-H 'Header: value'] <url>
  -i    顯示狀態列與回應標頭
  -d    送出表單資料(方法自動改為 POST)
  -H    加入請求標頭

## SQLite
sqlite3 <db>          開啟資料庫主控台
.tables               列出資料表
.schema [table]       顯示建表語法
.headers on|off       是否輸出欄位名稱
.quit                 離開

## 文字處理
urlencode '<text>'    將文字轉為 URL 編碼
grep [-i -v -c] <字串> <檔案>
cut -d ' ' -f <n> <檔案>   取第 n 欄
sort / uniq -c / wc -l     排序、計數
head / tail -n <n>         前後幾行
sha256sum [--lines] <檔案>
指令 | 指令                 把輸出接給下一個指令`,
};

const page = (name: string, summary: string, synopsis: string, options: string[], examples: string[]) => [
  "NAME",
  `    ${name} - ${summary}`,
  "SYNOPSIS",
  `    ${synopsis}`,
  ...(options.length ? ["DESCRIPTION", ...options.map((o) => `    ${o}`)] : []),
  "EXAMPLES",
  ...examples.map((e) => `    ${e}`),
];

const HELP: Record<string, string[]> = {
  curl: page(
    "curl",
    "傳送 HTTP 請求(僅限 *.test 沙盒主機)",
    "curl [-i] [-X GET|POST] [-d data] [-H header] <url>",
    ["-i  一併輸出狀態列與回應標頭", "-d  表單資料,未指定 -X 時使用 POST", "-X  指定請求方法", "-H  附加請求標頭"],
    ['curl -i "http://library.campus.test/search?q=SQL"']
  ),
  sqlite3: page("sqlite3", "SQLite 命令列主控台", "sqlite3 <db>", [`可用資料庫:${knownDatabases().join(", ")}`, "主控台內輸入 .help 查看點指令,其餘視為 SQL 執行。"], ["sqlite3 course.db"]),
  urlencode: page("urlencode", "URL 百分比編碼", "urlencode <text>", ["空白、引號等字元須編碼後才能放入網址。"], ['urlencode "資料庫 系統"']),
  grep: page("grep", "搜尋檔案中符合的行", "grep <pattern> <file>", [], ["grep curl cheatsheet.md"]),
  cat: page("cat", "輸出檔案內容", "cat <file>", [], ["cat scope.txt"]),
};

const CMDS = ["help", "man", "clear", "history", "ls", "cat", "head", "tail", "grep", "cut", "sort", "uniq", "wc", "echo", "sha256sum", "pwd", "whoami", "id", "uname", "date", "urlencode", "curl", "sqlite3", "status"];

interface Suggestion {
  label: string;
  fill: string;
  desc: string;
}

function rank<T>(items: T[], key: (t: T) => string, q: string): T[] {
  const pre = items.filter((i) => key(i).startsWith(q));
  const mid = items.filter((i) => !key(i).startsWith(q) && key(i).includes(q));
  return [...pre, ...mid];
}

export default function TerminalApp() {
  const [lines, setLines] = useState<string[]>([
    "VINS/OS sandbox shell (tty1)",
    "網路:僅可連線至 *.test 虛構主機,所有請求均在本機沙盒執行。",
    "輸入 help 查看指令;測試前請先閱讀 scope.txt。",
  ]);
  const [input, setInput] = useState("");
  const [sel, setSel] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<Mode>("shell");
  const [sqliteDb, setSqliteDb] = useState<string | null>(null);
  const [sqliteHeaders, setSqliteHeaders] = useState(false);

  // Escalating-hint counters, one per teaching target. Reset on success.
  const [fails, setFails] = useState<Record<string, number>>({});

  const chapter = useDesktopStore((s) => s.game.chapter);
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  function print(...out: string[]) {
    setLines((l) => [...l, ...out]);
  }

  function bumpFail(key: string): number {
    const n = (fails[key] ?? 0) + 1;
    setFails((f) => ({ ...f, [key]: n }));
    return n;
  }
  function clearFail(key: string) {
    setFails((f) => (f[key] ? { ...f, [key]: 0 } : f));
  }

  // Stay out of the way at first: one short nudge only after several misses.
  function teachRangeLogin(n: number) {
    if (n === 3) {
      print("[提示] 帳號後面多打一個單引號 ' 看看。回應從 401 變 500,代表你打的字改到 SQL 了。");
    } else if (n === 6) {
      print("[提示] SQL 裡 -- 後面的東西會被當註解。能不能讓密碼那段失效?");
    } else if (n >= 10 && n % 5 === 0) {
      print("[提示] 帳號填 admin' -- ,密碼隨便打:", `  curl -i -X POST -d "username=admin' --&password=x" http://range.lab.test/login`);
    }
  }

  function teachSearchLeak(n: number, host: string, table: string, cols: string) {
    if (n === 1) {
      print(`[分析] ${host}/search 將參數 q 串接進 LIKE '%<q>%',回應固定兩個欄位。`);
    } else if (n === 2) {
      print(`[分析] UNION SELECT 可將另一張資料表(${table})的結果併入回應,欄位數與型別須對應:${cols}`);
    } else if (n === 3) {
      print(
        `[分析] 以 ' 結束字串,接 UNION SELECT ${cols} FROM ${table},再以 -- 註解剩餘語法。送出前需編碼:`,
        `  urlencode "x' UNION SELECT ${cols} FROM ${table} --"`
      );
    } else if (n >= 5) {
      const enc = encodeURIComponent(`x' UNION SELECT ${cols} FROM ${table} --`);
      print(`[分析] 解法:curl "http://${host}/search?q=${enc}"`);
    }
  }

  async function runShellLine(raw: string) {
    const trimmed = raw.trim();
    print(`${PROMPT} ${raw}`);
    if (!trimmed) return;

    const sp = trimmed.indexOf(" ");
    const verb = sp === -1 ? trimmed : trimmed.slice(0, sp);
    const rest = sp === -1 ? "" : trimmed.slice(sp + 1).trim();

    if (verb === "help") {
      if (rest && HELP[rest]) {
        print(...HELP[rest]);
      } else {
        print(
          "檔案     ls  cat  head  tail  grep  cut  sort  uniq  wc  pwd   (可用 | 串接)",
          "雜湊     echo  sha256sum",
          "網路     curl  urlencode",
          "資料庫   sqlite3",
          "系統     whoami  id  uname  date  history  clear  status",
          "說明     man <指令>,或 cat cheatsheet.md"
        );
      }
      return;
    }
    if (verb === "man") {
      if (!rest) return print("usage: man <command>");
      print(...(HELP[rest] ?? [`No manual entry for ${rest}`]));
      return;
    }
    if (verb === "clear") {
      setLines([]);
      return;
    }
    if (verb === "history") {
      print(...(history.length ? history.map((h, i) => `  ${i + 1}  ${h}`) : ["(沒有紀錄)"]));
      return;
    }
    const files = { ...FILES, ...gigFiles(useDesktopStore.getState().game) };
    if (verb === "ls") {
      print(Object.keys(files).join("  "));
      return;
    }
    if (TEXT_TOOLS.includes(verb)) {
      print(...(await runPipeline(trimmed, files)));
      return;
    }
    if (verb === "pwd") return print("/home/student");
    if (verb === "whoami") return print("student");
    if (verb === "id") return print("uid=1000(student) gid=1000(student) groups=1000(student)");
    if (verb === "uname") return print(rest === "-a" ? "VINS 2.4.0-sandbox #1 wasm32 sql.js GNU/Linux" : "VINS");
    if (verb === "date") return print(new Date().toString());
    if (verb === "status") {
      print(`章節 ${chapter}　風險值 ${risk}　金錢 NT$${money}`);
      return;
    }
    if (verb === "urlencode") {
      if (!rest) return print("usage: urlencode <text>");
      print(encodeURIComponent(rest.replace(/^["']|["']$/g, "")));
      return;
    }

    if (verb === "curl") {
      const before = useDesktopStore.getState().game;
      const { lines: out, patch, host, path, status } = await runCurl(rest, before);
      print(...out);

      if (host && path && status !== undefined) {
        const key = `${host}${path}`;
        const failed = status >= 400;

        if (host === "range.lab.test" && path === "/login") {
          if (failed) teachRangeLogin(bumpFail(key));
          else clearFail(key);
        } else if (path === "/search" && host !== "library.campus.test") {
          const leakedBefore =
            host === "northbay.shop.test" ? before.flags.northbayLeaked : host === "pulse.social.test" ? before.flags.pulseLeaked : before.flags.reviewLeaked;
          if (!leakedBefore && patch?.flags) {
            clearFail(key);
          } else if (!failed && !leakedBefore) {
            const table = host === "northbay.shop.test" ? "admin_notes" : host === "pulse.social.test" ? "private_logs" : "vendor_accounts";
            const cols = host === "glowdesk.biz.test" ? "account, token" : "note, 0";
            teachSearchLeak(bumpFail(key), host, table, cols);
          }
        } else if (host === "library.campus.test") {
          if (patch?.flags?.lib_search && !before.flags.lib_search) {
            print("[分析] 此端點使用參數化查詢(curl -i 可見 x-debug-query 與 params)。嘗試在關鍵字中加入引號:q=資料庫'");
          }
          if (patch?.flags?.lib_quote_tried && !before.flags.lib_quote_tried) {
            print(
              "[分析] 引號被視為資料而非語法,查詢結構未改變,這是參數化查詢的效果。",
              "下一步比較未參數化的端點:curl -i -X POST -d 'username=admin&password=x' http://range.lab.test/login"
            );
          }
        } else if (host === "northbay.shop.test" && path === "/order") {
          if (status === 200 && patch?.flags?.northbayIdorLeaked && !before.flags.northbayIdorLeaked) {
            print("[分析] 成功讀取他人訂單:伺服器僅確認資料存在,未驗證擁有者。分類:存取控制失效(IDOR,OWASP A01)。");
          } else if (status === 200 && !before.flags.northbayIdorLeaked) {
            print("[分析] id=1002 為你的測試訂單。比較其他編號(1001、1003、1004)的回應,確認是否檢查擁有者。");
          } else if (status === 404) {
            print("[分析] 此編號不存在。訂單編號為 1001 起的連續整數,可預測的識別碼會放大越權風險。");
          }
        } else if (host === "northbay.shop.test" && path === "/review") {
          if (status === 201 && patch?.flags?.northbayXssStored && !before.flags.northbayXssStored) {
            print("[分析] 含標籤的內容已被儲存。讀取列表確認是否原樣回傳:curl -i \"http://northbay.shop.test/reviews?product=露營爐具\"");
          } else if (status === 201) {
            print("[分析] 評論已儲存。若內容包含 <script> 標籤且輸出時未跳脫,會發生什麼?");
          }
        }
      }

      if (patch) {
        patchGame(patch);
        if (patch.flags?.rangePracticeBypassed && !before.flags.rangePracticeBypassed) {
          pushToast("找到一個繞過登入的輸入,知識庫新增了內容。", "good", "knowledge");
        } else if (
          (patch.flags?.northbayLeaked && !before.flags.northbayLeaked) ||
          (patch.flags?.pulseLeaked && !before.flags.pulseLeaked) ||
          (patch.flags?.reviewLeaked && !before.flags.reviewLeaked)
        ) {
          pushToast("查詢洩漏了不該公開的資料。回案源看看下一步。", "warn", "gigs");
        } else if (patch.flags?.northbayIdorLeaked && !before.flags.northbayIdorLeaked) {
          pushToast("查到了別人的訂單。知識庫新增了「IDOR」的內容。", "warn", "knowledge");
        } else if (patch.flags?.northbayXssStored && !before.flags.northbayXssStored) {
          pushToast("評論裡的標籤被原封不動存起來了。知識庫新增了「儲存型 XSS」的內容。", "warn", "knowledge");
        } else if (patch.flags?.lib_search && !before.flags.lib_search) {
          pushToast("完成第一次資料庫查詢。", "good", "terminal");
        }
      }
      return;
    }

    if (verb === "sqlite3") {
      if (!rest) return print("usage: sqlite3 <db>");
      if (!knownDatabases().includes(rest)) {
        print(`sqlite3: Error: unable to open database "${rest}": no such database`, `可用資料庫:${knownDatabases().join(", ")}`);
        return;
      }
      setSqliteDb(rest);
      setSqliteHeaders(false);
      setMode("sqlite");
      print("SQLite version 3 (sql.js)", `Connected to ${rest}. Enter ".help" for usage hints.`);
      return;
    }

    print(`${verb}: command not found`);
  }

  async function runSqliteLine(raw: string) {
    print(`sqlite> ${raw}`);
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed === ".quit" || trimmed === ".exit") {
      setMode("shell");
      setSqliteDb(null);
      return;
    }
    if (trimmed === ".headers on" || trimmed === ".headers off") {
      setSqliteHeaders(trimmed.endsWith("on"));
      return;
    }
    if (trimmed.startsWith(".")) {
      print(...(await dotCommand(sqliteDb!, trimmed)));
      return;
    }
    const sql = trimmed.replace(/;$/, "");
    print(...(await runQuery(sqliteDb!, sql, sqliteHeaders)));
  }

  async function run(raw: string) {
    if (raw.trim()) {
      setHistory((h) => [...h, raw]);
      setHistIdx(null);
    }
    if (mode === "sqlite") await runSqliteLine(raw);
    else await runShellLine(raw);
    setInput("");
  }

  const suggestions: Suggestion[] =
    mode === "shell" && input && !input.includes(" ")
      ? rank(CMDS, (c) => c, input.toLowerCase())
          .filter((c) => c !== input)
          .map((c) => ({ label: c, fill: `${c} `, desc: HELP[c]?.[0] ?? "" }))
      : [];
  const active = suggestions[Math.min(sel, Math.max(0, suggestions.length - 1))];

  function accept(sg: Suggestion) {
    setInput(sg.fill);
    setSel(0);
    inputRef.current?.focus();
  }

  const phone = usePhone();
  // the command the current task already spells out, so it needn't be retyped on a phone
  const quest = useDesktopStore((s) => activeQuest(s.game)?.step);
  const taskCommand = quest?.app === "terminal" ? quest.note.match(/curl [^,，。]+/)?.[0] : undefined;
  // a phone keyboard hides these behind two layers, and curl and SQL need them
  function type(text: string) {
    const el = inputRef.current;
    if (!el) return;
    const from = el.selectionStart ?? input.length;
    const to = el.selectionEnd ?? from;
    setInput(input.slice(0, from) + text + input.slice(to));
    requestAnimationFrame(() => el.setSelectionRange(from + text.length, from + text.length));
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      run(input);
      setSel(0);
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (active) accept(active);
    } else if (suggestions.length > 0 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const n = suggestions.length;
      setSel((i) => (e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n));
    } else if (suggestions.length === 0 && (e.key === "ArrowUp" || e.key === "ArrowDown") && history.length > 0) {
      e.preventDefault();
      const dir = e.key === "ArrowUp" ? -1 : 1;
      const base = histIdx === null ? history.length : histIdx;
      const next = Math.max(0, Math.min(history.length, base + dir));
      setHistIdx(next === history.length ? null : next);
      setInput(next === history.length ? "" : history[next]);
    }
  }

  return (
    <div className="flex flex-col h-full font-mono text-[12.5px] leading-[1.65] bg-[#0c0f16] text-[#c9d1e0]" onClick={() => !window.getSelection()?.toString() && inputRef.current?.focus()}>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3">
        {lines.map((l, i) => (
          <TermLine key={i} line={l} />
        ))}
      </div>
      {suggestions.length > 0 && (
        <div className="border-t border-[#2a2e38] bg-[#1b1e27] px-3 py-1.5">
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((sg, i) => (
              <button
                key={sg.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => accept(sg)}
                className={`px-2 py-0.5 rounded-md border ${
                  i === sel ? "bg-[#2b6f55] border-[#3ddc97] text-white" : "border-[#3a3f4b] text-[#aab0c0] hover:bg-white/5"
                }`}
              >
                {sg.label}
              </button>
            ))}
          </div>
          {active?.desc && (
            <div className="mt-1 text-[10px] text-[#7a8094]">
              {active.desc}　<span className="text-[#5a6074]">Tab 或點一下補完 · ↑↓ 切換</span>
            </div>
          )}
        </div>
      )}
      {phone && (
        <div className="shrink-0 border-t border-[#2a2e38] bg-[#151922]" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-1.5 overflow-x-auto px-2 py-1.5 [scrollbar-width:none]">
            {taskCommand && (
              <button onClick={() => { setInput(taskCommand); inputRef.current?.focus(); }} className="h-9 shrink-0 rounded-lg border border-[#ffd34e] bg-[#4a3b0c] px-3 font-bold text-[#ffe28a]">
                填入任務指令
              </button>
            )}
            {["help", "ls", "cat scope.txt", "clear"].map((c) => (
              <button key={c} onClick={() => run(c)} className="h-9 shrink-0 rounded-lg border border-[#2b6f55] bg-[#14372b] px-3 text-[#8ff0c4]">
                {c}
              </button>
            ))}
            {history.length > 0 && (
              <button onClick={() => { setInput(history[history.length - 1]); inputRef.current?.focus(); }} className="h-9 shrink-0 rounded-lg border border-[#3a3f4b] px-3 text-[#aab0c0]">
                ↑ 上一個
              </button>
            )}
          </div>
          <div className="flex gap-1 overflow-x-auto px-2 pb-1.5 [scrollbar-width:none]">
            {["'", '"', "-", "/", ":", ".", "=", "&", "|", "#", "?", "<", ">"].map((k) => (
              // keep the keyboard up while tapping a symbol
              <button key={k} aria-label={`輸入 ${k}`} onPointerDown={(e) => e.preventDefault()} onClick={() => type(k)} className="h-9 min-w-9 shrink-0 rounded-lg bg-[#262b36] text-base text-white active:bg-[#2b6f55]">
                {k}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-center border-t border-[#2a2e38] px-3 py-2">
        <span className="mr-2 text-[#5ee6a8]">{mode === "sqlite" ? "sqlite>" : PROMPT}</span>
        <input
          autoCapitalize="off"
          autoCorrect="off"
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setSel(0);
          }}
          onKeyDown={handleKey}
          className="min-w-0 flex-1 bg-transparent outline-none"
          aria-label="輸入指令"
          autoFocus={typeof window !== "undefined" && matchMedia("(pointer:fine)").matches}
          spellCheck={false}
        />
      </div>
    </div>
  );
}
