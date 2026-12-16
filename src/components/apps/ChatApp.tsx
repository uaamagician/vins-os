"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import {
  CONTACTS,
  answeredChoice,
  chatFlag,
  seenFlag,
  unreadChat,
  visibleChat,
  type ChatChoice,
  type ChatMsg,
  type Contact,
  type ContactId,
} from "@/lib/chat";
import LiveChat from "../site/LiveChat";
import { usePhone } from "@/lib/usePhone";

function Avatar({ c, size = 36 }: { c: Contact; size?: number }) {
  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 rounded-full text-white font-bold border-2 border-white shadow-[0_1px_3px_rgba(16,48,95,0.35)]"
      style={{ width: size, height: size, background: c.color, fontSize: size * 0.42 }}
    >
      {c.initial}
    </span>
  );
}

function Bubble({ mine, children }: { mine?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`max-w-[78%] px-3 py-2 rounded-2xl whitespace-pre-wrap leading-6 text-[13px] ${
        mine
          ? "self-end rounded-br-md text-white bg-gradient-to-b from-[#4b95ff] to-[#2563d8] shadow-[0_1px_2px_rgba(16,48,95,0.3)]"
          : "rounded-bl-md bg-white border border-[#d6e2f5] text-[#1d2b4d] shadow-[0_1px_2px_rgba(16,48,95,0.08)]"
      }`}
    >
      {children}
    </div>
  );
}

export default function ChatApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [active, setActive] = useState<ContactId | "lounge">(() => unreadChat(game)[0]?.contact ?? "boyu");
  const [typing, setTyping] = useState(false);
  const phone = usePhone();
  // on a phone: the contact list first, then one conversation
  const [inList, setInList] = useState(true);
  const listed = phone && inList;
  // a preview in the switcher must not count as reading
  const previewing = useDesktopStore((s) => s.switching);
  const foreground = useDesktopStore((s) => s.windows.filter((w) => !w.minimized).sort((a,b) => b.zIndex - a.zIndex)[0]?.appId === "chat");
  const [attempts, setAttempts] = useState<{ msg: string; choice: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const contact = CONTACTS.find((c) => c.id === active) ?? CONTACTS[0];
  const thread = active === "lounge" ? [] : visibleChat(game, active);
  const unseen = listed || previewing || (phone && !foreground) ? [] : thread.filter((m) => !game.flags[seenFlag(m.id)]);
  const unseenKey = unseen.map((m) => m.id).join(",");

  // New messages show a short "typing…" beat before they appear, then count as read.
  useEffect(() => {
    if (!unseenKey) return;
    const start = setTimeout(() => setTyping(true), 0);
    const done = setTimeout(() => {
      setTyping(false);
      const g = useDesktopStore.getState().game;
      const flags = { ...g.flags };
      for (const id of unseenKey.split(",")) flags[seenFlag(id)] = true;
      patchGame({ flags });
    }, 900);
    return () => {
      clearTimeout(start);
      clearTimeout(done);
    };
  }, [unseenKey, patchGame]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active, typing, thread.length, attempts.length, game.flags]);

  const shown = thread.filter((m) => game.flags[seenFlag(m.id)]);
  const open = shown.find((m) => m.choices && !answeredChoice(game, m));

  function choose(m: ChatMsg, c: ChatChoice) {
    if (c.retry) {
      setAttempts((a) => [...a, { msg: m.id, choice: c.id }]);
      return;
    }
    const g = useDesktopStore.getState().game;
    const flags = { ...g.flags, [chatFlag(m.id, c.id)]: true };
    for (const fl of c.effect?.flags ?? []) flags[fl] = true;
    const risk = c.effect?.risk ? Math.max(0, Math.min(100, g.risk + c.effect.risk)) : g.risk;
    patchGame({ flags, risk });
    if (c.effect?.risk && c.effect.risk < 0) pushToast(`跟${contact.name}聊完,心情好一點。(風險 ${c.effect.risk})`, "good", "chat");
  }

  return (
    <div className="flex h-full text-[#1d2b4d] text-xs select-none">
      <aside className={`flex-col bg-gradient-to-b from-[#eaf2fe] to-[#d9e7fb] border-r border-[#b9cdee] ${phone ? (inList ? "flex w-full" : "hidden") : "flex w-52 shrink-0"}`}>
        <div className="flex items-center gap-2 px-3 py-3 border-b border-[#c6d7f2]">
          <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#ffe48f] to-[#f2b230] border-2 border-white shadow flex items-center justify-center font-bold text-[#7a4a0a]">
            我
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[13px]">我</div>
            <div className="flex items-center gap-1 text-[#4f6a95]">
              <span className="w-2 h-2 rounded-full bg-[#2e9e3e]" />
              在線上
            </div>
          </div>
        </div>
        <div className="px-3 pt-2.5 pb-1 text-[11px] font-bold text-[#4f6a95]">聯絡人</div>
        <div className="flex-1 overflow-y-auto px-1.5 pb-2 space-y-0.5">
          {CONTACTS.map((c) => {
            const msgs = visibleChat(game, c.id);
            if (msgs.length === 0) return null;
            const unread = unreadChat(game, c.id).length;
            const last = msgs[msgs.length - 1];
            const on = c.id === active;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setActive(c.id);
                  setInList(false);
                  setAttempts([]);
                }}
                className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left ${
                  on ? "bg-white shadow-[0_1px_3px_rgba(16,48,95,0.15)]" : "hover:bg-white/60"
                }`}
              >
                <Avatar c={c} size={34} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-1">
                    <span className="font-bold text-[12px]">{c.name}</span>
                    {unread > 0 && (
                      <span className="min-w-4 h-4 px-1 rounded-full bg-[#e5532d] text-white text-[10px] leading-4 text-center">{unread}</span>
                    )}
                  </span>
                  <span className="block truncate text-[#5d7299]">{last.text.split("\n")[0]}</span>
                </span>
              </button>
            );
          })}
        </div>
        <button
          onClick={() => {
            setActive("lounge");
            setInList(false);
          }}
          className={`m-1.5 px-2.5 py-2 rounded-lg text-left border border-[#b9cdee] ${active === "lounge" ? "bg-white" : "hover:bg-white/60"}`}
        >
          <span className="block font-bold text-[12px]">訪客聊天室</span>
          <span className="block text-[#5d7299]">跟官網上的真人聊天</span>
        </button>
      </aside>

      {active === "lounge" ? (
        <section className={`flex-1 min-w-0 min-h-0 flex-col bg-[#f4f8fe] ${listed ? "hidden" : "flex"}`}>
          <header className="px-4 py-2.5 bg-white border-b border-[#d6e2f5]">
            {phone && (
              <button onClick={() => setInList(true)} className="py-1 text-[13px] font-bold text-[#1f5fd6]">
                ‹ 聯絡人
              </button>
            )}
            <div className="font-bold text-[14px]">訪客聊天室</div>
            <div className="text-[#5d7299]">這裡是真的。官網和遊戲裡的訪客看到的是同一個聊天室。</div>
          </header>
          <LiveChat fill />
        </section>
      ) : (
      <section className={`flex-1 min-w-0 flex-col bg-[#f4f8fe] ${listed ? "hidden" : "flex"}`}>
        <header className="flex items-center gap-2.5 px-4 py-2.5 bg-white border-b border-[#d6e2f5]">
          {phone && (
            <button onClick={() => setInList(true)} aria-label="回聯絡人" className="px-1 text-2xl leading-none text-[#1f5fd6]">
              ‹
            </button>
          )}
          <Avatar c={contact} size={38} />
          <div className="min-w-0">
            <div className="font-bold text-[14px]">{contact.name}</div>
            <div className="text-[#5d7299] truncate">{typing ? "正在輸入…" : contact.status}</div>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2 select-text">
          {shown.map((m) => {
            const picked = answeredChoice(game, m);
            const tries = attempts.filter((a) => a.msg === m.id);
            return (
              <div key={m.id} className="flex flex-col gap-2">
                <div className="flex items-end gap-2">
                  <Avatar c={contact} size={26} />
                  <Bubble>{m.text}</Bubble>
                </div>
                {tries.map((t, k) => {
                  const c = m.choices!.find((x) => x.id === t.choice)!;
                  return (
                    <div key={k} className="flex flex-col gap-2">
                      <Bubble mine>{c.label}</Bubble>
                      <div className="flex items-end gap-2">
                        <Avatar c={contact} size={26} />
                        <Bubble>{c.reply}</Bubble>
                      </div>
                    </div>
                  );
                })}
                {picked && (
                  <>
                    <Bubble mine>{picked.label}</Bubble>
                    <div className="flex items-end gap-2">
                      <Avatar c={contact} size={26} />
                      <Bubble>{picked.reply}</Bubble>
                    </div>
                  </>
                )}
              </div>
            );
          })}
          {typing && (
            <div className="flex items-end gap-2">
              <Avatar c={contact} size={26} />
              <div className="px-3 py-2.5 rounded-2xl rounded-bl-md bg-white border border-[#d6e2f5] flex gap-1">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="w-1.5 h-1.5 rounded-full bg-[#8aa2c8] animate-bounce" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="border-t border-[#d6e2f5] bg-white px-3 py-2.5">
          {open && !typing ? (
            <div className="flex flex-col gap-1.5">
              <div className="text-[11px] text-[#5d7299]">選一句回覆:</div>
              {open.choices!.map((c) => (
                <button
                  key={c.id}
                  onClick={() => choose(open, c)}
                  className="text-left px-3 py-2 rounded-lg border border-[#a9c3ec] bg-gradient-to-b from-white to-[#edf3fd] hover:border-[#3f8cff] hover:to-[#e1ecfd] text-[12px]"
                >
                  {c.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-full border border-[#d6e2f5] bg-[#f6f9fe] px-3 py-1.5 text-[#9aabc8]">
              {typing ? `${contact.name}正在輸入…` : "目前沒有需要回覆的訊息"}
            </div>
          )}
        </footer>
      </section>
      )}
    </div>
  );
}
