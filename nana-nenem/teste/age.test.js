// Nana Neném, slice 5: the ages and growing up, no screen (spec docs/specs/bebe-fatia-5.md, CA-116 to CA-119).
// Run: node --test nana-nenem/teste/age.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..');
const get = () => ({ L: require(path.join(dir, 'lists.js')).BabyLists, D: require(path.join(dir, 'day.js')).BabyDay });
const dice = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const deep = o => { Object.values(o).forEach(v => v && typeof v === 'object' && deep(v)); return Object.freeze(o); };
const home = D => D.name(D.wrap(D.born({ id: 'b1', who: 'cap', skin: 2, blanket: 1, at: 1000 }), dice(7)), 'Lua');
// one whole day: every request of the day, then the sunset and the rocking
const night = (D, b, rnd = dice(3)) => { b = D.wake(b); for (let i = 0; i < 30 && b.want && !D.line(require(path.join(dir, 'lists.js')).BabyLists.cares, b.want).night; i++) b = D.finish(b, b.want, rnd); b = D.sunset(b); assert.equal(b.want, 'rock'); return D.finish(b, 'rock', rnd); };
// the paintings of the baby of 7 months: every one in WebP and in PNG
const SEVEN = ['baby7', 'faces7', 'faces7-skin', 'tint7', 'bare7', 'bare7-skin', 'lying7', 'lying7-skin', 'lap7', 'lap7-skin', 'arms7', 'arms7-skin', 'nurse7', 'nurse7-skin', 'suckle7', 'suckle7-skin', 'shoulder7', 'shoulder7-skin', 'patches7', 'patches7-skin'];

test('CA-116: two ages, in order; every care is of both; growing has its photo', () => {
  const { L } = get();
  assert.equal(L.format, 2);
  assert.deepEqual(L.ages.map(a => [a.id, a.order]), [['newborn', 1], ['seven', 2]]); assert.equal(L.ages[0].nights, 3);
  for (const c of L.cares) assert.deepEqual(c.ages, ['newborn', 'seven'], c.id);
  assert.ok(L.marks.some(m => m.id === 'grew'), 'no mark for the photo of growing');
});

test('CA-117: the nights of his age are counted, and he is ripe only after the nights of the age; never at the last age', () => {
  const { D } = get(); let b = home(D); assert.equal(b.aged, 0); assert.equal(D.ripe(b), false);
  for (let n = 1; n <= 3; n++) { b = night(D, b); assert.equal(b.aged, n); assert.equal(b.nights, n); assert.equal(D.ripe(b), n === 3, 'night ' + n); }
  const big = Object.assign({}, b, { age: 'seven', aged: 9 }); assert.equal(D.ripe(big), false, 'the last age has no candle');
  assert.equal(D.ripe(Object.assign({}, b, { aged: 2 })), false);
});

test('CA-118: growing changes his age, the count and the album, and nothing else; never by itself, never twice', () => {
  const { D } = get(); let b = home(D); for (let n = 0; n < 3; n++) b = night(D, b); deep(b);
  const g = D.grow(b); assert.notEqual(g, b); assert.equal(g.age, 'seven'); assert.equal(g.aged, 0);
  assert.deepEqual(g.album.slice(0, b.album.length), b.album); assert.equal(g.album.length, b.album.length + 1); assert.equal(g.album[g.album.length - 1].mark, 'grew'); assert.equal(g.album[g.album.length - 1].day, b.day);
  for (const k of Object.keys(b)) if (!['age', 'aged', 'album'].includes(k)) assert.deepEqual(g[k], b[k], k + ' changed');
  assert.equal(b.age, 'newborn'); assert.equal(D.grow(g), g, 'the last age does not grow');
  const young = Object.assign({}, b, { aged: 2 }); assert.equal(D.grow(young), young, 'he grew before his nights');
  // a day at 7 months goes as a day of the newborn: the same requests, and the night counts
  let s = night(D, g); assert.equal(s.aged, 1); assert.equal(s.nights, b.nights + 1); assert.equal(s.asleep, true); assert.equal(s.age, 'seven');
  s = D.wake(s); assert.equal(s.want, 'feed'); assert.ok(D.accepts(s, 'feed'));
});

test('CA-119: every painting of the 7 months is there, light, kept on the device, and none is left unused', () => {
  const sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'), app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
  for (const n of SEVEN) {
    for (const ext of ['.webp', '.png']) { const f = path.join(dir, n + ext); assert.ok(fs.existsSync(f) && fs.statSync(f).size < 400000, n + ext + ' is missing or heavier than 400 kB'); }
    assert.ok(sw.includes("'" + n + ".webp'"), n + '.webp is not in ARQUIVOS of sw.js');
    assert.ok(app.includes("'" + n.replace('-skin', '') + "'") || app.includes("'" + n.replace(/7(-skin)?$/, '') + "'"), n + ' is not asked for by the page');
  }
  const here = fs.readdirSync(dir).filter(f => /7(-skin)?\.(webp|png)$/.test(f)).map(f => f.replace(/\.\w+$/, '')); for (const n of here) assert.ok(SEVEN.includes(n), n + ' is not used');
});
