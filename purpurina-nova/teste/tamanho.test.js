// The size of the accessories. Spec: docs/specs/purpurina-personagem-pintada.md, section 16.
// Run from the repository root: node --test purpurina-nova/teste/tamanho.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look } = require('./apoio/pagina.js');
const SLOTS = ['head', 'glasses', 'ears', 'neck', 'back', 'bag'], N = 4;   // positions from -4 to 4

test('CG-1: the middle is the right size; anything strange, another piece, a set and the surprise go back to it', () => {
  for (const s of SLOTS) for (const x of L.GEAR[s]) {
    assert.deepEqual(L.place(s, { [s]: x.id }), x.at, s + ' ' + x.id); const w = [-N, -2, 0, 2, N].map(n => L.place(s, { [s]: x.id, [s + 'Size']: n })[2]);
    for (let i = 1; i < 5; i++) assert.ok(w[i] > w[i - 1] * 1.02, s + ' ' + x.id + ' ' + w);
  }
  const e = L.clean({ head: 'beanie', headSize: 3, glasses: 'sun', glassesSize: -2 }); assert.deepEqual([e.headSize, e.glassesSize, e.bagSize], [3, -2, 0]);
  for (const v of [99, -5, 1.5, '2', null, NaN, {}]) assert.equal(L.clean({ head: 'beanie', headSize: v }).headSize, 0, String(v));
  assert.equal(L.clean({ headSize: 3 }).headSize, 0, 'no piece, no size'); assert.equal(L.clean({ head: 'beanie' }).headSize, 0, 'an old look');
  const on = (e, p) => L.clean({ ...e, ...p }); assert.equal(on(e, L.toggle(e, 'head', 'cat')).headSize, 0); assert.equal(on(e, L.toggle(e, 'head', 'cat')).glassesSize, -2); assert.equal(on(e, L.toggle(e, 'head', 'beanie')).headSize, 0);
  assert.equal(L.wear(e, L.by(L.SETS, 'cozy')).headSize, 0); assert.equal(L.clean(L.turn(on(e, { head: 'cat', headSize: 2 }), 'boy')).headSize, 0);
  for (let i = 0; i < 100; i++) { const r = L.random(e); assert.deepEqual(L.clean(r), r); for (const s of SLOTS) assert.equal(r[s + 'Size'], 0); }
  assert.equal(L.same(e, { ...e, headSize: 1 }), false);
});

for (const who of ['girl', 'boy']) test('CG-2: every piece at the smallest and at the biggest: in its place, face free, nothing cut (' + who + ')', { timeout: 240000 }, async () => {
  await open({ enter: false }, async pg => {
    const bad = await pg.evaluate(async ([slots, who, N]) => {
      const L = PaintedLook, bad = [], bits = c => { const k = document.createElement('canvas'); k.width = 720; k.height = 1280; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 720, 1280); return g.getImageData(0, 0, 720, 1280).data; };
      const flat = async e => bits(await PaintedStage.still(e, 720, 1280, { alone: true, flat: true, plain: true })), stand = async e => bits(await PaintedStage.still(e, 720, 1280, { alone: true, pose: 'stand' }));
      const diff = (a, b, inside) => { let n = 0, l = 1e9, r = -1, t = 1e9, u = -1; for (let y = 0; y < 1280; y++) for (let x = 0; x < 720; x++) { if (inside && !inside(x, y)) continue; const i = (y * 720 + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) < 40) continue; n++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); u = Math.max(u, y); } return { n, l, r, t, b: u, mid: (l + r) / 2 }; };
      const face = (x, y) => (y > 176 && y < 200 && (Math.abs(x - 327) < 12 || Math.abs(x - 393) < 12)) || (y > 236 && y < 246 && Math.abs(x - 360) < 20), mouth = (x, y) => y > 232 && y < 250 && Math.abs(x - 360) < 20;
      const place = { head: d => Math.abs(d.mid - 360) < 20 && d.b < 174 && d.t < 62, glasses: d => Math.abs(d.mid - 360) < 6 && d.t > 110 && d.b < 236 && d.l < 312 && d.r > 408, ears: d => Math.abs(d.mid - 360) < 6 && d.t > 190 && d.b < 300, neck: d => Math.abs(d.mid - 360) < 7 && d.t > 276 && d.b < 440, back: d => Math.abs(d.mid - 360) < 14 && d.r - d.l > (who === 'boy' ? 200 : 340), bag: d => d.l > 240 && d.b > 620 && d.b < 830 };
      const e = L.clean({ who, top: 'plain', bottom: 'dark', hair: who === 'boy' ? 'short' : 'bun' }), a = await flat(e), sa = await stand(e);
      for (const s of slots) for (const { id } of L.GEAR[s]) for (const n of [-N, N]) {
        if (!L.suits(L.by(L.GEAR[s], id), e)) continue;   // his pieces on him, hers on her (section 17)
        const look = { ...e, [s]: id, [s + 'Size']: n }, b = await flat(look), d = diff(a, b), name = [s, id, n].join(' '); if (d.n < 90 || !place[s](d)) bad.push(name + ' place ' + JSON.stringify(d)); if (diff(a, b, s === 'glasses' ? mouth : face).n) bad.push(name + ' covers the face');
        if (s === 'head') { let first = 0, hole = 0; for (let y = 0; y < 200; y++) if (b[(y * 720 + 360) * 4 + 3] > 90) first = first || y + 1; else if (first) hole++; if (hole > 2) bad.push(name + ' floats over the hair ' + hole); }
        const S = await stand(look); if (diff(sa, S).n < 90) bad.push(name + ' not on the moving one'); let edge = 0; for (let x = 0; x < 720; x++) if (S[x * 4 + 3] > 60) edge++; for (let y = 0; y < 1280; y++) for (const x of [0, 719]) if (S[(y * 720 + x) * 4 + 3] > 60) edge++; if (edge) bad.push(name + ' cut ' + edge);
      }
      return bad;
    }, [SLOTS, who, N]);
    assert.deepEqual(bad, []);
  });
});

test('CG-2: the hat seen from behind has the size chosen too', { timeout: 60000 }, async () => {
  await open({ enter: false }, async pg => {
    const w = await pg.evaluate(async N => {
      const back = async p => { const c = await PaintedStage.still(PaintedLook.clean({ top: 'plain', bottom: 'jeans', hair: 'bun', ...p }), 720, 1280, { alone: true, spin: 1 }); return c.getContext('2d').getImageData(0, 0, 720, 400).data; }, wide = d => { let l = 1e9, r = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 90 && i < 720 * 4 * 200) { const x = ((i - 3) / 4) % 720; l = Math.min(l, x); r = Math.max(r, x); } return r - l; };
      const out = []; for (const n of [-N, 0, N]) out.push(wide(await back({ head: 'straw', headSize: n }))); return out;
    }, N);
    assert.ok(w[1] > w[0] + 8 && w[2] > w[1] + 8, JSON.stringify(w));
  });
});

const put = async (pg, id) => { await pg.click(`#options [data-id=${id}]`); };
const slide = (pg, n) => pg.evaluate(n => { const r = document.querySelector('#sizeBar'); r.value = n; r.dispatchEvent(new Event('input', { bubbles: true })); }, n);
const staged = (pg, key, v) => pg.waitForFunction(([k, v]) => { const s = PaintedStage.of(document.querySelector('#studioStage')); return s.look[k] === v; }, [key, v]);
const TEXT = { pt: ['Toque numa peça para mudar o tamanho', 'Tamanho: Gorro', 'Tamanho certo', 'Maior'], en: ['Tap a piece to change its size', 'Size: Beanie', 'Right size', 'Bigger'], es: ['Toca una pieza para cambiar el tamaño', 'Tamaño: Gorro', 'Tamaño justo', 'Más grande'] };
for (const lang of ['pt', 'en', 'es']) test('CG-3: the size bar: hint, name, drag, undo, kept after a reload (' + lang + ')', { timeout: 90000 }, async () => {
  await open({ lang }, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=hair]'); assert.equal(await pg.isVisible('#sizeRow'), false); await pg.click('#tabs [data-id=gear]'); assert.equal(await pg.isVisible('#sizeRow'), true);
    assert.equal(await pg.textContent('#sizeHint'), TEXT[lang][0]); assert.equal(await pg.isVisible('#sizeBar'), false);
    await put(pg, 'head-beanie'); await pg.waitForSelector('#sizeBar', { state: 'visible' }); assert.equal(await pg.isVisible('#sizeHint'), false); assert.equal(await pg.getAttribute('#sizeBar', 'aria-label'), TEXT[lang][1]); assert.equal(await pg.getAttribute('#sizeBar', 'aria-valuetext'), TEXT[lang][2]); assert.equal(await pg.inputValue('#sizeBar'), '0');
    await staged(pg, 'head', 'beanie'); await pg.waitForTimeout(700);
    // a real drag with the finger or the mouse, from the middle to the right end
    const b = await pg.locator('#sizeBar').boundingBox(), y = b.y + b.height / 2; await pg.mouse.move(b.x + b.width / 2, y); await pg.mouse.down(); await pg.mouse.move(b.x + b.width * 0.75, y, { steps: 6 }); await pg.mouse.move(b.x + b.width - 2, y, { steps: 6 }); await pg.mouse.up();
    assert.equal((await look(pg)).headSize, N); await staged(pg, 'headSize', N); assert.ok((await pg.getAttribute('#sizeBar', 'aria-valuetext')).startsWith(TEXT[lang][3]));
    await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await studio(pg); assert.equal((await look(pg)).headSize, N); await pg.click('#tabs [data-id=gear]'); assert.equal(await pg.inputValue('#sizeBar'), String(N));
    await slide(pg, -2); await slide(pg, -3); await slide(pg, -4); await pg.evaluate(() => document.querySelector('#sizeBar').dispatchEvent(new Event('change', { bubbles: true }))); assert.equal((await look(pg)).headSize, -N);
    if (!await pg.isVisible('#btDesfazer')) await pg.click('#btFerramentas'); await pg.click('#btDesfazer'); assert.equal((await look(pg)).headSize, N, 'one drag = one undo'); assert.equal(await pg.inputValue('#sizeBar'), String(N));
    await put(pg, 'head-cat'); assert.equal((await look(pg)).headSize, 0); assert.equal(await pg.inputValue('#sizeBar'), '0');
  });
});

test('CG-3: the size changes at once, without the glow of new clothes', { timeout: 60000 }, async () => {
  await open({ store: { 'purpurinaNova.atual': L.clean({ head: 'beanie' }) } }, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=gear]'); await pg.waitForTimeout(800);
    const ms = await pg.evaluate(async () => { const s = PaintedStage.of(document.querySelector('#studioStage')), r = document.querySelector('#sizeBar'); r.value = 2; const t = performance.now(); r.dispatchEvent(new Event('input', { bubbles: true })); let n = 0; while (s.look.headSize !== 2 && n < 60) { await new Promise(requestAnimationFrame); n++; } return { n, glow: s.changing() }; });
    assert.ok(ms.n <= 3, 'frames ' + ms.n); assert.equal(ms.glow, false);
  });
});

// found by the review: a drag that ended where it began left an undo that did nothing
test('CG-3: a drag back to where it began leaves nothing to undo; the size goes to the runway and the party', { timeout: 90000 }, async () => {
  await open({}, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=gear]'); await put(pg, 'head-beanie'); const end = () => pg.evaluate(() => document.querySelector('#sizeBar').dispatchEvent(new Event('change', { bubbles: true })));
    await slide(pg, 3); await end(); await slide(pg, 1); await slide(pg, 3); await end(); if (!await pg.isVisible('#btDesfazer')) await pg.click('#btFerramentas');
    await pg.click('#btDesfazer'); assert.equal((await look(pg)).headSize, 0); await pg.click('#btDesfazer'); assert.equal((await look(pg)).head, 'none'); await put(pg, 'head-beanie'); await slide(pg, 2); await end(); await staged(pg, 'headSize', 2);
    await pg.click('#btDesfilar'); await ready(pg, '#showStage'); const on = q => pg.evaluate(q => PaintedStage.of(document.querySelector(q)).look.headSize, q); assert.equal(await on('#showStage'), 2);
    await pg.waitForSelector('#showResult:not([hidden])', { timeout: 30000 }); await pg.click('#btMaisUm'); await pg.waitForSelector('#estudio.ativa'); await pg.click('#btBalada'); await ready(pg, '#partyStage'); assert.equal(await on('#partyStage'), 2);
  });
});

test('CG-4: with two pieces on, a tap on the other one chooses it and the next tap takes it off', { timeout: 60000 }, async () => {
  await open({}, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=gear]'); const now = () => pg.$$eval('#options .now', b => b.map(x => x.dataset.id));
    await put(pg, 'head-beanie'); await put(pg, 'glasses-sun'); assert.deepEqual(await now(), ['glasses-sun']); await slide(pg, 2);
    await put(pg, 'head-beanie'); let e = await look(pg); assert.equal(e.head, 'beanie', 'still on'); assert.deepEqual(await now(), ['head-beanie']); assert.equal(await pg.inputValue('#sizeBar'), '0'); await slide(pg, 1);
    e = await look(pg); assert.deepEqual([e.headSize, e.glassesSize], [1, 2]); await put(pg, 'head-beanie'); e = await look(pg); assert.deepEqual([e.head, e.headSize, e.glasses, e.glassesSize], ['none', 0, 'sun', 2]);
    assert.deepEqual(await now(), ['glasses-sun'], 'the bar goes to what is still on'); assert.equal(await pg.inputValue('#sizeBar'), '2');
    await put(pg, 'glasses-sun'); assert.equal(await pg.isVisible('#sizeHint'), true); assert.deepEqual(await now(), []);
  });
});

// phones upright and lying, tablets, computers and TV
const SCREENS = [[320, 568], [360, 640], [360, 740], [390, 844], [412, 915], [600, 960], [768, 1024], [800, 1280], [820, 1180], [1024, 1366], [568, 320], [740, 360], [844, 390], [962, 601], [1024, 690], [1180, 820], [1280, 720], [1366, 768], [1440, 800], [1920, 969]];
for (const lang of ['pt', 'en', 'es']) test('CG-5: the bar covers nothing and is easy to use on 20 screens (' + lang + ')', { timeout: 180000 }, async () => {
  await open({ lang, init: () => { Element.prototype.requestFullscreen = () => Promise.resolve(); }, ctx: { viewport: { width: 1280, height: 720 } } }, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=gear]'); const bad = [];
    const see = () => pg.evaluate(() => {
      const box = q => document.querySelector(q).getBoundingClientRect(), p = box('.painel'), r = box('#sizeRow'), o = box('#options'), on = document.querySelector('#sizeBar').offsetParent !== null, bad = [], h = document.querySelector('#sizeHint');
      if (document.documentElement.scrollWidth > innerWidth) bad.push('sideways'); if (r.left < p.left || r.right > p.right + 1 || r.bottom > o.top + 1 || r.top < box('#tabs').bottom - 1 || r.bottom > innerHeight) bad.push('row out of its place'); if (o.bottom > innerHeight + 1) bad.push('pieces out');
      const first = box('#options button'); if (Math.min(o.bottom, innerHeight) - first.top < first.height * 0.9) bad.push('no whole line of pieces ' + Math.round(o.bottom - first.top) + '/' + Math.round(first.height));
      if (!on && (h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1)) bad.push('hint cut');
      if (on) { const b = box('#sizeBar'); if (b.width < 120 || b.height < 34) bad.push('bar ' + Math.round(b.width) + 'x' + Math.round(b.height)); for (const k of [0.02, 0.5, 0.98]) { const e = document.elementFromPoint(b.left + b.width * k, b.top + b.height / 2); if (!e || e.id !== 'sizeBar') bad.push('covered by ' + (e && (e.id || e.className))); } for (const i of document.querySelectorAll('#sizeRow img')) { const q = i.getBoundingClientRect(); if (q.right > b.left + 1 && q.left < b.right - 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1 || q.width < 12) bad.push('picture'); } }
      for (const x of document.querySelectorAll('#estudio .acoes button')) { const q = x.getBoundingClientRect(); if (q.bottom > innerHeight + 1 || q.top < r.bottom && q.bottom > r.top && q.left < r.right && q.right > r.left) bad.push('button ' + x.id); }
      return { bad, stage: Math.round(box('#studioStage').height), row: Math.round(r.height) };
    });
    for (const [w, h] of SCREENS) {
      await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(120); if ((await look(pg)).head !== 'none') { await put(pg, 'head-beanie'); }
      const a = await see(); await put(pg, 'head-beanie'); await pg.waitForTimeout(60); const b = await see(), all = [...a.bad.map(x => 'empty: ' + x), ...b.bad]; if (a.stage !== b.stage || a.row !== b.row) all.push('jumps ' + JSON.stringify([a, b])); if (b.stage < Math.min(w, h) * 0.4) all.push('small stage ' + b.stage); if (all.length) bad.push([w, h, ...all].join(' '));
    }
    assert.deepEqual(bad, []);
  });
});

test('CG-6: remote and keyboard: left and right change the size, up and down leave the bar', { timeout: 60000 }, async () => {
  await open({ ctx: { viewport: { width: 1280, height: 720 } }, store: { 'purpurinaNova.atual': L.clean({ head: 'beanie' }) } }, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=gear]'); const at = () => pg.evaluate(() => document.activeElement.id || document.activeElement.dataset.id);
    await pg.focus('#tabs [data-id=gear]'); await pg.keyboard.press('ArrowDown'); assert.equal(await at(), 'sizeBar'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); assert.equal((await look(pg)).headSize, 2); await pg.keyboard.press('ArrowLeft'); assert.equal((await look(pg)).headSize, 1); assert.equal(await at(), 'sizeBar');
    await pg.keyboard.press('ArrowDown'); assert.notEqual(await at(), 'sizeBar'); assert.ok(await pg.evaluate(() => document.querySelector('#options').contains(document.activeElement))); await pg.keyboard.press('ArrowUp'); assert.equal(await at(), 'sizeBar'); await pg.keyboard.press('ArrowUp'); assert.ok(await pg.evaluate(() => document.querySelector('#tabs').contains(document.activeElement)));
  });
});

test('CG-1: only a real size gets in from another phone', () => {
  const S = require('../sala.js'), of = v => S.validar({ t: 'visual', id: 'a1', e: { head: 'beanie', headSize: v } }).e.headSize; assert.deepEqual([3, -4, 0, 9, 1.5, NaN, {}, [2], '3', true].map(of), [3, -4, undefined, undefined, undefined, undefined, undefined, undefined, '3', undefined]);
});

test('CG-1: the TV shows the size chosen on the phone', { timeout: 60000 }, async () => {
  await open({ query: '?tv=sim&teste', enter: false, ctx: { viewport: { width: 1280, height: 720 } } }, async (tv, page) => {
    await tv.waitForSelector('#tv.ativa'); const code = await tv.textContent('#tvCodigo');
    const ph = await page('?teste'); await ph.setViewportSize({ width: 390, height: 844 }); await ph.click('#btEntrar'); await ph.click('#btTV'); await ph.fill('#codigoTV', code); await ph.fill('#nomeTV', 'Lia'); await ph.click('#btConectar');
    await ph.waitForSelector('#estudio.ativa', { timeout: 15000 }); await ready(ph, '#studioStage'); await ph.click('#tabs [data-id=gear]'); await put(ph, 'head-beanie'); await slide(ph, 3);
    await tv.waitForFunction(() => { const c = document.querySelector('.tv-palco canvas'), s = c && PaintedStage.of(c); return s && s.look && s.look.head === 'beanie' && s.look.headSize === 3; }, null, { timeout: 20000 });
  });
});
