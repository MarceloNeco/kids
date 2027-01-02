// The head seen from the side in the turn. Spec: docs/specs/purpurina-personagem-pintada.md, section 21 (RN-66 to RN-73, CK-1 to CK-18).
// Run from the repository root: node --test purpurina-nova/teste/perfil.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-look.js');
const L = globalThis.PaintedLook;
const { open, game } = require('./apoio/pagina.js');
const HEADS = L.HAIRS.map(h => [h.who === 'boy' ? 'boy' : 'girl', h.id]);
// CK-12: how many points of the round head, at least, are empty once the painting of the side took its place (heads whose hair is wider than their side)
const LEFT = { curly: 2500, pigtails: 800, bun: 300, quiff: 230, afro: 150 };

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
  // points that were full in a and are empty in b; and how far apart two frames are, all colours summed
  const emptied = (a, b) => { let n = 0; for (let k = 3; k < a.length; k += 4) if (a[k] > 200 && b[k] < 50) n++; return n; };
  const apart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += Math.abs(a[i] - b[i]); return n; };
  // one whole frame (720 x 1280), with the painting of the side and as it was before it
  const wide = document.createElement('canvas'); wide.width = 720; wide.height = 1280; const wx = wide.getContext('2d', { willReadFrequently: true });
  const frame = (g, P) => { for (const k of [0.3, 0]) { wx.clearRect(0, 0, 720, 1280); S.show(wx, { g }, k ? { ...P, clock: (P.clock || 0) + k } : P); } return wx.getImageData(0, 0, 720, 1280).data; };
  const before = (g, P) => { const b = g.pieces.behind, keep = b.side; delete b.side; try { return frame(g, P); } finally { if (keep) b.side = keep; } };
  // the turn is really drawn: when the engine gives up, the stage shows the still painting of the front, and a test that compares two frames would pass for nothing
  const turned = g => { const a = frame(g, pose(g, 0)).slice(), b = frame(g, pose(g, at(g, 90))); let n = 0; for (let k = 3; k < a.length; k += 4) if ((a[k] > 128) !== (b[k] > 128)) n++; return n; };
  window.T = { made, pose, head, at, draw, bare, read, same, emptied, apart, frame, before, turned };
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
  const asked = new Set();   // the paintings of the side the page asked for, from before it opened (the stage keeps each one, so it asks only once)
  await bench(async pg => {
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair]) => {
        const g = await T.made(who, hair), out = { has: !!g.pieces.behind.side };
        for (const deg of [0, 15, 90, 180, 270]) { const P = T.pose(g, T.at(g, deg)), a = T.draw(g, P), b = T.bare(g, P); out[deg] = { ...T.read(a), was: T.read(b), differ: T.same(a, b), head: Math.round(T.head(P)) }; }
        return out;
      }, [who, hair]);
      assert.ok(r.has, hair + ': no piece of the side');
      for (const deg of [0, 15, 90, 180, 270]) assert.ok(Math.abs(r[deg].head - deg) <= 3, hair + ': the head was to be at ' + deg + ' and is at ' + r[deg].head);
      for (const deg of [90, 270]) {
        const m = r[deg];
        assert.ok(m.skin >= 1.15 * m.was.skin, [hair, deg, 'skin', m.skin, 'was', m.was.skin].join(' '));   // CK-2
        assert.ok(m.hair >= 0.6 * m.was.hair, [hair, deg, 'pink hair', m.hair, 'was', m.was.hair].join(' '));   // CK-4
        assert.ok(m.differ > 2000, hair + ' ' + deg + ': the side changes nothing');
      }
      assert.ok(r[90].lead >= 25, hair + ': at 90 the face is to be at the right of the hair: ' + r[90].lead);   // CK-3
      assert.ok(r[270].lead <= -25, hair + ': at 270 the face is to be at the left of the hair: ' + r[270].lead);
      for (const deg of [0, 15, 180]) assert.equal(r[deg].differ, 0, hair + ' ' + deg + ': the drawing is not the one of before');   // CK-5
      assert.ok(asked.has(hair), hair + ': the painting of the side of this head was not asked for: ' + [...asked]);
    }
  }, { route: pg => pg.on('request', q => { const m = /painted\/side-(\w+)\.webp/.exec(q.url()); if (m) asked.add(m[1]); }) });
});

test('CK-6: with anything she wears the side is there (since 0.32.0, section 22, also with something on the head or on the face)', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const L = PaintedLook, out = {}, first = k => L.GEAR[k][0].id, col = L.MAKEUP[0].id;
      const looks = { hat: { head: first('head') }, glasses: { glasses: first('glasses') }, lips: { lips: col }, shadow: { shadow: col }, cheeks: { cheeks: col }, paint: { paint: L.PAINTS[0].id }, ears: { ears: first('ears') }, neck: { neck: first('neck') }, back: { back: first('back') }, bag: { bag: first('bag') } };
      for (const k in looks) { const g = await T.made('girl', 'bun', looks[k]); out[k] = { side: !!g.pieces.behind.side, worn: Object.keys(looks[k]).every(f => g.e[f] === looks[k][f]) }; }
      return out;
    });
    for (const k in r) assert.ok(r[k].worn, k + ' was not put on');
    assert.equal(Object.keys(r).length, 10); for (const k in r) assert.equal(r[k].side, true, 'with ' + k + ' the side is to be there');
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

test('CK-12: sideways the round head goes away: nothing of it is left beside the painting of the side', { timeout: 600000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of HEADS) {
      const r = await pg.evaluate(async ([who, hair]) => { const g = await T.made(who, hair), out = {}; for (const deg of [90, 270]) { const P = T.pose(g, T.at(g, deg)); out[deg] = T.emptied(T.bare(g, P), T.draw(g, P)); } return out; }, [who, hair]);
      if (process.env.SHOW) console.log(hair, JSON.stringify(r));
      const least = LEFT[hair]; if (least) for (const deg of [90, 270]) assert.ok(r[deg] >= least, [hair, deg, 'points of the round head that went away', r[deg], 'of at least', least].join(' '));
    }
  });
});

test('CK-13: the painting of the side comes in little by little, it does not pop', { timeout: 300000 }, async () => {
  await bench(async pg => {
    for (const [who, hair] of [['girl', 'bun'], ['boy', 'short']]) {
      const r = await pg.evaluate(async ([who, hair]) => {
        const g = await T.made(who, hair); g.pieces.behind.quarter = g.pieces.behind.quarterL = null;   // over the round head, as with a hat on: how the side comes over the painting of three quarters is CN-5 and CN-6
        const far = deg => { const P = T.pose(g, T.at(g, deg)); return { sin: Math.sin(T.head(P) * Math.PI / 180), apart: T.apart(T.draw(g, P), T.bare(g, P)) }; };
        return { start: far(54.2), whole: far(58.6) };
      }, [who, hair]);
      assert.ok(r.start.sin > 0.8 && r.start.sin < 0.825, hair + ': the first moment was to be just past 0.8: ' + r.start.sin); assert.ok(r.whole.sin >= 0.85 && r.whole.sin < 0.87, hair + ': ' + r.whole.sin);
      assert.ok(r.start.apart > 0, hair + ': nothing of the side just past 0.8'); assert.ok(r.start.apart <= 0.6 * r.whole.apart, [hair, 'just past 0.8 the side is already', (r.start.apart / r.whole.apart).toFixed(2), 'of itself'].join(' '));
    }
  });
});

// CK-14 to CK-16: the three findings of the independent review, each one red before its fix
test('CK-14: with the curls, sideways the hood and the collar are still there, not cut in a straight line', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const cloth = { hoodie: (r, g, b) => r > 200 && g > 70 && g < 160 && b > 70 && b < 170, jacket: (r, g, b) => r > 130 && r < 215 && b > 150 && b - g > 25 && r - g > 5 }, out = {};
      // her own dark hair: the pink one has the colours of these blouses
      for (const top in cloth) { const g = await T.made('girl', 'curly', { top, skin: 's2', hairColor: 'own' }), rows = Math.round(PaintedRig.headY(g.body, 322)); out.turned = Math.min(out.turned || 1e9, T.turned(g));
        const count = d => { let n = 0; for (let k = 0; k < rows * 720 * 4; k += 4) if (d[k + 3] > 200 && cloth[top](d[k], d[k + 1], d[k + 2])) n++; return n; };
        for (const deg of [90, 270]) { const P = T.pose(g, T.at(g, deg)); out[top + ' ' + deg] = { now: count(T.frame(g, P)), least: { hoodie: 900, jacket: 120 }[top] }; } }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned;
    // measured: about 1240 points of the hood and 200 of the collar; cut in a straight line with the round head, 620 and none
    for (const k in r) assert.ok(r[k].now >= r[k].least, k + ': points of the blouse above the chest: ' + r[k].now + ', at least ' + r[k].least);
  });
});

test('CK-15: sideways the earring stays at the ear of the painting, it does not slide over the cheek', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made('girl', 'bun'), e = await T.made('girl', 'bun', { ears: PaintedLook.GEAR.ears[0].id }), out = {}, turned = T.turned(e);
      for (const deg of [66, 90, 114, 246, 270, 294]) { const P = T.pose(g, T.at(g, deg)), a = T.frame(g, P).slice(), b = T.frame(e, P); let n = 0, sx = 0; for (let k = 0, i = 0; k < a.length; k += 4, i++) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 60) { n++; sx += i % 720; } out[deg] = { n, x: Math.round(sx / Math.max(1, n)), sin: Math.abs(Math.sin(T.head(P) * Math.PI / 180)) }; }
      return { out, turned };
    }).then(q => { assert.ok(q.turned > 30000, 'the turn was not drawn: ' + q.turned); return q.out; });
    for (const d in r) { assert.ok(r[d].sin >= 0.9, 'at ' + d + ' the painting of the side was to be alone'); assert.ok(r[d].n > 100, 'no earring at ' + d); }
    // the painted head does not turn between these moments (it only gets up to 10% narrower), so its ear moves a few points; the earring stays with it
    for (const [a, b] of [[66, 114], [246, 294]]) assert.ok(Math.abs(r[a].x - r[b].x) <= 25, 'the earring goes from x ' + r[a].x + ' (head at ' + a + ') to x ' + r[b].x + ' (head at ' + b + ') while the painted ear stays where it is');
  });
});

test('CK-16: with the pigtails, sideways no stripe of hair is left across the bottom of the neck', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made('girl', 'pigtails', { skin: 's2', hairColor: 'blue' }), blue = (r, g, b) => b > 150 && b - r > 60 && b - g > 25, out = {}, turned = T.turned(g);
      for (const deg of [90, 270]) { const P = T.pose(g, T.at(g, deg)), d = T.frame(g, P); let n = 0, y0 = 1e9, y1 = 0, all = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 200 && blue(d[k], d[k + 1], d[k + 2])) all++; for (let y = 245; y < 290; y++) for (let x = deg === 270 ? 270 : 330; x < (deg === 270 ? 390 : 450); x++) { const k = (y * 720 + x) * 4; if (d[k + 3] > 200 && blue(d[k], d[k + 1], d[k + 2])) { n++; y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } out[deg] = { n, y0, y1, all }; }
      return { out, turned };
    }).then(q => { assert.ok(q.turned > 30000, 'the turn was not drawn: ' + q.turned); return q.out; });
    for (const d in r) { assert.ok(r[d].all > 5000, 'head at ' + d + ': the hair was to be blue: ' + r[d].all); assert.ok(r[d].n <= 30, 'head at ' + d + ': ' + r[d].n + ' points of hair between the chin and the collar (rows ' + r[d].y0 + ' to ' + r[d].y1 + ')'); }
  });
});

// CK-17 and CK-18: two planted errors that no test saw
test('CK-17: below the chest nothing changes: the blouse without the head is drawn only above it', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = {};
      for (const hair of ['curly', 'pigtails']) { const g = await T.made('girl', hair, { top: 'hoodie', bottom: 'denim' }), from = Math.round(PaintedRig.headY(g.body, 380)) * 720 * 4; out.turned = Math.min(out.turned || 1e9, T.turned(g));
        for (const deg of [90, 270]) { const P = T.pose(g, T.at(g, deg)), a = T.before(g, P).slice(), b = T.frame(g, P); let n = 0, all = 0; for (let k = from; k < a.length; k += 4) { if (a[k + 3] > 128) all++; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) + Math.abs(a[k + 3] - b[k + 3]) > 60) n++; } out[hair + ' ' + deg] = { n, all }; } }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); delete r.turned;
    for (const k in r) { assert.ok(r[k].all > 50000, k + ': she was to be there: ' + r[k].all); assert.ok(r[k].n <= 60, k + ': points that changed below the chest: ' + r[k].n); }
  });
});

test('CK-18: sideways there is one earring, the one that hangs on the painted ear', { timeout: 300000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const g = await T.made('girl', 'bun'), e = await T.made('girl', 'bun', { ears: PaintedLook.GEAR.ears[0].id }), out = { turned: T.turned(e) };
      for (const deg of [54.2, 66, 78, 90, 102, 114]) { const P = T.pose(g, T.at(g, deg)), a = T.frame(g, P).slice(), b = T.frame(e, P); let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 60) n++; out[deg] = n; if (deg < 60) out.sin = Math.sin(T.head(P) * Math.PI / 180); }
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r));
    assert.ok(r.turned > 30000, 'the turn was not drawn: ' + r.turned); assert.ok(r[90] > 100, 'no earring at 90');
    // just past 0.8 the painting of the side is still faint, and so is the earring that hangs on it: the two that turn with the round head are the only whole ones (measured: 512 points; 741 with a third one)
    assert.ok(r.sin > 0.8 && r.sin < 0.825, 'the first moment was to be just past 0.8: ' + r.sin); assert.ok(r[54.2] <= 2.1 * r[90], 'just past 0.8: ' + r[54.2] + ' points of earring, ' + r[90] + ' at 90: the one that hangs came at once?');
    for (const d of [66, 78, 102, 114]) assert.ok(r[d] <= 1.4 * r[90], 'head at ' + d + ': ' + r[d] + ' points of earring, ' + r[90] + ' at 90: two earrings?');
  });
});
