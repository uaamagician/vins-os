"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { GROUPS, SOLUTIONS, findSolution, type Solution } from "@/lib/solutions";
import { activeQuest } from "@/lib/quest";
import StoryNext from "../StoryNext";
import { storyChapter } from "@/lib/story";
import RiskMeter from "../RiskMeter";
import AppIcon from "../AppIcon";

// 全部是預先寫好的腳本聊天,不連任何外部服務。
type Msg =
  | { kind: "text"; from: "me" | "ai"; text: string }
  | { kind: "menu" }
  | { kind: "answer"; id: string };

function scriptedReply(text: string, g: { risk: number; money: number }) {
  if (/風險|risk|處境/.test(text))
    return "工作列右下角的色條代表你被注意到的程度:綠色安全,偏黃、橘要小心,紅色很危險。做乾淨的事、好好過生活會讓它下降。";
  if (/壓縮|zip/i.test(text)) return "工具包.zip 的密碼是「你自己拍的夜景」照片裡的線索,用「喵看圖」開照片看詳細資料,再用「拉鍊精靈」解壓。兩個 app 都在 Wave 商店。";
  if (/病毒|防毒|中毒|感染/.test(text)) return "到 Wave 商店裝「小盾防護」,打開做全機掃描並隔離,再把密碼都改掉。";
  if (/錢/.test(text)) return `你的錢包有 NT$${g.money.toLocaleString()}。`;
  return "這個我不知道。按「全部詳解」從清單挑,或直接打關卡名稱,例如「靶場」「防火牆」「手作坊」。";
}

const SUGGESTIONS = ["靶場怎麼解?", "手作坊的程式怎麼改?", "防火牆規則怎麼寫?"];

const card = "rounded-2xl rounded-tl-md bg-white border border-[#cfe2f6] shadow-[0_2px_6px_-2px_rgba(20,70,140,0.15)]";

// Declared at module level on purpose: a component defined inside render is a
// new type on every render, so React rebuilds its buttons. Pressing the mouse
// on a window re-renders the app (the window comes to the front), and the
// button released on would no longer be the one pressed — the click got lost.
function Ai({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="flex items-start gap-2 self-start w-full">
      <AppIcon id="assistant" className="w-7 h-7 shrink-0 mt-0.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]" />
      <div className={`${card} ${wide ? "flex-1 max-w-[88%]" : "max-w-[82%]"}`}>{children}</div>
    </div>
  );
}

export default function AssistantApp() {
  const game = useDesktopStore((s) => s.game);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      kind: "text",
      from: "ai",
      text: "嗨,我是小波。卡住就問我,劇情每一步和每件案子的完整詳解我都有。\n\n從下面挑一個,或直接打字,例如「靶場怎麼解」。",
    },
    { kind: "menu" },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Show what the player said right away, then answer after a short "typing".
  function say(mine: string | null, reply: Msg[]) {
    if (timer.current) clearTimeout(timer.current);
    if (mine) setMsgs((m) => [...m, { kind: "text", from: "me", text: mine }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, ...reply]);
    }, 550);
  }
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  function ask(text: string) {
    const t = text.trim();
    if (!t) return;
    setInput("");
    const found = findSolution(t);
    if (found) return say(t, [{ kind: "answer", id: found.id }]);
    if (/做什麼|怎麼辦|下一步|卡住|提示|詳解|答案|怎麼解|不會/.test(t)) {
      const now = activeQuest(game);
      return say(t, now ? [{ kind: "text", from: "ai", text: "你現在卡的應該是這一步:" }, { kind: "answer", id: `q-${now.step.id}` }] : [{ kind: "menu" }]);
    }
    say(t, [{ kind: "text", from: "ai", text: scriptedReply(t, game) }]);
  }

  function show(s: Solution) {
    say(`${s.title} 怎麼解?`, [{ kind: "answer", id: s.id }]);
  }

  const chip =
    "px-3 py-1 text-[11px] rounded-full border border-[#b8d3f2] bg-white text-[#2f5a94] hover:border-[#3f8cff] hover:bg-[#f0f7ff]";


  return (
    <div
      className="flex flex-col h-full text-sm text-[#16294a]"
      style={{ background: "linear-gradient(180deg,#dff0ff 0%,#f2f8ff 120px,#f7fbff 100%)" }}
    >
      <header className="flex items-center gap-3 px-4 pt-3 pb-2.5">
        <AppIcon id="assistant" className="w-12 h-12 drop-shadow-[0_3px_3px_rgba(20,70,140,0.3)]" />
        <div className="min-w-0 flex-1">
          <div className="font-black text-[17px] leading-tight">小波</div>
          <div className="text-[11px] text-[#5b7398]">這台電腦內建的小幫手 · 回答僅供參考</div>
        </div>
        <div className="hidden sm:flex flex-col items-end gap-1 text-[10.5px] text-[#4f6a95]">
          <span className="flex items-center gap-1.5">
            風險
            <RiskMeter risk={game.risk} className="w-16" />
          </span>
          <span>
            第 {storyChapter(game)} 章 · 錢包 NT${game.money.toLocaleString()}
          </span>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-3 flex flex-col gap-2.5">
        <StoryNext />
        {msgs.map((m, i) => {
          if (m.kind === "text") {
            return m.from === "ai" ? (
              <Ai key={i}>
                <div className="px-3.5 py-2.5 whitespace-pre-wrap leading-6 text-[13px]">{m.text}</div>
              </Ai>
            ) : (
              <div
                key={i}
                className="self-end max-w-[78%] px-3.5 py-2 rounded-2xl rounded-br-md text-white text-[13px] leading-6 bg-gradient-to-b from-[#4b95ff] to-[#2563d8] shadow-[0_1px_2px_rgba(16,48,95,0.3)]"
              >
                {m.text}
              </div>
            );
          }

          if (m.kind === "menu") {
            const now = activeQuest(game);
            return (
              <Ai key={i} wide>
                <div className="p-2 space-y-1">
                  {now && (
                    <button
                      onClick={() => ask("下一步")}
                      className="w-full text-left px-2.5 py-2 rounded-xl bg-[#eef6ff] hover:bg-[#e2efff]"
                    >
                      <span className="block font-bold text-[13px]">現在這一步:{now.step.title}</span>
                      <span className="block text-[11px] text-[#5b7398]">看詳解</span>
                    </button>
                  )}
                  {GROUPS.map((group) => (
                    <details key={group} className="rounded-xl">
                      <summary className="cursor-pointer px-2.5 py-1.5 text-[12px] font-bold text-[#2f5a94] hover:bg-[#eef6ff] rounded-xl">{group}</summary>
                      {SOLUTIONS.filter((s) => s.group === group).map((s) => (
                        <button key={s.id} onClick={() => show(s)} className="block w-full text-left pl-6 pr-2 py-1 text-[12.5px] rounded-lg hover:bg-[#eef6ff]">
                          {s.done(game) ? "✓ " : ""}
                          {s.title}
                        </button>
                      ))}
                    </details>
                  ))}
                </div>
              </Ai>
            );
          }

          const sol = SOLUTIONS.find((x) => x.id === m.id)!;
          return (
            <Ai key={i} wide>
              <div className="p-3.5 space-y-2">
                <div className="font-bold text-[13.5px]">{sol.title}</div>
                <div className="leading-6 whitespace-pre-wrap text-[13px]">{sol.text}</div>
                {sol.code?.map((c) => (
                  <div key={c} className="rounded-lg bg-[#1c2130] p-2">
                    <pre className="whitespace-pre-wrap break-all font-mono text-[11px] text-[#d8e6ff] select-all">{c}</pre>
                    <button className="mt-1 text-[11px] text-[#8fc0ff] hover:underline" onClick={() => void navigator.clipboard.writeText(c)}>
                      複製
                    </button>
                  </div>
                ))}
                <button className={chip} onClick={() => say(null, [{ kind: "menu" }])}>
                  看其他詳解
                </button>
              </div>
            </Ai>
          );
        })}
        {typing && (
          <Ai>
            <div className="px-3.5 py-3 flex gap-1" aria-label="小波正在輸入">
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  className="w-1.5 h-1.5 rounded-full bg-[#8fb3e6] animate-bounce"
                  style={{ animationDelay: `${k * 0.15}s` }}
                />
              ))}
            </div>
          </Ai>
        )}
      </div>

      <div className="border-t border-[#cfe2f6] bg-white/80 px-3 pt-2 pb-2.5 space-y-2">
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => say(null, [{ kind: "menu" }])}
            className="px-3 py-1 text-[11px] rounded-full font-bold text-[#5c4a12] border border-[#d9b84a] bg-gradient-to-b from-[#fff3c4] to-[#ffd96a] hover:brightness-105"
          >
            全部詳解
          </button>
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)} className={chip}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask(input)}
            className="flex-1 bg-white border border-[#9fbde6] rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[#3f8cff] placeholder:text-[#9aabc8]"
            placeholder="問小波,例如:靶場怎麼解?"
          />
          <button
            onClick={() => ask(input)}
            className="px-4 py-1.5 text-xs rounded-lg font-bold text-white border border-[#1d4fb8] bg-gradient-to-b from-[#5fa2ff] to-[#2563d8] hover:brightness-105"
          >
            送出
          </button>
        </div>
      </div>
    </div>
  );
}
