// Nana Neném, slice 3: the changes of scene with movement (spec docs/specs/bebe-fatia-3.md, CA-80 to CA-90).
// Run: node --test nana-nenem/teste/moves.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./stage');
const { SIZES, state, until, wait, at, tap, drag, SECOND, doCare } = S;
// no change of scene going on, and none due: what the game shows is the place he is in
const withBaby = async (news, opts) => { const pg = await S.withBaby(news, opts); await pg.evaluate(() => { window.__still = () => { const m = window.__game.move(); return m.kind === null && m.to === window.__game.state().place; }; }); return pg; };
test.before(S.start); test.after(S.stop);

// One note a frame: what the game says is on the stage (`move`), and what the page really shows: his drawing of the mat read from its
// own matrix (the centre of his face, its width, its tilt in degrees, how solid), and where the pictures behind are.
const record = pg => pg.evaluate(() => {
  window.__rec = []; window.__recOn = true;
  const face = () => {
    const c = document.querySelector('#baby'), cs = getComputedStyle(c), M = new DOMMatrix(cs.transform === 'none' ? '' : cs.transform), k = c.clientWidth / 838, p = M.transformPoint(new DOMPoint(419 * k, 489 * k));
    return { x: p.x, y: p.y, w: 390 * k * Math.hypot(M.a, M.b), a: Math.atan2(M.b, M.a) * 180 / Math.PI, alpha: cs.visibility === 'hidden' ? 0 : Number(cs.opacity) };
  };
  const behind = n => { const e = document.querySelector('#' + n), r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, x: (r.left + r.right) / 2, alpha: cs.visibility === 'hidden' ? 0 : Number(cs.opacity) }; };
  const loop = () => {
    if (!window.__recOn) return; const s = window.__game.state();
    const z = n => Number(getComputedStyle(document.querySelector('#' + n)).zIndex) || 0;
    window.__rec.push({ time: performance.now(), m: window.__game.move(), painted: window.__game.painted(), dom: face(), mat: behind('mat'), changer: behind('changer'), blanket: behind('blanket'), shade: behind('shade').alpha, over: z('baby') > z('scene'), screen: s.screen, place: s.place, at: s.at, care: s.care, busy: s.busy, drawn: s.drawn }); requestAnimationFrame(loop);
  };
  loop();
});
const stop = pg => pg.evaluate(() => { window.__recOn = false; return window.__rec; });
const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const calmRoom = (pg, place) => until(pg, p => { const s = window.__game.state(); return s.screen === 'room' && s.place === p && !s.busy && window.__still(); }, place);
const size = pg => pg.evaluate(() => ({ W: innerWidth, H: innerHeight }));

// CA-81, on any list of notes: never two of him apart, never a jump
function together(notes, H, what) {
  const seen = n => [['mat', n.dom], ['held', n.m.held], ['crib', n.m.bare]].filter(x => x[1] && x[1].alpha > .6 && x[1].y - x[1].w / 2 < H && x[1].y + x[1].w / 2 > 0);
  notes.forEach((n, i) => {
    const v = seen(n); for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) assert.ok(gap(v[a][1], v[b][1]) < .5 * Math.max(v[a][1].w, v[b][1].w), what + ': two of him apart (' + v[a][0] + ' and ' + v[b][0] + ', ' + Math.round(gap(v[a][1], v[b][1])) + ' points, t = ' + n.m.t + ')');
    // against the note of at least 30 ms before: the clock of a single frame is too rough to measure a speed
    if (!i) return; let k = i - 1; while (k > 0 && n.time - notes[k].time < 30) k--; const p = notes[k], dt = (n.time - p.time) / 1000; if (dt < .03 || dt > .15) return;
    [['dom', n.dom, p.dom], ['held', n.m.held, p.m.held], ['bare', n.m.bare, p.m.bare]].forEach(x => { if (x[1] && x[2] && x[1].alpha > .3 && x[2].alpha > .3) assert.ok(gap(x[1], x[2]) / dt <= 3 * H, what + ': ' + x[0] + ' jumps ' + Math.round(gap(x[1], x[2])) + ' points in ' + Math.round(dt * 1000) + ' ms'); });
    // and he himself, whichever drawing of him is seen: from one frame to the other he is not somewhere else
    const was = seen(p); if (v.length && was.length) { const d = Math.min(...v.map(x => Math.min(...was.map(y => gap(x[1], y[1]))))); assert.ok(d / dt <= 3 * H, what + ': he jumps ' + Math.round(d) + ' points in ' + Math.round(dt * 1000) + ' ms (' + p.m.from + ' > ' + p.m.to + ' at ' + p.m.t.toFixed(2) + ', drawn ' + p.drawn + '; then ' + n.m.from + ' > ' + n.m.to + ' at ' + n.m.t.toFixed(2) + ', drawn ' + n.drawn + ')'); }
  });
}
// what the game tells is what is on the screen: his own drawing read from the page, and the whole paintings as the painter was given them
const honest = (notes, what) => notes.forEach(n => {
  if (n.m.kind !== 'morph' && n.m.kind !== 'fade') {
    const her = n.painted.find(g => g.name !== 'bare'), him = n.painted.find(g => g.name === 'bare');
    if (n.m.held) { assert.ok(her, what + ': the game tells of mother and no painting of her was given to the painter'); assert.ok(gap(n.m.held, her) < 3 && Math.abs(n.m.held.w - her.w) < 3, what + ': mother is not painted where the game says (' + JSON.stringify([n.m.held, her]) + ')'); } else assert.ok(!her, what + ': a painting of mother nobody told of');
    if (n.m.bare && n.m.bare.alpha > .05) { assert.ok(him, what + ': the game tells of him asleep and he was not given to the painter'); assert.ok(gap(n.m.bare, him) < 3 && Math.abs(n.m.bare.w - him.w) < 3 && Math.abs(n.m.bare.a - him.a) < 1.5 && Math.abs(n.m.bare.alpha - him.alpha) < .05, what + ': asleep, he is not painted where the game says (' + JSON.stringify([n.m.bare, him]) + ')'); } else assert.ok(!him || him.alpha <= .06, what + ': him asleep, painted, and nobody told of it');
  }
  if (n.m.baby && n.m.baby.alpha > .05) { assert.ok(gap(n.m.baby, n.dom) < 3, what + ': the drawing is not where the game says (' + JSON.stringify([n.m.baby, n.dom]) + ')'); assert.ok(Math.abs(n.m.baby.w - n.dom.w) < 3 && Math.abs(n.m.baby.a - n.dom.a) < 1.5, what + ': size or tilt differ'); }
});
const same = (a, b, what) => { assert.ok(gap(a, b) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.a - b.a) < .5, what + ': ' + JSON.stringify([a, b])); };

test('CA-80: from the mat to the lap he is seen going: bigger at first, then where he is in her arms, at her size and tilt; let go, the same way back', { timeout: 90000 }, async () => {
  let pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' })); await calmRoom(pg, 'mat'); const { H } = await size(pg); await record(pg); await wait(120);
  await drag(pg, await at(pg, 'care-feed'), await at(pg, 'baby'), false); await until(pg, () => { const s = window.__game.state(); return s.care === 'feed' && s.step === 1 && window.__still(); }, null, 8000);
  let notes = await stop(pg); await pg.mouse.up(); const rest = notes[0].dom, way = notes.filter(n => n.m.kind === 'carry');
  assert.ok(way.length > 20, 'only ' + way.length + ' frames of the way'); assert.equal(way[0].m.from, 'mat'); assert.equal(way[0].m.to, 'lap'); honest(notes, 'to the lap'); together(notes, H, 'to the lap');
  assert.ok(gap(way[0].dom, rest) < 12, 'the way does not start where he lies'); assert.ok(way.some(n => n.m.t < .5 && n.dom.w > rest.w * 1.04), 'he never comes closer');
  const met = way.filter(n => n.dom.alpha > .5).pop(), h = met.m.held; assert.ok(h, 'nobody in her arms when he arrives');
  assert.ok(gap(met.dom, h) < .5 * h.w, 'he arrives ' + Math.round(gap(met.dom, h)) + ' points from her arms'); assert.ok(Math.abs(met.dom.w - h.w) < .15 * h.w, 'he arrives with another size: ' + met.dom.w + ' and ' + h.w); assert.ok(h.a < -10, 'in her lap he is tilted'); assert.ok(Math.abs(met.dom.a - h.a) < 6, 'he arrives with another tilt');
  // RN-52: his shade on the mat goes away as he is lifted; and until he is in her arms his drawing is over her painting, never under it
  assert.equal(notes[0].shade, 1, 'no shade under him on the mat'); assert.ok(met.shade < .1, 'in her arms his shade is still on the mat: ' + met.shade); assert.equal(notes[0].over, false);
  way.forEach(n => { if (n.dom.alpha > .5 && n.painted.length) assert.ok(n.over, 'on the way his drawing is under her painting (t = ' + n.m.t + ')'); });
  const end = notes[notes.length - 1]; assert.equal(end.dom.alpha, 0); assert.equal(end.drawn, 'lap'); assert.equal(end.over, false, 'he is left over her painting'); assert.ok(way.some(n => gap(n.dom, rest) > .2 * H), 'he hardly moved'); await pg.context().close();

  pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' })); await calmRoom(pg, 'mat'); await record(pg); await wait(120);
  // given up: taken back to the drawer (let go on him, the step would go on by itself: spec bebe-soltar-vale.md)
  const drawer = await at(pg, 'care-feed'); await drag(pg, drawer, await at(pg, 'baby'), false); await until(pg, () => window.__game.state().at > .5); await pg.mouse.move(drawer.x, drawer.y); await pg.mouse.up(); await until(pg, () => window.__game.state().care === null && !window.__game.state().busy, null, 4000); await wait(150);
  notes = await stop(pg); honest(notes, 'back to the mat'); together(notes, H, 'back to the mat'); const top = notes.reduce((a, n) => Math.max(a, n.at), 0), back = notes.slice(notes.findIndex(n => n.at === top));
  // from where she met him at the lower edge of the screen (half of the way) back to the mat; above that she was lifting him towards her arms
  back.forEach((n, i) => { if (i && back[i - 1].at <= .5) assert.ok(gap(n.dom, notes[0].dom) <= gap(back[i - 1].dom, notes[0].dom) + 2, 'on the way back he goes away again'); });
  const last = notes[notes.length - 1]; same(last.dom, notes[0].dom, 'he does not end where he was'); assert.equal(last.dom.alpha, 1); assert.equal(last.m.kind, null); assert.equal(last.place, 'mat'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-82: after the burp he goes from her shoulder to the mat by himself, in about a second, and nothing is left moving', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' })); await calmRoom(pg, 'lap'); const { H } = await size(pg); await record(pg); await doCare(pg, 'lap', 'tap');
  await until(pg, () => { const s = window.__game.state(); return s.care === null && s.place === 'mat' && !s.busy && window.__still(); }, null, 9000); await wait(200); const notes = await stop(pg), way = notes.filter(n => n.m.kind === 'carry' && n.m.from === 'shoulder');
  assert.ok(way.length > 12, 'only ' + way.length + ' frames from the shoulder to the mat'); assert.equal(way[0].m.to, 'mat'); const took = (way[way.length - 1].time - way[0].time) / 1000; assert.ok(took > .7 && took < 1.4, 'it took ' + took + ' s');
  honest(way, 'to the mat'); together(way, H, 'to the mat'); const first = way.find(n => n.dom.alpha > .5), h = first.m.held; assert.ok(h && gap(first.dom, h) < .5 * h.w, 'he does not come out of her arms');
  const end = notes[notes.length - 1]; assert.equal(end.dom.alpha, 1); assert.equal(end.dom.a, 0); assert.equal(end.m.held, null, 'mother is still there'); assert.equal(end.drawn, 'baby');
  const box = await pg.evaluate(() => window.__baby.box()); assert.ok(Math.abs(end.dom.x - (box.left + box.right) / 2) < 1.5 && Math.abs(end.dom.w - (box.right - box.left) * 390 / 770) < 1.5, 'he is not in his place on the mat'); await pg.context().close();
});

test('CA-83: to the changer the screen goes sideways, always covered, and he is lifted on the way; back, the other way', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await calmRoom(pg, 'mat'); const { W, H } = await size(pg), home = await pg.evaluate(() => ['mat', 'changer'].map(n => document.querySelector('#' + n).style.transform)); await record(pg); await wait(100);
  await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().place === 'changer' && window.__still(), null, 5000); await wait(100); let notes = await stop(pg), way = notes.filter(n => n.m.kind === 'pan');
  const covered = n => (n.mat.alpha === 1 && n.mat.left <= .5 && n.mat.right >= W - .5) || (n.changer.alpha === 1 && n.changer.left <= .5 && n.changer.right >= W - .5) || (n.mat.alpha === 1 && n.changer.alpha === 1 && n.mat.left <= .5 && n.changer.right >= W - .5 && n.changer.left <= n.mat.right + .5);
  assert.ok(way.length > 12, 'only ' + way.length + ' frames of the way to the changer'); const took = (way[way.length - 1].time - way[0].time) / 1000; assert.ok(took > .7 && took < 1.4, 'it took ' + took + ' s');
  way.forEach((n, i) => { assert.ok(covered(n), 'a piece of the screen without a picture behind: ' + JSON.stringify([n.mat, n.changer])); if (i) { assert.ok(n.changer.left <= way[i - 1].changer.left + .5, 'the changer goes back to the right'); assert.ok(n.mat.left <= way[i - 1].mat.left + .5, 'the mat comes back'); } });
  // nothing snaps at the end either (the pictures are wider than the screen: the way of the strip is longer than the screen)
  steady(notes, W, 'to the changer');
  // halfway by the way itself, not by the count of frames: a slow device draws few of them
  const mid = way.reduce((b, n) => Math.abs(n.m.t - .5) < Math.abs(b.m.t - .5) ? n : b); assert.ok(mid.changer.left > W * .1 && mid.changer.left < W * .9, 'halfway the changer is not coming from the right: ' + mid.changer.left); assert.ok(mid.mat.left < -W * .1, 'halfway the mat has not left to the left');
  assert.ok(Math.abs((mid.blanket.x - notes[0].blanket.x) - (mid.mat.x - notes[0].mat.x)) < 2, 'the open blanket does not go with the mat');
  const flat = way.map((n, i) => notes[0].dom.y + (notes[notes.length - 1].dom.y - notes[0].dom.y) * i / (way.length - 1)); assert.ok(way.some((n, i) => n.dom.y < flat[i] - .012 * H), 'he is never lifted on the way'); honest(way, 'to the changer'); together(way, H, 'to the changer');
  assert.deepEqual(await pg.evaluate(() => ['mat', 'changer'].map(n => document.querySelector('#' + n).style.transform)), home, 'the pictures behind are not in their places');

  // after the diaper he asks for milk, not for a burp: the draw is fixed for the last step, so that he goes back to the mat
  await record(pg); for (let i = 0; i < 4; i++) { const s = await state(pg); if (!s.care) break; if (s.step === 3) await pg.evaluate(() => { window.__draw = Math.random; Math.random = () => .01; }); await tap(pg, await at(pg, 'thing')); await until(pg, n => window.__game.state().care === null || window.__game.state().step > n, s.step, 9000); }
  await pg.evaluate(() => { Math.random = window.__draw; }); assert.equal((await state(pg)).want, 'feed');
  await until(pg, () => window.__game.state().place === 'mat' && !window.__game.state().busy && window.__still(), null, 6000); await wait(100); notes = await stop(pg); way = notes.filter(n => n.m.kind === 'pan' && n.m.to === 'mat'); steady(notes, W, 'back from the changer');
  assert.ok(way.length > 12, 'only ' + way.length + ' frames of the way back'); way.forEach((n, i) => { assert.ok(covered(n), 'back: a piece of the screen without a picture behind'); if (i) assert.ok(n.changer.left >= way[i - 1].changer.left - .5, 'back: the changer does not leave to the right'); });
  assert.deepEqual(await pg.evaluate(() => ['mat', 'changer'].map(n => document.querySelector('#' + n).style.transform)), home); assert.equal(notes[notes.length - 1].changer.alpha, 0); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-84: from the lap to the shoulder the painting moves: his place goes up in one and comes from below in the other', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' })); await calmRoom(pg, 'lap'); const { H } = await size(pg); await record(pg); await wait(100);
  await drag(pg, await at(pg, 'care-lap'), await at(pg, 'goal'), false); await until(pg, () => { const s = window.__game.state(); return s.care === 'lap' && s.step === 1 && window.__still(); }, null, 8000); const notes = await stop(pg); await pg.mouse.up();
  const way = notes.filter(n => n.m.kind === 'morph'); assert.ok(way.length > 20, 'only ' + way.length + ' frames'); assert.equal(way[0].m.from, 'lap'); assert.equal(way[0].m.to, 'shoulder');
  const low = notes[0].m.held, high = notes[notes.length - 1].m.held; assert.ok(low && high && low.y - high.y > .05 * H, 'on the shoulder he is not higher than in the lap');
  way.forEach((n, i) => { assert.ok(n.m.lift && n.m.lift.length === 2, 'no lift in the painting'); if (i) assert.ok(n.m.held.y <= way[i - 1].m.held.y + 1, 'he goes down again on the way up'); });
  const a = way[0].m, z = way[way.length - 1].m; assert.ok(Math.hypot(a.lift[0][0], a.lift[0][1]) < 6 && Math.hypot(z.lift[1][0], z.lift[1][1]) < 6, 'a painting is bent at rest');
  const mid = way.reduce((b, n) => Math.abs(n.m.t - .5) < Math.abs(b.m.t - .5) ? n : b).m; assert.ok(mid.lift[0][1] < -.02 * H, 'the painting of the lap does not lift him: ' + mid.lift[0]); assert.ok(mid.lift[1][1] > .02 * H, 'on the painting of the shoulder he does not come from below: ' + mid.lift[1]);
  together(notes, H, 'to the shoulder'); assert.equal(notes[notes.length - 1].m.lift, null); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-85: from her arms to the crib: tilted at first, straight at the end, at his size in the crib, and mother gone', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'rock', today: 5 })); await calmRoom(pg, 'arms'); const { H } = await size(pg); await tap(pg, await at(pg, 'care-rock')); await until(pg, () => window.__game.state().care === 'rock'); await tap(pg, await at(pg, 'thing')); await until(pg, () => window.__game.state().step === 1 && !window.__game.state().alone, null, 12000);
  await record(pg); await wait(100); await tap(pg, await at(pg, 'thing')); await until(pg, () => window.__game.state().screen === 'night', null, 9000); await wait(300); const notes = await stop(pg), way = notes.filter(n => n.m.kind === 'carry');
  assert.ok(way.length > 20, 'only ' + way.length + ' frames'); assert.equal(way[0].m.from, 'arms'); assert.equal(way[0].m.to, 'crib'); together(notes, H, 'to the crib'); honest(notes, 'to the crib');
  const out = way.find(n => n.m.bare && n.m.bare.alpha > .5); assert.ok(out, 'he is never seen on the way'); assert.ok(out.m.bare.a < -10, 'he leaves her arms straight: ' + out.m.bare.a); assert.ok(out.m.held && gap(out.m.bare, out.m.held) < .5 * out.m.held.w, 'he does not come out of her arms');
  way.forEach((n, i) => { if (i && n.m.bare && way[i - 1].m.bare) assert.ok(n.m.bare.a >= way[i - 1].m.bare.a - .5, 'he tilts again on the way'); });
  const end = notes[notes.length - 1], face = await pg.evaluate(() => window.__game.face()); assert.equal(end.m.kind, null); assert.equal(end.m.held, null, 'mother is still there'); assert.equal(end.m.bare.a, 0); assert.equal(end.m.bare.alpha, 1);
  assert.ok(Math.abs(end.m.bare.x - (face.left + face.right) / 2) < 1.5 && Math.abs(end.m.bare.w - (face.right - face.left)) < 1.5, 'he is not in his place in the crib'); assert.equal(end.drawn, 'bare'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-86: in the morning he goes up from the crib and lands on the mat, the two drawings one over the other', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: null, asleep: true, today: 5 })); await until(pg, () => window.__game.state().screen === 'night'); const { H } = await size(pg); await wait(300); await record(pg); await wait(100);
  await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'room' && !window.__game.state().busy && window.__still(), null, 6000); await wait(150); const notes = await stop(pg), way = notes.filter(n => n.m.kind === 'carry');
  assert.ok(way.length > 12, 'only ' + way.length + ' frames'); assert.equal(way[0].m.from, 'crib'); assert.equal(way[0].m.to, 'mat'); const took = (way[way.length - 1].time - way[0].time) / 1000; assert.ok(took > .7 && took < 1.4, 'it took ' + took + ' s');
  honest(way, 'in the morning'); together(notes, H, 'in the morning'); way.forEach(n => { if (n.m.bare && n.m.bare.alpha > .2 && n.dom.alpha > .2) assert.ok(gap(n.m.bare, n.dom) < .25 * n.dom.w, 'the two drawings are apart'); });
  assert.ok(way.some(n => n.m.bare && n.m.bare.w > way[0].m.bare.w * 1.03), 'he does not come up from the crib'); const end = notes[notes.length - 1]; assert.equal(end.dom.alpha, 1); assert.equal(end.m.bare, null); assert.equal(end.dom.a, 0); await pg.context().close();
});

test('CA-87: with less motion asked nothing travels: one painting turns into the other, in less than a second', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' }), { calm: true }); await calmRoom(pg, 'mat'); await record(pg); await wait(100);
  await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().place === 'changer' && window.__still(), null, 5000); await wait(100); let notes = await stop(pg), way = notes.filter(n => n.m.kind !== null);
  assert.ok(way.length > 3); way.forEach(n => { assert.equal(n.m.kind, 'fade'); assert.ok(Math.abs(n.mat.left - notes[0].mat.left) < .5 && Math.abs(n.changer.left - notes[0].changer.left) < .5, 'a picture behind moved'); assert.equal(n.dom.a, 0); });
  let took = (way[way.length - 1].time - way[0].time) / 1000; assert.ok(took > .25 && took < .75, 'it took ' + took + ' s'); await pg.context().close();
  const pg2 = await withBaby(Object.assign({}, SECOND, { want: 'feed' }), { calm: true }); await calmRoom(pg2, 'mat'); await record(pg2); await wait(100); await tap(pg2, await at(pg2, 'care-feed')); await until(pg2, () => window.__game.state().step === 1, null, 8000); notes = await stop(pg2);
  notes.forEach(n => { assert.ok(n.m.kind === null || n.m.kind === 'fade', 'a ' + n.m.kind + ' with less motion asked'); assert.ok(gap(n.dom, notes[0].dom) < 1 && n.dom.a === 0, 'his drawing travelled'); }); assert.ok(notes.some(n => n.m.kind === 'fade')); await pg2.context().close();
});

test('CA-88: the cloth or the bottle: she holds him closer while the painting changes, and it ends', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' })); await calmRoom(pg, 'mat'); await tap(pg, await at(pg, 'care-feed')); await until(pg, () => { const s = window.__game.state(); return s.step === 1 && !s.alone && window.__still(); }, null, 8000);
  await record(pg); await wait(100); await tap(pg, await at(pg, 'thing')); await until(pg, () => { const s = window.__game.state(); return s.step === 2 && window.__still(); }, null, 8000); const notes = await stop(pg), way = notes.filter(n => n.m.kind === 'nestle');
  assert.ok(way.length > 12, 'only ' + way.length + ' frames'); assert.ok(way.some(n => Math.hypot(n.m.lift[0][0], n.m.lift[0][1]) > 4), 'the painting never moves'); const end = notes[notes.length - 1].m; assert.equal(end.kind, null); assert.equal(end.lift, null); await pg.context().close();
});

for (const [width, height] of SIZES) test('CA-89: ' + width + ' x ' + height + ': to the lap and back, the drawing that travels is never wholly out of the screen while it shows', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' }), { viewport: { width, height } }); await calmRoom(pg, 'mat'); await record(pg); await wait(100);
  // back to the drawer before 90 % of the way, from where the step would end by itself
  const drawer = await at(pg, 'care-feed'); await drag(pg, drawer, await at(pg, 'baby'), false); await until(pg, () => window.__game.state().at > .72, null, 6000); await pg.mouse.move(drawer.x, drawer.y); await pg.mouse.up(); await until(pg, () => window.__game.state().care === null && !window.__game.state().busy && window.__still(), null, 5000); await wait(100);
  const notes = await stop(pg), way = notes.filter(n => n.m.kind === 'carry'); assert.ok(way.length > 20, 'only ' + way.length + ' frames'); honest(notes, width + ' x ' + height); together(notes, height, width + ' x ' + height);
  way.forEach(n => { if (n.dom.alpha > .5) assert.ok(n.dom.x + n.dom.w > 0 && n.dom.x - n.dom.w < width && n.dom.y - n.dom.w < height && n.dom.y + n.dom.w > 0, 'his head is out of the screen: ' + JSON.stringify(n.dom)); });
  same(notes[notes.length - 1].dom, notes[0].dom, 'he does not end where he was'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-90: without WebGL the changes of scene happen and the care ends', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' }), { before: p => p.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind) { return /webgl/.test(kind) ? null : get.apply(this, arguments); }; }) });
  await calmRoom(pg, 'mat'); const { H } = await size(pg); await record(pg); await doCare(pg, 'feed', 'tap'); await doCare(pg, 'lap', 'tap'); await until(pg, () => window.__game.state().place === 'mat' && !window.__game.state().busy && window.__still(), null, 9000);
  const notes = await stop(pg), kinds = new Set(notes.map(n => n.m.kind)); assert.ok(kinds.has('carry') && kinds.has('morph') && kinds.has('nestle'), 'kinds seen: ' + Array.from(kinds)); together(notes, H, 'without WebGL'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

// --- what the independent review found (spec, "Revisão") ---
// nothing snaps: his size, the mat, and a picture behind that is on the screen does not vanish
function steady(notes, W, what) {
  notes.forEach((n, i) => {
    if (!i) return; let k = i - 1; while (k > 0 && n.time - notes[k].time < 30) k--; const p = notes[k], dt = (n.time - p.time) / 1000; if (dt < .03 || dt > .15) return;
    if (n.dom.alpha > .3 && p.dom.alpha > .3) assert.ok(Math.abs(n.dom.w - p.dom.w) <= Math.max(4, 4 * dt * p.dom.w), what + ': his size jumps from ' + Math.round(p.dom.w) + ' to ' + Math.round(n.dom.w) + ' in ' + Math.round(dt * 1000) + ' ms (' + [p.m.kind, p.m.from, p.m.to, p.m.t.toFixed(2), n.m.kind, n.m.from, n.m.to, n.m.t.toFixed(2)] + ')');
    // (under the changer, when it covers the whole screen, the mat is not seen)
    const hid = x => x.changer.alpha === 1 && x.changer.left <= .5 && x.changer.right >= W - .5;
    if (n.mat.alpha === 1 && p.mat.alpha === 1 && !(hid(n) && hid(p))) assert.ok(Math.abs(n.mat.left - p.mat.left) <= 4.5 * W * dt, what + ': the mat snaps ' + Math.round(Math.abs(n.mat.left - p.mat.left)) + ' points in ' + Math.round(dt * 1000) + ' ms');
    if (p.changer.alpha === 1 && p.changer.left < W * .9) assert.ok(n.changer.alpha > .5, what + ': the changer vanishes while it is on the screen (left at ' + Math.round(p.changer.left) + ')');
  });
}
const going = (pg, kind, from, t) => until(pg, a => { const m = window.__game.move(); return m.kind === a[0] && m.from === a[1] && m.t > a[2]; }, [kind, from, t], 12000);
const rested = (pg, place) => until(pg, p => { const s = window.__game.state(); return s.place === p && window.__still(); }, place, 9000);

test('CA-91: a care tapped while he is still on his way from her shoulder to the mat: the tap is kept and he does not jump', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' })); await calmRoom(pg, 'lap'); const { W, H } = await size(pg);
  // after the burp he asks for milk, so he goes back to the mat
  await pg.evaluate(() => { Math.random = () => .01; }); await tap(pg, await at(pg, 'care-lap')); await until(pg, () => window.__game.state().step === 1 && !window.__game.state().alone, null, 9000); await tap(pg, await at(pg, 'thing')); await until(pg, () => window.__game.state().care === null, null, 12000);
  await record(pg); await going(pg, 'carry', 'shoulder', .12); await tap(pg, await at(pg, 'care-diaper')); await rested(pg, 'changer'); await wait(100); const notes = await stop(pg);
  assert.equal((await state(pg)).care, 'diaper', 'the tap was lost'); together(notes, H, 'the diaper tapped on the way'); steady(notes, W, 'the diaper tapped on the way'); honest(notes, 'the diaper tapped on the way');
  assert.ok(notes.some(n => n.m.kind === 'carry' && n.m.to === 'mat' && n.m.t > .9), 'the way to the mat was cut'); assert.ok(notes.filter(n => n.m.kind === 'pan').length > 12, 'and then no way to the changer'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-92: a care tapped on the way back from the changer, and on the way up from the crib: nothing snaps', { timeout: 120000 }, async () => {
  let pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await calmRoom(pg, 'mat'); const { W, H } = await size(pg); await tap(pg, await at(pg, 'care-diaper')); await rested(pg, 'changer');
  for (let i = 0; i < 4; i++) { const s = await state(pg); if (!s.care) break; if (s.step === 3) await pg.evaluate(() => { Math.random = () => .01; }); await tap(pg, await at(pg, 'thing')); await until(pg, n => window.__game.state().care === null || window.__game.state().step > n, s.step, 9000); }
  await record(pg); await going(pg, 'pan', 'changer', .3); await tap(pg, await at(pg, 'care-feed')); await rested(pg, 'lap'); await wait(100); let notes = await stop(pg);
  assert.equal((await state(pg)).care, 'feed', 'the tap was lost'); together(notes, H, 'milk tapped on the way back from the changer'); steady(notes, W, 'milk tapped on the way back from the changer'); assert.deepEqual(pg.errors, []); await pg.context().close();

  pg = await withBaby(Object.assign({}, SECOND, { want: null, asleep: true, today: 5 })); await until(pg, () => window.__game.state().screen === 'night'); await wait(300); await record(pg); await pg.click('#more');
  await going(pg, 'carry', 'crib', .3); await tap(pg, await at(pg, 'care-' + (await state(pg)).want)); await until(pg, () => window.__game.state().care !== null && window.__still(), null, 9000); await wait(100); notes = await stop(pg);
  together(notes, H, 'a care tapped on the way up from the crib'); steady(notes, W, 'a care tapped on the way up from the crib'); assert.ok(notes.some(n => n.m.kind === 'carry' && n.m.from === 'crib' && n.m.t > .9), 'the way up from the crib was cut'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-93: the sun pulled to the moon and back at once: she comes up with her arms and goes back the same way, no jump', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' })); await calmRoom(pg, 'mat'); const { W, H } = await size(pg); await record(pg);
  await pg.locator('#sun').focus(); await pg.keyboard.press('End'); await going(pg, 'carry', 'mat', .55); await pg.keyboard.press('Home'); await until(pg, () => window.__game.state().want === 'feed' && window.__game.state().place === 'mat' && window.__still(), null, 9000); await wait(100);
  const notes = await stop(pg); assert.ok(!notes.some(n => n.m.kind === null && n.m.to === 'arms'), 'asked back, he still went all the way into her arms first'); together(notes, H, 'sunset and sunrise'); steady(notes, W, 'sunset and sunrise'); honest(notes, 'sunset and sunrise'); same(notes[notes.length - 1].dom, notes[0].dom, 'he does not end where he was'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-94: the morning of a baby without a name yet: he is seen going up from the crib to the mat, and then the name is asked', { timeout: 60000 }, async () => {
  const pg = await withBaby({ day: 2, nights: 1, plant: 2, name: null, want: null, asleep: true, today: 5 }); await until(pg, () => window.__game.state().screen === 'night'); await wait(300); const { H } = await size(pg); await record(pg); await wait(100);
  await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name' && window.__still(), null, 6000); await wait(100); const notes = await stop(pg), way = notes.filter(n => n.m.kind === 'carry' && n.m.from === 'crib' && n.m.to === 'mat'), i = notes.findIndex(n => n.screen !== 'night');
  assert.ok(way.length > 12, 'only ' + way.length + ' frames of the way from the crib to the mat: one frame he sleeps in the crib (' + notes[i - 1].drawn + '), the next he lies on the mat (' + notes[i].drawn + ', screen ' + notes[i].screen + ')');
  together(notes, H, 'the first morning'); honest(notes, 'the first morning'); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-95: the painter really takes his part of a painting somewhere else, and leaves the rest of it where it was', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' })); await calmRoom(pg, 'lap'); await wait(200);
  const r = await pg.evaluate(() => {
    const G = window.__game, sc = G.canvas(), all = G.given(), g = all[0], v = g.view, up = 30, R = 10;
    const grab = () => { const c = document.createElement('canvas'); c.width = sc.width; c.height = sc.height; const x = c.getContext('2d'); x.drawImage(sc, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
    const differ = (P, px, py, Q, qx, qy) => { let sum = 0, n = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) for (let k = 0; k < 4; k++) { sum += Math.abs(P.data[((py + j) * P.width + px + i) * 4 + k] - Q.data[((qy + j) * Q.width + qx + i) * 4 + k]); n++; } return sum / n; };
    G.paint([g]); const A = grab(); G.paint([Object.assign({}, g, { carry: [217, 682, 190, 0, -up] })]); const B = grab(); G.paint(all);
    const cx = Math.round(v[1] + 217 * v[0]), cy = Math.round(v[2] + 682 * v[0]), s = Math.round(up * v[0]), fx = Math.round(v[1] + 560 * v[0]), fy = Math.round(v[2] + 160 * v[0]);
    return { shift: s, stayed: differ(B, cx, cy, A, cx, cy), moved: differ(B, cx, cy - s, A, cx, cy), far: differ(B, fx, fy, A, fx, fy), paint: A.data[(cy * A.width + cx) * 4 + 3], hair: A.data[(fy * A.width + fx) * 4 + 3] };
  });
  assert.ok(r.paint > 200 && r.hair > 200, 'the test looks at empty places: ' + JSON.stringify(r)); assert.ok(r.shift >= 8, 'too small a way to see: ' + r.shift);
  assert.ok(r.stayed > 4, 'his part of the painting did not move: ' + JSON.stringify(r)); assert.ok(r.moved < r.stayed * .5, 'his part is not found where it was taken: ' + JSON.stringify(r)); assert.ok(r.far < 1, 'far from him the painting moved too: ' + JSON.stringify(r));
  assert.deepEqual(pg.errors, []); await pg.context().close();
});
