// Testes de arquivos da Peluqueria: node --test peluqueria/teste/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const pasta = path.resolve(__dirname, '..');
const ler = f => fs.readFileSync(path.join(pasta, f), 'utf8');
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: mediastream:; font-src 'self'; connect-src 'self' https://*.supabase.co wss://*.supabase.co; manifest-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'";

function arquivosSW() {
  const m = ler('sw.js').match(/var ARQUIVOS = (\[[^\]]*\])/);
  return JSON.parse(m[1].replace(/'/g, '"'));
}
function todos(dir, base = '') {
  let r = [];
  for (const n of fs.readdirSync(path.join(pasta, dir))) {
    const rel = base ? base + '/' + n : n, abs = path.join(pasta, dir, n);
    if (fs.statSync(abs).isDirectory()) { if (rel !== 'teste') r = r.concat(todos(path.join(dir, n), rel)); }
    else r.push(rel);
  }
  return r;
}

test('versão igual nos três lugares', () => {
  const a = ler('app.js').match(/APP_VERSION = '([\d.]+)'/)[1];
  const s = ler('sw.js').match(/VERSAO = '([\d.]+)'/)[1];
  const v = JSON.parse(ler('versoes.json')).versoes[0];
  assert.equal(a, s); assert.equal(v.versao, a);
  for (const k of ['data', 'hora', 'pt', 'en']) assert.ok(v[k], 'versoes.json sem ' + k);
});

// Review of 0.8.1: the news of the game on the shelf (catalogo.js, "atualizado") was older than the newest version note.
test('a novidade do jogo na estante não é mais velha que a versão do topo de versoes.json', () => {
  const w = {}; new Function('window', 'document', fs.readFileSync(path.join(pasta, '..', 'catalogo.js'), 'utf8'))(w, { querySelectorAll: () => [] });
  const jogo = w.BolinhoCatalogo.jogos.find(j => j.id === 'peluqueria');
  const MES = { Jan: 1, Fev: 2, Mar: 3, Abr: 4, Mai: 5, Jun: 6, Jul: 7, Ago: 8, Set: 9, Out: 10, Nov: 11, Dez: 12 };
  const [d, m, a] = JSON.parse(ler('versoes.json')).versoes[0].data.split('/');
  const versao = a + '-' + String(MES[m]).padStart(2, '0') + '-' + d.padStart(2, '0');
  assert.match(versao, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(jogo.atualizado && jogo.atualizado.data >= versao, 'catalogo.js: a novidade é de ' + (jogo.atualizado && jogo.atualizado.data) + ' e a versão do topo é de ' + versao);
});

test('sw.js guarda todos os arquivos que existem', () => {
  const lista = arquivosSW();
  for (const a of lista) if (a !== './' && a !== '../recursos.js') assert.ok(fs.existsSync(path.join(pasta, a)), 'falta no disco: ' + a);
  const publicados = todos('.').filter(f => /\.(js|css|html|json|svg|png|webp|jpe?g|woff2|webmanifest)$/.test(f))   // webp and jpg: the pictures of the new look (CA-11)
    .filter(f => f !== 'sw.js' && !/^meus\/.*\.(png|jpe?g|webp|svg)$/.test(f))
    // CA-15: the PNG copy of a listed WebP stays out of the list (only a device that cannot open WebP downloads it)
    .filter(f => !(/^(personagens|itens)\/.*\.png$/.test(f) && lista.includes(f.replace(/\.png$/, '.webp'))));
  for (const f of publicados) assert.ok(lista.includes(f), 'sw.js não guarda: ' + f);
});

// Christmas pack (docs/specs/peluqueria-natal.md, CA-8)
test('Natal CA-8: da versão 0.8.0 em diante, com as 10 imagens de Natal na lista do sw.js (e as cópias em PNG fora dela)', () => {
  const v = ler('app.js').match(/APP_VERSION = '([\d.]+)'/)[1].split('.').map(Number);
  assert.ok(v[0] > 0 || v[1] >= 8, 'versão ' + v.join('.'));
  const lista = arquivosSW();
  const novas = ['gorro-natal', 'chifres-rena', 'nariz-rena', 'barba-noel', 'real-gorro-natal', 'real-chifres-rena', 'real-nariz-rena', 'real-barba-noel'];
  for (const n of novas) {
    assert.ok(lista.includes('itens/' + n + '.webp'), 'sw.js não guarda itens/' + n + '.webp');
    assert.ok(!lista.includes('itens/' + n + '.png'), 'a cópia itens/' + n + '.png não entra na lista');
    assert.ok(fs.existsSync(path.join(pasta, 'itens', n + '.png')), 'falta a cópia itens/' + n + '.png');
  }
  for (const f of ['fundos/natal.jpg', 'fundos/real-natal.jpg']) assert.ok(lista.includes(f), 'sw.js não guarda ' + f);
  const nota = JSON.parse(ler('versoes.json')).versoes.find(x => x.versao === '0.8.0');
  assert.ok(nota && nota.pt && nota.en && nota.es, 'versoes.json sem a nota da 0.8.0 nos três idiomas');
});

for (const pagina of ['index.html'].concat(fs.existsSync(path.join(pasta, 'marcar.html')) ? ['marcar.html'] : [])) {
  test('CSP sem inline: ' + pagina, () => {
    const h = ler(pagina);
    assert.ok(h.includes('content="' + CSP + '"'), 'CSP diferente');
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(h), 'script inline');
    assert.ok(!/\sstyle="/i.test(h), 'style inline');
    assert.ok(!/\son[a-z]+="/i.test(h), 'evento inline');
  });
}

// docs/specs/peluqueria-crianca-sozinha.md, CA-14
test('Criança sozinha CA-14: da versão 0.9.0 em diante, com a nota nos três idiomas e sem os arquivos da tela antiga', () => {
  const v = ler('app.js').match(/APP_VERSION = '([\d.]+)'/)[1].split('.').map(Number);
  assert.ok(v[0] > 0 || v[1] >= 9, 'versão ' + v.join('.'));
  const nota = JSON.parse(ler('versoes.json')).versoes.find(x => x.versao === '0.9.0');
  assert.ok(nota && nota.pt && nota.en && nota.es, 'versoes.json sem a nota da 0.9.0 nos três idiomas');
  const pagina = ler('index.html');
  for (const id of ['flutuantes', 'btAjuda', 'ajuda', 'contagem', 'numero']) assert.ok(!pagina.includes('id="' + id + '"'), 'a página ainda tem #' + id);
});

test('Peluqueria aparece na estante do Bolinho de Chuva e obedece o interruptor', () => {
  const rec = JSON.parse(fs.readFileSync(path.join(pasta, '..', 'recursos-do-app.json'), 'utf8'));
  const r = rec.recursos.find(x => x.id === 'peluqueria');
  assert.ok(r, 'sem entrada em recursos-do-app.json');
  assert.equal(r.pagina, 'peluqueria/');
  assert.ok(r.nome.pt && r.nome.en);
  assert.ok(fs.readFileSync(path.join(pasta, '..', 'catalogo.js'), 'utf8').includes("url: '/kids/peluqueria/'"));
  assert.ok(ler('index.html').includes('data-recurso="peluqueria"'));
});

test('documentos da pasta existem', () => {
  for (const f of ['LEIA-ME.md', 'CREDITOS.md', 'PENDENCIAS.md', 'meus/LEIA-ME.md', 'musicas/LEIA-ME.md']) assert.ok(fs.existsSync(path.join(pasta, f)), 'falta ' + f);
});

test('CSS: todo "inset" vem junto com top/right/bottom/left (TV LG antiga não entende inset)', () => {
  const css = ler('estilo.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const regras = css.split('}').filter(r => /(^|[;{\s])inset\s*:/.test(r));
  for (const r of regras) assert.ok(/(^|[;{\s])top\s*:/.test(r) && /(^|[;{\s])left\s*:/.test(r) && /(^|[;{\s])right\s*:/.test(r) && /(^|[;{\s])bottom\s*:/.test(r), 'sem top/left/right/bottom: ' + r.trim().slice(0, 80));
});
