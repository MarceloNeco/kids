// Shared "Jogar pertinho" screens piece pertinho-tela.js (spec docs/specs/pertinho-tela.md).
// Run from the repository root: node --test teste/pertinho-tela.test.js
// The whole exchange between two tabs runs in batalha-naval/teste/pertinho.test.js and quem-e/teste/pertinho.test.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const GAMES = ['batalha-naval', 'quem-e'];
const GAME_KEYS = ['criarTitulo', 'criarDica', 'criarStatus', 'lerRespostaTitulo', 'lerRespostaDica', 'entrarDica', 'cameraNegada',
  'lidoResposta', 'respostaTitulo', 'respostaDica', 'respostaStatus', 'aindaNao', 'avisoVersao', 'avisoResposta', 'avisoOferta',
  'avisoLixo', 'avisoOutro', 'erroSemRedeTitulo', 'erroSemRede', 'erroTitulo', 'erroOutro', 'tentar', 'falhouTitulo', 'falhouTexto'];

// loads pertinho-tela.js with fake elements and a fake pertinho.js / qr.js that record what the piece asks for
function load(over) {
  const els = {}, shown = [], windows = [], log = { offers: 0, closed: 0 };
  const el = (id) => els[id] || (els[id] = { id, textContent: '', value: '', hidden: false, open: false, width: 0, height: 0, on: {},
    addEventListener(t, f) { this.on[t] = f; } });
  const P = {
    deCodigo(txt) {
      if (/^BN9/.test(txt)) { const e = new Error('v'); e.codigo = 'versao'; throw e; }
      if (/^BN1O/.test(txt)) return { type: 'offer' };
      if (/^BN1R/.test(txt)) return { type: 'answer' };
      const e = new Error('x'); e.codigo = 'lixo'; throw e;
    },
    criar() { log.offers++; return Promise.resolve({ codigo: 'BN1OABC', aberta: new Promise(() => {}), aceitar: () => Promise.resolve(), fechar() { log.closed++; } }); },
    entrar() { return Promise.resolve({ codigo: 'BN1RXYZ', aberta: new Promise(() => {}), fechar() { log.closed++; } }); }
  };
  const Q = { desenhar: () => Promise.resolve({ lado: 25 }), ler: () => Promise.resolve({ parar() {} }) };
  const ctx = { Promise, setTimeout, clearTimeout, String, BNPertinho: P, BNQR: Q,
    navigator: {}, document: { hidden: false, getElementById: el } };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('pertinho-tela.js'), ctx);
  const t = (pt) => pt;
  // every word the game gives, as its own key (so the test sees which one is on screen)
  const textos = {};
  for (const k of GAME_KEYS) textos[k] = [k];
  textos.criarDica = (s) => (s.religar ? 'criarDica-religar' : 'criarDica');
  Object.assign(textos, (over && over.textos) || {});
  const op = Object.assign({}, over || {}, { t, textos, mostrar: (id) => shown.push(id), janela: (j) => windows.push(j), espera: { abrir: 50, dica: 50 } });
  return { tela: ctx.BolinhoPertinhoTela.iniciar(op), els, shown, windows, log };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

test('CA-1: both games load ../pertinho-tela.js after ../qr.js and keep it on the device', () => {
  for (const g of GAMES) {
    const html = read(g + '/index.html');
    const qr = html.indexOf('src="../qr.js"'), tela = html.indexOf('src="../pertinho-tela.js"'), app = html.indexOf('src="app.js"');
    assert.ok(qr > 0 && tela > qr && app > tela, g + ': ../pertinho-tela.js between ../qr.js and app.js');
    assert.match(read(g + '/sw.js'), /'\.\.\/qr\.js', '\.\.\/pertinho-tela\.js'/, g + '/sw.js keeps it for offline');
  }
});

test('CA-2: the exchange lives only in the piece; each game keeps its own words', () => {
  for (const g of GAMES) {
    const app = read(g + '/app.js');
    assert.match(app, /BolinhoPertinhoTela\.iniciar\(/, g + ' uses the piece');
    for (const f of ['function telaCodigo', 'function abrirLeitor', 'function lerCodigo', 'function limparPerto', 'function falhouPerto', 'function erroPerto'])
      assert.ok(!app.includes(f), g + ' still has ' + f);
    for (const k of ['criarTitulo', 'avisoLixo', 'falhouTexto', 'tentar']) assert.match(app, new RegExp(k + ':'), g + ' gives ' + k);
  }
});

test('CA-3: who creates sees the offer code; the game hook sees the try; the game words are on screen', async () => {
  const seen = [];
  const x = load({ aoComecar: (s) => seen.push(s.papel + ':' + (s.religar || '-')) });
  x.tela.criar(2, null);
  assert.deepEqual(seen, ['criar:-']);
  assert.equal(x.shown.at(-1), 'pertoCodigo');
  assert.equal(x.els.pertoCodTitulo.textContent, 'criarTitulo'); assert.equal(x.els.pertoCodDica.textContent, 'criarDica');
  await tick(); await tick();
  assert.equal(x.els.pertoCodTexto.textContent, 'BN1OABC'); assert.equal(x.els.pertoCodStatus.textContent, 'criarStatus');
  assert.equal(x.els.btPertoLerResposta.hidden, false); assert.equal(x.els.pertoQR.hidden, false);
  assert.equal(x.tela.atual().codigo, 'BN1OABC');
  x.tela.criar(2, 'match');
  assert.equal(x.els.pertoCodDica.textContent, 'criarDica-religar', 'a word can depend on the try');
  x.tela.largar();
});

test('CA-4: a code with the game prefix is taken; another game code or junk warns and is not taken', async () => {
  const x = load({ prefixo: 'QE', outro: /^BN\d/ });
  x.tela.entrar(null);
  assert.equal(x.shown.at(-1), 'pertoLer');
  assert.equal(x.tela.lerCodigo('BN1OABC'), false); assert.equal(x.els.pertoLerStatus.textContent, 'avisoOutro');
  assert.equal(x.tela.lerCodigo('nada'), false); assert.equal(x.els.pertoLerStatus.textContent, 'avisoLixo');
  assert.equal(x.tela.lerCodigo('QEBN9OABC'), false); assert.equal(x.els.pertoLerStatus.textContent, 'avisoVersao');
  assert.equal(x.tela.lerCodigo('QE BN1R xyz'), false); assert.equal(x.els.pertoLerStatus.textContent, 'avisoResposta');
  assert.equal(x.tela.lerCodigo(' qe bn1o abc '), true);
  assert.equal(x.els.pertoLerStatus.textContent, '✅ Código lido! Preparando a resposta…', 'a shared word from the piece');
  await tick(); await tick();
  assert.equal(x.els.pertoCodTexto.textContent, 'QEBN1RXYZ', 'the answer shown carries the prefix');
  assert.equal(x.els.pertoCodTitulo.textContent, 'respostaTitulo');
  x.tela.largar();
});

test('CA-5: without a prefix the code goes as it was read; another game code is junk', () => {
  const x = load();
  x.tela.entrar(null);
  assert.equal(x.tela.lerCodigo('QEBN1OABC'), false); assert.equal(x.els.pertoLerStatus.textContent, 'avisoLixo');
  assert.equal(x.tela.lerCodigo('BN1OABC'), true);
  x.tela.largar();
});

test('CA-6: cancel goes to the game when it takes care of it, otherwise to the "perto" screen; "largar" changes no screen', () => {
  let asked = 0;
  const x = load({ aoCancelar: (s) => { asked++; return s.religar === 'match'; } });
  x.tela.criar(1, null); x.tela.cancelar();
  assert.equal(x.shown.at(-1), 'perto'); assert.equal(x.tela.atual(), null);
  x.tela.criar(1, 'match'); const before = x.shown.length; x.els.btPertoCancelar1.on.click();
  assert.equal(x.shown.length, before, 'the game showed its own screen'); assert.equal(asked, 2);
  x.tela.entrar(null); const n = x.shown.length; x.tela.largar();
  assert.equal(x.shown.length, n); assert.equal(x.tela.atual(), null);
});

test('CA-7: no link in time opens the game warning with Try again and Back', async () => {
  const x = load();
  x.tela.criar(1, null); await tick(); await tick();
  x.els.btPertoLerResposta.on.click();
  assert.equal(x.tela.atual().etapa, 'lerResposta');
  assert.equal(x.tela.lerCodigo('BN1RXYZ'), true);
  assert.equal(x.els.pertoLerStatus.textContent, 'lidoResposta');
  await new Promise((r) => setTimeout(r, 120));
  const j = x.windows.at(-1);
  assert.equal(j.titulo, 'falhouTitulo'); assert.equal(j.texto, 'falhouTexto');
  assert.deepEqual(j.botoes.map((b) => b.t), ['tentar', 'Voltar']);
  assert.equal(x.tela.atual(), null);
  j.botoes[0].fn();
  assert.equal(x.tela.atual().papel, 'criar', 'try again starts over');
  x.tela.largar();
});
