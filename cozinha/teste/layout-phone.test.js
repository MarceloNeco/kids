// The commands always on the screen, phones upright and lying (spec docs/specs/mao-na-massa-telas.md, CA-1 to CA-6): every screen of the game, measured on the page.
// node --test cozinha/teste/layout-phone.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar } = require('./navegador.js');
const { walk, faults } = require('./layout.js');

test.before(iniciar);
test.after(fechar);

for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 640, height: 360 }, { width: 844, height: 390 }]) {
  test('nenhum comando some e nada tapa nada em ' + size.width + '×' + size.height + ', do começo ao fim do jogo', { timeout: 420000 }, async () => {
    const r = await walk(size);
    assert.deepEqual(faults(r.rows, size), [], 'o que o medidor achou');
    assert.ok(r.rows.length >= 30, 'o medidor passou por todas as telas (' + r.rows.length + ')');
    assert.deepEqual(r.errors, [], 'erros no console');
    assert.equal(r.base, 16, 'a medida de base das letras é 16 (CA-5)');
  });
}
