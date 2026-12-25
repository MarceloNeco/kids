// Accessories and make-up on the painted girl. Spec: docs/specs/purpurina-personagem-pintada.md, section 11.
// Run from the repository root: node --test purpurina-nova/teste/acessorios.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look } = require('./apoio/pagina.js');
const SLOTS = ['head', 'glasses', 'ears', 'neck', 'back', 'bag'];

// in the page: T.flat(look) = pixels of the painting in its own place (720 x 1280); T.diff(a, b, test) = { n, box, cx, cy } of what changed
const TOOLS = () => { window.T = {
  base: o => PaintedLook.clean({ top: 'plain', bottom: 'jeans', hair: 'bun', ...o }),
  bits: (c, w, h) => { const k = document.createElement('canvas'); k.width = w || c.width; k.height = h || c.height; const g = k.getContext('2d'); g.drawImage(c, 0, 0, k.width, k.height); return g.getImageData(0, 0, k.width, k.height); },
  flat: async e => T.bits(await PaintedStage.still(e, 720, 1280, { alone: true, flat: true, plain: true })),
  stand: async e => T.bits(await PaintedStage.still(e, 720, 1280, { alone: true, pose: 'stand' })),
  diff: (A, B, inside, least = 40) => { let n = 0, l = 1e9, r = -1, t = 1e9, b = -1, sx = 0, sy = 0; const w = A.width; for (let y = 0; y < A.height; y++) for (let x = 0; x < w; x++) { if (inside && !inside(x, y)) continue; const i = (y * w + x) * 4, a = A.data, c = B.data; if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) + Math.abs(a[i + 3] - c[i + 3]) < least) continue; n++; sx += x; sy += y; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } return { n, l, r, t, b, mid: (l + r) / 2, cx: sx / n, cy: sy / n }; }
}; };
const bench = fn => open({ enter: false }, async pg => { await pg.evaluate(TOOLS); await fn(pg); });

test('CC-1: every accessory with every hair: in its place, eyes and mouth free, nothing cut', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const bad = await pg.evaluate(async slots => {
      const bad = [], face = (x, y) => (y > 172 && y < 204 && (Math.abs(x - 322) < 16 || Math.abs(x - 392) < 16)) || (y > 236 && y < 250 && Math.abs(x - 360) < 20);
      const place = { head: d => Math.abs(d.mid - 360) < 16 && d.b < 172 && d.t < 60, glasses: d => Math.abs(d.mid - 360) < 5 && d.t > 120 && d.b < 236 && d.r - d.l > 138 && d.r - d.l < 168, ears: d => Math.abs(d.mid - 360) < 5 && d.t > 195 && d.b < 285, neck: d => Math.abs(d.mid - 360) < 6 && d.t > 282 && d.b < 420 && d.b > 340, back: d => Math.abs(d.mid - 360) < 12 && d.r - d.l > 420, bag: d => d.l > 270 && d.b > 640 && d.b < 780 && d.t < 330 };
      for (const { id: hair } of PaintedLook.HAIRS.filter(h => h.who !== 'boy')) { const flat0 = await T.flat(T.base({ hair })), st0 = await T.stand(T.base({ hair }));
        for (const slot of slots) for (const { id } of PaintedLook.shown(slot, T.base({}))) {
          const e = T.base({ hair, [slot]: id }), F = await T.flat(e), d = T.diff(flat0, F), name = [hair, slot, id].join(' ');
          if (d.n < 150 || !place[slot](d)) bad.push(name + ' place ' + JSON.stringify(d));
          if (slot !== 'glasses' && T.diff(flat0, F, face).n) bad.push(name + ' covers the face');
          const S = await T.stand(e), s = T.diff(st0, S); if (s.n < 150) bad.push(name + ' not on the moving girl');
          let edge = 0; for (let x = 0; x < 720; x++) if (S.data[x * 4 + 3] > 60) edge++; for (let y = 0; y < 1280; y++) for (const x of [0, 719]) if (S.data[(y * 720 + x) * 4 + 3] > 60) edge++; if (edge) bad.push(name + ' cut ' + edge);
        } }
      return bad;
    }, SLOTS);
    assert.deepEqual(bad, []);
  });
});

// the owner, 24/Dec/2026: glasses and beanie were too big for the face. Measures of the painting: head 182 wide, from 54 (top) to 265 (chin); eyes 35 from the middle
test('CC-11: glasses, hats and earrings have the size of her head', () => {
  const HEAD = 182, TOP = 54, EYE = 35, LENS = { heart: 0.273, round: 0.275, star: 0.263, cateye: 0.28, sun: 0.284, red: 0.264 }, bad = [];
  for (const { id, at: [, top, w, k] } of L.GEAR.glasses) { if (Math.abs(LENS[id] * w - EYE) > 10) bad.push(id + ' lens ' + (LENS[id] * w).toFixed(0) + ' from the middle'); if (Math.abs(top + w * k / 2 - 187) > 5) bad.push(id + ' height'); }
  const wide = { straw: 1.75, strawBlue: 1.75, beret: 1.25 };   // brim and soft hat; everything else goes around the head
  for (const { id, at: [, top, w] } of L.GEAR.head) { if (w > HEAD * (wide[id] || 1.12)) bad.push(id + ' width ' + w); if (TOP - top > 84) bad.push(id + ' rises ' + (TOP - top)); }
  for (const id of ['beanie', 'beanieBlue']) if (L.by(L.GEAR.head, id).at[2] < HEAD * 1.02) bad.push(id + ' does not go around the head');
  for (const { id, at: [, , w] } of L.GEAR.ears) if (w > 27) bad.push(id + ' earring ' + w);
  assert.deepEqual(bad, []);
});

test('CC-2: make-up changes only its own place, and shows on the 6 skins in the 6 colours', { timeout: 120000 }, async () => {
  await bench(async pg => {
    const bad = await pg.evaluate(async () => {
      const bad = [], area = { lips: (x, y) => y > 228 && y < 256 && Math.abs(x - 357) < 34, shadow: (x, y) => y > 154 && y < 186 && Math.abs(x - 357) > 14 && Math.abs(x - 357) < 74, cheeks: (x, y) => y > 192 && y < 246 && Math.abs(x - 357) > 12 && Math.abs(x - 357) < 88, paint: (x, y) => y > 192 && y < 272 && Math.abs(x - 357) > 8 && Math.abs(x - 357) < 88 };
      for (const { id: skin } of PaintedLook.SKINS) { const A = await T.flat(T.base({ skin }));
        for (const key of ['lips', 'shadow', 'cheeks', 'paint']) for (const { id } of key === 'paint' ? PaintedLook.PAINTS : PaintedLook.MAKEUP) {
          const B = await T.flat(T.base({ skin, [key]: id })), soft = key === 'cheeks' ? 26 : 40, all = T.diff(A, B, null, soft), own = T.diff(A, B, area[key], soft), name = [skin, key, id].join(' ');
          if (own.n < { lips: 90, shadow: 200, cheeks: 200, paint: 280 }[key]) bad.push(name + ' hardly seen ' + own.n); if (all.n !== own.n) bad.push(name + ' outside ' + (all.n - own.n) + ' ' + JSON.stringify(all)); } }
      return bad;
    });
    assert.deepEqual(bad, []);
  });
});

test('CC-3: she blinks with eye shadow and face paint on: the closed eyelid has the colour, the paint stays', { timeout: 60000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const at = async (e, blink) => { const g = await PaintedStage.girl(PaintedLook.clean(e)), P = PaintedRig.pose(0, 0, 0, {}); P.blink = blink; const c = document.createElement('canvas'), E = PaintedRig.create(c); E.clear(720, 1280); E.draw(E.model(g.pieces), P, { x: 0, y: 0, s: 1, w: 720 }); return T.bits(c); };
      const blue = D => { let n = 0; for (let y = 140; y < 230; y++) for (let x = 260; x < 460; x++) { const i = (y * 720 + x) * 4, d = D.data; if (d[i + 3] > 200 && d[i + 2] > d[i] + 15) n++; } return n; }, e = T.base({}), s = { ...e, shadow: 'blue' }, p = { ...e, paint: 'butterfly' };
      return { open: blue(await at(s, 0)), closed: blue(await at(s, 1)), none: blue(await at(e, 1)), paintOpen: T.diff(await at(e, 0), await at(p, 0)).n, paintClosed: T.diff(await at(e, 1), await at(p, 1)).n };
    });
    assert.ok(r.open > 200, JSON.stringify(r)); assert.ok(r.closed > r.open * 1.5, JSON.stringify(r)); assert.ok(r.none < 20, JSON.stringify(r)); assert.ok(r.paintClosed > r.paintOpen * 0.95 && r.paintOpen > 300, JSON.stringify(r));
  });
});

test('CC-4: walking, standing and dancing: the hat goes with the head, no jump, the wings flap and the cape swings', { timeout: 240000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const c = document.createElement('canvas'), E = PaintedRig.create(c), e = T.base({}), girl = o => PaintedStage.girl(PaintedLook.clean({ ...e, ...o })), g0 = await girl({}), dyed = await girl({ hairColor: 'pink' }), hat = await girl({ head: 'tiara', bag: 'heart' }), wings = await girl({ back: 'angel' }), cape = await girl({ who: 'boy', hair: 'short', top: 'plain', bottom: 'dark', back: 'cape' }), bare = await girl({ who: 'boy', hair: 'short', top: 'plain', bottom: 'dark' });
      const shot = (g, P) => { E.clear(480, 960); E.draw(E.model(g.pieces), P, { x: 60, y: 140, s: 1 * 0.95, w: 640 }); return T.bits(c); }, out = {};
      for (const [name, pose, from, step, n] of [['walk', s => PaintedStage.poseAt(s, 0, 0), 1, 0.05, 44], ['idle', s => PaintedStage.idleAt(s, 0, 0), 0, 0.1, 40], ['dance', s => PaintedStage.danceAt(s, s / 7, 0), 5, 0.05, 50]]) {
        let last = null, jump = 0; const off = [], wide = [], hem = [];
        for (let i = 0; i < n; i++) { const P = pose(from + i * step), A = shot(g0, P), k = 960 / 1280, d = T.diff(A, shot(hat, P), (x, y) => y < 400 * k), h = T.diff(A, shot(dyed, P)), q = [h.cx, h.cy];
          off.push([d.cx - q[0], d.cy - q[1]]); if (last) jump = Math.max(jump, Math.hypot(d.cx - last[0], d.cy - last[1])); last = [d.cx, d.cy];
          wide.push(P.flap); const v = T.diff(shot(bare, P), shot(cape, P)); hem.push((v.l + v.r) / 2 - q[0]); }
        const range = l => Math.max(...l) - Math.min(...l); out[name] = { x: range(off.map(o => o[0])), y: range(off.map(o => o[1])), jump, flap: range(wide), swing: range(hem) };
      }
      // the same pose, wings open and closed: the wings get narrower, the rest stays
      const P = PaintedStage.idleAt(0, 0, 0), size = f => { P.flap = f; const A = shot(g0, P), d = T.diff(A, shot(wings, P)); return d.r - d.l; }; out.wings = [size(0), size(1)];
      return out;
    });
    assert.ok(r.wings[0] - r.wings[1] > 15, 'wings stand still: ' + r.wings); delete r.wings;
    for (const k in r) { const v = r[k], t = k + ' ' + JSON.stringify(v); assert.ok(v.x < 18 && v.y < 14, 'hat away from the head: ' + t); assert.ok(v.jump < 16, 'jump: ' + t); assert.ok(v.flap > 0.8, 'the wings do not beat: ' + t); }
    assert.ok(r.walk.swing > 4, JSON.stringify(r.walk));
  });
});

test('CC-5: the two new tabs: a tap wears, another takes off; the colours of the make-up', { timeout: 120000 }, async () => {
  await open({}, async pg => {
    await studio(pg); const has = (id, on) => pg.waitForFunction(([i, o]) => document.querySelector(`#options [data-id=${i}]`).getAttribute('aria-pressed') === String(o), [id, on]);
    await pg.click('#tabs [data-id=gear]'); assert.equal(await pg.isVisible('#colors'), false);
    for (const [slot, id] of [['head', 'cat'], ['glasses', 'round'], ['ears', 'pearl'], ['neck', 'heart'], ['back', 'fairy'], ['bag', 'bunny']]) { await pg.click(`#options [data-id=${slot}-${id}]`); await has(slot + '-' + id, true); assert.equal((await look(pg))[slot], id); }
    await pg.click('#options [data-id=head-bow]'); await has('head-bow', true); await has('head-cat', false); await has('ears-pearl', true);
    await pg.click('#options [data-id=head-bow]'); await has('head-bow', false); assert.equal((await look(pg)).head, 'none');
    await pg.waitForFunction(() => { const s = PaintedStage.of(document.querySelector('#studioStage')); return s.look.head === 'none' && s.look.bag === 'bunny'; });
    // every picture of the tab arrives
    await pg.waitForFunction(() => [...document.querySelectorAll('#options img')].length === 30 && [...document.querySelectorAll('#options img')].every(i => i.complete && i.naturalWidth > 20));
    await pg.click('#tabs [data-id=makeup]'); assert.equal(await pg.isVisible('#colors'), true);
    await pg.click('#options [data-id=lips]'); await has('lips', true); const first = (await look(pg)).lips; assert.notEqual(first, 'none');
    await pg.click('#colors [data-id=purple]'); assert.equal((await look(pg)).lips, 'purple'); assert.equal(await pg.getAttribute('#colors [data-id=purple]', 'aria-pressed'), 'true');
    await pg.click('#options [data-id=shadow]'); await has('shadow', true); await pg.click('#colors [data-id=blue]'); let e = await look(pg); assert.deepEqual([e.lips, e.shadow], ['purple', 'blue']);
    await pg.click('#options [data-id=lips]'); assert.equal((await look(pg)).lips, 'purple', 'the first tap only shows its colours'); assert.equal(await pg.getAttribute('#colors [data-id=purple]', 'aria-pressed'), 'true');
    await pg.click('#options [data-id=lips]'); await has('lips', false); assert.equal((await look(pg)).lips, 'none');
    await pg.click('#colors [data-id=red]'); assert.equal((await look(pg)).lips, 'red', 'a colour puts the product of the moment');
    await pg.click('#options [data-id=paint-stars]'); await has('paint-stars', true); await pg.click('#options [data-id=paint-stars]'); await has('paint-stars', false);
    await pg.click('#btFerramentas'); await pg.click('#btDesfazer'); assert.equal((await look(pg)).paint, 'stars');
    await pg.click('#btDesfilar'); await ready(pg, '#showStage'); assert.deepEqual(await pg.evaluate(() => { const l = PaintedStage.of(document.querySelector('#showStage')).look; return [l.back, l.bag, l.lips, l.shadow]; }), ['fairy', 'bunny', 'red', 'blue']);
  });
});

test('CC-7: without WebGL the accessories and the make-up are there too', { timeout: 60000 }, async () => {
  await open({ noGL: true }, async pg => {
    await studio(pg); await pg.evaluate(TOOLS); await pg.waitForTimeout(1500);
    const n = await pg.evaluate(async () => { const st = PaintedStage.of(document.querySelector('#studioStage')), out = [], one = () => T.bits(st.canvas, 180, Math.round(180 * st.canvas.height / st.canvas.width)); await st.wear(T.base({})); const A = one(); for (const p of [{ head: 'beanie' }, { back: 'fairy' }, { bag: 'sparkle' }, { neck: 'beads' }, { glasses: 'sun' }, { lips: 'red', shadow: 'blue', paint: 'hearts' }]) { await st.wear(T.base(p)); out.push(T.diff(A, one()).n); } return out; });
    assert.ok(n.every(x => x >= 8), String(n));
  });
});

test('CC-9: changing an accessory is quick on a slow device (processor 6 times slower): up to 1 s', { timeout: 120000 }, async () => {
  await open({}, async pg => {
    await studio(pg); const cdp = await pg.context().newCDPSession(pg);
    const change = p => pg.evaluate(async q => { const s = PaintedStage.of(document.querySelector('#studioStage')), t = performance.now(); await s.wear({ ...s.look, ...q }); return performance.now() - t; }, p);
    for (const p of [{ head: 'cat' }, { back: 'angel' }, { bag: 'bunny' }, { lips: 'red' }, { shadow: 'blue' }]) await change(p); await change({ head: 'none', back: 'none', bag: 'none', lips: 'none', shadow: 'none' });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); const times = []; for (const p of [{ head: 'cat' }, { back: 'angel' }, { bag: 'bunny' }, { lips: 'red' }, { head: 'bow' }, { shadow: 'blue' }]) times.push(Math.round(await change(p)));
    assert.ok(times.sort((a, b) => a - b)[3] <= 1000, 'ms: ' + times);
  });
});

test('CC-10: another skin never paints the hair: dark hair stays dark, both ears change (0.11.0 painted patches on the bob)', { timeout: 60000 }, async () => {
  await bench(async pg => {
    const r = await pg.evaluate(async () => {
      const out = {}; for (const hair of ['bob', 'curly']) { const e = T.base({ hair }), A = await T.flat(e), B = await T.flat({ ...e, skin: 's1' }), lum = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; let bad = 0; const ears = [0, 0], all = [0, 0];
        for (let y = 60; y < 268; y++) for (let x = 230; x < 490; x++) { const i = (y * 720 + x) * 4, a = A.data, b = B.data; if (a[i + 3] < 250) continue; const eye = y > 150 && y < 206 && Math.abs(x - 357) < 80; if (!eye && lum(a, i) < 48 && lum(b, i) - lum(a, i) > 14) bad++; if (hair === 'bob' && y > 176 && y < 215 && lum(a, i) > 110 && (x < 288 || x > 438)) { const e = x < 360 ? 0 : 1; all[e]++; if (lum(b, i) - lum(a, i) > 6) ears[e]++; } }
        out[hair] = { bad, ears: ears.map((n, i) => n / all[i]), all }; }
      return out;
    });
    assert.ok(r.bob.bad < 60 && r.curly.bad < 60, JSON.stringify(r)); assert.ok(r.bob.all[0] > 20 && r.bob.all[1] > 40 && r.bob.ears[0] > 0.8 && r.bob.ears[1] > 0.8, JSON.stringify(r));
  });
});
