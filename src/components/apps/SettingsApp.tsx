"use client";

import { useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { DEFAULT_GAME_STATE } from "@/lib/types";
import { ICON_SIZES, IconSizeId, THEMES, ThemeId, WALLPAPERS, WallpaperId, imageToDataUrl, wallpaperSrc } from "@/lib/prefs";
import { endingReached } from "@/lib/story";
import {
  SLOT_COUNT,
  SaveMeta,
  clearBackupSave,
  clearSlot,
  exportSave,
  parseImport,
  readAutosave,
  readBackupSave,
  readSlot,
  requestNewGame,
  writeSlot,
} from "@/lib/saves";

function fmt(ts: number) {
  return new Date(ts).toLocaleString("zh-TW", { hour12: false });
}

function readAllSlots(): (SaveMeta | null)[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => readSlot(i + 1));
}


const HOME_OPTIONS = [
  { url: "wave://home", label: "Wave 首頁" },
  { url: "wave://blog", label: "資安小學堂" },
  { url: "wave://campus", label: "校園公布欄" },
  { url: "wave://forum", label: "學生論壇" },
  { url: "wave://news", label: "資安新聞週報" },
];

const card = "rounded-lg border border-[#c9d8f5] bg-white p-3";
const btn =
  "px-2.5 py-1 rounded-md border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] text-[#1d2b4d] text-xs hover:brightness-95 disabled:opacity-40 disabled:hover:brightness-100";

export default function SettingsApp() {
  const game = useDesktopStore((s) => s.game);
  const setGame = useDesktopStore((s) => s.setGame);
  const prefs = useDesktopStore((s) => s.prefs);
  const setPrefs = useDesktopStore((s) => s.setPrefs);
  const [tab, setTab] = useState<"status" | "save" | "look" | "browser">("status");
  const wallRef = useRef<HTMLInputElement>(null);
  const [slots, setSlots] = useState<(SaveMeta | null)[]>(readAllSlots);
  const [msg, setMsg] = useState("遊戲會自動存檔;也可以手動存到下面的存檔槽。");
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const auto = readAutosave();
  const [backup, setBackup] = useState<SaveMeta | null>(readBackupSave);

  function save(n: number) {
    const ok = writeSlot(n, game);
    setSlots(readAllSlots());
    setMsg(ok ? `已存到存檔槽 ${n}。` : "存檔失敗:瀏覽器不允許寫入本機儲存空間。");
  }

  function load(n: number) {
    const s = readSlot(n);
    if (!s) return;
    setGame({ ...s.game, updatedAt: new Date().getTime() });
    setMsg(`已讀入存檔槽 ${n},進度已還原。`);
  }

  function remove(n: number) {
    clearSlot(n);
    setSlots(readAllSlots());
    setMsg(`已清空存檔槽 ${n}。`);
  }

  function download() {
    const blob = new Blob([exportSave(game)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vins-os-save.json";
    a.click();
    URL.revokeObjectURL(url);
    setMsg("已匯出存檔檔案 vins-os-save.json,可在其他瀏覽器匯入。");
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const g = parseImport(await file.text());
    if (!g) {
      setMsg("匯入失敗:這不是有效的 VINS_OS 存檔檔案。");
      return;
    }
    setGame({ ...g, updatedAt: new Date().getTime() });
    setMsg("已匯入存檔,進度已還原。");
  }

  async function onWallpaper(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const url = await imageToDataUrl(file);
      setPrefs({ wallpaper: "custom", customWallpaper: url });
      setMsg("已套用自訂桌布。");
    } catch {
      setMsg("這個檔案無法當作桌布,請換一張圖片。");
    }
  }

  function reset() {
    if (!confirmReset) {
      setConfirmReset(true);
      setMsg("再按一次「確定重新開始」才會清掉目前進度(存檔槽不受影響,舊進度會先備份,見下方「開始新遊戲前的備份」)。");
      return;
    }
    setConfirmReset(false);
    requestNewGame(); // 先把目前的自動存檔備份起來,新遊戲不會真的覆蓋掉它
    setGame({ ...DEFAULT_GAME_STATE, updatedAt: new Date().getTime() });
    setBackup(readBackupSave());
    setMsg("已重新開始新遊戲。舊進度沒有不見,在下方「開始新遊戲前的備份」可以讀回來。");
  }

  function loadBackup() {
    const s = backup ?? readBackupSave();
    if (!s) return;
    setGame({ ...s.game, updatedAt: new Date().getTime() });
    setMsg("已讀回開始新遊戲前的進度。");
  }

  function dismissBackup() {
    clearBackupSave();
    setBackup(null);
    setMsg("已清除那份備份。");
  }

  return (
    <div className="h-full overflow-y-auto bg-[#eef4ff] text-[#1d2b4d] text-xs p-3 space-y-3">
      <div className="flex gap-1">
        {([["status", "狀態"], ["save", "存檔"], ["look", "外觀"], ["browser", "瀏覽器"]] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-t-md text-xs font-medium ${tab === id ? "bg-white text-[#1d2b4d]" : "bg-[#dbe6fb] text-[#4a5b80] hover:bg-[#e6eefc]"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "status" && <StatusPanel />}
      {tab === "save" && (
        <>
      <div className={card}>
        <div className="font-bold mb-1.5">目前進度</div>
        <div className="grid grid-cols-3 gap-2 text-[#4a5b80]">
          <span>章節 {game.chapter}</span>
          <span>風險值 {game.risk}</span>
          <span>NT${game.money.toLocaleString()}</span>
        </div>
        <div className="mt-1.5 text-[#6b7ba0]">
          自動存檔:{auto ? fmt(auto.savedAt) : "尚未存檔"}
        </div>
      </div>

      <div className={card}>
        <div className="font-bold mb-2">存檔槽</div>
        <div className="space-y-2">
          {slots.map((s, i) => (
            <div key={i} className="flex items-center justify-between gap-2 rounded-md bg-[#f4f8ff] border border-[#dbe6fb] px-2.5 py-2">
              <div className="min-w-0">
                <div className="font-medium">存檔槽 {i + 1}</div>
                <div className="text-[#6b7ba0] truncate">
                  {s
                    ? `${fmt(s.savedAt)} · 章節 ${s.game.chapter} · 風險 ${s.game.risk} · NT$${s.game.money.toLocaleString()}`
                    : "空的"}
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button className={btn} onClick={() => save(i + 1)}>存檔</button>
                <button className={btn} onClick={() => load(i + 1)} disabled={!s}>讀檔</button>
                <button className={btn} onClick={() => remove(i + 1)} disabled={!s}>刪除</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={card}>
        <div className="font-bold mb-1.5">存檔檔案</div>
        <div className="text-[#6b7ba0] mb-2">換瀏覽器或電腦時,匯出再匯入就能接著玩。</div>
        <div className="flex gap-1.5">
          <button className={btn} onClick={download}>匯出存檔</button>
          <button className={btn} onClick={() => fileRef.current?.click()}>匯入存檔</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
        </div>
      </div>

      <div className={card}>
        <div className="font-bold mb-1.5">重新開始</div>
        <div className="text-[#6b7ba0] mb-2">按下去不會真的刪掉舊進度,會先備份一份,見下方。</div>
        <button
          className={`${btn} ${confirmReset ? "!border-[#e0452a] !text-[#c0301a]" : ""}`}
          onClick={reset}
        >
          {confirmReset ? "確定重新開始" : "開始新遊戲"}
        </button>
      </div>

      <div className={card}>
        <div className="font-bold mb-1.5">開始新遊戲前的備份</div>
        {backup ? (
          <div className="flex items-center justify-between gap-2 rounded-md bg-[#f4f8ff] border border-[#dbe6fb] px-2.5 py-2">
            <div className="min-w-0 text-[#6b7ba0] truncate">
              {fmt(backup.savedAt)} · 章節 {backup.game.chapter} · 風險 {backup.game.risk} · NT$
              {backup.game.money.toLocaleString()}
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button className={btn} onClick={loadBackup}>讀回這份</button>
              <button className={btn} onClick={dismissBackup}>清除</button>
            </div>
          </div>
        ) : (
          <div className="text-[#6b7ba0]">目前沒有備份。每次按「開始新遊戲」,舊進度都會先存在這裡。</div>
        )}
      </div>

        </>
      )}
      {tab === "look" && (
        <>
      <div className={card}>
        <div className="font-bold mb-2">桌布</div>
        <div className="grid grid-cols-3 gap-2">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              onClick={() => setPrefs({ wallpaper: w.id as WallpaperId })}
              className={`rounded-md border-2 p-1 text-center ${prefs.wallpaper === w.id ? "border-[var(--accent)]" : "border-transparent hover:border-[#c9d8f5]"}`}
            >
              <div
                className="h-12 rounded bg-cover bg-center"
                style={{ backgroundImage: `url(${wallpaperSrc(w.id as Exclude<WallpaperId, "custom">)})` }}
              />
              <div className="mt-1">{w.label}</div>
            </button>
          ))}
          <button
            onClick={() => (prefs.customWallpaper ? setPrefs({ wallpaper: "custom" }) : wallRef.current?.click())}
            className={`rounded-md border-2 p-1 text-center ${prefs.wallpaper === "custom" ? "border-[var(--accent)]" : "border-transparent hover:border-[#c9d8f5]"}`}
          >
            <div
              className="h-12 rounded bg-[#dbe6fb] bg-cover bg-center flex items-center justify-center text-[#6b7ba0]"
              style={prefs.customWallpaper ? { backgroundImage: `url(${prefs.customWallpaper})` } : undefined}
            >
              {!prefs.customWallpaper && "+"}
            </div>
            <div className="mt-1">自訂圖片</div>
          </button>
        </div>
        <div className="mt-2 flex gap-1.5">
          <button className={btn} onClick={() => wallRef.current?.click()}>上傳圖片當桌布</button>
          <input ref={wallRef} type="file" accept="image/*" className="hidden" onChange={onWallpaper} />
        </div>
      </div>
      <div className={card}>
        <div className="font-bold mb-2">視窗與工作列配色</div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => (
            <button
              key={id}
              onClick={() => setPrefs({ theme: id })}
              className={`flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 ${prefs.theme === id ? "border-[var(--accent)] bg-[#f4f8ff]" : "border-[#dbe6fb] hover:bg-[#f4f8ff]"}`}
            >
              <span className="w-3.5 h-3.5 rounded-full" style={{ background: THEMES[id].swatch }} />
              {THEMES[id].label}
            </button>
          ))}
        </div>
      </div>
      <div className={card}>
        <div className="font-bold mb-2">桌面圖示大小</div>
        <div className="flex gap-1.5">
          {ICON_SIZES.map((s) => (
            <button
              key={s.id}
              onClick={() => setPrefs({ iconSize: s.id as IconSizeId })}
              className={`flex-1 flex flex-col items-center gap-1 rounded-md border-2 py-2 ${prefs.iconSize === s.id ? "border-[var(--accent)] bg-[#f4f8ff]" : "border-[#dbe6fb] hover:bg-[#f4f8ff]"}`}
            >
              <span
                className="rounded-[22%] bg-gradient-to-b from-[#5a9bff] to-[#2f74ea]"
                style={{ width: s.px * 0.6, height: s.px * 0.6 }}
              />
              {s.label}
            </button>
          ))}
        </div>
      </div>
        </>
      )}
      {tab === "browser" && (
        <>
      <div className={card}>
        <div className="font-bold mb-2">瀏覽器</div>
        <label className="flex items-center justify-between gap-2 mb-2">
          <span>首頁</span>
          <select
            value={prefs.browserHome}
            onChange={(e) => setPrefs({ browserHome: e.target.value })}
            className="rounded-md border border-[#9db8ea] bg-white px-2 py-1"
          >
            {HOME_OPTIONS.map((o) => (
              <option key={o.url} value={o.url}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center justify-between gap-2 mb-2">
          <span>網頁顯示</span>
          <select
            value={prefs.browserDark ? "dark" : "light"}
            onChange={(e) => setPrefs({ browserDark: e.target.value === "dark" })}
            className="rounded-md border border-[#9db8ea] bg-white px-2 py-1"
          >
            <option value="light">淺色</option>
            <option value="dark">深色</option>
          </select>
        </label>
        <label className="flex items-center justify-between gap-2">
          <span>顯示書籤列</span>
          <input
            type="checkbox"
            checked={prefs.showBookmarks}
            onChange={(e) => setPrefs({ showBookmarks: e.target.checked })}
            className="w-4 h-4"
          />
        </label>
        <div className="mt-2 text-[#6b7ba0]">設定會立刻套用到已開啟的瀏覽器視窗。</div>
      </div>
        </>
      )}
      <div className="text-[#4a5b80] px-1">{msg}</div>
    </div>
  );
}

function StatusPanel() {
  const game = useDesktopStore((s) => s.game);
  const { risk, money, chapter, flags } = game;
  const riskColor = risk >= 70 ? "bg-[#e0452a]" : risk >= 35 ? "bg-[#f5a623]" : "bg-[#47c97a]";
  const riskLabel = risk >= 70 ? "危險" : risk >= 35 ? "警戒" : "安全";
  const milestones = [
    ["繞過靶場登入", flags.rangePracticeBypassed],
    ["完成北灣小舖委託", flags.northbayLeaked],
    ["選擇通報之路", flags.path_report],
    ["選擇接更多案子", flags.path_greed],
  ] as const;
  const ending = endingReached(game);
  return (
    <div className="space-y-3">
      <div className={card}>
        <div className="flex justify-between mb-1.5">
          <span className="font-bold">風險值</span>
          <span className="font-medium">{risk} · {riskLabel}</span>
        </div>
        <div className="h-2 rounded-full bg-[#dbe6fb] overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${riskColor}`} style={{ width: `${risk}%` }} />
        </div>
        <div className="mt-1.5 text-[#6b7ba0]">被注意到的程度。負責任的選擇、好好生活會讓它下降。</div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className={card}>
          <div className="text-[#6b7ba0]">錢包</div>
          <div className="text-lg font-bold tabular-nums">NT${money.toLocaleString()}</div>
        </div>
        <div className={card}>
          <div className="text-[#6b7ba0]">章節</div>
          <div className="text-lg font-bold">第 {chapter} 章</div>
        </div>
      </div>
      <div className={card}>
        <div className="font-bold mb-2">里程碑</div>
        <div className="space-y-1.5">
          {milestones.map(([label, done]) => (
            <div key={label} className="flex items-center gap-2">
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                  done ? "bg-[#4cc26b] text-white" : "border-2 border-[#c9d8f5] text-transparent"
                }`}
              >
                ✓
              </span>
              <span className={done ? "" : "text-[#8a97b8]"}>{label}</span>
            </div>
          ))}
        </div>
        {ending && <div className="mt-2 text-[#6b7ba0]">已抵達結局 {ending === "good" ? "A" : ending === "dark" ? "B" : "C"}。</div>}
      </div>
    </div>
  );
}
