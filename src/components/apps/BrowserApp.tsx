"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { PAGES } from "@/lib/webpages";
import { WIDGETS } from "./BrowserWidgets";
import AppIcon from "../AppIcon";

interface Tab {
  id: string;
  history: string[];
  index: number;
}

let tabSeq = 1;
function makeTab(home: string): Tab {
  return { id: `tab-${tabSeq++}`, history: [home], index: 0 };
}

type Glyph = "wave" | "blog" | "campus" | "forum" | "news" | "shop" | "course" | "library" | "lock";

interface Site {
  name: string;
  host: string;
  color: string;
  glyph: Glyph;
  tagline: string;
}

const SITES: { match: (u: string) => boolean; site: Site }[] = [
  { match: (u) => u.startsWith("wave://blog"), site: { name: "資安小學堂", host: "blog.wave", color: "#2f9e5a", glyph: "blog", tagline: "一個過來人寫的資安入門筆記" } },
  { match: (u) => u.startsWith("wave://course"), site: { name: "課程平台", host: "course.wave", color: "#6a4fd6", glyph: "course", tagline: "資訊安全概論 · 講義與公告" } },
  { match: (u) => u.startsWith("wave://campus"), site: { name: "校園公布欄", host: "campus.wave", color: "#2f74ea", glyph: "campus", tagline: "活動、停課、宿舍網路公告" } },
  { match: (u) => u.startsWith("wave://forum"), site: { name: "夜貓子論壇", host: "forum.wave", color: "#e07b22", glyph: "forum", tagline: "半夜不睡的學生都在這裡" } },
  { match: (u) => u.startsWith("wave://news"), site: { name: "資安新聞週報", host: "news.wave", color: "#d94a4a", glyph: "news", tagline: "每週整理的資安事件" } },
  { match: (u) => u.startsWith("wave://job") || u.startsWith("wave://northbay"), site: { name: "北灣小舖", host: "northbay.shop", color: "#a1673a", glyph: "shop", tagline: "二手家具 · 露營用品" } },
  { match: (u) => u.startsWith("wave://library"), site: { name: "校園圖書館", host: "library.campus", color: "#2f74ea", glyph: "library", tagline: "館藏查詢系統" } },
  { match: (u) => u.startsWith("wave://range"), site: { name: "練習環境", host: "range.lab", color: "#7a5fd0", glyph: "lock", tagline: "資安小學堂的練習靶場" } },
];
const HOME_SITE: Site = { name: "Wave", host: "wave", color: "#1f5fd6", glyph: "wave", tagline: "" };

function siteOf(url: string): Site {
  return SITES.find((s) => s.match(url))?.site ?? HOME_SITE;
}

const BOOKMARKS = [
  { label: "首頁", url: "wave://home" },
  { label: "課程平台", url: "wave://course" },
  { label: "資安小學堂", url: "wave://blog" },
  { label: "校園公布欄", url: "wave://campus" },
  { label: "夜貓子論壇", url: "wave://forum" },
  { label: "資安週報", url: "wave://news" },
];

const GLYPHS: Record<Glyph, React.ReactNode> = {
  wave: (
    <>
      <path d="M3 10.5c2.2-2.6 4.5-2.6 6.7 0s4.6 2.6 7.3-.2" strokeWidth="2.2" />
      <path d="M4.5 15c1.8-1.8 3.6-1.8 5.4 0s3.8 1.8 5.8-.1" strokeWidth="1.6" opacity=".8" />
    </>
  ),
  blog: (
    <>
      <path d="M5 15.5 14 6.5l2.5 2.5-9 9H5z" />
      <path d="M12.5 8l2.5 2.5" />
    </>
  ),
  course: (
    <>
      <path d="M2.5 8.5 10 5l7.5 3.5L10 12z" />
      <path d="M5.5 10v3.5c1.2 1.3 2.7 2 4.5 2s3.3-.7 4.5-2V10M17.5 8.5v4.5" />
    </>
  ),
  campus: (
    <>
      <path d="M3 16.5h14M4.5 16.5V9M15.5 16.5V9M8 16.5v-4h4v4M2.5 9 10 4.5 17.5 9z" />
    </>
  ),
  forum: (
    <>
      <path d="M4.5 6.5 6.5 9M15.5 6.5 13.5 9" />
      <circle cx="7.3" cy="11" r="2.3" />
      <circle cx="12.7" cy="11" r="2.3" />
      <path d="M9.2 14.2 10 15.5l.8-1.3M4.5 9.5c0 4.5 2.5 7 5.5 7s5.5-2.5 5.5-7" />
    </>
  ),
  news: (
    <>
      <rect x="3.5" y="4.5" width="13" height="11" rx="1" />
      <path d="M6 7.5h8M6 10h3.5M6 12.5h3.5M11 10h3v2.5h-3z" />
    </>
  ),
  shop: (
    <>
      <path d="M10 4 3 16h14z" />
      <path d="M10 9.5 7.5 16M10 9.5l2.5 6.5" />
    </>
  ),
  library: (
    <>
      <path d="M4 5.5h4v11H4zM9 5.5h4v11H9z" />
      <path d="M14.3 6.2 17.5 7l-2.8 10.5-3.2-.8z" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="9.5" width="11" height="7.5" rx="1.2" />
      <path d="M6.5 9.5V7a3.5 3.5 0 0 1 7 0v2.5" />
      <circle cx="10" cy="13" r="1" />
    </>
  ),
};

function SiteGlyph({ site, size = 16, plain = false }: { site: Site; size?: number; plain?: boolean }) {
  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: plain ? "transparent" : `linear-gradient(180deg, ${site.color}cc, ${site.color})`,
        color: plain ? site.color : "#fff",
        boxShadow: plain ? undefined : "inset 0 1px 0 rgba(255,255,255,0.35), 0 1px 2px rgba(0,0,0,0.2)",
      }}
    >
      <svg viewBox="0 0 20 20" width={size * 0.78} height={size * 0.78} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[site.glyph]}
      </svg>
    </span>
  );
}

function NavOrb({ dir, disabled, onClick }: { dir: "back" | "fwd"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={dir === "back" ? "上一頁" : "下一頁"}
      className="w-8 h-8 rounded-full flex items-center justify-center border disabled:cursor-default enabled:hover:brightness-110"
      style={
        disabled
          ? { background: "linear-gradient(180deg,#f3f5f9,#d9dee8)", borderColor: "#c3cad8", color: "#aab3c4" }
          : { background: "radial-gradient(circle at 35% 30%,#9ee89a,#2e9e3e 70%)", borderColor: "#23782f", color: "#fff", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5), 0 1px 2px rgba(0,0,0,0.25)" }
      }
    >
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {dir === "back" ? <path d="M15 10H5.5M9.5 5.5 5 10l4.5 4.5" /> : <path d="M5 10h9.5M10.5 5.5 15 10l-4.5 4.5" />}
      </svg>
    </button>
  );
}

function renderBody(text: string, dark: boolean) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  let code: string[] = [];
  const flushPara = () => {
    if (para.length) {
      out.push(
        <p key={`p${out.length}`} className="whitespace-pre-wrap leading-relaxed mb-3">
          {para.join("\n")}
        </p>
      );
      para = [];
    }
  };
  const flushCode = () => {
    if (code.length) {
      out.push(
        <pre
          key={`c${out.length}`}
          className={`font-mono text-[12px] rounded-md px-3 py-2 mb-3 overflow-x-auto ${
            dark ? "bg-[#0f1218] text-[#9fe8c7]" : "bg-[#eef2f7] text-[#1d4d3a]"
          }`}
        >
          {code.join("\n")}
        </pre>
      );
      code = [];
    }
  };
  for (const line of lines) {
    if (line.trim() === "") {
      flushPara();
      flushCode();
    } else if (/^ {2}\S/.test(line)) {
      flushPara();
      code.push(line.trim());
    } else {
      flushCode();
      para.push(line);
    }
  }
  flushPara();
  flushCode();
  return out;
}

function searchPages(q: string) {
  const k = q.trim().toLowerCase();
  if (!k) return [];
  return Object.entries(PAGES).filter(
    ([url, p]) => url !== "wave://home" && (p.title.toLowerCase().includes(k) || p.body.toLowerCase().includes(k))
  );
}

export default function BrowserApp() {
  const flags = useDesktopStore((s) => s.game.flags);
  const prefs = useDesktopStore((s) => s.prefs);
  const home = prefs.browserHome;
  const dark = prefs.browserDark;

  const [tabs, setTabs] = useState<Tab[]>(() => [makeTab(home)]);
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [loading, setLoading] = useState(false);
  const addressRef = useRef<HTMLInputElement>(null);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (loadTimer.current) clearTimeout(loadTimer.current);
  }, []);

  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const url = active.history[active.index];
  const isSearch = url.startsWith("wave://search?q=");
  const query = isSearch ? decodeURIComponent(url.slice("wave://search?q=".length)) : "";
  const page = PAGES[url];
  const site = siteOf(url);

  // 讀過的頁面記成 seen:<url>,知識庫靠它解鎖對應的知識卡
  useEffect(() => {
    if (!PAGES[url]) return;
    const g = useDesktopStore.getState();
    const key = `seen:${url}`;
    if (g.game.flags[key]) return;
    g.patchGame({ flags: { ...g.game.flags, [key]: true } });
  }, [url]);

  const c = dark
    ? { strip: "linear-gradient(180deg,#232a38,#1b2130)", tab: "#2a3242", tabOn: "#323b4e", bar: "linear-gradient(180deg,#2b3343,#232a38)", field: "#1b2130", fieldLine: "#46536e", page: "#161b25", card: "#1f2633", text: "#dde3f0", sub: "#93a0ba", line: "#33405a" }
    : { strip: "linear-gradient(180deg,#e4eefc,#c9dbf6)", tab: "#d6e3f8", tabOn: "#ffffff", bar: "linear-gradient(180deg,#ffffff,#eaf1fb)", field: "#ffffff", fieldLine: "#7f9db9", page: "#f3f6fb", card: "#ffffff", text: "#1d2638", sub: "#64708a", line: "#d3deef" };

  function startLoading() {
    setLoading(true);
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => setLoading(false), 420);
  }

  function go(raw: string) {
    let target = raw.trim();
    if (!target) return;
    if (!target.startsWith("wave://")) target = `wave://search?q=${encodeURIComponent(target)}`;
    startLoading();
    setTabs((ts) =>
      ts.map((t) => {
        if (t.id !== active.id) return t;
        const truncated = t.history.slice(0, t.index + 1);
        return { ...t, history: [...truncated, target], index: truncated.length };
      })
    );
  }

  function goFromBar() {
    go(addressRef.current?.value ?? "");
  }

  function step(delta: number) {
    startLoading();
    setTabs((ts) =>
      ts.map((t) => {
        if (t.id !== active.id) return t;
        const i = t.index + delta;
        return i < 0 || i >= t.history.length ? t : { ...t, index: i };
      })
    );
  }

  function addTab() {
    const t = makeTab(home);
    setTabs((ts) => [...ts, t]);
    setActiveId(t.id);
  }

  function closeTab(id: string) {
    setTabs((ts) => {
      const rest = ts.filter((t) => t.id !== id);
      if (rest.length === 0) {
        const fresh = makeTab(home);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(rest[rest.length - 1].id);
      return rest;
    });
  }

  function tabTitle(t: Tab) {
    const u = t.history[t.index];
    if (u.startsWith("wave://search?q=")) return "搜尋結果";
    return PAGES[u]?.title ?? "找不到網頁";
  }

  const iconBtn =
    "w-7 h-7 flex items-center justify-center rounded-md hover:bg-black/[0.07] text-[15px]";

  const isHome = url === "wave://home";
  const links = page?.links?.filter((l) => !l.flag || flags[l.flag]) ?? [];

  return (
    <div className="flex flex-col h-full text-sm" style={{ background: c.page, color: c.text }}>
      {/* tabs */}
      <div className="flex items-end gap-1 px-2 pt-1.5" style={{ background: c.strip }}>
        {tabs.map((t) => {
          const on = t.id === active.id;
          const ts = siteOf(t.history[t.index]);
          return (
            <div
              key={t.id}
              onClick={() => setActiveId(t.id)}
              className="group relative flex items-center gap-1.5 min-w-0 max-w-[180px] flex-1 px-2.5 py-1.5 rounded-t-lg text-xs cursor-default border border-b-0"
              style={{
                background: on ? c.tabOn : c.tab,
                color: on ? c.text : c.sub,
                borderColor: on ? c.line : "transparent",
                boxShadow: on ? `inset 0 2px 0 ${ts.color}` : undefined,
              }}
            >
              <SiteGlyph site={ts} size={14} />
              <span className="truncate flex-1">{tabTitle(t)}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(t.id);
                }}
                className="w-4 h-4 rounded leading-none hover:bg-[#e5532d] hover:text-white shrink-0"
                title="關閉分頁"
              >
                ×
              </button>
            </div>
          );
        })}
        <button onClick={addTab} className="mb-1 ml-0.5 w-6 h-6 rounded-md hover:bg-white/60 text-[#3b5a8f]" title="新分頁">
          +
        </button>
      </div>

      {/* toolbar */}
      <div className="flex items-center gap-1.5 px-2 py-1.5" style={{ background: c.bar, borderBottom: `1px solid ${c.line}` }}>
        <NavOrb dir="back" disabled={active.index === 0} onClick={() => step(-1)} />
        <NavOrb dir="fwd" disabled={active.index === active.history.length - 1} onClick={() => step(1)} />
        <button onClick={() => (startLoading(), setTabs((ts) => [...ts]))} className={iconBtn} title="重新整理" style={{ color: c.sub }}>
          ↻
        </button>
        <button onClick={() => go(home)} className={iconBtn} title="首頁" style={{ color: c.sub }}>
          ⌂
        </button>
        <div
          className="min-w-0 flex-1 flex items-center gap-2 rounded-md px-2 h-8 mx-0.5 border"
          style={{ background: c.field, borderColor: c.fieldLine }}
        >
          <SiteGlyph site={site} size={16} />
          <input
            key={`${active.id}-${url}`}
            ref={addressRef}
            defaultValue={isSearch ? `${query}` : url}
            onKeyDown={(e) => e.key === "Enter" && goFromBar()}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent text-xs outline-none"
            style={{ color: c.text }}
            placeholder="輸入網址或搜尋關鍵字"
          />
        </div>
        <button
          onClick={goFromBar}
          className="h-8 px-3 text-xs rounded-md text-white font-bold border border-[#23782f] bg-gradient-to-b from-[#6fd36a] to-[#2e9e3e] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-105"
        >
          前往
        </button>
      </div>

      {prefs.showBookmarks && (
        <div className="shrink-0 flex items-center gap-0.5 px-2 py-1 overflow-x-auto" style={{ background: c.bar, borderBottom: `1px solid ${c.line}` }}>
          {BOOKMARKS.map((b) => (
            <button
              key={b.url}
              onClick={() => go(b.url)}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap hover:bg-black/[0.06]"
              style={{ color: c.text }}
            >
              <SiteGlyph site={siteOf(b.url)} size={13} />
              {b.label}
            </button>
          ))}
          {/* 連到外面的官網,開新分頁,遊戲進度不會中斷 */}
          {[["官網教學", "/learn/"], ["測驗", "/quiz/"], ["留言板", "/board/"]].map(([label, path]) => (
            <a
              key={path}
              href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap text-[#1f5fd6] hover:bg-black/[0.06]"
            >
              {label} ↗
            </a>
          ))}
        </div>
      )}

      <div className="h-0.5 w-full">
        {loading && <div className="h-full vins-progress" style={{ background: site.color }} />}
      </div>

      {/* keyed by tab + history position so every new page starts at the top */}
      <div key={`${active.id}-${active.index}`} className="flex-1 overflow-auto">
        {isHome ? (
          <div
            className="min-h-full flex flex-col items-center px-6 pt-10 pb-8"
            style={{ background: dark ? undefined : "radial-gradient(ellipse at 50% 0%, #dff1ff 0%, #f3f6fb 60%)" }}
          >
            <div className="flex items-center gap-3 mb-2">
              <AppIcon id="browser" className="w-14 h-14 drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)]" />
              <span className="text-5xl font-black tracking-tight bg-gradient-to-b from-[#3f9cff] to-[#1a4fbf] bg-clip-text text-transparent">
                Wave
              </span>
            </div>
            <div className="text-xs mb-6" style={{ color: c.sub }}>
              輸入關鍵字搜尋,或直接打 wave:// 開頭的網址
            </div>
            <div className="w-full max-w-md flex rounded-full border-2 border-[#3f8cff] bg-white overflow-hidden shadow-[0_4px_14px_-4px_rgba(31,95,214,0.35)]">
              <input
                onKeyDown={(e) => e.key === "Enter" && go(e.currentTarget.value)}
                placeholder="搜尋 Wave…"
                className="min-w-0 flex-1 px-4 py-2.5 text-sm outline-none text-[#1d2638]"
              />
              <span className="px-4 flex items-center text-white bg-gradient-to-b from-[#4b95ff] to-[#1d56d0] text-xs font-bold">搜尋</span>
            </div>
            <div className="browser-links grid grid-cols-5 gap-x-3 gap-y-4 mt-9 w-full max-w-lg">
              {BOOKMARKS.slice(1).map((b) => (
                <button key={b.url} onClick={() => go(b.url)} className="flex flex-col items-center gap-2 group">
                  <span className="group-hover:-translate-y-0.5 transition-transform">
                    <SiteGlyph site={siteOf(b.url)} size={48} />
                  </span>
                  <span className="text-[11px] text-center" style={{ color: c.text }}>
                    {b.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : isSearch ? (
          <div className="max-w-2xl mx-auto px-6 py-5">
            <div className="flex items-center gap-2 mb-4">
              <AppIcon id="browser" className="w-6 h-6" />
              <span className="text-xs" style={{ color: c.sub }}>
                「{query}」的搜尋結果
              </span>
            </div>
            {searchPages(query).length === 0 ? (
              <div className="rounded-xl p-4 border" style={{ background: c.card, borderColor: c.line, color: c.sub }}>
                找不到相關結果。試試「靶場」「漏洞」「論壇」。
              </div>
            ) : (
              searchPages(query).map(([u, p]) => (
                <button
                  key={u}
                  onClick={() => go(u)}
                  className="flex gap-3 text-left w-full mb-2 p-3 rounded-xl border hover:shadow-sm"
                  style={{ background: c.card, borderColor: c.line }}
                >
                  <SiteGlyph site={siteOf(u)} size={28} />
                  <span className="min-w-0">
                    <span className="block text-[11px]" style={{ color: c.sub }}>
                      {siteOf(u).name} · {u}
                    </span>
                    <span className="block text-[14px] font-bold hover:underline" style={{ color: siteOf(u).color }}>
                      {p.title}
                    </span>
                    <span className="block text-xs line-clamp-2" style={{ color: c.sub }}>
                      {p.body.replace(/\s+/g, " ")}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        ) : page ? (
          <div className="min-h-full" style={{ background: dark ? undefined : `${site.color}0d` }}>
            <div
              className="text-white"
              style={{ background: `linear-gradient(135deg, ${site.color}, ${site.color}cc)` }}
            >
              <div className="max-w-2xl mx-auto flex items-center gap-3 px-6 py-4">
                <span className="rounded-xl bg-white/20 p-1.5">
                  <SiteGlyph site={site} size={34} />
                </span>
                <span className="min-w-0">
                  <span className="block font-black text-lg leading-tight">{site.name}</span>
                  <span className="block text-[11px] opacity-85">
                    {site.host}
                    {site.tagline ? ` · ${site.tagline}` : ""}
                  </span>
                </span>
              </div>
            </div>
            <div className="max-w-2xl mx-auto px-5 py-5">
              <article className="rounded-xl border p-6 shadow-[0_2px_10px_-4px_rgba(16,40,90,0.15)]" style={{ background: c.card, borderColor: c.line }}>
                <h1 className="text-xl font-bold mb-4 leading-snug">{page.title}</h1>
                <div className="text-[13.5px] leading-7">{renderBody(page.body, dark)}</div>
                {page.widget && WIDGETS[page.widget] && (() => {
                  const Widget = WIDGETS[page.widget];
                  return <Widget />;
                })()}
              </article>
              {links.length > 0 && (
                <nav className="mt-3 rounded-xl border overflow-hidden" style={{ background: c.card, borderColor: c.line }}>
                  {links.map((l, k) => (
                    <button
                      key={l.url}
                      onClick={() => go(l.url)}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[13px] hover:bg-black/[0.035]"
                      style={{ borderTop: k ? `1px solid ${c.line}` : undefined }}
                    >
                      <SiteGlyph site={siteOf(l.url)} size={18} />
                      <span className="flex-1" style={{ color: siteOf(l.url).color }}>
                        {l.label}
                      </span>
                      <span style={{ color: c.sub }}>›</span>
                    </button>
                  ))}
                </nav>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-2 px-6 text-center">
            <AppIcon id="browser" className="w-14 h-14 grayscale opacity-60" />
            <div className="font-bold text-base mt-1">找不到這個網頁</div>
            <div className="text-xs" style={{ color: c.sub }}>
              檢查一下網址有沒有打錯,或回到首頁。
            </div>
            <button
              onClick={() => go(home)}
              className="mt-2 px-4 py-1.5 rounded-md text-xs text-white font-bold bg-gradient-to-b from-[#4b95ff] to-[#1d56d0]"
            >
              回到首頁
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
