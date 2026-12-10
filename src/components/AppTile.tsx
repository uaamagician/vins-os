import { AppId } from "@/lib/types";
import AppIcon from "./AppIcon";

// macOS Dock 風格的圖示底:高飽和漸層、圓角方塊、上緣高光、柔和陰影
const TILE: Record<AppId, { bg: string; glyph?: string }> = {
  mail: { bg: "linear-gradient(180deg,#5cb8ff 0%,#1a73f0 100%)" },
  browser: { bg: "linear-gradient(180deg,#52c7ff 0%,#1676f3 100%)" },
  notes: { bg: "linear-gradient(180deg,#ffe066 0%,#ffe066 26%,#ffffff 26%,#f3f3f5 100%)", glyph: "#6b6b72" },
  terminal: { bg: "linear-gradient(180deg,#3a3a3f 0%,#0e0e10 100%)" },
  assistant: { bg: "linear-gradient(180deg,#b784ff 0%,#6a3fe6 100%)" },
  folder: { bg: "linear-gradient(180deg,#63cdfa 0%,#1f8fff 100%)" },
  trash: { bg: "linear-gradient(180deg,#f4f4f7 0%,#b9bcc6 100%)", glyph: "#5b6070" },
  wallet: { bg: "linear-gradient(180deg,#5fe173 0%,#14a83a 100%)" },
  settings: { bg: "linear-gradient(180deg,#c3c6ce 0%,#7b808c 100%)" },
  store: { bg: "linear-gradient(180deg,#42aaff 0%,#0f5fe6 100%)" },
  gigs: { bg: "linear-gradient(180deg,#7c8cff 0%,#3b3fd6 100%)" },
  viewer: { bg: "linear-gradient(180deg,#ff6d86 0%,#e3123f 100%)" },
  archive: { bg: "linear-gradient(180deg,#ffd43b 0%,#ff9500 100%)" },
  antivirus: { bg: "linear-gradient(180deg,#34dbc3 0%,#0b7f76 100%)" },
  music: { bg: "linear-gradient(180deg,#ff6a77 0%,#f2183a 100%)" },
  knowledge: { bg: "linear-gradient(180deg,#ffb340 0%,#ff7a00 100%)" },
  mines: { bg: "linear-gradient(180deg,#d6dbe4 0%,#8a93a6 100%)", glyph: "#1d2433" },
  snake: { bg: "linear-gradient(180deg,#7ee07a 0%,#22943a 100%)" },
  paint: { bg: "linear-gradient(180deg,#ff9ad0 0%,#d9409a 100%)" },
  pomodoro: { bg: "linear-gradient(180deg,#ff8a6b 0%,#e2402a 100%)" },
  monitor: { bg: "linear-gradient(180deg,#5b6a8c 0%,#253049 100%)" },
};

export default function AppTile({ id, size = 56 }: { id: AppId; size?: number }) {
  const t = TILE[id];
  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 overflow-hidden text-white"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.225,
        background: t.bg,
        color: t.glyph ?? "#fff",
        boxShadow: "0 4px 10px rgba(0,0,0,0.28), inset 0 0 0 0.5px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.45)",
      }}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1/2 pointer-events-none"
        style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.28),rgba(255,255,255,0))" }}
      />
      <AppIcon id={id} className="relative drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]" style={{ width: size * 0.58, height: size * 0.58 }} />
    </span>
  );
}
