// The hair and the neck during the whole turn. Spec: docs/specs/purpurina-personagem-pintada.md, section 18.
// Run from the repository root: node --test purpurina-nova/teste/turn-hair.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { open } = require('./apoio/pagina.js');
const TURN = Array.from({ length: 23 }, (_, i) => +(0.08 + i * 0.08).toFixed(2));
// runs in the page: the turn of one hair, spin by spin, on the plain white T-shirt
const LOOK = async ([hair, who, turn]) => {
  const W = 720, H = 1280, e = PaintedLook.clean({ ...PaintedLook.fresh({ who, age: 'teen' }), hair, top: 'plain', bottom: 'dark' }), out = { step: [0], specks: 0, pop: 0, bow: [] };
  const shot = async spin => (await PaintedStage.still(e, W, H, { alone: true, spin })).getContext('2d').getImageData(0, 0, W, H).data, on = (d, x, y) => d[(y * W + x) * 4 + 3] > 128;
  // the neck: the stretch of skin around the middle, line by line
  const neck = d => { const o = []; for (let y = 230; y < 320; y += 2) { let l = 360, r = 360; if (on(d, 360, y)) { while (l > 0 && on(d, l - 1, y)) l--; while (r < W - 1 && on(d, r + 1, y)) r++; } o.push(r - l); } return o; };
  const still = neck(await shot(0)); for (const s of [0.03, 1.97]) neck(await shot(s)).forEach((v, i) => { out.pop = Math.max(out.pop, v - still[i]); });
  // the outline of the head and neck: the biggest jump to the side in 3 lines
  const ends = (d, y) => { let l = -1, r = -1; for (let x = 0; x < W; x++) if (on(d, x, y)) { if (l < 0) l = x; r = x; } return [l, r]; };
  for (const s of turn) { const d = await shot(s);
    for (let y = 200; y < 320; y++) { const p = ends(d, y), q = ends(d, y + 3); for (const k of [0, 1]) if (p[k] >= 0 && q[k] >= 0 && Math.abs(p[k] - q[k]) > out.step[0]) out.step = [Math.abs(p[k] - q[k]), s, y]; }
    if (s < 0.4 || s > 1.55) for (let y = 390; y < 470; y++) for (let x = 200; x < 520; x++) { const i = (y * W + x) * 4, white = k => d[i + k + 3] > 200 && d[i + k] > 190 && d[i + k + 2] > 170; if (d[i + 3] > 200 && d[i] < 140 && d[i + 2] < 100 && white(-96) && white(96)) out.specks++; } }
  // from the side the bow of the far tail is behind the head: its pink is never seen in the middle of the head
  if (hair === 'pigtails') for (const at of [0.38, 1.42]) for (let n = 0; n < 9; n++) { const spin = +(at + n * 0.0147).toFixed(4), d = await shot(spin); let pink = 0; for (let y = 60; y < 150; y++) for (let x = 260; x < 460; x++) { const i = (y * W + x) * 4; if (d[i] > 200 && d[i + 2] > 130 && d[i + 2] > d[i + 1] + 4) pink++; } out.bow.push(pink); }
  return out;
};
const list = [['loose', 'girl'], ['pigtails', 'girl'], ['braids', 'girl'], ['bun', 'girl'], ['short', 'boy']];
const seen = {}, all = () => seen.p || (seen.p = Promise.all(list.map(([h, who]) => open({ enter: false }, async pg => { seen[h] = await pg.evaluate(LOOK, [h, who, TURN]); }))).then(() => { if (process.env.SHOW) console.log(seen); }));

test('CG-1: when the turn starts and ends, no piece of skin comes out beside the collar', { timeout: 300000 }, async () => { await all(); for (const h of ['pigtails', 'bun', 'short']) assert.ok(seen[h].pop <= 14, h + ': the neck grows ' + seen[h].pop); });
test('CG-2: long hair and braids: no straight cut under the chin and no splinters, all the way round', { timeout: 300000 }, async () => { await all(); for (const h of ['loose', 'braids']) assert.ok(seen[h].step[0] <= 20, h + ': the outline jumps ' + seen[h].step.join(' at ')); });
test('CG-3: long hair never shows through her chest', { timeout: 300000 }, async () => { await all(); assert.ok(seen.loose.specks <= 4, 'dark points on the T-shirt: ' + seen.loose.specks); });
test('CG-4: with pigtails the bow and the hair of the far side never flash over the head', { timeout: 300000 }, async () => { await all(); assert.ok(Math.max(...seen.pigtails.bow) <= 10, 'pink points in the middle of the head: ' + seen.pigtails.bow); });
