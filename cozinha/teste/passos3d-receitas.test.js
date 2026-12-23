// Every recipe from the first step to the last with the steps in 3D (spec docs/specs/mao-na-massa-passos-3d.md, A1 and A2).
// Few pixels on purpose (0.5 per point): here it matters that every step opens and ends; sizes are in passos3d.test.js. node --test cozinha/teste/passos3d-receitas.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, cozinhar } = require('./navegador.js');
const { clean, open3d } = require('./passo3d-abrir.js');
const D = require('../dados.js');

test.before(iniciar);
test.after(fechar);

// A1, A2: every recipe from the first step to the last, on the hard-enough level that has every step
const thirds = [0, 1, 2].map(k => D.RECEITAS.filter((r, i) => i % 3 === k));
thirds.forEach((list, k) => test('as receitas inteiras em 3D (' + list.map(r => r.id).join(', ') + ')', { timeout: 150000 }, async () => {
  for (const rec of list) {
    const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, rec.id, 'medio', 'reduce', 0.5);
    await pg.evaluate(() => { window.__seen = []; const old = Cozinha.jogo; let last = ''; setInterval(() => { const s = window.Steps3D && Steps3D.estado(), j = old(); if (s && j.cz && j.cz.fase === 'acao' && last !== j.cz.atual && s.quadros > 0) { last = j.cz.atual; __seen.push([last, s.acao, Stage3D.stats.calls]); } }, 8); });
    await cozinhar(pg);
    const seen = await pg.evaluate(() => __seen), steps = await pg.evaluate(() => Cozinha.jogo().passos.map(p => [p.id, p.a, (p.ing || []).length]));
    for (const [id, a, n] of steps) { if (a === 'lavar' && !n) continue; const s = seen.find(x => x[0] === id); assert.ok(s, rec.id + ': o passo ' + id + ' não abriu em 3D'); assert.equal(s[1], a); assert.ok(s[2] <= 90, rec.id + ' ' + id + ': ' + s[2] + ' desenhos'); }
    assert.equal(await pg.evaluate(() => Stage3D.stats.contexts), 1, 'uma tela WebGL só');
    assert.deepEqual(clean(erros), [], rec.id); await ctx.close();
  }
}));
