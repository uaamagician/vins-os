import { ease, tau } from "./particles";

// Both scenes follow the same beat: source, transmission, unexpected result.
export function caseSignal(c: CanvasRenderingContext2D, w: number, h: number, time: number, call: boolean) {
  const t = time % 5.6;
  const scale = Math.min(w / 364, h / 138);
  const alert = ease((t - 1.38) / .36) * ease((5.45 - t) / .6);
  const cyan = "#70edff", red = "#ff6581", ink = "#07162e";
  const accent = alert > .45 ? red : cyan;
  c.save();
  c.translate(w / 2, h / 2);
  c.scale(scale, scale);
  c.lineWidth = 1.6;
  c.lineJoin = c.lineCap = "round";
  function line(x: number, y: number, end: number, bottom: number, color = cyan) {
    c.strokeStyle = color;
    c.beginPath(); c.moveTo(x, y); c.lineTo(end, bottom); c.stroke();
  }
  function box(x: number, y: number, width: number, height: number, r: number, color = cyan) {
    c.fillStyle = ink;
    c.strokeStyle = color;
    c.beginPath(); c.roundRect(x, y, width, height, r); c.fill(); c.stroke();
  }
  function label(s: string, x: number, y: number, color = cyan, size = 12) {
    c.fillStyle = color;
    c.font = `bold ${size}px monospace`;
    c.textAlign = "center";
    c.fillText(s, x, y);
  }

  // A masked order slip or a training login. The scanner follows the data.
  c.save();
  c.translate(-110, -5);
  if (call) {
    c.rotate(-.09);
    box(-41, -44, 82, 94, 3);
    label("NORTHBAY", 0, -25);
    line(-32, -16, 32, -16);
    for (let i = 0; i < 3; i++) {
      line(-31, -6 + i * 9, -5 + 9 * (i % 2), -6 + i * 9, "#c1dfff");
      line(19, -6 + i * 9, 30, -6 + i * 9, "#c1dfff");
    }
    for (let i = 0; i < 22; i++) {
      c.lineWidth = i % 3 ? 1 : 2;
      line(-31 + i * 3, 24, -31 + i * 3, 39);
    }
  } else {
    box(-61, -37, 122, 78, 7);
    line(-61, -20, 61, -20);
    for (const x of [-50,-43,-36]) { c.fillStyle = cyan; c.fillRect(x,-30,3,3); }
    label("LOGIN", 0, -3);
    box(-46, 6, 92, 23, 3, "#427697");
    label("••••••••".slice(0, Math.floor(8 * ease(t / .85))), 0, 23, "#efffff", 15);
  }
  c.shadowBlur = 9; c.shadowColor = cyan;
  c.globalAlpha = .85 * Math.sin(Math.PI * ease(t / 1.32));
  const scan = -39 + 85 * ease(t / 1.32);
  line(-54, scan, 54, scan);
  c.restore();

  c.setLineDash([2, 6]);
  line(-44, 0, 68, 0, "#568bb7");
  c.setLineDash([]);
  for (let i = 0; i < 26; i++) {
    const p = (t - .55 - i * .037) / .93;
    if (p <= 0 || p >= 1) continue;
    const y = Math.sin(p * Math.PI) * Math.sin(i * 17) * 22;
    label("01#%"[i % 4], -50 + p * 128, y + 4, p < .55 ? cyan : red, 11);
  }
  if (call && alert > 0) {
    c.save();
    c.globalAlpha = alert;
    label("?", 12, -10, red, 18);
    c.restore();
  }
  c.translate(110, -4);
  c.save();
  c.globalAlpha = alert;
  for (let i = 0; i < 2; i++) {
    const p = (time * .86 + i * .5) % 1;
    c.globalAlpha = alert * (1 - p);
    c.strokeStyle = red;
    c.beginPath(); c.arc(0, 0, 39 + p * 42, 0, tau); c.stroke();
  }
  c.restore();
  c.shadowBlur = 7 * alert; c.shadowColor = red;
  if (call) {
    c.rotate(alert * Math.sin(t * 42) * .045 * Math.max(0, Math.sin(t * 5)));
    box(-33, -50, 66, 106, 10, accent);
    line(-8, -43, 8, -43, accent);
    label(alert > .45 ? "未知來電" : "待機中", 0, -17, accent);
    for (let i = -8; i <= 8; i++) {
      const a = 1 + alert * (12 + 10 * Math.sin(i * 4 + t * 7)) * (1 - Math.abs(i) / 9);
      line(i * 3, 7 - a, i * 3, 7 + a, accent);
    }
    for (const x of [-14, 14]) {
      c.fillStyle = x < 0 ? red : cyan;
      c.beginPath(); c.arc(x, 38, 6, 0, tau); c.fill();
    }
  } else {
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(-17, 0); c.lineTo(-17,-21);
    c.arc(0,-21,17,Math.PI,tau); c.lineTo(17,-19 * alert); c.strokeStyle = accent; c.stroke();
    c.lineWidth = 2;
    box(-28,-6,56,36,6,accent);
    line(0, 8, 0, 16, accent);
    label(alert > .45 ? "登入成功" : "拒絕登入", 0, 51, accent, 14);
  }
  c.restore();
}
