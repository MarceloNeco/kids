// The turn looked at frame by frame. Spec: docs/specs/purpurina-personagem-pintada.md, sections 23 (RN-83 to RN-90, CM-1 to CM-6) and 24 (RN-91 to RN-94, CM-7 to CM-10).
// Every test draws the look and the pose of the opening screen (glitter dress, tulle skirt, long loose hair, the turn of the runway), besides whatever else it needs.
// Run from the repository root: node --test purpurina-nova/teste/giro.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { open } = require('./apoio/pagina.js');

// what the tests use inside the page: the girl of the opening screen (or another look in the same pose), the moment of the turn in which the head or the hips are at an angle, one whole frame, and what is measured in it
const TOOLS = () => {
  const L = PaintedLook, S = PaintedStage, OPENING = { top: 'glitter', bottom: 'tulle', hair: 'loose', skin: 's3', scene: 'passarela' }, W = 720, H = 1280;
  const made = async more => { const g = await S.girl(L.clean({ ...OPENING, ...more })); await S.backs(g); return g; };
  const pose = (g, u) => S.poseAt(S.ARRIVE + S.SPIN_AT + u, g.arms, 0, g.body, null), deg = (P, k) => (P.angle ? P.angle[k || 'head'] : 0) * 180 / Math.PI;
  const at = (g, d, k) => { let best = 0, far = 1e9; for (let u = 0; u <= S.TURN; u += 0.002) { const e = Math.abs(deg(pose(g, u), k) - d); if (e < far) { far = e; best = u; } } return best; };
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  const frame = (g, P) => { for (const k of [0.3, 0]) { x.clearRect(0, 0, W, H); S.show(x, { g }, k ? { ...P, clock: (P.clock || 0) + k } : P); } return x.getImageData(0, 0, W, H).data; };
  // the turn is really drawn: when the engine gives up, the stage shows the still painting of the front, and every measure below would be of that painting
  const turned = g => { const a = frame(g, pose(g, 0)).slice(), b = frame(g, pose(g, at(g, 90))); let n = 0; for (let k = 3; k < a.length; k += 4) if ((a[k] > 128) !== (b[k] > 128)) n++; return n; };
  const hair = (r, g, b) => r > g + 12 && g > b + 8 && r < 215 && r > 60, lilac = (r, g, b) => b > 120 && b - g > 20 && r - g > 0 && b >= r - 10, skin = (r, g, b) => r > 170 && r - g > 35 && g - b > 10 && g > 100;
  // a painting pulled sideways: the share of the full points of a box (of one colour, if asked) that are in a stretch of 12 points or more, along the row, of the same colour
  const smear = (d, [x0, y0, x1, y1], pick) => { let all = 0, bad = 0; for (let y = y0; y < y1; y++) { let run = 0; for (let px = x0; px <= x1; px++) { const k = (y * W + px) * 4, ok = px < x1 && d[k + 3] > 250 && (!pick || pick(d[k], d[k + 1], d[k + 2])); if (ok) all++; const same = ok && run && Math.abs(d[k] - d[k - 4]) + Math.abs(d[k + 1] - d[k - 3]) + Math.abs(d[k + 2] - d[k - 2]) <= 3; if (same) run++; else { if (run >= 12) bad += run; run = ok ? 1 : 0; } } } return { all, share: bad / Math.max(1, all) }; };
  const count = (d, [x0, y0, x1, y1], pick) => { let n = 0; for (let y = y0; y < y1; y++) for (let px = x0; px < x1; px++) { const k = (y * W + px) * 4; if (d[k + 3] > 250 && pick(d[k], d[k + 1], d[k + 2])) n++; } return n; };
  // points that are neither there nor not there
  const faint = d => { let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 60 && d[k] < 200) n++; return n; };
  // points of skin lighter than the skin 5 points to the left and to the right of them: the inside of the arm seen through a hole
  const spots = (d, [x0, y0, x1, y1]) => { let n = 0; const lum = k => 0.3 * d[k] + 0.6 * d[k + 1] + 0.1 * d[k + 2], is = k => d[k + 3] > 250 && skin(d[k], d[k + 1], d[k + 2]); for (let y = y0; y < y1; y++) for (let px = x0 + 5; px < x1 - 5; px++) { const k = (y * W + px) * 4; if (is(k) && is(k - 20) && is(k + 20) && lum(k) > Math.max(lum(k - 20), lum(k + 20)) + 10) n++; } return n; };
  // the stretches of a row in which she is
  const runs = (d, y) => { const out = []; let l = -1; for (let px = 0; px <= W; px++) { const on = px < W && d[(y * W + px) * 4 + 3] > 128; if (on && l < 0) l = px; if (!on && l >= 0) { out.push([l, px]); l = -1; } } return out; };
  // the most see-through moment between two angles of the head, 120 moments in a second, and how it is just before
  const clearest = (g, from, to) => { const a = at(g, from), b = at(g, to); let most = 0, when = 0, n = 0; for (let u = a; u <= b; u += 1 / 120) { const P = pose(g, u), k = faint(frame(g, P)); n++; if (k > most) { most = k; when = Math.round(deg(P)); } } return { most, when, n, rest: faint(frame(g, pose(g, a))) }; };
  // the points of a box that are not the same in two frames: there in one and not in the other, or of another colour
  const changed = (a, b, [x0, y0, x1, y1]) => { let n = 0; for (let y = y0; y < y1; y++) for (let px = x0; px < x1; px++) { const k = (y * W + px) * 4; if ((a[k + 3] > 128) !== (b[k + 3] > 128) || a[k + 3] > 128 && Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 60) n++; } return n; };
  // how the face changes between two angles of the head, 960 moments in a second: the biggest change from a moment to the next, and in how many moments the face changes more than a tenth of that
  const steps = (g, from, to) => { const box = from < 180 ? [360, 110, 560, 300] : [160, 110, 360, 300], list = []; let last = null; for (let u = at(g, from); u <= at(g, to); u += 1 / 960) { const d = frame(g, pose(g, u)).slice(); if (last) list.push(changed(last, d, box)); last = d; } const most = Math.max(...list); return { n: list.length, most, big: list.filter(v => v > 0.1 * most).length }; };
  // a strip of the face left at the edge of the head seen from behind. Where the face was going (her right edge): the dark points in the 40 points just inside the outline, rows 120 to 262
  const rim = d => { let n = 0; for (let y = 120; y < 262; y++) { const q = runs(d, y).filter(q => q[0] < 420 && q[1] > 300).pop(); if (!q) continue; for (let i = 0; i < 40; i++) { const k = (y * W + q[1] - 1 - i) * 4; if (d[k] < 105 && d[k] > d[k + 2]) n++; } } return n; };
  // and where the face is coming back (the other edge): the points of a box that are in a stretch of 6 points or more of almost one colour along the row (the strip is the painting of the front pulled wide)
  const pulled = (d, [x0, y0, x1, y1]) => { let bad = 0; for (let y = y0; y < y1; y++) { let run = 0; for (let px = x0; px <= x1; px++) { const k = (y * W + px) * 4, ok = px < x1 && d[k + 3] > 250, same = ok && run && Math.abs(d[k] - d[k - 4]) + Math.abs(d[k + 1] - d[k - 3]) + Math.abs(d[k + 2] - d[k - 2]) <= 6; if (same) run++; else { if (run >= 6) bad += run; run = ok ? 1 : 0; } } } return bad; };
  window.T = { made, pose, deg, at, frame, turned, hair, lilac, skin, smear, count, faint, spots, runs, clearest, changed, steps, rim, pulled };
};
const bench = fn => open({ enter: false, ctx: { viewport: { width: 900, height: 900 } } }, async pg => { await pg.waitForFunction(() => window.PaintedStage && window.PaintedLook); await pg.evaluate('(' + TOOLS.toString() + ')()'); await fn(pg); });
const drawn = r => { assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned; if (process.env.SHOW) console.log(JSON.stringify(r)); };
// the other look of these tests, in the same pose: bare arms and trousers with a weave
const JEANS = { top: 'ruffle', bottom: 'jeans' };

test('CM-1: from the side and from behind the painting is not pulled into lines (long hair, sleeves, trousers)', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async other => {
      const g = await T.made(), j = await T.made(other), out = { turned: Math.min(T.turned(g), T.turned(j)), wears: j.look && [j.look.top, j.look.bottom] };
      for (const d of [131, 141, 150]) out['hair ' + d] = T.smear(T.frame(g, T.pose(g, T.at(g, d))), [150, 40, 570, 520], T.hair);
      for (const d of [80, 90, 100]) out['legs ' + d] = T.smear(T.frame(j, T.pose(j, T.at(j, d, 'hips'))), [150, 700, 570, 1120]);
      for (const d of [38, 45, 52]) out['sleeves ' + d] = T.smear(T.frame(g, T.pose(g, T.at(g, d))), [100, 300, 620, 470], T.lilac);
      return out;
    }, JEANS);
    drawn(r);
    // measured before: hair 0.05 to 0.09, trousers 0.27 to 0.32, sleeves 0.005 to 0.007; after: 0.001, 0.02 and none
    for (const k in r) { if (!/ /.test(k)) continue; const most = k.startsWith('hair') ? 0.02 : k.startsWith('legs') ? 0.08 : 0.002; assert.ok(r[k].all > 3000, k + ': nothing to measure: ' + r[k].all); assert.ok(r[k].share <= most, [k, 'pulled sideways', r[k].share.toFixed(3), 'at most', most].join(' ')); }
  });
});

test('CM-2: from the side the arm is closed: no light points along it', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async other => {
      const g = await T.made(), j = await T.made(other), out = { turned: Math.min(T.turned(g), T.turned(j)) };
      for (const d of [55, 65]) { out['opening ' + d] = T.spots(T.frame(g, T.pose(g, T.at(g, d, 'hips'))), [150, 330, 570, 760]); out['bare ' + d] = T.spots(T.frame(j, T.pose(j, T.at(j, d, 'hips'))), [150, 330, 570, 760]); }
      return out;
    }, JEANS);
    drawn(r);
    // measured before: 71 to 122 with the dress, 527 to 619 with the blouse; after: 13 to 15 and 51 to 63 (the light of the painting itself); with the depth read one row aside again, 222 with the blouse
    for (const k in r) { const most = k.startsWith('opening') ? 45 : 120; assert.ok(r[k] <= most, [k, 'light points on the arm', r[k], 'at most', most].join(' ')); }
  });
});

test('CM-3: while the head goes from the side to the back, the long hair does not cover her chest', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made(), out = { turned: T.turned(g) }, box = [365, 340, 440, 470], was = T.count(T.frame(g, T.pose(g, T.at(g, 110))), box, T.lilac); out.was = was;
      for (const way of [1, -1]) for (let d = 112; d <= 124; d += 2) { const P = T.pose(g, T.at(g, way > 0 ? d : 360 - d)); out[(way > 0 ? 'going ' : 'back ') + d] = T.count(T.frame(g, P), way > 0 ? box : [720 - box[2], box[1], 720 - box[0], box[3]], T.lilac) / was; }
      return out;
    });
    drawn(r);
    assert.ok(r.was > 2000, 'no dress to measure: ' + r.was);
    // measured before: 0.07 to 0.32 from 120 degrees on; after: 0.5 or more (what is missing is her own arm, that passes in front of the dress as she turns)
    for (const k in r) if (/ /.test(k)) assert.ok(r[k] >= 0.4, [k, 'of the front of the dress is seen', r[k].toFixed(2), 'at least 0.4'].join(' '));
  });
});

test('CM-4: in the two changes of the head, going and coming back, nothing of her is see-through', { timeout: 900000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made(), out = { turned: T.turned(g) };
      for (const [name, a, b] of [['front going', 50, 68], ['back going', 110, 130], ['back coming', 230, 250], ['front coming', 292, 310]]) out[name] = T.clearest(g, a, b);
      return out;
    });
    drawn(r);
    // measured before: 3600 and 11800 points more than at rest; after: about 600 (the soft border of what comes and goes)
    for (const k in r) { const m = r[k]; assert.ok(m.n > 8, k + ': only ' + m.n + ' moments looked at'); assert.ok(m.most <= m.rest + 1500, [k, 'at', m.when, 'see-through points', m.most, 'at rest', m.rest].join(' ')); }
  });
});

test('CM-5: from the side the hips are at least half as wide as from the front', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async other => {
      const g = await T.made(), j = await T.made(other), out = { turned: Math.min(T.turned(g), T.turned(j)) };
      for (const [name, who] of [['opening', g], ['trousers', j]]) { const front = T.frame(who, T.pose(who, 0)), side = T.frame(who, T.pose(who, T.at(who, 90, 'hips')));
        for (let y = 540; y <= 660; y += 40) { const mid = T.runs(front, y).find(q => q[0] < 360 && q[1] > 360); out[name + ' ' + y] = [mid ? mid[1] - mid[0] : 0, T.runs(side, y).reduce((m, q) => Math.max(m, q[1] - q[0]), 0)]; } }
      return out;
    }, JEANS);
    drawn(r);
    // measured before, with trousers: 0.45 at row 620 and 0.47 at row 660
    for (const k in r) { const [front, side] = r[k]; assert.ok(front > 100, k + ': no trunk from the front: ' + front); assert.ok(side >= 0.5 * front, [k, 'from the side', side, 'from the front', front].join(' ')); }
  });
});

test('CM-6: from the side the two legs are told apart: the far one is darker', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async other => {
      const g = await T.made(), j = await T.made(other), out = { turned: Math.min(T.turned(g), T.turned(j)) };
      // the light of the third of the legs at each side, from the knee down
      const sides = d => { let l = 0, ln = 0, r = 0, rn = 0; for (let y = 900; y < 1040; y++) { const q = T.runs(d, y).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0]; if (!q) continue; const w = q[1] - q[0]; for (let px = q[0] + 4; px < q[1] - 4; px++) { const k = (y * 720 + px) * 4, v = 0.3 * d[k] + 0.6 * d[k + 1] + 0.1 * d[k + 2]; if (px < q[0] + w * 0.3) { l += v; ln++; } else if (px > q[1] - w * 0.3) { r += v; rn++; } } } return [l / ln, r / rn]; };
      for (const [name, who] of [['opening', g], ['trousers', j]]) out[name + ' side'] = sides(T.frame(who, T.pose(who, T.at(who, 90, 'hips'))));
      return out;
    }, JEANS);
    drawn(r);
    // measured before: 1 % and 3 % apart; after: 8 % and 9 %
    for (const k of ['opening side', 'trousers side']) { const [a, b] = r[k], apart = Math.abs(a - b) / Math.max(a, b); assert.ok(apart >= 0.05, [k, 'the light of the two legs', a.toFixed(1), b.toFixed(1), 'apart', apart.toFixed(3)].join(' ')); }
  });
});

test('CM-7: on the way back the long hair is no dark block behind her far shoulder, and on the way in the lock is still there', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made({ head: 'bow' }), out = { turned: T.turned(g) }, dark = (r, gg, b) => T.hair(r, gg, b) && r < 170;
      for (const d of [305, 311, 316, 321]) out['back ' + d] = T.count(T.frame(g, T.pose(g, T.at(g, d))), [360, 330, 720, 480], dark);
      for (const d of [33, 38]) out['in ' + d] = T.count(T.frame(g, T.pose(g, T.at(g, d))), [0, 330, 360, 480], dark);
      return out;
    });
    drawn(r);
    // with a bow on: without anything on the head, half turned she has the painting of three quarters, and its long hair is no block (section 25)
    // measured before: 8617, 7848, 6450 and 5014 dark points of hair beside her back on the way back; after: 3526, 2783, 1847 and 1106. On the way in, 2544 and 2700 before and after
    for (const k in r) { if (k.startsWith('back')) assert.ok(r[k] <= 4500, [k, 'dark points of hair behind her far shoulder', r[k], 'at most 4500'].join(' ')); else assert.ok(r[k] >= 2000, [k, 'the lock behind her shoulder on the way in', r[k], 'at least 2000'].join(' ')); }
  });
});

test('CM-8: in the changes of the head the face is of one painting or of the other: it changes from one moment to the next, never half and half', { timeout: 900000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = { turned: 1e9 };
      for (const [name, more] of [['opening', {}], ['boy', { who: 'boy', hair: 'afro' }], ['bob with glasses', { hair: 'bob', head: 'bow', glasses: 'heart' }]]) { const g = await T.made(more); out.turned = Math.min(out.turned, T.turned(g));
        for (const [a, b] of name === 'opening' ? [[52, 60], [119, 127], [233, 241], [300, 308]] : [[52, 60], [300, 308]]) out[name + ' ' + a] = T.steps(g, a, b); }
      return out;
    });
    drawn(r);
    // measured before: the face changed over 6 to 19 moments in a row (the curtain crossed eyes, nose and mouth); after: in 1
    for (const k in r) { const m = r[k]; assert.ok(m.n > 25, k + ': only ' + m.n + ' moments looked at'); assert.ok(m.big <= 2, [k, 'the face changed along', m.big, 'moments, at most 2 (the biggest change:', m.most, 'points)'].join(' ')); assert.ok(m.most >= 3000, k + ': the face did not change: ' + m.most); }
  });
});

test('CM-9: seen from behind, no strip of the face is left at the edge of the head', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made(), out = { turned: T.turned(g) };
      for (const d of [126, 129, 133]) { out['going ' + d] = T.rim(T.frame(g, T.pose(g, T.at(g, d)))); out['coming ' + (360 - d)] = T.pulled(T.frame(g, T.pose(g, T.at(g, 360 - d))), [240, 120, 330, 262]); }
      return out;
    });
    drawn(r);
    // measured before: 1043 to 1204 dark points going and 233 to 507 pulled points coming back; after: 748 to 786 (the shade of the painting of the back itself) and 0 to 6
    for (const k in r) { const most = k.startsWith('going') ? 900 : 100; assert.ok(r[k] <= most, [k, k.startsWith('going') ? 'dark points at the edge where the face was' : 'points pulled sideways at the edge where the face comes back', r[k], 'at most', most].join(' ')); }
  });
});
test('CM-10: seen from the front, a tall hat is whole before the first turn: the frame is the same before and after a turn was drawn', { timeout: 600000 }, async () => {
  // nothing of the page draws by itself here, so the first thing the engine draws is the frame of the test
  await open({ enter: false, ctx: { viewport: { width: 900, height: 900 } }, init: () => { window.requestAnimationFrame = () => 0; } }, async pg => {
    await pg.waitForFunction(() => window.PaintedStage && window.PaintedLook); await pg.evaluate('(' + TOOLS.toString() + ')()');
    const r = await pg.evaluate(async () => {
      const S = PaintedStage, girls = {}, before = {}, out = { turned: 1e9 }, front = g => T.frame(g, S.idleAt(3, g.arms, 0, g.body, null));
      for (const head of ['straw', 'unicorn']) { girls[head] = await T.made({ head, headSize: 4 }); before[head] = front(girls[head]).slice(); }
      for (const head in girls) out.turned = Math.min(out.turned, T.turned(girls[head]));
      for (const head in girls) { const a = before[head], b = front(girls[head]); let n = 0, paint = 0; for (let k = 0; k < a.length; k += 4) { if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2] || a[k + 3] !== b[k + 3]) n++; if (k < 720 * 30 * 4 && b[k + 3] > 128) paint++; } out[head] = n; out[head + ' top'] = paint; }
      return out;
    });
    drawn(r);
    // measured before: straw 3706 points, unicorn 596, all in the first 30 rows
    for (const head of ['straw', 'unicorn']) { assert.ok(r[head + ' top'] > 200, head + ': the hat does not reach the top of the picture, nothing to measure: ' + r[head + ' top']); assert.equal(r[head], 0, head + ': the front frame changed after the first turn, points: ' + r[head]); }
  });
});
