/** A canvas further down the page: sized to its box, drawn only while it is on screen, still when the visitor prefers less motion. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function stage(canvas: HTMLCanvasElement, draw: (pen: CanvasRenderingContext2D, w: number, h: number, now: number) => void, onFirstLook: () => void, look = 0.45) {
  const pen = canvas.getContext('2d')!; let w = 0, h = 0, visible = false, looked = false, last = 0;
  const paint = (now: number) => { const d = canvas.width / w; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.setTransform(d, 0, 0, d, 0, 0); draw(pen, w, h, now / 1000); };
  const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; const d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); if (w && h) paint(performance.now()); };
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(es => { const e = es.at(-1)!; visible = e.isIntersecting; if (e.intersectionRatio >= look && !looked) { looked = true; onFirstLook(); } }, { threshold: [0, look] }).observe(canvas);
  (function tick(now: number) { requestAnimationFrame(tick); if (visible && w && now - last > 15) { last = now; paint(now); } })(performance.now());
}
