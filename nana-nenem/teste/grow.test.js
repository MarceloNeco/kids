// Nana Neném, slice 5: the candle and the baby of 7 months (spec docs/specs/bebe-fatia-5.md, CA-120 to CA-139).
// Run: node --test nana-nenem/teste/grow.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./stage');
const { SIZES, open, ready, state, until, untilKept, wait, at, tap, drag, saved, tabTo, withBaby, doCare } = S;
test.before(S.start); test.after(S.stop);

const view = s => ({ width: s[0], height: s[1] });
const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const RIPE = { asleep: true, want: null, day: 4, nights: 3, aged: 3, plant: 4, name: 'Lua' };             // three nights slept: the candle is due
const BIG = { age: 'seven', aged: 0, day: 5, nights: 4, plant: 5, name: 'Lua' };                         // 7 months, in the morning
const boxes = (pg, sels) => pg.evaluate(sels => {
  const r = {}; sels.forEach(s => { r[s] = Array.from(document.querySelectorAll(s)).filter(e => !e.closest('[hidden]') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }); }); return r;
}, sels);
const over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > .5 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > .5;
// at rest for five drawings in a row (the moment a care begins, the change of scene has not begun yet)
const rest = pg => pg.evaluate(() => new Promise((ok, bad) => { let n = 0; const t = performance.now(); (function f() {
  const s = window.__game.state(), m = window.__game.move(); n = !s.busy && !s.alone && window.__game.mix() === 1 && m.kind === null ? n + 1 : 0;
  if (n >= 5) ok(); else if (performance.now() - t > 15000) bad(new Error('never at rest')); else requestAnimationFrame(f);
})(); }));
// what is written on the device, as it is, and a baby written there as he is
const raw = (pg, id, put) => pg.evaluate(([id, put]) => new Promise((ok, bad) => {
  const r = indexedDB.open(window.BabyKeep.NAME, 1); r.onerror = () => bad(r.error);
  r.onsuccess = () => { const tx = r.result.transaction(['babies'], put ? 'readwrite' : 'readonly'), s = tx.objectStore('babies'); let out = null; if (put) s.put(put); else { const q = s.get(id); q.onsuccess = () => { out = q.result; }; } tx.oncomplete = () => { r.result.close(); ok(out); }; tx.onerror = () => bad(tx.error); };
}), [id, put || null]);
// the mean color of a small square of his living drawing, around a point of his body
const color = (pg, name, dy = 0) => pg.evaluate(([n, dy]) => { const p = window.__baby.at(n), v = window.__baby.pixels(p.x - 5, p.y + dy - 5, 10, 10), c = [0, 0, 0]; v.forEach((q, i) => { c[i % 3] += q / (v.length / 3); }); return c; }, [name, dy]);
const hair = c => c[0] < 185 && c[0] - c[2] > 30;          // brown; the cap of the newborn is cream
// one note a frame: what the game says, what the painter got, and his living drawing as the page shows it
const record = pg => pg.evaluate(() => {
  window.__rec = []; window.__recOn = true; const F = window.__game.geo().face;
  const face = () => { const c = document.querySelector('#baby'), cs = getComputedStyle(c), M = new DOMMatrix(cs.transform === 'none' ? '' : cs.transform), k = c.clientWidth / 838, p = M.transformPoint(new DOMPoint((F[0] + F[2] / 2 + 34) * k, (F[1] + F[3] / 2 + 34) * k)); return { x: p.x, y: p.y, w: F[2] * k * Math.hypot(M.a, M.b), a: Math.atan2(M.b, M.a) * 180 / Math.PI, alpha: cs.visibility === 'hidden' ? 0 : Number(cs.opacity) }; };
  (function loop() { if (!window.__recOn) return; const s = window.__game.state(); window.__rec.push({ time: performance.now(), m: window.__game.move(), painted: window.__game.painted(), dom: face(), place: s.place, drawn: s.drawn }); requestAnimationFrame(loop); })();
});
const stop = pg => pg.evaluate(() => { window.__recOn = false; return window.__rec; });
const LYING = ['bare', 'lying'];
function together(notes, H, what) {
  const seen = n => [['mat', n.dom], ['held', n.m.held], ['flat', n.m.bare]].filter(x => x[1] && x[1].alpha > .6 && x[1].y - x[1].w / 2 < H && x[1].y + x[1].w / 2 > 0);
  notes.forEach((n, i) => {
    const v = seen(n); for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) assert.ok(gap(v[a][1], v[b][1]) < .5 * Math.max(v[a][1].w, v[b][1].w), what + ': two of him apart (' + v[a][0] + ' and ' + v[b][0] + ', ' + Math.round(gap(v[a][1], v[b][1])) + ' points, t = ' + n.m.t + ')');
    if (!i) return; let k = i - 1; while (k > 0 && n.time - notes[k].time < 30) k--; const p = notes[k], dt = (n.time - p.time) / 1000; if (dt < .03 || dt > .15) return;
    const was = seen(p); if (v.length && was.length) { const d = Math.min(...v.map(x => Math.min(...was.map(y => gap(x[1], y[1]))))); assert.ok(d / dt <= 3 * H, what + ': he jumps ' + Math.round(d) + ' points in ' + Math.round(dt * 1000) + ' ms (' + p.m.from + ' > ' + p.m.to + ' at ' + p.m.t.toFixed(2) + ')'); }
  });
}
const honest = (notes, what) => notes.forEach(n => {
  if (n.m.kind !== 'morph' && n.m.kind !== 'fade') {
    const her = n.painted.find(g => !LYING.includes(g.name)), him = n.painted.find(g => LYING.includes(g.name));
    if (n.m.held) { assert.ok(her, what + ': the game tells of mother and the painter got no painting of her'); assert.ok(gap(n.m.held, her) < 3 && Math.abs(n.m.held.w - her.w) < 3, what + ': mother is not painted where the game says (' + JSON.stringify([n.m, her, n.place, n.drawn]) + ')'); } else assert.ok(!her, what + ': a painting of mother nobody told of');
    if (n.m.bare && n.m.bare.alpha > .05) { assert.ok(him, what + ': the game tells of him lying and the painter did not get him'); assert.ok(gap(n.m.bare, him) < 3 && Math.abs(n.m.bare.w - him.w) < 3 && Math.abs(n.m.bare.alpha - him.alpha) < .05, what + ': lying, he is not painted where the game says (' + JSON.stringify([n.m.bare, him]) + ')'); } else assert.ok(!him || him.alpha <= .06, what + ': him lying, painted, and nobody told of it');
  }
  if (n.m.baby && n.m.baby.alpha > .05) { assert.ok(gap(n.m.baby, n.dom) < 3, what + ': the drawing is not where the game says (' + JSON.stringify([n.m.baby, n.dom]) + ')'); assert.ok(Math.abs(n.m.baby.w - n.dom.w) < 3 && Math.abs(n.m.baby.a - n.dom.a) < 1.5, what + ': size or tilt differ'); }
});

test('CA-120: a baby kept by the version before opens whole, and is kept in the new format from then on', { timeout: 60000 }, async () => {
  const pg = await open();
  const old = await pg.evaluate(() => { const D = window.BabyDay, b = D.name(D.wrap(D.born({ id: 'old', who: 'cap', skin: 1, blanket: 2, at: 5 })), 'Bia'); const o = Object.assign({}, b, { format: 1, day: 3, nights: 2, plant: 3, today: 1, feeds: 1, want: 'diaper', album: b.album.concat([{ mark: 'first-feed', age: 'newborn', day: 1, outfit: 0, skin: 1 }, { mark: 'first-night', age: 'newborn', day: 1, outfit: 0, skin: 1 }]) }); delete o.aged; return o; });
  await raw(pg, null, old); await pg.reload(); await ready(pg); assert.equal(await pg.locator('.baby-card').count(), 1, 'the baby of the version before has no card');
  await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen === 'room'); const b = (await state(pg)).baby;
  for (const k of ['id', 'who', 'skin', 'blanket', 'name', 'age', 'day', 'nights', 'plant', 'today', 'feeds', 'want', 'album', 'home', 'asleep', 'made']) assert.deepEqual(b[k], old[k], k + ' was lost');
  assert.equal(b.aged, 2); await untilKept(pg, async () => { const k = await window.BabyKeep.open(), r = await k.load('old'); return !!r.baby && r.baby.format === 2 && r.baby.aged === 2 && r.from === 'now'; });
  assert.equal((await raw(pg, 'old')).format, 2);
});

test('CA-121: a baby of a newer format has no card, and stays as he is', { timeout: 60000 }, async () => {
  const pg = await open();
  const later = await pg.evaluate(() => { const D = window.BabyDay; return Object.assign({}, D.wrap(D.born({ id: 'new', who: 'cap', skin: 0, blanket: 0, at: 5 })), { format: window.BabyLists.format + 1, wings: 2 }); });
  await raw(pg, null, later); await pg.reload(); await ready(pg); assert.equal(await pg.locator('.baby-card').count(), 0); assert.deepEqual(await raw(pg, 'new'), later);
});

test('CA-122 and CA-127: the candle is on the night screen only when his nights are slept, clear of the other buttons; never at the last age', { timeout: 180000 }, async () => {
  let pg = await withBaby(Object.assign({}, RIPE, { nights: 2, aged: 2, day: 3, plant: 3 })); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg); assert.equal(await pg.locator('#candle').count(), 0, 'a candle after two nights'); await pg.context().close();
  pg = await withBaby(Object.assign({}, BIG, { asleep: true, want: null, aged: 5, nights: 9, day: 10, plant: 10 })); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg); assert.equal(await pg.locator('#candle').count(), 0, 'a candle at the last age'); await pg.context().close();
  for (const size of SIZES) {
    pg = await withBaby(RIPE, { viewport: view(size) }); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg); const what = size.join('x');
    const b = await boxes(pg, ['#candle', '#bye', '#more', '#help', '.bolinho-nav', '#who', '#nokeep']), c = b['#candle'][0]; assert.ok(c, what + ': no candle');
    assert.ok(c[0] >= 0 && c[1] >= 0 && c[2] <= size[0] && c[3] <= size[1], what + ': the candle is out of the screen'); assert.ok(c[2] - c[0] >= 48 && c[3] - c[1] >= 48, what + ': the candle is small');
    for (const s of Object.keys(b)) if (s !== '#candle') b[s].forEach(o => assert.ok(!over(c, o), what + ': the candle and ' + s + ' touch'));
    const face = await pg.evaluate(() => window.__game.face()); assert.ok(!over(c, [face.left, face.top, face.right, face.bottom]), what + ': the candle is over his face');
    assert.ok((await pg.getAttribute('#candle', 'aria-label')).length > 2); await pg.context().close();
  }
});

test('CA-123: the choice: he as he is and he bigger, side by side, whole, with names in the three languages', { timeout: 180000 }, async () => {
  const names = {};
  for (const [i, size] of SIZES.entries()) {
    const locale = ['pt-BR', 'en-US', 'es-ES', 'pt-BR'][i], pg = await withBaby(RIPE, { viewport: view(size), locale }); await until(pg, () => window.__game.state().screen === 'night'); const candle = await pg.getAttribute('#candle', 'aria-label'); await pg.click('#candle'); await until(pg, () => window.__game.state().screen === 'grow'); await rest(pg);
    const what = size.join('x'), b = await boxes(pg, ['#stay', '#bigger', '#help', '.bolinho-nav', '#nokeep', '#who', '#tray button']), a = b['#stay'][0], z = b['#bigger'][0]; assert.ok(a && z, what + ': the two pictures are not there');
    for (const c of [a, z]) { assert.ok(c[0] >= 0 && c[1] >= 0 && c[2] <= size[0] && c[3] <= size[1], what + ': a picture is out of the screen'); assert.ok(c[2] - c[0] >= 96 && c[3] - c[1] >= 96, what + ': a picture is smaller than 96 points'); }
    assert.ok(!over(a, z), what + ': the two pictures touch'); assert.ok(a[2] <= z[0], what + ': he as he is must be on the left');
    for (const s of ['#help', '.bolinho-nav', '#nokeep', '#who']) b[s].forEach(o => { assert.ok(!over(a, o) && !over(z, o), what + ': ' + s + ' is over a picture'); });
    assert.equal(b['#tray button'].length, 2, what + ': something else to tap on the choice screen');
    // each is a picture of him, not a blank disc: many colors in it
    for (const id of ['#stay', '#bigger']) assert.ok(await pg.evaluate(q => { const c = document.querySelector(q + ' canvas'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); return seen.size; }, id) > 12, what + ': ' + id + ' is not a picture of him');
    // he as he is wears the cap of the newborn; the bigger one is bareheaded, with his hair
    const top = id => pg.evaluate(q => { const c = document.querySelector(q + ' canvas'), w = c.width, h = c.height, d = c.getContext('2d').getImageData(Math.round(w * .4), Math.round(h * .14), Math.round(w * .2), Math.round(h * .1)).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k] / (d.length / 4); return m; }, id);
    const cap = await top('#stay'), head = await top('#bigger'); assert.ok(!hair(cap), what + ': he as he is has no cap (' + cap.map(Math.round) + ')'); assert.ok(hair(head), what + ': the bigger one is not the baby of 7 months, bareheaded (' + head.map(Math.round) + ')');
    names[locale] = [await pg.getAttribute('#stay', 'aria-label'), await pg.getAttribute('#bigger', 'aria-label'), candle]; await pg.context().close();
  }
  for (const l of ['pt-BR', 'en-US', 'es-ES']) assert.ok(names[l][2] && names[l][2].length > 8, 'the candle has no name in ' + l); assert.notEqual(names['pt-BR'][2], names['en-US'][2]); assert.notEqual(names['en-US'][2], names['es-ES'][2]); assert.notEqual(names['pt-BR'][2], names['es-ES'][2]);
  assert.notEqual(names['pt-BR'][0], names['pt-BR'][1]); assert.notEqual(names['pt-BR'][0], names['en-US'][0]); assert.notEqual(names['en-US'][1], names['es-ES'][1]); assert.notEqual(names['pt-BR'][1], names['es-ES'][1]);
});

test('CA-124: he as he is: everything goes on, nothing of him changed', { timeout: 60000 }, async () => {
  const pg = await withBaby(RIPE); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg); await wait(300); const before = await raw(pg, 'b0');
  await pg.click('#candle'); await until(pg, () => window.__game.state().screen === 'grow'); await pg.click('#stay'); await until(pg, () => window.__game.state().screen === 'night');
  assert.equal(await pg.locator('#candle').count(), 1, 'the candle left'); await wait(400); assert.deepEqual(await raw(pg, 'b0'), before); assert.equal((await state(pg)).baby.age, 'newborn');
});

test('CA-125 and CA-126: he bigger: kept at once, a short party, then the morning of a baby of 7 months', { timeout: 90000 }, async () => {
  let pg = await withBaby(RIPE); await until(pg, () => window.__game.state().screen === 'night'); const before = await raw(pg, 'b0');
  await pg.click('#candle'); await until(pg, () => window.__game.state().screen === 'grow'); await rest(pg);
  await pg.evaluate(() => { window.__party = { dark: 0, lights: 0, screens: [] }; (function f() { const s = window.__game.state().screen, p = document.querySelector('#party'), q = window.__party; if (q.screens[q.screens.length - 1] !== s) q.screens.push(s); if (p && !p.hidden) { q.dark = Math.max(q.dark, Number(getComputedStyle(p).opacity)); q.lights = Math.max(q.lights, p.querySelectorAll('i').length); if (s === 'party' && window.__game.state().shown === 'seven') q.changed = Math.max(q.changed || 0, Number(getComputedStyle(p).opacity)); } requestAnimationFrame(f); })(); });
  const t = Date.now(); await pg.click('#bigger');
  await untilKept(pg, async () => { const k = await window.BabyKeep.open(), r = await k.load('b0'); return !!r.baby && r.baby.age === 'seven'; }); assert.equal((await state(pg)).screen, 'party', 'he was only kept after the party');
  const kept = await raw(pg, 'b0'); assert.equal(kept.aged, 0); assert.equal(kept.album[kept.album.length - 1].mark, 'grew'); assert.equal(kept.album.length, before.album.length + 1);
  for (const k of ['name', 'skin', 'blanket', 'day', 'nights', 'plant']) assert.deepEqual(kept[k], before[k], k);
  await until(pg, () => window.__game.state().screen === 'room', null, 6500); assert.ok(Date.now() - t < 6500, 'the party is long'); const s = await state(pg), p = await pg.evaluate(() => window.__party);
  assert.deepEqual(p.screens.slice(-3), ['grow', 'party', 'room']); assert.ok(p.dark > .5, 'the screen never got dark (' + p.dark + ')'); assert.ok(p.changed > .8, 'he did not change while the screen was dark: he would be seen changing (' + p.changed + ')'); assert.ok(p.lights >= 6, 'no little lights');
  assert.equal(s.baby.age, 'seven'); assert.equal(s.baby.asleep, false); assert.equal(s.baby.day, before.day); assert.ok(s.want, 'he asks for nothing in the morning'); await rest(pg); assert.equal((await state(pg)).place, 'mat'); assert.equal(await pg.locator('#party:not([hidden])').count(), 0, 'the party is still there');
  assert.deepEqual(pg.errors, []); await pg.context().close();
  // closing the game in the middle of the party does not undo it
  pg = await withBaby(RIPE); await until(pg, () => window.__game.state().screen === 'night'); await pg.click('#candle'); await until(pg, () => window.__game.state().screen === 'grow'); await rest(pg); await pg.click('#bigger');
  await untilKept(pg, async () => { const k = await window.BabyKeep.open(), r = await k.load('b0'); return !!r.baby && r.baby.age === 'seven'; }); await pg.reload(); await ready(pg); await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen !== 'start');
  assert.equal((await state(pg)).baby.age, 'seven'); await pg.context().close();
  // with less motion asked: no little lights, the same end
  pg = await withBaby(RIPE, { calm: true }); await until(pg, () => window.__game.state().screen === 'night'); await pg.click('#candle'); await until(pg, () => window.__game.state().screen === 'grow');
  await pg.evaluate(() => { window.__lights = 0; (function f() { const p = document.querySelector('#party'); if (p && !p.hidden) window.__lights = Math.max(window.__lights, p.querySelectorAll('i').length); requestAnimationFrame(f); })(); });
  await pg.click('#bigger'); await until(pg, () => window.__game.state().screen === 'room', null, 6500); assert.equal(await pg.evaluate(() => window.__lights), 0, 'little lights with less motion asked'); assert.equal((await state(pg)).baby.age, 'seven');
});

test('CA-128: by the keyboard alone: the candle, back, the candle again, and growing', { timeout: 60000 }, async () => {
  const pg = await withBaby(RIPE); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg);
  await tabTo(pg, '#candle'); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'grow'); await rest(pg);
  await tabTo(pg, '#stay'); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg);
  await tabTo(pg, '#candle'); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'grow'); await rest(pg);
  await tabTo(pg, '#bigger'); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'room', null, 8000); assert.equal((await state(pg)).baby.age, 'seven');
});

test('CA-129 and CA-130: at 7 months he sits bareheaded and is alive: blinks, looks, laughs, opens his mouth for milk, turns away', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, BIG, { want: 'feed' })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg);
  let s = await state(pg); assert.equal(s.baby.age, 'seven'); assert.equal(s.drawn, 'baby'); assert.equal(s.shown, 'seven', 'the paintings in use are not the ones of 7 months'); assert.equal(s.place, 'mat');
  assert.ok(hair(await color(pg, 'cap', 26)), 'the top of his head is not hair: ' + JSON.stringify(await color(pg, 'cap', 26)));
  const n = (await pg.evaluate(() => window.__baby.state())).blinks; await until(pg, n => window.__baby.state().blinks > n, n, 9000);
  // he looks at the finger
  const box = await pg.evaluate(() => window.__baby.box()), head = await pg.evaluate(() => window.__baby.at('head'));
  await pg.mouse.move(box.right - 6, head.y); await pg.mouse.down(); await pg.mouse.move(box.right - 4, head.y + 2); await until(pg, () => window.__baby.state().gaze[0] > .3, null, 3000); await pg.mouse.up();
  // rubbed, he laughs
  const belly = await pg.evaluate(() => window.__baby.at('belly')); await pg.mouse.move(belly.x, belly.y); await pg.mouse.down(); for (let i = 0; i < 30; i++) await pg.mouse.move(belly.x + Math.sin(i) * 40, belly.y + Math.cos(i) * 12);
  await until(pg, () => window.__baby.state().face === 'laugh', null, 3000); await pg.mouse.up(); await until(pg, () => window.__baby.state().face !== 'laugh', null, 5000);
  // the milk near his mouth: he opens it; let go away from him, nothing began
  const mouth = await pg.evaluate(() => window.__baby.at('mouth')), far = { x: mouth.x + (mouth.x > 200 ? -150 : 150), y: mouth.y - 60 };
  await drag(pg, await at(pg, 'care-feed'), { x: far.x, y: far.y }, false); await pg.mouse.move(mouth.x + 70, mouth.y - 30, { steps: 4 }); s = await state(pg);
  await until(pg, () => window.__baby.state().face === 'open', null, 3000); if (s.care === null) await pg.mouse.move(far.x, box.top - 40 > 70 ? box.top - 40 : 70, { steps: 4 });        // the open mouth is asked for always (it was only looked at when no care had begun: spec bebe-boca-para-o-leite.md)
  await pg.mouse.up(); await until(pg, () => !window.__game.state().busy); await pg.context().close();
  // what he does not want: he turns his face away
  // the milk offered when he wants the diaper: he sees it near his mouth and turns away while it is still in the hand
  const q = await withBaby(Object.assign({}, BIG, { want: 'diaper', feeds: 2 })); await until(q, () => window.__game.state().screen === 'room'); await rest(q); assert.ok((await state(q)).tray.includes('feed'), 'no milk in the drawer to refuse');
  const m = await q.evaluate(() => window.__baby.at('mouth')); await drag(q, await at(q, 'care-feed'), { x: m.x + 20, y: m.y }, false); await until(q, () => Math.abs(window.__baby.state().turn) > .5, null, 3000); await q.mouse.up(); assert.equal((await state(q)).care, null);
});

test('CA-131: the whole feed and the burp at 7 months, with the cloth and with the bottle', { timeout: 120000 }, async () => {
  let pg = await withBaby(Object.assign({}, BIG, { want: 'feed' })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); const places = new Set(), names = new Set();
  await pg.evaluate(() => { window.__seen = { places: {}, names: {}, shown: {} }; (function f() { const s = window.__game.state(); window.__seen.places[s.place] = 1; window.__seen.shown[s.shown] = 1; window.__game.painted().forEach(g => { if (g.alpha > .9) window.__seen.names[g.name] = 1; }); requestAnimationFrame(f); })(); });
  await doCare(pg, 'feed', 'tap'); let s = await state(pg); assert.equal(s.baby.feeds, 1); assert.equal(s.want, 'lap'); assert.equal(s.baby.album.some(p => p.mark === 'first-feed'), true);
  await doCare(pg, 'lap', 'finger'); s = await state(pg); assert.notEqual(s.want, 'lap'); await rest(pg); assert.equal((await state(pg)).place, 'mat');
  const seen = await pg.evaluate(() => window.__seen); for (const p of ['mat', 'lap', 'nurse', 'shoulder']) assert.ok(seen.places[p], 'he was never at ' + p); assert.ok(!seen.places.suckle);
  for (const n of ['lap', 'nurse', 'shoulder']) assert.ok(seen.names[n], 'the painting ' + n + ' was never whole on the stage'); assert.deepEqual(Object.keys(seen.shown), ['seven']); assert.deepEqual(pg.errors, []); await pg.context().close();
  // the bottle
  pg = await withBaby(Object.assign({}, BIG, { want: 'feed' })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg);
  await tap(pg, await at(pg, 'care-feed')); await until(pg, () => { const s = window.__game.state(); return s.care === 'feed' && s.step === 1 && !s.busy && !s.alone; }, null, 12000);
  await tap(pg, await at(pg, 'other')); await until(pg, () => { const s = window.__game.state(); return s.step === 2 && !s.busy; }, null, 12000); assert.equal((await state(pg)).place, 'suckle'); await rest(pg);
  assert.ok((await pg.evaluate(() => window.__game.painted())).some(g => g.name === 'suckle' && g.alpha > .9));
});

test('CA-132: the diaper at 7 months: lying on the changer, covered from the beginning to the end, then sitting again', { timeout: 120000 }, async () => {
  const pg = await withBaby(Object.assign({}, BIG, { want: 'diaper', feeds: 2 })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg);
  await pg.evaluate(() => { window.__bad = []; window.__flat = 0; (function f() {
    const s = window.__game.state(), m = window.__game.move(), c = document.querySelector('#cover'), him = window.__game.painted().find(g => g.name === 'lying');
    if (s.care === 'diaper' && m.kind === null && s.place === 'changer') {
      window.__flat++; if (!him || him.alpha < .95) window.__bad.push('he is not lying on the changer (step ' + s.step + ')');
      const r = c.getBoundingClientRect(), h = window.__game.at('hips'); if (c.hidden || getComputedStyle(c).visibility === 'hidden' || Number(getComputedStyle(c).opacity) < .95) window.__bad.push('no cloth over him (step ' + s.step + ')');
      else if (!(h.x > r.left && h.x < r.right && h.y > r.top && h.y < r.bottom)) window.__bad.push('the cloth is not over his hips (step ' + s.step + ')');
      if (him && !(r.top > him.y + him.w * .45)) window.__bad.push('the cloth is over his face');
    }
    requestAnimationFrame(f); })(); });
  // the rest between the end of the care and the way back is not the end: wait for the mat
  await doCare(pg, 'diaper', 'finger'); await until(pg, () => window.__game.state().place === 'mat' && !window.__game.state().busy, null, 12000).catch(async () => { const q = await state(pg); assert.fail('never back on the mat: ' + JSON.stringify([q.place, q.care, q.step, q.at, q.busy, q.alone, q.gesture, q.screen])); }); await rest(pg); const s = await state(pg); assert.equal(s.place, 'mat'); assert.equal(s.drawn, 'baby'); assert.equal(s.baby.feeds, 0);
  const r = await pg.evaluate(() => ({ bad: window.__bad, flat: window.__flat })); assert.ok(r.flat > 30, 'he was hardly ever on the changer (' + r.flat + ' drawings)'); assert.deepEqual(Array.from(new Set(r.bad)), []); assert.deepEqual(pg.errors, []);
});

test('CA-133: the night at 7 months: rocked, in the crib on his back without a cap, and sitting again in the morning', { timeout: 120000 }, async () => {
  const pg = await withBaby(Object.assign({}, BIG, { want: 'rock' })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); assert.equal((await state(pg)).place, 'arms');
  await doCare(pg, 'rock', 'finger'); await until(pg, () => window.__game.state().screen === 'night', null, 12000); await rest(pg); let s = await state(pg); assert.equal(s.baby.aged, 1); assert.equal(s.shown, 'seven');
  const him = (await pg.evaluate(() => window.__game.painted())).find(g => g.name === 'bare'); assert.ok(him && him.alpha > .95, 'he is not in the crib');
  // the painting of him asleep: hair at the top of his head, and nothing but him in it
  const top = await pg.evaluate(() => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const F = window.__game.geo().bare, d = g.getImageData(Math.round(F[0] + F[2] / 2) - 5, Math.round(F[1] - F[3] * .28), 10, 10).data, v = [0, 0, 0, 0]; for (let k = 0; k < d.length; k++) v[k % 4] += d[k] / 100; ok(v); }; i.src = 'bare7.webp'; }));
  assert.ok(top[3] > 200 && hair(top), 'asleep, the top of his head is not hair: ' + JSON.stringify(top));
  await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); s = await state(pg); assert.equal(s.place, 'mat'); assert.equal(s.drawn, 'baby'); assert.deepEqual(pg.errors, []);
});

test('CA-134: his tone of skin, sitting and in every whole painting', { timeout: 120000 }, async () => {
  const reds = { sit: [], lap: [], shoulder: [], arms: [], lying: [], bare: [] };
  for (const skin of [0, 1, 2]) {
    const pg = await withBaby(Object.assign({}, BIG, { skin, want: 'feed' })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); reds.sit.push((await color(pg, 'cheek'))[0]);
    const r = await pg.evaluate(() => { const G = window.__game.geo(), out = {}; [['lap', G.low], ['shoulder', G.high], ['arms', G.low], ['lying', G.flat], ['bare', G.bare]].forEach(x => { out[x[0]] = window.__game.dyed(x[0], [x[1][0] + x[1][2] * .5 - 6, x[1][1] + x[1][3] * .78 - 6, 12, 12]); }); return out; });
    for (const n of Object.keys(r)) { assert.ok(r[n] && r[n][3] > 200, n + ' has no paint where his face is'); reds[n].push(r[n][0]); } await pg.context().close();
  }
  for (const n of Object.keys(reds)) assert.ok(reds[n][0] > reds[n][1] + 12 && reds[n][1] > reds[n][2] + 12, n + ' does not change with the tone: ' + reds[n].map(Math.round));
});

test('CA-135: at 7 months nothing covers his face, in any place, upright and lying down', { timeout: 300000 }, async () => {
  const THINGS = ['#help', '#tray', '.bolinho-nav', '#nokeep', '#who', '#balloon', '#sky', '.tela-inteira-bt'];
  const check = async (pg, what) => { await rest(pg); const f = await pg.evaluate(() => window.__game.face()), b = await boxes(pg, THINGS), box = [f.left, f.top, f.right, f.bottom], s = await pg.evaluate(() => ({ W: innerWidth, H: innerHeight }));
    assert.ok(box[0] >= -1 && box[1] >= -1 && box[2] <= s.W + 1 && box[3] <= s.H + 1, what + ': his face is out of the screen ' + JSON.stringify(box.map(Math.round)));
    for (const sel of THINGS) b[sel].forEach(o => assert.ok(!over(box, o), what + ': ' + sel + ' is over his face ' + JSON.stringify([box.map(Math.round), o.map(Math.round)]))); };
  for (const size of SIZES) {
    const tag = p => p + ' ' + size.join('x'), o = { viewport: view(size) };
    let pg = await withBaby(Object.assign({}, BIG, { want: 'feed' }), o); await until(pg, () => window.__game.state().screen === 'room'); await check(pg, tag('mat'));
    await pg.click('#help'); await until(pg, () => window.__game.state().balloon); await check(pg, tag('mat with the balloon'));
    await tap(pg, await at(pg, 'care-feed')); await until(pg, () => { const s = window.__game.state(); return s.step === 1 && !s.busy && !s.alone; }, null, 12000); await check(pg, tag('lap'));
    await tap(pg, await at(pg, 'thing')); await until(pg, () => { const s = window.__game.state(); return s.step === 2 && !s.busy && !s.alone; }, null, 12000); await check(pg, tag('nurse')); await pg.context().close();
    pg = await withBaby(Object.assign({}, BIG, { want: 'lap', feeds: 1 }), o); await until(pg, () => window.__game.state().screen === 'room'); await check(pg, tag('lap at rest'));
    await tap(pg, await at(pg, 'care-lap')); await until(pg, () => { const s = window.__game.state(); return s.step === 1 && !s.busy && !s.alone; }, null, 12000); await check(pg, tag('shoulder')); await pg.context().close();
    pg = await withBaby(Object.assign({}, BIG, { want: 'diaper', feeds: 2 }), o); await until(pg, () => window.__game.state().screen === 'room'); await pg.mouse.move(2, 2);
    const from = await at(pg, 'care-diaper'), to = await at(pg, 'baby'); await drag(pg, from, to); await until(pg, () => { const s = window.__game.state(); return s.care === 'diaper' && s.place === 'changer' && !s.busy; }, null, 12000); await check(pg, tag('changer')); await pg.context().close();
    pg = await withBaby(Object.assign({}, BIG, { want: 'rock' }), o); await until(pg, () => window.__game.state().screen === 'room'); await check(pg, tag('arms')); await pg.context().close();
    pg = await withBaby(Object.assign({}, BIG, { asleep: true, want: null }), o); await until(pg, () => window.__game.state().screen === 'night'); await check(pg, tag('crib')); await pg.context().close();
  }
});

test('CA-136: the changes of scene at 7 months: what the game says is what is on the screen, never two of him apart, never a jump', { timeout: 240000 }, async () => {
  for (const size of [[390, 844], [844, 390]]) {
    const o = { viewport: view(size) }, H = size[1], tag = p => p + ' ' + size.join('x');
    // mat > lap, and back by giving up; lap > shoulder
    let pg = await withBaby(Object.assign({}, BIG, { want: 'feed' }), o); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); await record(pg); await wait(120);
    // given up: taken back to the drawer (let go on him, the step would go on by itself: spec bebe-soltar-vale.md)
    const drawer = await at(pg, 'care-feed'); await drag(pg, drawer, await at(pg, 'baby'), false); await pg.waitForFunction(() => window.__game.state().at > .35 && window.__game.move().kind === 'carry', null, { timeout: 8000 }); await pg.mouse.move(drawer.x, drawer.y); await pg.mouse.up(); await until(pg, () => window.__game.state().care === null && !window.__game.state().busy, null, 8000); await rest(pg);
    let notes = await stop(pg); assert.ok(notes.filter(n => n.m.kind === 'carry').length > 15, tag('mat > lap and back') + ': hardly any drawing of the way'); honest(notes, tag('mat > lap and back')); together(notes, H, tag('mat > lap and back'));
    await record(pg); await doCare(pg, 'feed', 'tap'); await doCare(pg, 'lap', 'tap'); await rest(pg); notes = await stop(pg);
    for (const k of ['carry', 'morph']) assert.ok(notes.some(n => n.m.kind === k), tag('feed and burp') + ': no ' + k); honest(notes, tag('feed and burp')); together(notes, H, tag('feed and burp')); assert.deepEqual(pg.errors, []); await pg.context().close();
    // mat > changer > mat: lifted sitting, laid down
    pg = await withBaby(Object.assign({}, BIG, { want: 'diaper', feeds: 2 }), o); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); await record(pg); await wait(120);
    await doCare(pg, 'diaper', 'tap'); await rest(pg); notes = await stop(pg); const way = notes.filter(n => n.m.kind === 'carry' && (n.m.from === 'changer' || n.m.to === 'changer'));
    assert.ok(way.length > 15, tag('changer') + ': hardly any drawing of the way'); assert.ok(!notes.some(n => n.m.kind === 'pan'), tag('changer') + ': the strip of the newborn'); honest(notes, tag('changer')); together(notes, H, tag('changer'));
    assert.ok(way.some(n => n.m.baby && n.m.baby.alpha > .3 && n.m.bare && n.m.bare.alpha > .3), tag('changer') + ': one drawing never gives way to the other'); await pg.context().close();
    // arms > crib, crib > mat
    pg = await withBaby(Object.assign({}, BIG, { want: 'rock' }), o); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); await record(pg); await wait(120);
    await doCare(pg, 'rock', 'tap'); await until(pg, () => window.__game.state().screen === 'night', null, 12000); await rest(pg); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); notes = await stop(pg);
    assert.ok(notes.filter(n => n.m.kind === 'carry' && n.m.to === 'crib').length > 10, tag('to the crib') + ': hardly any drawing of the way'); assert.ok(notes.filter(n => n.m.kind === 'carry' && n.m.from === 'crib').length > 10, tag('from the crib') + ': hardly any drawing of the way');
    honest(notes, tag('night and morning')); together(notes, H, tag('night and morning')); await pg.context().close();
  }
});

test('CA-137: the help at 7 months goes to the right place; at night it shows the candle, and at the choice the bigger one', { timeout: 120000 }, async () => {
  const help = pg => pg.evaluate(() => window.__game.help()), middle = (pg, sel) => pg.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  const trail = (pg, ms) => pg.evaluate(ms => new Promise(ok => { const out = [], t = performance.now(); (function f() { const h = window.__game.help(); if (h.on) out.push({ x: h.x, y: h.y }); if (performance.now() - t < ms) requestAnimationFrame(f); else ok(out); })(); }), ms);
  const nearest = (points, p) => Math.min.apply(null, points.map(q => gap(p, q)));
  let pg = await withBaby(Object.assign({}, BIG, { want: 'feed' })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg);
  await pg.click('#help'); await until(pg, () => window.__game.help().on && window.__game.help().left > 0, null, 1500); let t = await trail(pg, 2600);
  assert.ok(nearest(t, await at(pg, 'care-feed')) < 60, 'the hand does not start at the milk'); assert.ok(nearest(t, await at(pg, 'baby')) < 60, 'the hand does not reach him sitting');
  await tap(pg, await at(pg, 'care-feed')); await until(pg, () => { const s = window.__game.state(); return s.step === 1 && !s.busy && !s.alone; }, null, 12000); await rest(pg); await tap(pg, await at(pg, 'thing'));
  await until(pg, () => { const s = window.__game.state(); return s.step === 2 && !s.busy && !s.alone; }, null, 12000); await rest(pg); await pg.click('#help'); await until(pg, () => window.__game.help().on && window.__game.help().left > 0, null, 1500);
  t = await trail(pg, 1500); assert.equal((await help(pg)).gesture, 'rub'); assert.ok(nearest(t, await at(pg, 'goal')) < 60, 'the hand does not stroke where his head is'); await pg.context().close();
  pg = await withBaby(RIPE); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg); await pg.click('#help'); await until(pg, () => window.__game.help().on && window.__game.help().left > 0, null, 1500);
  t = await trail(pg, 900); assert.ok(nearest(t, await middle(pg, '#candle')) < 40, 'the hand does not show the candle'); assert.ok(await pg.evaluate(() => document.querySelector('#candle').classList.contains('glow')));
  await pg.click('#candle'); await until(pg, () => window.__game.state().screen === 'grow'); await rest(pg); await pg.click('#help'); await until(pg, () => window.__game.help().on && window.__game.help().left > 0, null, 1500);
  t = await trail(pg, 900); assert.ok(nearest(t, await middle(pg, '#bigger')) < 40, 'the hand does not show the bigger one'); assert.equal((await state(pg)).baby.age, 'newborn', 'the help made him grow');
});

test('CA-138 and CA-139: in the nursery each one as he is; the paintings of an age are asked for only when a baby of that age is there', { timeout: 90000 }, async () => {
  const seven = r => /\/(baby7|lap7|bare7|faces7|lying7)\.(webp|png)/.test(r);
  let asked = [], pg = await withBaby([{ name: 'Lia', day: 2, nights: 1, aged: 1, plant: 2 }, { name: 'Lua', day: 2, nights: 1, aged: 1, plant: 2, asleep: true, want: null }], { stay: true, before: p => { p.on('request', r => asked.push(r.url())); } });
  await wait(600); assert.deepEqual(asked.filter(seven), [], 'paintings of 7 months asked for with only newborns'); await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen !== 'start'); await rest(pg); await wait(300);
  assert.deepEqual(asked.filter(seven), [], 'paintings of 7 months asked for by a newborn'); await pg.context().close();
  asked = []; pg = await withBaby([{ name: 'Lia', day: 2, nights: 1, aged: 1, plant: 2 }, Object.assign({}, BIG)], { stay: true, before: p => { p.on('request', r => asked.push(r.url())); } });
  await until(pg, () => document.querySelectorAll('.baby-card').length === 2); assert.ok(asked.some(seven), 'the paintings of 7 months were not asked for');
  // the top of each round picture: cream cap for the newborn, hair for the bigger one
  const tops = await pg.evaluate(() => Array.from(document.querySelectorAll('.baby-card')).map(e => { const c = e.querySelector('canvas'), d = c.getContext('2d').getImageData(Math.round(c.width / 2) - 4, Math.round(c.height * .2), 8, 8).data, v = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) for (let j = 0; j < 3; j++) v[j] += d[k + j] / 64; return { id: e.dataset.id, v }; }));
  const big = tops.find(t => t.id === 'b1'), small = tops.find(t => t.id === 'b0'); assert.ok(hair(big.v), 'the bigger one has no hair in his picture: ' + JSON.stringify(big.v)); assert.ok(!hair(small.v) && small.v[0] > 200, 'the newborn has no cap in his picture: ' + JSON.stringify(small.v));
  await pg.click('.baby-card[data-id="b1"]'); await until(pg, () => window.__game.state().screen === 'room'); assert.equal((await state(pg)).baby.age, 'seven'); assert.deepEqual(pg.errors, []);
});

// from the independent review (spec bebe-fatia-5.md, RN-108 to RN-111)
test('CA-158: in the darker tones his painted faces have no light line: over his forehead, laughing, each tone is the first one made darker by the same amount', { timeout: 120000 }, async () => {
  const rows = [];
  for (const skin of [0, 1, 2]) {
    const pg = await withBaby(Object.assign({}, BIG, { want: 'feed', skin })); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg);
    const belly = await pg.evaluate(() => window.__baby.at('belly')); await pg.mouse.move(belly.x, belly.y); await pg.mouse.down(); for (let i = 0; i < 30; i++) await pg.mouse.move(belly.x + Math.sin(i) * 40, belly.y + Math.cos(i) * 12);
    await until(pg, () => window.__baby.state().face === 'laugh', null, 3000); await wait(350);
    // the brightness of each row of a strip that goes up from his nose through his forehead
    rows.push(await pg.evaluate(() => { const n = window.__baby.at('nose'), out = []; for (let y = -120; y <= -30; y += 3) { const v = window.__baby.pixels(n.x - 12, n.y + y, 24, 3); let l = 0; for (let i = 0; i < v.length; i += 3) l += (.3 * v[i] + .59 * v[i + 1] + .11 * v[i + 2]) / (v.length / 3); out.push(l); } return out; }));
    await pg.mouse.up(); await pg.context().close();
  }
  // skin only: the first rows below his hair are left out (hair takes the tone in another measure)
  const skinRows = rows[0].map((l, i) => i).filter(i => rows[0][i] > 195).slice(3); assert.ok(skinRows.length >= 12, 'the strip is not on his forehead (' + rows[0].map(Math.round) + ')');
  for (const k of [1, 2]) { const r = skinRows.map(i => rows[k][i] / rows[0][i]), wide = Math.max(...r) / Math.min(...r); assert.ok(wide < 1.02, 'tone ' + k + ': a line across his forehead, ' + ((wide - 1) * 100).toFixed(1) + ' % lighter than the skin beside it (' + r.map(v => v.toFixed(3)) + ')'); }
});
const lap7 = /lap7\.(webp|png)/, cut = r => r.abort();
test('CA-159: a painting of his age that does not come: the nursery says so with the button to load again, and his card comes by itself when the painting does', { timeout: 60000 }, async () => {
  const pg = await withBaby([BIG], { stay: true, before: p => p.route(lap7, cut) }); await pg.waitForSelector('#renew', { timeout: 6000 }); assert.equal(await pg.locator('.baby-card').count(), 0);
  const b = await boxes(pg, ['#renew', '#new', '#help', '.bolinho-nav', '#gear']); assert.equal(b['#renew'].length, 1); for (const s of ['#new', '#help', '.bolinho-nav', '#gear']) b[s].forEach(o => assert.ok(!over(b['#renew'][0], o), s + ' is over the button to load again'));
  assert.ok((await pg.getAttribute('#renew', 'aria-label')).length > 4); assert.equal((await saved(pg)).length, 1, 'he is no longer kept');
  await pg.unroute(lap7); await pg.waitForSelector('.baby-card', { timeout: 9000 }); assert.equal(await pg.locator('#renew').count(), 0, 'the button to load again stays when nothing is missing'); assert.deepEqual(pg.errors.filter(e => !/Failed to load resource/.test(e)), []);
});
test('CA-160: the candle tapped while the paintings of the next age do not come: it says it is waiting, and the choice opens when they come', { timeout: 60000 }, async () => {
  const pg = await withBaby(RIPE, { before: p => p.route(lap7, cut) }); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg); await pg.click('#candle'); await wait(900);
  assert.equal((await state(pg)).screen, 'night'); assert.equal(await pg.getAttribute('#candle', 'aria-busy'), 'true', 'the candle does not say it is waiting'); assert.ok(Number(await pg.evaluate(() => getComputedStyle(document.querySelector('#candle')).opacity)) < .8, 'the candle looks as before');
  await pg.unroute(lap7); await until(pg, () => window.__game.state().screen === 'grow', null, 8000); assert.deepEqual(pg.errors.filter(e => !/Failed to load resource/.test(e)), []);
});
for (const size of [[844, 390], [1024, 600], [1920, 1080]]) test('CA-161: lying down and on a big screen, at 7 months he is whole in the crib, and on the changer his hips and the cloth are in sight (' + size.join('x') + ')', { timeout: 90000 }, async () => {
  const o = { viewport: view(size) }, H = size[1];
  let pg = await withBaby(Object.assign({}, BIG, { asleep: true, want: null }), o); await until(pg, () => window.__game.state().screen === 'night'); await rest(pg);
  const r = await pg.evaluate(() => { const g = window.__game.painted().find(g => g.name === 'bare'), F = window.__game.geo().bare, s = g.w / F[2], top = g.y - (F[1] + F[3] / 2) * s; return { top, bottom: top + 1400 * s }; });
  assert.ok(r.top >= -2 && r.bottom <= H + 2, 'in the crib he goes from ' + Math.round(r.top) + ' to ' + Math.round(r.bottom) + ' on a screen ' + H + ' tall'); await pg.context().close();
  pg = await withBaby(Object.assign({}, BIG, { want: 'diaper', feeds: 2 }), o); await until(pg, () => window.__game.state().screen === 'room'); await rest(pg); await tap(pg, await at(pg, 'care-diaper'));
  await until(pg, () => { const s = window.__game.state(); return s.care === 'diaper' && s.place === 'changer' && !s.busy && !s.alone; }, null, 12000); await rest(pg);
  const hips = await pg.evaluate(() => window.__game.at('hips')), c = await pg.evaluate(() => { const b = document.querySelector('#cover').getBoundingClientRect(); return [b.top, b.bottom]; }), seen = (Math.min(H, c[1]) - c[0]) / (c[1] - c[0]);
  assert.ok(hips.y < H * .9, 'his hips are at ' + Math.round(hips.y) + ' of ' + H); assert.ok(seen > .8, 'only ' + Math.round(seen * 100) + ' % of the cloth is in sight');
});
