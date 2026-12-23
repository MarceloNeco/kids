// Quick look at the models: node sheet.mjs <out.png> <name,name|all> [night world]
import { open } from './serve.mjs'; import fs from 'node:fs';
const [out, names = 'all', night] = process.argv.slice(2), { page, close } = await open();
const url = await page.evaluate(async ([names, night]) => {
  const { bakeProp } = await import('./studio.js'), { props } = await import('./props.js'), { look } = await import('./worlds.js');
  const list = names === 'all' ? Object.keys(props) : names.split(','), C = 6, S = 300, k = document.createElement('canvas'); k.width = C * S; k.height = Math.ceil(list.length / C) * S; const c = k.getContext('2d'); c.fillStyle = night ? '#141433' : '#a9d98c'; c.fillRect(0, 0, k.width, k.height);
  list.forEach((n, i) => { const [w, h, px, f, o] = props[n], im = bakeProp(f(!!night), w, h, px, look(night || 'dia', !!night), o), z = Math.min(S / im.width, S / im.height) * 0.94; c.drawImage(im, (i % C + 0.5) * S - im.width * z / 2, (Math.floor(i / C) + 0.98) * S - im.height * z, im.width * z, im.height * z); });
  return k.toDataURL('image/png');
}, [names, night]);
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await close();
