// The desserts on the board, in the truck's flat style. Each is drawn around (0,0), seen from the same corner, about 240 wide.
import { rng, f, spline, path, line, g } from './lib.js';

const poly = p => `M${p.map(q => q.map(f)).join('L')}Z`, TAU = Math.PI * 2;
const oval = (x, y, a, b, c, t = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}"${t ? ` transform="${t}"` : ''}/>`;
/** A block seen from its corner. Layers go from top to bottom: [height, left side, right side]. */
function block(w, d, layers, top) {
  let y = 0, s = '';
  for (const [h, a, b] of layers) { s += path(poly([[-w, y], [0, y + d], [0, y + d + h + .6], [-w, y + h + .6]]), a) + path(poly([[w, y], [0, y + d], [0, y + d + h + .6], [w, y + h + .6]]), b); y += h; }
  return s + path(poly([[-w, 0], [0, -d], [w, 0], [0, d]]), top);
}
/** Small things scattered on a block's top. */
function sprinkle(seed, n, w, d, colors, k = .5, size = 3.4) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const u = (r() - .5) * k * 2, v = (r() - .5) * k * 2; s += oval((u - v) * w, (u + v) * d, size * (.6 + r() * .8), size * (.4 + r() * .5), colors[i % colors.length], ''); }
  return s;
}
const shadow = (x, y, a, b) => oval(x, y, a, b, '#2b0f5e').replace('/>', ' opacity=".28"/>');
const NUT = ['#8fbf3a', '#6d9a2c', '#a9d154', '#55801f'];
const phyllo = n => Array.from({ length: n }, (_, i) => i % 2 ? [3, '#b9701d', '#d08a2b'] : [3.6, '#dd9430', '#f0b04a']);
/** Shredded kunafa strands over an area, following one direction. */
function strands(seed, n, spot, dx, dy, c, w = 2) { const r = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const [x, y] = spot(r(), r()); d += `M${f(x)},${f(y)}q${f(dx * (.3 + r() * .4) + (r() - .5) * 8)},${f(dy * .4 + (r() - .5) * 8)} ${f(dx * (.8 + r() * .6))},${f(dy + (r() - .5) * 7)}`; } return line(d, c, w); }

function kunafa() {
  const disc = (y, c, a = 92, b = 40) => oval(0, y, a, b, c), r = u => u * TAU;
  let s = shadow(4, 40, 112, 42) + disc(34, '#cfd5de', 116, 50) + disc(30, '#f4f6f9', 112, 47) + disc(24, '#b84c08') + disc(20, '#fbe7a0') + path('M-92,6V20H92V6Z', '#fbe7a0') + disc(8, '#d9690f') + disc(0, '#ef8519');
  s += strands(4, 90, (u, v) => { const q = Math.sqrt(u) * .9; return [Math.cos(r(v)) * 84 * q, Math.sin(r(v)) * 34 * q]; }, 16, 4, '#ffca66', 1.6) + strands(5, 70, (u, v) => { const q = Math.sqrt(u) * .9; return [Math.cos(r(v)) * 84 * q, Math.sin(r(v)) * 34 * q]; }, -14, 5, '#d4640c', 1.8);
  const q = rng(6); for (let i = 0; i < 46; i++) { const a = r(q()), m = Math.sqrt(q()); s += oval(-6 + Math.cos(a) * 30 * m, -2 + Math.sin(a) * 11 * m, 2 + q() * 2.4, 1.5 + q() * 1.4, NUT[i % 4]); }
  return s;
}
function roll() {
  let s = shadow(8, 40, 100, 26) + path('M-62,-26C-20,-52 50,-60 84,-44C106,-32 106,8 86,18L-28,50C-70,54 -88,-6 -62,-26Z', '#e07d17') + path('M-30,50L86,18C98,10 104,-6 100,-20C70,4 0,28 -46,34Z', '#b9560a');
  s += strands(8, 110, (u, v) => [-42 + u * 106, -29 - u * 13 + v * 62 - u * v * 8], 17, -6, '#ffb84d', 1.8) + strands(9, 80, (u, v) => [-42 + u * 106, -24 - u * 13 + v * 62 - u * v * 8], 16, -6, '#c4620d', 1.8);
  s += oval(-50, 12, 36, 42, '#c4620d', 'rotate(-14 -50 12)') + oval(-52, 12, 29, 35, '#fff8e2', 'rotate(-14 -52 12)') + oval(-56, 8, 18, 22, '#fffef6', 'rotate(-14 -56 8)') + line('M-70,24q12,12 26,6M-40,-6q-10,-12 -22,-8', '#eadbb0', 3);
  return s + g(sprinkle(3, 14, 10, 10, NUT, 1, 2.6), 'translate(-50,10)');
}
function dubai() {
  const bar = (cols, rows) => { // a slab of squares
    let s = ''; const U = [21, 9.4], V = [-21, 9.4];
    const at = (u, v, y = 0) => [u * U[0] + v * V[0], u * U[1] + v * V[1] + y];
    s += path(poly([at(0, rows), at(cols, rows), at(cols, rows, 17), at(0, rows, 17)]), '#331409') + path(poly([at(cols, 0), at(cols, rows), at(cols, rows, 17), at(cols, 0, 17)]), '#4a2010') + path(poly([at(0, 0), at(cols, 0), at(cols, rows), at(0, rows)]), '#4a2010');
    for (let u = 0; u < cols; u++) for (let v = 0; v < rows; v++) s += path(poly([at(u + .1, v + .1), at(u + .9, v + .1), at(u + .9, v + .9), at(u + .1, v + .9)]), '#6a3119') + path(poly([at(u + .2, v + .2, -4), at(u + .8, v + .2, -4), at(u + .8, v + .8, -4), at(u + .2, v + .8, -4)]), '#7d3e21');
    return s;
  };
  // a piece cut open, pistachio and kataifi inside
  const cut = block(34, 15, [[7, '#4a2010', '#5b2a15'], [19, '#7f9e28', '#9dbb3a'], [6, '#331409', '#4a2010']], '#6a3119') + strands(12, 26, (u, v) => [3 + u * 24, 22 - u * 10 + v * 13], 7, -3, '#d9c25a', 1.7) + strands(13, 26, (u, v) => [-31 + u * 24, 10 + u * 10 + v * 13], 7, 3, '#c4a93f', 1.7);
  return shadow(0, 38, 112, 34) + g(bar(4, 3), 'translate(-14,-42)') + g(cut, 'translate(-52,22)') + g(cut, 'translate(44,30) scale(1.08)');
}
function baklava(pista = false) {
  const top = pista ? '#a9c94f' : '#f7b733';
  let s = shadow(4, 46, 96, 32) + block(78, 35, [...phyllo(6), [18, '#5f8a24', '#7fae35'], ...phyllo(6)], top);
  const r = rng(14); for (let i = 0; i < 34; i++) { const u = r(), left = i % 2; s += oval(left ? -74 + u * 70 : 4 + u * 70, (left ? 4 + u * 32 : 36 - u * 32) + 19 + r() * 13, 4 + r() * 2, 3 + r() * 2, NUT[i % 4]); }
  s += path(poly([[-64, -1], [0, -30], [30, -17], [-34, 12]]), pista ? '#bfdc68' : '#ffcf5c') + line('M-78,0L0,35L78,0', pista ? '#7d9c2f' : '#d98a1f', 2.4);
  return s + sprinkle(15, 26, 34, 16, NUT, .6, 3.4);
}
function leches(sauce = '#b8661a', dust = false) {
  let s = path(spline([[-104, 42], [-60, 62], [-10, 70], [52, 66], [104, 44], [96, 24], [40, 20], [-60, 22]], true), '#fff6dc') + path(spline([[-92, 40], [-50, 54], [0, 60], [50, 56], [90, 40], [60, 28], [-60, 28]], true), '#fffdf4');
  s += block(76, 34, [[14, '#f1e8d2', '#fffaf0'], [36, '#efce86', '#f8dfa4']], '#fffdf6');
  const r = rng(16); for (let i = 0; i < 26; i++) { const u = r(), l = i % 2; s += oval(l ? -72 + u * 68 : 4 + u * 68, (l ? 4 + u * 30 : 34 - u * 30) + 20 + r() * 24, 2.4, 1.7, l ? '#dcb565' : '#eac77e'); }
  s += line(spline([[-60, -3], [-14, 20], [-32, -14], [22, 14], [2, -26], [52, 0], [32, -14], [62, -4]], false, .8), sauce, 6);
  for (const [x, l] of [[-54, 20], [-30, 30], [-10, 16], [16, 26], [42, 32], [62, 14]]) { const y = 34 - Math.abs(x) * .447; s += line(`M${x},${f(y - 6)}V${f(y + l)}`, sauce, 7); }
  return s + (dust ? sprinkle(17, 30, 40, 18, NUT, .7, 3.2) : '');
}
function basbousa() {
  let s = shadow(4, 46, 96, 32) + block(78, 35, [[19, '#c9761c', '#df8f2c'], [15, '#efe4cc', '#fffaf0'], [19, '#c9761c', '#df8f2c']], '#eda03a');
  const r = rng(18); for (let i = 0; i < 60; i++) { const u = r(), l = i % 2, band = i % 4 < 2 ? 3 : 37; s += oval(l ? -74 + u * 70 : 4 + u * 70, (l ? 4 + u * 32 : 36 - u * 32) + band + r() * 13, 1.7, 1.4, i % 3 ? '#a85d10' : '#f6bd62'); }
  s += path(poly([[-62, -1], [0, -29], [34, -14], [-28, 14]]), '#f7b856');
  return s + sprinkle(19, 24, 30, 14, NUT, .6, 3.4);
}
function pudding() {
  let s = shadow(4, 52, 78, 20) + path('M-72,-14L-56,42C-50,58 50,58 56,42L72,-14Z', '#1d1a20') + path('M-72,-14L-56,42C-52,52 -30,56 -18,56L-30,-14Z', '#34303a') + oval(0, -16, 76, 28, '#3f3a46') + oval(0, -18, 70, 24, '#fff3d0');
  const r = rng(20); for (let i = 0; i < 64; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .92; s += oval(Math.cos(a) * 66 * q, -18 + Math.sin(a) * 22 * q, 5, 2.4, i % 3 ? '#fffdf2' : '#efdca8', `rotate(${f(r() * 90 - 45)} ${f(Math.cos(a) * 66 * q)} ${f(-18 + Math.sin(a) * 22 * q)})`); }
  return s + line('M-74,-20C-66,-46 66,-46 74,-20', '#e9ecf4', 3, 'opacity=".8"');
}
function swiss() {
  const slice = (x, y, k, dark) => g(path('M-40,0C-40,-54 26,-58 46,-40C64,-22 60,28 40,40L0,44Z', dark ? '#3c1a0c' : '#c98a3c') + oval(-2, 0, 42, 45, dark ? '#5a2a14' : '#e0a457') + line('M-2,0m0,-4C10,-6 12,8 0,9C-16,10 -18,-14 0,-17C24,-18 27,18 0,22C-30,24 -32,-28 0,-31C16,-32 30,-22 33,-8', '#fff9ea', 8.5), `translate(${x},${y}) scale(${k})`);
  let s = oval(2, 40, 112, 28, '#d9cdbd') + oval(2, 36, 108, 25, '#f2e9dc') + slice(-52, -8, .84, false) + slice(24, 2, 1.04, true);
  for (const [x, y, c, q] of [[-22, 42, '#e2282e', 10], [-6, 48, '#2f3f9e', 7], [6, 44, '#3c50b8', 7], [80, 26, '#e2282e', 12], [94, 36, '#2f3f9e', 7], [-36, 48, '#c21a35', 8]]) s += oval(x, y, q, q * .95, c) + oval(x - q * .3, y - q * .35, q * .25, q * .2, '#ffffff').replace('/>', ' opacity=".6"/>');
  return s + path('M72,16l8,-7l8,7l-8,3z', '#5da52e');
}
function drink(green) {
  const a = green ? '#a9c94f' : '#5a2a14', b = green ? '#d6e79a' : '#a8683a', top = green ? '#f2f7d8' : '#fff3e2';
  let s = shadow(4, 84, 44, 10) + line('M14,-118L4,-40', green ? '#e2282e' : '#5da52e', 7) + path('M-38,-44L-28,78C-24,88 24,88 28,78L38,-44Z', b) + path('M-38,-44L-28,78C-26,84 -14,86 -8,86L-14,-44Z', a, 'opacity=".55"') + path('M-36,-22C-14,-6 8,-34 36,-16L32,26C10,12 -14,40 -32,22Z', a, 'opacity=".75"');
  s += path(spline([[-40, -44], [-44, -60], [-26, -72], [-20, -90], [2, -98], [20, -86], [28, -70], [44, -60], [40, -44]], true), top) + line('M-28,-58C-10,-48 14,-50 30,-60M-14,-78C0,-70 12,-74 18,-80', green ? '#a9c94f' : '#6a3119', 4.5) + `<rect x="-43" y="-48" width="86" height="8" rx="4" fill="#ffffff" opacity=".85"/>`;
  return s + `<circle cy="26" r="17" fill="#5f1020"/>` + path('M-10,28h20v6h-20zM-12,22c2,-9 22,-9 24,0z', '#ffb347');
}
/** Party platters: rings of small sweets on a round tray. */
export function platter(rings) {
  const R = 40 + rings * 23, r = rng(rings * 7); let s = oval(3, 7, R + 7, R + 7, '#7a3600').replace('/>', ' opacity=".35"/>') + `<circle r="${R + 5}" fill="#8a5a16"/><circle r="${R}" fill="#e9b13e"/><circle r="${R - 5}" fill="#c98a24"/>`;
  for (let i = rings; i >= 0; i--) { const q = i * 23 + (i ? 9 : 0), n = i ? Math.round(q * TAU / 25.5) : 1; for (let j = 0; j < n; j++) { const a = j / n * TAU + i * .4, kind = (i + (rings > 2 ? j % 2 : 0)) % 3, t = `translate(${f(Math.cos(a) * q)},${f(Math.sin(a) * q)}) rotate(${f(a * 360 / TAU + 90 + (r() - .5) * 16)}) scale(1.13)`;
    s += g(kind === 0 ? `<rect x="-11" y="-10" width="22" height="20" rx="3" fill="#a8611a"/><rect x="-11" y="-11" width="22" height="18" rx="3" fill="#f3ab38"/><circle cy="-2" r="4.4" fill="#7fae35"/>` : kind === 1 ? `<rect x="-12" y="-8" width="24" height="17" rx="8" fill="#b9670f"/><rect x="-12" y="-9" width="24" height="15" rx="7.5" fill="#ffc75a"/><path d="M-7,-6v9M0,-7v10M7,-6v9" stroke="#d98a1f" stroke-width="2"/>` : `<circle r="11.5" cy="1" fill="#7a3d10"/><circle r="11" fill="#e8c48a"/><circle r="4" cy="-1" fill="#9a5a22"/>`, t); } }
  return s;
}
const at = (s, x, y, k) => g(s, `translate(${x},${y}) scale(${k})`);
export const desserts = {
  kunafa, roll, dubai, baklava, basbousa, pudding, swiss, leches: () => leches(),
  bedford: () => at(drink(false), -58, 2, .86) + at(kunafa(), 38, 34, .72) + at(`<circle cy="-20" r="27" fill="#ecd59b"/><circle cx="-4" cy="-24" r="24" fill="#fff5d8"/><path d="M-28,-6q9,14 18,2q9,13 19,1q9,12 17,-3z" fill="#fff5d8"/>`, 34, 28, 1),
  four: () => at(pudding(), -40, -28, .66) + at(roll(), 50, -20, .62) + at(basbousa(), -44, 36, .6) + at(baklava(), 44, 40, .6),
  pistachio: () => at(drink(true), -58, 2, .86) + at(baklava(true), 50, -30, .54) + at(leches('#8fb02f', true), 34, 36, .66),
};
