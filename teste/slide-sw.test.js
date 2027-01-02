// The shelf service worker leaves slide/ alone (spec docs/specs/slide-no-kids.md, RN-9, CA-10).
// Run from the repository root: node --test teste/slide-sw.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

test('CA-10: what the shelf asks for is kept in its drawer; what slide/ asks for is not', async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); } p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + srv.address().port + '/kids/', b = await chromium.launch();
  try {
    const p = await (await b.newContext()).newPage(); await p.goto(base); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
    const kept = await p.evaluate(async () => {
      for (const u of ['novidades.js?x=1', 'slide/sons/sons.json', 'slide/temas.js', 'slide/']) { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); await r.text(); }
      await new Promise((ok) => setTimeout(ok, 800));
      const all = []; for (const n of await caches.keys()) for (const q of await (await caches.open(n)).keys()) all.push(new URL(q.url).pathname); return all;
    });
    assert.ok(kept.some((u) => u === '/kids/novidades.js'), 'the measure works: a shelf file asked through the worker is in the drawer');
    assert.deepEqual(kept.filter((u) => u.startsWith('/kids/slide/')), [], 'nothing of slide/ in the drawers');
  } finally { await b.close(); srv.close(); }
});
