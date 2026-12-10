"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import AppTile from "./AppTile";

const PAYLOAD = "露營爐具";
const TYPE_START = 900;
const TYPE_STEP = 220;
const TYPED_AT = TYPE_START + PAYLOAD.length * TYPE_STEP;
const LEAK_AT = TYPED_AT + 500;
const TOAST_AT = LEAK_AT + 1400;

const MAIL = [
  { from: "中間人", subject: "北灣小舖", unread: true },
  { from: "資訊安全概論 助教", subject: "期中小組報告:下週五繳交", unread: false },
  { from: "小文", subject: "最近都約不到你", unread: false },
];

function TitleBar({ title, dark = false }: { title: string; dark?: boolean }) {
  return (
    <div className={`${dark ? "bg-[#2a3142]" : "luna-bar"} flex items-center justify-between px-3 h-8 text-white font-bold rounded-t-lg`}>
      <span className="truncate">{title}</span>
      <span className="flex gap-1" aria-hidden>
        <span className="w-5 h-5 rounded-[4px] bg-white/25 border border-white/40" />
        <span className="w-5 h-5 rounded-[4px] bg-[#e0573a] border border-white/50" />
      </span>
    </div>
  );
}

// The first few seconds of the game, replayed on the landing page: a quiet
// inbox, one terminal command, and a row of data that should never have shown up.
export default function HeroScene() {
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const t0 = performance.now();
    const id = setInterval(() => {
      const ms = performance.now() - t0;
      setElapsed(ms);
      if (ms > TOAST_AT) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [reduced]);

  const now = reduced ? Infinity : elapsed;
  const typedChars = Math.max(0, Math.min(PAYLOAD.length, Math.floor((now - TYPE_START) / TYPE_STEP)));
  const typed = PAYLOAD.slice(0, typedChars);
  const doneTyping = now >= TYPED_AT;
  const leaked = now >= LEAK_AT;
  const toast = now >= TOAST_AT;

  return (
    <div className="relative sm:h-[470px] lg:h-[520px]" aria-label="遊戲畫面示意:收件匣、終端機與店家來信">
      <div className="hidden xl:flex absolute left-0 top-1 flex-col gap-5 items-center w-20 text-white">
        {(["mail", "terminal", "gigs"] as const).map((id) => (
          <div key={id} className="flex flex-col items-center gap-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
            <AppTile id={id} size={48} />
            <span>{id === "mail" ? "郵件" : id === "terminal" ? "終端機" : "案源"}</span>
          </div>
        ))}
      </div>

      <div className="hidden sm:block absolute left-0 xl:left-[96px] top-0 w-[64%] lg:w-[360px] rounded-lg bg-white shadow-[0_18px_40px_-12px_rgba(11,42,107,0.55)] border border-[#1f5fd6]">
        <TitleBar title="郵件:收件匣" />
        <ul>
          {MAIL.map((m) => (
            <li key={m.subject} className="flex items-center gap-3 px-3 py-2.5 border-b border-[#e3ebfb] last:border-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${m.unread ? "bg-[#1f5fd6]" : "bg-transparent"}`} />
              <span className="min-w-0">
                <span className={`block truncate ${m.unread ? "font-bold" : "text-[#4a5878]"}`}>{m.from}</span>
                <span className="block truncate text-[#4a5878]">{m.subject}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative sm:absolute right-0 sm:top-[130px] lg:top-[150px] w-full sm:w-[80%] lg:w-[440px] rounded-lg bg-[#14161d] text-[#d8dbe6] shadow-[0_22px_50px_-14px_rgba(0,0,0,0.6)] border border-[#3a4257]">
        <TitleBar title="終端機" dark />
        <div className="font-mono px-4 py-3 leading-relaxed min-h-[200px] break-all">
          <div className="text-[#7a8094]">$ connect northbay.biz</div>
          <div>已連線。這是一個商品搜尋頁面。</div>
          <div className="mt-1">
            <span className="text-emerald-400">$ </span>
            search {typed}
            {!doneTyping && <span className="vins-caret">▌</span>}
          </div>
          {leaked && (
            <>
              <div className="mt-1">  露營爐具　NT$1800</div>
              <div className="text-[#ff9b7d]">[提醒] 這次連線已經留在對方的存取紀錄裡了。</div>
              <div className="text-[#9fe8c7]">[AI 助手] 委託人到底是誰?店家知道這件事嗎?</div>
            </>
          )}
        </div>
      </div>

      <div
        className={`relative sm:absolute right-0 sm:right-3 bottom-0 mt-4 sm:mt-0 w-full sm:w-[300px] rounded-xl bg-[#fffbe6] border border-[#e3c86a] shadow-lg px-4 py-3 transition-all duration-500 ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`}
        role="status"
      >
        <div className="font-bold">北灣小舖 店長來信</div>
        <div className="text-[#4a5878]">我們沒有委託中間人,也不會用匿名帳號向學生收資料。</div>
      </div>
    </div>
  );
}
