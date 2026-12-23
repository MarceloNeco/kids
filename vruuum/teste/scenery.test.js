// 3D-baked sceneries (spec docs/specs/vruuum-cenarios.md).
// node --test vruuum/teste/scenery.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const P = require('../pista.js');

const ROOT = path.join(__dirname, '..', '..'), GAME = path.join(ROOT, 'vruuum');
const CLIFFS = ['neve', 'canion', 'templo', 'lava'];
const TYPES = { '.js': 'text/javascript', '.webp': 'image/webp', '.html': 'text/html' };
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
const own = [...html.matchAll(/<script src="([\w-]+\.js)"/g)].map(m => m[1]);
const scripts = own.slice(0, own.indexOf('desenho.js') + 1);
let server, base, browser;

test.before(async () => {
  server = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x').pathname;
    if (u === '/vruuum/blank.html') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><body>' + scripts.map(s => `<script src="${s}"></script>`).join('') + '</body>'); }
    const f = path.join(ROOT, path.normalize(u));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => server.listen(0, ok));
  base = 'http://localhost:' + server.address().port + '/vruuum/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

// a page with the drawing code and a race helper; `block` keeps the scenery images from arriving
async function open(block) {
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  if (block) await page.route('**/scenery/**', r => r.abort());
  await page.goto(base + 'blank.html');
  await page.evaluate(() => {
    window.race = (worlds, style, seg) => {
      const e = VruuumMotor.novaCorrida('normal', 7, 1, [], worlds), jogs = [{ cor: '#e63946', veic: 'carro', piloto: '🦊' }], j = e.jogadores[0];
      VruuumDesenho.definirEstilo(style); VruuumDesenho.preparar(e, jogs, 'pt', style);
      e.fase = 'corrida'; e.t = 5; j.mod = { vel: 1, curva: 1 }; j.vel = 8000; j.z = seg * 200; e.rivais.forEach(r => { r.z = 9e7; });
      const k = document.createElement('canvas'); k.width = 844; k.height = 390;
      const c = k.getContext('2d', { willReadFrequently: true });
      return { e, j, c, k, draw() { VruuumDesenho.desenhar(c, k.width, k.height, e, { toque: false, jogadores: jogs, margem: {}, semPlacar: true }); } };
    };
    // luminance spread of a rectangle
    window.spread = (c, x, y, w, h) => { const d = c.getImageData(x, y, w, h).data, v = []; for (let i = 0; i < d.length; i += 4) v.push(d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1); const m = v.reduce((a, b) => a + b) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length); };
  });
  return { page, errors };
}
const load = (page, worlds) => page.evaluate(w => Promise.all(w.map(x => VruuumScenery.load(x))), worlds);

test('CA-1 every world has its images, listed for offline use, within 5 MB', () => {
  const sw = fs.readFileSync(path.join(GAME, 'sw.js'), 'utf8'); let total = 0;
  for (const w of P.MUNDOS) for (const part of ['day', 'night', 'ground']) {
    const f = `scenery/${w}-${part}.webp`;
    assert.ok(fs.existsSync(path.join(GAME, f)), 'missing ' + f); assert.ok(sw.includes(`'${f}'`), 'not in sw.js: ' + f);
    total += fs.statSync(path.join(GAME, f)).size;
  }
  assert.ok(total <= 5 * 1024 * 1024, (total / 1048576).toFixed(2) + ' MB');
});

test('CA-2 the near ground has texture and the asphalt has no lines across it', async () => {
  const { page, errors } = await open(); await load(page, ['floresta']);
  const r = await page.evaluate(() => {
    const q = race(['floresta'], 'colorido', 1000), out = { ground: 99, line: 0 };
    let i = 300; const s = q.e.pista.segs; while (s[i].tunel || s[i].loop || s[i].agua || s[i].xadrez || Math.abs(s[i].curva) > 0.5) i++; q.j.z = i * 200;
    q.draw(); out.ground = Math.min(spread(q.c, 4, 360, 60, 26), spread(q.c, 780, 360, 60, 26));
    const d = q.c.getImageData(300, 250, 12, 130).data, row = []; for (let y = 0; y < 130; y++) { let v = 0; for (let x = 0; x < 12; x++) v += d[(y * 12 + x) * 4 + 1]; row.push(v / 12); }
    for (let y = 1; y < 129; y++) out.line = Math.max(out.line, Math.min(Math.abs(row[y] - row[y - 1]), Math.abs(row[y] - row[y + 1])) * (Math.sign(row[y] - row[y - 1]) === Math.sign(row[y] - row[y + 1]) ? 1 : 0));
    return out;
  });
  assert.ok(r.ground > 4, 'flat ground: ' + r.ground.toFixed(2)); assert.ok(r.line < 14, 'line across the asphalt: ' + r.line.toFixed(1));
  assert.deepEqual(errors, []); await page.close();
});

test('CA-3 the three layers move at different speeds', async () => {
  const { page } = await open(); await load(page, ['floresta']);
  const m = await page.evaluate(() => {
    const q = race(['floresta'], 'colorido', 300), d = VruuumScenery.data.floresta.layers, seen = {}, o = q.c.drawImage;
    q.c.drawImage = function (img, sx, sy, sw, sh, dx) { ['far', 'mid', 'near'].forEach(l => { if (arguments.length === 9 && sy === d[l][1] && seen[l] === undefined) seen[l] = dx; }); return o.apply(this, arguments); };
    q.j.vel = 8000; const s = q.e.pista.segs, i = s.findIndex((x, k) => k > 150 && x.curva > 1 && s[k + 20].curva > 1); q.j.z = i * 200;
    q.draw(); const a = { ...seen }; for (const k in seen) delete seen[k];
    for (let n = 0; n < 6; n++) VruuumDesenho.passo(1 / 60, q.e, [{ dir: 0 }]);
    q.draw(); return ['far', 'mid', 'near'].map(l => Math.abs(seen[l] - a[l]));
  });
  assert.ok(m[0] > 0 && m[1] > m[0] * 1.2 && m[2] > m[1] * 1.2, m.map(v => v && v.toFixed(2)).join(' / ')); await page.close();
});

test('CA-4 the layers repeat with no seam', async () => {
  const { page } = await open();
  const bad = await page.evaluate(async worlds => {
    const bad = [];
    for (const w of worlds) {
      await VruuumScenery.load(w); const img = VruuumScenery.get(w).day, L = VruuumScenery.data[w].layers;
      for (const l in L) {
        const [x, y, W, H] = L[l], k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(img, x, y, W, H, 0, 0, W, H);
        const col = q => c.getImageData(q, 0, 1, H).data, diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
        const near = []; for (let q = 40; q < W - 1; q += 40) near.push(diff(col(q), col(q + 1))); near.sort((a, b) => a - b);
        const seam = diff(col(W - 1), col(0)); if (seam > near[near.length - 1] * 1.3 + 1) bad.push(w + ' ' + l + ' ' + seam.toFixed(1));
      }
    }
    return bad;
  }, P.MUNDOS);
  assert.deepEqual(bad, []); await page.close();
});

test('CA-5 drawing commands per frame stay within the budget', async () => {
  const { page } = await open();
  const over = await page.evaluate(async ([worlds, cliffs]) => {
    const PR = CanvasRenderingContext2D.prototype; let n = 0;
    ['fill', 'fillRect', 'stroke', 'drawImage', 'createLinearGradient', 'createRadialGradient'].forEach(k => { const o = PR[k]; PR[k] = function () { n++; return o.apply(this, arguments); }; });
    const over = [];
    for (const w of worlds) { await VruuumScenery.load(w); for (const st of ['colorido', 'neon']) {
      const q = race([w], st, 300); q.k.width = 1266; q.k.height = 585; q.draw(); n = 0; let f = 0;
      for (let z = 300; z < 1100; z += 50) { q.j.z = z * 200; q.draw(); f++; }
      const lim = cliffs.includes(w) ? (st === 'neon' ? 1980 : 1380) : st === 'neon' ? 1260 : 800; if (n / f > lim) over.push(w + ' ' + st + ' ' + Math.round(n / f) + ' > ' + lim);
    } }
    return over;
  }, [P.MUNDOS, CLIFFS]);
  assert.deepEqual(over, []); await page.close();
});

test('CA-6 the same seed builds the same track as 1.42.0', () => {
  const h = crypto.createHash('sha256').update(JSON.stringify([1, 7, 99].map(s => P.montar('normal', s, P.MUNDOS.slice(s % 5, s % 5 + 4))))).digest('hex').slice(0, 16);
  assert.equal(h, 'eec78cfa50f631c0');
});

test('CA-7 at most two worlds stay in memory', async () => {
  const { page } = await open();
  const r = await page.evaluate(async () => {
    const w = ['praia', 'floresta', 'doces', 'neve'], q = race(w, 'colorido', 100), most = [], names = [];
    for (let m = 0; m < 4; m++) { q.j.z = q.e.pista.segs.findIndex(s => s.mundo === m) * 200 + 9000; VruuumDesenho.passo(1 / 60, q.e, [{ dir: 0 }]); for (let k = 0; k < 60 && !VruuumScenery.ready(w[m]); k++) await new Promise(ok => setTimeout(ok, 50)); most.push(VruuumScenery.loaded().length); names.push(VruuumScenery.ready(w[m])); }
    return { most, names };
  });
  assert.ok(Math.max(...r.most) <= 2, 'worlds in memory: ' + r.most); assert.deepEqual(r.names, [true, true, true, true]); await page.close();
});

test('CA-8 without the images the old drawing shows, with no error', async () => {
  const { page, errors } = await open(true);
  const s = await page.evaluate(async () => { await VruuumScenery.load('floresta').catch(() => {}); const q = race(['floresta'], 'colorido', 300); q.draw(); return { ready: VruuumScenery.ready('floresta'), painted: spread(q.c, 0, 0, 844, 390) }; });
  assert.equal(s.ready, false); assert.ok(s.painted > 20); assert.deepEqual(errors, []); await page.close();
});

test('CA-9 the ground grid at night only in the neon city', async () => {
  const { page } = await open(); await load(page, ['floresta']); await load(page, ['neon']);
  const lines = await page.evaluate(async () => {
    const out = {}; for (const w of ['neon', 'floresta']) { await VruuumScenery.load(w); const q = race([w], 'neon', 300), o = q.c.fillRect; let n = 0; q.c.fillRect = function (x, y, a, h) { if (h > 1 && h < 1.4 && a > 60) n++; return o.apply(this, arguments); }; q.draw(); out[w] = n; } return out;
  });
  assert.ok(lines.neon > 10, 'neon: ' + lines.neon); assert.equal(lines.floresta, 0); await page.close();
});

test('CA-10 a slow device gets a simpler drawing, a phone saving battery does not', async () => {
  const { page } = await open(); await load(page, ['canion']);
  const r = await page.evaluate(() => {
    const S = VruuumScenery, PR = CanvasRenderingContext2D.prototype, q = race(['canion'], 'colorido', 420); let n = 0;
    ['fill', 'fillRect', 'stroke', 'drawImage'].forEach(k => { const o = PR[k]; PR[k] = function () { n++; return o.apply(this, arguments); }; });
    const cost = () => { n = 0; q.draw(); return n; }, feed = (ms, s) => { for (let t = 0; t < s * 1000; t += ms) S.pace(ms); };
    const out = { full: cost() }; feed(33.4, 20); out.saving = S.level(); feed(16.7, 5); feed(45, 1); out.hiccup = S.level(); feed(16.7, 5);
    feed(45, 3); out.one = S.level(); out.simpler = cost(); feed(45, 3); out.two = S.level(); out.simplest = cost(); feed(45, 20); out.last = S.level(); return out;
  });
  assert.equal(r.saving, 0); assert.equal(r.hiccup, 0); assert.equal(r.one, 1); assert.equal(r.two, 2); assert.equal(r.last, 2);
  assert.ok(r.simpler < r.full, r.simpler + ' < ' + r.full); assert.ok(r.simplest < r.simpler, r.simplest + ' < ' + r.simpler); await page.close();
});
