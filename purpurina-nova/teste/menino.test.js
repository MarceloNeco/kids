// The boy and the four ages. Spec: docs/specs/purpurina-personagem-pintada.md, section 12.
// Run from the repository root: node --test purpurina-nova/teste/menino.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look, MEASURE } = require('./apoio/pagina.js');
const AGES = ['little', 'kid', 'teen', 'grown'], NEW = { top: ['football', 'suit', 'hero', 'dino', 'plaid', 'astro'], bottom: ['football', 'suit', 'hero', 'cargo', 'shorts', 'astro'] }, HIS = ['short', 'curls', 'buzz', 'spiky', 'quiff', 'afro'];
const boy = o => L.clean({ ...L.fresh(), who: 'boy', hair: 'short', top: 'football', bottom: 'football', ...o });
const his = (list, id) => L.by(list, id).boy;
const bench = fn => open({ enter: false }, async pg => { await pg.evaluate(src => { window.MEASURE = eval('(' + src + ')'); }, MEASURE.toString()); await fn(pg); });

test('CD-4 and CD-6: who and age are part of the look; each one has the right lists', () => {
  assert.deepEqual(L.WHO.map(x => x.id), ['girl', 'boy']); assert.deepEqual(L.AGES.map(x => x.id), AGES);
  assert.deepEqual([L.fresh().who, L.fresh().age], ['girl', 'kid']); assert.deepEqual([L.clean({ top: 'plain' }).who, L.clean({ who: 'x', age: '9' }).age], ['girl', 'kid']);
  for (const k of ['top', 'bottom']) for (const id of NEW[k]) assert.ok(his(k === 'top' ? L.TOPS : L.BOTTOMS, id), id);
  const g = L.fresh(), b = boy();
  assert.deepEqual(L.shown('hair', b).map(x => x.id), HIS); assert.deepEqual(L.shown('hair', g).map(x => x.id), ['loose', 'bun', 'curly', 'pigtails', 'bob', 'braids']);
  assert.ok(L.shown('set', b).length >= 6 && L.shown('set', b).every(s => s.boy)); assert.equal(L.shown('set', g).length, L.SETS.length, 'she can wear every set');
  for (const k of ['top', 'bottom', 'head', 'glasses']) { const all = L.shown(k, b), n = all.findIndex(x => !x.boy); assert.ok(n > 0, k); assert.ok(all.slice(n).every(x => !x.boy), k + ': his first'); assert.equal(new Set(all).size, L.shown(k, g).length, k + ': nothing hidden'); }
  for (const id of ['gown', 'tutu', 'tulle', 'petals', 'denim', 'pleats']) assert.ok(!his(L.BOTTOMS, id), id); for (const id of ['satin', 'fairy', 'ballet', 'ruffles', 'glitter']) assert.ok(!his(L.TOPS, id), id);
  // hair of one never goes to the other; he has no make-up
  assert.equal(L.clean({ ...b, hair: 'bun' }).hair, 'short'); assert.equal(L.clean({ ...g, hair: 'quiff' }).hair, 'loose'); assert.equal(L.clean({ ...b, lips: 'red', shadow: 'blue', cheeks: 'pink', paint: 'stars' }).lips, 'none'); assert.equal(boy({ paint: 'stars' }).paint, 'stars');
});

test('RN-10: no moustache and no beard anywhere in the game', () => {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..');
  for (const list of [L.TOPS, L.BOTTOMS, L.HAIRS, L.SETS, L.PAINTS, ...Object.values(L.GEAR)]) for (const x of list) assert.doesNotMatch(x.id + x.name.join(' '), /bigod|barba|moustache|mustache|beard|bigote/i);
  for (const f of fs.readdirSync(path.join(dir, 'painted'))) assert.doesNotMatch(f, /bigod|moustache|mustache|beard/);
});

test('CD-5: princess to boy: his clothes and his hair, no make-up; clothes that suit him stay', () => {
  const p = { ...L.wear(L.fresh(), L.by(L.SETS, 'princess')), lips: 'red', skin: 's5', age: 'teen' }, b = L.clean(L.turn(p, 'boy'));
  assert.deepEqual([b.who, b.top, b.bottom, b.hair, b.lips, b.head, b.ears, b.neck, b.skin, b.age], ['boy', 'football', 'football', 'short', 'none', 'none', 'none', 'none', 's5', 'teen']);
  const k = L.clean(L.turn({ ...L.fresh(), top: 'dungarees', bottom: 'joggers', topColor: 'blue', head: 'beanieBlue' }, 'boy')); assert.deepEqual([k.top, k.bottom, k.topColor, k.head], ['dungarees', 'joggers', 'blue', 'beanieBlue']);   // (the hoodie is coral with a heart: it is not one of his)
  const g = L.clean(L.turn(b, 'girl')); assert.deepEqual([g.who, g.hair, g.top], ['girl', 'loose', 'football']);
  const again = L.fresh(b); assert.deepEqual([again.who, again.age, again.hair], ['boy', 'teen', 'short']); assert.ok(his(L.TOPS, again.top) && his(L.BOTTOMS, again.bottom));
  for (const s of L.SETS.filter(s => s.boy)) { const w = L.clean(L.wear(b, s)); assert.ok(HIS.includes(w.hair), s.id); assert.ok(his(L.TOPS, w.top) && his(L.BOTTOMS, w.bottom), s.id); const f = L.clean(L.wear(L.fresh(), s)); assert.ok(!HIS.includes(f.hair), s.id); }
});

test('CD-7: surprise and challenges of the boy: only what is his, and three stars within reach', () => {
  let e = boy({ age: 'little', skin: 's6' });
  for (let i = 0; i < 400; i++) { const n = L.random(e); assert.deepEqual(L.clean(n), n); assert.deepEqual([n.who, n.age, n.skin], ['boy', 'little', 's6']); assert.ok(his(L.TOPS, n.top) && his(L.BOTTOMS, n.bottom) && HIS.includes(n.hair), JSON.stringify(n)); for (const k in L.GEAR) assert.ok(n[k] === 'none' || his(L.GEAR[k], n[k]), k + ' ' + n[k]); assert.deepEqual([n.lips, n.shadow, n.cheeks], ['none', 'none', 'none']); assert.ok(n.top !== e.top || n.bottom !== e.bottom); e = n; }
  for (const c of L.CHALLENGES) {
    const mine = L.forWho(c, e), start = L.start(c, e); assert.deepEqual([start.who, start.age, start.skin], ['boy', 'little', 's6']); assert.equal(mine.tips.length, 3); assert.equal(mine.id, c.id);
    for (const x of [mine, ...mine.tips]) { assert.equal(x.name.length, 3); for (const n of x.name) assert.ok(n && n.length <= 60, n); assert.doesNotMatch(x.name[0], /princesa|sereia|saia|coque|chiquinha|trança|brinco/i, c.id); }
    assert.ok(L.score(start, c).filter(Boolean).length < 3, c.id);
    let best = 0; for (const t of L.TOPS.filter(x => x.boy)) for (const b of L.BOTTOMS.filter(x => x.boy)) for (const hair of HIS) for (const { id: hairColor } of L.HAIR_COLORS) for (const back of ['none', 'cape']) best = Math.max(best, L.score({ ...start, top: t.id, bottom: b.id, hair, hairColor, back }, c).filter(Boolean).length); assert.equal(best, 3, c.id);
    assert.equal(L.forWho(c, L.fresh()).tips, c.tips, 'hers stay as they are');
  }
});

test('CD-8: boy and age of the old doll', () => {
  const V = require('../../purpurina-80s/visual.js'), P = require('../../purpurina-80s/pecas.js'), old = o => L.clean(Object.assign(V.novo(), o));
  const e = old({ personagem: 'menino', idade: 'pequena', cabelo: 'topete', blusa: 'moletom', calca: 'jogger' }); assert.deepEqual([e.who, e.age, e.hair, e.top, e.bottom], ['boy', 'little', 'quiff', 'hoodie', 'joggers']);
  assert.deepEqual(['pequena', 'crianca', 'adolescente', 'adulta'].map(idade => old({ idade }).age), AGES); assert.equal(old({ personagem: 'menina' }).who, 'girl');
  for (const o of P.categoria('cabelo').opcoes) if (o.id !== 'nenhum') assert.ok(HIS.includes(old({ personagem: 'menino', cabelo: o.id }).hair), o.id);
  const S = require('../sala.js'), b = boy({ age: 'grown', hair: 'afro' }); assert.deepEqual(L.clean(S.validar({ t: 'visual', id: 'a1', e: b }).e), b);
});

test('CD-1: girl and boy, the 4 ages, every hair: one figure, feet on the floor, nothing cut; only skin around his mouth', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const bad = await pg.evaluate(async () => {
      const bad = [], L = PaintedLook, bits = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 720, 1280).data;
      for (const who of ['girl', 'boy']) { const hairs = L.shown('hair', { ...L.fresh(), who });
        for (const { id: age } of L.AGES) for (let i = 0; i < hairs.length; i++) {
          const b = L.shown('bottom', { ...L.fresh(), who })[i], t = L.shown('top', { ...L.fresh(), who })[i], e = L.clean({ ...L.fresh(), who, age, hair: hairs[i].id, top: t.id, bottom: b.id }), c = await PaintedStage.still(e, 720, 1280, { alone: true, pose: 'stand' }), m = MEASURE(c), name = [who, age, hairs[i].id, t.id, b.id].join(' ');
          if (m.figures !== 1 || m.gap || m.bottom < 1200 || m.bottom > 1244 || m.top < 4 || m.minX < 2 || m.maxX > 177) bad.push(name + ' ' + JSON.stringify(m));
        } }
      // his face in its own place: from the nose to the chin nothing is much darker than the cheek (the line of the mouth is thin)
      for (const { id: hair } of L.shown('hair', { ...L.fresh(), who: 'boy' })) { const d = bits(await PaintedStage.still(L.clean({ ...L.fresh(), who: 'boy', hair }), 720, 1280, { alone: true, flat: true, plain: true })), lum = (x, y) => { const i = (y * 720 + x) * 4; return 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; };
        let cheek = 0; for (let x = 325; x < 335; x++) for (let y = 222; y < 230; y++) cheek += lum(x, y) / 80; for (const [name, y0, y1] of [['lip', 232, 239], ['chin', 252, 266]]) { let dark = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = 340; x < 380; x++) { n++; if (lum(x, y) < cheek * 0.72) dark++; } if (dark > n * 0.04) bad.push(hair + ' dark ' + name + ' ' + dark + '/' + n); } }
      return bad;
    });
    assert.deepEqual(bad, []);
  });
});

test('CD-2 and CD-3: natural proportions in each age; bones keep their length, no jump, the foot goes with the floor', () => {
  const R = require('./apoio/rig.js'), heads = {}, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), TALL = { little: [3.6, 4.4], kid: [5, 5.6], teen: [5.7, 6.4], grown: [6.2, 7] };
  for (const who of ['girl', 'boy']) { let tall = 0;
    for (const age of AGES) {
      const B = R.body(who, age), P = R.pose(0, 0, 0, { body: B }), floor = 1088 + 133 * B.foot, top = P.neck[1] - (306 - 54) * B.head + (B.drop || 0), height = floor - top; heads[who + ' ' + age] = height / (219 * B.head);
      assert.ok(heads[who + ' ' + age] >= TALL[age][0] && heads[who + ' ' + age] <= TALL[age][1], who + ' ' + age + ' ' + heads[who + ' ' + age].toFixed(2)); assert.ok(height > tall, who + ' ' + age + ' taller than the one before'); tall = height;
      const bones = [['hipL', 'knL'], ['knL', 'anL'], ['hipR', 'knR'], ['knR', 'anR'], ['shL', 'elL'], ['elL', 'wrL'], ['shR', 'elR'], ['elR', 'wrR']], len = {}; let last = null, before = null, worst = 0, slide = 0;
      for (let i = 0; i <= 240; i++) {
        const t = i / 120, q = R.pose(t, 1, i / 60, { body: B }); for (const [a, b] of bones) { const n = D(q[a], q[b]), k = a + b; len[k] = len[k] || [n, n]; len[k][0] = Math.min(len[k][0], n); len[k][1] = Math.max(len[k][1], n); }
        if (last && before) for (const k of ['anL', 'anR', 'knL', 'knR', 'wrL', 'wrR', 'neck', 'hips']) worst = Math.max(worst, Math.hypot(...[0, 1, 2].map(j => q[k][j] - 2 * last[k][j] + before[k][j])));
        const ph = t % 1; if (last && ph > 0.05 && ph < R.STANCE - 0.02) slide = Math.max(slide, Math.abs((last.anL[2] - q.anL[2]) - 2 * R.STEP * B.legs / R.STANCE / 120)); before = last; last = q;
      }
      for (const k in len) assert.ok(len[k][1] - len[k][0] < 2.5, `${who} ${age} ${k} ${len[k]}`); assert.ok(worst < 4, `${who} ${age} jump ${worst}`); assert.ok(slide < 0.6, `${who} ${age} slides ${slide}`);
    } }
});

test('CD-9: accessories on the boy: hat on the head, glasses on the eyes, earrings on the ears; eyes and mouth free', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const bad = await pg.evaluate(async () => {
      const L = PaintedLook, bad = [], bits = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 720, 1280).data, flat = async e => bits(await PaintedStage.still(L.clean(e), 720, 1280, { alone: true, flat: true, plain: true }));
      const diff = (a, b, inside) => { let n = 0, l = 1e9, r = -1, t = 1e9, u = -1; for (let y = 0; y < 1280; y++) for (let x = 0; x < 720; x++) { if (inside && !inside(x, y)) continue; const i = (y * 720 + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) < 40) continue; n++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); u = Math.max(u, y); } return { n, l, r, t, b: u, mid: (l + r) / 2 }; };
      const face = (x, y) => (y > 176 && y < 200 && (Math.abs(x - 327) < 12 || Math.abs(x - 393) < 12)) || (y > 236 && y < 246 && Math.abs(x - 360) < 20);
      const place = { head: d => Math.abs(d.mid - 360) < 18 && d.b < 172 && d.t < 60, glasses: d => Math.abs(d.mid - 360) < 6 && d.t > 120 && d.b < 236 && d.r - d.l > 138 && d.r - d.l < 168, ears: d => Math.abs(d.mid - 360) < 6 && d.t > 190 && d.b < 285, neck: d => Math.abs(d.mid - 360) < 6 && d.t > 276 && d.b < 420, back: d => Math.abs(d.mid - 360) < 12 && d.r - d.l > 380 };
      for (const { id: hair } of L.shown('hair', { who: 'boy' })) { const e = { ...L.fresh(), who: 'boy', hair, top: 'plain', bottom: 'dark' }, a = await flat(e);
        for (const slot of ['head', 'glasses', 'ears', 'neck', 'back']) for (const { id } of L.GEAR[slot]) { const b = await flat({ ...e, [slot]: id }), d = diff(a, b), name = [hair, slot, id].join(' '); if (d.n < 150 || !place[slot](d)) bad.push(name + ' place ' + JSON.stringify(d)); if (slot !== 'glasses' && diff(a, b, face).n) bad.push(name + ' covers the face'); } }
      return bad;
    });
    assert.deepEqual(bad, []);
  });
});

test('CD-4 to CD-6: the "who" tab in three languages: each button has its name, does what it says and shows what is on', { timeout: 180000 }, async () => {
  await Promise.all([['pt', 0], ['en', 1], ['es', 2]].map(([lang, k]) => open({ lang, store: { 'purpurinaNova.atual': { ...L.wear(L.fresh(), L.by(L.SETS, 'princess')), lips: 'red' } } }, async pg => {
    await studio(pg); const tab = id => pg.click(`#tabs [data-id=${id}]`), ids = () => pg.$$eval('#options button', b => b.map(x => x.dataset.id)), on = () => pg.$$eval('#options [aria-pressed=true]', b => b.map(x => x.dataset.id));
    assert.equal(await pg.getAttribute('#tabs [data-id=who]', 'aria-label'), ['Quem é', 'Who', 'Quién es'][k]); await tab('who');
    assert.deepEqual(await ids(), ['girl', 'boy', ...AGES, ...L.SKINS.map(s => s.id)]); assert.deepEqual(await on(), ['girl', 'kid', 's3']);
    for (const x of [...L.WHO, ...L.AGES, ...L.SKINS]) assert.equal(await pg.getAttribute(`#options [data-id=${x.id}]`, 'aria-label'), x.name[k]);
    const before = await look(pg); await pg.click('#options [data-id=boy]'); let e = await look(pg); assert.deepEqual([e.who, e.top, e.bottom, e.hair, e.lips, e.age], ['boy', 'football', 'football', 'short', 'none', 'kid']); assert.deepEqual(await on(), ['boy', 'kid', 's3']);
    await pg.click('#btFerramentas'); await pg.click('#btDesfazer'); assert.deepEqual(await look(pg), before); await pg.click('#btFerramentas'); await pg.click('#options [data-id=boy]');
    for (const age of ['little', 'grown', 'teen']) { const was = await look(pg); await pg.click(`#options [data-id=${age}]`); assert.deepEqual(await look(pg), { ...was, age }); assert.deepEqual(await on(), ['boy', age, 's3']); }
    await pg.waitForFunction(() => PaintedStage.of(document.querySelector('#studioStage')).look.age === 'teen');
    await tab('hair'); assert.deepEqual(await ids(), HIS); await tab('set'); assert.deepEqual(await ids(), L.SETS.filter(s => s.boy).map(s => s.id)); await tab('makeup'); assert.deepEqual(await ids(), L.PAINTS.map(p => 'paint-' + p.id)); assert.ok(await pg.isHidden('#colors'));
    await tab('top'); assert.ok((await ids()).slice(0, 6).every(id => his(L.TOPS, id))); assert.equal((await ids()).length, L.TOPS.length);
    for (const id of NEW.top) { await pg.click(`#options [data-id=${id}]`); assert.equal((await look(pg)).top, id); }
    await tab('makeup'); await pg.click('#options [data-id=paint-stars]'); assert.equal((await look(pg)).paint, 'stars');
  })));
});

test('CD-10: without WebGL, cards, party, runway and photo: the boy and the ages are there', { timeout: 180000 }, async () => {
  const e = boy({ age: 'little', hair: 'spiky' });
  await Promise.all([false, true].map(noGL => open({ noGL, store: { 'purpurinaNova.atual': e, 'purpurinaNova.looks': [{ id: 'a', quando: '', e }] } }, async pg => {
    await ready(pg, '#menuStage'); assert.deepEqual(await look(pg), e);
    const tall = async o => pg.evaluate(async ([o, src]) => { const m = eval('(' + src + ')')(await PaintedStage.still(o, 720, 1280, { alone: true, pose: 'stand' })); return { h: m.bottom - m.top, figures: m.figures, gap: m.gap, bottom: m.bottom }; }, [o, MEASURE.toString()]);
    const small = await tall(e), kid = await tall({ ...e, age: 'kid' }); assert.ok(small.h < kid.h * 0.92, JSON.stringify([small, kid])); for (const m of [small, kid]) { assert.equal(m.figures, 1); assert.equal(m.gap, 0); assert.ok(m.bottom > 1196 && m.bottom < 1246, JSON.stringify(m)); }
    await pg.click('#btLooks'); await pg.waitForSelector('#listaLooks canvas.done'); await pg.evaluate(() => history.back()); await pg.waitForSelector('#menu.ativa');
    await studio(pg); await pg.click('#btBalada'); await ready(pg, '#partyStage'); const party = await pg.evaluate(() => PaintedStage.of(document.querySelector('#partyStage')).crew()); assert.equal(party.length, 2); assert.ok(party.some(x => x.who === 'girl'), 'a girl dances with him');
  })));
});

test('CD-12: the next challenge and the list keep who is playing; the free play stays as it was; the focus stays on the button', { timeout: 120000 }, async () => {
  const free = L.wear(L.fresh(), L.by(L.SETS, 'princess'));
  await open({ store: { 'purpurinaNova.atual': free } }, async pg => {
    await pg.click('#btDesafios'); await pg.waitForSelector('#desafios.ativa'); await pg.click('#listaDesafios [data-id=baile]'); await ready(pg, '#studioStage'); await pg.click('#tabs [data-id=who]');
    await pg.focus('#options [data-id=boy]'); await pg.keyboard.press('Enter'); assert.equal(await pg.evaluate(() => document.activeElement.dataset.id), 'boy');
    await pg.click('#options [data-id=little]'); await pg.click('#options [data-id=s5]'); const who = async () => { const e = await look(pg); return [e.who, e.age, e.skin]; };
    await pg.click('#btDesfilar'); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 40000 }); await pg.click('#btProximo'); await pg.waitForSelector('#estudio.ativa'); assert.deepEqual(await who(), ['boy', 'little', 's5']);
    await pg.goBack(); await pg.waitForSelector('#desafios.ativa'); assert.match(await pg.textContent('#listaDesafios [data-id=joias]'), /super-her/i);
    await pg.click('#listaDesafios [data-id=joias]'); await pg.waitForSelector('#estudio.ativa'); assert.deepEqual(await who(), ['boy', 'little', 's5']);
    await pg.goBack(); await pg.waitForSelector('#desafios.ativa'); await pg.goBack(); await pg.waitForSelector('#menu.ativa'); await pg.click('#btLivre'); await pg.waitForSelector('#estudio.ativa'); assert.deepEqual(await look(pg), L.clean(free));
  });
});
