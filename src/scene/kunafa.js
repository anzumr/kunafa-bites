// The kunafa, drawn live: a slice lifts, the cheese stretches, sauce pours and ice cream lands.
import { rng, f, spline } from '../art/lib.js';
import { clamp, lerp, P, put, still, TAU } from './base.js';

const K = (() => {
  const r = rng(7); let hair = '', nuts = [];
  for (let i = 0; i < 230; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .97, X = Math.cos(a) * 246 * q, Y = Math.sin(a) * 88 * q; hair += `M${f(X)},${f(Y)}q${f((r() - .5) * 26)},${f((r() - .5) * 14)} ${f((r() - .5) * 46)},${f((r() - .5) * 16)}`; }
  for (let i = 0; i < 80; i++) { const a = r() * TAU, q = Math.sqrt(r()); nuts.push([-56 + Math.cos(a) * 76 * q, -4 + Math.sin(a) * 25 * q, 4 + r() * 5, 3 + r() * 3, r() * 3, ['#8fbf3a', '#6d9a2c', '#a9d154', '#55801f'][i % 4]]); }
  const rim = (a, b) => { const o = []; for (let i = 0; i <= 12; i++) { const t = lerp(a, b, i / 12); o.push([252 * Math.cos(t), 92 * Math.sin(t)]); } return o; };
  const arc = rim(-.36, 1.02), P0 = [26, -4], top = P(`M${P0}L${arc.map(q => q.map(f)).join('L')}Z`), side = (h0, h1) => P(`M${arc.map(q => `${f(q[0])},${f(q[1] + h0)}`).join('L')}L${[...arc].reverse().map(q => `${f(q[0])},${f(q[1] + h1)}`).join('L')}Z`);
  const disc = new Path2D(); disc.ellipse(0, 0, 252, 92, 0, 0, TAU); const rest = new Path2D(disc); rest.addPath(top);
  // the sauce zigzags back to front; every second turn runs over the edge
  const turns = Array.from({ length: 13 }, (_, i) => { const X = -219 + i * 36.5; return [X, (i % 2 ? .99 : -.9) * 92 * Math.sqrt(1 - (X / 252) ** 2)]; }), zig = spline(turns, false, .9);
  const drips = turns.filter((_, i) => i % 2).map(([X, Y], i) => ({ X, Y, long: [26, 40, 22, 42, 30, 34][i], at: .12 + i * .14, slice: i === 5 }));
  const crumbs = []; for (let i = 0; i < 70; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .9; crumbs.push([Math.cos(a) * 238 * q, Math.sin(a) * 82 * q, 2.5 + r() * 4.5, r() * 3, i % 3]); }
  return { disc, rest, zig: P(zig), drips, crumbs, hair: P(hair), nuts, arc, P0, top, crust: side(0, 16), cheese: side(14, 36), base: side(34, 44) };
})();
let pan, top;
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
/** `sauce` is one of SAUCES, `pour` how much of it is on (0 to 1), `scoop` how far the ice cream has landed (0 to 1). */
export const SAUCES = {
  lotus: { base: '#c9803a', shade: '#9a5a1f', light: '#eab271', crumbs: ['#8f4d17', '#e0a45c', '#b36a28'] },
  pistachio: { base: '#a3c440', shade: '#789a22', light: '#d3e88a', crumbs: ['#5d8420', '#7fae35', '#c4dc7a'] },
  nutella: { base: '#54270f', shade: '#351506', light: '#8d4e27', crumbs: ['#c98d4e', '#a56a33', '#e0b27a'] },
  oreo: { base: '#efe9e4', shade: '#bdb3ad', light: '#ffffff', crumbs: ['#1d1716', '#342a28', '#0f0b0b'] },
  kinder: { base: '#f7e2b4', shade: '#d9b878', light: '#fff6dd', crumbs: ['#7a4320', '#96582d', '#5f3014'] },
};
const ZIG = 1900; // a little longer than the sauce line
function topping(x, { sauce, pour = 0 }, lifted, slice) {
  const s = SAUCES[sauce]; if (!s || pour <= 0) return;
  x.save(); slice ? x.clip(K.top) : lifted ? x.clip(K.rest, 'evenodd') : x.clip(K.disc); x.lineCap = x.lineJoin = 'round'; x.setLineDash([ZIG * pour, ZIG * 2]);
  for (const [c, w, ox, oy] of [[s.shade, 20, 1, 4], [s.base, 18, 0, 0], [s.light, 3.4, -3, -5]]) { x.save(); x.translate(ox, oy); x.strokeStyle = c; x.lineWidth = w; x.stroke(K.zig); x.restore(); }
  x.setLineDash([]); x.globalAlpha = clamp(pour * 4 - 3);
  for (const [X, Y, r, a, c] of K.crumbs) { x.fillStyle = s.crumbs[c]; x.beginPath(); x.ellipse(X, Y, r, r * .62, a, 0, TAU); x.fill(); } x.restore();
  for (const d of K.drips) { if (d.slice !== slice) continue; const l = d.long * clamp((pour - d.at) * 3.4); if (l <= 0) continue; x.lineCap = 'round';
    for (const [c, w, o] of [[s.shade, 17, 1.6], [s.base, 14.5, 0], [s.light, 2.6, -3.4]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(d.X + o, d.Y - 3); x.lineTo(d.X + o, d.Y + l - (w < 5 ? 5 : 0)); x.stroke(); } }
}
function iceCream(x, { scoop = 0, sauce, pour = 0 }) {
  if (scoop <= 0) return; const s = SAUCES[sauce], drop = (1 - scoop) ** 2 * 260, squash = 1 + Math.sin(scoop * Math.PI) * .06;
  x.save(); x.globalAlpha = clamp(scoop * 5); x.translate(-62, 6 - drop); x.scale(squash, 1 / squash);
  const ball = (r, c, ox = 0, oy = 0) => { x.fillStyle = c; x.beginPath(); x.arc(ox, -52 + oy, r, 0, TAU); x.fill(); };
  x.fillStyle = 'rgba(120,48,6,.35)'; x.beginPath(); x.ellipse(6, 2, 86, 24, 0, 0, TAU); x.fill();
  x.fillStyle = '#ecd59b'; x.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; x.moveTo(Math.cos(a) * 62, -10 + Math.sin(a) * 15); x.arc(Math.cos(a) * 62, -10 + Math.sin(a) * 15, 17, 0, TAU); } x.fill();
  ball(66, '#f1dca6'); x.save(); x.beginPath(); x.arc(0, -52, 66, 0, TAU); x.clip(); ball(64, '#fff5d8', -11, -9); x.fillStyle = '#e2c88a'; for (const [a, b] of [[26, -40], [40, -66], [10, -22], [44, -30], [-30, -28]]) { x.beginPath(); x.ellipse(a, b, 8, 3, .5, 0, TAU); x.fill(); } x.restore();
  x.fillStyle = '#fffdf2'; x.beginPath(); x.ellipse(-28, -86, 15, 8, -.6, 0, TAU); x.fill();
  if (s && pour > .5) { x.globalAlpha = clamp((pour - .5) * 4); x.fillStyle = s.shade; const cap = (o) => { x.beginPath(); x.moveTo(-52, -74 + o); x.bezierCurveTo(-44, -132, 44, -132, 52, -74 + o); x.bezierCurveTo(48, -52, 36, -58, 34, -74); x.bezierCurveTo(28, -84, 20, -78, 16, -58 + o); x.bezierCurveTo(12, -36, -2, -40, -4, -62); x.bezierCurveTo(-8, -82, -20, -80, -24, -64 + o); x.bezierCurveTo(-28, -48, -44, -50, -52, -74 + o); x.fill(); }; cap(4); x.fillStyle = s.base; cap(0); x.strokeStyle = s.light; x.lineWidth = 4; x.beginPath(); x.moveTo(-34, -92); x.quadraticCurveTo(-18, -112, 6, -112); x.stroke(); }
  x.restore();
}
/** Returns where the slice's edge is, so the vendor's hand can hold it. */
export function kunafa(x, lift, clock, extras) {
  put(x, pan ??= still(-334, -100, 668, 282, paintPan), 0, 0); x.lineCap = 'round';
  if (lift > .001) { // the gap it leaves, full of cheese
    x.fillStyle = '#a84407'; x.fill(K.top); x.save(); x.clip(K.top); x.translate(0, 20); x.fillStyle = '#fbe7a0'; x.fill(K.top); x.restore();
    x.fillStyle = '#fbe7a0'; x.fill(K.crust); x.fillStyle = '#f3d984'; x.fill(K.cheese);
  }
  if (extras) topping(x, extras, lift > .001, false);
  nutsOn(x); if (extras) iceCream(x, extras);
  const up = lift * 214, dx = lift * 10, rot = -lift * .09;
  if (lift > .001) { // cheese stretching between slice and pan
    const m = Math.min(1, lift * 1.15), sway = Math.sin(clock * 5) * 3 * lift, T0 = 44 - up, pinch = m * 62;
    const curtain = (l0, r0, l1, r1, c, p) => { x.fillStyle = c; const my = lerp(T0, 34, .55), mx0 = (l0 + l1) / 2 + p + sway, mx1 = (r0 + r1) / 2 - p + sway; x.beginPath(); x.moveTo(l0 + dx, T0 + 30); x.lineTo(l0 + dx, T0); x.lineTo(r0 + dx, T0 - 20); x.bezierCurveTo(r0 + dx - 8, my - 26, mx1, my - 10, mx1, my); x.bezierCurveTo(mx1, my + 14, r1 - 6, 24, r1 + 8, 30); x.quadraticCurveTo((l1 + r1) / 2, 104, l1 - 8, 62); x.bezierCurveTo(l1 + 6, 44, mx0, my + 14, mx0, my); x.bezierCurveTo(mx0, my - 14, l0 + dx + 4, T0 + 40, l0 + dx, T0 + 30); x.fill(); };
    curtain(112, 236, 92, 226, '#fdeeb0', pinch); curtain(150, 176, 146, 184, '#fff8d8', 4 + m * 6);
    x.fillStyle = '#e9cc74';
    for (const [X, w] of [[126, 9], [196, 11], [216, 6]]) { const h = (up - 40) * .32; if (h > 6) { x.beginPath(); x.ellipse(lerp(X, 166, .32) + sway, lerp(T0, 40, .56), w * m * .55, h, 0, 0, TAU); x.fill(); } }
  }
  x.save(); x.translate(dx, -up); x.translate(170, 30); x.rotate(rot); x.translate(-170, -30);
  if (lift > .02) { x.fillStyle = '#aeb8c4'; x.beginPath(); x.moveTo(30, 40); x.lineTo(150, 128); x.lineTo(262, 16); x.lineTo(240, 6); x.closePath(); x.fill(); }
  x.fillStyle = '#b84c08'; x.fill(K.base); x.fillStyle = '#fbe7a0'; x.fill(K.cheese); x.fillStyle = '#d9690f'; x.fill(K.crust);
  if (lift > .001) { const [X, Y] = K.arc.at(-1); for (const [h0, h1, c] of [[0, 16, '#c25a0b'], [14, 36, '#f0d684'], [34, 44, '#9c3e06']]) { x.fillStyle = c; x.beginPath(); x.moveTo(K.P0[0], K.P0[1] + h0); x.lineTo(X, Y + h0); x.lineTo(X, Y + h1); x.lineTo(K.P0[0], K.P0[1] + h1); x.fill(); } }
  put(x, top ??= still(20, -40, 236, 124, paintTop), 0, 0); if (extras) topping(x, extras, true, true);
  x.restore();
  return [170 + dx, 20 - up];
}
