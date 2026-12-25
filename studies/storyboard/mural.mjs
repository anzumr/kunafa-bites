// The whole truck mural as one 2400 x 1350 picture: Palestine by day on the left, New York by night on the right.
import { Delaunay } from 'd3-delaunay';
import { C, rng, ribbon, sample, spline, blob, path, line, g, f } from './lib.mjs';
import * as T from './things.mjs';

export const W = 2400, H = 1350, CART = [1500, 1120];

// steam rises from the kunafa, slips behind the canopy and splits day from night
const STEAM = [[1512, 930, 8], [1476, 860, 16], [1452, 770, 22], [1500, 690, 28], [1590, 640, 40], [1600, 575, 54], [1500, 520, 58], [1420, 455, 62], [1480, 385, 74], [1640, 325, 88], [1700, 240, 100], [1600, 160, 110], [1500, 80, 126], [1530, -40, 150]];

function stones() {
  const r = rng(11), pts = [], cx = [[1010, 1420, 560], [1080, 1330, 470], [1200, 1235, 360], [1340, 1175, 280], [1470, 1135, 240]];
  const mid = sample(cx, 20), n = mid.length - 1;
  for (let v = 0; v < 26; v++) for (let u = 0; u < 9; u++) pts.push([(u + .5 + (r() - .5) * .85) / 9, (v + .5 + (r() - .5) * .85) / 26]);
  const vor = Delaunay.from(pts).voronoi([0, 0, 1, 1]);
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const cell = vor.cellPolygon(i); if (!cell) continue;
    const c = cell.slice(0, -1), m = [0, 1].map(q => c.reduce((a, p) => a + p[q], 0) / c.length);
    if (Math.abs(m[0] - .5) > .46 - r() * .1) continue;
    const map = ([u, v]) => { const t = Math.min(n, Math.max(0, v * n)), a = mid[Math.floor(t)], b = mid[Math.ceil(t)], q = t % 1; return [a[0] + (b[0] - a[0]) * q + (u - .5) * (a[2] + (b[2] - a[2]) * q), a[1] + (b[1] - a[1]) * q + (u - .5) * 60]; };
    d += spline(c.map(p => map([m[0] + (p[0] - m[0]) * .76, m[1] + (p[1] - m[1]) * .76])), true, .5);
  }
  return d;
}

export const walkers = [ // [who, x, y, scale, facing, how far they still have to walk]
  ['thobe', 1010, 1258, 1.22, 1, -260], ['turban', 1150, 1190, 1.02, 1, -300], ['kid', 1090, 1052, .74, 1, -420],
  ['hijabRed', 1268, 1166, .92, 1, -260], ['abaya', 1330, 1128, .82, 1, -220], ['shirtRed', 1386, 1186, .92, 1, -200],
  ['shirtGreen', 1716, 1146, .88, -1, 260], ['gold', 1652, 1188, .95, -1, 230], ['shirtCream', 1800, 1172, .92, -1, 300], ['hijabGreen', 1880, 1230, 1.08, -1, 330],
];

export function mural({ name = true, people = true, night = 1, elder = true, id = 'm', shift = 0, steam = true } = {}) {
  const rb = ribbon(STEAM), edge = rb.center.map(p => `${f(p[0])},${f(p[1])}`).join('L');
  const pat = (k, c, w, s = 1) => `<pattern id="${id}${k}" width="240" height="240" patternUnits="userSpaceOnUse" patternTransform="scale(${s})"><g fill="none" stroke="${c}" stroke-width="${w}">${T.arabesque()}</g></pattern>`;
  const nightD = `M${edge}L${W},-60V960H1512Z`, r = rng(21);
  let stars = ''; for (let i = 0; i < 60; i++) { const x = 1640 + r() * 760, y = r() * 640; stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.4 + r() * 2.4)}"/>`; }
  let s = `<defs>${pat('s', '#5fd6f6', 3)}${pat('o', C.orangeDeep, 3.4, 1.15)}${pat('n', '#3847cf', 3)}</defs>`;
  s += path(`M0,-60H${W}V${H}H0Z`, C.sky);
  s += path('M0,560L520,470L760,560L1180,500L1530,610L1900,520L2400,580V960H0Z', C.skyDeep, 'opacity=".55"') + path('M60,210L360,120L300,190L560,150L420,250L640,240L300,330L380,262L120,300L210,232Z', C.skyPale, 'opacity=".7"') + path('M840,560L1100,500L1040,556L1260,540L1010,620L1070,574Z', C.skyPale, 'opacity=".6"');
  s += path(`M0,-60H${W}V960H0Z`, `url(#${id}s)`);
  if (night) s += `<g opacity="${night}">${path(nightD, C.indigo)}${path(nightD, `url(#${id}n)`)}<g fill="#fff8d6">${stars}</g>${g(T.skyline(5, 640), 'translate(1720,930) scale(1.06)')}</g>`;
  // land
  s += path('M0,880C300,850 700,868 1100,880C1300,850 1500,846 1720,900H2400V1000H0Z', C.green);
  s += path('M0,944C160,908 330,900 560,904C820,908 1010,930 1200,948L2400,960V1350H0Z', C.orange) + path('M0,944C160,908 330,900 560,904C820,908 1010,930 1200,948L2400,960V1350H0Z', `url(#${id}o)`);
  s += g(T.dome(), 'translate(520,912) scale(1.42)') + g(T.flag(), 'translate(236,926) scale(1.36)');
  s += g(T.tree(4, 150, 130, 50), 'translate(900,944) scale(1.05)') + g(T.tree(9, 200, 170, 56), 'translate(1040,962) scale(1.05)');
  s += path('M1130,1000C1180,900 1290,868 1420,872C1560,866 1680,890 1760,960L1700,1040H1180Z', C.oliveDeep);
  s += path('M620,1106C700,1030 830,1014 930,1034C1010,1050 1080,1054 1150,1040C1110,1090 1020,1120 900,1128C780,1140 680,1136 620,1106Z', C.olive);
  // New York side: pavement, park, asphalt
  s += path('M1560,1062C1700,1010 1980,960 2400,948V1350H1500C1590,1300 1560,1180 1560,1062Z', C.walk);
  s += path('M1960,1016C2010,960 2060,1000 2086,960C2120,930 2160,980 2190,952C2230,930 2270,970 2300,950L2400,940V1120L2270,1160Z', C.olive) + path('M2100,1040L2400,1000V1120L2270,1160Z', C.oliveDeep);
  s += path('M1520,1130C1760,1120 2010,1190 2210,1350H1640C1650,1260 1600,1180 1520,1130Z', C.road) + path('M1660,1158L1748,1182L1760,1202L1668,1174ZM1812,1206L1896,1246L1902,1272L1816,1228ZM1956,1282L2050,1346L2020,1350L1950,1308Z', '#f7b21b');
  s += path(stones(), C.stone);
  s += path('M0,1130C180,1056 420,1070 560,1120C720,1180 800,1270 830,1350H0Z', C.green) + path('M0,1220C160,1160 360,1176 500,1250C580,1292 640,1330 660,1350H0Z', C.oliveDeep);
  s += path('M1180,1350C1230,1262 1390,1218 1520,1262C1610,1290 1650,1330 1656,1350Z', C.olive);
  // steam passes behind the canopy, so it is drawn first
  if (steam) s += path(rb.d, C.smoke, 'class="steam"');
  s += g(T.cart(), `translate(${CART}) scale(1.02)`);
  if (people) for (const [w, x, y, k, dir, d] of [...walkers].sort((a, b) => a[2] - b[2])) s += g(`<g class="walker">${T.people[w]()}</g>`, `translate(${x + d * shift},${y}) scale(${k * dir},${k})`);
  s += g(T.poppies(3, 560, 110, 26), 'translate(330,1206)') + g(T.poppies(8, 300, 50, 12), 'translate(1240,1288)');
  if (elder) s += g(T.elder(), 'translate(214,1380) scale(1.12)');
  if (name) s += g(T.wordmark(), 'translate(150,330) scale(1.22)');
  return s;
}
export const steamPath = () => ribbon(STEAM);

// The hero dessert, seen from the front of the tray with a slice being pulled up. Centre (0,0), about 560 wide.
export function kunafa({ lift = 1 } = {}) {
  const r = rng(7); let hair = '', nuts = '';
  for (let i = 0; i < 190; i++) { const a = r() * 6.28, q = Math.sqrt(r()), x = Math.cos(a) * 246 * q, y = Math.sin(a) * 88 * q; hair += `M${f(x)},${f(y)}q${f((r() - .5) * 26)},${f((r() - .5) * 14)} ${f((r() - .5) * 46)},${f((r() - .5) * 16)}`; }
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, q = Math.sqrt(r()); nuts += `<ellipse cx="${f(-40 + Math.cos(a) * 74 * q)}" cy="${f(-6 + Math.sin(a) * 24 * q)}" rx="${f(4 + r() * 5)}" ry="${f(3 + r() * 3)}" fill="${['#8fbf3a', '#6d9a2c', '#a9d154', '#55801f'][i % 4]}" transform="rotate(${f(r() * 90)} ${f(-40 + Math.cos(a) * 74 * q)} ${f(-6 + Math.sin(a) * 24 * q)})"/>`; }
  const u = 150 * lift;
  return `<ellipse cy="66" rx="330" ry="112" fill="#3a0811" opacity=".35"/><ellipse cy="50" rx="322" ry="112" fill="#d5dae2"/><ellipse cy="44" rx="304" ry="102" fill="#eef1f5"/>` +
    path('M-252,0V40C-252,152 252,152 252,40V0Z', '#c9570c') + path('M-252,14V34C-252,146 252,146 252,34V14C252,126 -252,126 -252,14Z', '#fbe9a6') +
    `<ellipse rx="252" ry="92" fill="#f28a1c"/><ellipse cx="-20" cy="-8" rx="214" ry="70" fill="#fb9f2c"/>` + line(hair, '#d9690f', 2.6, 'opacity=".75"') + line(hair, '#ffc45e', 1.6, 'opacity=".7" transform="translate(3,-3)"') + nuts +
    // slice on its way up, cheese stretching
    path(`M70,46C90,${40 - u * .4} 96,${20 - u * .7} 104,${8 - u}H214C214,${20 - u * .7} 226,${30 - u * .4} 238,14C220,60 140,96 70,46Z`, '#fbe9a6') + path(`M112,${8 - u}C108,${30 - u * .5} 116,10 100,52C130,40 128,${10 - u * .3} 138,${8 - u}Z`, '#fff7cf') + path(`M176,${8 - u}C178,${40 - u * .6} 186,10 200,42C196,0 206,${20 - u * .6} 206,${8 - u}Z`, '#e8cf7c') +
    path(`M84,${-18 - u}L238,${-34 - u}L252,${4 - u}L96,${28 - u}Z`, '#fbe9a6') + path(`M84,${-18 - u}L96,${28 - u}V${10 - u}L84,${-32 - u}Z`, '#c9570c') + path(`M84,${-32 - u}L214,${-66 - u}L252,${-14 - u}L96,${12 - u}Z`, '#f28a1c') + path(`M84,${-32 - u}L214,${-66 - u}L224,${-52 - u}L90,${-20 - u}Z`, '#fdb043') + path(`M96,${12 - u}L252,${-14 - u}V${-2 - u}L96,${24 - u}Z`, '#c9570c');
}
