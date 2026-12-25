/**
 * Runs the opening. Three rules:
 *  1. The finished scene must always be reachable: any failure lands there, or on the still picture, never on a blank page.
 *  2. One function draws every moment, so playing, scrubbing, resting and testing cannot disagree.
 *  3. Everything that happens is announced as a `kb:intro` event and a performance mark, so it can be measured.
 */
import { layout, load, mural } from '../scene/mural.js';
import { name } from '../scene/name.js';
import { at, END } from './timeline';
import { FrameMonitor } from './health';

type EventName = 'rest' | 'start' | 'complete' | 'skip' | 'lite' | 'error';
const root = document.documentElement, el = (id: string) => document.getElementById(id)!;
const hero = el('hero'), hill = el('hill'), canvas = el('mural') as HTMLCanvasElement, pen = canvas.getContext('2d', { alpha: false })!, tagline = canvas.dataset.tagline!;
export const log: { name: EventName; at: number; detail?: string }[] = [], monitor = new FrameMonitor();
export const clock = { t: END, speed: 1, paused: false };

function emit(name: EventName, detail?: string) {
  const e = { name, at: Math.round(performance.now()), detail };
  log.push(e); performance.mark(`kb:intro:${name}`);
  dispatchEvent(new CustomEvent('kb:intro', { detail: e }));
}

let L: ReturnType<typeof layout>, W = 0, H = 0, sharp = 1, ready = false, idle = 0, seen = true;
function measure() {
  W = hero.clientWidth; H = hero.clientHeight; L = layout({ w: W, h: H, foot: hill.offsetHeight - 30 });
  const dpr = Math.min(2, devicePixelRatio || 1) * sharp; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
}
export function draw() {
  if (!ready) return;
  const s = at(clock.t, L), c = s.cam, k = canvas.width / c.w, V = { x: c.cx - c.w / 2, y: c.cy - c.h / 2, w: c.w, h: c.h }, d = canvas.width / W;
  pen.setTransform(k, 0, 0, k, -V.x * k, -V.y * k); mural(pen, V, L, { ...s, clock: clock.t + idle });
  pen.setTransform(d, 0, 0, d, 0, 0); name(pen, W, L.free, s.name, s.tag, tagline);
  clock.t < END ? root.style.setProperty('--rise', String(s.hill)) : root.style.removeProperty('--rise');
}

function finish(how: 'complete' | 'skip', detail?: string) {
  if (root.dataset.state !== 'playing') return;
  clock.t = END; draw(); root.dataset.state = 'done'; emit(how, detail);
}
export function play() {
  clock.t = 0; clock.paused = false; idle = 0; monitor.reset(); scrollTo(0, 0); draw();
  root.dataset.intro = 'play'; root.dataset.state = 'playing'; emit('start');
}
function rest() { clock.t = END; draw(); root.dataset.intro = 'still'; root.dataset.state = 'done'; emit('rest', root.dataset.why || undefined); }

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let last = 0, owed = 0;
function tick(now: number) {
  requestAnimationFrame(tick);
  const real = now - last, dt = clamp01(real / 1000); last = now;
  if (root.dataset.state === 'playing') {
    if (clock.paused) return;
    clock.t = Math.min(END, clock.t + dt * clock.speed); draw();
    if (clock.t >= END) return finish('complete');
    // a struggling device gets fewer pixels, not fewer frames; if even that is too much, it gets the finished scene
    if (monitor.sample(real) === 'slow') {
      monitor.reset();
      if (sharp > 0.5) { sharp *= 0.75; measure(); draw(); emit('lite', `sharpness ${Math.round(sharp * 100)}%`); } else if (real > 90) finish('skip', 'too slow, finishing');
    }
  } else if (root.dataset.state === 'done' && ready && seen && !calm.matches) {
    // afterwards the steam, flag and stars keep moving, at half the frames to spare the battery
    owed += dt; if (owed < 1 / 31) return; idle += owed; owed = 0; draw();
  }
}
const clamp01 = (v: number) => Math.max(0, Math.min(0.05, v));

// No skip button, by choice. Escape, reaching a link with the keyboard, or scrolling away ends it.
addEventListener('keydown', e => { if (e.key === 'Escape') finish('skip'); });
hill.addEventListener('focusin', () => finish('skip'));
addEventListener('scroll', () => { if (scrollY > H * 0.35) finish('skip', 'scrolled on'); }, { passive: true });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(hero);

export async function start() {
  const wantsIntro = root.dataset.intro === 'play' && root.dataset.state === 'loading';
  if (wantsIntro) history.scrollRestoration = 'manual';
  try {
    measure();
    await Promise.all([load(Math.min(2, devicePixelRatio || 1) * innerWidth > 1300 ? 2.6 : 2), Promise.race([document.fonts.load('40px Rakkas'), new Promise(r => setTimeout(r, 1500))])]);
    ready = true; new ResizeObserver(() => { measure(); draw(); }).observe(hero);
    // the page head gives up after 5 seconds and shows the still picture; by then it is too late to start
    wantsIntro && root.dataset.state === 'loading' ? play() : rest();
    requestAnimationFrame(tick);
  } catch (e) { root.dataset.intro = 'failed'; root.dataset.state = 'done'; emit('error', String(e)); }
}
