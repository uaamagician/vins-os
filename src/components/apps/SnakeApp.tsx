"use client";

import { useEffect, useRef, useState } from "react";

const GRID = 18;
const CELL = 22;
const BEST_KEY = "vins-snake-best";

type Pt = { x: number; y: number };
type Dir = Pt;
type Status = "ready" | "playing" | "over";

const DIRS: Record<string, Dir> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

function randomFree(snake: Pt[]): Pt {
  for (;;) {
    const p = { x: 1 + Math.floor(Math.random() * (GRID - 2)), y: 1 + Math.floor(Math.random() * (GRID - 2)) };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

function readBest(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(BEST_KEY)) || 0;
}

// The outer ring of the board is the firewall; packets spawn inside it.
export default function SnakeApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const snakeRef = useRef<Pt[]>([]);
  const dirRef = useRef<Dir>({ x: 1, y: 0 });
  const queuedRef = useRef<Dir | null>(null);
  const foodRef = useRef<Pt>({ x: 10, y: 9 });
  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);

  function draw() {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0f1a14";
    ctx.fillRect(0, 0, GRID * CELL, GRID * CELL);
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const wall = i === 0 || j === 0 || i === GRID - 1 || j === GRID - 1;
        if (wall) {
          ctx.fillStyle = (i + j) % 2 ? "#c2412b" : "#e0573a";
          ctx.fillRect(i * CELL, j * CELL, CELL, CELL);
        }
      }
    }
    const f = foodRef.current;
    ctx.fillStyle = "#ffd75e";
    ctx.fillRect(f.x * CELL + 4, f.y * CELL + 6, CELL - 8, CELL - 12);
    ctx.strokeStyle = "#8a6a00";
    ctx.beginPath();
    ctx.moveTo(f.x * CELL + 4, f.y * CELL + 6);
    ctx.lineTo(f.x * CELL + CELL / 2, f.y * CELL + CELL / 2);
    ctx.lineTo(f.x * CELL + CELL - 4, f.y * CELL + 6);
    ctx.stroke();
    snakeRef.current.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? "#7ee07a" : "#3fb34f";
      ctx.fillRect(p.x * CELL + 1, p.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  function start() {
    snakeRef.current = [
      { x: 6, y: 9 },
      { x: 5, y: 9 },
      { x: 4, y: 9 },
    ];
    dirRef.current = { x: 1, y: 0 };
    queuedRef.current = null;
    foodRef.current = randomFree(snakeRef.current);
    setScore(0);
    setStatus("playing");
    boxRef.current?.focus();
  }

  useEffect(() => {
    draw();
  });

  useEffect(() => {
    if (status !== "playing") return;
    const speed = Math.max(70, 150 - score * 4);
    const id = setInterval(() => {
      if (queuedRef.current) {
        dirRef.current = queuedRef.current;
        queuedRef.current = null;
      }
      const snake = snakeRef.current;
      const d = dirRef.current;
      const head = { x: snake[0].x + d.x, y: snake[0].y + d.y };
      const hitWall = head.x <= 0 || head.y <= 0 || head.x >= GRID - 1 || head.y >= GRID - 1;
      const hitSelf = snake.some((p) => p.x === head.x && p.y === head.y);
      if (hitWall || hitSelf) {
        setStatus("over");
        setBest((b) => {
          if (score > b) {
            localStorage.setItem(BEST_KEY, String(score));
            return score;
          }
          return b;
        });
        return;
      }
      const ate = head.x === foodRef.current.x && head.y === foodRef.current.y;
      snakeRef.current = [head, ...(ate ? snake : snake.slice(0, -1))];
      if (ate) {
        foodRef.current = randomFree(snakeRef.current);
        setScore((s) => s + 1);
      }
      draw();
    }, speed);
    return () => clearInterval(id);
  }, [status, score]);

  function onKey(e: React.KeyboardEvent) {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (status !== "playing") {
      if (key === "Enter" || key === " ") {
        e.preventDefault();
        start();
      }
      return;
    }
    const next = DIRS[key];
    if (!next) return;
    e.preventDefault();
    const cur = queuedRef.current ?? dirRef.current;
    if (cur.x + next.x === 0 && cur.y + next.y === 0) return;
    queuedRef.current = next;
  }

  return (
    <div
      ref={boxRef}
      tabIndex={0}
      onKeyDown={onKey}
      className="h-full flex flex-col items-center justify-center gap-3 bg-[#162019] text-[#d8f0dc] outline-none p-3"
    >
      <div className="w-full max-w-[396px] flex justify-between text-sm">
        <span>封包 {score}</span>
        <span className="text-[#9fc7a5]">最高 {best}</span>
      </div>
      <div className="relative">
        <canvas ref={canvasRef} width={GRID * CELL} height={GRID * CELL} className="rounded-md block max-w-full" />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 rounded-md text-center px-6">
            <div className="text-lg font-bold">{status === "over" ? `撞到了,收了 ${score} 個封包` : "封包貪食蛇"}</div>
            <div className="text-sm text-[#b9dcbf]">方向鍵或 WASD 移動。黃色是封包,紅色那圈是防火牆。</div>
            <button onClick={start} className="px-4 py-1.5 rounded-md bg-[#3fb34f] text-white font-bold hover:brightness-110">
              {status === "over" ? "再玩一次" : "開始"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
