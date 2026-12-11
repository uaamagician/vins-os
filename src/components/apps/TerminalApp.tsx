"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { runCurl } from "@/lib/term/curl";
import { dotCommand, knownDatabases, runQuery } from "@/lib/term/sqlite";

// A real-syntax terminal: HTTP requests go through `curl`, SQL practice goes
// through a `sqlite3` console. Nothing here ever leaves the sql.js sandbox in
// src/lib/sandboxDb.ts — the hostnames all end in .test, the one TLD RFC 2606
// reserves for addresses that can never resolve to anything real.

type Mode = "shell" | "sqlite";

const FILES: Record<string, string> = {
  "cheatsheet.md":
    "# 指令小抄\n\n## curl\n  curl [-i] [-X GET|POST] [-d 'k=v&k2=v2'] [-H 'Header: value'] <url>\n  -i   連標頭一起印出來\n  -d   送出表單資料(預設會變成 POST)\n  -H   加一個標頭\n\n## sqlite3\n  sqlite3 <db>        連進資料庫,進入 sqlite> 主控台\n  .tables             列出資料表\n  .schema [table]     看建表語法\n  .headers on|off     查詢結果要不要印欄位名稱\n  .quit               離開\n\n## urlencode\n  urlencode '<text>'  把文字轉成網址可以放的編碼\n",
};

const HELP: Record<string, string[]> = {
  curl: [
    "curl [-i] [-X GET|POST] [-d 'k=v&k2=v2'] [-H 'Header: value'] <url>",
    "  對這個沙盒裡的虛構主機發出 HTTP 請求(主機一定是 *.test)。",
    "  -i   回應標頭也印出來",
    "  -d   送出表單資料,預設會把方法變成 POST",
    "  -X   指定方法(GET 或 POST)",
    "範例:curl \"http://library.campus.test/search?q=SQL\"",
  ],
  sqlite3: [
    "sqlite3 <db>",
    `  連進資料庫並進入 sqlite> 主控台。目前有:${knownDatabases().join(", ")}`,
    "  主控台裡可以用 .tables、.schema、.headers on、.quit,其餘當 SQL 執行。",
  ],
  urlencode: ["urlencode <text>", "  把文字轉成可以放進網址查詢字串的編碼,例如空白會變成 %20。"],
};

const CMDS = ["help", "man", "clear", "history", "ls", "cat", "urlencode", "curl", "sqlite3", "status"];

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
  const [lines, setLines] = useState<string[]>(["VINS Terminal — bash 風格。輸入 help 查看指令,man <指令> 看完整用法。"]);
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

  function teachRangeLogin(n: number) {
    if (n === 1) {
      print(
        "[提示] range.lab.test 的 /login 把你送出的 username、password 直接拼進這段查詢(用 curl -i 可以在 x-debug-query 標頭看到實際跑的 SQL):",
        "  SELECT username, role FROM users WHERE username = '<username>' AND password = '<password>'"
      );
    } else if (n === 2) {
      print("[提示] 密碼大概猜不到。但如果 username 欄位本身能讓後面的 WHERE 子句永遠成立……密碼檢查是不是就不重要了?");
    } else if (n === 3) {
      print(
        "[提示] 三個工具:單引號 ' 可以提前結束字串;OR 1=1 永遠成立;-- 把後面全部變成註解。",
        "  試試:curl -i -X POST -d \"username=' OR 1=1 --&password=x\" http://range.lab.test/login"
      );
    } else if (n >= 5) {
      print("[提示·答案] curl -i -X POST -d \"username=' OR 1=1 --&password=x\" http://range.lab.test/login");
    }
  }

  function teachSearchLeak(n: number, host: string, table: string, cols: string) {
    if (n === 1) {
      print(`[提示] ${host}/search 把 q 直接拼進 LIKE '%<q>%',只回傳兩個欄位。`);
    } else if (n === 2) {
      print(`[提示] 如果能讓資料庫從另一張表(${table})多擠出型別對得上的 ${cols} 接在後面……`);
    } else if (n === 3) {
      print(
        `[提示] 用 ' 跳出字串,接 UNION SELECT ${cols} FROM ${table},最後用 -- 註解掉結尾。網址裡有空白和引號,記得先用 urlencode:`,
        `  urlencode "x' UNION SELECT ${cols} FROM ${table} --"`
      );
    } else if (n >= 5) {
      const enc = encodeURIComponent(`x' UNION SELECT ${cols} FROM ${table} --`);
      print(`[提示·答案] curl "http://${host}/search?q=${enc}"`);
    }
  }

  async function runShellLine(raw: string) {
    const trimmed = raw.trim();
    print(`$ ${raw}`);
    if (!trimmed) return;

    const sp = trimmed.indexOf(" ");
    const verb = sp === -1 ? trimmed : trimmed.slice(0, sp);
    const rest = sp === -1 ? "" : trimmed.slice(sp + 1).trim();

    if (verb === "help") {
      if (rest && HELP[rest]) {
        print(...HELP[rest]);
      } else {
        print(
          `可用指令:${CMDS.join(", ")}`,
          "man <指令> 看完整用法;cat cheatsheet.md 看指令小抄。",
          "建議從 curl \"http://library.campus.test/search?q=SQL\" 開始。"
        );
      }
      return;
    }
    if (verb === "man") {
      if (!rest) return print("用法:man <指令>");
      print(...(HELP[rest] ?? [`沒有 ${rest} 的說明。`]));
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
    if (verb === "ls") {
      print(Object.keys(FILES).join("  "));
      return;
    }
    if (verb === "cat") {
      if (!rest) return print("用法:cat <檔名>");
      const content = FILES[rest];
      print(...(content ? content.split("\n") : [`cat: ${rest}: 找不到檔案`]));
      return;
    }
    if (verb === "status") {
      print(`章節 ${chapter}　風險值 ${risk}　金錢 NT$${money}`);
      return;
    }
    if (verb === "urlencode") {
      if (!rest) return print("用法:urlencode <文字>");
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
            print("[提示] 這個端點是「參數化查詢」:q 只會被當成資料綁定進去。試試在關鍵字裡加一個引號,例如 q=資料庫'");
          }
          if (patch?.flags?.lib_quote_tried && !before.flags.lib_quote_tried) {
            print(
              "[提示] 你輸入的符號被當成一般文字處理了,查詢結構完全沒變——這就是參數化查詢。",
              "接下來去 range.lab.test 的 /login 看一個沒做參數化的例子:curl -i -X POST -d 'username=admin&password=x' http://range.lab.test/login"
            );
          }
        } else if (host === "northbay.shop.test" && path === "/order") {
          if (status === 200 && patch?.flags?.northbayIdorLeaked && !before.flags.northbayIdorLeaked) {
            print("[提示] 這張單不是你的,查詢卻一樣成功——伺服器只檢查「有沒有這筆訂單」,沒檢查「是不是你的」。這就是存取控制失效(IDOR)。");
          } else if (status === 200 && !before.flags.northbayIdorLeaked) {
            print("[提示] 這是你自己的測試訂單(id=1002)。試著把 id 換成別的數字,例如 1001、1003、1004,看看會發生什麼事。");
          } else if (status === 404) {
            print("[提示] 這個編號不存在。訂單編號大概在 1000 出頭,換一個數字試試。");
          }
        } else if (host === "northbay.shop.test" && path === "/review") {
          if (status === 201 && patch?.flags?.northbayXssStored && !before.flags.northbayXssStored) {
            print("[提示] 評論送出了,內容也含有標籤。去查看評論列表:curl \"http://northbay.shop.test/reviews?product=露營爐具\",看看它被怎麼顯示出來。");
          } else if (status === 201) {
            print("[提示] 評論送出了。如果內容裡帶一段像 <script>...</script> 的標籤,顯示的時候又沒做跳脫,會發生什麼事?");
          }
        }
      }

      if (patch) {
        patchGame(patch);
        if (patch.flags?.rangePracticeBypassed && !before.flags.rangePracticeBypassed) {
          pushToast("找到一個繞過登入的輸入,知識庫新增了內容。", "good");
        } else if (
          (patch.flags?.northbayLeaked && !before.flags.northbayLeaked) ||
          (patch.flags?.pulseLeaked && !before.flags.pulseLeaked) ||
          (patch.flags?.reviewLeaked && !before.flags.reviewLeaked)
        ) {
          pushToast("查詢洩漏了不該公開的資料。回案源看看下一步。", "warn");
        } else if (patch.flags?.northbayIdorLeaked && !before.flags.northbayIdorLeaked) {
          pushToast("查到了別人的訂單。知識庫新增了「IDOR」的內容。", "warn");
        } else if (patch.flags?.northbayXssStored && !before.flags.northbayXssStored) {
          pushToast("評論裡的標籤被原封不動存起來了。知識庫新增了「儲存型 XSS」的內容。", "warn");
        } else if (patch.flags?.lib_search && !before.flags.lib_search) {
          pushToast("完成第一次資料庫查詢。", "good");
        }
      }
      return;
    }

    if (verb === "sqlite3") {
      if (!rest) return print("用法:sqlite3 <db>");
      if (!knownDatabases().includes(rest)) {
        print(`sqlite3: Error: unable to open database "${rest}": no such database`, `目前提供:${knownDatabases().join(", ")}`);
        return;
      }
      setSqliteDb(rest);
      setSqliteHeaders(false);
      setMode("sqlite");
      print(`已連線:${rest}`, `輸入 .tables 看資料表、.schema 看建表語法,.quit 離開。`);
      return;
    }

    print(`${verb}: command not found`);
  }

  async function runSqliteLine(raw: string) {
    print(`sqlite> ${raw}`);
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed === ".quit" || trimmed === ".exit") {
      print(`已離開 ${sqliteDb}`);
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
    <div className="flex flex-col h-full font-mono text-xs bg-[#14161d] text-[#d8dbe6]">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {lines.map((l, i) => (
          <div key={i} className="whitespace-pre-wrap">
            {l}
          </div>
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
      <div className="flex items-center border-t border-[#2a2e38] px-3 py-2">
        <span className="mr-1 text-emerald-400">{mode === "sqlite" ? "sqlite>" : "$"}</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setSel(0);
          }}
          onKeyDown={handleKey}
          className="flex-1 bg-transparent outline-none"
          autoFocus
          spellCheck={false}
        />
      </div>
    </div>
  );
}
