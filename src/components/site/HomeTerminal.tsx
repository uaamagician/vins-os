"use client";

import Link from "next/link";
import { useState } from "react";
import SiteWindow from "@/components/SiteWindow";
import { runCurl } from "@/lib/term/curl";
import { DEFAULT_GAME_STATE } from "@/lib/types";

const PRESETS = ["資料庫", "網路", "' OR 1=1 --"];

export default function HomeTerminal() {
  const [q, setQ] = useState("資料庫");
  const [lines, setLines] = useState<string[]>([]);

  async function run(keyword: string) {
    setQ(keyword);
    const url = `http://library.campus.test/search?q=${encodeURIComponent(keyword)}`;
    try {
      const out = await runCurl(`"${url}"`, DEFAULT_GAME_STATE);
      setLines(out.lines);
    } catch {
      setLines(["沙盒資料庫載入失敗,請重新整理頁面再試一次。"]);
    }
  }

  return (
    <SiteWindow title="終端機(可以直接操作)" dark>
      <div className="font-mono text-[13px] px-4 py-3 leading-7 break-all">
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); run(q); }}>
          <label htmlFor="home-q" className="text-[#9aa0b0] shrink-0">$ search</label>
          <input id="home-q" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 bg-transparent border-b border-[#454c63]" />
          <button className="shrink-0 rounded bg-[#2a3350] px-3 hover:bg-[#394469]">執行</button>
        </form>
        <div className="flex flex-wrap gap-2 mt-2">
          {PRESETS.map((p) => (
            <button key={p} onClick={() => run(p)} className="rounded-full border border-[#394469] px-3 text-[#c3c8d6] hover:border-[#4b95ff]">
              {p}
            </button>
          ))}
        </div>
        <pre className="mt-3 min-h-40 whitespace-pre-wrap" aria-live="polite">
          {lines.length ? lines.join("\n") : "按「執行」,看伺服器怎麼處理你打的字。"}
        </pre>
        <Link href="/lab" className="text-[#9fe8c7] underline underline-offset-4">到練習場試更多</Link>
      </div>
    </SiteWindow>
  );
}
