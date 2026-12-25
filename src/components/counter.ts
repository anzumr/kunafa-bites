/** The kunafa on the counter: pick a sauce, add ice cream, and the slice lifts. */
import { clamp, lerp } from '../scene/base.js';
import { kunafa } from '../scene/kunafa.js';
import { calm, stage } from '../scene/stage';
import { orderLine, sauces } from '../config/menu';

type Dial = 'lift' | 'pour' | 'scoop';
const io = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const dials: Record<Dial, { from: number; to: number; at: number; ms: number }> = { lift: { from: 0, to: 0, at: 0, ms: 1 }, pour: { from: 0, to: 0, at: 0, ms: 1 }, scoop: { from: 0, to: 0, at: 0, ms: 1 } };
const read = (d: Dial, now = performance.now()) => { const q = dials[d]; return lerp(q.from, q.to, io(clamp((now - q.at) / q.ms))); };
/** Turns a dial smoothly and resolves when it gets there. */
function turn(d: Dial, to: number, ms: number) {
  const now = performance.now(); dials[d] = { from: read(d, now), to, at: now, ms: calm.matches ? 1 : ms };
  return new Promise(r => setTimeout(r, calm.matches ? 0 : ms));
}

export function start() {
  const box = document.getElementById('dish'); if (!box) return;
  const canvas = box.querySelector('canvas')!, form = document.querySelector<HTMLFormElement>('#toppings')!, line = document.getElementById('order-line')!;
  let sauce: string | null = null, order = 0; const asked: { sauce: string | null; scoop: boolean } = { sauce: null, scoop: false };
  async function serve(next: string | null, scoop: boolean) {
    const mine = ++order, current = () => mine === order;
    if (read('lift') > 0.02) await turn('lift', 0, 420);
    if (!current()) return;
    if (scoop !== dials.scoop.to > 0) await turn('scoop', scoop ? 1 : 0, scoop ? 620 : 200);
    if (!current()) return;
    if (next !== sauce) { if (sauce) await turn('pour', 0, 260); if (!current()) return; sauce = next; if (next) await turn('pour', 1, 1100); }
    if (current()) turn('lift', 0.94, 1150);
  }
  stage(canvas, (pen, w, h, now) => {
    const k = Math.min(w / 700, h / 500); pen.translate(w / 2, h - 176 * k); pen.scale(k, k);
    const lift = read('lift') + (dials.lift.to ? Math.sin(now * 1.6) * 0.012 * read('lift') : 0);
    kunafa(pen, lift, calm.matches ? 0 : now * 0.5, { sauce, pour: read('pour'), scoop: read('scoop') });
  }, () => { if (!order) serve(null, false); });
  box.dataset.live = '';
  form.addEventListener('change', () => {
    const data = new FormData(form), id = String(data.get('sauce') || ''), scoop = data.has('ice');
    line.textContent = orderLine(String(data.get('style')), sauces.find(s => s.id === id)?.name ?? null, scoop); if ((id || null) !== asked.sauce || scoop !== asked.scoop) serve(asked.sauce = id || null, asked.scoop = scoop);
  });
  canvas.addEventListener('click', () => { const now = sauce; turn('lift', 0, 420).then(() => { if (sauce === now) turn('lift', 0.94, 1150); }); });
}
