// The audience of the runway and the shadow under each shoe. Spec: docs/specs/purpurina-personagem-pintada.md, section 27 (RN-111 to RN-117, PL-1 to PL-8).
// Run from the repository root: node --test purpurina-nova/teste/plateia.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { open, game } = require('./apoio/pagina.js');
let C = null; try { C = require('../painted-crowd.js'); } catch { /* not there yet: every test says so */ }
require('../painted-look.js');
const HEADS = globalThis.PaintedLook.HAIRS.map(h => h.id).sort();
const webp = f => { const b = fs.readFileSync(f); const t = b.toString('ascii', 12, 16); return t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
// she walks for 9 seconds and stops in front (the same rule the stage gives: the row of her feet and whether she has stopped)
const HER = { y: t => 634 + 558 * 2300 / (2300 + Math.max(0, 9 - t) * 300), still: t => t > 9 };

test('PL-1: twelve children, the heads of the game, and the hall without its empty chairs: small, kept for no internet, every patch inside', () => {
  assert.ok(C, 'there is no painted-crowd.js'); assert.deepEqual(Object.keys(C.CROWD).sort(), HEADS);
  const sw = fs.readFileSync(path.join(game, 'sw.js'), 'utf8'); let all = 0;
  for (const id of HEADS) {
    const f = path.join(game, 'painted', 'crowd-' + id + '.webp'), n = fs.statSync(f).size, [W, H] = webp(f), c = C.CROWD[id]; all += n; assert.ok(n <= 46 * 1024, id + ' weighs ' + n); assert.ok(sw.includes("'painted/crowd-" + id + ".webp'"), id + ' is not kept');
    assert.ok(c.w <= W && c.h <= H && c.sole <= c.h, id); for (const s of ['hands', 'shut', 'turned']) { const [x, y, w, h, X, Y] = c[s]; assert.ok(x >= c.w && x + w <= W && y + h <= H && X >= 0 && Y >= 0 && X + w <= c.w && Y + h <= c.h, id + ' ' + s); }
  }
  assert.ok(all <= 480 * 1024, 'the twelve weigh ' + all); for (const f of ['fundos/passarela-vazia.webp', 'painted-crowd.js']) assert.ok(sw.includes("'" + f + "'"), f + ' is not kept'); assert.ok(fs.statSync(path.join(game, 'fundos/passarela-vazia.webp')).size < 70 * 1024);
});

test('PL-2: the seats: both sides, nobody twice, nobody on the runway, every face seen, on any screen', () => {
  assert.ok(C, 'there is no painted-crowd.js');
  for (let U = 560; U <= 2600; U += 20) {
    const l = C.seats(U).map(q => { const c = C.CROWD[q.id], w = c.w * q.s, h = c.sole * q.s; return { ...q, l: q.x - w / 2, r: q.x + w / 2, top: q.y - h, w, h }; }); assert.ok(l.length >= (U >= 1200 ? 12 : U >= 640 ? 6 : 3), U + ': ' + l.length); assert.equal(new Set(l.map(q => q.id)).size, l.length, U + ': somebody twice');
    for (const side of [-1, 1]) assert.ok(l.filter(q => Math.sign(q.x - U / 2) === side).length >= (U >= 640 ? 3 : 1), U + ': a side is empty');
    l.forEach((q, i) => {
      if (i) assert.ok(q.y >= l[i - 1].y, U + ': the nearer are drawn last'); const left = q.x < U / 2, toe = left ? U / 2 - q.r : q.l - U / 2; assert.ok(toe >= C.edge(U, q.y) - 10, [U, q.id, 'is on the runway', Math.round(toe), Math.round(C.edge(U, q.y))].join(' '));
      assert.equal(q.flip, !left, 'looks at the runway'); const out = left ? Math.max(0, -q.l) : Math.max(0, q.r - U); assert.ok(out <= 0.5 * q.w + 1, [U, q.id, 'is out of the screen', Math.round(out / q.w * 100) + ' %'].join(' '));
      // the face: the front half of the head. Points of it that no nearer child covers (head as a round, body as a box)
      const a = left ? q.l + q.w * 0.22 : q.l + q.w * 0.38, b = a + q.w * 0.4, y0 = q.top + q.h * 0.12, y1 = q.top + q.h * 0.38; let free = 0, n = 0;
      for (let X = a; X <= b; X += q.w / 30) for (let Y = y0; Y <= y1; Y += q.h / 40) { n++; if (!l.slice(i + 1).some(p => { const u = (X - p.l) / p.w, v = (Y - p.top) / p.h, m = p.x < U / 2 ? u : 1 - u; return ((m - 0.36) / 0.34) ** 2 + ((v - 0.2) / 0.2) ** 2 < 1 || v > 0.38 && v < 1 && m > 0.05 && m < 0.85; })) free++; }
      assert.ok(free / n >= 0.3, [U, q.id, 'only', Math.round(100 * free / n), '% of the face is seen'].join(' '));
    });
  }
});

test('PL-3 and PL-4: everybody is alive, each one in its own time, and the faces follow her behind a blink', () => {
  assert.ok(C, 'there is no painted-crowd.js'); const seats = C.seats(1280), D = 1 / 60, N = 40 * 60, all = seats.map(q => Array.from({ length: N }, (_, i) => C.doing(q, i * D, HER)));
  const runs = (l, f) => { const o = []; let n = 0; for (const d of l) { if (f(d)) n++; else { if (n) o.push(n * D); n = 0; } } if (n) o.push(n * D); return o; };
  seats.forEach((q, i) => {
    const l = all[i], kind = C.KIND[q.id] || 'clap', shut = runs(l, d => d.shut), hands = runs(l, d => d.hands); assert.ok(shut.length >= 5, q.id + ' blinks ' + shut.length + ' times'); assert.ok(Math.max(...shut) <= 0.3, q.id + ' keeps the eyes shut for ' + Math.max(...shut));
    if (kind === 'clap') assert.ok(hands.length >= 40, q.id + ' claps ' + hands.length); if (kind === 'photo') { const f = runs(l, d => d.flash > 0); assert.ok(f.length >= 4, q.id + ' takes ' + f.length + ' photos'); assert.ok(l.every(d => !d.flash || d.hands), 'the phone is up in the photo'); } if (kind === 'wave' || kind === 'cheer') assert.ok(hands.length >= 6, q.id + ' moves the arms ' + hands.length);
    const pass = Math.ceil(l.findIndex((_, n) => HER.y(n * D) > q.y) / 60 * 60); assert.ok(l.slice(0, Math.max(0, pass)).every(d => !d.turned), q.id + ' turned before she passed'); const late = l.slice(13 * 60); assert.ok(late.filter(d => d.turned).length > (kind === 'clap' ? 0.55 : 0.3) * late.length, q.id + ' looks at her only ' + late.filter(d => d.turned).length / late.length);
    if (kind === 'clap') for (let n = 1; n < N; n++) if (l[n].turned !== l[n - 1].turned) assert.ok(l[n].shut || l[n - 1].shut, q.id + ': the head jumped with the eyes open at ' + (n * D).toFixed(2));
  });
  const kinds = new Set(Object.values(C.KIND)); assert.deepEqual([...kinds].sort(), ['cheer', 'photo', 'wave']); assert.equal(Object.values(C.KIND).filter(k => k === 'photo').length, 3);
  const clap = seats.map((q, i) => [q, all[i]]).filter(([q]) => !C.KIND[q.id]).map(x => x[1]); let together = 0; for (let n = 10 * 60; n < N; n++) if (clap.every(l => l[n].hands === clap[0][n].hands)) together++; assert.ok(together < 0.1 * (N - 600), 'they clap as one');
});

const TOOLS = () => {
  const S = PaintedStage, L = PaintedLook, wait = t => new Promise(f => setTimeout(f, t));
  window.T = { wait, stage: async (who, o) => { const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:180px;height:320px'; document.body.append(cv); const s = S.start(cv, { mode: 'show', look: L.fresh({ who, age: 'kid' }), ...o }); for (let i = 0; i < 400 && !s.ready; i++) await wait(50); s.held = true; return s; },
    shot: (s, at, w, h) => { const c = document.createElement('canvas'); c.width = w || 360; c.height = h || 640; const x = c.getContext('2d', { willReadFrequently: true }); s.paint(x, c.width, c.height, { at }); return x.getImageData(0, 0, c.width, c.height).data; },
    differ: (a, b, w, in_) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (in_(i / 4 % w, Math.floor(i / 4 / w)) && Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; } };
};
const bench = (fn, o) => open({ enter: false, ctx: { viewport: { width: 500, height: 700 } }, ...o }, async pg => { await pg.evaluate('(' + TOOLS.toString() + ')()'); await fn(pg); });

test('PL-5 and PL-8: on the runway of a phone there are people on both sides, alive, never over her, and they cost little', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const C = window.PaintedCrowd; if (!C) return null; const was = C.draw; let on = false, calls = 0; C.draw = (...a) => { if (on) { calls++; was(...a); } }; const s = await T.stage('girl'); on = true; for (let i = 0; i < 200 && !calls; i++) { s.paint(document.createElement('canvas').getContext('2d'), 36, 64, { at: 1 }); await T.wait(50); } const o = {};
      for (const at of [3, 7, 11.4]) { T.shot(s, at); const full = T.shot(s, at); on = false; T.shot(s, at); const empty = T.shot(s, at); on = true; const next = T.shot(s, at + 0.15), next2 = T.shot(s, at + 0.3); on = false; const e2 = T.shot(s, at + 0.15); on = true; const side = k => (x, y) => y > 290 && (k < 0 ? x < 90 : x > 270);
        o[at] = { left: T.differ(full, empty, 360, side(-1)), right: T.differ(full, empty, 360, side(1)), middle: T.differ(full, empty, 360, (x, y) => x > 135 && x < 225), alive: Math.max(T.differ(full, next, 360, (x, y) => side(-1)(x, y) || side(1)(x, y)), T.differ(next, next2, 360, (x, y) => side(-1)(x, y) || side(1)(x, y))), still: T.differ(empty, e2, 360, (x, y) => side(-1)(x, y) || side(1)(x, y)) }; }
      // what it costs: the best of three rounds each, one after the other
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d'), time = v => { on = v; const a = performance.now(); for (let i = 0; i < 20; i++) s.paint(x, 720, 1280, { at: 3 + i / 20 }); x.getImageData(0, 0, 1, 1); return performance.now() - a; }; time(true); const a = [], b = []; for (let i = 0; i < 3; i++) { a.push(time(true)); b.push(time(false)); } o.cost = Math.min(...a) / Math.min(...b); return o;
    });
    assert.ok(r, 'there is no audience'); if (process.env.SHOW) console.log(JSON.stringify(r));
    for (const at of [3, 7, 11.4]) { assert.ok(r[at].left > 1500 && r[at].right > 1500, at + ': people on both sides ' + r[at].left + ' ' + r[at].right); assert.equal(r[at].middle, 0, at + ': somebody is over her'); assert.ok(r[at].alive > 60, at + ': nobody moves ' + r[at].alive); }
    assert.ok(r.cost <= 1.35, 'the audience costs ' + r.cost.toFixed(2));
  });
});

test('PL-6: without their paintings the show goes on; with less motion they stand still', { timeout: 120000 }, async () => {
  await bench(async pg => { const r = await pg.evaluate(async () => { const s = await T.stage('girl'); await T.wait(500); const d = T.shot(s, 9); let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return { ready: s.ready, n, has: !!window.PaintedCrowd }; }); assert.ok(r.has, 'there is no audience'); assert.ok(r.ready && r.n > 360 * 640 * 0.99, 'the runway was not drawn'); }, { route: pg => pg.route(/painted\/crowd-/, q => q.abort()) });
  await bench(async pg => { const r = await pg.evaluate(async () => { const s = await T.stage('girl', { calm: true }); let a = null; for (let i = 0; i < 100; i++) { a = T.shot(s, 9); const C = PaintedCrowd, was = C.draw; C.draw = () => {}; const e = T.shot(s, 9); C.draw = was; if (T.differ(a, e, 360, () => true) > 1500) break; a = null; await T.wait(50); } return a ? [1, 2, 5, 9.7].map(t => T.differ(a, T.shot(s, 9 + t), 360, (x, y) => y > 290 && (x < 90 || x > 270))) : null; }); assert.ok(r, 'no audience with less motion'); assert.ok(r.every(n => n === 0), 'they move: ' + r); });
});

// PL-9 to PL-11: what the independent review found, each one red before its fix
test('PL-9: when nothing moves (less motion, or no WebGL) she stands in front and the faces look at her', { timeout: 120000 }, async () => {
  const noGL = () => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (n, o) { return /webgl/.test(n) ? null : get.call(this, n, o); }; };
  for (const [name, o, init] of [['less motion', { calm: true }, null], ['no WebGL', {}, noGL]]) await bench(async pg => {
    const r = await pg.evaluate(async o => {
      const C = PaintedCrowd, was = C.draw, s = await T.stage('girl', o); let calls = 0; C.draw = (...a) => { calls++; was(...a); }; for (let i = 0; i < 200 && !calls; i++) { T.shot(s, 0.5, 36, 64); await T.wait(50); }
      const now = T.shot(s, 0.5); C.draw = (x, U, t, her, l, calm) => was(x, U, t, { y: () => 0, still: her.still }, l, calm); const away = T.shot(s, 0.5); return { calls, looks: T.differ(now, away, 360, () => true) };
    }, o);
    if (process.env.SHOW) console.log(name, JSON.stringify(r)); assert.ok(r.calls, name + ': no audience'); assert.ok(r.looks > 800, name + ': nobody looks at her ' + r.looks);
  }, init ? { init } : {});
});

test('PL-10: the audience is in the photo and in the GIF too', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const C = PaintedCrowd, was = C.draw, s = await T.stage('girl'); let calls = 0; C.draw = (...a) => { calls++; was(...a); }; for (let i = 0; i < 200 && !calls; i++) { T.shot(s, 9, 36, 64); await T.wait(50); }
      const shot = () => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const x = c.getContext('2d'); s.paint(x, 360, 640, { at: 9, clean: true }); return x.getImageData(0, 0, 360, 640).data; }; const full = shot(); C.draw = () => {}; return T.differ(full, shot(), 360, () => true); });
    assert.ok(r > 1500, 'nobody in the photo: ' + r);
  });
});

test('PL-11: a child is drawn once for each thing it does, only the last ones are kept, and none after the runway is closed', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const C = PaintedCrowd, was = C.draw, s = await T.stage('girl'); let calls = 0; C.draw = (...a) => { calls++; was(...a); }; for (let i = 0; i < 200 && !calls; i++) { T.shot(s, 9, 36, 64); await T.wait(50); } C.draw = was;
      const x = document.createElement('canvas').getContext('2d'), make = document.createElement.bind(document), run = () => { let n = 0; document.createElement = (k, ...a) => { const c = make(k, ...a); if (k === 'canvas') n++; return c; }; for (let i = 0; i < 30; i++) s.paint(x, 720, 1280, { at: 9 + i / 60 }); document.createElement = make; return n; }; run(); const again = run();
      const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const y = c.getContext('2d'); let most = 0; for (let t = 0; t < 40; t += 0.1) { s.paint(y, 1600, 900, { at: t }); most = Math.max(most, C.kept ? C.kept() : 999); } s.stop(); return { again, most, after: C.kept ? C.kept() : 999 }; });
    if (process.env.SHOW) console.log(JSON.stringify(r)); assert.ok(r.again <= 2, 'the same half second again makes ' + r.again + ' pictures'); assert.ok(r.most <= 36, 'kept at once: ' + r.most); assert.equal(r.after, 0, 'kept after the runway is closed');
  });
});

test('PL-7: the shadow of each shoe is under its sole, also with the foot turned out', { timeout: 120000 }, async () => {
  await bench(async pg => {
    for (const who of ['girl', 'boy']) {
      const l = await pg.evaluate(async who => {
        const s = await T.stage(who), S = PaintedStage, c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true }), out = [], g = { g: await S.girl(PaintedLook.fresh({ who, age: 'kid' })) };
        // where the shadows are drawn: the small flat rounds of the two feet (the third, wide, is of the whole body)
        const spots = []; let at = null; const tr = x.translate.bind(x), sc = x.scale.bind(x); x.translate = (a, b) => { at = [a, b]; tr(a, b); }; x.scale = (a, b) => { if (at && a / b > 2.6 && b > 8 && b < 30) spots.push([at[0], at[1], a]); at = null; sc(a, b); };
        for (const t of [10.3, 11, 17, 18.5, 24, 26]) { spots.length = 0; s.paint(x, 720, 1280, { at: t }); const shade = spots.slice(-2).map(q => q[0]).sort((a, b) => a - b);
          // the soles: the lowest rows of each shoe, she alone on a clear picture
          const P = s.people(t)[0], k = P.s, b = document.createElement('canvas'); b.width = 720; b.height = 1280; const y = b.getContext('2d', { willReadFrequently: true }); S.show(y, { g: P.g }, P.P); const d = y.getImageData(0, 0, 720, 1280).data, mid = (P.P.anL[0] + P.P.anR[0]) / 2, soles = [[0, mid], [mid, 720]].map(([a, z]) => { let low = 0; for (let Y = 1279; Y > 900 && !low; Y--) for (let X = Math.ceil(a); X < z; X++) if (d[(Y * 720 + X) * 4 + 3] > 200) { low = Y; break; } let n = 0, m = 0; for (let Y = low - 26; Y <= low; Y++) for (let X = Math.ceil(a); X < z; X++) if (d[(Y * 720 + X) * 4 + 3] > 200) { n++; m += X; } return P.x + (m / n - 360) * k; });
          out.push({ t, turn: [P.P.turnL, P.P.turnR].map(v => +v.toFixed(2)), off: shade.map((v, i) => Math.round(v - soles[i])) }); }
        return out;
      }, who);
      if (process.env.SHOW) console.log(who, JSON.stringify(l)); assert.ok(who === 'boy' || l.some(q => Math.max(...q.turn.map(Math.abs)) > 0.35), who + ': no foot was turned out'); for (const q of l) { assert.equal(q.off.length, 2, 'two shadows'); assert.ok(q.off.every(v => Math.abs(v) <= 12), who + ' at ' + q.t + ': the shadows are ' + q.off + ' from the soles'); }
    }
  });
});
