// Baby care, slice 1: the rules of the day, no screen (spec docs/specs/bebe-fatia-1.md, CA-1 to CA-10).
// Run: node --test nana-nenem/teste/day.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..');
const get = () => ({ L: require(path.join(dir, 'lists.js')).BabyLists, D: require(path.join(dir, 'day.js')).BabyDay });
const dice = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // the same draw every time
const deep = o => { Object.values(o).forEach(v => v && typeof v === 'object' && deep(v)); return Object.freeze(o); };
const home = (D, rnd = dice(7)) => D.wrap(D.born({ id: 'b1', who: 'cap', skin: 0, blanket: 1, at: 1000 }), rnd);
const until = (D, b, want, rnd = dice(7)) => { for (let i = 0; i < 20 && b.want !== want; i++) b = D.finish(b, b.want, rnd); assert.equal(b.want, want); return b; };

test('CA-1: wrapped in the blanket, one photo and the first request', () => {
  const { D } = get(), b = D.born({ id: 'b1', who: 'cap', skin: 0, blanket: 1, at: 1000 });
  assert.equal(b.want, null); assert.equal(b.album.length, 0); assert.equal(b.name, null);
  const w = D.wrap(b, dice(1)); assert.equal(w.want, 'feed'); assert.deepEqual(w.album.map(p => p.mark), ['arrival']);
  assert.deepEqual(D.wrap(w, dice(1)), w, 'wrapping twice takes a second photo');
});

test('CA-2: a rule never changes the baby it was given', () => {
  const { D } = get(), b = deep(home(D)), before = JSON.stringify(b);
  D.finish(b, 'feed', dice(1)); D.finish(b, 'diaper', dice(1)); D.sunset(b); D.wake(b); D.wrap(b, dice(1));
  const n = deep(D.sunset(b)); D.sunrise(n); D.finish(n, 'rock', dice(1)); D.name(b, 'Lia');
  assert.equal(JSON.stringify(b), before);
});

test('CA-3: 300 days: never the same twice, lap after milk, a diaper within two feeds', () => {
  const { D } = get(), rnd = dice(11), seen = new Set(); let b = home(D, rnd), feeds = 0, last = null, all = 0;
  for (let d = 0; d < 300; d++) {
    while (b.want !== 'rock') {
      assert.notEqual(b.want, last, 'day ' + d + ' asks the same twice'); if (last === 'feed') assert.equal(b.want, 'lap');
      if (b.want === 'feed') assert.ok(++feeds <= 2, 'three feeds and no diaper'); if (b.want === 'diaper') feeds = 0; if (b.want === 'feed') all++;
      last = b.want; seen.add(last); b = D.finish(b, b.want, rnd);
    }
    assert.notEqual(last, 'feed', 'went to sleep without the burp');
    b = D.wake(D.finish(b, 'rock', rnd)); last = 'rock';
  }
  assert.ok(all >= 300, 'only ' + all + ' feeds in 300 days');
  assert.equal(b.day, 301); assert.deepEqual([...seen].sort(), ['diaper', 'feed', 'lap']);
});

test('CA-4: a step takes 2 to 5 seconds, stops when let go, ends by itself from 90 %, and one tap is enough', () => {
  const { L, D } = get();
  for (const c of L.cares) {
    let r = D.begin(c.id), t = 0, n = 0;
    while (!r.done) { const s = r.step; r = D.tick(r, .05, true); t += .05; if (r.done || r.step !== s) { assert.ok(t > 1.9 && t < 5.1, c.id + ' step ' + s + ' took ' + t); t = 0; n++; } assert.ok(n < 9); }
    assert.equal(n, c.steps.length);
    const s0 = c.steps[0].seconds, go = (share, hold) => { let q = D.begin(c.id); q = D.tick(q, s0 * share, true); for (let i = 0; i < 200 && q.step === 0 && !q.done; i++) q = D.tick(q, .05, hold); return q; };
    const half = go(.5, false); assert.equal(half.step, 0); assert.ok(Math.abs(half.at - .5) < .001, 'let go half way it moved to ' + half.at);
    const late = go(.91, false); assert.ok(late.done || late.step === 1, 'past 90 % it did not end by itself');
    let q = D.tap(D.begin(c.id)); for (let i = 0; i < 110 && q.step === 0 && !q.done; i++) q = D.tick(q, .05, false); assert.ok(q.done || q.step === 1, 'a tap did not end the step');
    if (!q.done) assert.equal(D.tick(q, 1, false).at, 0, 'one tap ran the next step too');
  }
});

test('CA-5 and CA-6: milk he did not ask for is turned down; lap and diaper are always welcome', () => {
  const { D } = get(), b = home(D), lap = D.finish(b, 'feed', dice(1));
  assert.equal(D.accepts(lap, 'feed'), false); assert.deepEqual(D.finish(lap, 'feed', dice(1)), lap);
  assert.equal(D.accepts(b, 'feed'), true); assert.equal(D.accepts(b, 'diaper'), true);
  const d = D.finish(b, 'diaper', dice(1)); assert.equal(d.want, 'feed'); assert.equal(d.today, b.today); assert.equal(D.finish(Object.assign({}, b, { feeds: 2 }), 'diaper', dice(1)).feeds, 0, 'a diaper out of turn does not count');
  assert.equal(D.accepts(b, 'rock'), false, 'sleeps in the middle of the day'); assert.equal(D.accepts(b, 'nothing'), false);
  const n = D.finish(D.sunset(b), 'rock', dice(1)); for (const c of ['feed', 'lap', 'diaper', 'rock']) assert.equal(D.accepts(n, c), false, 'asleep and takes ' + c);
});

test('CA-7: five requests and then sleep; the sun may go before, and back', () => {
  const { L, D } = get(), rnd = dice(3); let b = home(D, rnd);
  for (let i = 0; i < L.day.asks; i++) { assert.notEqual(b.want, 'rock', 'only ' + i + ' requests'); b = D.finish(b, b.want, rnd); }
  assert.equal(L.day.asks, 5); assert.equal(b.want, 'rock');
  const c = until(D, home(D), 'diaper'), n = D.sunset(c); assert.equal(n.want, 'rock'); assert.equal(D.accepts(n, 'rock'), true); assert.deepEqual(D.sunrise(n), c);
  assert.equal(D.sunset(D.born({ id: 'x', who: 'cap', at: 0 })).want, null, 'night before the arrival');
  assert.equal(D.sunrise(b).want, 'rock', 'the tired baby forgot the sleep');
});

test('CA-8: the night: day, plant and nights go up one, and he wakes up hungry', () => {
  const { D } = get(), b = D.sunset(home(D)), s = D.finish(b, 'rock', dice(1));
  assert.equal(s.asleep, true); assert.deepEqual([s.day, s.plant, s.nights, s.today], [b.day + 1, b.plant + 1, b.nights + 1, 0]);
  assert.deepEqual(D.sunset(s), s, 'the sun moves a baby who sleeps');
  assert.ok(s.album.some(p => p.mark === 'first-night')); const w = D.wake(s); assert.equal(w.asleep, false); assert.equal(w.want, 'feed'); assert.equal(w.day, s.day);
  const again = D.finish(D.sunset(w), 'rock', dice(1)); assert.equal(again.album.filter(p => p.mark === 'first-night').length, 1);
  let e = home(D); for (const c of ['feed', 'lap', 'feed', 'lap']) e = D.finish(Object.assign({}, e, { want: c }), c, dice(1));
  assert.equal(D.wake(D.finish(D.sunset(e), 'rock', dice(1))).want, 'diaper', 'two feeds, an early night and no diaper');
  assert.equal(D.name(w, '  Lia  ').name, 'Lia'); assert.equal(D.name(w, '   ').name, null); assert.ok(D.name(w, 'x'.repeat(90)).name.length <= 20);
});

test('CA-9: help goes up one step at a time and stops at the little hand', () => {
  const { D } = get(), seen = []; for (let s = 0; s < 120; s += .5) { const h = D.help(s, 0); if (seen[seen.length - 1] !== h) seen.push(h); }
  assert.deepEqual(seen, ['body', 'balloon', 'shine', 'hand']);
  assert.equal(D.help(0, 1), 'body'); assert.equal(D.help(0, 2), 'shine'); assert.equal(D.help(0, 3), 'hand'); assert.equal(D.help(99, 9), 'hand');
});

test('CA-10: the lists are whole, and the rules name no care and no clock', () => {
  const { L } = get(), ids = l => l.map(x => x.id);
  for (const k of ['babies', 'ages', 'cares', 'gestures', 'objects', 'marks']) assert.equal(new Set(ids(L[k])).size, L[k].length, k + ' repeats an id');
  for (const c of L.cares) {
    assert.ok(c.steps.length >= 1 && c.steps.length <= 4, c.id); assert.ok(c.ages.every(a => ids(L.ages).includes(a)), c.id);
    for (const s of c.steps) { assert.ok(s.seconds >= 2 && s.seconds <= 5, c.id); assert.ok(ids(L.gestures).includes(s.gesture), c.id + ' ' + s.gesture); assert.ok(ids(L.objects).includes(s.object), c.id + ' ' + s.object); }
    if (c.then) assert.ok(ids(L.cares).includes(c.then)); if (c.mark) assert.ok(ids(L.marks).includes(c.mark));
  }
  const code = fs.readFileSync(path.join(dir, 'day.js'), 'utf8');
  for (const c of L.cares) assert.ok(!new RegExp("['\"]" + c.id + "['\"]").test(code), 'day.js names ' + c.id);
  assert.ok(!/Date|performance|setTimeout|Math\.random|document|window\./.test(code.replace(/\/\*[\s\S]*?\*\//g, '')), 'the rules know a clock, a draw or a screen');
});

test('CA-17: the sun right after the milk: the burp first, then sleep; and back', () => {
  const { D } = get(), b = D.finish(home(D), 'feed', dice(1)), n = D.sunset(b);
  assert.equal(n.want, 'lap'); assert.equal(D.accepts(n, 'rock'), false); assert.deepEqual(D.sunrise(n), b);
  const r = D.finish(n, 'lap', dice(1)); assert.equal(r.want, 'rock'); const back = D.sunrise(r); assert.notEqual(back.want, 'rock'); assert.notEqual(back.want, 'lap');
  assert.equal(D.wake(D.finish(r, 'rock', dice(1))).want, 'feed'); assert.equal(D.finish(D.sunrise(n), 'lap', dice(1)).want !== 'rock', true, 'the sun went back and he still sleeps');
});

test('CA-19: a care out of use is not asked again, and who was asking for it can finish', () => {
  const { L, D } = get(), lap = D.line(L.cares, 'lap'), waiting = D.finish(home(D), 'feed', dice(1)); lap.off = true;
  try {
    const b = D.finish(home(D), 'feed', dice(1)); assert.equal(b.want, 'diaper'); assert.equal(D.accepts(b, 'lap'), false);
    assert.equal(D.accepts(waiting, 'lap'), true); assert.notEqual(D.finish(waiting, 'lap', dice(1)).want, 'lap');
  } finally { delete lap.off; }
});

test('CA-20: a new line in a list asks for a new format', () => {
  const { L, D } = get(), seen = ['babies', 'ages', 'cares', 'marks'].map(k => L[k].map(x => x.id).join(' ')).join(' | ');
  assert.deepEqual([L.format, seen], [2, 'cap | newborn seven | feed lap diaper rock | arrival first-feed first-night grew'], 'a list changed: raise `format` in lists.js, teach keep.js to open the earlier one, and only then change this line');
  assert.equal(D.born({ id: 'x', who: 'cap' }).format, L.format);
});
