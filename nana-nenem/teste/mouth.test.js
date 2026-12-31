// Nana Neném: his mouth opens for the milk that comes (spec docs/specs/bebe-boca-para-o-leite.md, CA-162 to CA-166).
// Run: node --test nana-nenem/teste/mouth.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./stage');
const { state, until, wait, at, withBaby, SECOND } = S;
test.before(S.start); test.after(S.stop);

const AGES = { newborn: SECOND, seven: { age: 'seven', aged: 0, day: 5, nights: 4, plant: 5, name: 'Lua' } };
// he is on the mat, wanting what `more` says, and every frame from here on is written down: is a care on, his face, where he is, how far his head is turned
async function onMat(age, size, more) {
  const pg = await withBaby(Object.assign({}, AGES[age], more), { viewport: { width: size[0], height: size[1] } }); await until(pg, () => window.__game.state().screen === 'room'); await until(pg, () => !window.__game.state().busy, null, 12000);
  assert.equal((await state(pg)).baby.age, age); assert.equal((await state(pg)).place, 'mat');
  await pg.evaluate(() => { window.__frames = []; (function f() { const s = window.__game.state(), b = window.__baby.state(); window.__frames.push({ care: !!s.care, face: b.face, place: s.place, turn: b.turn }); requestAnimationFrame(f); })(); });
  return pg;
}
// only the frames since the finger went down: left alone and hungry he opens his mouth by himself after some seconds, and that is not what is asked here
const frames = pg => pg.evaluate(() => window.__frames.slice(window.__down || 0));
const down = async pg => { await pg.mouse.down(); await pg.evaluate(() => { window.__down = window.__frames.length; }); };
const drawn = pg => pg.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));        // the game drew what the last move asked for
const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const mouthOf = pg => pg.evaluate(() => window.__baby.at('mouth'));
// the milk taken out of the drawer and carried slowly towards his mouth, never let go; stops when `enough` says so, or `stop` points away from his mouth
async function carry(pg, enough, stop = 0) {
  const from = await at(pg, 'care-feed'), to = await mouthOf(pg); await pg.mouse.move(from.x, from.y); await down(pg); let p = from;
  for (let i = 1; i <= 40; i++) { const q = { x: from.x + (to.x - from.x) * i / 40, y: from.y + (to.y - from.y) * i / 40 }; if (gap(q, to) < stop) break; p = q; await pg.mouse.move(p.x, p.y); await drawn(pg); if (enough && await enough()) break; }
  return { from, at: p, mouth: to };
}

for (const age of Object.keys(AGES)) for (const size of S.SIZES) {
  const where = ' (' + age + ', ' + size.join('x') + ')';

  test('CA-162 and CA-163: hungry, his mouth is open before the care begins, and stays open while the milk is in the hand and he is on the mat' + where, { timeout: 60000 }, async () => {
    const pg = await onMat(age, size, { want: 'feed' });
    await carry(pg, async () => (await state(pg)).care !== null); await until(pg, () => window.__game.state().care !== null, null, 3000);
    await until(pg, () => window.__game.state().place !== 'mat', null, 9000); const f = await frames(pg); await pg.mouse.up();
    const began = f.findIndex(x => x.care); assert.ok(began > 0, 'the care never began');
    assert.ok(f.slice(0, began).some(x => x.face === 'open'), 'CA-162: the care began and his mouth had not opened');
    const mat = f.slice(began).filter(x => x.place === 'mat'), open = mat.filter(x => x.face === 'open').length; assert.ok(mat.length > 5, 'he left the mat at once');
    assert.equal(mat[0].face, 'open', 'CA-163: his mouth shut the instant the care began');
    assert.ok(open >= mat.length * .8, 'CA-163: with the milk in the hand his mouth was open in only ' + open + ' of ' + mat.length + ' frames on the mat');
    assert.deepEqual(pg.errors, []);
  });

  test('CA-164: the milk only lifted inside the drawer does not open his mouth, and no care begins' + where, { timeout: 60000 }, async () => {
    const pg = await onMat(age, size, { want: 'feed' }), from = await at(pg, 'care-feed');
    // lifted for real (more than the 10 points that make it a drag: the icon in the drawer goes pale), and never out of the drawer
    const up = { x: from.x + 14, y: from.y - 14 }; await pg.mouse.move(from.x, from.y); await down(pg); await pg.mouse.move(up.x, up.y, { steps: 4 }); await wait(500);
    const inside = await pg.evaluate(p => { const r = document.querySelector('#tray').getBoundingClientRect(); return p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom; }, up); assert.ok(inside, 'the test left the drawer');
    assert.ok(await pg.evaluate(() => document.querySelector('#care-feed').classList.contains('out')), 'the milk was never lifted');
    const f = await frames(pg); await pg.mouse.move(from.x, from.y, { steps: 3 }); await pg.mouse.up(); await wait(300);
    assert.ok(!f.some(x => x.face === 'open'), 'his mouth opened for milk that is still in the drawer'); assert.ok(!f.some(x => x.care), 'a care began inside the drawer'); assert.equal((await state(pg)).care, null, 'let go in the drawer, a care began');
  });

  test('CA-165: wanting the diaper, the milk that comes makes him turn his face away: his mouth does not open and no care begins' + where, { timeout: 60000 }, async () => {
    const pg = await onMat(age, size, { want: 'diaper', feeds: 2 }); assert.ok((await state(pg)).tray.includes('feed'), 'no milk in the drawer to refuse');
    // the milk stops before it is near his mouth (the old rule: 135 points, or 420 of his drawing): he turns away for the milk that comes
    const box = await pg.evaluate(() => window.__baby.box()), close = Math.max(135, 420 * (box.right - box.left) / 770), c = await carry(pg, null, close + 12);
    assert.ok(gap(c.at, c.mouth) > close, 'the test went near his mouth'); await until(pg, () => Math.abs(window.__baby.state().turn) > .5, null, 3000);
    const f = await frames(pg); await pg.mouse.up(); assert.ok(!f.some(x => x.face === 'open'), 'his mouth opened for the milk he does not want'); assert.ok(!f.some(x => x.care), 'a care began with what he refuses');
  });

  test('CA-166: his mouth opens for the milk that comes; taken back to the drawer and let go there, his mouth shuts and no care began' + where, { timeout: 60000 }, async () => {
    const pg = await onMat(age, size, { want: 'feed' });
    const { from } = await carry(pg, async () => (await pg.evaluate(() => window.__baby.state())).face === 'open' || (await state(pg)).care !== null);
    let s = await state(pg); assert.equal(s.care, null, 'the care began before his mouth opened'); assert.equal((await pg.evaluate(() => window.__baby.state())).face, 'open', 'his mouth never opened');
    await pg.mouse.move(from.x, from.y, { steps: 3 }); await pg.mouse.up(); await until(pg, () => window.__baby.state().face !== 'open', null, 3000); await wait(300);
    s = await state(pg); assert.equal(s.care, null, 'a care began though the milk went back to the drawer'); assert.ok(!(await frames(pg)).some(x => x.care));
  });
}
