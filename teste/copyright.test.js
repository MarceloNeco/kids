// The copyright notice at the end of the shelf and the LICENSE file (spec docs/specs/direitos-autorais.md).
// Run from the root of the repository: node --test teste/copyright.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'), SHOTS = process.env.SHOTS;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
let browser, srv;
before(async () => {
  browser = await require('playwright').chromium.launch();
  srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (/\.mp3$/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
});
after(async () => { await browser.close(); srv.closeAllConnections(); srv.close(); });

async function shelf(lang, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
  await ctx.addInitScript((l) => { localStorage.setItem('bolinho:idioma', l); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); localStorage.setItem('bolinho:radio:pausado', '1'); }, lang);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage();
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/'); await pg.waitForSelector('.radio'); await pg.waitForSelector('.versao-rodape');
  return pg;
}
const WORDS = {
  pt: [/Todos os direitos reservados/, /autorização por escrito/, /outras pessoas .* seus autores/],
  en: [/All rights reserved/, /written permission/, /others .* their authors/],
  es: [/Todos los derechos reservados/, /autorización por escrito/, /otras personas .* sus autores/]
};

test('CA-1: the notice is the last text before the version, only in the chosen language', async () => {
  for (const lang of Object.keys(WORDS)) {
    const pg = await shelf(lang, 390, 844);
    const s = await pg.evaluate(() => { const k = [...document.querySelector('footer').children]; return { last: k[k.length - 1].className, own: k[k.length - 2].className, text: k[k.length - 2].innerText }; });
    assert.strictEqual(s.last, 'versao-rodape'); assert.strictEqual(s.own, 'direitos');
    assert.match(s.text, /© 2026 Marcelo Neco \(SolverONE\)/);
    for (const l of Object.keys(WORDS)) assert.strictEqual(WORDS[l][0].test(s.text), l === lang, l + ' on a page in ' + lang);
    for (const w of WORDS[lang]) assert.match(s.text, w);
    await pg.context().close();
  }
});

test('CA-2: whole and legible from 320 to 1366 px, clear of the radio bar', async () => {
  for (const [w, h] of [[320, 640], [390, 844], [740, 360], [820, 1180], [1366, 768]]) for (const lang of ['pt', 'en', 'es']) {
    const pg = await shelf(lang, w, h), at = lang + ' ' + w;
    await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(150);
    const s = await pg.evaluate(() => {
      const p = document.querySelector('.direitos'), r = p.getBoundingClientRect(), v = document.querySelector('.versao-rodape').getBoundingClientRect(), c = getComputedStyle(p);
      return { left: r.left, right: r.right, end: v.bottom, radio: document.querySelector('.radio').getBoundingClientRect().top, wide: document.documentElement.scrollWidth, size: parseFloat(c.fontSize), color: c.color, opacity: +c.opacity, back: getComputedStyle(document.documentElement).getPropertyValue('--bg2').trim() };
    });
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'direitos-' + lang + '-' + w + '.png') });
    assert.ok(s.left >= 0 && s.right <= w && s.wide <= w, at + ': cut ' + JSON.stringify(s));
    assert.ok(s.end <= s.radio, at + ': behind the radio bar ' + JSON.stringify(s));
    assert.ok(s.size >= 12, at + ': letters of ' + s.size); assert.strictEqual(s.opacity, 1);
    // the page is a gradient from --bg2 to --bg: measured on the lighter end, the harder one
    const lum = (x) => { const k = (x[0] === '#' ? x.match(/[\da-f]{2}/gi).map((n) => parseInt(n, 16)) : x.match(/[\d.]+/g).slice(0, 3)).map((n) => { n /= 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); }); return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]; };
    const a = lum(s.color), b = lum(s.back), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(ratio >= 4.5, at + ': contrast ' + ratio.toFixed(2) + ' ' + s.color + ' on ' + s.back);
    await pg.context().close();
  }
});

test('CA-3: LICENSE reserves our rights and leaves out what belongs to others', () => {
  const t = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  for (const w of [/© 2026 Marcelo Neco \(SolverONE\)/, /Todos os direitos reservados/, /All rights reserved/, /terceiros/, /third part/i, /CREDITOS\.md/]) assert.match(t, w);
});
