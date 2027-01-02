// The name on the back of the phone case: the text, where it goes, the letter, the finger, the keyboard. Spec: docs/specs/purpurina-celular.md (RN-20 to RN-25, CA-51 to CA-63).
// The repository is public: no name of a child here, only made-up words. Run from the repository root: node --test purpurina-nova/teste/celular-nome.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-rig.js'); require('../dances.js');
const L = require('../painted-look.js'), T = require('../phone.js'), game = path.resolve(__dirname, '..');
const { open, studio, look } = require('./apoio/pagina.js');
const SHORT = 'Zuli', LONG = 'Zulimão Ñeçá', SAFE = /^[\p{L}\p{N} .!'-]*$/u, FIELDS = ['caseName', 'nameAt', 'nameColor'];
const MINE = { phone: 'flip', phoneColor: 'mint', phoneCase: 'bunny', caseColor: 'yellow', wall: 'sea', ring: 'box', stickers: 'a0zdhh', caseName: LONG, nameAt: '7s5k', nameColor: 'gold' };
const only = e => Object.fromEntries(FIELDS.map(k => [k, e[k]])), mine = more => L.clean({ ...L.fresh(), ...MINE, ...more });
const LANG = { pt: 0, en: 1, es: 2 }, state = pg => pg.evaluate(() => PurpurinaPhoneScreen.state()), calm = pg => pg.waitForFunction(() => PurpurinaPhoneScreen.state().still, null, { timeout: 8000 });
const noFull = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); };
const enter = async pg => { await studio(pg); await pg.click('#tabs [data-id=gear]'); await pg.click('#options [data-id=phone]'); await pg.waitForSelector('#celular.ativa'); await calm(pg); };
const tab = async (pg, id) => { await pg.click(`#phoneTabs [data-id=${id}]`); await calm(pg); }, write = async (pg, text) => { await pg.fill('#phoneName', text); await calm(pg); };

test('CA-51: the name is cleaned wherever it comes from; a wrong place or colour becomes the one of a new phone; the message to the TV takes it whole', () => {
  assert.equal(typeof T.nameOf, 'function', 'PurpurinaPhone.nameOf'); const N = T.nameOf;
  assert.equal(N('  Zuli   Mão  '), 'Zuli Mão'); assert.equal(N(LONG), LONG); assert.equal(N("Zu-li d'Ñá!"), "Zu-li d'Ñá!"); assert.equal(N('Zuli💖🦄'), 'Zuli'); assert.equal(N('Zu\nli\t\u200b'), 'Zuli');
  for (const bad of [5, null, undefined, {}, [], true, '   ', '💖', '<>']) assert.equal(N(bad), '', String(bad));
  for (const x of ['<img src=x onerror=alert(1)>', '"; drop table --', 'Zuli</b><script>', 'a'.repeat(40), 'Ñ'.repeat(30), ' . ! - ', '𝒵𝓊𝓁𝒾 '.repeat(9), '{{7*7}}&amp;']) { const v = N(x); assert.match(v, SAFE, x); assert.ok([...v].length <= 12, x + ' -> ' + v); assert.equal(v, v.trim()); assert.equal(N(v), v, 'twice is the same: ' + x); }
  assert.deepEqual(only(L.fresh()), { caseName: '', nameAt: T.NAME.at, nameColor: 'white' }); assert.deepEqual(only(L.clean({ top: 'plain' })), only(L.fresh()), 'a look from before the name');
  assert.deepEqual(only(mine()), only(MINE)); assert.deepEqual(L.clean(mine()), mine());
  for (const at of ['zz', 5, null, 'h', 'hkzzz', 'hk!!', 'hkzz', 'HKJI', '<b>x']) assert.equal(mine({ nameAt: at }).nameAt, T.NAME.at, 'place ' + at); assert.equal(mine({ nameColor: 'nope' }).nameColor, 'white'); assert.match(mine({ caseName: '<img src=x onerror=1>' }).caseName, SAFE);
  const q = T.spot('7s5k'); assert.ok(q.x >= 0 && q.x <= 1 && q.y >= 0 && q.y <= 1 && q.a >= 0 && q.a < 360); assert.equal(T.code(q), '7s5k'); assert.equal(T.code({ x: 9, y: -3, a: 725 }), T.code({ x: 1, y: 0, a: 5 }), 'never out of the back, and the angle goes round');
  for (const k of FIELDS) assert.ok(!L.same(mine(), mine({ [k]: k === 'caseName' ? SHORT : k === 'nameAt' ? T.NAME.at : 'red' })), 'another ' + k + ' is another look');
  assert.match(fs.readFileSync(path.join(game, 'viajar.js'), 'utf8'), /L\.clean\(Object\.assign\(\{\}, bruto, \{ phone: 'none' \}\)\)/, 'RN-25: the character travels to the other games without the phone, so without the name');
  const V = require('../sala.js').validar; assert.deepEqual(only(L.clean(V({ t: 'visual', id: 'a1', e: mine() }).e)), only(MINE)); assert.doesNotMatch(V({ t: 'visual', id: 'a1', e: { caseName: 'Zu<li>&"x' } }).e.caseName, /[<>&"]/);
});
test('CA-52: the name is hers: sets, surprise, girl or boy and challenges leave it as it is; starting over keeps it', () => {
  const e = mine(); for (const s of L.SETS) assert.deepEqual(only(L.clean(L.wear(e, s))), only(MINE), s.id); for (let i = 0; i < 40; i++) assert.deepEqual(only(L.random(e)), only(MINE)); assert.deepEqual(only(L.turn(e, 'boy')), only(MINE)); for (const c of L.CHALLENGES) assert.deepEqual(only(L.start(c, e)), only(MINE), c.id);
  assert.deepEqual(only(L.fresh(e)), only(MINE)); assert.deepEqual(only(L.phoneOf(e)), only(MINE), 'it is part of the phone');
});
test('CA-58: the letter and its license are kept for no internet, and the letter is light', () => {
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"')); for (const f of ['fontes/dancing-script.woff2', 'fontes/OFL-dancing-script.txt']) { assert.ok(list.includes(f), f); assert.ok(fs.existsSync(path.join(game, f)), f); }
  assert.ok(fs.statSync(path.join(game, 'fontes/dancing-script.woff2')).size < 80 * 1024); assert.match(fs.readFileSync(path.join(game, 'fontes/OFL-dancing-script.txt'), 'utf8'), /SIL Open Font License, Version 1\.1/); assert.match(fs.readFileSync(path.join(game, 'CREDITOS.md'), 'utf8'), /Dancing Script/);
  assert.doesNotMatch(fs.readFileSync(path.join(game, 'estilo.css'), 'utf8') + fs.readFileSync(path.join(game, 'index.html'), 'utf8'), /fonts\.(googleapis|gstatic)/, 'nothing fetched from another site');
});
test('CA-53: every model, with and without a case, a short and a long name, five tilts: on the back and not on the front, inside the phone, in the right letter; no name = the drawing from before', { timeout: 240000 }, async () => {
  await open({}, async pg => {
    const bad = await pg.evaluate(async ([SHORT, LONG]) => { Date.prototype.getMinutes = () => 30; /* the clock on its screen: a minute that turns in the middle of the test changed the front */ const T = PurpurinaPhone, bad = [], art = await PaintedStage.picture('painted/phone-stickers'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), Z = 2; c.width = c.height = 300 * Z;
      if (!(await T.font()) || !document.fonts.check('700 20px "Dancing Script"')) bad.push('the letter did not come');
      const shot = (s, turn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(Z, Z); g.translate(70, 70); T.draw(g, s, { art, turn, open: T.MODELS.find(m => m.id === s.phone).fold === 'side' ? 0 : 1, t: 1 }); return g.getImageData(0, 0, c.width, c.height).data; };
      for (const m of T.MODELS) for (const k of ['none', 'hearts']) { const base = { phone: m.id, phoneColor: 'pink', phoneCase: k, caseColor: 'lilac', wall: 'bolt', ring: 'purpurina', stickers: 'a00' }, plain = shot(base, 1), front = shot(base, 0), open = m.fold === 'side' ? 0 : 1, [x, y, w, h] = T.bounds(base, open, 1);
        const blank = shot({ ...base, caseName: '', nameAt: '00zz', nameColor: 'red' }, 1); for (let i = 0; i < plain.length; i++) if (plain[i] !== blank[i]) { bad.push(m.id + ' ' + k + ': no name is not the drawing from before'); break; }
        for (const name of [SHORT, LONG]) for (const a of [0, 45, 90, 180, 270]) for (const colour of a ? ['white'] : ['white', 'black']) { const s = { ...base, caseName: name, nameAt: T.code({ x: a === 45 ? 0.95 : 0.5, y: 0.62, a }), nameColor: colour }, d = shot(s, 1), f = shot(s, 0), id = [m.id, k, name, a, colour].join(' '); let on = 0, out = 0, ahead = 0;
          for (let Y = 0; Y < c.height; Y++) for (let X = 0; X < c.width; X++) { const i = (Y * c.width + X) * 4; if (Math.abs(d[i] - plain[i]) + Math.abs(d[i + 1] - plain[i + 1]) + Math.abs(d[i + 2] - plain[i + 2]) + Math.abs(d[i + 3] - plain[i + 3]) > 24) { on++; const u = X / Z - 70, v = Y / Z - 70; if (u < x - 3 || u > x + w + 3 || v < y - 3 || v > y + h + 3) out++; } if (f[i] !== front[i] || f[i + 3] !== front[i + 3]) ahead++; }
          if (on < 60 * Z) bad.push(id + ': not seen (' + on + ')'); if (out) bad.push(id + ': ' + out + ' points out of the phone'); if (ahead) bad.push(id + ': on the front'); const q = T.label(s); if (!q || q.w > T.sheet(m)[2] + 0.5) bad.push(id + ': wider than the back ' + (q && q.w)); } }
      return bad; }, [SHORT, LONG]);
    assert.deepEqual(bad, []);
  });
});
for (const lang of Object.keys(LANG)) test('CA-54: the Name tab: six tabs, the back, typing, the colour, the bin; it fits every screen (' + lang + ')', { timeout: 240000 }, async () => {
  await open({ lang, init: noFull }, async pg => {
    await enter(pg); assert.deepEqual(await pg.$$eval('#phoneTabs button', l => l.map(b => b.getAttribute('aria-label'))), [['Modelo', 'Capinha', 'Nome', 'Adesivos', 'Fundo', 'Toque'], ['Model', 'Case', 'Name', 'Stickers', 'Wallpaper', 'Ringtone'], ['Modelo', 'Funda', 'Nombre', 'Pegatinas', 'Fondo', 'Tono']][LANG[lang]]);
    await tab(pg, 'name'); assert.equal((await state(pg)).turn, 1, 'the back'); assert.equal(await pg.inputValue('#phoneName'), ''); assert.ok((await pg.getAttribute('#phoneName', 'aria-label')).length > 3); assert.equal(await pg.isVisible('#btNameTrash'), false, 'nothing to throw away yet'); assert.equal((await state(pg)).name, null);
    const pixels = () => pg.$eval('#phoneStage', c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) n = (n * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) % 1000000007; return n; }), empty = await pixels();
    await write(pg, SHORT); assert.equal((await look(pg)).caseName, SHORT); assert.notEqual(await pixels(), empty, 'it shows on the phone'); assert.equal(await pg.isVisible('#btNameTrash'), true); assert.ok((await state(pg)).name, 'where it is');
    await write(pg, 'Zu<li>💖 ' + LONG); assert.equal((await look(pg)).caseName, T.nameOf('Zu<li>💖 ' + LONG)); assert.equal(await pg.inputValue('#phoneName'), (await look(pg)).caseName, 'what cannot be is taken out at once'); assert.ok([...(await look(pg)).caseName].length <= 12);
    await pg.waitForSelector('#phoneKeys [data-id=nameMove]', { state: 'attached' }); assert.deepEqual(await pg.$$eval('#phoneKeys button', l => l.map(b => b.getAttribute('aria-label'))), [['Mudar o nome de lugar', 'Inclinar o nome'], ['Move the name', 'Tilt the name'], ['Cambiar el nombre de sitio', 'Inclinar el nombre']][LANG[lang]]); assert.ok((await pg.textContent('#phoneNameTip')).length > 20 && (await pg.getAttribute('#btNameTrash', 'aria-label')).length > 5);
    await pg.click('#phoneColors [data-id=gold]'); assert.equal((await look(pg)).nameColor, 'gold'); assert.equal(await pg.getAttribute('#phoneColors [data-id=gold]', 'aria-pressed'), 'true'); assert.equal(await pg.inputValue('#phoneName'), (await look(pg)).caseName, 'the colour keeps the name');
    await pg.click('#btNameTrash'); assert.equal((await look(pg)).caseName, ''); assert.equal(await pg.inputValue('#phoneName'), ''); assert.equal(await pg.isVisible('#btNameTrash'), false);
    await write(pg, LONG); for (const [w, h] of [[320, 568], [360, 640], [390, 844], [844, 390], [568, 320], [768, 1024], [1024, 768], [1366, 768]]) { await pg.setViewportSize({ width: w, height: h }); await calm(pg);
      const out = await pg.evaluate(() => { const bad = [], see = (n, el, min) => { const r = el.getBoundingClientRect(); if (!el.offsetParent || r.width < min || r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(n + ' ' + [r.left, r.top, r.width, r.height].map(Math.round)); }; see('field', document.getElementById('phoneName'), 110); see('bin', document.getElementById('btNameTrash'), 36);
        const tabs = [...document.querySelectorAll('#phoneTabs button')]; tabs.forEach(b => { see('tab ' + b.dataset.id, b, 36); const t = b.querySelector('.t'); if (t.scrollWidth > t.clientWidth + 1) bad.push('tab ' + b.dataset.id + ' cut'); }); if (tabs.length !== 6) bad.push('tabs ' + tabs.length);
        const s = PurpurinaPhoneScreen.state(), [x, y, bw, bh] = s.box; if (x < -1 || y < -1 || x + bw > innerWidth + 1 || y + bh > innerHeight + 1 || bh < 120) bad.push('phone ' + [x, y, bw, bh].map(Math.round)); return bad; });
      assert.deepEqual(out, [], lang + ' ' + w + 'x' + h); }
  });
});
test('CA-55: the finger moves the name and turns its little ball, and it stays; out of the Name tab the name does not move', { timeout: 120000 }, async () => {
  await open({ init: noFull }, async pg => {
    await enter(pg); await tab(pg, 'name'); await write(pg, SHORT); const at = async () => (await state(pg)).name, where = async () => T.spot((await look(pg)).nameAt), drag = async (from, to) => { await pg.mouse.move(...from); await pg.mouse.down(); await pg.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 }); await pg.mouse.move(...to, { steps: 4 }); await pg.mouse.up(); await calm(pg); };
    const first = await where(), [x, y, w, h] = (await state(pg)).box; assert.deepEqual(first, T.spot(T.NAME.at), 'it starts at the place of a new phone');
    let n = await at(); const to = [x + w * 0.35, y + h * 0.8]; await drag(n.at, to); n = await at(); assert.ok(Math.hypot(n.at[0] - to[0], n.at[1] - to[1]) < 12, 'it goes with the finger: ' + n.at.map(Math.round) + ' asked ' + to.map(Math.round)); assert.equal((await where()).a, first.a, 'moving does not tilt');
    await drag(n.at, [x + w * 3, y - 200]); n = await at(); assert.ok(n.at[0] > x && n.at[0] < x + w && n.at[1] > y && n.at[1] < y + h, 'its middle stays on the back: ' + n.at.map(Math.round)); await drag(n.at, [x + w / 2, y + h * 0.55]);
    for (const [dx, dy, want] of [[0, 1, 90], [-1, 0, 180], [0, -1, 270], [1, 0, 0], [0.7071, 0.7071, 45]]) { n = await at(); const r = Math.hypot(n.ball[0] - n.at[0], n.ball[1] - n.at[1]); const end = [0, 180, -90, 90][n.end]; await drag(n.ball, [n.at[0] + dx * r, n.at[1] + dy * r]); const a = (await where()).a, off = Math.abs(((a - (want - end) + 900) % 360) - 180); assert.ok(off < 5, 'the finger at ' + want + ' degrees with the ball at the end ' + n.end + ', the name at ' + a); const m = await at(); assert.ok(Math.hypot(m.at[0] - n.at[0], m.at[1] - n.at[1]) < 3, 'turning does not move it'); }
    const kept = (await look(pg)).nameAt; await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); assert.equal((await look(pg)).nameAt, kept, 'it stays after closing'); assert.equal((await look(pg)).caseName, SHORT);
    await enter(pg); await tab(pg, 'name'); n = await at(); await tab(pg, 'stickers'); assert.equal((await state(pg)).name, null, 'only in its tab'); await drag(n.at, [n.at[0] + 6, n.at[1] + 60]); assert.equal((await look(pg)).nameAt, kept, 'out of the Name tab the finger does not move it'); assert.equal(Math.round((await state(pg)).turn), 1);
  });
});
test('CA-56: with the arrows alone: the field, the bin, the name and its ball; Enter moves and tilts; left and right stay in the field', { timeout: 90000 }, async () => {
  await open({ query: '?tv=sim', init: noFull, ctx: { viewport: { width: 1280, height: 720 }, hasTouch: false }, enter: false }, async pg => {
    await pg.waitForSelector('#tv.ativa'); await pg.click('#btTvControle'); await pg.waitForSelector('#menu.ativa'); await enter(pg); await tab(pg, 'name'); await write(pg, SHORT); await pg.waitForSelector('#phoneKeys [data-id=nameMove]', { state: 'attached' });
    const at = () => pg.evaluate(() => { const a = document.activeElement; return a && document.querySelector('#celular').contains(a) ? a.dataset.id || a.id : ''; }), all = await pg.$$eval('#celular button, #celular input', l => l.filter(b => b.offsetParent).map(x => x.dataset.id || x.id));
    for (const id of ['phoneName', 'btNameTrash', 'nameMove', 'nameTilt']) assert.ok(all.includes(id), id + ' can take the focus: ' + all);
    // from a button that is far from the field: the field must be reached too
    const reached = new Set(['btPhoneDone']), next = ['btPhoneDone']; while (next.length) { const from = next.shift(); for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) { await pg.evaluate(id => [...document.querySelectorAll('#celular button, #celular input')].find(x => (x.dataset.id || x.id) === id).focus(), from); await pg.keyboard.press(k); const now = await at(); if (now && !reached.has(now)) { reached.add(now); next.push(now); } } }
    assert.deepEqual(all.filter(id => !reached.has(id)), [], 'the arrows reach everything');
    await pg.focus('#phoneName'); await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('ArrowRight'); assert.equal(await at(), 'phoneName', 'left and right walk in the text'); await pg.keyboard.press('ArrowLeft'); await pg.keyboard.type('x'); assert.equal((await look(pg)).caseName, 'Zulxi', 'the arrow moved the place of writing'); await write(pg, SHORT);
    const where = async () => T.spot((await look(pg)).nameAt), places = [await where()]; await pg.focus('#phoneKeys [data-id=nameMove]'); for (let i = 0; i < 5; i++) { await pg.keyboard.press('Enter'); await calm(pg); places.push(await where()); }
    assert.equal(new Set(places.slice(1).map(q => q.x + ' ' + q.y)).size, 5, 'five places: ' + JSON.stringify(places)); assert.ok(places.every(q => q.a === places[0].a), 'moving does not tilt');
    await pg.focus('#phoneKeys [data-id=nameTilt]'); const a0 = (await where()).a; await pg.keyboard.press('Enter'); await calm(pg); assert.equal(((await where()).a - a0 + 360) % 360, 15); for (let i = 0; i < 23; i++) await pg.keyboard.press('Enter'); await calm(pg); assert.equal((await where()).a, a0, 'the whole way round');
  });
});
test('CA-57: in her hand the name is seen on the back of the phone, and only there; the photo takes it; one undo takes the visit back', { timeout: 180000 }, async () => {
  await open({ init: noFull }, async pg => {
    const out = await pg.evaluate(async ([SHORT]) => { const L = PaintedLook, S = PaintedStage, R = PaintedRig, look = more => L.clean({ ...L.fresh({ who: 'girl', age: L.AGES[2].id }), phone: 'maxi', phoneColor: 'pink', phoneCase: 'plain', caseColor: 'red', ...more });
      const [named, bare, other] = await Promise.all([look({ caseName: SHORT, nameColor: 'white' }), look({}), look({ caseName: SHORT, nameColor: 'white', nameAt: PurpurinaPhone.code({ x: 0.5, y: 0.3, a: 90 }) })].map(e => S.girl(e)));
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true }), P = S.idleAt(5, 0, 0, named.body), w = R.project(P.wrL), t = R.handTip(P, 'L');
      const shot = g => { S.show(x, { g }, { ...P, clock: P.clock + 0.3 }); S.show(x, { g }, P); return x.getImageData(0, 0, 720, 1280).data; }, a = shot(named), b = shot(bare), o = shot(other); let near = 0, far = 0, moved = 0;
      for (let i = 0; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (Math.abs(a[i] - o[i]) + Math.abs(a[i + 1] - o[i + 1]) + Math.abs(a[i + 2] - o[i + 2]) > 40) moved++; if (d > 40) { const X = i / 4 % 720, Y = Math.floor(i / 4 / 720); if (Math.hypot(X - (w[0] + t[0]) / 2, Y - (w[1] + t[1]) / 2 + 60) < 190) near++; else far++; } }
      const photo = async e => { const p = await S.still(e, 720, 1280, { alone: true, pose: 'stand' }); return p.getContext('2d').getImageData(0, 0, 720, 1280).data; }, p1 = await photo(named.e), p2 = await photo(bare.e); let inPhoto = 0; for (let i = 0; i < p1.length; i += 4) if (Math.abs(p1[i] - p2[i]) + Math.abs(p1[i + 1] - p2[i + 1]) + Math.abs(p1[i + 2] - p2[i + 2]) > 40) inPhoto++;
      return { up: (P.wrL[1] - P.tipL[1]) > 0, back: P.handL.all.palm === 0, near, far, moved, inPhoto }; }, [SHORT]);
    assert.ok(out.up && out.back, 'she holds it up and shows its back'); assert.ok(out.near > 25, 'the name is seen in her hand: ' + JSON.stringify(out)); assert.equal(out.far, 0, 'nothing else changes'); assert.ok(out.moved > 25, 'another place and tilt show in her hand'); assert.ok(out.inPhoto > 25, 'the photo takes the name');
    await enter(pg); const before = await look(pg); await tab(pg, 'name'); await write(pg, SHORT); await pg.click('#phoneColors [data-id=red]'); await pg.click('#btPhoneDone'); await pg.waitForSelector('#estudio.ativa'); assert.equal((await look(pg)).caseName, SHORT); await pg.click('#btFerramentas'); await pg.click('#btDesfazer'); assert.deepEqual(only(await look(pg)), only(before), 'one undo for the whole visit');
  });
});
test('CA-59 and CA-61: a keyboard that builds the word before it gives it shows every letter at once; writing in the middle of the name stays in the middle', { timeout: 120000 }, async () => {
  await open({ init: noFull }, async pg => {
    await enter(pg); await tab(pg, 'name'); await pg.focus('#phoneName'); const ime = await pg.context().newCDPSession(pg);
    for (const t of ['Z', 'Zu', 'Zul', 'Zuli']) { await ime.send('Input.imeSetComposition', { text: t, selectionStart: t.length, selectionEnd: t.length }); assert.equal((await look(pg)).caseName, t, 'CA-59: it shows while she writes'); assert.equal(await pg.inputValue('#phoneName'), t, 'the word being built is left alone'); }
    assert.equal(await pg.isVisible('#btNameTrash'), true); await calm(pg); assert.ok((await state(pg)).name, 'it is on the phone'); await ime.send('Input.insertText', { text: 'Zuli<b>' }); assert.equal(await pg.inputValue('#phoneName'), 'Zulib', 'tidied when the word is given'); assert.equal((await look(pg)).caseName, 'Zulib');
    const type = async (text, back, more) => { await write(pg, text); await pg.focus('#phoneName'); await pg.keyboard.press('End'); for (let i = 0; i < back; i++) await pg.keyboard.press('ArrowLeft'); await pg.keyboard.type(more); return pg.inputValue('#phoneName'); };
    assert.equal(await type('Zulimao', 3, 'xy'), 'Zulixymao', 'CA-61: in the middle'); assert.equal(await type('Abcdefghijkl', 11, 'XY'), 'AXYbcdefghij', 'CA-61: a full name: what does not fit leaves by the end'); assert.equal(await type('Ab cd', 3, ' zq'), 'Ab zqcd', 'CA-61: a second space'); assert.equal(await type('Zuli', 2, '<💖>w'), 'Zuwli', 'CA-61: what cannot be written');
    assert.equal((await look(pg)).caseName, 'Zuwli');
  });
});
test('CA-60: the little ball is always within reach, whatever the corner the name is taken to; CA-62: at the top the name is still seen', { timeout: 300000 }, async () => {
  await open({ init: noFull }, async pg => {
    await enter(pg); await tab(pg, 'name'); await write(pg, LONG); const bad = [], drag = async (a, b) => { await pg.mouse.move(...a); await pg.mouse.down(); await pg.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 3 }); await pg.mouse.move(...b, { steps: 3 }); await pg.mouse.up(); await calm(pg); };
    for (const [w, h] of [[360, 640], [390, 844], [844, 390], [1366, 768]]) { await pg.setViewportSize({ width: w, height: h }); await calm(pg);
      for (const phone of ['smooth', 'maxi', 'flip']) { await tab(pg, 'model'); await pg.click(`#phoneOptions [data-id=${phone}]`); await tab(pg, 'name');
        for (const [fx, fy] of [[0.98, 0.6], [0.02, 0.6], [0.5, 0.98], [0.5, 0.02], [0.5, 0.5]]) { const [x, y, bw, bh] = (await state(pg)).box; await drag((await state(pg)).name.at, [x + bw * fx, y + bh * fy]); const n = (await state(pg)).name, id = [w + 'x' + h, phone, fx, fy].join(' ');
          const under = await pg.evaluate(([a, b]) => { const e = document.elementFromPoint(a, b); return e ? e.id || e.className : 'out of the screen'; }, n.ball); if (under !== 'phoneStage' || n.ball[0] < 14 || n.ball[1] < 14 || n.ball[0] > w - 14 || n.ball[1] > h - 14) bad.push(id + ': the ball at ' + n.ball.map(Math.round) + ' is over ' + under);
          else { const r = Math.hypot(n.ball[0] - n.at[0], n.ball[1] - n.at[1]), was = T.spot((await look(pg)).nameAt).a, [ax, ay, aw, ah] = (await state(pg)).area, room = p => Math.min(p[0] - ax, ax + aw - p[0], p[1] - ay, ay + ah - p[1]), ways = [1, -1].map(d => [n.ball[0] - d * (n.ball[1] - n.at[1]) * 0.5, n.ball[1] + d * (n.ball[0] - n.at[0]) * 0.5]), way = room(ways[0]) >= room(ways[1]) ? 1 : -1, to = ways[way > 0 ? 0 : 1]; await drag(n.ball, to); const now = T.spot((await look(pg)).nameAt).a, turned = ((now - was + 540) % 360) - 180, m = (await state(pg)).name; if (Math.abs(turned - way * 26.5) > 6) bad.push(id + ': the ball turned it ' + turned + ' degrees, the finger went ' + way * 26.5); if (Math.hypot(m.ball[0] - to[0], m.ball[1] - to[1]) > r * 0.2 + 6) bad.push(id + ': the ball is not under the finger ' + m.ball.map(Math.round) + ' ' + to.map(Math.round)); await drag(m.ball, [m.at[0] + (m.ball[0] - m.at[0]) * 0.894 + way * (m.ball[1] - m.at[1]) * 0.447, m.at[1] + (m.ball[1] - m.at[1]) * 0.894 - way * (m.ball[0] - m.at[0]) * 0.447]); } } } }
    assert.deepEqual(bad, []);
    const seen = await pg.evaluate(async ([SHORT]) => { const T = PurpurinaPhone, out = [], c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 600; await T.font();
      const shot = s => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 600); g.scale(2, 2); g.translate(70, 70); T.draw(g, s, { turn: 1, open: T.MODELS.find(m => m.id === s.phone).fold === 'side' ? 0 : 1, t: 1 }); return g.getImageData(0, 0, 600, 600).data; }, differ = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24) n++; return n; };
      for (const m of T.MODELS) { const base = { phone: m.id, phoneColor: 'pink', phoneCase: 'plain', caseColor: 'lilac', wall: 'bolt', ring: 'purpurina', stickers: '', nameColor: 'white' }, plain = shot(base), at = y => differ(shot({ ...base, caseName: SHORT, nameAt: T.code({ x: 0.5, y, a: 0 }) }), plain); out.push([m.id, at(0), at(0.12), at(0.62)]); } return out; }, [SHORT]);
    for (const [id, top, high, low] of seen) { assert.ok(top > 0.3 * low && high > 0.3 * low, 'CA-62: ' + id + ' at the top ' + top + ' and a little lower ' + high + ' points, in the open ' + low); }
  });
});
test('CA-63: Enter in the field leaves the focus on a button of the phone screen, and the arrows go on from there', { timeout: 90000 }, async () => {
  await open({ query: '?tv=sim', init: noFull, ctx: { viewport: { width: 1280, height: 720 }, hasTouch: false }, enter: false }, async pg => {
    await pg.waitForSelector('#tv.ativa'); await pg.click('#btTvControle'); await pg.waitForSelector('#menu.ativa'); await enter(pg); await tab(pg, 'name'); const at = () => pg.evaluate(() => { const a = document.activeElement; return a && document.querySelector('#celular').contains(a) ? a.tagName + ' ' + (a.dataset.id || a.id) : ''; });
    for (const text of ['', SHORT]) { await write(pg, text); await pg.focus('#phoneName'); await pg.keyboard.press('Enter'); const a = await at(); assert.match(a, /^BUTTON ./, 'with "' + text + '" the focus went to ' + (a || 'nothing')); assert.equal((await look(pg)).caseName, text, 'Enter does not press the button it lands on'); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowUp'); assert.ok(await at(), 'the arrows go on'); }
  });
});
