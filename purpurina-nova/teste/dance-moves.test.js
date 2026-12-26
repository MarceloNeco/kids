// The new moves of the party, the shuffle and its light, and the speed of the song. Spec: docs/specs/purpurina-personagem-pintada.md, section 19.
// Run from the repository root: node --test purpurina-nova/teste/dance-moves.test.js      SHOW=1 prints the values
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), { open, studio } = require('./apoio/pagina.js');
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn(R.body(who, id), who + ' ' + id); }, sub = (a, b) => a.map((v, i) => v - b[i]), len = v => Math.hypot(...v), DEG = 180 / Math.PI;
const [RUN, KICK, WIDE, LOW, OPEN, HEAD, SLIDE, SIDE, CROSS] = [5, 6, 7, 8, 9, 10, 11, 12, 13], SIDES = [['L', -1], ['R', 1]], up = (P, k) => P.floor - P['an' + k][1];
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.reduce((s, v, i) => s + v * b[i], 0) / len(a) / len(b)))) * DEG, knee = (P, k) => angle(sub(P['kn' + k], P['hip' + k]), sub(P['an' + k], P['kn' + k]));
const frames = (m, b) => Array.from({ length: m === CROSS ? 680 : 210 }, (_, i) => S.danceAt(i * 0.02, m, 0, b));   // 8 beats, and 26 for the long shuffle
const tilt = P => Math.atan2(P.neck[0] - P.hips[0], P.hips[1] - P.neck[1]) * DEG;   // the trunk, + = to the right of the picture
const at = (b, beat) => S.danceAt(beat * S.BEAT, CROSS, 0, b);

test('CI-1: each new move does what its name says, to both sides, in every body', () => {
  assert.equal(S.MOVES, 14);
  people((b, name) => { const g = b.legs, v = {}, all = {}; for (let m = RUN; m <= CROSS; m++) all[m] = frames(m, b); const most = (m, f) => Math.max(...all[m].map(f)), least = (m, f) => Math.min(...all[m].map(f)), is = (k, a, c) => { assert.ok(v[k] >= a && v[k] <= (c || 1e9), name + ' ' + k + ' ' + v[k].toFixed(1)); };
    for (const [k, sd] of SIDES) { const out = P => sd * (P['an' + k][0] - P.hips[0]);
      v['run' + k] = most(RUN, P => up(P, k)) / g; v['back' + k] = -least(RUN, P => P['an' + k][2]) / g; v['kick' + k] = most(KICK, out) / g; v['low' + k] = most(LOW, P => knee(P, k)); v['open' + k] = most(OPEN, P => up(P, k)) / g;
      v['spread' + k] = most(OPEN, P => sd * (P['wr' + k][0] - P['sh' + k][0])) / b.arms; v['closed' + k] = least(OPEN, P => sd * (P['wr' + k][0] - P.neck[0])) / b.chest; v['head' + k] = most(HEAD, P => P.neck[1] - P['wr' + k][1]); v['rest' + k] = most(HEAD, P => P['wr' + k][1] - P.waist[1]);
      v['slide' + k] = most(SLIDE, P => up(P, k)) / g; v['far' + k] = (most(SLIDE, P => P['an' + k][2]) - least(SLIDE, P => P['an' + k][2])) / g; v['side' + k] = most(SIDE, out) / g; }
    v.wide = least(WIDE, P => P.anR[0] - P.anL[0]) / g; v.rock = most(WIDE, P => P.hips[0]) - least(WIDE, P => P.hips[0]); v.down = (most(LOW, P => P.hips[1]) - least(LOW, P => P.hips[1])) / g; v.travel = most(SIDE, P => P.hips[0]) - least(SIDE, P => P.hips[0]);
    for (const m of [SLIDE, CROSS]) { const a = all[m].map(P => P.angle.hips * DEG); v['right' + m] = Math.max(...a); v['left' + m] = -Math.min(...a); } v.jump = most(CROSS, P => P.jump || 0);
    // the long shuffle, step by step: 12 beats, then the same to the other side (k = the foot in front, sd = the side of the picture)
    for (const [t, sd, k, o] of [[0, 1, 'L', 'R'], [12, -1, 'R', 'L']]) { const n = name + ' beat ', P = q => at(b, t + q), x = (p, k) => p['an' + k][0];
      for (const [q, d, f, g] of [[0, sd, k, o], [1, -sd, o, k], [2, sd, k, o], [3, -sd, o, k]]) { const p = P(q), m = n + (t + q) + ' heel: '; assert.ok(d * p.angle.hips * DEG > 50, m + 'turned'); assert.ok(d * (x(p, f) - x(p, g)) > 185 * b.legs, m + 'long step, the leg near you in front'); assert.ok(p['pitch' + f] < -0.5, m + 'toe up'); assert.ok(-d * tilt(p) > 9, m + 'the trunk goes back ' + tilt(p).toFixed(0)); assert.ok(p['wr' + g][1] < p['el' + g][1] - 40 && p['wr' + f][1] > p['el' + f][1], m + 'one arm in front of the chest, the other one back'); assert.ok(Math.abs(p.angle.head) < 0.5 * Math.abs(p.angle.hips), m + 'still looking at you'); }
      for (const [q, f] of [[4, k], [5, o], [6, k], [7, o]]) { const p = P(q), l = x(p, 'L') - x(p, 'R'); assert.ok(l > 40 * b.legs && p['an' + f][2] > p['an' + (f === 'L' ? 'R' : 'L')][2] + 60 * b.legs, n + (t + q) + ': the legs make an X ' + l.toFixed(0)); } { const p = P(4.5); assert.ok(p.jump > 20 && x(p, 'R') - x(p, 'L') > 150 * b.legs, n + (t + 4.5) + ': a small jump opens them'); }
      for (const [q, f, w] of [[5.5, k, o], [6.5, o, k]]) { const p = P(q); assert.ok(up(p, f) > 50 * b.legs && Math.abs(x(p, f) - x(p, w)) > 80 * b.legs, n + (t + q) + ': one foot goes up and out before it crosses ' + up(p, f).toFixed(0) + ' ' + Math.abs(x(p, f) - x(p, w)).toFixed(0)); }
      for (const [q, f] of [[0.5, o], [1.5, k], [2.5, o]]) { const p = P(q); assert.ok(up(p, f) > 80 * b.legs && Math.abs(p.angle.hips * DEG) < 20, n + (t + q) + ': the knee passes in the middle'); }
      { const p = P(8); assert.ok(up(p, o) > 170 * b.legs && Math.abs(p.angle.hips * DEG) < 30, n + (t + 8) + ': knee high, facing you'); } { const p = P(9); assert.ok(up(p, o) > 180 * b.legs && -sd * (x(p, o) - x(p, k)) > 210 * b.legs && knee(p, o) < 35 && sd * tilt(p) > 13, n + (t + 9) + ': long kick ' + knee(p, o).toFixed(0)); }
      if (!t) { { const p = P(10); assert.ok(up(p, o) < 12 && -sd * (x(p, o) - x(p, k)) > 140 * b.legs, n + (t + 10) + ': it lands in front'); } { const p = P(10.5); assert.ok(up(p, k) > 100 * b.legs && knee(p, k) > 60, n + (t + 10.5) + ': the other foot folds behind'); } } }
    { const p = at(b, 23); assert.ok(p.jump > 100 && Math.max(p.wrL[1], p.wrR[1]) < p.neck[1] - 60, name + ': the second round ends in a jump with the arms up'); }
    if (process.env.SHOW) console.log(name, Object.entries(v).map(([k, x]) => k + ' ' + x.toFixed(0)).join('  '));
    for (const k of ['L', 'R']) { is('run' + k, 120); is('back' + k, 60); is('kick' + k, 190); is('low' + k, 55); is('open' + k, 80); is('spread' + k, 200); is('closed' + k, -30, 80); is('head' + k, 20); is('rest' + k, 60); is('slide' + k, 140); is('far' + k, 200); is('side' + k, 170); }
    is('wide', 240); is('rock', 90); is('down', 70); is('travel', 110); is('right11', 45); is('left11', 45); is('right13', 50); is('left13', 50); is('jump', 120, 200); });
});

test('CI-1b: at the party the long shuffle always goes from its first heel to its last jump, whenever it starts', () => {
  const b = R.body('girl', 'kid'), order = S.order(true); for (const [first, late] of [[0, 0], [1, 3.3], [2, 41.7]]) { const plan = n => { assert.ok(n >= 0, 'asks for a move before the first one'); return n < first ? n : order(n - first); }, see = (beat, n) => S.danceAt(late + beat * S.BEAT, first + n + beat * S.BEAT / S.HOLD, 0, b, plan);
    for (const n of [0, 6]) { const p = see(0.01, n), q = see(23, n); assert.ok(p.angle.hips * DEG > 50 && p.pitchL < -0.5, [first, n, 'starts with the heel'].join(' ')); assert.ok(q.jump > 100, [first, n, 'ends in the jump', q.jump].join(' ')); } }
});

test('CI-2: one foot on the floor out of the jump, none under it, nothing bends the wrong way', () => {
  people((b, name) => { for (let m = 0; m < S.MOVES; m++) for (const P of frames(m, b)) { const n = name + ' move ' + (m + 1), a = up(P, 'L'), c = up(P, 'R'), trunk = Math.atan2(P.neck[0] - P.hips[0], P.hips[1] - P.neck[1]) * DEG;
    assert.ok(P.jump > 0 || Math.min(a, c) < 3, n + ': both feet in the air'); assert.ok(a > -1 && c > -1, n + ': under the floor'); assert.ok(Math.abs(trunk) < (m < SLIDE ? 6.2 : 21), n + ' trunk ' + trunk.toFixed(1)); assert.ok(Math.abs(P.headRoll * DEG) < 12, n + ' head');
    for (const [k, sd] of SIDES) { const f = P.angle ? P.angle.hips : 0, t = Math.atan2(sd * ((P['kn' + k][0] - P['hip' + k][0]) * Math.cos(f) - (P['kn' + k][2] - P['hip' + k][2]) * Math.sin(f)), Math.hypot(P['kn' + k][1] - P['hip' + k][1], (P['kn' + k][2] - P['hip' + k][2]) * Math.cos(f) + (P['kn' + k][0] - P['hip' + k][0]) * Math.sin(f))) * DEG, w = angle(sub(P['wr' + k], P['el' + k]), sub(P['tip' + k], P['wr' + k])); assert.ok(t > -24 && t < 50, n + ' thigh ' + t.toFixed(0)); assert.ok(knee(P, k) < 130, n + ' knee ' + knee(P, k).toFixed(0)); assert.ok(w < 40, n + ' wrist ' + w.toFixed(0)); }
    if (m >= RUN && m <= LOW) assert.ok(Math.max(P.wrL[1], P.wrR[1]) < P.waist[1] + 60 * b.trunk, n + ': hand under the belly'); } });
});

// a jolt = how much the way of a joint changes from one picture to the next. The shuffle at 130 is quick by nature (up to 19 in the feet and 24 in the hands of a grown-up); a snap measures 37 or more
test('CI-3: everything glides, with a slow song and with a fast one', () => {
  let most = 0; people((b, name) => { for (const fast of [false, true]) { const plan = S.order(fast), dt = (fast ? 130 : 110) * 0.52 / 60 / 60, turns = fast ? 24 : 12; let a = null, v = null;
    for (let s = 0; s < S.HOLD * turns; s += dt) { const P = S.danceAt(s, s / S.HOLD, 0, b, plan), w = {}; for (const k of ['hips', 'knL', 'knR', 'anL', 'anR', 'elL', 'elR', 'wrL', 'wrR']) { const p = P[k]; if (a) { w[k] = sub(p, a[k]); if (v) { const d = len(sub(w[k], v[k])); most = Math.max(most, d); assert.ok(d < (fast ? (/^(el|wr)/.test(k) ? 26 : 20) : 11), [name, fast, k, 'turn', (s / S.HOLD).toFixed(2), 'move', plan(Math.floor(s / S.HOLD)), d.toFixed(1)].join(' ')); } } (w.at = w.at || {})[k] = p; } if (a) v = w; a = w.at; } } });
  if (process.env.SHOW) console.log('most', most.toFixed(1));
});

test('CI-4: who is in the middle is never cut, on any screen', { timeout: 120000 }, async () => {
  let far = 0; people(b => { for (let m = 0; m < S.MOVES; m++) for (const P of frames(m, b)) for (const [k, sd] of SIDES) { far = Math.max(far, Math.abs(R.project([P['an' + k][0] + sd * 24, P['an' + k][1], P['an' + k][2]])[0] - 360)); if (m !== OPEN && m !== HEAD) far = Math.max(far, Math.abs(R.project(P['tip' + k])[0] - 360)); } });
  await Promise.all([[390, 844], [844, 390], [820, 1180], [1366, 768]].map(([width, height]) => open({ ctx: { viewport: { width, height } } }, async pg => {
    await studio(pg); await pg.click('#btBalada'); await pg.waitForFunction(() => { const s = PaintedStage.stages.find(x => x.canvas.id === 'partyStage'); return s && s.ready; }); const U = await pg.evaluate(() => { const c = document.querySelector('#partyStage').getBoundingClientRect(); return 1280 * c.width / c.height; });
    if (process.env.SHOW) console.log(width + 'x' + height, 'half ' + (U / 2).toFixed(0), 'far ' + (far * 0.84).toFixed(0)); assert.ok(far * 0.84 <= U / 2, width + 'x' + height + ': ' + (far * 0.84).toFixed(0) + ' of ' + (U / 2).toFixed(0));
  })));
});

test('CI-5 and CI-6: shuffle, light and speed follow the song', { timeout: 120000 }, async () => {
  const slow = S.order(false), fast = S.order(true), l = Array.from({ length: 66 }, (_, n) => n); assert.ok(l.every(n => slow(n) < SLIDE)); assert.ok(l.every(n => n % 3 > 1 ? fast(n) < SLIDE : fast(n) >= SLIDE)); assert.equal(new Set(l.map(fast)).size, 14, 'every move has its turn');
  for (const calm of [false, true]) await open({ enter: false, ctx: { viewport: { width: 500, height: 700 }, reducedMotion: calm ? 'reduce' : 'no-preference' } }, async pg => { const r = await pg.evaluate(async calm => {
    const L = PaintedLook, S = PaintedStage, wait = t => new Promise(f => setTimeout(f, t)), out = {}, look = L.fresh({ who: 'girl', age: 'kid' }), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 400; c.height = 560;
    const stage = async song => { const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:560px'; document.body.append(cv); const s = S.start(cv, { mode: 'dance', look, friends: [look, look], calm, song }); for (let i = 0; i < 100 && !s.ready; i++) await wait(100); return s; };
    const see = (s, at) => { s.paint(x, 400, 560, at == null ? {} : { at }); const d = x.getImageData(0, 0, 400, 60).data, f = x.getImageData(0, 380, 400, 180).data; let a = 0, w = 0; for (let i = 0; i < d.length; i += 4) a += d[i] + d[i + 1] + d[i + 2]; for (let i = 0; i < f.length; i += 4) if (f[i] > 200 && f[i + 1] < 130 && f[i + 2] > 150) w++; return { bright: a / d.length * 4 / 3, pink: w }; };
    let bpm = 128; const s = await stage(() => bpm), t = await stage(() => 110), n = await stage(() => 0); s.held = t.held = n.held = false; const a = [s.time(), t.time()]; await wait(1500); const b = [s.time(), t.time()]; out.speed = (b[0] - a[0]) / (b[1] - a[1]); t.held = n.held = true;
    const plain = see(t, calm ? null : 1).bright; for (let i = 0; i < 150 && !calm && see(s).bright > plain * 0.6; i++) await wait(200); s.held = true;   // it begins when the pictures of the back arrive
    out.fast = see(s); out.slow = see(t, calm ? null : 1); out.off = see(n, calm ? null : 1); bpm = 100; out.same = see(s); const m = performance.now(); if (!calm) { for (let i = 0; i < 40; i++) s.paint(x, 400, 560, { at: s.time() + i / 60 }); const k = performance.now(); for (let i = 0; i < 40; i++) t.paint(x, 400, 560, { at: 1 + i / 60 }); out.cost = (k - m) / (performance.now() - k); } return out; }, calm);
    if (process.env.SHOW) console.log(calm ? 'less motion' : 'motion', JSON.stringify(r));
    if (calm) { assert.ok(Math.abs(r.fast.bright - r.slow.bright) < 2, 'less motion: no dark stage'); return; }
    assert.ok(r.fast.bright < r.slow.bright * 0.8, 'the stage gets dark'); assert.ok(r.fast.pink > r.slow.pink + 150, 'the shoes light up: ' + r.fast.pink + ' ' + r.slow.pink); assert.ok(Math.abs(r.off.bright - r.slow.bright) < 2, 'no song: no shuffle'); assert.ok(Math.abs(r.same.bright - r.fast.bright) < 1, 'another song does not change the move that already began');
    assert.ok(r.speed > 1.08 && r.speed < 1.3, 'faster song, faster dance ' + r.speed.toFixed(2)); assert.ok(r.cost < 1.9, 'cost ' + r.cost.toFixed(2)); });
});

test('CI-7: every song has its speed, and there are fast ones', async () => {
  await open({ enter: false }, async pg => { const l = await pg.evaluate(() => PurpurinaSom.GRAVADAS.map(g => [g.nome, g.bpm])); for (const [n, b] of l) assert.ok(b >= 85 && b <= 145, n + ' ' + b); assert.ok(l.filter(x => x[1] >= 124).length >= 6); assert.equal(await pg.evaluate(() => PurpurinaSom.bpm()), 0, 'nothing playing');
    const at = await pg.evaluate(() => { const S = PurpurinaSom, of = () => (S.GRAVADAS.find(g => S.faixaAtual().startsWith(g.nome + ' — ')) || {}), o = []; for (const t of ['todas', 'cantadas', 'instrumentais']) { S.tipo(t); for (let i = 0; i < 6; i++) { S.desfile(); S.balada(); const a = of(); S.balada(); o.push([t, a.bpm, !!a.voz, of().nome === a.nome]); } } return o; });
    for (const [t, b, sung, same] of at) { assert.ok(b >= 124, t + ': the party opens with a fast song ' + b); assert.ok(t === 'todas' || sung === (t === 'cantadas'), t); assert.ok(same, 'a fast song goes on'); } assert.ok(l.some(x => x[0] === 'Pé de Neon')); });
  await open({ enter: false }, async pg => { assert.match(await pg.evaluate(() => { PurpurinaSom.balada(); return PurpurinaSom.faixaAtual(); }), /^Pé de Neon/, 'the song made for the shuffle opens the first party'); });
});

// the picture of the back is what lets them turn to the side: only a fast song asks for it, and the shuffle waits for it
test('CI-8: in the shuffle the three turn, one after the other loads; slow song or no picture: only the other moves', { timeout: 120000 }, async () => {
  const got = {}, see = (name, bpm, fail) => open({ enter: false, ctx: { viewport: { width: 500, height: 700 } }, route: pg => fail && pg.route(/painted\/behind-/, r => r.abort()) }, async pg => { let asked = 0; pg.on('request', r => { if (/painted\/behind-/.test(r.url())) asked++; });
    const r = await pg.evaluate(async ({ bpm, most }) => { const L = PaintedLook, S = PaintedStage, wait = t => new Promise(f => setTimeout(f, t)), set = (w, i) => L.wear(L.fresh({ who: w, age: 'kid' }), L.shown('set', { who: w })[i]), cv = document.createElement('canvas'), c = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:420px'; document.body.append(cv); c.width = 150; c.height = 210;
      const s = S.start(cv, { mode: 'dance', look: set('girl', 5), friends: [set('girl', 1), set('boy', 0)], song: () => bpm }); while (!s.ready) await wait(50); const real = PaintedRig.pose; let seen = [], big = 0; PaintedRig.pose = (...a) => { const P = real(...a); if (P.dance) big = Math.max(big, Math.abs(P.angle.hips)); seen.push(!!P.dance); return P; };
      // of every figure and trail drawn, how many are turned
      const turned = () => { seen = []; big = 0; for (let i = 0; i < 8; i++) s.paint(c.getContext('2d'), 150, 210, { at: s.time() + i * 0.13 }); return [seen.filter(Boolean).length / seen.length, big]; }; const until = performance.now() + most; let v = turned(); while (performance.now() < until && !(v[0] === 1 && v[1] > 0.9)) { await wait(250); v = turned(); } PaintedRig.pose = real; return v; }, { bpm, most: bpm > 120 && !fail ? 40000 : 6000 }); got[name] = { turned: r[0], angle: r[1], asked }; });
  await Promise.all([see('fast', 130), see('slow', 100), see('lost', 130, true)]); if (process.env.SHOW) console.log(JSON.stringify(got));
  assert.ok(got.fast.turned === 1 && got.fast.angle > 0.9, 'the three turn to the side'); assert.ok(got.slow.turned === 0 && got.slow.asked === 0, 'a slow song does not ask for the back'); assert.ok(got.lost.turned === 0 && got.lost.asked > 0, 'no picture: the other moves go on');
});
