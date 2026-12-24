// Painted runway. Spec: docs/specs/purpurina-personagem-pintada.md (slice 1)
// Run from the repository root: node --test purpurina-nova/teste/pintada.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.resolve(__dirname, '..', '..');
const game = path.join(root, 'purpurina-nova');
const folder = path.join(game, 'painted');
const load = () => { require('../painted-rig.js'); return { R: globalThis.PaintedRig, S: require('../painted-show.js') }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('files: every piece exists, is kept by the service worker, up to 60 KB each and 1.2 MB in total', () => {
  const { S } = load();
  assert.equal(S.OUTFITS.length, 12); assert.equal(S.HAIRS.length, 6);
  const need = ['buttons.webp'];
  for (const o of S.OUTFITS) { need.push('top-' + o.id + '.webp', 'legs-' + o.id + '.webp'); if (o.cloth) need.push('skirt-' + o.id + '.webp'); }
  for (const h of S.HAIRS) { need.push('head-' + h.id + '.webp', 'eyes-' + h.id + '.webp'); if (h.back) need.push('back-' + h.id + '.webp'); }
  assert.deepEqual(fs.readdirSync(folder).sort(), need.sort());
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  let total = 0;
  for (const f of need) { assert.ok(list.includes('painted/' + f), 'sw.js: ' + f); const n = fs.statSync(path.join(folder, f)).size; total += n; assert.ok(n <= 60 * 1024, f + ' ' + n); }
  assert.ok(total <= 1.2 * 1024 * 1024, Math.round(total / 1024) + ' KB');
});

test('names in the three languages', () => {
  const { S } = load();
  for (const x of S.OUTFITS.concat(S.HAIRS)) { assert.equal(x.name.length, 3, x.id); for (const n of x.name) assert.ok(n && n.length <= 24, x.id); }
});

test('CA-2: the standing foot moves exactly with the floor', () => {
  const { R } = load();
  const stride = 2 * R.STEP / R.STANCE, h = 0.004;
  for (let p = 0.09; p < 0.34; p += h) {
    const a = R.pose(p, 1, 0, {}).anL, b = R.pose(p + h, 1, 0, {}).anL;
    assert.ok(Math.abs((b[2] - a[2]) + h * stride) < 0.05 && Math.abs(b[0] - a[0]) < 0.05 && Math.abs(b[1] - a[1]) < 0.3, 'phase ' + p.toFixed(3));
  }
});

test('CA-3 and CA-4: no jump in the whole show, and bones never change length', () => {
  const { S } = load();
  const h = 1 / 60, joints = ['hips', 'neck', 'knL', 'knR', 'anL', 'anR', 'elL', 'elR', 'wrL', 'wrR'];
  const bones = [['hipL', 'knL'], ['knL', 'anL'], ['hipR', 'knR'], ['knR', 'anR'], ['shL', 'elL'], ['elL', 'wrL'], ['shR', 'elR'], ['elR', 'wrR']], size = {};
  let a = S.poseAt(0), v = null;
  for (let s = h; s < S.END; s += h) {
    const b = S.poseAt(s), w = {};
    for (const k of joints) { w[k] = b[k].map((q, i) => q - a[k][i]); if (v) assert.ok(dist(w[k], v[k]) <= 4, k + ' at ' + s.toFixed(2) + ': ' + dist(w[k], v[k]).toFixed(1)); }
    for (const [p, q] of bones) { const l = dist(b[p], b[q]), m = size[p + q] = size[p + q] || [l, l]; m[0] = Math.min(m[0], l); m[1] = Math.max(m[1], l); }
    a = b; v = w;
  }
  for (const k in size) assert.ok(size[k][1] / size[k][0] < 1.02, k + ' ' + size[k]);
});

test('CA-5: she blinks while standing, never for long', () => {
  const { S } = load();
  let shut = 0, open = 0; for (let s = 0; s < 10; s += 0.01) { const b = S.blink(s); assert.ok(b >= 0 && b <= 1); if (b > 0.95) shut++; if (b === 0) open++; }
  assert.ok(shut >= 5 && shut < 60, 'shut ' + shut); assert.ok(open > 850, 'open ' + open);
});

function server() {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  return http.createServer((q, r) => {
    const p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, '').replace(/\/$/, '/index.html');
    const f = path.join(root, p);
    if (/\.mp3$/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
}
async function open(opts, fn) {
  const { chromium } = require('playwright');
  const srv = server(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', hasTouch: true }, opts.ctx));
    if (opts.lang) await ctx.addInitScript(l => { try { localStorage.setItem('bolinho:idioma', l); } catch (e) { /* ok */ } }, opts.lang);
    if (opts.noGL) await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; });
    if (opts.init) await ctx.addInitScript(opts.init);
    const pg = await ctx.newPage(), errors = []; if (opts.route) await opts.route(pg);
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/purpurina-nova/');
    await pg.click('#btEntrar'); await pg.click('#btPainted');
    if (opts.wait !== false) await pg.waitForFunction(() => window.PaintedShow && PaintedShow.current && PaintedShow.current.ready, null, { timeout: 30000 });
    await fn(pg); assert.deepEqual(errors, []);
  } finally { await browser.close(); srv.close(); }
}
// how many separate figures, how far down she reaches (0..1280) and whether the body has a gap in its middle line
const MEASURE = () => {
  const c = document.createElement('canvas'), w = c.width = 180, h = c.height = 320, g = c.getContext('2d'); g.drawImage(document.getElementById('paintedGirl'), 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, on = i => d[i * 4 + 3] > 90, seen = new Uint8Array(w * h), sizes = [];
  for (let i = 0; i < w * h; i++) { if (seen[i] || !on(i)) continue; const q = [i]; seen[i] = 1; let n = 0; while (q.length) { const k = q.pop(); n++; const x = k % w; for (const j of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (j >= 0 && j < w * h && !seen[j] && on(j)) { seen[j] = 1; q.push(j); } } sizes.push(n); }
  let bottom = 0, top = h, minX = w, maxX = 0; for (let i = 0; i < w * h; i++) if (on(i)) { const y = (i / w) | 0, x = i % w; bottom = Math.max(bottom, y); top = Math.min(top, y); minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  let gap = 0; for (let y = top + 6; y < top + (bottom - top) * 0.5; y++) { let ok = false; for (let x = 84; x <= 92; x++) if (on(y * w + x)) ok = true; if (!ok) gap++; }
  return { figures: sizes.filter(n => n > 6).length, bottom: bottom * 4, top: top * 4, minX, maxX, gap };
};

test('CA-1: every outfit and every hair is one figure, no gap, feet on the floor, inside the picture', { timeout: 240000 }, async () => {
  const { S } = load();
  await open({}, async pg => {
    const list = S.OUTFITS.map((o, i) => [o.id, S.HAIRS[i % 6].id]).concat(S.HAIRS.map(h => ['tee', h.id]));
    for (const [o, h] of list) for (const s of [S.ARRIVE - 1.6, S.ARRIVE + 3]) {
      await pg.evaluate(([o, h, s]) => PaintedShow.current.freeze(s, o, h), [o, h, s]);
      const m = await pg.evaluate(MEASURE), at = o + '+' + h + ' ' + s.toFixed(1) + ' ' + JSON.stringify(m);
      assert.equal(m.figures, 1, at); assert.equal(m.gap, 0, at); assert.ok(m.minX > 0 && m.maxX < 179 && m.top > 0, at);
      if (s > S.ARRIVE) assert.ok(Math.abs(m.bottom - 1192) <= 20, at);
    }
  });
});

test('CA-9: button in the menu, buttons with a name in each language, and each one does what it says', { timeout: 180000 }, async () => {
  const { S } = load();
  const LANG = { pt: 0, en: 1, es: 2 };
  for (const lang of Object.keys(LANG)) await open({ lang }, async pg => {
    const names = await pg.$$eval('#paintedOutfits button, #paintedHairs button', l => l.map(b => b.getAttribute('aria-label')));
    assert.deepEqual(names, S.OUTFITS.concat(S.HAIRS).map(x => x.name[LANG[lang]]));
    if (lang !== 'pt') return;
    const now = () => pg.evaluate(() => [PaintedShow.current.outfit, PaintedShow.current.hair]);
    for (const o of ['fairy', 'hoodie']) { await pg.click(`#paintedOutfits [data-id=${o}]`); await pg.waitForFunction(o => PaintedShow.current.outfit === o, o, { timeout: 20000 }); assert.equal(await pg.getAttribute(`#paintedOutfits [data-id=${o}]`, 'aria-pressed'), 'true'); assert.equal(await pg.locator('#paintedOutfits [aria-pressed=true]').count(), 1); }
    await pg.click('#paintedHairs [data-id=curly]'); await pg.waitForFunction(() => PaintedShow.current.hair === 'curly', null, { timeout: 20000 });
    assert.deepEqual(await now(), ['hoodie', 'curly']);
    // two quick taps: the last one wins
    await pg.evaluate(() => { for (const i of ['party', 'jeans']) document.querySelector(`#paintedOutfits [data-id=${i}]`).click(); });
    await pg.waitForFunction(() => PaintedShow.current.outfit === 'jeans', null, { timeout: 20000 }); await pg.waitForTimeout(1200); assert.deepEqual(await now(), ['jeans', 'curly']);
    // nothing sideways, buttons big enough for a finger, everything on the screen
    const box = await pg.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), a = r('#paintedOutfits button'), b = r('#paintedHairs'), c = r('#paintedStage'); return { side: document.documentElement.scrollWidth - innerWidth, w: a.width, h: a.height, low: b.bottom - innerHeight, stage: c.height }; });
    assert.ok(box.side <= 0 && box.w >= 44 && box.h >= 44 && box.low <= 0 && box.stage > 400, JSON.stringify(box));
    await pg.goBack(); await pg.waitForSelector('#menu.ativa'); assert.equal(await pg.evaluate(() => PaintedShow.current), null);
    await pg.click('#btPainted'); await pg.waitForFunction(() => PaintedShow.current && PaintedShow.current.ready, null, { timeout: 30000 });
  });
});

test('CA-7: less motion, or no WebGL: she stands there, whole and dressed, and the buttons still work', { timeout: 120000 }, async () => {
  for (const o of [{ ctx: { reducedMotion: 'reduce' } }, { noGL: true }]) await open(o, async pg => {
    const m = await pg.evaluate(MEASURE); assert.equal(m.figures, 1, JSON.stringify(m)); assert.equal(m.gap, 0); assert.ok(m.bottom > 1140 && m.bottom < 1230, JSON.stringify(m));
    const shot = () => pg.evaluate(() => document.getElementById('paintedGirl').toDataURL()), a = await shot(); await pg.waitForTimeout(400); assert.equal(await shot(), a, 'moved');
    await pg.click('#paintedOutfits [data-id=party]'); await pg.waitForFunction(() => PaintedShow.current.outfit === 'party', null, { timeout: 20000 }); assert.notEqual(await shot(), a);
  });
});

// ---- found by the independent review ----
const ready = pg => pg.waitForFunction(() => PaintedShow.current && PaintedShow.current.ready, null, { timeout: 30000 });
const lightOff = pg => pg.waitForFunction(() => +document.getElementById('paintedLight').style.opacity < 0.05, null, { timeout: 20000 });
const seen = pg => pg.waitForFunction(() => { const c = document.createElement('canvas'); c.width = 90; c.height = 160; const g = c.getContext('2d'); g.drawImage(document.getElementById('paintedGirl'), 0, 0, 90, 160); const d = g.getImageData(0, 0, 90, 160).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 90) n++; return n > 150; }, null, { timeout: 20000 });
const lose = pg => pg.evaluate(() => { const c = document.getElementById('paintedGirl'); (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext(); });

test('review 1: browser without aspect-ratio (2021 TV): the stage has a size, standing and lying screens', { timeout: 60000 }, async () => {
  const route = async pg => pg.route('**/purpurina-nova/estilo.css', r => r.fulfill({ contentType: 'text/css', body: fs.readFileSync(path.join(game, 'estilo.css'), 'utf8').replace(/aspect-ratio/g, 'x-aspect') }));
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) await open({ ctx: { viewport }, route }, async pg => {
    const b = await pg.evaluate(() => { const r = document.getElementById('paintedStage').getBoundingClientRect(); return [r.width, r.height]; });
    assert.ok(b[0] > 250 && b[1] > 400 && Math.abs(b[0] / b[1] - 0.5625) < 0.09, viewport.width + ': ' + b);
  });
});
test('review 3 and 4: a picture that does not arrive never leaves the stage dark nor loses a newer choice', { timeout: 60000 }, async () => {
  let block = /head-loose/; const route = pg => pg.route('**/painted/*.webp', async r => { if (block && block.test(r.request().url())) { await new Promise(k => setTimeout(k, 300)); return r.abort(); } return r.continue(); });
  await open({ route, wait: false }, async pg => {
    await pg.waitForSelector('#paintedNotice', { state: 'visible', timeout: 10000 }); block = null; await ready(pg); await lightOff(pg); assert.equal(await pg.isVisible('#paintedNotice'), false);
    block = /top-fairy/; await pg.evaluate(() => { document.querySelector('#paintedOutfits [data-id=fairy]').click(); setTimeout(() => document.querySelector('#paintedOutfits [data-id=denim]').click(), 60); });
    await pg.waitForFunction(() => PaintedShow.current.outfit === 'denim', null, { timeout: 15000 });
    await pg.click('#paintedOutfits [data-id=fairy]'); await pg.waitForSelector('#paintedNotice', { state: 'visible', timeout: 10000 });
    assert.equal(await pg.getAttribute('#paintedOutfits [data-id=denim]', 'aria-pressed'), 'true'); await lightOff(pg);
  });
});
test('review 2 and 6: the video memory is lost with the screen open, and with it closed: she comes back', { timeout: 90000 }, async () => {
  await open({}, async pg => {
    await lose(pg); await pg.click('#paintedOutfits [data-id=party]'); await pg.waitForFunction(() => PaintedShow.current.outfit === 'party', null, { timeout: 20000 }); await lightOff(pg); await seen(pg);
    await pg.goBack(); await pg.waitForSelector('#menu.ativa'); await lose(pg); await pg.waitForTimeout(200);
    await pg.click('#btPainted'); await ready(pg); await lightOff(pg); await seen(pg);
  });
});
test('review 5 and 7: an engine that breaks becomes the standing picture', { timeout: 60000 }, async () => {
  for (const init of [() => { WebGL2RenderingContext.prototype.getShaderParameter = () => false; }, () => { WebGL2RenderingContext.prototype.texImage2D = () => { throw new Error('memory'); }; }])
    await open({ init }, async pg => { await lightOff(pg); await seen(pg); await pg.click('#paintedOutfits [data-id=jeans]'); await pg.waitForFunction(() => PaintedShow.current.outfit === 'jeans', null, { timeout: 15000 }); });
});
