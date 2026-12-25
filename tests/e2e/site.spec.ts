import { expect, test, type Page } from '@playwright/test';
import { site, telHref } from '../../src/config/site';

type Log = { name: string; at: number; detail?: string };
const listen = (page: Page) => page.addInitScript(() => { const w = window as any; w.__log = []; addEventListener('kb:intro', e => w.__log.push((e as CustomEvent).detail)); });
const events = (page: Page) => page.evaluate(() => (window as any).__log as Log[]);
const state = (page: Page, s: string, timeout = 15_000) => expect(page.locator('html')).toHaveAttribute('data-state', s, { timeout });
const usable = async (page: Page) => { await expect(page.getByRole('heading', { level: 1 })).toHaveText(site.name); for (const name of ['See the menu', 'Find the truck']) await expect(page.locator('#hill').getByRole('link', { name })).toBeInViewport({ ratio: 1 }); };
test.beforeEach(({ page }) => listen(page));

test('plays to the end and lands on the home page', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/'); await state(page, 'playing'); await state(page, 'done', 25_000);
  const names = (await events(page)).map(e => e.name); expect(names[0]).toBe('start'); expect(names.at(-1)).toMatch(/complete|skip/); expect(names).not.toContain('error'); await usable(page); expect(errors).toEqual([]);
});
test('plays again on every refresh, even after jumping to the menu', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1500);
  await page.reload(); await state(page, 'playing', 5000); await page.keyboard.press('Escape'); await state(page, 'done', 1500);
  await page.getByRole('link', { name: 'See the menu' }).click(); await expect(page).toHaveURL(/#menu$/); await page.waitForTimeout(700); await page.reload(); await state(page, 'playing', 5000); expect(await page.evaluate(() => scrollY)).toBe(0);
});
test('a link straight to the menu goes to the menu', async ({ page }) => {
  await page.goto('/#menu'); await state(page, 'done', 5000); expect((await events(page)).map(e => [e.name, e.detail])).toEqual([['rest', 'the link goes to a part of the page']]); await expect(page.getByRole('heading', { name: 'On the board' })).toBeInViewport();
});
test('Escape, tabbing to a link and scrolling away each end it', async ({ page }) => {
  for (const go of [() => page.keyboard.press('Escape'), async () => { for (let i = 0; i < 3 && await page.evaluate(() => document.documentElement.dataset.state === 'playing'); i++) await page.keyboard.press('Tab'); }, () => page.evaluate(() => scrollTo({ top: innerHeight * 0.6, behavior: 'instant' }))]) {
    await page.goto('about:blank'); await page.goto('/'); await state(page, 'playing'); await go(); await state(page, 'done', 1500); expect((await events(page)).at(-1)!.name).toBe('skip');
  }
});
test('reduce motion: the opening still plays, everything after it holds still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1500);
  const shot = () => page.locator('#mural').evaluate(c => (c as HTMLCanvasElement).toDataURL()); const a = await shot(); await page.waitForTimeout(500); expect(await shot()).toBe(a);
});
test('a struggling device drops sharpness, then still gets the home page', async ({ page }) => {
  await page.addInitScript(() => { const real = CanvasRenderingContext2D.prototype.setTransform; let on = true; addEventListener('kb:intro', e => { if (/complete|skip/.test((e as CustomEvent).detail.name)) on = false; }); CanvasRenderingContext2D.prototype.setTransform = function (...a: any[]) { if (on && (this.canvas as HTMLCanvasElement).id === 'mural') { const t = performance.now(); while (performance.now() - t < 60); } return (real as any).apply(this, a); }; });
  await page.goto('/'); await state(page, 'playing'); await state(page, 'done', 25_000); const names = (await events(page)).map(e => e.name); expect(names).toContain('lite'); expect(names.at(-1)).toMatch(/skip|complete/); await usable(page);
});
test('if the script never arrives: a still picture, and the page works', async ({ page }) => {
  await page.route(/_astro\/.*\.js$/, r => r.abort()); await page.goto('/'); await state(page, 'done', 8000); await expect(page.locator('html')).toHaveAttribute('data-intro', 'failed');
  await expect(page.locator('.poster img')).toBeVisible(); await usable(page); await page.getByRole('link', { name: 'Find the truck' }).click(); await expect(page.locator('#street img')).toBeVisible();
});
test('if the artwork cannot be drawn: a still picture, not a blank sky', async ({ page }) => {
  await page.addInitScript(() => { HTMLImageElement.prototype.decode = () => Promise.reject(new Error('no pictures')); }); await page.goto('/'); await state(page, 'done', 8000);
  expect((await events(page)).map(e => e.name)).toContain('error'); await expect(page.locator('.poster img')).toBeVisible(); await usable(page);
});
test.describe('without JavaScript', () => { test.use({ javaScriptEnabled: false }); test('everything is there', async ({ page }) => { await page.goto('/'); await expect(page.locator('.poster img')).toBeVisible(); await usable(page); await expect(page.locator('#film video')).toHaveJSProperty('controls', true); for (const n of ['Dubai chocolate', 'Bird nests', 'Pistachio Lovers']) await expect(page.getByRole('heading', { name: n })).toBeAttached(); }); });

test('sauce and ice cream change what to say, by mouse and keyboard', async ({ page }) => {
  await page.goto('/?intro=skip'); await state(page, 'done'); const line = page.locator('#order-line'); await expect(line).toHaveText('One crispy Nablus kunafa, please.'); await page.getByRole('radio', { name: 'Cream' }).check();
  await page.getByRole('radio', { name: 'Nutella' }).check(); await expect(line).toHaveText('One cream Nablus kunafa with Nutella sauce, please.'); await page.keyboard.press('ArrowRight'); await expect(line).toHaveText(/Oreo/);
  await page.getByRole('checkbox', { name: 'Ice cream' }).check(); await expect(line).toHaveText('One cream Nablus kunafa with Oreo sauce and ice cream, please.');
});
test('every price on the page is read out with its item', async ({ page }) => { await page.goto('/?intro=skip'); await expect(page.locator('.items li').filter({ hasText: 'Tres leches' })).toContainText('Price: $10 or $5'); await expect(page.locator('.price')).toHaveCount(10); });
test('directions, ordering and calling go to the right places', async ({ page }) => {
  await page.goto('/?intro=skip'); await expect(page.getByRole('link', { name: 'Get directions' })).toHaveAttribute('href', /google\.com\/maps\/search/); await expect(page.getByRole('link', { name: 'Order on Grubhub' })).toHaveAttribute('href', site.order!.href);
  for (const a of await page.locator('a[href^="tel:"]').all()) expect(await a.getAttribute('href')).toBe(telHref(site.phone!));
  for (const id of await page.locator('a[href^="#"]').evaluateAll(as => as.map(a => a.getAttribute('href')!))) await expect(page.locator(id)).toHaveCount(1);
});
test('links to Instagram and TikTok, without tracking codes', async ({ page }) => {
  await page.goto('/?intro=skip'); for (const s of site.social) { const all = page.locator(`a[href="${s.href}"]`); await expect(all).toHaveCount(2); await expect(page.locator('#find').getByRole('link', { name: s.handle })).toBeAttached(); await expect(page.locator('footer').getByRole('link', { name: `Kunafa Bites on ${s.name}` })).toBeAttached(); }
});
test('every photo on the page loads', async ({ page }) => {
  await page.goto('/?intro=skip'); const pics = page.locator('main img[src*="_astro"]'); expect(await pics.count()).toBeGreaterThan(20); for (const p of await pics.all()) { await p.scrollIntoViewIfNeeded(); await expect.poll(() => p.evaluate(i => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(50); }
});
test('the awning with the links comes down only after the mural', async ({ page }) => {
  await page.goto('/?intro=skip'); await state(page, 'done'); await expect(page.locator('#awning')).toBeHidden(); await page.evaluate(() => scrollTo({ top: innerHeight * 1.2, behavior: 'instant' })); await expect(page.locator('#awning')).toBeVisible();
});
for (const [w, h] of [[320, 568], [360, 640], [390, 760], [600, 900], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1920, 1080]]) test(`fits ${w} x ${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h }); await page.goto('/?intro=skip'); await state(page, 'done'); await usable(page);
  const r = await page.evaluate(() => { const W = document.documentElement.clientWidth, seen = (e: Element) => { const b = e.getBoundingClientRect(); return b.width > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.sr,svg'); };
    return { wide: document.documentElement.scrollWidth - W, out: [...document.querySelectorAll('h2,h3,p,a,dd,b,label,.dish')].filter(e => seen(e) && (e.getBoundingClientRect().left < -9 || e.getBoundingClientRect().right > W + 9)).map(e => e.textContent!.trim().slice(0, 30)), small: [...document.querySelectorAll('a.btn,label,.awning a')].filter(e => (e as HTMLElement).offsetHeight < 44).map(e => e.textContent), cut: [...document.querySelectorAll('.btn,h3,b')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) }; });
  expect(r).toEqual({ wide: 0, out: [], small: [], cut: [] });
});
test('a first visit stays light, and the video waits until it is played', async ({ page }) => {
  let bytes = 0, video = 0; page.on('request', r => { if (/\.mp4/.test(r.url())) video++; }); page.on('response', async r => { try { bytes += (await r.body()).length; } catch { /* redirects have no body */ } }); await page.goto('/'); await state(page, 'playing'); await page.waitForTimeout(500); expect(bytes).toBeLessThan(900_000); await page.keyboard.press('Escape');
  const film = page.locator('#film'); await film.scrollIntoViewIfNeeded(); await page.waitForTimeout(600); expect(video).toBe(0);
  await film.getByRole('button', { name: /Watch it being made/ }).click(); await expect.poll(() => video).toBeGreaterThan(0); await expect(film.locator('video')).toHaveJSProperty('controls', true); await expect(film.getByRole('button')).toHaveCount(0);
});
test('search engines are kept out until the owner launches it', async ({ page }) => { await page.goto('/'); await expect(page.locator('meta[name=robots]')).toHaveCount(site.launched ? 0 : 1); });
