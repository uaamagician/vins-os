"use client";

import { makeAsciiHand } from "./AsciiHand";
import AppIcon from "../AppIcon";
import { drawGrip } from "./grip";
import { useEffect, useRef } from "react";
import { clamp, ease, figure, hand, makeCloud, tau } from "./particles";

type Scene =
  | "home"
  | "faq"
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

// Debris leaves the tunnel just before the boot logo locks into place.
function shockwave(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, compact: boolean) {
  const progress = clamp((t - 1.93) / 1.3);
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.font = "bold 13px monospace";
  const span = Math.hypot(w, h) * .65;
  for (let i = 0; i < (compact ? 84 : 168); i++) {
    const seed = (i * .75487766) % 1;
    const phase = clamp((progress - seed * .21) / .79);
    const a = i * 2.4 + .24 * phase;
    const r = span * (1 - (1-phase)**3) * (.18 + seed);
    const tail = r * (.68 + .32 * phase);
    ctx.globalAlpha = sin(Math.PI * phase) ** .65;
    ctx.strokeStyle = ctx.fillStyle = i % 7 === 0 ? "#ff5174" : i % 2 ? "#84fff0" : "#328aff";
    ctx.lineWidth = 1 + seed;
    ctx.beginPath();
    ctx.moveTo(cos(a)*tail, sin(a)*tail);
    ctx.lineTo(cos(a)*r, sin(a)*r);
    ctx.stroke();
    if (i % 3 === 0) ctx.fillText(i % 2 ? "0" : "1", cos(a)*r, sin(a)*r);
  }
  ctx.restore();
}

export default function Signal({
  scene,
  onRun,
  label,
  run = 0,
}: {
  scene: Scene;
  onRun?: () => void;
  label?: string;
  run?: number;
}) {
  const sources = useRef<HTMLSpanElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext("2d");
    if (!c) return;
    const home = scene === "home" || scene === "faq";
    const hit = home ? canvas.parentElement! : canvas;
    const sprites = Array.from(
      sources.current?.querySelectorAll("svg") ?? [],
      (el) => {
        const svg = el.cloneNode(true) as SVGSVGElement;
        svg.setAttribute("width", "256");
        svg.setAttribute("height", "256");
        const image = new Image();
        image.onload = () => {
          if (reduced.matches) resume();
        };
        image.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(new XMLSerializer().serializeToString(svg));
        return image;
      },
    );
    const mobile = matchMedia("(pointer:coarse), (max-width:767px)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cloud = makeCloud(c, mobile);
    const drawHand = home ? makeAsciiHand(c, mobile, scene === "faq") : null;
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      elapsed = 0,
      visible = false;
    let hitWidth = 0, hitHeight = 0;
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
      const rect = hit.getBoundingClientRect();
      tx = clamp((e.clientX - rect.left) / rect.width) * 2 - 1;
      ty = clamp((e.clientY - rect.top) / rect.height) * 2 - 1;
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
    trigger.current = () => {
      if (!reduced.matches) pressed = elapsed;
    };
    hit.onclick = (e) => {
      if (dragged) {
        e.stopPropagation();
        dragged = false;
      }
    };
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
      const pulse = ease(age / 0.28) * (1 - ease((age - 0.4) / 0.45));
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
        if (scene === "launch") shockwave(ctx, w, h, t, mobile);
      } else if (scene === "keys") {
        let contact;
        {
          // Keyboard and finger share the same projected target and downstroke.
          const phase = (Math.max(0, t - 1.25) * 0.55) % 1;
          const down =
            ease((phase - 0.24) / 0.18) * (1 - ease((phase - 0.62) / 0.18));
          const press = ease((down - 0.94) / 0.06) * ease((t - 1.1) / 0.3);
          const key = 24;
          const shear = -0.34,
            tilt = 0.55;
          const targetX = ((key % 10) - 5) * 25 + 11;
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
            if (i === key)
              ctx.translate(
                (-shear * travel * unit) / tilt,
                (travel * unit) / tilt,
              );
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
            contact,
            yaw: -0.18 + 0.06 * sin(t),
            pitch: 0.6,
            roll: 2.4,
            scale: unit * 0.9,
            scatter: 1 - ease(t / 1.4),
          },
          t,
          (s) => hand(s, 0.75, t, 1),
        );
      } else if (scene === "contest") {
        const tug = sin(t * 2.7) * 0.7 + sin(t * 5.4) * 0.3;
        const scale = Math.min(w / 350, h / 148);
        drawGrip(ctx, cloud, sprites[0], {
          x: cx + scale * tug * 14,
          y: cy + scale * sin(t * 2) * 4,
          scale,
          time: t,
          angle: -0.12 * tug,
          turn: sin(t * 1.8) * 0.2,
        });
      } else if (home) {
        // Keep contact coordinates relative to the terminal, not the padded canvas.
        ctx.save();
        ctx.translate((w - hitWidth) / 2, h - hitHeight);
        drawHand?.(hitWidth, hitHeight, t, mx, my, pulse, age);
        ctx.restore();
      } else if (scene === "gray") {
        const progress = ease((t - 0.5) / 2);
        const s = Math.min(w / 500, h / 205);
        for (const sign of [-1, 1]) {
          cloud(
            {
              ...base,
              x: cx + sign * s * (137 + sin(t * 2) * 9),
              y: cy + sign * s * 16,
              scale: s * 1.18,
              roll: sign * 1.25,
              palette: 1,
              scatter: ease((t - 2.4) / 1.3) * 0.98,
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
          aqua,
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
      hitWidth = hit.clientWidth;
      hitHeight = hit.clientHeight;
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
      hit.addEventListener("pointerdown", down);
      hit.addEventListener("pointermove", drag);
    }
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    return () => {
      sprites.forEach((sprite) => {
        sprite.onload = null;
      });
      hit.onclick = null;
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", interact);
      hit.removeEventListener("pointerdown", down);
      hit.removeEventListener("pointermove", drag);
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
    };
  }, [scene]);
  useEffect(() => {
    if (run) trigger.current();
  }, [run]);
  const canvas = (
    <>
      {scene === "contest" && (
        <span hidden ref={sources} aria-hidden>
          <AppIcon id="mail" />
        </span>
      )}
      <canvas
        ref={ref}
        aria-hidden
        data-signal={scene}
        className="block w-full h-full"
      />
    </>
  );
  return scene === "home" || scene === "faq" ? (
    <button
      type="button"
      aria-label={label ?? "點一下手指，在終端機示範查詢圖書館"}
      onClick={onRun}
      className="signal-hand touch-pan-y select-none cursor-pointer"
    >
      {canvas}
    </button>
  ) : (
    canvas
  );
}
