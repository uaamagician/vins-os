"use client";

import AppIcon from "../AppIcon";
import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { useContextMenu, type MenuItem } from "@/lib/contextMenu";
import { FILES, type FileKind } from "@/lib/files";
import { avActive, hasApp } from "@/lib/security";

const KIND_STYLE: Record<FileKind, { bg: string; label: string }> = {
  txt: { bg: "from-[#cfd8e6] to-[#8497b5]", label: "TXT" },
  doc: { bg: "from-[#8fd3ff] to-[#3f9bf0]", label: "DOC" },
  pdf: { bg: "from-[#ffb3a8] to-[#e0452a]", label: "PDF" },
  img: { bg: "from-[#c9f0d4] to-[#47c97a]", label: "IMG" },
  html: { bg: "from-[#ffe08a] to-[#f08a2e]", label: "WEB" },
  zip: { bg: "from-[#ffe6a0] to-[#e8a526]", label: "ZIP" },
  exe: { bg: "from-[#d7c9ff] to-[#7a55e0]", label: "EXE" },
  csv: { bg: "from-[#b8f0e6] to-[#2bb8a0]", label: "CSV" },
};

const FOLDERS = ["文件", "圖片", "下載"];

export default function FolderApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const openApp = useDesktopStore((s) => s.openApp);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [folder, setFolder] = useState("文件");
  const [selected, setSelectedRaw] = useState<string | null>(null);

  // Opening a file is remembered (file:<name>) so the story can react to it.
  function setSelected(name: string | null) {
    setSelectedRaw(name);
    if (!name) return;
    const g = useDesktopStore.getState().game;
    const key = `file:${name}`;
    if (!g.flags[key]) patchGame({ flags: { ...g.flags, [key]: true } });
  }

  const trash = game.trashItems;
  const available = FILES.filter((f) => !f.when || f.when(game));
  const inTrash = available.filter((f) => trash.includes(f.name));
  const visible = available.filter((f) => f.folder === folder && !trash.includes(f.name));
  const current = available.find((f) => f.name === selected && !trash.includes(f.name)) ?? null;

  // A stable, made-up date per file so 「內容」 always shows the same thing.
  function fakeDate(name: string, offset = 0) {
    const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
    const d = new Date(2026, 8, 1 + ((h + offset) % 70), 9 + (h % 13), h % 60);
    return d.toLocaleString("zh-TW", { year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function fileMenu(f: (typeof available)[number]): MenuItem[] {
    const items: MenuItem[] = [{ label: "開啟", bold: true, onClick: () => setSelected(f.name) }];
    if (f.kind === "img")
      items.push({ label: "用喵看圖開啟", disabled: !game.unlockedApps.includes("viewer"), onClick: () => openApp("viewer", f.name) });
    if (f.kind === "zip")
      items.push({ label: "用拉鍊精靈開啟", disabled: !game.unlockedApps.includes("archive"), onClick: () => openApp("archive", f.name) });
    items.push(
      { sep: true },
      { label: "丟進垃圾桶", danger: true, onClick: () => moveToTrash(f.name) },
      { sep: true },
      {
        label: "內容",
        onClick: () =>
          useContextMenu.getState().showProps({
            title: `${f.name} 內容`,
            icon: (
              <span className={`w-9 h-11 rounded-md bg-gradient-to-b ${KIND_STYLE[f.kind].bg} flex items-end justify-center pb-1 text-[9px] font-bold text-white shadow`}>
                {KIND_STYLE[f.kind].label}
              </span>
            ),
            heading: f.name,
            rows: [
              ["類型", `${KIND_STYLE[f.kind].label} 檔案`],
              ["位置", `我的電腦\\${f.folder}`],
              ["大小", f.size],
              ["建立日期", fakeDate(f.name)],
              ["修改日期", fakeDate(f.name, 3)],
              ["屬性", f.kind === "exe" ? "可執行檔(來源不明)" : "一般"],
            ],
            note: f.kind === "exe" ? "這個檔案沒有數位簽章。執行之前,想清楚它是從哪來的。" : undefined,
          }),
      }
    );
    return items;
  }

  function moveToTrash(name: string) {
    patchGame({ trashItems: [...trash, name] });
    setSelected(null);
  }

  function runExe(name: string) {
    const g = useDesktopStore.getState().game;
    const flag = name === "帳號驗證.exe" ? "q_phish" : "q_helper";
    if (avActive(g)) {
      patchGame({ flags: { ...g.flags, [flag]: true } });
      pushToast(`小盾防護攔截了 ${name},已移入隔離區。`, "warn", "antivirus");
      setSelected(null);
      return;
    }
    if (g.flags.infected) {
      pushToast("程式沒有反應,但背景好像還有東西在跑。", "bad");
      return;
    }
    const lost = Math.min(500, g.money);
    patchGame({
      flags: { ...g.flags, infected: true },
      risk: Math.min(100, g.risk + 10),
      money: g.money - lost,
      transactions:
        lost > 0
          ? [
              ...g.transactions,
              { label: "異常扣款", detail: `執行 ${name} 之後,帳戶被盜刷。`, amount: -lost, at: new Date().getTime() },
            ]
          : g.transactions,
    });
    pushToast(`${name} 執行了,但看起來什麼都沒發生……電腦好像在背景偷偷做事。`, "bad");
  }

  function restoreAll() {
    patchGame({ trashItems: [] });
  }

  return (
    <div className="flex h-full text-xs bg-[#f4f8ff] text-[#1d2b4d]">
      <div className="folder-nav w-32 shrink-0 border-r border-[#c9d8f5] bg-[#e6eefc] p-2 space-y-0.5">
        <div className="px-2 py-1 text-[10px] font-bold text-[#6b7ba0]">我的電腦</div>
        {FOLDERS.map((name) => {
          const n = available.filter((f) => f.folder === name && !trash.includes(f.name)).length;
          return (
            <button
              key={name}
              onClick={() => {
                setFolder(name);
                setSelected(null);
              }}
              className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-md ${
                folder === name ? "bg-[var(--accent)] text-white" : "hover:bg-white/70"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <AppIcon id="folder" className="w-5 h-5 shrink-0" />
                {name}
              </span>
              <span className={folder === name ? "text-white/80" : "text-[#8a97b8]"}>{n}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[#c9d8f5] bg-white">
          <span className="text-[#8a97b8]">我的電腦 ›</span>
          <span className="font-medium">{folder}</span>
          <span className="ml-auto text-[#8a97b8]">{visible.length} 個項目</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {visible.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-center text-[#6b7ba0]">
              <AppIcon id="folder" className="w-14 h-14" />
              <div>這個資料夾目前是空的</div>
              {inTrash.length > 0 && (
                <>
                  <div className="text-[#8a97b8]">有 {inTrash.length} 個檔案在垃圾桶裡</div>
                  <button
                    onClick={restoreAll}
                    className="px-3 py-1 rounded-md border border-[#9db8ea] bg-white hover:bg-[#eef4ff]"
                  >
                    全部還原
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
              {visible.map((f) => (
                <button
                  key={f.name}
                  onClick={() => setSelected(f.name)}
                  onContextMenu={(e) => useContextMenu.getState().openMenu(e, fileMenu(f))}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border ${
                    selected === f.name ? "border-[var(--accent)] bg-white shadow-sm" : "border-transparent hover:bg-white/80"
                  }`}
                >
                  <span
                    className={`w-10 h-12 rounded-md bg-gradient-to-b ${KIND_STYLE[f.kind].bg} flex items-end justify-center pb-1 text-[9px] font-bold text-white shadow`}
                  >
                    {KIND_STYLE[f.kind].label}
                  </span>
                  <span className="text-center break-all leading-tight">{f.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {current && (
          <div className="folder-preview border-t border-[#c9d8f5] bg-white p-3 flex flex-col gap-2 max-h-[45%]">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-medium truncate">{current.name}</div>
                <div className="text-[#8a97b8]">{current.size}</div>
              </div>
              <button className="folder-back hidden" onClick={() => setSelected(null)}>回清單</button>
              <button
                onClick={() => moveToTrash(current.name)}
                className="shrink-0 px-2.5 py-1 rounded-md border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] hover:brightness-95"
              >
                丟進垃圾桶
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {current.kind === "img" &&
                (hasApp(game, "viewer") ? (
                  <ActionBtn onClick={() => openApp("viewer", current.name)}>用喵看圖開啟</ActionBtn>
                ) : (
                  <ActionBtn onClick={() => openApp("store")}>需要「喵看圖」,去 Wave 商店下載</ActionBtn>
                ))}
              {current.kind === "zip" &&
                (hasApp(game, "archive") ? (
                  <ActionBtn onClick={() => openApp("archive", current.name)}>用拉鍊精靈開啟</ActionBtn>
                ) : (
                  <ActionBtn onClick={() => openApp("store")}>需要「拉鍊精靈」,去 Wave 商店下載</ActionBtn>
                ))}
              {current.kind === "exe" && (
                <button
                  onClick={() => runExe(current.name)}
                  className="px-2.5 py-1 rounded-md border border-[#f0a79a] bg-gradient-to-b from-[#fff2ef] to-[#ffd9d2] text-[#b03a2c] hover:brightness-95"
                >
                  ⚠ 執行
                </button>
              )}
            </div>
            <p className="whitespace-pre-wrap leading-relaxed text-[#35466d] overflow-y-auto">{current.content(game)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ActionBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="px-2.5 py-1 rounded-md border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] hover:brightness-95"
    >
      {children}
    </button>
  );
}
