// Meu Pequeno Amiguinho 3D: filling the buddy is seen (owner, 01/Jan/2027: "quando você enche ou diminui, ele não fica grande ou
// pequeno, ele não faz nada"). Spec: docs/specs/amiguinho-balao-e-tamanho.md (CA-7, CA-8, CA-10, CA-12).
// From the root: node --test meu-amiguinho-3d/teste/stuffing.test.js
// How it is measured: the stage is photographed with the buddy and without it; the points that differ are the buddy
// (the machine and the meter are hidden: the fluff in its window moves).
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser, lab; before(async () => { srv = await start(); browser = await chromium.launch(); lab = await browser.newPage(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function open(view = { width: 384, height: 730 }, seed) {
  const c = await browser.newContext({ viewport: view, reducedMotion: 'reduce' }); if (seed) await c.addInitScript(seed);
  const p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.goto(srv.url + '?teste'); await p.waitForFunction(() => window.AmiguinhoDebug);
  await p.addStyleTag({ content: 'body.m-bare .pelucia { visibility: hidden !important; } .fala, .tela-inteira-bt, .floco, .pap { display: none !important; } .maquina, .medidor { visibility: hidden !important; }' }); return p;
}
const settle = p => p.evaluate(() => AmiguinhoArte.settled().then(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))));
// the buddy painted on a stage: width, height and area, in points of the screen
async function painted(p, stage = '#palco') {
  await settle(p); const r = await p.locator(stage).boundingBox(), clip = { x: Math.floor(r.x), y: Math.floor(r.y), width: Math.ceil(r.width), height: Math.ceil(r.height) };
  const a = await p.screenshot({ clip }); await p.evaluate(() => document.body.classList.add('m-bare')); const b = await p.screenshot({ clip }); await p.evaluate(() => document.body.classList.remove('m-bare'));
  return lab.evaluate(async ([a, b]) => { const px = async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return [x.getImageData(0, 0, c.width, c.height).data, c.width]; };
    const [A, W] = await px(a), [B] = await px(b); let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) { const x = (i / 4) % W, y = (i / 4) / W | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    // belly: the widest row of the lower half (an animal with wide ears is as wide as its ears at any filling)
    const on = i => Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40; let belly = 0; for (let y = Math.round(y0 + (y1 - y0) * 0.62); y <= y0 + (y1 - y0) * 0.86; y++) { let a = 1e9, b = -1; for (let x = 0; x < W; x++) if (on((y * W + x) * 4)) { if (x < a) a = x; b = x; } if (b - a + 1 > belly) belly = b - a + 1; }
    return { w: x1 - x0 + 1, h: y1 - y0 + 1, area: n, belly }; }, [a.toString('base64'), b.toString('base64')]);
}
const machine = async (p, base) => { await p.click('#btCriar'); await p.click('[data-base="' + base + '"]'); await p.click('#btProximo'); await wait(150); await p.click('#btProximo'); await wait(300); };

test('CA-7 on a phone, in the machine, the buddy is clearly smaller when empty and fatter when too full', { timeout: 180000 }, async () => {
  for (const base of ['preguica', 'urso', 'elefante']) {
    const p = await open(); await machine(p, base); const at = {};
    for (const f of [6, 70, 120]) { await p.evaluate(f => AmiguinhoDebug.encher(f), f); at[f] = await painted(p); }
    const say = base + ' ' + JSON.stringify(at);
    assert.ok(at[70].w >= at[6].w * 4 / 3, 'from empty to just right it gets a third wider: ' + say); assert.ok(at[70].h >= at[6].h * 4 / 3, 'and a third taller: ' + say); assert.ok(at[70].area >= at[6].area * 2, 'and twice the area: ' + say);
    assert.ok(at[120].belly >= at[70].belly * 1.12, 'too full, the belly is an eighth wider: ' + say); assert.ok(at[120].h <= at[70].h * 1.06, 'and not taller: ' + say);
    assert.deepEqual(p.errors, []); await p.context().close();
  }
});
test('CA-8 holding the button for a second and a half makes the buddy on the screen grow', { timeout: 60000 }, async () => {
  const p = await open(); await machine(p, 'preguica'); const was = await painted(p);
  const r = await p.locator('#btEncher').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(1500); await p.mouse.up(); await wait(200);
  const now = await painted(p), f = await p.evaluate(() => AmiguinhoDebug.amigo().fofura); assert.ok(f > 30 && f < 70, 'filling after 1.5 s: ' + f);
  assert.ok(now.area >= was.area * 1.8, 'area before ' + was.area + ', after ' + now.area); assert.ok(now.h >= was.h * 1.25, 'height before ' + was.h + ', after ' + now.h);
  // the squeeze takes fluff out: the buddy on the screen gets smaller again
  await p.click('#btApertao'); await p.click('#btApertao'); await wait(900); const less = await painted(p), g = await p.evaluate(() => AmiguinhoDebug.amigo().fofura); assert.equal(g, f - 30);
  assert.ok(less.area <= now.area * 0.8 && less.h <= now.h * 0.9, 'after two squeezes: area ' + now.area + ' -> ' + less.area + ', height ' + now.h + ' -> ' + less.h); assert.deepEqual(p.errors, []); await p.context().close();
});
test('CA-8 leaving the machine without filling: the buddy is as made (70) and has its size again', { timeout: 60000 }, async () => {
  const p = await open(); await machine(p, 'preguica'); const small = await painted(p); await p.click('#btProximo'); await wait(400); const back = await painted(p);
  assert.equal(await p.evaluate(() => AmiguinhoDebug.amigo().fofura), 70); assert.ok(back.h >= small.h * 1.3, 'in the machine ' + small.h + ' high, after it ' + back.h); assert.deepEqual(p.errors, []); await p.context().close();
});
test('CA-14 the squeeze before any filling changes nothing: the buddy stays small, the tip stays, 70 stays written', { timeout: 60000 }, async () => {
  const p = await open(); await machine(p, 'urso'); const small = await painted(p), tip = await p.textContent('#dicaFofura');
  await p.click('#btApertao'); await wait(900); const after = await painted(p);
  assert.equal(await p.evaluate(() => AmiguinhoDebug.amigo().fofura), 70, 'what is written'); assert.equal(await p.textContent('#dicaFofura'), tip, 'the tip');
  assert.ok(after.h <= small.h * 1.08 && after.w <= small.w * 1.08, 'before the squeeze ' + small.w + 'x' + small.h + ', after it ' + after.w + 'x' + after.h);
  // and the first hold still starts from empty
  const r = await p.locator('#btEncher').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(500); await p.mouse.up(); const f = await p.evaluate(() => AmiguinhoDebug.amigo().fofura); assert.ok(f > 5 && f < 30, 'after half a second of filling: ' + f);
  assert.deepEqual(p.errors, []); await p.context().close();
});
test('CA-10 from 45 to 70, and with no filling written, the buddy has the size it always had; at 70 no piece changes', async () => {
  const p = await open(), r = await p.evaluate(() => { const box = document.createElement('div'), of = f => { const a = AmiguinhoRegras.novo('urso'); a.fofura = f; box.innerHTML = AmiguinhoArte.svg(a, { id: 'q', sized: 1 }); const o = {}; box.querySelectorAll('.ma-enche').forEach(g => { const m = g.transform.baseVal.consolidate().matrix; o[g.getAttribute('data-enche')] = [m.a, m.b, m.c, m.d, m.e, m.f].map(v => Math.round(v * 1e4) / 1e4).join(' '); }); return o; }; return { f0: of(0), f30: of(30), f45: of(45), f60: of(60), f70: of(70), none: of(undefined), f120: of(120) }; });
  const same = '1 0 0 1 0 0';
  for (const k of ['f45', 'f60', 'f70', 'none', 'f120']) assert.equal(r[k].whole, same, k + ': the whole buddy');
  for (const k of ['f70', 'none']) assert.deepEqual([...new Set(Object.values(r[k]))], [same], k + ': every piece as made');
  const size = k => +r[k].whole.split(' ')[0]; assert.ok(size('f0') >= 0.6 && size('f0') <= 0.72, 'empty: ' + r.f0.whole); assert.ok(size('f30') > size('f0') && size('f30') < 1, 'at 30: ' + r.f30.whole);
  assert.equal(r.f0.whole.split(' ')[0], r.f0.whole.split(' ')[3], 'the same on both sides: the face keeps its shape'); await p.context().close();
});
test('CA-12 the heart of the finished buddy is on its chest with any filling, also on a skateboard', { timeout: 180000 }, async () => {
  const p = await open({ width: 384, height: 730 }, () => { try { if (!localStorage.getItem('seeded')) localStorage.setItem('seeded', '1'); } catch (e) {} });
  await p.evaluate(() => { const R = AmiguinhoRegras, col = R.Colecao(); [0, 30, 70, 120].forEach(f => [0, 1].forEach(s => { const a = R.novo('panda'); a.id = 'h' + f + '-' + s; a.nome = 'F' + f; a.fofura = f; if (s) R.porAcess(a, 'skate'); col.salvar(a); })); });
  await p.reload(); await p.waitForFunction(() => window.AmiguinhoDebug); const bad = [];
  for (const f of [0, 30, 70, 120]) for (const s of [0, 1]) {
    const id = 'h' + f + '-' + s; await p.click('#btColecao'); await p.locator('.cartao-amigo[data-id="' + id + '"]').click(); await p.waitForFunction(id => AmiguinhoDebug.estado().tela === 'amigo' && AmiguinhoDebug.estado().mostrado === id, id); await p.evaluate(() => AmiguinhoArte.settled()); await wait(150);
    const r = await p.evaluate(() => { const h = document.getElementById('btCoracao').getBoundingClientRect(), t = [...document.querySelectorAll('#peluciaAmigo image')].filter(e => /torso/.test(e.getAttribute('data-k')))[0].getBoundingClientRect(), hd = [...document.querySelectorAll('#peluciaAmigo image')].filter(e => /^head\/[a-z-]+\/head/.test(e.getAttribute('data-k')))[0].getBoundingClientRect(), x = h.left + h.width / 2, y = h.top + h.height / 2;
      return { on: x > t.left && x < t.right && y > t.top && y < t.bottom, clear: h.top > hd.top + hd.height * 0.8, at: [x, y].map(Math.round), torso: [t.left, t.top, t.right, t.bottom].map(Math.round) }; });
    if (!r.on) bad.push(id + ': the heart is off the chest ' + JSON.stringify(r)); if (!r.clear) bad.push(id + ': the heart is on the face ' + JSON.stringify(r));
    await p.goBack(); await p.goBack(); await p.waitForFunction(() => AmiguinhoDebug.estado().tela === 'menu');
  }
  assert.deepEqual(bad, []); assert.deepEqual(p.errors, []); await p.context().close();
});
