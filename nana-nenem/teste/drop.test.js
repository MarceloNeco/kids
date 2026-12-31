// Nana Neném: a thing let go on him counts (spec docs/specs/bebe-soltar-vale.md, CA-141 to CA-149).
// Run: node --test nana-nenem/teste/drop.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./stage');
const { state, until, wait, at, tap, drag, SECOND } = S;
test.before(S.start); test.after(S.stop);
// a page left open keeps drawing: with the pages of the tests before still there, the last tests of the file ran too slowly
let opened = [];
const withBaby = async (...a) => { const pg = await S.withBaby(...a); opened.push(pg); return pg; };
test.afterEach(async () => { for (const pg of opened) await pg.context().close().catch(() => {}); opened = []; });

const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const still = (pg, n) => until(pg, n => { const s = window.__game.state(); return s.step === n && !s.busy && !s.alone; }, n, 12000);
// right after a thing is let go: the step n goes by itself (or, on a slow machine, has ended already)
const goes = (s, n, what) => assert.ok(s.alone || s.step > n || s.step === null, what + ' (' + JSON.stringify([s.step, s.alone]) + ')');
const shot = pg => pg.evaluate(() => ({ held: !document.querySelector('#held').hidden, out: !!document.querySelector('#go.out'), alone: window.__game.state().alone, at: window.__game.state().at, step: window.__game.state().step }));
// the diaper change, at the step asked for (0 the used one, 1 the wipe, 2 the clean one), every step before it done by a tap
async function changing(n, size = [390, 844]) {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper', feeds: 2 }), { viewport: { width: size[0], height: size[1] } }); await until(pg, () => !window.__game.state().busy);
  await tap(pg, await at(pg, 'care-diaper')); await still(pg, 0); for (let i = 0; i < n; i++) { await tap(pg, await at(pg, 'thing')); await still(pg, i + 1); } return pg;
}
// in mother's lap for the milk, at the step asked for (1 the cloth or the bottle, 2 the stroke)
async function feeding(n, size = [390, 844]) {
  const pg = await withBaby(SECOND, { viewport: { width: size[0], height: size[1] } }); await until(pg, () => !window.__game.state().busy); await tap(pg, await at(pg, 'care-feed')); await still(pg, 1);
  if (n > 1) { await tap(pg, await at(pg, 'thing')); await still(pg, 2); } return pg;
}

for (const size of [[390, 844], [844, 390]]) test('CA-141: the clean diaper let go on his face, far from his hips, ends the step by itself, and stays where it was let go (' + size.join('x') + ')', { timeout: 60000 }, async () => {
  const pg = await changing(2, size), face = await pg.evaluate(() => window.__baby.at('nose')), goal = await at(pg, 'goal'); assert.ok(gap(face, goal) > 100, 'his face is too close to his hips for this test: ' + gap(face, goal));
  await drag(pg, await at(pg, 'thing'), face); const s = await shot(pg); goes(s, 2, 'let go on him, the step does not go by itself');
  if (s.step === 2) { assert.equal(s.held, true, 'the diaper is not where it was let go'); assert.equal(s.out, true, 'the diaper went back to the drawer');
    const h = await pg.evaluate(() => { const r = document.querySelector('#held').getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, half: r.height }; }); assert.ok(gap(h, face) < h.half, 'the diaper is ' + Math.round(gap(h, face)) + ' points from where it was let go'); }
  await until(pg, () => window.__game.state().step === 3, null, 4000); assert.equal((await shot(pg)).held, false, 'the diaper is still in the air after its step'); assert.deepEqual(pg.errors, []);
});

test('CA-142: taken to him and back to the drawer, nothing goes by itself and the diaper is in the drawer', { timeout: 60000 }, async () => {
  const pg = await changing(2), from = await at(pg, 'thing'), face = await pg.evaluate(() => window.__baby.at('nose'));
  await drag(pg, from, face, false); await wait(500); assert.ok((await state(pg)).at > .1, 'held on him, the step does not move'); await pg.mouse.move(from.x, from.y, { steps: 6 }); await pg.mouse.up();
  await wait(200); const s = await shot(pg); await wait(500); const later = await shot(pg); assert.equal(s.step, 2); assert.equal(s.alone, false); assert.equal(s.held, false); assert.equal(s.out, false);
  assert.ok(later.step === 2 && later.at <= s.at, 'let go on the drawer, the step went on: ' + s.at + ' > ' + later.at);
});

test('CA-143: the used diaper let go on the basket ends its step by itself', { timeout: 60000 }, async () => {
  const pg = await changing(0); await drag(pg, await at(pg, 'thing'), await at(pg, 'goal')); await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); const s = await pg.evaluate(() => { const e = document.querySelector('#under .lying'), g = window.__game.state(); return { step: g.step, alone: g.alone, seen: e ? Number(getComputedStyle(e).opacity) : 0 }; });
  goes(s, 0, 'let go on the basket, the step does not go by itself'); if (s.step === 0) assert.equal(s.seen, 0, 'two used diapers: the one let go on the basket and the one beside him');
  await until(pg, () => window.__game.state().step === 1, null, 4000); assert.deepEqual(pg.errors, []);
});

test('CA-144: the wipe let go on him ends its step by itself', { timeout: 60000 }, async () => {
  const pg = await changing(1); await drag(pg, await at(pg, 'thing'), await pg.evaluate(() => window.__baby.at('nose'))); goes(await shot(pg), 1, 'let go on him, the step does not go by itself');
  await until(pg, () => window.__game.state().step === 2, null, 5000);
});

test('CA-145: the milk taken to him and let go at once: mother takes him; taken back to the drawer: nothing began', { timeout: 60000 }, async () => {
  let pg = await withBaby(SECOND); await until(pg, () => !window.__game.state().busy); let from = await at(pg, 'care-feed');
  await drag(pg, from, await pg.evaluate(() => window.__baby.at('nose'))); let s = await state(pg); assert.equal(s.care, 'feed', 'let go on him, the care was undone'); goes(s, 0, 'let go on him, the first step does not go by itself');
  await still(pg, 1); assert.equal((await state(pg)).place, 'lap'); assert.deepEqual(pg.errors, []); await pg.context().close();
  pg = await withBaby(SECOND); await until(pg, () => !window.__game.state().busy); from = await at(pg, 'care-feed');
  await drag(pg, from, await pg.evaluate(() => window.__baby.at('nose')), false); assert.equal((await state(pg)).care, 'feed', 'on him, the care did not begin'); await pg.mouse.move(from.x, from.y, { steps: 4 }); await pg.mouse.up();        // back at once: past 90 % of the way the step would end by itself
  await until(pg, () => window.__game.state().care === null && !window.__game.state().busy, null, 6000); assert.equal((await state(pg)).place, 'mat');
});

test('CA-146: in her lap, the cloth or the bottle let go on him, away from his mouth, ends the step by itself', { timeout: 90000 }, async () => {
  for (const [thing, place] of [['thing', 'nurse'], ['other', 'suckle']]) {
    const pg = await feeding(1), goal = await at(pg, 'goal'), on = { x: goal.x + 100, y: goal.y + 66 };        // on his tummy: 120 points from his mouth
    await drag(pg, await at(pg, thing), on); goes(await shot(pg), 1, thing + ': let go on him, the step does not go by itself');
    await still(pg, 2); assert.equal((await state(pg)).place, place); await pg.context().close();
  }
});

test('CA-147: the stroke: a short touch on him, away from his head, does the step; and rubbing there moves it', { timeout: 90000 }, async () => {
  let pg = await feeding(2), goal = await at(pg, 'goal'), on = { x: goal.x + 100, y: goal.y + 66 }; assert.equal((await state(pg)).gesture, 'rub');
  await pg.mouse.click(on.x, on.y); goes(await state(pg), 2, 'a touch on him does not do the step'); await until(pg, () => window.__game.state().want === 'lap', null, 9000); await pg.context().close();
  pg = await feeding(2); goal = await at(pg, 'goal'); on = { x: goal.x + 100, y: goal.y + 66 }; await pg.mouse.move(on.x, on.y); await pg.mouse.down();
  for (let i = 0; i < 24; i++) { await pg.mouse.move(on.x + Math.sin(i) * 14, on.y + Math.cos(i) * 8); await wait(40); } const s = await state(pg); await pg.mouse.up();
  assert.equal(s.alone, false); assert.ok(s.at > .1, 'rubbing on him does not move the step: ' + s.at);
});

test('CA-148: the clean diaper held on his face moves the step', { timeout: 60000 }, async () => {
  const pg = await changing(2); await drag(pg, await at(pg, 'thing'), await pg.evaluate(() => window.__baby.at('nose')), false); await until(pg, () => window.__game.state().at > .5, null, 3000);
  assert.equal((await state(pg)).alone, false); await pg.mouse.up();
});

test('CA-149: rocked, the crib let go on him takes him to bed', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'rock' })); await until(pg, () => !window.__game.state().busy); await tap(pg, await at(pg, 'care-rock')); await still(pg, 0);
  await tap(pg, await at(pg, 'thing')); await still(pg, 1); const goal = await at(pg, 'goal');
  await drag(pg, await at(pg, 'thing'), { x: goal.x + 60, y: goal.y + 40 }); goes(await shot(pg), 1, 'let go on him, the step does not go by itself');
  await until(pg, () => window.__game.state().screen === 'night', null, 9000); assert.deepEqual(pg.errors, []);
});

test('CA-151: a quick finger: the milk thrown onto him and let go before the next drawing of the page still begins the care', { timeout: 60000 }, async () => {
  const pg = await withBaby(SECOND); await until(pg, () => !window.__game.state().busy); const from = await at(pg, 'care-feed'), to = await pg.evaluate(() => window.__baby.at('nose'));
  // down, one move and up in the same moment of the page
  await pg.evaluate(([a, b]) => { const ev = (t, p) => new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: p.x, clientY: p.y }), stage = document.querySelector('#stage');
    document.querySelector('#care-feed').dispatchEvent(ev('pointerdown', a)); stage.dispatchEvent(ev('pointermove', b)); stage.dispatchEvent(ev('pointerup', b)); }, [from, to]);
  const s = await state(pg); assert.equal(s.care, 'feed', 'thrown onto him, nothing began'); await still(pg, 1); assert.equal((await state(pg)).place, 'lap');
});

// from the independent review (spec bebe-soltar-vale.md, RN-103 to RN-106)
for (const size of [[1280, 800], [1920, 1080]]) test('CA-152: on a big screen the used diaper held beside the basket, as far as before, still moves the step (' + size.join('x') + ')', { timeout: 60000 }, async () => {
  const pg = await changing(0, size), goal = await at(pg, 'goal'); await drag(pg, await at(pg, 'thing'), { x: goal.x - 110, y: goal.y }, false);
  // a big page draws slowly here: the step is given time to move, not one fixed moment
  const moved = await until(pg, () => { const s = window.__game.state(); return s.step > 0 || s.at > .15; }, null, 2500).then(() => true, () => false), s = await state(pg); await pg.mouse.up();
  assert.ok(moved, 'held 110 points beside the middle of the basket, nothing moved (' + s.at + ')');
});
test('CA-153: a finger left still on the corner of his drawing, on the empty changer, does not do the step of the hand', { timeout: 60000 }, async () => {
  const pg = await changing(3), box = await pg.evaluate(() => window.__baby.box()); await pg.mouse.move(box.left + 6, box.top + 6); await pg.mouse.down(); await wait(1500); const s = await state(pg); await pg.mouse.up();
  assert.equal(s.step, 3); assert.ok(s.at < .02, 'the step moved to ' + s.at);
  // and on him, the same still finger does it
  const mid = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }; await pg.mouse.move(mid.x, mid.y); await pg.mouse.down(); await wait(900); const t = await state(pg); await pg.mouse.up(); assert.ok(t.step !== 3 || t.at > .2, 'held on his belly, nothing moved (' + t.at + ')');
});
test('CA-154: what is done with the hand does not go on by itself: the rocking let go stops, and the stroke begun from the hand of the drawer too', { timeout: 60000 }, async () => {
  let pg = await withBaby(Object.assign({}, SECOND, { want: 'rock' })); await until(pg, () => !window.__game.state().busy); await tap(pg, await at(pg, 'care-rock')); await still(pg, 0);
  await drag(pg, await at(pg, 'thing'), await at(pg, 'goal')); await wait(150); let a = await state(pg); await wait(900); let b = await state(pg);
  assert.equal(a.alone, false, 'the rocking goes by itself'); assert.equal(b.step, 0); assert.ok(b.at <= a.at + .01, 'rocked alone from ' + a.at + ' to ' + b.at);
  pg = await feeding(2); const goal = await at(pg, 'goal'); await drag(pg, await at(pg, 'thing'), goal, false); for (let i = 0; i < 6; i++) { await pg.mouse.move(goal.x + (i % 2 ? 14 : -14), goal.y); await wait(40); } await pg.mouse.up();
  await wait(150); a = await state(pg); await wait(900); b = await state(pg); assert.equal(a.alone, false, 'the stroke goes by itself'); assert.equal(b.step, 2); assert.ok(b.at <= a.at + .01, 'stroked alone from ' + a.at + ' to ' + b.at);
});
for (const size of [[320, 568], [360, 640]]) test('CA-155: in her lap, on a small phone, the cloth let go still inside the drawer does not go by itself (' + size.join('x') + ')', { timeout: 60000 }, async () => {
  const pg = await feeding(1, size), tray = await pg.evaluate(() => { const r = document.querySelector('#tray').getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right }; }), thing = await at(pg, 'thing'), baby = await at(pg, 'baby');
  const to = { x: Math.min(tray.right - 6, Math.max(tray.left + 6, baby.x)), y: tray.top + 6 }; await pg.mouse.move(thing.x, thing.y); await pg.mouse.down(); await pg.mouse.move(to.x, to.y, { steps: 5 }); await wait(60); await pg.mouse.up();
  await wait(700); const s = await state(pg); assert.equal(s.step, 1, 'let go inside the drawer, the step went on'); assert.equal(s.alone, false); assert.ok(s.at < .02, 'the step moved to ' + s.at);
});
test('CA-156: a short touch on his face does the step of a thing too, like a touch on the thing', { timeout: 60000 }, async () => {
  const pg = await changing(2), face = await pg.evaluate(() => window.__baby.at('nose')); await pg.mouse.click(face.x, face.y); await wait(60); goes(await shot(pg), 2, 'touched on his face, the clean diaper does not go');
});
test('CA-157: the used diaper let go on him, away from the basket, does not count; and a touch taken away by the phone lets the thing fall', { timeout: 60000 }, async () => {
  const pg = await changing(0), face = await pg.evaluate(() => window.__baby.at('nose')), goal = await at(pg, 'goal'); assert.ok(gap(face, goal) > 120, 'the basket is too close to his face for this test');
  await drag(pg, await at(pg, 'thing'), face); await wait(300); let s = await shot(pg); assert.equal(s.step, 0); assert.equal(s.alone, false, 'let go on him, the used diaper went by itself'); assert.equal(s.held, false);
  // the phone takes the touch away (a call, a gesture of the system) with the diaper over the basket: nothing goes, nothing is left in the air
  const from = await at(pg, 'thing'); await pg.evaluate(([a, b]) => { const ev = (t, p) => new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: p.x, clientY: p.y }), stage = document.querySelector('#stage');
    document.querySelector('#go').dispatchEvent(ev('pointerdown', a)); stage.dispatchEvent(ev('pointermove', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })); stage.dispatchEvent(ev('pointermove', b)); stage.dispatchEvent(ev('pointercancel', b)); }, [from, goal]);
  await wait(200); s = await shot(pg); assert.equal(s.step, 0); assert.equal(s.alone, false, 'the touch was taken away and the step went on'); assert.equal(s.held, false, 'the diaper was left in the air');
});
