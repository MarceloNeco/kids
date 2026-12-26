// The new moves of the party, the shuffle and its light, and the speed of the song. Spec: docs/specs/purpurina-personagem-pintada.md, section 19.
// Run from the repository root: node --test purpurina-nova/teste/dance-moves.test.js      SHOW=1 prints the values
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js'), { open, studio } = require('./apoio/pagina.js');
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn(R.body(who, id), who + ' ' + id); }, sub = (a, b) => a.map((v, i) => v - b[i]), len = v => Math.hypot(...v), DEG = 180 / Math.PI;
const [RUN, KICK, WIDE, LOW, OPEN, HEAD, SLIDE, SIDE, CROSS, MAIN, FREE, MAN, NAVY, YELLOW, POLLY, TAP, REAL] = Array.from({ length: 17 }, (_, i) => i + 5), SIDES = [['L', -1], ['R', 1]], up = (P, k) => R.above(P, k);   // from MAIN on, the moves come from the tables of dances.js
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.reduce((s, v, i) => s + v * b[i], 0) / len(a) / len(b)))) * DEG, knee = (P, k) => angle(sub(P['kn' + k], P['hip' + k]), sub(P['an' + k], P['kn' + k]));
const frames = (m, b) => Array.from({ length: m === CROSS ? 680 : 210 }, (_, i) => S.danceAt(i * 0.02, m, 0, b));   // 8 beats, and 26 for the long shuffle
const tilt = P => Math.atan2(P.neck[0] - P.hips[0], P.hips[1] - P.neck[1]) * DEG;   // the trunk, + = to the right of the picture
const at = (b, beat) => S.danceAt(beat * S.BEAT, CROSS, 0, b);

test('CI-1: each new move does what its name says, to both sides, in every body', () => {
  assert.equal(S.MOVES, 22);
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

test('CI-1b: at the party the new shuffle starts at its first heel, and the long one always goes from its first heel to its last jump, whenever it starts', () => {
  const b = R.body('girl', 'kid'), order = S.order(true); for (const [first, late] of [[0, 0], [1, 3.3], [2, 41.7]]) { const plan = n => { assert.ok(n >= 0, 'asks for a move before the first one'); return n < first ? n : order(n - first); }, see = (beat, n) => S.danceAt(late + beat * S.BEAT, first + n + beat * S.BEAT / S.HOLD, 0, b, plan);
    for (const n of [1, 8]) { const p = see(0.01, n); assert.ok(p.angle.hips * DEG > 25 && p.pitchL < -0.5, [first, n, 'the new shuffle starts with the heel'].join(' ')); }
    for (const n of [18, 60]) { const p = see(0.01, n), q = see(23, n); assert.ok(p.angle.hips * DEG > 50 && p.pitchL < -0.5, [first, n, 'starts with the heel'].join(' ')); assert.ok(q.jump > 100, [first, n, 'ends in the jump', q.jump].join(' ')); } }
});

test('CI-2: one foot on the floor out of the jump, none under it, nothing bends the wrong way', () => {
  people((b, name) => { for (let m = 0; m < S.MOVES; m++) for (const P of frames(m, b)) { const n = name + ' move ' + (m + 1), a = up(P, 'L'), c = up(P, 'R'), trunk = Math.atan2(P.neck[0] - P.hips[0], P.hips[1] - P.neck[1]) * DEG;
    assert.ok(P.jump > 0 || Math.min(a, c) < (m < MAIN ? 3 : 5), n + ': both feet in the air'); assert.ok(a > -1 && c > -1, n + ': under the floor'); assert.ok(Math.abs(trunk) < (m < SLIDE ? 6.2 : 21), n + ' trunk ' + trunk.toFixed(1)); assert.ok(Math.abs(P.headRoll * DEG) < 12, n + ' head');
    for (const [k, sd] of SIDES) { const f = P.angle ? P.angle.hips : 0, t = Math.atan2(sd * ((P['kn' + k][0] - P['hip' + k][0]) * Math.cos(f) - (P['kn' + k][2] - P['hip' + k][2]) * Math.sin(f)), Math.hypot(P['kn' + k][1] - P['hip' + k][1], (P['kn' + k][2] - P['hip' + k][2]) * Math.cos(f) + (P['kn' + k][0] - P['hip' + k][0]) * Math.sin(f))) * DEG, w = angle(sub(P['wr' + k], P['el' + k]), sub(P['tip' + k], P['wr' + k])); assert.ok(t > (m === REAL ? -29 : -24) && t < 50, n + ' thigh ' + t.toFixed(0));   // the real dancers cross the thigh up to 27 degrees
      assert.ok(knee(P, k) < 130, n + ' knee ' + knee(P, k).toFixed(0)); assert.ok(w < 40, n + ' wrist ' + w.toFixed(0)); }
    if (m >= RUN && m <= LOW) assert.ok(Math.max(P.wrL[1], P.wrR[1]) < P.waist[1] + 60 * b.trunk, n + ': hand under the belly'); } });
});

// a jolt = how much the way of a joint changes from one picture to the next. The shuffle at 130 is quick by nature, more in long legs (up to 31 in the feet and 27 in the hands of a grown-up); a snap measures 37 or more
test('CI-3: everything glides, with a slow song and with a fast one', () => {
  let most = 0; people((b, name) => { for (const fast of [false, 'slow', true]) { const plan = S.order(fast), dt = (fast === true ? 130 : 110) * 0.52 / 60 / 60, turns = fast === true ? 42 : 18; let a = null, v = null;
    for (let s = 0; s < S.HOLD * turns; s += dt) { const P = S.danceAt(s, s / S.HOLD, 0, b, plan), w = {}; for (const k of ['hips', 'knL', 'knR', 'anL', 'anR', 'elL', 'elR', 'wrL', 'wrR']) { const p = [P[k][0], P[k][1] - P.jump, P[k][2]]; if (a) { w[k] = sub(p, a[k]); if (v) { const d = len(sub(w[k], v[k])); most = Math.max(most, d); assert.ok(d < (fast ? (/^(el|wr)/.test(k) ? 28 : 30 * b.legs) : /^(el|wr)/.test(k) && [0, 1].some(i => plan(Math.floor(s / S.HOLD) + i) === 2) ? 28 : 11), [name, fast, k, 'turn', (s / S.HOLD).toFixed(2), 'move', plan(Math.floor(s / S.HOLD)), d.toFixed(1)].join(' ')); } } (w.at = w.at || {})[k] = p; } if (a) v = w; a = w.at; } } });
  if (process.env.SHOW) console.log('most', most.toFixed(1));
});

test('CI-4: who is in the middle is never cut, on any screen', { timeout: 120000 }, async () => {
  const far = [0, 0]; people(b => { for (let m = 0; m < S.MOVES; m++) for (const P of frames(m, b)) for (const [k, sd] of SIDES) { const n = m < SLIDE ? 0 : 1; far[n] = Math.max(far[n], Math.abs(R.project([P['an' + k][0] + sd * 24, P['an' + k][1], P['an' + k][2]])[0] - 360)); if (m !== OPEN && m !== HEAD) far[n] = Math.max(far[n], Math.abs(R.project(P['tip' + k])[0] - 360)); } });
  await Promise.all([[390, 844], [844, 390], [820, 1180], [1366, 768]].map(([width, height]) => open({ ctx: { viewport: { width, height } } }, async pg => {
    await studio(pg); await pg.click('#btBalada'); await pg.waitForFunction(() => { const s = PaintedStage.stages.find(x => x.canvas.id === 'partyStage'); return s && s.ready; }); const U = await pg.evaluate(() => { const c = document.querySelector('#partyStage').getBoundingClientRect(); return 1280 * c.width / c.height; });
    const wide = far.map((f, n) => f * 0.84 * (n ? S.room(U) : 1)); if (process.env.SHOW) console.log(width + 'x' + height, 'half ' + (U / 2).toFixed(0), 'far ' + wide.map(f => f.toFixed(0)).join(' ')); assert.ok(Math.max(...wide) <= U / 2, width + 'x' + height + ': ' + wide.join(' ') + ' of ' + (U / 2).toFixed(0)); assert.ok(U < 810 || S.room(U) === 1, 'a wide screen keeps their size');
  })));
});

test('CI-5 and CI-6: shuffle, light and speed follow the song', { timeout: 120000 }, async () => {
  const none = S.order(false), slow = S.order('slow'), fast = S.order(true), l = Array.from({ length: 77 }, (_, n) => n); assert.ok(l.every(n => none(n) < SLIDE)); assert.ok(l.every(n => n % 3 ? slow(n) < SLIDE : slow(n) === REAL), 'a slow song: the polly pocket of the real dancers and the plain moves');
  for (const f of [none, slow, fast]) assert.ok(l.slice(0, 3).filter(n => f(n) >= 5).length >= 2, 'new moves right away'); for (const f of [none, slow]) assert.equal(new Set(l.map(f).filter(m => m < SLIDE)).size, SLIDE); assert.ok(l.every(n => n % 7 === 3 || n % 7 === 6 ? fast(n) < SLIDE : fast(n) >= SLIDE)); assert.equal(new Set(l.map(fast)).size, 22, 'every move has its turn'); assert.ok(l.every(n => n % 7 !== 0 || fast(n) === REAL), 'the polly pocket of the real dancers opens every round'); assert.ok(l.every(n => n % 7 < 1 || n % 7 > 2 || fast(n) === MAIN), 'the new shuffle comes right after it, two turns long');
  for (const calm of [false, true]) await open({ enter: false, ctx: { viewport: { width: 500, height: 700 }, reducedMotion: calm ? 'reduce' : 'no-preference' } }, async pg => { const r = await pg.evaluate(async calm => {
    const L = PaintedLook, S = PaintedStage, wait = t => new Promise(f => setTimeout(f, t)), out = {}, look = L.fresh({ who: 'girl', age: 'kid' }), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 400; c.height = 560;
    const stage = async song => { const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:560px'; document.body.append(cv); const s = S.start(cv, { mode: 'dance', look, friends: [look, look], calm, song }); for (let i = 0; i < 100 && !s.ready; i++) await wait(100); return s; };
    const see = (s, at) => { s.paint(x, 400, 560, at == null ? {} : { at }); const d = x.getImageData(0, 0, 400, 60).data, f = x.getImageData(0, 380, 400, 180).data; let a = 0, w = 0; for (let i = 0; i < d.length; i += 4) a += d[i] + d[i + 1] + d[i + 2]; for (let i = 0; i < f.length; i += 4) if (f[i] > 200 && f[i + 1] < 130 && f[i + 2] > 150) w++; return { bright: a / d.length * 4 / 3, pink: w }; };
    let bpm = 128; const t = await stage(() => 110), plain = see(t, calm ? null : 1).bright, s = await stage(() => bpm), n = await stage(() => 0); s.held = t.held = n.held = false; const a = [s.time(), t.time()]; await wait(1500); const b = [s.time(), t.time()]; out.speed = (b[0] - a[0]) / (b[1] - a[1]); for (const q of [s, t, n]) { for (let i = 0; i < 150 && !calm && see(q).bright > plain * 0.6; i++) await wait(200); q.held = true; }   // it begins when the pictures of the back arrive
    out.plain = plain; out.fast = see(s); out.slow = see(t); out.off = see(n); bpm = 100; out.same = see(s); const m = performance.now(); if (!calm) { for (let i = 0; i < 40; i++) s.paint(x, 400, 560, { at: s.time() + i / 60 }); const k = performance.now(); for (let i = 0; i < 40; i++) t.paint(x, 400, 560, { at: 1 + i / 60 }); out.cost = (k - m) / (performance.now() - k); } return out; }, calm);
    if (process.env.SHOW) console.log(calm ? 'less motion' : 'motion', JSON.stringify(r));
    if (calm) { assert.ok(Math.abs(r.fast.bright - r.plain) < 2, 'less motion: no dark stage'); return; }
    for (const k of ['fast', 'slow', 'off']) { assert.ok(r[k].bright < r.plain * 0.8, k + ': the stage gets dark'); assert.ok(r[k].pink > 150, k + ': the shoes light up: ' + r[k].pink); } assert.ok(Math.abs(r.same.bright - r.fast.bright) < 1, 'another song does not change the move that already began');
    assert.ok(r.speed > 1.08 && r.speed < 1.3, 'faster song, faster dance ' + r.speed.toFixed(2)); assert.ok(r.cost < 1.9, 'cost ' + r.cost.toFixed(2)); });
});

test('CI-7: every song has its speed, and there are fast ones', async () => {
  await open({ enter: false }, async pg => { const l = await pg.evaluate(() => PurpurinaSom.GRAVADAS.map(g => [g.nome, g.bpm])); for (const [n, b] of l) assert.ok(b >= 85 && b <= 145, n + ' ' + b); assert.ok(l.filter(x => x[1] >= 124).length >= 6); assert.equal(await pg.evaluate(() => PurpurinaSom.bpm()), 0, 'nothing playing');
    const still = await pg.evaluate(() => { const S = PurpurinaSom, was = S.faixaAtual(); S.iniciar(); S.musica(false); S.balada(); return was === S.faixaAtual() && S.bpm() === 0; }); assert.ok(still, 'music off: the party changes no song'); await pg.evaluate(() => PurpurinaSom.musica(true));
    const at = await pg.evaluate(() => { const S = PurpurinaSom, of = () => (S.GRAVADAS.find(g => S.faixaAtual().startsWith(g.nome + ' — ')) || {}), o = []; for (const t of ['todas', 'cantadas', 'instrumentais']) { S.tipo(t); for (let i = 0; i < 6; i++) { S.desfile(); S.balada(); const a = of(); S.balada(); o.push([t, a.bpm, !!a.voz, of().nome === a.nome]); } } return o; });
    for (const [t, b, sung, same] of at) { assert.ok(b >= 124, t + ': the party opens with a fast song ' + b); assert.ok(t === 'todas' || sung === (t === 'cantadas'), t); assert.ok(same, 'a fast song goes on'); } assert.ok(l.some(x => x[0] === 'Pé de Neon')); });
  await open({ enter: false }, async pg => { assert.match(await pg.evaluate(() => { PurpurinaSom.iniciar(); PurpurinaSom.musica(true); PurpurinaSom.balada(); return PurpurinaSom.faixaAtual(); }), /^Pé de Neon/, 'the song made for the shuffle opens the first party'); });
  // no internet: the song that plays is the favorite kept on the device, not the one of the list
  await open({ enter: false }, async pg => { const r = await pg.evaluate(async () => { const S = PurpurinaSom, O = Trilha.offline, fav = S.GRAVADAS.find(g => O.FAVORITAS.purpurina.includes('/' + g.url)) || S.GRAVADAS.find(g => O.FAVORITAS.purpurina.indexOf(g.url.replace('../', '')) >= 0), wait = t => new Promise(f => setTimeout(f, t)); let plays = 0;
    Object.defineProperty(navigator, 'onLine', { get: () => false }); O.tocar = () => { plays++; return Promise.resolve(true); }; S.iniciar(); S.musica(true); await wait(50); const one = plays; S.balada(); await wait(50); return { bpm: S.bpm(), fav: fav && fav.bpm, again: plays - one }; }); assert.deepEqual([r.bpm, r.again], [r.fav, 0], 'no internet: the dance follows the song that plays, and it does not start again ' + JSON.stringify(r)); });
});

// the picture of the back is what lets them turn to the side: the party always asks for it, and the shuffle waits for it
test('CI-8: in the shuffle the three turn, one after the other loads, with a slow song too; no picture: only the other moves', { timeout: 120000 }, async () => {
  const got = {}, see = (name, bpm, fail) => open({ enter: false, ctx: { viewport: { width: 500, height: 700 } }, route: pg => fail && pg.route(/painted\/behind-/, r => r.abort()) }, async pg => { let asked = 0; pg.on('request', r => { if (/painted\/behind-/.test(r.url())) asked++; });
    const r = await pg.evaluate(async ({ bpm, most }) => { const L = PaintedLook, S = PaintedStage, wait = t => new Promise(f => setTimeout(f, t)), set = (w, i) => L.wear(L.fresh({ who: w, age: 'kid' }), L.shown('set', { who: w })[i]), cv = document.createElement('canvas'), c = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:420px'; document.body.append(cv); c.width = 150; c.height = 210;
      const s = S.start(cv, { mode: 'dance', look: set('girl', 5), friends: [set('girl', 1), set('boy', 0)], song: () => bpm }); while (!s.ready) await wait(50); const real = {}; let seen = [], big = 0; for (const f of ['pose', 'follow']) { real[f] = PaintedRig[f]; PaintedRig[f] = (...a) => { const P = real[f](...a); if (P.dance) big = Math.max(big, Math.abs(P.angle.hips)); seen.push(!!P.dance); return P; }; }
      // of every figure and trail drawn, how many are turned
      const turned = () => { seen = []; big = 0; for (let i = 0; i < 8; i++) s.paint(c.getContext('2d'), 150, 210, { at: s.time() + i * 0.13 }); return [seen.filter(Boolean).length / seen.length, big]; }; const until = performance.now() + most; let v = turned(); while (performance.now() < until && !(v[0] === 1 && v[1] > 0.7)) { await wait(250); v = turned(); } Object.assign(PaintedRig, real); return v; }, { bpm, most: !fail ? 40000 : 6000 }); got[name] = { turned: r[0], angle: r[1], asked }; });
  await Promise.all([see('fast', 130), see('slow', 100), see('lost', 130, true)]); if (process.env.SHOW) console.log(JSON.stringify(got));
  assert.ok(got.fast.turned === 1 && got.fast.angle > 0.7, 'the three turn to the side'); assert.ok(got.slow.turned === 1 && got.slow.angle > 0.5, 'a slow song: the polly pocket turns to the side too'); assert.ok(got.lost.turned === 0 && got.lost.asked > 0, 'no picture: the other moves go on');
});

// the dances of the tables: each one is recognised by what its name says, in every body, and to both sides
test('CI-9: the new shuffle, the free step, the running man, the polly pocket, the back tap and the two dances of the videos', () => {
  const beats = { [MAIN]: [0, 16], [FREE]: [0, 16], [MAN]: [0, 12], [NAVY]: [0, 12], [YELLOW]: [0, 8], [POLLY]: [0, 8], [TAP]: [0, 8] };
  people((b, name) => { const g = b.legs, P = (m, q) => S.danceAt(q * S.BEAT, m, 0, b), yaw = p => p.angle.hips * DEG, x = (p, k) => p['an' + k][0];
    for (const m in beats) { const all = Array.from({ length: beats[m][1] * 24 }, (_, i) => P(+m, i / 24)), most = f => Math.max(...all.map(f)), n = name + ' move ' + (+m + 1) + ' ', is = (what, v, a, c) => assert.ok(v >= a && v <= (c == null ? 1e9 : c), n + what + ' ' + v.toFixed(2));
      is('turns', most(p => Math.abs(yaw(p))), 22, 62); is('bends the knees', most(p => Math.max(knee(p, 'L'), knee(p, 'R'))), 75, 135); is('trunk', most(p => Math.abs(tilt(p))), 5, 20); is('head', most(p => Math.abs(p.headRoll * DEG)), 0, 13); is('jump', most(p => p.jump), 0, 75 * g);
      is('hands lower than the eyes', most(p => p.neck[1] - Math.min(p.wrL[1], p.wrR[1])), -1e9, 130 * b.trunk); for (const k of ['L', 'R']) is('foot up ' + k, most(p => up(p, k)) / g, 60, 260); }
    for (const [q, sd, k, o] of [[0, 1, 'L', 'R'], [1, -1, 'R', 'L'], [6, 1, 'L', 'R'], [7, -1, 'R', 'L']]) { let p = P(MAIN, q), n = name + ' shuffle ' + q; assert.ok(sd * yaw(p) > 25, n + ' turned'); assert.ok(sd * (x(p, k) - x(p, o)) > 230 * g, n + ' the legs cross for who looks from the front'); assert.ok(p['pitch' + k] < -0.5 && knee(p, k) < 14, n + ' leg straight, toe up ' + knee(p, k).toFixed(0)); assert.ok(p['wr' + o][1] < p['el' + o][1] - 30, n + ' the arm goes up'); const c = P(MAIN, q + 0.5); assert.ok(q > 6 || up(c, o) > 100 * g && knee(c, o) > 60, n + ' the knee comes through, bent');
      p = P(POLLY, q); n = name + ' polly pocket ' + q; assert.ok(sd * (x(p, k) - x(p, o)) > 180 * g && p['pitch' + k] < -0.5 && p['pitch' + o] >= 0, n + ' crossed in the diagonal, one heel and one ball'); assert.ok(-sd * tilt(p) > 3, n + ' the weight stays behind'); assert.ok(q > 6 || up(P(POLLY, q + 0.5), o) > 90 * g, n + ' knee up in the middle'); }
    { let twist = 0, roll = 0; for (let q = 0; q < 8; q += 0.05) { const p = P(MAIN, q); twist = Math.max(twist, Math.abs(p.angle.chest - p.angle.hips) * DEG); roll = Math.max(roll, Math.abs(p.hipR[1] - p.hipL[1]) / b.hip); } assert.ok(twist > 25 && roll > 14, name + ' the swing of the body ' + twist.toFixed(0) + ' ' + roll.toFixed(0)); }
    for (const [q, sd, k, o] of [[0, 1, 'L', 'R'], [1, 1, 'L', 'R'], [2, -1, 'R', 'L'], [3, -1, 'R', 'L']]) { const p = P(TAP, q), n = name + ' back tap ' + q; assert.ok(sd * yaw(p) > 28 && p['an' + k][2] - p['an' + o][2] > 190 * g, n + ' the foot goes far behind'); assert.ok(up(p, o) < 62 * g && p['pitch' + o] > 0.2, n + ' the toe touches the floor ' + up(p, o).toFixed(0)); }
    for (const q of [0.5, 4.5]) { const p = P(FREE, q); assert.ok(p.pitchL < -0.5 && yaw(p) > 45, name + ' free step: open heel'); } for (const q of [1, 5]) assert.ok(x(P(FREE, q), 'R') - x(P(FREE, q), 'L') > 0, name + ' free step: crossed step');
    for (const q of [0.5, 2.5]) assert.ok(up(P(MAN, q), 'R') > 110 * g, name + ' running man: knee up'); for (const q of [1, 3]) assert.ok(Math.hypot(x(P(MAN, q), 'L') - x(P(MAN, q), 'R'), P(MAN, q).anL[2] - P(MAN, q).anR[2]) > 300 * g, name + ' running man: feet apart'); });
});

// a new shuffle, a plain move, and back: no bone changes its size and one foot stays on the floor while one becomes the other
test('CI-10: from any dance to any other one without a jump', () => {
  const bones = [['hipL', 'knL'], ['knL', 'anL'], ['hipR', 'knR'], ['knR', 'anR'], ['shL', 'elL'], ['elL', 'wrL'], ['shR', 'elR'], ['elR', 'wrR']], change = 1.1 / S.HOLD;
  people((b, name) => { for (const [m, n] of [[HEAD, MAIN], [MAIN, LOW], [MAIN, FREE], [FREE, CROSS], [CROSS, MAN], [MAN, NAVY], [YELLOW, POLLY], [POLLY, TAP], [TAP, 0], [2, YELLOW], [REAL, MAIN], [HEAD, REAL], [REAL, POLLY]]) for (let i = 0; i <= 40; i++) { const P = S.danceAt(9 + i * 0.03, 1 - change + change * i / 41, 0, b, q => q < 1 ? m : n), O = S.danceAt(9, 0, 0, b, () => m), t = [name, m, n, i].join(' ');
    for (const [p, q] of bones) { const l = len(sub(P[p], P[q])), r = len(sub(O[p], O[q])); assert.ok(Math.abs(l / r - 1) < 0.02, t + ' ' + p + ' ' + (l / r).toFixed(3)); } const low = Math.min(up(P, 'L'), up(P, 'R')); assert.ok(low < 5 && low > -3, t + ' floor ' + low.toFixed(1)); } });
});

// a tap goes to the next move from the pose where they are: the dance never jumps ahead, and the main shuffle (two turns long) is skipped at once
test('CI-11: a tap in the middle of any dance', () => {
  const b = R.body('girl', 'grown'), change = 1.1 / S.HOLD; for (let n = 0; n < 42; n++) for (const u of [0.1, 0.43, 0.7]) { const plan = S.planOf(S.order(true)), old = S.planOf(S.order(true)), s = 40 + n, was = S.danceAt(s, n + u, 0, b, plan), go = S.tapTo(n + u, plan), now = S.danceAt(s, go, 0, b, plan), t = 'turn ' + n + ' + ' + u + ' move ' + S.order(true)(n);
    for (const k of ['hips', 'neck', 'knL', 'knR', 'anL', 'anR', 'elL', 'elR', 'wrL', 'wrR']) assert.ok(len(sub(was[k], now[k])) < 0.01, t + ' ' + k + ' ' + len(sub(was[k], now[k])).toFixed(0)); assert.ok(Math.abs(go - Math.round(go) + change) < 1e-9 && S.order(true)(Math.round(go)) !== S.order(true)(n), t + ': another move begins');
    // and it goes on from there without a jolt
    let a = null, v = null; for (let i = -6; i < 100; i++) { const dt = i / 60, P = S.danceAt(s + dt, i < 0 ? n + u + dt / S.HOLD : go + dt / S.HOLD, 0, b, i < 0 ? old : plan), p = [P.anL[0], P.anL[1] - P.jump, P.anL[2]]; if (a) { const w = sub(p, a); if (v) assert.ok(len(sub(w, v)) < 34, t + ' after the tap ' + i + ' ' + len(sub(w, v)).toFixed(0)); v = w; } a = p; } }
});

test('CI-12: the polly pocket has only polly pocket and the back tap only back taps, for as long as they last', () => {
  const b = R.body('girl', 'kid'); for (let q = 0; q < 13; q++) { const p = S.danceAt(q * S.BEAT, POLLY, 0, b), t = S.danceAt(q * S.BEAT, TAP, 0, b), d = P => Math.abs(P.angle.hips * DEG); assert.ok(Math.min(p.pitchL, p.pitchR) < -0.5 && d(p) < 28, 'polly pocket, beat ' + q); assert.ok(Math.min(t.pitchL, t.pitchR) > -0.1 && Math.max(t.pitchL, t.pitchR) > 0.2 && d(t) > 28, 'back tap, beat ' + q); }
});

// the numbers of the reference, read in the measurement of the two dancers (degrees, one crossing per beat): how much the hips turn at each crossing
test('CI-13: the polly pocket of the real dancers moves like them, in every body', () => {
  const hips = [47, -36, 51, -34, 48, -35, 46, -37, 48, -27, 53, -33, 53, -26, 51, -13];
  people((b, name) => { const g = b.legs, P = q => S.danceAt(q * S.BEAT, REAL, 0, b), x = (p, k) => p['an' + k][0]; let twist = 0, roll = 0, hand = 0;
    hips.forEach((h, q) => { const p = P(q), sd = h > 0 ? 1 : -1, [k, o] = h > 0 ? ['L', 'R'] : ['R', 'L'], n = name + ' beat ' + q; assert.ok(Math.abs(p.angle.hips * DEG - h) < 14, n + ' the hips turn like hers ' + (p.angle.hips * DEG).toFixed(0) + ' ' + h);
      assert.ok(sd * (x(p, k) - x(p, o)) > 55 * g && p['an' + k][2] > p['an' + o][2], n + ' the legs cross, the one that turns in front'); assert.ok(p['pitch' + k] < -0.35, n + ' on the heel'); assert.ok(knee(p, o) > 25, n + ' the back knee is soft');
      if (q % 8 < 7) assert.ok(Math.max(up(P(q + 0.5), 'L'), up(P(q + 0.5), 'R')) > 110 * g, n + ' the knee comes up between two crossings'); });
    for (let q = 0; q < 16; q += 0.05) { const p = P(q); twist = Math.max(twist, Math.abs(p.angle.chest - p.angle.hips) * DEG); roll = Math.max(roll, Math.abs(tilt(p))); for (const k of ['L', 'R']) hand = Math.max(hand, p['el' + k][1] - p['wr' + k][1]); }
    assert.ok(twist > 28, name + ' the hips turn and the chest stays ' + twist.toFixed(0)); assert.ok(roll > 9, name + ' the trunk swings ' + roll.toFixed(0)); assert.ok(hand > 50 * b.arms, name + ' the arms bend and swing ' + hand.toFixed(0)); });
});
