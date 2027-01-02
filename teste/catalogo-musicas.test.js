// Watcher of the single music catalog (musicas/catalogo.json; spec docs/specs/catalogo-musicas.md).
// Checks the catalog against the files and against what each game really plays:
// - every MP3 in a musicas/ folder has exactly one entry, and every entry points to an existing file;
// - title, author and license are filled in;
// - "games" = the games that play the song (read from their code); "favoriteOf" = whose offline favorite it is (trilha.js);
// - "use" matches "games": one-game, shared, shelf-only (only the shelf radio) or retired (video-game sound, left out);
// - "id" (fixed song code), "durationS" and "loudnessLufs" come from ferramentas/medir-musicas.js (measured, never typed).
// New or changed song in a game? Add or fix its entry in the catalog and run:
//   node --test teste/catalogo-musicas.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');
const LISTAS = require('./listas-musica.js');
const CAT = JSON.parse(read('musicas/catalogo.json'));
const USES = ['one-game', 'shared', 'shelf-only', 'retired'];
const LICENSES = ['CC0', 'CC BY 4.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'own work'];   // own work = made for the game (docs/specs/purpurina-musicas-pop.md)

// every MP3 in the musicas/ folders (the root one and each game's)
function files() {
  const list = [];
  const folder = (d) => { const m = path.join(raiz, d, 'musicas'); if (fs.existsSync(m)) for (const f of fs.readdirSync(m)) if (/\.mp3$/.test(f)) list.push(path.posix.join(d, 'musicas', f).replace(/^\.\//, '')); };
  folder('.');
  for (const d of fs.readdirSync(raiz)) if (d !== 'motor-pixel' && d !== 'node_modules' && fs.statSync(path.join(raiz, d)).isDirectory()) folder(d);
  return list.sort();
}
// who plays each song: the players' lists (teste/listas-musica.js) and the games that play music some other way
function plays() {
  const u = {};
  const add = (a, j) => { (u[a] = u[a] || new Set()).add(j); };
  for (const [j, f] of Object.entries(LISTAS)) for (const a of f()) add(a, j);
  for (const g of ['purpurina-80s', 'purpurina-nova']) for (const m of read(g + '/som.js').matchAll(/url: '((?:\.\.\/[a-z-]+\/)?musicas\/[^']+\.mp3)'/g)) add(path.posix.normalize(g + '/' + m[1]), g);
  for (const m of read('slide/musicas.js').matchAll(/m\('([^']+\.mp3)'/g)) add(m[1].includes('/') ? m[1] : 'slide/musicas/' + m[1], 'slide');   // its own player, online only: no offline favorite yet (docs/specs/slide-no-kids.md)
  for (const f of fs.readdirSync(path.join(raiz, 'jogoteca/jogos'))) for (const m of read('jogoteca/jogos/' + f).matchAll(/'(musicas\/[a-z0-9-]+\.mp3)'/g)) add('jogoteca/' + m[1], 'jogoteca');
  return u;
}

test('catálogo: contrato, e cada MP3 das pastas musicas/ aparece uma vez (e só arquivos que existem)', () => {
  assert.strictEqual(CAT.contract, 'music-catalog/1');
  const inCat = CAT.songs.map((s) => s.file);
  assert.strictEqual(new Set(inCat).size, inCat.length, 'música repetida no catálogo');
  for (const f of inCat) assert.ok(fs.existsSync(path.join(raiz, f)), 'o catálogo aponta para ' + f + ', que não existe');
  const missing = files().filter((a) => !inCat.includes(a));
  assert.deepStrictEqual(missing, [], 'MP3 sem linha no catálogo: acrescente em musicas/catalogo.json');
});

test('catálogo: nome, autor e licença preenchidos em toda música', () => {
  for (const s of CAT.songs) {
    assert.ok(s.title && s.title.trim(), s.file + ': sem nome');
    assert.ok(s.author && s.author.trim(), s.file + ': sem autor');
    assert.ok(LICENSES.includes(s.license), s.file + ': licença "' + s.license + '" fora da lista ' + LICENSES.join(', '));
  }
});

test('catálogo: "games" é exatamente quem toca cada música (lido do código de cada jogo)', () => {
  const u = plays();
  for (const s of CAT.songs) assert.deepStrictEqual(s.games, [...(u[s.file] || [])].sort(), s.file + ': jogos no catálogo diferentes dos que tocam');
  const unknown = Object.keys(u).filter((a) => !CAT.songs.some((s) => s.file === a));
  assert.deepStrictEqual(unknown, [], 'jogos tocam músicas que não estão no catálogo');
});

test('catálogo: "use" combina com os jogos (um jogo, compartilhada, só da estante ou aposentada)', () => {
  for (const s of CAT.songs) {
    assert.ok(USES.includes(s.use), s.file + ': uso "' + s.use + '" desconhecido');
    const expected = s.games.length === 0 ? 'retired' : s.games.length > 1 ? 'shared' : s.games[0] === 'estante' ? 'shelf-only' : 'one-game';
    assert.strictEqual(s.use, expected, s.file + ': tocada por [' + s.games.join(', ') + '] deveria ser "' + expected + '"');
  }
});

test('catálogo: "favoriteOf" = de quem a música é a favorita no trilha.js (a que toca sem internet)', () => {
  const FAV = require('../trilha.js').offline.FAVORITAS;
  const favOf = {};
  for (const [j, u] of Object.entries(FAV)) { const a = u.replace(/^.*?\/kids\//, ''); (favOf[a] = favOf[a] || []).push(j); }
  for (const s of CAT.songs) assert.deepStrictEqual(s.favoriteOf, (favOf[s.file] || []).sort(), s.file + ': favorita de quem?');
  for (const s of CAT.songs) for (const j of s.favoriteOf) assert.ok(s.games.includes(j), s.file + ': favorita de ' + j + ', mas ' + j + ' não toca');
});

test('catálogo: código fixo (id) em ASCII minúsculo; o mesmo id é sempre a mesma música (mesmo nome e autor)', () => {
  const byId = {};
  for (const s of CAT.songs) {
    assert.match(s.id || '', /^[a-z0-9]+(-[a-z0-9]+)*$/, s.file + ': id fora do padrão');
    (byId[s.id] = byId[s.id] || []).push(s);
  }
  for (const [id, list] of Object.entries(byId)) for (const s of list) {
    assert.strictEqual(s.title, list[0].title, id + ': mesmo id com nomes diferentes');
    assert.strictEqual(s.author, list[0].author, id + ': mesmo id com autores diferentes');
  }
});

test('catálogo: duração e volume medidos em toda música (rode node ferramentas/medir-musicas.js)', () => {
  for (const s of CAT.songs) {
    assert.ok(typeof s.durationS === 'number' && s.durationS > 5 && s.durationS < 900, s.file + ': durationS');
    assert.ok(typeof s.loudnessLufs === 'number' && s.loudnessLufs < 0 && s.loudnessLufs > -40, s.file + ': loudnessLufs');
  }
});
