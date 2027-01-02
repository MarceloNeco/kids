// The remote's arrows walk through the buttons of a game on a real TV (shared piece tv-keys.js; spec docs/specs/setas-na-tv.md).
// From the repository root: node --test teste/tv-keys.test.js
// The Labirinto is the only game that loads the piece in this slice, so it is the page of these tests.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const { tooNewSyntax } = require('./old-syntax.js');
const root = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const TV_NAME = 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager';
const TV = { viewport: { width: 1920, height: 1080 }, userAgent: TV_NAME };
const PC = { viewport: { width: 1280, height: 800 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
let browser, base;

const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  if (p === '/solverone-dados/recursos/kids.json') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"recursos":{}}'); }
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
test.before(async () => { await new Promise((k) => srv.listen(0, '127.0.0.1', k)); base = 'http://127.0.0.1:' + srv.address().port + '/labirinto/'; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); srv.close(); });

async function open(kind, query) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR', serviceWorkers: 'block' }, kind));
  const pg = await ctx.newPage(); pg.errors = [];
  pg.on('pageerror', (e) => pg.errors.push(e.message));
  await pg.goto(base + '?teste' + (query || ''));
  await pg.waitForFunction(() => window.LabirintoDebug && LabirintoDebug.pronto);
  await pg.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
  await pg.waitForTimeout(250);   // the piece looks at the page again a moment after it changes
  pg.shut = () => ctx.close();
  return pg;
}
// what is chosen: the ids (or a short name) of every element with the mark, so "two chosen" is seen too
const chosen = (pg) => pg.evaluate(() => [].map.call(document.querySelectorAll('.tvk-on'), (e) => e.id || e.className.replace(/\s*tvk-on\s*/, ' ').trim() || e.tagName));
const state = (pg) => pg.evaluate(() => LabirintoDebug.estado());
// every button in sight that a finger could press: shown, enabled, and on top at its middle
const inSight = (pg, inside) => pg.evaluate((inside) => {
  const out = [];
  document.querySelectorAll((inside || 'body') + ' button, ' + (inside || 'body') + ' a[href]').forEach((e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || e.disabled || e.closest('[hidden]')) return;
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return;
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (top && (top === e || e.contains(top))) { if (!e.id) e.id = 'anon' + out.length; out.push(e.id); }
  });
  return out;
}, inside);
async function play(pg) {
  await pg.waitForFunction(() => { const e = LabirintoDebug.estado(); return e.tela === 'jogo' && !e.intro && !e.glide; }, null, { timeout: 8000 });
}
// walks the puppy to the exit with the arrows, through the thing to fetch when there is one
async function win(pg) {
  await pg.evaluate(() => LabirintoDebug.velocidade(40));
  const way = await pg.evaluate(() => { const e = LabirintoDebug.estado(); return e.item >= 0 ? LabirintoDebug.caminho(e.inicio, e.item).concat(LabirintoDebug.caminho(e.item, e.saida).slice(1)) : LabirintoDebug.caminho(e.inicio, e.saida); });
  for (let i = 1; i < way.length; i++) {
    const [a, b] = await pg.evaluate(([a, b]) => [LabirintoDebug.centro(a), LabirintoDebug.centro(b)], [way[i - 1], way[i]]);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    await pg.keyboard.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'));
    await pg.waitForFunction((c) => { const e = LabirintoDebug.estado(); return e.casaCao === c || e.fim; }, way[i], { timeout: 5000 });
  }
  await pg.waitForFunction(() => LabirintoDebug.estado().fim, null, { timeout: 8000 });
  await pg.waitForTimeout(250);
}

test('CA-1: on the TV the game opens with Play chosen, with an outline seen from far', async () => {
  const pg = await open(TV);
  try {
    assert.deepEqual(await chosen(pg), ['btJogar']);
    const w = await pg.$eval('#btJogar', (e) => parseFloat(getComputedStyle(e).outlineWidth));
    assert.ok(w >= 4, 'outline of ' + w);
    assert.deepEqual(pg.errors, []);
  } finally { await pg.shut(); }
});

test('CA-2: the arrows alone reach every button in sight of the menu', async () => {
  const pg = await open(TV);
  try {
    const all = await inSight(pg);
    for (const id of ['btJogar', 'btEfeitos', 'btAjuda']) assert.ok(all.includes(id), id + ' is in sight');
    assert.ok(all.length >= 12, 'the menu has its buttons: ' + all.length);
    assert.ok(await pg.evaluate(() => [].some.call(document.querySelectorAll('.bolinho-nav button, .bolinho-nav a'), (e) => e.getBoundingClientRect().width > 2)), 'the Início and Saída bar is there');
    // every place the four arrows lead to, starting at Play (asked to the piece: the same answer the keys use, checked below)
    const reached = await pg.evaluate(() => {
      const seen = [BolinhoTvKeys.chosen()], ids = [];
      for (let i = 0; i < seen.length; i++) ['left', 'right', 'up', 'down'].forEach((d) => { const n = BolinhoTvKeys.from(seen[i], d); if (n && seen.indexOf(n) < 0) seen.push(n); });
      seen.forEach((e) => ids.push(e.id));
      return ids;
    });
    for (const id of all) assert.ok(reached.includes(id), 'no arrow reaches ' + id);
    for (const id of reached) assert.ok(all.includes(id), 'a button out of sight was reached: ' + id);
    // and with real keys: each press goes where the piece said, and never to something out of sight
    for (const key of ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp']) {
      const want = await pg.evaluate((d) => { const n = BolinhoTvKeys.from(BolinhoTvKeys.chosen(), d); return (n || BolinhoTvKeys.chosen()).id; }, key.slice(5).toLowerCase());
      await pg.keyboard.press(key);
      const got = await chosen(pg);
      assert.deepEqual(got, [want], key); assert.ok(all.includes(got[0]), got[0] + ' is in sight');
    }
  } finally { await pg.shut(); }
});

test('CA-3: OK on Play starts the game once; Back returns to the menu with Play chosen again', async () => {
  const pg = await open(TV, '&semente=7');
  try {
    await pg.evaluate(() => { window.clicks = 0; document.getElementById('btJogar').addEventListener('click', () => { window.clicks++; }); });
    await pg.keyboard.press('Enter');
    await play(pg);
    assert.equal(await pg.evaluate(() => window.clicks), 1, 'one press of Play');
    await pg.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 461, key: 'GoBack', bubbles: true, cancelable: true })));
    await pg.waitForFunction(() => LabirintoDebug.estado().tela === 'menu');
    await pg.waitForTimeout(250);
    assert.deepEqual(await chosen(pg), ['btJogar']);
  } finally { await pg.shut(); }
});

test('CA-5: during the game the arrows walk the puppy and no button is chosen', async () => {
  const pg = await open(TV, '&semente=7');
  try {
    await pg.keyboard.press('Enter'); await play(pg); await pg.waitForTimeout(250);
    assert.deepEqual(await chosen(pg), [], 'nothing chosen while playing');
    const before = await state(pg);
    const next = await pg.evaluate(() => { const e = LabirintoDebug.estado(), w = LabirintoDebug.caminho(e.inicio, e.saida), a = LabirintoDebug.centro(w[0]), b = LabirintoDebug.centro(w[1]); return { cell: w[1], dx: b[0] - a[0], dy: b[1] - a[1] }; });
    await pg.keyboard.press(Math.abs(next.dx) > Math.abs(next.dy) ? (next.dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (next.dy > 0 ? 'ArrowDown' : 'ArrowUp'));
    await pg.waitForFunction((c) => LabirintoDebug.estado().casaCao === c, next.cell, { timeout: 5000 });
    assert.notEqual((await state(pg)).casaCao, before.casaCao);
    assert.deepEqual(await chosen(pg), [], 'still nothing chosen');
  } finally { await pg.shut(); }
});

test('CA-4: the choice stays inside the window of the end, and OK there starts another maze', async () => {
  const pg = await open(TV, '&semente=7');
  try {
    await pg.keyboard.press('Enter'); await play(pg); await win(pg);
    const inside = await inSight(pg, '#fim');
    assert.deepEqual(inside.slice().sort(), ['btDeNovo', 'btFimMenu', 'btMaisDificil'].filter((id) => inside.includes(id)).sort());
    assert.ok(inside.includes('btDeNovo'));
    assert.deepEqual(await chosen(pg), ['btDeNovo'], 'the first button of the window is chosen');
    const seen = new Set();
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft']) {
      await pg.keyboard.press(key);
      const got = await chosen(pg);
      assert.equal(got.length, 1, key); assert.ok(inside.includes(got[0]), key + ' left the window: ' + got[0]); seen.add(got[0]);
    }
    assert.equal(seen.size, inside.length, 'every button of the window was reached');
    await pg.evaluate(() => { const want = document.getElementById('btDeNovo'); for (let i = 0; i < 6 && BolinhoTvKeys.chosen() !== want; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', keyCode: 38, bubbles: true, cancelable: true })); });
    assert.deepEqual(await chosen(pg), ['btDeNovo']);
    await pg.keyboard.press('Enter');
    await pg.waitForFunction(() => { const e = LabirintoDebug.estado(); return e.tela === 'jogo' && !e.fim && !e.venceu; }, null, { timeout: 8000 });
  } finally { await pg.shut(); }
});

test('CA-6: on a phone and on a computer the piece is off and no key changes', async () => {
  for (const kind of [PC, PHONE]) {
    const pg = await open(kind);
    try {
      assert.equal(await pg.evaluate(() => BolinhoTvKeys.on), false);
      const before = await pg.evaluate(() => [].map.call(document.querySelectorAll('#menu [role="radio"]'), (e) => e.getAttribute('aria-checked')).join() + '|' + (document.activeElement && document.activeElement.id));
      for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await pg.keyboard.press(key);
      assert.deepEqual(await chosen(pg), []);
      assert.equal(await pg.evaluate(() => [].map.call(document.querySelectorAll('#menu [role="radio"]'), (e) => e.getAttribute('aria-checked')).join() + '|' + (document.activeElement && document.activeElement.id)), before);
      assert.equal(await pg.evaluate(() => !!document.querySelector('style[data-tvk]')), false, 'no style of the piece');
      assert.equal((await state(pg)).tela, 'menu');
    } finally { await pg.shut(); }
  }
});

test('CA-7: no button that way = the choice stays; a button switched off, hidden or covered is never chosen', async () => {
  const pg = await open(TV);
  try {
    // to the end of each way: the choice stops and stays on a button in sight
    for (const key of ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft']) {
      let last = null;
      for (let i = 0; i < 30; i++) { await pg.keyboard.press(key); const got = await chosen(pg); assert.equal(got.length, 1); if (got[0] === last) break; last = got[0]; assert.ok(i < 29, 'the choice never stops going ' + key); }
    }
    await pg.evaluate(() => { for (let i = 0; i < 40 && BolinhoTvKeys.chosen().id !== 'btJogar'; i++) { const c = BolinhoTvKeys.chosen(); const n = ['down', 'left', 'right', 'up'].map((d) => BolinhoTvKeys.from(c, d)).filter(Boolean)[0]; if (!n) break; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', keyCode: 40, bubbles: true, cancelable: true })); } });
    const shapes = ['quadrado', 'redondo', 'colmeia', 'surpresa'];
    const reach = () => pg.evaluate(() => { const seen = [BolinhoTvKeys.chosen()]; for (let i = 0; i < seen.length; i++) ['left', 'right', 'up', 'down'].forEach((d) => { const n = BolinhoTvKeys.from(seen[i], d); if (n && seen.indexOf(n) < 0) seen.push(n); }); return seen.map((e) => e.getAttribute('data-forma') || e.id); });
    for (const s of shapes) assert.ok((await reach()).includes(s), s + ' can be reached when nothing is wrong with it');
    await pg.evaluate(() => { document.querySelector('[data-forma="redondo"]').disabled = true; document.querySelector('[data-forma="colmeia"]').style.visibility = 'hidden';
      const r = document.querySelector('[data-forma="surpresa"]').getBoundingClientRect(), v = document.createElement('div'); v.id = 'veil'; v.style.cssText = 'position:fixed;z-index:99999;background:#000;left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px'; document.body.appendChild(v); });
    const now = await reach();
    assert.ok(now.includes('quadrado'));
    for (const s of ['redondo', 'colmeia', 'surpresa']) assert.ok(!now.includes(s), s + ' must not be chosen');
  } finally { await pg.shut(); }
});

test('CA-8: when the chosen button goes away, the choice goes to the nearest one in sight', async () => {
  const pg = await open(TV);
  try {
    const near = await pg.evaluate(() => {
      const me = document.getElementById('btJogar').getBoundingClientRect(), mx = me.left + me.width / 2, my = me.top + me.height / 2; let best = null, d = 1e9;
      document.querySelectorAll('button').forEach((e) => { if (e.id === 'btJogar') return; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || s.visibility === 'hidden' || e.closest('[hidden]')) return; const q = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my); if (q < d) { d = q; best = e; } });
      if (!best.id) best.id = 'nearest';
      document.getElementById('btJogar').hidden = true;
      return best.id;
    });
    await pg.waitForTimeout(350);
    assert.deepEqual(await chosen(pg), [near]);
  } finally { await pg.shut(); }
});

test('CA-9: one press walks one button and presses once, however the TV tells it', async () => {
  const pg = await open(TV, '&semente=7');
  try {
    const fire = (types, key, code) => pg.evaluate(([types, key, code]) => types.forEach((t) => document.dispatchEvent(new KeyboardEvent(t, { key: key, keyCode: code, which: code, bubbles: true, cancelable: true }))), [types, key, code]);
    const step = (d) => pg.evaluate((d) => (BolinhoTvKeys.from(BolinhoTvKeys.chosen(), d) || BolinhoTvKeys.chosen()).id, d);
    await inSight(pg);   // gives a name to the buttons that have none
    let want = await step('up'); assert.notEqual(want, 'btJogar', 'there is a button above Play');
    await fire(['keydown', 'keypress', 'keyup'], 'ArrowUp', 38); assert.deepEqual(await chosen(pg), [want], 'down, press and up = one step');
    want = await step('down'); await fire(['keyup'], 'ArrowDown', 40); assert.deepEqual(await chosen(pg), [want], 'a TV that only tells the key went up');
    want = await step('up'); await fire(['keydown', 'keyup'], '', 38); assert.deepEqual(await chosen(pg), [want], 'a TV that gives only the number of the key');
    want = await step('down'); await fire(['keydown', 'keyup'], 'Down', 0); assert.deepEqual(await chosen(pg), [want], 'a TV that gives the old name of the key');
    assert.deepEqual(await chosen(pg), ['btJogar']);
    await pg.evaluate(() => { window.clicks = 0; document.getElementById('btJogar').addEventListener('click', () => { window.clicks++; }); });
    await fire(['keydown', 'keypress', 'keyup'], 'Enter', 13);
    await play(pg);
    assert.equal(await pg.evaluate(() => window.clicks), 1);
  } finally { await pg.shut(); }
});

test('CA-10: fast with 150 buttons, in the language of the old TV, kept on the device, loaded by the Labirinto', async () => {
  const src = read('tv-keys.js');
  assert.deepEqual(tooNewSyntax(src), []);
  assert.ok(!/\b(let|const)\s|=>|`/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')), 'old JavaScript only');
  assert.ok(!/setInterval|requestAnimationFrame/.test(src), 'no loop in the background');
  const html = read('labirinto/index.html');
  assert.ok(html.includes('<script src="../tv-keys.js" data-fora-do-arquivo></script>'));
  assert.ok(html.indexOf('../tv-keys.js') > html.indexOf('../navegacao.js') && html.indexOf('../tv-keys.js') < html.indexOf('src="app.js"'), 'after the navigation, before the game');
  assert.ok(read('labirinto/sw.js').includes("'../tv-keys.js'"));
  const pg = await open(TV);
  try {
    const ms = await pg.evaluate(() => {
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:1900px;z-index:99998;display:flex;flex-wrap:wrap';
      for (let i = 0; i < 150; i++) { const b = document.createElement('button'); b.textContent = i; b.style.cssText = 'width:110px;height:50px;margin:4px'; box.appendChild(b); }
      document.body.appendChild(box);
      let worst = 0;
      ['ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowDown'].forEach((k, i) => { const t = performance.now(); document.dispatchEvent(new KeyboardEvent('keydown', { key: k, keyCode: { ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ArrowLeft: 37 }[k], bubbles: true, cancelable: true })); document.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); worst = Math.max(worst, performance.now() - t); });
      return worst;
    });
    assert.ok(ms < 50, 'a key took ' + ms.toFixed(1) + ' ms');
    assert.equal((await chosen(pg)).length, 1);
  } finally { await pg.shut(); }
});

// ---- found by the independent review (01/Jan/2027), each one red before its fix ----
const fireKeys = (pg, types, key, code, more) => pg.evaluate(([types, key, code, more]) => types.forEach((t) => document.dispatchEvent(new KeyboardEvent(t, Object.assign({ key: key, keyCode: code, which: code, bubbles: true, cancelable: true }, more || {})))), [types, key, code, more]);

test('CA-11: OK held down presses once; a TV that never tells the key went up still walks at every press', async () => {
  const pg = await open(TV, '&semente=7');
  try {
    await inSight(pg);
    await pg.evaluate(() => { window.clicks = 0; document.getElementById('btEfeitos').addEventListener('click', () => { window.clicks++; }); });
    await pg.evaluate(() => { for (let i = 0; i < 8 && BolinhoTvKeys.chosen().id !== 'btEfeitos'; i++) ['keydown', 'keyup'].forEach((t) => document.dispatchEvent(new KeyboardEvent(t, { key: 'ArrowUp', keyCode: 38, bubbles: true, cancelable: true }))); });
    assert.deepEqual(await chosen(pg), ['btEfeitos']);
    await fireKeys(pg, ['keydown', 'keypress'], 'Enter', 13);
    for (let i = 0; i < 5; i++) await fireKeys(pg, ['keydown', 'keypress'], 'Enter', 13, { repeat: true });
    await fireKeys(pg, ['keyup'], 'Enter', 13);
    assert.equal(await pg.evaluate(() => window.clicks), 1, 'one long OK = one press');
    // arrows held down do walk on (the repeat of the key)
    const walkDown = async (types) => { const seen = []; for (let i = 0; i < 3; i++) { await fireKeys(pg, types, 'ArrowDown', 40); seen.push((await chosen(pg))[0]); } return seen; };
    for (const types of [['keydown'], ['keypress']]) {
      await pg.waitForTimeout(150);   // another TV: nothing of the press before is left
      await pg.evaluate(() => { for (let i = 0; i < 8 && BolinhoTvKeys.chosen().id !== 'btEfeitos'; i++) ['keydown', 'keyup'].forEach((t) => document.dispatchEvent(new KeyboardEvent(t, { key: 'ArrowUp', keyCode: 38, bubbles: true, cancelable: true }))); });
      const seen = await walkDown(types);
      assert.equal(new Set(seen).size, 3, 'a TV that only sends ' + types[0] + ' walked ' + seen.join(' > '));
    }
  } finally { await pg.shut(); }
});

test('CA-12: on a small TV with the help open, the arrows still reach every choice, and the chosen one comes into sight', async () => {
  for (const size of [{ width: 1280, height: 720 }, { width: 960, height: 540 }]) {
    const pg = await open(Object.assign({}, TV, { viewport: size }));
    try {
      await pg.click('#btAjuda'); await pg.waitForTimeout(300);
      // from every button reached, each of the four arrows, with real keys (a chosen button scrolls into sight, so where the arrows lead changes as one walks)
      await pg.evaluate(() => { window.mark = (e) => { if (!e.dataset.k) e.dataset.k = e.getAttribute('data-forma') || e.getAttribute('data-nivel') || e.getAttribute('data-modo') || e.id || 'k' + document.querySelectorAll('[data-k]').length; return e.dataset.k; }; });
      const names = new Set([await pg.evaluate(() => mark(BolinhoTvKeys.chosen()))]), todo = [...names];
      while (todo.length) {
        const here = todo.shift();
        for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
          await pg.evaluate((k) => BolinhoTvKeys.choose(document.querySelector('[data-k="' + k + '"]')), here);
          await pg.keyboard.press(key);
          const at = await pg.evaluate(() => { const e = BolinhoTvKeys.chosen(), r = e.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return { name: mark(e), in: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, top: !!top && (top === e || e.contains(top)), n: document.querySelectorAll('.tvk-on').length }; });
          assert.deepEqual({ in: at.in, top: at.top, n: at.n }, { in: true, top: true, n: 1 }, size.width + ': ' + at.name + ' is chosen out of sight (' + key + ' from ' + here + ')');
          if (!names.has(at.name)) { names.add(at.name); todo.push(at.name); }
        }
      }
      // at 960 wide the menu comes in steps: the levels are on the second one, behind the Next button
      for (const n of (size.width > 1000 ? ['quadrado', 'redondo', 'colmeia', 'surpresa', 'facil', 'medio', 'dificil', 'andar', 'desenhar', 'btJogar', 'btAjuda'] : ['quadrado', 'redondo', 'colmeia', 'surpresa', 'btProximo', 'btJogar', 'btAjuda'])) assert.ok(names.has(n), size.width + ': no arrow reaches ' + n + ' (reached: ' + [...names].join(' ') + ')');
    } finally { await pg.shut(); }
  }
});

test('CA-13: the "leave the game?" window opened during the game keeps the arrows: the puppy stands still and both answers are reached', async () => {
  const pg = await open(TV, '&semente=7');
  try {
    await pg.keyboard.press('Enter'); await play(pg);
    await pg.evaluate(() => { const b = [].filter.call(document.querySelectorAll('.bolinho-nav button, .bolinho-nav a'), (e) => /sa[ií]da|exit|salida|sair/i.test(e.textContent + e.className + (e.getAttribute('aria-label') || '')))[0]; b.click(); });
    await pg.waitForSelector('.bolinho-sair:not([hidden])'); await pg.waitForTimeout(300);
    const before = (await state(pg)).casaCao, got = new Set();
    assert.equal((await chosen(pg)).length, 1, 'one answer is chosen');
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      await pg.keyboard.press(key);
      const inside = await pg.evaluate(() => { const e = document.querySelector('.tvk-on'); return e && e.closest('.bolinho-sair') ? e.className.replace(/\s*tvk-on\s*/, '') : null; });
      assert.ok(inside, key + ' took the choice out of the window'); got.add(inside);
    }
    assert.deepEqual([...got].sort(), ['nao', 'sim']);
    await pg.waitForTimeout(400);
    const s = await state(pg); assert.equal(s.casaCao, before, 'the puppy did not walk'); assert.equal(s.andando, false);
    await pg.evaluate(() => { for (let i = 0; i < 4 && !BolinhoTvKeys.chosen().classList.contains('nao'); i++) ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach((k, j) => { if (!BolinhoTvKeys.chosen().classList.contains('nao')) ['keydown', 'keyup'].forEach((t) => document.dispatchEvent(new KeyboardEvent(t, { key: k, keyCode: [37, 39, 38, 40][j], bubbles: true, cancelable: true }))); }); });
    await pg.keyboard.press('Enter');
    await pg.waitForSelector('.bolinho-sair', { state: 'hidden' }); await pg.waitForTimeout(300);
    assert.deepEqual(await chosen(pg), [], 'back in the game, nothing chosen');
    assert.equal((await state(pg)).tela, 'jogo');
  } finally { await pg.shut(); }
});
