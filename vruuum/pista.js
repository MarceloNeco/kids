/* Vruuum! — a pista: monta a estrada (retas, curvas, morros, loopings e 4 mundos) e espalha estrelas,
   obstáculos, turbos, rampas, caixas surpresa e enfeites. Puro (sem tela): roda no navegador e no Node (testes).
   Mesma semente = mesma pista, então os dois jogadores correm exatamente na mesma estrada. */
(function (raiz) {
  'use strict';

  var SEG = 200;          // comprimento de um pedaço da estrada, em unidades do mundo
  var LARGURA = 2000;     // meia largura da estrada (a estrada vai de -1 a +1 em "x")
  var FAIXAS = [-2 / 3, 0, 2 / 3];
  var LISTRA = 3;         // pedaços por listra (zebra da borda e faixa do meio)
  var SOBRA = 400;        // pedaços depois da chegada, para o carro ir parando
  var ALT_CHAO = 300;     // estrela flutuando um pouco acima do asfalto
  var ALT_AR = 1500;      // estrela no ar (só pega quem pulou da rampa)

  var MUNDOS = ['praia', 'floresta', 'doces', 'neve', 'neon', 'canion', 'templo', 'lava', 'flutuante', 'lanche', 'blocos'];
  var FANTASTICOS = ['canion', 'templo', 'lava', 'flutuante', 'lanche', 'blocos'];   // toda pista tem 2 destes (1.11.0) e 2 dos outros
  var ENFEITES = {
    praia: ['coqueiro', 'guardasol', 'coqueiro', 'castelo'],
    floresta: ['pinheiro', 'arvore', 'cogumelo', 'flor', 'arvore'],
    doces: ['pirulito', 'bengala', 'cupcake', 'algodao', 'chocolate', 'pudim', 'taca'],
    neve: ['pinheiroNeve', 'boneco', 'pinheiroNeve', 'presente'],
    neon: ['poste', 'predio', 'palmeiraNeon', 'poste'],
    canion: ['cacto', 'rochedo', 'cacto', 'placa', 'rochedo'],
    templo: ['pilar', 'cabecaPedra', 'samambaia', 'tocha', 'samambaia'],
    lava: ['rochaLava', 'pocoLava', 'cristal', 'rochaLava', 'fumaca'],
    flutuante: ['arvoreLuz', 'cogumeloLuz', 'florLanterna', 'arvoreLuz', 'ilhaVoando'],
    lanche: ['hamburguer', 'batata', 'hamburguer', 'milkshake', 'hamburguer', 'taca', 'pudim', 'chocolate'],
    blocos: ['arvoreBloco', 'blocoGrama', 'arvoreBloco', 'bauBloco', 'blocoOuro', 'emoji0', 'emoji3']
  };
  var EMOJIS = 12;   // balões de emoji (sprites.js) aparecem de vez em quando em todo mundo
  // looping: uma volta inteira (360°) de LOOP_N pedaços; a pista que sai dele fica LOOP_DESVIO para o lado
  // (como a pista de brinquedo, a saída passa ao lado da entrada). Só no chão: quem voa passa por dentro do arco.
  var LOOP_N = 150, LOOP_R = LOOP_N * 200 / (2 * Math.PI), LOOP_DESVIO = 5600;

  // pedacos: tamanho da corrida (~100 s em velocidade cheia); obst: quanto obstáculo (0 a 1)
  var NIVEIS = {
    crianca: { loops: 1, pedacos: 3600, velMax: 7200, obst: 0.35, carros: 6, tuneis: 2, rios: 1, velCarro: [0.25, 0.4], perdeCarro: 1, perdeCone: 0, curva: 0.6, morro: 0.5, centrifuga: 0.12, limiteX: 1.3, ajuda: true, raioCada: [18, 26], raioAviso: 1.8, raioFreia: 0.75 },
    normal: { loops: 2, pedacos: 4800, velMax: 9600, obst: 0.7, carros: 14, tuneis: 3, rios: 2, velCarro: [0.3, 0.55], perdeCarro: 3, perdeCone: 1, curva: 1, morro: 1, centrifuga: 0.25, limiteX: 1.5, ajuda: false, raioCada: [12, 18], raioAviso: 1.4, raioFreia: 0.6 },
    turbo: { loops: 3, pedacos: 6000, velMax: 12000, obst: 1, carros: 24, tuneis: 4, rios: 2, velCarro: [0.32, 0.65], perdeCarro: 5, perdeCone: 2, curva: 1.3, morro: 1.2, centrifuga: 0.32, limiteX: 1.6, ajuda: false, raioCada: [9, 14], raioAviso: 1.2, raioFreia: 0.5 }
  };

  // sorteio com semente (mulberry32): mesma semente, mesma sequência
  function sorteio(semente) {
    var a = semente >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function suave(a, b, p) { return a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5); }
  function entra(a, b, p) { return a + (b - a) * Math.pow(p, 2); }

  function montar(nivel, semente, escolhidos) {
    var cfg = NIVEIS[nivel] || NIVEIS.normal;
    var r = sorteio(semente || 1);
    var segs = [];
    function entre(a, b) { return a + r() * (b - a); }
    function inteiro(a, b) { return Math.floor(entre(a, b + 1)); }
    function ultimoY() { return segs.length ? segs[segs.length - 1].p2.y : 0; }
    function add(curva, y) {
      var n = segs.length;
      segs.push({ i: n, p1: { y: ultimoY(), z: n * SEG }, p2: { y: y, z: (n + 1) * SEG }, curva: curva, enfeites: [], coisas: [], mundo: 0, listra: Math.floor(n / LISTRA) % 2, xadrez: false });
    }
    function trecho(nEntra, nFica, nSai, curva, altura) {
      var y0 = ultimoY(), y1 = y0 + altura * SEG, total = nEntra + nFica + nSai, n;
      for (n = 0; n < nEntra; n++) add(entra(0, curva, n / nEntra), suave(y0, y1, n / total));
      for (n = 0; n < nFica; n++) add(curva, suave(y0, y1, (nEntra + n) / total));
      for (n = 0; n < nSai; n++) add(suave(curva, 0, n / nSai), suave(y0, y1, (nEntra + nFica + n) / total));
    }
    function morro() { return (r() < 0.5 ? -1 : 1) * entre(0, 40) * cfg.morro; }

    // largada: uma reta para o 3-2-1
    trecho(10, 90, 10, 0, 0);
    var loops = [], proxLoop = cfg.pedacos / (cfg.loops + 1);
    while (segs.length < cfg.pedacos - 160) {
      if (loops.length < cfg.loops && segs.length > proxLoop) {   // looping: reta plana antes e depois
        trecho(20, 50, 20, 0, 0);
        var ini = segs.length;
        for (var n = 0; n < LOOP_N; n++) { add(0, ultimoY()); segs[segs.length - 1].loop = loops.length + 1; }
        loops.push({ ini: ini, fim: ini + LOOP_N, R: LOOP_R, desvio: LOOP_DESVIO });
        trecho(20, 50, 20, 0, 0);
        proxLoop += cfg.pedacos / (cfg.loops + 1);
        continue;
      }
      var p = r(), lado = r() < 0.5 ? -1 : 1, forca = entre(2, 6) * cfg.curva;
      if (p < 0.25) trecho(20, inteiro(20, 60), 20, 0, morro());                          // reta
      else if (p < 0.6) trecho(25, inteiro(25, 70), 25, lado * forca, morro());           // curva
      else if (p < 0.8) { trecho(25, inteiro(20, 40), 25, lado * forca, morro()); trecho(25, inteiro(20, 40), 25, -lado * forca, morro()); } // S
      else { var k; for (k = 0; k < 3; k++) trecho(15, 10, 15, 0, (k % 2 ? -1 : 1) * entre(10, 25) * cfg.morro); } // morrinhos
    }
    // reta final e chegada, depois a sobra para ir parando
    trecho(20, 120, 20, 0, -ultimoY() / SEG * 0.5);
    var chegada = segs.length;
    trecho(10, SOBRA - 20, 10, 0, 0);

    // mundos: 2 fantásticos e 2 dos outros, em ordem sorteada, cada um com 1/4 do caminho até a chegada
    function embaralhar(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), tmp = l[i]; l[i] = l[j]; l[j] = tmp; } return l; }
    var ordem = embaralhar(embaralhar(FANTASTICOS.slice()).slice(0, 2).concat(embaralhar(MUNDOS.filter(function (m) { return FANTASTICOS.indexOf(m) < 0; })).slice(0, 2)));
    var esc = (escolhidos || []).filter(function (m, k, l) { return MUNDOS.indexOf(m) >= 0 && l.indexOf(m) === k; }).slice(0, 4);
    if (esc.length) ordem = esc.concat(embaralhar(MUNDOS.filter(function (m) { return esc.indexOf(m) < 0; })).slice(0, 4 - esc.length));   // escolhidos na ordem do toque
    var quarto = chegada / 4, i;
    var perto = function (k, folga) { return loops.some(function (l) { return k > l.ini - folga && k < l.fim + folga; }); };
    var portas = [0, 1, 2, 3].map(function (q) { var k = Math.round(quarto * q); while (q && perto(k, 30)) k++; return k; });   // portal nunca no looping
    segs.forEach(function (s) { s.mundo = portas[3] <= s.i ? 3 : portas[2] <= s.i ? 2 : portas[1] <= s.i ? 1 : 0; });
    for (i = chegada; i < chegada + 4; i++) segs[i].xadrez = true;

    // enfeites dos dois lados (não batem: são só paisagem)
    for (i = 4; i < segs.length; i += inteiro(2, 4)) {
      if (segs[i].loop) continue;
      var lista = ENFEITES[ordem[segs[i].mundo]];
      if (r() < 0.05) { segs[i].enfeites.push({ tipo: 'emoji' + inteiro(0, EMOJIS - 1), x: (r() < 0.5 ? -1 : 1) * (1.6 + r() * 1.2) }); continue; }
      segs[i].enfeites.push({ tipo: lista[inteiro(0, lista.length - 1)], x: -(1.5 + r() * 1.5) });
      if (r() < 0.8) segs[i].enfeites.push({ tipo: lista[inteiro(0, lista.length - 1)], x: 1.5 + r() * 1.5 });
    }
    segs[12].enfeites.push({ tipo: 'largada', x: 0 });
    for (i = 1; i < 4; i++) segs[portas[i]].enfeites.push({ tipo: 'portal', x: 0, mundo: i });
    segs[chegada].enfeites.push({ tipo: 'chegada', x: 0 });

    // coisas na pista: grupos com espaço entre eles; nunca as 3 faixas fechadas
    function coisa(idx, tipo, x, alt) { if (idx < chegada - 20 && !perto(idx, 25)) segs[idx].coisas.push({ tipo: tipo, x: x, alt: alt || 0, pego: [false, false] }); }
    function faixa() { return FAIXAS[inteiro(0, 2)]; }
    function filaEstrelas(idx, x, n, passo) { for (var k = 0; k < n; k++) coisa(idx + k * passo, 'estrela', x, ALT_CHAO); return idx + n * passo; }
    var idx = 130, folga = Math.round(34 - 18 * cfg.obst);
    while (idx < chegada - 40) {
      var q = r(), x = faixa(), fim = idx;
      if (q < 0.22) fim = filaEstrelas(idx, x, 6, 4);
      else if (q < 0.36) { // zigue-zague de estrelas
        for (var k = 0; k < 9; k++) coisa(idx + k * 4, 'estrela', Math.sin(k / 8 * Math.PI * 2) * 0.66, ALT_CHAO);
        fim = idx + 36;
      } else if (q < 0.36 + 0.3 * cfg.obst) { // cones em 1 ou 2 faixas, estrelas na faixa livre
        var livre = inteiro(0, 2), dois = cfg.obst >= 0.5 && r() < 0.6;
        coisa(idx, 'cone', FAIXAS[(livre + 1) % 3]);
        if (dois) coisa(idx, 'cone', FAIXAS[(livre + 2) % 3]);
        fim = filaEstrelas(idx - 8, FAIXAS[livre], 4, 4);
      } else if (q < 0.5 + 0.25 * cfg.obst) { coisa(idx, 'lama', x); fim = filaEstrelas(idx + 10, FAIXAS[(FAIXAS.indexOf(x) + 1) % 3], 4, 4); }
      else if (q < 0.85) { coisa(idx, 'turbo', x); fim = filaEstrelas(idx + 6, x, 5, 5); }
      else { // rampa: um arco de estrelas no ar logo depois
        coisa(idx, 'rampa', x);
        for (k = 0; k < 5; k++) coisa(idx + 6 + k * 4, 'estrela', x, ALT_AR);
        fim = idx + 28;
      }
      idx = fim + folga + inteiro(0, 12);
    }

    // caixas surpresa: uma fileira nas 3 faixas, de tempos em tempos, onde a pista está livre
    for (i = 300; i < chegada - 60; i += inteiro(150, 220)) {
      var livreC = !perto(i, 25);
      for (var q2 = i - 4; q2 <= i + 4 && livreC; q2++) if (segs[q2].coisas.length) livreC = false;
      if (livreC) FAIXAS.forEach(function (fx) { coisa(i, 'caixa', fx, ALT_CHAO); });
    }

    // carrinhos do trânsito (andam devagar na sua faixa; os jogadores passam por eles)
    var carros = [];
    for (i = 0; i < cfg.carros; i++) {
      var zc = inteiro(260, chegada - 60); while (perto(zc, 10)) zc += 20;
      carros.push({ z: zc * SEG, x: faixa(), vel: entre(cfg.velCarro[0], cfg.velCarro[1]) * cfg.velMax, tipo: r() < 0.18 ? 'onibus' : 'carro' + inteiro(0, 4) });
    }

    // túneis: trechos cobertos (no céu, um tubo de anéis de luz), longe dos portais, da largada e da chegada
    var tuneis = [], tentativas = 0;
    while (tuneis.length < cfg.tuneis && tentativas++ < 80) {
      var tIni = inteiro(260, chegada - 280), tFim = tIni + inteiro(70, 130), ok = true;
      tuneis.forEach(function (t) { if (tFim > t[0] - 80 && tIni < t[1] + 80) ok = false; });
      for (var q = 1; q < 4; q++) { var pq = portas[q]; if (pq > tIni - 40 && pq < tFim + 40) ok = false; }
      if (loops.some(function (l) { return tFim > l.ini - 60 && tIni < l.fim + 60; })) ok = false;
      if (ok) tuneis.push([tIni, tFim]);
    }
    tuneis.sort(function (a, b) { return a[0] - b[0]; });
    tuneis.forEach(function (t, k) {
      for (var i2 = t[0]; i2 < t[1]; i2++) { segs[i2].tunel = k + 1; segs[i2].enfeites = []; }
      segs[t[0]].entrada = true;
    });

    // rios (1.18.0, vídeo do dono): trechos em que a estrada vira água e os veículos viram barco. Longe dos túneis,
    // dos loopings, dos portais, da largada e da chegada. Na água o cone vira boia, a lama vira redemoinho e o turbo
    // vira setas de turbo (desenho.js); a regra do jogo é a mesma.
    var rios = []; tentativas = 0;
    while (rios.length < (cfg.rios || 0) && tentativas++ < 80) {
      var rIni = inteiro(300, chegada - 260), rFim = rIni + inteiro(110, 160), okR = true;
      rios.concat(tuneis).forEach(function (t) { if (rFim > t[0] - 60 && rIni < t[1] + 60) okR = false; });
      for (var qr = 1; qr < 4; qr++) { var pr = portas[qr]; if (pr > rIni - 30 && pr < rFim + 30) okR = false; }
      if (loops.some(function (l) { return rFim > l.ini - 60 && rIni < l.fim + 60; })) okR = false;
      if (okR) rios.push([rIni, rFim]);
    }
    rios.sort(function (a, b) { return a[0] - b[0]; });
    rios.forEach(function (t, k) { for (var i3 = t[0]; i3 < t[1]; i3++) segs[i3].agua = k + 1; });

    // paredões (1.19.0, dono: "montanhas dos lados, um negócio 3D bem arrojado"): nos rios e em trechos dos mundos de
    // pedra (cânion, templo, lava, neve) a estrada passa entre dois paredões de rocha. Nunca no túnel nem no looping.
    var PEDRA = ['canion', 'templo', 'lava', 'neve'], i4;
    for (i4 = 200; i4 < chegada + 20; ) {
      var lenP = inteiro(90, 170);
      if (PEDRA.indexOf(ordem[segs[i4].mundo]) >= 0) { for (var q4 = i4; q4 < Math.min(segs.length, i4 + lenP); q4++) segs[q4].parede = true; }
      i4 += lenP + inteiro(50, 110);
    }
    segs.forEach(function (sg) { if (sg.agua) sg.parede = true; if (sg.tunel || perto(sg.i, 20)) sg.parede = false; });
    // setas nas curvas (como as placas de pista de corrida): do lado de fora da curva, apontando para onde ela vai
    for (i4 = 140; i4 < chegada - 10; i4 += 7) {
      var sc = segs[i4];
      if (Math.abs(sc.curva) >= 1.8 && !sc.tunel && !sc.loop && !perto(i4, 15)) sc.enfeites.push({ tipo: sc.curva > 0 ? 'setaD' : 'setaE', x: (sc.curva > 0 ? -1 : 1) * 1.45 });
    }

    return { segs: segs, chegada: chegada, tuneis: tuneis, rios: rios, loops: loops, zChegada: chegada * SEG, comprimento: segs.length * SEG, nivel: NIVEIS[nivel] ? nivel : 'normal', cfg: cfg, mundos: ordem, carros: carros, semente: semente };
  }

  function achar(pista, z) {
    var i = Math.floor(z / SEG);
    if (i < 0) i = 0;
    if (i >= pista.segs.length) i = pista.segs.length - 1;
    return pista.segs[i];
  }

  /* Shortcuts of the 2.0 (docs/specs/vruuum-jogabilidade.md, RN-10): a golden strip beside the road, faster, with cones to jump. Put on a
     finished track with its own draw of numbers, so everything else stays the same as in Vruuum! 1 (they race each other in a duel). */
  function atalhos(pista) {
    var r = sorteio((pista.semente || 1) ^ 0x5a17), segs = pista.segs, l = [], quer = { crianca: 3, normal: 4, turbo: 5 }[pista.nivel] || 4, tentativas = 0;
    function livre(a, b) {
      for (var i = a - 10; i < b + 10; i++) { var s = segs[i]; if (s.tunel || s.agua || s.loop || s.parede || s.enfeites.some(function (f) { return f.tipo === 'portal'; })) return false; }
      return !l.some(function (o) { return b > o.ini - 120 && a < o.fim + 120; });
    }
    while (l.length < quer && tentativas++ < 900) {
      var n = tentativas < 500 ? 80 + Math.floor(r() * 40) : 56, a = 230 + Math.floor(r() * (pista.chegada - 330 - n));
      if (!livre(a, a + n)) continue;
      var soma = 0; for (var i = a; i < a + n; i++) soma += segs[i].curva;
      l.push({ ini: a, fim: a + n, lado: Math.abs(soma) > n * 0.5 ? (soma > 0 ? 1 : -1) : r() < 0.5 ? -1 : 1 });   // on the inside of a bend, as a shortcut is
    }
    l.sort(function (x, y) { return x.ini - y.ini; });
    l.forEach(function (o) {
      for (var k = o.ini; k < o.fim; k++) { segs[k].atalho = o.lado; segs[k].enfeites = segs[k].enfeites.filter(function (f) { return f.x * o.lado <= 0 || Math.abs(f.x) >= 1.9; }); }
      var n = o.fim - o.ini, cones = pista.nivel === 'crianca' ? [0.5] : [0.36, 0.7], por = function (k, tipo) { segs[k].coisas.push({ tipo: tipo, x: o.lado * 1.22, alt: tipo === 'cone' ? 0 : ALT_CHAO, pego: [false, false], atalho: true }); };
      cones = cones.map(function (f) { return o.ini + Math.round(n * f); }); cones.forEach(function (k) { por(k, 'cone'); });
      for (k = o.ini + 6; k < o.fim - 14; k += 5) if (cones.every(function (q) { return Math.abs(q - k) > 7; })) por(k, 'estrela');
    });
    pista.atalhos = l; return pista;
  }

  // o looping em que está o ponto z (ou null)
  function noLoop(pista, z) {
    var i = Math.floor(z / SEG), l = pista.loops || [];
    for (var k = 0; k < l.length; k++) if (i >= l[k].ini && i < l[k].fim) return l[k];
    return null;
  }

  var VruuumPista = { atalhos: atalhos, noLoop: noLoop, LOOP_N: LOOP_N, LOOP_R: LOOP_R, FANTASTICOS: FANTASTICOS, SEG: SEG, LARGURA: LARGURA, FAIXAS: FAIXAS, ALT_CHAO: ALT_CHAO, ALT_AR: ALT_AR, MUNDOS: MUNDOS, ENFEITES: ENFEITES, NIVEIS: NIVEIS, sorteio: sorteio, montar: montar, achar: achar };
  if (typeof module !== 'undefined' && module.exports) module.exports = VruuumPista;
  else raiz.VruuumPista = VruuumPista;
})(this);
