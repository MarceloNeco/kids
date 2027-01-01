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

// Found by the second independent review (31/Dec/2026): in the turn of the runway the order of arm and body followed the phone
// drawing, not what she carries; and the photo taken on the runway fell back to the studio picture, phone in hand.
test('the turn of the runway, drawn for real, is point by point the one of the look without a phone (CA-65)', { timeout: 600000 }, async () => {
  await open({ enter: false }, async pg => {
    const out = await pg.evaluate(async () => { const S = PaintedStage, L = PaintedLook, res = [];
      const wait = ok => new Promise((d, f) => { const t0 = Date.now(), go = () => ok() ? d() : Date.now() - t0 > 60000 ? f(new Error('the stage did not get ready')) : setTimeout(go, 30); go(); });
      for (const who of ['girl', 'boy']) {
        const make = phone => { const box = document.createElement('canvas'); box.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:640px'; document.body.appendChild(box); return S.start(box, { look: L.clean({ ...L.fresh({ who, age: 'kid' }), phone }), mode: 'show' }); };
        const own = make('maxi'), none = make('none'); await wait(() => own.ready && none.ready); await new Promise(r => setTimeout(r, 5000)); own.held = none.held = true;
        const shot = (s, at) => { const c = document.createElement('canvas'); c.width = 720; c.height = 1280; if (!s.paint(c.getContext('2d'), 720, 1280, { at, clean: true, film: true })) return null; return c.getContext('2d').getImageData(0, 0, 720, 1280).data; };
        for (let t = S.ARRIVE; t < S.END; t += 0.1) { const p = shot(own, t), q = shot(none, t); if (!p || !q) { res.push([who, +t.toFixed(1), -1]); continue; } let d = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) d++; if (d) res.push([who, +t.toFixed(1), d]); }
        own.stop(); none.stop(); }
      return res; });
    assert.deepEqual(out, [], 'instants of the runway that differ from the look without a phone [who, second, points]: ' + JSON.stringify(out));
  });
});
test('the photo of the runway never falls back to a picture with the phone (CA-72)', { timeout: 300000 }, async () => {
  const spy = () => { window.__stills = []; const go = () => { const S = window.PaintedStage; if (!S || !document.body) return setTimeout(go, 20); const w = S.still; S.still = function (e, W) { if (W === 1080) window.__stills.push(e.phone); return w.apply(this, arguments); }; }; go(); };
  await open({ init: spy, ctx: { reducedMotion: 'reduce' }, enter: true }, async pg => {
    await pg.evaluate(() => { const L = PaintedLook; localStorage.setItem('purpurinaNova.atual', JSON.stringify(L.clean({ ...L.fresh({ who: 'girl', age: 'kid' }), phone: 'maxi' }))); });
    await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await pg.click('#btLivre'); await pg.waitForSelector('#estudio.ativa');
    await pg.waitForFunction(() => { const s = PaintedStage.of(document.querySelector('#studioStage')); return s && s.ready; });
    await pg.click('#btDesfilar'); await pg.waitForSelector('#desfile.ativa'); await pg.waitForFunction(() => { const s = PaintedStage.of(document.querySelector('#showStage')); return s && s.ready; }); await pg.waitForTimeout(1500);
    // the device loses its video memory: the stage cannot paint the photo, and the game falls back to a still picture
    await pg.evaluate(() => { const c = PaintedStage.gl(), gl = c.getContext('webgl2') || c.getContext('webgl'); gl.getExtension('WEBGL_lose_context').loseContext(); }); await pg.waitForTimeout(2000);
    await pg.click('#btFotoDesfile'); await pg.waitForSelector('img[src^="blob:"]', { timeout: 60000 });
    const stills = await pg.evaluate(() => window.__stills);
    assert.ok(stills.length > 0, 'the fallback was not reached: the test does not prove anything');
    assert.deepEqual(stills.filter(p => p !== 'none'), [], 'the runway photo fell back to a picture with the phone: ' + JSON.stringify(stills));
  });
});
