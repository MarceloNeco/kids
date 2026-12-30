// Hats, glasses, make-up and face painting seen from the side in the turn. Spec: docs/specs/purpurina-personagem-pintada.md, section 22 (RN-74 to RN-81, CL-1 to CL-13).
// Run from the repository root: node --test purpurina-nova/teste/perfil-acessorios.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-look.js');
const L = globalThis.PaintedLook;
const { open, game } = require('./apoio/pagina.js');
const HEADS = L.HAIRS.map(h => [h.who === 'boy' ? 'boy' : 'girl', h.id]);

// inside the page: a look made with its back ready, the moment of the turn in which the head is at an angle, one whole frame, and how two frames differ inside a box of the painting of the head
const TOOLS = () => {
  const L = PaintedLook, S = PaintedStage;
  const made = async (who, hair, more) => { const e = L.clean({ ...L.fresh({ who, age: L.AGES[2].id }), hair, ...more }), g = await S.girl(e); await S.backs(g); return g; };
  const pose = (g, u) => S.idleAt(5 + u, g.arms, 0, g.body, u), head = P => (P.angle ? P.angle.head : 0) * 180 / Math.PI;
  const at = (g, deg) => { let best = 0, d = 1e9; for (let u = 0; u <= S.TURN; u += 0.004) { const k = Math.abs(head(pose(g, u)) - deg); if (k < d) { d = k; best = u; } } return best; };
  const wide = document.createElement('canvas'); wide.width = 720; wide.height = 1280; const wx = wide.getContext('2d', { willReadFrequently: true });
  const frame = (g, P) => { for (const k of [0.3, 0]) { wx.clearRect(0, 0, 720, 1280); S.show(wx, { g }, k ? { ...P, clock: (P.clock || 0) + k } : P); } return wx.getImageData(0, 0, 720, 1280).data.slice(); };
  const shot = (g, deg) => frame(g, pose(g, at(g, deg)));
  // the turn as it was before the paintings of the side
  const before = (g, P) => { const b = g.pieces.behind, keep = [b.side, b.sideL]; delete b.side; delete b.sideL; try { return frame(g, P); } finally { if (keep[0]) b.side = keep[0]; if (keep[1]) b.sideL = keep[1]; } };
  // the turn is really drawn: when the engine gives up, the stage shows the still painting of the front, and a test that compares two frames would pass for nothing
  const turned = g => { const a = frame(g, pose(g, 0)), b = shot(g, 90); let n = 0; for (let k = 3; k < a.length; k += 4) if ((a[k] > 128) !== (b[k] > 128)) n++; return n; };
  // a box of the painting of the head (x from, y from, x to, y to, as the head looks to the right) -> the same box in the frame; left = she looks to the left
  const where = (g, q, left) => { const b = g.body, x = v => 360 + (v - 360) * b.head * (left ? -1 : 1), y = v => PaintedRig.headY(b, v), xs = [x(q[0]), x(q[2])].sort((m, n) => m - n); return [Math.floor(xs[0]), Math.floor(y(q[1])), Math.ceil(xs[1]), Math.ceil(y(q[3]))]; };
  // points that differ between two frames inside a box (or outside it): how many, where their middle is, how far they go, and how the colour changed on average
  const differ = (a, b, box, o) => { o = o || {}; const far = o.far || 60, out = { n: 0, x: 0, y: 0, from: 1e9, to: -1, r: 0, g: 0, b: 0 }, [x0, y0, x1, y1] = box, top = o.rows ? o.rows[0] : 0, low = o.rows ? o.rows[1] : 1280;
    for (let y = top; y < low; y++) for (let x = 0; x < 720; x++) { const inside = x >= x0 && x < x1 && y >= y0 && y < y1; if (inside === !!o.outside) continue; const k = (y * 720 + x) * 4; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) + Math.abs(a[k + 3] - b[k + 3]) <= far) continue; out.n++; out.x += x; out.y += y; out.from = Math.min(out.from, x); out.to = Math.max(out.to, x); out.r += b[k] - a[k]; out.g += b[k + 1] - a[k + 1]; out.b += b[k + 2] - a[k + 2]; }
    for (const k of ['x', 'y', 'r', 'g', 'b']) out[k] = out.n ? Math.round(out[k] / out.n) : 0; return out; };
  const full = (d, to) => { let n = 0; for (let k = 3; k < to * 720 * 4; k += 4) if (d[k] > 250) n++; return n; };
  window.T = { made, pose, head, at, frame, shot, before, turned, where, differ, full };
};
const bench = (fn, o) => open({ enter: false, ctx: { viewport: { width: 900, height: 900 } }, ...o }, async pg => { await pg.waitForFunction(() => window.PaintedStage && window.PaintedLook); await pg.evaluate('(' + TOOLS.toString() + ')()'); await fn(pg); });
// boxes of the painting of the head seen from the side, looking to the right (the sheet of 720: eye at 432, 185; mouth at 445, 236; chin at 271; ear near 330, 215)
const FACE = [385, 178, 478, 268], ABOVE = [150, -90, 570, 150], EYES = [300, 140, 490, 222], MOUTH = [420, 220, 474, 252], LID = [384, 150, 446, 186], CHEEK = [366, 190, 442, 240], PAINT = [360, 180, 445, 262];

test('CL-1: every thing for the head and every pair of glasses has its drawing of the side, light, and kept for playing without internet', () => {
  const sw = fs.readFileSync(path.join(game, 'sw.js'), 'utf8'); let all = 0;
  const names = [...L.GEAR.head.map(x => 'acc-head-' + x.id + '-side.webp'), ...L.GEAR.glasses.map(x => 'acc-glasses-' + x.id + '-side.webp'), 'side-makeup.webp'];
  assert.equal(names.length, 18);
  for (const n of names) { const f = path.join(game, 'painted', n); assert.ok(fs.existsSync(f), 'missing: ' + n); all += fs.statSync(f).size; assert.ok(sw.includes("'painted/" + n + "'"), 'sw.js: ' + n); }
  assert.ok(all <= 300 * 1024, 'the drawings of the side weigh ' + Math.round(all / 1024) + ' KB, 300 at the most');
});

test('CL-2: with each thing on the head, sideways the face is the one of the profile and the thing is there', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([FACE, ABOVE]) => {
      const L = PaintedLook, bare = { girl: await T.made('girl', 'bun'), boy: await T.made('boy', 'short') }, a = { girl: T.shot(bare.girl, 90), boy: T.shot(bare.boy, 90) }, out = { turned: T.turned(bare.girl) };
      // a thing only he wears is tried on him
      for (const x of L.GEAR.head) { const who = L.suits(x, { who: 'girl' }) ? 'girl' : 'boy', g = await T.made(who, who === 'boy' ? 'short' : 'bun', { head: x.id }), b = T.shot(g, 90); out[x.id] = { worn: g.e.head === x.id, face: T.differ(a[who], b, T.where(g, FACE)).n, above: T.differ(a[who], b, T.where(g, ABOVE)).n }; }
      return out;
    }, [FACE, ABOVE]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned; assert.equal(Object.keys(r).length, 11);
    for (const k in r) { assert.ok(r[k].worn, k + ' was not put on'); assert.ok(r[k].face <= 150, k + ': the face is not the one of the profile: ' + r[k].face + ' points differ'); assert.ok(r[k].above >= 400, k + ': it is not there: ' + r[k].above + ' points'); }
  });
});

test('CL-3: each pair of glasses, sideways, is at the eye, from the face to the ear; from the mouth down nothing changes', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([EYES]) => {
      const L = PaintedLook, bare = { girl: await T.made('girl', 'bun', { head: 'bow' }), boy: await T.made('boy', 'short', { head: 'beanieBlue' }) }, a = { girl: T.shot(bare.girl, 90), boy: T.shot(bare.boy, 90) }, out = { turned: T.turned(bare.girl) };
      // against the same head with something on it already: a painting with things on is drawn at twice the size, and its edges differ by a hair from the plain one
      for (const x of L.GEAR.glasses) { const who = L.suits(x, { who: 'girl' }) ? 'girl' : 'boy', g = await T.made(who, bare[who].e.hair, { head: bare[who].e.head, glasses: x.id }), b = T.shot(g, 90), box = T.where(g, EYES), d = T.differ(a[who], b, box); if (g.e.glasses !== x.id) throw new Error(x.id + ' was not put on'); out[x.id] = { n: d.n, wide: (d.to - d.from) / g.body.head, front: (d.to - 360) / g.body.head, away: T.differ(a[who], b, box, { outside: true }).n }; }
      return out;
    }, [EYES]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned; assert.equal(Object.keys(r).length, 6);
    for (const k in r) { assert.ok(r[k].n >= 150, k + ': no glasses: ' + r[k].n); assert.ok(r[k].wide >= 90, k + ': from the face to the ear: ' + r[k].wide); assert.ok(r[k].front >= 70 && r[k].front <= 112, k + ': the lens is to be in front of the eye: ' + r[k].front); assert.ok(r[k].away <= 20, k + ': ' + r[k].away + ' points changed away from the eyes'); }
  });
});

test('CL-4: looking to the left, the glasses and the hat are turned over with the head', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([EYES, ABOVE]) => {
      const g0 = await T.made('girl', 'bun'), g1 = await T.made('girl', 'bun', { head: 'straw' }), g2 = await T.made('girl', 'bun', { head: 'straw', glasses: 'sun' }), out = { turned: T.turned(g2), side: !!g2.pieces.behind.side };
      for (const deg of [90, 270]) { const left = deg > 180, a = T.shot(g0, deg), b = T.shot(g1, deg), c = T.shot(g2, deg); out[deg] = { glasses: T.differ(b, c, T.where(g2, EYES, left)), bow: T.differ(a, b, T.where(g1, ABOVE, left), { far: 150 }) }; }
      return out;
    }, [EYES, ABOVE]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.ok(r.side, 'with a hat and glasses the side is to be there');
    for (const deg of [90, 270]) { assert.ok(r[deg].glasses.n >= 150, deg + ': no glasses: ' + r[deg].glasses.n); assert.ok(r[deg].bow.n >= 2000, deg + ': no hat: ' + r[deg].bow.n); }
    assert.ok(r[90].glasses.x > 375 && r[270].glasses.x < 345, 'the glasses are to be at the side of the face: ' + r[90].glasses.x + ' and ' + r[270].glasses.x);
    assert.ok(Math.abs(r[90].glasses.x - 360 + (r[270].glasses.x - 360)) <= 8, 'one is the other turned over: ' + r[90].glasses.x + ' and ' + r[270].glasses.x);
  });
});

test('CL-5: lipstick, eye shadow and blush show sideways, each one in its place and in its colour; never on the boy', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([MOUTH, LID, CHEEK]) => {
      const out = {}, far = 24;
      for (const hair of ['bun', 'curly']) { const g0 = await T.made('girl', hair); out.turned = Math.min(out.turned || 1e9, T.turned(g0));
        // against the same face with another make-up on already (the reason is in CL-3)
        for (const [k, tone, q, with0] of [['lips', 'red', MOUTH, { cheeks: 'peach' }], ['shadow', 'blue', LID, { lips: 'pink' }], ['cheeks', 'pink', CHEEK, { lips: 'pink' }]]) { const g1 = await T.made('girl', hair, with0), a = T.shot(g1, 90), g = await T.made('girl', hair, { ...with0, [k]: tone }), b = T.shot(g, 90), box = T.where(g, q); out[hair + ' ' + k] = { worn: g.e[k] === tone, in: T.differ(a, b, box, { far }), out: T.differ(a, b, box, { far, outside: true }).n }; } }
      const b0 = await T.made('boy', 'short'), b1 = await T.made('boy', 'short', { lips: 'red', shadow: 'blue', cheeks: 'pink' }); out.boy = T.differ(T.shot(b0, 90), T.shot(b1, 90), [0, 0, 720, 1280], { far: 0 }).n;
      return out;
    }, [MOUTH, LID, CHEEK]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.equal(r.boy, 0, 'make-up on the boy');
    for (const hair of ['bun', 'curly']) {
      const lips = r[hair + ' lips'], lid = r[hair + ' shadow'], cheek = r[hair + ' cheeks'];
      for (const [k, x, least] of [['lips', lips, 25], ['shadow', lid, 25], ['cheeks', cheek, 60]]) { assert.ok(x.worn, k + ' was not put on'); assert.ok(x.in.n >= least, hair + ' ' + k + ': ' + x.in.n + ' points, at least ' + least); assert.ok(x.out <= 10, hair + ' ' + k + ': ' + x.out + ' points changed elsewhere'); }
      assert.ok(lips.in.r - lips.in.g >= 8, hair + ': the lips are to go to red: ' + JSON.stringify(lips.in)); assert.ok(lid.in.b - lid.in.r >= 15, hair + ': the lid is to go to blue: ' + JSON.stringify(lid.in)); assert.ok(cheek.in.g < -4, hair + ': the cheek is to go to pink: ' + JSON.stringify(cheek.in));
    }
  });
});

test('CL-6: a face painting is on one cheek: sideways it shows on that side only, the side on which the round head shows it', { timeout: 600000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([PAINT]) => {
      const g0 = await T.made('girl', 'bun'), out = { turned: T.turned(g0) }, rows = g => [Math.floor(PaintedRig.headY(g.body, 120)), Math.ceil(PaintedRig.headY(g.body, 290))];
      for (const p of PaintedLook.PAINTS) { const g = await T.made('girl', 'bun', { paint: p.id }), n = {}; for (const deg of [50, 90, 270, 310]) n[deg] = T.differ(T.shot(g0, deg), T.shot(g, deg), [0, 0, 720, 1280], { rows: rows(g) }).n; n.worn = g.e.paint === p.id; out[p.id] = n; }
      const b0 = await T.made('boy', 'short'), b1 = await T.made('boy', 'short', { paint: 'stars' }); out.boy = { 90: T.differ(T.shot(b0, 90), T.shot(b1, 90), [0, 0, 720, 1280], { rows: rows(b1) }).n, 270: T.differ(T.shot(b0, 270), T.shot(b1, 270), [0, 0, 720, 1280], { rows: rows(b1) }).n, worn: b1.e.paint === 'stars' };
      return out;
    }, [PAINT]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned; assert.equal(Object.keys(r).length, 7);
    for (const k in r) {
      const n = r[k]; assert.ok(n.worn, k + ' was not put on');
      const [shown, hidden] = n[90] > n[270] ? [90, 270] : [270, 90]; assert.ok(n[shown] >= 60, k + ': the painting is to show from one side: ' + JSON.stringify(n)); assert.ok(n[hidden] <= 10, k + ': and not from the other: ' + JSON.stringify(n));
      if (k !== 'boy') { const round = n[50] > n[310] ? 90 : 270; assert.ok(Math.max(n[50], n[310]) >= 30, k + ': the round head was to show it on one side: ' + JSON.stringify(n)); assert.equal(shown, round, k + ': it shows on the side on which the round head showed it: ' + JSON.stringify(n)); }
    }
  });
});

test('CL-7: the size bar makes the hat and the glasses bigger and smaller sideways too', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([ABOVE, EYES]) => {
      const g0 = await T.made('girl', 'bun'), a = T.shot(g0, 90), out = { turned: T.turned(g0), hat: [], glasses: [] }, all = [0, 0, 720, 1280];
      for (const s of [-4, 0, 4]) { const g = await T.made('girl', 'bun', { head: 'beanie', headSize: s }), h = await T.made('girl', 'bun', { glasses: 'sun', glassesSize: s }); out.hat.push(T.differ(a, T.shot(g, 90), all).n); out.glasses.push(T.differ(a, T.shot(h, 90), all).n); }
      return out;
    }, [ABOVE, EYES]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned);
    for (const k of ['hat', 'glasses']) { const [small, mid, big] = r[k]; assert.ok(small >= 100, k + ': not there: ' + r[k]); assert.ok(mid >= 1.08 * small && big >= 1.08 * mid, k + ' is to grow with the bar: ' + r[k]); }
  });
});

test('CL-8: with a hat and glasses the change comes little by little and nothing gets see-through above the shoulders', { timeout: 900000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = {};
      for (const [who, hair, more] of [['girl', 'bun', { head: 'straw', glasses: 'sun' }], ['girl', 'loose', { head: 'beanie', glasses: 'heart', lips: 'red' }], ['boy', 'afro', { head: 'beanieBlue', glasses: 'red', paint: 'stars' }]]) {
        const g = await T.made(who, hair, more), rows = Math.round(PaintedRig.headY(g.body, 300)), all = [0, 0, 720, 1280], o = { turned: T.turned(g), side: !!g.pieces.behind.side };
        const P0 = T.pose(g, T.at(g, 54.2)), P1 = T.pose(g, T.at(g, 58.6)); o.sin = Math.sin(T.head(P0) * Math.PI / 180); o.start = T.differ(T.before(g, P0), T.frame(g, P0), all).n; o.whole = T.differ(T.before(g, P1), T.frame(g, P1), all).n;
        for (const mid of [90, 270]) { const a = T.at(g, mid - 52), b = T.at(g, mid + 52), there = T.full(T.shot(g, mid), rows); let worst = 9, when = 0, n = 0;
          for (let u = a; u <= b; u += 1 / 60) { const P = T.pose(g, u), k = T.full(T.frame(g, P), rows) / Math.min(there, T.full(T.before(g, P), rows)); n++; if (k < worst) { worst = k; when = Math.round(T.head(P)); } } o[mid] = { worst, when, n }; }
        out[hair] = o;
      }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    for (const k in r) { const o = r[k]; assert.ok(o.turned > 30000, k + ': the turn was not drawn: ' + o.turned); assert.ok(o.side, k + ': the side is to be there');
      assert.ok(o.sin > 0.8 && o.sin < 0.825, k + ': the first moment was to be just past 0.8: ' + o.sin); assert.ok(o.whole >= 1500, k + ': the side was to be whole at 0.85: ' + o.whole); assert.ok(o.start <= 0.5 * o.whole, k + ': just past 0.8 already ' + o.start + ' points of ' + o.whole);
      for (const mid of [90, 270]) { assert.ok(o[mid].n > 20, k + ': only ' + o[mid].n + ' moments looked at'); assert.ok(o[mid].worst >= 0.8, [k, 'around', mid, 'at', o[mid].when, 'full points', o[mid].worst.toFixed(2), 'of what there was'].join(' ')); } }
  });
});

test('CL-9: a drawing of the side that does not arrive leaves the turn as it was, with the thing on', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([ABOVE]) => {
      const g0 = await T.made('girl', 'bun'), g = await T.made('girl', 'bun', { head: 'bow' }), other = await T.made('girl', 'bun', { head: 'tiara' }), P = T.pose(g, T.at(g, 90));
      return { turned: T.turned(g), side: !!g.pieces.behind.side, back: !!g.pieces.behind.top, other: !!other.pieces.behind.side, bow: T.differ(T.shot(g0, 90), T.frame(g, P), T.where(g, ABOVE)).n };
    }, [ABOVE]);
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.ok(r.back, 'the back did not arrive'); assert.equal(r.side, false, 'without its drawing of the side the turn is the one from before'); assert.ok(r.other, 'with another thing the side is there'); assert.ok(r.bow >= 300, 'the bow is still on her: ' + r.bow);
  }, { route: pg => pg.route(/acc-head-bow-side/, q => q.abort()) });
});

test('CL-10: only the drawings of what she wears are asked for', { timeout: 300000 }, async () => {
  const asked = new Set();
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const g = await T.made('girl', 'bun', { head: 'bow' }); return { side: !!g.pieces.behind.side, turned: T.turned(g) }; });
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.ok(r.side);
    assert.deepEqual([...asked].sort(), ['acc-head-bow-side.webp'], 'asked for: ' + [...asked].join(' '));
    const m = await pg.evaluate(async () => { const g = await T.made('girl', 'bun', { glasses: 'sun', lips: 'red' }); return !!g.pieces.behind.side; }); assert.ok(m);
    assert.deepEqual([...asked].sort(), ['acc-glasses-sun-side.webp', 'acc-head-bow-side.webp', 'side-makeup.webp'], 'asked for: ' + [...asked].join(' '));
  }, { route: pg => pg.on('request', q => { const m = /painted\/((?:acc-[a-z]+-[a-zA-Z]+-side|side-makeup)\.webp)/.exec(q.url()); if (m) asked.add(m[1]); }) });
});

test('CL-11: on every head, of girl and of boy, the hat and the glasses are there sideways', { timeout: 900000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair, ABOVE, EYES, FACE]) => {
        const hat = who === 'boy' ? 'strawBlue' : 'straw', glasses = who === 'boy' ? 'red' : 'cateye', g0 = await T.made(who, hair), g1 = await T.made(who, hair, { head: hat }), g2 = await T.made(who, hair, { head: hat, glasses });
        const a = T.shot(g0, 90), b = T.shot(g1, 90), c = T.shot(g2, 90); return { turned: T.turned(g2), worn: g2.e.head === hat && g2.e.glasses === glasses, hat: T.differ(a, b, T.where(g1, ABOVE), { far: 150 }).n, face: T.differ(a, b, T.where(g1, FACE)).n, glasses: T.differ(b, c, T.where(g2, EYES)).n };
      }, [who, hair, ABOVE, EYES, FACE]);
      if (process.env.SHOW) console.log(hair, JSON.stringify(r));
      assert.ok(r.turned > 30000, hair + ': the turn was not drawn: ' + r.turned); assert.ok(r.worn, hair + ': not put on'); assert.ok(r.hat >= 1500, hair + ': no hat: ' + r.hat); assert.ok(r.face <= 150, hair + ': the face is not the one of the profile: ' + r.face); assert.ok(r.glasses >= 150, hair + ': no glasses: ' + r.glasses);
    }
  });
});

test('CL-12: with nothing on the head or on the face the piece of the side is the one from before', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const g = await T.made('girl', 'bun', { ears: 'pearl', neck: 'pearls' }), s = g.pieces.behind.side, c = s && s.draw(); return { side: !!s, left: !!g.pieces.behind.sideL, box: s && s.box, size: c && [c.width, c.height], key: s && s.key }; });
    assert.ok(r.side); assert.equal(r.left, false, 'a second painting only with a face painting'); assert.deepEqual(r.box, [164, 28, 316, 320]); assert.deepEqual(r.size, [316, 320]); assert.equal(r.key, 'side/bun/s3/own');
  });
});

test('CL-13: a beanie holds the hair: no tip of the spiky hair comes out in front of it', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const a = await T.made('boy', 'spiky', { head: 'beanieBlue' }), b = await T.made('boy', 'buzz', { head: 'beanieBlue' }), out = { turned: T.turned(a), side: !!a.pieces.behind.side && !!b.pieces.behind.side };
      for (const deg of [90, 270]) out[deg] = T.differ(T.shot(a, deg), T.shot(b, deg), T.where(a, [364, -60, 540, 96], deg > 180)).n;
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.ok(r.side, 'the side is to be there');
    for (const deg of [90, 270]) assert.ok(r[deg] <= 15, deg + ': ' + r[deg] + ' points of hair in front of the beanie');
  });
});
