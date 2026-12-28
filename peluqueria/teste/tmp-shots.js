const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..', '..'), out = process.argv[2], dsf = +process.argv[3] || 1;
(async () => {
  const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/peluqueria/estudio/index.html?teste';
  const browser = await chromium.launch();
  const S = (pg, n, ...a) => pg.evaluate(([n, a]) => window.__studio[n].apply(null, a), [n, a]);
  const swipe = async (pg, pts, steps = 12) => { let p = await S(pg, 'at', pts[0][0], pts[0][1]); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); for (const q of pts.slice(1)) { p = await S(pg, 'at', q[0], q[1]); await pg.mouse.move(p.x, p.y, { steps }); } await pg.mouse.up(); };
  const shot = (pg, name) => pg.screenshot({ path: path.join(out, name + '.png') });
  for (const [tag, w, h] of [['up', 390, 844], ['lying', 844, 390]]) for (const who of ['girl', 'boy']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, serviceWorkers: 'block' }); const pg = await ctx.newPage();
    await pg.goto(base); await pg.waitForFunction(() => window.__studio && window.__studio.ready); await pg.waitForTimeout(500);
    if (who === 'girl') await shot(pg, tag + '-1-pick');
    await pg.click('.client-card[data-client="' + who + '"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await pg.waitForTimeout(900);
    await shot(pg, tag + '-2-' + who + '-arrives');
    await pg.click('.tool[data-tool="comb"]'); await pg.waitForTimeout(900);
    await shot(pg, tag + '-3-' + who + '-comb-in-hand');
    const rows = who === 'girl' ? [[210, 830, 120], [210, 830, 240]] : [[290, 780, 110]];
    for (const r of rows) await swipe(pg, [[r[0], r[2]], [r[1], r[2]]]);
    const p = await S(pg, 'at', who === 'girl' ? 400 : 480, who === 'girl' ? 360 : 200); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(p.x + 40, p.y + 6, { steps: 5 });
    await pg.waitForTimeout(200); await shot(pg, tag + '-4-' + who + '-combing'); await pg.mouse.up();
    const all = who === 'girl' ? [60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720] : [60, 110, 160, 210, 260, 310, 360];
    for (const y of all) { if (!await S(pg, 'messy')) break; await swipe(pg, [[who === 'girl' ? 210 : 290, y], [who === 'girl' ? 830 : 780, y]], 8); }
    await pg.waitForTimeout(350); await shot(pg, tag + '-5-' + who + '-just-tidy');
    await pg.waitForFunction(() => !window.__studio.tool()); await pg.waitForTimeout(1200); await shot(pg, tag + '-6-' + who + '-tidy-drawer');
    await ctx.close();
  }
  await browser.close(); server.close();
})();
