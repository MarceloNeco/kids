// Slide lives in kids (spec docs/specs/slide-no-kids.md). No browser: the game's own battery is slide/teste/.
// Run from the repository root: node --test teste/slide-home.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex');
const walk = (dir, out = []) => { for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) { const rel = dir + '/' + e.name; if (e.isDirectory()) walk(rel, out); else out.push(rel); } return out; };

test('CA-1: slide/ holds the game, version 0.13.0 or later, and nothing in it points to the lab', () => {
  for (const f of ['index.html', 'tv.html', 'jogo.js', 'cena.js', 'regras.js', 'leitura.js', 'som.js', 'canal.js', 'temas.js', 'trilha.js', 'sons/sons.json', 'bicicleta/modelos.bin', 'README.md']) assert.ok(fs.existsSync(path.join(root, 'slide', f)), 'missing slide/' + f);
  const v = /const VERSAO = '(\d+)\.(\d+)\.(\d+)'/.exec(read('slide/leitura.js')); assert.ok(v && (+v[1] > 0 || +v[2] >= 13), 'version ' + (v && v[0]));
  const lab = /FeatureTesting|\/camtv-|\/motor-audio\/|\.\.\/\.\.\/kids\//, bad = walk('slide').filter((f) => /\.(js|mjs|html|json|css|py|sh)$/.test(f) && f !== 'slide/teste/leitura.test.js' && lab.test(read(f)));   // that test quotes the lab paths to compare the body reading with the lab's
  assert.deepEqual(bad, [], 'lab paths still used in: ' + bad.join(', '));
  assert.match(read('slide/index.html'), /solverone\.com\.br\/kids\/slide/, 'the TV screen tells the new address');
  assert.match(read('slide/tv.html'), /url=\.\/\?tv/);
});

test('CA-2: the copies brought along are identical to their masters, with the licence beside them', () => {
  const COPIES = {
    'slide/libs/motor-audio-efeitos.js': '8f96a3fe63ca10c37e8d5a0d57faf5f78b6062cff1e83adb8f9ba8f6219704dd',
    'slide/libs/mediapipe-1.5.0/vision_bundle.mjs': '841243fae6e875aabc14ee1578edb8ca3eb718aaa2914685dedb9ad198a5e43e',
    'slide/libs/mediapipe-1.5.0/wasm/vision_wasm_internal.js': '67b4ad679449712b3711f2979a580f893980e05e6ccec74c89149094387ed8b4',
    'slide/libs/mediapipe-1.5.0/wasm/vision_wasm_internal.wasm': '19a52123f13011bc106556d5c40f5deda922e01220ebb9acca9b2c7292bd0122',
    'slide/libs/pose_landmarker_full.task': '5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1'
  };
  for (const [f, h] of Object.entries(COPIES)) { assert.ok(fs.existsSync(path.join(root, f)), 'missing ' + f); assert.equal(sha(f), h, f + ' is not the master copy'); }
  for (const f of ['slide/libs/mediapipe-1.5.0/LICENSE', 'slide/libs/mediapipe-1.5.0/NOTICE']) assert.ok(fs.existsSync(path.join(root, f)), 'missing ' + f);
  assert.equal(sha('slide/libs/motor-audio-efeitos.js'), sha('peluqueria/estudio/motor-audio-efeitos.js'), 'the two copies of the effects piece are the same master version');
  // every path of the camera library and of the two models, file by file, leads to a file that exists
  let seen = 0;
  for (const f of ['leitura.js', 'modos.js']) for (const m of read('slide/' + f).matchAll(/'([^']*(?:mediapipe|\.task)[^']*)'/g)) { seen++; assert.ok(fs.existsSync(path.join(root, 'slide', m[1])), 'slide/' + f + ' asks for ' + m[1] + ', which is not there'); }
  assert.ok(seen >= 5, 'the measure saw the paths: ' + seen);
  assert.match(read('slide/index.html'), /<script src="libs\/motor-audio-efeitos\.js"><\/script>/);
  assert.match(read('slide/index.html'), /<body data-recurso="slide">/);   // RN-10: the whole page obeys the switch, on the TV too
});

test('CA-3: the shelf card opens the game in kids and no longer calls it a test version', () => {
  const all = read('catalogo.js'), from = all.indexOf("id: 'slide'"), card = all.slice(from, all.indexOf('{ id:', from + 10));
  assert.ok(from > 0); assert.match(card, /url: '\/kids\/slide\/'/); assert.doesNotMatch(card, /FeatureTesting/);
  assert.doesNotMatch(card, /vers[aã]o de teste|test version|versi[oó]n de prueba/i); assert.match(card, /soOnline: true/); assert.match(card, /param: '\?tv'/);
});

test('CA-4: the music catalog knows the two songs of the game and that the game plays the shared ones', () => {
  const cat = JSON.parse(read('musicas/catalogo.json')).songs, own = cat.filter((s) => s.file.startsWith('slide/musicas/'));
  assert.deepEqual(own.map((s) => s.file).sort(), ['slide/musicas/avalanche.mp3', 'slide/musicas/ladeira-abaixo.mp3']);
  for (const s of own) { assert.deepEqual(s.games, ['slide']); assert.equal(s.use, 'one-game'); assert.equal(s.license, 'own work'); }
  const played = [...read('slide/musicas.js').matchAll(/m\('([^']+\.mp3)'/g)].map((m) => m[1].includes('/') ? m[1] : 'slide/musicas/' + m[1]); assert.equal(played.length, 13);
  for (const f of played) assert.ok(cat.find((s) => s.file === f).games.includes('slide'), f + ' does not say the game plays it');
});

test('CA-5: no AI company or model name in the page, the code or the tests of the game', () => {
  const files = walk('slide').filter((f) => /\.(js|html)$/.test(f) && !f.startsWith('slide/libs/')); assert.ok(files.length > 60, files.length + ' files');
  const bad = files.filter((f) => /\b(claude|anthropic|openai|chatgpt|gemini|elevenlabs|higgsfield)\b/i.test(read(f))); assert.deepEqual(bad, []);
});

test('CA-12: the page does not call itself a prototype any more', () => {
  assert.doesNotMatch(read('slide/index.html'), /prot[oó]tipo|vers[aã]o de teste/i); assert.match(read('slide/index.html'), /<title>Slide<\/title>/); assert.match(read('slide/index.html'), /Versão <span id="versao">/);
});

test('CA-6: every test of the game that opens a browser stays out of the quick run', () => {
  const { usesBrowser } = require('../ferramentas/testar.js');
  const files = fs.readdirSync(path.join(root, 'slide/teste')).filter((f) => f.endsWith('.test.js')); assert.ok(files.length >= 39, files.length + ' test files');
  const opens = (f, seen = new Set()) => { if (seen.has(f) || !fs.existsSync(f)) return false; seen.add(f); const t = fs.readFileSync(f, 'utf8'); if (/playwright|chromium/.test(t)) return true; return [...t.matchAll(/from\s+'(\.\/[^']+)'/g)].some((m) => opens(path.join(path.dirname(f), m[1]), seen)); };
  let browser = 0;
  for (const f of files) { const full = path.join(root, 'slide/teste', f); assert.equal(usesBrowser(full), opens(full), f); if (opens(full)) browser++; }
  assert.ok(browser >= 30, 'the measure saw the browser tests: ' + browser);
});
