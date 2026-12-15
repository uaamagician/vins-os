import { clamp, ease } from "./particles";

const { sin, cos } = Math;
const paths = new Map<string, Path2D>();
function path(d: string) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  return paths.get(d)!;
}

// A side view. The mask is never composited onto the page. Each sample
// controls the weight of one glyph, including the shadows under the fingers.
function pose(c: CanvasRenderingContext2D, flex: number, turn: number) {
  function layer(d: string, light: number) {
    c.fillStyle = `rgb(${light} ${light} ${light})`;
    c.fill(path(d));
  }

  // Three bent fingers behind the index, receding in length and depth.
  for (let i = 2; i >= 0; i--) {
    c.save();
    c.translate(196 + i * 32, 135 + i * 13);
    c.rotate(-0.26 * i - 0.15 * flex + turn * 0.08);
    c.scale(1 - i * 0.105, 1 - i * 0.12);
    layer(
      "M20 -19 Q-5 -27 -33 -5 L-77 21 Q-87 28 -90 39 L-102 80 Q-106 99 -94 101 Q-80 105 -72 86 L-58 52 L-5 38 Q28 33 20 -19",
      100 - i * 32,
    );
    layer(
      "M-98 95 Q-87 96 -83 82 L-65 42 L-10 18 L5 32 L-57 53 L-72 87 Q-83 110 -98 95",
      28,
    );
    c.restore();
  }

  // Forearm, back of the hand and the long, arched index finger.
  layer(
    "M460 -90 C380 -5 342 42 291 58 C253 63 214 66 183 73 L116 85 Q97 87 86 99 L39 167 Q31 177 28 193 L11 273 Q6 302 24 305 Q42 307 47 282 L63 212 Q66 202 73 194 L118 137 Q127 130 143 132 Q171 134 187 164 L204 193 Q230 218 271 209 Q307 207 333 178 Q360 149 542 41Z",
    208,
  );
  layer(
    "M16 298 Q32 302 38 276 L56 202 L109 130 Q128 111 164 130 Q182 137 195 162 L248 194 Q289 211 339 171 Q306 223 227 211 L201 191 Q173 128 125 134 L71 197 L47 283 Q38 317 16 298",
    47,
  );
  layer(
    "M42 175 L89 104 Q104 91 126 91 L214 79 L158 100 L105 111 L48 182 L28 246Z",
    248,
  );
  layer(
    "M29 198 Q45 187 60 198 Q42 194 29 205 M16 261 Q31 253 44 265 Q28 261 16 267 M94 103 Q107 98 112 114 L102 106Z",
    65,
  );
  layer(
    "M196 113 Q244 85 317 67 L261 96 Q225 99 196 113 M264 142 Q307 117 338 97 L321 119Z",
    132,
  );

  // Opposing thumb stays clear of the fingertip throughout the press.
  c.save();
  c.translate(268, 172);
  c.rotate(-0.09 + flex * 0.24 + turn * 0.07);
  c.translate(-268, -172);
  layer(
    "M322 145 Q298 213 252 225 L188 245 Q166 252 141 272 Q113 293 100 277 Q89 263 112 243 L158 209 Q167 201 183 198 L215 179 Q238 149 264 142Z",
    184,
  );
  layer(
    "M99 271 Q111 284 136 264 L171 239 L243 215 Q273 207 305 178 Q284 216 250 226 L189 246 Q165 254 140 274 Q109 297 99 271",
    41,
  );
  layer("M105 258 Q109 245 128 239 L139 253 Q125 269 110 271Z", 246);
  layer("M155 214 Q175 210 178 230 L169 220Z", 84);
  c.restore();
}

const symbols = "01/{}<>+*#$%:;=~";
const colors = [
  "#071b47",
  "#094c9c",
  "#087bc1",
  "#01cbf4",
  "#73ffe0",
  "#ff395f",
];
// Narrow light trails gather at the fingertip on entry, then reverse on contact.
// Coordinates stay local to the moving terminal, including when dragged.
function tracePulse(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number,
  progress: number, incoming: boolean, mobile: boolean) {
  const count = mobile ? 44 : 82;
  const travel = incoming ? 1 - ease(progress) : 1 - (1 - progress) ** 3;
  const intensity = sin(progress * Math.PI);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.font = "bold 12px monospace";
  for (let i = 0; i < count; i++) {
    const seed = (i * .618034) % 1;
    const angle = -.03 - (Math.PI - .06) * (i + .5) / count;
    const reach = (125 + seed * 330) * (incoming ? 1.22 : 1);
    const r = 6 + travel * reach;
    const a = angle + (incoming ? .27 * sin(angle * 3) * travel : 0);
    const tail = r + (incoming ? 1 : -1) * Math.min(r, reach * .29 * intensity);
    const color = i % 11 === 0 ? "#ff365d" : i % 3 === 0 ? "#00babc" : "#1455b9";
    ctx.globalAlpha = Math.sqrt(intensity) * (.42 + .56 * seed);
    const px = r * cos(a), py = r * sin(a);
    if (i % 4 === 0) {
      ctx.fillStyle = color;
      ctx.fillText("R-0301<>"[(i / 4) % 8], px, py);
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = seed > .88 ? 2.6 : 1.35;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tail * cos(a), tail * sin(a));
      ctx.stroke();
    }
  }
  ctx.scale(1, .24);
  for (let j = 0; j < 3; j++) {
    ctx.strokeStyle = j === 0 ? "#0075e0" : "#00b8be";
    ctx.globalAlpha = intensity * (1 - j * .28);
    ctx.lineWidth = j === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9 + (175 - 27 * j) * travel, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

export function makeAsciiHand(ctx: CanvasRenderingContext2D, mobile: boolean, compact = false) {
  const mask = document.createElement("canvas");
  const cols = (mask.width = compact ? 52 : mobile ? 72 : 94);
  const rows = (mask.height = compact ? 33 : mobile ? 48 : 60);
  const c = mask.getContext("2d", { willReadFrequently: true })!;
  const atlas = document.createElement("canvas");
  atlas.width = symbols.length * 16;
  atlas.height = colors.length * 22;
  const a = atlas.getContext("2d")!;
  a.font = "bold 19px monospace";
  a.textAlign = "center";
  colors.forEach((color, k) => {
    a.fillStyle = color;
    for (let j = 0; j < symbols.length; j++)
      a.fillText(symbols[j], j * 16 + 8, k * 22 + 17);
  });
  return (
    w: number,
    h: number,
    t: number,
    mx: number,
    my: number,
    press: number,
    age: number,
  ) => {
    const dx = w / cols,
      dy = h / rows;
    const s = Math.min(w / 495, h / 366);
    const x = w * 0.39 + (1 - press) * s * (mx * 38 + sin(t * 1.4) * 8 - 68);
    const y = h - 1 - (1 - press) * s * (57 + sin(t * 1.8) * 7 - my * 10);
    const turn = mx * 0.8 + sin(t * 0.82) * 0.22;
    c.clearRect(0, 0, cols, rows);
    c.save();
    c.scale(1 / dx, 1 / dy);
    if (compact) {
      c.translate(w,0);
      c.scale(-1,1);
    }
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(0.12 + 0.11 * turn - 0.28 * press);
    c.transform(1, my * 0.08, 0, 1 - 0.12 * press, 0, 0);
    c.translate(-24, -305);
    pose(c, press + 0.14 * sin(t * 1.9), turn);
    c.restore();
    const data = c.getImageData(0, 0, cols, rows).data;
    const burst = 1 - ease(t / 0.85);
    if (!compact) {
      if (t < 1.1 && age > 1.4) tracePulse(ctx, x, y, s, t / 1.1, true, mobile);
      if (age >= .24 && age < 1.4) tracePulse(ctx, w * .39, h - 1, s, (age - .24) / 1.16, false, mobile);
    }
    const scan = age < 0.55 ? age * 3.5 : (t * 0.45) % 1.55;
    const shock = sin(Math.PI * clamp((age-.28)/.65));
    ctx.save();
    for (let i = 0; i < cols * rows; i++) {
      if (data[i * 4 + 3] < 82) continue;
      const col = i % cols,
        row = Math.floor(i / cols);
      const seed = ((i * 2654435761) >>> 0) / 4294967296;
      const light = data[i * 4] / 255;
      // The FAQ hand faces the other way. Mirror the sweep and wrist, not the type.
      const across = compact ? (cols - 1 - col) / cols : col / cols;
      const depth = (row / rows + (1 - across) * 0.48) / 1.29;
      const lit = Math.abs(depth - scan) < 0.045;
      if (seed < 0.07 + light * 0.14 && !lit) continue;
      const tint = lit
        ? age < 0.55
          ? 4
          : 3
        : light < 0.36
          ? 0
          : mobile && seed > 0.69
            ? 3
            : seed < 0.41
              ? 1
              : seed < 0.88
                ? 0
                : 2;
      const symbol = (i * 17 + Math.floor(t * 2 + seed * 9)) % symbols.length;
      // Let the wrist unravel into loose symbols. Each cell has its own
      // phase so the seam never peels off in a single straight line.
      const wrist = compact ? ease((across - .65) / .33) : ease((across - .72) / .29);
      // Give the smaller, mirrored wrist a longer wake beyond the mask.
      if (compact && wrist > .12 && seed > .56) {
        const life = (t * (.32 + .17 * seed) + i * .381966) % 1;
        const fly = life * (.26 + .12 * seed + .08 * shock);
        const spread = sin(i * 5.93) * .65 + .16 * cos(t * 1.6 + i);
        ctx.globalAlpha = .78 * (1 - life) * (1 - burst);
        ctx.drawImage(atlas, symbol * 16, (i % 3) * 22, 16, 22,
          dx * col - w * fly, dy * row + h * fly * spread, dx * 1.56, dy * 1.28);
      }
      const rim = row > 0 && row < rows-1 && (
        data[(i-cols)*4+3] < 82 || data[(i+cols)*4+3] < 82
      );
      if ((rim && seed > .68) || (wrist > .08 && seed > .84)) {
        const f = (t * (.18 + .21*seed) + i*.381966) % 1;
        const angle = i*2.39996 + .35*sin(t+i);
        const drift = s * (16 + 100*f + 50*shock) * (compact ? .82 : 1);
        ctx.globalAlpha = .63 * (1-f) * (1-burst);
        ctx.drawImage(atlas, symbol*16, (i%3)*22, 16, 22,
          dx*col + drift*(cos(angle) + wrist*(compact ? -.3 : .3)),
          dy*row + drift*(sin(angle)-.38), dx*1.55, dy*1.27);
      }
      const phase = burst * (0.3 + seed) + clamp(0.23 - depth) * 0.55
        + wrist * (.09 + .36*seed) * (.75+.25*sin(t*1.6+i))
        + shock * (seed > .76 ? .6 : .032) * depth;
      // A red/blue echo follows the moving wave, never a solid outline.
      if (lit && seed > .58 && (!compact || wrist < .7)) {
        ctx.globalAlpha = .48;
        ctx.drawImage(atlas, symbol*16, 5*22, 16, 22,
          dx*col-5-8*shock, dy*row, dx*1.53, dy*1.21);
      }
      const px = dx * col + sin(i * 9) * phase * w * 0.48;
      const py = dy * row + cos(i * 7) * phase * h * 0.52;
      ctx.globalAlpha = (1 - light * 0.12) * (1 - 0.65 * burst) * (1 - .84*wrist);
      ctx.drawImage(
        atlas,
        symbol * 16,
        tint * 22,
        16,
        22,
        px - dx * 0.16,
        py,
        dx * 1.53,
        dy * 1.21,
      );
    }
    // Fragments of the order drift into the fingertip along three paths.
    if (!compact) {
      ctx.font = "bold 11px monospace";
      for (let lane=0; lane<3; lane++) {
        const code = ["R-03", "0x7F", "01011"][lane];
        for (let j=0;j<10;j++) {
          const f=(t*.19 + lane*.23 + j/10)%1;
          const px = x*f + sin(f*4 + lane)*w*.05;
          const py = y*f+h*(1-f)*(.16+lane*.19)+sin(t+f*7+lane)*h*.034;
          ctx.fillStyle = lane===1 ? "#0961cc" : "#156291";
          ctx.globalAlpha = sin(f*Math.PI)*.51;
          ctx.fillText(code[j%code.length],px,py);
        }
      }
    }
    // Bits fly off the fingertip, then scatter on contact.
    for (let i = 0; i < 36; i++) {
      const f = (i * 0.618 + t * 0.55) % 1;
      const r = age < 0.94 ? Math.max(0, age - 0.25) * 1.45 : 0;
      const angle = -Math.PI * (0.04 + (0.92 * (i % 19)) / 18);
      ctx.globalAlpha = sin(f * Math.PI) * 0.8 * (1 - r);
      ctx.drawImage(
        atlas,
        (i % 16) * 16,
        (r ? (i % 2 ? 4 : 5) : 1) * 22,
        16,
        22,
        (compact ? w - x : x) + cos(angle) * (f * 78 + r * 130) * s,
        y + (h - y) * 0.45 + sin(angle) * (f * 20 + r * 106) * s,
        dx * 1.65,
        dy * 1.45,
      );
    }
    ctx.restore();
  };
}
