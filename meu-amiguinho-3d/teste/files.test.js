// Meu Pequeno Amiguinho 3D: the files. Spec: docs/specs/amiguinho-3d.md (CA-7). From the root: node --test meu-amiguinho-3d/teste/files.test.js
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const HOME = path.join(__dirname, '..'), ROOT = path.join(HOME, '..'), read = f => fs.readFileSync(path.join(HOME, f), 'utf8');
const tool = require('../../ferramentas/amiguinho-3d/page.js'), { arquivosDe } = require('../../ferramentas/pecas-comuns.js');
const map = () => { const w = {}; new Function('window', read('layers.js'))(w); return w.BuddyLayers; }, looks = () => { const w = {}; new Function('window', read('looks.js'))(w); return w.BuddyLooks; };
test('CA-7 the page is the generated one, the fingerprint is up to date, the versions are equal', () => {
  assert.equal(read('index.html'), tool.page(), 'run: node ferramentas/amiguinho-3d/page.js'); assert.ok(read('sw.js').includes("var PIECES = '" + tool.print() + "'"), 'bump the version and run: node ferramentas/amiguinho-3d/page.js');
  const v = JSON.parse(read('versoes.json')).versoes[0]; assert.ok(read('sw.js').includes("var VERSAO = '" + v.versao + "'")); assert.ok(read('config.js').includes("version: '" + v.versao + "'")); for (const l of ['pt', 'en', 'es']) assert.ok(v[l].length, l);
});
test('CA-7 every file kept on the device exists, and every script, style and pack is kept', () => {
  const files = arquivosDe('meu-amiguinho-3d'); for (const f of files) if (f !== './') assert.ok(fs.existsSync(path.join(HOME, f)), f);
  for (const m of read('index.html').matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|png|webmanifest))"/g)) assert.ok(files.includes(m[1]), m[1]); for (const p of map().packs) assert.ok(files.includes('pack-' + p + '.bin'), p);
  assert.ok(!/prefixo: 'meu-amiguinho-/.test(read('sw.js')), 'the drawer name would be thrown away by the other game');
});
test('CA-7 the packs match the map: every picture is a whole WebP, the pack has nothing else', () => {
  const M = map(), of = n => /^(body|head|marks|extra|eye|stitch)\//.test(n) ? 'plush' : /^wear\//.test(n) ? 'wear' : 'extras', size = {}, bin = {}; for (const p of M.packs) { bin[p] = fs.readFileSync(path.join(HOME, 'pack-' + p + '.bin')); size[p] = 0; }
  for (const n in M.layers) for (const k of ['s', 'm', 'c']) if (M.layers[n][k]) { const [a, l] = M.layers[n][k], b = bin[of(n)].subarray(a, a + l); assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', n); assert.equal(b.readUInt32LE(4) + 8, l, n + ' ' + k); size[of(n)] += l; assert.ok(M.layers[n][k === 'c' ? 'd' : 'b'], n + ': where it goes'); }
  for (const p of M.packs) assert.equal(size[p], bin[p].length, p);
});
test('the animals of the owner\'s guide are ready, each with its colours; simple JavaScript for the old tablet; no brand', () => {
  const L = Object.keys(map().layers), K = looks(); for (const id of ['urso', 'cachorro', 'unicornio', 'panda', 'ovelha', 'leao']) { assert.ok(K[id], id); for (const p of ['head', 'face']) assert.ok(L.includes('head/' + id + '/' + p), id + ' ' + p); }
  for (const f of ['art3d.js', 'tint.js', 'ready.js', 'looks.js', 'config.js']) assert.ok(!/=>|\blet\b|\bconst\b|`/.test(read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), f);
  for (const f of fs.readdirSync(path.join(ROOT, 'ferramentas/amiguinho-3d'))) assert.ok(!/criamigos|build-a-bear|superman/i.test(fs.readFileSync(path.join(ROOT, 'ferramentas/amiguinho-3d', f), 'utf8')), f);
});
test('CA-6 of docs/specs/amiguinho-vozes.md: the recorded voices of ../meu-amiguinho stay on the device', () => {
  const kept = arquivosDe('meu-amiguinho-3d'); for (const f of ['lista.json'].concat(require('../../ferramentas/amiguinho-vozes.js').PACKS.map(p => p + '.bin'))) assert.ok(kept.includes('../meu-amiguinho/vozes/' + f), f);
});
// A second function or var with a name the file already has takes the place of the first without a word: a helper called
// `fill` once took the place of the one that paints the pictures (01/Jan/2027). Both games, the files written by hand.
test('no function or variable is declared twice at the top of a file of the two games', () => {
  const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..'), bad = []; let files = 0;
  for (const d of ['meu-amiguinho', 'meu-amiguinho-3d']) for (const f of fs.readdirSync(path.join(root, d)).filter(f => /\.js$/.test(f) && fs.statSync(path.join(root, d, f)).size < 400000)) {
    const seen = {}; files++;
    for (const l of fs.readFileSync(path.join(root, d, f), 'utf8').split('\n')) { const m = l.match(/^ {0,2}(?:function ([A-Za-z_$][\w$]*)\(|var ([A-Za-z_$][\w$]*) =)/); if (!m) continue; const n = m[1] ? 'function ' + m[1] : 'var ' + m[2]; if (seen[n]) bad.push(d + '/' + f + ': ' + n); seen[n] = 1; }
  }
  assert.ok(files >= 10, 'files read: ' + files); assert.deepEqual(bad, []);
});
// A comment in the middle of a line of code swallows the code after it: the check of the written phrase of balloon.test.js
// never ran (01/Jan/2027). In the tests of the two games, what comes after `//` on a line of code is words, not code.
test('no comment in the middle of a line of a test swallows code', () => {
  const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..'), bad = []; let files = 0;
  for (const d of ['meu-amiguinho/teste', 'meu-amiguinho-3d/teste']) for (const f of fs.readdirSync(path.join(root, d)).filter(f => /\.js$/.test(f))) { files++;
    fs.readFileSync(path.join(root, d, f), 'utf8').split('\n').forEach((l, i) => { const at = l.search(/[;{)]\s*\/\/ /); if (at < 0 || /^\s*\/\//.test(l)) return; const rest = l.slice(at); if (/\b(await |assert\.|const |return |if \()/.test(rest) && /;\s*$/.test(rest)) bad.push(d + '/' + f + ':' + (i + 1)); }); }
  assert.ok(files >= 12, 'files read: ' + files); assert.deepEqual(bad, []);
});
