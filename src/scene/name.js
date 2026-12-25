// The name, painted stroke by stroke as it is lettered over the windshield, and the tagline ribbon from the hood.
import { C } from '../art/lib.js';
import { LETTERS } from '../art/things.js';
import { clamp, lerp, P } from './base.js';

const NAME = LETTERS.map(([X, Y, d]) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  return { X, Y, parts: d.split(/(?=M)/).map(p => { el.setAttribute('d', p); return { p: P(p), n: el.getTotalLength() }; }) }; });
/** `W` and `H` are the pixels free above the hill; `amount` is how much of the name is painted, `tag` how far the ribbon has unrolled. */
export function name(x, W, H, amount, tag, tagline) {
  const tall = W / H < .8, k = tall ? Math.min(W * .84 / 600, H * .0009) : Math.min(W * .5, H * lerp(.95, .62, clamp((W / H - 1.8) / 1.2))) / 990 * (W / H < 1.15 ? 1.5 : 1);
  const X0 = tall ? W * .085 : W * (W / H < 1.15 ? .1 : .062), Y0 = tall ? H * .085 + 130 * k : H * .115 + 130 * k;
  const place = i => tall && i > 5 ? [X0 + (LETTERS[i][0] - 634 + 196) * k, Y0 + 150 * k] : [X0 + LETTERS[i][0] * k, Y0 + LETTERS[i][1] * k];
  if (amount > 0) for (const [c, w, ox, oy, al] of [['#1b1014', 32, -11, 12, 1], ['#4fae2c', 32, -5, 6, 1], ['#fbc51a', 32, 0, 0, 1], ['#f59a1b', 2.6, -6, -5, .9], ['#f59a1b', 1.8, 4, 3, .8], ['#ffe27a', 2.4, -1, -10, .9]]) NAME.forEach((L, i) => {
    let q = clamp(amount * 1.9 - i * .09); if (q <= 0) return; const [X, Y] = place(i), all = L.parts.reduce((a, b) => a + b.n, 0); let ink = q * all;
    x.save(); x.translate(X, Y); x.scale(k, k); x.translate(ox, oy); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = al;
    for (const { p, n } of L.parts) { if (ink <= 0) break; x.setLineDash([Math.min(ink, n), 9999]); x.stroke(p); ink -= n; } x.restore();
  });
  if (tag > 0) {
    const fs = tall ? 44 * k : Math.max(13, 40 * k), y = Y0 + (tall ? 196 : 46) * k + (tall ? 0 : 14 * k), txt = tagline; x.save(); x.font = `400 ${fs}px Rakkas, Georgia, serif`;
    const w = x.measureText(txt).width + fs * 2.2, h = fs * 1.75, X = X0 - 6 * k; x.beginPath(); x.rect(X - 4, y - 4, (w + 8) * tag, h + 8); x.clip();
    x.fillStyle = C.maroon; x.beginPath(); x.moveTo(X, y + h * .1); x.lineTo(X + w, y); x.lineTo(X + w - h * .34, y + h * .52); x.lineTo(X + w, y + h); x.lineTo(X, y + h * .92); x.fill();
    x.fillStyle = '#ffb347'; x.textBaseline = 'middle'; x.fillText(txt, X + fs * .8, y + h * .53); x.restore();
  }
}
