// Shared by every live drawing: small maths, and pictures made once from the SVG art.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2, P = d => new Path2D(d);

export async function picture(svg, [x, y, w, h], scale) {
  const im = new Image();
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * scale)}" height="${Math.ceil(h * scale)}" viewBox="${x} ${y} ${w} ${h}">${svg}</svg>`);
  await im.decode();
  const c = document.createElement('canvas'); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale); c.getContext('2d').drawImage(im, 0, 0);
  return { c, x, y, w, h };
}
/** Every picture that has been made so far, by name. */
export const art = {};
export const put = (x, s, X, Y, k = 1) => x.drawImage(s.c, X + s.x * k, Y + s.y * k, s.w * k, s.h * k);
export function tiled(x, name, shape, k, dx = 0) {
  const s = art[name], p = s.pat ??= x.createPattern(s.c, 'repeat');
  p.setTransform(new DOMMatrix([k / 2, 0, 0, k / 2, dx, 0])); x.fillStyle = p; shape ? x.fill(shape) : x.fill();
}

/** Paints something once at a good size so it can be reused every frame. */
export const still = (X, Y, w, h, paint) => { const k = 2.4, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const q = c.getContext('2d'); q.scale(k, k); q.translate(-X, -Y); paint(q); return { c, x: X, y: Y, w, h }; };
