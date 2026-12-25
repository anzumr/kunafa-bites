/** Review controls, shown only with ?debug in the address: play, half speed, scrub, frame time and the event log. */
import { clock, draw, log, monitor, play } from './boot';
import { BEATS, END } from './timeline';
export function mount() {
  const root = document.documentElement;
  document.body.insertAdjacentHTML('beforeend', `<div class="deck" role="group" aria-label="Review controls"><button type="button">Pause</button><button type="button">Replay</button><button type="button" aria-pressed="false">Half speed</button><input type="range" min="0" max="1000" aria-label="Scrub through the opening"><output></output></div>`);
  const deck = document.querySelector<HTMLElement>('.deck')!, [pause, again, slow] = deck.querySelectorAll('button'), bar = deck.querySelector('input')!, out = deck.querySelector('output')!;
  pause.onclick = () => { root.dataset.state === 'done' ? play() : (clock.paused = !clock.paused); };
  again.onclick = play;
  slow.onclick = () => { clock.speed = clock.speed === 1 ? 0.5 : 1; slow.setAttribute('aria-pressed', String(clock.speed < 1)); };
  bar.oninput = () => { root.dataset.intro = 'play'; root.dataset.state = 'playing'; clock.paused = true; clock.t = Math.min(END - 0.001, (+bar.value / 1000) * END); draw(); };
  (function tick() {
    const e = log.at(-1); if (document.activeElement !== bar || !clock.paused) bar.value = String((clock.t / END) * 1000);
    pause.textContent = root.dataset.state === 'done' || clock.paused ? 'Play' : 'Pause';
    out.textContent = `${clock.t.toFixed(1)}s ${BEATS.filter(([b]) => clock.t >= b).at(-1)?.[1]}. ${monitor.median ? `${monitor.median.toFixed(0)} ms per frame. ` : ''}${e ? `Last event: ${e.name}${e.detail ? ` (${e.detail})` : ''}` : ''}`;
    requestAnimationFrame(tick);
  })();
}
