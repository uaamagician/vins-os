"use client";

import AppIcon from "../AppIcon";
import { useDesktopStore } from "@/lib/store";

export default function TrashApp() {
  const trashItems = useDesktopStore((s) => s.game.trashItems);
  const patchGame = useDesktopStore((s) => s.patchGame);

  function restore(name: string) {
    patchGame({ trashItems: trashItems.filter((f) => f !== name) });
  }

  return (
    <div className="flex flex-col h-full text-xs bg-[#f3f7ff] text-[#1d2b4d]">
      <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-[#dbe6fb]">
        <span className="text-[#6b7ba0]">{trashItems.length} 個項目</span>
        <button
          onClick={() => patchGame({ trashItems: [] })}
          disabled={trashItems.length === 0}
          className="px-3 py-1 rounded-full border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] hover:brightness-95 disabled:opacity-40"
        >
          全部還原
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {trashItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-1 text-[#8a97b8]">
            <AppIcon id="trash" className="w-14 h-14" />
            垃圾桶是空的
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {trashItems.map((f) => (
              <div
                key={f}
                className="flex items-center justify-between rounded-xl bg-white border border-[#e3ebfb] shadow-sm px-3 py-2"
              >
                <span className="break-all">{f}</span>
                <button
                  onClick={() => restore(f)}
                  className="shrink-0 ml-2 px-3 py-0.5 rounded-full border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] hover:brightness-95"
                >
                  還原
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
