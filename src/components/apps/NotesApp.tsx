"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { INCIDENT_STEPS } from "@/lib/incident";
import { endingReached } from "@/lib/story";

interface Quest {
  group: string;
  label: string;
  done: boolean;
}

const GROUP_STYLE: Record<string, string> = {
  新手: "bg-[#d3f5c9] text-[#2a7a1a]",
  主線: "bg-[#ffd8a8] text-[#8a4b08]",
  學業: "bg-[#c9e4ff] text-[#1c5a9a]",
  人際: "bg-[#ffd0e0] text-[#a02c5c]",
  調查: "bg-[#e3d4ff] text-[#5a3aa0]",
  道德: "bg-[#c9f0d4] text-[#1f7a42]",
};

const ENDING_TEXT = {
  good: "結局 A · 你選了比較難、也比較對的路",
  dark: "結局 B · 約談通知已經送到你手上",
  gray: "結局 C · 表面平靜,心裡有數",
} as const;

export default function NotesApp() {
  const notes = useDesktopStore((s) => s.game.notes);
  const flags = useDesktopStore((s) => s.game.flags);
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [tab, setTab] = useState<"quests" | "notes">("quests");
  const ending = endingReached(game);
  const f = (k: string) => flags[k] === true;

  const quests: Quest[] = [
    ...INCIDENT_STEPS.map((step) => ({ group: "主線", label: step.title, done: f(step.flag) })),
    { group: "主線", label: "在收件匣閱讀事件結案通知", done: game.readMail.includes("incidentClosed") },
    { group: "新手", label: "終端機:connect school.library,搜尋一本書(第一次資料庫查詢)", done: f("lib_search") },
    { group: "新手", label: "試試在關鍵字裡加一個單引號,看看圖書館系統怎麼反應", done: f("lib_quote_tried") },
    { group: "調查", label: "在終端機 connect range.practice 並繞過登入驗證", done: f("rangePracticeBypassed") },
    { group: "調查", label: "讀完中間人的信,連上 northbay.biz 測試搜尋功能", done: f("northbayLeaked") },
    { group: "調查", label: "回信給中間人,決定要不要交出測試結果(才會有報酬)", done: f("proof_delivered") || f("proof_withheld") },
    { group: "學業", label: "回覆柏宇,決定要不要回到小組", done: f("group_ok") || f("group_cold") },
    { group: "學業", label: "回覆助教,決定報告怎麼交", done: f("report_written") || f("report_late") },
    { group: "人際", label: "回覆小文,決定要不要敞開心房", done: f("friend_warm") || f("friend_distant") },
    { group: "調查", label: "處理校園資訊中心的異常流量通知", done: f("it_warned_heeded") || f("it_warned_ignored") },
    { group: "道德", label: "決定要不要通知北灣小舖的店長", done: f("path_report") || f("path_greed") || f("path_cautious") },
    { group: "道德", label: "走完一條結局路線(A / B / C)", done: ending !== null },
    { group: "學業", label: "案源:累積 3 件審查或教學案件(Aegis Lab 面試資格)", done: f("corp_applied") },
    { group: "道德", label: "案源:有些委託要先在終端機動手才能交付,想清楚再決定接不接", done: ["gig_stalk", "gig_reviewfarm"].some((k) => f(k)) },
    { group: "調查", label: "到 Wave 商店安裝防毒軟體「小盾防護」", done: game.unlockedApps.includes("antivirus") },
    ...(f("dl_zip")
      ? [
          { group: "調查", label: "在照片的詳細資料裡找到壓縮檔密碼", done: f("found_zip_pw") },
          { group: "調查", label: "用「拉鍊精靈」解開工具包.zip", done: f("zip_extracted") },
        ]
      : []),
    ...(f("infected") || f("q_phish") || f("phish_blocked") || f("dl_phish")
      ? [{ group: "調查", label: "處理可疑檔案:掃描並清除/隔離", done: !f("infected") && (f("q_phish") || f("phish_blocked")) }]
      : []),
  ];
  const doneCount = quests.filter((q) => q.done).length;
  const pct = Math.round((doneCount / quests.length) * 100);

  return (
    <div className="flex flex-col h-full text-xs bg-[#fff6c4]">
      <div className="flex items-end gap-1 px-2 pt-2 bg-[#ffe98a]">
        {([["quests", "任務清單"], ["notes", "自由筆記"]] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-1.5 rounded-t-lg font-medium ${
              tab === id ? "bg-[#fff6c4] text-[#6b4a00]" : "bg-[#ffd966] text-[#8a6a1a] hover:bg-[#ffe07a]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "quests" ? (
        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-3">
            <div className="flex items-center justify-between text-[#6b4a00] mb-1">
              <span className="font-bold">今日待辦</span>
              <span>{doneCount} / {quests.length}</span>
            </div>
            <div className="h-2 rounded-full bg-[#f0dc8a] overflow-hidden">
              <div className="h-full rounded-full bg-[#f5a623] transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
          {ending && (
            <div className="mb-3 rounded-lg bg-white/70 border-2 border-dashed border-[#f5a623] px-3 py-2 text-[#6b4a00] font-medium">
              {ENDING_TEXT[ending]}
            </div>
          )}
          <div className="space-y-1.5">
            {quests.map((q, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-lg px-2.5 py-2 bg-white/70 ${q.done ? "opacity-60" : "shadow-sm"}`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] shrink-0 ${
                    q.done ? "bg-[#4cc26b] border-[#4cc26b] text-white" : "border-[#d9b84a] text-transparent"
                  }`}
                >
                  ✓
                </span>
                <div className="min-w-0">
                  <span className={`inline-block px-1.5 rounded text-[10px] mb-0.5 ${GROUP_STYLE[q.group]}`}>{q.group}</span>
                  <div className={`text-[#4a3a10] ${q.done ? "line-through" : ""}`}>{q.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <textarea
          value={notes}
          onChange={(e) => patchGame({ notes: e.target.value })}
          placeholder="在這裡記下你的想法、線索、待辦..."
          className="flex-1 w-full px-4 py-2 resize-none outline-none text-[13px] text-[#4a3a10] placeholder:text-[#b99a44] bg-transparent"
          style={{
            lineHeight: "28px",
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, #ecd47a 27px, #ecd47a 28px)",
            backgroundAttachment: "local",
          }}
        />
      )}
    </div>
  );
}
