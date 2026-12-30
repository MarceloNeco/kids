// The commands always on the screen: the other two languages (CA-7) and the plain drawing, without 3D (CA-8).
// Spec docs/specs/mao-na-massa-telas.md. node --test cozinha/teste/layout-more.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar } = require('./navegador.js');
const { walk, faults } = require('./layout.js');

test.before(iniciar);
test.after(fechar);

for (const [size, lang] of [[{ width: 360, height: 640 }, 'es'], [{ width: 962, height: 601 }, 'en']]) {
  test('em ' + lang + ', ' + size.width + '×' + size.height + ': nenhum comando some e nada tapa nada', { timeout: 420000 }, async () => {
    const r = await walk(size, { lang });
    assert.deepEqual(faults(r.rows, size), [], 'o que o medidor achou');
    assert.ok(r.rows.length >= 30, 'o medidor passou por todas as telas (' + r.rows.length + ')');
    assert.deepEqual(r.errors, [], 'erros no console');
  });
}
for (const size of [{ width: 962, height: 601 }, { width: 390, height: 844 }]) {
  test('sem 3D (desenho simples), ' + size.width + '×' + size.height + ': escolher o utensílio e lavar as mãos', { timeout: 240000 }, async () => {
    const r = await walk(size, { flat: true, only: 'kitchen' });
    assert.deepEqual(faults(r.rows, size), [], 'o que o medidor achou');
    assert.ok(r.rows.length >= 4, 'o medidor passou pelas telas da cozinha (' + r.rows.length + ')');
    assert.deepEqual(r.errors, [], 'erros no console');
  });
}
// R4 with a long name: the name of the recipe at the top of the kitchen is never cut, on the narrowest phone, in the three languages
for (const lang of ['pt', 'en', 'es']) {
  test('nome comprido de receita, 360×640, ' + lang + ': o alto da cozinha não corta o nome', { timeout: 240000 }, async () => {
    const size = { width: 360, height: 640 }, r = await walk(size, { lang, only: 'kitchen', rec: 'peixe-assado' });
    assert.deepEqual(faults(r.rows, size), [], 'o que o medidor achou');
    assert.ok(r.rows.length >= 4, 'o medidor passou pelas telas da cozinha (' + r.rows.length + ')');
    assert.deepEqual(r.errors, [], 'erros no console');
  });
}
