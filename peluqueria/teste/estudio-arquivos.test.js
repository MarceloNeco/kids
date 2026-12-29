// Haircut module of the Peluqueria: the files (specs docs/specs/estudio-fatia-1.md, CA-19 and the file side of CA-1, and
// docs/specs/estudio-fatia-2.md, CA-14: the messy hair and the comb; docs/specs/estudio-fatia-3.md, CA-1 and CA-2: the sound
// piece and the sounds, copied as they are from the audio engine, and the clipper).
// Run: node --test peluqueria/teste/estudio-arquivos.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const game = path.resolve(__dirname, '..'), dir = path.join(game, 'estudio');
const read = f => fs.readFileSync(f, 'utf8');
const has = f => fs.existsSync(path.join(dir, f));
const PAINTINGS = ['client-girl-short', 'client-girl-blink', 'face-girl-oh', 'face-girl-smile', 'long-front', 'long-back', 'girl-hairline', 'client-boy', 'client-boy-blink', 'face-boy-oh', 'face-boy-smile', 'coily-front', 'long-messy', 'coily-messy', 'basin-girl', 'basin-girl-hair', 'basin-boy', 'basin-boy-hair', 'braids', 'braids-spare', 'girl-scalp'];
const CODE = ['index.html', 'studio.css', 'clients.js', 'hair.js', 'studio.js', 'wash.js', 'looks.js'];
// the sound piece and the sounds: copies of motor-audio (motor-audio-efeitos.js and sons/peluqueria/), never changed here.
// A new version of the master is copied whole and these fingerprints (sha256) change with it
const COPIES = {
  'motor-audio-efeitos.js': '8f96a3fe63ca10c37e8d5a0d57faf5f78b6062cff1e83adb8f9ba8f6219704dd',
  'sons/sons.json': 'c2a2ae898bf4c537ec833bee116409f9f0ef596139dd6d67c44e795b035efd19',
  'sons/clipper-loop.wav': 'c3886e99721e8e0d4994a3413d4741903dce20219e373334ab138bc14c4e20ad',
  'sons/comb-brush-loop.wav': 'a18bc57bda9f116e350e9973205105abdb7d314dc4f17c7d444b3a1ed63f2347',
  'sons/cream-plop.wav': '50c031fcdf4b96a55b592ef6d86e0a32bf71c0ba60bf069aa433004502f042fa',
  'sons/dryer-loop.wav': 'c74a464d88773b6e88f487247a7e6e66f59f90fe214096ac2f6642ecc57f85e5',
  'sons/flat-iron-loop.wav': '197a8eee5f5a3803045b9de6bc5bb800513b36f2ceb6551ca7d0c9dcbf9abd71',
  'sons/hair-fall.wav': '57d6ef0f8d01bfa60fe7947eafad9b623ad67fc1c338b17f20d84fccc660b2ba',
  'sons/razor.wav': 'ec62fe2525ec0c246af6c023d8017c7e760086e973b979e0ef0cfaffcfbfcce1',
  'sons/scissors-1.wav': 'c85fd518f9853ad488e360f053568e817621144a3c61daa29c3da9f594e68ab2',
  'sons/scissors-2.wav': 'bef9ed8c18fa4f884209bbf2a77bf128564050b718f2e7d31187e517bde72002',
  'sons/scissors-3.wav': 'e9b609f468fd2a5238da3988d771f5754d24f8d6ece3877e448dfdc9f2093aa1',
  'sons/thinning-scissors.wav': 'fe070dd3df2579a8296d1ffc9315f9fbb71858db6b4a30fe718753526bbafb1a',
  'sons/undo-whoosh.wav': '2da856b5d22bf12db25173ede9b0320f42a0f2ae78fd4d6021fcd6d37b161061',
  'sons/water-spray.wav': '5615ea96796fe367b85137af029ef41669b7ef7dff0ff0f344fdb32f04d1dfc7',
  'sons/celebration.mp3': '113989725e8f39f2f8c0eb6e9314923f8fdcbb67b357b0f656a96f7897a9ddcf',
  'sons/finished-tune.mp3': 'ce9c08e3be1108cb9aaf46ab0cae6ea90fea321ef75e82fbdf258f2bdbe4dc6d',
  'sons/grow-tonic.mp3': 'ffd3497c8aeab31febcb6f7a2c0fee4b9a2cc3652950040a4d66894a552810eb'
};
const sha = f => require('crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
// every file of the module, in its folders too
const walk = (d, pre) => fs.readdirSync(d).flatMap(f => fs.statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f), pre + f + '/') : [pre + f]);
const lists = () => { const box = {}; new Function('window', read(path.join(dir, 'clients.js')))(box); return box.StudioData; };

test('CA-19: the module has its page, its code and every painting in WebP with a PNG copy', () => {
  for (const f of CODE) assert.ok(has(f), 'missing peluqueria/estudio/' + f);
  for (const p of PAINTINGS) for (const ext of ['.webp', '.png']) assert.ok(has(p + ext), 'missing painting ' + p + ext);
  assert.ok(!fs.existsSync(path.join(dir, 'teste')), 'tests of the module live in peluqueria/teste, not inside the module');
});

test('CA-19: the page has no script, style or handler written inside, and every text has the three languages', () => {
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'script written inside the page');
  assert.ok(!/\sstyle=|<style/.test(html), 'style written inside the page');
  assert.ok(!/\son[a-z]+=/.test(html), 'event handler written inside the page');
  let n = 0;
  for (const m of html.matchAll(/data-(?:t|label)="([^"]*)"/g)) { n++; const p = m[1].split('|'); assert.ok(p.length === 3 && p.every(s => s.trim()), 'text without the three languages: ' + m[1]); }
  assert.ok(n >= 6, 'the buttons of the page have no names');
  for (const id of ['draw', 'putaway', 'undo', 'done', 'more', 'next', 'retry', 'sound']) assert.match(html, new RegExp('<button type="button" id="' + id + '"[^>]*data-label="[^"|]+\\|[^"|]+\\|[^"|]+"'), 'the button ' + id + ' has no name in the three languages');
  for (const s of ['../../recursos.js', '../../idioma.js', '../../navegacao.js', 'motor-audio-efeitos.js', '../../trilha.js', 'clients.js', 'looks.js', 'hair.js', 'wash.js', 'studio.js']) assert.ok(html.includes('src="' + s + '"'), 'the page does not load ' + s);
  assert.match(html, /<script src="\.\.\/\.\.\/recursos\.js"[^>]*data-app="kids"/);
  assert.match(html, /<link rel="stylesheet" href="studio\.css">/);
});

test('CA-19: every file of the module is in the list the device keeps, and the list names nothing that is missing', () => {
  const sw = read(path.join(game, 'sw.js')), list = (sw.match(/'estudio\/[^']+'/g) || []).map(s => s.slice(1, -1));
  const files = walk(dir, 'estudio/').sort();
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
  assert.deepEqual(D.tools.map(t => t.id), ['comb', 'scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid']);
  for (const t of D.tools) assert.ok(Array.isArray(t.label) && t.label.length === 3 && t.label.every(s => s && s.trim()), t.id + ': name in the three languages');
  for (const f of ['hair.js', 'studio.js', 'wash.js']) {
    const text = read(path.join(dir, f));
    for (const c of D.clients) for (const k of ['body', 'blink', 'oh', 'smile', 'front', 'back', 'under', 'messy', 'basin', 'basinHair']) if (c[k]) assert.ok(!text.includes(c[k]), f + ' names the painting ' + c[k]);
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
  // the tools that cut wait for tidy hair; the water and the dryer are in both drawers (fourth slice, RN-1)
  for (const t of D.tools) if (t.id !== 'comb') assert.equal(t.when, t.id === 'spray' || t.id === 'dryer' ? 'both' : undefined, t.id + ' shows with messy hair');
  const sw = read(path.join(game, 'sw.js'));
  for (const c of D.clients) for (const ext of ['.webp', '.png']) assert.ok(sw.includes("'estudio/" + c.messy + ext + "'"), 'sw.js does not keep ' + c.messy + ext);
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<symbol id="i-comb"/, 'no picture of the comb for the drawer');
  assert.match(html, /<canvas class="messy" width="1040" height="1400"><\/canvas>/, 'no canvas for the messy hair');
  assert.ok(!/['"]comb['"]/.test(read(path.join(dir, 'studio.js'))), 'studio.js names the comb: when it shows is said by the list');
});

test('CA-19, as the third slice left it (RN-10): the code of the module has no audio of its own, asks nothing from the network and keeps nothing on the device; sound is the sound piece', () => {
  for (const f of ['clients.js', 'hair.js', 'studio.js', 'wash.js']) {
    const text = read(path.join(dir, f));
    for (const word of ['new Audio', 'AudioContext', '<audio', 'createBufferSource', 'decodeAudioData', 'speechSynthesis', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'sendBeacon', 'http://', 'https://'])
      assert.ok(!text.includes(word), f + ' uses ' + word);
  }
});

test('CA-1 of the third slice: the sound piece and the sounds are the copies of the audio engine, byte by byte, kept on the device, and the page loads the piece before the screens', () => {
  for (const f of Object.keys(COPIES)) {
    assert.ok(has(f), 'missing peluqueria/estudio/' + f);
    assert.equal(sha(path.join(dir, f)), COPIES[f], f + ' is not the copy of the audio engine: it is never changed here');
  }
  assert.deepEqual(walk(path.join(dir, 'sons'), 'sons/').sort(), Object.keys(COPIES).filter(f => f.startsWith('sons/')).sort(), 'the folder of sounds has something else');
  const sw = read(path.join(game, 'sw.js'));
  for (const f of Object.keys(COPIES)) assert.ok(sw.includes("'estudio/" + f + "'"), 'sw.js does not keep ' + f);
  const html = read(path.join(dir, 'index.html'));
  assert.ok(html.indexOf('src="motor-audio-efeitos.js"') > 0 && html.indexOf('src="motor-audio-efeitos.js"') < html.indexOf('src="studio.js"'), 'the piece is not loaded before studio.js');
  const text = read(path.join(dir, 'studio.js'));
  assert.ok(/window\.MotorAudioEfeitos\b/.test(text) && /\.criar\(/.test(text), 'studio.js does not use the sound piece');
  assert.ok(text.includes("base: 'sons/'"), 'the sounds are not read from the folder sons/');
});

test('CA-2 of the third slice: comb, scissors, clipper and tonic, each with its name; every sound the lists name is a sound of the folder, of the right kind; the screen names no tool', () => {
  const D = lists(), S = JSON.parse(read(path.join(dir, 'sons', 'sons.json'))).sons;
  assert.deepEqual(D.tools.map(t => t.id), ['comb', 'scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid']);
  const clipper = D.tools[2];
  assert.deepEqual(clipper.label, ['Máquina de cortar', 'Hair clipper', 'Maquinilla de cortar el pelo']);
  assert.equal(clipper.when, undefined, 'the clipper shows with messy hair');
  const used = [], rubs = [];
  for (const t of D.tools) {
    for (const k of ['sound', 'rub', 'hum']) if (t[k]) {
      assert.ok(S[t[k]], t.id + ': the sound ' + t[k] + ' is not in sons.json');
      assert.equal(!!S[t[k]].laco, k !== 'sound', t.id + ': ' + t[k] + ' is ' + (S[t[k]].laco ? '' : 'not ') + 'a sound that goes on');
      (k === 'rub' ? rubs : used).push(t[k]);
    }
    assert.ok(t.sound || t.rub || t.hum, t.id + ' has no sound');
  }
  // the sound of a hand or a comb that rubs the hair may serve more than one tool that rubs it (eighth slice, RN-13:
  // the braid has no sound of its own yet); every other sound is of one thing only
  for (const r of rubs) assert.ok(!used.includes(r), 'a rubbing sound is also the sound of another thing: ' + r);
  used.push(...new Set(rubs));
  assert.ok(D.sounds && typeof D.sounds === 'object', 'clients.js does not say the sounds of the screen');
  for (const k of ['fall', 'undo', 'tidy', 'done']) { assert.ok(S[D.sounds[k]] && !S[D.sounds[k]].laco, 'the sound of ' + k + ': ' + D.sounds[k]); used.push(D.sounds[k]); }
  assert.equal(new Set(used).size, used.length, 'one sound for two things: ' + used.join());
  for (const f of S[clipper.hum].arquivos.concat(...used.map(id => S[id].arquivos))) assert.ok(has('sons/' + f), 'missing sound file ' + f);
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<symbol id="i-clipper"/, 'no picture of the clipper for the drawer');
  assert.match(html, /<svg class="fig clipper"/, 'no picture of the clipper for the finger');
  const text = read(path.join(dir, 'studio.js'));
  assert.ok(!/['"](comb|scissors|clipper|tonic)['"]/.test(text), 'studio.js names a tool: what each one does and how it sounds is said by the list');
  for (const id of Object.keys(S)) if (!html.includes('id="' + id + '"')) assert.ok(!new RegExp("['\"]" + id + "['\"]").test(text), 'studio.js names the sound ' + id);   // a button may have the name of a sound
  assert.match(html, /<a id="entry" href="\.\.\/index\.html"[^>]*data-label="[^"|]+\|[^"|]+\|[^"|]+"/, 'no way back to the entry of the game, with a name in the three languages');
});

test('CA-1: the entry of the game has the way to the haircut, before the button of today, which stays as it was', () => {
  const html = read(path.join(game, 'index.html'));
  const entry = html.slice(html.indexOf('<section id="entrada"'), html.indexOf('<section id="inicio"'));
  const link = entry.match(/<a id="btCortar"[^>]*>/);
  assert.ok(link, 'no link to the haircut on the entry screen');
  assert.match(link[0], /href="estudio\/index\.html"/);
  assert.match(link[0], /data-t="[^"|]+\|[^"|]+\|[^"|]+"/);
  assert.ok(entry.indexOf('id="btCortar"') < entry.indexOf('id="btEntrar"'), 'the haircut comes first');
  assert.ok(entry.includes('<button id="btEntrar" class="grande entrar" type="button" data-t="🎩 Provar perucas|🎩 Try on wigs|🎩 Probar pelucas"></button>'), 'the button of today changed');
});

test('RN-12 of the seventh slice: the basin is said by the lists; the engine of the wash and the screen name no tool of it', () => {
  const D = lists();
  assert.ok(D.wash && Array.isArray(D.wash.tools) && D.wash.tools.length >= 2, 'clients.js does not give the tools of the basin');
  for (const t of D.wash.tools) {
    assert.match(t.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(Array.isArray(t.label) && t.label.length === 3 && t.label.every(s => s && s.trim()), t.id + ': name in the three languages');
    assert.ok(t.water || t.foam, t.id + ': neither water nor foam');
    assert.ok(t.sound, t.id + ': no sound');
    for (const f of ['wash.js', 'studio.js']) assert.ok(!new RegExp("['\"]" + t.id + "['\"]").test(read(path.join(dir, f))), f + ' names the tool ' + t.id);
    assert.match(read(path.join(dir, 'index.html')), new RegExp('<symbol id="i-' + t.id + '"'), 'no picture of ' + t.id + ' for its button');
  }
  assert.ok(D.wash.tools.some(t => t.water && t.reach > 0) && D.wash.tools.some(t => t.foam), 'the basin needs water that hits above the finger and foam');
  const sw = read(path.join(game, 'sw.js'));
  for (const c of D.clients) {
    assert.ok(!!c.basin === !!c.basinHair, c.id + ': the basin needs both paintings');
    for (const k of ['basin', 'basinHair']) if (c[k]) for (const ext of ['.webp', '.png']) { assert.ok(has(c[k] + ext), c.id + ': painting ' + c[k] + ext); assert.ok(sw.includes("'estudio/" + c[k] + ext + "'"), 'sw.js does not keep ' + c[k] + ext); }
  }
  assert.ok(D.clients.some(c => c.basin), 'no client can go to the basin');
});

test('CA-17 of the eighth slice: the braid is said by the lists; its painting is kept on the device and the screen names no tool', () => {
  const D = lists(), sw = read(path.join(game, 'sw.js'));
  const tool = D.tools.filter(t => t.needs);
  assert.equal(tool.length, 1, 'one tool asks for a painting of the client: the braid');
  const b = tool[0];
  assert.ok(Array.isArray(b.label) && b.label.length === 3 && b.label.every(s => s && s.trim()), b.id + ': name in the three languages');
  assert.ok(b.plaited && b.hand, b.id + ': it stays in the drawer with braids in the hair, and the little hand has its place');
  assert.match(read(path.join(dir, 'index.html')), new RegExp('<symbol id="i-' + b.id + '"'), 'no picture of ' + b.id + ' for its button');
  assert.ok(!new RegExp("['\"]" + b.id + "['\"]").test(read(path.join(dir, 'studio.js'))), 'studio.js names the tool ' + b.id);
  const withBraid = D.clients.filter(c => c[b.needs]);
  assert.ok(withBraid.length >= 1, 'no client has the painting of the braid');
  for (const c of withBraid) {
    assert.ok(Array.isArray(c[b.hand]) && c[b.hand].length === 2, c.id + ': where the little hand shows the braid');
    for (const ext of ['.webp', '.png']) { assert.ok(has(c[b.needs] + ext), c.id + ': painting ' + c[b.needs] + ext); assert.ok(sw.includes("'estudio/" + c[b.needs] + ext + "'"), 'sw.js does not keep ' + c[b.needs] + ext); }
    for (const f of ['hair.js', 'studio.js']) assert.ok(!new RegExp("['\"]" + c[b.needs] + "['\"]").test(read(path.join(dir, f))), f + ' names the painting ' + c[b.needs]);
  }
  // CA-65: what takes no dye in the painting of the braid, and the very short hair under it, are paintings of the line too
  for (const c of withBraid) for (const key of ['spare', 'scalp']) {
    assert.ok(c[key], c.id + ': no ' + key + ' in its line');
    for (const ext of ['.webp', '.png']) { assert.ok(has(c[key] + ext), c.id + ': painting ' + c[key] + ext); assert.ok(sw.includes("'estudio/" + c[key] + ext + "'"), 'sw.js does not keep ' + c[key] + ext); }
    for (const f of ['hair.js', 'studio.js']) assert.ok(!read(path.join(dir, f)).includes(c[key]), f + ' names the painting ' + c[key]);
  }
  // what the engine keeps of a client is under names of its own: a name of the client's line written over would lose
  // what the line says (the place of the little hand was lost this way)
  const names = new Set(); for (const c of D.clients) for (const k of Object.keys(c)) names.add(k);
  for (const f of ['hair.js', 'wash.js', 'studio.js']) {
    const over = []; read(path.join(dir, f)).replace(/\b(?:c|cur|w|o)\.([a-zA-Z]+)\s*=(?!=)/g, (m, k) => { if (names.has(k)) over.push(k); return m; });
    assert.deepEqual(over, [], f + ' writes over what the line of a client says');
  }
  const drawer = D.tools.filter(t => t.plaited).map(t => t.id);
  assert.deepEqual(drawer, ['comb', 'spray', 'dryer', b.id], 'the tools that stay with braids in the hair');
});

test('RN-8 of the ninth slice: where the water runs to is said by the line of the client, and how much of it runs by the line of the tool', () => {
  const D = lists();
  for (const c of D.clients.filter(c => c.basin)) assert.ok(Array.isArray(c.drain) && c.drain.length === 2 && c.drain[0] > 0 && c.drain[0] < 768 && c.drain[1] > 0 && c.drain[1] < 1024, c.id + ': the line of a client with a basin says where its drain is, on the sheet of the basin');
  const water = D.wash.tools.filter(t => t.water);
  assert.ok(water.some(t => t.flow > 0 && t.flow <= 1), 'no water of the basin says how much of it runs through the hair (flow, 0 to 1)');
  assert.ok(!/drain\s*[:=]\s*\[/.test(read(path.join(dir, 'wash.js'))), 'wash.js says where a drain is');
});

// the names a file of the module declares at its top (inside the function that wraps it): `var` and `function`.
// Comments and strings are left out; what is inside brackets of any kind is not the top
const tops = f => {
  const src = read(path.join(dir, f)), names = [];
  let s = '', i = 0, q;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; }
    else if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2) + 2; }
    else if (c === '\'' || c === '"' || c === '`') { q = c; i++; while (i < src.length && src[i] !== q) i += src[i] === '\\' ? 2 : 1; i++; s += '0'; }
    else { s += c; i++; }
  }
  let depth = 0, at = 0, list = false, name = true;
  const word = /[A-Za-z_$][\w$]*/y;
  while (at < s.length) {
    const c = s[at];
    if (c === '(' || c === '[' || c === '{') { depth++; at++; continue; }
    if (c === ')' || c === ']' || c === '}') { depth--; at++; continue; }
    if (depth !== 2) { at++; continue; }                    // the top of the file is inside `(function () {`
    if (list) {
      if (c === ';') { list = false; at++; continue; }
      if (c === ',') { name = true; at++; continue; }
    }
    word.lastIndex = at;
    const m = /[\w$]/.test(s[at - 1] || '') ? null : word.exec(s);
    if (!m) { at++; continue; }
    at += m[0].length;
    if (m[0] === 'var') { list = true; name = true; continue; }
    if (m[0] === 'function') { word.lastIndex = at + 1; const g = word.exec(s); if (g && s[at] === ' ') { names.push(g[0]); at += 1 + g[0].length; } continue; }
    if (list && name) { names.push(m[0]); name = false; }
  }
  return names;
};

test('a name is declared once at the top of a file of the module: a second `var` or `function` of the same name takes the place of the first without a word (the tonic lost its work to a function of the braid with the same name)', () => {
  for (const f of ['hair.js', 'studio.js', 'wash.js', 'clients.js']) {
    const names = tops(f), twice = names.filter((n, k) => names.indexOf(n) !== k);
    assert.ok(f === 'clients.js' || names.length > 20, f + ': the names at the top of the file were not found (' + names.length + ')');
    assert.deepEqual(twice, [], f + ' declares these names more than once at its top');
  }
});

test('the .png copy of a painting, which every device keeps and only an old one shows, is small: half the size of the painting, at most 60 KB', () => {
  for (const p of PAINTINGS) {
    const b = fs.readFileSync(path.join(__dirname, '..', 'estudio', p + '.png'));
    assert.ok(b.length <= 60000, p + '.png has ' + b.length + ' bytes'); assert.ok(b.readUInt32BE(16) <= 520, p + '.png is ' + b.readUInt32BE(16) + ' points wide');
  }
});
