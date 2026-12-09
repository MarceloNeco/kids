// Código da sala (ficha docs/specs/codigo-sala-6-letras.md): 6 letras, sem I nem O
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

test('a TV cria código de sala com 6 letras, sem I nem O', () => {
  const ctx = { Math, Bagunca: require('../jogo.js') };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'sala-rede.js'), 'utf8'), ctx);   // shared piece, loaded first like in index.html
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'sala.js'), 'utf8'), ctx);
  for (let k = 0; k < 50; k++) assert.match(ctx.Sala.codigoNovo(), /^[A-HJ-NP-Z]{6}$/);
});
