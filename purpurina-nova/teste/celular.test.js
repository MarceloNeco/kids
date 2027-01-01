// The phone: the lists, the look and the hand that holds it. Spec: docs/specs/purpurina-celular.md (CA-1 to CA-6, CA-15, CA-16).
// Run from the repository root: node --test purpurina-nova/teste/celular.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), game = path.resolve(__dirname, '..');
let T = null; try { T = require('../phone.js'); } catch (e) { /* the first test says it */ }
const { open, ready, MEASURE } = require('./apoio/pagina.js');
const FIELDS = ['phone', 'phoneColor', 'phoneCase', 'caseColor', 'wall', 'ring', 'stickers'], MINE = { phone: 'flip', phoneColor: 'mint', phoneCase: 'bunny', caseColor: 'yellow', wall: 'sea', ring: 'box', stickers: 'a0zdhh' };
const only = e => Object.fromEntries(FIELDS.map(k => [k, e[k]]));
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn({ ...R.body(who, id), phone: true }, R.body(who, id), who + ' ' + id, who); };
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

test('CA-1: the lists, with names of their own in the three languages and no brand', () => {
  assert.ok(T, 'phone.js'); assert.deepEqual([T.MODELS, T.COLORS, T.CASES, T.STICKERS, T.WALLS, T.RINGS].map(l => l.length), [10, 10, 10, 16, 10, 10]);
  for (const l of [T.MODELS, T.COLORS, T.CASES, T.STICKERS, T.WALLS, T.RINGS]) { assert.equal(new Set(l.map(x => x.id)).size, l.length); for (const k of [0, 1, 2]) assert.equal(new Set(l.map(x => x.name[k])).size, l.length); for (const x of l) { assert.equal(x.name.length, 3, x.id); for (const n of x.name) { assert.ok(n && n.length <= 30, n); assert.doesNotMatch(n + ' ' + x.id, /iphone|apple|galaxy (s|z)|samsung|motorola|nokia|xiaomi|redmi|android|google|razr|blackberry|sony|whatsapp/i); } } }
  assert.ok(T.MODELS.some(m => m.antenna && m.fold) && T.MODELS.some(m => m.antenna && !m.fold) && T.MODELS.some(m => m.fold === 'side') && T.MODELS.some(m => m.fold === 'slide') && T.MODELS.filter(m => m.keys).length >= 4 && T.MODELS.filter(m => !m.keys).length >= 5);
});
test('CA-2: what comes from the device or from another phone is cleaned; the text of the stickers goes and comes back', () => {
  assert.equal(L.fresh().phone, 'none'); assert.equal(L.clean({ top: 'plain' }).phone, 'none'); assert.deepEqual(only(L.clean({ ...L.fresh(), ...MINE })), MINE);
  for (const x of [{ phone: '<b>' }, { phone: 'constructor', phoneColor: '__proto__' }, { phone: 'flip', phoneCase: 5, wall: null, ring: {} }]) { const e = L.clean({ ...L.fresh(), ...x }); assert.ok(e.phone === 'none' || T.MODELS.some(m => m.id === e.phone)); assert.deepEqual(L.clean(e), e); for (const [k, l] of [['phoneColor', T.COLORS], ['caseColor', T.COLORS], ['wall', T.WALLS], ['ring', T.RINGS]]) assert.ok(l.some(y => y.id === e[k]), k); }
  for (const bad of ['zz', 'a0', 'A00', '<b>', 5, null, 'a00'.repeat(9), 'a0-']) assert.equal(L.clean({ ...L.fresh(), stickers: bad }).stickers, '', String(bad));
  assert.equal(T.write(T.read('a0zdhhpz0')), 'a0zdhhpz0'); assert.equal(T.write(Array.from({ length: 12 }, () => ({ n: 0, x: 0.5, y: 2 }))).length, 24); assert.ok('a00'.repeat(8).length <= 24, 'fits in the message to the TV');
  for (const bad of [[null], [{}], [5], [{ n: 0, x: 0.5, y: 0.5 }]]) assert.equal(L.clean({ ...L.fresh(), stickers: bad }).stickers, '', 'only text comes from outside');
  assert.ok(!L.same(L.clean({ ...L.fresh(), ...MINE }), L.clean({ ...L.fresh(), ...MINE, stickers: '' })));
  const V = require('../sala.js').validar({ t: 'visual', id: 'a1', e: L.clean({ ...L.fresh(), ...MINE, stickers: 'a0z'.repeat(8) }) }); assert.deepEqual(only(L.clean(V.e)), { ...MINE, stickers: 'a0z'.repeat(8) }, 'CA-14: whole in the message to the TV');
});
test('CA-3: the phone is hers: sets, surprise, girl or boy and challenges leave it as it is; starting over takes it off the hand and keeps how it looks', () => {
  const e = L.clean({ ...L.fresh(), ...MINE }); for (const s of L.SETS) assert.deepEqual(only(L.clean(L.wear(e, s))), MINE, s.id); for (let i = 0; i < 40; i++) assert.deepEqual(only(L.random(e)), MINE); assert.deepEqual(only(L.turn(e, 'boy')), MINE); for (const c of L.CHALLENGES) assert.deepEqual(only(L.start(c, e)), MINE, c.id);
  assert.deepEqual(only(L.fresh(e)), { ...MINE, phone: 'none' });
});
test('CA-16: without a phone every pose is, number by number, the one from before', () => {
  const h = require('crypto').createHash('sha256'), put = P => { for (const k of Object.keys(P).sort()) { const v = P[k]; if (Array.isArray(v) && typeof v[0] === 'number') h.update(k + v.map(x => (Math.round(x * 100) / 100 + 0).toFixed(2)).join()); else if (k.startsWith('hand')) h.update(k + v.kind); } };
  for (const who of ['girl', 'boy']) for (const { id } of L.AGES) { const b = R.body(who, id); for (let s = 0; s < 26; s += 0.31) { put(S.idleAt(s, 4, 0, b)); put(S.poseAt(s, 4, 0, b)); put(S.danceAt(s, s / S.HOLD, 4, b)); } for (let k = 0; k < S.MOVES; k++) for (let s = 0; s < 4; s += 0.37) put(S.danceAt(s, k, 0, b)); put(S.photo(b, 3)); }
  assert.equal(h.digest('hex').slice(0, 24), '67115fa54f2920ee2c46c84b');   // taken from version 0.25.1
});
test('CA-5: the arm of the phone glides, and she lowers it now and then; the other arm and the legs do what they did', () => {
  people((b, was, name, who) => {
    for (const [n, at, end, limit] of [['standing', (s, x) => S.idleAt(s, 4, 0, x), 48, 9], ['runway', (s, x) => S.poseAt(s, 4, 0, x), S.END + 24, 9], ['party', (s, x) => S.danceAt(s, s / S.HOLD, 4, x), S.HOLD * S.MOVES, 0]]) { let a = null, v = null, a0 = null, v0 = null, low = 0, high = 0, top = 0, top0 = 0;
      for (let s = 0; s < end; s += 1 / 60) { const P = at(s, b), Q = at(s, was), w = {}, w0 = {}; for (const k of ['elL', 'wrL', 'tipL']) if (a) { w[k] = P[k].map((q, i) => q - a[k][i]); w0[k] = Q[k].map((q, i) => q - a0[k][i]); if (v) { const j = dist(w[k], v[k]); top = Math.max(top, j); const j0 = dist(w0[k], v0[k]); top0 = Math.max(top0, j0); if (limit) assert.ok(j < Math.max(limit, j0 + 1), [name, n, k, s.toFixed(2), j.toFixed(1)].join(' ')); } }
        if (a) { v = w; v0 = w0; } a = P; a0 = Q; for (const k of ['anL', 'anR', 'knL', 'knR', 'hips', 'neck']) assert.ok(dist(P[k], Q[k]) < 0.01, [name, n, s.toFixed(2), k].join(' ')); if (n !== 'party' && who === 'girl') assert.ok(dist(P.wrR, Q.wrR) < 0.01, name + ' ' + n + ' other hand ' + s.toFixed(2));
        if (P.wrL[1] > P.waist[1]) low += 1 / 60; else if (P.wrL[1] < P.neck[1] + 0.65 * (P.waist[1] - P.neck[1])) high += 1 / 60; }
      if (n === 'standing') assert.ok(low > 4 && high > 20, name + ' low ' + low.toFixed(1) + ' high ' + high.toFixed(1)); if (n === 'party') assert.ok(top <= Math.max(top0, 9) + 0.5, name + ' party ' + top.toFixed(1) + ' was ' + top0.toFixed(1)); } });
});
// not the runway: since 0.33.0 he carries no phone there (RN-26), every pose is the one of the boy without a phone (CA-64), and that one is watched by CJ-3 of stance.test.js
test('CA-6: dancing with the phone: no clap, no hand of the phone on the head; the boy never has one hand on the waist', () => {
  const sgn = k => k === 'L' ? -1 : 1, waist = (P, k, b) => { const out = sgn(k) * (P['wr' + k][0] - P.neck[0]) / (87 * b.chest), y = (P['wr' + k][1] - P.waist[1]) / (P.hips[1] - P.waist[1]), elbow = sgn(k) * (P['el' + k][0] - P['sh' + k][0]) / dist(P['el' + k], P['sh' + k]); return out > 0.4 && y > -0.6 && y < 0.8 && elbow > 0.5; };
  people((b, was, name, who) => { for (let k = 0; k < S.MOVES; k++) for (let s = 0; s < 4; s += 0.03) { const P = S.danceAt(s, k, 0, b); if (S.danceAt(s, k, 0, was).handL.kind === 'clap') assert.ok(dist(P.tipL, P.tipR) > 40, [name, 'move', k + 1, s.toFixed(2), 'the hands meet'].join(' ')); assert.ok(P.handL.kind !== 'clap' && P.handR.kind !== 'clap', name + ' clap ' + (k + 1)); }
    if (who === 'boy') for (const [n, at, end] of [['standing', s => S.idleAt(s, 0, 0, b), 24], ['photo', () => S.photo(b, 0), 0.02], ...Array.from({ length: S.MOVES }, (_, k) => ['move ' + (k + 1), s => S.danceAt(s, k, 0, b), 4])]) for (let s = 0; s < end; s += 0.05) { const P = at(s); assert.ok(P.spin || !(waist(P, 'R', b) && P.handR.kind === 'hip'), [name, n, s.toFixed(2), 'one hand on the waist'].join(' ')); } });
});
test('CA-4 and CA-5: every model, front and back, open and closed, inside its measure; the wallpaper moves; in the hand it touches her and has the right size', { timeout: 180000 }, async () => {
  await open({}, async pg => {
    const bad = await pg.evaluate(async () => { const T = PurpurinaPhone, bad = [], art = await PaintedStage.picture('painted/phone-stickers'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 260; c.height = 260;
      const shot = (s, o) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 260, 260); g.translate(55, 65); T.draw(g, s, { art, ...o }); return g.getImageData(0, 0, 260, 260).data; };
      for (const m of T.MODELS) for (const k of ['none', 'bunny', 'dino']) for (const turn of [0, 1]) for (const open of m.fold ? [0, 0.4, 0.8, 1] : [1]) { const s = { phone: m.id, phoneColor: 'pink', phoneCase: k, caseColor: 'lilac', wall: 'bolt', ring: 'purpurina', stickers: 'a00pzz' }, d = shot(s, { turn, open, t: 1 }), [x, y, w, h] = T.bounds(s, open, turn), up = T.above(s); let out = 0, inside = 0;
        for (let Y = 0; Y < 260; Y++) for (let X = 0; X < 260; X++) if (d[(Y * 260 + X) * 4 + 3] > 40) { const a = X - 55, b = Y - 65; if (a < x - 14 || a > x + w + 14 || b < y - up - 6 || b > y + h + 5) out++; else if (a > x + 2 && a < x + w - 2 && b > y + 2 && b < y + h - 2) inside++; }
        if (out) bad.push([m.id, k, turn, open, 'outside', out].join(' ')); if (open !== 0.4 && inside < (w - 4) * (h - 4) * 0.9) bad.push([m.id, k, turn, open, 'holes', Math.round(inside / w / h * 100)].join(' ')); }
      for (const w of T.WALLS) { const s = { phone: 'smooth', phoneColor: 'pink', phoneCase: 'none', caseColor: 'lilac', wall: w.id, ring: 'purpurina', stickers: '' }, a = shot(s, { t: 1 }), b = shot(s, { t: 1.5 }); let n = 0, l = new Set(); for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++; l.add(a[i] >> 4 << 8 | a[i + 1] >> 4 << 4 | a[i + 2] >> 4); } if (n < 150) bad.push(w.id + ' stands still ' + n); if (l.size < 20) bad.push(w.id + ' is plain ' + l.size); }
      return bad; });
    assert.deepEqual(bad, []);
    const hand = await pg.evaluate(async src => { const measure = eval('(' + src + ')'), L = PaintedLook, S = PaintedStage, out = [], px = c => { const d = document.createElement('canvas'); d.width = 360; d.height = 640; const g = d.getContext('2d'); g.drawImage(c, 0, 0, 360, 640); return g.getImageData(0, 0, 360, 640).data; };
      for (const who of ['girl', 'boy']) for (const { id: age } of L.AGES) for (const phone of ['smooth', 'maxi', 'brick', 'mini']) { const e = c => L.clean({ ...L.fresh({ who, age }), phone, phoneColor: c }), a = await S.still(e('red'), 720, 1280, { alone: true, pose: 'stand' }), b = await S.still(e('mint'), 720, 1280, { alone: true, pose: 'stand' }), p = px(a), q = px(b); let y0 = 1e9, y1 = 0, x0 = 1e9, x1 = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) > 60) { const y = Math.floor(i / 1440), x = i / 4 % 360; y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
        const bare = await S.still(L.clean({ ...L.fresh({ who, age }), hair: who === 'boy' ? 'buzz' : 'bun' }), 720, 1280, { alone: true, pose: 'stand' }), m = measure(bare), high = (m.bottom - m.top) / 2, w = measure(a); out.push([who, age, phone, w.figures, +(Math.hypot(y1 - y0, 0) / high).toFixed(3), y1 - y0]); }
      return out; }, MEASURE.toString());
    for (const [who, age, phone, figures, part] of hand) { const n = [who, age, phone, figures, part].join(' '); assert.equal(figures, 1, 'loose in the air: ' + n); assert.ok(part > 0.05 && part < 0.24, 'size: ' + n); }
  });
});
test('CA-15: every file of the phone is kept for no internet, and is light', () => {
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"')); for (const f of ['phone.js', 'phone-screen.js', 'painted/phone-stickers.webp']) { assert.ok(list.includes(f), f); assert.ok(fs.statSync(path.join(game, f)).size < 110 * 1024, f); }
});
