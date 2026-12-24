// Orders of the family, rewards, album and the livelier town (spec docs/specs/mao-na-massa-premios.md, A2 to A7).
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');
const R = require('../rewards.js'), D = require('../dados.js');
test.before(iniciar);
test.after(fechar);

const real = l => l.filter(e => !/GL Driver|GPU stall|WebGL/.test(e));
const RICH = { r: { pizza: { facil: 3, medio: 3 }, omelete: { facil: 3 }, vitamina: { facil: 3, medio: 2 } } };   // 14 stars
async function open(w, h, flags, opts, prog, prem) {
  const r = await abrir({ width: w, height: h }, Object.assign({ isMobile: true, hasTouch: true }, opts));
  await r.pg.evaluate(([a, b]) => { if (a) localStorage.setItem('bolinho:cozinha:progresso', JSON.stringify(a)); if (b) localStorage.setItem('bolinho:cozinha:premios', JSON.stringify(b)); }, [prog || null, prem || null]);
  await r.pg.goto(r.pg.url() + (flags || '')); await r.pg.waitForFunction(() => window.Cozinha && window.Wardrobe3D && window.Cidade3D); return r;
}

// never loosen this test nor shrink the cook
test('every apron with every hat: one piece, on the floor, nothing cut, head and body on the axis', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(500, 500);
  const looks = []; for (const a of R.ITEMS.filter(i => i.group === 'apron')) for (const h of R.ITEMS.filter(i => i.group === 'hat')) looks.push({ apron: a.id, hat: h.id });
  assert.equal(looks.length, 25);
  const all = await pg.evaluate(async looks => {
    const T = Stage3D.THREE, S = 160, out = [];
    for (const look of looks) for (const side of [0, Math.PI / 2]) {
      window.CozinhaLook = look; const c = Characters3D.build('cook'); c.rotation.y = side; c.userData.shadow.visible = false;
      const scene = new T.Scene(); scene.background = new T.Color('#00ff66'); scene.add(new T.AmbientLight('#ffffff', 3), c); c.updateMatrixWorld(true);
      const box = new T.Box3(); c.traverse(o => { if (o.isMesh && o.visible) box.expandByObject(o); }); const size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3()), half = Math.max(size.x, size.y) * 0.6;
      const cam = new T.OrthographicCamera(-half, half, half, -half, 0.1, 60); cam.position.set(mid.x, mid.y, 30); cam.lookAt(mid.x, mid.y, 0);
      const img = new Image(); img.src = Stage3D.still(scene, cam, S, S); await img.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, S, S).data, bg = [d[0], d[1], d[2]];
      const on = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) on[i] = Math.abs(d[i * 4] - bg[0]) + Math.abs(d[i * 4 + 1] - bg[1]) + Math.abs(d[i * 4 + 2] - bg[2]) > 60 ? 1 : 0;
      const pieces = [], seen = new Uint8Array(S * S); let x0 = S, x1 = 0, y0 = S, y1 = 0;
      for (let i = 0; i < S * S; i++) { if (!on[i] || seen[i]) continue; const q = [i]; seen[i] = 1; let n = 0; while (q.length) { const k = q.pop(), kx = k % S, ky = (k - kx) / S; n++; x0 = Math.min(x0, kx); x1 = Math.max(x1, kx); y0 = Math.min(y0, ky); y1 = Math.max(y1, ky); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const m = (ky + b) * S + kx + a; if (kx + a >= 0 && kx + a < S && m >= 0 && m < S * S && on[m] && !seen[m]) { seen[m] = 1; q.push(m); } } } if (n > 3) pieces.push(n); }
      const at = o => o.getWorldPosition(new T.Vector3()).x; out.push({ who: look.apron + ' + ' + look.hat + (side ? ' side' : ' front'), pieces, edges: [x0, y0, S - 1 - x1, S - 1 - y1], floor: box.min.y, height: size.y, axis: Math.abs(at(c.userData.head) - at(c.userData.body)) });
    }
    return out;
  }, looks);
  for (const r of all) { assert.equal(r.pieces.length, 1, r.who + ' in pieces: ' + r.pieces); assert.ok(r.edges.every(e => e > 3), r.who + ' cut: ' + r.edges); assert.ok(Math.abs(r.floor) < 0.03, r.who + ' floor ' + r.floor); assert.ok(r.height > 1.8, r.who + ' height ' + r.height); assert.ok(r.axis < 0.03, r.who + ' axis'); }
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('the order: shown on the menu, opens the recipe with that person, gives the star when served and then changes', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa');
  assert.match(await pg.textContent('#btPedido'), /quer gelatina com frutas!/); assert.match(await pg.textContent('#btPremios'), /⭐0/);
  await pg.click('#btPedido'); await pg.waitForSelector('#receita.ativa'); assert.match(await pg.textContent('#recTitulo'), /Gelatina/);
  const who = await pg.evaluate(() => JSON.parse(localStorage.getItem('bolinho:cozinha:premios')).order.who); assert.equal(await pg.getAttribute('[data-pessoa="' + who + '"]', 'aria-pressed'), 'true');
  await pg.click('#btBuscar'); await pg.waitForSelector('#mapa.ativa');
  await pg.evaluate(() => { const j = Cozinha.jogo(); j.cz = { feitos: j.passos.map(p => p.id), dentro: {}, utens: [], fichas: [] }; Cozinha.terminar(); }); await pg.waitForSelector('#pronto.ativa');
  assert.match(await pg.textContent('#prontoNota'), /Pedido atendido/); assert.match(await pg.textContent('#btNovoPremio'), /Prêmio novo/);
  await pg.click('#btNovoPremio'); await pg.waitForSelector('#premios.ativa'); assert.equal(await pg.textContent('#premiosTotal'), '⭐ 4');
  await pg.evaluate(() => Cozinha.mostrar('menu')); assert.doesNotMatch(await pg.textContent('#btPedido'), /gelatina/i);
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('rewards: an open one is worn and stays; a closed one says how many stars are missing', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '', {}, RICH); await pg.click('#btEntrar'); await pg.click('#btPremios'); await pg.waitForSelector('#previa canvas');
  await pg.click('[data-item="hat-cap"]'); await pg.click('[data-item="car-blue"]'); assert.equal(await pg.getAttribute('[data-item="hat-cap"]', 'aria-checked'), 'true');
  await pg.click('[data-item="hat-crown"]'); assert.match(await pg.textContent('#premiosProximo'), /Coroa: faltam 22/); assert.equal(await pg.getAttribute('[data-item="hat-crown"]', 'aria-checked'), 'false');
  assert.deepEqual(await pg.evaluate(() => [Stage3D.stats.contexts, document.querySelectorAll('canvas').length]), [1, 1]);
  await pg.click('#premios .voltar'); await pg.waitForSelector('#menu.ativa'); assert.equal(await pg.locator('canvas').count(), 0, 'the preview is closed');
  await pg.reload(); await pg.waitForFunction(() => window.Cozinha); assert.deepEqual(await pg.evaluate(() => [CozinhaLook.hat, CozinhaLook.car]), ['hat-cap', 'car-blue']);
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('album: the dish just made is there, also after closing the game; the missing ones lead to the recipe', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '&passo3d'); await comecar(pg, 'medio', 'pizza');
  await pg.evaluate(() => { const j = Cozinha.jogo(); j.cz = { feitos: j.passos.map(p => p.id), dentro: {}, utens: [], fichas: [] }; Cozinha.terminar(); }); await pg.waitForSelector('#prontoMesa canvas');
  await pg.waitForFunction(() => CozinhaAlbum.all().then(a => !!a.pizza), null, { timeout: 8000 });
  await pg.reload(); await pg.waitForFunction(() => window.Cozinha); await pg.click('#btEntrar'); await pg.click('#btAlbum'); await pg.waitForSelector('.figurinha');
  assert.equal(await pg.locator('.figurinha').count(), D.RECEITAS.length); assert.equal(await pg.locator('.figurinha.feita').count(), 1);
  const size = await pg.evaluate(async () => { const i = document.querySelector('[data-fig="pizza"] img'); await i.decode(); return [i.src.slice(0, 15), i.naturalWidth, i.src.length]; }); assert.equal(size[0], 'data:image/jpeg'); assert.equal(size[1], 480); assert.ok(size[2] < 120000, 'small picture: ' + size[2]);
  await pg.click('[data-fig="pizza"]'); await pg.waitForSelector('#dialogo:not([hidden]) .fg-grande img'); await pg.click('#dialogo [data-acao="ok"]');
  await pg.click('[data-fig="omelete"]'); await pg.waitForSelector('#receita.ativa'); assert.match(await pg.textContent('#recTitulo'), /Omelete/);
  assert.deepEqual(real(erros), []); await ctx.close();
});

for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1280, 800]]) test(`${w}×${h}: menu, rewards and album fit, and the music ball covers nothing`, { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(w, h, '', {}, RICH); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await pg.waitForTimeout(700);
  const look = sel => pg.evaluate(s => { const b = document.querySelector('.trilha').getBoundingClientRect(), bad = []; document.querySelectorAll(s).forEach(e => { const r = e.getBoundingClientRect(), n = s + ' ' + (e.id || e.dataset.item || ''); if (r.width < 34 || r.height < 34) bad.push(n + ' small ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) bad.push(n + ' out'); if (r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) bad.push(n + ' under the ball'); if (!e.dataset.item && e.scrollWidth > e.clientWidth + 2) bad.push(n + ' text cut'); }); if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('scrolls sideways'); return bad; }, sel);
  const cut = () => pg.evaluate(() => { const e = document.querySelector('.tela.ativa .cabeca h2'); return e.scrollWidth > e.clientWidth + 1; });
  assert.deepEqual(await look('#mural button'), []); assert.deepEqual(await look('.nivel'), []);
  await pg.click('#btPremios'); await pg.waitForSelector('#previa canvas'); await pg.waitForTimeout(500); assert.deepEqual(await look('.pr-item'), []); assert.equal(await cut(), false, 'title cut');
  const p = await pg.evaluate(() => { const r = document.querySelector('#previa').getBoundingClientRect(); return [r.width, r.height]; }); assert.ok(p[0] > 200 && p[1] > 150, 'preview ' + p);
  await pg.click('#premios .voltar'); await pg.click('#btAlbum'); await pg.waitForSelector('.figurinha'); assert.equal(await cut(), false, 'album title cut'); assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('town: by car between places, people and birds move, the light follows the basket, few drawings', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '&vila3d&devagar', { reducedMotion: 'no-preference' }); await comecar(pg, 'medio', 'bolo-cenoura'); await pg.waitForFunction(() => Cidade3D.estado()); await pg.waitForTimeout(400);
  const a = await pg.evaluate(() => Cidade3D.estado()); assert.equal(a.carro.dentro, false); assert.ok(Math.hypot(a.carro.x - a.chef.x, a.carro.z - a.chef.z) > 1.6, 'beside the car'); assert.ok(a.luz < 0.05 && !a.postes);
  await pg.waitForTimeout(700); const b = await pg.evaluate(() => Cidade3D.estado()); assert.ok(b.gente.some((g, i) => Math.hypot(g[0] - a.gente[i][0], g[1] - a.gente[i][1]) > 0.1), 'people walk'); assert.notEqual(a.passaro, b.passaro); assert.ok(b.desenhos <= 120, 'drawings ' + b.desenhos);
  await pg.evaluate(() => document.querySelector('[data-lugar="feira"]').click()); await pg.waitForFunction(() => { const e = Cidade3D.estado(); return e.carro.dentro && Math.hypot(e.carro.x - e.chef.x, e.carro.z - e.chef.z) < 0.5; }, null, { timeout: 5000 });
  await pg.waitForSelector('#lugar.ativa', { timeout: 15000 }); await pg.evaluate(() => { const j = Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); Cozinha.mostrar('mapa'); });
  await pg.waitForFunction(() => { const e = Cidade3D.estado(); return e.luz > 0.9 && e.postes; }, null, { timeout: 12000 });
  assert.deepEqual(real(erros), []); await ctx.close();
});
