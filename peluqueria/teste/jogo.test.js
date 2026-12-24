// Testes do motor puro da Peluqueria: node --test peluqueria/teste/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../jogo.js');

const LUG = { cabeca: { x: 0.5, y: 0.22, tam: 0.4, rot: 0 }, olhos: { x: 0.5, y: 0.36, tam: 0.34, rot: 0 }, nariz: { x: 0.5, y: 0.47, tam: 0.1, rot: 0 }, boca: { x: 0.5, y: 0.56, tam: 0.26, rot: 0 } };
const cen = id => ({ id, nome: id, arquivo: id + '.svg', largura: 1000, altura: 1000, lugares: LUG });
const ite = (id, lugar) => ({ id, nome: id, arquivo: id + '.svg', lugar: lugar || 'cabeca', encaixe: { x: 0.5, y: 0.85 } });
const CENS = Array.from({ length: 12 }, (_, i) => cen('c' + i));
const ITENS = Array.from({ length: 12 }, (_, i) => ite('i' + i));

function rodada(nivel, extra) { return P.criarRodada(Object.assign({ nivel, cenarios: CENS, itens: ITENS, semente: 7 }, extra || {})); }
function ateAlvo(e) { const q = e.quedas[e.i]; const n = P.NIVEIS[e.nivel]; return (q.cenario.lugares[q.lugar].y - P.TOPO) / (n.vel * (1 + 0.05 * e.i)); }
function perfeitoCrianca(e) { P.avancar(e, ateAlvo(e)); return P.parar(e); }
function longe(e) { P.avancar(e, 100); }

test('limites das categorias', () => {
  assert.equal(P.pontuar(0.03, 0, 'normal'), 'PERFEITO');
  assert.equal(P.pontuar(0.0301, 0, 'normal'), 'BOM');
  assert.equal(P.pontuar(0.08, 0, 'normal'), 'BOM');
  assert.equal(P.pontuar(0.0801, 0, 'normal'), 'QUASE');
  assert.equal(P.pontuar(0.15, 0, 'normal'), 'QUASE');
  assert.equal(P.pontuar(0.1501, 0, 'normal'), 'LONGE');
  assert.equal(P.pontuar(0.045, 0, 'crianca'), 'PERFEITO');
  assert.equal(P.pontuar(0.025, 0, 'maluco'), 'BOM');
});

test('giro derruba um degrau no Maluco', () => {
  assert.equal(P.pontuar(0, 26, 'maluco'), 'BOM');
  assert.equal(P.pontuar(0, 25, 'maluco'), 'PERFEITO');
  assert.equal(P.pontuar(0.1, 30, 'maluco'), 'LONGE');
  assert.equal(P.pontuar(0, 90, 'normal'), 'PERFEITO');
});

test('Criança parada na hora certa dá PERFEITO', () => {
  const e = rodada('crianca');
  const r = perfeitoCrianca(e);
  assert.equal(r.categoria, 'PERFEITO');
  assert.equal(r.pontos, 100);
  assert.ok(r.distancia < 1e-9);
});

test('multiplicador sobe até ×3 e zera', () => {
  const e = rodada('crianca');
  const vistos = [];
  for (let k = 0; k < 6; k++) { vistos.push(perfeitoCrianca(e).pontos); P.proxima(e); }
  assert.deepEqual(vistos, [100, 150, 200, 250, 300, 300]);
  longe(e);
  assert.equal(e.resultados[6].categoria, 'LONGE');
  assert.equal(e.mult, 1);
  P.proxima(e);
  assert.equal(perfeitoCrianca(e).pontos, 100);
  assert.equal(e.pontos, 100 + 150 + 200 + 250 + 300 + 300 + 100);
});

test('velocidade +5 % por queda', () => {
  const e = rodada('crianca');
  const y = P.posicao(e.quedas[0], 'crianca', 9, 1).y;
  assert.ok(Math.abs((y - P.TOPO) - 0.22 * 1.45) < 1e-9);
});

test('item que sai sem toque é LONGE', () => {
  const e = rodada('normal');
  longe(e);
  assert.equal(e.resultados[0].categoria, 'LONGE');
  assert.equal(e.resultados[0].pontos, 0);
  assert.equal(e.fase, 'parado');
  assert.equal(P.parar(e), null);
});

test('avancar não anda fora da fase caindo', () => {
  const e = rodada('crianca');
  P.parar(e); const t = e.t;
  P.avancar(e, 5);
  assert.equal(e.t, t);
});

test('rodada tem 10 quedas e termina', () => {
  const e = rodada('normal');
  assert.equal(e.quedas.length, P.QUEDAS);
  for (let k = 0; k < 10; k++) { assert.equal(e.fase, 'caindo'); P.parar(e); P.proxima(e); }
  assert.equal(e.fase, 'fim');
  assert.equal(e.resultados.length, 10);
});

test('sorteio sem repetir seguidos e repetível', () => {
  const a = P.sortear(CENS, ITENS, 10, P.aleatorio(7));
  const b = P.sortear(CENS, ITENS, 10, P.aleatorio(7));
  assert.deepEqual(a.map(q => q.cenario.id + q.item.id), b.map(q => q.cenario.id + q.item.id));
  for (let k = 1; k < a.length; k++) {
    assert.notEqual(a[k].cenario.id, a[k - 1].cenario.id);
    assert.notEqual(a[k].item.id, a[k - 1].item.id);
  }
});

test('item só vai para cenário com o lugar dele', () => {
  const soCabeca = Object.assign(cen('sc'), { lugares: { cabeca: LUG.cabeca } });
  const comNariz = Object.assign(cen('cn'), { lugares: { nariz: LUG.nariz } });
  const q = P.sortear([soCabeca, comNariz], [ite('nz', 'nariz'), ite('nz2', 'nariz')], 10, P.aleatorio(3));
  assert.equal(q.length, 10);
  for (const x of q) { assert.equal(x.cenario.id, 'cn'); assert.equal(x.lugar, 'nariz'); }
});

test('estrelas nos limites', () => {
  const com = n => ({ resultados: Array.from({ length: 10 }, (_, i) => ({ categoria: i < n ? (i % 2 ? 'BOM' : 'PERFEITO') : 'QUASE' })) });
  assert.equal(P.estrelas(com(7)), 3);
  assert.equal(P.estrelas(com(6)), 2);
  assert.equal(P.estrelas(com(4)), 2);
  assert.equal(P.estrelas(com(3)), 1);
  assert.equal(P.estrelas(com(1)), 1);
  assert.equal(P.estrelas(com(0)), 0);
});

test('Normal balança de lado e Maluco gira', () => {
  const e = rodada('normal');
  const xs = [0, 0.3, 0.6, 0.9, 1.2].map(t => P.posicao(e.quedas[0], 'normal', 0, t).x);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 0.05);
  assert.ok(Math.max(...xs) <= 0.5 + 0.08 + 1e-9 && Math.min(...xs) >= 0.5 - 0.08 - 1e-9);
  const m = rodada('maluco');
  const rs = [0, 0.2, 0.4, 0.6].map(t => P.posicao(m.quedas[0], 'maluco', 0, t).rot);
  assert.ok(Math.max(...rs) - Math.min(...rs) > 20);
  assert.ok(rs.every(r => Math.abs(r) <= 40 + 1e-9));
  assert.equal(P.posicao(rodada('crianca').quedas[0], 'crianca', 0, 3).x, 0.5);
});

test('distância usa o lado menor da imagem', () => {
  const c = Object.assign(cen('larga'), { largura: 2000, altura: 1000 });
  const d = P.distancia({ x: 0.55, y: 0.5 }, { x: 0.5, y: 0.5 }, c);
  assert.ok(Math.abs(d - 0.1) < 1e-9);
});

// CA-14 (docs/specs/peluqueria-visual-novo.md): the new characters are taller than wide; the time window to stop the item stays
// the one of the old square drawings (Criança: PERFEITO up to 0.03 x 1.5 / 0.22 = 0.2045 s before or after the right moment)
test('a janela de tempo do PERFEITO é a mesma em imagem alta e em imagem quadrada', () => {
  const parada = (largura, altura, erro) => {
    const c = Object.assign(cen('x'), { largura, altura });
    const e = P.criarRodada({ nivel: 'crianca', cenarios: [c], itens: ITENS, semente: 7 });
    P.avancar(e, ateAlvo(e) + erro);
    return P.parar(e).categoria;
  };
  for (const [w, h] of [[1000, 1000], [768, 1024], [2000, 1000]]) {
    assert.equal(parada(w, h, 0.19), 'PERFEITO', w + 'x' + h + ' 0.19 s late');
    assert.equal(parada(w, h, -0.19), 'PERFEITO', w + 'x' + h + ' 0.19 s early');
    assert.equal(parada(w, h, 0.22), 'BOM', w + 'x' + h + ' 0.22 s late');
    assert.equal(parada(w, h, -0.22), 'BOM', w + 'x' + h + ' 0.22 s early');
  }
});

test('validação rejeita entradas ruins', () => {
  const bom = cen('cachorro');
  const limpo = P.validarCenario(bom);
  assert.deepEqual(limpo, bom);
  const ruins = [
    { arquivo: '../x.png' }, { arquivo: 'a/b.png' }, { arquivo: 'x.exe' }, { arquivo: 'x..png' },
    { lugares: { cabeca: Object.assign({}, LUG.cabeca, { x: 1.2 }) } },
    { lugares: { cabeca: Object.assign({}, LUG.cabeca, { tam: 0 }) } },
    { lugares: { cabeca: Object.assign({}, LUG.cabeca, { rot: 60 }) } },
    { lugares: { pe: LUG.cabeca } }, { lugares: {} },
    { nome: 'x'.repeat(31) }, { id: 'A B' }, { largura: 0 }, { altura: 9000 }
  ];
  for (const r of ruins) assert.equal(P.validarCenario(Object.assign(cen('c'), r)), null, JSON.stringify(r));
  assert.equal(P.validarCenario(null), null);
  assert.equal(P.validarCenario('x'), null);
  assert.ok(P.validarCenario(Object.assign(cen('c'), { nome: { pt: 'Cão', en: 'Dog' } })));
  assert.deepEqual(P.validarItem(ite('coroa')), ite('coroa'));
  assert.equal(P.validarItem(ite('coroa', 'pe')), null);
  assert.equal(P.validarItem(Object.assign(ite('coroa'), { encaixe: { x: 2, y: 0 } })), null);
  assert.equal(P.validarItem(Object.assign(ite('coroa'), { arquivo: '../coroa.svg' })), null);
});

test('item aceita escala opcional entre 0,3 e 3', () => {
  assert.equal(P.validarItem(Object.assign(ite('peruca'), { escala: 1.7 })).escala, 1.7);
  assert.equal(P.validarItem(Object.assign(ite('peruca'), { escala: 5 })), null);
  assert.equal(P.validarItem(Object.assign(ite('peruca'), { escala: 0.1 })), null);
  assert.equal(P.validarItem(ite('peruca')).escala, undefined);
});

test('zigue-zague sincronizado: na altura certa o item está no meio do alvo e reto', () => {
  for (const nivel of ['normal', 'maluco']) {
    const e = rodada(nivel);
    for (let i = 0; i < 10; i++) {
      const q = e.quedas[i], L = q.cenario.lugares[q.lugar], n = P.NIVEIS[nivel];
      const tAlvo = (L.y - P.TOPO) / (n.vel * (1 + 0.05 * i));
      const p = P.posicao(q, nivel, i, tAlvo);
      assert.ok(Math.abs(p.x - L.x) < 1e-9, nivel + ' queda ' + i + ': x=' + p.x + ' alvo=' + L.x);
      assert.ok(Math.abs(p.rot - (L.rot || 0)) < 1e-9, nivel + ' queda ' + i + ': rot=' + p.rot);
      assert.ok(Math.abs(p.y - L.y) < 1e-9);
    }
  }
});

test('parar na hora certa dá PERFEITO também no Normal e no Maluco', () => {
  for (const nivel of ['normal', 'maluco']) {
    const e = rodada(nivel);
    P.avancar(e, ateAlvo(e));
    assert.equal(P.parar(e).categoria, 'PERFEITO', nivel);
  }
});

/* lugares fora do centro (pedido do dono, 0.3.0): mão, orelha, ombro, pescoço; dificuldade por nível */
const LUG8 = Object.assign({}, LUG, { mao: { x: 0.88, y: 0.55, tam: 0.14, rot: 0 }, orelha: { x: 0.24, y: 0.6, tam: 0.09, rot: 0 }, ombro: { x: 0.38, y: 0.82, tam: 0.16, rot: 0 }, pescoco: { x: 0.5, y: 0.76, tam: 0.16, rot: 0 } });
const CEN8 = Array.from({ length: 12 }, (_, i) => Object.assign(cen('c' + i), { lugares: LUG8 }));
const IT8 = ['cabeca', 'olhos', 'nariz', 'boca', 'mao', 'orelha', 'ombro', 'pescoco', 'cabeca', 'mao', 'ombro', 'pescoco', 'olhos', 'orelha'].map((l, i) => ite('i' + i, l));

test('validação aceita os lugares novos', () => {
  assert.ok(P.validarCenario(Object.assign(cen('x'), { lugares: LUG8 })));
  for (const l of ['mao', 'orelha', 'ombro', 'pescoco']) assert.ok(P.validarItem(ite('x', l)), l);
  assert.deepEqual(P.LATERAIS.slice().sort(), ['mao', 'ombro', 'orelha']);
});

test('Criança só tem lugares do meio; Normal metade de lado; Maluco quase tudo de lado', () => {
  for (const sem of [1, 2, 3, 7, 11]) {
    const lado = nivel => P.criarRodada({ nivel, cenarios: CEN8, itens: IT8, semente: sem }).quedas.filter(q => P.LATERAIS.includes(q.lugar)).length;
    assert.equal(lado('crianca'), 0, 'criança');
    assert.equal(lado('normal'), 5, 'normal');
    assert.ok(lado('maluco') >= 8, 'maluco ' + lado('maluco'));
  }
});

test('sincronia vale também para lugar fora do centro', () => {
  const e = P.criarRodada({ nivel: 'maluco', cenarios: CEN8, itens: IT8, semente: 5 });
  for (let i = 0; i < 10; i++) {
    const q = e.quedas[i], L = q.cenario.lugares[q.lugar], tAlvo = (L.y - P.TOPO) / (P.NIVEIS.maluco.vel * (1 + 0.05 * i));
    const p = P.posicao(q, 'maluco', i, tAlvo);
    assert.ok(Math.abs(p.x - L.x) < 1e-9 && Math.abs(p.rot - L.rot) < 1e-9, q.lugar);
  }
});

/* TV (0.4.0): parar compensando o atraso da internet */
test('parar com atraso usa a posição de quando o gesto aconteceu', () => {
  const e = rodada('crianca');
  P.avancar(e, ateAlvo(e) + 0.3);           // a mensagem chegou 0,3 s depois do instante certo
  assert.equal(P.parar(e, 0.3).categoria, 'PERFEITO');
  const e2 = rodada('crianca');
  P.avancar(e2, ateAlvo(e2) + 0.3);
  assert.notEqual(P.parar(e2).categoria, 'PERFEITO');   // sem compensar, erraria
});
test('atraso é limitado a 0,5 s e nunca negativo', () => {
  const e = rodada('crianca');
  P.avancar(e, ateAlvo(e) + 2);
  assert.notEqual(P.parar(e, 9).categoria, 'PERFEITO');
  const e3 = rodada('crianca');
  P.avancar(e3, ateAlvo(e3));
  assert.equal(P.parar(e3, -1).categoria, 'PERFEITO');
});

/* ---------- visual novo (ficha docs/specs/peluqueria-visual-novo.md): estilo, grupo, modalidade e fundo ---------- */
const LUGN = Object.assign({}, LUG, { pescoco: { x: 0.5, y: 0.78, tam: 0.3, rot: 0 }, bigode: { x: 0.5, y: 0.52, tam: 0.3, rot: 0 }, cabelo: { x: 0.5, y: 0.36, tam: 0.5, rot: 0 },
  peruca: { x: 0.5, y: 0.36, tam: 0.5, rot: 0 }, enfeite: { x: 0.62, y: 0.2, tam: 0.28, rot: 14 }, queixo: { x: 0.5, y: 0.62, tam: 0.5, rot: 0 } });
const nome3 = id => ({ pt: id, en: id + ' en', es: id + ' es' });
const per = (id, tipo, estilo) => ({ id, nome: nome3(id), arquivo: id + '.webp', largura: 768, altura: 1024, tipo, estilo, lugares: LUGN });
const obj = (id, estilo, grupo, lugar) => ({ id, nome: nome3(id), arquivo: id + '.webp', lugar, encaixe: { x: 0.5, y: 0.5 }, estilo, grupo });
const PERS = [per('gato', 'bicho', 'desenho'), per('cao', 'bicho', 'desenho'), per('leao', 'bicho', 'desenho'), per('gato-real', 'bicho', 'real'), per('cao-real', 'bicho', 'real'), per('leao-real', 'bicho', 'real'),
  per('homem', 'homem', 'desenho'), per('homem2', 'homem', 'desenho'), per('mulher', 'mulher', 'desenho'), per('mulher2', 'mulher', 'desenho')];
const OBJS = [obj('chapeu', 'desenho', 'todos', 'cabeca'), obj('oculos', 'desenho', 'todos', 'olhos'), obj('sorvete', 'desenho', 'todos', 'boca'),
  obj('bigode', 'desenho', 'homem', 'bigode'), obj('barba', 'desenho', 'homem', 'queixo'), obj('gravata', 'desenho', 'homem', 'pescoco'),
  obj('laco', 'desenho', 'mulher', 'enfeite'), obj('tiara', 'desenho', 'mulher', 'cabeca'), obj('colar', 'desenho', 'mulher', 'pescoco'),
  obj('r-chapeu', 'real', 'todos', 'cabeca'), obj('r-oculos', 'real', 'todos', 'olhos'), obj('r-gravata', 'real', 'todos', 'pescoco'), obj('r-bigode', 'real', 'todos', 'bigode')];
const FUNDOS = [{ id: 'parque', arquivo: 'parque.jpg', estilo: 'desenho', enfeite: ['cloud'] }, { id: 'festa', arquivo: 'festa.jpg', estilo: 'desenho', enfeite: ['spark', 'petal'] },
  { id: 'sala', arquivo: 'sala.jpg', estilo: 'real', enfeite: ['bokeh'] }, { id: 'jardim', arquivo: 'jardim.jpg', estilo: 'real', enfeite: ['bokeh', 'dust'] }];
const tipoDe = q => q.cenario.tipo !== 'bicho' ? 'pessoas' : q.cenario.estilo;
const nova = (nivel, modalidade, semente) => P.criarRodada({ nivel, cenarios: PERS, itens: OBJS, fundos: FUNDOS, modalidade, semente }).quedas;
const cada = f => { for (const m of ['desenho', 'real', 'pessoas', 'tudo']) for (const n of ['crianca', 'normal', 'maluco']) for (let s = 1; s <= 10; s++) nova(n, m, s).forEach((q, k) => f(q, m + '/' + n + '/' + s + '/' + k)); };

test('CA-1: personagem, item e fundo sempre do mesmo estilo (1.200 quedas)', () => {
  let n = 0;
  cada((q, onde) => {
    n++;
    assert.equal(q.item.estilo, q.cenario.estilo, onde + ': item ' + q.item.id + ' em ' + q.cenario.id);
    assert.ok(q.fundo, onde + ': sem fundo');
    assert.equal(q.fundo.estilo, q.cenario.estilo, onde + ': fundo ' + q.fundo.id + ' com ' + q.cenario.id);
  });
  assert.equal(n, 1200);
});

test('CA-2: item de homem nunca cai em mulher, item de mulher nunca cai em homem; bicho recebe de todos os grupos', () => {
  const noBicho = new Set();
  cada((q, onde) => {
    if (q.cenario.tipo === 'bicho') noBicho.add(q.item.grupo);
    else assert.ok(q.item.grupo === 'todos' || q.item.grupo === q.cenario.tipo, onde + ': ' + q.item.id + ' (' + q.item.grupo + ') em ' + q.cenario.id);
  });
  assert.deepEqual([...noBicho].sort(), ['homem', 'mulher', 'todos']);
});

test('CA-4: cada modalidade só mostra o que ela diz; Tudo mostra pelo menos duas e é o padrão', () => {
  assert.deepEqual(P.MODALIDADES, ['desenho', 'real', 'pessoas', 'tudo']);
  for (const n of ['crianca', 'normal', 'maluco']) for (let s = 1; s <= 20; s++) {
    for (const m of ['desenho', 'real', 'pessoas']) for (const q of nova(n, m, s)) assert.equal(tipoDe(q), m, m + ' semente ' + s + ': veio ' + q.cenario.id);
    assert.ok(new Set(nova(n, 'tudo', s).map(tipoDe)).size >= 2, 'tudo semente ' + s);
    assert.deepEqual(nova(n, undefined, s).map(q => q.cenario.id + q.item.id), nova(n, 'tudo', s).map(q => q.cenario.id + q.item.id), 'sem modalidade = tudo');
    assert.deepEqual(nova(n, 'nao-existe', s).map(q => q.cenario.id), nova(n, 'tudo', s).map(q => q.cenario.id), 'modalidade desconhecida = tudo');
  }
});

test('Tudo troca de modalidade a cada queda e o fundo não se repete em seguida', () => {
  for (const n of ['crianca', 'normal', 'maluco']) for (let s = 1; s <= 20; s++) {
    const q = nova(n, 'tudo', s);
    for (let k = 1; k < q.length; k++) {
      assert.notEqual(tipoDe(q[k]), tipoDe(q[k - 1]), n + ' semente ' + s + ' queda ' + k);
      assert.notEqual(q[k].fundo, q[k - 1].fundo, n + ' semente ' + s + ' queda ' + k + ': fundo repetido');
    }
  }
});

test('combina() diz se o item pode cair no personagem', () => {
  const [gato, , , gatoReal, , , homem, , mulher] = PERS, o = id => OBJS.find(x => x.id === id);
  assert.equal(P.combina(gato, o('bigode')), true);
  assert.equal(P.combina(gato, o('laco')), true);
  assert.equal(P.combina(gato, o('r-chapeu')), false);
  assert.equal(P.combina(gatoReal, o('r-chapeu')), true);
  assert.equal(P.combina(gatoReal, o('chapeu')), false);
  assert.equal(P.combina(homem, o('bigode')), true);
  assert.equal(P.combina(homem, o('laco')), false);
  assert.equal(P.combina(mulher, o('laco')), true);
  assert.equal(P.combina(mulher, o('barba')), false);
  assert.equal(P.combina(mulher, o('chapeu')), true);
  assert.equal(P.combina(Object.assign({}, gato, { lugares: { olhos: LUG.olhos } }), o('chapeu')), false, 'sem o lugar do item');
});

test('sem fundos a rodada funciona e a queda fica sem fundo', () => {
  const q = P.criarRodada({ nivel: 'normal', cenarios: PERS, itens: OBJS, semente: 3 }).quedas;
  assert.equal(q.length, 10);
  for (const x of q) assert.equal(x.fundo, null);
});

test('imagem do dono (sem estilo nem tipo) conta como bicho de verdade; modalidade sem ninguém usa o que há', () => {
  const minhas = [cen('foto1'), cen('foto2')];
  for (const m of ['desenho', 'real', 'pessoas', 'tudo']) {
    const q = P.criarRodada({ nivel: 'crianca', cenarios: minhas, itens: OBJS, fundos: FUNDOS, modalidade: m, semente: 4 }).quedas;
    assert.equal(q.length, 10, m);
    for (const x of q) { assert.equal(x.item.estilo, 'real', m + ': ' + x.item.id); assert.equal(x.fundo.estilo, 'real'); }
  }
  // item do dono sem estilo: também é "de verdade" e para todos
  const meu = ite('meu-chapeu');
  assert.equal(P.combina(cen('foto1'), meu), true);
  assert.equal(P.combina(PERS[0], meu), false);
  assert.equal(P.combina(PERS[3], meu), true);
});

test('validação aceita o formato novo e guarda tipo, estilo, olhos fechados e o nome em três idiomas', () => {
  for (const l of ['cabelo', 'peruca', 'enfeite', 'bigode', 'queixo']) { assert.ok(P.LUGARES.includes(l), l); assert.ok(P.validarItem(obj('x', 'desenho', 'todos', l)), l); }
  const gato = Object.assign(per('gato', 'bicho', 'desenho'), { pisca: 'gato-pisca.webp', olhos: { x: 0.15, y: 0.38, l: 0.69, a: 0.22 } });
  assert.deepEqual(P.validarCenario(gato), gato);
  assert.deepEqual(P.validarCenario(per('homem', 'homem', 'desenho')).nome, { pt: 'homem', en: 'homem en', es: 'homem es' });
  assert.deepEqual(P.validarCenario(Object.assign(per('c', 'bicho', 'real'), { nome: { pt: 'Cão', en: 'Dog' } })).nome, { pt: 'Cão', en: 'Dog' });
  const it = obj('bigode', 'desenho', 'homem', 'bigode');
  assert.deepEqual(P.validarItem(it), it);
  const ruins = [{ tipo: 'crianca' }, { tipo: 'homem', estilo: 'real' }, { tipo: 'mulher', estilo: 'real' }, { tipo: 'homem', estilo: undefined },
    { pisca: '../x.webp' }, { pisca: 'gato-pisca.webp' }, { pisca: 'gato-pisca.webp', olhos: { x: 0.5, y: 0.5, l: 0.7, a: 0.2 } }, { pisca: 'gato-pisca.webp', olhos: { x: 0.1, y: 0.1, l: 0, a: 0.2 } },
    { pisca: 'gato-pisca.webp', olhos: { x: 0.1, y: 0.9, l: 0.3, a: 0.2 } }, { nome: { pt: 'a', en: 'b', es: 'x'.repeat(31) } }];
  for (const r of ruins) assert.equal(P.validarCenario(Object.assign(per('c', 'bicho', 'desenho'), r)), null, JSON.stringify(r));
  assert.equal(P.validarCenario(Object.assign(per('c', 'bicho', 'desenho'), { estilo: 'foto' })).estilo, undefined, 'estilo antigo é ignorado (vale como de verdade)');
  assert.equal(P.validarItem(Object.assign(obj('x', 'desenho', 'todos', 'cabeca'), { grupo: 'menina' })), null);
  assert.equal(P.validarItem(Object.assign(obj('x', 'desenho', 'todos', 'cabeca'), { estilo: 'pintura' })), null);
});

test('validação do fundo', () => {
  assert.deepEqual(P.validarFundo(FUNDOS[1]), FUNDOS[1]);
  assert.deepEqual(P.validarFundo({ id: 'liso', arquivo: 'liso.jpg', estilo: 'real' }), { id: 'liso', arquivo: 'liso.jpg', estilo: 'real', enfeite: [] });
  for (const r of [{ arquivo: '../x.jpg' }, { arquivo: 'x.exe' }, { id: 'A B' }, { estilo: 'foto' }, { estilo: undefined }, { enfeite: 'cloud' }, { enfeite: ['fogo'] }, { enfeite: ['cloud', 'petal', 'spark', 'bubble', 'dust'] }])
    assert.equal(P.validarFundo(Object.assign({}, FUNDOS[0], r)), null, JSON.stringify(r));
  assert.equal(P.validarFundo(null), null);
  // Christmas pack (docs/specs/peluqueria-natal.md, CA-2): falling snow is a piece the engine knows
  const neve = { id: 'natal', arquivo: 'natal.jpg', estilo: 'desenho', enfeite: ['snow', 'spark'] };
  assert.deepEqual(P.validarFundo(neve), neve);
  assert.deepEqual(P.validarFundo({ id: 'real-natal', arquivo: 'real-natal.jpg', estilo: 'real', enfeite: ['bokeh', 'snow'] }).enfeite, ['bokeh', 'snow']);
});

/* ---------- the child understands alone (docs/specs/peluqueria-crianca-sozinha.md) ---------- */
const perto = (a, b) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9 && Math.abs(a.rot - b.rot) < 1e-9;

test('CA-7: depois da parada o item espera 0,3 s e desliza até o lugar certo em 0,45 s', () => {
  const pos = { x: 0.62, y: 0.9, rot: 20 }, L = { x: 0.5, y: 0.22, tam: 0.4, rot: -6 }, lugar = { x: 0.5, y: 0.22, rot: -6 };
  for (const s of [0, 0.1, 0.3]) assert.ok(perto(P.assentar(pos, L, s), pos), 'parado onde estava em ' + s + ' s');
  let antes = Math.hypot(pos.x - L.x, pos.y - L.y);
  for (const s of [0.35, 0.45, 0.6, 0.7]) {
    const p = P.assentar(pos, L, s), d = Math.hypot(p.x - L.x, p.y - L.y);
    assert.ok(d < antes && d > 0, 'mais perto do lugar em ' + s + ' s (' + d + ')');
    antes = d;
  }
  for (const s of [0.75, 1, 5]) assert.ok(perto(P.assentar(pos, L, s), lugar), 'no lugar em ' + s + ' s');
  assert.equal(P.assentar(pos, { x: 0.5, y: 0.22, tam: 0.4 }, 2).rot, 0, 'lugar sem giro: o item termina em pé');
  assert.ok(perto(P.assentar({ x: 0.5, y: 1.3, rot: 0 }, L, 1), lugar), 'o item que passou direto volta para o lugar');
  // "reduce motion": the item jumps, there is no frame on the way
  assert.ok(perto(P.assentar(pos, L, 0.29, true), pos));
  for (const s of [0.3, 0.31, 0.5]) assert.ok(perto(P.assentar(pos, L, s, true), lugar), 'sem movimento, no lugar em ' + s + ' s');
  assert.deepEqual(pos, { x: 0.62, y: 0.9, rot: 20 }, 'a posição recebida não é alterada');
});

test('CA-10: a mãozinha aparece para quem ainda não aprendeu e na queda seguinte a uma sem toque', () => {
  const e = rodada('crianca');
  assert.equal(P.mostrarMao(e, false), true, '1ª queda, ainda não aprendeu');
  assert.equal(P.mostrarMao(e, true), false, '1ª queda, já aprendeu');
  longe(e);                                             // the item went by: nobody tapped
  assert.equal(e.resultados[0].distancia, Infinity);
  assert.equal(P.mostrarMao(e, false), false, 'item parado: sem mão');
  P.proxima(e);
  assert.equal(P.mostrarMao(e, true), true, 'queda seguinte a uma sem toque');
  assert.equal(P.mostrarMao(e, false), true);
  P.avancar(e, 0.2);
  assert.equal(P.parar(e).categoria, 'LONGE');          // tapped far too early: a miss with a tap
  P.proxima(e);
  assert.equal(P.mostrarMao(e, true), false, 'depois de um erro com toque');
  assert.equal(P.mostrarMao(e, false), false, 'quem ainda não aprendeu só vê a mão na 1ª queda e depois de uma queda sem toque');
  while (e.fase !== 'fim') { longe(e); P.proxima(e); }
  assert.equal(P.mostrarMao(e, false), false, 'rodada terminada: sem mão');
});

test('CA-10: a mão está solta antes, apertada na hora do alvo e solta depois', () => {
  const e = rodada('normal'), q = e.quedas[0], L = q.cenario.lugares[q.lugar], tA = ateAlvo(e);
  assert.equal(P.maoAperta(q, 'normal', 0, 0), 0);
  assert.equal(P.maoAperta(q, 'normal', 0, tA - 0.31), 0);
  const descendo = P.maoAperta(q, 'normal', 0, tA - 0.15);
  assert.ok(descendo > 0 && descendo < 1, 'descendo: ' + descendo);
  assert.ok(Math.abs(P.maoAperta(q, 'normal', 0, tA) - 1) < 1e-9, 'apertada na hora do alvo');
  assert.equal(P.maoAperta(q, 'normal', 0, tA + 0.2), 1, 'segura um instante');
  assert.equal(P.maoAperta(q, 'normal', 0, tA + 0.5), 0, 'solta depois');
  // a later drop falls faster: the hand follows the time of that drop
  const tA5 = (L.y - P.TOPO) / (P.NIVEIS.normal.vel * 1.25);
  assert.ok(Math.abs(P.maoAperta(q, 'normal', 5, tA5) - 1) < 1e-9);
  assert.equal(P.maoAperta(q, 'normal', 5, tA5 - 0.31), 0);
});
