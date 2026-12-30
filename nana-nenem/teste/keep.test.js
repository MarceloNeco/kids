// Baby care, slice 1: keeping the baby on the device (spec docs/specs/bebe-fatia-1.md, CA-11 to CA-16).
// Run: node --test nana-nenem/teste/keep.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..');
let server, browser, base;
test.before(async () => {
  server = http.createServer((req, res) => {
    const n = req.url.slice(1); if (/^(lists|day|keep)\.js$/.test(n) && fs.existsSync(path.join(dir, n))) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(fs.readFileSync(path.join(dir, n))); return; }
    res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!DOCTYPE html><script src="lists.js"></script><script src="day.js"></script><script src="keep.js"></script>');
  });
  await new Promise(r => server.listen(0, r)); base = 'http://localhost:' + server.address().port + '/'; browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });
const open = async (t, before) => { const ctx = await browser.newContext(); t.after(() => ctx.close()); if (before) await ctx.addInitScript(before); const pg = await ctx.newPage(); await pg.goto(base); await pg.evaluate(helpers); return pg; };
const helpers = () => {
  window.fresh = id => BabyDay.name(BabyDay.wrap(BabyDay.born({ id, who: 'cap', skin: 2, blanket: 1, at: 5 }), () => .4), 'Lia');
  window.night = b => BabyDay.finish(BabyDay.sunset(b), 'rock', () => .4);
  window.raw = (store, id, value) => new Promise((ok, bad) => { const r = indexedDB.open(BabyKeep.NAME); r.onerror = bad; r.onsuccess = () => { const d = r.result, tx = d.transaction(store, value ? 'readwrite' : 'readonly'), q = value ? tx.objectStore(store).put(value) : tx.objectStore(store).get(id); tx.oncomplete = () => { d.close(); ok(q.result); }; }; });
};

test('CA-11: the baby comes back the same after the page closes', { timeout: 30000 }, async t => {
  const pg = await open(t), a = await pg.evaluate(async () => { const k = await BabyKeep.open(); return (await k.save(fresh('a'))).baby; });
  await pg.reload(); await pg.evaluate(helpers);
  const r = await pg.evaluate(async () => { const k = await BabyKeep.open(); return { kept: k.kept, got: await k.load('a'), all: await k.list(), none: await k.load('zz') }; });
  assert.equal(r.kept, true); assert.deepEqual(r.got.baby, a); assert.equal(r.got.from, 'now'); assert.equal(r.none.from, 'none'); assert.deepEqual(r.all.map(x => [x.id, x.who, x.name, x.age]), [['a', 'cap', 'Lia', 'newborn']]);
});

test('CA-12: spoiled, the copy of the night comes; without it, a new one with who, name and age', { timeout: 30000 }, async t => {
  const pg = await open(t), r = await pg.evaluate(async () => {
    const k = await BabyKeep.open(), slept = (await k.save(night(fresh('a')))).baby, awake = (await k.save(BabyDay.wake(slept))).baby;
    const spoil = [{ want: 'nonsense' }, { day: 'x' }, { album: null }, { day: -3 }, { who: 'nobody' }], back = [];
    for (const s of spoil) { await raw('babies', null, Object.assign({}, awake, s)); const g = await k.load('a'); back.push([g.from, g.baby.day, g.baby.asleep]); }
    const again = await k.save(BabyDay.wake((await k.load('a')).baby));
    await raw('babies', null, { id: 'a', name: 'Lia', who: 'cap', age: 'newborn', format: 1 }); await raw('nights', null, { id: 'a' }); const g = await k.load('a');
    const lost = await (async () => { await raw('babies', null, { id: 'q', format: 1, name: 7 }); return k.load('q'); })();
    await raw('babies', null, { id: 'w', format: 1, name: 7, age: 'newborn' }); await raw('nights', null, { id: 'w', format: 1, name: 'Bia', who: 'cap' }); const mixed = (await k.load('w')).baby.name;
    return { back, day: slept.day, saved: again.ok, g, lost, mixed };
  });
  for (const b of r.back) assert.deepEqual(b, ['night', r.day, true]); assert.equal(r.saved, true, 'the baby of the night cannot be kept again');
  assert.equal(r.g.from, 'rescued'); assert.deepEqual([r.g.baby.name, r.g.baby.who, r.g.baby.age, r.g.baby.want], ['Lia', 'cap', 'newborn', 'feed']);
  assert.equal(r.lost.from, 'rescued'); assert.equal(r.lost.baby.name, null); assert.equal(r.mixed, 'Bia', 'the name that could be read was lost');
});

test('CA-13: the window left behind does not write over the newer baby', { timeout: 30000 }, async t => {
  const pg = await open(t), two = await pg.context().newPage(); await two.goto(base); await two.evaluate(helpers);
  await pg.evaluate(async () => { window.k = await BabyKeep.open(); window.mine = (await k.save(fresh('a'))).baby; });
  await two.evaluate(async () => { const k = await BabyKeep.open(), b = (await k.load('a')).baby; await k.save(BabyDay.finish(b, 'feed', () => .4)); });
  const r = await pg.evaluate(async () => { const s = await k.save(BabyDay.name(mine, 'Old')); return { s, now: (await k.load('a')).baby }; });
  assert.equal(r.s.ok, false); assert.equal(r.s.baby.want, 'lap'); assert.equal(r.now.name, 'Lia'); assert.deepEqual(r.s.baby, r.now);
  const spoiled = await pg.evaluate(async () => { await raw('babies', null, Object.assign({}, mine, { day: 'x', rev: 90 })); const s = await k.save(mine), g = await k.load('a'), t = await k.save(g.baby); return { ok: s.ok, id: s.baby && s.baby.id, after: t.ok }; });
  assert.deepEqual(spoiled, { ok: false, id: 'a', after: true });
});

test('CA-14: a baby of a newer format is neither opened nor written over', { timeout: 30000 }, async t => {
  const pg = await open(t), r = await pg.evaluate(async () => {
    const k = await BabyKeep.open(), b = (await k.save(fresh('a'))).baby, later = Object.assign({}, b, { format: b.format + 1, wings: 2 }); await raw('babies', null, later);
    const g = await k.load('a'), s = await k.save(Object.assign({}, b, { rev: 999 })); return { g, s: s.ok, now: await raw('babies', 'a'), later };
  });
  assert.equal(r.g.from, 'later'); assert.equal(r.g.baby, null); assert.equal(r.s, false); assert.deepEqual(r.now, r.later);
});

test('CA-15: a device that keeps nothing: the game goes on and knows it', { timeout: 30000 }, async t => {
  for (const before of [() => { Object.defineProperty(window, 'indexedDB', { value: undefined }); }, () => { IDBFactory.prototype.open = () => { throw new Error('no'); }; }, () => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; }]) {
    const pg = await open(t, before), r = await pg.evaluate(async () => { const k = await BabyKeep.open(), s = await k.save(fresh('a')), two = await k.save(BabyDay.finish(s.baby, 'feed', () => .4)); return { s: s.ok, two: two.ok, kept: k.kept, want: (await k.load('a')).baby.want, n: (await k.list()).length }; });
    assert.deepEqual(r, { s: true, two: true, kept: false, want: 'lap', n: 1 });
  }
});

test('CA-16: 200 babies of 60 days: each under 20 kB, one opens in less than a second', { timeout: 60000 }, async t => {
  const pg = await open(t), r = await pg.evaluate(async () => {
    const k = await BabyKeep.open(); let b = fresh('m'), size = 0; for (let d = 0; d < 60; d++) { while (b.want !== 'rock') b = BabyDay.finish(b, b.want, Math.random); b = BabyDay.wake(night(b)); }
    size = new Blob([JSON.stringify(b)]).size; for (let i = 0; i < 200; i++) await k.save(Object.assign({}, b, { id: 'm' + i })); const t0 = performance.now(), n = await BabyKeep.open(), g = await n.load('m117'); const one = performance.now() - t0; const all = (await n.list()).length; return { size, one, all, day: g.baby.day, ms: performance.now() - t0 };
  });
  assert.equal(r.day, 61); assert.equal(r.all, 200); assert.ok(r.size < 20000, r.size + ' bytes'); assert.ok(r.one < 1000 && r.ms < 1000, r.one + ' ms, list ' + r.ms);
});

test('CA-18: a write that failed once does not pass over what another window kept later', { timeout: 30000 }, async t => {
  const pg = await open(t), two = await pg.context().newPage(); await two.goto(base); await two.evaluate(helpers);
  await pg.evaluate(async () => { window.k = await BabyKeep.open(); window.a1 = (await k.save(fresh('a'))).baby; const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new Error('once'); }; window.a2 = (await k.save(BabyDay.name(a1, 'OldA'))).baby; IDBObjectStore.prototype.put = put; });
  await two.evaluate(async () => { const k = await BabyKeep.open(); await k.save(BabyDay.name((await k.load('a')).baby, 'NewerB')); });
  const r = await pg.evaluate(async () => { const before = k.kept, s = await k.save(a2); return { before, ok: s.ok, name: s.baby.name, now: (await k.load('a')).baby.name, kept: k.kept }; });
  assert.deepEqual(r, { before: false, ok: false, name: 'NewerB', now: 'NewerB', kept: true });
});

test('RN-32: a fourth baby is not kept, and the three stay', { timeout: 30000 }, async t => {
  const pg = await open(t), r = await pg.evaluate(async () => {
    const k = await BabyKeep.open(); for (const id of ['a', 'b', 'c']) await k.save(fresh(id));
    const fourth = await k.save(fresh('d'), 3), old = await k.save((await k.load('b')).baby, 3), free = (await k.save(fresh('e'))).ok, all = await k.list();
    return { fourth, old: old.ok, free, ids: all.map(x => x.id).sort(), kept: k.kept };
  });
  assert.equal(r.fourth.ok, false); assert.equal(r.fourth.baby, null); assert.equal(r.fourth.full, true); assert.equal(r.old, true); assert.equal(r.free, true, 'without a limit asked, the keeper keeps'); assert.deepEqual(r.ids, ['a', 'b', 'c', 'e']); assert.equal(r.kept, true);
});
