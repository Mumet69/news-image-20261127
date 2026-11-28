// THE WORLD — Friday 27 November 2026. A newspaper front page drawn from scratch.
// Node 22 stdlib only. Writes one 1024x1024 PNG to $MAKEFUN_OUTPUT_DIR/entry.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024;
const PAPER = [247, 240, 220], INK = [22, 22, 22], RED = [176, 30, 30];
const GREY = [96, 90, 74], BLUE = [52, 84, 130], ORANGE = [224, 110, 24], GOLD = [232, 176, 48];
const img = Buffer.alloc(W * H * 3);
function px(x: number, y: number, c: number[]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: number[]) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function rule(x: number, y: number, w: number, h: number, c: number[]) { rect(x, y, w, h, c); }
function disc(cx: number, cy: number, r: number, c: number[]) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++)
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, c);
}
function line(x0: number, y0: number, x1: number, y1: number, t: number, c: number[]) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= n; s++) {
    const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
    rect(x - (t >> 1), y - (t >> 1), t, t, c);
  }
}
// 5x7 bitmap font, one row per number (bit 4 = left column). Uppercase + digits + punctuation.
const F: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14], "2": [14, 17, 1, 6, 8, 16, 31],
  "3": [31, 2, 4, 2, 1, 17, 14], "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [14, 16, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8], "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 1, 14],
  " ": [0, 0, 0, 0, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12], ",": [0, 0, 0, 0, 12, 4, 8],
  ":": [0, 12, 12, 0, 12, 12, 0], ";": [0, 12, 12, 0, 12, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 2, 4, 0, 4], "'": [4, 4, 8, 0, 0, 0, 0], '"': [10, 10, 10, 0, 0, 0, 0],
  "-": [0, 0, 0, 14, 0, 0, 0], "(": [2, 4, 8, 8, 8, 4, 2], ")": [8, 4, 2, 2, 2, 4, 8],
  "%": [25, 25, 2, 4, 8, 19, 19], "&": [12, 18, 20, 8, 21, 18, 13], "/": [1, 1, 2, 4, 8, 16, 16],
  "+": [0, 4, 4, 14, 4, 4, 0], "=": [0, 0, 31, 0, 31, 0, 0], "$": [4, 15, 20, 14, 5, 30, 4],
};
function text(s: string, x: number, y: number, sc: number, c: number[]) {
  s = s.toUpperCase();
  for (let k = 0; k < s.length; k++) {
    const g = F[s[k]] || F[" "];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (g[r] & (16 >> col)) rect(x + k * 6 * sc + col * sc, y + r * sc, sc, sc, c);
  }
}
function tw(s: string, sc: number) { return s.length * 6 * sc - sc; }
function ctext(s: string, y: number, sc: number, c: number[]) { text(s, Math.round((W - tw(s, sc)) / 2), y, sc, c); }
function wrap(s: string, maxW: number, sc: number): string[] {
  const maxCh = Math.max(1, Math.floor((maxW + sc) / (6 * sc)));
  const words = s.split(" "), lines: string[] = []; let cur = "";
  for (const w of words) {
    if (!cur) { cur = w; continue; }
    if (cur.length + 1 + w.length <= maxCh) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function para(s: string, x: number, y: number, maxW: number, sc: number, c: number[], lh: number): number {
  const lines = wrap(s, maxW, sc);
  lines.forEach((l, i) => text(l, x, y + i * lh, sc, c));
  return y + lines.length * lh;
}
// ---- paper ----
rect(0, 0, W, H, PAPER);
rule(36, 14, 952, 3, INK);
// ---- masthead ----
ctext("THE WORLD", 26, 11, INK);
rule(36, 116, 952, 5, RED);
rule(36, 126, 952, 2, INK);
ctext("FRIDAY 27 NOVEMBER 2026", 140, 3, INK);
ctext("THE DAY IN WORLD NEWS", 166, 2, GREY);
rule(36, 192, 952, 2, INK);
// ---- lead story ----
text("LEAD STORY", 36, 204, 2, RED);
text("DRONE STRIKE ON KUWAIT", 36, 228, 5, INK);
text("KILLS TWO ITALIAN WORKERS", 36, 268, 5, INK);
text("IRAN DENIES RESPONSIBILITY AS THE WORLD CONDEMNS THE ATTACK", 36, 312, 2, INK);
// ---- lead picture: skyline, drone, explosion ----
const PY = 340, PH = 180;
rect(36, PY, 952, PH, [214, 226, 232]);
disc(880, 380, 26, GOLD); // low sun
const sky = [[36, 150], [130, 110], [210, 160], [300, 100], [380, 140], [470, 105], [560, 155], [650, 115], [740, 150], [830, 120], [920, 150]];
for (let i = 0; i < sky.length; i++) {
  const [bx, bh] = sky[i];
  rect(bx, PY + PH - bh, 78, bh, [38, 44, 58]);
  for (let wy = PY + PH - bh + 12; wy < PY + PH - 10; wy += 18)
    for (let wx = bx + 10; wx < bx + 68; wx += 18) rect(wx, wy, 6, 8, GOLD);
}
rect(36, PY + PH - 8, 952, 8, INK);
// drone over the skyline
const DX = 500, DY = 392;
rect(DX - 22, DY - 5, 44, 10, INK);
rect(DX - 34, DY - 12, 68, 4, INK);
disc(DX - 36, DY - 12, 7, INK); disc(DX + 36, DY - 12, 7, INK);
line(DX, DY + 5, DX - 12, DY + 18, 3, INK); line(DX, DY + 5, DX + 12, DY + 18, 3, INK);
// explosion burst above a tower
const EX = 700, EY = 430;
for (let a = 0; a < 12; a++) {
  const t = a * Math.PI / 6, r1 = 18, r2 = 44 + (a % 2) * 14;
  line(Math.round(EX + Math.cos(t) * r1), Math.round(EY + Math.sin(t) * r1),
    Math.round(EX + Math.cos(t) * r2), Math.round(EY + Math.sin(t) * r2), 5, ORANGE);
}
disc(EX, EY, 26, ORANGE); disc(EX, EY, 16, GOLD); disc(EX, EY, 8, RED);
disc(660, 400, 12, GREY); disc(676, 388, 9, GREY); disc(646, 388, 8, GREY);
text("KUWAIT CITY", 48, PY + 10, 2, INK);
rule(36, 536, 952, 3, INK);
// ---- row 2: Gaza | Netanyahu trial ----
text("GAZA", 36, 552, 2, RED);
text("HAMAS WEIGHS REPLY", 36, 576, 3, INK);
text("AFTER ISRAEL KILLS 10", 36, 600, 3, INK);
para("ISRAELI DRONE STRIKE KILLS THREE IN GAZA CITY. KUSHNER URGES ISRAEL TO DROP ITS PERMANENT WAR MINDSET.", 36, 630, 452, 2, INK, 20);
rule(508, 552, 2, 148, GREY);
text("ISRAEL", 528, 552, 2, RED);
text("JUDGES ADVISE DROPPING", 528, 576, 3, INK);
text("KEY NETANYAHU CHARGES", 528, 600, 3, INK);
para("NETANYAHU SAYS THE CORRUPTION TRIAL HAS COLLAPSED AFTER JUDGES ADVISE DISMISSAL OF KEY CHARGES.", 528, 630, 452, 2, INK, 20);
rule(36, 716, 952, 3, INK);
// ---- row 3: Ukraine | North Korea ----
text("UKRAINE", 36, 732, 2, RED);
text("TRUMP PRESSES PUTIN", 36, 756, 3, INK);
text("TO END AGGRESSION", 36, 780, 3, INK);
para("US APPROVES $621.9M F-16 SUPPORT FOR UKRAINE, PAID BY EUROPE. NATO CHIEF RUTTE URGES RUSSIA NOT TO ESCALATE.", 36, 810, 452, 2, INK, 20);
rule(508, 732, 2, 148, GREY);
text("NORTH KOREA", 528, 732, 2, RED);
text("KIM VOWS NUCLEAR", 528, 756, 3, INK);
text("BUILD-UP TO GO ON", 528, 780, 3, INK);
para("KIM JONG UN VOWS UNCONTROLLABLE NUCLEAR ARMAMENT, IGNORING TRUMP'S OVERTURE.", 528, 810, 452, 2, INK, 20);
rule(36, 896, 952, 3, INK);
// ---- bottom strip: four short items ----
const items: [string, string][] = [
  ["UK MIGRATION", "NET MIGRATION FALLS TO LOWEST SINCE 1997"],
  ["BANGKOK FIRE", "REFINERY BLAZE INJURES SEVERAL, UNITS SHUT"],
  ["CHESS", "GUKESH - SINDAROV DRAW IN MARATHON GAME 3"],
  ["MARKETS", "STOCKS FALL ON TARIFFS. US GDP UP 4.3%"],
];
items.forEach(([k, s], i) => {
  const x = 36 + i * 244;
  text(k, x, 912, 2, RED);
  para(s, x, 938, 224, 2, INK, 18);
  if (i < 3) rule(x + 228, 912, 2, 84, GREY);
});
rule(36, 1004, 952, 2, INK);
// ---- PNG encode ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, cr]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) { raw[y * (1 + W * 3)] = 0; img.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3); }
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0)),
]);
const out = process.env.MAKEFUN_OUTPUT_DIR || "out";
mkdirSync(out, { recursive: true });
writeFileSync(out + "/entry.png", png);
console.log("wrote", out + "/entry.png", png.length, "bytes");
