"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";

const COLORS = ["#13203f", "#ffffff", "#e5532d", "#ffb21e", "#ffe14d", "#2e9e3e", "#3fc3e8", "#1f5fd6", "#8a4fd6", "#ff8ac2", "#8a5a2b", "#8a93a6"];
const SIZES = [3, 8, 18];
const W = 720;
const H = 420;

export default function PaintApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [eraser, setEraser] = useState(false);
  const setPrefs = useDesktopStore((s) => s.setPrefs);
  const pushToast = useDesktopStore((s) => s.pushToast);

  function clear() {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
  }

  useEffect(() => {
    clear();
  }, []);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
  }

  function stroke(from: { x: number; y: number }, to: { x: number; y: number }) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = eraser ? "#ffffff" : color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = point(e);
    last.current = p;
    stroke(p, p);
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !last.current) return;
    const p = point(e);
    stroke(last.current, p);
    last.current = p;
  }

  function up() {
    drawing.current = false;
    last.current = null;
  }

  function useAsWallpaper() {
    const url = canvasRef.current?.toDataURL("image/jpeg", 0.85);
    if (!url) return;
    setPrefs({ wallpaper: "custom", customWallpaper: url });
    pushToast("已經把這張畫設成桌布。想換回來,到設定的「外觀」選。", "good");
  }

  return (
    <div className="h-full flex flex-col bg-[#e9edf5] text-[#13203f] text-xs">
      <div className="flex flex-wrap items-center gap-3 px-3 py-2 bg-white border-b border-[#d3dcec]">
        <div className="flex flex-wrap gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setColor(c);
                setEraser(false);
              }}
              className={`w-6 h-6 rounded-md border ${!eraser && color === c ? "ring-2 ring-[#1f5fd6] ring-offset-1" : ""}`}
              style={{ background: c, borderColor: "#b8c2d6" }}
              aria-label={`顏色 ${c}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`w-8 h-8 rounded-md flex items-center justify-center border ${size === s ? "bg-[#dbe7fb] border-[#1f5fd6]" : "border-[#d3dcec] hover:bg-[#f1f5fc]"}`}
              aria-label={`筆刷 ${s}`}
            >
              <span className="rounded-full bg-[#13203f]" style={{ width: Math.min(s, 16), height: Math.min(s, 16) }} />
            </button>
          ))}
        </div>
        <button
          onClick={() => setEraser((v) => !v)}
          className={`px-3 h-8 rounded-md border ${eraser ? "bg-[#dbe7fb] border-[#1f5fd6]" : "border-[#d3dcec] hover:bg-[#f1f5fc]"}`}
        >
          橡皮擦
        </button>
        <button onClick={clear} className="px-3 h-8 rounded-md border border-[#d3dcec] hover:bg-[#f1f5fc]">
          清空
        </button>
        <button onClick={useAsWallpaper} className="ml-auto px-3 h-8 rounded-md text-white bg-gradient-to-b from-[#4b93f5] to-[#2f6fdc] hover:brightness-105">
          設成桌布
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3 flex items-start justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="bg-white shadow-md rounded-sm w-full max-w-[720px] touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
}
