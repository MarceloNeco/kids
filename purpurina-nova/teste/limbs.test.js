// Where every limb is, on the runway and at the party. Spec: docs/specs/purpurina-personagem-pintada.md, section 18.
// Run from the repository root: node --test purpurina-nova/teste/limbs.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), DEG = 180 / Math.PI;
const sub = (a, b) => a.map((v, i) => v - b[i]), len = v => Math.hypot(...v), angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.reduce((s, v, i) => s + v * b[i], 0) / len(a) / len(b)))) * DEG;
// the angles of one moment, in degrees. open = away from the body, seen from the front; 0 = straight down
function measure(P) {
  const o = { trunk: Math.atan2(P.neck[0] - P.hips[0], P.hips[1] - P.neck[1]) * DEG, head: P.headRoll * DEG, hips: Math.atan2(P.hipR[1] - P.hipL[1], P.hipR[0] - P.hipL[0]) * DEG };
  for (const [k, sd] of [['L', -1], ['R', 1]]) {
    const u = sub(P['el' + k], P['sh' + k]), f = sub(P['wr' + k], P['el' + k]), h = sub(P['tip' + k], P['wr' + k]), t = sub(P['kn' + k], P['hip' + k]), s = sub(P['an' + k], P['kn' + k]);
    o[k] = { arm: Math.atan2(sd * u[0], u[1]) * DEG, forearm: Math.atan2(sd * f[0], f[1]) * DEG, swing: Math.atan2(u[2], u[1]) * DEG, elbow: angle(u, f), wrist: angle(f, h), thigh: Math.atan2(sd * t[0], t[1]) * DEG, knee: angle(t, s), seen: Math.hypot(f[0], f[1]) / len(f), front: P['wr' + k][2] - P.neck[2], hand: sd * (P['wr' + k][0] - P.neck[0]), tip: sd * (P['tip' + k][0] - P.neck[0]) };
  }
  return o;
}
const within = (v, a, b, name) => assert.ok(v >= a && v <= b, name + ': ' + v.toFixed(1) + ' is not between ' + a + ' and ' + b);
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn(who, R.body(who, id), who + ' ' + id); };
const body = (m, name, bend, open) => { within(m.trunk, -6, 6, name + ' trunk'); within(m.head, -10, 10, name + ' head'); within(m.hips, -9, 9, name + ' hips'); for (const k of ['L', 'R']) { within(m[k].thigh, open ? -20 : -14, open || 14, name + ' thigh ' + k); within(m[k].knee, 0, open ? 125 : 75, name + ' knee ' + k); within(m[k].wrist, 0, bend || 25, name + ' wrist ' + k); } };
const down = (m, name) => { for (const k of ['L', 'R']) { const a = m[k]; within(a.arm, 5, 16, name + ' arm ' + k); within(a.forearm, -4, 12, name + ' forearm ' + k); within(a.elbow, 8, 40, name + ' elbow ' + k); within(a.swing, -26, 26, name + ' swing ' + k); assert.ok(a.forearm < a.arm, name + ': the hand comes back to the body ' + k); } within(m.L.arm - m.R.arm, -3, 3, name + ' both arms alike'); };

test('CB-1: walking and standing, in every outfit: the arms hang beside the body, never open like an A', () => {
  people((who, b, name) => { for (const t of L.TOPS) for (const c of L.BOTTOMS) if (L.suits(who, t) && L.suits(who, c)) { const arms = Math.max(t.arms, c.arms), n = name + ' ' + t.id + ' ' + c.id;
    for (let s = 0; s < S.ARRIVE - 1.2; s += 0.1) { const m = measure(S.poseAt(s, arms, 0, b)); down(m, n + ' walk ' + s.toFixed(1)); body(m, n); }
    for (let s = 0; s < 1.7; s += 0.1) { const m = measure(S.idleAt(s, arms, 0, b)); down(m, n + ' stand ' + s.toFixed(1)); body(m, n); } } });
});

test('CB-2: hand on the hip: at the waist, elbow bent and out, the other arm down', () => {
  people((who, b, name) => { if (who === 'boy') return;   // the boy: stance.test.js
    const P = S.idleAt(5.5, 0, 0, b), m = measure(P), y = (P.wrR[1] - P.waist[1]) / (P.hips[1] - P.waist[1]);
    within(m.R.elbow, 75, 125, name + ' elbow'); within(m.R.arm, 38, 58, name + ' arm'); within(y, -0.4, 0.75, name + ' height of the hand (0 = waist, 1 = hip)'); within(m.R.tip / (87 * b.chest), 0.2, 1.1, name + ' hand beside the body'); within(m.L.arm, 5, 16, name + ' other arm'); });
});

test('CB-3: every dance move: elbows bent, no arm pointing at you like a stump, hands in front of the chest', () => {
  people((who, b, name) => { for (let k = 0; k < Math.min(9, S.MOVES); k++) { let close = 1e9, far = 0; for (let s = 0; s < 2.2; s += 0.03) { const m = measure(S.danceAt(s, k, 0, b)), n = name + ' move ' + (k + 1) + ' at ' + s.toFixed(2); body(m, n, k === 2 ? 40 : 25, k > 4 ? 48 : 0);   // clapping bends the wrist more
    for (const j of ['L', 'R']) { const a = m[j]; within(a.arm, k === 2 ? -14 : 8, 52, n + ' arm ' + j);   // the elbows come in when she claps
      within(a.elbow, 60, 175, n + ' elbow ' + j); assert.ok(a.seen >= 0.7, n + ' forearm ' + j + ' seen ' + a.seen.toFixed(2)); if (a.hand < 87 * b.chest * 0.6 && !(k === 3 && j === 'R')) assert.ok(a.front > 0, n + ': the hand goes behind her'); }
    close = Math.min(close, m.L.tip + m.R.tip); far = Math.max(far, m.L.tip + m.R.tip); } if (k === 2) assert.ok(close < 87 * b.chest && far > 2 * 87 * b.chest, name + ': the clap opens and closes ' + close.toFixed(0) + ' ' + far.toFixed(0)); } });
});

test('CB-4: from one thing to the other the arms glide, at 60 pictures per second', () => {
  people((who, b, name) => { for (const [n, at, end] of [['runway', s => S.poseAt(s, 5, 0, b), S.END], ['standing', s => S.idleAt(s, 5, 0, b), 24], ['party', s => S.danceAt(s, s / S.HOLD, 0, b), S.HOLD * 5]]) { let a = null, v = null;
    for (let s = 0; s < end; s += 1 / 60) { const q = at(s), w = {}; for (const k of ['elL', 'elR', 'wrL', 'wrR', 'tipL', 'tipR']) { if (a) { w[k] = sub(q[k], a[k]); if (v) assert.ok(len(sub(w[k], v[k])) < (n === 'party' && Math.abs(s / S.HOLD - 2.4) < 0.7 ? 30 : 9),   // the hands stop at once when they meet in the clap (CB-9)
      [name, n, k, s.toFixed(2), len(sub(w[k], v[k])).toFixed(1)].join(' ')); } } if (a) v = w; a = q; } } });
});
