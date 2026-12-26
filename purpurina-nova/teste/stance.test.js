// Living feet and the poses of the boy. Spec: docs/specs/purpurina-personagem-pintada.md, section 20 (CJ-1 to CJ-7).
// Run from the repository root: node --test purpurina-nova/teste/stance.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), DEG = 180 / Math.PI, FEET = ['L', 'R'], sgn = k => k === 'L' ? -1 : 1;
const people = (fn, only) => { for (const who of only ? [only] : ['girl', 'boy']) for (const { id } of L.AGES) fn(R.body(who, id), who + ' ' + id, who); };
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const off = (P, k) => 1088 - P['an' + k][1];                                          // how far from the floor. While she turns around (P.spin) the feet turn with her: section 13
const away = (P, k, rest) => Math.hypot(P['an' + k][0] - rest['an' + k][0], P['an' + k][2] - rest['an' + k][2]);
const mine = (P, k, b) => { const out = sgn(k) * (P['wr' + k][0] - P.neck[0]) / (87 * b.chest), y = (P['wr' + k][1] - P.waist[1]) / (P.hips[1] - P.waist[1]), elbow = sgn(k) * (P['el' + k][0] - P['sh' + k][0]) / dist(P['el' + k], P['sh' + k]); return out > 0.4 && y > -0.6 && y < 0.8 && elbow > 0.5; };   // this hand is on its own side of the waist, elbow out
const floor = (at, end, name, limit) => { let a = null, v = null; for (let s = 0; s < end; s += 1 / 60) { const P = at(s), w = {}; for (const k of FEET) { assert.ok(off(P, k) > -2.5, [name, s.toFixed(2), k, 'under the floor', off(P, k).toFixed(1)].join(' '));
    if (a) { w[k] = P['an' + k].map((q, i) => q - a['an' + k][i]); assert.ok(P.spin || Math.hypot(w[k][0], w[k][2]) < 0.35 || Math.max(off(P, k), off(a, k)) > 0.4, [name, s.toFixed(2), k, 'slides', Math.hypot(w[k][0], w[k][2]).toFixed(2)].join(' ')); assert.ok(P.spin || Math.abs(P['pitch' + k] - a['pitch' + k]) < 0.09 && Math.abs(P['turn' + k] - a['turn' + k]) < 0.09, [name, s.toFixed(2), k, 'the toes snap'].join(' ')); if (v) assert.ok(dist(w[k], v[k]) < limit, [name, s.toFixed(2), k, 'jumps', dist(w[k], v[k]).toFixed(1)].join(' ')); } }
  assert.ok(Math.min(off(P, 'L'), off(P, 'R')) < 4, [name, s.toFixed(2), 'both feet in the air'].join(' ')); a = P; if (a && w.L) v = w; } };

test('CJ-1: standing, the feet take little steps: off the floor when they move, never the two at once', () => {
  people((b, name) => { floor(s => S.idleAt(s, 0, 0, b), 24, name, 4); const rest = S.idleAt(0, 0, 0, b), n = { L: 0, R: 0 }, was = { L: false, R: false };
    for (let s = 0; s < 48; s += 0.05) for (const k of FEET) { const far = away(S.idleAt(s, 0, 0, b), k, rest) > 16 * b.legs; if (far && !was[k]) n[k]++; was[k] = far; }
    assert.ok(n.L >= 2 && n.R >= 2, name + ': times each foot left its place ' + JSON.stringify(n)); });
});
test('CJ-2: the girl puts a hand on the hip and the other foot opens, toes out', () => {
  people((b, name) => { for (const s of [4, 5.5, 7, 15]) { const P = S.idleAt(s, 0, 0, b), rest = S.idleAt(0, 0, 0, b); assert.ok(mine(P, 'R', b), name + ' hand at ' + s); assert.ok((rest.anL[0] - P.anL[0]) / b.legs > 40, name + ' foot at ' + s); assert.ok(-P.turnL > 0.35, name + ' toes at ' + s + ': ' + P.turnL.toFixed(2)); } }, 'girl');
});
test('CJ-3: the boy never has only one hand on the waist, anywhere, and never crosses his legs standing', () => {
  people((b, name) => { for (const [n, at, end] of [['standing', s => S.idleAt(s, 0, 0, b), 24], ['runway', s => S.poseAt(s, 0, 0, b), S.END + 24], ...Array.from({ length: S.MOVES }, (_, k) => ['move ' + (k + 1), s => S.danceAt(s, k, 0, b), 4])]) { let one = 0;
    for (let s = 0; s < end; s += 0.02) { const P = at(s); one = !P.spin && mine(P, 'L', b) !== mine(P, 'R', b) && P['hand' + (mine(P, 'L', b) ? 'L' : 'R')].kind === 'hip' ? one + 0.02 : 0; assert.ok(one < 0.3, [name, n, s.toFixed(2), 'one hand on the waist'].join(' ')); if (n === 'standing') assert.ok(P.anR[0] - P.anL[0] > 80 * b.hip, [name, s.toFixed(2), 'legs together'].join(' ')); } }
    let both = 0; for (let s = 0; s < 24; s += 0.1) { const P = S.idleAt(s, 0, 0, b); if (mine(P, 'L', b) && mine(P, 'R', b) && P.handL.kind === 'hip' && P.handR.kind === 'hip') both += 0.1; } assert.ok(both > 3, name + ': two hands on the waist ' + both.toFixed(1) + ' s'); }, 'boy');
});
test('CJ-4: the boy crosses his arms: each hand on the other arm, whatever his size, and the way there goes over the belly', () => {
  people((b, name) => { const u = 87 * b.chest; let crossed = 0;
    for (let s = 0; s < 24; s += 0.02) { const P = S.idleAt(s, 0, 0, b), is = FEET.every(k => sgn(k) * (P['tip' + k][0] - P.neck[0]) < -0.5 * u);
      for (const k of FEET) if (Math.abs(P['wr' + k][0] - P.neck[0]) < 0.6 * u) assert.ok(P['tip' + k][1] < P.hips[1] - 10 * b.trunk, [name, s.toFixed(2), k, 'the hand goes in front of the hips'].join(' '));
      if (!is) continue; crossed += 0.02; if (s < 5 || s > 8) continue;
      for (const k of FEET) { const o = k === 'L' ? 'R' : 'L', far = -sgn(k) * (P['tip' + k][0] - P.neck[0]), arm = sgn(o) * (P['el' + o][0] - P.neck[0]), tilt = Math.atan2(P['wr' + k][1] - P['el' + k][1], Math.abs(P['wr' + k][0] - P['el' + k][0])) * DEG; assert.ok(far > arm - 75 * b.hand && far < arm + 40, [name, k, 'hand', far.toFixed(0), 'other elbow', arm.toFixed(0)].join(' ')); assert.ok(Math.abs(tilt) < 22, name + ' ' + k + ' forearm ' + tilt.toFixed(0));
        assert.ok(P['wr' + k][1] > P.neck[1] + 60 * b.trunk && P['wr' + k][1] < P.waist[1] + 40 * b.trunk, name + ' ' + k + ' height'); } }
    assert.ok(crossed > 5, name + ': arms crossed for ' + crossed.toFixed(1) + ' s'); }, 'boy');
});
test('CJ-5: touched at any moment she turns without a jump, one foot always on the floor', () => {
  people((b, name) => { for (let from = 1; from < 25; from += 0.4) { const at = s => S.idleAt(from + s, 0, 0, b, s - 0.65); floor(at, S.TURN + 1.4, name + ' touched at ' + from.toFixed(1), 6); } });
});
test('CJ-6: at the end of the runway: she opens one foot, hand on the hip; he stands firm with his arms crossed; feet back before the turn', () => {
  people((b, name, who) => { floor(s => S.poseAt(S.ARRIVE - 0.1 + s, 0, 0, b), S.SPIN_AT + S.TURN + 6, name + ' runway', 5); const P = S.poseAt(S.ARRIVE + 0.95, 0, 0, b), rest = S.poseAt(S.ARRIVE + S.SPIN_AT, 0, 0, b); assert.ok((rest.anL[0] - P.anL[0]) / b.legs > 24, name + ' foot');
    if (who === 'girl') assert.ok(mine(P, 'R', b), name + ' hand'); else for (const k of FEET) assert.ok(sgn(k) * (P['tip' + k][0] - P.neck[0]) < -0.5 * 87 * b.chest, name + ' arms ' + k);
    const T = S.poseAt(S.ARRIVE + S.SPIN_AT + 0.02, 0, 0, b); for (const k of FEET) assert.ok(away(T, k, S.idleAt(0, 0, 0, b)) < 3, name + ' foot ' + k + ' away in the turn'); });
});
test('CJ-7: in the photo she has a hand on the hip and a foot open; he has two hands on the waist and his feet apart', () => {
  people((b, name, who) => { const P = S.photo(b, 0), rest = S.idleAt(0, 0, 0, b); assert.ok((rest.anL[0] - P.anL[0]) / b.legs > 24, name + ' foot'); assert.ok(mine(P, 'R', b) && mine(P, 'L', b) === (who === 'boy'), name + ' hands'); });
});
test('CJ-8: touched at any moment he waves too, and his arms get there without a jump', () => {
  const wave = u => { const e = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); }; return e(u / 0.75) * (1 - e((u - 1.9) / 0.75)); };
  people((b, name) => { for (let from = 0; from < 24; from += 0.5) { const P = S.idleAt(from + 1.3, 0, 1, b); assert.ok(P.elL[1] - P.wrL[1] > 60 * b.arms && P.handL.kind === 'palm', name + ' touched at ' + from + ': no wave'); assert.ok(!mine(P, 'R', b) || !b.boy, name + ' touched at ' + from + ': one hand on the waist');
    let a = null, v = null; for (let u = 0; u < 3; u += 1 / 60) { const Q = S.idleAt(from + u, 0, wave(u), b), w = {}; for (const k of ['wrL', 'wrR', 'elL', 'elR']) if (a) { w[k] = Q[k].map((q, i) => q - a[k][i]); if (v) assert.ok(dist(w[k], v[k]) < 9, [name, from, u.toFixed(2), k, dist(w[k], v[k]).toFixed(1)].join(' ')); } if (a) v = w; a = Q; } } });
});
test('CJ-7 and CJ-9: the photo taken on the runway has the pose of the photo; two quick touches at the end of the turn do not start another one', { timeout: 120000 }, async () => {
  const { open } = require('./apoio/pagina.js');
  await open({ enter: false }, async pg => { const got = await pg.evaluate(async () => {
    const L = PaintedLook, S = PaintedStage, box = document.createElement('canvas'), out = {}; box.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:500px;z-index:9'; document.body.appendChild(box);
    const until = f => new Promise(ok => { const go = () => f() ? ok() : requestAnimationFrame(go); go(); }), look = L.wear(L.fresh({ who: 'boy', age: 'kid' }), L.shown('set', { who: 'boy' })[0]);
    const show = S.start(box, { look, mode: 'show' }); await until(() => show.ready); const real = PaintedRig.pose, seen = []; PaintedRig.pose = (t, w, s, o) => { seen.push(o); return real(t, w, s, o); };
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; for (const at of [S.ARRIVE + 1, S.ARRIVE + 4, S.END + 6]) { seen.length = 0; show.paint(c.getContext('2d'), 540, 960, { at, clean: true, front: true, posed: true }); const o = seen.pop(); (out.photo = out.photo || []).push([o.hip || 0, o.hipL || 0, o.foldL || 0, o.foldR || 0].join()); } PaintedRig.pose = real; show.stop();
    const idle = S.start(box, { look, mode: 'idle' }); await until(() => idle.ready && idle.spin() === 0); const more = idle.time(); await until(() => idle.time() > more + 0.5);
    out.again = 'never in time'; for (let i = 0; i < 4 && out.again === 'never in time'; i++) { let from = 0; await until(() => { if (idle.spin() > 0) return true; if (idle.time() > from) { idle.touch(); from = idle.time() + 0.9; } return false; });
      await until(() => idle.spin() > 1); await until(() => idle.spin() === 0); const end = idle.time(); let hit = null; await until(() => { const u = idle.time() - end; if (hit == null && u > 0.32) { hit = u; if (u < 0.5) { idle.touch(); idle.touch(); } } return u > 1.6 || idle.spin() > 0; }); if (hit < 0.5) out.again = idle.spin() > 0 ? 'turned again at once' : 'no'; await until(() => idle.spin() === 0); }
    idle.stop(); return out; });
    assert.deepEqual(got.photo, ['1,1,0,0', '1,1,0,0', '1,1,0,0']); assert.equal(got.again, 'no'); });
});
