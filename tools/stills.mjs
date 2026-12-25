/** Renders the still pictures (used when the live drawing cannot run), the link-preview picture and the icon from the real page. Run after `npm run build`, then build again. */
import { chromium } from '@playwright/test';
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import sharp from 'sharp';
const port = 4399, home = `http://localhost:${port}/?intro=skip`, server = spawn('npx', ['astro', 'preview', '--ignore-lock', '--port', String(port)], { stdio: 'ignore', detached: true });
try {
  for (let i = 0; i < 60; i++) { try { await fetch(home); break; } catch { await new Promise(r => setTimeout(r, 150)); } }
  mkdirSync('public', { recursive: true });
  const browser = await chromium.launch();
  const open = async (w, h, scale, css) => { const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: 'reduce' }); await p.goto(home); await p.waitForSelector('html[data-state=done]'); await p.addStyleTag({ content: css }); await p.waitForTimeout(400); return p; };
  const hero = async (w, h, scale, css = '.hill{visibility:hidden}.hero{height:100vh!important}') => sharp(await (await open(w, h, scale, css)).screenshot());
  const piece = async (id, w, h, css) => { const p = await open(w, h, 1, css); await p.locator(id).scrollIntoViewIfNeeded(); await p.waitForSelector(`${id}[data-live]`); await p.waitForTimeout(1400); return sharp(await p.locator(`${id} canvas`).screenshot({ omitBackground: true })); };
  const [wide, tall, share, dish, street] = await Promise.all([
    hero(1600, 900, 1.2), hero(430, 860, 2), hero(1200, 630, 1, '.hill{display:none}.hero{height:100vh!important}'),
    piece('#dish', 1000, 900, 'html,body,.counter{background:none!important}.counter::before,.plank,.roof,.awning{display:none!important}.dish{width:1000px!important;margin:0!important}.inside{padding:0!important;width:1000px!important}'),
    piece('#street', 1500, 900, '.awning{display:none!important}'),
  ]);
  await Promise.all([
    wide.webp({ quality: 74 }).toFile('public/poster-wide.webp'), tall.webp({ quality: 74 }).toFile('public/poster-tall.webp'), share.jpeg({ quality: 84 }).toFile('public/share.jpg'),
    dish.webp({ quality: 80 }).toFile('public/kunafa.webp'), street.webp({ quality: 74 }).toFile('public/street.webp'),
    sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 96 96"><rect width="96" height="96" rx="22" fill="#5f1020"/><ellipse cx="48" cy="58" rx="36" ry="17" fill="#b84c08"/><ellipse cx="48" cy="54" rx="36" ry="17" fill="#fbe7a0"/><ellipse cx="48" cy="46" rx="36" ry="17" fill="#ff8f1c"/><ellipse cx="48" cy="45" rx="14" ry="6" fill="#7fae35"/><path d="M34,28q-6,-7 0,-14M48,24q-6,-7 0,-14M62,28q-6,-7 0,-14" fill="none" stroke="#f1eb9b" stroke-width="5" stroke-linecap="round"/></svg>`)).png({ palette: true }).toFile('public/favicon.png'),
  ]);
  await browser.close(); console.log(readdirSync('public').map(f => `${f} ${Math.round(statSync(`public/${f}`).size / 1024)} KB`).join(', '));
} finally { try { process.kill(-server.pid); } catch { /* already stopped */ } }
