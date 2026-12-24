// The family eating at the table, in 3D (spec docs/specs/mao-na-massa-mesa-3d.md). node --test cozinha/teste/mesa3d.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar } = require('./navegador.js');
const { clean, open3d } = require('./passo3d-abrir.js');
const D = require('../dados.js');

test.before(iniciar);
test.after(fechar);
const ALL = ['eu', 'mamae', 'papai', 'vovo-a', 'vovo-o', 'bebe', 'irmao', 'irma'];
// go straight to the last screen with these people (and this recipe)
async function dinner(pg, who, rec) {
  await pg.evaluate(([who, rec]) => { const j = Cozinha.jogo(); j.familia = who; if (rec) j.rec = CozinhaDados.receita[rec]; Cozinha.terminar(); }, [who, rec]);
  await pg.waitForFunction(() => window.Dinner3D && Dinner3D.estado() && Dinner3D.estado().quadros > 2);
}
const state = pg => pg.evaluate(() => Dinner3D.estado());

for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1280, 800]]) test('de 1 a 6 pessoas cabem em ' + w + '×' + h + ', com nomes e botões livres', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: w, height: h }, 'pizza', 'dificil');
  for (const who of [1, 2, 3, 4, 5, 6].map(n => ALL.slice(0, n)).concat([['eu', 'irma', 'irmao', 'bebe', 'vovo-o', 'papai']])) {
    await dinner(pg, who);
    const s = await state(pg), m = await pg.evaluate(() => {
      const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, bad = [];
      ['btFoto', 'btDeNovo', 'btOutra'].forEach(id => { const b = document.getElementById(id), r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (r.bottom > innerHeight || r.right > innerWidth || !(b === e || b.contains(e))) bad.push(id + ' ' + box(b).map(Math.round)); });
      document.querySelectorAll('#prontoMesa .lugar-mesa').forEach(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 3); if (!(b === e || b.contains(e))) bad.push('pessoa ' + b.dataset.quem); });
      return { scene: box(document.querySelector('#prontoMesa')), names: [...document.querySelectorAll('#prontoMesa .lugar-mesa .nome')].map(box), bad };
    });
    const say = who.length + ' pessoas: ', cross = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
    assert.deepEqual(s.pessoas.map(p => p.id), who); assert.equal(m.names.length, who.length); assert.deepEqual(m.bad, [], say + 'coberto ou fora da tela');
    const W = m.scene[2] - m.scene[0], H = m.scene[3] - m.scene[1];
    const faces = s.pessoas.map(p => p.rosto);   // [left, top, right, bottom] inside the scene
    faces.forEach((f, i) => { assert.ok(f[0] >= 0 && f[1] >= 0 && f[2] <= W + 1 && f[3] <= H + 1, say + who[i] + ' cortado ' + f + ' em ' + [W, H]); assert.ok(f[2] - f[0] >= 24, say + who[i] + ' pequeno demais: ' + (f[2] - f[0])); });
    const names = m.names.map(n => [n[0] - m.scene[0], n[1] - m.scene[1], n[2] - m.scene[0], n[3] - m.scene[1]]);
    names.forEach((n, i) => assert.ok(n[0] >= -1 && n[2] <= W + 1 && n[3] <= H + 1, say + 'nome cortado: ' + who[i]));
    for (let i = 0; i < who.length; i++) for (let k = 0; k < who.length; k++) { if (k > i) { assert.ok(!cross(faces[i], faces[k]), say + who[i] + ' tapa ' + who[k]); assert.ok(!cross(names[i], names[k]), say + 'nomes encavalados: ' + who[i] + ' e ' + who[k]); } assert.ok(!cross(names[i], faces[k]), say + 'nome de ' + who[i] + ' no rosto de ' + who[k]); }
  }
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('o garfo chega à boca, a porção diminui, quem acaba pede mais e o toque serve de novo', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, 'omelete', 'dificil', 'no-preference');
  await dinner(pg, ALL.slice(0, 6));
  const near = await pg.evaluate(() => Dinner3D.medirGarfo()); assert.equal(near.length, 6);
  near.forEach(n => assert.ok(n.boca < 0.12 && n.prato < 0.3, n.id + ': garfo longe ' + JSON.stringify(n)));
  await pg.waitForFunction(() => Dinner3D.estado().pessoas.every(p => p.porcao < 1));
  await pg.waitForFunction(() => Dinner3D.estado().pessoas.find(p => p.id === 'mamae').pede, null, { timeout: 20000 });
  assert.ok(await pg.locator('.lugar-mesa[data-quem="mamae"].pede').count(), 'o balão aparece');
  await pg.evaluate(() => document.querySelector('.lugar-mesa[data-quem="mamae"]').click());
  await pg.waitForFunction(() => { const p = Dinner3D.estado().pessoas.find(x => x.id === 'mamae'); return !p.pede && p.porcao > 0.8; });
  assert.equal(await pg.locator('.lugar-mesa[data-quem="mamae"].pede').count(), 0);
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('as 15 receitas à mesa: uma tela 3D só, até 90 desenhos por quadro, sem erro', { timeout: 90000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, 'pizza', 'dificil'); assert.equal(D.RECEITAS.length, 15);
  for (const r of D.RECEITAS) {
    await dinner(pg, ALL.slice(0, 6), r.id);
    const m = await pg.evaluate(() => ({ calls: Stage3D.stats.calls, contexts: Stage3D.stats.contexts, canvas: document.querySelectorAll('canvas').length }));
    assert.ok(m.calls > 5 && m.calls <= 90, r.id + ': ' + m.calls + ' desenhos'); assert.equal(m.contexts, 1); assert.equal(m.canvas, 1);
  }
  await pg.click('#btOutra'); await pg.waitForSelector('#menu.ativa'); assert.equal(await pg.evaluate(() => Dinner3D.estado()), null, 'a mesa fecha ao sair');
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('Guardar a foto: PNG 1080×1350 com a mesa 3D', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, 'bolo-cenoura', 'dificil');
  await dinner(pg, ALL.slice(0, 5));
  await pg.evaluate(() => { navigator.canShare = () => true; navigator.share = async d => { const b = await createImageBitmap(d.files[0]), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d'); x.drawImage(b, 0, 0); const p = x.getImageData(140, 230, 800, 740).data, seen = new Set(); for (let i = 0; i < p.length; i += 404) seen.add((p[i] >> 4) + ',' + (p[i + 1] >> 4) + ',' + (p[i + 2] >> 4)); window.shot = { w: b.width, h: b.height, colors: seen.size }; }; });
  const before = await pg.evaluate(() => Dinner3D.estado().fotos); await pg.click('#btFoto'); await pg.waitForFunction(() => window.shot);
  const s = await pg.evaluate(() => window.shot); assert.equal(s.w + 'x' + s.h, '1080x1350'); assert.ok(s.colors > 60, 'cores na foto: ' + s.colors);
  assert.equal(await pg.evaluate(() => Dinner3D.estado().fotos), before + 1, 'a foto veio da mesa 3D');
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('o aparelho apaga o 3D: a família volta desenhada', { timeout: 60000 }, async () => {
  const { ctx, pg } = await open3d({ width: 390, height: 844 }, 'omelete', 'medio');
  await dinner(pg, ALL.slice(0, 4)); assert.equal(await pg.locator('#prontoPrato svg').count(), 0, 'com 3D, sem desenho por baixo');
  await pg.evaluate(() => Stage3D.canvas().getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await pg.waitForSelector('#prontoPrato svg.menino', { timeout: 8000 }); assert.equal(await pg.locator('#prontoFamilia .fam').count(), 3); assert.ok(await pg.locator('#prontoMesa').isHidden());
  await ctx.close();
});
