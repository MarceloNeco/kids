// Sala online do GLUB GLUB, sem tela (ficha docs/specs/glub-glub-dupla-online.md, CA-7):
// node --test glub-glub/teste/rede.test.js (rodar da raiz do repositório kids)
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../regras.js');
const G = require('../rede.js');

const DOIS = [{ lado: 'esq', nivel: 'facil' }, { lado: 'dir', nivel: 'medio' }];
const ID = 'abcd1234', ID2 = 'zzzz9999';
function lagoAndando() {
  const E = R.criar({ semente: 4, aspecto: 16 / 9, jogadores: DOIS });
  for (let i = 0; i < 300; i++) R.passo(E, 1 / 60);
  R.pescar(E, 0, 0.2);
  for (let i = 0; i < 40; i++) R.passo(E, 1 / 60);
  return E;
}

test('validar: só tipos conhecidos, com id de 8 letras', () => {
  assert.equal(G.validar(null), null);
  assert.equal(G.validar('oi'), null);
  assert.equal(G.validar({ tipo: 'oi', de: 'curto' }), null);
  assert.equal(G.validar({ tipo: 'apagar', de: ID }), null);
  assert.deepEqual(G.validar({ tipo: 'oi', de: ID, nv: 'medio', lixo: '<img>' }), { tipo: 'oi', de: ID, nv: 'medio' });
  assert.deepEqual(G.validar({ tipo: 'oi', de: ID, nv: 'hacker' }), { tipo: 'oi', de: ID, nv: 'facil' });
  assert.deepEqual(G.validar({ tipo: 'pesca', de: ID, ang: 0.4 }), { tipo: 'pesca', de: ID, ang: 0.4 });
  assert.equal(G.validar({ tipo: 'pesca', de: ID, ang: 'x' }), null);
  assert.equal(G.validar({ tipo: 'pesca', de: ID, ang: Infinity }), null);
  assert.equal(G.validar({ tipo: 'pesca', de: ID, ang: 9 }), null);
  assert.deepEqual(G.validar({ tipo: 'sobe', de: ID, s: 1 }), { tipo: 'sobe', de: ID, s: true });
  assert.deepEqual(G.validar({ tipo: 'sala', de: ID, para: ID2, quem: 1 }), { tipo: 'sala', de: ID, para: ID2, quem: 1 });
  assert.equal(G.validar({ tipo: 'sala', de: ID, para: ID2, quem: 3 }), null);
  assert.deepEqual(G.validar({ tipo: 'cheia', de: ID, para: ID2 }), { tipo: 'cheia', de: ID, para: ID2 });
  for (const t of ['pulso', 'denovo', 'tchau']) assert.deepEqual(G.validar({ tipo: t, de: ID }), { tipo: t, de: ID });
});

test('foto: o lago do anfitrião volta igual no convidado (bichos, anzóis, presos, baldes, relógio)', () => {
  const E = lagoAndando();
  const m = G.validar(JSON.parse(JSON.stringify({ tipo: 'foto', de: ID, p: 3, k: 7, f: G.foto(E), ev: [] })));
  assert.ok(m, 'a foto passa no validar');
  assert.equal(m.p, 3); assert.equal(m.k, 7);
  const C = R.criar({ semente: 1, aspecto: 4 / 3, jogadores: DOIS });
  G.montar(C, m.f);
  assert.equal(Math.round(C.W), Math.round(E.W)); assert.equal(C.sup, E.sup);
  assert.equal(C.bichos.length, E.bichos.length);
  E.bichos.forEach((o, i) => {
    const c = C.bichos[i];
    assert.equal(c.id, o.id); assert.equal(c.n, o.n); assert.equal(c.preso, o.preso);
    assert.ok(Math.abs(c.x - o.x) < 0.2 && Math.abs(c.y - o.y) < 0.2, o.id + ' no lugar');
    assert.equal(c.tam, o.tam); assert.equal(c.pontos, o.pontos);
  });
  for (let j = 0; j < 2; j++) {
    const a = E.j[j].anzol, b = C.j[j].anzol;
    assert.equal(b.fase, a.fase); assert.ok(Math.abs(b.x - a.x) < 0.2 && Math.abs(b.y - a.y) < 0.2);
    assert.ok(Math.abs(b.ang - a.ang) < 0.002);
    assert.deepEqual(b.presos.map(o => o.n), a.presos.map(o => o.n));
    b.presos.forEach(o => assert.ok(C.bichos.includes(o), 'o preso é o mesmo bicho do lago'));
    assert.deepEqual(C.j[j].balde.pedido, E.j[j].balde.pedido);
    assert.equal(C.j[j].pontos, E.j[j].pontos);
  }
  assert.ok(Math.abs(C.tempo - E.tempo) < 0.05);
  assert.equal(C.rodada, E.rodada); assert.equal(C.acabou, E.acabou);
});

test('foto: pequena (cabe folgada numa mensagem da sala)', () => {
  const tam = JSON.stringify(G.foto(lagoAndando())).length;
  assert.ok(tam < 4000, 'foto com ' + tam + ' caracteres');
});

test('foto ruim não passa: bicho que não existe, número que não é número, lista grande demais', () => {
  const f = G.foto(lagoAndando());
  const com = mexe => { const g = JSON.parse(JSON.stringify(f)); mexe(g); return G.validar({ tipo: 'foto', de: ID, p: 1, k: 1, f: g, ev: [] }); };
  assert.ok(com(() => {}));
  assert.equal(com(g => { g.b[0][1] = '<script>'; }), null);
  assert.equal(com(g => { g.b[0][2] = 'NaN'; }), null);
  assert.equal(com(g => { g.W = -5; }), null);
  assert.equal(com(g => { g.b = Array(500).fill(g.b[0]); }), null);
  assert.equal(com(g => { g.j[0][7] = [[ 'baleia', 999 ]]; }), null);
  assert.equal(com(g => { g.j = [g.j[0]]; }), null);
  assert.equal(com(g => { g.ro = 'invasao'; }), null);
});

test('eventos da foto: só os conhecidos, com os campos que a tela usa', () => {
  const ev = [
    { tipo: 'pegou', j: 1, pontos: 12, bicho: { id: 'polvo', tipo: 'bicho', faixa: 4, raro: false } },
    { tipo: 'poder', j: 0, poder: 'rede' }, { tipo: 'bonus', rodada: 'limpa' }, { tipo: 'cortou', j: 0, x: 10, y: 400 },
    { tipo: 'apagar-tudo' }, { tipo: 'pegou', j: 1, pontos: 3, bicho: { id: 'inventado' } }
  ];
  const m = G.validar({ tipo: 'foto', de: ID, p: 1, k: 1, f: G.foto(lagoAndando()), ev });
  assert.deepEqual(m.ev.map(e => e.tipo), ['pegou', 'poder', 'bonus', 'cortou']);
  assert.deepEqual(m.ev[0], { tipo: 'pegou', j: 1, pontos: 12, bicho: { id: 'polvo', tipo: 'bicho', faixa: 4, raro: false } });
});

test('0.2.0: o nível de cada um vai na foto (estrelas certas no convidado); sem ele vale o de antes; nível errado não passa', () => {
  const novo = (a, b) => R.criar({ semente: 4, aspecto: 390 / 844, jogadores: [{ lado: 'esq', nivel: a }, { lado: 'dir', nivel: b }] });
  const msg = f => G.validar({ tipo: 'foto', de: 'abcd1234', p: 1, k: 1, f, ev: [] });
  const f = JSON.parse(JSON.stringify(G.foto(novo('dificil', 'medio'))));
  const E = novo('facil', 'facil');
  G.montar(E, msg(f).f);
  assert.deepEqual(E.j.map(J => J.nivel), ['dificil', 'medio']);
  const velha = Object.assign({}, f); delete velha.nv;   // o outro celular ainda está na versão de antes
  assert.ok(msg(velha)); G.montar(E, msg(velha).f);
  assert.deepEqual(E.j.map(J => J.nivel), ['dificil', 'medio']);
  for (const nv of [[0], [0, 3], [0, 'x'], 'facil', [0, 1, 2]]) assert.equal(msg(Object.assign({}, f, { nv })), null, JSON.stringify(nv));
});

test('0.3.0 CA-10: os prêmios vestidos vão no "oi" e na foto; o que não existe não passa; a versão de antes continua valendo', () => {
  const E = lagoAndando(); E.j[0].roupa = [1, 0]; E.j[1].roupa = [2, 3];
  const f = JSON.parse(JSON.stringify(G.foto(E))), msg = x => G.validar({ tipo: 'foto', de: ID, p: 1, k: 1, f: x, ev: [] });
  const C = R.criar({ semente: 1, aspecto: 4 / 3, jogadores: DOIS }); G.montar(C, msg(f).f);
  assert.deepEqual(C.j.map(J => J.roupa), [[1, 0], [2, 3]]);
  const velha = Object.assign({}, f); delete velha.rp; assert.ok(msg(velha));
  for (const rp of [[[1, 0]], [[1, 0], [9, 0]], [[1, 0], [0, -1]], [[1, 0], 'x'], 5]) assert.equal(msg(Object.assign({}, f, { rp })), null, JSON.stringify(rp));
  assert.deepEqual(G.validar({ tipo: 'oi', de: ID, nv: 'medio', rp: [[3, 1], [0, 2]] }).rp, [[3, 1], [0, 2]]);
  assert.equal(G.validar({ tipo: 'oi', de: ID, nv: 'medio' }).rp, undefined);
  assert.deepEqual(G.validar({ tipo: 'oi', de: ID, nv: 'medio', rp: [[99, '<b>'], 7] }).rp, [[0, 0], [0, 0]]);
  const ev = G.validar({ tipo: 'foto', de: ID, p: 1, k: 1, f, ev: [{ tipo: 'sequencia', j: 1, n: 4, pontos: 3 }] }).ev;
  assert.deepEqual(ev, [{ tipo: 'sequencia', j: 1, n: 4, pontos: 3 }]);
});
