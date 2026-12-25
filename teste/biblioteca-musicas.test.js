// 🎵 Biblioteca de músicas da estante (dono, 14/Nov/2026): todas as músicas gravadas dos jogos e da rádio, com nome,
// autor e licença, para ouvir uma por uma.
// - biblioteca-musicas.js está em dia com o que cada jogo toca (senão: node ferramentas/biblioteca-musicas.js);
// - toda música tem nome, autor e licença, e o arquivo existe;
// - na estante, o botão 🎵 abre a página, o ▶ toca, e o ✕ e o Voltar do celular fecham sem sair da estante.
// Achar e escolher as músicas (Cantadas, Todas, Por jogo, busca, barra): teste/bolinho-fm.test.js.
// Rodar da raiz do repositório: node --test teste/biblioteca-musicas.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const raiz = path.join(__dirname, '..');
const gerar = require('../ferramentas/biblioteca-musicas.js');
const LISTAS = require('./listas-musica.js');

test('biblioteca-musicas.js em dia com as músicas de cada jogo, com nome, autor e licença', () => {
  assert.strictEqual(fs.readFileSync(path.join(raiz, 'biblioteca-musicas.js'), 'utf8'), gerar(),
    'a biblioteca está desatualizada: rode  node ferramentas/biblioteca-musicas.js  na raiz do repositório');
  const w = {}; new Function('window', fs.readFileSync(path.join(raiz, 'biblioteca-musicas.js'), 'utf8'))(w);
  assert.deepStrictEqual(w.BolinhoBiblioteca.jogos.map((j) => j.id), Object.keys(LISTAS), 'um bloco por jogo e a rádio');
  for (const j of w.BolinhoBiblioteca.jogos) for (const m of j.musicas) {
    assert.ok(m.t && m.au && m.lic, j.id + ': falta nome, autor ou licença em ' + m.a + ' (acrescente no CREDITOS.md ou no LICENCAS.md)');
    assert.ok(fs.existsSync(path.join(raiz, m.a.replace(/^\/kids\//, ''))), j.id + ': arquivo não existe ' + m.a);
  }
});

test('Trilha: música desligada na biblioteca sai do repertório do jogo; todas desligadas = toca todas (nunca mudo)', () => {
  const guardado = {};
  globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => { guardado[k] = String(v); }, removeItem: (k) => { delete guardado[k]; } };
  globalThis.location = { href: 'http://x/kids/campo-minado/' };
  delete require.cache[require.resolve('../trilha.js')];
  const T = require('../trilha.js');
  const lista = ['a', 'b', 'c'].map((n) => ({ a: '../rabiscolandia/musicas/' + n + '.mp3', t: n }));
  T.desligar('campo-minado', '/kids/rabiscolandia/musicas/b.mp3', true);   // como a biblioteca grava (endereço da estante)
  assert.ok(T.desligada('campo-minado', '../rabiscolandia/musicas/b.mp3'), 'o mesmo arquivo, visto de dentro do jogo');
  for (let i = 0; i < 30; i++) assert.deepStrictEqual(T.embaralhar(lista, 'campo-minado').map((m) => m.t).sort(), ['a', 'c']);
  assert.strictEqual(T.embaralhar(lista, 'labirinto').length, 3, 'só vale para aquele jogo');
  T.desligar('campo-minado', '/kids/rabiscolandia/musicas/a.mp3', true); T.desligar('campo-minado', '/kids/rabiscolandia/musicas/c.mp3', true);
  assert.strictEqual(T.embaralhar(lista, 'campo-minado').length, 3, 'todas desligadas: toca todas');
  for (const n of ['a', 'b', 'c']) T.desligar('campo-minado', '/kids/rabiscolandia/musicas/' + n + '.mp3', false);
  assert.deepStrictEqual(T.desligadas('campo-minado'), [], 'religar tira da lista');
  assert.ok(/TR\.desligada\('peluqueria'/.test(fs.readFileSync(path.join(raiz, 'peluqueria/som.js'), 'utf8')), 'a Peluqueria (tocador próprio) também obedece');
  delete globalThis.localStorage; delete globalThis.location;
});

test('estante: 🎵 abre a biblioteca, ▶ toca, Voltar fecha sem sair da estante', async () => {
  const { chromium } = require('playwright');
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.startsWith('/motor-pixel/')) p = '/kids' + p;   // motor de imagem: no site fica fora de /kids/; aqui, a cópia ao lado (motor-pixel/)
    if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); }
    p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(raiz, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const [cod, titulo] of [['pt', /Biblioteca de músicas/], ['en', /Music library/], ['es', /Biblioteca de música/]]) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      await ctx.addInitScript((c) => { localStorage.setItem('bolinho:idioma', c); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); }, cod);
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
      const pg = await ctx.newPage(), erros = [];
      pg.on('pageerror', (e) => erros.push(e.message));
      await pg.goto(base); await pg.waitForTimeout(500);
      await pg.click('#btBiblioteca');
      await pg.waitForSelector('.bib:not([hidden])');
      assert.match(await pg.textContent('#bibTitulo'), titulo, cod + ': título');
      await pg.click('.bib-abas [data-vista="jogo"]');
      assert.strictEqual(await pg.$$eval('.bib-jogos button', (h) => h.length), Object.keys(LISTAS).length, cod + ': um botão por jogo e a rádio');
      await pg.click('.bib-abas [data-vista="todas"]');
      const larg = await pg.evaluate(() => document.querySelector('.bib').scrollWidth <= innerWidth + 1);
      assert.ok(larg, cod + ': a lista rola para o lado em 390 px');
      if (cod === 'pt') {
        await pg.click('.bib li >> nth=3 >> button');
        await pg.waitForFunction(() => document.querySelector('.bib li.toca') || document.querySelector('.bib li em'), null, { timeout: 5000 });
        const src = await pg.$eval('.bib li >> nth=3', (li) => li.getAttribute('data-a'));
        assert.match(src, /\.mp3$/);
      }
      if (cod === 'pt') {
        // "✓ No jogo" → "🚫 Fora": tira a música do repertório daquele jogo e fica guardado
        await pg.click('.bib-abas [data-vista="jogo"]'); await pg.click('.bib-jogos [data-ver="campo-minado"]');
        const li = '.bib li[data-jogo="campo-minado"] >> nth=0';
        assert.match(await pg.textContent(li + ' >> .liga'), /No jogo/);
        await pg.click(li + ' >> .liga');
        assert.match(await pg.textContent(li + ' >> .liga'), /Fora/);
        const a = await pg.getAttribute(li, 'data-a');
        assert.ok(await pg.evaluate((u) => Trilha.desligada('campo-minado', u), a), 'gravado como desligada');
        assert.ok(!(await pg.evaluate((u) => Trilha.desligada('labirinto', u), a)), 'só naquele jogo');
        await pg.click(li + ' >> .liga');
        assert.ok(!(await pg.evaluate((u) => Trilha.desligada('campo-minado', u), a)), 'religada');
      }
      await pg.goBack(); await pg.waitForTimeout(300);
      assert.ok(await pg.$eval('.bib', (e) => e.hidden), cod + ': o Voltar fechou a biblioteca');
      assert.strictEqual(pg.url(), base, cod + ': o Voltar não saiu da estante');
      await pg.click('#btBiblioteca'); await pg.click('.bib-x');
      assert.ok(await pg.$eval('.bib', (e) => e.hidden), cod + ': o ✕ fecha');
      assert.deepStrictEqual(erros, [], cod + ': erro na página');
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
});

test('Bolinho FM sem internet: a música guardada no aparelho toca; a que não está guardada avisa "precisa de internet"', async () => {
  const { chromium } = require('playwright');
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.startsWith('/motor-pixel/')) p = '/kids' + p;   // motor de imagem: no site fica fora de /kids/; aqui, a cópia ao lado (motor-pixel/)
    if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); }
    p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(raiz, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { localStorage.setItem('bolinho:idioma', 'pt'); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    const pg = await ctx.newPage(), erros = [];
    pg.on('pageerror', (e) => erros.push(e.message));
    await pg.goto(base); await pg.waitForTimeout(500);
    // guarda a favorita da rádio, como o "Guardar todos" faz
    assert.strictEqual(await pg.evaluate(() => Trilha.offline.guardar(['estante'])), 1, 'guardou a favorita da rádio');
    await ctx.setOffline(true);
    await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden])');
    await pg.click('.bib-abas [data-vista="jogo"]'); await pg.click('.bib-jogos [data-ver="estante"]');
    const fav = '.bib li[data-jogo="estante"][data-a="/kids/musicas/cool-rock.mp3"]';
    await pg.click(fav + ' >> .tocar');
    await pg.waitForFunction((s) => document.querySelector(s).classList.contains('toca'), fav, { timeout: 5000 });
    assert.ok(!(await pg.$(fav + ' em')) || !(await pg.textContent(fav + ' em')), 'a guardada não mostra "precisa de internet"');
    const outra = '.bib li[data-jogo="estante"]:not([data-a="/kids/musicas/cool-rock.mp3"])';
    await pg.click(outra + ' >> .tocar');
    await pg.waitForFunction((s) => /precisa de internet/.test(document.querySelector(s).textContent), outra, { timeout: 5000 });
    assert.ok(!(await pg.$eval(fav, (li) => li.classList.contains('toca'))), 'a anterior parou');
    // de novo na guardada: volta a tocar (não fica presa no aviso)
    await pg.click(fav + ' >> .tocar');
    await pg.waitForFunction((s) => document.querySelector(s).classList.contains('toca'), fav, { timeout: 5000 });
    assert.deepStrictEqual(erros, [], 'erro na página');
    await ctx.close();
  } finally { await b.close(); srv.close(); }
});
