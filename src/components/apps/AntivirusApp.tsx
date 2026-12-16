"use client";

import AppIcon from "../AppIcon";
import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { activeThreats, avActive } from "@/lib/security";

type Tab = "home" | "scan" | "vault";

const SCAN_PATHS = [
  "C:\\Users\\學生\\文件",
  "C:\\Users\\學生\\圖片",
  "C:\\Users\\學生\\下載",
  "C:\\Users\\學生\\AppData\\Temp",
  "C:\\Windows\\System32\\drivers",
  "C:\\Program Files\\Wave",
  "啟動項目與背景程序",
];

export default function AntivirusApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [tab, setTab] = useState<Tab>("home");
  const [scanning, setScanning] = useState(false);
  const [pct, setPct] = useState(0);
  const [scanned, setScanned] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    []
  );

  const on = avActive(game);
  const threats = activeThreats(game);
  const infected = game.flags.infected === true;
  const issues = threats.length + (infected ? 1 : 0);
  const vault = [
    game.flags.q_phish && { file: "帳號驗證.exe", kind: "釣魚程式" },
    game.flags.q_helper && { file: "setup_helper.exe", kind: "木馬程式" },
  ].filter(Boolean) as { file: string; kind: string }[];

  function setFlag(patch: Record<string, boolean>) {
    const g = useDesktopStore.getState().game;
    patchGame({ flags: { ...g.flags, ...patch } });
  }

  function toggleRealtime() {
    setFlag({ av_realtime_off: on });
    pushToast(on ? "即時防護已關閉。附件和檔案不會再被自動攔截。" : "即時防護已開啟。", on ? "warn" : "good", "antivirus");
  }

  function startScan() {
    if (scanning) return;
    setScanning(true);
    setScanned(false);
    setPct(0);
    timer.current = setInterval(() => {
      setPct((p) => {
        const next = p + 4 + Math.random() * 6;
        if (next >= 100) {
          if (timer.current) clearInterval(timer.current);
          setScanning(false);
          setScanned(true);
          return 100;
        }
        return next;
      });
    }, 140);
  }

  function quarantine(id: "q_phish" | "q_helper") {
    setFlag({ [id]: true });
    pushToast("已隔離,檔案不會再被執行。", "good", "antivirus");
  }

  function clean() {
    setFlag({ infected: false });
    pushToast("已清除背景外傳程序,並建議你修改所有密碼。", "good", "antivirus");
  }

  const tabBtn = (id: Tab, label: string) => (
    <button
      onClick={() => setTab(id)}
      className={`px-4 py-1.5 rounded-full ${
        tab === id ? "bg-[#2fb468] text-white" : "text-[#3d6a50] hover:bg-white/70"
      }`}
    >
      {label}
    </button>
  );

  const hero = infected
    ? { bg: "from-[#ff9a8a] to-[#e0452a]", title: "偵測到異常", sub: "有程式正在背景外傳資料,請立刻掃描並清除。" }
    : !on
    ? { bg: "from-[#ffd27a] to-[#f08a2e]", title: "即時防護已關閉", sub: "你現在是裸奔狀態,小心來路不明的東西。" }
    : issues > 0
    ? { bg: "from-[#ffd27a] to-[#f08a2e]", title: "有可疑檔案", sub: `發現 ${issues} 個項目需要處理,建議立即掃描。` }
    : { bg: "from-[#6fe0a0] to-[#2fb468]", title: "電腦很安全", sub: "即時防護運作中,目前沒有發現威脅。" };

  return (
    <div className="h-full flex flex-col bg-[#f1faf4] text-[#1d3a2b] text-xs">
      <div className="flex gap-1.5 px-3 py-2 bg-[#dff3e6] border-b border-[#c5e6d1]">
        {tabBtn("home", "概況")}
        {tabBtn("scan", "掃描")}
        {tabBtn("vault", `隔離區${vault.length ? ` (${vault.length})` : ""}`)}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tab === "home" && (
          <>
            <div className={`rounded-2xl p-5 text-white shadow-md bg-gradient-to-br ${hero.bg} flex items-center gap-4`}>
              <AppIcon id="antivirus" className={`w-16 h-16 shrink-0 ${infected ? "animate-pulse" : on && issues === 0 ? "" : "grayscale"}`} />
              <div>
                <div className="text-lg font-bold">{hero.title}</div>
                <div className="opacity-95">{hero.sub}</div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#d3ecdb] p-3 flex items-center justify-between shadow-sm">
              <div>
                <div className="font-bold">即時防護</div>
                <div className="text-[#6b8a78]">自動攔截惡意附件與可疑程式</div>
              </div>
              <button
                onClick={toggleRealtime}
                className={`relative w-11 h-6 rounded-full transition-colors ${on ? "bg-[#2fb468]" : "bg-[#c8d3cc]"}`}
                aria-label="切換即時防護"
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <Stat k="待處理" v={String(issues)} />
              <Stat k="已隔離" v={String(vault.length)} />
              <Stat k="病毒碼" v="今天" />
            </div>

            <button
              onClick={() => {
                setTab("scan");
                startScan();
              }}
              className="w-full py-2 rounded-full text-white font-medium bg-gradient-to-b from-[#4fd08a] to-[#2a9e5c] shadow-sm hover:brightness-105"
            >
              立即全機掃描
            </button>
          </>
        )}

        {tab === "scan" && (
          <>
            <div className="rounded-2xl bg-white border border-[#d3ecdb] p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-bold">全機掃描</div>
                <button
                  onClick={startScan}
                  disabled={scanning}
                  className="px-4 py-1.5 rounded-full text-white font-medium bg-gradient-to-b from-[#4fd08a] to-[#2a9e5c] disabled:opacity-60"
                >
                  {scanning ? "掃描中…" : scanned ? "再掃一次" : "開始掃描"}
                </button>
              </div>
              <div className="h-2.5 rounded-full bg-[#e3f3e8] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#4fd08a] to-[#2a9e5c] transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="text-[#6b8a78] h-4 truncate">
                {scanning
                  ? SCAN_PATHS[Math.min(SCAN_PATHS.length - 1, Math.floor((pct / 100) * SCAN_PATHS.length))]
                  : scanned
                  ? `掃描完成,共發現 ${issues} 個問題`
                  : "尚未掃描"}
              </div>
            </div>

            {scanned && issues === 0 && (
              <div className="rounded-2xl bg-[#e5f8ea] border border-[#9bd8ae] p-3 text-[#1f7a42]">沒有發現任何威脅。</div>
            )}

            {scanned &&
              threats.map((t) => (
                <div key={t.id} className="rounded-2xl bg-white border border-[#f3c9c2] p-3 shadow-sm flex items-start gap-3">
                  <AppIcon id="antivirus" className="w-8 h-8 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold">{t.file}</div>
                    <div className="text-[#c0392b]">{t.kind}</div>
                    <div className="text-[#6b8a78] mt-0.5">{t.detail}</div>
                  </div>
                  <button
                    onClick={() => quarantine(t.id)}
                    className="shrink-0 px-3 py-1 rounded-full text-white bg-gradient-to-b from-[#ff8a75] to-[#e0452a]"
                  >
                    隔離
                  </button>
                </div>
              ))}

            {scanned && infected && (
              <div className="rounded-2xl bg-white border border-[#f3c9c2] p-3 shadow-sm flex items-start gap-3">
                <AppIcon id="monitor" className="w-8 h-8 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold">背景外傳程序</div>
                  <div className="text-[#c0392b]">正在執行中</div>
                  <div className="text-[#6b8a78] mt-0.5">持續把你的帳號與瀏覽紀錄傳出去。清除之後,別忘了改密碼。</div>
                </div>
                <button
                  onClick={clean}
                  className="shrink-0 px-3 py-1 rounded-full text-white bg-gradient-to-b from-[#ff8a75] to-[#e0452a]"
                >
                  清除
                </button>
              </div>
            )}
          </>
        )}

        {tab === "vault" && (
          <div className="rounded-2xl bg-white border border-[#d3ecdb] shadow-sm overflow-hidden">
            <div className="px-3 py-2 bg-[#eaf6ee] text-[#4d7a63] font-medium">隔離區</div>
            {vault.length === 0 ? (
              <div className="p-6 text-center text-[#8aa89a]">隔離區是空的</div>
            ) : (
              vault.map((v) => (
                <div key={v.file} className="flex items-center justify-between px-3 py-2.5 border-t border-[#eef7f1]">
                  <span>
                    {v.file} <span className="text-[#c0392b]">· {v.kind}</span>
                  </span>
                  <span className="text-[#8aa89a]">已無法執行</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-white border border-[#d3ecdb] py-2 shadow-sm">
      <div className="text-[10px] text-[#6b8a78]">{k}</div>
      <div className="font-bold">{v}</div>
    </div>
  );
}
