// Draws the truck mural at any moment. Everything here is a function of a "state" object; openings.js decides the state.
import { C, rng, sample, f, spline } from './art/lib.js';
import * as T from './art/things.js';
import { STONES } from './art/stones.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2, P = d => new Path2D(d);

/* ---------- framing: where the finished mural sits on any screen shape ---------- */
export function layout(aspect) {
  const a = clamp((aspect - .46) / (1.78 - .46)), tall = aspect < 1.15, wide = clamp((aspect - 1.8) / 1.2); // wide: extra room on the left for the name
 
  const w = Math.max(lerp(800, 2400, a), aspect > 1.78 ? lerp(1348, 1100, wide) * aspect : 0), h = w / aspect, bottom = lerp(1322, 1350, a);
  const cx = tall ? lerp(1470, 1330, clamp(a / .52)) : lerp(lerp(1330, 1200, clamp((a - .52) / .48)), 1000, wide);
  const left = cx - w / 2;
  return { a, tall, aspect, home: { cx, cy: bottom - h / 2, w }, dome: { x: wide ? 520 : left + lerp(.205, .2167, a) * w, y: lerp(884, 912, a), k: lerp(.72, 1.42, a) },
    sky: { x: lerp(1640, 1720, a), k: lerp(.74, 1.06, a) }, steam: tall ? STEAM_TALL : STEAM_WIDE };
}
const STEAM_WIDE = [[1478, 968, 5], [1470, 905, 12], [1452, 840, 18], [1462, 770, 22], [1510, 700, 28], [1590, 642, 40], [1602, 575, 54], [1510, 520, 58], [1425, 455, 62], [1480, 385, 74], [1640, 325, 88], [1700, 240, 100], [1610, 160, 110], [1500, 80, 126], [1545, -45, 130], [1640, -150, 118], [1668, -270, 98], [1600, -380, 76]];
const STEAM_TALL = [[1478, 968, 5], [1470, 905, 12], [1452, 840, 18], [1462, 770, 22], [1516, 712, 28], [1590, 660, 40], [1590, 596, 50], [1490, 556, 54], [1392, 506, 60], [1420, 424, 68], [1560, 396, 74], [1690, 424, 78], [1810, 392, 84], [1900, 300, 92], [2040, 250, 96], [2240, 262, 100], [2500, 210, 100]];

/* ---------- pictures made once from the SVG art ---------- */
async function picture(svg, [x, y, w, h], scale) {
  const im = new Image();
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * scale)}" height="${Math.ceil(h * scale)}" viewBox="${x} ${y} ${w} ${h}">${svg}</svg>`);
  await im.decode();
  const c = document.createElement('canvas'); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale); c.getContext('2d').drawImage(im, 0, 0);
  return { c, x, y, w, h };
}
const art = {};
export async function load(q, onStep = () => {}) {
  const jobs = {
    dome: [T.dome(), [-215, -290, 435, 295], 1.42 * q], cart: [T.cart(), [-236, -358, 472, 366], q], cartNear: [T.cart(), [-112, -232, 236, 128], q > 2 ? 9 : 7],
    treeA: [T.tree(4, 150, 130, 50), [-100, -200, 200, 204], q], treeB: [T.tree(9, 200, 170, 56), [-125, -250, 250, 254], q], elder: [T.elder(), [-160, -490, 320, 494], 1.12 * Math.min(q, 2)],
    poppyA: [T.poppies(3, 560, 110, 26), [-24, -30, 610, 190], Math.min(q, 2)], poppyB: [T.poppies(8, 300, 50, 12), [-24, -30, 350, 130], Math.min(q, 2)],
    skyline: [T.skyline(5, 640), [-20, -380, 700, 380], Math.min(q, 2)], cab: [T.cab(), [-745, -30, 790, 1510], q > 2 ? 1 : .7], tyre: [T.tyre(170), [-172, -172, 344, 344], q > 2 ? 1 : .7], plates: [T.plates(), [0, -20, 520, 410], q > 2 ? 1 : .7],
    ...Object.fromEntries(Object.keys(T.legs).map(k => ['who_' + k, [T.people[k](), [-56, -210, 112, 206], 1.15 * Math.min(q, 2.4)]])),
  };
  const names = Object.keys(jobs); let done = 0;
  await Promise.all(names.map(async n => { art[n] = await picture(...jobs[n]); onStep(++done / (names.length + 1)); }));
  const tile = (c, w) => picture(`<g fill="none" stroke="${c}" stroke-width="${w}">${T.arabesque()}</g>`, [0, 0, 240, 240], 2);
  [art.tileDay, art.tileNight, art.tileLand] = await Promise.all([tile('#5fd6f6', 3), tile('#3847cf', 3), tile(C.orangeDeep, 3.4)]);
}
const put = (x, s, X, Y, k = 1) => x.drawImage(s.c, X + s.x * k, Y + s.y * k, s.w * k, s.h * k);
function tiled(x, name, shape, k, dx = 0) {
  const s = art[name], p = s.pat ??= x.createPattern(s.c, 'repeat');
  p.setTransform(new DOMMatrix([k / 2, 0, 0, k / 2, dx, 0])); x.fillStyle = p; shape ? x.fill(shape) : x.fill();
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
function steamShape(L, clock, grow) {
  const live = L.steam.map(([X, Y, w], i) => [X + Math.sin(clock * .9 + i * .8) * Math.min(9, i * 1.1) + (i > 0 && i < 5 ? Math.sin(clock * 1.9 - i * 1.7) * 4.5 : 0), Y, w]), s = sample(live, 11);
  const n = Math.max(2, Math.round(grow * (s.length - 1))), A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const [X, Y, w0] = s[i], a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const tip = grow < .995 ? Math.sqrt(1 - (1 - Math.min(1, (n - i) / Math.min(30, n * .7))) ** 2) : 1, w = w0 * tip * Math.min(1, .5 + grow * 3) / 2;
    A.push([X + dy / l * w, Y - dx / l * w]); B.push([X - dy / l * w, Y + dx / l * w]);
  }
  const p = new Path2D(); A.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); B.reverse().forEach(q => p.lineTo(...q)); p.closePath();
  return { p, mid: s, tip: s[n] };
}
function nightShape(mid, amount, side) {
  const p = new Path2D(), d = side === 'curtain' ? (1 - amount) * 1500 : 0, far = 3600; // a curtain slides in from the right
  mid.forEach((q, i) => i ? p.lineTo(q[0] + d, q[1]) : p.moveTo(q[0] + d, q[1]));
  p.lineTo(far, mid.at(-1)[1]); p.lineTo(far, 980); p.lineTo(mid[0][0] + d, 980); p.closePath(); return p;
}
const flood = (amount, clock) => { const p = new Path2D(), r = amount * 2600; for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, m = r * (1 + .06 * Math.sin(a * 9 + clock)); p.lineTo(1500 + Math.cos(a) * m, 960 + Math.sin(a) * m); } return p; };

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

/* ---------- the kunafa: drawn live so a slice can lift ---------- */
const K = (() => {
  const r = rng(7); let hair = '', nuts = [];
  for (let i = 0; i < 230; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .97, X = Math.cos(a) * 246 * q, Y = Math.sin(a) * 88 * q; hair += `M${f(X)},${f(Y)}q${f((r() - .5) * 26)},${f((r() - .5) * 14)} ${f((r() - .5) * 46)},${f((r() - .5) * 16)}`; }
  for (let i = 0; i < 80; i++) { const a = r() * TAU, q = Math.sqrt(r()); nuts.push([-56 + Math.cos(a) * 76 * q, -4 + Math.sin(a) * 25 * q, 4 + r() * 5, 3 + r() * 3, r() * 3, ['#8fbf3a', '#6d9a2c', '#a9d154', '#55801f'][i % 4]]); }
  const rim = (a, b) => { const o = []; for (let i = 0; i <= 12; i++) { const t = lerp(a, b, i / 12); o.push([252 * Math.cos(t), 92 * Math.sin(t)]); } return o; };
  const arc = rim(-.36, 1.02), P0 = [26, -4], top = P(`M${P0}L${arc.map(q => q.map(f)).join('L')}Z`), side = (h0, h1) => P(`M${arc.map(q => `${f(q[0])},${f(q[1] + h0)}`).join('L')}L${[...arc].reverse().map(q => `${f(q[0])},${f(q[1] + h1)}`).join('L')}Z`);
  return { hair: P(hair), nuts, arc, P0, top, crust: side(0, 16), cheese: side(14, 36), base: side(34, 44) };
})();
let pan, top;
const still = (X, Y, w, h, paint) => { const k = 2.4, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const q = c.getContext('2d'); q.scale(k, k); q.translate(-X, -Y); paint(q); return { c, x: X, y: Y, w, h }; };
function paintPan(x) {
  const e = (X, Y, a, b, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, a, b, 0, 0, TAU); x.fill(); };
  x.lineCap = 'round';
  e(0, 66, 330, 112, 'rgba(40,6,12,.4)'); e(0, 50, 322, 112, '#cfd5de'); e(0, 43, 312, 106, '#f0f3f7'); e(0, 46, 284, 95, '#e1e6ec');
  const body = (y0, y1, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(0, y1, 252, 92, 0, 0, Math.PI); x.lineTo(-252, y0); x.ellipse(0, y0, 252, 92, 0, Math.PI, 0, true); x.fill(); };
  body(0, 44, '#b84c08'); body(4, 36, '#fbe7a0'); body(0, 15, '#d9690f');
  e(0, 0, 252, 92, '#ef8519'); e(-16, -7, 218, 72, '#fb9f2c');
  x.strokeStyle = '#d4640c'; x.lineWidth = 2.8; x.globalAlpha = .75; x.stroke(K.hair); x.save(); x.translate(3, -3); x.strokeStyle = '#ffca66'; x.lineWidth = 1.7; x.stroke(K.hair); x.restore(); x.globalAlpha = 1;
}
const nutsOn = x => { for (const [X, Y, a, b, r, c] of K.nuts) { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, a, b, r, 0, TAU); x.fill(); } };
const paintTop = x => { x.fillStyle = '#f08a1c'; x.fill(K.top); x.clip(K.top); x.lineCap = 'round'; x.strokeStyle = '#d4640c'; x.lineWidth = 2.8; x.stroke(K.hair); x.translate(3, -3); x.strokeStyle = '#ffca66'; x.lineWidth = 1.7; x.stroke(K.hair); };
function kunafa(x, lift, clock) {
  put(x, pan ??= still(-334, -100, 668, 282, paintPan), 0, 0); x.lineCap = 'round';
  if (lift > .001) { // the gap it leaves, full of cheese
    x.fillStyle = '#a84407'; x.fill(K.top); x.save(); x.clip(K.top); x.translate(0, 20); x.fillStyle = '#fbe7a0'; x.fill(K.top); x.restore();
    x.fillStyle = '#fbe7a0'; x.fill(K.crust); x.fillStyle = '#f3d984'; x.fill(K.cheese);
  }
  nutsOn(x);
  const up = lift * 214, dx = lift * 10, rot = -lift * .09;
  if (lift > .001) { // cheese stretching between slice and pan
    const m = Math.min(1, lift * 1.15), sway = Math.sin(clock * 5) * 3 * lift, T0 = 44 - up, a = K.arc[2], b = K.arc[11], pinch = m * 62;
    const curtain = (l0, r0, l1, r1, c, p) => { x.fillStyle = c; const my = lerp(T0, 34, .55), mx0 = (l0 + l1) / 2 + p + sway, mx1 = (r0 + r1) / 2 - p + sway; x.beginPath(); x.moveTo(l0 + dx, T0 + 30); x.lineTo(l0 + dx, T0); x.lineTo(r0 + dx, T0 - 20); x.bezierCurveTo(r0 + dx - 8, my - 26, mx1, my - 10, mx1, my); x.bezierCurveTo(mx1, my + 14, r1 - 6, 24, r1 + 8, 30); x.quadraticCurveTo((l1 + r1) / 2, 104, l1 - 8, 62); x.bezierCurveTo(l1 + 6, 44, mx0, my + 14, mx0, my); x.bezierCurveTo(mx0, my - 14, l0 + dx + 4, T0 + 40, l0 + dx, T0 + 30); x.fill(); };
    curtain(112, 236, 92, 226, '#fdeeb0', pinch); curtain(150, 176, 146, 184, '#fff8d8', 4 + m * 6);
    x.fillStyle = '#e9cc74';
    for (const [X, w] of [[126, 9], [196, 11], [216, 6]]) { const h = (up - 40) * .32; if (h > 6) { x.beginPath(); x.ellipse(lerp(X, 166, .32) + sway, lerp(T0, 40, .56), w * m * .55, h, 0, 0, TAU); x.fill(); } }
  }
  x.save(); x.translate(dx, -up); x.translate(170, 30); x.rotate(rot); x.translate(-170, -30);
  if (lift > .02) { x.fillStyle = '#aeb8c4'; x.beginPath(); x.moveTo(30, 40); x.lineTo(150, 128); x.lineTo(262, 16); x.lineTo(240, 6); x.closePath(); x.fill(); }
  x.fillStyle = '#b84c08'; x.fill(K.base); x.fillStyle = '#fbe7a0'; x.fill(K.cheese); x.fillStyle = '#d9690f'; x.fill(K.crust);
  if (lift > .001) { const [X, Y] = K.arc.at(-1); for (const [h0, h1, c] of [[0, 16, '#c25a0b'], [14, 36, '#f0d684'], [34, 44, '#9c3e06']]) { x.fillStyle = c; x.beginPath(); x.moveTo(K.P0[0], K.P0[1] + h0); x.lineTo(X, Y + h0); x.lineTo(X, Y + h1); x.lineTo(K.P0[0], K.P0[1] + h1); x.fill(); } }
  put(x, top ??= still(20, -40, 236, 124, paintTop), 0, 0);
  x.restore();
  return [170 + dx, 20 - up];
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
    const n = nightShape(st.mid, s.night, s.side); x.save(); if (s.side === 'flood' && s.night < 1) x.clip(flood(s.night, clock)); fill(n, C.indigo); tiled(x, 'tileNight', n, 1);
    x.save(); x.clip(n); x.fillStyle = '#fff8d6'; for (const [X, Y, r, p] of STARS) { x.globalAlpha = .55 + .45 * Math.sin(clock * 1.7 + p); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
    put(x, art.skyline, L.sky.x, 932 + (1 - s.city) * 420, L.sky.k); if (L.aspect > 1.8 || V.x + V.w > 2380) put(x, art.skyline, L.sky.x + 660 * L.sky.k, 932 + (1 - s.city) * 420, L.sky.k * .8); x.restore(); x.restore();
  }
  // Palestine
  fill(S.far, C.green);
  const D = s.dome ?? L.dome, dx = D.x;
  flag(x, dx - 200 * D.k, D.y + 14, D.k * .96, clock); put(x, art.dome, dx, D.y, D.k);
  const trees = L.tall ? 1 : 0; fill(LAND, C.orange); if (!close) tiled(x, 'tileLand', LAND, 1.15);
  x.save(); x.beginPath(); x.rect(dx - 230 * D.k, D.y - 22 * D.k, 460 * D.k, 30 * D.k); x.clip(); put(x, art.dome, dx, D.y + 4, D.k); x.restore();
  put(x, art.treeA, 900 - trees * 60, 954, 1.05); put(x, art.treeB, 1040 - trees * 30, 972, 1.05);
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
  return st;
}

/* ---------- the truck and 31st Street ---------- */
const BODY = P('M0,-24H2370Q2400,-24 2400,6V1560H0Z');
const TOWERS = (() => { const r = rng(17), a = [], b = [], w = []; for (let X = -3200; X < 7600;) { const bw = 260 + r() * 330, h = 900 + r() * 1200; a.push([X, h, bw]); X += bw; } for (let X = -3300; X < 7600;) { const bw = 330 + r() * 420, h = 520 + r() * 700; b.push([X, h, bw]); for (let i = 60; i < bw - 90; i += 118) for (let j = 90; j < h - 330; j += 170) if (r() > .3) w.push([X + i, 1500 - h + j, r() > .45]); X += bw; } return { a, b, w }; })();
export function street(x, V, t) {
  x.fillStyle = '#b3bcf8'; x.fillRect(V.x, V.y, V.w, V.h);
  x.fillStyle = '#9aa5f1'; for (const [X, h, w] of TOWERS.a) x.fillRect(X, 1500 - h * 1.5, w + 2, h * 1.5);
  x.fillStyle = '#7c86e0'; for (const [X, h, w] of TOWERS.b) x.fillRect(X, 1500 - h, w + 2, h);
  for (const [X, Y, lit] of TOWERS.w) { x.fillStyle = lit ? '#ffe08a' : '#6871cc'; x.fillRect(X, Y, 62, 96); }
  // the elevated N/W line
  const y = -620; x.fillStyle = '#20235c'; for (let X = -3000; X < 7600; X += 1050) { x.fillRect(X, y, 96, 2140); x.beginPath(); x.moveTo(X - 150, y + 180); x.quadraticCurveTo(X, y + 200, X, y + 400); x.lineTo(X + 96, y + 400); x.quadraticCurveTo(X + 96, y + 200, X + 246, y + 180); x.fill(); }
  const tx = 5200 - t * 3300; for (let i = 0; i < 6; i++) { const X = tx + i * 1240; if (X > V.x + V.w || X + 1220 < V.x) continue; x.fillStyle = '#dfe5ee'; x.beginPath(); x.roundRect(X, y - 372, 1216, 330, 26); x.fill(); x.fillStyle = '#8f9bb0'; x.fillRect(X, y - 96, 1216, 26); x.fillStyle = '#ffe9ae'; for (let j = 0; j < 7; j++) x.fillRect(X + 56 + j * 164, y - 316, 116, 120); if (!i) { x.fillStyle = '#f9c413'; x.beginPath(); x.arc(X + 40, y - 340, 0, 0, TAU); x.fill(); } }
  x.fillStyle = '#2b2f74'; x.fillRect(V.x, y - 50, V.w, 90); x.fillStyle = '#20235c'; x.fillRect(V.x, y + 40, V.w, 150); x.fillStyle = '#3a3f92'; for (let X = -3000; X < 7600; X += 150) x.fillRect(X, y + 58, 12, 114);
  x.fillStyle = '#d9daf8'; x.fillRect(V.x, 1490, V.w, 130); x.fillStyle = '#b9bdf0'; x.fillRect(V.x, 1600, V.w, 34); x.fillStyle = C.road; x.fillRect(V.x, 1634, V.w, V.h * 2);
  x.fillStyle = '#f7b21b'; x.fillRect(V.x, 1960, V.w, 20); x.fillRect(V.x, 2004, V.w, 20);
}
export function truck(x, V, L, s) {
  const c = s.truck; x.save(); x.translate(c.x, 0);
  x.fillStyle = '#0b0c22'; x.beginPath(); x.ellipse(900, 1690, 1760, 40, 0, 0, TAU); x.fill();
  x.translate(900, 1500); x.rotate(c.tilt); x.translate(-900, -1500 + c.bounce);
  for (const X of [1480, 1980]) { x.fillStyle = '#9ba6b3'; x.fillRect(X, -120, 250, 100); x.fillStyle = '#dbe2e9'; x.fillRect(X - 24, -146, 298, 44); }
  x.fillStyle = '#1c1a22'; x.fillRect(-380, 1440, 2780, 150); put(x, art.cab, 0, 0);
  // the painted side: same mural, same coordinates, so the camera can fall straight into it
  x.save(); x.clip(BODY); mural(x, { x: 0, y: -30, w: 2400, h: 1600 }, L, s);
  if (c.plates > 0) { x.globalAlpha = c.plates; put(x, art.plates, 70, 50); x.globalAlpha = 1; }
  x.fillStyle = 'rgba(29,11,16,.16)'; x.fillRect(0, 1452, 2400, 10); x.fillRect(0, -24, 2400, 12);
  x.fillStyle = 'rgba(255,255,255,.35)'; for (let X = 40; X < 2400; X += 118) { x.beginPath(); x.arc(X, 8, 5, 0, TAU); x.arc(X, 1480, 5, 0, TAU); x.fill(); }
  x.fillStyle = '#17131c'; x.beginPath(); x.arc(1830, 1520, 216, Math.PI, 0); x.lineTo(2046, 1562); x.lineTo(1614, 1562); x.fill(); x.restore();
  x.fillStyle = '#c9d2dc'; x.fillRect(2392, 1420, 96, 44); x.fillStyle = '#e2282e'; x.fillRect(2392, 1180, 16, 90); x.fillStyle = '#ffc42e'; x.fillRect(2392, 1284, 16, 46);
  if (c.free > 0) { x.save(); x.beginPath(); x.rect(-1200, -1200, 5200, 1176); x.rect(2400, -1200, 2600, 2400); x.clip(); x.globalAlpha = c.free; x.fillStyle = C.smoke; x.fill(steamShape(L, s.clock, s.steam).p); x.restore(); }
  x.fillStyle = '#17131c'; x.beginPath(); x.arc(-196, 1520, 206, Math.PI, 0); x.lineTo(10, 1562); x.lineTo(-402, 1562); x.fill();
  x.restore();
  x.save(); x.translate(c.x, 0); for (const X of [-196, 1830]) { x.save(); x.translate(X, 1516); x.rotate(c.x / 170); put(x, art.tyre, 0, 0); x.restore(); }
  if (c.dust > 0) for (let i = 0; i < 9; i++) { const q = c.dust, X = 2150 + i % 3 * 90 + q * (200 + i * 60); x.globalAlpha = (1 - q) * .8; x.fillStyle = '#e6e4fb'; x.beginPath(); x.arc(X, 1650 - (i % 4) * 40 * q, 40 + 90 * q + i * 5, 0, TAU); x.fill(); } x.globalAlpha = 1; x.restore();
}
/* the painting spills off the truck until it fills the screen */
export function spill(x, V, L, s) {
  const r = s.spill * Math.hypot(V.w, V.h) * 1.05; if (r <= 0) return; const p = new Path2D(), cx = 1500, cy = 980;
  for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, m = r * (1 + .07 * Math.sin(a * 7 + s.clock * 2) + .04 * Math.sin(a * 13 - s.clock * 3)); p.lineTo(cx + Math.cos(a) * m, cy + Math.sin(a) * m); } p.closePath();
  x.save(); x.clip(p); mural(x, V, L, s); if (s.truck.plates > 0) { x.globalAlpha = s.truck.plates; put(x, art.plates, 70, 50); x.globalAlpha = 1; } x.restore();
  x.strokeStyle = C.smoke; x.lineWidth = 26; x.stroke(p);
}

/* ---------- the name, painted stroke by stroke, and the tagline ribbon ---------- */
const NAME = T.LETTERS.map(([X, Y, d]) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  return { X, Y, parts: d.split(/(?=M)/).map(p => { el.setAttribute('d', p); return { p: P(p), n: el.getTotalLength() }; }) }; });
export function name(x, W, H, amount, tag) {
  const tall = W / H < .8, k = tall ? W * .84 / 600 : Math.min(W * .5, H * lerp(.95, .62, clamp((W / H - 1.8) / 1.2))) / 990 * (W / H < 1.15 ? 1.5 : 1);
  const X0 = tall ? W * .085 : W * (W / H < 1.15 ? .1 : .062), Y0 = tall ? H * .1 + 130 * k : H * .115 + 130 * k;
  const place = i => tall && i > 5 ? [X0 + (T.LETTERS[i][0] - 634 + 196) * k, Y0 + 150 * k] : [X0 + T.LETTERS[i][0] * k, Y0 + T.LETTERS[i][1] * k];
  if (amount > 0) for (const [c, w, ox, oy, al] of [['#1b1014', 32, -11, 12, 1], ['#4fae2c', 32, -5, 6, 1], ['#fbc51a', 32, 0, 0, 1], ['#f59a1b', 2.6, -6, -5, .9], ['#f59a1b', 1.8, 4, 3, .8], ['#ffe27a', 2.4, -1, -10, .9]]) NAME.forEach((L, i) => {
    let q = clamp(amount * 1.9 - i * .09); if (q <= 0) return; const [X, Y] = place(i), all = L.parts.reduce((a, b) => a + b.n, 0); let ink = q * all;
    x.save(); x.translate(X, Y); x.scale(k, k); x.translate(ox, oy); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = al;
    for (const { p, n } of L.parts) { if (ink <= 0) break; x.setLineDash([Math.min(ink, n), 9999]); x.stroke(p); ink -= n; } x.restore();
  });
  if (tag > 0) {
    const fs = tall ? W * .062 : Math.max(18, 40 * k), y = Y0 + (tall ? 196 : 46) * k + (tall ? 0 : 14 * k), txt = 'Sweet treats, NYC streets'; x.save(); x.font = `400 ${fs}px Rakkas, Georgia, serif`;
    const w = x.measureText(txt).width + fs * 2.2, h = fs * 1.75, X = X0 - 6 * k; x.beginPath(); x.rect(X - 4, y - 4, (w + 8) * tag, h + 8); x.clip();
    x.fillStyle = C.maroon; x.beginPath(); x.moveTo(X, y + h * .1); x.lineTo(X + w, y); x.lineTo(X + w - h * .34, y + h * .52); x.lineTo(X + w, y + h); x.lineTo(X, y + h * .92); x.fill();
    x.fillStyle = '#ffb347'; x.textBaseline = 'middle'; x.fillText(txt, X + fs * .8, y + h * .53); x.restore();
  }
}
