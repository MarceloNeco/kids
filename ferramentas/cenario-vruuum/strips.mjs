// Quick look at the layers: node strips.mjs <out.png> <world,...|all> [night]
import { open } from './serve.mjs'; import fs from 'node:fs';
const [out, names = 'all', night] = process.argv.slice(2), { page, close } = await open();
const url = await page.evaluate(async ([names, night]) => {
  const { bakeStrip } = await import('./studio.js'), { backdrops, LAYER, W } = await import('./backdrops.js'), { look } = await import('./worlds.js');
  const list = names === 'all' ? Object.keys(backdrops) : names.split(','), k = document.createElement('canvas'), H = 340; k.width = 2048; k.height = H * list.length; const c = k.getContext('2d');
  list.forEach((n, i) => { const b = backdrops[n], g = c.createLinearGradient(0, i * H, 0, (i + 1) * H); g.addColorStop(0, night ? '#0a0a2a' : '#5cc0ff'); g.addColorStop(1, b.haze[night ? 1 : 0]); c.fillStyle = g; c.fillRect(0, i * H, 2048, H); ['far', 'mid', 'near'].forEach((l, q) => { const t = performance.now(), im = bakeStrip(() => b[l](!!night), W, LAYER[l].h, 2048, LAYER[l].py, look(n, !!night), { haze: [b.haze[night ? 1 : 0], [0.25, 0.08, 0][q], [0.75, 0.42, 0.1][q]] }); c.drawImage(im, 0, (i + 1) * H - im.height); console.log(n, l, Math.round(performance.now() - t)); }); });
  return k.toDataURL('image/png');
}, [names, night]);
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await close();
