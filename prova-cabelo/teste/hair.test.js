// Hair proof, rules without a screen (spec docs/specs/estudio-prova-do-cabelo.md, CA-1 to CA-7).
// Run: node --test prova-cabelo/teste/hair.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hair.js');

const STEP = 1 / 60;
function rest(s, seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) H.step(s, STEP); }
function snapshot(s) { return { len: Array.from(s.len), aim: Array.from(s.aim), wet: Array.from(s.wet) }; }
function shape(s) { const out = []; for (let i = 0; i < s.n; i++) out.push(Array.from(H.points(s, i))); return out; }
// strands with any point of their path closer than r to the segment a-b
function near(s, ax, ay, bx, by, r) {
  const hit = [];
  for (let i = 0; i < s.n; i++) {
    const p = H.points(s, i);
    for (let j = 0; j < p.length; j += 2) {
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      let t = l2 ? ((p[j] - ax) * dx + (p[j + 1] - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
      if (Math.hypot(p[j] - (ax + t * dx), p[j + 1] - (ay + t * dy)) <= r) { hit.push(i); break; }
    }
  }
  return hit;
}
function pathLength(s, i) { const p = H.points(s, i); let l = 0; for (let j = 0; j + 3 < p.length; j += 2) l += Math.hypot(p[j + 2] - p[j], p[j + 3] - p[j + 1]); return l; }
// does the segment a-b cross the path of strand i? returns the part of the path (0 to 1) walked up to the first crossing, or -1
function crossing(s, i, ax, ay, bx, by) {
  const p = H.points(s, i), whole = pathLength(s, i); let walked = 0;
  for (let j = 0; j + 3 < p.length; j += 2) {
    const cx = p[j], cy = p[j + 1], dx = p[j + 2] - cx, dy = p[j + 3] - cy, ex = bx - ax, ey = by - ay;
    const den = dx * ey - dy * ex, seg = Math.hypot(dx, dy);
    if (Math.abs(den) > 1e-9) {
      const t = ((ax - cx) * ey - (ay - cy) * ex) / den, u = ((ax - cx) * dy - (ay - cy) * dx) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return (walked + t * seg) / whole;
    }
    walked += seg;
  }
  return -1;
}

test('CA-1: combed to the right, the band stays to the right, also 5 seconds later; the rest does not change', () => {
  const s = H.create({ type: 'liso', count: 160, seed: 7 });
  rest(s, 2);
  const y = 760, band = near(s, 560, y, 860, y, H.RADIUS.comb);
  assert.ok(band.length >= 8, 'strands in the band: ' + band.length);
  const before = snapshot(s);
  const outside = [...Array(s.n).keys()].filter(i => !band.includes(i));
  assert.ok(outside.length > 20);
  H.begin(s);
  for (let x = 560; x < 860; x += 20) H.apply(s, 'comb', x, y, x + 20, y, 0);
  H.end(s);
  for (const i of band) assert.ok(Math.cos(s.aim[i]) > Math.cos(before.aim[i]) + 0.2, 'strand ' + i + ' did not turn right');
  for (const i of outside) assert.equal(s.aim[i], before.aim[i], 'strand ' + i + ' outside the band changed');
  rest(s, 1);
  const combed = snapshot(s).aim, settled = shape(s);
  rest(s, 5);
  assert.deepEqual(snapshot(s).aim, combed, 'the direction changed by itself');
  assert.deepEqual(shape(s), settled, 'the hair moved by itself after settling');
  assert.equal(H.moving(s), false);
});

test('CA-2: one fast scissors stroke cuts every strand it crosses, at the crossing, and no other', () => {
  const s = H.create({ type: 'liso', count: 160, seed: 3 });
  rest(s, 2);
  const a = [40, 700], b = [960, 705];
  const crossed = new Map();
  for (let i = 0; i < s.n; i++) { const at = crossing(s, i, a[0], a[1], b[0], b[1]); if (at >= 0 && at < 0.995) crossed.set(i, at); }
  assert.ok(crossed.size >= 20, 'strands crossed: ' + crossed.size);
  const before = snapshot(s);
  H.begin(s); H.apply(s, 'scissors', a[0], a[1], b[0], b[1], 0); H.end(s);
  for (let i = 0; i < s.n; i++) {
    if (!crossed.has(i)) { assert.ok(s.len[i] >= before.len[i] * 0.99, 'strand ' + i + ' was not crossed and changed'); continue; }
    assert.ok(s.len[i] < before.len[i], 'strand ' + i + ' was crossed and was not cut');
    const want = Math.max(H.MIN_LEN, before.len[i] * crossed.get(i));
    assert.ok(Math.abs(s.len[i] - want) < 2, 'strand ' + i + ': cut at ' + s.len[i] + ', crossing at ' + want);
  }
  assert.ok(H.takePieces(s).length >= 1, 'no cut tip fell');
});

test('CA-3: cutting outside changes nothing; length never grows by cutting and never goes under the minimum', () => {
  const s = H.create({ type: 'crespo', count: 160, seed: 5 });
  const before = snapshot(s);
  H.begin(s); H.apply(s, 'scissors', 10, 1200, 990, 1230, 0); H.end(s);
  assert.deepEqual(snapshot(s), before);
  let last = Array.from(s.len);
  for (let k = 0; k < 40; k++) {
    H.begin(s); H.apply(s, 'scissors', 100 + k * 20, 100, 900 - k * 20, 600, 0); H.apply(s, 'scissors', 300, 520 - k * 9, 700, 520 - k * 9, 0); H.end(s);
    for (let i = 0; i < s.n; i++) { assert.ok(s.len[i] <= last[i] + 1e-6, 'grew by cutting'); assert.ok(s.len[i] >= H.MIN_LEN - 1e-6, 'under the minimum'); }
    last = Array.from(s.len);
  }
  assert.ok(last.some((l, i) => l < before.len[i]), 'nothing was cut at all');
});

test('CA-4: water stretches what shows of coily hair, real length stays; dry, it shrinks back to what it was', () => {
  const s = H.create({ type: 'crespo', count: 160, seed: 9 });
  const band = near(s, 300, 330, 700, 330, H.RADIUS.water);
  assert.ok(band.length >= 10);
  const real = Array.from(s.len), dry = band.map(i => H.shown(s, i));
  H.begin(s); H.apply(s, 'water', 300, 330, 700, 330, 0); H.end(s);
  band.forEach((i, k) => assert.ok(H.shown(s, i) > dry[k] * 1.5, 'strand ' + i + ' did not stretch when wet'));
  assert.deepEqual(Array.from(s.len), real, 'water changed the real length');
  assert.equal(H.moving(s), true, 'wet hair is drying');
  rest(s, 20);
  band.forEach((i, k) => assert.equal(H.shown(s, i), dry[k], 'strand ' + i + ' did not shrink back'));
  assert.deepEqual(Array.from(s.len), real);
  assert.equal(H.moving(s), false);
});

test('CA-5: undo brings back exactly the hair of before the whole gesture; 30 gestures kept', () => {
  const s = H.create({ type: 'liso', count: 160, seed: 11 });
  H.begin(s); H.apply(s, 'water', 200, 500, 500, 700, 0); H.end(s);
  rest(s, 1);
  const before = snapshot(s);
  H.begin(s);
  H.apply(s, 'comb', 600, 700, 700, 720, 0); H.apply(s, 'comb', 700, 720, 800, 700, 0); H.apply(s, 'scissors', 500, 800, 950, 790, 0);
  H.apply(s, 'water', 100, 700, 300, 700, 0); H.apply(s, 'tonic', 500, 300, 500, 300, 0.5);
  H.end(s);
  rest(s, 0.5);
  assert.notDeepEqual(snapshot(s), before);
  assert.equal(H.undo(s), true);
  assert.deepEqual(snapshot(s), before, 'not exactly the hair of before the gesture');
  // a gesture that changes nothing leaves nothing to undo
  const s2 = H.create({ type: 'liso', count: 80, seed: 1 });
  H.begin(s2); H.apply(s2, 'scissors', 5, 5, 6, 6, 0); H.end(s2);
  assert.equal(H.undo(s2), false, 'undo without a gesture did something');
  // 40 gestures: only the last 30 come back
  const s3 = H.create({ type: 'liso', count: 80, seed: 2 }); const states = [];
  for (let k = 0; k < 40; k++) {
    rest(s3, 0.3); states.push(snapshot(s3));
    H.begin(s3); H.apply(s3, 'water', 500, 380, 500, 700, 0); H.end(s3);
    assert.notDeepEqual(snapshot(s3).wet, states[k].wet, 'gesture ' + k + ' changed nothing');
  }
  let undone = 0; while (H.undo(s3)) undone++;
  assert.equal(undone, 30);
  assert.deepEqual(snapshot(s3), states[10]);
});

test('CA-6: tonic grows only the band, never past the maximum', () => {
  const s = H.create({ type: 'liso', count: 160, seed: 13 });
  H.begin(s); H.apply(s, 'scissors', 20, 560, 980, 560, 0); H.apply(s, 'scissors', 20, 400, 980, 400, 0); H.end(s);
  rest(s, 1);
  const before = Array.from(s.len), band = near(s, 700, 420, 760, 420, H.RADIUS.tonic);
  assert.ok(band.length >= 3 && band.length < s.n / 2, 'band of ' + band.length);
  H.begin(s); H.apply(s, 'tonic', 700, 420, 760, 420, 0.3); H.end(s);
  let grew = 0;
  for (let i = 0; i < s.n; i++) {
    if (band.includes(i)) { if (s.len[i] > before[i]) grew++; } else assert.equal(s.len[i], before[i], 'strand ' + i + ' outside the band grew');
  }
  assert.ok(grew >= 1, 'nothing grew');
  H.begin(s); for (let k = 0; k < 400; k++) H.apply(s, 'tonic', 500, 400, 500, 600, 0.1); H.end(s);
  for (let i = 0; i < s.n; i++) assert.ok(s.len[i] <= s.max[i] + 1e-6, 'strand ' + i + ' passed the maximum');
});

test('CA-7: same seed, same hair; 10 thousand steps of random gestures leave no invalid number', () => {
  for (const type of ['liso', 'crespo']) {
    const a = H.create({ type, count: 160, seed: 21 }), b = H.create({ type, count: 160, seed: 21 }), c = H.create({ type, count: 160, seed: 22 });
    assert.deepEqual(shape(a), shape(b));
    assert.notDeepEqual(shape(a), shape(c));
    let r = 12345; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
    const tools = ['comb', 'scissors', 'water', 'tonic'];
    for (let k = 0; k < 10000; k++) {
      if (k % 25 === 0) { H.begin(a); H.apply(a, tools[Math.floor(rnd() * 4)], rnd() * H.W, rnd() * H.H, rnd() * H.W, rnd() * H.H, rnd() * 0.2); H.end(a); }
      if (k % 400 === 399) H.undo(a);
      H.step(a, STEP);
    }
    for (let i = 0; i < a.n; i++) {
      assert.ok(a.len[i] >= H.MIN_LEN - 1e-6 && a.len[i] <= a.max[i] + 1e-6, type + ' strand ' + i + ' length ' + a.len[i]);
      for (const v of [a.aim[i], a.wet[i], a.sway[i], ...H.points(a, i)]) assert.ok(Number.isFinite(v), type + ' strand ' + i + ' has an invalid number');
      assert.ok(a.wet[i] >= 0 && a.wet[i] <= 1);
    }
  }
});

// Findings of the independent review (27 Dec 2026), each one a red test before the fix.
function pointAt(s, i, part) {   // the point of the path of strand i after walking that part (0 to 1) of its length
  const p = H.points(s, i), goal = pathLength(s, i) * part; let walked = 0;
  for (let j = 0; j + 3 < p.length; j += 2) {
    const seg = Math.hypot(p[j + 2] - p[j], p[j + 3] - p[j + 1]);
    if (walked + seg >= goal) { const t = seg ? (goal - walked) / seg : 0; return [p[j] + (p[j + 2] - p[j]) * t, p[j + 1] + (p[j + 3] - p[j + 1]) * t]; }
    walked += seg;
  }
  return [p[p.length - 2], p[p.length - 1]];
}
test('CA-2 (review 1): after a straight cut the new tip stays where the scissors passed, and the same cut again takes almost nothing', () => {
  for (const y of [620, 700]) {
    const s = H.create({ type: 'liso', count: 160, seed: 3 }); rest(s, 2);
    const a = [40, y], b = [960, y + 5], where = new Map();
    for (let i = 0; i < s.n; i++) { const at = crossing(s, i, a[0], a[1], b[0], b[1]); if (at >= 0 && at < 0.995) where.set(i, pointAt(s, i, at)); }
    assert.ok(where.size >= 20, 'strands crossed: ' + where.size);
    const whole = H.total(s);
    H.begin(s); H.apply(s, 'scissors', a[0], a[1], b[0], b[1], 0); H.end(s); rest(s, 3);
    const first = whole - H.total(s); let far = 0, worst = 0;
    for (const [i, w] of where) { const p = H.points(s, i), d = Math.hypot(p[p.length - 2] - w[0], p[p.length - 1] - w[1]); if (d > 15) far++; if (d > worst) worst = d; }
    assert.equal(far, 0, 'y ' + y + ': ' + far + ' of ' + where.size + ' cut strands end more than 15 away from the cut (worst ' + worst.toFixed(0) + ')');
    H.begin(s); H.apply(s, 'scissors', a[0], a[1], b[0], b[1], 0); H.end(s);
    const second = whole - first - H.total(s);
    assert.ok(second <= first * 0.03, 'y ' + y + ': the same cut again took ' + second.toFixed(0) + ' more (the first took ' + first.toFixed(0) + ')');
  }
});
test('RN-2 (review 5): wet hair dries in about 12 seconds of real time, also on a slow device', () => {
  for (const fps of [60, 30, 20, 12]) {
    const s = H.create({ type: 'crespo', count: 80, seed: 4 });
    H.begin(s); H.apply(s, 'water', 200, 330, 800, 330, 0); H.end(s);
    for (let t = 0; t < 11; t += 1 / fps) H.step(s, 1 / fps);
    let wet = 0; for (let i = 0; i < s.n; i++) if (s.wet[i] > 0) wet++;
    assert.ok(wet > 0, fps + ' frames a second: all dry before 11 s');
    for (let t = 0; t < 1.6; t += 1 / fps) H.step(s, 1 / fps);
    wet = 0; for (let i = 0; i < s.n; i++) if (s.wet[i] > 0) wet++;
    assert.equal(wet, 0, fps + ' frames a second: ' + wet + ' strands still wet after 12.6 s');
  }
});
