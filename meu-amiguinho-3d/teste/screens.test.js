// Meu Pequeno Amiguinho 3D: the screens, the shared collection and the game without internet. Spec: docs/specs/amiguinho-3d.md (CA-4, CA-5, CA-6).
// From the root: node --test meu-amiguinho-3d/teste/screens.test.js
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser; before(async () => { srv = await start(); browser = await chromium.launch(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const open = async (ctx, q = '?teste') => { const p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.goto(srv.url + q); if (q) await p.waitForFunction(() => window.AmiguinhoDebug); return p; };
test('CA-4 the collection is shared: a buddy that is not ready in 3D stays saved exactly as it was', async () => {
  const c = await browser.newContext(), p = await open(c), r = await p.evaluate(() => {
    const R = AmiguinhoRegras, D = AmiguinhoDados, K = R.CHAVE, a = R.novo('girafa'); a.id = 'old1'; a.nome = 'Pescoço'; a.corpo = 'q'; a.pelo = 'menta'; a.roupa = 'noel'; a.corRoupa = null; a.estampa = null; a.baixo = null; a.acess = { olhos: 'oculos-gatinho', costas: 'mochila-pug' }; const was = R.validar(a); localStorage.setItem(K, JSON.stringify([was]));
    const col = R.Colecao(), b = R.novo('urso'); b.id = 'new1'; col.salvar(b); const now = JSON.parse(localStorage.getItem(K)); col.apagar('new1'); const end = JSON.parse(localStorage.getItem(K)); return { was: JSON.stringify(was), now: JSON.stringify(now.find(x => x.id === 'old1')), end: JSON.stringify(end), listed: R.Colecao().listar().map(x => x.id), ready: !!BuddyLooks.girafa }; });
  assert.equal(r.now, r.was); assert.equal(r.end, '[' + r.was + ']'); assert.equal(r.listed.includes('old1'), r.ready); assert.deepEqual(p.errors, []); await c.close();
});
test('CA-4 everybody stands here: no choice of four legs, and a buddy made on four legs keeps them in the collection', async () => {
  const c = await browser.newContext(), p = await open(c); await p.click('#btCriar'); const r = await p.evaluate(() => AmiguinhoDados.BASES.map(b => [b.id, AmiguinhoRegras.novo(b.id).corpo, b.corpos.includes('q')])); assert.equal(r.length, 26); assert.deepEqual(r.filter(x => x[1] !== 'pe'), []);
  for (const id of ['cachorro', 'braquio']) { await p.click('[data-base="' + id + '"]'); assert.equal(await p.locator('[data-corpo]').count(), 0, id); }
  assert.equal(await p.evaluate(() => { const a = AmiguinhoRegras.novo('braquio'); a.corpo = 'q'; return AmiguinhoRegras.validar(a).corpo; }), 'q'); assert.deepEqual(p.errors, []); await c.close();
});
test('CA-4 a buddy dressed here opens in the other game exactly as it was saved', { timeout: 180000 }, async () => {
  const c = await browser.newContext(), p = await open(c), was = await p.evaluate(() => { const R = AmiguinhoRegras, D = AmiguinhoDados, col = R.Colecao(); [['braquio', 'jaqueta-jeans', 'calca-jeans', ['tenis', 'mochila-bicho', 'oculos-sol']], ['cachorro', 'vestido', null, ['laco', 'varinha']], ['lulu', 'moletom', 'saia-jeans', ['skate']]].forEach(([b, o, d, l], i) => { const a = R.novo(b); a.id = 'td' + i; a.nome = 'Bolota'; R.vestir(a, o); if (d) R.vestirBaixo(a, d); l.forEach(x => R.porAcess(a, x)); col.salvar(R.validar(a)); }); return localStorage.getItem(R.CHAVE); });
  assert.equal(JSON.parse(was).length, 3); assert.ok(JSON.parse(was).every(a => a.corpo === 'pe' && a.roupa !== 'nenhuma'));
  const q = await c.newPage(), errors = []; q.on('pageerror', e => errors.push(e.message)); await q.goto(srv.url.replace('meu-amiguinho-3d', 'meu-amiguinho') + '?teste'); await q.waitForFunction(() => window.AmiguinhoDebug); assert.equal(await q.evaluate(() => !!window.BuddyLayers), false, 'this is the other game');
  for (let i = 0; i < 3; i++) { await q.click('#btColecao'); await q.locator('.cartao-amigo[data-id="td' + i + '"]').click(); await q.waitForFunction(i => AmiguinhoDebug.estado().tela === 'amigo' && AmiguinhoDebug.estado().mostrado === 'td' + i, i); assert.ok(await q.locator('#peluciaAmigo path').count() > 20, 'drawn: ' + i); await q.goBack(); await q.goBack(); await q.waitForFunction(() => AmiguinhoDebug.estado().tela === 'menu'); }
  assert.equal(await q.evaluate(() => localStorage.getItem(AmiguinhoRegras.CHAVE)), was);
  await q.evaluate(() => { const col = AmiguinhoRegras.Colecao(), a = AmiguinhoRegras.novo('urso'); a.id = 'other'; col.salvar(a); col.salvar(col.obter('td0')); col.apagar('other'); });   // saving there does not take anything off either
  assert.deepEqual(await q.evaluate(() => AmiguinhoRegras.Colecao().listar().filter(a => /^td/.test(a.id)).sort((x, y) => x.id < y.id ? -1 : 1).map(a => [a.id, a.base, a.corpo, a.roupa, a.baixo, a.acess])), JSON.parse(was).sort((x, y) => x.id < y.id ? -1 : 1).map(a => [a.id, a.base, a.corpo, a.roupa, a.baixo, a.acess])); assert.deepEqual(errors, []); assert.deepEqual(p.errors, []); await c.close();
});
test('CA-5 from the first step to the certificate, on a phone and on a tablet lying down', { timeout: 180000 }, async () => {
  for (const [width, height] of [[360, 740], [1024, 600]]) {
    const c = await browser.newContext({ viewport: { width, height } }), p = await open(c); await p.click('#btCriar'); await p.click('[data-base="panda"]');
    for (let i = 0; i < 6; i++) { await p.evaluate(() => AmiguinhoArte.settled()); assert.ok(await p.locator('#pelucia image[href]').count() >= 8, 'step ' + (i + 1)); assert.equal(await p.locator('#pelucia image:not([href])').count(), 0); await p.click('#btProximo'); await p.waitForTimeout(150); }
    await p.click('#btPronto'); await p.waitForFunction(() => AmiguinhoDebug.estado().tela === 'amigo', null, { timeout: 15000 }); await p.evaluate(() => AmiguinhoArte.settled());
    const heart = await p.evaluate(() => { const h = document.getElementById('btCoracao').getBoundingClientRect(), t = [...document.querySelectorAll('#peluciaAmigo image')].filter(e => /torso/.test(e.getAttribute('data-k')))[0].getBoundingClientRect(); return h.left + h.width / 2 > t.left && h.left + h.width / 2 < t.right && h.top + h.height / 2 > t.top && h.top + h.height / 2 < t.bottom; }); assert.ok(heart, 'the heart button is on the chest');
    await p.click('#btCertidao'); await p.evaluate(() => AmiguinhoArte.settled()); assert.ok(await p.locator('#certDesenho image[href]').count() >= 8); assert.ok(await p.evaluate(() => AmiguinhoDebug.certidaoPng()) > 150000, 'the picture has the buddy inside');
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem(AmiguinhoRegras.CHAVE))[0].base), 'panda'); assert.deepEqual(p.errors, []); await c.close();
  }
});
test('CA-6 without internet the game opens with the buddies', { timeout: 120000 }, async () => {
  const c = await browser.newContext(), p = await open(c, ''); await p.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.getRegistration().then(r => r && r.active), null, { timeout: 60000 }); await p.waitForFunction(() => caches.keys().then(k => k.some(n => /^amiguinho-td-/.test(n))), null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await c.setOffline(true); const q = await c.newPage(); await q.goto(srv.url); await q.waitForSelector('#estante image[href]', { timeout: 30000, state: 'attached' }); assert.ok(await q.locator('#btCriar').isVisible()); await c.close();
});
