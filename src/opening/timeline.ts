/** The opening, "Walk to the cart": at time t (seconds), where is the camera and what is happening? The last moment is the home page. */
import { clamp, lerp } from '../scene/base.js';
import type { layout } from '../scene/mural.js';

type Layout = ReturnType<typeof layout>;
type Keys = [time: number, value: number][];
type Dome = { x: number; y: number; k: number };
export const END = 8;
export const BEATS: [number, string][] = [[0, 'Morning at the golden dome'], [0.7, 'The boy runs ahead, neighbors follow'], [3, 'Night falls over New York'], [3.9, 'The slice lifts'], [5.1, 'Steam climbs, the whole mural appears'], [6.3, 'The name is painted']];

const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const io = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t: number) => 1 - (1 - t) ** 3, sm = (t: number) => t * t * (3 - 2 * t);
export const ease = { seg, io, out, sm };

/** A smooth line through [time, value] keys that never overshoots them (monotone cubic). */
export function track(t: number, keys: Keys): number {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  const i = keys.findIndex(k => k[0] > t) - 1, h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h;
  return (2 * u ** 3 - 3 * u ** 2 + 1) * keys[i][1] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * keys[i + 1][1] + (u ** 3 - u ** 2) * h * m[i + 1];
}
/** Zooming feels even when it is even in proportion, so widths are followed on a log scale. */
const zoom = (t: number, keys: Keys) => Math.exp(track(t, keys.map(([a, v]) => [a, Math.log(v)])));

/** Everybody sets off at a slightly different time and slows down on arrival. p: how far along, v: how much they are moving. */
const crowd = (t: number, a: number, b: number) => (i: number) => {
  const u = seg(t, a + ((i * 7) % 5) * 0.13, b - ((i * 3) % 4) * 0.16);
  return { p: clamp(u < 0.8 ? u / 0.9 : 1 - ((1 - u) ** 2 / 0.04) * (1 / 9)), v: u <= 0 || u >= 1 ? 0 : Math.min(1, u * 8, (1 - u) * 5) };
};
/** The boy runs the whole path and stops right in front of the cart. */
function boy(t: number, a: number, b: number) {
  const k = seg(t, a, b), e = k < 0.85 ? k * 1.02 : 1 - ((1 - k) ** 2 / 0.0225) * 0.133;
  return { x: lerp(690, 1476, clamp(e)), y: lerp(1126, 1212, sm(Math.min(1, k * 2.4))), v: k > 0 && k < 1 ? Math.min(1, k * 14, (1 - k) * 8) : 0 };
}
const between = (a: Dome, b: Dome, e: number): Dome => ({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), k: lerp(a.k, b.k, e) });

export function at(t: number, L: Layout) {
  const H = L.home, a = L.a, x0 = 540, q = Math.max(1, L.aspect / 1.74);
  const w = zoom(t, [[0, lerp(560, 1340, a) * q], [1, lerp(545, 1290, a) * q], [2.6, lerp(640, 1060, a) * q], [3.2, lerp(560, 860, a) * q], [4.1, lerp(218, 300, a)], [4.95, lerp(206, 288, a)], [6.6, H.w]]);
  const cx = track(t, [[0, x0], [0.8, x0 + 40], [3.4, 1420], [4.1, lerp(1503, 1484, a)], [4.95, lerp(1503, 1486, a)], [6.6, H.cx]]);
  const cy = track(t, [[0, lerp(860, 878, a)], [1.2, 880], [3.2, lerp(870, 935, a)], [4.1, 962], [4.95, 960], [6.6, H.cy]]);
  const near: Dome = { x: x0, y: 912, k: lerp(1.1, 1.42, a) };
  return {
    cam: { cx, cy, w, h: w / L.aspect },
    dome: between(near, L.dome, t > 3.4 ? 1 : sm(clamp((cx - x0) / (1420 - x0)))), // it drifts slower than the path, so it feels far away
    night: io(seg(t, 2.6, 3.9)), city: out(seg(t, 2.9, 4.2)), glow: sm(seg(t, 2.9, 3.7)),
    steam: t < 4.5 ? 0.12 * sm(seg(t, 3.5, 4.5)) : lerp(0.12, 1, sm(seg(t, 4.5, 6.4))),
    lift: io(seg(t, 4, 5)) * (1 - io(seg(t, 6.1, 7))),
    walk: crowd(t, 0.2, 5.6), far: 1.75, kid: boy(t, 0.5, 3.9), elder: out(seg(t, 5.2, 6.6)),
    /** How much of the name is painted, how far the ribbon has unrolled, and how far the hill with the buttons has risen. */
    name: seg(t, 6.3, 7.5), tag: io(seg(t, 7.3, 7.9)), hill: out(seg(t, 6.2, 7.2)),
  };
}
