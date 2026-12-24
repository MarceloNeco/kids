// iPad and computer: buttons and pictures grow with the screen. Spec: docs/specs/purpurina-personagem-pintada.md, section 15.
// Run from the repository root: node --test purpurina-nova/teste/tela-grande.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { open, ready, studio, game } = require('./apoio/pagina.js');

// what is on the active screen: nothing sideways, no button out of the screen, one over another, or with the text cut; the smallest button and letter
const SEE = q => {
  const on = [...document.querySelectorAll(q + ' button')].filter(x => x.offsetParent && x.dataset.id === undefined && !x.closest('.faixa')).map(x => [x, x.getBoundingClientRect()]);
  const hit = on.flatMap(([a, r], i) => on.slice(i + 1).filter(([, s]) => r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1).map(([b]) => a.id + ' over ' + b.id));
  return { side: Math.max(0, document.documentElement.scrollWidth - innerWidth), out: on.filter(([, r]) => r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).map(x => x[0].id), hit, cut: on.filter(([x]) => x.scrollWidth > x.clientWidth + 1).map(x => x[0].id),
    low: on.filter(([, r]) => r.height < 50).map(([x, r]) => x.id + ' ' + r.height), tiny: on.filter(([x]) => parseFloat(getComputedStyle(x).fontSize) < 17).map(x => x[0].id) };
};
const FINE = { side: 0, out: [], hit: [], cut: [], low: [], tiny: [] };

for (const [name, w, h, lang] of [['iPad mini upright', 768, 1024, 'es'], ['iPad upright', 820, 1180, 'pt'], ['iPad lying', 1180, 820, 'es'], ['iPad mini lying, in the browser', 1024, 690, 'pt'], ['computer', 1440, 800, 'en'], ['big computer', 1920, 969, 'es']]) test('CF-1: ' + name + ': big buttons and pictures, nothing cut (' + w + 'x' + h + ')', { timeout: 120000 }, async () => {
  await open({ lang, ctx: { viewport: { width: w, height: h } } }, async pg => {
    const check = async q => { await pg.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations < 9).map(a => a.finished.catch(() => 0)))); assert.deepEqual(await pg.evaluate(SEE, q), FINE, q); };
    await ready(pg, '#menuStage'); await check('#menu');
    await pg.click('#btMusica'); await pg.waitForSelector('#musica.ativa'); await check('#musica'); await pg.goBack(); await pg.waitForSelector('#menu.ativa');
    await studio(pg); await pg.click('#tabs [data-id=gear]'); await pg.waitForFunction(() => !document.querySelector('.tela.ativa .chega')); await check('#estudio');
    const s = await pg.evaluate(() => ({ option: document.querySelector('#options button').getBoundingClientRect().width, stage: document.querySelector('#studioStage').getBoundingClientRect().height })); assert.ok(s.option >= 100, 'option ' + s.option); assert.ok(s.stage >= h * 0.5, 'stage ' + s.stage);
    await pg.click('#btDesfilar'); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 30000 }); await check('#desfile'); assert.ok(await pg.evaluate(() => document.querySelector('#showStage').getBoundingClientRect().height) >= h * 0.7);
    await pg.click('#btMaisUm'); await pg.click('#btBalada'); await ready(pg, '#partyStage'); await check('#balada');
  });
});

// found by the review: on a narrow tablet lying down the names of the tabs and buttons were cut
const CUT = () => [...document.querySelectorAll('#estudio.ativa .acoes button, #tabs .t')].filter(x => x.offsetParent && x.scrollWidth > x.clientWidth).map(x => x.textContent.trim());
for (const lang of ['pt', 'en', 'es']) test('CF-3: no name of a tab or button is cut, from a narrow tablet to a computer (' + lang + ')', { timeout: 120000 }, async () => {
  await open({ lang, init: () => { Element.prototype.requestFullscreen = () => Promise.resolve(); }, ctx: { viewport: { width: 1280, height: 720 } } }, async pg => {
    await studio(pg); const bad = [];
    for (const [w, h] of [[768, 1024], [800, 1280], [820, 1180], [800, 600], [900, 600], [962, 601], [1000, 600], [1024, 690], [1100, 700], [1180, 820], [1280, 720], [1440, 800], [1600, 800], [1920, 969]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150); const c = await pg.evaluate(CUT); if (c.length) bad.push([w, h, ...c].join(' ')); }
    assert.deepEqual(bad, []);
  });
});

for (const lang of ['pt', 'en', 'es']) test('CF-4: on phones upright the names are whole too (' + lang + ')', { timeout: 60000 }, async () => {
  await open({ lang, init: () => { Element.prototype.requestFullscreen = () => Promise.resolve(); }, ctx: { viewport: { width: 390, height: 844 } } }, async pg => {
    await studio(pg); const bad = [];
    for (const [w, h] of [[320, 568], [360, 640], [360, 740], [390, 844], [412, 915], [600, 960]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150); const c = await pg.evaluate(CUT); if (c.length) bad.push([w, h, ...c].join(' ')); if (await pg.evaluate(() => [...document.querySelectorAll('#estudio .acoes button')].some(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.width < 48; }))) bad.push(w + ' button'); }
    assert.deepEqual(bad, []);
  });
});

test('CF-2: the drawings on the buttons exist on older tablets (no emoji newer than 2018)', () => {
  const s = fs.readFileSync(path.join(game, 'index.html'), 'utf8') + ['app.js', 'tv.js', 'painted-look.js'].map(f => fs.readFileSync(path.join(game, f), 'utf8')).join('');
  assert.deepEqual([...new Set(s)].filter(c => { const p = c.codePointAt(0); return (p >= 0x1FA70 && p <= 0x1FAFF) || (p >= 0x1F6D5 && p <= 0x1F6DF) || (p >= 0x1F6FA && p <= 0x1F6FF) || (p >= 0x1F90C && p <= 0x1F90F) || [0x1F93F, 0x1F971, 0x1F972, 0x1F977, 0x1F978, 0x1F979, 0x1F97B, 0x1F9CC].includes(p); }), []);
});
