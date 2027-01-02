// The phone follows the hand: it never becomes a line, the side that is seen goes with the hand, and it turns around little by little.
// Spec: docs/specs/purpurina-celular.md (RN-17 to RN-19, CA-41 to CA-50). Run from the repository root: node --test purpurina-nova/teste/celular-mao.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js');
const { open } = require('./apoio/pagina.js');
const FPS = 60, FLIP = 0.28, THIN = 0.18, KEPT = 0.6;
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn({ ...R.body(who, id), phone: true }, who + ' ' + id); };
const waves = s => { const u = ((s % 9) + 9) % 9; return Math.max(0, Math.min(1, u - 4, 7.5 - u)); };   // somebody touches her now and then: she shows the screen for a while
// every scene with the phone in the hand, as it goes on the screen: [name, the pose at second s, how long it lasts] (not the runway: since 0.33.0 she carries no phone there, RN-26)
const scenes = b => [['standing', s => S.idleAt(s, 4, 0, b), 48], ['waving', s => S.idleAt(s, 4, d => waves(s - d), b), 27],
  ['party', s => S.danceAt(s, s / S.HOLD, 4, b), S.HOLD * S.MOVES], ['party, fast song', (plan => s => S.danceAt(s, s / S.HOLD, 4, b, plan))(S.planOf(S.order(true))), S.HOLD * 30]];
const span = P => Math.hypot(P.tipL[0] - P.wrL[0], P.tipL[1] - P.wrL[1], P.tipL[2] - P.wrL[2]);
const up = P => (P.wrL[1] - P.tipL[1]) / span(P);   // +1 = the hand points up, -1 = down
const screen = P => P.handL.all.palm, flat = P => R.flat(P.handL);   // how much of the screen is seen (0 = the back), and how wide the phone is (1 = whole)
const each = (b, fn) => { for (const [n, at, end] of scenes(b)) { let was = null; for (let i = 0; i < end * FPS; i++) { const s = i / FPS, P = at(s); fn(n, s, P, was, end); was = P; } } };

test('CA-41: the hand that points up shows the back, the hand that points down or waves shows the screen; the party shows both', () => {
  assert.equal(typeof R.flat, 'function', 'R.flat');
  people((b, name) => { let high = 0, low = 0, shown = 0, backs = 0, fronts = 0, scene = '';
    each(b, (n, s, P, was, end) => { if (n !== scene) { scene = n; high = low = shown = backs = fronts = 0; } const u = up(P), w = P.showing || 0, v = screen(P), t = [name, n, s.toFixed(2)].join(' ');
      assert.ok(Math.abs(P.handL.all.hip + v - 1) < 1e-9 && !P.handL.all.clap && !P.handL.all[''], t + ': only the two sides');
      high = u > 0.3 && w < 0.2 ? high + 1 : 0; low = u < -0.3 ? low + 1 : 0; shown = w > 0.8 ? shown + 1 : 0;
      if (high > 0.4 * FPS) assert.ok(v < 0.02, t + ': the hand is up and the screen is seen ' + v.toFixed(2)); if (low > 0.4 * FPS || shown > 0.4 * FPS) assert.ok(v > 0.98, t + ': the hand is down, or she waves, and the back is seen ' + v.toFixed(2));
      if (v < 0.02) backs++; if (v > 0.98) fronts++;
      if (s >= end - 1.5 / FPS && n.startsWith('party')) assert.ok(backs > 0.15 * end * FPS && fronts > 0.15 * end * FPS, [name, n, 'back', backs, 'screen', fronts, 'of', end * FPS].join(' ')); }); });
});
test('CA-41: a pose built by hand, with nothing before it, has the side of that moment (photo, small pictures, the moments the turn looks back at)', () => {
  const D = globalThis.PurpurinaDances; let backs = 0, fronts = 0;
  people((b, name) => { assert.equal(S.photo(b, 0).handL.all.palm, 0, name + ': the photo holds it up and shows the back'); assert.equal(R.pose(0, 0, 0, { body: b, hold: 0 }).handL.all.palm, 1, name + ': the arm down shows the screen'); assert.equal(R.pose(0, 0, 0, { body: b, wave: 1 }).handL.all.palm, 1, name + ': the wave shows the screen');
    for (const dance of ['main', 'free', 'real', 'polly', 'tap', 'dancers', 'astro', 'run2', 'tap2', 'free2']) for (let beat = 0; beat < D.beats(dance); beat += 0.37) { const P = R.follow(D.sample(dance, beat), 1, b), u = up(P); if (Math.abs(u) < 0.2) continue; assert.equal(screen(P), u > 0 ? 0 : 1, [name, dance, beat.toFixed(2), 'points', u.toFixed(2)].join(' ')); if (u > 0) backs++; else fronts++; } });
  assert.ok(backs > 100 && fronts > 100, 'the dances have both: ' + backs + ' up, ' + fronts + ' down');
});
test('CA-42: the phone turns little by little, the picture changes only when it is thin, and it is never thinner than its edge', () => {
  assert.equal(typeof R.flat, 'function', 'R.flat');
  people((b, name) => each(b, (n, s, P, was) => { const v = screen(P), f = flat(P), t = [name, n, s.toFixed(2)].join(' ');
    assert.ok(f >= THIN - 1e-6 && f <= 1 + 1e-6, t + ' wide ' + f.toFixed(2)); if (!was) return;
    assert.ok(Math.abs(v - screen(was)) <= 1.2 / (FPS * FLIP) + 0.004, t + ': from ' + screen(was).toFixed(3) + ' to ' + v.toFixed(3) + ' in one frame');
    if ((P.handL.kind === 'hip') !== (was.handL.kind === 'hip')) assert.ok(f <= 0.3 && flat(was) <= 0.3, t + ': the picture changed with the phone ' + f.toFixed(2) + ' wide'); }));
});
test('CA-43: the phone is never narrow for long, and a hand that sways near the horizontal does not turn it', () => {
  assert.equal(typeof R.flat, 'function', 'R.flat');
  people((b, name) => { let narrow = 0; each(b, (n, s, P, was) => { narrow = was && flat(P) < 0.5 ? narrow + 1 : 0; assert.ok(narrow <= 0.2 * FPS, [name, n, s.toFixed(2), 'narrow for', (narrow / FPS).toFixed(2), 's'].join(' ')); }); });
  // a hand made by hand: up, swaying near the horizontal, down, swaying again
  const way = s => s < 1 ? 0.6 : s < 2 ? 0.1 * Math.sin(20 * s) - 0.02 : s < 3 ? -0.6 : 0.1 * Math.sin(20 * s) + 0.02, fake = s => { const u = way(s); return { body: { phone: true }, wrL: [0, 0, 0], tipL: [Math.sqrt(1 - u * u), -u, 0], handL: R.hand('hip') }; };
  let turned = null, was = 0; for (let s = 0; s < 4; s += 1 / FPS) { const v = R.facing(fake(s), d => fake(s - d)).handL.all.palm; if (s < 2) assert.ok(v < 0.02, 'sways and turns at ' + s.toFixed(2)); if (s >= 2 && s < 3) { assert.ok(v >= was - 1e-9, 'goes back at ' + s.toFixed(2)); if (v > 0.98 && turned == null) turned = s - 2; } if (s > 3) assert.ok(v > 0.98, 'sways and turns back at ' + s.toFixed(2)); was = v; }
  assert.ok(turned > 0.2 && turned < 0.4, 'the turn takes ' + turned);
});
test('CA-44: the hand of the phone never points at you so much that it becomes a line, and it does not jump', () => {
  assert.equal(typeof R.handTip, 'function', 'R.handTip');
  const seen = P => { const w = R.project(P.wrL), t = R.handTip(P, 'L'), full = span(P) * w[2]; return [(t[0] - w[0]) / full, (t[1] - w[1]) / full]; };
  people((b, name) => each(b, (n, s, P, was) => { const v = seen(P), t = [name, n, s.toFixed(2)].join(' '); assert.ok(Math.hypot(...v) >= KEPT - 0.01, t + ': the hand is ' + Math.hypot(...v).toFixed(2) + ' of its length');
    if (was) { const q = seen(was); assert.ok(Math.hypot(v[0] - q[0], v[1] - q[1]) <= 0.5, t + ': the tip of the hand jumped ' + Math.hypot(v[0] - q[0], v[1] - q[1]).toFixed(2)); } }));
  // without a phone the hand is the one from before, number by number (CA-47)
  for (const who of ['girl', 'boy']) { const b = R.body(who, L.AGES[1].id); for (let s = 0; s < 8; s += 0.21) { const P = S.danceAt(s, 11 + s / S.HOLD, 0, b), t = R.project(P.tipL), q = R.handTip(P, 'L'); assert.ok(Math.hypot(t[0] - q[0], t[1] - q[1]) < 1e-9 && P.showing == null); } }
});
test('CA-45 and CA-46: drawn for real, the phone keeps its size in the moves where it shrank, and each side shows what is on it', { timeout: 300000 }, async () => {
  await open({ ctx: { viewport: { width: 900, height: 900 } } }, async pg => {
    const out = await pg.evaluate(async () => {
      const L = PaintedLook, S = PaintedStage, R = PaintedRig, look = more => L.clean({ ...L.fresh({ who: 'girl', age: L.AGES[2].id }), phone: 'smooth', phoneColor: 'red', phoneCase: 'bunny', caseColor: 'red', wall: 'sea', stickers: 'a0zdhhpz0', ...more });
      const [red, mint, wall, bare] = await Promise.all([look({}), look({ phoneColor: 'mint', caseColor: 'mint' }), look({ wall: 'bolt' }), look({ stickers: '' })].map(e => S.girl(e)));
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true }), flat = P => R.flat ? R.flat(P.handL) : 1;
      // the pixels around the hand of the phone, and how many of them are another colour
      const shot = (g, P, again) => { if (again) S.show(x, { g }, { ...P, clock: P.clock + 0.3 }); S.show(x, { g }, P); const w = R.project(P.wrL); return x.getImageData(Math.round(w[0]) - 170, Math.round(w[1] - (P.jump || 0)) - 170, 340, 340).data; };
      const differ = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 60) n++; return n; };
      const sizes = []; for (const k of [11, 13, 14, 18, 19, 21, 22]) for (let i = 0; i < 52; i++) { const s = 3 + i / 20, P = S.danceAt(s, k + 0.1 + (s - 3) / S.HOLD, 0, red.body); sizes.push([k + 1, +s.toFixed(2), differ(shot(red, P), shot(mint, P)), +flat(P).toFixed(3), Math.round(P.wrL[2])]); }
      const sides = {}; for (let s = 0; s < S.HOLD * S.MOVES && !(sides.back && sides.front); s += 0.1) { const P = S.danceAt(s, s / S.HOLD, 0, red.body), v = P.handL.all.palm, u = (P.wrL[1] - P.tipL[1]) / Math.hypot(...P.tipL.map((q, i) => q - P.wrL[i])), side = v < 0.01 && u > 0.6 ? 'back' : v > 0.99 && u < -0.6 ? 'front' : null;
        if (side && !sides[side] && P.wrL[2] > 20) { const p = shot(red, P, true); sides[side] = { s: +s.toFixed(1), wall: differ(p, shot(wall, P, true)), stickers: differ(p, shot(bare, P, true)) }; } }
      return { sizes, sides };
    });
    const whole = out.sizes.filter(q => q[3] >= 0.95 && q[4] > 12), usual = whole.map(q => q[2]).sort((a, b) => a - b)[Math.floor(whole.length / 2)];
    assert.ok(whole.length > 100 && usual > 800, 'frames ' + whole.length + ', usual size ' + usual);
    for (const [move, s, size] of whole) assert.ok(size >= 0.45 * usual, 'CA-45: move ' + move + ' at ' + s + ': the phone is ' + size + ' points, usually ' + usual);
    for (const [move, s, size, wide, z] of out.sizes) if (z > 12) assert.ok(size >= 0.07 * usual, 'CA-45: move ' + move + ' at ' + s + ': the phone is gone (' + size + ' points, ' + wide + ' wide)');
    assert.ok(out.sides.back && out.sides.front, 'CA-46: a moment with the back and one with the screen ' + JSON.stringify(out.sides));
    assert.ok(out.sides.back.wall < 30 && out.sides.back.stickers > 120, 'CA-46: the back ' + JSON.stringify(out.sides.back)); assert.ok(out.sides.front.wall > 120 && out.sides.front.stickers < 30, 'CA-46: the screen ' + JSON.stringify(out.sides.front));
  });
});
test('CA-50: to know the side of the phone the game makes few poses again in each frame', () => {
  // a pose between two moves is made of one pose of each move and their blend: it counts as one
  // the walks of the party moves are made ahead, a few poses a frame, and no move that walks comes before they are (purpurina-personagem-pintada.md, RN-110, CP-8)
  S.warm(1e9);
  const b = { ...R.body('girl', L.AGES[2].id), phone: true }, pose = R.pose, follow = R.follow, blend = R.blend; let n = 0; R.pose = function () { n++; return pose.apply(this, arguments); }; R.follow = function () { n++; return follow.apply(this, arguments); }; R.blend = function () { n--; return blend.apply(this, arguments); };
  try { for (const [name, at, end] of scenes(b)) { let all = 0, most = 0, where = 0; for (let i = 0; i < end * FPS; i++) { n = 0; at(i / FPS); all += n; if (n > most) { most = n; where = i / FPS; } }
    assert.ok(all / (end * FPS) <= 16, name + ': ' + (all / (end * FPS)).toFixed(1) + ' poses in a frame, on average'); assert.ok(most <= 40, name + ': ' + most + ' poses in one frame, at ' + where.toFixed(2)); } } finally { R.pose = pose; R.follow = follow; R.blend = blend; }
});
test('CA-48 and CA-49: in the turn around the picture of the phone changes side only when it is thin; a second wave in the middle of a wave changes nothing at once', { timeout: 300000 }, async () => {
  await open({ ctx: { viewport: { width: 900, height: 900 } } }, async pg => {
    const out = await pg.evaluate(async () => {
      const L = PaintedLook, S = PaintedStage, R = PaintedRig, look = more => L.clean({ ...L.fresh({ who: 'girl', age: L.AGES[2].id }), phone: 'smooth', phoneColor: 'red', phoneCase: 'bunny', caseColor: 'red', wall: 'sea', stickers: 'a0zdhhpz0', ...more });
      const [red, mint, wall, bare] = await Promise.all([look({}), look({ phoneColor: 'mint', caseColor: 'mint' }), look({ wall: 'bolt' }), look({ stickers: '' })].map(e => S.girl(e))); await Promise.all([red, mint, wall, bare].map(g => S.backs(g)));
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true });
      const shot = (g, P) => { S.show(x, { g }, { ...P, clock: P.clock + 0.3 }); S.show(x, { g }, P); return x.getImageData(0, 0, 720, 1280).data; };
      const differ = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 60) n++; return n; };
      // the turn: how big the phone is on the screen, and which side of it is seen (the wallpaper is on the screen, the stickers on the back)
      const turn = []; for (const [name, at] of [['standing', u => S.idleAt(5 + u, red.arms, 0, red.body, u)]]) for (const [from, to] of [[-0.02, 0.02], [0.55, 1.15], [1.6, 1.64], [3.05, 3.75]]) for (let u = from; u < to; u += 1 / 60) { const P = at(u), p = shot(red, P), w = differ(p, shot(wall, P)), k = differ(p, shot(bare, P)); turn.push([name, +u.toFixed(3), differ(p, shot(mint, P)), w > 12 || k > 12 ? w > k ? 'screen' : 'back' : '']); }
      // the wave, on a stage that runs
      const box = document.createElement('canvas'); box.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:640px'; document.body.appendChild(box); const st = S.start(box, { look: look({}), mode: 'idle' }), wait = ok => new Promise((done, fail) => { const t0 = Date.now(), go = () => ok() ? done() : Date.now() - t0 > 20000 ? fail(new Error('waited too long')) : setTimeout(go, 30); go(); });
      await wait(() => st.ready); const hand = t => { const P = st.people(t)[0].P; return [P.handL.all.palm, ...P.wrL]; }; st.wave(); await wait(() => hand(st.time())[0] > 0.98 && st.people(st.time())[0].P.showing > 0.9);
      const t = st.time(), before = hand(t); st.wave(); const after = []; for (let i = 1; i <= 150; i++) after.push(hand(t + i / 60)); st.stop(); box.remove(); return { turn, before, after }; });
    // since 0.33.0 the phone lies in the fingers while she turns with her arms down: on the way back to the front that arm is behind her body, and the change of side is hidden there. So one change is seen, not two
    // each side against its own size when it is whole: the back is all case, on the screen only the rim has the colour of the case
    const usual = {}; for (const side of ['screen', 'back']) { usual[side] = Math.max(...out.turn.filter(q => q[3] === side).map(q => q[2])); assert.ok(usual[side] > 1500, 'the ' + side + ' whole: ' + usual[side] + ' points'); } let swaps = 0;
    for (const name of ['standing']) { const l = out.turn.filter(q => q[0] === name && q[3]); for (let i = 1; i < l.length; i++) if (l[i][3] !== l[i - 1][3] && l[i][1] - l[i - 1][1] < 0.2) { swaps++; for (const q of [l[i - 1], l[i]]) assert.ok(q[2] <= 0.3 * usual[q[3]], 'CA-48: ' + name + ' at ' + q[1] + ': the side changed with the ' + q[3] + ' ' + q[2] + ' points, whole ' + usual[q[3]]); } }
    assert.ok(swaps >= 1, 'CA-48: the two sides are seen in the turn, ' + swaps + ' changes');
    assert.ok(out.before[0] > 0.98, 'she was showing the screen'); let was = out.before; for (const [i, h] of out.after.entries()) { const t = 'CA-49: ' + (i + 1) + ' frames after the second wave';
      assert.ok(Math.abs(h[0] - was[0]) <= 1.2 / (FPS * FLIP) + 0.004, t + ': the side from ' + was[0].toFixed(2) + ' to ' + h[0].toFixed(2)); assert.ok(Math.hypot(h[1] - was[1], h[2] - was[2], h[3] - was[3]) < 9, t + ': the hand jumped ' + Math.hypot(h[1] - was[1], h[2] - was[2], h[3] - was[3]).toFixed(1)); if (i < 60) assert.ok(h[0] > 0.98, t + ': the screen went away ' + h[0].toFixed(2)); was = h; }
  });
});
