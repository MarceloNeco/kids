// The hands, the elbows and the size of hands and feet in each age. Spec: docs/specs/purpurina-personagem-pintada.md, section 18 (CB-5 to CB-7).
// Run from the repository root: node --test purpurina-nova/teste/hands.test.js      SHOW=1 prints the values
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), { open } = require('./apoio/pagina.js');
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn(R.body(who, id), who + ' ' + id, id); };
const HAND = ['palm', 'fist'];   // one hand: open and closed are the two ends of the same 10 pictures
const kind = (P, k) => (P['hand' + k] || {}).kind;

test('CB-5: each pose has its hand, and it only changes while it is thin', () => {
  people((b, name) => {
    const is = (P, l, r, what) => { assert.equal(kind(P, 'L'), l, name + ' ' + what + ' L'); assert.equal(kind(P, 'R'), r, name + ' ' + what + ' R'); };
    for (let s = 0; s < 1.7; s += 0.1) is(S.idleAt(s, 0, 0, b), '', '', 'standing'); is(S.idleAt(5.5, 0, 0, b), b.boy ? 'hip' : '', 'hip', b.boy ? 'arms crossed' : 'hand on the hip');
    for (const [k, l, r] of b.boy ? [[2, 'clap', 'clap']] : [[2, 'clap', 'clap'], [3, 'palm', 'hip']]) for (let s = 0; s < 2.2; s += 0.05) is(S.danceAt(s, k, 0, b), l, r, 'move ' + (k + 1));
    for (const k of [0, 1, 4]) { const n = { fist: 0, palm: 0 }; for (let s = 0; s < 2.08; s += 0.02) { const P = S.danceAt(s, k, 0, b), h = P.handL; is(P, h.kind, h.kind, 'both hands alike, move ' + (k + 1)); assert.ok(h.kind in n, name + ' move ' + (k + 1) + ': ' + h.kind); if (h.wide > 0.99 && (h.grip < 0.05 || h.grip > 0.95)) n[h.kind]++; }
      assert.ok(n.fist > 25 && n.palm > 25, name + ' move ' + (k + 1) + ': closed and open take turns ' + JSON.stringify(n)); }
    let waved = 0;
    for (const [n, at, end] of [['runway', s => S.poseAt(s, 5, 0, b), S.END], ['standing', s => S.idleAt(s, 5, 0, b), 24], ['party', s => S.danceAt(s, s / S.HOLD, 0, b), S.HOLD * 5]]) { let was = null;
      for (let s = 0; s < end; s += 1 / 60) { const P = at(s); for (const k of ['L', 'R']) { const h = P['hand' + k], w = was && was['hand' + k], up = P['wr' + k][1] < P['el' + k][1] - 20, where = [name, n, k, s.toFixed(2)].join(' ');
        if (up) assert.ok(h.kind && h.kind !== 'hip', where + ': a raised arm with the hanging hand'); if (h.kind === 'palm' && n === 'standing') waved++; if (P.spin) assert.ok(h.kind === '' && h.wide === 1, where + ': turning');
        if (w) { assert.ok(Math.abs(h.wide - w.wide) < 0.2, where + ': jump ' + w.wide.toFixed(2) + ' ' + h.wide.toFixed(2)); assert.ok(h.kind !== w.kind || Math.abs(h.long - w.long) < 0.2, where + ': the fingers jump');
          if (w.kind !== h.kind && !(HAND.includes(w.kind) && HAND.includes(h.kind))) assert.ok(Math.max(w.wide, h.wide) < 0.62, where + ': changed while wide ' + h.wide.toFixed(2)); } } was = P; } }
    assert.ok(waved > 30, name + ': the wave shows the palm');
  });
});

test('CB-6: hands, arms and feet have the size of the age', () => {
  const len = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  people((b, name, age) => { const P = S.idleAt(1, 0, 0, b), hand = len(P.tipL, P.wrL), fore = len(P.wrL, P.elL), arm = fore + len(P.elL, P.shL), leg = 448 * b.legs, w = (b.hand || b.limb) / (hand / 114);
    if (process.env.SHOW) console.log(name, 'hand/forearm', (hand / fore).toFixed(2), 'hand width', w.toFixed(2), 'foot/leg', (b.foot / b.legs).toFixed(2), 'arm/leg', (arm / leg).toFixed(2));
    assert.ok(hand / fore >= 0.68 && hand / fore <= 0.8, name + ' hand/forearm ' + (hand / fore).toFixed(2)); assert.ok(w > 0.95 && w < 1.06, name + ' the hand is not fat: ' + w.toFixed(2));
    assert.ok(b.foot / b.legs >= 0.78 && b.foot / b.legs <= 1.001, name + ' foot/leg ' + (b.foot / b.legs).toFixed(2)); assert.ok(arm / leg > 0.6 && arm / leg < 0.78, name + ' arm/leg ' + (arm / leg).toFixed(2)); });
  const size = k => L.AGES.map(a => R.body('girl', a.id)[k]); for (const k of ['hand', 'foot']) { const v = size(k); assert.ok(v.every((x, i) => !i || x > v[i - 1]), k + ' grows with the age: ' + v); }
});

test('CB-7: the thumb is on the inner side, the wrist has no gap and the elbow is round', { timeout: 120000 }, async () => {
  let all; await open({ enter: false }, async pg => { all = await pg.evaluate(async () => {
    const L = PaintedLook, S = PaintedStage, cv = document.createElement('canvas'), rig = PaintedRig.create(cv), c = document.createElement('canvas'), g2 = c.getContext('2d', { willReadFrequently: true }), out = []; c.width = 960; c.height = 1280;
    for (const { id: age } of L.AGES) for (const who of ['girl', 'boy']) for (const top of who === 'girl' ? ['plain', 'hoodie', 'stars'] : ['football', 'suit', 'dino', 'hero']) {
      const g = await S.girl(L.clean({ ...L.fresh({ who, age }), top, hair: who === 'girl' ? 'bun' : 'short' })), m = rig.model(g.pieces, false), b = g.body, only = { armL: m.armL, armR: m.armR }; for (const k of PaintedRig.HANDS || []) for (const d of 'LR') only[k + d] = m[k + d];
      for (const [what, P, k] of [['palm', S.danceAt(0.45, 1, 0, b), 'L'], ['palm', S.danceAt(0.45, 1, 0, b), 'R'], ['palm', S.danceAt(0.97, 0, 0, b), 'R'], ['fist', S.danceAt(0.42, 0, 0, b), 'L'], ['clap', S.danceAt(0.3, 2, 0, b), 'L'], ['hip', S.idleAt(b.boy ? 16 : 5.5, 0, 0, b), 'R']]) {
        const one = {}; for (const n in only) if (n.endsWith(k)) one[n] = only[n]; rig.clear(960, 1280); rig.draw(one, P, { x: 120, y: 0, s: 1, w: 960 }); g2.clearRect(0, 0, 960, 1280); g2.drawImage(cv, 0, 0);
        const d = g2.getImageData(0, 0, 960, 1280).data, on = (x, y) => d[(Math.round(y) * 960 + Math.round(x + 120)) * 4 + 3] > 128, q = n => PaintedRig.project(P[n + k]);
        // widths across the limb, to each side. in = towards the body
        const [e, w, t, s] = ['el', 'wr', 'tip', 'sh'].map(q), dir = (a, z) => { const l = Math.hypot(z[0] - a[0], z[1] - a[1]); return [(z[0] - a[0]) / l, (z[1] - a[1]) / l, l]; }, f = dir(e, w), h = dir(w, t), reach = (p, x, y, far) => { let n = 0; while (n < (far || 90) && on(p[0] + x * n, p[1] + y * n)) n++; return n; };
        const last = (p, x, y) => { let n = 0; for (let i = 0; i < 60; i++) if (on(p[0] + x * i, p[1] + y * i)) n = i; return n; };
        const inner = (k === 'L' ? 1 : -1), side = v => { const x = -v[1], y = v[0]; return x * inner > 0 ? [x, y] : [-x, -y]; };
        let gap = 0, thin = 1e9; for (let a = -16; a <= 14; a += 2) { const z = a < 0 ? f : h, p = [w[0] + z[0] * a, w[1] + z[1] * a], n = side(z), o = reach(p, n[0], n[1]) + reach(p, -n[0], -n[1]); if (!on(...p)) gap++; thin = Math.min(thin, o); }
        let thumb = 0; if (what === 'palm') { const n = side(h); for (let u = 0.3; u <= 0.7; u += 0.05) { const p = [w[0] + h[0] * h[2] * u, w[1] + h[1] * h[2] * u]; thumb += last(p, n[0], n[1]) - last(p, -n[0], -n[1]); } }
        // round elbow: the outline around the joint, on the outer side, never turns sharply (bare arms: a sleeve has edges of its own)
        const u = dir(e, s), o = Math.atan2(-(f[1] + u[1]), -(f[0] + u[0])), line = []; for (let a = -60; a <= 60; a += 2) { const x = Math.cos(o + a * Math.PI / 180), y = Math.sin(o + a * Math.PI / 180), n = reach(e, x, y); line.push([x * n, y * n]); }
        let corner = 0; if (/plain|football/.test(top)) for (let i = 7; i < line.length - 7; i++) { const p = dir(line[i - 7], line[i]), n = dir(line[i], line[i + 7]); corner = Math.max(corner, Math.acos(Math.min(1, p[0] * n[0] + p[1] * n[1])) * 180 / Math.PI); }
        out.push({ n: [age, who, top, what, k].join(' '), gap, thin: thin / h[2], thumb: thumb / h[2], corner });
      } }
    return out; }); });
  if (process.env.SHOW) for (const o of all) console.log(o.n, 'gap', o.gap, 'thin', o.thin.toFixed(2), 'thumb', o.thumb.toFixed(2), 'corner', o.corner.toFixed(0));
  for (const o of all) { assert.equal(o.gap, 0, o.n + ': hole at the wrist'); assert.ok(o.thin > 0.16, o.n + ': thin wrist ' + o.thin.toFixed(2)); if (/palm/.test(o.n)) assert.ok(o.thumb > 1.05, o.n + ': thumb outside ' + o.thumb.toFixed(2)); assert.ok(o.corner < 55, o.n + ': pointed elbow ' + o.corner.toFixed(0)); }
});

test('CB-8: the hand closes little by little, picture by picture', { timeout: 60000 }, async () => {
  assert.equal(R.GRIPS, 10); const most = 2 / 9 + 0.01;
  people((b, name) => { for (const k of [0, 1, 4]) { let from = null, took = []; for (let s = 0; s < 6; s += 1 / 240) { const g = S.danceAt(s, k, 0, b).handL.grip; if (g < 0.03) from = s; else if (g > 0.97 && from != null) { took.push(s - from); from = null; } } assert.ok(took.length > 3 && Math.min(...took) >= 0.24, name + ' move ' + (k + 1) + ' closes in ' + Math.min(...took).toFixed(2)); }
    const plan = S.order(true); for (const [n, at, end] of [['old moves', s => S.danceAt(s, s / S.HOLD, 0, b), S.HOLD * 11], ['party', s => S.danceAt(s, s / S.HOLD, 0, b, plan), S.HOLD * 21]]) { let was = null; for (let s = 0; s < end; s += 1.2 / 60) { const P = at(s); for (const k of ['L', 'R']) { const h = P['hand' + k], w = was && was['hand' + k]; if (w && HAND.includes(h.kind) && HAND.includes(w.kind)) assert.ok(Math.abs(h.grip - w.grip) <= most, [name, n, k, s.toFixed(2), w.grip.toFixed(2), h.grip.toFixed(2)].join(' ')); } was = P; } } });
  // the pictures: each one is close to the one before it
  await open({ enter: false }, async pg => { const d = await pg.evaluate(async () => { const g = await PaintedStage.girl(PaintedLook.fresh({ who: 'girl', age: 'kid' })), of = i => { const c = g.pieces.hands['grip' + i + 'L'].draw(); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; }, o = []; let a = of(0); for (let i = 1; i < 10; i++) { const b = of(i); let n = 0, all = 0; for (let q = 3; q < a.length; q += 4) { const x = a[q] > 128, y = b[q] > 128; if (x || y) all++; if (x !== y) n++; } o.push(n / all); a = b; } return o; });
    if (process.env.SHOW) console.log(d.map(v => v.toFixed(2)).join(' ')); assert.ok(d.every(v => v > 0.002 && v < 0.2), 'steps ' + d.map(v => v.toFixed(2))); });
});

test('CB-9: a real clap: slow open, fast close, palm against palm', { timeout: 60000 }, async () => {
  const beat = S.BEAT, x = (P, n) => P[n][0] - P.neck[0];
  people((b, name) => { const at = s => S.danceAt(s, 2, 0, b), P = at(4 * beat + 0.01), tall = Math.abs(P.tipL[1] - P.wrL[1]);
    for (const k of ['L', 'R']) assert.ok(Math.abs(P['tip' + k][0] - P['wr' + k][0]) < 0.14 * tall, name + ' the hand stands up ' + k); const wide = P.wrR[0] - P.wrL[0], tips = P.tipR[0] - P.tipL[0]; assert.ok(wide < 34 * b.hand && Math.abs(wide - tips) < 20, name + ' palm to palm ' + wide.toFixed(0) + ' ' + tips.toFixed(0));
    const gap = s => { const Q = at(s); return x(Q, 'wrR') - x(Q, 'wrL'); }, dt = 1 / 240; let open = 0, shut = 0, when = 0, stay = 0; for (let s = 3 * beat; s < 4 * beat + 0.12; s += dt) { const v = (gap(s + dt) - gap(s)) / dt; if (v > open) open = v; if (-v > shut) { shut = -v; when = 4 * beat - s; } if (Math.abs(v) < 40 && gap(s) < wide + 3) stay += dt; assert.ok(gap(s) > wide - 3, name + ' the hands go through each other'); }
    assert.ok(shut >= 1.5 * open, name + ' closes faster than it opens ' + shut.toFixed(0) + ' ' + open.toFixed(0)); assert.ok(when > -0.01 && when < 0.08, name + ' the fastest is right before the clap ' + when.toFixed(3)); assert.ok(stay >= 0.03, name + ' together for an instant ' + stay.toFixed(3)); });
  await open({ enter: false }, async pg => { const l = await pg.evaluate(async () => { const L = PaintedLook, S = PaintedStage, cv = document.createElement('canvas'), rig = PaintedRig.create(cv), c = document.createElement('canvas'), g2 = c.getContext('2d', { willReadFrequently: true }), out = []; c.width = 960; c.height = 1280;
    for (const { id: age } of L.AGES) for (const who of ['girl', 'boy']) { const g = await S.girl(L.fresh({ who, age })), m = rig.model(g.pieces, false), P = S.danceAt(4 * S.BEAT + 0.01, 2, 0, g.body); rig.clear(960, 1280); rig.draw({ armL: m.armL, armR: m.armR, clapL: m.clapL, clapR: m.clapR }, P, { x: 120, y: 0, s: 1, w: 960 }); g2.clearRect(0, 0, 960, 1280); g2.drawImage(cv, 0, 0);
      const d = g2.getImageData(0, 0, 960, 1280).data, p = n => PaintedRig.project(P[n]), [a, b, t] = [p('wrL'), p('wrR'), p('tipL')]; let rows = 0, shut = 0; for (let y = Math.round(t[1]) + 6; y < a[1]; y++) { let first = null, end = 0, on = 0; for (let X = Math.round(a[0]) - 30; X <= b[0] + 30; X++) if (d[(y * 960 + X + 120) * 4 + 3] > 128) { on++; if (first == null) first = X; end = X; } if (!on) continue; rows++; if (end - first + 1 - on < 2) shut++; }   // no light between the two hands
      out.push([age, who, shut / rows]); } return out; });
    if (process.env.SHOW) console.log(JSON.stringify(l)); for (const [age, who, v] of l) assert.ok(v >= 0.75, age + ' ' + who + ': the hands touch only in ' + (100 * v).toFixed(0) + '%'); });
});

test('CB-10: in the captured dances, and from any move to the next, the hand never blinks', () => {
  people((b, name) => { const one = h => HAND.includes(h.kind), plans = [['slow', S.order('slow'), 22], ['fast', S.order(true), 42], ...Array.from({ length: S.MOVES - 14 }, (_, i) => ['move ' + (15 + i), () => 14 + i, 1.8])];
    for (const [n, order, turns] of plans) { const plan = S.planOf(order), was = {}, seen = {}; for (let s = 0; s < S.HOLD * turns; s += 1.2 / 60) { const P = S.danceAt(s, s / S.HOLD, 0, b, plan); for (const k of ['L', 'R']) { const h = P['hand' + k], w = was[k], at = [name, n, k, 'turn', (s / S.HOLD).toFixed(2)].join(' '); if (w) {
      assert.ok(Math.abs(h.wide - w.wide) < 0.2, at + ' wide ' + w.wide.toFixed(2) + ' ' + h.wide.toFixed(2)); if (one(h) && one(w)) assert.ok(Math.abs(h.grip - w.grip) <= 2 / 9 + 0.01, at + ' grip ' + w.grip.toFixed(2) + ' ' + h.grip.toFixed(2));
      if (one(h) !== one(w) || !one(h) && h.kind !== w.kind) { assert.ok(Math.max(h.wide, w.wide) < 0.62, at + ' changed while wide'); const o = seen[k], kind = one(h) ? 'raised' : h.kind;
        assert.ok(!o || o.before !== kind || s - o.since > 0.2 || o.wide < 0.62, at + ' blinks: another hand came and went in ' + (s - (o || {}).since).toFixed(2));   // a hand on its way (hanging, raised, on the head) is not a blink; one that comes, opens to the eyes and goes back is
        seen[k] = { before: one(w) ? 'raised' : w.kind, since: s, wide: 0 }; } }
      if (seen[k]) seen[k].wide = Math.max(seen[k].wide, h.wide);
      if (P['wr' + k][1] < P['el' + k][1] - 20) assert.ok(h.kind, at + ': a raised arm with the hanging hand'); was[k] = h; } } } });
});
