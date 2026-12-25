// The truck on 31st Street, under the N and W line. Its painted side is the same live mural.
import { C, rng } from '../art/lib.js';
import * as T from '../art/things.js';
import { art, P, picture, put, TAU } from './base.js';
import { load as loadMural, mural } from './mural.js';

let loading;
export const load = () => loading ??= (async () => {
  await loadMural();
  const jobs = { cab: [T.cab(), [-745, -30, 790, 1510], .8], tyre: [T.tyre(170), [-172, -172, 344, 344], .8], plates: [T.plates(), [0, -20, 520, 410], .8] };
  await Promise.all(Object.entries(jobs).map(async ([n, j]) => { art[n] = await picture(...j); }));
})();

const BODY = P('M0,-24H2370Q2400,-24 2400,6V1560H0Z');
const TOWERS = (() => { const r = rng(17), a = [], b = [], w = []; for (let X = -3200; X < 7600;) { const bw = 260 + r() * 330, h = 900 + r() * 1200; a.push([X, h, bw]); X += bw; } for (let X = -3300; X < 7600;) { const bw = 330 + r() * 420, h = 520 + r() * 700; b.push([X, h, bw]); for (let i = 60; i < bw - 90; i += 118) for (let j = 90; j < h - 330; j += 170) if (r() > .3) w.push([X + i, 1500 - h + j, r() > .45]); X += bw; } return { a, b, w }; })();
/** `t` runs the train past, from 0 to about 3. */
export function street(x, V, t) {
  x.fillStyle = '#b3bcf8'; x.fillRect(V.x, V.y, V.w, V.h);
  x.fillStyle = '#9aa5f1'; for (const [X, h, w] of TOWERS.a) x.fillRect(X, 1500 - h * 1.5, w + 2, h * 1.5);
  x.fillStyle = '#7c86e0'; for (const [X, h, w] of TOWERS.b) x.fillRect(X, 1500 - h, w + 2, h);
  for (const [X, Y, lit] of TOWERS.w) { x.fillStyle = lit ? '#ffe08a' : '#6871cc'; x.fillRect(X, Y, 62, 96); }
  // the elevated N/W line
  const y = -620; x.fillStyle = '#20235c'; for (let X = -3000; X < 7600; X += 1050) { x.fillRect(X, y, 96, 2140); x.beginPath(); x.moveTo(X - 150, y + 180); x.quadraticCurveTo(X, y + 200, X, y + 400); x.lineTo(X + 96, y + 400); x.quadraticCurveTo(X + 96, y + 200, X + 246, y + 180); x.fill(); }
  const tx = 5200 - t * 3300; for (let i = 0; i < 6; i++) { const X = tx + i * 1240; if (X > V.x + V.w || X + 1220 < V.x) continue; x.fillStyle = '#dfe5ee'; x.beginPath(); x.roundRect(X, y - 372, 1216, 330, 26); x.fill(); x.fillStyle = '#8f9bb0'; x.fillRect(X, y - 96, 1216, 26); x.fillStyle = '#ffe9ae'; for (let j = 0; j < 7; j++) x.fillRect(X + 56 + j * 164, y - 316, 116, 120); }
  x.fillStyle = '#2b2f74'; x.fillRect(V.x, y - 50, V.w, 90); x.fillStyle = '#20235c'; x.fillRect(V.x, y + 40, V.w, 150); x.fillStyle = '#3a3f92'; for (let X = -3000; X < 7600; X += 150) x.fillRect(X, y + 58, 12, 114);
  x.fillStyle = '#d9daf8'; x.fillRect(V.x, 1490, V.w, 130); x.fillStyle = '#b9bdf0'; x.fillRect(V.x, 1600, V.w, 34); x.fillStyle = C.road; x.fillRect(V.x, 1634, V.w, V.h * 2);
  x.fillStyle = '#f7b21b'; x.fillRect(V.x, 1960, V.w, 20); x.fillRect(V.x, 2004, V.w, 20);
}
export function truck(x, L, s) {
  const c = s.truck; x.save(); x.translate(c.x, 0);
  x.fillStyle = '#0b0c22'; x.beginPath(); x.ellipse(900, 1690, 1760, 40, 0, 0, TAU); x.fill();
  x.translate(900, 1500); x.rotate(c.tilt); x.translate(-900, -1500 + c.bounce);
  for (const X of [1480, 1980]) { x.fillStyle = '#9ba6b3'; x.fillRect(X, -120, 250, 100); x.fillStyle = '#dbe2e9'; x.fillRect(X - 24, -146, 298, 44); }
  x.fillStyle = '#1c1a22'; x.fillRect(-380, 1440, 2780, 150); put(x, art.cab, 0, 0);
  // the painted side: same mural, same coordinates, so the camera can fall straight into it
  x.save(); x.clip(BODY); mural(x, { x: 0, y: -30, w: 2400, h: 1600 }, L, s);
  put(x, art.plates, 70, 50);
  x.fillStyle = 'rgba(29,11,16,.16)'; x.fillRect(0, 1452, 2400, 10); x.fillRect(0, -24, 2400, 12);
  x.fillStyle = 'rgba(255,255,255,.35)'; for (let X = 40; X < 2400; X += 118) { x.beginPath(); x.arc(X, 8, 5, 0, TAU); x.arc(X, 1480, 5, 0, TAU); x.fill(); }
  x.fillStyle = '#17131c'; x.beginPath(); x.arc(1830, 1520, 216, Math.PI, 0); x.lineTo(2046, 1562); x.lineTo(1614, 1562); x.fill(); x.restore();
  x.fillStyle = '#c9d2dc'; x.fillRect(2392, 1420, 96, 44); x.fillStyle = '#e2282e'; x.fillRect(2392, 1180, 16, 90); x.fillStyle = '#ffc42e'; x.fillRect(2392, 1284, 16, 46);
  x.fillStyle = '#17131c'; x.beginPath(); x.arc(-196, 1520, 206, Math.PI, 0); x.lineTo(10, 1562); x.lineTo(-402, 1562); x.fill();
  x.restore();
  x.save(); x.translate(c.x, 0); for (const X of [-196, 1830]) { x.save(); x.translate(X, 1516); x.rotate(c.x / 170); put(x, art.tyre, 0, 0); x.restore(); }
  if (c.dust > 0) for (let i = 0; i < 9; i++) { const q = c.dust, X = 2150 + i % 3 * 90 + q * (200 + i * 60); x.globalAlpha = (1 - q) * .8; x.fillStyle = '#e6e4fb'; x.beginPath(); x.arc(X, 1650 - (i % 4) * 40 * q, 40 + 90 * q + i * 5, 0, TAU); x.fill(); } x.globalAlpha = 1; x.restore();
}
