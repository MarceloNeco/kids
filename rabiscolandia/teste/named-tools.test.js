// Every button of the painting screen has its name — spec docs/specs/toque-certo-e-espelho.md, CA-3
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/kids/, '').replace(/\/$/, '/index.html'), f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, ok)); base = 'http://localhost:' + server.address().port + '/kids/rabiscolandia/?teste'; browser = await chromium.launch(); });
after(async () => { await browser.close(); server.close(); });

async function open(run, opt = {}) {
  const ctx = await browser.newContext({ viewport: opt.size || { width: 412, height: 860 }, hasTouch: true, isMobile: true, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: opt.calm ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(), errors = []; pg.setDefaultTimeout(8000);
  pg.on('pageerror', e => errors.push(e.message));
  await pg.addInitScript(lang => {
    Element.prototype.requestFullscreen = () => Promise.resolve();
    localStorage.setItem('rabiscolandia.pref', JSON.stringify({ musica: false, efeitos: false, voz: false, tour: { livre: 1, colorir: 1, numeros: 1 } }));
    if (lang) localStorage.setItem('bolinho:idioma', lang);
  }, opt.lang);
  await pg.goto(base); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa');
  try { await run(pg); assert.deepEqual(errors, []); } finally { await ctx.close(); }
}
const free = async pg => { await pg.click('#btLivre'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(250); };
const page = async (pg, id, mode = 'colorir') => { await pg.evaluate(([i, m]) => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), m, -1), [id, mode]); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(300); };

const NAMES = {
  btDesfazer: ['Desfazer', 'Undo', 'Deshacer'], btRefazer: ['Refazer', 'Redo', 'Rehacer'], btLimpar: ['Limpar', 'Clear', 'Limpiar'], btFoto: ['Foto', 'Photo', 'Foto'], btMao: ['Mão', 'Hand', 'Mano'], btMusica2: ['Música', 'Music', 'Música'],
  pinceis: ['Pincéis', 'Brushes', 'Pinceles'], balde: ['Balde', 'Bucket', 'Cubo'], borracha: ['Borracha', 'Eraser', 'Goma'], adesivo: ['Adesivos', 'Stickers', 'Pegatinas'], mover: ['Mover', 'Move', 'Mover'], fundo: ['Fundo', 'Scene', 'Fondo'],
  btEspelho: ['Espelho', 'Mirror', 'Espejo']
};
for (const [w, h] of [[360, 740], [412, 780], [412, 915], [768, 1024], [740, 360], [860, 412], [1024, 768]]) for (const [k, lang] of ['pt', 'en', 'es'].entries()) test('CA-3: ' + w + '×' + h + ' ' + lang, () => open(async pg => {
  await pg.evaluate(() => { document.querySelectorAll('.tela-inteira-bt').forEach(b => { b.style.display = 'none'; }); });
  for (const mode of ['livre', 'colorir', 'numeros']) {
    if (mode === 'livre') await free(pg); else await page(pg, 'turma-gatinha', mode);
    const bad = await pg.evaluate(([names, k, mode]) => {
      const bad = [], sheet = document.getElementById('tela').getBoundingClientRect(), inTools = ['pinceis', 'balde', 'borracha', 'adesivo', 'mover', 'fundo'];
      for (const [id, list] of Object.entries(names)) {
        const e = document.getElementById(id) || document.querySelector('#ferramentas [data-f="' + id + '"]'), want = id === 'btEspelho' ? mode === 'livre' : mode !== 'numeros' || !inTools.includes(id);
        if (!e) { if (want) bad.push('missing ' + id); continue; } if (!want) { if (e.offsetParent) bad.push(id + ' should not show'); continue; }
        if (!e.innerText.includes(list[k])) { bad.push(id + ' says ' + JSON.stringify(e.innerText)); continue; } if (!(e.getAttribute('aria-label') || e.innerText).toLowerCase().includes(list[k].toLowerCase())) bad.push(id + ' is read as ' + e.getAttribute('aria-label'));
        const r = e.getBoundingClientRect(), box = e.offsetWidth + '×' + e.offsetHeight; if (e.offsetWidth < 44 || e.offsetHeight < 40) bad.push(id + ' small ' + box);
        if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(id + ' outside');
        const s = [...e.querySelectorAll('span')].find(s => s.textContent.includes(list[k]));
        if (!s) bad.push(id + ' no name element'); else { const g = document.createRange(); g.selectNodeContents(s); const q = g.getBoundingClientRect(); if (q.left < r.left - 0.5 || q.right > r.right + 0.5 || q.bottom > r.bottom + 0.5 || q.top < r.top) bad.push(id + ' name out of the button ' + box + ' ' + Math.round(q.width) + '×' + Math.round(q.height)); if (parseFloat(getComputedStyle(s).fontSize) < 9.5) bad.push(id + ' tiny letters'); if (g.getClientRects().length > 1) bad.push(id + ' name broken in two'); }
        for (const [fx, fy] of [[0.5, 0.5], [0.15, 0.2], [0.85, 0.8]]) { const o = document.elementFromPoint(r.x + r.width * fx, r.y + r.height * fy); if (!e.contains(o)) { bad.push(id + ' covered by ' + (o && (o.id || o.className))); break; } }
        if (r.left < sheet.right - 1 && r.right > sheet.left + 1 && r.top < sheet.bottom - 1 && r.bottom > sheet.top + 1) bad.push(id + ' over the sheet');
      }
      return bad;
    }, [NAMES, k, mode]);
    assert.deepEqual(bad, [], mode);
  }
}, { size: { width: w, height: h }, lang }));

test('CA-3: on the TV the names are bigger than on the phone and fit', () => open(async pg => {
  await pg.evaluate(() => document.documentElement.classList.add('tv')); await free(pg);
  const l = await pg.evaluate(() => [...document.querySelectorAll('.mini.named, #ferramentas .ferramenta')].map(e => { const s = [...e.querySelectorAll('span')].pop(), g = document.createRange(); g.selectNodeContents(s); const q = g.getBoundingClientRect(), r = e.getBoundingClientRect(); return { t: s.textContent, px: parseFloat(getComputedStyle(s).fontSize), fits: q.left >= r.left && q.right <= r.right && q.bottom <= r.bottom + 0.5 }; }));
  assert.equal(l.length, 12); assert.deepEqual(l.filter(b => !b.fits || b.px < 12.5 || b.px > 16), []);
}, { size: { width: 1280, height: 720 } }));
