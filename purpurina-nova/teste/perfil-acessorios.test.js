// Hats, glasses, make-up and face painting seen from the side in the turn. Spec: docs/specs/purpurina-personagem-pintada.md, section 22 (RN-74 to RN-81, CL-1 to CL-16).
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
  const differ = (a, b, box, o) => { o = o || {}; const far = o.far || 60, out = { n: 0, x: 0, y: 0, from: 1e9, to: -1, top: 1e9, low: -1, r: 0, g: 0, b: 0 }, [x0, y0, x1, y1] = box, top = o.rows ? o.rows[0] : 0, low = o.rows ? o.rows[1] : 1280;
    for (let y = top; y < low; y++) for (let x = 0; x < 720; x++) { const inside = x >= x0 && x < x1 && y >= y0 && y < y1; if (inside === !!o.outside) continue; const k = (y * 720 + x) * 4; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) + Math.abs(a[k + 3] - b[k + 3]) <= far) continue; out.n++; out.x += x; out.y += y; out.from = Math.min(out.from, x); out.to = Math.max(out.to, x); out.top = Math.min(out.top, y); out.low = Math.max(out.low, y); out.r += b[k] - a[k]; out.g += b[k + 1] - a[k + 1]; out.b += b[k + 2] - a[k + 2]; }
    for (const k of ['x', 'y', 'r', 'g', 'b']) out[k] = out.n ? Math.round(out[k] / out.n) : 0; return out; };
  // the points that differ, one by one (1 = it differs)
  const marks = (a, b, far) => { const m = new Uint8Array(720 * 1280); for (let i = 0, k = 0; i < m.length; i++, k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) + Math.abs(a[k + 3] - b[k + 3]) > (far || 60)) m[i] = 1; return m; };
  const full = (d, to) => { let n = 0; for (let k = 3; k < to * 720 * 4; k += 4) if (d[k] > 250) n++; return n; };
  window.T = { made, pose, head, at, frame, shot, before, turned, where, differ, full, marks };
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
      const L = PaintedLook, bare = { girl: await T.made('girl', 'bun'), boy: await T.made('boy', 'short') }, a = { girl: T.shot(bare.girl, 90), boy: T.shot(bare.boy, 90) }, out = { turned: T.turned(bare.girl) }, last = {};
      // a thing only he wears is tried on him
      for (const x of L.GEAR.head) { const who = L.suits(x, { who: 'girl' }) ? 'girl' : 'boy', g = await T.made(who, who === 'boy' ? 'short' : 'bun', { head: x.id }), b = T.shot(g, 90); out[x.id] = { worn: g.e.head === x.id, face: T.differ(a[who], b, T.where(g, FACE)).n, above: T.differ(a[who], b, T.where(g, ABOVE)).n, other: last[who] ? T.differ(last[who], b, T.where(g, ABOVE)).n : null }; last[who] = b; }
      // a thing goes beyond the painting of the head (above its top at 28, in front of it at 480) and is not cut there. On the littlest girl, whose whole hat is inside the frame
      const small = await T.made('girl', 'bun', { age: 'little', glasses: 'sun' }), s0 = T.shot(small, 90); out.beyond = {};
      for (const [id, box] of [['beanie', [150, -90, 570, 24]], ['unicorn', [150, -90, 570, 24]], ['stars', [150, -90, 570, 24]], ['straw', [484, -90, 570, 200]]]) { const g = await T.made('girl', 'bun', { age: 'little', glasses: 'sun', head: id }); out.beyond[id] = T.differ(s0, T.shot(g, 90), T.where(g, box)).n; }
      return out;
    }, [FACE, ABOVE]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    for (const k in r.beyond) assert.ok(r.beyond[k] >= 120, k + ' is cut at the edge of the painting of the head: ' + r.beyond[k] + ' points beyond it'); delete r.beyond;
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned; assert.equal(Object.keys(r).length, 11);
    for (const k in r) { assert.ok(r[k].worn, k + ' was not put on'); assert.ok(r[k].face <= 150, k + ': the face is not the one of the profile: ' + r[k].face + ' points differ'); assert.ok(r[k].above >= 400, k + ': it is not there: ' + r[k].above + ' points'); assert.ok(r[k].other == null || r[k].other >= 300, k + ': it is the drawing of the thing before it: ' + r[k].other); }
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
      // another colour after the first one: the painting is made again
      { const g1 = await T.made('girl', 'bun', { cheeks: 'peach', lips: 'red' }), g2 = await T.made('girl', 'bun', { cheeks: 'peach', lips: 'blue' }); out.again = T.differ(T.shot(g1, 90), T.shot(g2, 90), T.where(g2, MOUTH), { far: 24 }); }
      // the eyelid is the one of her own head: its middle, in the sheet of make-up of the side, is where the colour went
      const sheet = await new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); ok(x.getImageData(0, 0, i.width, i.height)); }; i.src = 'painted/side-makeup.webp'; });
      const girls = PaintedLook.HAIRS.filter(h => h.who !== 'boy').map(h => h.id); out.lids = {};
      for (const hair of ['bob', 'braids']) { const row = girls.indexOf(hair); let n = 0, sx = 0; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = sheet.data[((row * 64 + y) * sheet.width + 64 + x) * 4 + 3]; n += v; sx += v * x; }
        const g1 = await T.made('girl', hair, { lips: 'pink' }), g = await T.made('girl', hair, { lips: 'pink', shadow: 'blue' }), d = T.differ(T.shot(g1, 90), T.shot(g, 90), T.where(g, LID), { far: 24 }); out.lids[hair] = { n: d.n, at: 360 + (d.x - 360) / g.body.head, own: 392 + sx / n }; }
      const b0 = await T.made('boy', 'short'), b1 = await T.made('boy', 'short', { lips: 'red', shadow: 'blue', cheeks: 'pink' }); out.boy = T.differ(T.shot(b0, 90), T.shot(b1, 90), [0, 0, 720, 1280], { far: 0 }).n;
      return out;
    }, [MOUTH, LID, CHEEK]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.equal(r.boy, 0, 'make-up on the boy'); assert.ok(r.again.n >= 25 && r.again.b - r.again.r >= 15, 'the lips are to change to the new colour: ' + JSON.stringify(r.again));
    for (const k in r.lids) assert.ok(r.lids[k].n >= 25, k + ': no eye shadow: ' + r.lids[k].n);
    // from one head to the other the colour moves as much as the eyelid does in the sheet (the two eyelids are 10 points apart)
    { const a = r.lids.bob, b = r.lids.braids; assert.ok(Math.abs(b.own - a.own) > 6, 'the two eyelids were to be apart in the sheet'); assert.ok(Math.abs((b.at - a.at) - (b.own - a.own)) <= 2.5, 'the eye shadow is not on the eyelid of her own head: it moved ' + (b.at - a.at).toFixed(1) + ', the eyelid ' + (b.own - a.own).toFixed(1)); }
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
      // against the same head with a bow on (the reason is in CL-3)
      const g0 = await T.made('girl', 'bun', { head: 'bow' }), out = { turned: T.turned(g0) }, rows = g => [Math.floor(PaintedRig.headY(g.body, 120)), Math.ceil(PaintedRig.headY(g.body, 290))];
      for (const p of PaintedLook.PAINTS) { const g = await T.made('girl', 'bun', { head: 'bow', paint: p.id }), n = {}; for (const deg of [50, 90, 270, 310]) n[deg] = T.differ(T.shot(g0, deg), T.shot(g, deg), [0, 0, 720, 1280], { rows: rows(g) }).n; n.away = T.differ(T.shot(g0, 270), T.shot(g, 270), T.where(g, PAINT, true), { outside: true }).n; n.worn = g.e.paint === p.id; out[p.id] = n; }
      // long hair falls behind her: with a face painting nothing changes away from the cheek, down to her feet
      { const l0 = await T.made('girl', 'loose', { head: 'bow' }), l = await T.made('girl', 'loose', { head: 'bow', paint: 'stars' }); out.long = { in: T.differ(T.shot(l0, 270), T.shot(l, 270), T.where(l, PAINT, true)).n, away: T.differ(T.shot(l0, 270), T.shot(l, 270), T.where(l, PAINT, true), { outside: true }).n }; }
      const b0 = await T.made('boy', 'short'), b1 = await T.made('boy', 'short', { paint: 'stars' }); out.boy = { 90: T.differ(T.shot(b0, 90), T.shot(b1, 90), [0, 0, 720, 1280], { rows: rows(b1) }).n, 270: T.differ(T.shot(b0, 270), T.shot(b1, 270), [0, 0, 720, 1280], { rows: rows(b1) }).n, worn: b1.e.paint === 'stars' };
      return out;
    }, [PAINT]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned; assert.ok(r.long.in >= 60 && r.long.away <= 15, 'long hair: the painting on the cheek and nothing else: ' + JSON.stringify(r.long)); delete r.long; assert.equal(Object.keys(r).length, 7);
    for (const k in r) {
      const n = r[k]; assert.ok(n.worn, k + ' was not put on');
      const [shown, hidden] = n[90] > n[270] ? [90, 270] : [270, 90]; assert.ok(n[shown] >= 60, k + ': the painting is to show from one side: ' + JSON.stringify(n)); assert.ok(n[hidden] <= 10, k + ': and not from the other: ' + JSON.stringify(n));
      if (k !== 'boy') { assert.ok(n.away <= 15, k + ': ' + n.away + ' points changed away from the cheek'); const round = n[50] > n[310] ? 90 : 270; assert.ok(Math.max(n[50], n[310]) >= 30, k + ': the round head was to show it on one side: ' + JSON.stringify(n)); assert.equal(shown, round, k + ': it shows on the side on which the round head showed it: ' + JSON.stringify(n)); }
    }
  });
});

test('CL-7: the size bar makes the hat and the glasses bigger and smaller sideways too', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([ABOVE, EYES]) => {
      // on the littlest girl (all of the hat is inside the frame), each thing against the same head with the other thing on (the reason is in CL-3)
      const little = { age: 'little' }, g0 = await T.made('girl', 'bun', { ...little, glasses: 'sun' }), a = T.shot(g0, 90), h0 = await T.made('girl', 'bun', { ...little, head: 'bow' }), c = T.shot(h0, 90), out = { turned: T.turned(g0), hat: [], glasses: [], low: [], top: [], front: [] }, all = [0, 0, 720, 1280];
      // the foot of the hat: the row with 2 % of its points below it (the very last row hangs on one point of the cuff over the arm of the glasses)
      const foot = m => { const rows = new Uint32Array(1280); let n = 0; for (let y = 0; y < 900; y++) for (let x = 0; x < 720; x++) if (m[y * 720 + x]) { rows[y]++; n++; } let k = 0; for (let y = 899; y >= 0; y--) { k += rows[y]; if (k >= n * 0.02) return y; } return -1; };
      for (const s of [-4, 0, 4]) { const g = await T.made('girl', 'bun', { ...little, glasses: 'sun', head: 'beanie', headSize: s }), h = await T.made('girl', 'bun', { ...little, head: 'bow', glasses: 'sun', glassesSize: s }), d = T.differ(a, T.shot(g, 90), T.where(g, [150, -200, 570, 240]), { far: 150 }), k = T.differ(c, T.shot(h, 90), T.where(h, [300, 140, 500, 230]), { far: 150 }); out.hat.push(d.n); out.glasses.push(k.n); out.low.push(foot(T.marks(a, T.shot(g, 90), 150))); out.top.push(d.top); out.front.push(k.to); }
      return out;
    }, [ABOVE, EYES]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned);
    for (const k of ['hat', 'glasses']) { const [small, mid, big] = r[k]; assert.ok(small >= 100, k + ': not there: ' + r[k]); assert.ok(mid >= 1.08 * small && big >= 1.08 * mid, k + ' is to grow with the bar: ' + r[k]); }
    // the hat grows up from where it sits, the glasses from the lens: neither walks away
    for (const [k, what] of [['low', 'the foot of the hat'], ['front', 'the lens']]) assert.ok(Math.max(...r[k]) - Math.min(...r[k]) <= 8, what + ' moved with the bar: ' + r[k].map(v => v.toFixed(0)));
    assert.ok(r.top[0] - r.top[1] >= 10 && r.top[1] - r.top[2] >= 10, 'the top of the hat goes up with the bar: ' + r.top);
  });
});

test('CL-8: with a hat and glasses the change comes little by little and nothing gets see-through above the shoulders', { timeout: 900000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = {};
      for (const [who, hair, more] of [['girl', 'bun', { head: 'straw', glasses: 'sun' }], ['girl', 'loose', { head: 'beanie', glasses: 'heart', lips: 'red' }], ['boy', 'afro', { head: 'beanieBlue', glasses: 'red', paint: 'stars' }]]) {
        const g = await T.made(who, hair, more), rows = Math.round(PaintedRig.headY(g.body, 300)), all = [0, 0, 720, 1280], o = { turned: T.turned(g), side: !!g.pieces.behind.side };
        const P0 = T.pose(g, T.at(g, 54.2)), P1 = T.pose(g, T.at(g, 58.6)); o.sin = Math.sin(T.head(P0) * Math.PI / 180); o.start = T.differ(T.before(g, P0), T.frame(g, P0), all).n; o.whole = T.differ(T.before(g, P1), T.frame(g, P1), all).n;
        const Q0 = T.pose(g, T.at(g, 305.8)), Q1 = T.pose(g, T.at(g, 301.4)); o.sinL = -Math.sin(T.head(Q0) * Math.PI / 180); o.startL = T.differ(T.before(g, Q0), T.frame(g, Q0), all).n; o.wholeL = T.differ(T.before(g, Q1), T.frame(g, Q1), all).n;   // looking to the left (with a face painting, another painting)
        for (const mid of [90, 270]) { const a = T.at(g, mid - 52), b = T.at(g, mid + 52), there = T.full(T.shot(g, mid), rows); let worst = 9, when = 0, n = 0;
          for (let u = a; u <= b; u += 1 / 60) { const P = T.pose(g, u), k = T.full(T.frame(g, P), rows) / Math.min(there, T.full(T.before(g, P), rows)); n++; if (k < worst) { worst = k; when = Math.round(T.head(P)); } } o[mid] = { worst, when, n }; }
        out[hair] = o;
      }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    for (const k in r) { const o = r[k]; assert.ok(o.turned > 30000, k + ': the turn was not drawn: ' + o.turned); assert.ok(o.side, k + ': the side is to be there');
      assert.ok(o.sin > 0.8 && o.sin < 0.825, k + ': the first moment was to be just past 0.8: ' + o.sin); assert.ok(o.whole >= 1500, k + ': the side was to be whole at 0.85: ' + o.whole); assert.ok(o.start <= 0.5 * o.whole, k + ': just past 0.8 already ' + o.start + ' points of ' + o.whole); assert.ok(o.sinL > 0.8 && o.sinL < 0.825, k + ': to the left, the first moment was to be just past 0.8: ' + o.sinL); assert.ok(o.wholeL >= 1500 && o.startL <= 0.5 * o.wholeL, k + ': to the left, just past 0.8 already ' + o.startL + ' points of ' + o.wholeL);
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

test('CL-14: sideways the hat and the bow of the round head are gone: nothing of them is left around the drawing of the side', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = {}, without = (g, deg, names) => { const b = g.pieces.behind, keep = {}; for (const n of names) { keep[n] = b[n]; delete b[n]; } try { return T.shot(g, deg); } finally { for (const n of names) if (keep[n]) b[n] = keep[n]; } };
      for (const [head, names] of [['straw', ['hat']], ['beanie', ['hat']], ['flowers', ['hat']], ['cat', ['rise', 'face']], ['bow', ['rise', 'face']]]) { const g = await T.made('girl', 'bun', { head }); out.turned = Math.min(out.turned || 1e9, T.turned(g)); out[head] = { has: names.every(n => !!g.pieces.behind[n]), 90: T.differ(T.shot(g, 90), without(g, 90, names), [0, 0, 720, 1280]).n, 270: T.differ(T.shot(g, 270), without(g, 270, names), [0, 0, 720, 1280]).n, front: T.differ(T.shot(g, 20), without(g, 20, names), [0, 0, 720, 1280]).n }; }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned;
    for (const k in r) { assert.ok(r[k].has, k + ': the round head has no such piece'); assert.ok(r[k].front >= 300, k + ': near the front the piece of the round head is to be seen: ' + r[k].front); for (const deg of [90, 270]) assert.ok(r[k][deg] <= 10, k + ' at ' + deg + ': ' + r[k][deg] + ' points of the round head are left'); }
  });
});

test('CL-15: the arm of the glasses goes under the hat', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = {};
      for (const head of ['beanie', 'straw', 'beret']) {
        const g0 = await T.made('girl', 'bun', { age: 'little', lips: 'pink' }), g1 = await T.made('girl', 'bun', { age: 'little', lips: 'pink', head }), g2 = await T.made('girl', 'bun', { age: 'little', lips: 'pink', head, glasses: 'sun' }), a = T.shot(g1, 90), b = T.shot(g2, 90);
        // the points of the hat itself (what it changed on the bare head): with the glasses on, they are as they were
        const hat = T.marks(T.shot(g0, 90), a), now = T.marks(a, b); let n = 0, over = 0; for (let i = 0; i < hat.length; i++) if (hat[i]) { n++; if (now[i]) over++; }
        out[head] = { turned: T.turned(g2), hat: n, over, lens: T.differ(a, b, T.where(g2, [420, 150, 480, 222])).n };
      }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    for (const k in r) { const o = r[k]; assert.ok(o.turned > 30000, k + ': the turn was not drawn: ' + o.turned); assert.ok(o.hat >= 3000, k + ': no hat: ' + o.hat); assert.ok(o.lens >= 150, k + ': the glasses are to be there: ' + o.lens); assert.ok(o.over <= 40, k + ': ' + o.over + ' points of the glasses over the hat'); }
  });
});

test('CL-16: the face painting is seen as from the front, not turned over', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async ([PAINT]) => {
      const L = PaintedLook, out = {}, img = id => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'painted/acc-paint-' + id + '.webp'; });
      for (const id of ['stars', 'gems']) {
        const g0 = await T.made('girl', 'bun', { head: 'bow' }), g = await T.made('girl', 'bun', { head: 'bow', paint: id }), a = T.shot(g0, 270), b = T.shot(g, 270), [x0, y0, x1, y1] = T.where(g, PAINT, true), w = x1 - x0, h = y1 - y0; out.turned = T.turned(g);
        // where the painting is in the frame, and how much it changed each point
        const d = new Float32Array(w * h); let l = 1e9, r = -1, t = 1e9, u = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y0 + y) * 720 + x0 + x) * 4, v = Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); d[y * w + x] = v; if (v > 60) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); u = Math.max(u, y); } }
        // the drawing itself in that place, as it is and turned over: which one is it like
        const p = await img(id), like = flip => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (flip) { x.translate(l + r + 1, 0); x.scale(-1, 1); } x.drawImage(p, l, t, r - l + 1, u - t + 1); const q = x.getImageData(0, 0, w, h).data; let s = 0; for (let i = 0; i < w * h; i++) s += (q[4 * i + 3] / 255) * d[i]; return s; };
        out[id] = { as: like(false), over: like(true), box: [l, t, r, u] };
      }
      return out;
    }, [PAINT]);
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned;
    for (const k in r) assert.ok(r[k].as > 1.04 * r[k].over, k + ': it looks turned over: ' + JSON.stringify(r[k]));
  });
});

test('CL-17: sideways a thing for the head is as tall as from the front, and it is never cut at the top of the stage', { timeout: 900000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async things => {
      const L = PaintedLook, S = PaintedStage, out = { tops: {}, cut: {} }, all = [0, 0, 720, 1280], wait = ms => new Promise(f => setTimeout(f, ms));
      // (a) the top of the thing, from the front and sideways, on the littlest girl or boy (all of it is inside the frame), against the same head with glasses only
      for (const [who, id] of things) { const more = { age: 'little', glasses: who === 'boy' ? 'round' : 'sun' }, g0 = await T.made(who, who === 'boy' ? 'short' : 'bun', more), g = await T.made(who, who === 'boy' ? 'short' : 'bun', { ...more, head: id }); out.turned = T.turned(g); out.tops[id] = [0, 90].map(deg => T.differ(T.shot(g0, deg), T.shot(g, deg), all).top); }
      // (b) the stage of the studio: a touch waves, the next one turns her. Sideways, nothing of her on the first row of the picture
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true });
      for (const [who, id] of things) for (const age of ['teen', 'grown']) for (const headSize of [0, 4]) {
        const cv = document.createElement('canvas'); cv.style.cssText = 'width:360px;height:640px;position:fixed;left:0;top:0'; document.body.appendChild(cv);
        const st = S.start(cv, { look: L.clean({ ...L.fresh({ who, age }), hair: who === 'boy' ? 'short' : 'bun', head: id, headSize }), mode: 'idle' });
        for (let i = 0; i < 300 && !(st.ready && st.people(st.time())[0].g.pieces.behind && st.people(st.time())[0].g.pieces.behind.side); i++) await wait(50);
        const head = u => { const P = st.people(u)[0].P; return Math.abs((P.angle ? P.angle.head : 0) * 180 / Math.PI); }; let best = 0, d = 1e9;
        // a touch waves and the next one turns her, when she is free: touch until the turn is on its way
        for (let tries = 0; tries < 40 && d > 6; tries++) { st.touch(); const t0 = st.time(); for (let u = t0; u < t0 + 0.6 + S.TURN; u += 0.01) { const k = Math.abs(head(u) - 90); if (k < d) { d = k; best = u; } } if (d > 6) await wait(150); }
        const row = empty => { for (let k = 0; k < 2; k++) st.paint(x, 720, 1280, { at: best, empty, clean: true }); return x.getImageData(0, 0, 720, 1, {}).data; }, a = row(false).slice(), b = row(true); let n = 0;
        for (let i = 0; i < 720 * 4; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++;
        out.cut[id + ' ' + age + ' ' + headSize] = { n, deg: Math.round(head(best)), side: !!st.people(best)[0].g.pieces.behind.side }; st.stop(); cv.remove();
      }
      return out;
    }, L.GEAR.head.filter(a => a.id !== 'none').map(a => [L.suits(a, 'girl') ? 'girl' : 'boy', a.id]));
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.equal(Object.keys(r.tops).length, 11); assert.equal(Object.keys(r.cut).length, 44);
    for (const k in r.tops) assert.ok(r.tops[k][1] >= r.tops[k][0] - 4, k + ': sideways its top is ' + (r.tops[k][0] - r.tops[k][1]) + ' points above its top from the front');
    for (const k in r.cut) { const o = r.cut[k]; assert.ok(o.side && Math.abs(o.deg - 90) <= 6, k + ': she is not sideways: ' + JSON.stringify(o)); assert.equal(o.n, 0, k + ': ' + o.n + ' points on the first row of the picture: it is cut'); }
  });
});
