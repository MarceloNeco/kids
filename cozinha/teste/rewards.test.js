// Rules of the rewards and the family orders, without a screen (spec docs/specs/mao-na-massa-premios.md, A1).
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../dados.js'), R = require('../rewards.js');

test('stars: the best of each recipe and level, plus the orders; never less', () => {
  assert.equal(R.total({ r: {} }, R.fresh()), 0);
  assert.equal(R.total({ r: { pizza: { facil: 3, medio: 2 }, omelete: { facil: 1 } } }, Object.assign(R.fresh(), { hearts: 4 })), 10);
  assert.equal(R.total({ r: { pizza: { facil: 'x', medio: -4, dificil: 99 } } }, R.fresh()), 3, 'broken data does not break the count');
});
test('rewards: the first of each group is open; the others open with the stars; only open ones can be worn', () => {
  assert.deepEqual(R.GROUPS, ['apron', 'hat', 'car', 'home']);
  for (const g of R.GROUPS) { const l = R.ITEMS.filter(i => i.group === g); assert.ok(l.length >= 4, g); assert.equal(l[0].stars, 0); assert.ok(l.slice(1).every((i, k) => i.stars > l[k].stars), g + ' in order'); for (const i of l) assert.ok(i.name.length === 3 && i.name.every(Boolean), i.id); }
  assert.equal(new Set(R.ITEMS.map(i => i.id)).size, R.ITEMS.length);
  const s = R.fresh(), pink = R.ITEMS.find(i => i.group === 'apron' && i.stars > 0);
  assert.equal(R.wear(s, pink.id, pink.stars - 1), false); assert.notEqual(s.wear.apron, pink.id);
  assert.equal(R.wear(s, pink.id, pink.stars), true); assert.equal(s.wear.apron, pink.id);
  assert.deepEqual(R.opened(0, pink.stars).map(i => i.id), R.ITEMS.filter(i => i.stars > 0 && i.stars <= pink.stars).map(i => i.id)); assert.deepEqual(R.opened(5, 5), []);
  assert.ok(R.ITEMS.some(i => i.stars > 0 && i.stars <= 3), 'the first recipe already opens something'); assert.ok(Math.max(...R.ITEMS.map(i => i.stars)) <= 45, 'reachable by cooking each recipe once');
});
test('saved data: broken text gives a fresh start; unknown or closed clothes go away', () => {
  assert.deepEqual(R.read(null, 0), R.fresh()); assert.deepEqual(R.read('{', 0), R.fresh()); assert.deepEqual(R.read('[1]', 0), R.fresh());
  const top = R.ITEMS.filter(i => i.group === 'hat').pop();
  assert.equal(R.read(JSON.stringify({ v: 1, wear: { hat: top.id, car: 'rocket' }, hearts: -3 }), 0).wear.hat, R.fresh().wear.hat);
  const s = R.read(JSON.stringify({ v: 1, wear: { hat: top.id, car: 'rocket' }, hearts: top.stars }), 99); assert.equal(s.wear.hat, top.id); assert.equal(s.wear.car, R.fresh().wear.car);
});
test('orders: prefer what was not cooked yet, never repeat, never the baby, and only change when served', () => {
  const s = R.fresh(), prog = { r: {} }; let last = null;
  for (let i = 0; i < 100; i++) {
    const o = R.order(s, prog, D); assert.ok(D.receita[o.rec] && D.pessoa[o.who]); assert.ok(o.who !== 'eu' && o.who !== 'bebe');
    assert.deepEqual(R.order(s, prog, D), o, 'stays the same'); if (last) assert.notEqual(o.rec, last.rec);
    if (i < D.RECEITAS.length) assert.ok(!prog.r[o.rec], 'not cooked yet: ' + o.rec);
    assert.equal(R.serve(s, { rec: o.rec, family: ['eu'] }), false); assert.equal(R.serve(s, { rec: 'x', family: ['eu', o.who] }), false);
    prog.r[o.rec] = { facil: 1 }; assert.equal(R.serve(s, { rec: o.rec, family: ['eu', o.who] }), true); assert.equal(s.hearts, i + 1); last = o;
  }
});
test('orders: the sentence is right in the three languages', () => {
  const say = (who, rec) => [0, 1, 2].map(k => R.sentence({ who, rec }, D, ['pt', 'en', 'es'][k]));
  assert.deepEqual(say('vovo-a', 'gelatina'), ['A vovó quer gelatina com frutas!', 'Grandma wants fruit jelly!', '¡La abuela quiere gelatina con frutas!']);
  assert.deepEqual(say('irmao', 'churrasco'), ['O irmão quer churrasquinho no espeto!', 'Your brother wants BBQ skewers!', '¡Tu hermano quiere brochetas a la parrilla!']);
});
