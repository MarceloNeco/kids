// Who is who with one reader per child (spec docs/specs/baguncolandia-leitura-do-corpo.md, RN-9 to RN-13,
// CA-10 to CA-12): node --test baguncolandia/teste/readers.test.js   — no browser, no camera.
// The pose library is played by a stand-in with the two habits that matter: a reader keeps following the person
// it found for as long as it sees her, and when it does not, it finds the biggest person in sight.
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../gestures.js');

const ASPECT = 16 / 9, HALF = 0.06;   // half of a body's width, in picture widths
function points(x, trunk) {
  const hy = 0.6, sy = hy - trunk, p = Array.from({ length: 33 }, () => ({ x: x, y: hy, visibility: 0.9 }));
  p[0] = { x: x, y: sy - 0.08, visibility: 0.9 };
  p[11] = { x: x - HALF * 0.7, y: sy, visibility: 0.9 }; p[12] = { x: x + HALF * 0.7, y: sy, visibility: 0.9 };
  p[15] = { x: x - HALF, y: hy, visibility: 0.9 }; p[16] = { x: x + HALF, y: hy, visibility: 0.9 };
  p[23] = { x: x - 0.03, y: hy, visibility: 0.9 }; p[24] = { x: x + 0.03, y: hy, visibility: 0.9 };
  p[27] = { x: x - 0.03, y: 0.95, visibility: 0.9 }; p[28] = { x: x + 0.03, y: 0.95, visibility: 0.9 };
  return p;
}
function overlap(a0, a1, b0, b1) { return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)); }
/* people = [{ name, trunk (bigger = closer to the camera, drawn in front), x(t) → picture x, or null when she is out }] */
function library(people) {
  const follows = [null, null]; let now = 0;
  function sees(who, masks) {
    const x = who.x(now); if (x == null || x < 0 || x > 1) return false;
    for (const m of masks) if (overlap(x - HALF, x + HALF, m[0], m[1]) > HALF) return false;                                  // painted over
    for (const o of people) { const ox = o.x(now); if (o !== who && ox != null && o.trunk > who.trunk && overlap(x - HALF, x + HALF, ox - HALF, ox + HALF) > HALF) return false; }   // behind somebody
    return true;
  }
  return {
    at(t) { now = t; },
    who(reader) { return follows[reader] && follows[reader].name; },
    detect(reader, masks) {
      let f = follows[reader];
      if (!f || !sees(f, masks)) f = people.filter(p => sees(p, masks)).sort((a, b) => b.trunk - a.trunk)[0] || null;
      follows[reader] = f;
      return f ? points(f.x(now), f.trunk) : null;
    }
  };
}
/* runs the tracker over the scene; says, at every moment, who each PLAYER's reading is on (by her picture x) */
function run(people, n, seconds, both, watch) {
  const lib = library(people), trk = G.tracker(n, { aspect: ASPECT }), fps = 10, log = [];
  for (let i = 0; i < seconds * fps; i++) {
    const t = i / fps; lib.at(t);
    trk.step((r, masks) => lib.detect(r, masks), t, both);
    const row = { t, on: [], x: [] };
    for (let p = 0; p < n; p++) {
      const st = trk.state(p), x = 1 - st.view.x; row.x.push(st.view.x);
      const near = people.map(q => ({ name: q.name, d: q.x(t) == null ? 9 : Math.abs(q.x(t) - x) })).sort((a, b) => a.d - b.d);
      row.on.push(st.points && near[0].d < 0.02 && (near.length < 2 || near[1].d > 0.05) ? near[0].name : st.points ? '?' : '');
    }
    log.push(row); if (watch) watch(trk, t);
  }
  return log;
}
/* longest time (s) in which player p's fresh readings were on `name` */
function longest(log, p, name) { let best = 0, cur = 0; for (const r of log) { if (r.on[p] === name) { cur += 0.1; if (cur > best) best = cur; } else if (r.on[p]) cur = 0; } return best; }
const share = (log, p, name) => log.filter(r => r.on[p] === name).length / log.length;

// picture x is NOT mirrored: the right half of the picture is the left of the TV, where player 0 plays
const BIG = { name: 'big', trunk: 0.3, x: () => 0.28 }, SMALL = { name: 'small', trunk: 0.18, x: () => 0.72 };

test('CA-10: two side by side: each reader on its own child, never both on the same', () => {
  for (const both of [true, false]) {
    const log = run([BIG, SMALL], 2, 30, both);
    assert.ok(share(log, 0, 'small') > (both ? 0.97 : 0.47), 'player 0 (left of the TV) is the small one on the right of the picture');
    assert.ok(share(log, 1, 'big') > (both ? 0.97 : 0.47));
    assert.equal(longest(log, 0, 'big'), 0); assert.equal(longest(log, 1, 'small'), 0);
    const end = log[log.length - 1];
    assert.ok(Math.abs(end.x[0] - 0.28) < 0.01 && Math.abs(end.x[1] - 0.72) < 0.01, 'positions are mirrored like the TV');
  }
});

test('RN-9: the big sister in the picture does not hide the small one from her reader', () => {
  // with ONE reader for two people (what the game did), the stand-in library only ever gives the big one
  const lib = library([BIG, SMALL]); lib.at(0);
  assert.equal(lib.detect(0, []) [23].x, points(0.28, 0.3)[23].x);
  const log = run([BIG, SMALL], 2, 5, true);
  assert.ok(share(log, 0, 'small') > 0.9);
});

test('CA-11: one walks in front of the other and comes back: nobody ends up with the sister\'s avatar', () => {
  // the big one walks from the left of the picture to beyond the small one and back, in 20 s, passing in front of her
  const walker = { name: 'big', trunk: 0.3, x: t => 0.5 + 0.34 * Math.sin(2 * Math.PI * (t - 5) / 20) };
  for (const both of [true, false]) {
    const log = run([walker, SMALL], 2, 45, both), end = log[log.length - 1];
    assert.ok(longest(log, 0, 'big') <= 0.5 + 1e-9, 'the small one\'s avatar follows the walker for 0.5 s at most: ' + longest(log, 0, 'big'));
    assert.ok(longest(log, 1, 'small') <= 0.5 + 1e-9, 'the walker\'s avatar follows the small one for 0.5 s at most: ' + longest(log, 1, 'small'));
    // (when the two are less than 0.05 apart this test cannot tell who a reading is on: those moments count for nobody)
    assert.ok(share(log, 1, 'big') > (both ? 0.85 : 0.4), 'the walker keeps her avatar all the way: ' + share(log, 1, 'big'));
    assert.ok(share(log, 0, 'small') > (both ? 0.55 : 0.25), 'the small one has hers whenever she is in sight: ' + share(log, 0, 'small'));
    const last = log.slice(-20);
    assert.ok(last.some(r => r.on[0] === 'small') && last.some(r => r.on[1] === 'big'), 'at the end each reader is on its own child');
    assert.ok(Math.abs(end.x[0] - 0.28) < 0.01, 'and the small one is where she always was');
  }
});

test('CA-11: when one hides the other, the hidden one\'s avatar does not jump to the sister\'s place', () => {
  const walker = { name: 'big', trunk: 0.3, x: t => 0.5 + 0.34 * Math.sin(2 * Math.PI * (t - 5) / 20) };
  const log = run([walker, SMALL], 2, 45, true);
  // the small one never moves: a reading of her reader that turned out to be the sister is taken back, place and all
  for (const r of log) assert.ok(Math.abs(r.x[0] - 0.28) < 0.005, 'player 0 at ' + r.x[0].toFixed(3) + ' at ' + r.t);
});

test('CA-11: one RUNS in front of the other (the whole picture in 1.5 s): the runner keeps her avatar', () => {
  // found in the lab clips: the reader that loses the person was "the one that moved more", and the one who runs always moves more
  const runner = { name: 'big', trunk: 0.3, x: t => 0.5 + 0.34 * Math.sin(2 * Math.PI * (t - 0.75) / 3) };
  for (const both of [true, false]) {
    const log = run([runner, SMALL], 2, 30, both);
    assert.ok(longest(log, 0, 'big') <= 0.5 + 1e-9, 'the small one\'s avatar follows the runner for 0.5 s at most: ' + longest(log, 0, 'big'));
    assert.ok(longest(log, 1, 'small') <= 0.5 + 1e-9, 'the runner\'s avatar follows the small one for 0.5 s at most: ' + longest(log, 1, 'small'));
    assert.ok(share(log, 1, 'big') > (both ? 0.8 : 0.38), 'the runner keeps her avatar: ' + share(log, 1, 'big'));
    assert.ok(log.slice(-20).some(r => r.on[0] === 'small') && log.slice(-20).some(r => r.on[1] === 'big'), 'at the end each reader is on its own child');
  }
});

test('CA-11: a reader that jumped onto the sister gives her up, even when it then moves less than her own reader', () => {
  // as in the lab clip: the small one is hidden, her reader lands near the big one who walks by, and closes in on her little by little
  const big = { name: 'big', trunk: 0.3, x: t => 0.3 + 0.05 * t }, small = { name: 'small', trunk: 0.18, x: t => (t < 6 ? 0.72 : null) };
  const lib = library([big, small]), trk = G.tracker(2, { aspect: ASPECT }); let wrong = 0, kept = 0;
  for (let i = 0; i < 100; i++) {
    const t = i / 10; lib.at(t);
    trk.step((r, masks) => {
      if (r !== trk.reader(0) || t < 6 || t >= 7) return lib.detect(r, masks);
      return t < 6.2 ? null : points(big.x(t) + 0.05 * (7 - t) / 0.8, 0.3);
    }, t, true);
    if (t >= 6.2) { if (trk.state(1).points && Math.abs((1 - trk.state(1).view.x) - big.x(t)) < 0.01) kept++; if (trk.state(0).points && Math.abs((1 - trk.state(0).view.x) - big.x(t)) < 0.04) wrong++; }
  }
  assert.ok(kept >= 36, 'the big one keeps her reader all the way: ' + kept + ' of 38'); assert.ok(wrong <= 5, 'the small one\'s reader is on the big one for 0.5 s at most: ' + wrong);
});

test('CA-12: one leaves and comes back on the other side: her reader finds her, the sister\'s does not change', () => {
  const stays = { name: 'big', trunk: 0.3, x: () => 0.45 };
  const leaves = { name: 'small', trunk: 0.18, x: t => (t < 5 ? 0.78 : t < 12 ? null : 0.12) };
  for (const both of [true, false]) {
    const log = run([stays, leaves], 2, 20, both);
    assert.equal(longest(log, 1, 'small'), 0, 'the one who stays keeps her reader');
    assert.equal(longest(log, 0, 'big'), 0, 'the reader of the one who left does not take the sister');
    assert.ok(log.filter(r => r.t > 6 && r.t < 12).every(r => !r.on[0]), 'while she is out, nobody');
    assert.ok(log.filter(r => r.t > 13).some(r => r.on[0] === 'small'), 'found again on the other side');
    assert.ok(Math.abs(log[log.length - 1].x[0] - 0.88) < 0.01);
  }
});

test('RN-9: with nobody followed, who is found is the player of the side she is on', () => {
  for (const [x, player] of [[0.62, 0], [0.38, 1], [0.9, 0], [0.1, 1]]) {
    const log = run([{ name: 'kid', trunk: 0.2, x: () => x }], 2, 2, true), end = log[log.length - 1];
    assert.equal(end.on[player], 'kid', 'picture x ' + x + ' is player ' + player); assert.equal(end.on[1 - player], '');
  }
});

test('RN-11: touching columns are not painted; apart, each reader gets the other child\'s column painted', () => {
  let seen = null;
  run([BIG, SMALL], 2, 1, true, trk => { seen = [trk.masks(0, 0.9), trk.masks(1, 0.9)]; });
  assert.equal(seen[0].length, 1); assert.ok(seen[0][0][0] < 0.28 - HALF && seen[0][0][1] > 0.28 + HALF && seen[0][0][1] < 0.72 - HALF, 'player 0 sees the picture without the big one: ' + JSON.stringify(seen[0]));
  assert.ok(seen[1][0][0] < 0.72 - HALF && seen[1][0][1] > 0.72 + HALF && seen[1][0][0] > 0.28 + HALF);
  const close = [{ name: 'big', trunk: 0.3, x: () => 0.45 }, { name: 'small', trunk: 0.18, x: () => 0.58 }];
  run(close, 2, 1, true, trk => { seen = [trk.masks(0, 0.9), trk.masks(1, 0.9)]; });
  assert.deepEqual(seen, [[], []]);
});

test('RN-13: with one player, the reader stays on who it found first while it sees her', () => {
  const other = { name: 'small', trunk: 0.18, x: t => 0.5 + 0.4 * Math.sin(t) };
  const log = run([BIG, other], 1, 20, true);
  assert.ok(share(log, 0, 'big') > 0.8); assert.equal(longest(log, 0, 'small'), 0);
});

test('RN-14: one at a time, each child is read every other step; both, every step', () => {
  let fresh = [0, 0];
  run([BIG, SMALL], 2, 10, false, trk => { for (const p of [0, 1]) if (trk.state(p).points) fresh[p]++; });
  assert.ok(fresh[0] >= 45 && fresh[0] <= 52 && fresh[1] >= 45 && fresh[1] <= 52, JSON.stringify(fresh));
  fresh = [0, 0];
  run([BIG, SMALL], 2, 10, true, trk => { for (const p of [0, 1]) if (trk.state(p).points) fresh[p]++; });
  assert.ok(fresh[0] >= 98 && fresh[1] >= 98, JSON.stringify(fresh));
});

test('a reader that could not read (the second one is still loading) changes nothing', () => {
  const lib = library([BIG, SMALL]), trk = G.tracker(2, { aspect: ASPECT });
  for (let i = 0; i < 30; i++) { lib.at(i / 10); trk.step((r, masks) => (r === 1 ? undefined : lib.detect(r, masks)), i / 10, true); }
  const a = trk.state(0), b = trk.state(1);
  assert.ok(a.view.ok !== b.view.ok, 'one child is followed, the other waits'); assert.equal((a.view.ok ? b : a).view.why, 'none');
});

// ---- found by the independent review of 0.9.0 (each one failed before its fix) ----
/* a person whose hip height, trunk and feet are her own (the stand-in above puts everybody's hip at the same height) */
function body(o) {
  const hy = o.hip - (o.up || 0) * o.trunk, sy = hy - o.trunk, fy = o.feet - (o.up || 0) * o.trunk, seen = o.nofeet ? 0.1 : 0.95;
  const p = Array.from({ length: 33 }, () => ({ x: o.x, y: hy, visibility: 0.9 }));
  p[0] = { x: o.x, y: sy - 0.08, visibility: 0.9 };
  p[11] = { x: o.x - 0.04, y: sy, visibility: 0.95 }; p[12] = { x: o.x + 0.04, y: sy, visibility: 0.95 };
  p[15] = { x: o.x - 0.06, y: hy, visibility: 0.95 }; p[16] = { x: o.x + 0.06, y: hy, visibility: 0.95 };
  p[23] = { x: o.x - 0.03, y: hy, visibility: 0.95 }; p[24] = { x: o.x + 0.03, y: hy, visibility: 0.95 };
  p[27] = { x: o.x - 0.03, y: fy, visibility: seen }; p[28] = { x: o.x + 0.03, y: fy, visibility: seen };
  return p;
}
/* 60 s at 20 readings a second: the small one stays at 0.72 (and jumps `jump` trunks every 1.5 s while in sight); the big
   one, closer to the camera and with her hip higher in the picture, walks in front of her every 5 s */
function passing(o) {
  let now = 0, done = 0, seen = 0, was = false, up0 = 0, falseTime = 0, unready = 0; const follows = [null, null];
  const big = { x: t => (o.cross ? 0.5 + 0.34 * Math.sin(2 * Math.PI * (t - 2.5) / 10) : 0.16) }, small = { x: () => 0.72 };
  const inSight = () => overlap(0.72 - HALF, 0.72 + HALF, big.x(now) - HALF, big.x(now) + HALF) <= HALF;
  const sees = (w, masks) => { const x = w.x(now); for (const m of masks) if (overlap(x - HALF, x + HALF, m[0], m[1]) > HALF) return false; return w === big || inSight(); };
  const trk = G.tracker(2, { aspect: ASPECT });
  for (let i = 0; i < 1200; i++) {
    now = i / 20;
    // she only jumps when the jump starts clear of the sister's column (a child inside it cannot be read: RN-11)
    const from = now - (now % 1.5), up = now > 3 && o.jump && (now % 1.5) < 0.3 && Math.abs(big.x(from) - 0.72) > 0.17 ? o.jump : 0;
    if (up && !up0) done++; up0 = up;
    trk.step((r, masks) => {
      let w = follows[r]; if (!w || !sees(w, masks)) w = [big, small].find(p => sees(p, masks)) || null; follows[r] = w;
      return !w ? null : w === big ? body({ x: big.x(now), trunk: 0.3, hip: 0.55, feet: 0.95, nofeet: o.nofeet }) : body({ x: 0.72, trunk: 0.18, hip: 0.62, feet: 0.85, up: up, nofeet: o.nofeet });
    }, now, o.both);
    const v = trk.state(0).view;
    if (v.jump && !was) seen++; was = v.jump;
    if ((v.jump || v.crouch) && !up) falseTime += 0.05;
    if (now > 2 && !v.ready) unready++;
  }
  return { done, seen, falseTime, unready };
}
test('CA-11: the big sister walking in front leaves no jump and no crouch on the small one who stands still', () => {
  for (const both of [true, false]) for (const nofeet of [true, false]) {
    const r = passing({ both, nofeet, cross: true, jump: 0 });
    assert.equal(r.seen, 0, 'no jump of her own (both ' + both + ', feet hidden ' + nofeet + '): ' + r.seen);
    assert.ok(r.falseTime < 0.5, 'no command without a move (both ' + both + ', feet hidden ' + nofeet + '): ' + r.falseTime.toFixed(1) + ' s');
    assert.equal(r.unready, 0, 'what she stood still for is not thrown away with the sister\'s reading (both ' + both + '): ' + r.unready + ' readings not ready');
  }
});
test('CA-11: the small one\'s jumps are still seen with the big sister walking in front (her size does not stay on the ruler)', () => {
  for (const both of [true, false]) {
    const calm = passing({ both, cross: false, jump: 0.18 }), r = passing({ both, cross: true, jump: 0.18 });
    assert.ok(calm.seen >= calm.done - 1, 'alone, her jumps are seen: ' + calm.seen + ' of ' + calm.done);
    assert.ok(r.done >= 15 && r.seen >= r.done - 1, 'with the sister passing (both ' + both + '): ' + r.seen + ' of ' + r.done);
  }
});
test('RN-9: without a second reader the game still finds the children again (it never looks only through a reader that does not exist)', () => {
  // the first child found is on the side of player 1; she leaves for 3 s and comes back on the side of player 0
  const kid = { name: 'kid', trunk: 0.25, x: t => (t < 5 ? 0.3 : t < 8 ? null : 0.7) }, lib = library([kid]), trk = G.tracker(2, { aspect: ASPECT });
  let back = 0;
  for (let i = 0; i < 300; i++) {
    const t = i / 10; lib.at(t);
    trk.step((r, masks) => (r === 1 ? undefined : lib.detect(r, masks)), t, false);
    if (t >= 9 && (trk.state(0).points || trk.state(1).points)) back++;
  }
  assert.ok(back > 150, 'she is read again after coming back: ' + back + ' of 210 readings');
});
test('RN-6: when the library fails in the middle of a jump, the jump is let go in 0.4 s (1 and 2 players)', () => {
  for (const n of [1, 2]) {
    const trk = G.tracker(n, { aspect: ASPECT }); let fail = false, up = 0;
    const step = t => trk.step(() => (fail ? undefined : body({ x: 0.3, trunk: 0.25, hip: 0.6, feet: 0.9, up: up })), t, true);
    let t = 0; for (; t < 3; t += 0.05) step(t);
    const who = n === 1 ? 0 : 1; assert.equal(trk.state(who).view.ready, true, 'ready (' + n + ')');
    up = 0.3; step(t); t += 0.05; step(t); t += 0.05;
    assert.equal(trk.state(who).view.jump, true, 'jumping (' + n + ')');
    fail = true; for (let k = 0; k < 12; k++) { step(t); t += 0.05; }
    assert.equal(trk.state(who).view.jump, false, 'let go after 0.6 s without a reading (' + n + ')');
  }
});
test('RN-12: when the match starts the standing place is measured again (again() of the tracker)', () => {
  let x = 0.95; const trk = G.tracker(2, { aspect: ASPECT });
  const step = t => trk.step((r, masks) => (masks.length ? null : body({ x: x, trunk: 0.25, hip: 0.6, feet: 0.9 })), t, true);
  let t = 0; for (; t < 3; t += 0.05) step(t);
  assert.equal(trk.state(0).view.ready, true); assert.ok(Math.abs(trk.state(0).view.home - 0.05) < 0.01, 'home is where she stood in the waiting room');
  x = 0.7; for (; t < 6; t += 0.05) step(t);
  assert.equal(typeof trk.again, 'function', 'the tracker can measure again');
  trk.again();
  assert.equal(trk.state(0).view.ready, false, 'not ready until she stands still again'); assert.equal(trk.state(0).view.home, null);
  for (; t < 8; t += 0.05) step(t);
  assert.equal(trk.state(0).view.ready, true); assert.ok(Math.abs(trk.state(0).view.home - 0.3) < 0.01, 'home is where she stands when the match starts: ' + trk.state(0).view.home);
  assert.ok(trk.state(0).points, 'the reader did not let go of her');
});

test('CA-11: every reading of a run that turns out to be the sister\'s is undone (a reader that closes in on her, and one that finds her first)', () => {
  const me = () => body({ x: 0.72, trunk: 0.18, hip: 0.62, feet: 0.85, nofeet: true }), sis = dx => body({ x: 0.3 + dx, trunk: 0.3, hip: 0.55, feet: 0.95, nofeet: true });
  for (const plan of ['closes in', 'finds her first']) {
    const trk = G.tracker(2, { aspect: ASPECT }); let mine = me, t = 0;
    const step = () => { trk.step(r => (trk.reader(0) === r ? mine() : sis(0)), t, true); t += 0.05; };
    for (; t < 6;) step();
    assert.equal(trk.state(0).view.ready, true, plan + ': ready'); const home = trk.state(0).view.home, x = trk.state(0).view.x;
    if (plan === 'closes in') { mine = () => sis(0.12); step(); mine = () => sis(0.09); step(); mine = () => sis(0); step(); }
    else { mine = () => null; for (let k = 0; k < 30; k++) step(); mine = () => sis(0); step(); }
    assert.equal(trk.state(0).points, null, plan + ': her reader gave the sister up');
    mine = me; step();
    const v = trk.state(0).view;
    assert.equal(v.ready, true, plan + ': still ready'); assert.equal(v.home, home, plan + ': same standing place');
    assert.ok(v.trunk < 0.2, plan + ': the sister\'s size is not on her ruler: ' + v.trunk.toFixed(2));
    assert.equal(v.jump, false, plan + ': no jump from the sister\'s hip'); assert.ok(Math.abs(v.x - x) < 0.01, plan + ': avatar where she is');
  }
});
