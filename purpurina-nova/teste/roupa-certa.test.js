// Boys' clothes on boys, girls' clothes on girls. Spec: docs/specs/purpurina-personagem-pintada.md, section 17.
// Run from the repository root: node --test purpurina-nova/teste/roupa-certa.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look } = require('./apoio/pagina.js');
// written here on purpose, not read from the game: who wears what
const BOTH = { top: ['plain', 'sun', 'stars', 'dungarees'], bottom: ['joggers', 'stars', 'dark'], glasses: ['round', 'star', 'red'] };
const HIS = { top: ['football', 'suit', 'hero', 'dino', 'plaid', 'astro'], bottom: ['football', 'suit', 'hero', 'cargo', 'shorts', 'astro'], set: ['football', 'suit', 'hero', 'dino', 'weekend', 'astro'], head: ['beanieBlue', 'strawBlue'], back: ['cape'] };
const HERS = { top: ['ruffles', 'ballet', 'hoodie', 'jacket', 'glitter', 'fairy', 'satin'], bottom: ['jeans', 'leggings', 'pleats', 'denim', 'tutu', 'tulle', 'petals', 'gown'], set: ['princess', 'party', 'fairy', 'ballet', 'sunny', 'school', 'city', 'romantic', 'cozy', 'farm', 'sleep', 'sparkle'], head: ['bow', 'tiara', 'flowers', 'cat', 'straw', 'beret', 'beanie', 'unicorn', 'stars'], glasses: ['heart', 'cateye', 'sun'], ears: ['pearl', 'heart', 'star', 'hoop'], neck: ['pearls', 'heart', 'beads', 'star'], back: ['butterfly', 'angel', 'fairy'], bag: ['bunny', 'heart', 'strawberry', 'sparkle'] };
const KINDS = Object.keys(HERS), SLOTS = KINDS.filter(k => k !== 'set'), of = (who, k) => [...(BOTH[k] || []), ...((who === 'boy' ? HIS : HERS)[k] || [])].sort(), right = (e, name) => { for (const k of SLOTS) assert.ok(e[k] === 'none' || of(e.who, k).includes(e[k]), `${name || ''} ${e.who} ${k}=${e[k]}`); };
const boy = o => ({ ...L.fresh({ who: 'boy' }), ...o }), girl = o => ({ ...L.fresh(), ...o });

test('CH-1: each one has the own lists; every piece belongs to somebody', () => {
  for (const k of KINDS) { for (const who of ['girl', 'boy']) assert.deepEqual(L.shown(k, L.fresh({ who })).map(x => x.id).sort(), of(who, k), who + ' ' + k); assert.equal(new Set([...of('girl', k), ...of('boy', k)]).size, (k === 'set' ? L.SETS : k === 'top' ? L.TOPS : k === 'bottom' ? L.BOTTOMS : L.GEAR[k]).length, k); }
  for (const who of ['girl', 'boy']) { let e = L.fresh({ who }); right(e, 'fresh'); for (let i = 0; i < 400; i++) { e = L.random(e); right(e, 'surprise'); } for (const s of L.shown('set', e)) right(L.wear(e, s), s.id); for (const c of L.CHALLENGES) right(L.start(c, e), c.id); }
});

test('CH-2: a saved look, or one from another phone, with clothes of the other one is put right; the rest stays', () => {
  const keep = { age: 'teen', skin: 's5', scene: 'praia' };
  for (const k of SLOTS) for (const [make, ids, who] of [[boy, HERS[k], 'boy'], [girl, HIS[k], 'girl']]) for (const id of ids || []) { const e = L.clean(make({ ...keep, [k]: id })); right(e, id); assert.equal(e.who, who); for (const x in keep) assert.equal(e[x], keep[x]); }
  const b = L.clean(boy({ hair: 'afro', top: 'satin', bottom: 'gown', topColor: 'pink', head: 'tiara', headSize: 3, paint: 'stars' })); assert.deepEqual([b.top, b.bottom, b.topColor, b.head, b.headSize, b.hair, b.paint], ['football', 'football', 'own', 'none', 0, 'afro', 'stars']);
  const g = L.clean(girl({ hair: 'bun', top: 'suit', bottom: 'suit', back: 'cape', head: 'bow' })); assert.deepEqual([g.top, g.bottom, g.back, g.hair, g.head], ['ruffles', 'jeans', 'none', 'bun', 'bow']);
  // only the wrong piece changes: what suits both stays, with its colour (found by the review)
  const mixed = o => { const e = L.clean(o); return [e.top, e.topColor, e.bottom, e.bottomColor]; };
  assert.deepEqual(mixed(boy({ top: 'plain', topColor: 'green', bottom: 'gown', bottomColor: 'pink' })), ['plain', 'green', 'football', 'own']); assert.deepEqual(mixed(boy({ top: 'satin', topColor: 'pink', bottom: 'dark', bottomColor: 'blue' })), ['football', 'own', 'dark', 'blue']);
  assert.deepEqual(mixed(girl({ top: 'plain', topColor: 'green', bottom: 'shorts', bottomColor: 'red' })), ['plain', 'green', 'jeans', 'own']); assert.deepEqual(mixed(girl({ top: 'hero', topColor: 'red', bottom: 'dark', bottomColor: 'blue' })), ['ruffles', 'own', 'dark', 'blue']);
  for (const k of ['top', 'bottom', 'glasses']) for (const id of BOTH[k]) for (const make of [boy, girl]) assert.equal(L.clean(make({ [k]: id }))[k], id, id + ' suits both');
});

test('CH-3: the studio shows only the clothes of who is on the stage, in the three languages', { timeout: 120000 }, async () => {
  await Promise.all(['pt', 'en', 'es'].map((lang, n) => open({ lang, store: { 'purpurinaNova.atual': n % 2 ? girl() : boy({ top: 'satin', bottom: 'gown', ears: 'pearl' }) } }, async pg => {
    await studio(pg); let who = n % 2 ? 'girl' : 'boy';
    for (let turn = 0; turn < 2; turn++) {
      right(await look(pg), 'on the stage'); assert.equal((await look(pg)).who, who);
      for (const tab of ['set', 'top', 'bottom', 'gear']) { await pg.click(`#tabs [data-id=${tab}]`); const ids = (await pg.$$eval('#options button', b => b.map(x => x.dataset.id))).sort(); assert.deepEqual(ids, tab === 'gear' ? ['phone'].concat(Object.keys(L.GEAR).flatMap(k => of(who, k).map(id => k + '-' + id))).sort() : of(who, tab), lang + ' ' + who + ' ' + tab); }
      who = who === 'boy' ? 'girl' : 'boy'; await pg.click('#tabs [data-id=who]'); await pg.click(`#options [data-id=${who}]`);
    }
  })));
});

test('CH-4: at the party the boy only has his clothes, never the superhero ones; the girl only hers', { timeout: 120000 }, async () => {
  await Promise.all([girl(), boy()].map(e => open({ store: { 'purpurinaNova.atual': e } }, async pg => {
    await studio(pg); const crews = [], tops = new Set(); await pg.evaluate(() => { const real = PaintedStage.start; window.luck = 0; Math.random = () => luck; PaintedStage.start = (c, o) => { if (o.friends) { window.crew = o.friends; return real(c, { ...o, friends: [] }); } return real(c, o); }; });
    for (let i = 0; i < 12; i++) { await pg.evaluate(n => { window.crew = null; window.luck = (n + 0.5) / 12; }, i); await pg.click('#btBalada'); await pg.waitForSelector('#balada.ativa'); crews.push(await pg.evaluate(() => crew)); await pg.evaluate(() => history.back()); await pg.waitForSelector('#estudio.ativa'); }   // every outfit has its turn
    for (const c of crews) { assert.deepEqual(c.map(x => x.who).sort(), ['boy', 'girl']); for (const x of c) { right(x, 'party'); if (x.who === 'boy') { tops.add(x.top); assert.ok(x.top !== 'hero' && x.bottom !== 'hero' && x.back === 'none', 'superhero at the party'); } } }
    assert.ok(tops.size >= 4, 'still different clothes: ' + [...tops]);
  })));
});

test('CH-5: the cape hangs behind him, never open like a skirt', { timeout: 120000 }, async () => {
  await open({ enter: false }, async pg => {
    const bad = await pg.evaluate(async () => {
      const L = PaintedLook, R = PaintedRig, bad = [], e = L.clean(L.wear(L.fresh({ who: 'boy', age: 'teen' }), L.by(L.SETS, 'hero')));
      const still = async o => (await PaintedStage.still({ ...e, ...o }, 720, 1280, { alone: true, pose: 'stand' })).getContext('2d').getImageData(0, 0, 720, 1280).data;
      const a = await still({ back: 'none' }), b = await still({}), body = R.body('boy', 'teen'), P = R.pose(0, 0, 0, { body }), shoulders = Math.abs(P.shL[0] - P.shR[0]) + 60; let l = 1e9, r = -1, u = -1;
      for (let y = 330; y < 1280; y++) for (let x = 0; x < 720; x++) { const i = (y * 720 + x) * 4; if (b[i + 3] > 90 && a[i + 3] < 40) { l = Math.min(l, x); r = Math.max(r, x); u = Math.max(u, y); } }
      if (r < 0) bad.push('no cape'); if (r - l > 1.7 * shoulders) bad.push(`wide ${r - l} shoulders ${Math.round(shoulders)}`); if (u > P.knL[1]) bad.push(`long ${u} knee ${Math.round(P.knL[1])}`); return bad;
    });
    assert.deepEqual(bad, []);
  });
});
