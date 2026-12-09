// Chave do YouTube da Dança na Sala só no cofre (regra "chave só no cofre"; PENDENCIAS #77, 08/Dez/2026).
// - nenhuma chave é gravada solta no navegador e nenhuma biblioteca vem de CDN;
// - a chave solta antiga ("danca:ytkey") passa para o cofre (nome "api:youtube") e a cópia solta é apagada;
// - a busca usa a chave do cofre;
// - sem cofre criado, buscar abre a janela do cofre e a chave antiga só sai do lugar depois de guardada.
// Rodar da raiz do repositório: node --test teste/danca-chave.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { chromium } = require('playwright');

const raiz = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const servidor = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.startsWith('/motor-pixel/')) p = '/kids' + p;   // motor de imagem: no site fica fora de /kids/; aqui, a cópia ao lado (motor-pixel/)
  if (!p.startsWith('/kids/')) { res.writeHead(404); res.end(); return; }
  p = p.slice('/kids'.length); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
const CHAVE = 'AIzaTesteFalso_0123456789abcdefghij';
let b, base, pedidos;
before(async () => { await new Promise((ok) => servidor.listen(0, ok)); base = 'http://localhost:' + servidor.address().port + '/kids/'; b = await chromium.launch(); });
after(async () => { await b.close(); servidor.close(); });

async function abrir(chaveSolta) {
  const pg = await b.newPage();
  pg.on('pageerror', (e) => console.log('ERRO NA PÁGINA:', e.message));
  pedidos = [];
  await pg.route('https://www.googleapis.com/**', (r) => { pedidos.push(r.request().url()); r.fulfill({ contentType: 'application/json', body: JSON.stringify({ items: [{ id: { kind: 'youtube#video', videoId: 'abc' }, snippet: { title: 'Música', channelTitle: 'Canal' } }] }) }); });
  await pg.route(/^https:\/\/(?!www\.googleapis\.com)/, (r) => r.abort());
  if (chaveSolta) await pg.addInitScript((k) => { if (!sessionStorage.getItem('ja')) { sessionStorage.setItem('ja', '1'); localStorage.setItem('danca:ytkey', k); } }, chaveSolta);
  await pg.goto(base + 'danca-na-sala/?teste');
  await pg.waitForFunction(() => window.SolverCofre && document.getElementById('btBuscarApp').onclick);
  assert.ok(await pg.evaluate(() => !!(window.supabase && window.supabase.createClient)), 'a biblioteca das salas (cópia local) tinha de carregar');
  return pg;
}

// a busca fica na tela da TV; o teste usa os mesmos botões direto, sem passar pelas telas do jogo
const buscar = (pg) => pg.evaluate(() => { document.getElementById('busca').value = 'dança'; document.getElementById('btBuscarApp').click(); });

test('nada de chave solta nem biblioteca por CDN no código da Dança na Sala', () => {
  const html = ['index.html', 'app.js'].map((f) => fs.readFileSync(path.join(raiz, 'danca-na-sala', f), 'utf8')).join('\n');
  assert.doesNotMatch(html, /localStorage\.setItem\([^)]*ytkey/, 'a chave do YouTube não pode ser gravada no localStorage');
  assert.doesNotMatch(html, /<script[^>]+src="https?:/, 'nenhum <script> pode vir de fora (CDN)');
});

test('chave solta antiga vai para o cofre, sai do navegador e a busca usa a do cofre', async () => {
  const pg = await abrir(CHAVE);
  await pg.evaluate(() => SolverCofre.criar('482913'));
  await buscar(pg);
  await pg.waitForSelector('#buscaResultados .resultado', { state: 'attached' });
  assert.equal(await pg.evaluate(() => localStorage.getItem('danca:ytkey')), null, 'a cópia solta tinha de ser apagada');
  assert.equal(await pg.evaluate(() => SolverCofre.lerAgora('api:youtube')), CHAVE, 'a chave tinha de estar no cofre');
  assert.ok(pedidos.length && pedidos.every((u) => u.includes('key=' + CHAVE)), 'a busca tinha de usar a chave do cofre');
  await pg.close();
});

test('sem cofre, buscar pede o cofre e não perde a chave antiga se a pessoa disser "Agora não"', async () => {
  const pg = await abrir(CHAVE);
  await buscar(pg);
  await pg.waitForSelector('.sc-caixa', { state: 'visible' });
  assert.equal(pedidos.length, 0, 'não pode buscar antes de abrir o cofre');
  await pg.keyboard.press('Escape');
  await pg.waitForSelector('.sc-caixa', { state: 'detached' });
  assert.equal(await pg.evaluate(() => localStorage.getItem('danca:ytkey')), CHAVE, 'a chave antiga não pode sumir sem ir para o cofre');
  await pg.close();
});

test('chave nova colada vai direto para o cofre', async () => {
  const pg = await abrir('');
  await pg.evaluate(() => SolverCofre.criar('482913'));
  await buscar(pg);
  await pg.waitForFunction(() => document.getElementById('chaveBox').style.display === '');
  await pg.evaluate((k) => { document.getElementById('chaveYT').value = k; document.getElementById('btChaveYT').click(); }, CHAVE);
  await pg.waitForSelector('#buscaResultados .resultado', { state: 'attached' });
  assert.equal(await pg.evaluate(() => SolverCofre.lerAgora('api:youtube')), CHAVE);
  assert.equal(await pg.evaluate(() => Object.keys(localStorage).filter((k) => (localStorage.getItem(k) || '').includes('AIza')).length), 0, 'nada com a chave em texto aberto');
  await pg.close();
});
