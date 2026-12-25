// The cast and props of the truck mural. Every figure stands on (0,0) with y going up as negative.
import { C, rng, spline, blob, path, line, g, f } from './lib.mjs';

/* ---------- landmarks ---------- */
export function dome() {
  const arch = (x, w, y, h, c) => path(`M${x},${y}v${-h * .55}q0,${-h * .45} ${w / 2},${-h * .45}q${w / 2},0 ${w / 2},${h * .45}v${h * .55}z`, c);
  let s = '';
  s += path('M-205,0L-176,-20H176L212,0Z', C.cream) + path('M20,0L30,-20H176L212,0Z', C.creamShade);
  // octagon, three visible faces
  s += path('M-160,-20V-72L-78,-82V-20Z', C.blueShade) + path('M-78,-20V-82H70V-20Z', C.blue) + path('M70,-20V-82L160,-72V-20Z', C.blueLight);
  s += path('M-160,-64L-78,-74H70L160,-64V-72L70,-82H-78L-160,-72Z', C.cream, 'opacity=".9"');
  for (const x of [-150, -124, -100]) s += arch(x, 16, -22, 34, '#0f4491');
  for (const x of [-66, -38, -10, 18, 44]) s += arch(x, 18, -22, 38, '#1757b4');
  for (const x of [84, 109, 134]) s += arch(x, 16, -22, 34, '#2a78d8');
  // drum
  s += path('M-76,-82V-122H74V-82Z', C.blue) + path('M30,-82V-122H74V-82Z', C.blueLight) + path('M-76,-82V-122H-48V-82Z', C.blueShade);
  for (let x = -66; x < 66; x += 19) s += arch(x, 9, -88, 22, '#0f4491');
  s += path('M-82,-118H80V-127H-82Z', C.goldLight);
  // dome
  s += path('M-76,-127C-92,-176 -62,-222 -1,-240C60,-222 92,-176 76,-127Z', C.gold);
  s += path('M-76,-127C-92,-176 -62,-222 -1,-240C-40,-214 -54,-172 -40,-127Z', C.goldShade);
  s += path('M22,-218C56,-200 70,-164 60,-134C52,-168 42,-196 22,-218Z', C.goldLight);
  s += line('M-1,-238V-258', C.goldShade, 5) + line('M5,-274a9,9 0 1 1 -11,0', C.gold, 4);
  return s;
}
export function flag() {
  let s = line('M0,0V-150', '#e9eef5', 5);
  const w = (y, c) => path(`M2,${y}C24,${y - 12} 44,${y + 10} 88,${y - 4}V${y + 14}C44,${y + 28} 24,${y + 6} 2,${y + 18}Z`, c);
  s += w(-148, '#14100f') + w(-130.5, C.white) + w(-113, '#2f8f3e') + path('M2,-148V-95L36,-122Z', C.red);
  return s;
}
export function skyline(seed = 5, w = 460) {
  const r = rng(seed); let x = 0, d = 'M0,0', far = 'M-20,0';
  while (x < w) { const bw = 18 + r() * 30, h = 60 + r() * 95 + 40 * Math.sin(x / w * Math.PI); d += `V${f(-h)}`; if (r() > .6) d += `h${f(bw * .3)}v-14h${f(bw * .35)}v14h${f(bw * .35)}`; else d += `h${f(bw)}`; x += bw; }
  d += 'V0Z'; x = -20;
  while (x < w + 30) { const bw = 26 + r() * 34; far += `V${f(-(90 + r() * 120))}h${f(bw)}`; x += bw; }
  far += 'V0Z';
  const emp = (cx, k) => path(`M${cx - 34 * k},0V${-150 * k}h${8 * k}V${-190 * k}h${8 * k}V${-262 * k}h${7 * k}V${-284 * k}h${7 * k}L${cx},${-356 * k}l${4 * k},${72 * k}h${7 * k}V${-262 * k}h${7 * k}V${-190 * k}h${8 * k}V${-150 * k}h${8 * k}V0Z`, C.skyline);
  const chr = path(`M${w * .74},0V-170l10,-20l8,-36l9,-74l9,74l8,36l10,20V0Z`, C.skyline);
  let win = ''; for (let i = 0; i < 46; i++) win += `M${f(r() * w)},${f(-20 - r() * 95)}h4v6h-4z`;
  return path(far, C.indigoDeep) + path(d, C.skyline) + emp(w * .33, 1) + chr + path(win, C.goldLight, 'opacity=".75"');
}

/* ---------- growing things ---------- */
export function tree(seed, w = 150, h = 130, trunk = 60) {
  const r = rng(seed); let s = '';
  s += path(`M-9,0C-4,-20 -10,${-trunk * .7} -28,${-trunk - 14}l8,-4C-8,${-trunk} 0,${-trunk * .8} 1,${-trunk * .7}C6,${-trunk} 16,${-trunk - 8} 30,${-trunk - 20}l6,6C20,${-trunk * .8} 10,${-trunk * .5} 13,0Z`, C.maroon);
  const cy = -trunk - h * .42;
  s += path(blob(0, cy, w / 2, h / 2, r, { spikes: 17, rough: .15 }), C.oliveDeep);
  s += path(blob(w * .06, cy - h * .06, w * .4, h * .38, r, { spikes: 15, rough: .2 }), C.olive);
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28, q = Math.sqrt(r()) * .72, x = Math.cos(a) * w * .42 * q, y = cy + Math.sin(a) * h * .42 * q;
    s += path(blob(x, y, w * (.05 + r() * .06), h * (.03 + r() * .045), r, { spikes: 5, rough: .42, k: .8 }), i % 3 ? '#54852a' : C.oliveDeep);
  }
  return s;
}
export function poppies(seed, w, h, count) {
  const r = rng(seed); let s = '';
  const pts = Array.from({ length: count }, () => [r() * w, r() * h, r()]).sort((a, b) => a[1] - b[1]);
  for (const [x, y, q] of pts) {
    const k = .55 + y / h * .75 + q * .25;
    s += g(line('M0,0q-3,12 1,26', '#6fae3a', 2.4) + path('M-11,-3C-13,-13 -3,-16 0,-11C4,-17 14,-12 11,-2C9,8 -8,8 -11,-3Z', q > .5 ? '#e8322f' : '#d21f2b') + path('M-9,2C-3,8 6,7 10,1C6,3 -4,4 -9,2Z', '#a5121f') + `<circle cy="-3" r="2.6" fill="${C.ink}"/>`, `translate(${f(x)},${f(y)}) scale(${f(k)})`);
  }
  return s;
}

/* ---------- people ---------- */
const S = { a: '#c98754', b: '#8a4f2c', c: '#e0a673', d: '#a96a3e' };
const shoe = (x, c, k = 1) => path(`M${x - 5},-5h9q9,1 10,6h-20z`, c, k === 1 ? '' : `opacity="${k}"`);
export const people = {
  // cream thobe, kufi, beard
  thobe: () => shoe(-9, C.ink) + shoe(9, C.ink) +
    path('M-17,-150C-26,-100 -30,-50 -27,-6H27C28,-50 27,-104 18,-150C10,-160 -8,-160 -17,-150Z', C.cream) +
    path('M-17,-150C-26,-100 -30,-50 -27,-6H-8C-14,-60 -14,-110 -6,-156C-11,-156 -15,-153 -17,-150Z', C.creamShade) +
    line('M12,-144C24,-122 28,-104 32,-88', C.cream, 13) + `<circle cx="33" cy="-83" r="6" fill="${S.a}"/>` +
    path('M-4,-160h12v14h-12z', S.d) + `<ellipse cx="4" cy="-174" rx="13" ry="15" fill="${S.a}"/>` +
    path('M-9,-172C-8,-156 4,-152 13,-158C19,-164 18,-170 17,-172C10,-166 0,-168 -3,-178L-9,-180Z', C.ink) +
    path('M-10,-178C-12,-194 0,-198 8,-196C17,-194 19,-186 17,-179Z', C.white) + path('M-10,-178C-12,-194 0,-198 2,-196C-4,-190 -5,-184 -4,-178.5Z', C.creamShade),
  // white turban, blue robe over pale trousers
  turban: () => shoe(-10, '#5a3a9a') + shoe(10, '#5a3a9a') +
    path('M-20,-66L-16,-4H-2L1,-44L6,-4H20L22,-66Z', '#c9dcf8') + path('M-20,-66L-16,-4H-6L-4,-66Z', '#9fbbe8') +
    path('M-20,-148C-28,-110 -28,-80 -25,-48C-8,-42 12,-42 27,-48C28,-84 26,-116 19,-148C10,-160 -10,-160 -20,-148Z', '#2f57d6') +
    path('M-20,-148C-28,-110 -28,-80 -25,-48L-8,-44C-14,-82 -12,-120 -6,-155C-12,-155 -17,-152 -20,-148Z', '#2241a8') +
    line('M12,-142C24,-124 32,-112 36,-98', '#2f57d6', 14) + `<circle cx="38" cy="-94" r="6" fill="${S.b}"/>` +
    `<ellipse cx="4" cy="-170" rx="12" ry="15" fill="${S.b}"/>` + path('M-8,-168C-6,-146 10,-142 17,-158C18,-164 17,-166 16,-168C8,-160 0,-164 -2,-174Z', C.ink) +
    path('M-20,-180C-24,-206 4,-212 14,-204C24,-200 24,-184 17,-176C6,-180 -4,-178 -12,-168C-18,-170 -20,-174 -20,-180Z', C.white) +
    line('M-16,-186C-4,-196 8,-198 20,-190M-14,-176C-6,-186 8,-190 19,-182', '#c8c0e6', 2.6),
  // red hijab, turquoise dress
  hijab: (c = '#2ec1e0', c2 = '#1c98ba', h = '#e3222c', h2 = '#b3121e') => () => shoe(-6, C.ink) + shoe(10, C.ink) +
    path('M-14,-142C-22,-100 -34,-50 -36,-6C-14,2 16,2 36,-6C34,-54 24,-104 16,-142Z', c) +
    path('M-14,-142C-22,-100 -34,-50 -36,-6C-28,-3 -22,-2 -14,-1C-14,-50 -10,-100 -2,-142Z', c2) +
    line('M12,-132C22,-112 25,-98 24,-86', c, 13) + `<circle cx="25" cy="-81" r="5.6" fill="${S.c}"/>` +
    `<ellipse cx="7" cy="-166" rx="10" ry="13" fill="${S.c}"/>` +
    path('M10,-181C-2,-190 -17,-180 -17,-164C-18,-150 -26,-138 -24,-124C-10,-118 10,-120 21,-128C20,-140 14,-148 6,-152C-4,-160 -2,-174 10,-181Z', h) +
    path('M-17,-164C-18,-150 -26,-138 -24,-124C-18,-121 -12,-121 -8,-121C-12,-138 -10,-154 -8,-166C-6,-176 -2,-182 2,-184C-10,-184 -17,-174 -17,-164Z', h2),
  // red shirt, jeans
  shirt: (top = '#e2282e', top2 = '#b0151f', pant = '#2b4fc4', hair = C.ink, skin = S.a) => () => shoe(-15, C.white) + shoe(13, C.white) +
    path('M-17,-84L-23,-6H-7L0,-60L10,-6H25L19,-84Z', pant) + path('M-17,-84L-23,-6H-14L-6,-84Z', C.ink, 'opacity=".22"') +
    path('M-19,-146C-24,-120 -22,-96 -19,-78H20C22,-100 22,-124 18,-146C8,-157 -10,-157 -19,-146Z', top) +
    path('M-19,-146C-24,-120 -22,-96 -19,-78H-6C-10,-104 -8,-130 -4,-154C-11,-154 -16,-150 -19,-146Z', top2) +
    line('M13,-140C24,-124 27,-114 28,-104', top, 13) + line('M28,-104L35,-90', skin, 9) +
    path('M-4,-158h11v12h-11z', S.d) + `<ellipse cx="4" cy="-171" rx="12" ry="14" fill="${skin}"/>` +
    path('M-10,-168C-14,-186 -4,-193 6,-191C16,-190 19,-182 16,-177C8,-181 0,-180 -3,-170Z', hair),
  // long auburn hair, mustard dress
  gold: () => line('M-8,-46L-12,-6M8,-46L12,-6', S.c, 9) + shoe(-12, C.maroon) + shoe(12, C.maroon) +
    path('M-15,-144C-20,-116 -26,-80 -28,-44C-10,-38 14,-38 28,-44C26,-82 22,-118 16,-144C8,-153 -8,-153 -15,-144Z', '#e2a12b') +
    path('M-15,-144C-20,-116 -26,-80 -28,-44C-22,-41 -14,-40 -8,-40C-12,-80 -8,-116 -3,-150C-9,-150 -13,-147 -15,-144Z', '#b87a14') +
    line('M12,-138C22,-120 24,-108 24,-94', S.c, 9) + `<ellipse cx="5" cy="-168" rx="11" ry="14" fill="${S.c}"/>` +
    path('M12,-180C0,-192 -16,-184 -16,-166C-16,-148 -22,-134 -20,-116C-12,-112 -4,-114 0,-120C2,-136 -6,-146 -3,-160C-1,-170 6,-176 12,-180Z', '#9c2a1c'),
  // running kid
  kid: () => line('M-2,-52L-24,-34L-42,-40', C.cream, 13) + line('M2,-52L20,-34L12,-10', C.cream, 13) + path('M-50,-46l-6,14l12,2z', C.red) + path('M6,-10l16,2l-2,7h-14z', C.red) +
    path('M-13,-92C-18,-74 -14,-58 -10,-48H12C16,-62 16,-80 12,-92C4,-99 -8,-99 -13,-92Z', '#c3202b') + line('M8,-88L26,-74L36,-84', '#c3202b', 9) + line('M-10,-86L-26,-76L-30,-64', '#96121d', 9) +
    `<circle cx="38" cy="-87" r="5" fill="${S.a}"/><circle cx="4" cy="-108" r="13" fill="${S.a}"/>` + path('M-9,-104C-14,-122 0,-128 8,-124C17,-122 18,-114 15,-111C8,-116 0,-114 -3,-106Z', C.ink),
};
people.hijabRed = people.hijab();
people.abaya = people.hijab('#231a22', '#120c12', '#f4ecd2', '#d5caa4');
people.hijabGreen = people.hijab('#6a3fb5', '#4d2a8d', '#f0c948', '#c79a1f');
people.shirtRed = people.shirt();
people.shirtGreen = people.shirt('#54b32c', '#3a861c', '#2d86d8', '#3b1a12', S.c);
people.shirtCream = people.shirt(C.cream, C.creamShade, C.ink, '#d99a1f', S.c);
people.shirtBlue = people.shirt('#2f57d6', '#2241a8', '#17183a', '#d8302a', S.c);

// the big turbaned figure watching from the foreground (back view, half length)
export function elder() {
  return path('M-150,0C-150,-150 -128,-232 -74,-262C-40,-280 40,-280 74,-262C128,-232 150,-150 150,0Z', '#3052d0') +
    path('M-150,0C-150,-150 -128,-232 -74,-262C-60,-269 -44,-272 -30,-274C-84,-220 -92,-120 -88,0Z', '#2340a6') +
    line('M64,-250C104,-190 108,-100 102,0', '#2340a6', 5, 'opacity=".7"') +
    path('M-34,-320H38V-262C20,-248 -18,-248 -34,-262Z', S.b) + path('M40,-352C70,-340 78,-300 58,-262C50,-250 36,-254 36,-266C46,-290 40,-320 34,-340Z', C.ink) +
    path('M-44,-350C-60,-320 -54,-286 -34,-272C-18,-276 -6,-290 2,-300C20,-286 34,-280 44,-284C54,-306 52,-336 46,-350Z', '#2a1512') +
    path('M-104,-372C-124,-446 -62,-484 6,-480C76,-478 112,-430 96,-376C88,-340 40,-330 -2,-332C-48,-324 -96,-330 -104,-372Z', '#efe9fb') +
    path('M-104,-372C-124,-446 -62,-484 -14,-480C-72,-452 -84,-392 -52,-330C-82,-332 -100,-346 -104,-372Z', '#c9bfe6') +
    line('M-98,-392C-50,-440 40,-452 92,-412M-94,-362C-40,-404 50,-414 98,-384M-70,-340C-24,-368 40,-376 84,-354', '#b3a7d8', 6);
}

/* ---------- the cart ---------- */
export function medallion(k = 1) {
  let s = path('M0,-34C6,-24 14,-20 22,-20C22,-12 28,-6 38,0C28,6 22,12 22,20C14,20 6,24 0,34C-6,24 -14,20 -22,20C-22,12 -28,6 -38,0C-28,-6 -22,-12 -22,-20C-14,-20 -6,-24 0,-34Z', '#7e9a63') +
    path('M0,-25C4,-17 10,-14 16,-14C16,-8 20,-4 27,0C20,4 16,8 16,14C10,14 4,17 0,25C-4,17 -10,14 -16,14C-16,8 -20,4 -27,0C-20,-4 -16,-8 -16,-14C-10,-14 -4,-17 0,-25Z', C.rust);
  for (let i = 0; i < 8; i++) s += `<ellipse cy="-8" rx="3.4" ry="7" fill="${i % 2 ? '#e9a24a' : '#f4d58a'}" transform="rotate(${i * 45})"/>`;
  return g(s + `<circle r="4" fill="${C.maroonDeep}"/>`, `scale(${k})`);
}
export function wheel(r) {
  let s = `<circle r="${r}" fill="none" stroke="${C.maroonDeep}" stroke-width="${r * .17}"/><circle r="${r * .86}" fill="none" stroke="#b9582a" stroke-width="${r * .05}"/>`;
  for (let i = 0; i < 10; i++) s += `<path d="M0,0V${-r * .9}" stroke="${C.maroon}" stroke-width="${r * .085}" transform="rotate(${i * 36})"/>`;
  return s + `<circle r="${r * .2}" fill="${C.maroonDeep}"/><circle r="${r * .1}" fill="#d98037"/>`;
}
export function vendor() {
  return path('M-34,0C-34,-44 -28,-64 -14,-70H14C28,-64 34,-44 34,0Z', C.cream) + path('M-34,0C-34,-44 -28,-64 -14,-70H-6C-16,-50 -18,-24 -18,0Z', C.creamShade) +
    line('M22,-56C34,-40 34,-22 20,-8', C.cream, 12) + `<ellipse cy="-84" rx="13" ry="16" fill="${S.a}"/>` + path('M-12,-82C-10,-64 10,-64 12,-82C6,-74 -6,-74 -12,-82Z', C.ink) +
    path('M-15,-92C-18,-114 18,-114 15,-92C20,-70 26,-56 28,-40C18,-44 12,-56 13,-86C6,-95 -6,-95 -13,-86C-12,-56 -18,-44 -28,-40C-26,-56 -20,-70 -15,-92Z', C.white) +
    line('M-15,-97C-6,-103 6,-103 15,-97', C.ink, 4.5);
}
export function cart() {
  let s = '';
  s += path('M-150,-96H-196C-214,-96 -222,-104 -232,-112C-216,-116 -204,-122 -186,-122H-150Z', C.maroonDeep) + path('M150,-122H214v9H190v8H222v9H150Z', C.maroonDeep);
  s += path('M-128,-262H128V-120H-128Z', C.maroonDeep, 'opacity=".5"');
  s += g(vendor(), 'translate(28,-124)');
  for (const x of [-140, -112, 104, 132]) s += path(`M${x},-268h9V-122h-9z`, x < 0 && x > -120 || x > 100 && x < 110 ? C.maroonDeep : C.maroon);
  // sweets on the counter
  s += `<ellipse cx="-72" cy="-126" rx="42" ry="8" fill="#e9e4d6"/>` + path('M-104,-134L-76,-150L-42,-136L-70,-122Z', '#eeb347') + path('M-104,-134V-126L-70,-114V-122Z', '#7f9a35') + path('M-42,-136V-128L-70,-114V-122Z', '#64802a') + line('M-90,-142L-56,-129M-90,-129L-60,-143', '#c98324', 2);
  s += `<ellipse cx="6" cy="-124" rx="50" ry="9" fill="#e9e4d6"/>` + path('M-36,-138C-36,-152 48,-152 48,-138V-130C48,-118 -36,-118 -36,-130Z', '#d86d12') + `<ellipse cx="6" cy="-139" rx="42" ry="10.5" fill="#f79324"/><ellipse cx="6" cy="-141" rx="15" ry="4.5" fill="#6d9a2c"/>`;
  s += `<ellipse cx="92" cy="-126" rx="34" ry="7" fill="#e9e4d6"/>` + path('M68,-128V-150L98,-156L116,-148V-128Z', '#4a1a12') + path('M68,-136L116,-136v4H68zM68,-145L116,-144v4H68z', '#f2d9b0');
  // body
  s += path('M-152,-122H152V-34H-152Z', C.maroon) + path('M-160,-122H160V-111H-160Z', '#e58a2c') + path('M-152,-111H152V-105H-152Z', C.maroonDeep);
  s += `<rect x="-144" y="-100" width="288" height="60" fill="none" stroke="#c96f35" stroke-width="2.5"/>`;
  s += g(medallion(.78), 'translate(-96,-70)') + g(medallion(.78), 'translate(-12,-70)');
  const r = rng(3); let dots = ''; for (let i = 0; i < 60; i++) { const x = -140 + r() * 280, y = -96 + r() * 52; if (Math.abs(x + 96) < 32 || Math.abs(x + 12) < 32) continue; dots += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.4 + r() * 1.6)}"/>`; }
  s += `<g fill="#d98037">${dots}</g>`;
  s += path('M-152,-40H152V-32H-152Z', C.maroonDeep);
  // cheese pulling over the edge, as in the logo
  s += path('M-22,-124h48v14q-3,4 -6,0q-1,22 -5,22t-5,-20q-3,34 -7,34t-6,-34q-2,14 -6,14t-5,-16q-4,4 -8,0z', C.smoke);
  // canopy
  s += path('M-168,-262C-150,-300 -128,-326 -92,-338H92C128,-326 150,-300 168,-262Z', C.maroon);
  s += path('M-168,-262C-150,-300 -128,-326 -92,-338H-62C-86,-318 -98,-294 -104,-262Z', C.maroonDeep, 'opacity=".55"');
  s += line('M-46,-338C-52,-312 -54,-290 -54,-264M46,-338C52,-312 54,-290 54,-264M-92,-338C-112,-316 -122,-290 -126,-264M92,-338C112,-316 122,-290 126,-264', '#d5753a', 2.6);
  s += g(medallion(.68), 'translate(0,-300)') + g(medallion(.6), 'translate(-86,-298) skewX(14)') + g(medallion(.6), 'translate(86,-298) skewX(-14)');
  s += path('M-98,-344H98V-336H-98Z', '#b9582a') + `<circle cx="-92" cy="-347" r="6" fill="#b9582a"/><circle cx="92" cy="-347" r="6" fill="#b9582a"/>`;
  s += path('M-174,-268H174V-256H-174Z', C.maroonDeep);
  let sc = ''; for (let x = -174; x < 170; x += 17.4) sc += `M${f(x)},-257a8.7,13 0 0 0 17.4,0z`;
  s += path(sc, '#ef9a35') + path(sc, C.smoke, 'transform="translate(0,-107) scale(1,.585)"').replace('translate(0,-107) scale(1,.585)', 'translate(0,-109) scale(1,.575)');
  // wheels
  s += g(wheel(27), 'translate(-104,-27)') + path('M34,-34C38,-86 134,-86 138,-34Z', C.maroonDeep) + g(wheel(48), 'translate(86,-46)');
  return s;
}

/* ---------- arabesque line work that covers the whole truck ---------- */
export function arabesque() {
  const leaf = 'M0,0C-16,-18 -16,-44 0,-66C16,-44 16,-18 0,0ZM0,-6V-56M0,-18L-9,-30M0,-18L9,-30M0,-32L-8,-43M0,-32L8,-43';
  const petal = 'M0,0C-26,-14 -30,-46 0,-78C30,-46 26,-14 0,0M0,-10C-13,-20 -14,-38 0,-56C14,-38 13,-20 0,-10';
  let d = '';
  const put = (p, x, y, r, k = 1) => d += `<path d="${p}" transform="translate(${x},${y}) rotate(${r}) scale(${k})"/>`;
  for (let i = 0; i < 6; i++) put(petal, 120, 120, i * 60);
  for (let i = 0; i < 6; i++) put(leaf, 120, 120, i * 60 + 30, .82);
  for (const [x, y] of [[0, 0], [240, 0], [0, 240], [240, 240]]) { for (let i = 0; i < 8; i++) put(leaf, x, y, i * 45 + 22, .9); d += `<circle cx="${x}" cy="${y}" r="9"/>`; }
  for (const [x, y, r] of [[120, 0, 0], [120, 240, 180], [0, 120, -90], [240, 120, 90]]) d += `<path d="M-40,8C-26,30 -8,30 0,16C8,30 26,30 40,8M-24,6C-14,18 -4,14 0,2C4,14 14,18 24,6" transform="translate(${x},${y}) rotate(${r})"/>`;
  return d;
}

/* ---------- graffiti name from above the windshield ---------- */
export function wordmark() {
  const L = [ // [x offset, y offset, strokes]
    [0, 0, 'M14,-128C20,-88 26,-44 24,-4M92,-104C72,-84 50,-68 32,-58C50,-40 74,-20 104,-8'],
    [112, 2, 'M0,-74C4,-44 12,-10 36,-8C62,-6 66,-52 62,-96'],
    [198, 2, 'M4,-4C2,-28 2,-48 6,-68C24,-46 44,-24 68,-6C66,-46 62,-90 62,-134'],
    [288, 2, 'M0,-8C2,-52 14,-84 38,-86C64,-86 74,-40 82,4'],
    [396, 2, 'M2,-88C6,-60 12,-30 22,4M2,-88C24,-86 44,-84 64,-84M12,-48C28,-48 40,-48 54,-46'],
    [470, 2, 'M0,4C0,-44 10,-88 36,-90C62,-90 70,-40 80,2'],
    [576, 2, 'M4,-94C6,-62 8,-32 6,-2M4,-94C40,-104 62,-86 52,-68C46,-56 28,-54 14,-52C54,-56 76,-40 64,-18C54,0 24,4 -6,-6'],
    [666, 2, 'M4,-58C6,-40 8,-20 8,-2'],
    [690, 2, 'M0,-94C40,-96 90,-94 132,-90M44,-92C46,-60 48,-28 52,2'],
    [762, 2, 'M14,-66C2,-36 4,-6 30,-4C44,-4 54,-8 62,-14M26,-38C36,-38 44,-38 52,-40'],
    [842, 2, 'M64,-74C50,-92 12,-92 10,-68C10,-46 62,-50 60,-24C58,2 18,4 2,-10'],
  ];
  const d = L.map(([x, y, p]) => p.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${f(+a + x)},${f(+b + y)}`)).join('');
  const st = (c, w, t = '', x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${t ? ` transform="translate(${t})"` : ''}${x}/>`;
  return `<g>${st('#1b1014', 32, '-11,12')}${st('#4fae2c', 32, '-5,6')}${st('#fbc51a', 32)}${st('#f59a1b', 2.6, '-6,-5', ' opacity=".9"')}${st('#f59a1b', 1.8, '4,3', ' opacity=".8"')}${st('#ffe27a', 2.4, '-1,-10', ' opacity=".9"')}</g>`;
}
