// What the host app carries inside (spec docs/specs/modo-servidor.md, RN-2, RN-3, RN-6, CA-1). No browser.
// From the repository root: node --test modo-servidor/teste/bundle.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const root = path.join(__dirname, '../..');
const { bundle, gameFiles } = require('../bundle.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'host-bundle-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

// a stand-in of the 3D engine, so that the test does not depend on a copy of the other repository
const pixel = path.join(tmp, 'motor-pixel'), out = path.join(tmp, 'www');
const w = {}; new Function('window', 'document', fs.readFileSync(path.join(root, 'catalogo.js'), 'utf8'))(w, { querySelectorAll: () => [] });
const GAMES = w.BolinhoCatalogo.jogos;
let made;
test.before(() => {
  for (const g of Object.values(gameFiles(root))) for (const u of g) if (u.startsWith('/motor-pixel/')) { const f = path.join(pixel, u.slice(13)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '// engine'); }
  made = bundle({ root, pixel, out });
});
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

test('CA-1 every file each game keeps to play offline is in the package, equal to the one of the site', () => {
  const games = gameFiles(root), names = Object.keys(games);
  assert.ok(names.length >= 23, 'games found: ' + names.length); assert.ok(names.includes('batalha-naval'));
  for (const g of names) for (const u of games[g]) {
    const f = path.join(out, u.endsWith('/') ? u + 'index.html' : u); assert.ok(fs.existsSync(f), g + ' needs ' + u);
    if (u.startsWith('/kids/') && u !== '/kids/') assert.ok(fs.readFileSync(f).equals(fs.readFileSync(path.join(root, u.slice(6), u.endsWith('/') ? 'index.html' : ''))), u + ' is not the file of the site');
  }
  // the page of the shelf gets one style more, and nothing else
  assert.strictEqual(fs.readFileSync(path.join(out, 'kids/index.html'), 'utf8').replace(/<style id="host">[^<]*<\/style>/, ''), fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
  assert.ok(fs.existsSync(path.join(out, 'kids/index.html')) && fs.existsSync(path.join(out, 'kids/estante.css')), 'the shelf is there');
});

test('CA-1 nothing from outside the lists: no tests, documents, tools or keepers', () => {
  const allowed = new Set(['/solverone-dados/recursos/kids.json', '/solverone-dados/recursos/global.json']);
  for (const l of [...Object.values(gameFiles(root)), made.shelf]) for (const u of l) allowed.add(u.endsWith('/') ? u + 'index.html' : u);
  const extra = walk(out).map((f) => '/' + path.relative(out, f).split(path.sep).join('/')).filter((u) => !allowed.has(u));
  assert.deepStrictEqual(extra, []);
  assert.ok(![...allowed].some((u) => /\/(teste|docs|ferramentas|\.git)\/|\.md$|\/sw\.js$/.test(u)), 'a list holds something that is not of a game');
});

test('CA-1 the list of the package names every file with its size', () => {
  const listed = Object.fromEntries(made.files.map((f) => [f.url, f.size]));
  for (const f of walk(out)) assert.strictEqual(listed['/' + path.relative(out, f).split(path.sep).join('/')], fs.statSync(f).size, f);
  assert.strictEqual(made.files.length, walk(out).length);
  assert.ok(made.files.reduce((t, f) => t + f.size, 0) < 80e6, 'the package is over 80 MB');
});

test('CA-1 the switches put out the games that need the internet, the camera or another address, and only them', () => {
  const sw = JSON.parse(fs.readFileSync(path.join(out, 'solverone-dados/recursos/kids.json'), 'utf8')).recursos;
  const off = Object.keys(sw).filter((k) => sw[k].ligado === false).sort();
  const want = GAMES.filter((j) => j.url.startsWith('/kids/') && (j.soOnline || j.id === 'baguncolandia')).map((j) => j.id).sort();
  assert.ok(want.includes('slide') && !want.includes('batalha-naval'), 'the rule of the test: ' + want);
  assert.deepStrictEqual(off, want);
  // no switch reaches a card of another address (catalogo.js): the page hides it
  const style = /<style id="host">([^<]*)</.exec(fs.readFileSync(path.join(out, 'kids/index.html'), 'utf8'))[1], away = GAMES.filter((j) => !j.url.startsWith('/kids/')).map((j) => j.id);
  assert.ok(away.includes('contador-de-historias')); assert.deepStrictEqual([...style.matchAll(/data-jogo="([^"]+)"/g)].map((m) => m[1]).sort(), away.sort());
});
