"use client";

import { useEffect, useState } from "react";

const SIZE = 9;
const MINES = 10;
const BEST_KEY = "vins-mines-best";
const clock = () => Date.now();

interface Cell {
  mine: boolean;
  open: boolean;
  flag: boolean;
  n: number;
}

type Status = "ready" | "playing" | "won" | "lost";

const NUM_COLOR = ["", "#1f5fd6", "#2e8a3a", "#d33b2c", "#2a2f8f", "#8a2b1d", "#1d8a8a", "#222", "#777"];

function emptyBoard(): Cell[] {
  return Array.from({ length: SIZE * SIZE }, () => ({ mine: false, open: false, flag: false, n: 0 }));
}

function neighbors(i: number): number[] {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) out.push(rr * SIZE + cc);
    }
  }
  return out;
}

// Mines are placed after the first click, away from it, so the opening move is always safe.
function seed(board: Cell[], safe: number): Cell[] {
  const banned = new Set([safe, ...neighbors(safe)]);
  const next = board.map((c) => ({ ...c }));
  let placed = 0;
  while (placed < MINES) {
    const i = Math.floor(Math.random() * next.length);
    if (next[i].mine || banned.has(i)) continue;
    next[i].mine = true;
    placed++;
  }
  next.forEach((c, i) => (c.n = neighbors(i).filter((j) => next[j].mine).length));
  return next;
}

function reveal(board: Cell[], start: number): Cell[] {
  const next = board.map((c) => ({ ...c }));
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    const c = next[i];
    if (c.open || c.flag) continue;
    c.open = true;
    if (c.n === 0 && !c.mine) stack.push(...neighbors(i));
  }
  return next;
}

function readBest(): number | null {
  if (typeof window === "undefined") return null;
  const v = Number(localStorage.getItem(BEST_KEY));
  return v > 0 ? v : null;
}

export default function MinesApp() {
  const [board, setBoard] = useState<Cell[]>(emptyBoard);
  const [status, setStatus] = useState<Status>("ready");
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [best, setBest] = useState<number | null>(readBest);

  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setNow(clock()), 250);
    return () => clearInterval(id);
  }, [status]);

  const seconds = status === "ready" ? 0 : Math.min(999, Math.floor((now - startedAt) / 1000));
  const flags = board.filter((c) => c.flag).length;

  function reset() {
    setBoard(emptyBoard());
    setStatus("ready");
    setStartedAt(0);
    setNow(0);
  }

  function open(i: number) {
    if (status === "won" || status === "lost") return;
    let b = board;
    if (status === "ready") {
      b = seed(board, i);
      const t = clock();
      setStartedAt(t);
      setNow(t);
      setStatus("playing");
    }
    const cell = b[i];
    if (cell.open || cell.flag) return;
    if (cell.mine) {
      setBoard(b.map((c) => (c.mine ? { ...c, open: true } : c)));
      setNow(clock());
      setStatus("lost");
      return;
    }
    const next = reveal(b, i);
    setBoard(next);
    if (next.every((c) => c.mine || c.open)) {
      const end = clock();
      setNow(end);
      setStatus("won");
      const took = Math.max(1, Math.floor((end - (status === "ready" ? end : startedAt)) / 1000));
      if (!best || took < best) {
        localStorage.setItem(BEST_KEY, String(took));
        setBest(took);
      }
    }
  }

  function toggleFlag(e: React.MouseEvent, i: number) {
    e.preventDefault();
    if (status !== "playing" || board[i].open) return;
    setBoard(board.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)));
  }

  const face = status === "lost" ? "😵" : status === "won" ? "😎" : "🙂";

  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 bg-[#d8dbe2] p-3 select-none">
      <div className="w-full max-w-[290px] flex items-center justify-between rounded-md bg-[#c4c8d2] border-2 border-[#9ba1ae] px-3 py-1.5">
        <span className="font-mono text-lg text-[#d33b2c] bg-black rounded px-2 tabular-nums">
          {String(Math.max(0, MINES - flags)).padStart(3, "0")}
        </span>
        <button onClick={reset} className="text-2xl w-10 h-10 rounded-md bg-[#e4e6eb] border-2 border-white shadow active:shadow-none" title="重新開始">
          {face}
        </button>
        <span className="font-mono text-lg text-[#d33b2c] bg-black rounded px-2 tabular-nums">{String(seconds).padStart(3, "0")}</span>
      </div>

      <div className="grid gap-[2px] bg-[#9ba1ae] p-[2px] rounded" style={{ gridTemplateColumns: `repeat(${SIZE}, 30px)` }}>
        {board.map((c, i) => (
          <button
            key={i}
            onClick={() => open(i)}
            onContextMenu={(e) => toggleFlag(e, i)}
            className={`w-[30px] h-[30px] flex items-center justify-center font-bold text-sm ${
              c.open
                ? c.mine
                  ? "bg-[#ffb3a7]"
                  : "bg-[#eceef2]"
                : "bg-gradient-to-b from-[#f7f8fa] to-[#c9cdd6] hover:from-white"
            }`}
            style={c.open && !c.mine && c.n ? { color: NUM_COLOR[c.n] } : undefined}
            aria-label={c.open ? (c.mine ? "地雷" : `${c.n}`) : c.flag ? "旗子" : "未翻開"}
          >
            {c.open ? (c.mine ? "💣" : c.n || "") : c.flag ? "🚩" : ""}
          </button>
        ))}
      </div>

      <div className="text-xs text-[#4a5878] h-4">
        {status === "won"
          ? `清完了!花了 ${seconds} 秒。`
          : status === "lost"
          ? "踩到了。按笑臉再來一次。"
          : best
          ? `最佳紀錄 ${best} 秒 · 右鍵插旗`
          : "左鍵翻開,右鍵插旗"}
      </div>
    </div>
  );
}
