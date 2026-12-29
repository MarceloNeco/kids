// Body reading rules (spec docs/specs/baguncolandia-leitura-do-corpo.md, RN-1 to RN-8, CA-1 to CA-9b):
// node --test baguncolandia/teste/gestures.test.js   — no browser, people made of numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const G = require('../gestures.js');

const ASPECT = 16 / 9, TRUNK = 0.25, HIP = 0.55, FEET = 0.92;
/* a person made of numbers: the 33 points of the pose library; only shoulders, hips and ankles matter here.
   up = how many trunks the hip is above standing (negative = below); feetUp = the same for the feet */
function person(o) {
  o = Object.assign({ x: 0.5, up: 0, feetUp: 0, trunk: TRUNK, lean: 0, seen: 0.95, feetSeen: 0.95, hip: HIP, feet: FEET }, o || {});
  const hy = o.hip - o.up * o.trunk, a = o.lean * Math.PI / 180;
  const sx = o.x + o.trunk * Math.sin(a) / ASPECT, sy = hy - o.trunk * Math.cos(a), fy = o.feet - o.feetUp * o.trunk;
  const p = Array.from({ length: 33 }, () => ({ x: o.x, y: hy, visibility: 0.9 }));
  p[0] = { x: sx, y: sy - 0.08, visibility: 0.9 };
  p[11] = { x: sx - 0.04, y: sy, visibility: o.seen }; p[12] = { x: sx + 0.04, y: sy, visibility: o.seen };
  p[23] = { x: o.x - 0.03, y: hy, visibility: o.seen }; p[24] = { x: o.x + 0.03, y: hy, visibility: o.seen };
  p[27] = { x: o.x - 0.03, y: fy, visibility: o.feetSeen }; p[28] = { x: o.x + 0.03, y: fy, visibility: o.feetSeen };
  return p;
}
/* plays a scene: at(t) gives the person of that moment (or null: nobody); counts jumps and crouches that START */
function play(g, fps, from, to, at) {
  const r = { jumps: 0, crouches: 0, last: null, views: [] }; let j = false, c = false;
  for (let i = Math.round(from * fps); i < Math.round(to * fps); i++) {
    const t = i / fps, o = at(t), v = g.read(o === null ? null : person(o), t);
    if (v.jump && !j) r.jumps++; if (v.crouch && !c) r.crouches++; j = v.jump; c = v.crouch;
    r.last = v; r.views.push({ t, ok: v.ok, why: v.why, ready: v.ready, jump: v.jump, crouch: v.crouch, x: v.x });
  }
  return r;
}
const still = () => ({});
/* n jumps of 0.3 s, one every 1.5 s, starting at t0: the hip and the feet go up `up` trunks */
function jumping(t0, n, up) { return t => { const k = (t - t0) / 1.5, i = Math.floor(k + 1e-9), into = (k - i) * 1.5; return t >= t0 && i < n && into < 0.3 - 1e-9 ? { up: up, feetUp: up } : {}; }; }
function ready(fps) { const g = G.create({ aspect: ASPECT }); const r = play(g, fps || 10, 0, 2, still); assert.equal(r.last.ready, true, 'standing still for 2 s makes her ready'); return g; }

test('CA-1: after standing still, 5 jumps are 5 jumps and no crouch', () => {
  const r = play(ready(), 10, 2, 11, jumping(2.5, 5, 0.2));
  assert.equal(r.jumps, 5); assert.equal(r.crouches, 0);
});

test('CA-2: 3 crouches are 3 crouches and no jump', () => {
  const r = play(ready(), 10, 2, 10, t => { const k = (t - 2.5) / 2, into = (k - Math.floor(k)) * 2; return t >= 2.5 && k < 3 && into < 0.8 ? { up: -0.45 } : {}; });
  assert.equal(r.crouches, 3); assert.equal(r.jumps, 0);
});

test('CA-3: a child standing with a small tremble for 60 s does not jump or crouch', () => {
  const g = G.create({ aspect: ASPECT });
  const r = play(g, 10, 0, 60, t => ({ up: 0.02 * Math.sin(t * 7.3) * Math.cos(t * 2.9), x: 0.5 + 0.01 * Math.sin(t * 1.7) }));
  assert.equal(r.last.ready, true); assert.equal(r.jumps, 0); assert.equal(r.crouches, 0);
});

test('RN-3: no jump and no crouch before she is ready; ready needs 1 s standing still', () => {
  const g = G.create({ aspect: ASPECT });
  const r = play(g, 10, 0, 0.8, t => (t > 0.3 && t < 0.6 ? { up: 0.3, feetUp: 0.3 } : {}));
  assert.equal(r.last.ready, false); assert.equal(r.jumps, 0);
  const r2 = play(g, 10, 0.8, 2.2, still);
  assert.equal(r2.last.ready, true);
  assert.ok(r2.views.find(v => v.ready).t >= 1.5, 'the second of stillness starts after the movement');
});

test('CA-4: the reading disappears while she jumps: the jump lasts 0.4 s more and then lets go', () => {
  const g = ready();
  play(g, 10, 2, 2.2, () => ({ up: 0.3, feetUp: 0.3 }));
  assert.equal(g.read(null, 2.2).jump, true); assert.equal(g.read(null, 2.4).jump, true, '0.3 s without reading: still jumping');
  assert.equal(g.read(null, 2.7).jump, false, '0.6 s without reading: lets go');
});

test('CA-5: readings that do not count say why, and change no command', () => {
  const g = ready();
  play(g, 10, 2, 2.2, () => ({ up: -0.45 }));
  assert.equal(g.read(person({ up: -0.45 }), 2.2).crouch, true);
  const cut = g.read(person({ seen: 0.2 }), 2.3); assert.equal(cut.ok, false); assert.equal(cut.why, 'cut'); assert.equal(cut.crouch, true);
  assert.equal(g.read(person({ trunk: 0.04 }), 2.35).why, 'far');
  assert.equal(g.read(person({ lean: 80 }), 2.4).why, 'odd');
  assert.equal(g.read(person({ hip: 1.05 }), 2.45).why, 'cut', 'hips below the picture');
  const none = g.read(null, 2.5); assert.equal(none.why, 'none'); assert.equal(none.crouch, true, 'held for 0.4 s');
  const back = g.read(person(), 2.55); assert.equal(back.ok, true); assert.equal(back.why, '');
});

test('CA-6: a child who never stands still is ready after 5 s of good readings', () => {
  const g = G.create({ aspect: ASPECT });
  const move = t => ({ up: 0.3 * Math.sin(t * 2 * Math.PI / 1.3) });
  assert.equal(play(g, 10, 0, 4, move).last.ready, false);
  assert.equal(play(g, 10, 4, 5.6, move).last.ready, true);
});

test('CA-7: a step back is at most 1 jump and she is standing again in 1.3 s; a step forward, 1 crouch and 4.1 s', () => {
  let g = ready();
  let r = play(g, 10, 2, 3.4, () => ({ up: 0.3, feetUp: 0.3 }));
  assert.ok(r.jumps <= 1); assert.equal(r.last.jump, false, 'standing again');
  r = play(g, 10, 3.4, 9, () => ({ up: 0.3, feetUp: 0.3 }));
  assert.equal(r.jumps, 0); assert.equal(r.crouches, 0);
  r = play(g, 10, 9, 13, jumping(9.5, 2, 0.5));   // the new height is the standing height: jumps count from there
  assert.equal(r.jumps, 2);
  g = ready();
  r = play(g, 10, 2, 6.2, () => ({ up: -0.4 }));
  assert.ok(r.crouches <= 1); assert.equal(r.last.crouch, false, 'standing again');
  r = play(g, 10, 6.2, 12, () => ({ up: -0.4 }));
  assert.equal(r.crouches, 0); assert.equal(r.jumps, 0);
});

test('RN-7: jumps in a row that never show the floor between readings do not move the floor up', () => {
  const g = ready();
  // 3 jumps per second for 4 s, read 10 times a second: up, up, down a little (never below the "end of jump")
  const r = play(g, 10, 2, 6, t => { const ph = Math.round(t * 10) % 3; return ph === 2 ? { up: 0.07 } : { up: 0.3, feetUp: 0.3 }; });
  assert.ok(r.jumps >= 1);
  const after = play(g, 10, 6, 9, still);
  assert.equal(after.crouches, 0, 'standing after it is not a crouch'); assert.equal(after.last.jump, false);
});

test('CA-8: she leaves for 6 s and comes back closer: measured again, no false jump or crouch', () => {
  const g = ready();
  let r = play(g, 10, 2, 8, () => null);
  assert.equal(r.last.why, 'none'); assert.equal(r.last.ready, false, 'forgotten after 5 s');
  r = play(g, 10, 8, 8.8, () => ({ trunk: 0.35, hip: 0.7, feet: 0.98 }));
  assert.equal(r.last.ready, false); assert.equal(r.jumps + r.crouches, 0);
  r = play(g, 10, 8.8, 12, () => ({ trunk: 0.35, hip: 0.7, feet: 0.98 }));
  assert.equal(r.last.ready, true); assert.equal(r.jumps + r.crouches, 0);
});

test('CA-9: 5 jumps are 5 jumps at 10 and at 20 readings per second', () => {
  for (const fps of [10, 20]) assert.equal(play(ready(fps), fps, 2, 11, jumping(2.5, 5, 0.2)).jumps, 5, fps + '/s');
});

test('CA-9b: the dip of the landing is not a crouch', () => {
  const g = ready();
  const r = play(g, 20, 2, 5, t => (t >= 2.5 && t < 2.8 ? { up: 0.3, feetUp: 0.3 } : t >= 2.8 && t < 3.0 ? { up: -0.35 } : {}));
  assert.equal(r.jumps, 1); assert.equal(r.crouches, 0);
});

test('RN-4: with the feet in sight, the hip going up without the feet is not a jump (she stretched)', () => {
  const g = ready();
  assert.equal(play(g, 10, 2, 2.5, () => ({ up: 0.2, feetUp: 0 })).jumps, 0);
  const g2 = G.create({ aspect: ASPECT });
  play(g2, 10, 0, 2, () => ({ feetSeen: 0.1 }));
  assert.equal(play(g2, 10, 2, 2.5, () => ({ up: 0.2, feetSeen: 0.1 })).jumps, 1, 'feet out of sight: the hip decides');
});

test('RN-1: the ruler is the trunk: the same jump counts close to the camera and far from it', () => {
  for (const trunk of [0.1, 0.4]) {
    const g = G.create({ aspect: ASPECT }), who = o => Object.assign({ trunk, hip: 0.6, feet: 0.6 + trunk * 1.2 }, o);
    play(g, 10, 0, 2, () => who({}));
    assert.equal(play(g, 10, 2, 8, t => who(jumping(2.5, 3, 0.2)(t))).jumps, 3, 'trunk ' + trunk);
  }
});

test('RN-5: a sway of 0.08 trunk is not a jump, and bending the knees 0.2 trunk is not a crouch', () => {
  const sway = play(ready(), 10, 2, 12, t => ({ up: 0.08 * Math.sin((t - 2) * 2.1), feetUp: 0.08 * Math.sin((t - 2) * 2.1) }));
  assert.equal(sway.jumps, 0); assert.equal(sway.crouches, 0);
  const knees = play(ready(), 10, 2, 10, t => { const into = (t - 2.5) % 2; return t >= 2.5 && into < 0.8 ? { up: -0.2 } : {}; });
  assert.equal(knees.crouches, 0); assert.equal(knees.jumps, 0);
});

test('RN-1: the ruler is the biggest trunk of the last 3 s: a trunk that looks short for a moment does not make a jump easier', () => {
  // she leans to the camera and her trunk looks half as long for 1 s, the hip 0.08 (standing) trunk higher: 0.16 of the short trunk
  const g = ready(), r = play(g, 10, 2, 3, () => ({ trunk: TRUNK / 2, hip: HIP - 0.08 * TRUNK, feet: FEET - 0.08 * TRUNK }));
  assert.equal(r.jumps, 0, 'measured with the trunk she had standing');
  const later = play(g, 10, 3, 8, () => ({ trunk: TRUNK / 2, hip: HIP - 0.08 * TRUNK, feet: FEET - 0.08 * TRUNK }));
  assert.ok(Math.abs(later.last.trunk - TRUNK / 2) < 0.01, 'after 3 s the ruler is the trunk she has now: ' + later.last.trunk);
});

test('RN-2: leaning 20 degrees is still read; lying at 75 degrees is not ("odd")', () => {
  const g = ready();
  assert.equal(g.read(person({ lean: 20 }), 2.1).ok, true);
  const v = g.read(person({ lean: 75 }), 2.2); assert.equal(v.ok, false); assert.equal(v.why, 'odd');
});

test('the position is the hip, mirrored like the TV shows it; "home" is where she stood when she got ready', () => {
  const g = G.create({ aspect: ASPECT });
  const r = play(g, 10, 0, 2, () => ({ x: 0.3 }));
  assert.ok(Math.abs(r.last.x - 0.7) < 1e-9); assert.ok(Math.abs(r.last.home - 0.7) < 1e-9);
  assert.ok(Math.abs(play(g, 10, 2, 2.2, () => ({ x: 0.4 })).last.x - 0.6) < 1e-9);
  assert.ok(Math.abs(g.read(person({ x: 0.4 }), 2.3).home - 0.7) < 1e-9, 'home does not follow her');
});

test('files: the rules are loaded before the reader, kept on the device, and written for the 2021 TV browser', () => {
  const dir = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const html = read('index.html'), a = html.indexOf('src="gestures.js"'), b = html.indexOf('src="esqueleto.js"');
  assert.ok(a > 0 && b > a, 'gestures.js comes before esqueleto.js in the page');
  assert.match(read('sw.js'), /'gestures\.js'/);
  for (const f of ['gestures.js', 'esqueleto.js']) {
    const code = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.ok(!/\?\.[A-Za-z_(\[]|\?\?/.test(code), f + ' has no optional chaining or ??: the 2021 TV browser (Chromium 79) stops on them');
  }
  assert.ok(!/numPoses:\s*2/.test(read('esqueleto.js')), 'each reader looks for one person');
});

// ---- found by the independent review of 0.9.0 ----
test('RN-8: with no reading at all for more than 5 s (the reader was off between two rounds), the standing height is measured again', () => {
  const g = ready();
  // a minute later she is closer to the camera: bigger and lower in the picture
  const r = play(g, 10, 62, 63.5, () => ({ trunk: 0.34, hip: 0.72, feet: 0.99 }));
  assert.equal(r.crouches, 0, 'standing closer is not a crouch');
  assert.equal(r.views[0].ready, false, 'the old standing height is forgotten');
  assert.equal(r.last.ready, true, 'and measured again after a second still');
});
