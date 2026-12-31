// Nana Neném, files (specs docs/specs/bebe-fatia-1.md, CA-41; bebe-fatia-2.md, CA-62, CA-65, CA-68, CA-71; bebe-prova-viva.md, CA-17).
// Run: node --test nana-nenem/teste/files.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..'), root = path.resolve(dir, '..');
const read = f => fs.readFileSync(f, 'utf8');
const PICTURES = ['baby', 'faces', 'iris', 'tint', 'mat', 'bare', 'bare-skin', 'wrap', 'lap', 'lap-skin', 'arms', 'arms-skin', 'nurse', 'nurse-skin', 'suckle', 'suckle-skin', 'shoulder', 'shoulder-skin', 'patches', 'patches-skin', 'blanket', 'cloth', 'used', 'wipe', 'diaper', 'bottle', 'crib', 'changer', 'changer-skin', 'room',
  // the baby of 7 months (spec docs/specs/bebe-fatia-5.md; each one is checked in age.test.js, CA-119)
  'baby7', 'faces7', 'faces7-skin', 'tint7', 'bare7', 'bare7-skin', 'lying7', 'lying7-skin', 'lap7', 'lap7-skin', 'arms7', 'arms7-skin', 'nurse7', 'nurse7-skin', 'suckle7', 'suckle7-skin', 'shoulder7', 'shoulder7-skin', 'patches7', 'patches7-skin'];

test('CA-41 and CA-62: a game of the shelf, with its pictures and everything the shelf asks for', () => {
  for (const f of ['index.html', 'baby.js', 'alive.js', 'scene.js', 'app.js', 'estilo.css', 'lists.js', 'day.js', 'keep.js', 'sw.js', 'versoes.json', 'manifest.webmanifest', 'CREDITOS.md', 'LEIA-ME.md', 'musicas/LICENCAS.md']) assert.ok(fs.existsSync(path.join(dir, f)), 'missing nana-nenem/' + f);
  for (const f of ['baby.js', 'alive.js', 'scene.js', 'app.js', 'estilo.css', 'lists.js', 'day.js', 'keep.js']) {
    const text = read(path.join(dir, f));
    for (const game of ['purpurina', 'glub-glub', 'peluqueria', 'meu-amiguinho']) assert.ok(!text.includes(game + '/'), f + ' uses a file of ' + game);
    if (f !== 'keep.js') assert.ok(!/localStorage|sessionStorage|indexedDB|https?:\/\/(?!www\.w3\.org)/.test(text), f + ' keeps something or calls outside');
  }
  for (const n of PICTURES) for (const ext of ['.webp', '.png']) {
    const f = path.join(dir, n + ext);
    assert.ok(fs.existsSync(f) && fs.statSync(f).size < 400000, n + ext + ' is missing or heavier than 400 kB');
  }
  const here = fs.readdirSync(dir).filter(f => /\.(webp|png)$/.test(f) && !/^icone-/.test(f)).map(f => f.replace(/\.\w+$/, '')); for (const n of here) assert.ok(PICTURES.includes(n), n + ' is not used');
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.ok(!/noindex/.test(html)); assert.match(html, /<title>Nana Neném — Bolinho de Chuva · SolverONE<\/title>/); assert.match(html, /data-recurso="nana-nenem"/); assert.match(html, /<section id="desligado" class="tela" hidden>/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html) && !/\sstyle=|<style/.test(html) && !/\son[a-z]+=/.test(html), 'script, style or handler written inside the page');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(dir, m[1])), m[1]);
  for (const m of html.matchAll(/data-(?:t|rotulo|name)="([^"]*)"/g)) assert.equal(m[1].split('|').length, 3, 'a text without the three languages: ' + m[1]);
  // the shelf
  const card = read(path.join(root, 'catalogo.js')).match(/\{ id: 'nana-nenem',[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\}/); assert.ok(card, 'no card on the shelf');
  assert.match(card[0], /nome: 'Nana Neném'/); assert.match(card[0], /url: '\/kids\/nana-nenem\/'/); assert.match(card[0], /instalar: true/); assert.match(card[0], /novo: '\d{4}-\d\d-\d\d'/);
  assert.ok(JSON.parse(read(path.join(root, 'recursos-do-app.json'))).recursos.some(r => r.id === 'nana-nenem' && r.pagina === 'nana-nenem/'), 'no switch');
});

test('the version is the same in the three places, and the device keeps every file the page needs', () => {
  const a = read(path.join(dir, 'app.js')).match(/APP_VERSION = '([\d.]+)', APP_DATA = '([^']+)'/), sw = read(path.join(dir, 'sw.js')), v = JSON.parse(read(path.join(dir, 'versoes.json'))).versoes[0];
  assert.equal(sw.match(/VERSAO = '([\d.]+)'/)[1], a[1]); assert.equal(v.versao, a[1]); assert.equal(v.data, a[2]); assert.ok(v.hora && v.pt.length && v.pt.length === v.en.length && v.pt.length === v.es.length);
  assert.match(sw, /BolinhoSW\(\{ prefixo: 'nana-nenem-'/);
  const list = JSON.parse(sw.match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const f of list) if (f !== './') assert.ok(fs.existsSync(path.join(dir, f)), 'listed and missing: ' + f);
  for (const f of fs.readdirSync(dir).filter(f => /\.(js|css|html|json|webp|webmanifest)$/.test(f) && f !== 'sw.js').concat(['icone-192.png', 'icone-512.png'])) assert.ok(list.includes(f), 'the device does not keep ' + f);
  assert.ok(!list.some(f => /\.mp3$/.test(f) || /^(?!icone-).*\.png$/.test(f)), 'a song or a PNG twin in the list');
  for (const m of read(path.join(dir, 'index.html')).matchAll(/<script src="(\.\.\/[^"]+)"/g)) assert.ok(list.includes(m[1]), 'the device does not keep ' + m[1]);
  const man = JSON.parse(read(path.join(dir, 'manifest.webmanifest'))); assert.equal(man.short_name, 'Nana Neném'); assert.equal(man.start_url, './'); assert.equal(man.icons.length, 2);
});

test('CA-65: the trial address leads here, and the babies kept there are still found', () => {
  const old = path.join(root, 'prova-bebe'); assert.deepEqual(fs.readdirSync(old).sort(), ['index.html', 'moved.js']);
  assert.match(read(path.join(old, 'moved.js')), /location\.replace\('\.\.\/nana-nenem\/' \+ location\.search \+ location\.hash\)/); assert.match(read(path.join(old, 'index.html')), /url=\.\.\/nana-nenem\//);
  assert.match(read(path.join(dir, 'keep.js')), /NAME = 'bolinho-baby-trial'/, 'another name loses the babies already kept');
});

test('CA-68 and CA-71: every song has its line, its credit and its time; the favourite is a small lullaby', () => {
  const app = read(path.join(dir, 'app.js')), songs = [...app.matchAll(/\{ a: (?:(RB|BG) \+ )?'([^']+\.mp3)', t: (?:'[^']*'|"[^"]*"), au: '[^']*', lic: '(CC0|CC BY 4\.0)', g: '(day|night)' \}/g)].map(m => ({ file: (m[1] === 'RB' ? 'rabiscolandia/musicas/' : m[1] === 'BG' ? 'baguncolandia/musicas/' : 'nana-nenem/') + m[2], lic: m[3], g: m[4] }));
  assert.ok(songs.length >= 10, 'only ' + songs.length + ' songs'); assert.ok(songs.filter(s => s.g === 'night').length >= 4); assert.ok(songs.filter(s => s.g === 'day').length >= 4);
  const cat = JSON.parse(read(path.join(root, 'musicas/catalogo.json'))).songs, credits = read(path.join(dir, 'CREDITOS.md')), origin = read(path.join(dir, 'musicas/LICENCAS.md'));
  for (const s of songs) { const c = cat.find(x => x.file === s.file); assert.ok(c, 'not in the catalog: ' + s.file); assert.ok(c.games.includes('nana-nenem')); assert.equal(c.license, s.lic); assert.ok(c.durationS >= 40 && c.loudnessLufs < -10); assert.ok(credits.includes(path.basename(s.file)), 'no credit for ' + s.file); if (s.g === 'night') assert.ok(c.loudnessLufs <= -21, s.file + ' is loud for a lullaby: ' + c.loudnessLufs); }
  for (const f of fs.readdirSync(path.join(dir, 'musicas')).filter(f => /\.mp3$/.test(f))) { assert.ok(songs.some(s => s.file === 'nana-nenem/musicas/' + f), 'a song nobody plays: ' + f); assert.ok(origin.includes('`' + f + '`'), 'no origin for ' + f); }
  const fav = require(path.join(root, 'trilha.js')).offline.FAVORITAS['nana-nenem'].replace(/^.*?\/kids\//, ''), mine = songs.find(s => s.file === fav); assert.ok(mine && mine.g === 'night', 'the favourite is not a lullaby of the game: ' + fav); assert.ok(fs.statSync(path.join(root, fav)).size < 1.3 * 1048576);
});

test('CA-79: real lullabies among the songs of the night, with the credit their licence asks for', () => {
  const app = read(path.join(dir, 'app.js')), credits = read(path.join(dir, 'CREDITOS.md')), origin = read(path.join(dir, 'musicas/LICENCAS.md'));
  for (const f of ['brahms-lullaby', 'schumann-distant-lands', 'clair-de-lune', 'ave-maria']) assert.match(app, new RegExp("\\{ a: 'musicas/" + f + "\\.mp3', t: [^}]*au: 'Gregor Quendel', lic: 'CC BY 4\\.0', g: 'night' \\}"), f + ' is not a song of the night by its author');
  assert.match(app, /t: 'Lullaby \(Brahms\)'/); assert.match(credits, /Gregor Quendel/); assert.match(credits, /creativecommons\.org\/licenses\/by\/4\.0/); assert.match(credits, /opengameart\.org\/content\/classical-music-box-collection/);
  assert.ok(!/Falta: abrir cada página/.test(origin), 'the licences were read on the pages: say so'); assert.match(origin, /lida na própria página/);
});

test('CA-67: the English is the one of the house (en-US), in the game, on its card and in its news', () => {
  const card = read(path.join(root, 'catalogo.js')).match(/\{ id: 'nana-nenem',[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\}/)[0], news = JSON.parse(read(path.join(dir, 'versoes.json'))).versoes.map(v => v.en.join(' ')).join(' ');
  for (const [name, text] of [['app.js', read(path.join(dir, 'app.js'))], ['index.html', read(path.join(dir, 'index.html'))], ['the card', card], ['versoes.json', news], ['manifest', read(path.join(dir, 'manifest.webmanifest'))]]) assert.ok(!/\b(nappy|nappies|mummy|colours?|cot)\b/i.test(text), name + ' has British words: ' + (text.match(/\b(nappy|nappies|mummy|colours?|cot)\b/i) || [])[0]);
});

test('CA-17: every expression melts into the still face, no seam', { timeout: 60000 }, async t => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch(); t.after(() => browser.close()); const pg = await browser.newPage();
  const url = n => 'data:image/png;base64,' + fs.readFileSync(path.join(dir, n + '.png')).toString('base64');
  await pg.addScriptTag({ path: path.join(dir, 'baby.js') });
  const worst = await pg.evaluate(async ([baby, faces]) => {
    const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
    const px = async (src) => { const i = await load(src), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
    const A = await px(baby), F = await px(faces), M = window.BabyArt.MAP, out = {};
    for (const name of ['blink', 'smile', 'laugh', 'open', 'yawn']) {
      const [c, r] = M.cells[name], [w, h] = M.cell, x0 = Math.round(M.cellAt[0]), y0 = Math.round(M.cellAt[1]); let sum = 0, n = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const f = ((r * h + y) * F.width + c * w + x) * 4, a = F.data[f + 3];
        if (a < 90 || a > 165) continue;                       // the soft border: half this picture, half the still face
        const b = ((y0 + y) * A.width + x0 + x) * 4;
        if (A.data[b + 3] < 250) continue;
        sum += (Math.abs(F.data[f] - A.data[b]) + Math.abs(F.data[f + 1] - A.data[b + 1]) + Math.abs(F.data[f + 2] - A.data[b + 2])) / 3; n++;
      }
      out[name] = [n, sum / n];
    }
    return out;
  }, [url('baby'), url('faces')]);
  for (const [name, [n, mean]] of Object.entries(worst)) { assert.ok(n > 200, name + ' has no soft border (' + n + ')'); assert.ok(mean < 14, name + ' shows its border: ' + mean.toFixed(1) + ' of 255 away from the face'); }
});

// a second function with a name the file already has takes the place of the first without a word: it stopped the game once (a helper
// named like the drawing loop). Functions that begin a line, at the same depth of the same file
test('no function is declared twice in a file of the game', () => {
  for (const f of ['baby.js', 'alive.js', 'scene.js', 'app.js', 'lists.js', 'day.js', 'keep.js']) {
    const seen = new Map();
    read(path.join(dir, f)).split('\n').forEach((line, i) => { const m = /^(\s*)(?:async )?function (\w+)\s*\(/.exec(line); if (!m) return; const key = m[1].length + ':' + m[2];
      assert.ok(!seen.has(key), f + ': function ' + m[2] + ' is declared at lines ' + seen.get(key) + ' and ' + (i + 1)); seen.set(key, i + 1); });
  }
});

// a `//` comment in the middle of a line comments out the statements after it: it hid the sun bar once, and broke the game three
// times before. After a comment that follows code, nothing that looks like code may come on the same line
test('no comment in the middle of a line swallows the code after it', () => {
  for (const f of ['baby.js', 'alive.js', 'scene.js', 'app.js', 'lists.js', 'day.js', 'keep.js', 'sw.js']) read(path.join(dir, f)).split('\n').forEach((line, i) => {
    // strings and regular expressions out of the way, roughly: what is between quotes
    const bare = line.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''"), at = bare.search(/[;{})]\s*\/\/ /); if (at < 0) return;
    const tail = bare.slice(bare.indexOf('//', at) + 2);
    // what only code has: a call that ends in `;`, something put into a property, `$(`, `var x =`, `if (`
    assert.ok(!/\$\(|\w\.\w+\s*=[^=]|\w\([^()]*\)\s*;|\bvar \w+\s*=|\bif \(/.test(tail), f + ':' + (i + 1) + ': code after a comment in the same line: ' + tail.trim().slice(0, 90));
  });
});
