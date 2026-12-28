// The selfie with the friends at the party. Spec: docs/specs/purpurina-celular.md (RN-11 to RN-15, CA-21 to CA-28).
// Run from the repository root: node --test purpurina-nova/teste/selfie.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look } = require('./apoio/pagina.js');
const noFull = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); };
const her = o => ({ 'purpurinaNova.atual': L.clean({ ...L.fresh(o), phone: 'smooth', phoneColor: 'red', phoneCase: 'plain', caseColor: 'red', ...o }) });
const party = async pg => { await studio(pg); await pg.click('#btBalada'); await pg.waitForSelector('#balada.ativa'); await ready(pg, '#partyStage'); };
const PEOPLE = ['girl', 'boy'].flatMap(who => L.AGES.map(a => ({ who, age: a.id })));

test('CA-21: from any move to the selfie and back, no bone changes its size and nothing jumps', { timeout: 120000 }, async () => {
  await open({ init: noFull, store: her({}) }, async pg => { await party(pg);
    const bad = await pg.evaluate(() => { const S = PaintedStage, st = S.of(document.querySelector('#partyStage')), bad = [], d = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])); st.held = true; const seen = new Set();
      for (let k = 0; k < 12; k++) { st.tap(); st.selfie(true); const t = st.time(); let was = null; for (let u = -0.1; u < S.SELFIE + 0.1; u += 1 / 60) { const now = st.people(t + u); now.forEach((g, i) => { const P = g.P; for (const s of ['L', 'R']) for (const [a, b] of [['sh', 'el'], ['el', 'wr'], ['hip', 'kn'], ['kn', 'an']]) { const l = d(P[a + s], P[b + s]), w = was && d(was[i].P[a + s], was[i].P[b + s]); if (w && Math.abs(l - w) > 1.5) seen.add('bone ' + a + s + ' ' + k + ' ' + i); }
          if (was) for (const j of ['neck', 'wrL', 'wrR', 'anL', 'anR']) { const at = q => [q.x + (q.P[j][0] - 360) * q.s, q.y + (q.P[j][1] - 1088) * q.s], m = d(at(g), at(was[i])); if (m > 42) seen.add([j, k, i, u.toFixed(2), m.toFixed(0)].join(' ')); } }); was = now; } }
      return [...seen].slice(0, 12); }); assert.deepEqual(bad, []); });
});
for (const who of ['girl', 'boy']) test('CA-22: at the light every face is free and all of it is on the screen (' + who + ')', { timeout: 240000 }, async () => {
  const bad = []; for (const p of PEOPLE.filter(p => p.who === who)) await open({ init: noFull, store: her(p) }, async pg => { await party(pg);
    for (const [w, h] of [[390, 844], [320, 568], [844, 390], [820, 1180], [1440, 800]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
      const r = await pg.evaluate(() => { const S = PaintedStage, c = document.querySelector('#partyStage'), st = S.of(c); st.held = true; st.selfie(true); const l = st.people(st.time() + S.FLASH), U = 1280 * c.width / c.height, out = [], R = PaintedRig, at = (g, p) => { const q = R.project(p); return [g.x + (q[0] - 360) * g.s, g.y - (g.g.sole - q[1]) * g.s]; };
        const face = l.map(g => { const b = g.g.body, n = at(g, g.P.neck), top = g.y - (g.g.sole - g.g.high) * g.s, chin = g.y - (g.g.sole - g.g.chin) * g.s; return { x: n[0], y: (top + chin) / 2 + 0.12 * (chin - top), rx: 66 * b.head * g.s, ry: 0.4 * (chin - top) }; }), me = l[2], arm = ['shL', 'elL', 'wrL', 'tipL'].map(k => at(me, me.P[k])), half = 26 * me.g.body.limb * me.s;
        face.forEach((f, i) => { if (f.x - f.rx < 0 || f.x + f.rx > U) out.push('face out ' + i); if (i === 2) return; for (let j = 0; j < 3; j++) for (let q = 0; q <= 1; q += 0.05) { const x = arm[j][0] + (arm[j + 1][0] - arm[j][0]) * q, y = arm[j][1] + (arm[j + 1][1] - arm[j][1]) * q; if (((x - f.x) / (f.rx + half)) ** 2 + ((y - f.y) / (f.ry + half)) ** 2 < 1) { out.push('arm over face ' + i); return; } } });
        for (const f of face.slice(0, 2)) if (Math.abs(f.x - face[2].x) < f.rx + face[2].rx) out.push('faces together'); const hand = arm[2], tall = 150 * me.g.body.hand * me.s; if (hand[1] - tall < 0) out.push('phone above ' + Math.round(hand[1] - tall)); if (hand[0] - 60 * me.s < 0) out.push('phone aside');
        const hip = me.P.wrR, W = me.P.waist; if (me.g.body.boy && me.P.handR.kind === 'hip' && Math.abs(hip[1] - W[1]) < 60) out.push('hand on the waist'); return [...new Set(out)]; });
      if (r.length) bad.push([p.who, p.age, w + 'x' + h, r.join(', ')].join(' ')); } }); assert.deepEqual(bad, []);
});
test('CA-23 and CA-25: the button counts 3, 2, 1 and gives the photo of the three, without the phone; nothing is kept by itself', { timeout: 90000 }, async () => {
  await open({ init: noFull, store: her({}) }, async pg => { await party(pg); const was = await pg.evaluate(() => JSON.stringify(localStorage)); await pg.click('#btSelfie'); await pg.click('#btSelfie'); assert.equal(await pg.evaluate(() => PaintedStage.of(document.querySelector('#partyStage')).posing()), true); await pg.waitForSelector('#janela img', { timeout: 15000 });
    assert.match(await pg.textContent('#janela'), /Salvar a foto/); const r = await pg.evaluate(async () => { const i = document.querySelector('#janela img'); await i.decode(); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight; g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, at = (x, y) => [...d.slice((y * c.width + x) * 4, (y * c.width + x) * 4 + 3)]; let tones = new Set(); for (let k = 0; k < d.length; k += 16) { tones.add(d[k] >> 4 << 8 | d[k + 1] >> 4 << 4 | d[k + 2] >> 4); } return { w: c.width, h: c.height, tones: tones.size, edge: [at(8, 8), at(c.width - 9, c.height - 9)] }; });
    assert.equal(r.w, 1080); assert.ok(r.tones > 200, 'a picture ' + r.tones); assert.equal(r.h, 1080); for (const e of r.edge) assert.ok(e.every(v => v > 225), 'white frame ' + e);
    assert.equal(await pg.evaluate(async () => { const S = PaintedStage.of(document.querySelector('#partyStage')), pic = () => { const c = document.createElement('canvas'); c.width = 500; c.height = 430; S.paint(c.getContext('2d'), 500, 430, { close: true }); return c.toDataURL(); }, a = pic(); await S.wear({ ...S.look, phone: 'brick', phoneColor: 'yellow' }); await new Promise(r => setTimeout(r, 900)); return pic() === a; }), true, 'another phone, the same photo: the phone is not in it');
    assert.equal(await pg.evaluate(() => JSON.stringify(localStorage)), was); const [f] = await Promise.all([pg.waitForEvent('download'), pg.locator('#janela button').first().click()]); assert.match(f.suggestedFilename(), /^purpurina-selfie-.*\.png$/); });
});
test('CA-24: now and then she takes one alone; the small photo comes, goes, and opens the big one; never with a window open', { timeout: 90000 }, async () => {
  await open({ init: noFull, store: her({}) }, async pg => { await pg.evaluate(() => { PaintedStage.every = 2; }); await party(pg); await pg.waitForSelector('#selfieShot:not([hidden]) canvas', { timeout: 20000 }); await pg.evaluate(() => { PaintedStage.every = 999; }); assert.equal(await pg.isVisible('#janela'), false); await pg.click('#selfieShot'); await pg.waitForSelector('#janela img'); assert.equal(await pg.isVisible('#selfieShot'), false);
    await pg.evaluate(() => { PaintedStage.every = 0.5; }); await pg.waitForTimeout(2500); assert.equal(await pg.evaluate(() => PaintedStage.of(document.querySelector('#partyStage')).posing()), false, 'a window is open'); await pg.locator('#janela button').last().click(); await pg.waitForSelector('#selfieShot:not([hidden])', { timeout: 20000 }); await pg.evaluate(() => { PaintedStage.every = 999; }); await pg.waitForSelector('#selfieShot', { state: 'hidden', timeout: 15000 }); });
});
test('CA-26: with less motion the button gives the photo at once', { timeout: 60000 }, async () => {
  await open({ init: noFull, store: her({ who: 'boy' }), ctx: { reducedMotion: 'reduce' } }, async pg => { await party(pg); await pg.click('#btSelfie'); await pg.waitForSelector('#janela img', { timeout: 5000 }); });
});
test('CA-27: without a phone there is no button and never a selfie', { timeout: 60000 }, async () => {
  await open({ init: noFull }, async pg => { await pg.evaluate(() => { PaintedStage.every = 0.5; }); await party(pg); await pg.waitForTimeout(3000); assert.equal(await pg.isVisible('#btSelfie'), false); const r = await pg.evaluate(() => { const S = PaintedStage.of(document.querySelector('#partyStage')); return [S.posing(), S.selfie(true)]; }); assert.deepEqual(r, [false, false]); });
});
for (const lang of ['pt', 'en', 'es']) test('CA-28: the buttons of the party fit (' + lang + ')', { timeout: 90000 }, async () => {
  await open({ init: noFull, lang, store: her({}) }, async pg => { await party(pg); const bad = []; for (const [w, h] of [[320, 568], [390, 844], [568, 320], [844, 390], [820, 1180], [1180, 820], [1440, 800]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
    bad.push(...await pg.evaluate(s => { const l = [...document.querySelectorAll('#balada .stage-buttons button')].filter(b => b.offsetWidth), out = []; if (l.length !== 5) out.push(s + ' ' + l.length + ' buttons'); for (const b of l) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight + 0.5 || r.height < 40) out.push(s + ' ' + b.id + ' out'); if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) out.push(s + ' ' + b.id + ' cut'); if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== b) out.push(s + ' ' + b.id + ' covered'); } return out; }, w + 'x' + h)); } assert.deepEqual(bad, []); });
});
