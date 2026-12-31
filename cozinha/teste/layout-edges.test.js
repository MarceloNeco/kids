// What the independent review of 0.20.0 found (spec docs/specs/mao-na-massa-telas.md, CA-11 to CA-14; docs/specs/mao-na-massa-bonecos.md, the photo).
// node --test cozinha/teste/layout-edges.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');
const { walk, faults } = require('./layout.js');

const FLAGS = '&vila3d&lugar3d&cozinha3d&lavar3d&passo3d';
const real = e => e.filter(x => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(x));
test.before(iniciar);
test.after(fechar);

// CA-11: the kitchen left by the back arrow goes away whole
for (const [w, h] of [[390, 844], [1024, 768]]) test('CA-11 ' + w + '×' + h + ': sair da cozinha pela seta não deixa a cozinha debaixo da vila', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: w, height: h }, { hasTouch: true }); await pg.goto(pg.url() + FLAGS);
  await comecar(pg, 'facil', 'bolo-cenoura');
  await pg.evaluate(() => { const j = window.Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); document.querySelector('[data-lugar="casa"]').click(); });
  await pg.waitForSelector('#cozinha.ativa', { timeout: 30000 }); await pg.waitForFunction(() => window.Cozinha.jogo().cz.fase === 'utensilio'); await pg.waitForTimeout(500);
  await pg.click('#cozinha .voltar', { force: true }); await pg.waitForSelector('#mapa.ativa'); await pg.waitForTimeout(500);
  const m = await pg.evaluate(() => ({ kitchen: getComputedStyle(document.querySelector('#cozinha')).display, page: document.documentElement.scrollHeight, screen: innerHeight }));
  assert.equal(m.kitchen, 'none', 'a cozinha saiu da página'); assert.ok(m.page <= m.screen + 1, 'a página não ficou mais alta que a tela (' + m.page + ' de ' + m.screen + ')');
  assert.deepEqual(real(erros), []); await ctx.close();
});

// CA-12: the river measures its water after the scene has its size, also with the animations off
for (const [w, h] of [[1366, 768], [962, 601]]) test('CA-12 ' + w + '×' + h + ': no rio, a pescaria tem o tamanho da água (animações desligadas)', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: w, height: h }, { hasTouch: w < 1100 }); await pg.goto(pg.url() + FLAGS);
  await comecar(pg, 'facil', 'bolo-cenoura');
  await pg.evaluate(() => document.querySelector('[data-lugar="rio"]').click()); await pg.waitForSelector('#lugar.ativa', { timeout: 30000 }); await pg.waitForTimeout(1500);
  const m = await pg.evaluate(() => { const a = document.querySelector('#jogoLugar .agua'), v = document.querySelector('#jogoLugar .pesca').getAttribute('viewBox').split(' ').map(Number); return { w: a.clientWidth, h: a.clientHeight, vw: v[2], vh: v[3] }; });
  assert.ok(m.h > 100, 'a água tem altura (' + m.h + ')');
  assert.ok(Math.abs(m.vh - m.h) <= 2 && Math.abs(m.vw - m.w) <= 2, 'a pescaria mede ' + m.vw + '×' + m.vh + ' e a água ' + m.w + '×' + m.h);
  assert.deepEqual(real(erros), []); await ctx.close();
});

// the photo of the family: nobody with the eyes shut (the blink is new in 0.20.0)
test('foto da família: tirada no meio de uma piscada, sai com todos de olhos abertos', { timeout: 120000 }, async () => {
  // only the people built in code blink (the ones that come when a model does not arrive): the page opens without the models
  const { ctx, pg, erros } = await abrir({ width: 1024, height: 768 }, { reducedMotion: 'no-preference' }); await pg.goto(pg.url() + FLAGS + '&semmodelos');
  await comecar(pg, 'facil', 'bolo-cenoura');
  await pg.evaluate(() => { const j = window.Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); document.querySelector('[data-lugar="casa"]').click(); });
  await pg.waitForSelector('#cozinha.ativa', { timeout: 30000 }); await pg.waitForFunction(() => window.Cozinha.jogo().cz.fase === 'utensilio');
  await pg.evaluate(() => { const j = window.Cozinha.jogo(); j.familia = ['eu', 'mamae', 'papai', 'vovo-a', 'irmao', 'irma']; window.Cozinha.terminar(); });
  await pg.waitForFunction(() => window.Dinner3D && Dinner3D.estado() && Dinner3D.estado().quadros > 2);
  const r = await pg.evaluate(() => new Promise(done => { const t0 = performance.now(); (function look() {
    const now = Dinner3D.estado().piscam; if (now > 0) { Dinner3D.foto(480, 420); return done({ blinking: now, photo: Dinner3D.estado().fotoPiscam }); }
    if (performance.now() - t0 > 30000) return done({ blinking: 0, photo: -1 }); requestAnimationFrame(look); })(); }));
  assert.ok(r.blinking > 0, 'alguém piscou durante a espera (senão o teste não prova nada)');
  assert.equal(r.photo, 0, 'ninguém de olhos fechados na foto');
  assert.deepEqual(real(erros), []); await ctx.close();
});

// CA-13: the entry lying down, in the other two languages, with the wide "Tela inteira" tab of the first seconds
for (const [w, h, lang] of [[640, 360, 'es'], [640, 360, 'en'], [844, 390, 'es'], [962, 601, 'es']]) test('CA-13 entrada ' + w + '×' + h + ' em ' + lang + ': o nome do jogo não fica debaixo da aba', { timeout: 60000 }, async () => {
  const size = { width: w, height: h }, r = await walk(size, { lang, only: 'entry' });
  assert.deepEqual(faults(r.rows, size), []); assert.deepEqual(r.errors, []);
});

// CA-14: a strip is solid for the finger too: a tap on it does not reach the card that scrolled under it
test('CA-14 álbum rolado, 390×844: tocar na faixa de baixo não abre a receita que está atrás dela', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: 390, height: 844 }, { hasTouch: true });
  await pg.click('#btEntrar'); await pg.click('#btAlbum'); await pg.waitForSelector('#album.ativa .figurinha'); await pg.waitForTimeout(500);
  await pg.evaluate(() => window.scrollTo(0, 200)); await pg.waitForTimeout(200);
  const under = await pg.evaluate(() => { const s = document.querySelector('#album .tira-base').getBoundingClientRect(); const y = s.top + s.height / 2; return [...document.querySelectorAll('#album .figurinha')].some(f => { const r = f.getBoundingClientRect(); return r.left < 130 && r.right > 130 && r.top < y && r.bottom > y; }) ? y : 0; });
  assert.ok(under > 0, 'há uma figurinha atrás da faixa (senão o teste não prova nada)');
  await pg.mouse.click(130, under); await pg.waitForTimeout(500);
  assert.equal(await pg.evaluate(() => window.Cozinha.atual()), 'album', 'continua no álbum');
  assert.deepEqual(real(erros), []); await ctx.close();
});
