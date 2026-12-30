// Nothing covers anything, recipe steps on phones (spec docs/specs/mao-na-massa-nada-tapa-nada.md, CA-1 to CA-4).
// node --test cozinha/teste/sight-phone.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar } = require('./navegador.js');
const { COVER, kind, cook, faults } = require('./sight.js');
const D = require('../dados.js');

test.before(iniciar);
test.after(fechar);
const SIZES = [{ width: 390, height: 844 }, { width: 844, height: 390 }];
const REST = D.RECEITAS.map(r => r.id).filter(id => !COVER.includes(id));

// CA-2, CA-3, CA-4: on every step, at the start and until it ends, the whole head of the cook is in sight
for (const size of SIZES) for (const half of [0, 1]) test('a cabeça do cozinheiro aparece inteira em todos os passos, ' + size.width + '×' + size.height + ' (parte ' + (half + 1) + ')', { timeout: 300000 }, async () => {
  const bad = [];
  for (const rec of COVER.filter((r, i) => i % 2 === half)) { const { rows, errors } = await cook(size, rec); bad.push(...faults(rows, rec, size)); assert.deepEqual(errors, [], rec); }
  assert.deepEqual(bad, [], bad.length + ' falhas');
});

// the recipes left over, each on one of the sizes: every recipe is cooked at least once in these two files
test('as outras receitas, uma vez cada', { timeout: 300000 }, async () => {
  const bad = [];
  for (const [i, rec] of REST.entries()) { if (!(i % 2)) continue; const size = SIZES[((i - 1) / 2) % 2], { rows } = await cook(size, rec); bad.push(...faults(rows, rec, size)); }
  assert.deepEqual(bad, [], bad.length + ' falhas');
});

// CA-5: with the animations on, nothing that moves passes in front of the head either
test('com as animações ligadas, nada que se mexe passa na frente da cabeça', { timeout: 300000 }, async () => {
  const bad = [], size = SIZES[1];
  for (const rec of ['gelatina', 'pizza']) { const { rows } = await cook(size, rec, 'no-preference'); bad.push(...faults(rows, rec, size).filter(x => /não abriu/.test(x))); for (const s of rows) if (s.open && s.least < 0.9) bad.push(rec + ' ' + s.kind + ': ' + Math.round(s.least * 100) + '%'); }
  assert.deepEqual(bad, [], bad.length + ' falhas');
});

// CA-12: small upright phones, the steps with the most ingredient cards: the cards do not cover the cook, who does not shrink
for (const [size, recs] of [[{ width: 360, height: 640 }, ['panqueca', 'brigadeiro']], [{ width: 375, height: 667 }, ['vitamina', 'suco-jabuticaba']]]) test('celular pequeno em pé, ' + size.width + '×' + size.height + ': os cartões de ingredientes não tapam o cozinheiro', { timeout: 300000 }, async () => {
  const bad = [];
  for (const rec of recs) { const { rows, errors } = await cook(size, rec); bad.push(...faults(rows, rec, size)); assert.deepEqual(errors, [], rec); }
  assert.deepEqual(bad, [], bad.length + ' falhas');
});

// CA-11: the hint hand is the one of the step in turn, only one, and never over the head (the hand of a step that has ended
// used to show up in the next step, with the gesture of the old one, at the fixed place of the stylesheet)
test('a mãozinha de dica é a do passo da vez e não fica em cima da cabeça', { timeout: 240000 }, async () => {
  const { fazerPasso } = require('./navegador.js'), { open3d, clean } = require('./passo3d-abrir.js');
  const GESTURE = { lavar: 'gira', mexer: 'gira', cortar: 'desliza' }, { ctx, pg, erros } = await open3d(SIZES[1], 'churrasco', 'medio', 'reduce', 0.5);
  const now = () => pg.evaluate(() => { const j = Cozinha.jogo(); return j.passos.find(x => x.id === j.cz.atual); });
  let before = null, step = null, found = false;
  for (let k = 0; k < 30 && !found; k++) {
    await pg.waitForFunction(() => Cozinha.atual() === 'cozinha' && Cozinha.jogo().cz.fase === 'utensilio'); step = await now();
    found = !!before && before.a === 'cortar' && (GESTURE[step.a] || 'toca') !== 'desliza'; if (!found) { before = step; await fazerPasso(pg); }
  }
  assert.ok(found, 'a receita não tem mais um passo de cortar seguido de outro gesto');
  await pg.click('[data-u="' + step.u + '"]'); await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao' && window.Steps3D && Steps3D.estado() && Steps3D.estado().quadros > 2);
  await pg.waitForSelector('#palco .mao-gesto', { timeout: 20000 });
  const seen = await pg.evaluate(() => { const host = document.querySelector('#palco .cena3d').getBoundingClientRect(), f = Steps3D.rosto().box, b = [f[0] + host.left, f[1] + host.top, f[2] + host.left, f[3] + host.top];
    return [...document.querySelectorAll('#palco .mao-gesto')].map(m => { const r = m.getBoundingClientRect(); return { cls: m.className, over: Math.min(b[2], r.right) - Math.max(b[0], r.left) > 1 && Math.min(b[3], r.bottom) - Math.max(b[1], r.top) > 1 }; }); });
  assert.equal(seen.length, 1, 'mãozinhas na tela: ' + JSON.stringify(seen));
  assert.match(seen[0].cls, new RegExp(GESTURE[step.a] || 'toca'), 'gesto de outro passo em ' + step.a + '/' + step.u + ': ' + seen[0].cls);
  assert.equal(seen[0].over, false, 'a mãozinha está em cima da cabeça');
  assert.deepEqual(clean(erros), []); await ctx.close();
});
