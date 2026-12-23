// Quick look at the textures: node tex.mjs <out.png>
import { open } from './serve.mjs'; import fs from 'node:fs';
const { page, close } = await open();
const url = await page.evaluate(async () => { const { grounds, cliffs } = await import('./textures.js'), k = document.createElement('canvas'); k.width = 6 * 300; k.height = 3 * 300; const c = k.getContext('2d'); [...Object.values(grounds), ...Object.values(cliffs)].forEach((f, i) => { const t = performance.now(), m = f(); c.drawImage(m, 0, 0, m.width, m.height, (i % 6) * 300, Math.floor(i / 6) * 300, 296, 296 * m.height / m.width); }); return k.toDataURL(); });
fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64')); await close();
