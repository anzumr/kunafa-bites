import { layout, load, mural, name, spill, street, truck } from './scene.js';
import { OPENINGS } from './openings.js';

const $ = id => document.getElementById(id), stage = $('stage'), cv = $('art'), x = cv.getContext('2d', { alpha: false });
let which = Math.max(0, OPENINGS.findIndex(o => '#' + o.id === location.hash)), t = 0, playing = false, last = 0, idle = 0, W = 0, H = 0, L, scale = 1, slow = 0, frames = 0, ready = false;

function size() {
  const r = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1) * scale;
  W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); L = layout(W / H); draw();
}
export function draw() {
  if (!ready) return;
  const o = OPENINGS[which], s = o.at(Math.min(t, o.end), L), c = s.cam, k = cv.width / c.w, V = { x: c.cx - c.w / 2, y: c.cy - c.h / 2, w: c.w, h: c.h };
  s.clock = s.clock ?? t + idle;
  x.setTransform(k, 0, 0, k, -V.x * k, -V.y * k);
  if (s.truck && s.spill < 1) { street(x, V, Math.min(t, o.end)); truck(x, V, L, s); spill(x, V, L, s); } else mural(x, V, L, s);
  const d = cv.width / W; x.setTransform(d, 0, 0, d, 0, 0); name(x, W, H, s.name, s.tag);
  $('seek').value = Math.min(t, o.end) / o.end * 1000; $('seek').style.setProperty('--p', Math.min(1, t / o.end) * 100 + '%');
  const b = [...o.beats].reverse().find(b => b[0] <= t + .001)[1]; if ($('beat').textContent !== b) $('beat').textContent = b;
}
function tick(now) {
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), real = now - last; last = now;
  if (ready && !document.hidden) {
    if (playing) { t += dt; if (t >= OPENINGS[which].end) { t = OPENINGS[which].end; play(false); } } else if (t >= OPENINGS[which].end) idle += dt;
    if (playing || t >= OPENINGS[which].end) draw();
    // struggling device: draw fewer pixels instead of dropping frames
    if (playing && ++frames > 12) { slow = real > 28 ? slow + 1 : Math.max(0, slow - .5); if (slow > 14 && scale > .5) { scale *= .75; slow = 0; frames = 0; size(); } }
  }
  requestAnimationFrame(tick);
}
function play(on) { playing = on; if (on && t >= OPENINGS[which].end) { t = 0; idle = 0; } const end = !on && t >= OPENINGS[which].end; $('play').textContent = on ? 'Pause' : end ? 'Replay' : 'Play'; }
function pick(i, go = true) { which = i; t = 0; idle = 0; frames = 0; document.querySelectorAll('#tabs button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); try { history.replaceState(null, '', '#' + OPENINGS[i].id); } catch {} play(go); draw(); }

$('tabs').innerHTML = OPENINGS.map((o, i) => `<button type="button"><b>${'ABC'[i]}</b><span>${o.name}</span></button>`).join('');
document.querySelectorAll('#tabs button').forEach((b, i) => b.onclick = () => pick(i));
$('play').onclick = () => { play(!playing); draw(); };
$('seek').oninput = e => { play(false); t = e.target.value / 1000 * OPENINGS[which].end; play(false); draw(); };
$('phone').onclick = () => { const on = document.body.classList.toggle('phone'); $('phone').setAttribute('aria-pressed', on); size(); pick(which); };
addEventListener('keydown', e => { if (e.target.id === 'seek') return; if ('123'.includes(e.key)) pick(+e.key - 1); if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('play').click(); } });
new ResizeObserver(size).observe(stage);

const wide = Math.min(2, devicePixelRatio || 1) * innerWidth > 1300 ? 2.6 : 2;
try {
  await Promise.all([load(wide, p => $('load').style.setProperty('--p', p * 100 + '%')), document.fonts.load('40px Rakkas')]);
  ready = true; $('load').remove(); size(); pick(which); last = performance.now(); requestAnimationFrame(tick);
} catch (e) { console.error(e); $('load').textContent = 'The artwork did not load. Refresh the page to try again.'; }
// for tests and review: jump to any moment
globalThis.review = { go(i, at) { pick(i, false); t = at; play(false); draw(); }, ends: OPENINGS.map(o => o.end), get state() { return { which, t, playing, scale }; } };
