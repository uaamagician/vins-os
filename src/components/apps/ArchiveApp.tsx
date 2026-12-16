"use client";

import AppIcon from "../AppIcon";
import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { ZIP_CONTENTS, ZIP_PASSWORD } from "@/lib/files";
import { avActive } from "@/lib/security";

const ZIP_NAME = "工具包.zip";

export default function ArchiveApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const openApp = useDesktopStore((s) => s.openApp);
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const hasZip = game.flags.dl_zip === true && !game.trashItems.includes(ZIP_NAME);
  const extracted = game.flags.zip_extracted === true;

  function extract() {
    if (pw.trim() !== ZIP_PASSWORD) {
      setError("密碼錯誤。提示:密碼可能就藏在某張照片的詳細資料裡。");
      return;
    }
    setError("");
    setBusy(true);
    window.setTimeout(() => {
      const g = useDesktopStore.getState().game;
      const quarantine = avActive(g);
      patchGame({
        flags: { ...g.flags, zip_extracted: true, ...(quarantine ? { q_helper: true } : {}) },
      });
      setBusy(false);
      pushToast("解壓縮完成,檔案放在「資料夾 → 下載」。", "good", "folder");
      if (quarantine) {
        pushToast("小盾防護攔截了 setup_helper.exe(木馬程式),已移入隔離區。", "warn", "antivirus");
      }
    }, 1200);
  }

  if (!hasZip) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 bg-[#f3f7ff] text-[#6b7ba0] text-xs">
        <AppIcon id="archive" className="w-14 h-14" />
        <div>還沒有可以開啟的壓縮檔</div>
        <div>下載到的 .zip 會出現在「資料夾 → 下載」</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#f3f7ff] text-[#1d2b4d] text-xs">
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-[#dbe6fb]">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#ffe6a0] to-[#e8a526] flex items-center justify-center text-lg shadow-sm">
          <AppIcon id="archive" className="w-7 h-7" />
        </div>
        <div>
          <div className="font-bold text-sm">{ZIP_NAME}</div>
          <div className="text-[#8a97b8]">3.4 MB · {extracted ? "已解壓縮" : "有密碼保護"}</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm overflow-hidden">
          <div className="px-3 py-2 bg-[#eef3fd] text-[#6b7ba0] font-medium">壓縮檔內容(先看,別急著解)</div>
          {ZIP_CONTENTS.map((name) => {
            const exe = name.endsWith(".exe");
            return (
              <div key={name} className="flex items-center justify-between px-3 py-2 border-t border-[#eef2fb]">
                <span className="flex items-center gap-2">
                  <AppIcon id={exe ? "settings" : "notes"} className="w-5 h-5 shrink-0" />
                  {name}
                </span>
                {exe ? (
                  <span className="rounded-full bg-[#ffe4e0] text-[#c0392b] px-2 py-0.5">可執行檔</span>
                ) : (
                  <span className="text-[#9aa5c0]">文件</span>
                )}
              </div>
            );
          })}
        </div>

        {extracted ? (
          <div className="rounded-2xl bg-[#e5f8ea] border border-[#9bd8ae] p-3 text-[#1f7a42] space-y-2">
            <div>已解壓縮到「下載」資料夾。</div>
            {game.flags.q_helper && <div>setup_helper.exe 已被小盾防護隔離。</div>}
            <button
              onClick={() => openApp("folder")}
              className="px-3 py-1 rounded-full border border-[#9bd8ae] bg-white hover:bg-[#f2fcf5]"
            >
              開啟資料夾
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-[#e3ebfb] p-3 shadow-sm space-y-2">
            <div className="font-medium">輸入密碼解壓縮</div>
            <div className="flex gap-2">
              <input
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !busy && extract()}
                type="text"
                placeholder="密碼"
                className="flex-1 rounded-full bg-[#eef3fd] px-3 py-1.5 outline-none placeholder:text-[#9aa5c0]"
              />
              <button
                onClick={extract}
                disabled={busy}
                className="px-4 py-1.5 rounded-full text-white font-medium bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0] disabled:opacity-60"
              >
                {busy ? "解壓縮中…" : "解壓縮"}
              </button>
            </div>
            {error && <div className="text-[#c0392b]">{error}</div>}
            {!error && <div className="text-[#8a97b8]">中間人說:「密碼是你自己拍的夜景,細節都在照片裡。」</div>}
          </div>
        )}
      </div>
    </div>
  );
}
