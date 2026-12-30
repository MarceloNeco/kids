// The screen of the phone: every button, the stickers, the keys, the sounds, every size of screen. Spec: docs/specs/purpurina-celular.md (CA-7 to CA-15).
// Run from the repository root: node --test purpurina-nova/teste/celular-tela.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
let T = null; try { T = require('../phone.js'); } catch (e) { /* the first test of celular.test.js says it */ }
const { open, ready, studio, look } = require('./apoio/pagina.js');
const LANG = { pt: 0, en: 1, es: 2 }, state = pg => pg.evaluate(() => PurpurinaPhoneScreen.state());
const calm = pg => pg.waitForFunction(() => PurpurinaPhoneScreen.state().still, null, { timeout: 8000 });
const TILE = '#options [data-id=phone]', gear = async pg => { await studio(pg); await pg.click('#tabs [data-id=gear]'); }, enter = async pg => { await gear(pg); await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); await calm(pg); };
const tab = async (pg, id) => { await pg.click(`#phoneTabs [data-id=${id}]`); await calm(pg); }, pick = async (pg, id, box) => { await pg.click(`${box || '#phoneOptions'} [data-id=${id}]`); await calm(pg); };
const noFull = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); };
// the phone shows the time: a test that compares two pictures of it stops the clock, or it fails when the minute turns between them
const stopped = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); const D = Date; window.Date = class extends D { constructor(...a) { super(...a); if (!a.length) { this.setHours(10); this.setMinutes(10); } } }; };
// every oscillator that starts, and every sound file asked for
const EARS = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); window.heard = 0; window.files = []; const s = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function () { window.heard++; return s.apply(this, arguments); }; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.files.push(this.src); return p.apply(this, arguments); }; };
const heard = pg => pg.evaluate(() => { const n = window.heard; window.heard = 0; return n; });

test('CA-7: the tile is the first of the accessories, in three languages; a tap puts the phone on and opens its screen; every way back works; one visit is one undo', { timeout: 120000 }, async () => {
  for (const lang of Object.keys(LANG)) await open({ lang, init: noFull }, async pg => {
    await gear(pg); assert.equal(await pg.$eval('#options button', b => b.getAttribute('aria-label')), ['Celular', 'Phone', 'Móvil'][LANG[lang]]); assert.equal(await pg.getAttribute(TILE, 'aria-pressed'), 'false');
    assert.ok(await pg.$eval(TILE + ' canvas', c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 99) n++; return n / (c.width * c.height); }) > 0.2, 'the picture of the phone');
    const before = await look(pg); await pg.evaluate(() => { window.sizes = []; const see = () => { const s = PurpurinaPhoneScreen.state(); if (s.open) window.sizes.push(s.box[3]); if (window.sizes.length < 200) requestAnimationFrame(see); }; see(); }); await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); await calm(pg); const sizes = await pg.evaluate(() => window.sizes), big = (await state(pg)).box[3]; assert.ok(sizes[0] < big * 0.6 && sizes.every((v, i) => !i || v >= sizes[i - 1] - 1), 'it grows: ' + sizes.map(Math.round)); assert.notEqual((await look(pg)).phone, 'none');
    assert.deepEqual(await pg.$$eval('#phoneTabs button', l => l.map(b => b.getAttribute('aria-label'))), [['Modelo', 'Capinha', 'Nome', 'Adesivos', 'Fundo', 'Toque'], ['Model', 'Case', 'Name', 'Stickers', 'Wallpaper', 'Ringtone'], ['Modelo', 'Funda', 'Nombre', 'Pegatinas', 'Fondo', 'Tono']][LANG[lang]]);
    for (const [id, names] of Object.entries({ btPhoneTurn: ['Virar', 'Turn over', 'Girar'], btPhonePlay: ['Brincar', 'Play', 'Jugar'], btPhoneDone: ['Pronto', 'Done', 'Listo'] })) assert.equal(await pg.getAttribute('#' + id, 'aria-label'), names[LANG[lang]], id);
    await pick(pg, 'classic'); await pick(pg, 'red', '#phoneColors'); await tab(pg, 'case'); await pick(pg, 'cat');
    await pg.click('#btPhoneDone'); await pg.waitForSelector('#estudio.ativa'); await ready(pg, '#studioStage'); assert.equal(await pg.getAttribute('#tabs [data-id=gear]', 'aria-selected'), 'true'); assert.equal(await pg.getAttribute(TILE, 'aria-pressed'), 'true'); await pg.waitForFunction(() => PaintedStage.of(document.querySelector('#studioStage')).look.phone === 'classic');
    if (!await pg.isVisible('#btDesfazer')) await pg.click('#btFerramentas'); await pg.click('#btDesfazer'); assert.deepEqual(await look(pg), before, 'one visit, one undo'); assert.ok(await pg.isDisabled('#btDesfazer'));
    if (lang !== 'pt') return;
    await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); await pg.goBack(); await pg.waitForSelector('#estudio.ativa'); await ready(pg, '#studioStage'); assert.notEqual((await look(pg)).phone, 'none'); assert.equal(await pg.getAttribute('#tabs [data-id=gear]', 'aria-selected'), 'true');
    await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); await calm(pg); await pg.click('.bolinho-nav .bn-casa'); await pg.waitForSelector('#menu.ativa'); await ready(pg, '#menuStage'); assert.equal((await state(pg)).open, false, 'nothing left behind');
  });
});

test('CA-8: every item and colour of every tab changes the phone, is marked, and the right side shows; "no phone" takes it off', { timeout: 180000 }, async () => {
  await open({ init: noFull }, async pg => {
    await enter(pg); const names = l => l.map(x => x.name[0]);
    const TABS = { model: ['phone', T.MODELS, 'phoneColor', 0], case: ['phoneCase', [{ id: 'none' }, ...T.CASES], 'caseColor', 1], wall: ['wall', T.WALLS, null, 0], ring: ['ring', T.RINGS, null, 0] };
    assert.deepEqual((await pg.$$eval('#phoneOptions button', l => l.map(b => b.getAttribute('aria-label')))).slice(1), names(T.MODELS)); assert.equal(await pg.getAttribute('#phoneOptions button', 'aria-label'), 'Sem celular');
    await tab(pg, 'case'); await pick(pg, 'plain'); for (const [id, [key, list, color, side]] of Object.entries(TABS)) { await tab(pg, id);
      for (const x of list) { await pg.click(`#phoneOptions [data-id=${x.id}]`); assert.equal((await look(pg))[key], x.id); assert.equal(await pg.getAttribute(`#phoneOptions [data-id=${x.id}]`, 'aria-pressed'), 'true', x.id); assert.equal(await pg.locator('#phoneOptions [aria-pressed=true]').count(), 1); } await calm(pg); assert.equal(Math.round((await state(pg)).turn), side, id);
      if (id === 'case') await pick(pg, 'plain'); assert.equal(await pg.isVisible('#phoneColors'), !!color, id); if (color) for (const c of T.COLORS) { await pg.click(`#phoneColors [data-id=${c.id}]`); assert.equal((await look(pg))[color], c.id); assert.equal(await pg.getAttribute(`#phoneColors [data-id=${c.id}]`, 'aria-pressed'), 'true'); } }
    await tab(pg, 'case'); await pick(pg, 'none'); assert.equal(await pg.isVisible('#phoneColors'), false, 'no case, no colour of the case');
    // turning over, opening and closing: only the ones that fold or slide
    await tab(pg, 'model'); for (const m of T.MODELS) { await pick(pg, m.id); assert.equal(await pg.isVisible('#btPhoneOpen'), !!m.fold, m.id); if (!m.fold) continue; const was = Math.round((await state(pg)).fold); assert.equal(await pg.getAttribute('#btPhoneOpen', 'aria-label'), was ? 'Fechar' : 'Abrir'); await pg.click('#btPhoneOpen'); await calm(pg); assert.equal(Math.round((await state(pg)).fold), 1 - was, m.id); assert.equal(await pg.getAttribute('#btPhoneOpen', 'aria-label'), was ? 'Abrir' : 'Fechar'); }
    const side = (await state(pg)).turn; await pg.click('#btPhoneTurn'); await calm(pg); assert.equal((await state(pg)).turn, 1 - side); await pg.click('#btPhoneTurn'); await calm(pg); assert.equal((await state(pg)).turn, side);
    await pg.click('#phoneOptions [data-id=none]'); await pg.waitForSelector('#estudio.ativa'); assert.equal((await look(pg)).phone, 'none'); await ready(pg, '#studioStage'); await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); assert.equal((await look(pg)).phone, 'brick', 'it comes back the way it was');
  });
});

test('CA-9: stickers: a tap sticks one, the finger moves it, out of the phone or 🗑 takes it off, 8 at the most, and they stay', { timeout: 120000 }, async () => {
  await open({ init: noFull }, async pg => {
    await enter(pg); await tab(pg, 'stickers'); assert.deepEqual(await pg.$$eval('#phoneOptions button', l => l.map(b => b.getAttribute('aria-label'))), T.STICKERS.map(x => x.name[0])); assert.equal(Math.round((await state(pg)).turn), 1); assert.equal(await pg.isVisible('#btPhoneTrash'), false);
    const on = async () => T.read((await look(pg)).stickers), where = async i => (await state(pg)).stickers[i], drag = async (i, x, y) => { const [a, b] = await where(i); await pg.mouse.move(a, b); await pg.mouse.down(); await pg.mouse.move((a + x) / 2, (b + y) / 2, { steps: 4 }); await pg.mouse.move(x, y, { steps: 4 }); await pg.mouse.up(); };
    await pick(pg, 'unicorn'); await pick(pg, 'panda'); let l = await on(); assert.deepEqual(l.map(q => T.STICKERS[q.n].id), ['unicorn', 'panda']); assert.ok(Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) > 0.2, 'not one over the other'); assert.equal(await pg.isVisible('#btPhoneTrash'), true);
    const [x, y, w, h] = (await state(pg)).box; await drag(1, x + w * 0.7, y + h * 0.8); const [a, b] = await where(1); assert.ok(Math.hypot(a - x - w * 0.7, b - y - h * 0.8) < 14, 'it stays where the finger left it'); assert.equal((await on()).length, 2);
    await drag(1, 6, y + h * 0.5); l = await on(); assert.deepEqual(l.map(q => T.STICKERS[q.n].id), ['unicorn'], 'dragged out');
    for (let i = 0; i < 7; i++) await pick(pg, T.STICKERS[i + 8 > 15 ? 0 : i + 8].id); assert.equal((await on()).length, 8); const full = (await look(pg)).stickers; await pick(pg, 'heart'); assert.equal((await look(pg)).stickers, full); assert.ok(await pg.isVisible('#recado')); await pg.click('#btPhoneTrash'); assert.equal((await on()).length, 7);
    const kept = (await look(pg)).stickers; await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await enter(pg); assert.equal((await look(pg)).stickers, kept);
    // on the closed book and on the open one the finger holds the same sticker
    await pick(pg, 'fold'); await tab(pg, 'stickers'); const [c, d] = await where(0), r = (await state(pg)).box; assert.ok(c > r[0] && c < r[0] + r[2] && d > r[1] && d < r[1] + r[3]);
  });
});

test('CA-10 and CA-11: playing: the options leave, the phone fills the screen, keys beep and write, calls, music and camera answer; rings stop the music, and it comes back', { timeout: 240000 }, async () => {
  await open({ init: EARS }, async pg => {
    await enter(pg); const key = id => pg.click(`#phoneKeys [data-id="${id}"]`), typed = async () => (await state(pg)).typed;
    for (const m of T.MODELS) { await pick(pg, m.id); if ((await state(pg)).fold < 0.5) { await pg.click('#btPhoneOpen'); await calm(pg); } await pg.click('#btPhonePlay'); await calm(pg); assert.equal(await pg.isVisible('#phonePanel'), false); assert.equal(await pg.getAttribute('#btPhonePlay', 'aria-label'), 'Enfeitar');
      const s = await state(pg), [, , w, h] = s.box, [, , W, H] = s.area; assert.ok(Math.max(w / W, h / H) >= 0.85, `${m.id} fills ${(w / W).toFixed(2)} x ${(h / H).toFixed(2)}`); if (!m.keys) await key('dial'); await heard(pg);
      for (const k of ['7', '0', '#']) { await key(k); assert.ok(await heard(pg) >= 1, m.id + ' key ' + k + ' makes no sound'); } assert.equal(await typed(), '70#', m.id); const small = await pg.$$eval('#phoneKeys button', l => l.filter(b => /^[0-9*#]$/.test(b.dataset.id)).map(b => b.getBoundingClientRect()).filter(r => r.width < 34 || r.height < 34).length); assert.equal(small, 0, m.id + ' keys too small');
      await key('call'); assert.equal((await state(pg)).calling, true, m.id); assert.ok(await heard(pg) >= 1); await key('end'); assert.deepEqual([(await state(pg)).calling, await typed()], [false, ''], m.id);
      if (!m.keys) { await key('home'); assert.equal((await state(pg)).app, 'home'); await key('camera'); await pg.waitForFunction(() => PurpurinaPhoneScreen.state().face); await key('shot'); await key('home'); await key('music'); await key('play'); assert.equal((await state(pg)).ringing, true); await key('play'); assert.equal((await state(pg)).ringing, false); await key('home'); }
      await pg.click('#btPhonePlay'); await calm(pg); assert.equal(await pg.isVisible('#phonePanel'), true); }
    // every ring is heard; the song of the game waits and comes back; leaving the screen or muting stops it
    await tab(pg, 'ring'); for (const r of T.RINGS) { await heard(pg); await pg.evaluate(() => { window.files = []; }); await pg.click(`#phoneOptions [data-id=${r.id}]`); assert.equal((await state(pg)).ringing, true); await pg.waitForFunction(() => window.heard > 1 || window.files.length, null, { timeout: 4000 }); }
    await pg.evaluate(() => { window.pauses = []; PurpurinaSom.musica(true); }); await pg.click('#phoneOptions [data-id=frog]'); assert.equal(await pg.evaluate(() => PurpurinaSom.hushed()), true); await pg.click('#btPhoneDone'); await pg.waitForSelector('#estudio.ativa'); assert.equal(await pg.evaluate(() => PurpurinaSom.hushed()), false); await pg.waitForTimeout(300); assert.equal((await state(pg)).ringing, false);
    await ready(pg, '#studioStage'); await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); await calm(pg); await tab(pg, 'ring'); await pg.evaluate(() => { PurpurinaSom.musica(false); if (PurpurinaSom.ligado()) PurpurinaSom.alternar(); }); await pg.waitForTimeout(600); await heard(pg); await pg.click('#phoneOptions [data-id=robot]'); await pg.waitForTimeout(700); assert.equal(await heard(pg), 0, 'muted');
  });
});
test('CA-11: a ring ends by itself and the song of the game comes back', { timeout: 60000 }, async () => {
  await open({ init: EARS }, async pg => { await enter(pg); await tab(pg, 'ring'); await pg.evaluate(() => PurpurinaSom.musica(true)); await pg.click('#phoneOptions [data-id=bell]'); assert.equal(await pg.evaluate(() => PurpurinaSom.hushed()), true); await pg.waitForFunction(() => !PurpurinaPhoneScreen.state().ringing && !PurpurinaSom.hushed(), null, { timeout: 16000 }); });
});

const SEE = () => { const on = [...document.querySelectorAll('#celular button')].filter(b => b.offsetParent && !b.closest('#phoneKeys')).map(b => [b.id || b.dataset.id, b.getBoundingClientRect(), b]), bar = document.querySelector('.bolinho-nav'), n = bar && !bar.hidden && bar.getBoundingClientRect(), [x, y, w, h] = PurpurinaPhoneScreen.state().box, fixed = on.filter(([, , b]) => !b.closest('#phoneOptions, #phoneColors')), over = (r, a, b, c, d) => r.left < c - 1 && r.right > a + 1 && r.top < d - 1 && r.bottom > b + 1;
  return { side: Math.max(0, document.documentElement.scrollWidth - innerWidth), out: fixed.filter(([, r]) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).map(x => x[0]), phone: x < -1 || y < -1 || x + w > innerWidth + 1 || y + h > innerHeight + 1 ? [x, y, w, h].map(Math.round) : 0, small: fixed.filter(([, r]) => r.width < 38 || r.height < 38).map(x => x[0]), cut: [...document.querySelectorAll('#celular .t')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent),
    nav: n ? fixed.filter(([, r]) => over(r, n.left, n.top, n.right, n.bottom)).map(x => x[0]) : [], covered: fixed.filter(([, r]) => over(r, x, y, x + w, y + h)).map(x => x[0]), hit: fixed.flatMap(([a, r], i) => fixed.slice(i + 1).filter(([, s]) => over(r, s.left, s.top, s.right, s.bottom)).map(([b]) => a + '/' + b)), none: document.querySelectorAll('#phoneOptions button').length && document.querySelector('#phonePanel').offsetParent ? (() => { const b = document.querySelector('#phoneOptions button').getBoundingClientRect(); return b.bottom > innerHeight || b.width < 60; })() : false }; };
const FINE = { side: 0, out: [], phone: 0, small: [], cut: [], nav: [], covered: [], hit: [], none: false };
for (const lang of Object.keys(LANG)) test('CA-12: phone upright and lying, iPad, computer, TV of 2021: nothing cut, covered or sideways (' + lang + ')', { timeout: 240000 }, async () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'estilo.css'), 'utf8').replace(/aspect-ratio/g, 'x-aspect').replace(/inset:/g, 'x-inset:').replace(/100dvh/g, 'x');
  for (const old of [false, true]) await open({ lang, init: noFull, ctx: { viewport: { width: 390, height: 844 } }, route: old ? pg => pg.route('**/purpurina-nova/estilo.css', r => r.fulfill({ contentType: 'text/css', body: css })) : null }, async pg => { await enter(pg); const bad = [];
    for (const [w, h] of old ? [[1280, 720], [1920, 1080]] : [[320, 568], [360, 640], [390, 844], [412, 915], [667, 375], [844, 390], [768, 1024], [820, 1180], [1024, 690], [1180, 820], [1280, 720], [1440, 800], [1920, 969]]) { await pg.setViewportSize({ width: w, height: h });
      for (const m of ['maxi', 'fold', 'brick', 'smooth']) { await pg.click('#phoneTabs [data-id=model]'); await pg.click(`#phoneOptions [data-id=${m}]`); for (const t of m === 'smooth' ? ['model', 'case', 'stickers', 'ring'] : ['model']) { await pg.click(`#phoneTabs [data-id=${t}]`); if (t === 'case') await pg.click('#phoneOptions [data-id=bunny]'); if (t === 'stickers') await pg.click('#phoneOptions [data-id=star]'); await calm(pg); const r = await pg.evaluate(SEE); if (JSON.stringify(r) !== JSON.stringify(FINE)) bad.push([w, h, m, t, JSON.stringify(r)].join(' ')); const s = await state(pg); if (Math.max(s.box[3] / h, s.box[2] / w) < (h > w ? 0.38 : 0.45)) bad.push([w, h, m, t, 'small', s.box.map(Math.round)].join(' ')); }
        await pg.click('#btPhonePlay'); await calm(pg); const r = await pg.evaluate(SEE); if (JSON.stringify(r) !== JSON.stringify(FINE)) bad.push([w, h, m, 'playing', JSON.stringify(r)].join(' ')); await pg.click('#btPhonePlay'); await calm(pg); } }
    assert.deepEqual(bad, []); });
});

test('CA-13: with the arrows alone: from the tile to the keys and back; the numbers of the remote write', { timeout: 90000 }, async () => {
  await open({ query: '?tv=sim', init: noFull, ctx: { viewport: { width: 1280, height: 720 }, hasTouch: false }, enter: false }, async pg => {
    await pg.waitForSelector('#tv.ativa'); await pg.click('#btTvControle'); await pg.waitForSelector('#menu.ativa'); await studio(pg); await pg.click('#tabs [data-id=gear]'); await pg.focus(TILE); await pg.keyboard.press('Enter'); await pg.waitForSelector('#celular.ativa'); await calm(pg); await pick(pg, 'classic');
    const at = () => pg.evaluate(() => { const a = document.activeElement; return a && document.querySelector('#celular').contains(a) ? a.dataset.id || a.id : ''; }), all = await pg.$$eval('#celular button', l => l.filter(b => b.offsetParent).map(b => b.dataset.id || b.id)); await pg.waitForTimeout(100);
    const first = await at(), reached = new Set([first]), next = [first]; assert.ok(first, 'something has the focus');
    while (next.length) { const from = next.shift(); for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) { await pg.evaluate(id => [...document.querySelectorAll('#celular button')].find(x => (x.dataset.id || x.id) === id).focus(), from); await pg.keyboard.press(k); const now = await at(); if (now && !reached.has(now)) { reached.add(now); next.push(now); } } }
    assert.deepEqual(all.filter(id => !reached.has(id)), []);
    await pg.keyboard.press('5'); await pg.keyboard.press('3'); assert.equal((await state(pg)).typed, '53'); await pg.focus('#phoneKeys [data-id="9"]'); await pg.keyboard.press('Enter'); assert.equal((await state(pg)).typed, '539');
    await pg.keyboard.press('Escape'); await pg.waitForSelector('#estudio.ativa');
  });
});

test('CA-14: the TV shows the phone chosen on the phone', { timeout: 60000 }, async () => {
  await open({ query: '?tv=sim&teste', enter: false, ctx: { viewport: { width: 1280, height: 720 } } }, async (tv, page) => {
    await tv.waitForSelector('#tv.ativa'); const code = await tv.textContent('#tvCodigo'), ph = await page('?teste'); await ph.setViewportSize({ width: 390, height: 844 }); await ph.click('#btEntrar'); await ph.click('#btTV'); await ph.fill('#codigoTV', code); await ph.fill('#nomeTV', 'Lia'); await ph.click('#btConectar');
    await ph.waitForSelector('#estudio.ativa', { timeout: 15000 }); await ready(ph, '#studioStage'); await ph.click('#tabs [data-id=gear]'); await ph.click(TILE); await ph.waitForSelector('#celular.ativa'); await calm(ph); await pick(ph, 'shell'); await tab(ph, 'stickers'); await pick(ph, 'panda');
    await tv.waitForFunction(() => { const c = document.querySelector('.tv-palco canvas'), s = c && PaintedStage.of(c); return s && s.look && s.look.phone === 'shell' && s.look.stickers.length === 3; }, null, { timeout: 20000 });
  });
});

test('CA-15: with less motion the wallpaper stands still and nothing zooms; a frame is quick', { timeout: 60000 }, async () => {
  await open({ init: noFull, ctx: { reducedMotion: 'reduce' } }, async pg => { await gear(pg); await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); assert.equal((await state(pg)).still, true); const shot = () => pg.evaluate(() => document.querySelector('#phoneStage').toDataURL().length + document.querySelector('#phoneStage').toDataURL().slice(-4000)); const a = await shot(); await pg.waitForTimeout(500); assert.equal(await shot(), a); });
  await open({ init: noFull }, async pg => { await enter(pg); for (const w of T.WALLS) { await tab(pg, 'wall'); await pick(pg, w.id); const ms = await pg.evaluate(() => { const l = []; for (let i = 0; i < 20; i++) { const t = performance.now(); PurpurinaPhoneScreen.frame(performance.now() + i * 50); l.push(performance.now() - t); } return l.sort((a, b) => a - b)[10]; }); assert.ok(ms < 8, w.id + ' ' + ms.toFixed(1) + ' ms'); } });
});
test('CA-17: in the studio the whole phone is in the picture, in every age, upright and lying', { timeout: 240000 }, async () => {
  const bad = []; await open({ init: () => { Element.prototype.requestFullscreen = () => Promise.resolve(); } }, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=gear]'); await pg.waitForTimeout(900);
    for (const [who, age] of [['girl', 'little'], ['girl', 'kid'], ['girl', 'teen'], ['girl', 'grown'], ['boy', 'little'], ['boy', 'grown']]) for (const [w, h] of [[390, 844], [320, 568], [844, 390], [820, 1180]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(120);
      const r = await pg.evaluate(async e => { const c = document.querySelector('#studioStage'), S = PaintedStage.of(c); await S.wear(PaintedLook.clean(e)); S.restart(); await new Promise(r => setTimeout(r, 700)); const d = document.createElement('canvas'), g = d.getContext('2d'); d.width = c.width; d.height = c.height; g.drawImage(c, 0, 0); const q = g.getImageData(0, 0, d.width, d.height).data; let edge = 0, all = 0; for (let i = 0; i < q.length; i += 4) if (q[i] > 150 && q[i + 1] < 80 && q[i + 2] < 100) { all++; if (i / 4 % d.width < 3) edge++; } return { edge, all: Math.round(all / d.width / d.height * 1e4), time: S.time() % 24 }; }, { ...L.fresh({ who, age }), phone: 'maxi', phoneColor: 'red', phoneCase: 'plain', caseColor: 'red', top: 'plain' });
      if (r.edge || r.all < 14) bad.push([who, age, w + 'x' + h, JSON.stringify(r)].join(' ')); } }); assert.deepEqual(bad, []);
});
test('CA-18: a saved look dresses her and leaves her phone as it is: a look from before the phone, or one with another phone', { timeout: 60000 }, async () => {
  const mine = { phone: 'maxi', phoneColor: 'red', phoneCase: 'cat', caseColor: 'mint', wall: 'sea', ring: 'frog', stickers: 'a00b99' }, old = { who: 'girl', top: 'plain', bottom: 'jeans', hair: 'loose' }, other = { ...L.fresh(), top: 'sun', phone: 'flip', wall: 'hearts' };
  await open({ init: noFull, store: { 'purpurinaNova.atual': { ...L.fresh(), ...mine }, 'purpurinaNova.looks': [{ id: 'a1', e: old }, { id: 'a2', e: other }] } }, async pg => {
    for (const [i, top] of [[0, 'plain'], [1, 'sun']]) { await pg.click('#btLooks'); await pg.waitForSelector('#looks.ativa'); await pg.locator('#listaLooks .vestir').nth(i).click(); await pg.waitForSelector('#estudio.ativa'); const e = await look(pg); assert.equal(e.top, top); assert.deepEqual(Object.fromEntries(Object.keys(mine).map(k => [k, e[k]])), mine); await pg.keyboard.press('Escape'); await pg.goBack().catch(() => {}); await pg.waitForSelector('#menu.ativa'); }
  });
});
test('CA-19: a small touch phone: the full-screen tab covers no key', { timeout: 120000 }, async () => {
  await open({ init: noFull, ctx: { viewport: { width: 320, height: 568 }, hasTouch: true } }, async pg => { await enter(pg); await pg.waitForSelector('.tela-inteira-bt.pequeno', { timeout: 15000 }); const bad = [];
    for (const m of T.MODELS) { await tab(pg, 'model'); await pick(pg, m.id); await calm(pg); if (m.fold && (await state(pg)).fold < 0.5) { await pg.click('#btPhoneOpen'); await calm(pg); } if (!m.keys) { await pg.click('#phoneKeys [data-id=dial]'); await pg.waitForFunction(() => [...document.querySelectorAll('#phoneKeys button')].some(b => b.dataset.id === '1')); await calm(pg); }
      bad.push(...(await pg.$$eval('#phoneKeys button', (l, m) => l.filter(b => { const r = b.getBoundingClientRect(); return [0.12, 0.5].some(q => document.elementFromPoint(r.left + r.width * q, r.top + r.height / 2) !== b); }).map(b => m + ' ' + b.dataset.id), m.id))); } assert.deepEqual(bad, []); });
});
test('CA-20: the tile of the accessories shows the phone as it is: after an undo, and with the stickers from the start', { timeout: 60000 }, async () => {
  const tile = pg => pg.evaluate(() => { const c = document.querySelector('#options [data-id=phone] canvas'); return [...c.getContext('2d').getImageData(0, 0, c.width, c.height).data]; }), far = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  await open({ init: stopped, store: { 'purpurinaNova.atual': { ...L.fresh(), phone: 'maxi', wall: 'hearts' } } }, async pg => { await enter(pg); await pick(pg, 'classic'); await pg.click('#btPhoneDone'); await pg.waitForSelector('#estudio.ativa'); const a = await tile(pg); await pg.evaluate(() => document.querySelector('#btDesfazer').click()); await pg.waitForTimeout(300); assert.ok(far(await tile(pg), a) > 200, 'undo'); });
  await open({ init: stopped, store: { 'purpurinaNova.atual': { ...L.fresh(), phone: 'maxi', wall: 'pets' } } }, async pg => { await gear(pg); assert.equal(await pg.evaluate(() => new Date().getMinutes() + ':' + (Date.now() > 1e12)), '10:true', 'the clock of the page was to be stopped'); await pg.evaluate(() => PaintedStage.picture('painted/phone-stickers')); await pg.waitForTimeout(300); const a = await tile(pg); await pg.click(TILE); await pg.waitForSelector('#celular.ativa'); await calm(pg); await pg.click('#btPhoneDone'); await pg.waitForSelector('#estudio.ativa'); await pg.waitForTimeout(300); assert.ok(far(await tile(pg), a) < 60, 'the pets of the wallpaper are there from the start'); });
});
