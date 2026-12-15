import {
  type Point,
  type Segment,
  type makeCloud,
} from "./particles";

const { sin, cos } = Math;

// A side-on precision grip. The envelope is centred at (-60, 0) in hand
// space. Pivot around the pinch, so the two contact pads stay on the seal plane.
function grip(
  draw: Segment,
  t: number,
  turn: number,
  tilt: number,
  spread: number,
  inset: number,
) {
  const rotate = ([x, y, z]: Point): Point => {
    const depth = z * cos(turn) - (x + 60) * sin(turn);
    return [
      (x + 60) * cos(turn) + z * sin(turn) - 60,
      y * cos(tilt) - depth * sin(tilt),
      depth * cos(tilt) + y * sin(tilt),
    ];
  };
  const joint: Segment = (a, b, r, d) => draw(rotate(a), rotate(b), r, d);
  // Wrist and metacarpals.
  joint([120, 14, -8], [63, 12, -6], 24, 19);
  joint([65, 12, -6], [35, 14, -5], 25, 19);
  joint([39, 13, -6], [16, 14, -7], 30, 16);
  joint([40, 25, 0], [9, 34, 0], 18, 15);
  // Index finger arches over the envelope.
  const tip = -60 + inset;
  const arch = 49 + spread * 8;
  joint([10, 37, 1], [-20, arch, 2], 10);
  joint([-20, arch, 2], [tip + 14, arch - 4, 3], 8.8);
  joint([tip + 14, arch - 4, 3], [tip, 24 + spread * 14, 0], 7.8);
  // Fold the remaining fingers behind the thumb, with separate knuckles.
  for (let i = 0; i < 3; i++) {
    const curl = sin(t * 1.7 + i * 0.65) * 2 + spread * 7;
    const x = i * 16,
      z = -16 + i * 4;
    const knuckle: Point = [x - 14, 4 - i * 9, z];
    const bend: Point = [x - 19 - curl, -16 - i * 8, z + 6];
    joint([x + 4, 19 - i * 8, z], knuckle, 9 - i * 0.7);
    joint(knuckle, bend, 8 - i * 0.65);
    joint(bend, [x - 9 - curl, -25 - i * 8, z + 10], 7 - i * 0.55);
  }
  // Thumb opposes the index from the near side of the palm.
  joint([37, 5, 8], [14, -13, 16], 16, 12);
  joint([14, -13, 16], [tip + 24, -32 - spread * 7, 11], 11);
  joint([tip + 24, -32 - spread * 7, 11], [tip + 3, -26 - spread * 14, 1], 9);
}

type Frame = {
  x: number;
  y: number;
  scale: number;
  angle: number;
  turn: number;
  time: number;
};

export function drawGrip(
  ctx: CanvasRenderingContext2D,
  cloud: ReturnType<typeof makeCloud>,
  icon: HTMLImageElement | undefined,
  f: Frame,
) {
  const { x, y, scale, angle, turn, time } = f;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (const direction of [-1, 1]) {
    ctx.save();
    ctx.scale(direction, 1);
    cloud(
      {
        x: 60 * scale,
        y: 0,
        scale,
        roll: 0,
        yaw: 0,
        pitch: 0,
        palette: direction === 1 ? 2 : 1,
        scatter: 0,
        lateral: true,
      },
      time,
      (s) => grip(s, time, turn * direction, 0, 0, 19),
    );
    ctx.restore();
  }
  if (icon?.naturalWidth) {
    const size = 76 * scale;
    ctx.scale(cos(turn), 1);
    const glitch = sin(time * 2.3) > 0.955;
    ctx.shadowBlur = glitch ? 22 : 10;
    ctx.shadowColor = glitch ? "#ff164f" : "#05255788";
    ctx.shadowOffsetY = 3;
    ctx.drawImage(icon, -size / 2, -size / 2, size, size);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (glitch) {
      ctx.globalAlpha = 0.65;
      ctx.filter = "sepia(1) saturate(15) hue-rotate(312deg)";
      for (let i = 0; i < 3; i++) {
        const row = 0.26 + i * 0.14;
        ctx.drawImage(
          icon,
          0,
          row * icon.height,
          icon.width,
          icon.height * 0.09,
          -size * 0.5 + sin(time * 48 + i * 3) * size * 0.1,
          size * (row - 0.5),
          size,
          size * 0.09,
        );
      }
      ctx.filter = "none";
    }
  }
  ctx.restore();
}
