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
  for (const rec of ['gelatina', 'pizza']) { const { rows } = await cook(size, rec, 'no-preference'); for (const s of rows) if (s.open && s.least < 0.9) bad.push(rec + ' ' + s.kind + ': ' + Math.round(s.least * 100) + '%'); }
  assert.deepEqual(bad, [], bad.length + ' falhas');
});
