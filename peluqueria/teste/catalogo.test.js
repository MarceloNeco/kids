// Catalogues of the Peluqueria (characters, items, backgrounds): node --test peluqueria/teste/catalogo.test.js
// Spec sheet: docs/specs/peluqueria-visual-novo.md (CA-1 to CA-4 with the real data, CA-3, CA-11).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const P = require('../jogo.js');
const pasta = path.resolve(__dirname, '..');
const json = f => JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8'));
const peso = f => fs.statSync(path.join(pasta, f)).size;

// id: [tipo, estilo]
const PERS = { 'cao-desenho': ['bicho', 'desenho'], 'gato-desenho': ['bicho', 'desenho'], 'leao-desenho': ['bicho', 'desenho'], 'coelho-desenho': ['bicho', 'desenho'], 'panda-desenho': ['bicho', 'desenho'],
  'macaco-desenho': ['bicho', 'desenho'], 'raposa-desenho': ['bicho', 'desenho'], 'porco-desenho': ['bicho', 'desenho'], 'cao-real': ['bicho', 'real'], 'gato-real': ['bicho', 'real'], 'coelho-real': ['bicho', 'real'],
  'leao-real': ['bicho', 'real'], 'panda-real': ['bicho', 'real'], 'alpaca-real': ['bicho', 'real'], 'cavalo-real': ['bicho', 'real'], 'coala-real': ['bicho', 'real'], 'homem-desenho': ['homem', 'desenho'],
  'homem2-desenho': ['homem', 'desenho'], 'homem3-desenho': ['homem', 'desenho'], 'mulher-desenho': ['mulher', 'desenho'], 'mulher2-desenho': ['mulher', 'desenho'], 'mulher3-desenho': ['mulher', 'desenho'] };
// id: [estilo, grupo, lugar]
const ITENS = { sorvete: ['desenho', 'todos', 'boca'], pirulito: ['desenho', 'todos', 'boca'], 'oculos-escuros': ['desenho', 'todos', 'olhos'], bone: ['desenho', 'todos', 'cabeca'], 'chapeu-festa': ['desenho', 'todos', 'cabeca'],
  coroa: ['desenho', 'todos', 'cabeca'], 'nariz-palhaco': ['desenho', 'todos', 'nariz'], 'peruca-colorida': ['desenho', 'todos', 'peruca'], cartola: ['desenho', 'homem', 'cabeca'], gravata: ['desenho', 'homem', 'pescoco'],
  'gravata-longa': ['desenho', 'homem', 'pescoco'], bigode: ['desenho', 'homem', 'bigode'], barba: ['desenho', 'homem', 'queixo'], 'peruca-loira': ['desenho', 'mulher', 'cabelo'], laco: ['desenho', 'mulher', 'enfeite'],
  tiara: ['desenho', 'mulher', 'cabeca'], colar: ['desenho', 'mulher', 'pescoco'], 'real-peruca-oculos': ['real', 'todos', 'peruca'], 'real-gravata': ['real', 'todos', 'pescoco'], 'real-sorvete': ['real', 'todos', 'boca'],
  'real-oculos-escuros': ['real', 'todos', 'olhos'], 'real-bone': ['real', 'todos', 'cabeca'], 'real-chapeu-festa': ['real', 'todos', 'cabeca'], 'real-coroa': ['real', 'todos', 'cabeca'], 'real-cartola': ['real', 'todos', 'cabeca'],
  'real-laco': ['real', 'todos', 'enfeite'], 'real-bigode': ['real', 'todos', 'bigode'] };
const FUNDOS = { parque: 'desenho', salao: 'desenho', praia: 'desenho', festa: 'desenho', floresta: 'desenho', circo: 'desenho', 'real-sala': 'real', 'real-jardim': 'real', 'real-estudio': 'real', 'real-praia': 'real' };
const KB = 1024, LIMITE = { personagem: 160 * KB, pisca: 25 * KB, fundo: 100 * KB, item: 110 * KB, total: 6 * KB * KB };

const personagens = () => json('personagens/personagens.json'), itens = () => json('itens/itens.json'), fundos = () => json('fundos/fundos.json');
const tipoDe = c => c.tipo !== 'bicho' ? 'pessoas' : c.estilo;

test('22 personagens: 8 bichos em desenho, 8 de verdade, 3 homens e 3 mulheres, todos válidos e com as duas imagens', () => {
  const lista = personagens();
  assert.deepEqual(lista.map(c => c.id).sort(), Object.keys(PERS).sort());
  for (const c of lista) {
    const v = P.validarCenario(c);
    assert.ok(v, 'inválido: ' + c.id);
    assert.deepEqual([v.tipo, v.estilo], PERS[c.id], c.id);
    assert.ok(v.nome.pt && v.nome.en && v.nome.es, c.id + ' sem nome nos três idiomas');
    assert.deepEqual([v.largura, v.altura], [768, 1024], c.id);
    assert.match(c.arquivo, /\.webp$/); assert.match(c.pisca, /-pisca\.webp$/);
    assert.ok(v.pisca && v.olhos, c.id + ' sem olhos fechados');
    for (const f of [c.arquivo, c.pisca]) assert.ok(fs.existsSync(path.join(pasta, 'personagens', f)), 'falta personagens/' + f);
  }
  const conta = t => lista.filter(c => tipoDe(c) === t).length;
  assert.deepEqual([conta('desenho'), conta('real'), lista.filter(c => c.tipo === 'homem').length, lista.filter(c => c.tipo === 'mulher').length], [8, 8, 3, 3]);
});

test('CA-3: nenhuma pessoa em estilo realista', () => {
  for (const c of personagens()) if (c.tipo !== 'bicho') assert.equal(c.estilo, 'desenho', c.id);
});

test('27 itens (17 em desenho, 10 de verdade), todos válidos, com estilo, grupo e lugar', () => {
  const lista = itens();
  assert.deepEqual(lista.map(i => i.id).sort(), Object.keys(ITENS).sort());
  for (const i of lista) {
    const v = P.validarItem(i);
    assert.ok(v, 'inválido: ' + i.id);
    assert.deepEqual([v.estilo, v.grupo, v.lugar], ITENS[i.id], i.id);
    assert.ok(v.nome.pt && v.nome.en && v.nome.es, i.id + ' sem nome nos três idiomas');
    assert.match(i.arquivo, /\.webp$/);
    assert.ok(fs.existsSync(path.join(pasta, 'itens', i.arquivo)), 'falta itens/' + i.arquivo);
  }
  assert.equal(lista.filter(i => i.estilo === 'desenho').length, 17);
  assert.ok(lista.every(i => i.estilo === 'desenho' || i.grupo === 'todos'), 'item de verdade só cai em bicho: grupo todos');
});

test('10 fundos (6 em desenho, 4 de verdade), todos válidos', () => {
  const lista = fundos();
  assert.deepEqual(lista.map(f => f.id).sort(), Object.keys(FUNDOS).sort());
  for (const f of lista) {
    const v = P.validarFundo(f);
    assert.ok(v, 'inválido: ' + f.id);
    assert.equal(v.estilo, FUNDOS[f.id], f.id);
    assert.ok(v.enfeite.length >= 1, f.id + ' sem nada que se mexe');
    assert.match(f.arquivo, /\.jpg$/);
    assert.ok(fs.existsSync(path.join(pasta, 'fundos', f.arquivo)), 'falta fundos/' + f.arquivo);
  }
});

test('CA-3: todo item tem onde cair e todo personagem tem o que receber', () => {
  const pers = personagens().map(P.validarCenario), its = itens().map(P.validarItem);
  for (const c of pers) {
    const n = its.filter(i => P.combina(c, i)).length;
    assert.ok(n >= 7, c.id + ' só recebe ' + n + ' itens');
    for (const l of ['cabeca', 'olhos', 'boca', 'pescoco']) assert.ok(c.lugares[l], c.id + ' sem ' + l);
  }
  for (const i of its) {
    const n = pers.filter(c => P.combina(c, i)).length;
    assert.ok(n >= 3, i.id + ' só cai em ' + n + ' personagens');
  }
  // item de homem tem lugar em todo homem; item de mulher em toda mulher
  for (const i of its.filter(i => i.grupo !== 'todos')) for (const c of pers.filter(c => c.tipo === i.grupo)) assert.ok(P.combina(c, i), i.id + ' não cai em ' + c.id);
  // nenhum personagem tem lugar que nenhum item dele usa
  for (const c of pers) for (const l of Object.keys(c.lugares)) assert.ok(its.some(i => i.lugar === l && P.combina(c, i)), c.id + ': lugar ' + l + ' sem item');
});

test('lugares fazem sentido (de cima para baixo: cabeça, olhos, boca, pescoço) e ficam dentro da imagem', () => {
  for (const c of personagens()) {
    const L = c.lugares;
    assert.ok(L.cabeca.y < L.olhos.y && L.olhos.y < L.boca.y && L.boca.y < L.pescoco.y, c.id);
    if (L.nariz) assert.ok(L.olhos.y < L.nariz.y && L.nariz.y < L.boca.y, c.id + ' nariz');
    if (L.bigode) assert.ok(L.olhos.y < L.bigode.y && L.bigode.y <= L.boca.y, c.id + ' bigode');
    if (L.queixo) assert.ok(L.queixo.y > L.boca.y && L.queixo.y < L.pescoco.y, c.id + ' queixo');
    if (L.enfeite) assert.ok(L.enfeite.y < L.olhos.y, c.id + ' enfeite');
    for (const l of ['peruca', 'cabelo']) if (L[l]) assert.ok(Math.abs(L[l].y - L.olhos.y) <= 0.08 && Math.abs(L[l].x - L.olhos.x) < 0.02, c.id + ' ' + l);
    for (const l of Object.keys(L)) assert.ok(Math.abs(L[l].x - 0.5) < 0.25, c.id + ' ' + l + ' longe do meio');
  }
});

test('CA-11: peso de cada imagem e do conjunto', () => {
  let total = 0;
  for (const c of personagens()) {
    const a = peso('personagens/' + c.arquivo), b = peso('personagens/' + c.pisca); total += a + b;
    assert.ok(a <= LIMITE.personagem, c.arquivo + ' pesa ' + a);
    assert.ok(b <= LIMITE.pisca, c.pisca + ' pesa ' + b);
  }
  for (const i of itens()) { const a = peso('itens/' + i.arquivo); total += a; assert.ok(a <= LIMITE.item, i.arquivo + ' pesa ' + a); }
  for (const f of fundos()) { const a = peso('fundos/' + f.arquivo); total += a; assert.ok(a <= LIMITE.fundo, f.arquivo + ' pesa ' + a); }
  assert.ok(total <= LIMITE.total, 'conjunto pesa ' + total);
});

test('CA-11: nas pastas só há o que os catálogos citam, e nada do visual antigo', () => {
  const citados = {
    personagens: personagens().flatMap(c => [c.arquivo, c.pisca]).concat('personagens.json'),
    itens: itens().map(i => i.arquivo).concat('itens.json'),
    fundos: fundos().map(f => f.arquivo).concat('fundos.json')
  };
  // CA-15: every WebP of a character or an item has its PNG copy beside it, for devices that cannot open WebP
  for (const d of ['personagens', 'itens']) citados[d] = citados[d].concat(citados[d].filter(f => /\.webp$/.test(f)).map(f => f.replace(/\.webp$/, '.png')));
  for (const d of Object.keys(citados)) assert.deepEqual(fs.readdirSync(path.join(pasta, d)).sort(), citados[d].slice().sort(), d);
  assert.ok(!fs.existsSync(path.join(pasta, 'cenarios')), 'a pasta cenarios/ (visual antigo) ainda existe');
  const sw = fs.readFileSync(path.join(pasta, 'sw.js'), 'utf8');
  assert.ok(!/cenarios\/|itens\/[a-z-]+\.svg/.test(sw.match(/var ARQUIVOS = \[[^\]]*\]/)[0]), 'sw.js ainda cita imagem antiga');
});

test('CA-11: cada imagem tem a origem em CREDITOS.md', () => {
  const cred = fs.readFileSync(path.join(pasta, 'CREDITOS.md'), 'utf8');
  const falta = [];
  for (const c of personagens()) for (const f of [c.arquivo, c.pisca]) if (!cred.includes('`personagens/' + f + '`')) falta.push('personagens/' + f);
  for (const i of itens()) if (!cred.includes('`itens/' + i.arquivo + '`')) falta.push('itens/' + i.arquivo);
  for (const f of fundos()) if (!cred.includes('`fundos/' + f.arquivo + '`')) falta.push('fundos/' + f.arquivo);
  assert.deepEqual(falta, []);
  assert.ok(!/cenarios\//.test(cred), 'CREDITOS.md ainda cita a pasta cenarios/');
});

test('CA-1, CA-2 e CA-4 com os catálogos de verdade: nunca mistura estilo, nunca troca o grupo, cada botão só mostra o seu', () => {
  const pers = personagens().map(P.validarCenario), its = itens().map(P.validarItem), fds = fundos().map(P.validarFundo);
  let quedas = 0;
  for (const nivel of ['crianca', 'normal', 'maluco']) for (let sem = 1; sem <= 30; sem++) for (const m of P.MODALIDADES) {
    const q = P.criarRodada({ nivel, cenarios: pers, itens: its, fundos: fds, modalidade: m, semente: sem }).quedas, onde = m + '/' + nivel + '/' + sem;
    assert.equal(q.length, 10, onde);
    for (const x of q) {
      quedas++;
      assert.ok(x.item.estilo === x.cenario.estilo && x.fundo.estilo === x.cenario.estilo, onde + ': ' + x.item.id + ' em ' + x.cenario.id + ' com ' + x.fundo.id);
      if (x.cenario.tipo !== 'bicho') assert.ok(x.item.grupo === 'todos' || x.item.grupo === x.cenario.tipo, onde + ': ' + x.item.id + ' em ' + x.cenario.id);
      if (m !== 'tudo') assert.equal(tipoDe(x.cenario), m, onde + ': ' + x.cenario.id);
      assert.ok(x.cenario.lugares[x.lugar], onde);
    }
    if (m === 'tudo') assert.ok(new Set(q.map(x => tipoDe(x.cenario))).size >= 2, onde);
    for (let k = 1; k < q.length; k++) assert.ok(q[k].cenario !== q[k - 1].cenario && q[k].item !== q[k - 1].item, onde + ': repetiu em seguida');
  }
  assert.equal(quedas, 3600);
});

test('carregar lê os três catálogos, a imagem de olhos fechados e ignora meus/ quebrado', async () => {
  global.self = global;
  global.Peluqueria = P;
  global.Image = class { set src(v) { this._s = v; setTimeout(() => (/faltando/.test(v) ? this.onerror && this.onerror() : this.onload && this.onload()), 0); } get src() { return this._s; } };
  const falsos = {
    'meus/cenarios.json': '{{{',
    'meus/itens.json': JSON.stringify([{ id: 'mal', nome: 'Mal', arquivo: '../x.png', lugar: 'cabeca', encaixe: { x: 0.5, y: 0.5 } }, { id: 'sumiu', nome: 'Sumiu', arquivo: 'faltando.png', lugar: 'cabeca', encaixe: { x: 0.5, y: 0.5 } }])
  };
  global.fetch = async (url) => {
    const u = url.replace(/\?.*$/, '');
    const corpo = u in falsos ? falsos[u] : fs.readFileSync(path.join(pasta, u), 'utf8');
    return { ok: true, text: async () => corpo };
  };
  delete require.cache[require.resolve('../cenarios.js')]; delete require.cache[require.resolve('../itens.js')];
  const C = require('../cenarios.js'), I = require('../itens.js');
  const c = await C.carregar(), i = await I.carregar(), f = await C.carregarFundos();
  assert.equal(c.jogo.length, 22); assert.equal(i.jogo.length, 27); assert.equal(f.length, 10);
  assert.deepEqual(c.meus, []); assert.deepEqual(i.meus, []);
  assert.ok(C.avisos.length >= 1 && I.avisos.length >= 2, JSON.stringify([C.avisos, I.avisos]));
  assert.ok(c.jogo[0].img && c.jogo[0].src.startsWith('personagens/'));
  assert.ok(c.jogo.every(x => x.imgPisca), 'personagem sem a imagem de olhos fechados carregada');
  assert.ok(f.every(x => x.img && x.src.startsWith('fundos/')));
  assert.ok(i.jogo.every(x => x.src.startsWith('itens/')));
});

test('imagem do dono (meus/) entra marcada como dele e sem piscar', async () => {
  global.self = global;
  global.Peluqueria = P;
  global.Image = class { set src(v) { this._s = v; setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._s; } };
  global.fetch = async (url) => {
    const u = url.replace(/\?.*$/, '');
    const corpo = u === 'meus/cenarios.json' ? JSON.stringify([{ id: 'foto', nome: 'Foto', arquivo: 'foto.jpg', largura: 960, altura: 803, lugares: { cabeca: { x: 0.5, y: 0.17, tam: 0.4 } } }]) : fs.readFileSync(path.join(pasta, u), 'utf8');
    return { ok: true, text: async () => corpo };
  };
  delete require.cache[require.resolve('../cenarios.js')];
  const C = require('../cenarios.js');
  const c = await C.carregar();
  assert.equal(c.meus.length, 1);
  assert.equal(c.meus[0].meu, true);
  assert.ok(!c.meus[0].imgPisca && c.meus[0].src === 'meus/foto.jpg');
  assert.ok(c.jogo.every(x => !x.meu));
});
