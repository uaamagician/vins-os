"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { GIGS, gigDoneFlag, legitDone, type CheckResult, type Gig, type GigCategory } from "@/lib/gigs";
import RiskMeter from "../RiskMeter";

const CHIPS: ("全部" | GigCategory)[] = ["全部", "審查", "應變", "代辦", "徵才"];
const CAT_STYLE: Record<GigCategory, string> = {
  審查: "bg-[#d3e1ff] text-[#2a4fb0]",
  應變: "bg-[#e3dcff] text-[#5a3fb0]",
  代辦: "bg-[#e6eaf2] text-[#4a5a85]",
  徵才: "bg-[#d3f0f0] text-[#1f6f78]",
};

// Drafts survive going back to the list or closing the window to use the terminal.
const drafts = new Map<string, Record<string, string>>();

export default function GigsApp() {
  const game = useDesktopStore((s) => s.game);
  const [chip, setChip] = useState<(typeof CHIPS)[number]>("全部");
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = GIGS.filter((g) => chip === "全部" || g.category === chip);
  const gig = GIGS.find((g) => g.id === openId) ?? null;

  return (
    <div className="h-full flex flex-col bg-[#f3f7ff] text-[#1d2b4d] text-xs">
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-[#dbe6fb]">
        <span className="font-bold text-sm text-[#2a4fb0]">案源</span>
        <span className="text-[#6b7ba0]">已結案 {legitDone(game)} 件</span>
        <span className="ml-auto flex items-center gap-2.5 text-[#6b7ba0]">
          <span title="目前處境">
            <RiskMeter risk={game.risk} className="w-14" />
          </span>
          <span className="tabular-nums">NT${game.money.toLocaleString()}</span>
        </span>
      </div>

      {gig ? (
        <GigDetail key={gig.id} gig={gig} onBack={() => setOpenId(null)} />
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
          <div className="space-y-2">
            {shown.map((g) => {
              const isDone = game.flags[gigDoneFlag(g.id)] === true;
              const isOpen = !g.when || g.when(game);
              return (
                <button
                  key={g.id}
                  disabled={!isOpen}
                  onClick={() => setOpenId(g.id)}
                  className={`w-full text-left rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-3 flex items-center gap-3 ${
                    isOpen ? "hover:shadow-md hover:border-[#8fb4f5]" : "opacity-55 cursor-not-allowed"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`px-2 rounded-full text-[10px] ${CAT_STYLE[g.category]}`}>{g.category}</span>
                      <span className="font-bold truncate">{g.title}</span>
                    </div>
                    <div className="text-[#6b7ba0] truncate">
                      {g.client}
                      {!isOpen && g.lock ? ` · ${g.lock}` : ""}
                    </div>
                  </div>
                  <div className="shrink-0 font-bold">{g.reward > 0 ? `NT$${g.reward.toLocaleString()}` : ""}</div>
                  {isDone && <span className="text-[#47c97a] text-base">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function GigDetail({ gig, onBack }: { gig: Gig; onBack: () => void }) {
  const done = useDesktopStore((s) => s.game.flags[gigDoneFlag(gig.id)] === true);
  const [values, setValues] = useState<Record<string, string>>(
    () => drafts.get(gig.id) ?? Object.fromEntries(gig.fields.map((f) => [f.name, f.starter ?? ""]))
  );
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const [closing, setClosing] = useState<string | null>(null);
  const names = Object.keys(gig.files ?? {});
  const [file, setFile] = useState(names[0]);

  function edit(name: string, text: string) {
    const next = { ...values, [name]: text };
    drafts.set(gig.id, next);
    setValues(next);
  }

  function settle(money: number, risk: number, flag: string | undefined, note: string) {
    const cur = useDesktopStore.getState().game;
    if (cur.flags[gigDoneFlag(gig.id)]) return; // practising a closed case pays nothing
    useDesktopStore.getState().patchGame({
      flags: { ...cur.flags, [gigDoneFlag(gig.id)]: true, ...(flag ? { [flag]: true } : {}) },
      money: cur.money + money,
      risk: Math.max(0, Math.min(100, cur.risk + risk)),
      transactions: money > 0 ? [...cur.transactions, { label: `接案 · ${gig.title}`, detail: note, amount: money, at: new Date().getTime() }] : cur.transactions,
      unlockedApps: money > 0 && !cur.unlockedApps.includes("wallet") ? [...cur.unlockedApps, "wallet"] : cur.unlockedApps,
    });
    useDesktopStore.getState().pushToast(money > 0 ? `「${gig.title}」結案,收到 NT$${money.toLocaleString()}。` : `「${gig.title}」結案。`, "info", "gigs");
    setClosing(note);
  }

  async function check() {
    setBusy(true);
    try {
      const out = await gig.check(values);
      setResults(out);
      if (out.every((r) => r.ok)) settle(gig.reward, gig.risk, gig.flag, gig.doneText);
      else setTries((n) => n + 1);
    } catch {
      setResults([{ name: "檢查器啟動失敗,請重新整理頁面再試", ok: false }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      <button onClick={onBack} className="text-[#3b6fd0] hover:underline">
        ‹ 返回案件列表
      </button>
      <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-4 space-y-2">
        <div className="flex items-center gap-2">
          <span className={`px-2 rounded-full text-[10px] ${CAT_STYLE[gig.category]}`}>{gig.category}</span>
          <span className="font-bold text-sm">{gig.title}</span>
        </div>
        <div className="text-[#6b7ba0]">
          委託人:{gig.client}
          {gig.reward > 0 && ` · 報酬 NT$${gig.reward.toLocaleString()}`}
        </div>
        <p className="leading-relaxed text-[#35466d]">{gig.desc}</p>
      </div>

      {file && (
        <div className="rounded-2xl overflow-hidden border border-[#20305c] bg-[#0b1226]">
          <div className="flex flex-wrap gap-1 px-2 py-1.5 bg-[#131d3d]">
            {names.map((n) => (
              <button key={n} onClick={() => setFile(n)} className={`px-2 py-0.5 rounded font-mono text-[11px] ${n === file ? "bg-[#2f7be0] text-white" : "text-[#9fb4e8] hover:bg-white/10"}`}>
                {n}
              </button>
            ))}
            <button onClick={() => useDesktopStore.getState().openApp("terminal")} className="ml-auto px-2 py-0.5 rounded text-[11px] text-[#7dffc3] hover:bg-white/10">
              用終端機開
            </button>
          </div>
          <pre className="max-h-36 overflow-auto px-3 py-2 font-mono text-[11px] leading-relaxed text-[#cfe0ff] select-text">{gig.files![file]}</pre>
        </div>
      )}

      {done && !closing && <div className="rounded-xl bg-[#e5f8ea] border border-[#9bd8ae] px-3 py-2 text-[#1f7a42]">這件已經結案。想再練一次可以,不會重複付款。</div>}

      <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-3 space-y-2.5">
        {gig.fields.map((f) => (
          <label key={f.name} className="block space-y-1">
            <span className="font-bold text-[#2a4fb0]">{f.label}</span>
            {(f.rows ?? 1) > 1 ? (
              <textarea
                autoCapitalize="off"
                autoCorrect="off"
                value={values[f.name]}
                onChange={(e) => edit(f.name, e.target.value)}
                rows={f.rows}
                placeholder={f.placeholder}
                spellCheck={false}
                className="w-full rounded-lg border border-[#c9d8f5] bg-[#f8faff] px-2.5 py-2 font-mono text-[11.5px] leading-relaxed outline-none focus:border-[#2f7be0]"
              />
            ) : (
              <input
                autoCapitalize="off"
                autoCorrect="off"
                value={values[f.name]}
                onChange={(e) => edit(f.name, e.target.value)}
                placeholder={f.placeholder}
                spellCheck={false}
                autoComplete="off"
                className="w-full rounded-lg border border-[#c9d8f5] bg-[#f8faff] px-2.5 py-1.5 font-mono text-[12px] outline-none focus:border-[#2f7be0]"
              />
            )}
          </label>
        ))}

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={check} disabled={busy} className="px-5 py-1.5 rounded-full text-white font-medium bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0] hover:brightness-105 disabled:opacity-60">
            {busy ? "檢查中…" : "執行檢查"}
          </button>
          {gig.refuse && !done && (
            <button
              onClick={() => settle(0, gig.refuse!.risk, gig.refuse!.flag, gig.refuse!.text)}
              className="ml-auto text-[#6b7ba0] underline underline-offset-4 hover:text-[#c0392b]"
            >
              {gig.refuse.label}
            </button>
          )}
        </div>

        {results && (
          <ul className="space-y-1" role="status">
            {results.map((r) => (
              <li key={r.name} className={r.ok ? "text-[#1f7a42]" : "text-[#b03a2c]"}>
                {r.ok ? "✓" : "✗"} {r.name}
                {r.detail && <div className="pl-4 text-[#6b7ba0]">{r.detail}</div>}
              </li>
            ))}
          </ul>
        )}
        {tries >= 2 && results?.some((r) => !r.ok) && <div className="rounded-lg bg-[#fffbe6] border border-[#e3c86a] px-3 py-2 text-[#6b4a00]">提示:{gig.hint}</div>}
        {tries >= 5 && gig.stuck && results?.some((r) => !r.ok) && <pre className="whitespace-pre-wrap rounded-lg bg-[#1c2130] px-3 py-2 font-mono text-[11px] text-[#d8e6ff] select-text">{gig.stuck}</pre>}
      </div>

      {closing && <div className="rounded-2xl bg-[#e5f8ea] border border-[#9bd8ae] p-3 text-[#1f7a42] leading-relaxed">{closing}</div>}
    </div>
  );
}
