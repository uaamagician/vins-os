"use client";

import { useEffect, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { APP_META, type AppId } from "@/lib/types";
import { unreadChat } from "@/lib/chat";
import { useMusic } from "@/lib/music";
import AppTile from "./AppTile";
import AppRenderer from "./AppRenderer";
import RiskMeter from "./RiskMeter";
import { useStoryHint } from "./StoryGuideNote";

// The same desktop, laid out the way a phone would: a home screen with a dock,
// one app at a time filling the screen, and a bar at the bottom to go home.

const DOCK: AppId[] = ["mail", "chat", "browser", "terminal"];

function Icon({ id, onOpen, label = true }: { id: AppId; onOpen: (id: AppId) => void; label?: boolean }) {
  const badge = useDesktopStore((s) => (id === "chat" ? unreadChat(s.game).length : 0));
  return (
    <button data-tour={`icon-${id}`} onClick={() => onOpen(id)} aria-label={APP_META[id].label} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
      <span className="relative">
        <AppTile id={id} size={56} />
        {badge > 0 && (
          <span className="absolute -top-1 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#e5532d] border-2 border-white text-white text-[10px] font-bold leading-4 text-center">
            {badge}
          </span>
        )}
      </span>
      {label && <span className="text-[11px] text-white text-center leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">{APP_META[id].label}</span>}
    </button>
  );
}

export default function PhoneShell({ icons }: { icons: AppId[] }) {
  const windows = useDesktopStore((s) => s.windows);
  const openApp = useDesktopStore((s) => s.openApp);
  const goHome = useDesktopStore((s) => s.goHome);
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const playing = useMusic((s) => s.playing);
  const hint = useStoryHint();
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  const active = windows.filter((w) => !w.minimized).sort((a, b) => b.zIndex - a.zIndex)[0];

  return (
    <div className="absolute inset-0 z-[5] flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] select-none">
      <div className="h-7 shrink-0 flex items-center justify-between px-4 text-[12px] font-bold text-white bg-black/25 backdrop-blur-sm">
        <span className="tabular-nums">{time}</span>
        <span className="flex items-center gap-2">
          {playing && <span aria-label="正在播放音樂">🎵</span>}
          <RiskMeter risk={risk} className="w-10" />
          <span className="tabular-nums">NT${money.toLocaleString()}</span>
        </span>
      </div>

      <div className={`flex-1 min-h-0 flex-col ${active ? "hidden" : "flex"}`}>
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-3">
          {hint && (
            <button data-tour="story-note" onClick={hint.go} className="mb-5 w-full text-left rounded-2xl bg-white/80 backdrop-blur-md border border-white/70 px-4 py-3 text-[#13306b] shadow-lg active:scale-[0.98]">
              <span className="flex justify-between text-[11px] font-bold">
                <span>🧭 下一步</span>
                <span className="opacity-70">{hint.title}</span>
              </span>
              <span className="mt-1 block text-[13px] leading-5">{hint.hint}</span>
            </button>
          )}
          <div className="grid grid-cols-4 landscape:grid-cols-8 gap-y-4 justify-items-center">
            {icons.filter((id) => !DOCK.includes(id)).map((id) => (
              <Icon key={id} id={id} onOpen={openApp} />
            ))}
          </div>
        </div>
        <div className="mx-3 mb-2 shrink-0 flex justify-around rounded-[26px] bg-white/30 backdrop-blur-xl border border-white/40 py-2.5">
          {DOCK.map((id) => (
            <Icon key={id} id={id} onOpen={openApp} label={false} />
          ))}
        </div>
      </div>

      {/* every open app stays mounted, so going home and back keeps what you typed */}
      {windows.map((w) => (
        <section key={w.id} aria-label={APP_META[w.appId].label} className={`flex-1 min-h-0 flex-col bg-[#f3f7ff] text-[#1d2b4d] select-text ${w.id === active?.id ? "flex vins-slide-in" : "hidden"}`}>
          <header className="h-11 shrink-0 grid grid-cols-[5rem_1fr_5rem] items-center t-title text-white">
            <button onClick={goHome} className="h-full text-left pl-3 text-[13px]">
              ‹ 主畫面
            </button>
            <span className="text-center text-sm font-bold truncate">{APP_META[w.appId].label}</span>
          </header>
          {hint && (
            <button onClick={hint.go} className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-left text-[11.5px] bg-[#d9f3ff] text-[#174a63] border-b border-[#9fd6ef]">
              <span className="font-bold shrink-0">🧭</span>
              <span className="truncate">{hint.hint}</span>
            </button>
          )}
          <div className="flex-1 min-h-0 overflow-auto">
            <AppRenderer appId={w.appId} />
          </div>
          <button onClick={goHome} aria-label="回主畫面" className="h-6 shrink-0 flex items-center justify-center bg-[#0f1c3d]">
            <span className="block h-1.5 w-32 rounded-full bg-white/90" />
          </button>
        </section>
      ))}
    </div>
  );
}
