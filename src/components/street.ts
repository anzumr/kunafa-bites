/** The truck pulls up under the train when "Find the truck" comes into view. */
import { clamp, lerp } from '../scene/base.js';
import { layout } from '../scene/mural.js';
import { load, street, truck } from '../scene/truck.js';
import { calm, stage } from '../scene/stage';
import { at, END } from '../opening/timeline';

export async function start() {
  const box = document.getElementById('street'); if (!box) return;
  await new Promise<void>(near => { new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); near(); } }, { rootMargin: '1200px' }).observe(box); });
  await load();
  const L = layout({ w: 1780, h: 1000 }), scene = at(END, L); let t0 = Infinity;
  stage(box.querySelector('canvas')!, (pen, w, h, now) => {
    const t = calm.matches ? 9 : Math.max(0, now - t0), aspect = w / h, wide = clamp((aspect - 0.8) / 1.2);
    // the camera: the whole truck on a wide screen, the painted side on a narrow one; the road is always at the bottom
    const vw = Math.max(lerp(3300, 4500, wide), 2150 * aspect), vh = vw / aspect, V = { x: lerp(800, 860, wide) - vw / 2, y: 1900 - vh, w: vw, h: vh }, k = w / vw;
    pen.scale(k, k); pen.translate(-V.x, -V.y); street(pen, V, calm.matches ? 1.3 : t % 26);
    const u = clamp(t / 1.9), stop = t - 1.75, rock = stop > 0 ? Math.exp(-stop * 3.4) * Math.sin(stop * 9) * -0.016 : 0.004 * (1 - u) * Math.sin(t * 20);
    truck(pen, L, { ...scene, clock: calm.matches ? 0 : now, truck: { x: t0 === Infinity && !calm.matches ? 9000 : (1 - u) ** 3 * (vw * 0.5 + 3300), tilt: rock, bounce: Math.sin(t * 46) * 5 * (1 - u), dust: clamp((t - 1.45) / 1.05) % 1 } });
  }, () => { t0 = performance.now() / 1000; }, 0.35);
  box.dataset.live = '';
}
