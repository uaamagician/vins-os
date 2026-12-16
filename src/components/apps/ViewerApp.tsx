"use client";

import AppIcon from "../AppIcon";
import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { FILES, IMAGE_META } from "@/lib/files";
import ImageArt from "../ImageArt";

export default function ViewerApp() {
  const game = useDesktopStore((s) => s.game);
  const arg = useDesktopStore((s) => s.appArgs.viewer);
  const openApp = useDesktopStore((s) => s.openApp);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [zoom, setZoom] = useState(1);
  const [info, setInfo] = useState(false);

  const images = FILES.filter(
    (f) => f.kind === "img" && (!f.when || f.when(game)) && !game.trashItems.includes(f.name)
  );
  const current = images.find((f) => f.name === arg) ?? images[0];
  const idx = current ? images.indexOf(current) : -1;
  const meta = current ? IMAGE_META[current.name] : undefined;

  function select(name: string) {
    setZoom(1);
    openApp("viewer", name);
  }

  function toggleInfo() {
    const next = !info;
    setInfo(next);
    if (next && meta?.note && !game.flags.found_zip_pw) {
      patchGame({ flags: { ...game.flags, found_zip_pw: true } });
      pushToast("照片的「備註」欄位裡藏著一串文字,記下來。", "good", "viewer");
    }
  }

  const btn =
    "w-8 h-8 rounded-full bg-white/90 border border-[#d3e0f7] text-[#1d2b4d] text-sm shadow-sm hover:bg-white disabled:opacity-40";

  if (!current) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 bg-[#f3f7ff] text-[#6b7ba0] text-xs">
        <AppIcon id="viewer" className="w-14 h-14" />
        <div>沒有可以瀏覽的圖片</div>
        <div>圖片在「資料夾 → 圖片」裡</div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-[#f3f7ff] text-[#1d2b4d] text-xs">
      <div className="w-24 shrink-0 overflow-y-auto p-2 space-y-2 border-r border-[#dbe6fb] bg-white/70">
        {images.map((f) => (
          <button
            key={f.name}
            onClick={() => select(f.name)}
            className={`block w-full rounded-lg overflow-hidden border-2 ${
              f.name === current.name ? "border-[var(--accent)]" : "border-transparent hover:border-[#c9d8f5]"
            }`}
            title={f.name}
          >
            <ImageArt name={f.name} className="w-full h-14 block" />
          </button>
        ))}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-2 px-3 py-2 bg-white/80 border-b border-[#dbe6fb]">
          <span className="font-medium truncate">{current.name}</span>
          <span className="text-[#8a97b8]">{idx + 1} / {images.length}</span>
          <div className="ml-auto flex items-center gap-1.5">
            <button className={btn} onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} title="縮小">−</button>
            <span className="w-10 text-center tabular-nums text-[#6b7ba0]">{Math.round(zoom * 100)}%</span>
            <button className={btn} onClick={() => setZoom((z) => Math.min(3, z + 0.25))} title="放大">+</button>
            <button
              onClick={toggleInfo}
              className={`px-3 h-8 rounded-full border text-xs ${
                info ? "bg-[var(--accent)] text-white border-transparent" : "bg-white/90 border-[#d3e0f7] hover:bg-white"
              }`}
            >
              詳細資料
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex">
          <div className="flex-1 min-w-0 relative overflow-auto flex items-center justify-center p-4 bg-[repeating-conic-gradient(#e9f0fc_0%_25%,#f6f9ff_0%_50%)] bg-[length:20px_20px]">
            <div
              className="rounded-xl overflow-hidden shadow-[0_8px_24px_rgba(30,60,130,0.25)] border-4 border-white transition-transform"
              style={{ width: `${zoom * 78}%`, minWidth: 120 }}
            >
              <ImageArt name={current.name} className="w-full block" />
            </div>
            <button
              className={`${btn} absolute left-3 top-1/2 -translate-y-1/2`}
              disabled={idx <= 0}
              onClick={() => select(images[idx - 1].name)}
            >
              ‹
            </button>
            <button
              className={`${btn} absolute right-3 top-1/2 -translate-y-1/2`}
              disabled={idx >= images.length - 1}
              onClick={() => select(images[idx + 1].name)}
            >
              ›
            </button>
          </div>

          {info && (
            <div className="w-44 shrink-0 border-l border-[#dbe6fb] bg-white p-3 space-y-2 overflow-y-auto vins-slide-in">
              <div className="font-bold">詳細資料</div>
              <Row k="檔名" v={current.name} />
              <Row k="大小" v={current.size} />
              {meta && (
                <>
                  <Row k="拍攝時間" v={meta.taken} />
                  <Row k="裝置" v={meta.device} />
                  <Row k="解析度" v={meta.res} />
                  {meta.note && <Row k="備註" v={meta.note} highlight />}
                </>
              )}
              <div className="pt-1 text-[#8a97b8] leading-relaxed">{current.content(game)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, highlight }: { k: string; v: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-[10px] text-[#8a97b8]">{k}</div>
      <div className={`break-all ${highlight ? "rounded-md bg-[#fff6c4] px-1.5 py-1 text-[#6b4a00] font-medium" : ""}`}>{v}</div>
    </div>
  );
}
