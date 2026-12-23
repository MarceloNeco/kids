// Small local server + browser for the studio. Needs a copy of motor-pixel at the root of the repository (ignored by git).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..', '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html' };
export async function open() {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage();
  page.on('pageerror', e => console.log('page error:', e.message)); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 400)); });
  await page.goto('http://localhost:' + srv.address().port + '/ferramentas/cenario-vruuum/page.html');
  return { page, close: async () => { await browser.close(); srv.close(); } };
}
