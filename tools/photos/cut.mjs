/** Removes the background from food photos. usage: node cut.mjs WORK_FOLDER name [name ...] */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { removeBackground } from '@imgly/background-removal-node';
const [work, ...names] = process.argv.slice(2); mkdirSync(`${work}/cut`, { recursive: true });
for (const name of names) {
  const big = `${work}/big/${name}.png`, blob = await removeBackground(pathToFileURL(existsSync(big) ? big : `${work}/crop/${name}.png`).href, { model: 'medium', output: { format: 'image/png' } });
  writeFileSync(`${work}/cut/${name}.png`, Buffer.from(await blob.arrayBuffer())); console.log(name);
}
