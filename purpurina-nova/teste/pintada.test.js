// The painted girl on the screen: figure, colours, faults. Spec: docs/specs/purpurina-personagem-pintada.md
// Run from the repository root: node --test purpurina-nova/teste/pintada.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look, MEASURE } = require('./apoio/pagina.js');

test('CB-2: every top with every bottom and every hair is one figure, no gap, feet on the floor', { timeout: 240000 }, async () => {
  await open({ enter: false }, async pg => {
    const list = []; L.TOPS.forEach((t, i) => L.BOTTOMS.forEach((b, j) => list.push([t.id, b.id, L.HAIRS[(i + j) % 6].id])));
    const bad = await pg.evaluate(async ([list, fn]) => {
      const measure = eval('(' + fn + ')'), bad = [];
      for (let i = 0; i < list.length; i++) { const [top, bottom, hair] = list[i], e = PaintedLook.clean({ top, bottom, hair });
        // half of them standing still, half in the middle of a step, drawn by the engine with nothing behind her
        const c = await PaintedStage.still(e, 720, 1280, { alone: true, pose: i % 2 ? 'walk' : 'stand' }), m = measure(c);
        if (m.figures !== 1 || m.gap || m.minX <= 0 || m.maxX >= 179 || m.top <= 0 || m.bottom < 1120 || m.bottom > 1262) bad.push(list[i].join('+') + ' ' + JSON.stringify(m)); }
      return bad;
    }, [list, MEASURE.toString()]);
    assert.deepEqual(bad, []);
  });
});

test('CB-3: a colour changes only its own part', { timeout: 120000 }, async () => {
  await open({ enter: false }, async pg => {
    const out = await pg.evaluate(async () => {
      const W = 720, H = 1280, bits = c => c.getContext('2d').getImageData(0, 0, W, H).data, out = [];
      const mask = name => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 2 * W; c.height = H; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 2 * W, H); ok(g.getImageData(0, 0, 2 * W, H).data); }; i.onerror = no; i.src = 'painted/mask-' + name + '.webp'; });
      for (const base of [{ top: 'hoodie', bottom: 'denim', hair: 'curly' }, { top: 'fairy', bottom: 'jeans', hair: 'loose' }, { top: 'jacket', bottom: 'gown', hair: 'braids' }]) {
        const a = PaintedLook.clean(base), A = bits(await PaintedStage.still(a, W, H, { alone: true, flat: true, plain: true })), sk = PaintedLook.BOTTOMS.find(b => b.id === base.bottom).cloth;
        const parts = { skin: [0, ['top-' + base.top, 'legs-' + base.bottom, 'head-' + base.hair]], hairColor: [W, ['head-' + base.hair].concat(base.hair === 'loose' ? ['back-loose'] : [])], topColor: [W, ['top-' + base.top]], bottomColor: [W, [(sk ? 'skirt-' : 'legs-') + base.bottom]] };
        for (const [key, to] of [['skin', 's6'], ['hairColor', 'pink'], ['topColor', 'green'], ['bottomColor', 'red']]) {
          const B = bits(await PaintedStage.still({ ...a, [key]: to }, W, H, { alone: true, flat: true, plain: true })), M = await Promise.all(parts[key][1].map(mask)), off = parts[key][0];
          let changed = 0, wrong = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) < 30) continue; changed++; const j = (y * 2 * W + x + off) * 4; if (!M.some(m => m[j] > 8)) wrong++; }
          out.push([Object.values(base).join('+'), key, changed, wrong]);
        }
      }
      return out;
    });
    for (const [b, k, changed, wrong] of out) { assert.ok(changed > 4000, b + ' ' + k + ' changed ' + changed); assert.ok(wrong <= changed * 0.002, b + ' ' + k + ' outside ' + wrong + ' of ' + changed); }
  });
});

const shot = (pg, box) => pg.evaluate(b => document.querySelector(b).toDataURL(), box);
const girlSeen = (pg, box) => pg.evaluate(b => { const s = PaintedStage.of(document.querySelector(b)), w = 120, h = Math.round(120 * s.canvas.height / s.canvas.width), px = c => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.drawImage(c, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; }; const A = px(s.canvas); const e = document.createElement('canvas'); e.width = s.canvas.width; e.height = s.canvas.height; s.paint(e.getContext('2d'), e.width, e.height, { empty: true }); const B = px(e); let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++; return n / (w * h); }, box);

test('CB-2: no sleeve has a thin slit where the arm leaves the trunk', { timeout: 60000 }, async () => {
  await open({ enter: false }, async pg => {
    const bad = await pg.evaluate(async tops => {
      const bad = [];
      for (const top of tops) { const c = await PaintedStage.still(PaintedLook.clean({ top, bottom: 'jeans', hair: 'bun' }), 720, 1280, { alone: true, pose: 'stand' }), d = c.getContext('2d').getImageData(0, 0, 720, 1280).data, a = (x, y) => d[(y * 720 + x) * 4 + 3];
        let n = 0, most = 0;   // most = columns side by side with a slit: the notches of a frill are narrow, a cut goes across
        for (let x = 180; x < 540; x++) { let slit = false; for (let y = 380, run = 0, on = false; y < 520; y++) { if (a(x, y) < 128) run++; else { if (on && run > 0 && run <= 10) slit = true; on = true; run = 0; } } n = slit ? n + 1 : 0; most = Math.max(most, n); }
        if (most > 14) bad.push(top + ' ' + most); }
      return bad;
    }, L.TOPS.map(t => t.id));
    assert.deepEqual(bad, []);
  });
});

test('CB-11: less motion, or no WebGL: she stands there, dressed, and the game works', { timeout: 120000 }, async () => {
  for (const o of [{ ctx: { reducedMotion: 'reduce' } }, { noGL: true }]) await open(o, async pg => {
    await studio(pg); await pg.waitForTimeout(o.noGL ? 1500 : 0);   // without WebGL it tries for a second before the plain drawing
    const a = await shot(pg, '#studioStage'); assert.ok(await girlSeen(pg, '#studioStage') > 0.04); await pg.waitForTimeout(400); assert.equal(await shot(pg, '#studioStage'), a, 'moved');
    await pg.click('#tabs [data-id=top]'); await pg.click('#options [data-id=hoodie]'); await pg.waitForFunction(b => document.querySelector('#studioStage').toDataURL() !== b, a, { timeout: 15000 });
    await pg.click('#btDesfilar'); await ready(pg, '#showStage'); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 15000 }); assert.ok(await girlSeen(pg, '#showStage') > 0.04);
    await pg.click('#btMaisUm'); await pg.click('#btBalada'); await ready(pg, '#partyStage'); assert.ok(await girlSeen(pg, '#partyStage') > 0.06);
  });
});
test('CB-11: the video memory is lost, or the engine breaks: she stays and comes back moving', { timeout: 120000 }, async () => {
  await open({}, async pg => {
    await studio(pg); await pg.evaluate(() => { const c = PaintedStage.gl(); (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext(); });
    await pg.waitForTimeout(100); assert.ok(await girlSeen(pg, '#studioStage') > 0.04, 'gone');
    await pg.waitForFunction(() => PaintedStage.moving(), null, { timeout: 10000 }); const a = await shot(pg, '#studioStage'); await pg.waitForTimeout(500); assert.notEqual(await shot(pg, '#studioStage'), a);
  });
  for (const init of [() => { WebGL2RenderingContext.prototype.getShaderParameter = () => false; }, () => { WebGL2RenderingContext.prototype.texImage2D = () => { throw new Error('memory'); }; }])
    await open({ init }, async pg => { await studio(pg); assert.ok(await girlSeen(pg, '#studioStage') > 0.04); });
});
test('CB-11: a picture that does not arrive: a warning, the clothes she had, and a new tap works', { timeout: 60000 }, async () => {
  let block = null; const route = pg => pg.route('**/painted/*.webp', r => block && block.test(r.request().url()) ? r.abort() : r.continue());
  await open({ route }, async pg => {
    await studio(pg); const before = await look(pg); block = /top-fairy/; await pg.click('#tabs [data-id=top]'); await pg.click('#options [data-id=fairy]');
    await pg.waitForSelector('#recado:not([hidden])'); assert.deepEqual(await look(pg), before); assert.equal(await pg.getAttribute('#options [data-id=fairy]', 'aria-pressed'), 'false');
    block = null; await pg.click('#options [data-id=fairy]'); await pg.waitForFunction(() => PaintedStage.of(document.querySelector('#studioStage')).look.top === 'fairy', null, { timeout: 15000 }); assert.equal((await look(pg)).top, 'fairy');
  });
  // the very first picture fails: it keeps trying by itself
  block = /head-/; await open({ route }, async pg => { setTimeout(() => { block = null; }, 1500); await studio(pg); assert.ok(await girlSeen(pg, '#studioStage') > 0.04); });
});
module.exports = { shot, girlSeen };
