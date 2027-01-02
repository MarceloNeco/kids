// Gathers what the host app carries: the shelf and, for each game, the files it already keeps to play offline (ARQUIVOS of its sw.js).
// The lists come from running each sw.js, never from a list written here: a new game enters by itself. Spec: docs/specs/modo-servidor.md (RN-2, RN-6).
// Usage: node modo-servidor/bundle.js <copy of motor-pixel> <output folder without a www inside>
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
// Bagunçolândia is played with the camera, which a browser only gives to a secure address (RN-6)
const NEEDS_CAMERA = ['baguncolandia'];

// runs a service worker file without a browser and returns what it declares
function run(root, folder) {
  const base = 'https://host/kids/' + (folder ? folder + '/' : ''), file = path.join(root, folder, 'sw.js');
  let op = null;
  const box = { URL, Promise, console, caches: {}, location: { href: base + 'sw.js' }, addEventListener() {}, importScripts() {}, BolinhoSW(o) { op = o; return 'x'; } };
  box.self = { addEventListener() {}, registration: { scope: base }, location: box.location };
  const engine = /var MOTOR_PIXEL_3D = (\[[^\]]*\])/.exec(fs.readFileSync(path.join(root, 'sw-comum.js'), 'utf8'));
  vm.runInNewContext('var MOTOR_PIXEL_3D = ' + engine[1] + ';', box);
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), box);
  return { base, op, box };
}
const addresses = (base, list) => list.map((a) => new URL(a, base).pathname);

// { game folder: [addresses] }
function gameFiles(root) {
  const out = {};
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (!e.isDirectory() || !fs.existsSync(path.join(root, e.name, 'sw.js'))) continue;
    const r = run(root, e.name); if (r.op) out[e.name] = [...new Set(addresses(r.base, r.op.arquivos.concat(r.op.motor || [])))];
  }
  return out;
}
function shelfFiles(root) { const r = run(root, ''); return [...new Set(addresses(r.base, [...r.box.BASICO]))]; }
function catalog(root) { const w = {}; new Function('window', 'document', fs.readFileSync(path.join(root, 'catalogo.js'), 'utf8'))(w, { querySelectorAll: () => [] }); return w.BolinhoCatalogo.jogos; }

const hostStyle = (ids) => '<style id="host">' + ids.map((id) => '.card[data-jogo="' + id + '"]').join(',') + '{display:none !important}</style>';
function bundle(o) {
  const shelf = shelfFiles(o.root), files = [], seen = new Set();
  const put = (url, data) => { const f = path.join(o.out, url); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); files.push({ url, size: data.length }); };
  for (const list of [shelf, ...Object.values(gameFiles(o.root))]) for (const a of list) {
    const url = a.endsWith('/') ? a + 'index.html' : a; if (seen.has(url)) continue; seen.add(url);
    put(url, fs.readFileSync(url.startsWith('/motor-pixel/') ? path.join(o.pixel, url.slice(13)) : path.join(o.root, url.slice(6))));
  }
  // what cannot be played from the host leaves the shelf: by the switches it already obeys (recursos.js), or, for a card of another
  // address (no switch reaches it), by a style in the page of the shelf, the only file that is not equal to the one of the site
  const off = {}, away = [];
  for (const j of catalog(o.root)) { if (!j.url.startsWith('/kids/')) away.push(j.id); else if (j.soOnline || NEEDS_CAMERA.includes(j.id)) off[j.id] = { ligado: false }; }
  const page = files.find((f) => f.url === '/kids/index.html'), html = fs.readFileSync(path.join(o.root, 'index.html'), 'utf8').replace('</head>', () => hostStyle(away) + '</head>');
  fs.writeFileSync(path.join(o.out, page.url), html); page.size = Buffer.byteLength(html);
  put('/solverone-dados/recursos/kids.json', Buffer.from(JSON.stringify({ recursos: off })));
  put('/solverone-dados/recursos/global.json', Buffer.from('{"recursos":{}}'));
  return { files, shelf };
}
module.exports = { bundle, gameFiles };

if (require.main === module) {
  const [pixel, out] = process.argv.slice(2);
  fs.mkdirSync(path.join(out, 'www')); // stops here when it exists: this program deletes nothing
  const made = bundle({ root: path.join(__dirname, '..'), pixel, out: path.join(out, 'www') });
  fs.writeFileSync(path.join(out, 'files.txt'), made.files.map((f) => f.size + ' ' + f.url).join('\n'));
  console.log(made.files.length + ' files, ' + (made.files.reduce((t, f) => t + f.size, 0) / 1e6).toFixed(1) + ' MB');
}
