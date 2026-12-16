"use client";

import { useEffect } from "react";
import { useDesktopStore } from "@/lib/store";
import { unlockedCards } from "@/lib/knowledge";

// 偵測新解鎖的知識卡,跳出提示。
export default function KnowledgeWatcher() {
  const flagsNow = useDesktopStore((s) => s.game.flags);
  const loaded = useDesktopStore((s) => s.loaded);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);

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
  }, [flagsNow, loaded, patchGame, pushToast]);

  return null;
}
