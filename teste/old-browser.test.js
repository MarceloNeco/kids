// Games with rooms on a 2021 TV browser (Chromium 79). Spec: docs/specs/salas-tv-antiga.md.
// Run from the repository root: node --test teste/old-browser.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const vm = require('vm');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const TAG = '<script src="../old-browser.js" data-fora-do-arquivo></script>';
// game → the screen the TV shows
const GAMES = { baguncolandia: '?tv=auto', peluqueria: '?tv=auto', rabiscolandia: '?tv=auto', 'purpurina-80s': '?tv=auto', 'purpurina-nova': '?tv=auto', 'batalha-naval': '', 'quem-e': '', 'glub-glub': '' };
// and one more screen of the games played on the TV with its remote: what to press
const NEXT = { rabiscolandia: ['#btEntrar'], 'purpurina-80s': ['#btTvControle', '#btLivre'], 'purpurina-nova': ['#btTvControle', '#btLivre'], peluqueria: ['#tvComecar'] };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };

let server, base, browser;
test.before(async () => {
  server = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!u || u.endsWith('/')) u += 'index.html';
    fs.readFile(path.join(root, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); r.end(d); });
  });
  await new Promise((k) => server.listen(0, k)); base = 'http://127.0.0.1:' + server.address().port + '/kids/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

// an old browser: no replaceAll, does not know "inset"
const OLD = () => { delete String.prototype.replaceAll; const s = CSS.supports.bind(CSS); CSS.supports = (a, b) => (/^inset/.test(a) ? false : b === undefined ? s(a) : s(a, b)); };
// the same room code and drawings in both: a fixed draw instead of Math.random
const SAME = () => { let n = 7; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; };
async function open(url, old, extra) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' });
  await ctx.addInitScript(SAME); if (old) await ctx.addInitScript(OLD);
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  const page = await ctx.newPage(); if (extra) await extra(page);
  await page.goto(base + url, { waitUntil: 'load' });
  return { ctx, page };
}

test('CA-1: an old browser asks only for the ES2019 room library, a new one only for the usual', async () => {
  for (const old of [true, false]) {
    for (const g of ['peluqueria', 'purpurina-nova']) {
      const asked = [];
      const { ctx, page } = await open(g + '/?tv=auto', old, (p) => p.route('**/libs/supabase*.js', (r) => { asked.push(path.basename(new URL(r.request().url()).pathname)); r.fulfill({ contentType: 'text/javascript', body: 'window.supabase={createClient:function(){return{channel:function(){return{on:function(){},subscribe:function(){}}},removeChannel:function(){}}}}' }); }));
      await page.waitForFunction(() => window.supabase, null, { timeout: 15000 });
      assert.deepEqual(asked, [old ? 'supabase-es2019.js' : 'supabase.js'], g + ' old=' + old);
      await ctx.close();
    }
  }
});

test('CA-2: every game with a room loads the piece after its stylesheet, keeps it on the device and never loads the library itself', () => {
  for (const g of Object.keys(GAMES)) {
    const html = read(g + '/index.html'), at = html.indexOf(TAG);
    assert.ok(at > html.indexOf('href="estilo.css"'), g + ': the piece must come after the stylesheet');
    const own = html.search(/<script src="(?!\.\.\/)[^"]+"/);
    assert.ok(at < own, g + ': the piece must come before the scripts of the game');
    assert.match(read(g + '/sw.js'), /'\.\.\/old-browser\.js'/, g + '/sw.js must keep ../old-browser.js');
    assert.ok(!/<script src="\.\.\/libs\/supabase/.test(html), g + ' loads the room library directly');
  }
});

// the translator alone, without a page
function translate(css) {
  const ctx = { CSS: { supports: () => true }, URL }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(read('old-browser.js'), ctx);
  return ctx.BolinhoOld.translate(css).replace(/\s+/g, '');
}
test('CA-3: the translator', () => {
  const t = translate;
  const has = (css, ...parts) => { const o = t(css); for (const p of parts) assert.ok(o.includes(p.replace(/\s+/g, '')), css + '\n→ ' + o + '\nmisses ' + p); return o; };
  has('.a{inset:0}', 'top:0;right:0;bottom:0;left:0');
  has('.a{inset:auto 1.5vh auto calc(2px + 1vw) !important}', 'top:auto!important;right:1.5vh!important;bottom:auto!important;left:calc(2px+1vw)!important');
  has('.a{height:100dvh;width:min(100%,calc(100dvh * 2))}', 'height:100vh', 'calc(100vh*2)');
  has('button:focus-visible,a:focus-visible{outline:3px solid red}', 'button:focus,a:focus{outline:3pxsolidred}');
  has('.a{display:flex;gap:8px}', '.a>*+*{margin-left:8px');
  has('.a{display:flex;flex-direction:column;gap:clamp(4px, 1vh, 9px)}', '.a>*+*{margin-top:clamp(4px,1vh,9px)');
  has('.a{display:flex;flex-wrap:wrap;gap:8px 4px}', '.a>*{margin:calc((8px)/2)calc((4px)/2)');
  has('.a{display:flex;gap:9px}.a.b{flex-direction:column}', '.a.b>*+*{margin-top:9px;margin-left:0');
  has('.a{display:flex;gap:9px}@media (max-width:9px){.a{gap:3px}}', '@media(max-width:9px){.a{gap:0}.a>*+*{margin-left:3px');
  assert.ok(!/margin/.test(t('.a{display:grid;gap:8px}')), 'grid gap works there: leave it');
  assert.ok(t('.a{display:grid;gap:8px}').includes('gap:8px'));
  assert.ok(t('@keyframes x{from{top:0}to{top:9px}}').includes('@keyframesx{from{top:0}to{top:9px}}'));
  assert.ok(t('.a{background:url("data:image/svg+xml;utf8,<svg/>")}').includes('url("data:image/svg+xml;utf8,<svg/>")'));
  has('.a{aspect-ratio:16/9}', '.a::before{content:"";float:left;padding-top:56.25%');
});

const BOXES = () => {
  const out = {}, seen = {};
  for (const e of document.querySelectorAll('body *')) {
    if ((e.closest('svg') && e.tagName !== 'svg') || e.closest('.trilha')) continue;   // the song bar folds by the clock, not by the style
    const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
    let hidden = false; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden' || +s.opacity === 0) { hidden = true; break; } }
    if (hidden) continue;
    const k = e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className.baseVal || e.className).trim().split(/\s+/).join('.');
    seen[k] = (seen[k] || 0) + 1; out[k + '~' + seen[k]] = [r.left, r.top, r.right, r.bottom];
  }
  return out;
};
test('CA-4: in "old" mode every box of the TV screen stays where it is in a new browser', async () => {
  const report = [];
  await Promise.all(Object.entries(GAMES).map(async ([g, q]) => {
    const [a, b] = [await open(g + '/' + q, false), await open(g + '/' + q, true)];
    for (const press of ['', ...(NEXT[g] || [])]) {
      if (press) for (const p of [a.page, b.page]) await p.evaluate((s) => document.querySelector(s).click(), press);
      await a.page.waitForTimeout(3500);
      const where = g + (press ? ' after ' + press : '');
      // the layout may not lean on what the old browser ignores: no gap left in a flex box, no "inset" left in a stylesheet
      const left = await b.page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); return /flex/.test(s.display) && (parseFloat(s.columnGap) || parseFloat(s.rowGap)) && !e.style.gap; }).map((e) => 'gap in ' + (e.id || e.className))
        .concat([...document.querySelectorAll('style')].filter((s) => /inset\s*:/.test(s.textContent)).map(() => 'inset in a stylesheet')));
      if (left.length) report.push(where + ': ' + left.slice(0, 5).join(' | '));
      const [x, y] = [await a.page.evaluate(BOXES), await b.page.evaluate(BOXES)];
      assert.ok(Object.keys(x).length > 5, where + ': empty screen');
      for (const k of Object.keys(x)) {
        if (!y[k]) { report.push(where + ' ' + k + ': gone'); continue; }
        const d = Math.max(...x[k].map((v, i) => Math.abs(v - y[k][i])));
        if (d > 16) report.push(where + ' ' + k + ': ' + x[k].map(Math.round) + ' → ' + y[k].map(Math.round));
      }
    }
    await a.ctx.close(); await b.ctx.close();
  }));
  assert.deepEqual(report, []);
});

test('CA-5: every script the pages load can be read by a Chromium 79', () => {
  const { tooNewSyntax } = require('./old-syntax.js'), bad = [];
  for (const g of Object.keys(GAMES)) for (const m of read(g + '/index.html').matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) {
    if (/^https?:/.test(m[1])) continue;
    const f = path.posix.normalize(g + '/' + m[1].split('?')[0]), n = tooNewSyntax(read(f));
    if (n.length) bad.push(f + ': ' + n[0]);
  }
  assert.deepEqual(bad, []);
});

test('CA-6: a new browser keeps every stylesheet untouched', async () => {
  const { ctx, page } = await open('quem-e/', false);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-old]').length + [...document.styleSheets].filter((s) => s.disabled).length), 0);
  await ctx.close();
});
