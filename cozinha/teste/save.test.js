// Saving and resuming a game (save.js, spec docs/specs/mao-na-massa-conforto.md, A7). No browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../dados.js');
const L = require('../logica.js');
const Save = require('../save.js');

function game() {
  const rec = D.receita['bolo-cenoura'], cfg = D.nivel.medio, bowl = ['cenoura', 'ovo']; bowl.mexido = 1;
  return { rec, nivel: 'medio', cfg, familia: ['eu', 'mamae', 'bebe'], fator: L.fatorDe(3), cesta: { cenoura: 2, ovo: 1 }, moedas: 5, favores: 2, pendente: null, erros: 1, inicio: 1000, imprevistoFeito: true,
    pos: 'horta', rua: [true, false, false, false, true, false], estrelinhas: 2, passos: L.passosDoNivel(rec, cfg),
    cz: { feitos: ['lavar'], atual: 'x', fase: 'acao', errosPasso: 3, dentro: { tigela: bowl }, utens: ['pia', 'tigela'], fichas: ['lavar'], estacao: 'pia' } };
}

test('a game comes back the same, with the sun stopped while it was closed', () => {
  const g = game(), back = Save.unpack(Save.pack(g, 61000, 'cozinha'), D, L, 500000);
  for (const k of ['nivel', 'familia', 'fator', 'cesta', 'moedas', 'favores', 'erros', 'imprevistoFeito', 'pos', 'rua', 'estrelinhas']) assert.deepEqual(back.game[k], g[k], k);
  assert.equal(back.game.rec, g.rec); assert.equal(back.screen, 'cozinha');
  assert.equal(500000 - back.game.inicio, 60000, 'elapsed time kept');
  assert.deepEqual(back.game.cz.feitos, ['lavar']); assert.equal(back.game.cz.dentro.tigela.mexido, 1); assert.deepEqual([...back.game.cz.dentro.tigela], ['cenoura', 'ovo']);
  assert.equal(back.game.cz.fase, 'feito', 'the current step starts again'); assert.equal(back.game.cz.estacao, 'pia');
  assert.deepEqual(back.game.passos.map(p => p.id), g.passos.map(p => p.id)); assert.ok(back.game.precisa.length);
});
test('on the village there is no kitchen state', () => {
  const g = game(); g.cz = null; const back = Save.unpack(Save.pack(g, 2000, 'lugar'), D, L, 3000);
  assert.equal(back.screen, 'mapa'); assert.equal(back.game.cz, null);
});
test('broken or old data is refused', () => {
  const ok = JSON.parse(Save.pack(game(), 2000, 'mapa'));
  for (const bad of [null, '', '{', '[]', '{}', '5', JSON.stringify({ ...ok, rec: 'nope' }), JSON.stringify({ ...ok, level: 'nope' }), JSON.stringify({ ...ok, v: 99 }), JSON.stringify({ ...ok, family: 'eu' }), JSON.stringify({ ...ok, basket: null })])
    assert.equal(Save.unpack(bad, D, L, 1), null, String(bad).slice(0, 40));
  const odd = Save.unpack(JSON.stringify({ ...ok, basket: { cenoura: -3, nope: 2, ovo: 'x', sal: 1 }, coins: 'a', family: ['eu', 'nobody', 'papai'] }), D, L, 1);
  assert.deepEqual(odd.game.cesta, { sal: 1 }); assert.equal(odd.game.moedas, 0); assert.deepEqual(odd.game.familia, ['eu', 'papai']);
});
