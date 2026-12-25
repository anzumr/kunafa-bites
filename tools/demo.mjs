/** Packs the built site into one file that opens anywhere, even offline: kunafa-bites.html. Run after `npm run build`. */
import { readFileSync, writeFileSync } from 'node:fs';
const types = { woff2: 'font/woff2', webp: 'image/webp', png: 'image/png', mp4: 'video/mp4' }, file = p => readFileSync(`dist${p}`);
let html = file('/index.html').toString();
html = html.replace(/<link rel="preload"[^>]*>/g, '').replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, src) => `<script type="module">${file(src).toString().replace(/<\/script/g, '<\\/script')}</script>`);
html = html.replace(/<img [^>]*>/g, tag => tag.replace(/ srcset="[^"]*"| sizes="[^"]*"/g, '')); // one size of each photo is enough here
html = html.replace(/\/(?:_astro\/)?[\w.-]+\.(woff2|webp|png|mp4)(?=["') ])/g, (p, ext) => `data:${types[ext]};base64,${file(p).toString('base64')}`);
const left = html.match(/(?:src|href)="\/[^"#]+"/g); if (left) throw new Error(`Still points at other files: ${left.join(', ')}`);
writeFileSync('kunafa-bites.html', html); console.log(`kunafa-bites.html, ${Math.round(html.length / 1024)} KB`);
