// Dança na Sala: the phone finds the TV by the 6-letter code and its camera shows up on the TV (two tabs, ?teste: the room
// is a channel inside the browser, no internet; the camera is the browser's fake camera). Spec docs/specs/sala-rede.md.
// Run from the repository root: node --test teste/danca-ligacao.test.js
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const http = require('http');
const fs = require('fs');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

test('phone joins the TV by code, the TV shows the dancer with the name, the phone sees the TV; leaving removes the dancer', async () => {
  const { chromium } = require('playwright');
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (!p.startsWith('/kids/')) { res.writeHead(404); return res.end(); }
    p = p.slice('/kids'.length); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/kids/danca-na-sala/';
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const outside = [], errors = [];
  try {
    const ctx = await b.newContext({ permissions: ['camera'], locale: 'pt-BR' });
    await ctx.addInitScript(() => localStorage.setItem('bolinho:idioma', 'pt'));
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => { outside.push(r.request().url()); r.abort(); });
    const tv = await ctx.newPage(), cel = await ctx.newPage();
    for (const pg of [tv, cel]) pg.on('pageerror', (e) => errors.push(e.message));

    await tv.goto(base + '?teste&tv=auto');
    await tv.waitForFunction(() => /^[A-HJ-NP-Z]{6}$/.test(document.getElementById('tvCodigo').textContent));
    const code = await tv.textContent('#tvCodigo');

    await cel.goto(base + '?teste');
    await cel.click('#btCel');
    await cel.fill('#nome', 'Ana');
    await cel.fill('#codigo', code.toLowerCase());
    await cel.click('#btEntrar');
    await cel.waitForSelector('#jogo.ativa');
    assert.equal(await cel.textContent('#jogoCodigo'), code);

    // the TV gets the phone: a tile with the name, and the video from the phone camera
    await tv.waitForFunction(() => [...document.querySelectorAll('.nome span:first-child')].some((s) => s.textContent === 'Ana'), null, { timeout: 20000 });
    await tv.waitForFunction(() => { const v = document.querySelector('#tv video'); return v && v.srcObject && v.srcObject.getVideoTracks().length > 0; }, null, { timeout: 20000 });
    // and the phone hears the TV (it sends its state every 1.5 s)
    await cel.waitForFunction(() => !/TV não encontrada/.test(document.body.textContent), null, { timeout: 8000 });
    assert.equal(await tv.evaluate(() => Object.keys(window.DancaDebug.tiles).length), 1);

    // a message that is not from this game is ignored (the room is public)
    await cel.evaluate((c) => { const bc = new BroadcastChannel('danca-' + c); bc.postMessage({ t: 'xss', nome: '<b>x</b>' }); bc.postMessage('lixo'); bc.close(); }, code);

    // leaving removes the dancer from the TV
    await cel.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await tv.waitForFunction(() => Object.keys(window.DancaDebug.tiles).length === 0, null, { timeout: 8000 });
    assert.deepEqual(errors, []);
    assert.deepEqual(outside.filter((u) => /supabase/.test(u)), [], 'with ?teste nothing goes to the room server');
    await ctx.close();
  } finally { await b.close(); srv.close(); }
});
