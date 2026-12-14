"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { TRACKS, useMusic, type PlayList } from "@/lib/music";
import Cover from "../Cover";
import Vinyl from "../Vinyl";
import { usePhone } from "@/lib/usePhone";

const ACCENT = "#ff7eb6";
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const LISTS: { id: PlayList; name: string; sub: string }[] = [
  { id: "lofi", name: "Lofi 電台", sub: "讀書、寫報告、發呆" },
  { id: "friend", name: "朋友推薦", sub: "小文的睡前歌單" },
];

export default function MusicApp() {
  const flags = useDesktopStore((s) => s.game.flags);
  const m = useMusic();
  const rootRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 760));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const friendOpen = flags.friend_warm === true;
  const tracks = TRACKS.filter((t) => t.list === m.list);
  const phone = usePhone();
  const cur = TRACKS.find((t) => t.id === m.current) ?? null;
  const heroTrack = cur ?? tracks[0];
  const done = (id: string) => flags[`music_${id}`] === true;
  const heard = TRACKS.filter((t) => done(t.id)).length;
  const listInfo = LISTS.find((l) => l.id === m.list)!;

  const ctl = "w-8 h-8 rounded-full flex items-center justify-center text-[#b3b3b3] hover:text-white";

  return (
    <div ref={rootRef} className="flex flex-col h-full bg-black text-white text-xs select-none">
      <div className="flex flex-1 min-h-0 gap-2 p-2">
        {/* sidebar */}
        <aside className={`w-44 shrink-0 rounded-lg bg-[#121212] p-3 flex-col gap-3 ${phone ? "hidden" : "flex"}`}>
          <div className="flex items-center gap-2 px-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center text-black text-[11px]" style={{ background: ACCENT }}>
              ♪
            </span>
            <span className="font-bold text-sm">Lofi 小站</span>
          </div>
          <div className="text-[#b3b3b3] px-1 text-[10px] tracking-widest">播放清單</div>
          <div className="space-y-1">
            {LISTS.map((l) => {
              const locked = l.id === "friend" && !friendOpen;
              return (
                <button
                  key={l.id}
                  onClick={() => !locked && m.setList(l.id)}
                  title={locked ? "跟小文聊開之後會出現" : ""}
                  className={`w-full text-left rounded-md px-2 py-2 ${
                    m.list === l.id ? "bg-[#2a2a2a]" : locked ? "opacity-40 cursor-not-allowed" : "hover:bg-[#1f1f1f]"
                  }`}
                >
                  <div className="font-medium">
                    {locked ? "🔒 " : ""}
                    {l.name}
                  </div>
                  <div className="text-[#b3b3b3] text-[10px]">{l.sub}</div>
                </button>
              );
            })}
          </div>
          <div className="mt-auto rounded-md bg-[#1a1a1a] p-2 text-[#b3b3b3]">
            <div className="text-white font-medium mb-0.5">收聽紀錄</div>
            已聽完 {heard} / {TRACKS.filter((t) => t.list === "lofi" || friendOpen).length} 首
            <div className="mt-1 h-1 rounded-full bg-[#333] overflow-hidden">
              <div className="h-full" style={{ width: `${(heard / TRACKS.length) * 100}%`, background: ACCENT }} />
            </div>
          </div>
        </aside>

        {/* main */}
        <main className="flex-1 min-w-0 rounded-lg overflow-y-auto bg-gradient-to-b from-[#3a2a44] via-[#181818] to-[#121212]">
          {phone && (
            <div className="flex gap-2 px-3 pt-3">
              {LISTS.filter((l) => l.id !== "friend" || friendOpen).map((l) => (
                <button key={l.id} onClick={() => m.setList(l.id)} className={`px-3 py-1.5 rounded-full text-[12px] ${m.list === l.id ? "bg-white text-black font-bold" : "bg-[#2a2a2a]"}`}>
                  {l.name}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-end gap-4 p-4">
            <Cover track={heroTrack} className="w-28 h-28 rounded-md shadow-[0_8px_24px_rgba(0,0,0,0.5)] text-4xl" />
            <div className="min-w-0">
              <div className="text-[10px] tracking-widest text-[#d0d0d0]">播放清單</div>
              <div className="text-2xl font-extrabold leading-tight truncate">{listInfo.name}</div>
              <div className="text-[#b3b3b3] mt-1">
                Lofi 小站 · {tracks.length} 首 · 聽完第一次會讓心情好一點點
              </div>
            </div>
          </div>

          <div className="px-4 pb-2 flex items-center gap-3">
            <button
              onClick={() => (cur && cur.list === m.list ? m.toggle() : m.play(tracks[0].id))}
              className="w-11 h-11 rounded-full flex items-center justify-center text-black text-lg hover:scale-105 transition-transform"
              style={{ background: ACCENT }}
              aria-label="播放"
            >
              {m.playing && cur?.list === m.list ? "❚❚" : "▶"}
            </button>
            <button onClick={m.toggleShuffle} className={`text-base ${m.shuffle ? "" : "text-[#b3b3b3]"}`} style={m.shuffle ? { color: ACCENT } : undefined} title="隨機播放">
              ⇄
            </button>
          </div>

          <div className="px-2 pb-4">
            <div className={`grid ${phone ? "grid-cols-[24px_1fr_52px]" : "grid-cols-[28px_1fr_90px_44px]"} gap-2 px-3 py-1.5 text-[10px] text-[#b3b3b3] border-b border-[#2a2a2a]`}>
              <span>#</span>
              <span>標題</span>
              {!phone && <span>專輯</span>}
              <span className="text-right">時長</span>
            </div>
            {tracks.map((t, i) => {
              const active = t.id === m.current;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => m.play(t.id)}
                  className={`group grid ${phone ? "grid-cols-[24px_1fr_52px]" : "grid-cols-[28px_1fr_90px_44px]"} gap-2 items-center w-full text-left px-3 py-1.5 rounded-md cursor-pointer ${
                    active ? "bg-[#ffffff14]" : "hover:bg-[#ffffff0d]"
                  }`}
                >
                  <span className="text-[#b3b3b3]" style={active ? { color: ACCENT } : undefined}>
                    {active && m.playing ? "♫" : i + 1}
                  </span>
                  <span className="flex items-center gap-2 min-w-0">
                    <Cover track={t} className="w-8 h-8 rounded shrink-0 text-xs" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium" style={active ? { color: ACCENT } : undefined}>
                        {t.title}
                      </span>
                      <span className="block truncate text-[#b3b3b3] text-[10px]">{t.artist}</span>
                    </span>
                  </span>
                  {!phone && <span className="truncate text-[#b3b3b3]">{t.album}</span>}
                  <span className="text-right text-[#b3b3b3] tabular-nums">
                    {done(t.id) && <span className="text-[#47c97a] mr-1">✓</span>}
                    {fmt(t.len)}
                  </span>
                </button>
              );
            })}
          </div>
        </main>

        {/* now playing */}
        {wide && (
          <aside className="w-60 shrink-0 rounded-lg bg-[#121212] p-3 flex flex-col items-center gap-3 overflow-y-auto">
            <div className="self-start text-[10px] tracking-widest text-[#b3b3b3]">正在播放</div>
            <Vinyl track={cur} playing={m.playing} size={190} />
            <div className="w-full">
              <div className="font-bold text-base truncate">{cur ? cur.title : "尚未選歌"}</div>
              <div className="text-[#b3b3b3] truncate">{cur ? `${cur.artist} · ${cur.album}` : "點一首歌開始播放"}</div>
            </div>
            {cur && (
              <div className="w-full rounded-md bg-[#1a1a1a] p-2 text-[#b3b3b3] leading-relaxed">
                {cur.list === "friend"
                  ? "小文放進來的歌。聽的時候,好像比較不想一個人熬夜。"
                  : "沒有歌詞的歌,最適合一邊寫報告一邊放著。"}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* player bar */}
      <footer className={`shrink-0 px-3 flex items-center gap-3 bg-black ${phone ? "flex-col py-2 gap-1" : "h-[68px]"}`}>
        <div className={`flex items-center gap-2.5 min-w-0 ${phone ? "w-full" : "w-[28%]"}`}>
          <Cover track={cur} className="w-11 h-11 rounded shrink-0" />
          <div className="min-w-0">
            <div className="truncate font-medium">{cur ? cur.title : "—"}</div>
            <div className="truncate text-[#b3b3b3] text-[10px]">{cur ? cur.artist : "Lofi 小站"}</div>
          </div>
        </div>

        <div className={`min-w-0 flex flex-col items-center gap-1 ${phone ? "w-full" : "flex-1"}`}>
          <div className="flex items-center gap-1.5">
            <button className={ctl} onClick={m.toggleShuffle} style={m.shuffle ? { color: ACCENT } : undefined} title="隨機播放">
              ⇄
            </button>
            <button className={ctl} onClick={m.prev} title="上一首">
              ⏮
            </button>
            <button
              onClick={m.toggle}
              className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
              aria-label={m.playing ? "暫停" : "播放"}
            >
              {m.playing ? "❚❚" : "▶"}
            </button>
            <button className={ctl} onClick={() => m.next()} title="下一首">
              ⏭
            </button>
            <button
              className={ctl}
              onClick={m.cycleRepeat}
              style={m.repeat !== "off" ? { color: ACCENT } : undefined}
              title={m.repeat === "one" ? "單曲循環" : m.repeat === "all" ? "清單循環" : "不循環"}
            >
              {m.repeat === "one" ? "🔂" : "🔁"}
            </button>
          </div>
          <div className="w-full max-w-md flex items-center gap-2 text-[10px] text-[#b3b3b3] tabular-nums">
            <span className="w-8 text-right">{fmt(m.pos)}</span>
            <input
              type="range"
              min={0}
              max={cur ? cur.len : 1}
              step={0.5}
              value={cur ? m.pos : 0}
              onChange={(e) => m.seek(Number(e.target.value))}
              disabled={!cur}
              className="flex-1 h-1 accent-[#ff7eb6]"
              aria-label="播放進度"
            />
            <span className="w-8">{cur ? fmt(cur.len) : "0:00"}</span>
          </div>
        </div>

        <div className={`w-[22%] min-w-0 items-center justify-end gap-2 text-[#b3b3b3] ${phone ? "hidden" : "flex"}`}>
          <button onClick={() => m.setVolume(m.volume > 0 ? 0 : 0.7)} aria-label={m.volume === 0 ? "解除靜音" : "靜音"}>
            {m.volume === 0 ? "🔇" : m.volume < 0.4 ? "🔈" : "🔊"}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={m.volume}
            onChange={(e) => m.setVolume(Number(e.target.value))}
            className="w-20 h-1 accent-[#ff7eb6]"
            aria-label="音量"
          />
        </div>
      </footer>
    </div>
  );
}
