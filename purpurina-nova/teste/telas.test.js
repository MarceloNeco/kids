// Every screen and every button, with the painted girl. Spec: docs/specs/purpurina-personagem-pintada.md, section 10.
// Run from the repository root: node --test purpurina-nova/teste/telas.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const L = require('../painted-look.js');
const { open, ready, studio, look } = require('./apoio/pagina.js');
const LANG = { pt: 0, en: 1, es: 2 };
const shot = (pg, box) => pg.evaluate(b => document.querySelector(b).toDataURL(), box);
const moves = async (pg, box) => { await ready(pg, box); const a = await shot(pg, box); await pg.waitForTimeout(700); assert.notEqual(await shot(pg, box), a, box + ' stands still'); };
const wearing = (pg, box, part) => pg.waitForFunction(([b, p]) => { const s = PaintedStage.of(document.querySelector(b)); return s && s.ready && Object.keys(p).every(k => s.look[k] === p[k]); }, [box, part], { timeout: 20000 });

test('CB-4: she is there and alive on every screen; no old doll anywhere', { timeout: 120000 }, async () => {
  await open({ enter: false }, async pg => {
    await moves(pg, '#openingStage'); await pg.click('#btEntrar'); await moves(pg, '#menuStage');
    assert.equal(await pg.locator('#btPainted').count(), 0);
    await studio(pg); await moves(pg, '#studioStage');
    await pg.click('#btDesfilar'); await moves(pg, '#showStage'); await pg.click('#btMaisUm'); await pg.waitForSelector('#estudio.ativa');
    await pg.click('#btBalada'); await moves(pg, '#partyStage');
    assert.equal(await pg.evaluate(() => PaintedStage.stages.length), 1, 'a screen left behind keeps drawing');
    assert.equal(await pg.locator('main svg, section svg').count(), 0);
  });
});

test('CB-6 and CB-7: the studio: names in the three languages and what each button does', { timeout: 180000 }, async () => {
  const hers = x => x.who !== 'boy';   // his clothes are not in her lists (section 17)
  const GEAR = [{ name: ['Celular', 'Phone', 'Móvil'] }].concat(Object.entries(L.GEAR).flatMap(([k, l]) => l.filter(hers))), MAKE = [{ name: ['Batom', 'Lipstick', 'Pintalabios'] }, { name: ['Sombra', 'Eye shadow', 'Sombra de ojos'] }, { name: ['Blush', 'Blush', 'Colorete'] }].concat(L.PAINTS);
  const TABS = ['who', 'set', 'top', 'bottom', 'hair', 'gear', 'makeup', 'scene'], LISTS = { gear: GEAR, makeup: MAKE, set: L.SETS.filter(hers), top: L.TOPS.filter(hers), bottom: L.BOTTOMS.filter(hers), hair: L.HAIRS.filter(hers), who: [...L.WHO, ...L.AGES, ...L.SKINS], scene: L.SCENES }, DOTS = { makeup: L.MAKEUP, top: L.COLORS, bottom: L.COLORS, hair: L.HAIR_COLORS };
  for (const lang of Object.keys(LANG)) await open({ lang }, async pg => {
    await studio(pg); assert.deepEqual(await pg.$$eval('#tabs button', l => l.map(b => b.dataset.id)), TABS);
    for (const b of await pg.$$eval('#estudio button, #tabs button', l => l.map(b => b.getAttribute('aria-label') || b.textContent.trim()))) assert.ok(b, 'button without a name');
    for (const t of TABS) { await pg.click(`#tabs [data-id=${t}]`); assert.deepEqual(await pg.$$eval('#options button', l => l.map(b => b.getAttribute('aria-label'))), LISTS[t].map(x => x.name[LANG[lang]]), t); assert.deepEqual(await pg.$$eval('#colors button', l => l.map(b => b.getAttribute('aria-label'))), (DOTS[t] || []).map(x => x.name[LANG[lang]]), t + ' colours'); }
    if (lang !== 'pt') return;
    const pick = async (tab, id, box) => { await pg.click(`#tabs [data-id=${tab}]`); await pg.click(`${box || '#options'} [data-id=${id}]`); assert.equal(await pg.getAttribute(`${box || '#options'} [data-id=${id}]`, 'aria-pressed'), 'true'); };
    await pick('set', 'fairy'); await wearing(pg, '#studioStage', { top: 'fairy', bottom: 'petals', hair: 'braids' });
    await pick('top', 'hoodie'); await pick('top', 'red', '#colors'); await pick('bottom', 'denim'); await pick('bottom', 'yellow', '#colors'); await pick('hair', 'bob'); await pick('hair', 'pink', '#colors'); await pick('who', 's5'); await pick('scene', 'mar');
    const mine = { top: 'hoodie', topColor: 'red', bottom: 'denim', bottomColor: 'yellow', hair: 'bob', hairColor: 'pink', skin: 's5', scene: 'mar', head: 'flowers', back: 'fairy' };   // the accessories of the fairy set stay
    await wearing(pg, '#studioStage', mine); assert.deepEqual(await look(pg), L.clean(mine));
    // two quick taps: the last one wins
    await pg.click('#tabs [data-id=bottom]'); await pg.evaluate(() => { for (const i of ['gown', 'jeans']) document.querySelector(`#options [data-id=${i}]`).click(); }); await wearing(pg, '#studioStage', { bottom: 'jeans' }); await pg.waitForTimeout(600); assert.equal((await look(pg)).bottom, 'jeans');
    // undo, surprise, start over
    const tool = async id => { if (!await pg.isVisible('#ferramentas')) await pg.click('#btFerramentas'); await pg.click(id); };
    await tool('#btDesfazer'); assert.equal((await look(pg)).bottom, 'gown'); await tool('#btDesfazer'); assert.deepEqual(await look(pg), L.clean(mine));
    await tool('#btSurpresa'); const s = await look(pg); assert.ok(s.top !== 'hoodie' || s.bottom !== 'denim'); await tool('#btDesfazer');
    await tool('#btRecomecar'); assert.equal((await look(pg)).top, L.fresh().top); await tool('#btDesfazer'); assert.deepEqual(await look(pg), L.clean(mine));
    // the runway shows what she is wearing, and the game remembers it
    await pg.click('#btDesfilar'); await wearing(pg, '#showStage', mine); assert.equal(await pg.isVisible('#showResult'), false); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 30000 });
    await pg.reload(); await pg.click('#btEntrar'); await studio(pg); assert.deepEqual(await look(pg), L.clean(mine));
  });
});

test('CB-7: phone upright, small phone, lying phone, computer, 2021 TV: nothing sideways, buttons fit the finger, the stage is big', { timeout: 180000 }, async () => {
  const fs = require('fs'), css = fs.readFileSync(require('path').join(__dirname, '..', 'estilo.css'), 'utf8');
  for (const [w, h, old] of [[390, 844], [360, 640], [844, 390], [1280, 720], [1280, 720, true]]) await open({ ctx: { viewport: { width: w, height: h } }, route: old ? pg => pg.route('**/purpurina-nova/estilo.css', r => r.fulfill({ contentType: 'text/css', body: css.replace(/aspect-ratio/g, 'x-aspect').replace(/inset:/g, 'x-inset:') })) : null }, async pg => {
    const check = async (screen, stage, min) => { await pg.waitForFunction(() => !document.querySelector('.tela.ativa .chega')); const r = await pg.evaluate(([q, s]) => { const b = document.querySelector(s).getBoundingClientRect(), small = [...document.querySelectorAll(q + ' button')].filter(x => x.offsetParent && x.dataset.id !== undefined || /^bt/.test(x.id) && x.offsetParent).map(x => [x.id || x.dataset.id, x.getBoundingClientRect()]).filter(([, r]) => r.width < 34 || r.height < 34).map(x => x[0]), out = [...document.querySelectorAll(q + ' button[id]')].filter(x => x.offsetParent).filter(x => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1; }).map(x => x.id); return { side: document.documentElement.scrollWidth - innerWidth, w: b.width, h: b.height, small, out }; }, [screen, stage]); const at = [w, h, screen, JSON.stringify(r)].join(' '); assert.ok(r.side <= 0, at); assert.deepEqual(r.small, [], at); if (screen !== '#menu') assert.deepEqual(r.out, [], at); assert.ok(r.h >= Math.min(h * min, 700) && r.w >= Math.min(w, h) * 0.3, at); };
    await ready(pg, '#menuStage'); await check('#menu', '#menuStage', 0.3); await studio(pg); await check('#estudio', '#studioStage', 0.38);
    await pg.click('#tabs [data-id=top]'); await check('#estudio', '#studioStage', 0.38);
    await pg.click('#btDesfilar'); await ready(pg, '#showStage'); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 30000 }); await check('#desfile', '#showStage', 0.5);
    await pg.click('#btMaisUm'); await pg.click('#btBalada'); await ready(pg, '#partyStage'); await check('#balada', '#partyStage', 0.6);
  });
});

test('CB-12: a challenge: tips turn green, 3 stars on the runway, the best result stays', { timeout: 90000 }, async () => {
  await open({}, async pg => {
    await pg.click('#btDesafios'); assert.equal(await pg.locator('#listaDesafios button').count(), 9); await pg.click('#listaDesafios [data-id=pijama]'); await pg.waitForSelector('#estudio.ativa'); await ready(pg, '#studioStage');
    assert.equal(await pg.locator('#tips li').count(), 3); assert.ok(await pg.locator('#tips li.ok').count() < 3);
    for (const [t, i] of [['top', 'stars'], ['bottom', 'stars'], ['hair', 'braids']]) { await pg.click(`#tabs [data-id=${t}]`); await pg.click(`#options [data-id=${i}]`); }
    await pg.waitForFunction(() => document.querySelectorAll('#tips li.ok').length === 3);
    await pg.click('#btDesfilar'); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 30000 }); assert.equal(await pg.getAttribute('#showStars', 'data-n'), '3');
    await pg.click('#btProximo'); await pg.waitForSelector('#estudio.ativa'); assert.match(await pg.textContent('#titulo'), /neve/i);
    await pg.goBack(); await pg.waitForSelector('#desafios.ativa'); assert.match(await pg.textContent('#listaDesafios [data-id=pijama]'), /★★★/);
    // the free look was not touched by the challenge
    await pg.goBack(); await studio(pg); assert.deepEqual(await look(pg), L.fresh());
  });
});

test('CB-9: photo and GIF, from the studio, the runway and the party', { timeout: 240000 }, async () => {
  await open({ ctx: { bypassCSP: true } }, async pg => {   // the test itself reads the blob; the game does not need to
   
    await studio(pg); const size = () => pg.evaluate(async () => { const i = document.getElementById('janelaImg'); await i.decode(); const b = new Uint8Array(await (await fetch(i.src)).arrayBuffer()); let n = 0; for (let k = 0; k < b.length - 3; k++) if (b[k] === 0x21 && b[k + 1] === 0xF9 && b[k + 2] === 4) n++; return { w: i.naturalWidth, h: i.naturalHeight, kind: String.fromCharCode(...b.slice(0, 6)), frames: n, kb: b.length / 1024 }; });
    const shown = () => pg.waitForFunction(() => { const i = document.getElementById('janelaImg'); return !i.hidden && i.src.startsWith('blob:') && i.complete && i.naturalWidth; }, null, { timeout: 90000 });
    await pg.click('#btFoto'); await shown(); const f = await size(); assert.equal(f.w, 1080); assert.ok(f.h > 1900 && /PNG/.test(f.kind), JSON.stringify(f));
    const [file] = await Promise.all([pg.waitForEvent('download'), pg.click('#janelaBotoes .grande')]); assert.match(file.suggestedFilename(), /^purpurina-.*\.png$/); await pg.click('#janelaBotoes button:last-child');
    for (const [go, gif, name] of [['#btDesfilar', '#btGifDesfile', 'desfile'], ['#btBalada', '#btGifBalada', 'baladinha']]) {
      await pg.click(go); if (name === 'desfile') await pg.waitForSelector('#showResult:not([hidden])', { timeout: 30000 }); await pg.click(gif); await shown(); const g = await size();
      assert.equal(g.kind, 'GIF89a'); assert.equal(g.w, 360); assert.ok(g.frames >= 20 && g.kb < 6000, JSON.stringify(g));
      await pg.click('#janelaBotoes button:last-child'); await pg.waitForSelector('#janela', { state: 'hidden' }); await pg.goBack(); await pg.waitForSelector('#estudio.ativa');
    }
  });
});

test('CB-8: saved looks: old and new ones are there, wear and delete work', { timeout: 90000 }, async () => {
  const V = require('../../purpurina-80s/visual.js'), old = Object.assign(V.novo(), { vestido: 'fada', cabelo: 'trancas', cenario: 'jardim' }), now = Object.assign(V.novo(), { blusa: 'moletom', blusaCor: 'vermelho', cabelo: 'coque' });
  await open({ store: { 'purpurinaNova.looks': [{ id: 'a1', quando: '2026-11-20', e: old }], 'purpurinaNova.atual': now } }, async pg => {
    assert.equal(await pg.textContent('#qtdLooks'), '1'); await studio(pg); assert.deepEqual((({ top, topColor, hair }) => [top, topColor, hair])(await look(pg)), ['hoodie', 'red', 'bun']);
    await pg.click('#btGuardar'); await pg.waitForSelector('#recado:not([hidden])'); await pg.goBack(); await pg.click('#btLooks'); await pg.waitForFunction(() => document.querySelectorAll('#listaLooks canvas.done').length === 2, null, { timeout: 20000 });
    assert.deepEqual(await pg.evaluate(() => JSON.parse(localStorage['purpurinaNova.looks']).find(x => x.id === 'a1').e.vestido), 'fada', 'the saved look itself was changed');
    await pg.click('#listaLooks [data-id=a1] .vestir'); await pg.waitForSelector('#estudio.ativa'); await wearing(pg, '#studioStage', { top: 'fairy', bottom: 'petals', hair: 'braids', scene: 'jardim' });
    await pg.goBack(); await pg.waitForSelector('#looks.ativa'); await pg.click('#listaLooks [data-id=a1] .apagar'); await pg.click('#janelaBotoes .grande'); await pg.waitForFunction(() => document.querySelectorAll('#listaLooks .look').length === 1);
  });
});

test('CB-10: the TV shows the painted girl of each phone, also for a phone with the old version', { timeout: 120000 }, async () => {
  await open({ query: '?tv=sim&teste', enter: false, ctx: { viewport: { width: 1280, height: 720 } } }, async (tv, page) => {
    await tv.waitForSelector('#tv.ativa'); const code = await tv.textContent('#tvCodigo'); assert.match(code, /^[A-HJ-NP-Z]{6}$/);
    const ph = await page('?teste'); await ph.setViewportSize({ width: 390, height: 844 }); await ph.click('#btEntrar'); await ph.click('#btTV'); await ph.fill('#codigoTV', code); await ph.fill('#nomeTV', 'Lia'); await ph.click('#btConectar');
    await ph.waitForSelector('#estudio.ativa', { timeout: 15000 }); await ready(ph, '#studioStage'); await tv.waitForSelector('.tv-palco canvas'); await ph.click('#tabs [data-id=top]'); await ph.click('#options [data-id=glitter]'); await wearing(tv, '.tv-palco canvas', { top: 'glitter' });
    await ph.click('#btDesfilar'); await ph.waitForSelector('#showResult:not([hidden])', { timeout: 30000 }); await tv.waitForSelector('#tvDesfile:not([hidden])', { timeout: 10000 });
    const e = Object.assign(require('../../purpurina-80s/visual.js').novo(), { vestido: 'princesa' });
    await ph.evaluate(([c, e]) => new BroadcastChannel('purpurina-' + c).postMessage({ t: 'oi', id: 'old1', nome: 'Bia', e, ang: 0 }), [code, e]); await tv.waitForFunction(() => document.querySelectorAll('.tv-palco').length === 2); await wearing(tv, '#tvp-old1 canvas', { top: 'satin', bottom: 'gown' });
  });
});

test('CB-10: a phone with the 80s version joins the Nova Era TV by typing the code', { timeout: 60000 }, async () => {
  await open({ query: '?tv=sim&teste', enter: false, ctx: { viewport: { width: 1280, height: 720 } } }, async (tv, page) => {
    await tv.waitForSelector('#tv.ativa'); const code = await tv.textContent('#tvCodigo');
    const ph = await page('../purpurina-80s/?teste'); await ph.setViewportSize({ width: 390, height: 844 }); await ph.click('#btEntrar'); await ph.click('#btTV'); await ph.fill('#codigoTV', code); await ph.fill('#nomeTV', 'Bia'); await ph.click('#btConectar');
    await tv.waitForFunction(() => { const c = document.querySelector('.tv-palco canvas'), s = c && PaintedStage.of(c); return s && s.ready; }, null, { timeout: 20000 });
  });
});

test('CB-4: she keeps her shape on every tab of the studio (the color row changes the size of the stage)', { timeout: 60000 }, async () => {
  await open({}, async pg => {
    await studio(pg); const bad = [];
    for (const tab of ['top', 'scene', 'hair', 'who', 'bottom', 'gear', 'makeup', 'set']) { await pg.click(`#tabs [data-id=${tab}]`); await pg.waitForTimeout(250);
      const r = await pg.evaluate(() => { const c = document.querySelector('#studioStage'), b = c.getBoundingClientRect(); return (c.width / c.height) / (b.width / b.height); }); if (Math.abs(r - 1) > 0.02) bad.push(tab + ' ' + r.toFixed(3)); }
    assert.deepEqual(bad, []);
  });
});

test('CB-13: the cover goes from edge to edge and the loading screen shows her, not the dark square', { timeout: 60000 }, async () => {
  await open({ enter: false }, async pg => {
    await ready(pg, '#openingStage');
    const c = await pg.evaluate(() => { const r = document.querySelector('#openingStage').getBoundingClientRect(); return [r.left, r.top, Math.round(r.right - innerWidth), r.height / innerHeight > 0.6]; });
    assert.deepEqual(c, [0, 0, 0, true]);
    const l = await pg.evaluate(() => { document.documentElement.classList.add('bc-carregando'); const s = getComputedStyle(document.documentElement, '::before'); return s.backgroundImage + s.backgroundColor; });
    assert.match(l, /loading\.webp/); assert.doesNotMatch(l, /icone-192|rgb\(11, 10, 31\)/);
  });
});
