/* Gera biblioteca-musicas.js (raiz): todas as músicas gravadas dos jogos e da rádio, com nome, autor e licença,
   para a 🎵 Biblioteca de músicas da estante (pedido do dono, 14/Nov/2026).
   - Quais músicas: as listas que cada jogo toca (teste/listas-musica.js, as mesmas do vigia da regra da música).
   - Nome, autor e licença: do catálogo único musicas/catalogo.json (ficha docs/specs/catalogo-musicas.md).
   - id = código da música no catálogo: a mesma música guardada em dois arquivos tem o mesmo id, e a página mostra uma vez só.
   - voz = 1 nas cantadas, lido do som.js da Purpurina Nova Era (voz: true); ficha docs/specs/bolinho-fm-navegacao.md.
   Rodar da raiz do repositório depois de mudar a música de algum jogo:  node ferramentas/biblioteca-musicas.js
   O vigia teste/biblioteca-musicas.test.js avisa quando a biblioteca ficou desatualizada. */
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const LISTAS = require('../teste/listas-musica.js');

function gerar() {
  const C = {};
  for (const s of JSON.parse(fs.readFileSync(path.join(raiz, 'musicas/catalogo.json'), 'utf8')).songs) C[s.file] = { id: s.id, t: s.title, au: s.author, lic: s.license };
  const sung = new Set([...fs.readFileSync(path.join(raiz, 'purpurina-nova/som.js'), 'utf8').matchAll(/url: '(musicas\/[^']+\.mp3)'[^}]*voz: true/g)].map((m) => C['purpurina-nova/' + m[1]].id));
  const jogos = Object.entries(LISTAS).map(([id, f]) => ({
    id,
    musicas: f().map((rel) => {
      const c = C[rel];
      if (!c) throw new Error(rel + ' não está em musicas/catalogo.json');
      return Object.assign({ a: '/kids/' + rel, id: c.id, t: c.t, au: c.au, lic: c.lic }, sung.has(c.id) ? { voz: 1 } : {});
    })
  }));
  return '/* Biblioteca de músicas do Bolinho de Chuva — GERADO por ferramentas/biblioteca-musicas.js (não editar à mão).\n' +
    '   Todas as músicas gravadas que os jogos e a rádio da estante tocam, com nome, autor e licença. */\n' +
    'window.BolinhoBiblioteca = ' + JSON.stringify({ jogos }, null, 1).replace(/\n\s*/g, ' ').replace(/\{ "id"/g, '\n  { "id"') + ';\n';
}
module.exports = gerar;
if (require.main === module) { fs.writeFileSync(path.join(raiz, 'biblioteca-musicas.js'), gerar()); console.log('biblioteca-musicas.js gerado'); }
