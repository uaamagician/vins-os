"use client";

import { useEffect } from "react";
import { useDesktopStore } from "@/lib/store";
import { KNOWLEDGE, unlockedCards } from "@/lib/knowledge";

// 桌面右側的小便利貼:顯示知識庫收集進度和最近學到的一張。
// 同時負責偵測新解鎖的知識卡,跳出提示。
export default function KnowledgeNote({ watchOnly = false }: { watchOnly?: boolean }) {
  const game = useDesktopStore((s) => s.game);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);

  const cards = unlockedCards(game);
  const latest = cards[cards.length - 1];

  useEffect(() => {
    if (!loaded) return;
    const g = useDesktopStore.getState().game;
    const fresh = unlockedCards(g).filter((c) => !g.flags[`kn_${c.id}`]);
    if (fresh.length === 0) return;
    const flags = { ...g.flags };
    fresh.forEach((c) => (flags[`kn_${c.id}`] = true));
    // 第一次載入(舊存檔或新遊戲)只靜默標記,避免一開始就連環跳提示
    const silent = !g.flags.kn_init;
    flags.kn_init = true;
    patchGame({ flags });
    if (!silent) {
      pushToast(fresh.length === 1 ? `學到新知識:「${fresh[0].title}」(知識庫)` : `知識庫新增了 ${fresh.length} 張知識卡`, "good", "knowledge");
    }
  }, [game.flags, loaded, patchGame, pushToast]);

  if (!loaded || watchOnly) return null;

  return (
    <button
      data-tour="knowledge-note"
      onClick={() => openApp("knowledge", latest?.id)}
      className="absolute top-4 right-4 z-[1] w-44 text-left rotate-[1.5deg] hover:rotate-0 transition-transform bg-[#fff6b8] border border-[#e8d77a] shadow-[0_6px_14px_rgba(60,60,0,0.25)] rounded-sm p-2.5 text-[11px] text-[#5b4d12] select-none"
      title="打開知識庫"
    >
      <div className="flex items-center justify-between font-bold mb-1">
        <span>📖 知識庫</span>
        <span className="tabular-nums">
          {cards.length}/{KNOWLEDGE.length}
        </span>
      </div>
      <div className="flex gap-0.5 mb-1.5">
        {KNOWLEDGE.map((c) => (
          <span key={c.id} className={`h-1 flex-1 rounded-full ${c.unlock(game) ? "bg-[#c99a1a]" : "bg-[#e8d77a]"}`} />
        ))}
      </div>
      {latest && <div className="leading-4 opacity-90 truncate">最近:{latest.title}</div>}
    </button>
  );
}
