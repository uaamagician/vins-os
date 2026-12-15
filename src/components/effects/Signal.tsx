"use client";

import { useEffect, useRef } from "react";
import { clamp, ease, figure, hand, makeCloud, tau } from "./particles";

type Scene =
  | "home"
  | "launch"
  | "keys"
  | "tunnel"
  | "contest"
  | "assemble"
  | "good"
  | "gray"
  | "dark";
const { sin, cos } = Math;

function core(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  t: number,
  color: string,
) {
  c.save();
  c.translate(x, y);
  const halo = c.createRadialGradient(0, 0, 1, 0, 0, r * 2.8);
  halo.addColorStop(0, color + "ee");
  halo.addColorStop(1, color + "00");
  c.fillStyle = halo;
  c.fillRect(-3 * r, -3 * r, 6 * r, 6 * r);
  c.rotate(t * 0.45);
  c.strokeStyle = color;
  c.lineWidth = 1.4;
  for (let j = 0; j < 3; j++) {
    c.rotate(tau / 3);
    c.beginPath();
    c.ellipse(0, 0, r * 1.65, r * (0.55 + 0.23 * sin(t + j)), 0, 0, tau);
    c.stroke();
    c.fillStyle = "#fff";
    c.fillRect(r * 1.65 - 2, -2, 4, 4);
  }
  c.fillStyle = color;
  c.shadowColor = color;
  c.shadowBlur = 9;
  c.beginPath();
  c.moveTo(0, -r);
  c.lineTo(r, 0);
  c.lineTo(0, r);
  c.lineTo(-r, 0);
  c.closePath();
  c.fill();
  c.fillStyle = "#ffffff99";
  c.beginPath();
  c.moveTo(0, -r);
  c.lineTo(r, 0);
  c.lineTo(0, r * 0.3);
  c.fill();
  c.fillStyle = "#fff";
  c.fillRect(-2, -2, 4, 4);
  c.restore();
}

function tunnel(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  c.save();
  c.translate(w / 2, h / 2);
  c.rotate(0.16 * sin(t));
  c.textAlign = "center";
  c.font = "bold 12px monospace";
  for (let ring = 0; ring < 16; ring++) {
    const z = (ring / 16 + t * 0.52) % 1;
    const r = (h * 0.065) / (1.03 - z);
    c.fillStyle = ring % 4 ? "#58ffd5" : "#eaffff";
    c.globalAlpha = clamp(z * 2);
    c.save();
    c.scale(r / 130, r / 130);
    c.strokeStyle = "#47dbc766";
    c.lineWidth = 0.65;
    c.strokeRect(-130, -130, 260, 260);
    for (let j = 0; j < 4; j++) {
      c.rotate(tau / 4);
      c.fillText(
        (ring + j) % 2 ? "01 0100 1011 0010 1001" : "GET / 200   0101 0010",
        0,
        -130,
      );
    }
    c.restore();
  }
  c.restore();
}

export default function Signal({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext("2d");
    if (!c) return;
    const home = scene === "home";
    const mobile = matchMedia("(pointer:coarse), (max-width:767px)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cloud = makeCloud(c, mobile);
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      elapsed = 0,
      visible = false;
    let mx = 0,
      my = 0,
      tx = 0,
      ty = 0,
      pressed = -10,
      active = -10;
    const target = mobile ? 33 : 16;
    let interval = target;
    const interact = (e: PointerEvent) => {
      if (!visible || !w || !h || reduced.matches) return;
      const rect = canvas.getBoundingClientRect();
      tx = clamp((e.clientX - rect.left) / w) * 2 - 1;
      ty = clamp((e.clientY - rect.top) / h) * 2 - 1;
      active = elapsed;
    };
    let startX = 0,
      dragged = false;
    const down = (e: PointerEvent) => {
      startX = e.clientX;
      dragged = false;
      interact(e);
    };
    const drag = (e: PointerEvent) => {
      if (e.buttons && Math.abs(e.clientX - startX) > 8) dragged = true;
    };
    const fire = () => {
      if (!dragged) pressed = elapsed;
      dragged = false;
    };
    trigger.current = fire;
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (!reduced.matches) frame = requestAnimationFrame(draw);
      if (last && now - last < interval - 1 && !reduced.matches) return;
      const start = performance.now();
      elapsed += last ? Math.min(65, now - last) / 1000 : 0;
      last = now;
      const t = reduced.matches ? 1.95 : elapsed;
      const follow = 1 - ease((elapsed - active - 1.4) / 1.1);
      mx += (tx * follow - mx) * 0.15;
      my += (ty * follow - my) * 0.15;
      const age = t - pressed;
      const pulse = sin(Math.PI * clamp(age / 1.12)) ** 2;
      const unit = Math.min(w, h) / (home ? 209 : 228);
      const cx = w / 2,
        cy = h / 2;
      const ctx = c!;
      ctx.clearRect(0, 0, w, h);
      const base = {
        x: cx,
        y: cy,
        scale: unit,
        yaw: sin(t * 0.85) * 0.32,
        pitch: 0.04,
        roll: 0,
        scatter: 0,
        palette: 1,
      };
      const red = "#ff325f",
        aqua = "#67fff1";
      if (scene === "launch" || scene === "tunnel") {
        if (scene === "launch" && t < 1.25) {
          cloud(
            {
              ...base,
              scale: unit * (0.85 + t * 0.65),
              yaw: -0.6 + t * 0.7,
              scatter: ease((t - 0.45) / 0.8),
            },
            t,
            (s) => hand(s, 0.4 * t, t, 1),
          );
        }
        if (scene === "launch" && t > 0.43 && t < 1.65) {
          const p = clamp((t - 0.43) / 1.22);
          ctx.save();
          ctx.font = "bold 12px monospace";
          ctx.globalAlpha = sin(p * Math.PI);
          for (let i = 0; i < 360; i++) {
            const a = ((i % 8) * tau) / 8 + 0.21 + 2 * p + sin(i * 16) * p;
            const r =
              (0.36 * (1 - p) + sin(i * 41) * p * 0.23) * Math.min(w, h);
            ctx.fillStyle = i % 3 ? aqua : "#fff";
            ctx.fillText(i % 2 ? "1" : "0", cx + cos(a) * r, cy + sin(a) * r);
          }
          ctx.restore();
        }
        if (scene === "tunnel" || t > 0.62) tunnel(ctx, w, h, t);
      } else if (home || scene === "keys") {
        const x = cx + unit * 12,
          y = cy + unit * 5;
        const roll = 0.28 + mx * 0.22;
        const yaw = -0.23 + sin(t * 0.84) * 0.31 + mx * 0.72;
        const curl =
          0.03 +
          0.055 * (1 + sin(t * 1.4)) +
          0.84 * pulse +
          0.35 * Math.max(my, 0);
        let contact;
        if (!home) {
          // Keyboard and finger share the same projected target and downstroke.
          const phase = (Math.max(0, t - 1.25) * .55) % 1;
          const down = ease((phase - .24) / .18) * (1 - ease((phase - .62) / .18));
          const press = ease((down - .94) / .06) * ease((t - 1.1) / .3);
          const key = 24;
          const shear = -.34, tilt = .55;
          const targetX = (key % 10 - 5) * 25 + 11;
          const targetY = (Math.floor(key / 10) - 2) * 25 + 11;
          const travel = press * 3;
          contact = {
            x: cx + (targetX + shear * targetY) * unit,
            y: cy + (45 + targetY * tilt + travel - (1 - down) * 22) * unit,
          };
          ctx.save();
          ctx.translate(cx, cy + unit * 45);
          ctx.transform(1, 0, shear, tilt, 0, 0);
          for (let i = 0; i < 50; i++) {
            ctx.save();
            if (i === key) ctx.translate(-shear * travel * unit / tilt, travel * unit / tilt);
            ctx.strokeStyle = "#5bf3ff99";
            ctx.fillStyle = "#06397b";
            const a = ((i % 10) - 5) * unit * 25,
              b = (Math.floor(i / 10) - 2) * unit * 25;
            ctx.fillRect(a, b, 22 * unit, 22 * unit);
            ctx.strokeRect(a, b, 22 * unit, 22 * unit);
            if (i === key && press > 0) {
              ctx.globalAlpha = press;
              ctx.fillStyle = "#85ffff";
              ctx.shadowColor = "#00eaff";
              ctx.shadowBlur = 12;
              ctx.fillRect(a, b, 22 * unit, 22 * unit);
            }
            ctx.restore();
          }
          ctx.restore();
        }
        cloud(
          {
            ...base,
            x,
            y,
            contact,
            yaw: home ? yaw : -.18 + .06 * sin(t),
            pitch: home ? 0.08 + my * 0.44 : 0.6,
            roll: home ? roll : 2.4,
            scale: unit * (home ? 1 : 0.9),
            attract: home
              ? [(tx * cx - x + cx) / unit, (ty * cy - y + cy) / unit, follow]
              : undefined,
            palette: home ? 0 : 1,
            scatter: home ? 0.87 * pulse : 1 - ease(t / 1.4),
          },
          t,
          (s) => hand(s, home ? curl : 0.75, t, home ? 0.7 * follow : 1),
        );
        if (home) {
          // The click ripple is made entirely of drifting symbols.
          ctx.save();
          ctx.font = `bold ${Math.max(8, unit * 6)}px monospace`;
          const letters = "01:/+*";
          // Carry fragments of the order between the copy and the palm.
          // The outer end of each stream fades into the existing sky.
          for (let lane = 0; lane < 3; lane++) {
            const code = ["R-03", "NT$2400", "010110"][lane];
            for (let i = 0; i < 27; i++) {
              const p = (t * .16 + i / 27 + lane * .35) % 1;
              const off = 1 - p;
              const px = x - off * (x + 12);
              const py = y + unit * (15 - off * 52 + off * lane * 27 + sin(p * 5 + lane + t * .7) * 13);
              ctx.globalAlpha = .64 * sin(p * Math.PI) * (1 - pulse);
              ctx.fillStyle = lane === 1 ? "#06368b" : "#f2ffff";
              ctx.fillText(code[i % code.length], px, py);
            }
          }
          for (let i = 0; i < 48; i++) {
            const seed = (i * 0.618034) % 1;
            const radius =
              age < 1.2 ? 18 + age * (90 + 55 * seed) : 43 + seed * 89;
            const angle = i * 2.4 + t * 0.16;
            ctx.globalAlpha =
              age < 1.2
                ? 0.92 * (1 - age / 1.2)
                : 0.15 + 0.28 * (0.5 + 0.5 * sin(t * 2 + i));
            ctx.fillStyle = i % 4 ? "#052d75" : "#ffffff";
            ctx.fillText(
              letters[(i + Math.floor(t * 2)) % 6],
              cx + cos(angle) * radius * unit,
              cy + sin(angle) * radius * unit,
            );
          }
          ctx.restore();
        }
      } else if (scene === "contest" || scene === "gray") {
        const pass = scene === "gray",
          progress = pass ? ease((t - 0.5) / 2) : 0.5 + 0.22 * sin(t * 2);
        const s = Math.min(w / 500, h / 205);
        for (const sign of [-1, 1]) {
          cloud(
            {
              ...base,
              x: cx + sign * s * (137 + sin(t * 2) * 9),
              y: cy + sign * s * 16,
              scale: s * 1.18,
              roll: sign * 1.25,
              palette: sign === 1 && !pass ? 2 : 1,
              scatter: pass ? ease((t - 2.4) / 1.3) * 0.98 : 0,
            },
            t,
            (b) => hand(b, 0.4 + 0.29 * sign * (progress * 2 - 1), t, 1),
          );
        }
        core(
          ctx,
          cx + (progress - 0.5) * s * 95,
          cy - sin(t * 3) * 4,
          s * 18,
          t,
          pass ? aqua : red,
        );
      } else {
        const bad = scene === "dark",
          ok = scene === "good";
        const lift = ease((t - 0.8) / 1.45);
        cloud(
          {
            ...base,
            scatter: bad ? ease((t - 1.1) / 2) : 1 - ease(t / 1.7),
            palette: bad ? 2 : 1,
          },
          t,
          (s) => figure(s, lift),
        );
        core(
          ctx,
          cx + (ok ? ease((t - 2) / 1.2) * w * 0.32 : 0),
          cy - unit * 39,
          10 * unit,
          t,
          bad ? red : aqua,
        );
        if (ok && t > 2.85) {
          ctx.save();
          ctx.globalAlpha = ease((t - 2.85) / 0.55);
          ctx.fillStyle = aqua;
          ctx.font = "bold 12px monospace";
          ctx.textAlign = "center";
          ctx.fillText("✓ 已交回", cx + w * 0.32, cy + 6);
          ctx.restore();
        }
        if (bad) {
          for (let i = 0; i < Math.min(9, Math.floor(t * 4)); i++) {
            const x = (0.5 + 0.32 * sin(i * 5)) * w - 36,
              y = (0.43 + 0.33 * cos(i * 3)) * h;
            ctx.fillStyle = "#300c22";
            ctx.fillRect(x, y, 78, 29);
            ctx.fillStyle = red;
            ctx.fillRect(x, y, 78, 5);
            ctx.strokeStyle = red;
            ctx.strokeRect(x, y, 78, 29);
            ctx.fillStyle = "#fff";
            ctx.font = "12px monospace";
            ctx.fillText("× ERROR " + i, x + 5, y + 21);
          }
        }
      }
      const cost = performance.now() - start;
      if (cost > 17) interval = Math.min(50, interval + 2);
      else if (cost < 10) interval = Math.max(target, interval - 0.2);
    }
    function resume() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(() => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio, mobile ? 1.75 : 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      resume();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    observer.observe(canvas);
    resize.observe(canvas);
    if (home) {
      window.addEventListener("pointermove", interact, { passive: true });
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", drag);
    }
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", interact);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", drag);
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
    };
  }, [scene]);
  const canvas = (
    <canvas
      ref={ref}
      aria-hidden
      data-signal={scene}
      className="block w-full h-full"
    />
  );
  return scene === "home" ? (
    <button
      type="button"
      aria-label="互動數位手掌，左右滑動旋轉，點擊讓字元散開"
      onClick={() => trigger.current()}
      className="signal-hand relative touch-pan-y select-none cursor-pointer"
    >
      {canvas}
    </button>
  ) : (
    canvas
  );
}
