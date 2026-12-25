// Recorded voices of Meu Pequeno Amiguinho (spec docs/specs/amiguinho-vozes.md): one pack per language and way of speaking, meu-amiguinho/vozes/<lang>-<way>.bin,
// with the MP3s one after the other, and lista.json with the place and the size of each one. Nine files instead of 108 or 3: with too many files, or with one
// that takes too long, a new version of the game does not arrive on slow internet (teste/versao-nova.test.js). To change a voice, from the root:
//   node ferramentas/amiguinho-vozes.js --abrir <folder>   -> writes the MP3s of the packs as <folder>/<lang>/<f|m>/<way>-<phrase>.mp3
//   node ferramentas/amiguinho-vozes.js <folder>           -> packs them again (mono, 44.1 kHz, 64 kbps)
const fs = require('fs'), path = require('path');
const HOME = path.join(__dirname, '../meu-amiguinho/vozes'), D = require('../meu-amiguinho/dados.js'), LANGS = ['pt', 'en', 'es'];
const PACKS = LANGS.flatMap(l => D.VOZES.filter(v => v.tipo === 'fala').map(v => l + '-' + v.id));
const names = p => ['f', 'm'].flatMap(g => D.FRASES.map(f => p.slice(0, 2) + '/' + g + '/' + p.slice(3) + '-' + f.id));
const packOf = n => n.slice(0, 2) + '-' + n.slice(5).split('-')[0];
const list = () => JSON.parse(fs.readFileSync(path.join(HOME, 'lista.json'), 'utf8')).arquivos;
const read = n => { const [at, size] = list()[n]; return fs.readFileSync(path.join(HOME, packOf(n) + '.bin')).subarray(at, at + size); };
module.exports = { names, list, read, PACKS, HOME };
if (require.main === module) {
  const open = process.argv[2] === '--abrir', folder = process.argv[open ? 3 : 2]; if (!folder) throw new Error('which folder?');
  if (open) for (const n in list()) { const f = path.join(folder, n + '.mp3'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, read(n)); }
  else {
    const map = {};
    for (const l of PACKS) { let at = 0; const parts = names(l).map(n => { const b = fs.readFileSync(path.join(folder, n + '.mp3')); map[n] = [at, b.length]; at += b.length; return b; }); fs.writeFileSync(path.join(HOME, l + '.bin'), Buffer.concat(parts)); console.log(l, parts.length, at); }
    const nota = 'Vozes gravadas das frases prontas: onde cada uma começa e quanto ocupa no arquivo do idioma e do jeito de falar. Gerado por ferramentas/amiguinho-vozes.js. O que faltar é falado pela voz do aparelho.';
    fs.writeFileSync(path.join(HOME, 'lista.json'), JSON.stringify({ nota, arquivos: map }, null, 0).replace(/("arquivos":\{)/, '\n$1').replace(/\],/g, '],\n') + '\n');
  }
}
