// The runway without movement (prefers-reduced-motion) and without WebGL also carries no phone (found by the independent review).
// Spec: docs/specs/purpurina-celular.md (RN-26, CA-72). Run from the repository root: node --test purpurina-nova/teste/celular-desfile-calmo.test.js
const test = require('node:test'); const assert = require('node:assert/strict');
const { open } = require('./apoio/pagina.js');
const run = async (pg, calm) => pg.evaluate(async calm => { const S = PaintedStage, L = PaintedLook, res = [];
  const look = model => L.clean({ ...L.fresh({ who: 'girl', age: 'kid' }), top: 'plain', hair: 'bun', phone: model });
  const stage = (e, mode) => { const box = document.createElement('canvas'); box.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:640px'; document.body.appendChild(box); return S.start(box, { look: e, mode, calm }); }, wait = ok => new Promise((done, fail) => { const t0 = Date.now(), go = () => ok() ? done() : Date.now() - t0 > 30000 ? fail(new Error('waited too long')) : setTimeout(go, 30); go(); });
  const shot = (st, o) => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const ok = st.paint(c.getContext('2d'), 360, 640, { clean: true, ...o }); return ok ? c.getContext('2d').getImageData(0, 0, 360, 640).data : null; }, differ = (a, b) => { if (!a || !b) return -1; let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++; return n; };
  for (const mode of ['show']) { const own = stage(look('maxi'), mode), none = stage(look('none'), mode); await wait(() => own.ready && none.ready); own.held = none.held = true; await wait(() => shot(own, { at: S.END + 14.5 }) && shot(none, { at: S.END + 14.5 }));
    for (const [n, o] of [['standing on the runway', { at: S.END + 14.5 }], ['the photo', { at: S.ARRIVE + 1, front: true, posed: true }]]) res.push([mode + ' ' + n, differ(shot(own, o), shot(none, o)), own.people(o.at).some(q => q.P.body.phone), !!own.flat]);
    own.stop(); none.stop(); }
  return res; }, calm);
test('reduced motion: the runway (and its photo) have no phone', { timeout: 300000 }, async () => {
  await open({ enter: false, ctx: { reducedMotion: 'reduce' } }, async pg => { const calm = await pg.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches); assert.ok(calm, 'the page is not in reduced motion');
    const out = await run(pg, true); console.log(JSON.stringify(out)); for (const [n, d, phone] of out) { assert.ok(d >= 0, n + ': not painted'); assert.equal(d, 0, n + ': ' + d + ' points differ from the look without a phone'); } });
});
test('no WebGL: the runway (still painting) has no phone', { timeout: 300000 }, async () => {
  await open({ enter: false, noGL: true }, async pg => { const out = await run(pg, false); console.log(JSON.stringify(out)); for (const [n, d] of out) { assert.ok(d >= 0, n + ': not painted'); assert.equal(d, 0, n + ': ' + d + ' points differ from the look without a phone'); } });
});
