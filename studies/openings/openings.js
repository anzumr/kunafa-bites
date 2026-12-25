// The three openings. Each one answers: at time t, where is the camera and what is happening?
import { clamp, lerp } from './scene.js';
const seg = (t, a, b) => clamp((t - a) / (b - a)), io = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3, sm = t => t * t * (3 - 2 * t);
const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
// smooth track through [time, value] keys that never overshoots (monotone cubic)
function track(t, keys) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0])), m = keys.map((_, i) => i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  const i = keys.findIndex(k => k[0] > t) - 1, h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h;
  return (2 * u ** 3 - 3 * u ** 2 + 1) * keys[i][1] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * keys[i + 1][1] + (u ** 3 - u ** 2) * h * m[i + 1];
}
const logs = k => k.map(([t, v]) => [t, Math.log(v)]), zoom = (t, k) => Math.exp(track(t, logs(k)));
// everybody sets off at slightly different times and slows down on arrival
const crowd = (t, a, b) => i => { const s = a + (i * 7 % 5) * .13, e = b - (i * 3 % 4) * .16, u = seg(t, s, e), p = u < .8 ? u / .9 : 1 - (1 - u) ** 2 / .36 * (1 - .8 / .9) * .36 / .04; return { p: clamp(p), v: u <= 0 || u >= 1 ? 0 : Math.min(1, u * 8, (1 - u) * 5) }; };
const base = { night: 1, side: 'curtain', city: 1, steam: 1, lift: 0, glow: 1, far: 1, elder: 1, name: 0, tag: 0 };

const mixDome = (a, b, e) => ({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), k: lerp(a.k, b.k, e) });
// the boy runs the whole path and stops right in front of the cart
function kidRun(t, a, b, x0 = 690) { const k = seg(t, a, b), e = k < .85 ? k * 1.02 : 1 - (1 - k) ** 2 / .0225 * .133; return { x: lerp(x0, 1476, clamp(e)), y: lerp(1126, 1212, sm(Math.min(1, k * 2.4))), v: k > 0 && k < 1 ? Math.min(1, k * 14, (1 - k) * 8) : 0 }; }

export const OPENINGS = [
  { id: 'walk', name: 'Walk to the cart', end: 8, beats: [[0, 'Morning at the golden dome'], [.7, 'The boy runs ahead, neighbors follow'], [3, 'Night falls over New York'], [3.9, 'The slice lifts'], [5.1, 'Steam climbs and the whole mural appears'], [6.4, 'The name is painted']],
    at(t, L) {
      const H = L.home, a = L.a, x0 = 540, q = Math.max(1, L.aspect / 1.74), w = zoom(t, [[0, lerp(560, 1340, a) * q], [1, lerp(545, 1290, a) * q], [2.6, lerp(640, 1060, a) * q], [3.2, lerp(560, 860, a) * q], [4.1, lerp(218, 300, a)], [4.95, lerp(206, 288, a)], [6.6, H.w]]);
      const cx = track(t, [[0, x0], [.8, x0 + 40], [3.4, 1420], [4.1, lerp(1503, 1484, a)], [4.95, lerp(1503, 1486, a)], [6.6, H.cx]]);
      const cy = track(t, [[0, lerp(860, 878, a)], [1.2, 880], [3.2, lerp(870, 935, a)], [4.1, 962], [4.95, 960], [6.6, H.cy]]);
      const e = clamp((cx - x0) / (1420 - x0)); // the dome drifts slower than the path, so it feels far away
      return { ...base, cam: { cx, cy, w, h: w / L.aspect }, dome: mixDome({ x: x0, y: 912, k: lerp(1.1, 1.42, a) }, L.dome, t > 3.4 ? 1 : sm(e)), night: io(seg(t, 2.6, 3.9)), city: out(seg(t, 2.9, 4.2)), glow: sm(seg(t, 2.9, 3.7)),
        steam: t < 4.5 ? .12 * sm(seg(t, 3.5, 4.5)) : lerp(.12, 1, sm(seg(t, 4.5, 6.4))), lift: io(seg(t, 4, 5)) * (1 - io(seg(t, 6.1, 7))), walk: crowd(t, .2, 5.6), far: 1.75, kid: kidRun(t, .5, 3.9), elder: out(seg(t, 5.2, 6.6)), name: seg(t, 6.3, 7.5), tag: io(seg(t, 7.3, 7.9)) };
    } },
  { id: 'steam', name: 'Follow the steam', end: 7.8, beats: [[0, 'A slice lifts and the cheese stretches'], [1.7, 'Up with the steam'], [3, 'Day turns to night behind it'], [4.5, 'The whole mural appears'], [5.8, 'The name is painted']],
    at(t, L) {
      const H = L.home, a = L.a, T = L.tall, w = zoom(t, [[0, lerp(112, 200, a)], [1.5, lerp(150, 236, a)], [2.3, lerp(330, 620, a)], [3.4, lerp(620, 1080, a)], [4.4, lerp(720, 1300, a)], [6, H.w]]);
      const cx = track(t, [[0, 1486], [1.5, lerp(1494, 1486, a)], [2.3, 1500], [3, 1545], [3.8, T ? 1500 : 1590], [4.4, T ? 1540 : 1620], [6, H.cx]]), cy = track(t, [[0, 964], [1.4, 958], [2.3, 790], [3.2, 560], [4.2, T ? 470 : 400], [4.5, T ? 470 : 410], [6, H.cy]]);
      return { ...base, side: 'flood', cam: { cx, cy, w, h: w / L.aspect }, night: sm(seg(t, 2.7, 5)) ** 1.3, city: out(seg(t, 3.3, 4.9)), glow: sm(seg(t, 3, 4.2)) * .6 + .4, steam: track(t, [[.2, .02], [1.4, .1], [2.3, .34], [3.3, .66], [4.4, 1]]),
        lift: io(seg(t, .25, 1.45)) * (1 - io(seg(t, 5.2, 6.2))), walk: crowd(t, 3.9, 7), elder: out(seg(t, 4.8, 6)), kid: kidRun(t, 4, 6.7, 760), name: seg(t, 5.7, 7), tag: io(seg(t, 6.9, 7.5)) };
    } },
  { id: 'truck', name: 'The truck pulls up', end: 8, beats: [[0, 'The truck pulls in under the tracks'], [2, 'The painting on its side wakes up'], [3.5, 'The paint spills off the truck'], [4.8, 'You are inside the mural'], [5.9, 'The name is painted']],
    at(t, L) {
      const H = L.home, a = L.a, w0 = Math.max(lerp(3080, 4900, a), L.aspect > 1.8 ? 2500 * L.aspect : 0), h0 = w0 / L.aspect, cx0 = lerp(780, 860, a), cy0 = lerp(260, 1960 - h0 / 2, clamp(a * 1.4));
      const e = io(seg(t, 3.5, 5.3)), w = Math.exp(lerp(Math.log(w0 * (1 - .08 * sm(seg(t, 1.6, 3.7)))), Math.log(H.w), e)), cx = lerp(cx0, H.cx, e), cy = lerp(cy0, H.cy, e);
      const u = seg(t, .1, 1.9), roll = (1 - out(u)) * (w0 * .5 + 3300), stop = t - 1.72, rock = stop > 0 ? Math.exp(-stop * 3.4) * Math.sin(stop * 9) * -.016 : .004 * (1 - u) * Math.sin(t * 20);
      return { ...base, cam: { cx, cy, w, h: w / L.aspect }, dome: mixDome({ x: 520, y: 912, k: 1.42 }, L.dome, io(seg(t, 3.7, 5.2))), walk: crowd(t, 2.1, 7), far: 1.15, kid: kidRun(t, 2.2, 6.2, 780), lift: io(seg(t, 5, 5.9)) * (1 - io(seg(t, 6.6, 7.4))), steam: lerp(lerp(.8, .845, a), .96, io(seg(t, 2, 3.8))) + .04 * io(seg(t, 4.7, 5.5)),
        truck: { x: roll, tilt: rock, bounce: Math.sin(t * 46) * 5 * (1 - u), dust: seg(t, 1.45, 2.5), free: seg(t, 2, 2.3), plates: 1 - sm(seg(t, 4.5, 5.3)) }, spill: io(seg(t, 3.7, 5.2)), name: seg(t, 5.8, 7.1), tag: io(seg(t, 7, 7.6)) };
    } },
];
