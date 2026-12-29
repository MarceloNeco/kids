// The guided measurement of the body reading (spec docs/specs/baguncolandia-medicao.md, CA-1 to CA-10):
// node --test baguncolandia/teste/measure.test.js   — no browser, no camera: readings are fed as the phone sends them.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../measure.js');

const READY = { o: 1, w: '', r: 1, j: 0, c: 0 };
const rd = o => Object.assign({}, READY, o || {});
/* feeds one reading per player every `every` ms from `from` to `to` (ms); at(t, player) gives what changes in it */
function feed(m, from, to, every, at, players) {
  for (let t = from; t < to; t += every) { const s = []; for (let p = 0; p < (players || 1); p++) s.push(rd(at ? at(t, p) : null)); m.feed(s, t, 30, true); }
}
const INFO = { version: '9.9.9', device: 'Test Phone 3000', screen: '390x844', camera: '640x480', code: 'ABCDEF' };

test('CA-1: the first step is standing still for 6 s, then jumping', () => {
  const m = M.create(1, 0);
  feed(m, 0, 5900, 100);
  assert.equal(m.state().step, 'still'); assert.ok(m.state().left >= 0 && m.state().left <= 1, 'under a second left: ' + m.state().left);
  feed(m, 5900, 6200, 100);
  assert.equal(m.state().step, 'jump'); assert.equal(m.state().left, 12);
  assert.deepEqual(M.STEPS.map(s => s.id), ['still', 'jump', 'crouch', 'rest']);
});
test('CA-2: five jumps in the jump step are five jumps and no crouch', () => {
  const m = M.create(1, 0); m.next();
  feed(m, 0, 10000, 50, t => ({ j: t % 2000 < 300 ? 1 : 0 }));
  assert.equal(m.state().step, 'jump'); assert.deepEqual(m.state().seen, [{ jumps: 5, crouches: 0 }]);
  assert.equal(m.totals().players[0].steps[1].jumps, 5); assert.equal(m.totals().players[0].steps[0].jumps, 0, 'nothing in the step that was skipped');
});
test('CA-3: a crouch that is held counts once', () => {
  const m = M.create(1, 0); m.next(); m.next();
  feed(m, 0, 5000, 50, t => ({ c: t >= 1000 && t < 3000 ? 1 : 0 }));
  assert.deepEqual(m.state().seen, [{ jumps: 0, crouches: 1 }]);
});
test('CA-4: a jump of a child who is not ready does not count', () => {
  const m = M.create(1, 0); m.next();
  feed(m, 0, 4000, 50, t => ({ r: 0, j: t % 1000 < 300 ? 1 : 0 }));
  assert.deepEqual(m.state().seen, [{ jumps: 0, crouches: 0 }]);
});
test('CA-5: Next goes to the following step and, after the last, it is over', () => {
  const m = M.create(1, 0), seen = [m.state().step];
  for (let i = 0; i < 5; i++) { m.next(); seen.push(m.state().step); }
  assert.deepEqual(seen, ['still', 'jump', 'crouch', 'rest', 'done', 'done']); assert.equal(m.state().left, 0);
  const late = M.create(1, 0); feed(late, 0, 3000, 100); late.next();
  assert.equal(late.state().left, 12, 'the step that Next opens starts when Next is pressed');
  feed(late, 3000, 14000, 100); assert.equal(late.state().step, 'jump'); feed(late, 14000, 15200, 100); assert.equal(late.state().step, 'crouch');
});
test('the clock does not have to start at zero', () => {
  const m = M.create(1, 50000);
  feed(m, 50000, 53000, 100, t => ({ r: t < 51400 ? 0 : 1 }));
  assert.equal(m.state().step, 'still'); assert.equal(m.state().left, 4); assert.equal(m.totals().players[0].readyAt, 1400);
  m.tick(56100); assert.equal(m.state().step, 'jump');
  m.tick(40000); assert.equal(m.state().step, 'jump'); assert.equal(m.state().left, 12, 'a clock that goes back changes nothing');
});
test('CA-6: the shares of good readings and of each reason are what came in', () => {
  const m = M.create(1, 0), why = i => (i < 80 ? rd() : i < 90 ? rd({ o: 0, w: 'none', r: 0 }) : i < 95 ? rd({ o: 0, w: 'cut' }) : i < 98 ? rd({ o: 0, w: 'far' }) : rd({ o: 0, w: 'odd' }));
  for (let i = 0; i < 100; i++) m.feed([why(i)], i * 50, 30, true);
  const p = m.totals().players[0];
  assert.equal(p.readings, 100); assert.equal(p.valid, 80); assert.deepEqual(p.why, { none: 10, cut: 5, far: 3, odd: 2 });
  const txt = m.report(INFO, 'pt');
  assert.match(txt, /vale 80 %/); assert.match(txt, /sem corpo 10 %/); assert.match(txt, /cortada 5 %/); assert.match(txt, /longe 3 %/); assert.match(txt, /torta 2 %/);
});
test('CA-7: readings per second and the time of each one', () => {
  const m = M.create(1, 0); feed(m, 0, 7000, 70);
  const t = m.totals();
  assert.ok(Math.abs(t.rate - 1000 / 70) < 0.05, 'one every 70 ms is 14.3 a second: ' + t.rate); assert.equal(t.ms, 30); assert.equal(t.both, 100);
  assert.match(m.report(INFO, 'pt'), /14,[0-9] por segundo/); assert.match(m.report(INFO, 'en'), /14\.[0-9] a second/); assert.match(m.report(INFO, 'pt'), /30 ms/);
});
test('CA-8: with two children, each one\'s jumps are her own, and the report has both', () => {
  const m = M.create(2, 0); m.next();
  feed(m, 0, 6000, 50, (t, p) => ({ j: p === 1 && t % 2000 < 300 ? 1 : 0 }), 2);
  assert.deepEqual(m.state().seen, [{ jumps: 0, crouches: 0 }, { jumps: 3, crouches: 0 }]);
  const txt = m.report(INFO, 'pt'); assert.match(txt, /Jogador 1/); assert.match(txt, /Jogador 2/);
});
test('CA-9: the report comes in the three languages, with the version and the device, and without the room code', () => {
  const m = M.create(1, 0); feed(m, 0, 3000, 100, t => ({ r: t < 1400 ? 0 : 1 }));
  const pt = m.report(INFO, 'pt'), en = m.report(INFO, 'en'), es = m.report(INFO, 'es');
  assert.match(pt, /medição/); assert.match(en, /measurement/); assert.match(es, /medición/);
  for (const txt of [pt, en, es]) { assert.match(txt, /9\.9\.9/); assert.match(txt, /Test Phone 3000/); assert.match(txt, /640x480/); assert.ok(!/ABCDEF/.test(txt), 'no room code'); assert.ok(txt.split('\n').length <= 14, 'short enough to paste'); }
  assert.match(pt, /pronta em 1,4 s/); assert.match(en, /ready in 1\.4 s/);
  assert.match(pt, /pular: 0 pulos, 0 agachadas \(certo: 5 pulos\)/);
  for (const id of ['still', 'jump', 'crouch', 'rest', 'done']) for (const l of ['pt', 'en', 'es']) assert.ok(M.word(id, l).length > 3, 'a word for ' + id + ' in ' + l);
  assert.notEqual(M.word('jump', 'pt'), M.word('jump', 'en'));
});
test('CA-10: with no reading at all the clock still moves the steps, and the report says so', () => {
  const m = M.create(1, 0);
  m.tick(7000); assert.equal(m.state().step, 'jump');
  m.tick(60000); assert.equal(m.state().step, 'done');
  assert.equal(m.totals().rate, 0); assert.equal(m.totals().players[0].readings, 0);
  assert.match(m.report(INFO, 'pt'), /Leituras: 0/); assert.match(m.report(INFO, 'pt'), /não ficou pronta/); assert.match(m.report(INFO, 'en'), /never got ready/);
});
test('RN-5: readings that stop in the middle show in the report (how many came, and the longest pause)', () => {
  const m = M.create(1, 0); feed(m, 0, 5001, 50); m.tick(38000);
  const t = m.totals();
  assert.equal(t.count, 101); assert.equal(t.gap, 33000, 'from the last reading to the end of the measurement');
  assert.match(m.report(INFO, 'pt'), /Leituras: 101 · 20,0 por segundo · maior pausa 33,0 s/);
  assert.match(m.report(INFO, 'en'), /Readings: 101 · 20\.0 a second · longest pause 33\.0 s/);
  assert.match(m.report(INFO, 'es'), /Lecturas: 101 · 20,0 por segundo · mayor pausa 33,0 s/);
  const late = M.create(1, 0); feed(late, 4000, 6000, 100); assert.equal(late.totals().gap, 4000, 'a late first reading is a pause too');
  const even = M.create(1, 0); feed(even, 0, 7000, 70); assert.equal(even.totals().gap, 70); assert.match(even.report(INFO, 'pt'), /maior pausa 0,1 s/);
});
