// The music screen: all, only sung or only instrumental. Spec: docs/specs/purpurina-musicas-pop.md (CA-12, CA-13)
// Run from the repository root: node --test purpurina-nova/teste/escolha-musica.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { open, studio } = require('./apoio/pagina.js');
const NAMES = { pt: ['Todas', 'Cantadas', 'Instrumentais'], en: ['All', 'With singing', 'Instrumental'], es: ['Todas', 'Cantadas', 'Instrumentales'] };
const KINDS = ['todas', 'cantadas', 'instrumentais'];
// no MP3 here: notes the address of each song that was asked to play
const init = () => { window.__played = []; HTMLMediaElement.prototype.play = function () { window.__played.push(this.src); return Promise.resolve(); }; };
const last = pg => pg.evaluate(() => { const u = __played[__played.length - 1], g = PurpurinaSom.GRAVADAS.find(x => new URL(x.url, location.href).href === u); return { n: __played.length, voz: g ? !!g.voz : null }; });
const pressed = pg => pg.$$eval('[data-tipo-bt]', bs => bs.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-tipo-bt')).join());
const pick = (pg, k) => pg.click('[data-tipo-bt="' + k + '"]');

for (const [lang, size] of [['pt', [360, 640]], ['en', [390, 844]], ['es', [740, 360]]]) test('CA-12: three buttons with the right name that change the music (' + lang + ', ' + size.join('x') + ')', { timeout: 60000 }, async () => {
  await open({ lang, init, ctx: { viewport: { width: size[0], height: size[1] } } }, async pg => {
    await pg.click('#btMusica'); await pg.waitForSelector('#musica.ativa');
    await pg.evaluate(() => Promise.all(document.querySelector('#musica').getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().iterations < 9).map(a => a.finished)));   // the size is the one of the buttons at rest
    assert.deepEqual(await pg.$$eval('[data-tipo-bt]', bs => bs.map(b => b.getAttribute('data-tipo-bt'))), KINDS); assert.equal(await pressed(pg), 'todas');
    for (const [i, k] of KINDS.entries()) {
      const b = pg.getByRole('button', { name: NAMES[lang][i], exact: false }).and(pg.locator('[data-tipo-bt="' + k + '"]')); assert.equal(await b.count(), 1, NAMES[lang][i]);
      const r = await b.boundingBox(); assert.ok(r.x >= 0 && r.x + r.width <= size[0] && r.height >= 44, k + ' ' + JSON.stringify(r));
    }
    await pick(pg, 'instrumentais'); assert.equal(await pressed(pg), 'instrumentais'); assert.equal((await last(pg)).voz, false); assert.match(await pg.textContent('#musicaAgora'), /🎶 \S/);
    await pick(pg, 'cantadas'); assert.equal(await pressed(pg), 'cantadas'); assert.equal((await last(pg)).voz, true);
    await pg.click('#btMusProx'); assert.equal((await last(pg)).voz, true);
    await pg.click('[data-fonte-bt="youtube"]'); assert.equal(await pg.isVisible('[data-tipo-bt="cantadas"]'), false, 'it makes no sense on YouTube');
    await pg.click('[data-fonte-bt="purpurina"]'); assert.equal(await pg.isVisible('[data-tipo-bt="cantadas"]'), true); assert.equal(await pressed(pg), 'cantadas');
    await pg.reload(); await pg.click('#btEntrar'); await pg.click('#btMusica'); assert.equal(await pressed(pg), 'cantadas', 'forgotten');
  });
});

test('CA-13: with the TV on, the choice made on the phone is the one of the TV', { timeout: 60000 }, async () => {
  await open({ init, query: '?tv=sim&teste', enter: false, ctx: { viewport: { width: 1280, height: 720 } } }, async (tv, page) => {
    const code = (await tv.textContent('#tvCodigo')).trim(), ph = await page('?teste'); await ph.setViewportSize({ width: 390, height: 844 });
    await ph.click('#btEntrar'); await ph.click('#btTV'); await ph.fill('#codigoTV', code); await ph.fill('#nomeTV', 'Lia'); await ph.click('#btConectar'); await ph.waitForSelector('#seloTV:not([hidden])');
    await ph.evaluate(() => PurpurinaApp.ir('musica')); const before = (await last(ph)).n;
    for (const [k, voz] of [['instrumentais', false], ['cantadas', true]]) {
      await pick(ph, k); await tv.waitForFunction(v => { const u = window.__played[__played.length - 1], g = PurpurinaSom.GRAVADAS.find(x => new URL(x.url, location.href).href === u); return g && !!g.voz === v; }, voz, { timeout: 8000 });
      await ph.waitForFunction(x => document.querySelector('[data-tipo-bt="' + x + '"]').getAttribute('aria-pressed') === 'true', k, { timeout: 8000 }); assert.equal(await pressed(ph), k);
    }
    assert.equal((await last(ph)).n, before, 'the phone must stay quiet');
  });
});
test('CA-19: the party button turns the electronic list on, leaving turns it off', { timeout: 60000 }, async () => {
  await open({ init }, async pg => {
    const name = () => pg.evaluate(() => __played[__played.length - 1].split('/').pop()), PARTY = /raving-energy|shiny-tech|show-your-moves|voxel-revolution|confetti-sky|noite-de-estrelas|electric-heartbeat|pe-de-neon/;
    await pg.evaluate(() => { PurpurinaSom.iniciar(); PurpurinaSom.musica(true); }); await studio(pg); await pg.click('#btBalada'); await pg.waitForSelector('#balada.ativa'); assert.match(await name(), /raving-energy/);
    for (let i = 0; i < 9; i++) { await pg.evaluate(() => PurpurinaSom.proxima()); assert.match(await name(), PARTY); }
    await pg.click('#btBaladaVoltar'); await pg.waitForSelector('#estudio.ativa'); const l = []; for (let i = 0; i < 20; i++) { await pg.evaluate(() => PurpurinaSom.proxima()); l.push(await name()); } assert.ok(l.filter(u => !PARTY.test(u)).length > 8, 'out of the party the usual list is back');
  });
});
