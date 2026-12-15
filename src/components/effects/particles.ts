// Local coordinates: +Y up, +Z toward the viewer. Segment endpoints are joints.
export type Point = [number, number, number];
export type Segment = (
  a: Point,
  b: Point,
  width: number,
  depth?: number,
  fingertip?: boolean,
) => void;
const { sin, cos, sqrt, PI } = Math;
export const tau = PI * 2;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function hand(segment: Segment, curl: number, time: number, reach = 0) {
  // Forearm, carpal arch, palm, thenar and hypothenar pads.
  segment([0, -128, 0], [0, -64, 0], 24, 17);
  segment([0, -70, 0], [0, -35, 0], 24, 16);
  segment([0, -41, 0], [0, -3, 0], 37, 13);
  segment([-1, -20, 0], [-1, 1, 0], 39, 12);
  segment([-19, -36, 7], [-30, -14, 6], 16, 10);
  segment([17, -40, 5], [26, -13, 5], 13, 9);
  const fingers = [
    [-29, 5, -0.25, 36, 22, 17, 9],
    [-9, 9, -0.045, 40, 26, 18, 9.4],
    [11, 6, 0.17, 37, 23, 17, 8.8],
    [29, -2, 0.42, 29, 18, 14, 7.6],
  ];
  fingers.forEach(([x, y, spread, l1, l2, l3, r], i) => {
    let p: Point = [x, y, 0];
    const flex =
      (0.04 +
        i * 0.025 +
        curl * (0.91 + i * 0.08) +
        0.05 * sin(time * 1.7 + i)) *
      (i === 0 ? 1 - reach : 1);
    const side = spread * (1.28 - curl * 0.94) + 0.022 * sin(time * 1.4 + i);
    const lengths = [l1, l2, l3];
    segment([x * 0.55, -30, 0], p, r * 1.12);
    for (let j = 0; j < 3; j++) {
      const angle = flex * [1, 2.24, 2.99][j];
      const d = lengths[j];
      const q: Point = [
        p[0] + sin(side) * d * cos(angle),
        p[1] + cos(side) * d * cos(angle),
        p[2] + sin(angle) * d,
      ];
      segment(p, q, r * (1 - 0.085 * j), undefined, i === 0 && j === 2);
      p = q;
    }
  });
  let p: Point = [-24, -31, 6];
  for (let j = 0; j < 3; j++) {
    const d = [28, 24, 19][j],
      angle = [1.08, 0.84, 0.55][j] - curl * [0.35, 0.82, 1.45][j];
    const lift = [0.32, 0.27, 0.12][j] + curl * [0.54, 0.89, 0.48][j];
    const q: Point = [
      p[0] - d * sin(angle) * cos(lift),
      p[1] + d * cos(angle) * cos(lift),
      p[2] + d * sin(lift),
    ];
    segment(p, q, [13, 10, 8.7][j]);
    p = q;
  }
}

export function figure(s: Segment, lift: number) {
  s([0, 80, 0], [0, 88, 0], 13, 12);
  s([0, 59, 0], [0, 74, 0], 7);
  s([0, 32, 0], [0, 46, 0], 26, 14);
  s([0, 0, 0], [0, 32, 0], 17, 11);
  s([0, -7, 0], [0, 0, 0], 19, 12);
  for (const sign of [-1, 1]) {
    const elbow: Point = [sign * (33 + 8 * lift), 26, 8];
    const wrist: Point = [
      sign * (34 - 24 * lift),
      -3 + 47 * lift,
      8 + 18 * lift,
    ];
    s([sign * 21, 53, 0], elbow, 8);
    s(elbow, wrist, 6);
    s(wrist, [wrist[0], wrist[1] + 10 * lift - 4, wrist[2] + 5], 5);
    s([sign * 10, -6, 0], [sign * 14, -47, 3], 10);
    s([sign * 14, -47, 3], [sign * 19, -88, -2], 7);
    s([sign * 19, -91, -2], [sign * 19, -93, 12], 5);
  }
}

// Reuse a spherical Fibonacci lattice for each rounded bone. Sampling both
// caps and the barrel avoids holes as the fingers turn edge-on.
const count = 8192;
const nx = new Float32Array(count),
  ny = new Float32Array(count),
  nz = new Float32Array(count);
for (let i = 0; i < count; i++) {
  const y = ((i * 0.754877666) % 1) * 2 - 1,
    r = sqrt(1 - y * y);
  nx[i] = cos(i * 2.399963) * r;
  ny[i] = y;
  nz[i] = sin(i * 2.399963) * r;
}

const chars = "01+;:x#/%@";
const colors = [
  ["#040e26", "#071d48", "#0a3478", "#0081da", "#36dbff", "#dffcff", "#fff"],
  ["#144e87", "#1389bf", "#26ccff", "#79f5ff", "#befaff", "#efffff", "#fff"],
  ["#6e143e", "#bd1248", "#ff3557", "#ff7987", "#ffb8a6", "#fff2dc", "#fff"],
];
function atlas() {
  const sheet = document.createElement("canvas");
  sheet.width = chars.length * 16;
  sheet.height = colors.length * 7 * 22;
  const c = sheet.getContext("2d")!;
  c.font = "bold 21px monospace";
  c.textAlign = "center";
  c.textBaseline = "middle";
  colors.flat().forEach((color, row) => {
    c.fillStyle = color;
    for (let i = 0; i < chars.length; i++)
      c.fillText(chars[i], i * 16 + 8, row * 22 + 11);
  });
  return sheet;
}

export interface Pose {
  x: number;
  y: number;
  scale: number;
  yaw: number;
  pitch: number;
  roll: number;
  scatter: number;
  palette: number;
  attract?: Point;
  contact?: { x: number; y: number };
}

export function makeCloud(ctx: CanvasRenderingContext2D, compact: boolean) {
  const sheet = atlas();
  const cols = compact ? 59 : 89,
    rows = compact ? 42 : 64;
  const zbuf = new Float32Array(cols * rows);
  const shade = new Uint8Array(cols * rows);
  const glyph = new Uint8Array(cols * rows);
  const random = Float32Array.from(
    { length: cols * rows },
    (_, k) => ((Math.sin(k * 177.21) * 14221) % 1) * 0.5 + 0.5,
  );
  const columnTop = new Int16Array(cols);

  return (pose: Pose, time: number, model: (s: Segment) => void) => {
    const { x, y, scale, yaw, pitch, roll, scatter, palette, attract } = pose;
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch),
      cr = cos(roll),
      sr = sin(roll);
    const dx = 252 / cols,
      dy = 252 / rows;
    zbuf.fill(-999);
    columnTop.fill(rows);
    let bone = 0;
    let tipRow = -1, tipCol = 0, tipCount = 0;
    model(([ax, ay, az], [bx, by, bz], radius, depth = radius, fingertip) => {
      bone++;
      const u = bx - ax,
        v = by - ay,
        w = bz - az,
        len = Math.hypot(u, v, w) || 1;
      const flat = Math.hypot(u, v) || 0.0001;
      const rx = v / flat,
        ry = -u / flat;
      const sx = (-ry * w) / len,
        sy2 = (rx * w) / len,
        sz = -flat / len;
      const n = Math.min(
        count,
        Math.ceil((14 * radius * (len + radius * 2)) / (dx * dy)),
      );
      for (let i = 0; i < n; i++) {
        const a = nx[i] * radius,
          b = nz[i] * depth;
        const t = 0.5 + ny[i] * (0.5 + radius / len);
        const X = ax + u * t + rx * a + sx * b,
          Y = ay + v * t + ry * a + sy2 * b,
          Z = az + w * t + sz * b;
        const xx = X * cy + Z * sy,
          zz = Z * cy - X * sy;
        const yy = Y * cp - zz * sp,
          z = zz * cp + Y * sp;
        const perspective = 400 / (400 - z);
        const px = (xx * cr - yy * sr) * perspective,
          py = (xx * sr + yy * cr) * perspective;
        const col = Math.floor(cols / 2 + px / dx),
          row = Math.floor(rows / 2 - py / dy);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
        // Track the projected contact patch, including the rounded cap.
        if (fingertip && row >= tipRow) {
          if (row > tipRow) {
            tipRow = row;
            tipCol = tipCount = 0;
          }
          tipCol += col;
          tipCount++;
        }
        const k = col + row * cols;
        if (z <= zbuf[k]) continue;
        zbuf[k] = z;
        const normal =
          (rx * nx[i] + sx * nz[i] + (u / len) * ny[i]) * cy +
          (sz * nz[i] + (w / len) * ny[i]) * sy;
        const light = clamp(0.43 - normal * 0.49 + ny[i] * 0.13 + z * 0.003);
        shade[k] = Math.floor(light * 5.2);
        glyph[k] = (i + bone * 13) % chars.length;
        if (row < columnTop[col]) columnTop[col] = row;
      }
    });
    const size = scale * dy;
    const scan = ((time * 0.39) % 1) * 1.45 - 0.2;
    ctx.save();
    if (pose.contact && tipCount) {
      ctx.translate(
        pose.contact.x - (tipCol / tipCount + .5 - cols / 2) * dx * scale,
        pose.contact.y - (tipRow + 1 - rows / 2) * size,
      );
    } else ctx.translate(x, y);
    for (let k = 0; k < zbuf.length; k++) {
      const z = zbuf[k];
      if (z === -999) continue;
      const row = Math.floor(k / cols);
      const seed = random[k],
        col = k % cols;
      const fade = pose.contact ? 0 : clamp((row / rows - 0.77) * 4.7);
      // Keep sky between characters; an intermittent diagonal wave changes
      // the glyphs themselves, without drawing a background or an outline.
      const light = shade[k];
      const sweep = Math.abs(row / rows + 0.23 * (col / cols - 0.5) - scan);
      if (
        (!pose.contact || row < tipRow - 1) &&
        seed < fade * 0.7 + (!palette ? 0.18 + 0.025 * light : 0.08) &&
        sweep > 0.035
      )
        continue;
      const burst = scatter * (0.25 + seed);
      const px = (col - cols / 2) * dx;
      const py = (row - rows / 2) * dy;
      let X = px + burst * (px + sin(k) * 86) + fade * sin(time * 1.7 + k) * 9;
      let Y = py + burst * (py + cos(k) * 86) + fade * seed * 20;
      let flare = false;
      if (attract) {
        const vx = attract[0] - X,
          vy = attract[1] - Y;
        const near = clamp(1 - (vx * vx + vy * vy) / 2304) * attract[2];
        const pull = near * near * (0.25 + seed * 0.46);
        X += vx * pull + vy * pull * 0.46;
        Y += vy * pull - vx * pull * 0.46;
        flare = near > 0.45 && seed > 0.52;
      }
      const lit =
        flare || sweep < 0.018 || (seed > 0.88 && sin(time * 4 + k) > 0.85);
      const tint = lit ? 6 : light;
      ctx.globalAlpha = (1 - 0.82 * fade) * (1 - 0.6 * scatter);
      const letter = palette
        ? glyph[k]
        : (k * 13 + Math.floor(time * (seed > 0.78 ? 5 : 1.2) + seed * 5)) %
          chars.length;
      ctx.drawImage(
        sheet,
        letter * 16,
        (palette * 7 + tint) * 22,
        16,
        22,
        X * scale,
        Y * scale,
        dx * scale * 1.12,
        size * 1.1,
      );
    }
    if (!palette) {
      // Loose streams flow out of the fingertips, following the projected pose.
      for (let col = 0; col < cols; col++) {
        const top = columnTop[col];
        if (top > rows * 0.42 || col % 3 !== 0) continue;
        const phase = (time * 0.7 + random[col]) % 1;
        for (let j = 0; j < 4; j++) {
          const distance = phase + j;
          ctx.globalAlpha = (1 - distance / 4) * 0.67 * (1 - scatter);
          ctx.drawImage(
            sheet,
            ((col + j + Math.floor(time * 3)) % 10) * 16,
            44,
            16,
            22,
            (col - cols / 2) * dx * scale + sin(time + col) * distance,
            (top - rows / 2 - distance - 1) * size,
            dx * scale,
            size,
          );
        }
      }
    }
    ctx.restore();
  };
}
