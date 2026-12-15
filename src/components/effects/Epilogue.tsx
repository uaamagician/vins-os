"use client";

import { useState } from "react";
import Signal from "./Signal";

export default function Epilogue({ mail }: { mail: string }) {
  const [replay, setReplay] = useState(0);
  const scene =
    mail === "e_good"
      ? "good"
      : mail === "e_gray"
        ? "gray"
        : mail === "e_dark"
          ? "dark"
          : null;
  if (!scene) return null;
  return (
    <div className="mb-4 relative h-52 rounded-xl overflow-hidden bg-[radial-gradient(ellipse_at_center,#0a3760,#020a1c)]">
      <Signal key={replay} scene={scene} />
      <button
        type="button"
        onClick={() => setReplay(replay + 1)}
        className="absolute bottom-1 right-1 px-3 py-2 text-xs text-white bg-[#03132c]/80 rounded-lg"
      >
        ↻ 重播
      </button>
    </div>
  );
}
