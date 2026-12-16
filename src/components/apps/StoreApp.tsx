"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { CATALOG, type CatalogItem, type Category } from "@/lib/catalog";
import { hasApp } from "@/lib/security";
import { APP_META, type AppId } from "@/lib/types";
import AppIcon from "../AppIcon";

const CHIPS: ("全部" | Category)[] = ["全部", "工具", "安全", "娛樂"];

export default function StoreApp() {
  const game = useDesktopStore((s) => s.game);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const openApp = useDesktopStore((s) => s.openApp);
  const [chip, setChip] = useState<(typeof CHIPS)[number]>("全部");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});
  const progRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearInterval);
  }, []);

  const items = CATALOG.filter(
    (c) => (chip === "全部" || c.category === chip) && (!query || (c.name + c.tagline).includes(query))
  );
  const selected = CATALOG.find((c) => c.id === detail) ?? null;
  const installed = (c: CatalogItem) => !c.soon && hasApp(game, c.id);

  function install(c: CatalogItem) {
    if (c.soon || installed(c) || progress[c.id] !== undefined) return;
    if (c.price > game.money) {
      pushToast(`餘額不足:需要 NT$${c.price},目前只有 NT$${game.money}。`, "warn", "store");
      return;
    }
    progRef.current[c.id] = 0;
    setProgress((p) => ({ ...p, [c.id]: 0 }));
    timers.current[c.id] = setInterval(() => {
      const next = (progRef.current[c.id] ?? 0) + 8 + Math.random() * 14;
      if (next >= 100) {
        clearInterval(timers.current[c.id]);
        delete timers.current[c.id];
        delete progRef.current[c.id];
        setProgress((p) => {
          const { [c.id]: _gone, ...rest } = p;
          void _gone;
          return rest;
        });
        finish(c);
        return;
      }
      progRef.current[c.id] = next;
      setProgress((p) => ({ ...p, [c.id]: next }));
    }, 160);
  }

  function finish(c: CatalogItem) {
    const g = useDesktopStore.getState().game;
    if (g.unlockedApps.includes(c.id as AppId)) return;
    const patch: Partial<typeof g> = { unlockedApps: [...g.unlockedApps, c.id as AppId] };
    if (c.price > 0) {
      patch.money = g.money - c.price;
      patch.transactions = [
        ...g.transactions,
        { label: `Wave 商店 · ${c.name}`, detail: "購買軟體", amount: -c.price, at: new Date().getTime() },
      ];
    }
    useDesktopStore.getState().patchGame(patch);
    pushToast(`「${c.name}」安裝完成,已加入桌面與開始選單。`, "good", "store");
  }

  function actionButton(c: CatalogItem, big = false) {
    const size = big ? "px-5 py-2 text-sm" : "px-3 py-1";
    const pg = progress[c.id];
    if (c.soon) {
      return <span className={`${size} rounded-full bg-[#eef1f8] text-[#9aa5c0]`}>即將推出</span>;
    }
    if (pg !== undefined) {
      return (
        <span className={`${size} rounded-full bg-[#e3ecfb] text-[#3b6fd0] tabular-nums`}>
          安裝中 {Math.floor(pg)}%
        </span>
      );
    }
    if (installed(c)) {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openApp(c.id as AppId);
          }}
          className={`${size} rounded-full border border-[#9bd8ae] bg-[#e5f8ea] text-[#1f7a42] hover:brightness-95`}
        >
          開啟
        </button>
      );
    }
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          install(c);
        }}
        className={`${size} rounded-full text-white font-medium shadow-sm hover:brightness-105 bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0]`}
      >
        {c.price > 0 ? `NT$${c.price}` : "取得"}
      </button>
    );
  }

  if (selected) {
    const id = selected.id as AppId;
    return (
      <div className="h-full overflow-y-auto bg-[#f3f7ff] text-[#1d2b4d] text-xs">
        <div className="p-4 space-y-4">
          <button onClick={() => setDetail(null)} className="text-[#3b6fd0] hover:underline">
            ‹ 返回商店
          </button>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 flex items-center justify-center">
              {!selected.soon && <AppIcon id={id} className="w-20 h-20 drop-shadow-[0_3px_4px_rgba(0,0,0,0.3)]" />}
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold">{selected.name}</div>
              <div className="text-[#6b7ba0]">{selected.tagline}</div>
              <div className="mt-2">{actionButton(selected, true)}</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat k="評分" v={selected.rating ? `★ ${selected.rating}` : "—"} />
            <Stat k="大小" v={selected.size} />
            <Stat k="分類" v={selected.category} />
          </div>
          <div className="rounded-2xl bg-white border border-[#e3ebfb] p-3 leading-relaxed shadow-sm">
            <div className="font-bold mb-1">簡介</div>
            {selected.desc}
          </div>
          {selected.id === "antivirus" && (
            <div className="rounded-2xl bg-[#fff6e0] border border-[#f5d68a] p-3 leading-relaxed text-[#6b4a00]">
              小提醒:接下來收到的附件、壓縮檔,不一定都是善意的。裝上它,有些麻煩可以提早擋下來。
            </div>
          )}
        </div>
      </div>
    );
  }

  const featured = CATALOG.find((c) => c.id === "antivirus")!;

  return (
    <div className="h-full flex flex-col bg-[#f3f7ff] text-[#1d2b4d] text-xs">
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-[#dbe6fb]">
        <span className="font-bold text-sm bg-gradient-to-r from-[#ff9a3c] to-[#ff5e8a] bg-clip-text text-transparent">
          Wave 商店
        </span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋軟體…"
          className="flex-1 max-w-xs rounded-full bg-[#eef3fd] px-3 py-1.5 outline-none placeholder:text-[#9aa5c0]"
        />
        <span className="ml-auto text-[#6b7ba0]">餘額 NT${game.money.toLocaleString()}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!query && chip === "全部" && (
          <button
            onClick={() => setDetail(featured.id)}
            className="w-full text-left rounded-2xl p-4 text-white shadow-md bg-gradient-to-r from-[#2fb468] to-[#4fc3e8] flex items-center gap-4 hover:brightness-105"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/25 flex items-center justify-center">
              <AppIcon id="antivirus" className="w-11 h-11" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] opacity-90">本週精選</div>
              <div className="text-base font-bold">小盾防護</div>
              <div className="opacity-90">電腦裡的東西越來越多,記得幫它穿件外套。</div>
            </div>
          </button>
        )}

        <div className="flex gap-1.5">
          {CHIPS.map((c) => (
            <button
              key={c}
              onClick={() => setChip(c)}
              className={`px-3 py-1 rounded-full ${
                chip === c ? "bg-[var(--accent)] text-white" : "bg-white text-[#4a5a85] border border-[#dbe6fb] hover:bg-[#eef4ff]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">
          {items.map((c) => (
            <div
              key={c.id}
              onClick={() => setDetail(c.id)}
              className="cursor-pointer rounded-2xl bg-white border border-[#e3ebfb] p-3 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 shrink-0 flex items-center justify-center">
                {!c.soon && <AppIcon id={c.id as AppId} className="w-12 h-12 drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold truncate">{c.name}</div>
                <div className="text-[#6b7ba0] truncate">{c.tagline}</div>
                <div className="text-[#9aa5c0]">
                  {c.rating ? `★ ${c.rating} · ` : ""}
                  {c.size}
                </div>
              </div>
              <div className="shrink-0">{actionButton(c)}</div>
            </div>
          ))}
          {items.length === 0 && <div className="col-span-full text-center text-[#8a97b8] py-8">找不到符合的軟體</div>}
        </div>
        <div className="text-center text-[#9aa5c0] pb-2">{Object.keys(APP_META).length} 個內建系統元件 · 商店內容會隨劇情更新</div>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-white border border-[#e3ebfb] py-2 shadow-sm">
      <div className="text-[10px] text-[#8a97b8]">{k}</div>
      <div className="font-bold">{v}</div>
    </div>
  );
}
