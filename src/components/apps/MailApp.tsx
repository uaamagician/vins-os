"use client";

import AppIcon from "../AppIcon";
import Epilogue from "../effects/Epilogue";
import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { Attachment, MailTag, ReplyOption, visibleMails } from "@/lib/story";
import StoryNext from "../StoryNext";
import { usePhone } from "@/lib/usePhone";
import { avActive } from "@/lib/security";

const TAG_STYLE: Record<MailTag, string> = {
  系統: "bg-[#e3e8f3] text-[#4a5a85]",
  學業: "bg-[#c9e4ff] text-[#1c5a9a]",
  人際: "bg-[#ffd0e0] text-[#a02c5c]",
  委託: "bg-[#ffe3b0] text-[#8a5a08]",
  調查: "bg-[#e3d4ff] text-[#5a3aa0]",
  道德: "bg-[#c9f0d4] text-[#1f7a42]",
  結局: "bg-[#ffd0cc] text-[#b03a2c]",
};

export default function MailApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const openId = useDesktopStore((s) => s.appArgs.mail);
  const selectMail = useDesktopStore((s) => s.selectMail);
  const [filter, setFilter] = useState<MailTag | "全部">("全部");

  const [query, setQuery] = useState("");
  const phone = usePhone();

  const { readMail, flags } = game;
  const mails = visibleMails(game);
  // A search looks through every mail, whatever tag is selected.
  const words = query.trim().toLowerCase();
  const shown = words
    ? mails.filter((m) => `${m.subject} ${m.from} ${m.body}`.toLowerCase().includes(words))
    : filter === "全部"
      ? mails
      : mails.filter((m) => m.tag === filter || m.id === openId);
  const tags = ["全部", ...Array.from(new Set(mails.map((m) => m.tag)))] as (MailTag | "全部")[];
  const unread = mails.filter((m) => !readMail.includes(m.id)).length;

  function chooseReply(mailId: string, option: ReplyOption) {
    const key = `reply_${mailId}_${option.id}`;
    if (!visibleMails(game).some((mail) => mail.id === mailId) || Object.keys(flags).some((flag) => flag.startsWith(`reply_${mailId}_`) && flags[flag])) return;
    const fx = option.effect;
    const now = new Date().getTime();
    const newFlags = { ...flags, [key]: true };
    fx?.flags?.forEach((f) => (newFlags[f] = true));
    patchGame({
      flags: newFlags,
      risk: Math.max(0, Math.min(100, game.risk + (fx?.risk ?? 0))),
      money: game.money + (fx?.money ?? 0),
      transactions: fx?.transaction
        ? [
            ...game.transactions,
            { label: fx.transaction.label, detail: fx.transaction.detail, amount: fx.money ?? 0, at: now },
          ]
        : game.transactions,
      unlockedApps:
        fx?.money && !game.unlockedApps.includes("wallet")
          ? [...game.unlockedApps, "wallet"]
          : game.unlockedApps,
    });
  }

  function download(att: Attachment) {
    if (att.risky && avActive(game)) {
      patchGame({ flags: { ...flags, phish_blocked: true } });
      pushToast(`小盾防護攔截了附件「${att.name}」:偽裝成帳號驗證的釣魚程式。`, "warn", "antivirus");
      return;
    }
    patchGame({ flags: { ...flags, [att.flag]: true } });
    pushToast(`「${att.name}」已下載到「資料夾 → 下載」。`, att.risky ? "warn" : "good", "folder");
  }

  const current = mails.find((m) => m.id === openId);
  const chosenReply = current?.replyOptions?.find((o) => flags[`reply_${current.id}_${o.id}`]);
  const att = current?.attachment;
  const attDone = att ? flags[att.flag] === true : false;
  const attBlocked = att?.risky && flags.phish_blocked === true && !attDone;

  return (
    <div className="flex h-full text-sm bg-[#f3f7ff] text-[#1d2b4d]">
      <div className={`border-r border-[#dbe6fb] flex-col bg-white/70 ${phone ? (current ? "hidden" : "flex w-full") : "flex w-[34%] max-w-52 shrink-0"}`}>
        <div className="px-3 py-2 border-b border-[#dbe6fb] text-[11px] text-[#6b7ba0] flex items-center justify-between">
          <span className="font-bold text-[#1d2b4d]">收件匣</span>
          <span>{unread > 0 ? `${unread} 封未讀` : "全部已讀"}</span>
        </div>
        <div className="px-2 py-1.5 border-b border-[#dbe6fb]">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋信件"
            aria-label="搜尋信件"
            className="w-full bg-white border border-[#c9d8f5] rounded-full px-3 py-1 text-xs outline-none focus:border-[#3f8cff] placeholder:text-[#9aabc8]"
          />
        </div>
        <div className="flex overflow-x-auto shrink-0 gap-1 px-2 py-1.5 border-b border-[#dbe6fb]">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] ${
                filter === t ? "bg-[var(--accent)] text-white" : "text-[#6b7ba0] hover:bg-[#e9f0fc]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {words && shown.length === 0 && <div className="px-3 py-4 text-center text-[11px] text-[#8a97b8]">找不到「{query.trim()}」</div>}
          {[...shown].reverse().map((m) => (
            <button
              key={m.id}
              onClick={() => selectMail(m.id)}
              className={`block w-full text-left px-3 py-2 border-b border-[#e9f0fc] ${
                openId === m.id ? "bg-[#dfe9fc]" : "hover:bg-[#eef4ff]"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {!readMail.includes(m.id) && <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />}
                <span className={`truncate text-xs ${readMail.includes(m.id) ? "text-[#6b7ba0]" : "font-bold"}`}>
                  {m.subject}
                </span>
                {m.attachment && <span className="shrink-0 rounded border border-[#c9d8f5] px-1 text-[10px] text-[#6b7ba0]">附件</span>}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className={`px-1.5 rounded-full text-[9px] ${TAG_STYLE[m.tag]}`}>{m.tag}</span>
                <span className="truncate text-[10px] text-[#8a97b8]">{m.from}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div key={current?.id ?? "inbox"} className={`flex-1 min-w-0 p-4 overflow-y-auto ${phone && !current ? "hidden" : ""}`}>
        {phone && (
          <button onClick={() => useDesktopStore.setState((s) => ({ appArgs: { ...s.appArgs, mail: undefined } }))} className="mb-2 py-1 text-[13px] font-bold text-[#1f5fd6]">
            ‹ 收件匣
          </button>
        )}
        {current ? (
          <div key={current.id} className="vins-slide-in">
            <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-4">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] ${TAG_STYLE[current.tag]}`}>{current.tag}</span>
                <span className="text-xs text-[#526487] break-all">
                  來自:{current.from}
                  {current.address && <span className="text-[#526487]"> &lt;{current.address}&gt;</span>}
                </span>
              </div>
              <div className="font-bold mb-3 text-base">{current.subject}</div>
              <Epilogue mail={current.id} />
              <p className="leading-relaxed whitespace-pre-wrap text-[#35466d]">{current.body}</p>

              {att && (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#dbe6fb] bg-[#f3f7ff] px-3 py-2">
                  <AppIcon id="folder" className="w-8 h-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium truncate">{att.name}</div>
                    <div className="text-[10px] text-[#8a97b8]">{att.size}</div>
                  </div>
                  {attDone ? (
                    <span className="text-xs text-[#1f7a42]">已下載</span>
                  ) : attBlocked ? (
                    <span className="text-xs text-[#c0392b]">已被攔截</span>
                  ) : (
                    <button
                      onClick={() => download(att)}
                      className="px-3 py-1 rounded-full text-xs text-white bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0] hover:brightness-105"
                    >
                      下載附件
                    </button>
                  )}
                </div>
              )}
            </div>

            {current.replyOptions && (
              <div className="mt-3 rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-3">
                {chosenReply ? (
                  <div className="flex flex-col gap-2">
                    <div className="self-end max-w-[80%] ml-auto bg-[var(--accent)] text-white rounded-2xl rounded-br-md px-3 py-2 text-xs">
                      {chosenReply.label}
                    </div>
                    <div className="self-start max-w-[80%] bg-[#eef3fd] rounded-2xl rounded-bl-md px-3 py-2 text-xs text-[#35466d] whitespace-pre-wrap">
                      {chosenReply.response}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div className="text-[#6b7ba0] text-xs mb-1">選擇回覆後就會寄出，無法更改。</div>
                    {current.replyOptions.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => chooseReply(current.id, o)}
                        className="text-left text-xs px-3 py-2 rounded-xl border border-[#c9d8f5] bg-gradient-to-b from-white to-[#eef4ff] hover:brightness-95"
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {chosenReply && <div className="mt-3"><StoryNext /></div>}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-[#8a97b8] gap-1">
            <AppIcon id="mail" className="w-14 h-14" />
            <div className="text-xs">選一封信來看</div>
          </div>
        )}
      </div>
    </div>
  );
}
