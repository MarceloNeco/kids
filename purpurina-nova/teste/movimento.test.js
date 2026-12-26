// How the painted girl moves: walking, standing and dancing. Spec: docs/specs/purpurina-personagem-pintada.md
// Run from the repository root: node --test purpurina-nova/teste/movimento.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, S = require('../painted-stage.js');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const JOINTS = ['hips', 'neck', 'knL', 'knR', 'anL', 'anR', 'elL', 'elR', 'wrL', 'wrR'];
const BONES = [['hipL', 'knL'], ['knL', 'anL'], ['hipR', 'knR'], ['knR', 'anR'], ['shL', 'elL'], ['elL', 'wrL'], ['shR', 'elR'], ['elR', 'wrR']];
function smooth(poseAt, end, limit) {
  const h = 1 / 60, size = {}; let a = poseAt(0), v = null, far = 0; const start = a;
  for (let s = h; s < end; s += h) {
    const b = poseAt(s), w = {};
    for (const k of JOINTS) { w[k] = b[k].map((q, i) => q - a[k][i] - (i === 1 ? (b.jump || 0) - (a.jump || 0) : 0)); if (v) assert.ok(dist(w[k], v[k]) <= (limit.call ? limit(k) : limit), k + ' at ' + s.toFixed(2) + ': ' + dist(w[k], v[k]).toFixed(1)); }
    for (const [p, q] of BONES) { const l = dist(b[p], b[q]), m = size[p + q] = size[p + q] || [l, l]; m[0] = Math.min(m[0], l); m[1] = Math.max(m[1], l); }
    far = Math.max(far, dist(b.wrR, start.wrR)); a = b; v = w;
  }
  for (const k in size) assert.ok(size[k][1] / size[k][0] < 1.02, k + ' ' + size[k]);
  return far;
}
test('CA-2: the standing foot moves exactly with the floor', () => {
  const stride = 2 * R.STEP / R.STANCE, h = 0.004;
  for (let p = 0.09; p < 0.34; p += h) { const a = R.pose(p, 1, 0, {}).anL, b = R.pose(p + h, 1, 0, {}).anL; assert.ok(Math.abs((b[2] - a[2]) + h * stride) < 0.05 && Math.abs(b[0] - a[0]) < 0.05 && Math.abs(b[1] - a[1]) < 0.3, 'phase ' + p.toFixed(3)); }
});
test('CA-3 and CA-4: the whole runway without a jump, bones always the same size', () => { smooth(s => S.poseAt(s), S.END, 4); });
test('CB-5: standing: alive, without a jump', () => { assert.ok(smooth(s => S.idleAt(s, 3), 30, 4) > 20, 'she never moves her arm'); });
test('CB-5: dancing: every move and every change of move without a jump, feet on the floor', () => {
  assert.ok(S.MOVES >= 4);
  const quick = m => m >= 13 ? 24 : m >= 10 ? 15 : 8;   // the shuffle (from 11 on) is quick by nature, and the dances of the tables are the quickest (a snap measures 37 or more); every other move keeps the limit it always had
  const claps = m => k => m < 3 && /^(el|wr)/.test(k) ? 28 : quick(m);   // move 3 is the clap: the arms speed up and stop at once when the hands meet (CB-9)
  // turn = which move (whole part) and how far to the next one (the rest); S.HOLD seconds each
  for (let m = 0; m < S.MOVES; m++) { const at = s => S.danceAt(s, m + s / S.HOLD); assert.ok(smooth(at, S.HOLD * 2, claps(m)) > 60, 'move ' + m); for (let s = 0; s < S.HOLD; s += 0.05) { const P = at(s); assert.ok(P.jump > 0 || Math.min(R.above(P, 'L'), R.above(P, 'R')) < 5, 'both feet in the air'); } }
  // a tap goes straight to the change of move: nobody sees a jump
  for (let m = 0; m < S.MOVES; m++) for (const cut of [0.4, 1.1, 2.3]) smooth(s => S.danceAt(s, s < cut ? m + s / S.HOLD : S.skip(m + cut / S.HOLD) + (s - cut) / S.HOLD), 5, claps(m));
});
test('CA-5: she blinks while standing, never for long', () => {
  let shut = 0, open = 0; for (let s = 0; s < 10; s += 0.01) { const b = S.blink(s); assert.ok(b >= 0 && b <= 1); if (b > 0.95) shut++; if (b === 0) open++; }
  assert.ok(shut >= 5 && shut < 60, 'shut ' + shut); assert.ok(open > 850, 'open ' + open);
});
