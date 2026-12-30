// The hair and the neck during the whole turn, in the 4 ages. Spec: docs/specs/purpurina-personagem-pintada.md, section 18.
// Run from the repository root: node --test purpurina-nova/teste/turn-hair.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { open } = require('./apoio/pagina.js');
const TURN = Array.from({ length: 23 }, (_, i) => +(0.08 + i * 0.08).toFixed(2)), AGES = ['little', 'kid', 'teen', 'grown'];
// runs in the page: the turn of one hair in one age, spin by spin, on the plain white T-shirt. Every measure is in points of the painted head,
// whatever the size of the head in that age, so the limits are the same for everybody
const LOOK = async ([hair, who, age, turn]) => {
  const W = 720, H = 1280, b = PaintedRig.body(who, age), e = PaintedLook.clean({ ...PaintedLook.fresh({ who, age }), hair, top: 'plain', bottom: 'dark' }), out = { step: [0], specks: 0, pop: 0, bow: [] };
  const shot = async (spin, k, y0) => { const c = await PaintedStage.still(e, W, H, { alone: true, plain: true, spin }), o = document.createElement('canvas'); o.width = W; o.height = 420; const x = o.getContext('2d', { willReadFrequently: true }); x.setTransform(1 / k, 0, 0, 1 / k, 360 - 360 / k, -y0 / k); x.drawImage(c, 0, 0); return x.getImageData(0, 0, W, 420).data; };
  const head = spin => shot(spin, b.head, PaintedRig.headY(b, 0)), on = (d, x, y) => d[(y * W + x) * 4 + 3] > 128;
  // the neck: the stretch of skin around the middle, line by line
  const neck = d => { const o = []; for (let y = 250; y < 306; y += 2) { let l = 360, r = 360; if (on(d, 360, y)) { while (l > 0 && on(d, l - 1, y)) l--; while (r < W - 1 && on(d, r + 1, y)) r++; } o.push(r - l); } return o; };
  const still = neck(await head(0)); for (const s of [0.03, 1.97]) neck(await head(s)).forEach((v, i) => { out.pop = Math.max(out.pop, v - still[i]); });
  // the outline of the head and neck: the biggest jump to the side in 3 lines
  const ends = (d, y) => { let l = -1, r = -1; for (let x = 0; x < W; x++) if (on(d, x, y)) { if (l < 0) l = x; r = x; } return [l, r]; };
  // seen from the side the chin really juts out over the neck: that side of the outline is not measured then (section 21 of the spec)
  for (const s of turn) { const d = await head(s), to = Math.sin(PaintedRig.pose(0, 0, 0, { body: b, spin: s }).angle.head), face = Math.abs(to) > 0.8 ? +(to > 0) : -1;
    for (let y = 226; y < 306; y++) { const p = ends(d, y), q = ends(d, y + 3); for (const k of [0, 1]) if (k !== face && p[k] >= 0 && q[k] >= 0 && Math.abs(p[k] - q[k]) > out.step[0]) out.step = [Math.abs(p[k] - q[k]), s, y]; }
    if (hair !== 'loose' || s >= 0.4 && s <= 1.55) continue;
    // her belly: from a third of the trunk to the waist, 100 lines
    const top = PaintedRig.headY(b, 306), hip = 1088 - 448 * b.legs, t = await shot(s, (hip - top) / 300, top);
    for (let y = 90; y < 190; y++) for (let x = 250; x < 470; x++) { const i = (y * W + x) * 4, white = k => t[i + k + 3] > 200 && t[i + k] > 190 && t[i + k + 2] > 170; if (t[i + 3] > 200 && t[i] < 140 && t[i + 2] < 100 && white(-96) && white(96)) out.specks++; } }
  // from the side the bow of the far tail is behind the head: its pink is never seen in the middle of the head
  if (hair === 'pigtails') for (const at of [0.38, 1.42]) for (let n = 0; n < 9; n++) { const d = await head(+(at + n * 0.0147).toFixed(4)); let pink = 0; for (let y = 60; y < 170; y++) for (let x = 260; x < 460; x++) { const i = (y * W + x) * 4; if (d[i] > 200 && d[i + 2] > 130 && d[i + 2] > d[i + 1] + 4) pink++; } out.bow.push(pink); }
  return out;
};
const list = [['loose', 'girl'], ['pigtails', 'girl'], ['braids', 'girl'], ['bun', 'girl'], ['short', 'boy']];
const seen = {}, all = () => seen.p || (seen.p = Promise.all(list.map(([h, who]) => open({ enter: false }, async pg => { for (const a of AGES) (seen[h] = seen[h] || {})[a] = await pg.evaluate(LOOK, [h, who, a, TURN]); }))).then(() => { if (process.env.SHOW) for (const [h] of list) for (const a of AGES) console.log(h, a, JSON.stringify(seen[h][a])); }));
const each = (hairs, fn) => all().then(() => { for (const h of hairs) for (const a of AGES) fn(seen[h][a], h + ' ' + a); });

test('CG-1: when the turn starts and ends, no piece of skin comes out beside the collar', { timeout: 300000 }, () => each(['pigtails', 'bun', 'short'], (m, n) => assert.ok(m.pop <= 14, n + ': the neck grows ' + m.pop)));
test('CG-2: long hair and braids: no straight cut under the chin and no splinters, all the way round', { timeout: 300000 }, () => each(['loose', 'braids'], (m, n) => assert.ok(m.step[0] <= 20, n + ': the outline jumps ' + m.step.join(' at '))));
test('CG-3: long hair never shows through her chest', { timeout: 300000 }, () => each(['loose'], (m, n) => assert.ok(m.specks <= 4, n + ': dark points on the T-shirt: ' + m.specks)));
test('CG-4: with pigtails the bow and the hair of the far side never flash over the head', { timeout: 300000 }, () => each(['pigtails'], (m, n) => assert.ok(Math.max(...m.bow) <= 560, n + ': pink points in the middle of the head (up to 520 are the bow of the painting of the side): ' + m.bow)));
