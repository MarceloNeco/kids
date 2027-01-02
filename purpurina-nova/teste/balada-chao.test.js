// At the party the foot that holds her stays on the floor and the head keeps its shape. Spec: docs/specs/purpurina-personagem-pintada.md, section 26 (RN-103 to RN-109, CP-1 to CP-7).
// Run from the repository root: node --test purpurina-nova/teste/balada-chao.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio } = require('./apoio/pagina.js');
const still = () => { window.requestAnimationFrame = () => 0; };
const noFull = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); };
const loaded = pg => pg.waitForFunction(() => window.PaintedStage && window.PaintedLook && window.PurpurinaDances && window.PaintedRig, null, { polling: 100 });
const party = async pg => { await studio(pg); await pg.click('#btBalada'); await pg.waitForSelector('#balada.ativa'); await ready(pg, '#partyStage'); };
const HOLDS = [12, 16, 18, 19, 20, 21, 23, 24, 25], PARTLY = [11, 14, 15, 17, 22], SLIDE = 13;

// every move alone, two turns of it, 60 frames a second, outside the changes: how fast the foot that holds her goes aside on the screen, with the walk and without it
const FEET = async () => {
  const L = PaintedLook, S = PaintedStage, R = PaintedRig, g = await S.girl(L.clean(L.fresh({}))), B = g.body, out = [], floor = 1088 - 16 * B.legs - 4;
  for (let k = 0; k < S.MOVES; k++) {
    const plan = S.planOf(() => k), rows = [];
    for (let q = 0; q < 2; q++) for (let u = 0.01; u < 0.8; u += 1 / (60 * S.HOLD)) { const tt = 40 + q + u, P = S.danceAt(tt * S.HOLD, tt, 0, B, plan), sh = P.shift || 0; rows.push([R.project(P.anL)[0], P.anL[1], R.project(P.anR)[0], P.anR[1], P.jump || 0, sh, tt]); }
    const mean = walk => { let sum = 0, n = 0; for (let i = 1; i < rows.length; i++) { const p = rows[i - 1], c = rows[i]; if (c[6] - p[6] > 0.01) continue; const on = [[0, 1], [2, 3]].filter(([, y]) => c[y] > floor && p[y] > floor && c[4] < 2 && p[4] < 2); if (!on.length) continue; sum += Math.min(...on.map(([x]) => Math.abs(c[x] - p[x] + (walk ? c[5] - p[5] : 0)))); n++; } return n ? sum / n * 60 : 0; };
    out.push({ k, now: mean(true), was: mean(false), most: Math.max(...rows.map(r => Math.abs(r[5]))), legs: B.legs });
  }
  return out;
};

test('CP-1 and CP-3: in the moves that turn and in the captured ones the foot that holds her hardly slides; in the plain moves nobody walks', { timeout: 240000 }, async () => {
  await open({ enter: false, init: still }, async pg => { await loaded(pg); const r = await pg.evaluate(FEET), bad = [];
    for (const m of r) {
      if (m.k < 11) { if (m.most) bad.push('move ' + m.k + ' walks ' + m.most.toFixed(1)); continue; }
      const is = m.now.toFixed(0) + ' (was ' + m.was.toFixed(0) + ')';
      if (HOLDS.includes(m.k) && (m.now > 110 || m.now > 0.5 * m.was)) bad.push('move ' + m.k + ' slides ' + is);
      if (PARTLY.includes(m.k) && m.now > 0.7 * m.was) bad.push('move ' + m.k + ' slides ' + is);
      if (m.k === SLIDE && m.now > m.was * 1.02 + 1) bad.push('move ' + m.k + ' slides more ' + is);
    }
    assert.deepEqual(bad, []); });
});

test('CP-2: she never walks further than her room, and the walk never jumps, not even when the move changes', { timeout: 240000 }, async () => {
  await open({ enter: false, init: still }, async pg => { await loaded(pg);
    const bad = await pg.evaluate(async () => { const L = PaintedLook, S = PaintedStage, bad = [], walked = new Set();
      for (const o of [{}, { age: 'little' }, { who: 'boy', age: 'grown' }]) { const g = await S.girl(L.clean({ ...L.fresh(o), ...o })), B = g.body, plan = S.planOf(n => (n * 7 + 11) % S.MOVES); let was = null;
        for (let tt = 3; tt < 30; tt += 1 / (60 * S.HOLD)) { const P = S.danceAt(tt * S.HOLD, tt, 0, B, plan), sh = P.shift || 0; if (Math.abs(sh) > 200 * B.legs + 0.5) bad.push('far ' + sh.toFixed(0) + ' at ' + tt.toFixed(2)); if (was != null && Math.abs(sh - was) > 45) bad.push('jump ' + (sh - was).toFixed(0) + ' at ' + tt.toFixed(3)); if (Math.abs(sh) > 30) walked.add(o.age || 'kid'); was = sh; } }
      if (walked.size < 3) bad.push('walked only ' + [...walked].join()); return bad.slice(0, 12); });
    assert.deepEqual(bad, []); });
});

test('CP-4: the three go aside together; where the stage is narrow the friends come closer and nobody leaves it', { timeout: 120000 }, async () => {
  await open({ init: noFull, store: { 'purpurinaNova.atual': L.clean(L.fresh({})) } }, async pg => { await party(pg);
    // the moves that walk need the pictures of the back and the walks made (RN-110). Only the move of this moment is asked for: a move asked for ahead of its time is chosen for good, without them
    await pg.waitForFunction(() => { const st = PaintedStage.of(document.querySelector('#partyStage')), l = st.people(st.time()); return l.length === 3 && l.every(p => p.g.warm) && PaintedStage.warm(0); }, null, { polling: 100, timeout: 60000 });
    const r = await pg.evaluate(() => { const S = PaintedStage, c = document.querySelector('#partyStage'), st = S.of(c); st.held = true;
      const look = (w, h) => { c.width = w; c.height = h; const U = 1280 * w / h, plain = Math.min(300, U * 0.345); let most = 0, apart = 0, moments = 0, edge = 1e9, far = 0, near = 1e9, least = 1, whole = 1;
        for (let tt = 0.3; tt < 40; tt += 0.21) { const l = st.people(tt * S.HOLD, tt), d = l.map(g => g.walk || 0); if (!(l[2].P.neon >= 1)) continue; moments++; most = Math.max(most, ...d.map(Math.abs)); if (Math.abs(d[2]) > 25 && !(Math.sign(d[0]) === Math.sign(d[2]) && Math.sign(d[1]) === Math.sign(d[2]))) apart++;
          for (const g of l) edge = Math.min(edge, g.x, U - g.x); for (const i of [0, 1, 2]) { const full = l[i].P.shift * l[i].s; if (Math.abs(full) > 10) { if (i < 2) least = Math.min(least, d[i] / full); else whole = Math.min(whole, d[i] / full); } if (i < 2) { const from = Math.abs(l[i].x - d[i] - U / 2); far = Math.max(far, from); near = Math.min(near, from); } } }
        return { U, plain, most, apart, moments, edge, far, near, least, whole }; };
      return { wide: look(780, 760), narrow: look(400, 760) }; });
    assert.ok(r.wide.U >= 1024 && r.narrow.U <= 700, 'the two stages of the test: ' + JSON.stringify(r));
    for (const k of ['wide', 'narrow']) { const q = r[k], is = k + ' ' + JSON.stringify(q);
      assert.ok(q.moments > 20, 'moves that walk were seen: ' + is);
      assert.ok(q.most > 40, 'they leave their places: ' + is);
      assert.equal(q.apart, 0, 'the three go to the same side: ' + is);
      assert.ok(q.whole > 0.999, 'the one in the middle walks the whole way: ' + is);
      assert.ok(q.edge >= 70 - 0.5, 'nobody comes near the border of the stage: ' + is); }
    assert.ok(Math.abs(r.wide.far - 300) < 0.5 && Math.abs(r.wide.near - 300) < 0.5 && r.wide.least > 0.999, 'on the wide stage the friends stay where they were and walk the whole way: ' + JSON.stringify(r.wide));
    assert.ok(r.narrow.far < r.narrow.plain - 20 && r.narrow.near >= 150 - 0.5 && r.narrow.least >= 0.65 - 0.01, 'on the narrow stage the friends come closer and walk most of the way: ' + JSON.stringify(r.narrow)); });
});

test('CP-5: in a dance the head never turns more than 18 degrees, and it still turns', { timeout: 240000 }, async () => {
  await open({ enter: false, init: still }, async pg => { await loaded(pg);
    const r = await pg.evaluate(async () => { const L = PaintedLook, S = PaintedStage, g = await S.girl(L.clean(L.fresh({}))), out = [];
      for (let k = 0; k < S.MOVES; k++) { const plan = S.planOf(() => k); let most = 0, step = 0, was = null; for (let tt = 40.01; tt < 41.8; tt += 1 / (30 * S.HOLD)) { const P = S.danceAt(tt * S.HOLD, tt, 0, g.body, plan), a = (P.angle ? P.angle.head : 0) * 180 / Math.PI; most = Math.max(most, Math.abs(a)); if (was != null && tt % 1 < 0.8 && tt % 1 > 0.05) step = Math.max(step, Math.abs(a - was)); was = a; } out.push({ k, most, step }); }
      return out; });
    assert.deepEqual(r.filter(m => m.most > 18.05).map(m => 'move ' + m.k + ' ' + m.most.toFixed(1)), []);
    assert.ok(Math.max(...r.map(m => m.most)) > 14, 'some move still turns the head: ' + Math.max(...r.map(m => m.most)).toFixed(1)); });
});

test('CP-6: with hair that hangs behind, the hair of the head beside the neck follows the head alone; the neck bends as before', { timeout: 60000 }, async () => {
  await open({ enter: false, init: still }, async pg => { await loaded(pg);
    const r = await pg.evaluate(() => { const R = PaintedRig, arm = { L: 432, R: 432 }, at = (x, y, long) => R.weights('body', x, y, { long, armpit: arm }); return { hair: at(470, 276, true), other: at(250, 276, true), neck: at(360, 290, true), plain: at(470, 276, false), neckPlain: at(360, 290, false), low: at(470, 300, true), lowPlain: at(470, 300, false) }; });
    const near = (a, b) => Math.abs((a || 0) - (b || 0)) < 1e-6;
    assert.ok(near(r.hair.head, 1) && near(r.other.head, 1), 'beside the neck: ' + JSON.stringify([r.hair, r.other]));
    assert.ok(r.plain.head < 0.9 && r.plain.chest > 0.1, 'without hair that hangs, as before: ' + JSON.stringify(r.plain));
    assert.ok(near(r.neck.head, r.neckPlain.head) && r.neck.chest > 0.5, 'the neck: ' + JSON.stringify(r.neck));
    assert.ok(near(r.low.head, r.lowPlain.head), 'below the seam, as before: ' + JSON.stringify(r.low)); });
});

test('CP-7: with the chest turned more than the head, no light line crosses the long hair at the shoulder', { timeout: 120000 }, async () => {
  await open({ enter: false, ctx: { viewport: { width: 900, height: 900 } }, init: still }, async pg => { await loaded(pg);
    const r = await pg.evaluate(async () => { const L = PaintedLook, S = PaintedStage, g = await S.girl(L.clean({ ...L.fresh({}), hair: 'loose' })); await S.backs(g);
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true }), out = [];
      for (const [k, u] of [[24, 0.44], [23, 0.24], [11, 0.14], [24, 0.14], [13, 0.64]]) { const P = S.danceAt((k + u) * S.HOLD, k + u, 0, g.body); for (const q of [0.3, 0]) { x.clearRect(0, 0, 720, 1280); S.show(x, { g }, q ? { ...P, clock: (P.clock || 0) + q } : P); }
        const X0 = 100, Y0 = 200, w = 520, h = 300, d = x.getImageData(X0, Y0, w, h).data, lum = (i, j) => { const p = (j * w + i) * 4; return d[p + 3] < 200 ? -1 : d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11; }, hair = (i, j) => { const p = (j * w + i) * 4; return d[p + 3] > 200 && d[p] > d[p + 2] + 18 && d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11 < 150; };
        let longest = 0; for (let j = 5; j < h - 5; j++) { let run = 0; for (let i = 0; i < w; i++) { let on = false; for (const dj of [-1, 0, 1]) { const l = lum(i, j + dj); if (l > 0 && hair(i, j + dj - 4) && hair(i, j + dj + 4) && l > lum(i, j + dj - 4) + 34 && l > lum(i, j + dj + 4) + 34) on = true; } run = on ? run + 1 : 0; longest = Math.max(longest, run); } }
        out.push({ k, u, longest }); }
      return out; });
    assert.deepEqual(r.filter(m => m.longest > 20).map(m => 'move ' + m.k + ' at ' + m.u + ': a light line of ' + m.longest), []); });
});

test('CP-8: the walks are made a few poses a frame, ahead of the moves; once made, the first frame of a move costs as little as any other', () => {
  // a fresh copy of the stage: nothing made yet
  require('../painted-rig.js'); require('../dances.js'); const R = globalThis.PaintedRig, file = require.resolve('../painted-stage.js'); delete require.cache[file]; const T = require(file);
  const pose = R.pose, follow = R.follow; let n = 0; R.pose = function () { n++; return pose.apply(this, arguments); }; R.follow = function () { n++; return follow.apply(this, arguments); };
  try {
    assert.equal(T.warm(0), false, 'nothing is made before the first frame');
    let frames = 0, most = 0, done = false; while (!done && frames < 2000) { n = 0; done = T.warm(); most = Math.max(most, n); frames++; }
    assert.ok(done, 'the walks are never all made');
    assert.ok(most <= 16, most + ' poses of the walks in one frame');
    assert.ok(frames <= 600, frames + ' frames to make the walks (10 s at 60 frames a second)');
    n = 0; T.warm(); assert.equal(n, 0, 'once made, a frame makes no pose of a walk');
    const b = R.body('girl', L.AGES[2].id), boy = R.body('boy', L.AGES[0].id);
    for (let k = 11; k < T.MOVES; k++) for (const body of [b, boy]) { n = 0; T.danceAt(100, 40.5, 0, body, T.planOf(() => k)); assert.ok(n <= 4, 'move ' + k + ': ' + n + ' poses in its first frame'); }
  } finally { R.pose = pose; R.follow = follow; }
});

const WARM = () => { const st = PaintedStage.of(document.querySelector('#partyStage')), l = st.people(st.time()); return l.length === 3 && l.every(p => p.g.warm) && PaintedStage.warm(0); };
test('CP-9: grown-ups and teenagers, with longer legs, do not leave a narrow stage either', { timeout: 120000 }, async () => {
  for (const o of [{ age: 'grown' }, { who: 'boy', age: 'teen' }]) await open({ init: noFull, store: { 'purpurinaNova.atual': L.clean({ ...L.fresh(o), ...o }) } }, async pg => { await party(pg); await pg.waitForFunction(WARM, null, { polling: 100, timeout: 60000 });
    const r = await pg.evaluate(() => { const S = PaintedStage, c = document.querySelector('#partyStage'), st = S.of(c), out = []; st.held = true;
      for (const [w, h] of [[360, 780], [390, 844], [320, 568], [400, 760], [780, 760]]) { c.width = w; c.height = h; const U = 1280 * w / h; let edge = 1e9, moments = 0; for (let tt = 0.3; tt < 60; tt += 0.17) { const l = st.people(tt * S.HOLD, tt); if (!(l[2].P.neon >= 1)) continue; moments++; for (const g of l) edge = Math.min(edge, g.x, U - g.x); } out.push({ w, h, edge, moments, legs: now(st) }); }
      function now(st) { return Math.max(...st.people(st.time()).map(g => g.g.body.legs)); } return out; });
    for (const q of r) { assert.ok(q.moments > 20 && q.legs > 1.05, JSON.stringify(q)); assert.ok(q.edge >= 70 - 0.5, JSON.stringify(o) + ' nobody comes near the border: ' + JSON.stringify(q)); } });
});

test('CP-10: the light of the shoes stays where the shoes went by, and nothing of it jumps when a selfie begins in the middle of a walk', { timeout: 120000 }, async () => {
  await open({ init: noFull, store: { 'purpurinaNova.atual': L.clean({ ...L.fresh({}), phone: 'flip' }) } }, async pg => { await party(pg); await pg.waitForFunction(WARM, null, { polling: 100, timeout: 60000 });
    const r = await pg.evaluate(() => { const S = PaintedStage, c = document.querySelector('#partyStage'), st = S.of(c); st.held = true; const out = { off: [], jumps: [], walked: 0, selfies: 0 }, W = 390, H = 640, can = document.createElement('canvas'); can.width = W; can.height = H;
      // the trail of each shoe of the one in the middle, as it is drawn: the longest line of each shoe; the first point is the shoe now, the others where it was, 0.035 s apart
      const x = can.getContext('2d'); let line = null, lines = []; const mv = x.moveTo.bind(x), ln = x.lineTo.bind(x), sk = x.stroke.bind(x); x.moveTo = (a, b) => { line = [[a, b]]; mv(a, b); }; x.lineTo = (a, b) => { if (line) line.push([a, b]); ln(a, b); }; x.stroke = () => { if (line && line.length === 9 && x.globalCompositeOperation === 'lighter') lines.push(line); line = null; sk(); };
      const trails = (at, tt) => { lines = []; st.paint(x, W, H, { at, turn: tt }); return lines.slice(); };
      for (let tt = 5.2; tt < 40 && out.walked < 12; tt += 0.37) { const at = tt * S.HOLD, me = st.people(at, tt), ago = d => st.people(at - d, tt - d / S.HOLD); const d = 8 * 0.035, was = ago(d); if (!(me[2].P.neon >= 1 && was[2].P.neon >= 1) || tt % 1 < 0.2 || tt % 1 > 0.8 || Math.abs((me[2].P.shift || 0) - (was[2].P.shift || 0)) < 40) continue; const a = trails(at, tt), b = trails(at - d, tt - d / S.HOLD); if (a.length !== b.length || a.length < 2) continue; out.walked++;
        for (let i = 0; i < a.length; i++) { const e = Math.hypot(a[i][8][0] - b[i][0][0], a[i][8][1] - b[i][0][1]); if (e > 14) out.off.push(tt.toFixed(2) + ' line ' + i + ': ' + e.toFixed(0)); } }
      for (const n of [2]) for (let tt = 5.3; tt < 40; tt += 0.61) { const before = st.people(st.time(), tt)[2].P; if (!(Math.abs(before.shift) > 60)) continue; st.selfie(true, true, n); const t0 = st.time(); let was = null; out.selfies++; for (let u = 0; u < 1.6; u += 1 / 60) { const l = st.people(t0 + u, tt); for (const i of [0, 1, 2]) { const P = l[i].P; if (!(P.neon > 0.02)) continue; const sh = P.shift; if (sh == null) { out.jumps.push(n + ' ' + tt.toFixed(1) + ' who ' + i + ': the walk is lost at ' + u.toFixed(2)); break; } if (was && was[i] != null && Math.abs(sh - was[i]) > 45) out.jumps.push(n + ' ' + tt.toFixed(1) + ' who ' + i + ': ' + (sh - was[i]).toFixed(0)); } was = l.map(g => g.P.shift); } break; }
      return out; });
    if (process.env.SHOW) console.log(JSON.stringify(r)); assert.ok(r.walked >= 5 && r.selfies >= 1, JSON.stringify(r)); assert.deepEqual(r.off.slice(0, 6), []); assert.deepEqual(r.jumps.slice(0, 6), []); });
});

test('CP-11: no move that walks comes before all the walks are made; the plain moves go on meanwhile', { timeout: 120000 }, async () => {
  await open({ enter: false }, async pg => { await loaded(pg);
    const r = await pg.evaluate(async () => { const S = PaintedStage, L = PaintedLook, wait = t => new Promise(f => setTimeout(f, t)), cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:60px;height:100px'; document.body.append(cv); const s = S.start(cv, { mode: 'dance', look: L.fresh({}), friends: [L.fresh({ who: 'boy' }), L.fresh({})], song: () => 130 });
      // the pictures of the back come long before the walks (16 poses a frame): in that moment the plan is asked for turns far ahead, which nobody asked for yet
      const ready = () => s.ready && s.people(s.time()).every(p => p.g.warm); for (let i = 0; i < 4000 && !ready(); i++) await wait(10); const warm = ready(), made = S.warm(0), turned = (a, b) => { let n = 0; for (let tt = a; tt < b; tt += 0.25) if (s.people(tt * S.HOLD, tt)[2].P.neon > 0.5) n++; return n; };
      const before = turned(1003, 1020); while (!S.warm(1e6)); return { warm, made, before, after: turned(2003, 2033) }; });
    assert.ok(r.warm && !r.made, 'the pictures are there and the walks are not: ' + JSON.stringify(r)); assert.equal(r.before, 0, 'a move that walks came too early'); assert.ok(r.after > 20, 'and then they come: ' + r.after); });
});
