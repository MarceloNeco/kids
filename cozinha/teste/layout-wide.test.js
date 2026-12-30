// The commands always on the screen, computer, television and wide screen (spec docs/specs/mao-na-massa-telas.md, CA-1 to CA-6): every screen of the game, measured on the page.
// node --test cozinha/teste/layout-wide.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar } = require('./navegador.js');
const { walk, faults } = require('./layout.js');

test.before(iniciar);
test.after(fechar);

for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 2560, height: 1080 }]) {
  test('nenhum comando some e nada tapa nada em ' + size.width + '×' + size.height + ', do começo ao fim do jogo', { timeout: 420000 }, async () => {
    const r = await walk(size);
    assert.deepEqual(faults(r.rows, size), [], 'o que o medidor achou');
    assert.ok(r.rows.length >= 30, 'o medidor passou por todas as telas (' + r.rows.length + ')');
    assert.deepEqual(r.errors, [], 'erros no console');
    // CA-5: above 1280×720 everything grows with the screen
    const want = size.width >= 1920 ? 24 : 16;
    assert.equal(Math.round(r.base), want, 'a medida de base das letras em ' + size.width + '×' + size.height);
    if (size.width >= 1920) assert.ok(r.cook >= size.height * 0.05, 'o botão Cozinhar tem pelo menos 5 % da altura da tela (' + Math.round(r.cook) + ')');
  });
}
