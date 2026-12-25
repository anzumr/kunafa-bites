import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FrameMonitor } from '../../src/opening/health';
import { at, BEATS, END, track } from '../../src/opening/timeline';
import { choose } from '../../src/opening/visit';
import { CROWD, layout } from '../../src/scene/mural.js';

const SCREENS = [[320, 568, 150], [360, 640, 150], [390, 664, 150], [390, 844, 150], [430, 932, 150], [600, 900, 140], [720, 900, 140], [820, 1100, 140], [1024, 768, 140], [1180, 760, 140], [1280, 720, 140], [1440, 900, 140], [1920, 1080, 140], [2560, 1300, 140], [844, 390, 90], [667, 375, 90]];

describe('who gets the opening', () => {
  const mode = (o: Partial<Parameters<typeof choose>[0]>) => choose({ force: null, hash: '', arrival: 'navigate', ...o }).mode;
  it('plays when the site is opened, refreshed or restored', () => { for (const arrival of ['navigate', 'reload', 'back_forward']) expect(mode({ arrival })).toBe('play'); });
  it('plays on a refresh even after someone jumped to the menu', () => expect(mode({ hash: '#menu', arrival: 'reload' })).toBe('play'));
  it('stays out of the way of a link to a part of the page', () => { for (const hash of ['#menu', '#case', '#boxes', '#find']) expect(mode({ hash })).toBe('still'); expect(mode({ hash: '#other' })).toBe('play'); });
  it('follows the address', () => { expect(mode({ force: 'skip' })).toBe('still'); expect(mode({ force: 'play', hash: '#menu' })).toBe('play'); });
  it('uses the same rules in the page head', () => { const gate = readFileSync('src/components/Gate.astro', 'utf8'); for (const part of ['#(menu|case|boxes|find)$', "=== 'navigate'", 'the link goes to a part of the page', 'the address says skip']) expect(gate).toContain(part); });
  it('has no rule about device settings', () => { for (const f of ['src/opening/visit.ts', 'src/components/Gate.astro']) expect(readFileSync(f, 'utf8')).not.toMatch(/prefers-reduced-motion|saveData/); });
});

describe('the timeline', () => {
  it.each(SCREENS)('ends exactly on the home page at %i x %i', (w, h, foot) => {
    const L = layout({ w, h, foot }), s = at(END, L);
    expect(s.cam.cx).toBeCloseTo(L.home.cx, 6); expect(s.cam.cy).toBeCloseTo(L.home.cy, 6); expect(s.cam.w).toBeCloseTo(L.home.w, 6); expect(s.dome).toEqual(L.dome);
    expect([s.night, s.city, s.steam, s.elder, s.name, s.tag, s.hill, s.lift]).toEqual([1, 1, 1, 1, 1, 1, 1, 0]); for (let i = 0; i < CROWD.length; i++) expect(s.walk(i)).toEqual({ p: 1, v: 0 }); expect(s.kid.v).toBe(0);
  });
  it('never jumps: the camera moves smoothly from frame to frame', () => {
    for (const [w, h, foot] of SCREENS) { const L = layout({ w, h, foot }); let a = at(0, L).cam;
      for (let t = 1 / 60; t <= END; t += 1 / 60) { const b = at(t, L).cam; expect(Math.abs(b.cx - a.cx) / a.w).toBeLessThan(0.06); expect(Math.abs(b.cy - a.cy) / a.h).toBeLessThan(0.06); expect(Math.abs(Math.log(b.w / a.w))).toBeLessThan(0.06); a = b; } }
  });
  it('passes through its keys without overshooting', () => { const k: [number, number][] = [[0, 1], [1, 5], [2, 5], [3, 2]]; for (const [t, v] of k) expect(track(t, k)).toBeCloseTo(v); for (let t = 0; t <= 3; t += 0.05) { expect(track(t, k)).toBeLessThanOrEqual(5 + 1e-9); expect(track(t, k)).toBeGreaterThanOrEqual(1 - 1e-9); } });
  it('has its captions in order', () => { const t = BEATS.map(b => b[0]); expect(t).toEqual([...t].sort((a, b) => a - b)); expect(t.at(-1)).toBeLessThan(END); });
});

describe('framing the finished mural', () => {
  it.each(SCREENS)('keeps the dome, the cart and the trees apart and in view at %i x %i', (w, h, foot) => {
    const L = layout({ w, h, foot }), left = L.home.cx - L.home.w / 2, right = L.home.cx + L.home.w / 2, dome = L.dome;
    expect(dome.x - 100 * dome.k).toBeGreaterThan(left); expect(1500 + 180).toBeLessThan(right); // the gold and the whole cart
    for (const x of L.trees) expect(Math.abs(x - dome.x)).toBeGreaterThan(80 * dome.k + 95); // a tree never stands in front of the gold
  });
});

describe('FrameMonitor', () => {
  const run = (dt: number, n = FrameMonitor.WINDOW) => { const m = new FrameMonitor(); let v = 'ok'; for (let i = 0; i < n; i++) v = m.sample(dt); return v; };
  it('is quiet at 30 and 60 fps', () => { expect(run(16.7)).toBe('ok'); expect(run(33.4)).toBe('ok'); });
  it('flags a slow device, but not from a few frames', () => { expect(run(50)).toBe('slow'); expect(run(50, FrameMonitor.WINDOW - 1)).toBe('ok'); });
  it('ignores the gap left by a hidden tab', () => { const m = new FrameMonitor(); for (let i = 0; i < 13; i++) m.sample(16); expect(m.sample(5000)).toBe('ok'); expect(m.median).toBe(16); });
});
