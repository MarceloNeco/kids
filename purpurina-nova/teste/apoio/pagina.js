// Shared by the browser tests of Purpurina Nova Era: a small server and a page already past the opening screen.
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(__dirname, '..', '..', '..'), game = path.join(root, 'purpurina-nova');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = () => http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, '').replace(/\/$/, '/index.html'), f = path.join(root, p);
  if (/\.mp3$/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
// o = { ctx, lang, noGL, init, store: {key: value}, route(pg), query, enter: false to stay on the opening screen }
async function open(o, fn) {
  const { chromium } = require('playwright'), srv = server(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', hasTouch: true, acceptDownloads: true }, o.ctx));
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await ctx.addInitScript(([l, s]) => { try { localStorage.setItem('bolinho:idioma', l); localStorage.setItem('purpurinaNova.semMusica', '1'); if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); } } catch (e) { /* ok */ } }, [o.lang || 'pt', o.store || {}]);
    if (o.noGL) await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; });
    if (o.init) await ctx.addInitScript(o.init);
    const errors = [], page = async q => { const pg = await ctx.newPage(); if (o.route) await o.route(pg); pg.on('pageerror', e => errors.push(e.message)); await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/purpurina-nova/' + (q || '')); return pg; };
    const pg = await page(o.query); if (o.enter !== false) { await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); }
    await fn(pg, page); if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
}
const ready = (pg, box) => pg.waitForFunction(b => { const s = window.PaintedStage && PaintedStage.of(document.querySelector(b)); return s && s.ready; }, box, { timeout: 30000 });
const studio = async pg => { await pg.click('#btLivre'); await pg.waitForSelector('#estudio.ativa'); await ready(pg, '#studioStage'); };
const look = pg => pg.evaluate(() => PurpurinaApp.estado());
// one figure? feet where? any gap in the middle of the body? c = canvas with only the girl on it, 720x1280 or the same shape
const MEASURE = src => {
  const c = document.createElement('canvas'), w = c.width = 180, h = c.height = 320, g = c.getContext('2d'); g.drawImage(src, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, on = i => d[i * 4 + 3] > 90, seen = new Uint8Array(w * h), sizes = [];
  for (let i = 0; i < w * h; i++) { if (seen[i] || !on(i)) continue; const q = [i]; seen[i] = 1; let n = 0; while (q.length) { const k = q.pop(); n++; const x = k % w; for (const j of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (j >= 0 && j < w * h && !seen[j] && on(j)) { seen[j] = 1; q.push(j); } } sizes.push(n); }
  let bottom = 0, top = h, minX = w, maxX = 0; for (let i = 0; i < w * h; i++) if (on(i)) { const y = (i / w) | 0, x = i % w; bottom = Math.max(bottom, y); top = Math.min(top, y); minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  let gap = 0; for (let y = top + 6; y < top + (bottom - top) * 0.5; y++) { let ok = false; for (let x = 82; x <= 94; x++) if (on(y * w + x)) ok = true; if (!ok) gap++; }
  return { figures: sizes.filter(n => n > 6).length, bottom: bottom * 4, top: top * 4, minX, maxX, gap };
};
module.exports = { open, ready, studio, look, MEASURE, root, game };
