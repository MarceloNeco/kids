// Testes do motor puro do Bagunçolândia: node --test baguncolandia/teste/
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../jogo.js');

const FIGS = [
  { id: 'melancia', papel: 'fruta', raio: 48 },
  { id: 'donut', papel: 'doce', raio: 40 },
  { id: 'pimentao', papel: 'vilao', raio: 44 },
  { id: 'bolinho', papel: 'heroi', raio: 46, mascote: true },
  { id: 'estrela', papel: 'poder', raio: 36, poder: 'x2' },
  { id: 'bola', papel: 'bola', raio: 34 }
];
function sorteioFixo(seq) { let i = 0; return () => seq[i++ % seq.length]; }
function partida(extra) {
  return B.criarPartida(Object.assign({ modo: 'corta', jogadores: 1, duracao: 60, dificuldade: 'normal', figuras: FIGS, aleatorio: sorteioFixo([0.5]) }, extra || {}));
}
function drenar(p) { return p.eventos(); }

test('rodada começa com placar zero, 3 vidas e tempo cheio', () => {
  const p = partida(); p.comecar();
  const e = p.estado();
  assert.equal(e.jogadores[0].pontos, 0);
  assert.equal(e.jogadores[0].vidas, 3);
  assert.equal(e.restante, 60);
  assert.equal(e.fase, 'jogando');
});

test('corta-corta lança frutas que sobem e caem (gravidade)', () => {
  const p = partida(); p.comecar();
  p.avancar(1200);                       // intervalo normal é 1 s: já lançou pelo menos uma
  const e = p.estado();
  assert.ok(e.coisas.length >= 1, 'lançou');
  const c = e.coisas[0]; const y0 = c.y, vy0 = c.vy;
  assert.ok(vy0 < 0, 'sobe (vy negativo)');
  p.avancar(500);
  const c2 = p.estado().coisas.find(x => x.id === c.id);
  assert.ok(c2 && c2.vy > vy0, 'gravidade freia a subida');
});

test('passar a mão por cima de uma fruta corta e dá pontos', () => {
  const p = partida(); p.comecar();
  p.lancar({ fig: 'melancia', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  const fruta = p.estado().coisas[0];
  assert.equal(fruta.papel, 'fruta');
  // dois pontos de movimento seguidos cruzando a fruta (x,y normalizados do palco do jogador)
  p.movimento(0, [[0.40, 0.5, 90]], 1000);
  p.movimento(0, [[0.60, 0.5, 90]], 1100);
  const ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'corte' && x.fig === 'melancia'), JSON.stringify(ev));
  assert.equal(p.estado().jogadores[0].pontos, 10);
  assert.equal(p.estado().coisas.filter(c => !c.morta).length, 0);
});

test('movimento fraco não corta', () => {
  const p = partida(); p.comecar();
  p.lancar({ fig: 'melancia', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.movimento(0, [[0.40, 0.5, 10]], 1000);
  p.movimento(0, [[0.60, 0.5, 10]], 1100);
  assert.equal(p.estado().jogadores[0].pontos, 0);
});

test('cortar um vilão tira uma vida', () => {
  const p = partida(); p.comecar();
  p.lancar({ fig: 'pimentao', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.movimento(0, [[0.40, 0.5, 90]], 1000);
  p.movimento(0, [[0.60, 0.5, 90]], 1100);
  assert.equal(p.estado().jogadores[0].vidas, 2);
  assert.ok(drenar(p).some(x => x.t === 'vilao'));
});

test('três frutas numa passada viram combo com bônus', () => {
  const p = partida(); p.comecar();
  [500, 640, 780].forEach((x, i) => p.lancar({ fig: 'melancia', x, y: 360, vx: 0, vy: 0 }, i));
  p.movimento(0, [[0.30, 0.5, 95]], 1000);
  p.movimento(0, [[0.70, 0.5, 95]], 1100);
  const ev = drenar(p);
  const combo = ev.find(x => x.t === 'combo');
  assert.ok(combo && combo.n === 3, JSON.stringify(ev));
  assert.equal(p.estado().jogadores[0].pontos, 30 + 15);   // 3×10 + bônus 3×5
});

test('não morre: perdeu os 3 corações, eles voltam e a rodada continua até o tempo zerar', () => {
  const p = partida({ duracao: 60 }); p.comecar(); limpar(p); rodar(p, 100);
  for (let k = 0; k < 4; k++) { p.estado().coisas.length = 0; p.obstaculo({ tipo: 'baixo', x: 700, vx: -500 }, 0); rodar(p, 1500); }   // bate 4 vezes (a criança parada no chão)
  assert.equal(p.estado().fase, 'jogando', 'continua brincando');
  assert.ok(p.estado().jogadores[0].vidas > 0, 'os corações voltaram');
});
test('a rodada acaba quando o tempo zera', () => {
  const p = partida({ duracao: 5 }); p.comecar();
  p.avancar(5200);
  assert.equal(p.estado().fase, 'fim');
  assert.ok(drenar(p).some(x => x.t === 'fim'));
});

test('pega-pega: tocar num herói pega; vilão tira 5; mascote vale dobro', () => {
  const p = partida({ modo: 'pega' }); p.comecar();
  p.lancar({ fig: 'bolinho', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.movimento(0, [[0.5, 0.5, 80]], 1000);
  assert.equal(p.estado().jogadores[0].pontos, 30);
  p.lancar({ fig: 'pimentao', x: 300, y: 300, vx: 0, vy: 0 }, 1);
  p.movimento(0, [[300 / 1280, 300 / 720, 80]], 1300);
  assert.equal(p.estado().jogadores[0].pontos, 25);
  assert.ok(drenar(p).some(x => x.t === 'pegou' && x.fig === 'bolinho'));
});

test('poder x2 dobra os pontos por 10 s', () => {
  const p = partida({ modo: 'pega' }); p.comecar();
  p.lancar({ fig: 'estrela', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.movimento(0, [[0.5, 0.5, 80]], 1000);
  assert.equal(p.estado().jogadores[0].poder, 'x2');
  p.lancar({ fig: 'bolinho', x: 640, y: 360, vx: 0, vy: 0 }, 1);
  p.movimento(0, [[0.5, 0.5, 80]], 1300);
  assert.equal(p.estado().jogadores[0].pontos, 60);   // 30 × 2
  p.avancar(10500);
  assert.equal(p.estado().jogadores[0].poder, null);
});

test('chuta-chuta: só movimento na zona de chute conta, e gol vale 30', () => {
  const p = partida({ modo: 'chuta' }); p.comecar();
  p.zonaChute(0, 0.65);   // chute = abaixo de 65% da altura
  p.lancar({ fig: 'bola', x: 640, y: 600, vx: 0, vy: 0 }, 0);
  p.movimento(0, [[0.5, 600 / 720, 90]], 1000);     // ponto em cima da bola, na zona
  let ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'chutou'), JSON.stringify(ev));
  assert.equal(p.estado().jogadores[0].pontos, 10);
  const bola = p.estado().coisas.find(c => c.papel === 'bola');
  assert.ok(bola.vy < 0, 'a bola voa para cima depois do chute');
  // bola fora da zona não chuta
  p.lancar({ fig: 'bola', x: 300, y: 200, vx: 0, vy: 0 }, 1);
  p.movimento(0, [[300 / 1280, 200 / 720, 90]], 1300);
  assert.ok(!drenar(p).some(x => x.t === 'chutou'));
  // gol: bola chutada que entra na trave
  const trave = p.estado().trave;
  p.lancar({ fig: 'bola', x: trave.x + trave.w / 2, y: trave.y + trave.h + 10, vx: 0, vy: -900, chutada: true }, 2);
  p.avancar(100);
  assert.ok(drenar(p).some(x => x.t === 'gol'));
  assert.equal(p.estado().jogadores[0].pontos, 40);
});

test('dois jogadores têm placar separado', () => {
  const p = partida({ jogadores: 2 }); p.comecar();
  p.lancar({ fig: 'melancia', x: 960, y: 360, vx: 0, vy: 0, j: 1 }, 0);   // raia do jogador 2 = metade direita
  p.movimento(1, [[0.4, 0.5, 90]], 1000);
  p.movimento(1, [[0.6, 0.5, 90]], 1100);
  assert.equal(p.estado().jogadores[0].pontos, 0);
  assert.equal(p.estado().jogadores[1].pontos, 10);
});

test('separar os pontos de uma câmera só entre dois jogadores (metade esquerda = 1)', () => {
  const r = B.separarJogadores([[0.2, 0.5, 80], [0.8, 0.3, 60]]);
  assert.deepEqual(r[0], [[0.4, 0.5, 80]]);
  assert.deepEqual(r[1], [[0.6, 0.3, 60]]);
});

test('validar: aceita mensagens certas e recusa lixo', () => {
  assert.ok(B.validar({ t: 'join', id: 'abc12345', nome: 'Ana' }));
  assert.equal(B.validar({ t: 'join', id: 'abc12345', nome: 'Um nome comprido demais para caber' }), null);
  assert.equal(B.validar({ t: 'hack', id: 'x' }), null);
  assert.equal(B.validar({ t: 'offer', id: 'abc12345', nome: 'Ana', sdp: 'texto' }), null);
  assert.ok(B.validar({ t: 'offer', id: 'abc12345', nome: 'Ana', sdp: { type: 'offer', sdp: 'v=0' } }));
  assert.equal(B.validar({ t: 'offer', id: 'abc12345', nome: 'Ana', sdp: { type: 'rollback', sdp: 'v=0' } }), null);
  assert.equal(B.validar({ t: 'cmd', acao: 'apagar-tudo' }), null);
  assert.ok(B.validar({ t: 'cmd', acao: 'comecar', modo: 'corta' }));
  assert.equal(B.validar({ t: 'cmd', acao: 'musica', texto: 'x'.repeat(500) }).texto.length, 200);
  assert.equal(B.validar({ t: 'cmd', acao: 'config', ambiente: 'matrix' }).ambiente, 'paisagem');
  assert.equal(B.validar({ t: 'dados', bpm: 999 }).bpm, 220);
  const bo = B.validar({ t: 'cmd', acao: 'boneco', j: 1, boneco: { cabeca: 'liliLimao', cor: '#ff4fa3', roupa: 'vestido', acessorio: 'laco', pele: 'red', sapato: '#fff' } });
  assert.equal(bo.j, 1); assert.equal(bo.boneco.cabeca, 'liliLimao'); assert.equal(bo.boneco.roupa, 'vestido'); assert.equal(bo.boneco.pele, undefined); assert.equal(bo.boneco.sapato, undefined);
  assert.equal(B.validar({ t: 'cmd', acao: 'boneco', boneco: 'x' }), null);
  assert.equal(B.validar({ t: 'cmd', acao: 'boneco', boneco: { cabeca: '<img>' } }).boneco.cabeca, undefined);
  assert.deepEqual(B.validar({ t: 'dados', c: [0.1, 0.2, 0.3, 0.4] }).c, { x: 0.1, y: 0.2, w: 0.3, h: 0.4 });
  // estado (da TV para os celulares) também é conferido: fase de lista fechada, lista só de ids, pontos até 4
  const es = B.validar({ t: 'estado', fase: 'hack', lista: 'x', pontos: [{ nome: 'Ana', pontos: 10 }, {}, {}, {}, {}, {}], eu: 9 });
  assert.equal(es.fase, 'lobby'); assert.deepEqual(es.lista, []); assert.equal(es.pontos.length, 4); assert.equal(es.eu, 3);
  assert.equal(B.validar({ t: 'estado', fase: 'fim', lista: ['abcdefghijk', 'ruim'] }).lista.length, 1);
  assert.equal(B.validar('string'), null);
  assert.equal(B.validar({ t: 'join', id: '<script>', nome: 'Ana' }), null);
  const v = B.validar({ t: 'join', id: 'abc12345', nome: '  Ana <b>  ' });
  assert.equal(v.nome, 'Ana <b>');   // texto cru é guardado; quem mostra usa textContent
});

/* ---------- v0.2: corpo, Pula e abaixa, Bagunça de bolas ---------- */
test('corpo: a caixa calibrada vira posição; subir = pulo; encurtar = abaixado', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  p.calibrar(0, { x: 0.3, y: 0.1, w: 0.2, h: 0.8 });
  p.corpo(0, { x: 0.5, y: 0.1, w: 0.2, h: 0.8 }, 1000);
  let c = p.estado().jogadores[0].corpo;
  assert.ok(Math.abs(c.x - 0.6) < 0.01, 'x = centro da caixa');
  assert.equal(c.pulando, false); assert.equal(c.abaixado, false);
  p.corpo(0, { x: 0.5, y: 0.1 - 0.15, w: 0.2, h: 0.8 }, 1100);
  assert.equal(p.estado().jogadores[0].corpo.pulando, true, 'topo subiu 15 % da altura = pulo');
  p.corpo(0, { x: 0.5, y: 0.45, w: 0.25, h: 0.45 }, 1200);
  c = p.estado().jogadores[0].corpo;
  assert.equal(c.abaixado, true, 'altura caiu para 56 % = abaixado');
  assert.equal(c.pulando, false);
});

test('pula e abaixa: tronco baixo exige pulo; galho alto exige abaixar; passar vale 10', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  p.calibrar(0, { x: 0.4, y: 0.1, w: 0.2, h: 0.8 });
  p.corpo(0, { x: 0.4, y: 0.1, w: 0.2, h: 0.8 }, 1000);          // parado no meio
  // tronco vindo da direita, já perto do boneco, sem pular → bate
  p.obstaculo({ tipo: 'baixo', x: 700, vx: -400 }, 0);
  p.avancar(100); p.avancar(100); p.avancar(100);
  let ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'bateu' && x.tipo === 'baixo'), JSON.stringify(ev));
  assert.equal(p.estado().jogadores[0].vidas, 2);
  // outro tronco, agora pulando → passa
  p.obstaculo({ tipo: 'baixo', x: 700, vx: -400 }, 0);
  p.corpo(0, { x: 0.4, y: 0.1 - 0.2, w: 0.2, h: 0.8 }, 1500);
  for (let i = 0; i < 6; i++) { p.corpo(0, { x: 0.4, y: 0.1 - 0.2, w: 0.2, h: 0.8 }, 1500 + i * 100); p.avancar(100); }
  ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'desviou'), JSON.stringify(ev));
  assert.ok(!ev.some(x => x.t === 'bateu'));
  assert.equal(p.estado().jogadores[0].pontos, 10);
  // galho alto: em pé bate; abaixado passa
  p.corpo(0, { x: 0.4, y: 0.1, w: 0.2, h: 0.8 }, 2200);
  p.obstaculo({ tipo: 'alto', x: 700, vx: -400 }, 0);
  for (let i = 0; i < 4; i++) { p.corpo(0, { x: 0.4, y: 0.1, w: 0.2, h: 0.8 }, 2300 + i * 100); p.avancar(100); }
  assert.ok(drenar(p).some(x => x.t === 'bateu' && x.tipo === 'alto'));
  p.obstaculo({ tipo: 'alto', x: 700, vx: -400 }, 0);
  for (let i = 0; i < 6; i++) { p.corpo(0, { x: 0.4, y: 0.45, w: 0.25, h: 0.45 }, 2800 + i * 100); p.avancar(100); }
  ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'desviou') && !ev.some(x => x.t === 'bateu'), JSON.stringify(ev));
});

test('pula e abaixa: lança obstáculos sozinho e avisa antes (evento aviso)', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  for (let i = 0; i < 18; i++) p.avancar(100);
  const ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'aviso' && (x.tipo === 'baixo' || x.tipo === 'alto')), JSON.stringify(ev));
  assert.ok(p.estado().coisas.some(c => c.papel === 'obstaculo'));
});

test('bagunça de bolas: encostar numa bola vale 5 e a empurra; bomba tira vida', () => {
  const p = partida({ modo: 'bolas' }); p.comecar();
  p.lancar({ fig: 'bola', x: 640, y: 500, vx: 0, vy: 0, estilo: 'quica' }, 0);
  p.movimento(0, [[0.5, 500 / 720, 80]], 1000);
  const ev = drenar(p);
  assert.ok(ev.some(x => x.t === 'tocou'), JSON.stringify(ev));
  assert.equal(p.estado().jogadores[0].pontos, 5);
  const b = p.estado().coisas.find(c => c.papel === 'bola');
  assert.ok(!b.morta && (b.vx !== 0 || b.vy !== 0), 'a bola continua, empurrada');
  p.lancar({ fig: 'pimentao', x: 300, y: 500, vx: 0, vy: 0, estilo: 'quica' }, 1);
  p.movimento(0, [[300 / 1280, 500 / 720, 80]], 1400);
  assert.equal(p.estado().jogadores[0].vidas, 2);
});

test('bagunça de bolas: as bolas quicam no chão e nas paredes', () => {
  const p = partida({ modo: 'bolas' }); p.comecar();
  const b = p.lancar({ fig: 'bola', x: 640, y: 600, vx: 300, vy: 0, estilo: 'quica' }, 0);
  for (let i = 0; i < 30; i++) p.avancar(100);
  const c = p.estado().coisas.find(x => x.id === b.id);
  assert.ok(c, 'não some');
  assert.ok(c.x > 0 && c.x < 1280 && c.y < 720, 'fica dentro do palco');
});

/* ---------- v0.4: esqueleto por IA ---------- */
// 13 pontos [x,y] normalizados e espelhados: 0 nariz, 1-2 ombros, 3-4 cotovelos, 5-6 pulsos, 7-8 quadris, 9-10 joelhos, 11-12 tornozelos
function pose(o) {
  o = o || {};
  const dx = o.dx || 0, dy = o.dy || 0, agacho = o.agacho || 0;
  const y = v => v - dy + (v > 0.5 ? -agacho * (v - 0.5) * 2 : 0);
  return [[0.5 + dx, y(0.15)], [0.42 + dx, y(0.3)], [0.58 + dx, y(0.3)], [0.36 + dx, y(0.45)], [0.64 + dx, y(0.45)],
    o.pulsoE || [0.33 + dx, y(0.58)], o.pulsoD || [0.67 + dx, y(0.58)], [0.45 + dx, y(0.55)], [0.55 + dx, y(0.55)],
    [0.45 + dx, y(0.72)], [0.55 + dx, y(0.72)], o.peE || [0.45 + dx, y(0.9)], o.peD || [0.55 + dx, y(0.9)]];
}

test('esqueleto: o pulso em movimento rápido corta a fruta', () => {
  const p = partida(); p.comecar();
  p.lancar({ fig: 'melancia', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.esqueleto(0, pose({ pulsoD: [0.3, 0.5] }), 1000);
  p.esqueleto(0, pose({ pulsoD: [0.7, 0.5] }), 1100);
  assert.ok(drenar(p).some(e => e.t === 'corte'));
});

test('esqueleto: pulso parado não corta', () => {
  const p = partida(); p.comecar();
  p.lancar({ fig: 'melancia', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.esqueleto(0, pose({ pulsoD: [0.5, 0.5] }), 1000);
  p.esqueleto(0, pose({ pulsoD: [0.5, 0.5] }), 1100);
  assert.ok(!drenar(p).some(e => e.t === 'corte'));
});

test('esqueleto no chuta-chuta: só o pé chuta a bola (mão não vale)', () => {
  const p = partida({ modo: 'chuta' }); p.comecar();
  p.lancar({ fig: 'bola', x: 640, y: 300, vx: 0, vy: 0 }, 0);
  p.esqueleto(0, pose({ pulsoD: [0.3, 300 / 720] }), 1000);
  p.esqueleto(0, pose({ pulsoD: [0.7, 300 / 720] }), 1100);     // mão passa pela bola (fora da zona de chute, mas com esqueleto a zona não manda)
  assert.ok(!drenar(p).some(e => e.t === 'chutou'), 'mão não chuta');
  p.esqueleto(0, pose({ peD: [0.3, 300 / 720] }), 1200);
  p.esqueleto(0, pose({ peD: [0.7, 300 / 720] }), 1300);      // pé passa pela bola
  assert.ok(drenar(p).some(e => e.t === 'chutou'), 'pé chuta');
});

test('esqueleto alimenta o corpo: andar, pular e abaixar sem calibração', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  for (let i = 0; i < 12; i++) p.esqueleto(0, pose(), 1000 + i * 100);   // 1,2 s parado: vira referência
  let c = p.estado().jogadores[0].corpo;
  assert.ok(Math.abs(c.x - 0.5) < 0.03 && !c.pulando && !c.abaixado);
  p.esqueleto(0, pose({ dx: 0.2 }), 2300); p.esqueleto(0, pose({ dx: 0.2 }), 2400);
  assert.ok(p.estado().jogadores[0].corpo.x > 0.6, 'andou para a direita');
  p.esqueleto(0, pose({ dy: 0.15 }), 2500);
  assert.equal(p.estado().jogadores[0].corpo.pulando, true, 'subiu = pulo');
  p.esqueleto(0, pose({ agacho: 0.5 }), 2600);
  assert.equal(p.estado().jogadores[0].corpo.abaixado, true, 'encolheu = abaixado');
  assert.ok(p.estado().jogadores[0].esqueleto, 'o esqueleto fica no estado para o desenho');
});

test('validar aceita esqueleto compacto e recusa lixo', () => {
  const ok = B.validar({ t: 'dados', k: [pose()] });
  assert.equal(ok.k.length, 1); assert.equal(ok.k[0].length, 13);
  assert.equal(B.validar({ t: 'dados', k: 'x' }).k, undefined);
  assert.equal(B.validar({ t: 'dados', k: [[[1, 2]]] }).k, undefined);
});

/* ---------- body reading made on the phone (spec docs/specs/baguncolandia-leitura-do-corpo.md, RN-15, RN-16) ---------- */
const reading = o => Object.assign({ n: 0, o: 1, w: '', r: 1, j: 0, c: 0, x: 0.5, h: 0.5 }, o || {});
const body = p => p.estado().jogadores[0].corpo;

test('CA-13: the reading that comes with the skeleton decides jump and crouch; the box of the skeleton does not', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  p.esqueleto(0, pose(), 1000, reading()); p.avancar(100);
  assert.equal(body(p).pulando, false); assert.equal(body(p).abaixado, false);
  p.esqueleto(0, pose(), 1100, reading({ j: 1 })); assert.equal(body(p).pulando, true, 'jumping because the phone says so');
  p.esqueleto(0, pose({ dy: 0.15 }), 1200, reading()); assert.equal(body(p).pulando, false, 'a skeleton higher up is not a jump any more');
  p.esqueleto(0, pose(), 1300, reading({ c: 1 })); assert.equal(body(p).abaixado, true);
  p.esqueleto(0, pose({ agacho: 0.5 }), 1400, reading()); assert.equal(body(p).abaixado, false, 'a shorter skeleton is not a crouch any more');
  p.esqueleto(0, pose(), 1500, reading({ j: 1, c: 1 })); assert.equal(body(p).pulando, true); assert.equal(body(p).abaixado, false, 'never both');
});

test('CA-13: a reading without a skeleton (held command) still moves the avatar; no reading for 0.7 s lets go', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  p.esqueleto(0, null, 1000, reading({ n: -1, j: 1, x: 0.8 }));
  assert.equal(body(p).pulando, true); assert.ok(Math.abs(body(p).x - 0.8) < 1e-9, 'the position comes from the reading');
  p.avancar(600); assert.equal(body(p).pulando, true, '0.6 s without news: still jumping');
  p.avancar(200); assert.equal(body(p).pulando, false, '0.8 s without news: lets go (the avatar used to stay in the air)');
  p.esqueleto(0, null, 2000, reading({ n: -1, c: 1 })); assert.equal(body(p).abaixado, true);
  p.avancar(800); assert.equal(body(p).abaixado, false);
});

test('CA-13: a reading that does not count or is not ready commands nothing', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  p.esqueleto(0, pose(), 1000, reading({ r: 0, j: 1 })); assert.equal(body(p).pulando, false, 'not ready yet');
  p.esqueleto(0, pose({ pulsoD: [0.3, 0.5] }), 1100, reading()); p.lancar({ fig: 'melancia', x: 640, y: 360, vx: 0, vy: 0 }, 0);
  p.esqueleto(0, pose({ pulsoD: [0.7, 0.5] }), 1200, reading());
  assert.ok(drenar(p).some(e => e.t === 'corte'), 'hands and feet still play as before');
});

test('CA-15: a phone with the earlier version (skeleton only) plays as before', () => {
  const p = partida({ modo: 'pula' }); p.comecar();
  for (let i = 0; i < 12; i++) p.esqueleto(0, pose(), 1000 + i * 100);
  p.esqueleto(0, pose({ dy: 0.15 }), 2300); assert.equal(body(p).pulando, true);
  p.esqueleto(0, pose({ agacho: 0.5 }), 2400); assert.equal(body(p).abaixado, true);
  p.avancar(2000); assert.equal(body(p).abaixado, true, 'and it is not let go by the new rule');
});

test('CA-14: validar keeps a clean reading and cleans or refuses a crooked one', () => {
  const ok = B.validar({ t: 'dados', k: [pose(), pose()], s: [{ n: 1, o: 1, w: '', r: 1, j: 1, c: 0, x: 0.31, h: 0.3 }, { n: -1, o: 0, w: 'cut', r: 0, j: 0, c: 0, x: 0.7, h: null }] });
  assert.deepEqual(ok.s, [{ n: 1, o: 1, w: '', r: 1, j: 1, c: 0, x: 0.31, h: 0.3 }, { n: -1, o: 0, w: 'cut', r: 0, j: 0, c: 0, x: 0.7, h: null }]);
  const dirty = B.validar({ t: 'dados', k: [pose()], s: [{ n: 5, o: 'yes', w: '<b>', r: {}, j: 7, c: null, x: 'abc', h: 99, extra: 'x'.repeat(5000) }] }).s[0];
  assert.deepEqual(dirty, { n: -1, o: 1, w: '', r: 1, j: 1, c: 0, x: 0, h: 1.5 }, 'numbers inside limits, flags 0 or 1, unknown fields gone');
  assert.equal(B.validar({ t: 'dados', s: [{ n: 0, o: 1 }] }).s[0].n, -1, 'points to a skeleton that did not come');
  assert.equal(B.validar({ t: 'dados', s: new Array(50).fill({ n: -1 }) }).s.length, 2, 'two readings at most');
  for (const bad of ['x', 7, { a: 1 }, [null], [[1, 2]], ['a']]) assert.equal(B.validar({ t: 'dados', s: bad }).s, undefined, JSON.stringify(bad));
  assert.equal(B.validar({ t: 'energia', s: [{ n: -1 }] }).s, undefined, 'only on the direct channel');
});

test('validar: boneco leva "eu" (qual joga quando é 1 pessoa) só se for true', () => {
  assert.strictEqual(B.validar({ t: 'cmd', acao: 'boneco', j: 1, boneco: { cabeca: 'menino' }, eu: true }).eu, true);
  assert.strictEqual(B.validar({ t: 'cmd', acao: 'boneco', j: 1, boneco: { cabeca: 'menino' }, eu: 'sim' }).eu, undefined);
  assert.strictEqual(B.validar({ t: 'cmd', acao: 'boneco', j: 0, boneco: { cabeca: 'menino' } }).eu, undefined);
});

/* 🧍 "Boneco vai até lá" (no dedo): o boneco anda até o dedo, pula para alcançar e só vale o que encosta nele */
function vaiPartida(modo) { const p = partida({ modo: modo || 'corta', vai: true }); p.comecar(); return p; }
function limpar(p) { p.estado().coisas.length = 0; }
function rodar(p, ms, passo = 16) { for (let t = 0; t < ms; t += passo) p.avancar(passo); }

test('vai até lá: responde na hora e cruza a tela em ~1,5 s, sem teleporte', () => {
  const p = vaiPartida(); limpar(p);
  const x0 = p.estado().jogadores[0].vai.x;
  p.alvo(0, 0.95, 0.8); p.avancar(50);
  const x1 = p.estado().jogadores[0].vai.x;
  assert.ok(x1 > x0, 'já começou a andar no primeiro quadro');
  let ant = x1, maior = 0;
  for (let t = 0; t < 1500; t += 16) { p.avancar(16); limpar(p); const x = p.estado().jogadores[0].vai.x; maior = Math.max(maior, (x - ant) / 0.016); ant = x; }
  assert.ok(maior <= 1280 / 1.5 + 1, 'nunca passa de 1 tela em 1,5 s: ' + maior);
  const fim = p.estado().jogadores[0].vai.x;
  assert.ok(Math.abs(fim - 0.95 * 1280) < 120 || fim >= 1280 - 0.2 * 720 * 0.56 - 1, 'chegou perto do dedo: ' + fim);
});

test('vai até lá: alvo alto → pula sozinho; alvo baixo → fica no chão', () => {
  const p = vaiPartida(); limpar(p);
  p.alvo(0, 0.5, 0.1); let menor = 0; for (let t = 0; t < 600; t += 16) { p.avancar(16); limpar(p); menor = Math.min(menor, p.estado().jogadores[0].vai.y); }
  assert.ok(menor < -40, 'pulou: ' + menor);
  assert.ok(0.86 * 720 + menor - 0.56 * 720 * 1.18 <= 0.1 * 720, 'a mão alcançou a altura do dedo');
  const q = vaiPartida(); limpar(q);
  q.alvo(0, 0.5, 0.8); let m2 = 0; for (let t = 0; t < 600; t += 16) { q.avancar(16); limpar(q); m2 = Math.min(m2, q.estado().jogadores[0].vai.y); }
  assert.equal(m2, 0);
});

test('vai até lá: só vale encostando — fruta longe não conta, fruta no corpo conta', () => {
  const p = vaiPartida(); limpar(p);
  p.lancar({ fig: 'melancia', x: 150, y: 500, estilo: 'voa' }, 0); rodar(p, 300);
  assert.equal(p.estado().jogadores[0].pontos, 0, 'longe do boneco não marca');
  p.alvo(0, 150 / 1280, 0.7); rodar(p, 1500);
  assert.ok(p.estado().jogadores[0].pontos > 0, 'o boneco foi até lá e encostou');
});

test('vai até lá: no chuta-chuta a bola só vai com as pernas (não com a cabeça)', () => {
  const p = vaiPartida('chuta'); limpar(p);
  const alta = p.lancar({ fig: 'bola', x: 640, y: 330, estilo: 'voa' }, 0); p.avancar(16);
  assert.ok(!alta.chutada, 'bola na altura da cabeça não é chute');
  const baixa = p.lancar({ fig: 'bola', x: 640, y: 660, estilo: 'voa' }, 0); p.avancar(16);
  assert.ok(baixa.chutada, 'bola no pé é chute');
});

/* 🐰 Pega-pega com bichos */
const BICHOS = [
  { id: 'coelho', papel: 'bicho', raio: 46, anda: 'pula', tam: 124, vel: 220 },
  { id: 'borboleta', papel: 'bicho', raio: 46, anda: 'voa', tam: 84, vel: 150 },
  { id: 'toupeira', papel: 'bicho', raio: 46, anda: 'buraco', tam: 100, vel: 90 },
  { id: 'cavalo', papel: 'bicho', raio: 46, anda: 'anda', tam: 540, vel: 300 }
];
function pegaPega(extra) { const p = partida(Object.assign({ modo: 'pega', figuras: FIGS.concat(BICHOS) }, extra || {})); p.comecar(); return p; }
function bichos(p) { return p.estado().coisas.filter(c => c.estilo === 'bicho'); }
function ate(p, cond, ms) { for (let t = 0; t < ms; t += 16) { p.avancar(16); if (cond()) return true; } return false; }

test('pega-pega: os bichos entram no lugar dos heróis e ficam à vista, longe do cantinho', () => {
  const p = pegaPega();
  assert.ok(ate(p, () => bichos(p).some(c => c.b.fase === 'fica'), 8000), 'um bicho chegou');
  const c = bichos(p).find(x => x.b.fase === 'fica');
  assert.ok(c.x - c.tam / 2 >= -1 && c.x + c.tam / 2 <= 1281, 'inteiro dentro da tela: ' + c.fig);
  assert.ok(c.x > 250, 'não nasce no cantinho');
  assert.ok(!p.estado().coisas.some(x => x.papel === 'heroi'), 'sem heróis no lugar dos bichos');
});

test('pega-pega: bicho que ninguém pega vai embora sozinho', () => {
  const p = pegaPega();
  ate(p, () => bichos(p).length > 0, 8000);
  const c = bichos(p)[0];
  assert.ok(ate(p, () => !p.estado().coisas.includes(c), 20000), 'sumiu depois de esperar');
});

test('pega-pega: pegou → +15, vai ao cantinho, fica ~10 s e sai andando; não se pega duas vezes', () => {
  const p = partida({ modo: 'pega', figuras: FIGS.concat([BICHOS[0]]) }); p.comecar();
  ate(p, () => bichos(p).some(c => c.b.fase === 'fica' && c.anda !== 'buraco'), 10000);
  const c = bichos(p).find(x => x.b.fase === 'fica' && x.anda !== 'buraco');
  p.movimento(0, [[c.x / 1280, c.y / 720, 100]], 1000);
  assert.equal(p.estado().jogadores[0].pontos, 15);
  assert.equal(c.b.fase, 'pego');
  assert.ok(ate(p, () => c.b.fase === 'canto', 8000), 'chegou ao cantinho');
  assert.ok(c.x < 450, 'cantinho de baixo à esquerda: ' + c.x);
  p.movimento(0, [[c.x / 1280, c.y / 720, 100]], 9000); assert.equal(p.estado().jogadores[0].pontos, 15, 'no cantinho não conta de novo');
  rodar(p, 9000); assert.equal(c.b.fase, 'canto', 'ainda descansando');
  assert.ok(ate(p, () => !p.estado().coisas.includes(c), 12000), 'saiu da tela');
});

test('pega-pega: a toupeira sai do buraco e só dá para pegar quando está fora', () => {
  const p = partida({ modo: 'pega', figuras: FIGS.concat([BICHOS[2]]) }); p.comecar();
  ate(p, () => bichos(p).length > 0, 8000);
  const t = bichos(p)[0]; assert.ok(t.b.k < 0.35);
  p.movimento(0, [[t.x / 1280, t.y / 720, 100]], 500); assert.equal(p.estado().jogadores[0].pontos, 0, 'dentro do buraco não conta');
  ate(p, () => t.b.k >= 1, 2000);
  p.movimento(0, [[t.x / 1280, t.y / 720, 100]], 2600); assert.equal(p.estado().jogadores[0].pontos, 15);
});

test('pega-pega no difícil: o boneco anda até o bicho e pega encostando', () => {
  const p = partida({ modo: 'pega', figuras: FIGS.concat([BICHOS[0]]), vai: true }); p.comecar();
  ate(p, () => bichos(p).length > 0, 8000);
  const c = bichos(p)[0];
  p.alvo(0, c.b.px / 1280, 0.8);   // o dedo vai onde o coelho vai parar
  assert.ok(ate(p, () => c.pego, 6000), 'pegou');
});

test('⌨️ no 💪 Difícil: ← → andam até a beira e ↑ pula; no 😊 Fácil o teclado não faz nada', () => {
  const p = vaiPartida(); limpar(p);
  const x0 = p.estado().jogadores[0].vai.x; p.teclas(0, { esq: true }); rodar(p, 600); limpar(p);
  assert.ok(p.estado().jogadores[0].vai.x < x0 - 200, 'andou para a esquerda');
  p.teclas(0, { pulo: true }); p.avancar(16); assert.ok(p.estado().jogadores[0].vai.y < 0 || p.estado().jogadores[0].vai.vx !== undefined);
  let menor = 0; for (let t = 0; t < 400; t += 16) { p.avancar(16); limpar(p); menor = Math.min(menor, p.estado().jogadores[0].vai.y); } assert.ok(menor < -100);
  const f = partida(); f.comecar(); f.teclas(0, { dir: true }); f.avancar(16); assert.equal(f.estado().jogadores[0].vai, null);
});

test('👆 no dedo (Fácil): tocar do outro lado não teletransporta, o boneco anda até lá', () => {
  const p = partida({ modo: 'pega', toque: true }); p.comecar();
  p.corpo(0, { x: 0.1, y: 0.1, w: 0.2, h: 0.8 }, 1000); rodar(p, 2500);
  const x0 = p.estado().jogadores[0].corpo.x; assert.ok(Math.abs(x0 - 0.2) < 0.02, 'chegou na esquerda: ' + x0);
  p.corpo(0, { x: 0.8, y: 0.1, w: 0.2, h: 0.8 }, 9000); p.avancar(16);   // soltou e tocou do outro lado
  assert.ok(p.estado().jogadores[0].corpo.x - x0 < 0.02, 'não apareceu do outro lado');
  let ant = p.estado().jogadores[0].corpo.x, maior = 0;
  for (let t = 0; t < 2500; t += 16) { p.avancar(16); const x = p.estado().jogadores[0].corpo.x; maior = Math.max(maior, (x - ant) * 1280 / 0.016); ant = x; }
  assert.ok(maior <= 1280 / 2.4 + 1, 'velocidade de criança: ' + maior);
  assert.ok(Math.abs(p.estado().jogadores[0].corpo.x - 0.9) < 0.02, 'chegou na direita');
  const q = partida({ modo: 'pega' }); q.comecar(); q.corpo(0, { x: 0.8, y: 0.1, w: 0.2, h: 0.8 }, 1000);
  assert.ok(Math.abs(q.estado().jogadores[0].corpo.x - 0.9) < 0.01, 'com a câmera continua direto');
});

/* ⚽ chute mirado: reto vai no gol; para a esquerda, no alvo do papai; para a direita, no da mamãe */
function chutaPartida() { const p = partida({ modo: 'chuta' }); p.comecar(); limpar(p); return p; }
function chuteEm(p, dx) {   // uma passada pelo pé da bola (dx: para onde o dedo vai, px por passada de 50 ms)
  const b = p.lancar({ fig: 'bola', x: 640, y: 650, estilo: 'voa' }, 0);
  const ini = dx ? [640 - Math.sign(dx) * 120, 680] : [640, 715];   // começa longe da bola (fora do alcance) e passa por ela
  p.movimento(0, [[ini[0] / 1280, ini[1] / 720, 100]], 1000); p.movimento(0, [[(640 + Math.sign(dx) * 10) / 1280, 645 / 720, 100]], 1050);
  return b;
}
test('⚽ chute reto entra no gol', () => {
  const p = chutaPartida(); const b = chuteEm(p, 0);
  assert.ok(b.chutada && b.mira === 'gol');
  const ev = []; for (let t = 0; t < 1500; t += 16) { p.avancar(16); ev.push(...p.eventos()); }
  assert.ok(ev.some(e => e.t === 'gol'), 'GOOOL');
});
test('⚽ chute para a esquerda derruba o papai na piscina de bolinhas; ele sobe e senta de novo', () => {
  const p = chutaPartida(); const b = chuteEm(p, -1);
  assert.equal(b.mira, 'pai');
  const ev = []; for (let t = 0; t < 1500; t += 16) { p.avancar(16); ev.push(...p.eventos()); }
  const tq = ev.find(e => e.t === 'tanque'); assert.ok(tq && tq.quem === 'pai', 'acertou o alvo do papai');
  const pai = p.estado().tanques[0]; assert.notEqual(pai.fase, 'sentado');
  rodar(p, 4500); assert.equal(pai.fase, 'sentado', 'subiu a escadinha e sentou');
  const q = chutaPartida(); const b2 = chuteEm(q, 1); assert.equal(b2.mira, 'mae');
});
test('⚽ fora do Chuta-chuta não tem piscina de bolinhas', () => { const p = partida({ modo: 'corta' }); assert.equal(p.estado().tanques, null); });

test('🐰 sem terra (praia, cidade) não aparece toupeira nem minhoca', () => {
  const p = partida({ modo: 'pega', figuras: FIGS.concat([BICHOS[2]]), semBuraco: true }); p.comecar();
  rodar(p, 6000); assert.ok(!bichos(p).length, 'toupeira não apareceu');
});

/* 👨👩 quem joga junto: o papai na Bagunça de bolas, a mamãe no Pega-pega */
test('👨 na Bagunça de bolas o papai pede a bola, corre até ela e bate de volta para a criança', () => {
  const p = partida({ modo: 'bolas' }); p.comecar(); limpar(p);
  p.corpo(0, { x: 0.05, y: 0.1, w: 0.2, h: 0.8 }, 1000);   // criança à esquerda
  const P = () => p.estado().parentes[0];
  assert.ok(P() && P().quem === 'pai', 'o papai está em campo');
  let pediu = false; for (let t = 0; t < 3000; t += 16) { p.avancar(16); limpar(p); pediu = pediu || !!P().fala; }
  assert.ok(pediu, 'pediu a bola');
  const bola = p.lancar({ fig: 'bola', x: 900, y: 500, vx: 0, vy: 0, estilo: 'quica' }, 0);
  let bateu = false; for (let t = 0; t < 3000 && !bateu; t += 16) { p.avancar(16); const cs = p.estado().coisas; for (let i = cs.length - 1; i >= 0; i--) if (cs[i] !== bola) cs.splice(i, 1); bateu = p.eventos().some((e) => e.t === 'parente' && e.quem === 'pai'); }
  assert.ok(bateu, 'o papai bateu na bola');
  assert.ok(bola.vx < -100, 'devolveu para a criança (à esquerda)');
});
test('👩 no Pega-pega a mamãe corre atrás dos bichos e pega um', () => {
  const p = pegaPega({ figuras: FIGS.concat([BICHOS[0]]) }); limpar(p);
  p.corpo(0, { x: 0.02, y: 0.1, w: 0.15, h: 0.8 }, 1000);   // criança longe, no canto esquerdo
  assert.equal(p.estado().parentes[0].quem, 'mae');
  let foiMae = false; const pegou = ate(p, () => { foiMae = foiMae || p.eventos().some(e => e.t === 'parente' && e.quem === 'mae'); return foiMae; }, 20000);
  assert.ok(pegou, 'a mamãe pegou um bicho');
  assert.ok(p.estado().coisas.some(c => c.estilo === 'bicho' && c.pego), 'o bicho foi para o cantinho');
});
test('👨👩 quem joga junto só aparece com 1 pessoa, na Bagunça de bolas, no Pega-pega e no Pula e abaixa', () => {
  assert.deepEqual(partida({ modo: 'pula' }).estado().parentes.map(P => P.quem), ['pai', 'mae']);
  assert.equal(partida({ modo: 'pula', jogadores: 2 }).estado().parentes.length, 0);
  assert.equal(partida({ modo: 'bolas', jogadores: 2 }).estado().parentes.length, 0);
  assert.equal(partida({ modo: 'pega', jogadores: 2 }).estado().parentes.length, 0);
  assert.equal(partida({ modo: 'chuta' }).estado().parentes.length, 0);
  assert.equal(partida({ modo: 'corta' }).estado().parentes.length, 0);
});

/* ⬇️ abaixar também no 💪 Difícil (boneco vai até lá): ↓ no teclado ou o dedo parado embaixo dos pés */
test('⬇️ Difícil: com ↓ o boneco abaixa e o galho passa por cima; soltando, levanta', () => {
  const p = vaiPartida('pula'); limpar(p);
  p.teclas(0, { baixo: true }); rodar(p, 100);
  assert.equal(p.estado().jogadores[0].corpo.abaixado, true, 'abaixou');
  const ev = []; p.obstaculo({ tipo: 'alto', x: 900, vx: -500 }, 0);
  for (let t = 0; t < 2500; t += 16) { p.avancar(16); ev.push(...p.eventos()); }
  assert.ok(ev.some(e => e.t === 'desviou' && e.tipo === 'alto'), 'desviou do galho');
  assert.ok(!ev.some(e => e.t === 'bateu'), 'não bateu');
  p.teclas(0, { baixo: false }); rodar(p, 100);
  assert.equal(p.estado().jogadores[0].corpo.abaixado, false, 'levantou');
});
test('⬇️ Difícil: dedo parado embaixo dos pés abaixa; arrastando pelo chão, ele anda sem abaixar', () => {
  const p = vaiPartida('corta'); limpar(p);
  const ab = () => p.estado().jogadores[0].corpo.abaixado;
  p.alvo(0, 0.9, 0.97); let abaixouAndando = false;   // dedo no chão, longe: ele vai andando
  for (let t = 0; t < 400; t += 16) { p.avancar(16); limpar(p); abaixouAndando = abaixouAndando || ab(); }
  assert.ok(!abaixouAndando, 'andando não abaixa');
  rodar(p, 2500); assert.equal(ab(), true, 'chegou e o dedo ficou nos pés: abaixou');
  p.alvo(0, null); rodar(p, 100); assert.equal(ab(), false, 'soltou o dedo: levanta');
});

/* 🪵 papai e mamãe no Pula e abaixa: pulam o tronco e abaixam do galho; reagem ao que acontece com a criança */
function pulaComPais() { const p = partida({ modo: 'pula' }); p.comecar(); limpar(p); return p; }
test('🪵 papai e mamãe pulam o tronco e abaixam do galho, cada um quando ele chega', () => {
  const p = pulaComPais(); const PS = () => p.estado().parentes;
  const tronco = p.obstaculo({ tipo: 'baixo', x: 1280 + 100, vx: -420 }, 0);
  const pulou = { pai: false, mae: false };
  for (let t = 0; t < 4000; t += 16) { p.avancar(16); const cs = p.estado().coisas; for (let i = cs.length - 1; i >= 0; i--) if (cs[i] !== tronco) cs.splice(i, 1);   // só o tronco do teste
    PS().forEach(P => { if (P.y < -60) pulou[P.quem] = true; }); }
  assert.deepEqual(pulou, { pai: true, mae: true }, 'os dois pularam o tronco');
  for (let t = 0; t < 1500; t += 16) { limpar(p); p.avancar(16); }
  const abaixou = { pai: false, mae: false }; let paiPrimeiro = null;
  const galho = p.obstaculo({ tipo: 'alto', x: 1280 + 100, vx: -420 }, 0);
  const levantou = { pai: false, mae: false };
  for (let t = 0; t < 4000; t += 16) { p.avancar(16); const cs = p.estado().coisas; for (let i = cs.length - 1; i >= 0; i--) if (cs[i] !== galho) cs.splice(i, 1);   // só o galho do teste
    PS().forEach(P => { if (P.abaixa) { abaixou[P.quem] = true; if (!paiPrimeiro) paiPrimeiro = P.quem; } else if (abaixou[P.quem]) levantou[P.quem] = true; }); }
  assert.deepEqual(abaixou, { pai: true, mae: true }, 'os dois abaixaram do galho');
  assert.equal(paiPrimeiro, 'pai', 'o papai (à direita) vê o galho primeiro');
  assert.deepEqual(levantou, { pai: true, mae: true }, 'depois que passou, levantaram');
});
test('😢 a criança bateu no tronco: papai e mamãe ficam tristes; 🎉 desviou: comemoram', () => {
  const p = pulaComPais(); rodar(p, 100); p.eventos();
  p.obstaculo({ tipo: 'baixo', x: 900, vx: -500 }, 0);   // a criança está parada no chão: vai bater
  let triste = false; for (let t = 0; t < 1500 && !triste; t += 16) { p.avancar(16); triste = p.estado().parentes.every(P => P.reacao === 'triste'); }
  assert.ok(triste, 'mão na cabeça, carinha triste');
  rodar(p, 2500); limpar(p);
  p.calibrar(0, { x: 0.4, y: 0.1, w: 0.2, h: 0.8 }); p.corpo(0, { x: 0.4, y: -0.1, w: 0.2, h: 0.8 }, 5000);   // pulando
  p.obstaculo({ tipo: 'baixo', x: 900, vx: -500 }, 0);
  let festa = false; for (let t = 0; t < 1500 && !festa; t += 16) { p.avancar(16); p.corpo(0, { x: 0.4, y: -0.1, w: 0.2, h: 0.8 }, 5000 + t); festa = p.estado().parentes.every(P => P.reacao === 'festa'); }
  assert.ok(festa, 'comemoraram');
});
test('⚽ gol: quem está sentado na cadeirinha comemora; quem caiu na piscina não', () => {
  const p = chutaPartida(); const b = chuteEm(p, -1);   // derruba o papai
  for (let t = 0; t < 1500; t += 16) p.avancar(16);
  const [pai, mae] = p.estado().tanques;
  assert.notEqual(pai.fase, 'sentado'); assert.equal(mae.reacao, 'festa', 'a mamãe comemora o papai caindo');
  void b;
});

/* Tall stage (phone upright) and the ball pit only in the kick part. Spec: docs/specs/baguncolandia-tela-de-jogo.md */
const TALL = { w: 720, h: 1368 };
function seeded(n) { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function tallMatch(modo, extra) {
  const p = partida(Object.assign({ modo, toque: true, stage: TALL, figuras: FIGS.concat(BICHOS), aleatorio: seeded(7), duracao: 0 }, extra || {}));
  p.calibrar(0, { x: 0.4, y: 0.1, w: 0.2, h: 0.8 }); p.comecar(); return p;
}
test('CA-4 (stage): without cfg.stage the stage is still 1280 × 720', () => {
  const s = partida().estado().stage; assert.deepEqual([s.w, s.h, s.tall, Math.round(s.floor)], [1280, 720, false, 619]);
});
test('CA-6: in the mix, the ball pit exists only in the kick part', () => {
  const p = partida({ modo: 'mistura', duracao: 0, aleatorio: seeded(3) }); p.comecar(); const seen = {};
  for (let t = 0; t < 100000; t += 50) { p.avancar(50); p.eventos(); const e = p.estado(); (seen[e.modo] = seen[e.modo] || new Set()).add(!!e.tanques); }
  assert.deepEqual(Object.keys(seen).sort(), ['bolas', 'chuta', 'corta', 'pega', 'pula']);
  for (const m of Object.keys(seen)) assert.deepEqual([...seen[m]], [m === 'chuta'], m);
});
test('CA-7: tall stage, 60 s of every mode: nothing breaks and everybody stays inside', () => {
  for (const modo of ['corta', 'pega', 'chuta', 'pula', 'bolas', 'mistura']) for (const vai of [false, true]) {
    const p = tallMatch(modo, { vai });
    for (let t = 0; t < 60000; t += 33) {
      if (vai && t % 990 === 0) p.alvo(0, (t / 990 * 0.37) % 1, 0.5);
      p.avancar(33); p.eventos(); const e = p.estado();
      for (const c of e.coisas) assert.ok(isFinite(c.x) && isFinite(c.y), modo + ': position is a number');
      for (const P of e.parentes) assert.ok(P.x > 40 && P.x < TALL.w - 40, modo + ': ' + P.quem + ' inside');
      for (const k of e.tanques || []) assert.ok(k.x - 135 >= 0 && k.x + 135 <= TALL.w && k.alvo.x - k.alvo.r > 0 && k.alvo.x + k.alvo.r < TALL.w, 'pit and target inside');
      if (vai) assert.ok(e.jogadores[0].corpo.x > 0.05 && e.jogadores[0].corpo.x < 0.95, 'avatar inside');
    }
  }
});
test('CA-7: tall stage: fruit rises past the middle and critters stay within reach', () => {
  const p = tallMatch('corta'); let top = TALL.h; for (let t = 0; t < 20000; t += 16) { p.avancar(16); p.estado().coisas.forEach(c => { top = Math.min(top, c.y); }); }
  assert.ok(top < TALL.h * 0.45 && top > 60, 'highest fruit at ' + Math.round(top));
  const q = tallMatch('pega'); let n = 0; for (let t = 0; t < 40000; t += 16) { q.avancar(16); q.estado().coisas.forEach(c => { if (c.estilo === 'bicho' && c.b.fase === 'fica') { n++; assert.ok(c.x > 0 && c.x < TALL.w && c.y > TALL.h * 0.3 && c.y < TALL.h, c.fig); } }); }
  assert.ok(n > 100, 'critters stopped on the stage');
});
test('CA-7: tall stage: a straight kick is a goal and a side kick hits each target', () => {
  for (const [dx, want] of [[0, 'gol'], [-1, 'pai'], [1, 'mae']]) {
    const p = tallMatch('chuta', { aleatorio: sorteioFixo([0.5]) }); limpar(p);
    const b = p.lancar({ fig: 'bola', x: 360, y: 1290, estilo: 'voa' }, 0);
    const x0 = 360 - dx * 120, y0 = dx ? 1310 : 1355;
    p.movimento(0, [[x0 / 720, y0 / 1368, 100]], 1000); p.movimento(0, [[(360 + dx * 10) / 720, 1285 / 1368, 100]], 1050);
    assert.equal(b.mira, want); const ev = [];
    for (let t = 0; t < 1500; t += 16) { p.avancar(16); ev.push(...p.eventos()); }
    assert.ok(ev.some(e => want === 'gol' ? e.t === 'gol' : e.t === 'tanque' && e.quem === want), want);
  }
});
test('CA-7: tall stage: the child has at least 1 s to see the log or the branch coming', () => {
  const p = tallMatch('pula'); const born = {}; let n = 0;
  for (let t = 0; t < 40000; t += 16) { p.avancar(16); for (const c of p.estado().coisas) { if (born[c.id] == null) born[c.id] = t; } for (const e of p.eventos()) if (e.t === 'bateu' || e.t === 'desviou') { n++; assert.ok(t - born[e.id] >= 1000, 'arrived after ' + (t - born[e.id]) + ' ms'); } }
  assert.ok(n >= 5, 'obstacles really arrive (' + n + ')');
});
test('CA-5: turning the phone keeps score, time and what is in play, inside the new stage', () => {
  for (const modo of ['corta', 'pega', 'chuta', 'bolas', 'pula']) {
    const p = tallMatch(modo, { duracao: 60, vai: modo !== 'pula' }); for (let t = 0; t < 9000; t += 16) p.avancar(16);
    for (const [w, h] of [[1280, 720], [720, 1368]]) {
      const before = p.estado(), ids = before.coisas.map(c => c.id).join();
      p.resizeStage(w, h); const e = p.estado();
      assert.equal(e.jogadores[0].pontos, before.jogadores[0].pontos); assert.equal(e.restante, before.restante); assert.equal(e.coisas.map(c => c.id).join(), ids, modo);
      assert.deepEqual([e.stage.w, e.stage.h], [w, h]);
      for (const P of e.parentes) assert.ok(P.x > 0 && P.x < w); for (const k of e.tanques || []) assert.ok(k.x > 0 && k.x < w && k.alvo.y < h);
      for (const c of e.coisas) assert.ok(c.x > -400 && c.x < w + 400 && c.y < h + 120, modo + ' ' + c.fig + ' ' + Math.round(c.x) + ',' + Math.round(c.y));
      for (let t = 0; t < 1000; t += 16) p.avancar(16);
    }
  }
});
test('CA-12: what dad and mom say fits a boy and a girl', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'jogo.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((src.match(/'[^'\n]*\((a|o)\)[^'\n]*'/g) || []).length, 0);
});
