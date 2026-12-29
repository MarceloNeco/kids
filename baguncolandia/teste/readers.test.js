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
