"use client";

import { useState } from "react";
import SiteWindow from "@/components/SiteWindow";
import { PHISH_MAILS } from "@/lib/site/phishing";

export default function PhishingClient() {
  const [open, setOpen] = useState(0);
  const [picks, setPicks] = useState<Record<number, boolean>>({});
  const [showHref, setShowHref] = useState(false);
  const mail = PHISH_MAILS[open];
  const picked = picks[open];
  const done = Object.keys(picks).length;
  const right = PHISH_MAILS.filter((m, i) => picks[i] === m.phish).length;

  return (
    <div className="flex flex-col gap-4">
      <p className="font-bold" aria-live="polite">
        已判讀 {done} / {PHISH_MAILS.length} 封,正確 {right} 封
        {done > 0 && (
          <button className="ml-4 font-normal text-[#1f5fd6] underline underline-offset-4" onClick={() => { setPicks({}); setOpen(0); }}>
            重新開始
          </button>
        )}
      </p>
      <SiteWindow title="收件匣">
        <div className="grid md:grid-cols-[15rem_1fr]">
          <ul className="border-b md:border-b-0 md:border-r border-[#d3e0f5] max-h-60 md:max-h-none overflow-y-auto">
            {PHISH_MAILS.map((m, i) => (
              <li key={m.subject}>
                <button
                  onClick={() => { setOpen(i); setShowHref(false); }}
                  className={`w-full text-left px-4 py-3 border-b border-[#e3ebfb] ${i === open ? "bg-[#dbe7fb]" : "hover:bg-[#eef4fc]"}`}
                >
                  <span className="flex justify-between gap-2 font-bold">
                    <span className="truncate">{m.from}</span>
                    {picks[i] !== undefined && <span className={picks[i] === m.phish ? "text-[#1d7a2b]" : "text-[#e5532d]"}>{picks[i] === m.phish ? "對" : "錯"}</span>}
                  </span>
                  <span className="block truncate text-[#4a5878]">{m.subject}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="p-5 flex flex-col gap-4 min-w-0">
            <div>
              <h2 className="fs-2 font-bold">{mail.subject}</h2>
              <p className="text-[#4a5878] break-all">{mail.from} &lt;{mail.address}&gt;</p>
            </div>
            <p className="leading-8">{mail.body}</p>
            {mail.attachment && <p className="rounded-md border border-[#c9d9f3] px-3 py-2 self-start">附件:{mail.attachment}</p>}
            {mail.link && (
              <div className="flex flex-col gap-1">
                <button className="self-start text-[#1f5fd6] underline break-all text-left" onClick={() => setShowHref(true)}>{mail.link.text}</button>
                {showHref && <p className="font-mono text-sm break-all bg-[#fffbe6] border border-[#e3c86a] rounded px-2 py-1">實際指向:{mail.link.href}</p>}
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button disabled={picked !== undefined} onClick={() => setPicks({ ...picks, [open]: true })} className="rounded-md px-5 py-2 font-bold text-white bg-[#d4481f] disabled:opacity-40">這是釣魚信</button>
              <button disabled={picked !== undefined} onClick={() => setPicks({ ...picks, [open]: false })} className="rounded-md px-5 py-2 font-bold text-white bg-[#1d7a2b] disabled:opacity-40">看起來正常</button>
            </div>
            {picked !== undefined && (
              <div className="rounded-md border border-[#9db8ea] bg-[#eef4fc] p-4" aria-live="polite">
                <p className="font-bold">{picked === mail.phish ? "判斷正確。" : "判斷錯了。"}這封{mail.phish ? "是釣魚信" : "是正常信件"}。</p>
                <ul className="list-disc pl-5 mt-2 leading-8">
                  {mail.clues.map((c) => <li key={c}>{c}</li>)}
                </ul>
                {open + 1 < PHISH_MAILS.length && (
                  <button className="mt-2 text-[#1f5fd6] font-bold underline underline-offset-4" onClick={() => { setOpen(open + 1); setShowHref(false); }}>下一封</button>
                )}
              </div>
            )}
          </div>
        </div>
      </SiteWindow>
    </div>
  );
}
