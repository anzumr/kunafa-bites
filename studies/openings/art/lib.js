// Small drawing helpers shared by every illustration.
export const C = {
  sky: '#45cbf1', skyDeep: '#22b3e6', skyPale: '#86dff7',
  indigo: '#2d3bc0', indigoDeep: '#222c9c', skyline: '#1a2577', walk: '#a3b5f4', road: '#17183a',
  smoke: '#f1eb9b', smokeShade: '#dcd37a',
  orange: '#ff8408', orangeDeep: '#f07400', stone: '#b9690a',
  maroon: '#5f1020', maroonDeep: '#3a0811', rust: '#8e2318',
  green: '#5da52e', olive: '#3f6b1d', oliveDeep: '#2e4a17',
  gold: '#f9bf12', goldShade: '#df9606', goldLight: '#ffdc55',
  blue: '#2173dc', blueShade: '#1757b4', blueLight: '#4b95ee',
  cream: '#f8f0c0', creamShade: '#ddd092', white: '#fffdf2', ink: '#1d0b10', red: '#e2282e',
};

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const n = v => +v.toFixed(1);
export const f = n;

// Catmull-Rom spline through points -> cubic path. k = tension (0 straight, 1 loose).
export function spline(p, closed = false, k = 1) {
  const m = p.length, at = i => closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))];
  let d = `M${n(p[0][0])},${n(p[0][1])}`;
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6 * k)},${n(b[1] + (c[1] - a[1]) / 6 * k)} ${n(c[0] - (e[0] - b[0]) / 6 * k)},${n(c[1] - (e[1] - b[1]) / 6 * k)} ${n(c[0])},${n(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

// Sample a centreline [x,y,width] into dense points, for ribbons and paths.
export function sample(p, per = 14) {
  const out = [], at = i => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < per; j++) {
    const t = j / per, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
  }
  out.push([...p.at(-1)]);
  return out;
}

// Variable-width ribbon. Returns both edges so the night sky can hug one of them.
export function ribbon(center, per = 12) {
  const s = sample(center, per), L = [], R = [];
  s.forEach(([x, y, w], i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    L.push([x + dy / l * w / 2, y - dx / l * w / 2]); R.push([x - dy / l * w / 2, y + dx / l * w / 2]);
  });
  const poly = pts => pts.map(q => `${n(q[0])},${n(q[1])}`).join('L');
  return { d: `M${poly(L)}L${poly(R.slice().reverse())}Z`, center: s, left: L, right: R };
}

export function blob(cx, cy, rx, ry, r, { spikes = 22, rough = .16, k = .55 } = {}) {
  const p = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = i / (spikes * 2) * Math.PI * 2, m = 1 + (i % 2 ? rough : -rough) * (.35 + r() * .9) + (r() - .5) * rough;
    p.push([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]);
  }
  return spline(p, true, k);
}
export const path = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`;
export const line = (d, stroke, w, x = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
export const g = (inner, t = '', x = '') => `<g${t ? ` transform="${t}"` : ''}${x ? ' ' + x : ''}>${inner}</g>`;
