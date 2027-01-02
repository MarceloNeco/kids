// The head half turned to you (three quarters) in the turn. Spec: docs/specs/purpurina-personagem-pintada.md, section 25 (RN-95 to RN-102, CN-1 to CN-10).
// Run from the repository root: node --test purpurina-nova/teste/quarto.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-look.js');
const L = globalThis.PaintedLook;
const { open, game } = require('./apoio/pagina.js');
const HEADS = L.HAIRS.map(h => [h.who === 'boy' ? 'boy' : 'girl', h.id]);

// what the tests use inside the page: a look made and its back ready, the moment of the turn in which the head is at an angle, one frame drawn above the shoulders, and the same frame as it was before the painting of three quarters
const TOOLS = () => {
  const L = PaintedLook, S = PaintedStage, ROWS = 300;
  const made = async (who, hair, more) => { const e = L.clean({ ...L.fresh({ who, age: L.AGES[2].id }), hair, skin: 's6', hairColor: 'pink', ...more }), g = await S.girl(e); await S.backs(g); return g; };
  const pose = (g, u) => S.idleAt(5 + u, g.arms, 0, g.body, u), head = P => (P.angle ? P.angle.head : 0) * 180 / Math.PI;
  const at = (g, deg) => { let best = 0, d = 1e9; for (let u = 0; u <= S.TURN; u += 0.004) { const k = Math.abs(head(pose(g, u)) - deg); if (k < d) { d = k; best = u; } } return best; };
  const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true });
  const draw = (g, P, rows) => { for (const k of [0.3, 0]) { x.clearRect(0, 0, 720, 1280); S.show(x, { g }, k ? { ...P, clock: (P.clock || 0) + k } : P); } return x.getImageData(0, 0, 720, rows || ROWS).data; };
  const bare = (g, P) => { const b = g.pieces.behind, keep = b.quarter; delete b.quarter; try { return draw(g, P); } finally { if (keep) b.quarter = keep; } };
  const skin = (r, g, b) => Math.abs(r - 95) < 45 && Math.abs(g - 56) < 34 && Math.abs(b - 37) < 34, pink = (r, g, b) => r > 150 && b > 110 && g < r - 50;
  // skin and pink hair above the shoulders, and the full points
  const read = d => { let s = 0, h = 0, full = 0; for (let k = 0; k < d.length; k += 4) { if (d[k + 3] > 250) full++; if (d[k + 3] <= 200) continue; if (skin(d[k], d[k + 1], d[k + 2])) s++; else if (pink(d[k], d[k + 1], d[k + 2])) h++; } return { skin: s, hair: h, full }; };
  const same = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++; return n; };
  // points whose colour changed for real between two frames (not the soft edge moving by a hair)
  const moved = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 90) n++; return n; };
  // the turn is really drawn: when the engine gives up, the stage shows the still painting of the front, and a test that compares two frames would pass for nothing
  const turned = g => { const a = draw(g, pose(g, 0)).slice(), b = draw(g, pose(g, at(g, 90))); let n = 0; for (let k = 3; k < a.length; k += 4) if ((a[k] > 128) !== (b[k] > 128)) n++; return n; };
  // where the nose of the painting of three quarters is drawn: a magenta spot is put on it (NOSE, on the sheet) and looked for in the frame; points to the right of the axis of the head
  const NOSE = [428, 214], nose = (g, degs) => { const b = g.pieces.behind, q = b.quarter; if (!q) return []; const plain = degs.map(deg => draw(g, pose(g, at(g, deg))).slice()); b.quarter = { ...q, key: q.key + '|nose', draw: () => { const c = q.draw(), x = c.getContext('2d'); x.fillStyle = '#ff00ff'; x.beginPath(); x.arc(NOSE[0] - q.box[0], NOSE[1] - q.box[1], 7, 0, 7); x.fill(); return c; } };
    try { return degs.map((deg, i) => { const P = pose(g, at(g, deg)), d = draw(g, P), axis = PaintedRig.project(P.neck)[0]; let n = 0, sx = 0; for (let y = 120; y < 260; y++) for (let x = 0; x < 720; x++) { const k = (y * 720 + x) * 4; if (d[k] > 200 && d[k + 2] > 200 && Math.abs(d[k] - plain[i][k]) + Math.abs(d[k + 1] - plain[i][k + 1]) + Math.abs(d[k + 2] - plain[i][k + 2]) > 90) { n++; sx += x; } } return n > 20 ? Math.round(sx / n - axis) : null; }); } finally { b.quarter = q; } };
  window.T = { made, nose, pose, head, at, draw, bare, read, same, moved, turned };
};
const bench = (fn, o) => open({ enter: false, ctx: { viewport: { width: 900, height: 900 } }, ...o }, async pg => { await pg.waitForFunction(() => window.PaintedStage && window.PaintedLook); await pg.evaluate('(' + TOOLS.toString() + ')()'); await fn(pg); });
const IN = [30, 40, 50, 310, 320, 330], OUT = [0, 15, 100, 180, 260, 345];

test('CN-1: every head has its painting of three quarters, small, and kept for playing without internet', () => {
  const sw = fs.readFileSync(path.join(game, 'sw.js'), 'utf8'), stage = fs.readFileSync(path.join(game, 'painted-stage.js'), 'utf8'); let all = 0;
  for (const [, id] of HEADS) {
    const f = path.join(game, 'painted', 'quarter-' + id + '.webp'); assert.ok(fs.existsSync(f), 'no painting of three quarters for ' + id);
    const n = fs.statSync(f).size; all += n; assert.ok(n <= 36 * 1024, id + ' weighs ' + n); assert.ok(sw.includes("'painted/quarter-" + id + ".webp'"), id + ' is not in the list of the service worker');
    assert.ok(stage.includes("'quarter-" + id + "':["), id + ' has no line of colours (REF), written by the script that cuts the paintings');
  }
  assert.ok(all <= 260 * 1024, 'the twelve weigh ' + all);
});

test('CN-2, CN-3 and CN-4: half turned each head shows its three quarters, to the right and to the left, in the colours chosen; elsewhere nothing changes', { timeout: 900000 }, async () => {
  const asked = new Set();
  await bench(async pg => {
    assert.ok(await pg.evaluate(async () => T.turned(await T.made('girl', 'loose'))) > 5000, 'the turn was not drawn');
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair, degs]) => {
        const g = await T.made(who, hair), out = { has: !!g.pieces.behind.quarter };
        for (const deg of degs) { const P = T.pose(g, T.at(g, deg)), a = T.draw(g, P), b = T.bare(g, P); out[deg] = { ...T.read(a), was: T.read(b), differ: T.same(a, b), head: Math.round(T.head(P)) }; }
        out.nose = T.nose(g, [30, 40, 50, 330, 320, 310]);
        return out;
      }, [who, hair, [...IN, ...OUT]]);
      assert.ok(r.has, hair + ': no piece of three quarters');
      for (const deg of [...IN, ...OUT]) assert.ok(Math.abs(r[deg].head - deg) <= 3, hair + ': the head was to be at ' + deg + ' and is at ' + r[deg].head);
      for (const deg of IN) {
        const m = r[deg];
        assert.ok(m.differ > 2000, hair + ' ' + deg + ': the three quarters change nothing');
        assert.ok(m.skin >= 0.7 * m.was.skin && m.skin <= 1.5 * m.was.skin, [hair, deg, 'skin', m.skin, 'was', m.was.skin].join(' '));   // the skin chosen
        assert.ok(m.hair >= 0.6 * m.was.hair, [hair, deg, 'pink hair', m.hair, 'was', m.was.hair].join(' '));   // the hair chosen
      }
      for (const [way, side] of [[1, r.nose.slice(0, 3)], [-1, r.nose.slice(3)]]) { const [a, b, c] = side.map(v => way * v); assert.ok(a >= 30 && b >= 30 && c >= a + 3, hair + ': the nose is to go to the side she looks at, further as she turns: ' + r.nose); }   // CN-3
      if (process.env.SHOW) console.log(hair, r.nose.join(' '));
      for (const deg of OUT) assert.equal(r[deg].differ, 0, hair + ' ' + deg + ': the drawing is not the one of before');   // CN-4
      assert.ok(asked.has(hair), hair + ': the painting of three quarters of this head was not asked for: ' + [...asked]);
    }
  }, { route: pg => pg.on('request', q => { const m = /painted\/quarter-(\w+)\.webp/.exec(q.url()); if (m) asked.add(m[1]); }) });
});

test('CN-5: from the front to the side, nothing gets see-through above the shoulders', { timeout: 900000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair]) => {
        const g = await T.made(who, hair), full = P => T.read(T.draw(g, P)).full, out = [];
        for (const [from, to] of [[12, 66], [294, 348]]) {
          const a = T.at(g, from), b = T.at(g, to), front = full(T.pose(g, T.at(g, 0))), side = full(T.pose(g, T.at(g, from < 180 ? 90 : 270))); let worst = 9, when = 0, n = 0;
          for (let u = a; u <= b; u += 1 / 60) { const P = T.pose(g, u), k = full(P) / Math.min(front, side, T.read(T.bare(g, P)).full); n++; if (k < worst) { worst = k; when = Math.round(T.head(P)); } }
          out.push({ from, worst, when, n });
        }
        return out;
      }, [who, hair]);
      for (const m of r) { assert.ok(m.n > 12, hair + ': only ' + m.n + ' moments looked at'); assert.ok(m.worst >= 0.8, [hair, 'from', m.from, 'at', m.when, 'full points', m.worst.toFixed(2), 'of what there was'].join(' ')); }
    }
  });
});

test('CN-6: the face is of one painting or of the other, never half of each, and while the three quarters are there the head goes on turning', { timeout: 600000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of [['girl', 'loose'], ['girl', 'bob'], ['boy', 'curls']]) {
      const r = await pg.evaluate(async ([who, hair]) => {
        const g = await T.made(who, hair), out = { swaps: [], holds: [] };
        // the two changes on the way in (front to three quarters, three quarters to the side) and the two on the way back
        for (const [from, to] of [[18, 30], [50, 62], [298, 310], [330, 342]]) { const a = T.at(g, from), b = T.at(g, to), steps = []; let last = T.draw(g, T.pose(g, a)).slice(); for (let u = a + 1 / 960; u <= b; u += 1 / 960) { const d = T.draw(g, T.pose(g, u)); steps.push(T.moved(last, d)); last = d.slice(); } const top = Math.max(...steps); out.swaps.push({ from, top, big: steps.filter(v => v > top / 10).length, n: steps.length }); }
        // between the changes: every thirtieth of a second the drawing is another one
        for (const [from, to] of [[32, 48], [312, 328]]) { const a = T.at(g, from), b = T.at(g, to); let last = T.draw(g, T.pose(g, a)).slice(), least = 1e9, n = 0; for (let u = a + 1 / 30; u <= b; u += 1 / 30) { const d = T.draw(g, T.pose(g, u)); least = Math.min(least, T.same(last, d)); last = d.slice(); n++; } out.holds.push({ from, least, n }); }
        return out;
      }, [who, hair]);
      for (const m of r.swaps) { assert.ok(m.n > 20, hair + ': only ' + m.n + ' instants looked at'); assert.ok(m.top >= 1500, [hair, 'from', m.from, 'the face did not change:', m.top].join(' ')); assert.ok(m.big <= 2, [hair, 'from', m.from, 'the face changed in', m.big, 'instants'].join(' ')); }
      for (const m of r.holds) { assert.ok(m.n >= 2, hair + ': only ' + m.n + ' frames'); assert.ok(m.least > 400, [hair, 'from', m.from, 'the head stood still: only', m.least, 'points changed in a frame'].join(' ')); }
    }
  });
});

test('CN-7: a painting of three quarters that does not arrive leaves the turn as it was', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const g = await T.made('girl', 'bun'), P = T.pose(g, T.at(g, 40)); return { quarter: !!g.pieces.behind.quarter, side: !!g.pieces.behind.side, ...T.read(T.draw(g, P)) }; });
    assert.equal(r.quarter, false); assert.ok(r.side, 'the side did not arrive'); assert.ok(r.full > 20000, 'nothing drawn: ' + r.full);
  }, { route: pg => pg.route(/painted\/quarter-/, q => q.abort()) });
});

test('CN-8: a dance never takes the painting of three quarters, and from behind it is never there', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const g = await T.made('girl', 'bun'), Q = T.pose(g, T.at(g, 40)), P = { ...Q, dance: true }, B = T.pose(g, T.at(g, 140)); return { has: !!g.pieces.behind.quarter, dance: T.same(T.draw(g, P), T.bare(g, P)), turn: T.same(T.draw(g, Q), T.bare(g, Q)), back: T.same(T.draw(g, B), T.bare(g, B)) }; });
    assert.ok(r.has, 'no piece of three quarters'); assert.equal(r.dance, 0, 'the dance changed'); assert.equal(r.back, 0, 'from behind the drawing changed'); assert.ok(r.turn > 2000, 'the turn has no three quarters');
  });
});

test('CN-9: with something on the head or on the face the turn is the one of before', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const L = PaintedLook, out = {}; for (const [k, v] of [['glasses', L.GEAR.glasses[0].id], ['head', L.GEAR.head[0].id], ['lips', L.MAKEUP[0].id], ['shadow', L.MAKEUP[0].id], ['cheeks', L.MAKEUP[0].id], ['paint', L.PAINTS[0].id]]) { const g = await T.made('girl', 'bun', { [k]: v }); out[k] = { worn: g.look ? g.look[k] : v, quarter: !!g.pieces.behind.quarter, side: !!g.pieces.behind.side }; } return out; });
    for (const k in r) { assert.equal(r[k].quarter, false, k + ': the three quarters are there'); assert.ok(r[k].side, k + ': the side is not there'); }
  });
});

test('CN-10: half turned there is one earring, at the ear of the painting, or none when the hair covers the ear', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const L = PaintedLook, g = await T.made('girl', 'bun'), e = await T.made('girl', 'bun', { ears: L.GEAR.ears[0].id }), out = { has: !!e.pieces.behind.quarter };
      // the points the earrings add, and how many separate columns of them there are (one earring = one run of columns)
      for (const deg of [40, 320]) { const a = T.draw(g, T.pose(g, T.at(g, deg))).slice(), b = T.draw(e, T.pose(e, T.at(e, deg))), cols = new Uint8Array(720); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) { n++; cols[(i / 4) % 720] = 1; } let runs = 0, gap = 99; for (let x = 0; x < 720; x++) { if (cols[x]) { if (gap > 12) runs++; gap = 0; } else gap++; } out[deg] = { n, runs }; }
      return out;
    });
    assert.ok(r.has, 'no piece of three quarters'); for (const deg of [40, 320]) { assert.ok(r[deg].n > 150, 'no earring at ' + deg + ': ' + r[deg].n); assert.equal(r[deg].runs, 1, 'at ' + deg + ' the earrings are in ' + r[deg].runs + ' places'); }
  });
});

test('CN-11: the two bows of the braids are whole half turned', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const out = []; for (const [hair, from, to] of [['braids', 225, 275]]) { const f = PaintedLook.fresh({ who: 'girl', age: 'kid' }), g = await T.made('girl', hair, { skin: f.skin, hairColor: f.hairColor }); for (const deg of [40, 320]) { const d = T.draw(g, T.pose(g, T.at(g, deg)), 400), cols = new Uint16Array(720);
      // the bows: lilac, as nothing else of her is
      for (let y = from; y < to; y++) for (let x = 180; x < 540; x++) { const i = (y * 720 + x) * 4; if (d[i + 3] > 200 && d[i + 2] > d[i + 1] + 8 && d[i + 2] > d[i] - 24) cols[x]++; }
      const runs = []; let n = 0, gap = 99; for (let x = 0; x < 720; x++) { if (cols[x]) { if (gap > 8) runs.push(0); gap = 0; runs[runs.length - 1] += cols[x]; } else gap++; } out.push({ hair, deg, bows: runs.filter(v => v > 60) }); } } return out; });
    if (process.env.SHOW) console.log(JSON.stringify(r)); for (const m of r) { assert.equal(m.bows.length, 2, JSON.stringify(m)); assert.ok(Math.min(...m.bows) > 180, 'a bow with holes: ' + JSON.stringify(m)); }
  });
});

test('CN-12: the neck of the painting and the neck of the body are one: no step in its outline', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const out = []; for (const [who, hair, age] of [['girl', 'bun', 'kid'], ['girl', 'bun', 'grown'], ['girl', 'bun', 'little'], ['girl', 'pigtails', 'kid'], ['boy', 'short', 'kid'], ['boy', 'quiff', 'kid'], ['boy', 'buzz', 'grown']]) { const g = await T.made(who, hair, { age }), chin = g.chin || 271; for (const deg of [28, 40, 50, 310, 332]) { const P = T.pose(g, T.at(g, deg)), d = T.draw(g, P, 400), way = deg < 180 ? 1 : -1, c = Math.round(PaintedRig.project(P.neck)[0]);
      // the side of the nape: from the middle of the neck out to where she ends, row by row, across the seam (row 275 of the painting, as the head carries it)
      const B = g.body, n = PaintedRig.project(P.neck), seam = Math.round(n[1] + P.headNod + B.drop - (PaintedRig.J.neck[1] - 275) * n[2] * B.head); let was = null, most = 0, at = 0, seen = 0; for (let y = seam - 12; y <= seam + 9; y++) { let x = c; while (d[(y * 720 + x) * 4 + 3] > 128 && Math.abs(x - c) < 200) x -= way; const w = Math.abs(x - c); if (w < 80) seen++; if (was != null && Math.abs(w - was) > most) { most = Math.abs(w - was); at = y - seam; } was = w; } out.push({ who, hair, age, deg, most, at, seen }); } } return out; });
    if (process.env.SHOW) console.log(JSON.stringify(r)); assert.ok(r.every(m => m.seen > 12), 'the neck was looked at'); assert.deepEqual(r.filter(m => m.most > 4).map(m => [m.who, m.hair, m.age, m.deg, 'a step of', m.most, 'at', m.at].join(' ')), []);
  });
});

test('CN-13: no line crosses the collar when the hair goes below the chin', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const a = await T.made('girl', 'bun'), out = []; for (const hair of ['pigtails', 'curly']) { const g = await T.made('girl', hair); for (const deg of [28, 40, 50, 64]) { const p = T.draw(a, T.pose(a, T.at(a, deg)), 400).slice(), q = T.draw(g, T.pose(g, T.at(g, deg)), 400); let worst = 0, row = 0; for (let y = 268; y < 310; y++) { let n = 0; for (let x = 330; x < 395; x++) { const i = (y * 720 + x) * 4; if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 16) n++; } if (n > worst) { worst = n; row = y; } } out.push({ hair, deg, worst, row }); } } return out; });
    if (process.env.SHOW) console.log(JSON.stringify(r)); assert.deepEqual(r.filter(m => m.worst > 18), []);
  });
});

test('CN-14: with long loose hair no scrap of hair is left in the air under the chin', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made('girl', 'loose'), out = {};
      for (const [deg, way] of [[64, 1], [296, -1]]) { const d = T.draw(g, T.pose(g, T.at(g, deg)), 400), edge = y => { for (let i = 0; i < 720; i++) { const x = way > 0 ? 719 - i : i; if (d[(y * 720 + x) * 4 + 3] > 128) return x; } return null; }; let far = 0; const neck = edge(236); for (let y = 227; y <= 232; y++) far = Math.max(far, way * (edge(y) - neck)); out[deg] = far; }
      return { turned: T.turned(g), out };
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 5000, 'the turn was not drawn');
    for (const deg in r.out) assert.ok(r.out[deg] <= 12, deg + ': hair in the air in front of the neck, ' + r.out[deg] + ' points from it');
  });
});
