// The full turn: she shows the back of the clothes. Spec: docs/specs/purpurina-personagem-pintada.md, section 13.
// Run from the repository root: node --test purpurina-nova/teste/costas.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
require('../painted-rig.js'); require('../painted-look.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js');
const { open, ready, studio, MEASURE, game } = require('./apoio/pagina.js');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const JOINTS = ['hips', 'neck', 'knL', 'knR', 'anL', 'anR', 'elL', 'elR', 'wrL', 'wrR'];
const BONES = [['hipL', 'knL'], ['knL', 'anL'], ['hipR', 'knR'], ['knR', 'anR'], ['shL', 'elL'], ['elL', 'wrL'], ['shR', 'elR'], ['elR', 'wrR']];
const bench = (o, fn) => open({ enter: false, ...o }, async pg => { await pg.evaluate(src => { window.MEASURE = eval('(' + src + ')'); }, MEASURE.toString()); await fn(pg); });

test('CE-1: the turn: no jump, bones of one size, the foot on the floor stays in its place', () => {
  for (const who of ['girl', 'boy']) for (const { id } of L.AGES) {
    const body = R.body(who, id), h = 1 / 60, size = {}; let a = null, v = null, most = 0;
    for (let s = -0.3; s < S.TURN + 0.3; s += h) {
      const b = R.pose(0, 0, s, { body, spin: S.spinAt(s) }), w = {};
      if (a) for (const k of JOINTS) { w[k] = b[k].map((q, i) => q - a[k][i]); if (v) assert.ok(dist(w[k], v[k]) <= 4, [who, id, k, s.toFixed(2), dist(w[k], v[k]).toFixed(1)].join(' ')); }
      for (const [p, q] of BONES) { const l = dist(b[p], b[q]), m = size[p + q] = size[p + q] || [l, l]; m[0] = Math.min(m[0], l); m[1] = Math.max(m[1], l); }
      const up = ['anL', 'anR'].map(k => (k === 'anL' ? 1088 : 1086) - b[k][1]); assert.ok(Math.min(...up) < 1, 'both feet in the air at ' + s.toFixed(2));
      if (a) ['anL', 'anR'].forEach((k, i) => { if (up[i] < 0.5) assert.ok(Math.hypot(w[k][0], w[k][2]) < 1.2, [who, id, k, 'slides', Math.hypot(w[k][0], w[k][2]).toFixed(1), s.toFixed(2)].join(' ')); });
      most = Math.max(most, Math.abs(b.neck[0] - 360)); a = b; if (Object.keys(w).length) v = w;
    }
    for (const k in size) assert.ok(size[k][1] / size[k][0] < 1.02, k + ' ' + size[k]); assert.ok(most < 60, 'she leaves her place: ' + most);
  }
  const back = S.spinAt(S.TURN / 2); assert.ok(Math.abs(back - 1) < 1e-6, 'half way she shows the back'); assert.equal(S.spinAt(0), 0); assert.equal(S.spinAt(S.TURN), 0);
  for (let s = 0; s < S.TURN; s += 0.01) assert.ok(S.spinAt(s) >= S.spinAt(Math.max(0, s - 0.01)) - 1e-9, 'always to the same side');
  let shown = 0; for (let s = 0; s < S.TURN; s += 0.01) if (Math.abs(S.spinAt(s) - 1) < 0.03) shown += 0.01; assert.ok(shown > 0.8, 'the back is shown for ' + shown.toFixed(1));
  assert.ok(S.poseAt(S.ARRIVE + 0.2).spin === 0 && S.poseAt(S.END).spin === 0); let far = 0; for (let s = S.ARRIVE; s < S.END; s += 0.05) far = Math.max(far, S.poseAt(s).spin); assert.ok(far > 1.9, 'the runway has the turn');
});

test('CE-10: the pictures of the back: one of each piece that has a front, small, kept for no internet', () => {
  const have = new Set(fs.readdirSync(path.join(game, 'painted'))), list = fs.readFileSync(path.join(game, 'sw.js'), 'utf8'), need = [];
  for (const t of L.TOPS) need.push('behind-top-' + t.id); for (const b of L.BOTTOMS) need.push('behind-legs-' + b.id); for (const h of L.HAIRS) need.push('behind-head-' + h.id); for (const b of ['denim', 'gown']) need.push('behind-skirt-' + b); need.push('behind-hair-loose');
  for (const n of need) { const f = n + '.webp'; assert.ok(have.has(f), f); assert.ok(fs.statSync(path.join(game, 'painted', f)).size <= 40 * 1024, f); assert.ok(list.includes('painted/' + f), 'sw.js: ' + f); }
  for (const f of have) if (f.startsWith('behind-')) assert.ok(need.includes(f.slice(0, -5)), 'not used: ' + f);
});

test('CE-2, CE-3 and CE-5: every hair, blouse and trousers all the way round', { timeout: 600000 }, async () => {
  await bench({}, async pg => {
    const bad = await pg.evaluate(async () => {
      const L = PaintedLook, S = PaintedStage, out = [], W = 720, H = 1280;
      const read = c => c.getContext('2d').getImageData(0, 0, W, H).data, wide = (d, y) => { let l = W, r = 0; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) { l = Math.min(l, x); r = Math.max(r, x); } return r - l; };
      const shot = (e, spin) => S.still(e, W, H, { alone: true, plain: true, spin });
      const mean = (d, x0, y0, x1, y1) => { const s = [0, 0, 0]; let n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4; if (d[i + 3] < 200) continue; n++; for (let k = 0; k < 3; k++) s[k] += d[i + k]; } return s.map(v => v / Math.max(1, n)); };
      const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      // round: 12 points of the turn, one figure, no holes, never thin (hair tied at both sides is not width of the head: 184 is the head of the bun)
      const round = async (e, name) => { let head = 0, trunk = 0; for (let k = 0; k < 12; k++) { const c = await shot(e, k / 6), m = MEASURE(c), d = read(c); if (m.figures !== 1 || m.gap) out.push(name + ' at ' + k + ': ' + JSON.stringify(m)); const h = wide(d, 150), t = wide(d, 330); if (!k) { head = L.by(L.HAIRS, e.hair).tails ? Math.min(h, 184) : h; trunk = t; } else { if (h < head * 0.55) out.push(name + ' thin head at ' + k + ': ' + h + ' of ' + head); if (t < trunk * 0.4) out.push(name + ' thin trunk at ' + k + ': ' + t + ' of ' + trunk); } } };
      for (const h of L.HAIRS) {
        const who = h.who || 'girl', e = L.clean({ ...L.fresh(), who, hair: h.id, top: 'plain', bottom: 'leggings' }); await round(e, h.id);
        // the middle of the back of the head: no white of the eyes, no skin of the cheeks
        const d = read(await shot(e, 1)), f = read(await shot(e, 0)), hair = mean(f, 330, 60, 390, 84), back = mean(d, 310, 70, 410, 190); if (far(hair, back) > 70) out.push(h.id + ': the back of the head is not hair: ' + back.map(Math.round) + ' / ' + hair.map(Math.round));
        let white = 0; for (let y = 140; y < 200; y++) for (let x = 290; x < 430; x++) { const i = (y * W + x) * 4; if (d[i] > 215 && d[i + 1] > 215 && d[i + 2] > 215) white++; } if (white > 20) out.push(h.id + ': eyes on the back ' + white);
        for (const hairColor of ['pink', 'blonde']) { const q = { ...e, hairColor }, a = mean(read(await shot(q, 0)), 330, 60, 390, 84), b = mean(read(await shot(q, 1)), 310, 70, 410, 150); if (far(a, b) > 75) out.push(h.id + ' ' + hairColor + ': other colour behind ' + a.map(Math.round) + ' / ' + b.map(Math.round)); }
      }
      for (const t of L.TOPS) { const e = L.clean({ ...L.fresh(), hair: 'bun', top: t.id, bottom: 'leggings' }); await round(e, t.id); for (const c of ['own', 'green']) { const q = { ...e, topColor: c }, a = mean(read(await shot(q, 0)), 275, 470, 305, 540), b = mean(read(await shot(q, 1)), 415, 470, 445, 540); if (far(a, b) > 45) out.push(t.id + ' ' + c + ': other colour behind ' + a.map(Math.round) + ' / ' + b.map(Math.round)); } }
      for (const b of L.BOTTOMS) { const e = L.clean({ ...L.fresh(), hair: 'bun', top: 'plain', bottom: b.id }); await round(e, b.id); const q = { ...e, bottomColor: 'red' }, y = 700, a = mean(read(await shot(q, 0)), 290, y, 320, y + 40), c = mean(read(await shot(q, 1)), 400, y, 430, y + 40); if (far(a, c) > 45) out.push(b.id + ': other colour behind ' + a.map(Math.round) + ' / ' + c.map(Math.round)); }
      for (const skin of ['s1', 's6']) { const q = L.clean({ ...L.fresh(), hair: 'bun', skin }), a = mean(read(await shot(q, 0)), 345, 268, 375, 280), b = mean(read(await shot(q, 1)), 345, 268, 375, 280); if (far(a, b) > 45) out.push(skin + ': other skin behind ' + a.map(Math.round) + ' / ' + b.map(Math.round)); }
      return out;
    });
    assert.deepEqual(bad, []);
  });
});

test('CE-4: two frames in a row are always alike: nothing snaps', { timeout: 240000 }, async () => {
  await bench({}, async pg => {
    const bad = await pg.evaluate(async () => {
      const L = PaintedLook, S = PaintedStage, out = [], W = 270, H = 480;
      for (const [name, o] of [['princess', { ...L.wear(L.fresh(), L.by(L.SETS, 'princess')) }], ['curly', { hair: 'curly', back: 'butterfly', bag: 'bunny' }], ['boy', { ...L.wear({ ...L.fresh(), who: 'boy', hair: 'short' }, L.by(L.SETS, 'hero')), who: 'boy' }], ['party', { ...L.wear(L.fresh(), L.by(L.SETS, 'party')) }]]) {
        const e = L.clean({ ...L.fresh(), ...o }); let was = null, usual = [];
        for (let k = 0; k <= 60; k++) { const c = await S.still(e, W, H, { alone: true, spin: k / 30 }), d = c.getContext('2d').getImageData(0, 0, W, H).data; if (was) { let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - was[i]) + Math.abs(d[i + 1] - was[i + 1]) + Math.abs(d[i + 2] - was[i + 2]) + Math.abs(d[i + 3] - was[i + 3]) > 120) n++; usual.push(n); } was = d; }
        const mid = [...usual].sort((a, b) => a - b)[30], top = Math.max(...usual); if (mid < 200) out.push(name + ': she does not turn, ' + mid); if (top > mid * 2.6) out.push(name + ': ' + top + ' points change at ' + usual.indexOf(top) + ', usually ' + mid);
      }
      return out;
    });
    assert.deepEqual(bad, []);
  });
});

test('CE-6: from behind: wings, cape and long hair over the back; the hat stays; glasses go away', { timeout: 120000 }, async () => {
  await bench({}, async pg => {
    const n = await pg.evaluate(async () => {
      const L = PaintedLook, S = PaintedStage, W = 720, H = 1280, base = { ...L.fresh(), hair: 'bun', top: 'plain', bottom: 'leggings' }, box = { back: [300, 360, 420, 560], cape: [315, 390, 405, 600], head: [270, 40, 450, 230], hat: [300, 30, 420, 90], strap: [270, 330, 450, 560] };
      const px = async (o, spin) => (await S.still(L.clean({ ...base, ...o }), W, H, { alone: true, plain: true, spin })).getContext('2d').getImageData(0, 0, W, H).data;
      const his = { who: 'boy', hair: 'short', bottom: 'dark' }, diff = async (o, where, spin, who) => { const a = await px({ ...who }, spin), b = await px({ ...who, ...o }, spin), [x0, y0, x1, y1] = box[where]; let c = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) c++; } return c / ((x1 - x0) * (y1 - y0)); };
      return { cape: await diff({ back: 'cape' }, 'cape', 1, his), capeFront: await diff({ back: 'cape' }, 'cape', 0, his), wings: await diff({ back: 'butterfly' }, 'back', 1), hair: await diff({ hair: 'loose' }, 'back', 1), hat: await diff({ head: 'beanie' }, 'hat', 1), glasses: await diff({ glasses: 'heart' }, 'head', 1), paint: await diff({ paint: 'hearts', lips: 'red' }, 'head', 1), neck: await diff({ neck: 'heart' }, 'back', 1), strap: await diff({ bag: 'bunny' }, 'strap', 1) };
    });
    assert.ok(n.cape > 0.9 && n.capeFront < 0.1, JSON.stringify(n)); assert.ok(n.wings > 0.25, JSON.stringify(n)); assert.ok(n.hair > 0.1, JSON.stringify(n)); assert.ok(n.hat > 0.9, JSON.stringify(n)); assert.ok(n.glasses < 0.01 && n.paint < 0.01 && n.neck < 0.01, JSON.stringify(n)); assert.ok(n.strap > 0.005 && n.strap < 0.1, JSON.stringify(n));
  });
});

test('CE-7: a tap waves, the next one turns; close to the face it only waves', { timeout: 240000 }, async () => {
  await open({}, async pg => {
    const spin = box => pg.evaluate(b => PaintedStage.of(document.querySelector(b)).spin(), box);
    const waitSpin = box => pg.waitForFunction(b => { const s = PaintedStage.of(document.querySelector(b)); return s.spin() > 0.9 && s.spin() < 1.1; }, box, { timeout: 60000 });
    const still = box => pg.waitForFunction(b => PaintedStage.of(document.querySelector(b)).spin() === 0, box, { timeout: 60000 });
    await ready(pg, '#menuStage'); await pg.click('#menuStage'); await pg.waitForTimeout(700); assert.equal(await spin('#menuStage'), 0); await pg.click('#menuStage'); await waitSpin('#menuStage');
    await pg.click('#menuStage'); assert.ok(await spin('#menuStage') > 0.8, 'a tap does not cut the turn'); await still('#menuStage');
    await studio(pg); await pg.click('[data-id="set"], #tabs [aria-selected="true"]').catch(() => {}); await pg.evaluate(() => PaintedStage.of(document.getElementById('studioStage')).zoom(true)); for (let i = 0; i < 3; i++) await pg.click('#studioStage', { position: { x: 20, y: 60 } }); await pg.waitForTimeout(900); assert.equal(await spin('#studioStage'), 0, 'close to the face');
    await pg.evaluate(() => PaintedStage.of(document.getElementById('studioStage')).zoom(false)); await pg.waitForTimeout(900); await pg.click('#studioStage', { position: { x: 20, y: 60 } }); await pg.click('#studioStage', { position: { x: 20, y: 60 } }); await waitSpin('#studioStage'); await still('#studioStage');
  });
});

test('CE-8: less motion or no WebGL: she never turns', { timeout: 120000 }, async () => {
  for (const o of [{ ctx: { reducedMotion: 'reduce' } }, { noGL: true }]) await open(o, async pg => {
    await ready(pg, '#menuStage'); for (let i = 0; i < 3; i++) await pg.click('#menuStage'); await pg.waitForTimeout(900); assert.equal(await pg.evaluate(() => PaintedStage.of(document.getElementById('menuStage')).spin()), 0);
  });
});

// how different two pictures are around the head, 0 to 255
const HEAD = (a, b) => { const g = c => c.getContext('2d').getImageData(c.width * 0.3, c.height * 0.12, c.width * 0.4, c.height * 0.22).data, p = g(a), q = g(b); let s = 0; for (let i = 0; i < p.length; i += 4) s += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); return s / (p.length / 4 * 3); };

test('CE-9: the photo is taken from the front, the GIF has the turn, even after somebody touched her', { timeout: 240000 }, async () => {
  await open({}, async pg => {
    await studio(pg); await pg.click('#btDesfilar'); await pg.waitForSelector('#showResult:not([hidden])', { timeout: 60000 });
    await pg.evaluate(src => {   // looks at each picture the game asks for, beside the same one from the front (the photo has a pose of its own: section 20, CJ-7)
      const st = window.st = PaintedStage.of(document.querySelector('.tela.ativa canvas')), paint = st.paint, HEAD = eval('(' + src + ')'); window.seen = [];
      st.paint = (c, w, h, q) => { const r = paint(c, w, h, q); if (q && q.at != null) { const f = document.createElement('canvas'); f.width = w; f.height = h; paint(f.getContext('2d'), w, h, { at: q.at, clean: true, front: true, posed: q.posed }); seen.push(HEAD(c.canvas, f)); } return r; };
    }, HEAD.toString());
    const at = pg.evaluate(() => new Promise(done => { const look = () => st.spin() > 0.95 && st.spin() < 1.05 ? done(st.time()) : setTimeout(look, 20); look(); })), stage = '.tela.ativa canvas';
    await pg.waitForFunction(() => st.time() > PaintedStage.ARRIVE + PaintedStage.SPIN_AT + PaintedStage.TURN + 0.5, null, { timeout: 60000 });
    await pg.click(stage, { position: { x: 30, y: 200 } }); await pg.click(stage, { position: { x: 30, y: 200 } }); await at;
    await pg.evaluate(() => document.getElementById('btFotoDesfile').click()); await pg.waitForFunction(() => seen.length === 1); assert.ok((await pg.evaluate(() => seen[0])) < 1, 'the photo from the front: ' + await pg.evaluate(() => seen[0]));
    await pg.waitForSelector('#janela img', { timeout: 60000 }); await pg.keyboard.press('Escape'); await pg.evaluate(() => { seen.length = 0; }); await pg.waitForTimeout(400);
    await pg.evaluate(() => document.getElementById('btGifDesfile').click()); await pg.waitForFunction(() => seen.length >= 74, null, { timeout: 120000 });
    const seen = await pg.evaluate(() => window.seen); assert.ok(Math.max(...seen) > 8, 'the GIF shows the back: ' + Math.max(...seen)); assert.ok(seen[0] < 1 && seen[73] < 1, 'it starts and ends from the front');
  });
});

test('CE-11: from the front nothing changes when the back is there', { timeout: 120000 }, async () => {
  await bench({}, async pg => {
    const bad = await pg.evaluate(async () => {
      const L = PaintedLook, S = PaintedStage, out = [], raw = c => c.getContext('2d').getImageData(0, 0, 720, 1280).data;
      for (const [set, o] of [['princess', {}], ['fairy', {}], ['hero', { who: 'boy' }]]) { const e = L.clean({ ...L.wear({ ...L.fresh(), ...o }, L.by(L.SETS, set)), ...o }), a = raw(await S.still(e, 720, 1280, { alone: true })); await S.still(e, 720, 1280, { alone: true, spin: 1 }); const b = raw(await S.still(e, 720, 1280, { alone: true })); let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 2) n++; if (n) out.push(set + ': ' + n); }
      return out;
    });
    assert.deepEqual(bad, []);
  });
});

// found by the independent review (24/Dez/2026)
const STAGE = '#studioStage', AT = { position: { x: 20, y: 60 } }, spinning = pg => pg.waitForFunction(b => { const s = PaintedStage.of(document.querySelector(b)).spin(); return s > 0.3 && s < 0.9; }, STAGE, { timeout: 60000 });
test('RN-20: new clothes in the middle of the turn wait for their back: never the front painting folded over itself', { timeout: 120000 }, async () => {
  let slow = false; const held = [];
  await open({ route: pg => pg.route(/painted\/behind-/, r => { if (slow) held.push(r); else r.continue(); }) }, async pg => {
    await studio(pg); await pg.waitForFunction(b => { const s = PaintedStage.of(document.querySelector(b)); s.touch(); return s.spin() > 0; }, STAGE, { timeout: 60000, polling: 300 }); await spinning(pg); slow = true;
    const r = await pg.evaluate(b => new Promise(done => { const s = PaintedStage.of(document.querySelector(b)), was = s.look, out = { early: 0, frames: 0 }; let ended = null; s.wear(PaintedLook.wear(was, PaintedLook.by(PaintedLook.SETS, 'princess'))).then(k => { ended = k; });
      const look = () => { if (s.spin() > 0) { out.frames++; if (s.look !== was) out.early++; requestAnimationFrame(look); } else setTimeout(() => done({ ...out, ended, top: s.look.top }), 2500); }; look(); }), STAGE);
    assert.ok(r.frames > 5, JSON.stringify(r)); assert.equal(r.early, 0, 'changed without the back: ' + JSON.stringify(r)); assert.equal(r.ended, 'ok'); assert.equal(r.top, L.by(L.SETS, 'princess').top);
    for (const h of held) await h.continue().catch(() => {});
  });
});

test('CE-3: the turn is the same whatever she wore before', { timeout: 120000 }, async () => {
  const B = [{ hair: 'afro', glasses: 'round', neck: 'pearls', who: 'boy' }, { hair: 'bun', top: 'plain', bottom: 'leggings' }], A = [{ hair: 'buzz', glasses: 'round', neck: 'pearls', who: 'boy' }, { hair: 'bun', top: 'plain', bottom: 'pleats' }];
  const run = first => new Promise((ok, no) => bench({}, async pg => ok(await pg.evaluate(async ([A, B]) => { const L = PaintedLook, S = PaintedStage, out = []; for (let i = 0; i < B.length; i++) for (const spin of [0.3, 0.6]) { const s = o => S.still(L.clean({ ...L.fresh(), ...o }), 360, 640, { alone: true, spin }); if (A) await s(A[i]); out.push(Array.from((await s(B[i])).getContext('2d').getImageData(0, 0, 360, 640).data)); } return out; }, [first, B]))).catch(no));
  const [a, b] = await Promise.all([run(null), run(A)]); a.forEach((x, i) => { let n = 0; for (let k = 0; k < x.length; k++) if (Math.abs(x[k] - b[i][k]) > 24) n++; assert.equal(n, 0, 'picture ' + i + ': ' + n); });
});

test('RN-19: a back that did not arrive is asked for again; a back that cannot be built never stops her', { timeout: 120000 }, async () => {
  let fail = true; await Promise.all([
    open({ route: pg => pg.route(/painted\/behind-/, r => fail ? r.abort() : r.continue()) }, async pg => {
      await studio(pg); await pg.waitForTimeout(1500); fail = false;
      await pg.waitForFunction(b => { const s = PaintedStage.of(document.querySelector(b)); s.touch(); return s.spin() > 0; }, STAGE, { timeout: 25000, polling: 400 });
    }),
    open({ init: () => { let v; Object.defineProperty(window, 'PaintedRig', { configurable: true, get: () => v, set: R => { v = { ...R, create: c => ({ ...R.create(c), warm: () => { throw new Error('no memory'); } }) }; } }); window.addEventListener('error', e => { if (/no memory/.test(e.message)) window.lost = 1; }); } }, async pg => {
      await studio(pg); await pg.waitForTimeout(2500); const see = () => pg.evaluate(b => document.querySelector(b).toDataURL(), STAGE), seen = new Set(); for (let i = 0; i < 5; i++) { seen.add(await see()); await pg.waitForTimeout(250); } assert.ok(seen.size > 2, 'she froze'); assert.equal(await pg.evaluate(() => window.lost), undefined);
    })]);
});
