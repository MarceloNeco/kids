// The head seen from the side in the turn. Spec: docs/specs/purpurina-personagem-pintada.md, section 21 (RN-66 to RN-73, CK-1 to CK-11).
// Run from the repository root: node --test purpurina-nova/teste/perfil.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-look.js');
const L = globalThis.PaintedLook;
const { open, game } = require('./apoio/pagina.js');
const HEADS = L.HAIRS.map(h => [h.who === 'boy' ? 'boy' : 'girl', h.id]);

// what the tests use inside the page: a look made and its back ready, the moment of the turn in which the head is at an angle, one frame drawn, and what is in it above the shoulders
const TOOLS = () => {
  const L = PaintedLook, S = PaintedStage, ROWS = 300;
  const made = async (who, hair, more) => { const e = L.clean({ ...L.fresh({ who, age: L.AGES[2].id }), hair, skin: 's6', hairColor: 'pink', ...more }), g = await S.girl(e); await S.backs(g); return g; };
  const pose = (g, u) => S.idleAt(5 + u, g.arms, 0, g.body, u), head = P => (P.angle ? P.angle.head : 0) * 180 / Math.PI;
  const at = (g, deg) => { let best = 0, d = 1e9; for (let u = 0; u <= S.TURN; u += 0.004) { const k = Math.abs(head(pose(g, u)) - deg); if (k < d) { d = k; best = u; } } return best; };
  const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d', { willReadFrequently: true });
  const draw = (g, P) => { for (const k of [0.3, 0]) { x.clearRect(0, 0, 720, 1280); S.show(x, { g }, k ? { ...P, clock: (P.clock || 0) + k } : P); } return x.getImageData(0, 0, 720, ROWS).data; };
  // the same frame without the painting of the side: the turn as it was
  const bare = (g, P) => { const b = g.pieces.behind, keep = b.side; delete b.side; try { return draw(g, P); } finally { if (keep) b.side = keep; } };
  const skin = (r, g, b) => Math.abs(r - 95) < 45 && Math.abs(g - 56) < 34 && Math.abs(b - 37) < 34, pink = (r, g, b) => r > 150 && b > 110 && g < r - 50;
  const read = d => { let s = 0, sx = 0, h = 0, hx = 0, full = 0; for (let k = 0, i = 0; k < d.length; k += 4, i++) { if (d[k + 3] > 250) full++; if (d[k + 3] <= 200) continue; const px = i % 720; if (skin(d[k], d[k + 1], d[k + 2])) { s++; sx += px; } else if (pink(d[k], d[k + 1], d[k + 2])) { h++; hx += px; } } return { skin: s, hair: h, full, lead: Math.round(sx / Math.max(1, s) - hx / Math.max(1, h)) }; };
  const same = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
  window.T = { made, pose, head, at, draw, bare, read, same };
};
const bench = (fn, o) => open({ enter: false, ctx: { viewport: { width: 900, height: 900 } }, ...o }, async pg => { await pg.waitForFunction(() => window.PaintedStage && window.PaintedLook); await pg.evaluate('(' + TOOLS.toString() + ')()'); await fn(pg); });

test('CK-1: every head has the painting of its side, small, and kept for playing without internet', () => {
  const sw = fs.readFileSync(path.join(game, 'sw.js'), 'utf8'); let all = 0;
  for (const [, id] of HEADS) {
    const f = path.join(game, 'painted', 'side-' + id + '.webp'); assert.ok(fs.existsSync(f), 'no painting of the side for ' + id);
    const n = fs.statSync(f).size; all += n; assert.ok(n <= 30 * 1024, id + ' weighs ' + n); assert.ok(sw.includes("'painted/side-" + id + ".webp'"), id + ' is not in the list of the service worker');
  }
  assert.ok(all <= 200 * 1024, 'the twelve weigh ' + all);
});

test('CK-2, CK-3, CK-4 and CK-5: sideways each head shows its side, to the right and to the left, in the colours chosen; elsewhere nothing changes', { timeout: 900000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair]) => {
        const g = await T.made(who, hair), out = { has: !!g.pieces.behind.side };
        for (const deg of [0, 45, 90, 180, 270]) { const P = T.pose(g, T.at(g, deg)), a = T.draw(g, P), b = T.bare(g, P); out[deg] = { ...T.read(a), was: T.read(b), differ: T.same(a, b), head: Math.round(T.head(P)) }; }
        return out;
      }, [who, hair]);
      assert.ok(r.has, hair + ': no piece of the side');
      for (const deg of [0, 45, 90, 180, 270]) assert.ok(Math.abs(r[deg].head - deg) <= 3, hair + ': the head was to be at ' + deg + ' and is at ' + r[deg].head);
      for (const deg of [90, 270]) {
        const m = r[deg];
        assert.ok(m.skin >= 1.15 * m.was.skin, [hair, deg, 'skin', m.skin, 'was', m.was.skin].join(' '));   // CK-2
        assert.ok(m.hair >= 0.6 * m.was.hair, [hair, deg, 'pink hair', m.hair, 'was', m.was.hair].join(' '));   // CK-4
        assert.ok(m.differ > 2000, hair + ' ' + deg + ': the side changes nothing');
      }
      assert.ok(r[90].lead >= 25, hair + ': at 90 the face is to be at the right of the hair: ' + r[90].lead);   // CK-3
      assert.ok(r[270].lead <= -25, hair + ': at 270 the face is to be at the left of the hair: ' + r[270].lead);
      for (const deg of [0, 45, 180]) assert.equal(r[deg].differ, 0, hair + ' ' + deg + ': the drawing is not the one of before');   // CK-5
    }
  });
});

test('CK-6: with something on the head or on the face the turn stays as it was; earrings, necklace, cape and bag go with the side', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const L = PaintedLook, out = {}, first = k => L.GEAR[k][0].id, col = L.MAKEUP[0].id;
      const looks = { hat: { head: first('head') }, glasses: { glasses: first('glasses') }, lips: { lips: col }, shadow: { shadow: col }, cheeks: { cheeks: col }, paint: { paint: L.PAINTS[0].id }, ears: { ears: first('ears') }, neck: { neck: first('neck') }, back: { back: first('back') }, bag: { bag: first('bag') } };
      for (const k in looks) { const g = await T.made('girl', 'bun', looks[k]); out[k] = { side: !!g.pieces.behind.side, worn: Object.keys(looks[k]).every(f => g.e[f] === looks[k][f]) }; }
      return out;
    });
    for (const k in r) assert.ok(r[k].worn, k + ' was not put on');
    for (const k of ['hat', 'glasses', 'lips', 'shadow', 'cheeks', 'paint']) assert.equal(r[k].side, false, 'with ' + k + ' the turn is to stay as it was');
    for (const k of ['ears', 'neck', 'back', 'bag']) assert.equal(r[k].side, true, 'with ' + k + ' the side is to be there');
  });
});

test('CK-7: in the whole change nothing gets see-through above the shoulders', { timeout: 900000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair]) => {
        const g = await T.made(who, hair), full = P => T.read(T.draw(g, P)).full, out = [];
        for (const mid of [90, 270]) {
          const a = T.at(g, mid - 52), b = T.at(g, mid + 52), there = full(T.pose(g, T.at(g, mid))); let worst = 9, when = 0, n = 0;
          for (let u = a; u <= b; u += 1 / 60) { const P = T.pose(g, u), k = full(P) / Math.min(there, T.read(T.bare(g, P)).full); n++; if (k < worst) { worst = k; when = Math.round(T.head(P)); } }
          out.push({ mid, worst, when, n });
        }
        return out;
      }, [who, hair]);
      for (const m of r) { assert.ok(m.n > 20, hair + ': only ' + m.n + ' moments looked at'); assert.ok(m.worst >= 0.8, [hair, 'around', m.mid, 'at', m.when, 'full points', m.worst.toFixed(2), 'of what there was'].join(' ')); }
    }
  });
});

test('CK-8: a painting of the side that does not arrive leaves the turn as it was', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const g = await T.made('girl', 'bun'), P = T.pose(g, T.at(g, 90)); return { side: !!g.pieces.behind.side, back: !!g.pieces.behind.top, ...T.read(T.draw(g, P)) }; });
    assert.equal(r.side, false); assert.ok(r.back, 'the back did not arrive'); assert.ok(r.full > 20000, 'nothing drawn: ' + r.full);
  }, { route: pg => pg.route(/painted\/side-/, q => q.abort()) });
});

test('CK-9: a dance never takes the painting of the side', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => { const g = await T.made('girl', 'bun'), P = { ...T.pose(g, T.at(g, 90)), dance: true }, Q = T.pose(g, T.at(g, 90)); return { has: !!g.pieces.behind.side, dance: T.same(T.draw(g, P), T.bare(g, P)), turn: T.same(T.draw(g, Q), T.bare(g, Q)) }; });
    assert.ok(r.has); assert.equal(r.dance, 0, 'the dance changed'); assert.ok(r.turn > 2000, 'the turn has the side');
  });
});

test('CK-10: the earring of the ear that shows goes on sideways', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const L = PaintedLook, g = await T.made('girl', 'bun'), e = await T.made('girl', 'bun', { ears: L.GEAR.ears[0].id }), out = { has: !!e.pieces.behind.side };
      for (const deg of [90, 270]) out[deg] = T.same(T.draw(g, T.pose(g, T.at(g, deg))), T.draw(e, T.pose(e, T.at(e, deg))));
      return out;
    });
    assert.ok(r.has, 'no piece of the side'); for (const deg of [90, 270]) assert.ok(r[deg] > 300, 'no earring at ' + deg + ': ' + r[deg]);
  });
});
