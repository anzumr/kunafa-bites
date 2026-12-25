// Draws the truck's mural at any moment. Everything is a function of a "state"; opening/timeline.ts decides the state.
import { C, rng, sample } from '../art/lib.js';
import * as T from '../art/things.js';
import { STONES } from '../art/stones.js';
import { art, clamp, lerp, P, picture, put, TAU, tiled } from './base.js';
import { kunafa } from './kunafa.js';

/* ---------- framing ---------- */
/**
 * Where the finished mural sits on any screen. `foot` is the height in pixels of the hill with the buttons, which covers the bottom:
 * the mural is composed in what is left above it, and the picture simply carries on behind the hill.
 */
export function layout({ w: W, h: H, foot = 0 }) {
  const free = Math.max(H - foot, 160), aspect = W / free;
  const a = clamp((aspect - .46) / (1.78 - .46)), tall = aspect < 1.15, wide = clamp((aspect - 1.8) / 1.2); // wide: extra room on the left for the name
  const w = Math.max(lerp(800, 2400, a), aspect > 1.78 ? lerp(1348, 1100, wide) * aspect : 0), bottom = lerp(1322, 1350, a);
  const cx = tall ? lerp(1470, 1330, clamp(a / .52)) : lerp(lerp(1330, 1200, clamp((a - .52) / .48)), 1000, wide);
  const unit = w / W;
  return { a, tall, free, aspect: W / H, art: aspect, home: { cx, cy: bottom + foot * unit - H * unit / 2, w }, ...grove(a),
    sky: { x: lerp(1640, 1720, a), k: lerp(.74, 1.06, a) }, steam: tall ? STEAM_TALL : STEAM_WIDE };
}
// where the dome and its two trees stand, by how wide the picture is: beside each other, never on top of each other
const NARROW = [[0, 1234, .72, 840, 1010], [.15, 1200, .78, 812, 976], [.38, 1130, .86, 770, 906]], ROOMY = [[.38, 905, .92, 1088, 1180], [.52, 745, 1.08, 1000, 1120], [.7, 650, 1.21, 940, 1070], [1, 520, 1.42, 900, 1040]];
function grove(a) {
  const t = a < .38 ? NARROW : ROOMY, i = Math.max(1, t.findIndex(r => r[0] >= a)), u = (a - t[i - 1][0]) / (t[i][0] - t[i - 1][0]), [, x, k, treeA, treeB] = t[i].map((v, q) => lerp(t[i - 1][q], v, u));
  return { dome: { x, y: lerp(884, 912, a), k }, trees: [treeA, treeB] };
}
const STEAM_WIDE = [[1478, 968, 5], [1470, 905, 12], [1452, 840, 18], [1462, 770, 22], [1510, 700, 28], [1590, 642, 40], [1602, 575, 54], [1510, 520, 58], [1425, 455, 62], [1480, 385, 74], [1640, 325, 88], [1700, 240, 100], [1610, 160, 110], [1500, 80, 126], [1545, -45, 130], [1640, -150, 118], [1668, -270, 98], [1600, -380, 76]];
const STEAM_TALL = [[1478, 968, 5], [1470, 905, 12], [1452, 840, 18], [1462, 770, 22], [1516, 712, 28], [1590, 660, 40], [1590, 596, 50], [1490, 556, 54], [1392, 506, 60], [1420, 424, 68], [1560, 396, 74], [1690, 424, 78], [1810, 392, 84], [1900, 300, 92], [2040, 250, 96], [2240, 262, 100], [2500, 210, 100]];

/* ---------- pictures ---------- */
let loading;
/** Makes every picture the mural needs. Safe to call more than once. */
export const load = (q = 2) => loading ??= make(q);
async function make(q) {
  const jobs = {
    dome: [T.dome(), [-215, -290, 435, 295], 1.42 * q], cart: [T.cart(), [-236, -358, 472, 366], q], cartNear: [T.cart(), [-112, -232, 236, 128], q > 2 ? 9 : 7],
    treeA: [T.tree(4, 150, 130, 50), [-100, -200, 200, 204], q], treeB: [T.tree(9, 200, 170, 56), [-125, -250, 250, 254], q], elder: [T.elder(), [-160, -490, 320, 494], 1.12 * Math.min(q, 2)],
    poppyA: [T.poppies(3, 560, 110, 26), [-24, -30, 610, 190], Math.min(q, 2)], poppyB: [T.poppies(8, 300, 50, 12), [-24, -30, 350, 130], Math.min(q, 2)],
    skyline: [T.skyline(5, 640), [-20, -380, 700, 380], Math.min(q, 2)],
    ...Object.fromEntries(Object.keys(T.legs).map(k => ['who_' + k, [T.people[k](), [-56, -210, 112, 206], 1.15 * Math.min(q, 2.4)]])),
  };
  await Promise.all(Object.entries(jobs).map(async ([n, j]) => { art[n] = await picture(...j); }));
  const tile = (c, w) => picture(`<g fill="none" stroke="${c}" stroke-width="${w}">${T.arabesque()}</g>`, [0, 0, 240, 240], 2);
  [art.tileDay, art.tileNight, art.tileLand] = await Promise.all([tile('#5fd6f6', 3), tile('#3847cf', 3), tile(C.orangeDeep, 3.4)]);
}

/* ---------- flat shapes ---------- */
const LAND = P('M-1200,960C-600,930 -200,966 0,944C160,908 330,900 560,904C820,908 1010,930 1200,948L3800,962V1800H-1200Z');
const S = {
  haze: P('M-1200,600L-700,500L-300,590L0,560L520,470L760,560L1180,500L1530,610L1900,520L2400,580L3800,480V980H-1200Z'),
  cloudA: P('M60,210L360,120L300,190L560,150L420,250L640,240L300,330L380,262L120,300L210,232Z'), cloudB: P('M840,560L1100,500L1040,556L1260,540L1010,620L1070,574Z'), cloudC: P('M1120,-250L1420,-330L1350,-270L1640,-290L1380,-190L1440,-240Z'),
  far: P('M-1200,900C-700,850 -300,920 0,880C300,850 700,868 1100,880C1300,850 1500,846 1720,900H3800V1000H-1200Z'),
  hill: P('M1130,1000C1180,900 1290,868 1420,872C1560,866 1680,890 1760,960L1700,1040H1180Z'), rise: P('M620,1106C700,1030 830,1014 930,1034C1010,1050 1080,1054 1150,1040C1110,1090 1020,1120 900,1128C780,1140 680,1136 620,1106Z'),
  walk: P('M1560,1062C1700,1010 1980,960 2400,948L3800,900V1800H1500C1590,1300 1560,1180 1560,1062Z'),
  park: P('M1960,1016C2010,960 2060,1000 2086,960C2120,930 2160,980 2190,952C2230,930 2270,970 2300,950L2400,940L3800,900V1120L2270,1160C2150,1130 2030,1080 1960,1016Z'), park2: P('M2100,1062C2200,1030 2300,1010 2400,1000L3800,960V1120L2270,1160C2200,1130 2150,1100 2100,1062Z'),
  road: P('M1520,1130C1760,1120 2010,1190 2210,1350C2320,1440 2400,1600 2420,1800H1640C1680,1500 1650,1240 1520,1130Z'),
  lane: P('M1660,1158L1748,1182L1760,1202L1668,1174ZM1812,1206L1896,1246L1902,1272L1816,1228ZM1950,1282L2040,1350L2036,1380L1948,1308ZM2086,1400L2150,1500L2130,1520L2074,1430Z'),
  frontA: P('M-1200,1180C-700,1080 -300,1150 0,1130C180,1056 420,1070 560,1120C720,1180 800,1270 830,1350C860,1500 870,1650 880,1800H-1200Z'), frontB: P('M-1200,1290C-600,1180 -200,1260 0,1220C160,1160 360,1176 500,1250C580,1292 660,1350 690,1420C730,1540 740,1680 740,1800H-1200Z'),
  frontC: P('M1120,1470C1180,1290 1370,1214 1520,1262C1620,1292 1680,1370 1690,1470C1700,1600 1700,1700 1700,1800H1080C1080,1650 1090,1550 1120,1470Z'),
  stones: P(STONES), inside: P('M1372,852H1628V998H1372Z'),
};
const STARS = (() => { const r = rng(21), o = []; for (let i = 0; i < 110; i++) o.push([1560 + r() * 1500, -300 + r() * 1080, 1.4 + r() * 2.4, r() * 6]); return o; })();

/* ---------- steam and the night behind it ---------- */
export function steamShape(L, clock, grow) {
  const live = L.steam.map(([X, Y, w], i) => [X + Math.sin(clock * .9 + i * .8) * Math.min(9, i * 1.1) + (i > 0 && i < 5 ? Math.sin(clock * 1.9 - i * 1.7) * 4.5 : 0), Y, w]), s = sample(live, 11);
  const n = Math.max(2, Math.round(grow * (s.length - 1))), A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const [X, Y, w0] = s[i], a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const tip = grow < .995 ? Math.sqrt(1 - (1 - Math.min(1, (n - i) / Math.min(30, n * .7))) ** 2) : 1, w = w0 * tip * Math.min(1, .5 + grow * 3) / 2;
    A.push([X + dy / l * w, Y - dx / l * w]); B.push([X - dy / l * w, Y + dx / l * w]);
  }
  const p = new Path2D(); A.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); B.reverse().forEach(q => p.lineTo(...q)); p.closePath();
  return { p, mid: s };
}
// night slides in from the right, behind the steam
function nightShape(mid, amount) {
  const p = new Path2D(), d = (1 - amount) * 1500, far = 3600;
  mid.forEach((q, i) => i ? p.lineTo(q[0] + d, q[1]) : p.moveTo(q[0] + d, q[1]));
  p.lineTo(far, mid.at(-1)[1]); p.lineTo(far, 980); p.lineTo(mid[0][0] + d, 980); p.closePath(); return p;
}

/* ---------- people ---------- */
export const CROWD = [ // who, final x, y, size, facing, distance they walk
  ['thobe', 1010, 1258, 1.22, 1, 300], ['turban', 1138, 1196, 1.04, 1, 330], ['hijabRed', 1262, 1172, .93, 1, 290], ['abaya', 1326, 1130, .82, 1, 250], ['shirtRed', 1392, 1190, .93, 1, 240],
  ['gold', 1652, 1190, .95, -1, 260], ['shirtGreen', 1722, 1146, .88, -1, 300], ['shirtCream', 1806, 1176, .93, -1, 330], ['hijabGreen', 1884, 1236, 1.08, -1, 360],
];
function person(x, who, X, Y, k, dir, phase, amp) {
  const L = T.legs[who], run = L.run ? 1.9 : 1, s = Math.sin(phase), bob = Math.abs(Math.cos(phase)) * (L.run ? 9 : 3.4) * amp;
  x.save(); x.translate(X, Y); x.scale(k * dir, k); x.lineCap = 'round'; x.lineJoin = 'round';
  for (const [side, c] of [[-1, L.back], [1, L.leg]]) {
    const q = Math.sin(phase + (side > 0 ? 0 : Math.PI)), lift = Math.max(0, Math.cos(phase + (side > 0 ? 0 : Math.PI))) * (L.run ? 24 : 9) * amp;
    const fx = side * (L.leg ? 9 : 8) * (1 - amp) + q * L.step * amp * run * .8, fy = -4 - lift, hx = side * 5, hy = L.hip - bob;
    if (L.leg) { x.strokeStyle = c; x.lineWidth = L.w; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo((hx + fx) / 2 + (L.run ? 16 : 5) * amp, (hy + fy) / 2, fx, fy - 5); x.stroke(); }
    x.save(); x.translate(fx, fy); x.rotate(-q * .35 * amp); x.fillStyle = L.shoe; x.beginPath(); x.moveTo(-6, -4); x.lineTo(5, -4); x.quadraticCurveTo(14, -3, 15, 3.5); x.lineTo(-6, 3.5); x.fill(); x.restore();
  }
  x.translate(0, -bob); x.rotate((L.run ? .1 : .012) * amp + s * .022 * amp); put(x, art['who_' + who], 0, 0); x.restore();
}

/* ---------- the mural ---------- */
function flag(x, X, Y, k, clock) {
  x.save(); x.translate(X, Y); x.scale(k, k); x.fillStyle = '#e9eef5'; x.fillRect(-2.5, -152, 5, 154);
  const wy = u => Math.sin(clock * 3.2 - u * .062) * u * .075, strip = (a, b, c, u1 = 92) => { x.fillStyle = c; x.beginPath(); for (let u = 0; u <= u1; u += 6) x.lineTo(2 + u, a + wy(u)); for (let u = u1 - u1 % 6; u >= 0; u -= 6) x.lineTo(2 + u, b + wy(u)); x.fill(); };
  strip(-150, -131, '#14100f'); strip(-132, -113, C.white); strip(-114, -95, '#2f8f3e');
  x.fillStyle = C.red; x.beginPath(); x.moveTo(2, -150); x.lineTo(36, -122.5 + wy(36)); x.lineTo(2, -95); x.fill(); x.restore();
}
export function mural(x, V, L, s) {
  let st; const { clock } = s, close = V.x > 1374 && V.x + V.w < 1626 && V.y > 862 && V.y + V.h < 1082, fill = (p, c, a = 1) => { if (close && p !== st?.p && p !== S.inside) return; x.globalAlpha = a; x.fillStyle = c; x.fill(p); x.globalAlpha = 1; };
  const rect = () => { x.beginPath(); x.rect(V.x, V.y, V.w, V.h); };
  // day
  rect(); x.fillStyle = C.sky; x.fill(); fill(S.haze, C.skyDeep, .55);
  x.save(); x.translate((V.x + V.w / 2 - L.home.cx) * .35, 0); fill(S.cloudA, C.skyPale, .7); fill(S.cloudB, C.skyPale, .6); if (L.tall) fill(S.cloudC, C.skyPale, .6); x.restore();
  if (!close) { rect(); tiled(x, 'tileDay', null, 1); }
  // night
  st = steamShape(L, clock, s.steam);
  if (s.night > 0 && !close) {
    const n = nightShape(st.mid, s.night); fill(n, C.indigo); tiled(x, 'tileNight', n, 1);
    x.save(); x.clip(n); x.fillStyle = '#fff8d6'; for (const [X, Y, r, p] of STARS) { x.globalAlpha = .55 + .45 * Math.sin(clock * 1.7 + p); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
    put(x, art.skyline, L.sky.x, 932 + (1 - s.city) * 420, L.sky.k); put(x, art.skyline, L.sky.x + 660 * L.sky.k, 932 + (1 - s.city) * 420, L.sky.k * .8); x.restore();
  }
  // Palestine
  fill(S.far, C.green);
  const D = s.dome ?? L.dome, dx = D.x;
  flag(x, dx - 200 * D.k, D.y + 14, D.k * .96, clock); put(x, art.dome, dx, D.y, D.k);
  fill(LAND, C.orange); if (!close) tiled(x, 'tileLand', LAND, 1.15);
  x.save(); x.beginPath(); x.rect(dx - 230 * D.k, D.y - 22 * D.k, 460 * D.k, 30 * D.k); x.clip(); put(x, art.dome, dx, D.y + 4, D.k); x.restore();
  put(x, art.treeA, L.trees[0], 954, 1.05); put(x, art.treeB, L.trees[1], 972, 1.05);
  fill(S.hill, C.oliveDeep); fill(S.rise, C.olive);
  // New York
  fill(S.walk, C.walk); fill(S.park, C.olive); fill(S.park2, C.oliveDeep); fill(S.road, C.road); fill(S.lane, '#f7b21b'); fill(S.stones, C.stone);
  // cart
  if (s.steam > .01) fill(st.p, C.smoke);
  const cx = 1500, cy = 1120; put(x, art.cart, cx, cy, 1);
  const near = V.w < 1000; if (near) put(x, art.cartNear, cx, cy, 1);
  if (s.glow > 0) { x.globalAlpha = s.glow * .3; x.fillStyle = '#ffb84a'; x.fill(S.inside); x.globalAlpha = 1; for (let i = 0; i < 9; i++) { const X = 1384 + i * 29, Y = 872 + Math.sin(i / 8 * Math.PI) * 9; x.fillStyle = '#ffe9a0'; x.globalAlpha = s.glow * .35; x.beginPath(); x.arc(X, Y, 8, 0, TAU); x.fill(); x.globalAlpha = s.glow; x.beginPath(); x.arc(X, Y, 3.6, 0, TAU); x.fill(); x.globalAlpha = 1; } }
  if (s.steam > .01) { x.save(); x.clip(S.inside); fill(st.p, C.smoke, .92); x.restore(); }
  x.save(); x.translate(1478, 981); x.scale(.17, .17);
  const [sx, sy] = kunafa(x, s.lift, clock); x.restore();
  { // the vendor's arm and spatula
    const hx = 1478 + (sx + 66) * .17, hy = 981 + (sy + 6) * .17, on = clamp(s.lift * 12), ax = lerp(1546, hx + 13, on), ay = lerp(984, hy + 1, on);
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (on > 0) { x.globalAlpha = on; x.strokeStyle = '#8d97a4'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(hx - 4, hy + 2); x.lineTo(ax + 6, ay - 1); x.stroke(); x.globalAlpha = 1; }
    x.strokeStyle = C.creamShade; x.lineWidth = 15; x.beginPath(); x.moveTo(1552, 944); x.quadraticCurveTo(lerp(1546, 1540, on), lerp(968, Math.max(966, ay + 8), on), ax + 6, ay); x.stroke();
    x.strokeStyle = C.cream; x.lineWidth = 12.5; x.stroke(); x.fillStyle = '#c98754'; x.beginPath(); x.arc(ax + 1, ay, 5.8, 0, TAU); x.fill();
  }
  // everyone, back to front
  const all = CROWD.map(([who, X, Y, k, dir, d], i) => { const q = s.walk(i), left = d * s.far * (1 - q.p), o = X - L.home.cx, edge = L.home.w / 2; if (Math.abs(Math.abs(o) - edge) < 62 * k) X = L.home.cx + Math.sign(o) * (edge + 72 * k); return [who, X - dir * left, Y, k, dir, left / 21 / k, q.v]; });
  if (s.kid) all.push(['kid', s.kid.x, s.kid.y, .92, 1, s.kid.x / 26, s.kid.v]);
  for (const q of all.sort((a, b) => a[2] - b[2])) person(x, ...q);
  // foreground
  fill(S.frontA, C.green); fill(S.frontB, C.oliveDeep); fill(S.frontC, C.olive);
  put(x, art.poppyA, 330, 1206); put(x, art.poppyB, 1250, 1300, L.tall ? .9 : 1);
  { const X = 214 - (1 - s.elder) * 720; if (X + 180 > V.x) { x.fillStyle = '#3052d0'; x.fillRect(X - 167.5, 1383, 335.5, 400); x.fillStyle = '#2340a6'; x.fillRect(X - 167.5, 1383, 69, 400); put(x, art.elder, X, 1384, 1.12); } }
}
