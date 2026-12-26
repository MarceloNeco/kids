// The hands, the elbows and the size of hands and feet in each age. Spec: docs/specs/purpurina-personagem-pintada.md, section 18 (CB-5 to CB-7).
// Run from the repository root: node --test purpurina-nova/teste/hands.test.js      SHOW=1 prints the values
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), { open } = require('./apoio/pagina.js');
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn(R.body(who, id), who + ' ' + id, id); };
const kind = (P, k) => (P['hand' + k] || {}).kind;

test('CB-5: each pose has its hand, and it only changes while it is thin', () => {
  people((b, name) => {
    const is = (P, l, r, what) => { assert.equal(kind(P, 'L'), l, name + ' ' + what + ' L'); assert.equal(kind(P, 'R'), r, name + ' ' + what + ' R'); };
    for (let s = 0; s < 1.7; s += 0.1) is(S.idleAt(s, 0, 0, b), '', '', 'standing'); is(S.idleAt(5.5, 0, 0, b), '', 'hip', 'hand on the hip');
    for (const [k, l, r] of [[2, 'clap', 'clap'], [3, 'palm', 'hip']]) for (let s = 0; s < 2.2; s += 0.05) is(S.danceAt(s, k, 0, b), l, r, 'move ' + (k + 1));
    for (const k of [0, 1, 4]) { const n = { fist: 0, palm: 0 }; for (let s = 0; s < 2.08; s += 0.02) { const P = S.danceAt(s, k, 0, b), h = P.handL; is(P, h.kind, h.kind, 'both hands alike, move ' + (k + 1)); assert.ok(h.kind in n, name + ' move ' + (k + 1) + ': ' + h.kind); if (h.wide > 0.99 && h.long > 0.99) n[h.kind]++; }
      assert.ok(n.fist > 25 && n.palm > 25, name + ' move ' + (k + 1) + ': closed and open take turns ' + JSON.stringify(n)); }
    let waved = 0;
    for (const [n, at, end] of [['runway', s => S.poseAt(s, 5, 0, b), S.END], ['standing', s => S.idleAt(s, 5, 0, b), 24], ['party', s => S.danceAt(s, s / S.HOLD, 0, b), S.HOLD * 5]]) { let was = null;
      for (let s = 0; s < end; s += 1 / 60) { const P = at(s); for (const k of ['L', 'R']) { const h = P['hand' + k], w = was && was['hand' + k], up = P['wr' + k][1] < P['el' + k][1] - 20, where = [name, n, k, s.toFixed(2)].join(' ');
        if (up) assert.ok(h.kind && h.kind !== 'hip', where + ': a raised arm with the hanging hand'); if (h.kind === 'palm' && n === 'standing') waved++; if (P.spin) assert.ok(h.kind === '' && h.wide === 1, where + ': turning');
        if (w) { assert.ok(Math.abs(h.wide - w.wide) < 0.2, where + ': jump ' + w.wide.toFixed(2) + ' ' + h.wide.toFixed(2)); assert.ok(h.kind === 'fist' || w.kind === 'fist' || Math.abs(h.long - w.long) < 0.2, where + ': the fingers jump');
          if (w.kind !== h.kind) { const p = [w, h].find(q => q.kind === 'palm'); if (p && (w.kind === 'fist' || h.kind === 'fist')) assert.ok(p.long < 0.86 || Math.max(w.wide, h.wide) < 0.62, where + ': closed with long fingers ' + p.long.toFixed(2)); else assert.ok(Math.max(w.wide, h.wide) < 0.62, where + ': changed while wide ' + h.wide.toFixed(2)); } } } was = P; } }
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
      for (const [what, P, k] of [['palm', S.danceAt(0.3, 1, 0, b), 'L'], ['palm', S.danceAt(0.3, 1, 0, b), 'R'], ['palm', S.danceAt(0.82, 0, 0, b), 'R'], ['fist', S.danceAt(0.3, 0, 0, b), 'L'], ['clap', S.danceAt(0.3, 2, 0, b), 'L'], ['hip', S.idleAt(5.5, 0, 0, b), 'R']]) {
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
  for (const o of all) { assert.equal(o.gap, 0, o.n + ': hole at the wrist'); assert.ok(o.thin > 0.16, o.n + ': thin wrist ' + o.thin.toFixed(2)); if (/palm/.test(o.n)) assert.ok(o.thumb > 1.2, o.n + ': thumb outside ' + o.thumb.toFixed(2)); assert.ok(o.corner < 55, o.n + ': pointed elbow ' + o.corner.toFixed(0)); }
});
