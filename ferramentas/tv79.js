/* Opens the shelf and the games in a browser of the same age as the 2021 LG TV (Chromium 79), at 1920x1080 and with few fonts, and says what
   breaks. It does not replace the TV: the lab has no TV graphics chip, memory, fonts or remote. Spec: docs/specs/estante-tv-antiga.md.

     node ferramentas/tv79.js                     every page of the list
     node ferramentas/tv79.js estante aqua        only these
     node ferramentas/tv79.js --photos=/tmp/tv    also keeps a picture of each page
     node ferramentas/tv79.js --json              the raw result

   The browser (about 150 MB) stays outside the repository. Say where with TV79=/path/to/chrome, or let the tool look in ~/.cache/tv79
   (it says how to download it when it is not there). Linux only. The folders motor-pixel and FeatureTesting, when they are beside this one, are served too. */
'use strict';
const fs = require('fs'), http = require('http'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
const CACHE = path.join(os.homedir(), '.cache/tv79');
const BUILD = 'https://commondatastorage.googleapis.com/chromium-browser-snapshots/Linux_x64/706915/chrome-linux.zip';
const UA = 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager';
const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png',
  jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', mp4: 'video/mp4', wasm: 'application/wasm' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  return [process.env.TV79, path.join(CACHE, 'chrome-linux/chrome')].find((f) => f && fs.existsSync(f)) || null;
}
// the pages: the shelf and every game of the catalog that lives here, opened as the TV opens them
function pages() {
  const src = fs.readFileSync(path.join(ROOT, 'catalogo.js'), 'utf8'), out = { estante: '/kids/' };
  src.split(/\n    (?=\{ id: ')/).slice(1).forEach((e) => { const id = /^\{ id: '([\w-]+)'/.exec(e)[1], url = /url: '(\/kids\/[\w-]+\/)'/.exec(e), tv = /tv: \{[^}]*param: '([^']*)'/.exec(e); if (url) out[id] = url[1] + (tv ? tv[1] : ''); });
  return out;
}
function serve() {
  const up = path.join(ROOT, '..'), home = { kids: ROOT, 'motor-pixel': path.join(up, 'motor-pixel'), FeatureTesting: path.join(up, 'FeatureTesting') };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const m = /^\/([\w-]+)\/(.*)$/.exec(p), base = m && home[m[1]], file = base && path.join(base, m[2]);
    if (!file || !file.startsWith(base + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(file).slice(1)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(r);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}
// the TV has few fonts: with only a plain one and an emoji one, a missing sign shows as an empty square here too
function fewFonts(dir) {
  const want = ['LiberationSans-Regular.ttf', 'LiberationSans-Bold.ttf', 'NotoColorEmoji.ttf'], got = path.join(dir, 'fonts'); fs.mkdirSync(got);
  (function walk(d) { for (const f of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (want.includes(f.name)) fs.copyFileSync(p, path.join(got, f.name)); } })('/usr/share/fonts');
  const n = fs.readdirSync(got).length, conf = path.join(dir, 'fonts.conf');
  fs.writeFileSync(conf, '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>' + got + '</dir><cachedir>' + dir + '/fc</cachedir></fontconfig>');
  return n === want.length ? conf : null;
}
// runs inside the page
function look() {
  const W = innerWidth, H = innerHeight, out = { squares: [], covered: [], glued: [], outside: [], small: 0, buttons: 0, scroll: document.documentElement.scrollWidth > W + 2 };
  const name = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '')) + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '"';
  // this browser measures what is inside a box with "zoom" in the pixels of that box: back to the pixels of the screen
  const box = (e) => { let z = 1; for (let u = e; u && u.nodeType === 1; u = u.parentElement) z *= parseFloat(getComputedStyle(u).zoom) || 1; const r = e.getBoundingClientRect(); return { left: r.left * z, right: r.right * z, top: r.top * z, bottom: r.bottom * z, width: r.width * z, height: r.height * z }; };
  const shown = (e) => { const r = box(e), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; };
  // is this point of the element cut off by a box around it (a closed drawer, a list that scrolls)?
  const cut = (e, a, b) => { for (let u = e.parentElement; u && u !== document.body; u = u.parentElement) if (getComputedStyle(u).overflow !== 'visible') { const r = box(u); if (a < r.left || a > r.right || b < r.top || b > r.bottom) return true; } return false; };
  // squares: the drawing of the sign is equal to the drawing of a code no font has
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.textBaseline = 'top'; const known = {};
  const mark = (ch) => { x.font = '40px sans-serif'; x.clearRect(0, 0, 64, 64); x.fillText(ch, 2, 6); const d = x.getImageData(0, 0, 64, 64).data; let h = 7, n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { n++; h = (h * 31 + d[i] + i) | 0; } return n ? h : 0; };
  const none = [mark('\uffff'), mark('\u0378')], bad = (ch) => known[ch] !== undefined ? known[ch] : (known[ch] = none.indexOf(mark(ch)) >= 0);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = walk.nextNode())) {
    const e = t.parentElement; if (!t.data.trim() || !e || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(e.tagName) || !shown(e)) continue;
    if (parseFloat(getComputedStyle(e).fontSize) < 20) out.small++;
    for (const ch of Array.from(t.data)) if (ch > '\u00ff' && !/[\ufe0f\u200d\u2009\u200b]/.test(ch) && bad(ch)) out.squares.push(ch + ' U+' + ch.codePointAt(0).toString(16).toUpperCase() + ' in ' + name(e));
  }
  // buttons with something else on top of their middle
  document.querySelectorAll('button,a[href],[role=button],input,select').forEach((e) => {
    if (!shown(e) || e.disabled) return;
    const r = box(e), a = Math.max(0, Math.min(W - 1, r.left + r.width / 2)), b = Math.max(0, Math.min(H - 1, r.top + r.height / 2)), top = document.elementFromPoint(a, b);
    if (cut(e, a, b)) return; out.buttons++;
    if (r.left < -2 || r.right > W + 2) out.outside.push(name(e));
    if (top && top !== e && !e.contains(top) && !top.contains(e)) { const own = top.closest('button,a[href],[role=button]'); out.covered.push(name(e) + ' under ' + name(own || top)); }
  });
  // "gap" of a flex box that this browser ignored: the children touch each other
  document.querySelectorAll('body *').forEach((e) => {
    const s = getComputedStyle(e); if (!/flex/.test(s.display) || !shown(e)) return;
    const col = /^column/.test(s.flexDirection), g = parseFloat(col ? s.rowGap : s.columnGap); if (!(g >= 4)) return;
    const k = [].filter.call(e.children, (c) => shown(c) && !/absolute|fixed/.test(getComputedStyle(c).position)).map(box);
    for (let i = 1; i < k.length; i++) { const d = col ? k[i].top - k[i - 1].bottom : k[i].left - k[i - 1].right; if (d > -1 && d < 1) { out.glued.push(name(e)); return; } }
  });
  const uniq = (l) => l.filter((v, i) => l.indexOf(v) === i); ['squares', 'covered', 'glued', 'outside'].forEach((k) => { out[k] = uniq(out[k]); });
  return out;
}

async function run(names, o) {
  o = o || {};
  const exe = findBrowser(); if (!exe) throw new Error('no-browser');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tv79-')); fs.mkdirSync(dir + '/profile');   // the browser does not write its port in a folder that does not exist yet
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, conf = fewFonts(dir);
  const p = spawn(exe, ['--headless', '--no-sandbox', '--use-gl=swiftshader', '--remote-debugging-port=0', '--user-data-dir=' + dir + '/profile', '--window-size=1920,1080', '--hide-scrollbars', '--disable-background-networking', '--mute-audio', '--lang=pt-BR',
    '--js-flags=--max-old-space-size=256', '--user-agent=' + UA, 'about:blank'], { stdio: 'ignore', env: Object.assign({}, process.env, conf ? { FONTCONFIG_FILE: conf } : {}) });
  try {
    let port = 0; for (let i = 0; i < 80 && !port; i++) { await wait(150); try { port = +fs.readFileSync(dir + '/profile/DevToolsActivePort', 'utf8').split('\n')[0]; } catch (e) { /* not yet */ } }
    if (!port) throw new Error('the old browser did not start');
    const list = pages(), result = {};
    const queue = names.length ? names.slice() : Object.keys(list); queue.forEach((id) => { result[id] = null; });
    const worker = async () => { for (let id; (id = queue.shift());) await one(id); };
    async function one(id) {
      if (!list[id]) { result[id] = { errors: ['unknown page'] }; return; }
      const tab = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank')).json(), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
      let n = 0; const waiting = {}, errors = [], missing = [];
      const send = (method, params) => new Promise((ok) => { waiting[++n] = ok; ws.send(JSON.stringify({ id: n, method, params: params || {} })); });
      ws.onmessage = (m) => {
        const d = JSON.parse(m.data); if (d.id) { waiting[d.id](d.result || {}); delete waiting[d.id]; return; }
        if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; errors.push(((e.exception && e.exception.description) || e.text).split('\n')[0] + ' @ ' + (e.url || '').replace(base, '') + ':' + (e.lineNumber + 1)); }
        if (d.method === 'Inspector.targetCrashed') errors.push('the page crashed');
        if (d.method === 'Network.responseReceived' && d.params.response.status === 404 && !/\/solverone-dados\//.test(d.params.response.url)) missing.push(d.params.response.url.replace(base, ''));
      };
      for (const d of ['Runtime', 'Page', 'Network', 'Inspector']) await send(d + '.enable');
      await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
      await send('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(Navigator.prototype,"deviceMemory",{get:function(){return 1}});window.WebSocket=function(){this.close=this.send=function(){}};' + (o.news ? '' : 'try{localStorage.setItem("bolinho:novidades-ocultas","[\\"*\\"]")}catch(e){}') });
      await send('Page.navigate', { url: base + list[id] }); await wait(o.wait || 6000);
      if (o.before) await send('Runtime.evaluate', { expression: o.before, awaitPromise: true });
      const r = await send('Runtime.evaluate', { expression: '(' + look + ')()', returnByValue: true });
      result[id] = Object.assign({ errors: errors.filter((e, i) => errors.indexOf(e) === i), missing }, (r.result && r.result.value) || {});
      if (o.extra) { const x = await send('Runtime.evaluate', { expression: o.extra, returnByValue: true, awaitPromise: true }); result[id].extra = x.result && x.result.value; }
      if (o.photos) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(o.photos, { recursive: true }); fs.writeFileSync(path.join(o.photos, id + '.png'), Buffer.from(s.data, 'base64')); }
      ws.close(); await fetch('http://127.0.0.1:' + port + '/json/close/' + tab.id);
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    result.fewFonts = !!conf; return result;
  } finally { p.kill('SIGKILL'); srv.close(); await wait(200); fs.rmSync(dir, { recursive: true, force: true }); }
}
module.exports = { run, pages, findBrowser, look };

if (require.main === module) (async () => {
  const a = process.argv.slice(2), names = a.filter((x) => !x.startsWith('--')), photos = (a.find((x) => x.startsWith('--photos=')) || '').slice(9);
  if (!findBrowser()) { console.log('The old browser is not here. Download it once (about 150 MB):\n  mkdir -p ' + CACHE + ' && cd ' + CACHE + ' && curl -sSLO ' + BUILD + ' && unzip -q chrome-linux.zip'); process.exit(2); }
  const r = await run(names, { photos }); if (a.includes('--json')) return console.log(JSON.stringify(r, null, 1));
  if (!r.fewFonts) console.log('(fonts of this computer: empty squares may be missed)');
  delete r.fewFonts; let bad = 0;
  for (const [id, v] of Object.entries(r)) {
    const l = [['errors', v.errors], ['squares', v.squares], ['covered', v.covered], ['glued', v.glued], ['outside', v.outside], ['missing', v.missing]].filter((x) => x[1] && x[1].length); if (l.length) bad++;
    console.log((l.length ? '✗ ' : '✓ ') + id + '  (' + (v.buttons || 0) + ' buttons, ' + (v.small || 0) + ' small texts)'); l.forEach(([k, x]) => console.log('    ' + k + ' ' + x.length + ': ' + x.slice(0, 6).join(' | ')));
  }
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
