// Regras do GLUB GLUB, sem tela: node --test glub-glub/teste/regras.test.js (rodar da raiz do repositório kids)
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../regras.js');

const DOIS = (n0 = 'facil', n1 = 'facil', r0 = false, r1 = true) =>
  [{ lado: 'esq', nivel: n0, robo: r0 }, { lado: 'dir', nivel: n1, robo: r1 }];
// lago vazio e parado: nada de bicho novo, bolha, bicho raro nem robô atrapalhando
function lagoVazio(op = {}) {
  const E = R.criar(Object.assign({ semente: 7, aspecto: 16 / 9, jogadores: DOIS('facil', 'facil', false, false) }, op));
  E.bichos = []; E.repor = false; E.proxBolha = Infinity; E.proxRaro = Infinity; E.proxPiranha = Infinity; E.bonusFeito = true;
  return E;
}
function rodar(E, seg, dt = 1 / 60) {
  const ev = [];
  for (let t = 0; t < seg; t += dt) ev.push(...R.passo(E, dt));
  return ev;
}
function ateEvento(E, tipo, max = 20) {
  for (let t = 0; t < max; t += 1 / 60) {
    const ev = R.passo(E, 1 / 60).filter(e => e.tipo === tipo);
    if (ev.length) return { ev: ev[0], t };
  }
  return null;
}
// ponto do caminho reto do anzol a "d" unidades do repouso, no ângulo "ang"
function noCaminho(E, j, ang, d) {
  const a = E.j[j].anzol, p = R.repouso(E, j, ang);
  return { x: p.x + Math.sin(ang) * d, y: p.y + Math.cos(ang) * d, a };
}

test('mergulha em linha reta no ângulo do momento', () => {
  const E = lagoVazio(), ang = 0.5;
  assert.equal(R.pescar(E, 0, ang), true);
  const p0 = { x: E.j[0].anzol.x, y: E.j[0].anzol.y };
  rodar(E, 0.4);
  const a = E.j[0].anzol;
  assert.equal(a.fase, 'desce');
  assert.ok(Math.abs((a.x - p0.x) / (a.y - p0.y) - Math.tan(ang)) < 0.01, 'inclinação ' + (a.x - p0.x) / (a.y - p0.y));
});

test('pega o primeiro bicho que encostar', () => {
  const E = lagoVazio(), ang = 0.1;
  const raso = noCaminho(E, 0, ang, 300), fundo = noCaminho(E, 0, ang, 600);
  R.colocar(E, 'lambari', raso.x, raso.y, { vel: 0 });
  R.colocar(E, 'tubarao', fundo.x, fundo.y, { vel: 0 });
  R.pescar(E, 0, ang);
  const r = ateEvento(E, 'fisgou');
  assert.ok(r, 'fisgou alguma coisa');
  assert.equal(r.ev.bicho.id, 'lambari');
  assert.equal(E.j[0].anzol.fase, 'sobe');
  const p = ateEvento(E, 'pegou');
  assert.equal(p.ev.bicho.id, 'lambari');
  assert.equal(p.ev.pontos, 1);
  assert.equal(E.j[0].pontos, 1);
});

test('chega ao fundo sem pegar nada, sobe vazio e volta a balançar', () => {
  const E = lagoVazio();
  R.pescar(E, 0, 0);
  assert.ok(ateEvento(E, 'vazio'), 'evento vazio');
  assert.equal(E.j[0].anzol.fase, 'sobe');
  rodar(E, 4);
  assert.equal(E.j[0].anzol.fase, 'balanca');
  assert.equal(E.j[0].pontos, 0);
});

test('⬆️ na descida desiste e recolhe vazio', () => {
  const E = lagoVazio();
  R.pescar(E, 0, 0); rodar(E, 0.3);
  R.subir(E, 0, true);
  const ev = rodar(E, 1 / 60);
  assert.equal(E.j[0].anzol.fase, 'sobe');
  assert.equal(E.j[0].anzol.presos.length, 0);
  assert.ok(ev.some(e => e.tipo === 'vazio'));
});

function tempoDeSubida(id, segurando) {
  const E = lagoVazio(), ang = 0;
  const p = noCaminho(E, 0, ang, 500);
  R.colocar(E, id, p.x, p.y, { vel: 0 });
  R.pescar(E, 0, ang);
  ateEvento(E, 'fisgou');
  if (segurando) R.subir(E, 0, true);
  return ateEvento(E, 'pegou').t;
}
test('bicho pesado sobe mais devagar; ⬆️ segurando acelera', () => {
  const leve = tempoDeSubida('lambari', false), pesado = tempoDeSubida('tubarao', false), puxado = tempoDeSubida('tubarao', true);
  assert.ok(pesado > leve * 1.3, `tubarão ${pesado} × lambari ${leve}`);
  assert.ok(puxado * 2 <= pesado, `puxando ${puxado} × sem puxar ${pesado}`);
});

test('apertar 🎣 de novo durante o mergulho não faz outro mergulho', () => {
  const E = lagoVazio();
  assert.equal(R.pescar(E, 0, 0.2), true);
  rodar(E, 0.2);
  const y = E.j[0].anzol.y;
  assert.equal(R.pescar(E, 0, -0.6), false);
  rodar(E, 0.1);
  assert.ok(E.j[0].anzol.y > y, 'continua descendo no mesmo caminho');
});

test('o toque de um jogador não mexe no anzol do outro', () => {
  const E = lagoVazio();
  R.pescar(E, 1, 0); R.subir(E, 1, true);
  rodar(E, 0.2);
  assert.equal(E.j[0].anzol.fase, 'balanca');
});

test('os dois anzóis no mesmo bicho: fica com quem encostou primeiro', () => {
  const E = lagoVazio();
  // a linha do mergulho sempre passa pela ponta da vara: mirando da ponta, os dois anzóis passam pelo mesmo bicho
  const p0 = R.ponta(E, 0), p1 = R.ponta(E, 1);
  const alvo = { x: (p0.x + p1.x) / 2, y: 700 };
  const ang0 = Math.atan2(alvo.x - p0.x, alvo.y - p0.y), ang1 = Math.atan2(alvo.x - p1.x, alvo.y - p1.y);
  R.colocar(E, 'pacu', alvo.x, alvo.y, { vel: 0 });
  R.pescar(E, 0, ang0); rodar(E, 0.15); R.pescar(E, 1, ang1);
  const ev = rodar(E, 3).filter(e => e.tipo === 'fisgou');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].j, 0);
});

test('mais fundo vale mais (bichos), e todo bicho tem nome PT, EN e ES', () => {
  const bichos = R.BICHOS.filter(b => b.tipo === 'bicho');
  for (let f = 1; f < 6; f++) {
    const daqui = bichos.filter(b => b.faixa === f).map(b => b.pontos), debaixo = bichos.filter(b => b.faixa > f).map(b => b.pontos);
    if (daqui.length && debaixo.length) assert.ok(Math.max(...daqui) <= Math.min(...debaixo), 'faixa ' + f);
  }
  for (const b of R.BICHOS) assert.ok(b.nome.pt && b.nome.en && b.nome.es, b.id);
  assert.equal(R.BICHOS.find(b => b.raro).pontos, 500);
});

test('relógio de 60 s: termina com o evento fim', () => {
  const E = lagoVazio();
  assert.equal(E.tempo, 60);
  const r = ateEvento(E, 'fim', 61);
  assert.ok(r && Math.abs(r.t - 60) < 0.05, 'fim em ' + (r && r.t));
  assert.equal(R.pescar(E, 0, 0), false, 'depois do fim não pesca');
});

test('balde cheio: +10 s e um pedido novo', () => {
  const E = lagoVazio(), ang = 0;
  E.j[0].balde.pedido = [{ id: 'lambari', falta: 1 }];
  const p = noCaminho(E, 0, ang, 300);
  R.colocar(E, 'lambari', p.x, p.y, { vel: 0 });
  R.pescar(E, 0, ang);
  const antes = E.tempo, r = ateEvento(E, 'balde');
  assert.ok(r, 'evento balde');
  assert.ok(Math.abs(E.tempo - (antes - r.t + 10)) < 0.05, 'ganhou 10 s');
  assert.equal(E.j[0].balde.cheios, 1);
  assert.ok(E.j[0].balde.pedido.every(x => x.falta > 0), 'pedido novo');
});

test('"Limpa o Rio!": uma vez, quando faltam 32 s, por 15 s, só lixo no lago', () => {
  const E = R.criar({ semente: 3, aspecto: 16 / 9, jogadores: DOIS(), rodada: 'limpa' });
  const ini = ateEvento(E, 'bonus', 61);
  assert.ok(ini && Math.abs(E.tempo - 32) < 0.05, 'começa com 32 s');
  rodar(E, 2);
  assert.ok(E.bichos.length > 0 && E.bichos.every(b => b.tipo === 'lixo' || b.preso != null), 'só lixo');
  const fim = ateEvento(E, 'bonusFim', 20);
  assert.ok(fim && Math.abs(E.tempo - 17) < 0.1, 'dura 15 s');
  assert.ok(E.bichos.some(b => b.tipo === 'bicho'), 'os peixes voltam');
  assert.equal(rodar(E, 17).filter(e => e.tipo === 'bonus').length, 0, 'só uma vez');
});

test('nível de cada jogador: o lago segue o mais fácil; balanço e balde seguem o de cada um', () => {
  const E = R.criar({ semente: 5, aspecto: 16 / 9, jogadores: DOIS('dificil', 'facil', false, false) });
  assert.equal(E.cardume, R.NIVEIS.facil.cardume);
  assert.equal(E.bichos.filter(b => b.faixa <= 2).length, R.NIVEIS.facil.cardume);
  const soma = j => E.j[j].balde.pedido.reduce((s, x) => s + x.falta, 0);
  assert.equal(soma(0), R.NIVEIS.dificil.pedido.total);
  assert.equal(soma(1), R.NIVEIS.facil.pedido.total);
  E.proxBolha = Infinity;
  let m0 = 0, m1 = 0;
  for (let t = 0; t < 8; t += 1 / 60) { R.passo(E, 1 / 60); m0 = Math.max(m0, Math.abs(E.j[0].anzol.ang)); m1 = Math.max(m1, Math.abs(E.j[1].anzol.ang)); }
  assert.ok(Math.abs(m0 - R.NIVEIS.dificil.angMax) < 0.03, 'balanço do difícil ' + m0);
  assert.ok(Math.abs(m1 - R.NIVEIS.facil.angMax) < 0.03, 'balanço do fácil ' + m1);
});

test('robô do difícil pesca mais que o do fácil', () => {
  let f = 0, d = 0;
  for (let s = 1; s <= 30; s++) {
    const E = R.criar({ semente: s, aspecto: 16 / 9, jogadores: [{ lado: 'esq', nivel: 'facil', robo: true }, { lado: 'dir', nivel: 'dificil', robo: true }] });
    rodar(E, 62, 1 / 30);
    f += E.j[0].pontos; d += E.j[1].pontos;
  }
  assert.ok(d > f, `difícil ${d} × fácil ${f}`);
});

test('fim com bicho subindo: conta se chegar em até 1,5 s, depois não entra mais nada', () => {
  const pegar = (folga) => {
    const E = lagoVazio(), ang = 0;
    E.tempo = 3;
    const p = noCaminho(E, 0, ang, 650);
    R.colocar(E, 'tubarao', p.x, p.y, { vel: 0 });
    R.pescar(E, 0, ang);
    ateEvento(E, 'fisgou');
    E.tempo = folga;          // o relógio acaba logo depois de fisgar
    return { E, ev: rodar(E, 8) };
  };
  const a = pegar(0.01);       // o tubarão demora mais de 1,5 s para subir
  assert.ok(a.ev.some(e => e.tipo === 'fim'));
  assert.equal(a.ev.filter(e => e.tipo === 'pegou').length, 0, 'chegou tarde demais');
  const b = pegar(3);          // tempo de sobra: chega antes do fim
  assert.equal(b.ev.filter(e => e.tipo === 'pegou').length, 1);
});

test('placar: pontos, total do time e vencedor', () => {
  const E = lagoVazio();
  E.j[0].pontos = 30; E.j[1].pontos = 12;
  assert.deepEqual(R.placar(E), { pontos: [30, 12], time: 42, vencedor: 0 });
  E.j[1].pontos = 30;
  assert.equal(R.placar(E).vencedor, -1);
});

test('girar a tela mantém tudo no mesmo lugar, proporcionalmente', () => {
  const E = lagoVazio({ aspecto: 16 / 9 });
  R.colocar(E, 'pacu', E.W * 0.25, 700, { vel: 0 });
  R.redimensionar(E, 9 / 16);
  assert.ok(Math.abs(E.W - 1000 * 9 / 16) < 1e-9);
  assert.ok(Math.abs(E.bichos[0].x / E.W - 0.25) < 1e-9);
  assert.ok(E.bichos[0].y > E.sup && E.bichos[0].y < 1000);
});

test('bolha de poder: anzol ligeiro deixa o mergulho duas vezes mais rápido', () => {
  const E = lagoVazio(), ang = 0;
  const p = noCaminho(E, 0, ang, 200);
  R.colocarBolha(E, 'ligeiro', p.x, p.y);
  R.pescar(E, 0, ang);
  const r = ateEvento(E, 'poder');
  assert.equal(r.ev.poder, 'ligeiro');
  assert.equal(E.j[0].anzol.fase, 'desce', 'a bolha estoura e o anzol continua');
  rodar(E, 5);
  const t = (() => { R.pescar(E, 0, 0); return ateEvento(E, 'vazio').t; })();
  E.j[0].poder = null; rodar(E, 5);
  const t2 = (() => { R.pescar(E, 0, 0); return ateEvento(E, 'vazio').t; })();
  assert.ok(Math.abs(t2 / t - 2) < 0.15, `ligeiro ${t} × normal ${t2}`);
});

test('bolha de poder: a rede pega até 3 bichos juntos', () => {
  const E = lagoVazio(), ang = 0;
  const p = noCaminho(E, 0, ang, 400);
  R.colocar(E, 'pacu', p.x, p.y, { vel: 0 });
  R.colocar(E, 'bagre', p.x + 40, p.y + 10, { vel: 0 });
  R.colocar(E, 'traira', p.x - 45, p.y - 5, { vel: 0 });
  R.colocar(E, 'tilapia', p.x + 300, p.y, { vel: 0 });
  E.j[0].poder = { id: 'rede', ate: Infinity };
  R.pescar(E, 0, ang);
  ateEvento(E, 'fisgou');
  assert.equal(E.j[0].anzol.presos.length, 3);
  assert.equal(E.j[0].poder, null, 'a rede foi usada');
});

/* ---------- 0.1.3: rodadas especiais, piranhas, gigantes, fundo mais rápido ---------- */
// lago vazio já dentro da rodada especial, sem nada novo aparecendo sozinho
function naRodada(rodada) {
  const E = lagoVazio({ rodada });
  E.bonusFeito = false; E.tempo = 32.5;
  const r = ateEvento(E, 'bonus', 2);
  assert.ok(r && r.ev.rodada === rodada, 'começou a rodada ' + rodada);
  E.bichos = E.bichos.filter(o => o.tipo === 'mae'); E.bonus.prox = Infinity; E.bonus.fim = E.t + 100;
  return E;
}

test('rodada especial: sorteada em cada partida (as cinco aparecem) ou escolhida', () => {
  const vistas = new Set();
  for (let s = 1; s <= 60; s++) vistas.add(R.criar({ semente: s, aspecto: 16 / 9, jogadores: DOIS() }).rodada);
  assert.deepEqual([...vistas].sort(), [...R.RODADAS].sort());
  assert.equal(R.criar({ semente: 1, aspecto: 16 / 9, jogadores: DOIS(), rodada: 'gigante' }).rodada, 'gigante');
});

test('♻️ Limpa o Rio: a rede pega até 3 lixos de uma vez', () => {
  const E = naRodada('limpa'), ang = 0.2, p = noCaminho(E, 0, ang, 400);
  ['pet', 'lata', 'chinelo', 'pneu'].forEach((id, i) => R.colocar(E, id, p.x + (i - 1.5) * 40, p.y + (i % 2) * 20, { vel: 0 }));
  const longe = R.colocar(E, 'lata', p.x + 600, p.y, { vel: 0 });   // longe da rede: fica
  R.pescar(E, 0, ang);
  const ev = rodar(E, 1.5).filter(e => e.tipo === 'fisgou');
  assert.equal(ev.length, 3, 'pegou 3: ' + ev.map(e => e.bicho.id));
  assert.equal(longe.preso, null);
  assert.equal(E.j[0].poder, null, 'não gasta poder');
});

test('🛟 Socorro na Água: a boia cai onde a linha aponta; perto do banhista, ele é salvo e vai para a margem', () => {
  const E = naRodada('socorro'), ang = 0.4, x = R.ondeCai(E, 0, ang);
  const b = R.colocar(E, 'menina', x + 20, E.sup, { vel: 0 });
  const longe = R.colocar(E, 'menino', x + 500, E.sup, { vel: 0 });
  assert.ok(R.ondeCai(E, 0, 0.6) > R.ondeCai(E, 0, 0.2), 'mais inclinada, mais longe');
  R.pescar(E, 0, ang);
  assert.equal(E.j[0].anzol.fase, 'joga');
  const r = ateEvento(E, 'salvou', 3);
  assert.ok(r, 'salvou');
  assert.equal(r.ev.id, 'menina'); assert.equal(E.j[0].pontos, 10);
  assert.equal(b.salvo, 0); assert.equal(longe.salvo, undefined);
  const x0 = b.x;
  rodar(E, 1);
  assert.equal(E.j[0].anzol.fase, 'balanca', 'a boia voltou');
  assert.ok(b.x < x0, 'boiando para a margem do Juca');
  rodar(E, 20);
  assert.ok(!E.bichos.includes(b), 'chegou à margem');
  // boia longe de todo mundo: volta vazia
  R.pescar(E, 0, -0.6);
  assert.ok(ateEvento(E, 'vazio', 3));
});

test('🐢 Leva os Filhotes: pesca o filhote e leva até a mamãe tartaruga', () => {
  const E = naRodada('filhotes'), ang = 0.15;
  const mae = E.bichos.find(o => o.tipo === 'mae');
  assert.ok(mae, 'a mamãe está no fundo');
  mae.v = 0;
  const p = noCaminho(E, 0, ang, 150);
  R.colocar(E, 'filhote', p.x, p.y, { vel: 0 });
  R.pescar(E, 0, ang);
  const f = ateEvento(E, 'filhote', 6);
  assert.ok(f, 'filhote no anzol');
  assert.equal(E.j[0].anzol.levando, 'filhote');
  assert.equal(E.j[0].pontos, 0, 'ainda não vale');
  // sem a mamãe no caminho: chega ao fundo e o filhote continua no anzol
  mae.x = -9999;
  R.pescar(E, 0, ang); assert.ok(ateEvento(E, 'vazio', 6)); rodar(E, 4);
  assert.equal(E.j[0].anzol.levando, 'filhote');
  const q = noCaminho(E, 0, ang, 500); mae.x = q.x; mae.fy = (q.y - E.sup) / (1000 - E.sup);
  R.pescar(E, 0, ang);
  const e = ateEvento(E, 'entregou', 6);
  assert.ok(e, 'entregou');
  assert.equal(E.j[0].pontos, 15); assert.equal(E.j[0].anzol.levando, null);
  assert.ok(E.bichos.some(o => o.tipo === 'filhote' && o.entregue), 'o filhote nada com a mãe');
});

test('⭐ Chuva de Estrelas: as estrelas caem do céu, afundam devagar e valem pontos', () => {
  const E = naRodada('estrelas');
  E.bonus.prox = E.t; rodar(E, 2);
  const es = E.bichos.filter(o => o.tipo === 'estrela');
  assert.ok(es.length >= 3, 'caindo: ' + es.length);
  const fy = es.map(o => o.fy); rodar(E, 0.5);
  assert.ok(es.every((o, i) => o.fy > fy[i] || o.fy >= 0.96), 'afundam');
  E.bonus.prox = Infinity; E.bichos = [];
  const ang = 0, p = noCaminho(E, 0, ang, 300), o = R.colocar(E, 'estrela', p.x, p.y, { vel: 0 });
  o.fy = 0.96; o.y = p.y; o.noFundo = E.t;
  R.pescar(E, 0, ang);
  const r = ateEvento(E, 'pegou', 8);
  assert.ok(r && r.ev.bicho.id === 'estrela' && r.ev.pontos === 5);
});

test('🐉 O Gigante: precisa de 3 acertos; no terceiro, é pescado e vale muito', () => {
  const E = naRodada('gigante');
  E.bonus.prox = E.t; rodar(E, 1 / 60); E.bonus.prox = Infinity;
  const g = E.bichos.find(o => o.tipo === 'chefe');
  assert.ok(g, 'o gigante chegou');
  g.v = 0;
  const ang = 0.3, p = noCaminho(E, 0, ang, 480);
  const pts = [];
  for (let n = 1; n <= 3; n++) {
    g.x = p.x; g.fy = (p.y - E.sup) / (1000 - E.sup);
    R.pescar(E, 0, ang);
    const r = ateEvento(E, n < 3 ? 'acertou' : 'chefe', 6);
    assert.ok(r, 'acerto ' + n);
    pts.push(E.j[0].pontos);
    rodar(E, 4);
  }
  assert.deepEqual(pts, [10, 20, 120]);
  assert.equal(g.vencido, true);
});

test('piranhas cortam a linha: o bicho preso foge e a vara fica 2 s sem anzol', () => {
  const E = lagoVazio(), ang = 0;
  const p = noCaminho(E, 0, ang, 500), q = noCaminho(E, 0, ang, 200);
  const peixe = R.colocar(E, 'bagre', p.x, p.y, { vel: 0 });
  R.pescar(E, 0, ang);
  assert.ok(ateEvento(E, 'fisgou', 4));
  const pir = R.colocar(E, 'piranha', q.x, q.y, { vel: 0 });
  pir.tipo = 'piranha';
  const r = ateEvento(E, 'cortou', 4);
  assert.ok(r, 'cortou');
  assert.equal(peixe.preso, null, 'o bagre fugiu');
  assert.ok(E.bichos.includes(peixe));
  assert.equal(E.j[0].anzol.fase, 'cortada');
  assert.equal(R.pescar(E, 0, 0), false, 'sem anzol não pesca');
  rodar(E, 2.1);
  assert.equal(E.j[0].anzol.fase, 'balanca');
  E.bichos = [];
  assert.equal(R.pescar(E, 0, 0), true);
});

test('piranhas: nunca são pescadas; aparecem mais no difícil que no fácil', () => {
  const E = lagoVazio(), ang = 0, p = noCaminho(E, 0, ang, 300);
  R.colocar(E, 'piranha', p.x, p.y, { vel: 0 });
  R.pescar(E, 0, ang);
  const ev = rodar(E, 2);
  assert.ok(ev.some(e => e.tipo === 'cortou') && !ev.some(e => e.tipo === 'fisgou'));
  const conta = nivel => {
    let n = 0;
    for (let s = 1; s <= 6; s++) {
      const L = R.criar({ semente: s, aspecto: 16 / 9, jogadores: DOIS(nivel, nivel, true, true) });
      L.bonusFeito = true; L.tempo = 1e9;
      n += rodar(L, 120, 1 / 30).filter(e => e.tipo === 'piranhas').length;
    }
    return n;
  };
  const f = conta('facil'), d = conta('dificil');
  assert.ok(f >= 1 && d > f, 'fácil ' + f + ', difícil ' + d);
  assert.ok(R.NIVEIS.dificil.piranha.n > R.NIVEIS.facil.piranha.n);
});

test('fundo mais rápido: quem vale mais nada um pouco mais rápido, na medida do nível', () => {
  const media = (nivel, faixa) => {
    const E = R.criar({ semente: 9, aspecto: 16 / 9, jogadores: DOIS(nivel, nivel) });
    const vs = E.bichos.filter(o => o.faixa === faixa && o.tipo === 'bicho').map(o => o.v);
    return vs.reduce((s, v) => s + v, 0) / vs.length;
  };
  for (const nv of R.ORDEM) assert.ok(media(nv, 5) > media(nv, 1), nv + ': fundo ' + media(nv, 5) + ' x raso ' + media(nv, 1));
  assert.ok(media('dificil', 5) > media('facil', 5));
});

test('gigantes que brilham passam de vez em quando bem no fundo e valem muito', () => {
  for (const id of R.GIGANTES) { const b = R.POR_ID[id]; assert.ok(b.raro && b.faixa === 5 && b.pontos >= 60, id); }
  const vistos = new Set();
  for (let s = 1; s <= 4; s++) {
    const E = R.criar({ semente: s, aspecto: 16 / 9, jogadores: DOIS('medio', 'medio', true, true) });
    E.bonusFeito = true; E.tempo = 1e9;
    rodar(E, 200, 1 / 30).filter(e => e.tipo === 'raro').forEach(e => vistos.add(e.id));
  }
  assert.ok(R.GIGANTES.every(id => vistos.has(id)), 'vistos: ' + [...vistos]);
});

test('filhote ainda subindo quando a rodada acaba: o anzol não fica preso, volta a pescar', () => {
  const E = naRodada('filhotes'), ang = 0.1, p = noCaminho(E, 0, ang, 400);
  R.colocar(E, 'filhote', p.x, p.y, { vel: 0 });
  R.pescar(E, 0, ang);
  assert.ok(ateEvento(E, 'fisgou', 4));
  E.bonus.fim = E.t;   // a rodada acaba com o filhote na linha
  rodar(E, 5);
  assert.equal(E.j[0].anzol.levando, null);
  const q = noCaminho(E, 0, ang, 300);
  E.bichos = []; R.colocar(E, 'lambari', q.x, q.y, { vel: 0 });
  R.pescar(E, 0, ang);
  assert.ok(ateEvento(E, 'fisgou', 4), 'pesca de novo');
});

test('rede da vovó na rodada dos filhotes: pega um filhote só', () => {
  const E = naRodada('filhotes'), ang = 0.1, p = noCaminho(E, 0, ang, 300);
  E.j[0].poder = { id: 'rede', ate: Infinity };
  [-30, 0, 30].forEach(dx => R.colocar(E, 'filhote', p.x + dx, p.y, { vel: 0 }));
  R.pescar(E, 0, ang);
  assert.equal(rodar(E, 1.5).filter(e => e.tipo === 'fisgou').length, 1);
});

test('girar a tela com a boia no ar: ela cai dentro da tela, na água', () => {
  const E = naRodada('socorro');
  R.pescar(E, 0, 0.6); rodar(E, 0.3);
  R.redimensionar(E, 9 / 16);
  const a = E.j[0].anzol;
  assert.ok(a.para.x <= E.W && a.para.y === E.sup + 6, JSON.stringify(a.para));
});

// ---------- 0.1.8: sozinho, o outro personagem fica de fora (dono, 23/Dez/2026: "a menininha não tem que pescar") ----------
const SO = (lado = 'esq', nivel = 'facil') => [{ lado: 'esq', nivel, fora: lado !== 'esq' }, { lado: 'dir', nivel, fora: lado !== 'dir' }];

test('sozinho: quem fica de fora não pesca, não mexe o anzol e não pede balde', () => {
  const E = R.criar({ semente: 3, aspecto: 16 / 9, jogadores: SO('esq') });
  assert.equal(E.j[1].fora, true);
  assert.equal(R.pescar(E, 1, 0), false, 'a Lili não pesca');
  const a = E.j[1].anzol, antes = { x: a.x, y: a.y, fase: a.fase };
  const ev = rodar(E, 20);
  assert.deepEqual({ x: a.x, y: a.y, fase: a.fase }, antes, 'o anzol de quem está de fora fica parado');
  assert.equal(ev.filter(e => e.j === 1).length, 0, 'nenhum evento da Lili');
  assert.equal(E.j[1].pontos, 0);
});

test('sozinho: quem fica de fora nunca vira robô, mesmo pedindo robo', () => {
  const E = R.criar({ semente: 5, aspecto: 16 / 9, jogadores: [{ lado: 'esq', nivel: 'dificil', fora: true, robo: true }, { lado: 'dir', nivel: 'facil' }] });
  rodar(E, 30);
  assert.equal(E.j[0].pontos, 0);
  assert.equal(E.j[0].anzol.fase, 'balanca');
});

test('sozinho: o nível do lago é o de quem joga, e o placar aponta quem joga como vencedor', () => {
  const E = R.criar({ semente: 9, aspecto: 16 / 9, jogadores: [{ lado: 'esq', nivel: 'facil', fora: true }, { lado: 'dir', nivel: 'dificil' }] });
  assert.equal(E.nv, R.NIVEIS.dificil);
  E.j[1].pontos = 0;
  assert.equal(R.placar(E).vencedor, 1);
  assert.equal(R.placar(E).time, 0);
});

test('sozinho: quem fica de fora não tem balde nem pedido', () => {
  const E = R.criar({ semente: 11, aspecto: 16 / 9, jogadores: SO('dir') });
  assert.equal(E.j[0].balde.pedido.length, 0, 'quem está de fora não tem pedido');
  assert.ok(E.j[1].balde.pedido.length > 0, 'quem joga tem pedido');
});

// ---------- 0.2.0 (docs/specs/glub-glub-fisgada.md) ----------
test('0.2.0 CA-3: em pé, pescando no acaso, no máximo 12 % dos lances saem pela borda', () => {
  for (const nivel of ['facil', 'medio', 'dificil']) for (const lado of ['esq', 'dir']) {
    let lances = 0, borda = 0; const j = lado === 'esq' ? 0 : 1;
    for (let s = 1; s <= 60; s++) {
      const E = R.criar({ semente: s * 7919, aspecto: 390 / 844, jogadores: SO(lado, nivel) });
      let prox = 1, g = 0;
      while (!E.encerrado && g++ < 20000) {
        const a = E.j[j].anzol;
        if (a.fase === 'balanca' && E.t >= prox && !E.acabou && R.pescar(E, j)) lances++;
        for (const e of R.passo(E, 1 / 60)) if (e.tipo === 'vazio' && (a.x <= 0 || a.x >= E.W)) borda++;
        if (a.fase !== 'balanca') prox = E.t + 0.4 + ((s * 31 + g) % 10) / 10;
      }
    }
    assert.ok(borda / lances <= 0.12, `${nivel} ${lado}: ${(100 * borda / lances).toFixed(0)} % pela borda`);
  }
});

test('0.2.0 CA-3: o ângulo do anzol nunca pula, nem na volta, nem na rodada das boias', () => {
  for (const aspecto of [390 / 844, 844 / 390]) for (const rodada of ['limpa', 'socorro']) {
    const E = R.criar({ semente: 11, aspecto, jogadores: SO('esq', 'dificil'), rodada });
    E.proxPiranha = Infinity;
    let antes = null, prox = 1.3, maior = 0, voltas = 0, fora = false;
    while (!E.encerrado) {
      const a = E.j[0].anzol;
      if (a.fase === 'balanca' && E.t >= prox && R.pescar(E, 0)) prox = E.t + 2.3;
      R.passo(E, 1 / 60);
      if (a.fase === 'balanca') { if (antes != null) { maior = Math.max(maior, Math.abs(a.ang - antes)); if (fora) voltas++; } antes = a.ang; fora = false; } else fora = true;
    }
    assert.ok(voltas > 5, 'o anzol voltou várias vezes: ' + voltas);
    assert.ok(maior < 0.08, `aspecto ${aspecto.toFixed(2)}, ${rodada}: pulo de ${maior.toFixed(3)}`);
  }
});

test('0.2.0 CA-3: os dois lados do balanço ainda servem (chegam aos dois lados do lago)', () => {
  for (const aspecto of [390 / 844, 844 / 390]) for (const j of [0, 1]) {
    const E = R.criar({ semente: 3, aspecto, jogadores: SO(j ? 'dir' : 'esq', 'medio') });
    let min = 9, max = -9;
    for (let t = 0; t < 6; t += 1 / 60) { R.passo(E, 1 / 60); min = Math.min(min, E.j[j].anzol.ang); max = Math.max(max, E.j[j].anzol.ang); }
    assert.ok(min < -0.2 && max > 0.2, `balanço de ${min.toFixed(2)} a ${max.toFixed(2)}`);
  }
});

test('0.2.0 CA-5: estrelas por nível (números da 0.3.0, com a sequência)', () => {
  const casos = { facil: [120, 240], medio: [100, 200], dificil: [80, 160] };
  for (const n of Object.keys(casos)) {
    const [d, t] = casos[n];
    assert.deepEqual([0, 1, d - 1, d, t - 1, t, 5000].map(p => R.estrelas(p, n)), [0, 1, 1, 2, 2, 3, 3], n);
  }
});

// ---------- 0.3.0: sequência, missão do dia e páginas do álbum (docs/specs/glub-glub-missoes.md) ----------
function mergulhoCom(E, id) {   // um mergulho reto; id = o bicho posto no caminho (null = volta vazio)
  E.bichos = []; E.bolhas = []; E.proxPiranha = E.proxRaro = E.proxBolha = Infinity; E.tempo = 60; E.bonusFeito = true;
  const p = R.repouso(E, 0, 0); if (id) R.colocar(E, id, p.x, p.y + 130, { vel: 0 });
  R.pescar(E, 0, 0); const ev = [];
  for (let i = 0; i < 900; i++) { const antes = E.j[0].anzol.fase; E.bichos = E.bichos.filter(o => o.preso != null || (id && o.id === id && antes === 'desce')); ev.push(...R.passo(E, 1 / 60)); if (E.j[0].anzol.fase === 'balanca') break; }
  return ev;
}
test('0.3.0 CA-4: acertos seguidos valem 0, 0, 2, 3, 5, 5 pontos extras; vazio e linha cortada zeram', () => {
  const E = R.criar({ semente: 3, aspecto: 390 / 844, jogadores: [{ lado: 'esq', nivel: 'facil' }, { lado: 'dir', nivel: 'facil', fora: true }] });
  const extra = id => { const a = E.j[0].pontos, ev = mergulhoCom(E, id), s = ev.find(e => e.tipo === 'sequencia'); const d = E.j[0].pontos - a - (id ? R.POR_ID[id].pontos : 0); assert.equal(s ? s.pontos : 0, d); return d; };
  assert.deepEqual(['lambari', 'lambari', 'lambari', 'lambari', 'lambari', 'bota'].map(extra), [0, 0, 2, 3, 5, 5]);
  assert.equal(extra(null), 0);
  assert.deepEqual(['lambari', 'lambari', 'lambari'].map(extra), [0, 0, 2]);
  const p = R.repouso(E, 0, 0); E.bichos = []; R.pescar(E, 0, 0); R.colocar(E, 'piranha', p.x, p.y + 120, { vel: 0 });
  for (let i = 0; i < 120 && E.j[0].anzol.fase !== 'cortada'; i++) R.passo(E, 1 / 60);
  assert.equal(E.j[0].anzol.fase, 'cortada'); assert.equal(E.j[0].seq, 0);
});
test('0.3.0 CA-5: 17 dias seguidos, 17 missões diferentes, de bichos que aparecem fora das rodadas', () => {
  const vistas = new Set();
  for (let d = 0; d < 17; d++) {
    const dia = new Date(Date.UTC(2026, 11, 24 + d)).toISOString().slice(0, 10), m = R.missao(dia), b = R.POR_ID[m.id];
    assert.deepEqual(R.missao(dia), m, 'mesmo dia, mesma missão');
    assert.ok(b.faixa >= 1 && b.faixa <= 4 && !b.raro && ['bicho', 'premio'].includes(b.tipo), m.id);
    assert.ok(Number.isInteger(m.n) && m.n >= 2 && m.n <= 5, m.id + ' × ' + m.n);
    vistas.add(m.id);
  }
  assert.equal(vistas.size, 17);
});
test('0.3.0 RN-4 e RN-5: cada figurinha está numa página só, e os prêmios abrem pela página ou pelas missões', () => {
  const todas = R.BICHOS.filter(b => ['bicho', 'premio', 'chefe'].includes(b.tipo)).map(b => b.id).sort();
  assert.deepEqual([].concat(...R.PAGINAS.map(p => p.ids)).sort(), todas);
  assert.deepEqual(R.premios({}, 0), []);
  const album = {}; R.PAGINAS[0].ids.forEach(id => { album[id] = 1; });
  assert.deepEqual(R.premios(album, 0), ['chapeu-azul']);
  delete album[R.PAGINAS[0].ids[2]]; assert.deepEqual(R.premios(album, 2), []);
  assert.deepEqual(R.premios({}, 3), ['vara-arcoiris']);
  todas.forEach(id => { album[id] = 1; }); assert.equal(R.premios(album, 3).length, 6);
});

// ---------- 0.4.0: lago vivo (docs/specs/glub-glub-lago-vivo.md) ----------
const soSozinho = (nivel, asp, s) => { const E = R.criar({ semente: s || 7, aspecto: asp || 390 / 844, jogadores: [{ lado: 'esq', nivel: nivel || 'facil' }, { lado: 'dir', nivel: nivel || 'facil', fora: true }] }); E.bonusFeito = true; E.proxPiranha = E.proxRaro = E.proxBolha = Infinity; return E; };

test('0.4.0 CA-4: o peixe foge só depois que o anzol passou rente; tesouro não foge; quem mira certo pesca', () => {
  const lance = (id, lado) => {   // bicho parado ao lado (ou no meio) do caminho do anzol
    const E = soSozinho(); E.bichos = []; E.repor = false; E.j[0].anzol.ang = 0;
    const p = R.repouso(E, 0, 0), o = R.colocar(E, id, p.x, p.y + 330, { vel: 0.045 }), rx = o.tam * 1000 * E.esc / 2 + 6;
    o.x = p.x + lado * (rx + 22); o.dir = -Math.sign(lado) || 1; if (!lado) o.v = 0;
    R.pescar(E, 0, 0);
    let antes = 0, pico = 0, longe = 0, fim = 0, u = o.x; const normal = 0.045 * E.W * 1.2;
    for (let i = 0; i < 180; i++) { if (lado) { const ay = E.j[0].anzol.y; if (ay < o.y - o.tam * 500 * o.alt) o.x = u = p.x + lado * (rx + 22); }
      R.passo(E, 1 / 60); const v = (o.x - u) * 60; u = o.x; if (o.preso != null) return { pescou: true };
      if (E.j[0].anzol.y < o.y) antes = Math.max(antes, Math.abs(v)); else { pico = Math.max(pico, v * lado); if (i > 150) fim = Math.abs(v); } longe = (o.x - p.x) * lado; }
    return { pescou: false, antes, pico, fim, longe, normal, rx };
  };
  for (const lado of [1, -1]) {
    const r = lance('pacu', lado);
    assert.equal(r.pescou, false); assert.ok(r.antes <= r.normal * 1.7, 'antes de o anzol passar, nada normal: ' + JSON.stringify(r));
    assert.ok(r.pico > r.normal * 1.8, 'arranca para longe: ' + JSON.stringify(r)); assert.ok(r.longe > r.rx + 22);
    assert.ok(r.fim < r.normal * 1.7, 'volta ao passo normal: ' + JSON.stringify(r));
  }
  assert.equal(lance('pacu', 0).pescou, true, 'mirou certo, pescou');
  const E = soSozinho(); E.bichos = []; E.repor = false; const p = R.repouso(E, 0, 0), b = R.colocar(E, 'garrafa', p.x + 60, p.y + 300, { vel: 0 });
  R.pescar(E, 0, 0); for (let i = 0; i < 120; i++) R.passo(E, 1 / 60);
  assert.ok(Math.abs(b.x - (p.x + 60)) < 1, 'tesouro fica onde está');
});

test('0.4.0 CA-5: no fundo, os bichos grandes quase não se cobrem, em qualquer tela e nível', () => {
  for (const [tela, asp] of [['em pé', 390 / 844], ['deitado', 844 / 390], ['tablet', 4 / 3]]) for (const nivel of ['facil', 'medio', 'dificil']) {
    let n = 0, cobre = 0, menos = Infinity;
    for (let s = 1; s <= 30; s++) {
      const E = soSozinho(nivel, asp, s * 7919);
      for (let k = 0; k < 110; k++) {
        R.passo(E, 0.5); if (k % 7 === 3) R.pescar(E, 0);
        const todos = E.bichos.filter(o => o.faixa === 4 || o.faixa === 5), L = todos.filter(o => o.preso == null && !o.raro && o.x > 0 && o.x < E.W);
        menos = Math.min(menos, todos.length);
        const cx = o => { const m = o.tam * 1000 * E.esc / 2 * 0.9; return { x: o.x, y: o.y, m, h: m * o.alt }; };
        L.forEach((o, i) => { n++; const a = cx(o); if (L.some((p, q) => { if (q === i) return false; const b = cx(p), ix = Math.min(a.x + a.m, b.x + b.m) - Math.max(a.x - a.m, b.x - b.m), iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y - a.h, b.y - b.h); return ix > 0 && iy > 0 && ix * iy > 0.25 * Math.min(4 * a.m * a.h, 4 * b.m * b.h); })) cobre++; });
      }
    }
    assert.ok(100 * cobre / n <= 4, tela + ' ' + nivel + ': ' + (100 * cobre / n).toFixed(1) + ' % do tempo um em cima do outro');
    assert.ok(n > 30 * 110 * 1.2, tela + ' ' + nivel + ': bichos grandes à vista ' + (n / 3300).toFixed(1));
    assert.ok(menos >= 3, 'a quantidade não mudou: ' + menos);
  }
});
