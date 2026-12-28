// Haircut module of the Peluqueria: the files (specs docs/specs/estudio-fatia-1.md, CA-19 and the file side of CA-1, and
// docs/specs/estudio-fatia-2.md, CA-14: the messy hair and the comb).
// Run: node --test peluqueria/teste/estudio-arquivos.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const game = path.resolve(__dirname, '..'), dir = path.join(game, 'estudio');
const read = f => fs.readFileSync(f, 'utf8');
const has = f => fs.existsSync(path.join(dir, f));
const PAINTINGS = ['client-girl-short', 'client-girl-blink', 'face-girl-oh', 'face-girl-smile', 'long-front', 'long-back', 'girl-hairline', 'client-boy', 'client-boy-blink', 'face-boy-oh', 'face-boy-smile', 'coily-front', 'long-messy', 'coily-messy'];
const CODE = ['index.html', 'studio.css', 'clients.js', 'hair.js', 'studio.js'];

test('CA-19: the module has its page, its code and every painting in WebP with a PNG copy', () => {
  for (const f of CODE) assert.ok(has(f), 'missing peluqueria/estudio/' + f);
  for (const p of PAINTINGS) for (const ext of ['.webp', '.png']) assert.ok(has(p + ext), 'missing painting ' + p + ext);
  assert.ok(!fs.existsSync(path.join(dir, 'teste')), 'tests of the module live in peluqueria/teste, not inside the module');
});

test('CA-19: the page has no script, style or handler written inside, and every text has the three languages', () => {
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'script written inside the page');
  assert.ok(!/\sstyle=|<style/.test(html), 'style written inside the page');
  assert.ok(!/\son[a-z]+=/.test(html), 'event handler written inside the page');
  let n = 0;
  for (const m of html.matchAll(/data-(?:t|label)="([^"]*)"/g)) { n++; const p = m[1].split('|'); assert.ok(p.length === 3 && p.every(s => s.trim()), 'text without the three languages: ' + m[1]); }
  assert.ok(n >= 6, 'the buttons of the page have no names');
  for (const id of ['draw', 'putaway', 'undo', 'done', 'more', 'next', 'retry']) assert.match(html, new RegExp('<button type="button" id="' + id + '"[^>]*data-label="[^"|]+\\|[^"|]+\\|[^"|]+"'), 'the button ' + id + ' has no name in the three languages');
  for (const s of ['../../recursos.js', '../../idioma.js', '../../navegacao.js', 'clients.js', 'hair.js', 'studio.js']) assert.ok(html.includes('src="' + s + '"'), 'the page does not load ' + s);
  assert.match(html, /<script src="\.\.\/\.\.\/recursos\.js"[^>]*data-app="kids"/);
  assert.match(html, /<link rel="stylesheet" href="studio\.css">/);
});

test('CA-19: every file of the module is in the list the device keeps, and the list names nothing that is missing', () => {
  const sw = read(path.join(game, 'sw.js')), list = (sw.match(/'estudio\/[^']+'/g) || []).map(s => s.slice(1, -1));
  const files = fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile()).map(f => 'estudio/' + f).sort();
  assert.deepEqual(list.slice().sort(), files, 'the list of sw.js and the folder are not the same');
  assert.ok(files.length >= CODE.length + PAINTINGS.length * 2);
});

test('CA-19: clients and tools are lists; the engine and the screen name no client', () => {
  const data = read(path.join(dir, 'clients.js'));
  const box = {}; new Function('window', data)(box);
  const D = box.StudioData;
  assert.ok(D && Array.isArray(D.clients) && Array.isArray(D.tools), 'clients.js does not give the lists');
  assert.ok(D.clients.length >= 2 && D.clients.length <= 12, 'between 2 and 12 clients');
  const ids = new Set();
  for (const c of D.clients) {
    assert.match(c.id, /^[a-z][a-z0-9-]*$/); assert.ok(!ids.has(c.id), 'client twice: ' + c.id); ids.add(c.id);
    assert.ok(['straight', 'coily'].includes(c.kind), c.id + ': kind of hair');
    assert.ok(Array.isArray(c.label) && c.label.length === 3 && c.label.every(s => s && s.trim()), c.id + ': name in the three languages');
    for (const k of ['body', 'blink', 'oh', 'smile', 'front']) assert.ok(c[k] && has(c[k] + '.webp') && has(c[k] + '.png'), c.id + ': painting ' + k);
    for (const k of ['back', 'under', 'messy']) if (c[k]) assert.ok(has(c[k] + '.webp') && has(c[k] + '.png'), c.id + ': painting ' + k);
    if (c.kind === 'coily') assert.ok(c.cx > 0 && c.cy > 0, c.id + ': the middle of the head');
  }
  assert.ok(D.clients.some(c => c.kind === 'straight') && D.clients.some(c => c.kind === 'coily'), 'straight and coily hair from the first slice');
  assert.deepEqual(D.tools.map(t => t.id), ['comb', 'scissors', 'tonic']);
  for (const t of D.tools) assert.ok(Array.isArray(t.label) && t.label.length === 3 && t.label.every(s => s && s.trim()), t.id + ': name in the three languages');
  for (const f of ['hair.js', 'studio.js']) {
    const text = read(path.join(dir, f));
    for (const c of D.clients) for (const k of ['body', 'blink', 'oh', 'smile', 'front', 'back', 'under', 'messy']) if (c[k]) assert.ok(!text.includes(c[k]), f + ' names the painting ' + c[k]);
    assert.ok(!/['"](girl|boy)['"]/.test(text), f + ' names a client');
  }
});

test('CA-14 of the second slice: every client arrives messy, and the comb is a tool of the list that says when it shows', () => {
  const box = {}; new Function('window', read(path.join(dir, 'clients.js')))(box);
  const D = box.StudioData;
  for (const c of D.clients) {
    assert.ok(c.messy, c.id + ': no messy hair painting');
    assert.ok(Array.isArray(c.comb) && c.comb.length === 2 && c.comb.every(v => v > 0 && v < 1400), c.id + ': where the little hand shows the comb');
  }
  const comb = D.tools.filter(t => t.id === 'comb')[0];
  assert.ok(comb, 'no comb in the list of tools');
  assert.deepEqual(comb.label, ['Pente', 'Comb', 'Peine']);
  assert.equal(comb.when, 'messy', 'the comb does not say it is for messy hair');
  for (const t of D.tools) if (t.id !== 'comb') assert.equal(t.when, undefined, t.id + ' shows with messy hair');
  const sw = read(path.join(game, 'sw.js'));
  for (const c of D.clients) for (const ext of ['.webp', '.png']) assert.ok(sw.includes("'estudio/" + c.messy + ext + "'"), 'sw.js does not keep ' + c.messy + ext);
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<symbol id="i-comb"/, 'no picture of the comb for the drawer');
  assert.match(html, /<canvas class="messy" width="1040" height="1400"><\/canvas>/, 'no canvas for the messy hair');
  assert.ok(!/['"]comb['"]/.test(read(path.join(dir, 'studio.js'))), 'studio.js names the comb: when it shows is said by the list');
});

test('CA-19: the module makes no sound, asks nothing from the network and keeps nothing on the device', () => {
  for (const f of ['clients.js', 'hair.js', 'studio.js']) {
    const text = read(path.join(dir, f));
    for (const word of ['Audio', 'speechSynthesis', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'sendBeacon', 'http://', 'https://'])
      assert.ok(!text.includes(word), f + ' uses ' + word);
  }
});

test('CA-1: the entry of the game has the way to the haircut, before the button of today, which stays as it was', () => {
  const html = read(path.join(game, 'index.html'));
  const entry = html.slice(html.indexOf('<section id="entrada"'), html.indexOf('<section id="inicio"'));
  const link = entry.match(/<a id="btCortar"[^>]*>/);
  assert.ok(link, 'no link to the haircut on the entry screen');
  assert.match(link[0], /href="estudio\/index\.html"/);
  assert.match(link[0], /data-t="[^"|]+\|[^"|]+\|[^"|]+"/);
  assert.ok(entry.indexOf('id="btCortar"') < entry.indexOf('id="btEntrar"'), 'the haircut comes first');
  assert.ok(entry.includes('<button id="btEntrar" class="grande entrar" type="button" data-t="🎵 Toque para começar a festa!|🎵 Tap to start the party!|🎵 ¡Toca para empezar la fiesta!"></button>'), 'the button of today changed');
});
