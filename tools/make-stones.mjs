import { Delaunay } from 'd3-delaunay';
import { writeFileSync } from 'node:fs';
import { rng, sample, spline } from '../src/art/lib.js';
const r = rng(11), pts = [], mid = sample([[960, 1500, 640], [1030, 1400, 540], [1110, 1310, 440], [1215, 1232, 350], [1345, 1178, 290], [1480, 1142, 250]], 20), n = mid.length - 1;
for (let v = 0; v < 28; v++) for (let u = 0; u < 8; u++) pts.push([(u + .5 + (r() - .5) * .85) / 8, (v + .5 + (r() - .5) * .85) / 28]);
const vor = Delaunay.from(pts).voronoi([0, 0, 1, 1]); let d = '';
pts.forEach((_, i) => {
  const cell = vor.cellPolygon(i); if (!cell) return;
  const c = cell.slice(0, -1), m = [0, 1].map(q => c.reduce((a, p) => a + p[q], 0) / c.length);
  if (Math.abs(m[0] - .5) > .46 - r() * .1) return;
  const map = ([u, v]) => { const t = Math.min(n, Math.max(0, v * n)), a = mid[Math.floor(t)], b = mid[Math.ceil(t)], q = t % 1; return [a[0] + (b[0] - a[0]) * q + (u - .5) * (a[2] + (b[2] - a[2]) * q), a[1] + (b[1] - a[1]) * q + (u - .5) * 60]; };
  d += spline(c.map(p => map([m[0] + (p[0] - m[0]) * .76, m[1] + (p[1] - m[1]) * .76])), true, .5);
});
writeFileSync(new URL('../src/art/stones.js', import.meta.url), `// Cobblestones of the path. Made by tools/make-stones.mjs.\nexport const STONES = '${d}';\n`);
