// The selfie of who has no phone: she takes one out of her back pocket, and puts it back. Spec: docs/specs/purpurina-celular.md (RN-31 to RN-35, CA-27, CA-73 to CA-79).
// Run from the repository root: node --test purpurina-nova/teste/selfie-bolso.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../painted-look.js');
const { open, ready, studio, look } = require('./apoio/pagina.js');
const noFull = () => { Element.prototype.requestFullscreen = () => Promise.resolve(); };
const bare = o => ({ 'purpurinaNova.atual': L.clean({ ...L.fresh(o), ...o }) });
const party = async pg => { await studio(pg); await pg.click('#btBalada'); await pg.waitForSelector('#balada.ativa'); await ready(pg, '#partyStage'); };
const warm = pg => pg.waitForFunction(() => { const S = PaintedStage.of(document.querySelector('#partyStage')); return S.people(S.time()).every(p => p.g.warm) && PaintedStage.warm(0); }, null, { timeout: 20000 });
// the scene of one pose, sixty times a second: when the phone comes to the hand and when it leaves it (seconds from the touch)
const TOOLS = () => { window.scene = (st, n) => { const S = PaintedStage, all = S.LEAD + S.SELFIE + S.TAIL; st.selfie(true, false, n); const t = st.time(), has = u => !!st.people(t + u)[2].P.body.phone, l = []; for (let u = 0; u <= all + 0.3; u += 1 / 60) l.push([u, has(u)]); return { t, all, l, on: l.filter(q => q[1]).map(q => q[0]) }; }; };

test('CA-73 and CA-27: without a phone the button is there, gives the photo, keeps nothing, and she never takes one alone', { timeout: 90000 }, async () => {
  for (const who of ['girl', 'boy']) await open({ init: noFull, store: bare({ who }) }, async pg => {
    await pg.evaluate(() => { PaintedStage.every = 0.5; }); await party(pg); await pg.waitForTimeout(2500); const st = 'PaintedStage.of(document.querySelector("#partyStage"))';
    assert.equal(await pg.isVisible('#btSelfie'), true, who + ' button'); assert.equal(await pg.evaluate(st + '.posing()'), false, who + ' never alone'); assert.equal(await pg.evaluate(st + '.selfie(false, true)'), false, who + ' not even when the clock asks');
    const before = await look(pg); await pg.click('#btSelfie'); assert.equal(await pg.evaluate(st + '.posing()'), true, who + ' the scene began'); const turn = await pg.evaluate(st + '.turn()'); await pg.waitForTimeout(400); assert.ok(await pg.evaluate(st + '.turn()') > turn, who + ' the dance of the friends goes on while she gets the phone'); assert.equal(await pg.evaluate(st + '.selfie()'), false, who + ' not another one in the middle');
    await pg.waitForSelector('#janela img', { timeout: 20000 }); assert.match(await pg.textContent('#janelaTitulo'), /selfie/i); assert.deepEqual(await look(pg), before); assert.equal(before.phone, 'none');
    await pg.waitForFunction(() => !PaintedStage.of(document.querySelector('#partyStage')).posing(), null, { timeout: 20000 }); const P = await pg.evaluate(() => { const q = PaintedStage.of(document.querySelector('#partyStage')), me = q.people(q.time())[2]; return [!!me.P.body.phone, !!me.g.body.phone, me.g.e.phone]; }); assert.deepEqual(P, [false, false, 'none'], who + ' nothing in her hand');
  });
});

for (const who of ['girl', 'boy']) test('CA-74: the phone comes to the hand and leaves it with the hand and the phone whole behind her (' + who + ')', { timeout: 200000 }, async () => {
  const looks = L.AGES.flatMap(a => (who === 'girl' ? ['jeans', 'pleats', 'tutu'] : ['jeans', 'shorts', 'hero']).map(bottom => ({ who, age: a.id, bottom }))).map(o => L.clean({ ...L.fresh(o), ...o }));
  await open({ init: noFull, store: bare({ who }) }, async pg => { await party(pg); await pg.evaluate(TOOLS);
    const bad = await pg.evaluate(async looks => { const S = PaintedStage, R = PaintedRig, st = S.of(document.querySelector('#partyStage')), bad = [], pic = (g, P) => { const c = document.createElement('canvas'); c.width = 720; c.height = 1280; S.show(c.getContext('2d', { willReadFrequently: true }), { g }, P); return c.getContext('2d').getImageData(0, 0, 720, 1280).data; };
      // S.show draws in 720 x 1280 whatever the canvas
      for (const e of looks) { await st.wear(e); while (st.changing()) await new Promise(r => setTimeout(r, 60)); st.held = true; const id = e.age + ' ' + e.bottom;
        for (const n of [0, 2]) { const q = scene(st, n); if (!q.on.length) { bad.push(id + ' ' + n + ' no phone'); continue; }
          for (const u of [q.on[0], q.on[q.on.length - 1]]) { const me = st.people(q.t + u)[2], k = me.P.phoneIn, a = pic(me.g, me.P), P = { ...me.P, body: { ...me.P.body, phone: false } }; P['hand' + k] = R.hand(''); const b = pic(me.g, P); let d = 0, ink = 0; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] > 128) ink++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 60) d++; } if (ink < 30000) bad.push(id + ' nothing drawn ' + ink); if (d > 12) bad.push([id, 'pose ' + n, 'at ' + u.toFixed(2), d + ' points seen'].join(' ')); } } st.held = false; }
      return bad; }, looks); assert.deepEqual(bad, []); });
});

test('CA-74: only between those two moments she has the phone, in the six poses, and it is the one of the hand of the pose', { timeout: 60000 }, async () => {
  await open({ init: noFull, store: bare({}) }, async pg => { await party(pg); await pg.evaluate(TOOLS);
    const bad = await pg.evaluate(() => { const S = PaintedStage, st = S.of(document.querySelector('#partyStage')), bad = []; st.held = true;
      for (let n = 0; n < S.POSES; n++) { const q = scene(st, n), on = q.on, turns = q.l.filter((v, i) => i && v[1] !== q.l[i - 1][1]).length; if (turns !== 2) bad.push(n + ' comes and goes ' + turns); if (!(on[0] > 0.5 && on[0] <= S.LEAD && on[on.length - 1] >= S.LEAD + S.SELFIE && on[on.length - 1] < q.all - 0.5)) bad.push(n + ' from ' + on[0] + ' to ' + on[on.length - 1]); const a = st.people(q.t + on[0])[2].P.phoneIn, b = st.people(q.t + S.LEAD + S.FLASH)[2].P.phoneIn; if (!a || a !== b) bad.push(n + ' changes hands ' + a + b); }
      return bad; }); assert.deepEqual(bad, []); });
});

test('CA-80: going to the pocket, the boy never looks like he has one hand on his waist: his elbow stays by his side', { timeout: 90000 }, async () => {
  for (const a of ['little', 'grown']) await open({ init: noFull, store: bare({ who: 'boy', age: a }) }, async pg => { await party(pg);
    const far = await pg.evaluate(() => { const S = PaintedStage, R = PaintedRig, st = S.of(document.querySelector('#partyStage')); st.held = true; let far = -1e9; for (const n of [0, 2]) { st.selfie(true, false, n); const t = st.time(); for (const u of [S.LEAD - 0.15, S.LEAD - 0.05, S.LEAD + S.SELFIE, S.LEAD + S.SELFIE + 0.15]) { const P = st.people(t + u)[2].P, k = P.phoneIn, sd = k === 'L' ? -1 : 1; far = Math.max(far, (R.project(P['el' + k])[0] - R.project(P['sh' + k])[0]) * sd / P.body.arms); } } return far; });
    assert.ok(far < 45, a + ' elbow ' + far.toFixed(0) + ' points aside of the shoulder'); });
});

for (const who of ['girl', 'boy']) test('CA-75: from any move to the pocket, to the selfie and back, no bone changes its size and nothing jumps (' + who + ')', { timeout: 180000 }, async () => {
  await open({ init: noFull, store: bare({ who }) }, async pg => { await party(pg); await warm(pg);
    const r = await pg.evaluate(() => { const S = PaintedStage, R = PaintedRig, st = S.of(document.querySelector('#partyStage')), d = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])); st.held = true; const seen = new Set(); let tucked = 0;
      for (let k = 0; k < 28; k++) { const from = k + 0.1 + k % 7 * 0.11; st.selfie(true, false, k % S.POSES); const t = st.time(), end = S.LEAD + S.SELFIE; let was = null;
        for (let u = -0.05; u < end + S.TAIL + 0.05; u += 1 / 60) { const now = st.people(t + u, from + (Math.min(S.LEAD, u) + Math.max(0, u - end)) / S.HOLD); now.forEach((g, i) => { const P = g.P, o = was && was[i];
          for (const s of ['L', 'R']) for (const [a, b] of [['sh', 'el'], ['el', 'wr'], ['hip', 'kn'], ['kn', 'an']]) { const l = d(P[a + s], P[b + s]), w = o && d(o.P[a + s], o.P[b + s]); if (w && Math.abs(l - w) > 1.5) seen.add('bone ' + a + s + ' ' + k + ' ' + i); }
          if (o) for (const j of ['neck', 'hips', 'wrL', 'wrR', 'anL', 'anR']) { const at = q => [q.x + (q.P[j][0] - 360) * q.s, q.y + (q.P[j][1] - 1088) * q.s], m = d(at(g), at(o)); if (m > 42) seen.add([j, k, i, u.toFixed(2), m.toFixed(0)].join(' ')); }
          if (i === 2) { const T = R.tucked(P), W = o && R.tucked(o.P); if (o && !!T !== !!W) { tucked++; const q = T ? P : o.P, h = T || W, sd = h === 'L' ? -1 : 1, x = R.project(q['wr' + h])[0], hip = R.project(q.hips)[0]; if ((x - hip) * sd < 96 * q.body.hip) seen.add('goes behind by the wrong side ' + k + ' ' + u.toFixed(2) + ' ' + ((x - hip) * sd).toFixed(0)); }
            if (P.body.phone && o && o.P.body.phone && !T && !W) { const a = R.phoneAt(P), b = R.phoneAt(o.P), m = Math.hypot((a[0] - b[0]) * g.s + g.x - o.x, (a[1] - b[1]) * g.s + g.y - o.y); if (m > 42) seen.add('phone ' + k + ' ' + u.toFixed(2) + ' ' + m.toFixed(0)); } } }); was = now; } }
      return { bad: [...seen].slice(0, 14), tucked }; }); assert.deepEqual(r.bad, []); assert.equal(r.tucked, 28 * 4, 'twice behind her and twice out of there, in each scene'); });
});

test('CA-75: when the arm goes behind her or comes out, the drawing does not blink', { timeout: 180000 }, async () => {
  await open({ init: noFull, store: bare({}) }, async pg => { await party(pg); await warm(pg);
    const r = await pg.evaluate(async looks => { let times = 0; const S = PaintedStage, R = PaintedRig, st = S.of(document.querySelector('#partyStage')), bad = [], pic = (g, P) => { const c = document.createElement('canvas'); c.width = 720; c.height = 1280; S.show(c.getContext('2d', { willReadFrequently: true }), { g }, P); return c.getContext('2d').getImageData(0, 0, 720, 1280).data; };
      for (const e of looks) { await st.wear(e); while (st.changing()) await new Promise(r => setTimeout(r, 60)); st.held = true;
        for (const n of [0, 2]) { st.selfie(true, false, n); const t = st.time(), end = S.LEAD + S.SELFIE + S.TAIL; let o = null; for (let u = 0; u < end; u += 1 / 60) { const g = st.people(t + u)[2]; if (o && !!R.tucked(g.P) !== !!R.tucked(o.P)) { times++; const a = pic(g.g, g.P), b = pic(g.g, { ...g.P, tuck: R.tucked(g.P) ? null : g.P.phoneIn }); let d = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 90) d++; if (d > 300) bad.push([e.who, e.top, e.bottom, n, u.toFixed(2), d].join(' ')); } o = g; } } st.held = false; }
      return { bad, times }; }, [{}, { who: 'boy' }, { age: 'little', bottom: 'pleats' }, { age: 'grown', top: 'ruffles', bottom: 'jeans' }, { bottom: 'tutu' }, { bottom: 'gown' }].map(o => L.clean({ ...L.fresh(o), ...o }))); assert.deepEqual(r.bad, []); assert.equal(r.times, 48); });
});

test('CA-76 and CA-78: at the light it is the same scene as with a phone of her own, the phone is light green, and the friends dance while she gets it and puts it away', { timeout: 120000 }, async () => {
  await open({ init: noFull, store: bare({}) }, async pg => { await party(pg); await warm(pg);
    const r = await pg.evaluate(async own => { const S = PaintedStage, R = PaintedRig, st = S.of(document.querySelector('#partyStage')), bad = [], J = ['neck', 'hips', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR', 'anL', 'anR'], at = (g, j) => [g.x + (g.P[j][0] - 360) * g.s, g.y + (g.P[j][1] - 1088) * g.s]; st.held = true; const mine = [], hue = [];
      for (let n = 0; n < S.POSES; n++) { st.selfie(true, false, n); const t = st.time(), u = S.LEAD + S.FLASH; mine.push(st.people(t + u).map(g => J.map(j => at(g, j)).concat([[g.P.smile, g.P.wink, g.P.kiss]])));
        const c = document.createElement('canvas'), W = c.width = Math.round(900 * st.canvas.width / st.canvas.height); c.height = 900; const x = c.getContext('2d', { willReadFrequently: true }); st.paint(x, W, 900, { at: t + u - 0.1 }); const me = st.people(t + u - 0.1)[2], p = R.phoneAt(me.P), k = 900 / 1280, d = x.getImageData(Math.round((me.x + (p[0] - 360) * me.s) * k) - 2, Math.round((me.y + (p[1] - me.g.sole) * me.s) * k) + 6, 5, 5).data; let m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) m[q] += d[i + q] / 25; hue.push(m.map(Math.round));
        for (const [a, b] of [[0, S.LEAD], [S.LEAD + S.SELFIE, S.LEAD + S.SELFIE + S.TAIL]]) for (const i of [0, 1]) { let way = 0, old = null; for (let v = a; v <= b; v += 0.05) { const q = at(st.people(t + v)[i], 'wrL'); if (old) way += Math.hypot(q[0] - old[0], q[1] - old[1]); old = q; } if (way < 40) bad.push('pose ' + n + ' friend ' + i + ' stands still ' + way.toFixed(0)); } }
      st.held = false; await st.wear(own); while (st.changing()) await new Promise(r => setTimeout(r, 60)); st.held = true;
      for (let n = 0; n < S.POSES; n++) { st.selfie(true, false, n); const t = st.time(), l = st.people(t + S.FLASH); l.forEach((g, i) => J.map(j => at(g, j)).concat([[g.P.smile, g.P.wink, g.P.kiss]]).forEach((q, j) => { const w = mine[n][i][j], m = Math.hypot(...q.map((v, a) => v - w[a])); if (m > (j === J.length ? 0.01 : 9)) bad.push(['pose', n, 'who', i, J[j] || 'face', m.toFixed(1)].join(' ')); }));
        for (let u = 0; u < S.SELFIE; u += 0.05) if (R.tucked(st.people(t + u)[2].P)) { bad.push('with her own phone she went to the pocket ' + n); break; } if (!st.people(t + 0.02)[2].P.body.phone) bad.push('her own phone went away ' + n); }
      return { bad, hue }; }, L.clean({ ...L.fresh(), phone: 'smooth' })); assert.deepEqual(r.bad, []);
    for (const [R, G, B] of r.hue) assert.ok(R > 150 && G > 200 && G > R + 12 && G > B + 4, 'light green ' + [R, G, B]); });
});

test('CA-77: with less motion, or without WebGL, the photo opens at once', { timeout: 90000 }, async () => {
  for (const o of [{ ctx: { reducedMotion: 'reduce' } }, { noGL: true }]) await open({ init: noFull, store: bare({}), ...o }, async pg => { await party(pg); await pg.waitForTimeout(1500); await pg.click('#btSelfie'); assert.equal(await pg.evaluate(() => PaintedStage.of(document.querySelector('#partyStage')).posing()), false, 'no scene, only the photo'); await pg.waitForSelector('#janela img', { timeout: 15000 }); });
});

for (const lang of ['pt', 'en', 'es']) test('CA-79: the buttons of the party fit without a phone, with the right name, and the arrows reach the selfie (' + lang + ')', { timeout: 90000 }, async () => {
  await open({ init: noFull, lang, store: bare({}) }, async pg => { await party(pg); const bad = []; assert.match(await pg.textContent('#btSelfie'), lang === 'es' ? /Selfi$/ : /Selfie$/);
    for (const [w, h] of [[320, 568], [390, 844], [568, 320], [844, 390], [820, 1180], [1180, 820], [1440, 800], [1920, 1080]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
      bad.push(...await pg.evaluate(s => { const l = [...document.querySelectorAll('#balada .stage-buttons button')].filter(b => b.offsetWidth), out = []; if (l.length !== 5) out.push(s + ' ' + l.length + ' buttons'); for (const b of l) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight + 0.5 || r.height < 40) out.push(s + ' ' + b.id + ' out'); if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) out.push(s + ' ' + b.id + ' cut'); } return out; }, w + 'x' + h)); }
    assert.deepEqual(bad, []); for (const [w, h] of [[390, 844], [1920, 1080]]) { await pg.setViewportSize({ width: w, height: h }); const reached = new Set(['btPartyMove']), next = ['btPartyMove']; while (next.length) { const from = next.shift(); for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) { await pg.evaluate(id => document.getElementById(id).focus(), from); await pg.keyboard.press(k); const at = await pg.evaluate(() => document.activeElement.id); if (at && !reached.has(at)) { reached.add(at); next.push(at); } } } assert.ok(reached.has('btSelfie'), w + ' the arrows reach it: ' + [...reached]); } });
});
