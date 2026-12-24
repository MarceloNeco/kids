// Dança na Sala: the automatic light mode turns off what is heavy on a TV. Spec: docs/specs/danca-modo-leve.md.
// Run from the repository root: node --test teste/danca-modo-leve.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
function server() {
  return http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/kids/, '');
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
  });
}
// The game reads the frame time from the timestamp the browser hands to requestAnimationFrame. The test hands it a
// made-up clock: every frame is window.__step milliseconds after the previous one, and counts how much time "passed".
const CLOCK = `
(function () {
  var real = window.requestAnimationFrame.bind(window), now = 1000;
  window.__step = 16; window.__passed = 0;
  window.requestAnimationFrame = function (cb) { return real(function () { now += window.__step; window.__passed += window.__step; cb(now); }); };
})();
`;
const state = (pg) => pg.evaluate(() => {
  const tile = document.querySelector('#tvJogadores .tile');
  return { light: document.getElementById('tv').classList.contains('leve'), filter: getComputedStyle(tile.querySelector('video')).filter,
    glow: getComputedStyle(tile.querySelector('.brilho')).display, disco: getComputedStyle(tile.querySelector('.disco')).display };
});
const run = (pg, step, ms) => pg.evaluate(([s, t]) => new Promise((ok) => { window.__step = s; const end = window.__passed + t; (function w() { if (window.__passed >= end) ok(); else setTimeout(w, 20); })(); }), [step, ms]);

test('CA-1 to CA-4: light mode comes in on slow frames, drops the camera filters, leaves once and then stays', async () => {
  const { chromium } = require('playwright');
  const srv = server();
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch();
  try {
    const pg = await b.newPage();
    const errors = []; pg.on('pageerror', (e) => errors.push(e.message));
    await pg.addInitScript(CLOCK);
    await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/danca-na-sala/?teste&tv=auto');
    await pg.waitForFunction(() => /^[A-HJ-NP-Z]{6}$/.test(document.getElementById('tvCodigo').textContent));
    // a camera tile like the ones the game makes, so the stylesheet can be measured without a phone
    await pg.evaluate(() => { document.getElementById('tvJogadores').insertAdjacentHTML('beforeend', '<div class="tile"><video></video><div class="brilho"></div><div class="disco"></div></div>'); });

    await run(pg, 16, 5000);
    let s = await state(pg);
    assert.equal(s.light, false, 'CA-1: fast frames, no light mode');
    assert.match(s.filter, /saturate|brightness/, 'CA-1: the camera has its colour filter');

    await run(pg, 60, 2600);
    s = await state(pg);
    assert.equal(s.light, true, 'CA-2: slow frames for more than 2 s turn light mode on');
    assert.equal(s.filter, 'none', 'CA-2: no filter on the camera in light mode');
    assert.equal(s.glow, 'none', 'CA-2: glow layer hidden'); assert.equal(s.disco, 'none', 'CA-2: disco layer hidden');

    await run(pg, 16, 8600);
    s = await state(pg);
    assert.equal(s.light, false, 'CA-3: after 8 s of fast frames light mode goes away the first time');
    assert.match(s.filter, /saturate|brightness/);

    await run(pg, 60, 2600);
    assert.equal((await state(pg)).light, true, 'CA-4: slow again, light mode back');
    await run(pg, 16, 12000);
    assert.equal((await state(pg)).light, true, 'CA-4: the second time it stays');
    assert.deepEqual(errors, []);
  } finally { await b.close(); srv.close(); }
});
