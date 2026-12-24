/* Vruuum! — as regras da corrida: velocidade, volante, curvas, estrelas, batidas, turbo, rampa,
   trânsito e chegada. Puro (sem tela): o app manda as entradas, o motor devolve o estado e uma
   lista de eventos (para som e efeitos). Roda no navegador e no Node (testes).
   Ninguém perde a corrida: bater só deixa o carro mais lento e derruba umas estrelas. */
(function (raiz) {
  'use strict';
  var P = raiz.VruuumPista || (typeof require === 'function' ? require('./pista.js') : null);
  var SEG = P.SEG;
  var CONTAGEM = 3;        // 3-2-1
  var TURBO = 2.5;         // segundos de turbo
  var PULO = 1.1;          // segundos no ar depois da rampa
  var PULINHO = 0.75;      // segundos no ar com o botão PULAR
  var RECARGA = 1.3;       // segundos até poder pular de novo (contando o tempo no ar)
  var RODANDO = 0.9;       // segundos rodopiando depois de bater num carro
  var DEPOIS_DO_FIM = 3;   // segundos de festa depois que todos chegam
  // pontos (ninguém perde a corrida, mas o placar sobe e desce)
  var PONTOS = { estrela: 100, estrelaAr: 200, turbo: 50, rampa: 50, checkpoint: 500, chegada: 1000, cone: -50, batida: -150, looping: 300, miniturbo: 40, splat: 150, raio: 150, desviou: 100 };
  // derrapagem: segurando para dentro numa curva, rápido. Ao soltar, um turbinho do tamanho da derrapagem
  var DERRAPA = [0.6, 1.4, 2.4];          // segundos derrapando para o nível 1 (faísca azul), 2 (laranja), 3 (roxa)
  var MINI_TURBO = [0, 0.7, 1.1, 1.6];    // segundos de turbo ao soltar, por nível
  // only in the 2.0 (e.plus; docs/specs/vruuum-jogabilidade.md): turbo start, the push of who follows (slipstream) and the golden shortcuts
  var LARGADA = { antes: 0.2, depois: 0.4, calma: 0.5, turbo: 1.6 }, VACUO = { de: 2, ate: 14, lado: 0.3, espera: 1, turbo: 0.9, descanso: 3 }, ATALHO = { vel: 1.3, borda: 1, fora: 1.42, volta: 14 };
  /* Driving feel, only in the 2.0 (docs/specs/vruuum-direcao.md). RODA: the wheel starts at `ja`, is full after `vai` s and straight again after `volta` s.
     APOIO: help from 0 to 1 per player, [least, first time, most] of each level; mistakes raise it, clean driving lowers it a little every second.
     SUAVE: how much a cone, mud and the grass slow the car, the short spin, and the free time after it when nothing hits again. */
  var RODA = { ja: 0.35, vai: 0.09, volta: 0.15 };
  var APOIO = { crianca: [0.25, 0.5, 1], normal: [0, 0.1, 0.7], turbo: [0, 0, 0.4] }, SOBE = { cone: 0.12, batida: 0.15, lama: 0.06, fora: 0.1 }, DESCE = 0.006;
  var SUAVE = { cone: 0.72, lama: 0.75, grama: 0.9, gramaMin: 0.5, rodando: 0.5, livre: 2, turbo: 0.5, lado: 0.66, desvio: 1.6 };
  function apoioDe(nivel, v) { var l = APOIO[nivel] || APOIO.normal; return typeof v === 'number' && isFinite(v) ? Math.max(l[0], Math.min(l[2], v)) : l[1]; }
  function apoiar(e, j, q) { if (e.plus && !j.chegou) j.apoio = apoioDe(e.nivel, j.apoio + q); }
  function volante(j, dir, dt) {
    var v = j.volante || 0;
    if (dir) { if (v * dir < 0) v = 0; if (Math.abs(v) <= Math.abs(dir)) v = (dir > 0 ? 1 : -1) * Math.min(Math.abs(dir), Math.max(RODA.ja, Math.abs(v) + dt * (1 - RODA.ja) / RODA.vai)); else v = dir; }
    else v = (v > 0 ? 1 : -1) * Math.max(0, Math.abs(v) - dt / RODA.volta) || 0;
    return (j.volante = v);
  }
  // is there a golden strip on that side, here or just ahead? Then nothing holds the car on the road
  function atalhoPerto(pista, z, lado) { for (var k = 0; k <= 10; k += 2) if (P.achar(pista, z + k * SEG).atalho === lado) return true; return false; }
  // after a crash: the side of the car in front with fewer things ahead
  function ladoLivre(e, j, car) {
    var i = Math.floor(j.z / SEG), melhor = null;
    [car.x - SUAVE.lado, car.x + SUAVE.lado].forEach(function (x) {
      if (Math.abs(x) > 0.85) return;
      var n = Math.abs(x - j.x) * 0.1;
      e.carros.forEach(function (c) { if (c !== car && c.z > j.z && c.z < j.z + 30 * SEG && Math.abs(c.x - x) < 0.42) n += 2; });
      for (var q = i; q < i + 30; q++) (e.pista.segs[q] ? e.pista.segs[q].coisas : []).forEach(function (c) { if ((c.tipo === 'cone' || c.tipo === 'lama') && Math.abs(c.x - x) < 0.3) n++; });
      if (!melhor || n < melhor.n) melhor = { n: n, x: x };
    });
    return melhor ? melhor.x : 0;
  }
  function nivelDerrapa(t) { return t >= DERRAPA[2] ? 3 : t >= DERRAPA[1] ? 2 : t >= DERRAPA[0] ? 1 : 0; }
  // caixa surpresa: a roleta gira um pouquinho e o poder já vale sozinho (criança não precisa de botão)
  var ROLETA = 1.1, ESCUDO = 6, FOGUETE = 3;
  var PONTOS_LUGAR = [800, 400, 200];   // 1º, 2º e 3º lugar na chegada
  var TOQUE = { estrela: 0.28, cone: 0.24, lama: 0.3, turbo: 0.3, rampa: 0.3, caixa: 0.33 };
  /* Ursão de Pelúcia (1.30.0, dono 20/Nov/2026): gigante, mais rápido que todos, nada atrapalha (cone, lama e trânsito
     são jogados para o lado), empurra os rivais para longe dando risada e, virando, vai dando pulinhos. O único jeito
     de passarem por ele: quando ele encosta na beirada da pista, freia bastante. */
  /* Bruxa na vassoura (1.33.0, dono 20/Nov/2026): começa no chão, junto com os carros; o botão PULAR faz ela subir
     para o céu (junto com os que voam) e, de novo, descer. A troca leva BRUXA.troca segundos (passa por cima de tudo). */
  var BRUXA = { troca: 0.9 };
  /* Raio da Bruxinha (1.36.0, dono 21/Nov/2026): "um botão de soltar raios nos oponentes; quando ela for do computador,
     solta raios, mas não o tempo inteiro (...) jogabilidade decente". Quem joga de bruxa: ⚡ RAIO acerta o rival mais perto
     na frente (fica lento um pouquinho) e recarrega em RAIO.recarga s. A bruxa do computador solta raio de vez em quando
     (cfg.raioCada, conforme o nível), sempre com aviso antes (uma nuvem em cima do carro, cfg.raioAviso s): quem pula
     (ou está de bolha) desvia; quem leva fica mais lento (cfg.raioFreia), sem rodopiar. O Ursão nem sente. */
  var RAIO = { recarga: 6, lento: 1.6, alcance: 60 * SEG, mostra: 0.45, primeiro: 9 };
  var URSO = { vel: 1.1, largura: 0.75, beirada: 0.92, freio: 4, freioAte: 0.15, saltito: 0.38, risada: 2.6 };   // 1.32.0 (dono): um pouco mais lento (era 1,25) e freando mais na beirada (era até 30%)

  // rivais (personagens): configs = [{ id, veic, mod: { vel, curva } }]
  function novaCorrida(nivel, semente, nJogadores, configs, mundos, op) {
    var plus = !!(op && op.plus), pista = P.montar(nivel, semente, mundos); if (plus) P.atalhos(pista);   // mundos: os cenários que a criança escolheu (os que faltam são sorteados)
    var n = nJogadores === 2 ? 2 : 1, jogadores = [];
    for (var k = 0; k < n; k++) {
      jogadores.push({ n: k, x: n === 2 ? (k ? 0.4 : -0.4) : 0, z: 1000, vel: 0, estrelas: 0, pontos: 0, tCheck: 0, turbo: 0, pulo: 0, puloMax: 0, recarga: 0, rodando: 0, tremor: 0, chegou: false, tempo: 0, batidas: 0, mundo: 0, fora: false, empurrao: 0, derrapa: 0, ladoDerrapa: 0, roleta: 0, poder: null, escudo: 0, foguete: 0, loop: null, loopings: 0 });
    }
    if (plus) jogadores.forEach(function (j) { j.apoio = apoioDe(nivel, op.apoio && op.apoio[j.n]); j.volante = 0; j.livre = 0; });
    return {
      plus: plus, nivel: nivel, pista: pista, jogadores: jogadores,
      carros: pista.carros.map(function (c) { return { z: c.z, x: c.x, vel: c.vel, tipo: c.tipo }; }),
      fase: 'contagem', contagem: CONTAGEM, t: 0, depoisDoFim: 0, eventos: [], tiros: [],
      rivais: (configs || []).map(function (cf, k) {
        var faixa = P.FAIXAS[(k + 1) % 3];
        return { r: k, id: cf.id, veic: cf.veic, cor: cf.cor, mod: cf.mod || {}, x: faixa, faixa: faixa, z: 1000 + (k % 2 ? -1 : 1) * SEG * (1 + k), vel: 0, garra: 0.94 + ((semente >> k) % 7) * 0.01, chegou: false, tempo: 0, lento: 0, pensa: 0, turbo: 0, gosma: 0, proxTurbo: 4 + k * 1.7 };
      })
    };
  }

  function somar(e, j, p, motivo) {
    var antes = j.pontos; j.pontos = Math.max(0, j.pontos + p);
    if (j.pontos !== antes) e.eventos.push({ tipo: 'pontos', j: j.n, p: j.pontos - antes, motivo: motivo });
  }
  // bônus de tempo: quanto mais rápido no trecho, mais pontos (alvo = trecho em velocidade quase cheia)
  function bonusTempo(e, j, segs) {
    var alvo = segs * SEG / (e.pista.cfg.velMax * ((j.mod && j.mod.vel) || 1)) * 1.2, tempo = e.t - j.tCheck;
    j.tCheck = e.t;
    return { tempo: tempo, bonus: Math.max(0, Math.round((alvo - tempo) * 30)) };
  }
  function rir(e, j) {   // o urso dá risada (no máximo uma a cada 2,6 s, o tamanho da gravação)
    if (e.t - (j.tRiu == null ? -99 : j.tRiu) < URSO.risada) return;
    j.tRiu = e.t; j.ri = 1.4; e.eventos.push({ tipo: 'risada', j: j.n });
  }
  function perder(e, j, q) {
    q = Math.min(q, j.estrelas);
    if (q > 0) { j.estrelas -= q; e.eventos.push({ tipo: 'perdeu', j: j.n, q: q }); }
  }

  var FORA_MAX = 0.4;   // força da curva, no máximo, em fração do volante
  // turbo start: the button on the green light, once, without pressing all the time. A wrong moment takes nothing away
  function largada(e, j, ent) {
    if (!ent || !ent.pular || e.t > LARGADA.depois) return;
    var T = e.fase === 'contagem' ? -e.contagem : e.t, calmo = j.tLargada == null || T - j.tLargada > LARGADA.calma; j.tLargada = T;
    if (calmo && T >= -LARGADA.antes) { j.vaiTurbo = true; if (T > 0) ent.pular = false; }
  }
  function soltar(e, j) { j.vaiTurbo = false; j.turbo = Math.max(j.turbo, LARGADA.turbo); j.vel = Math.max(j.vel, e.pista.cfg.velMax * 0.45); e.eventos.push({ tipo: 'largadaTurbo', j: j.n }); somar(e, j, PONTOS.turbo, 'turbo'); }
  // slipstream: a while right behind somebody, on the same line, gives a push
  function vacuo(e, j, dt) {
    if (j.vacuoRec > 0) j.vacuoRec = Math.max(0, j.vacuoRec - dt);
    var atras = !(j.vacuoRec > 0) && !j.chegou && !(j.turbo > 0) && j.vel > e.pista.cfg.velMax * 0.5 && e.rivais.concat(e.jogadores).some(function (o) { var d = (o.z - j.z) / SEG; return o !== j && d > VACUO.de && d < VACUO.ate && Math.abs(o.x - j.x) < VACUO.lado; });
    j.vacuo = Math.max(0, Math.min(VACUO.espera, (j.vacuo || 0) + (atras ? dt : -dt * 2)));
    if (j.vacuo < VACUO.espera) return;
    j.vacuo = 0; j.vacuoRec = VACUO.descanso; j.turbo = Math.max(j.turbo, VACUO.turbo); e.eventos.push({ tipo: 'vacuo', j: j.n }); somar(e, j, PONTOS.miniturbo, 'miniturbo');
  }
  function moverJogador(e, j, ent, dt) {
    var pista = e.pista, cfg = pista.cfg, mod = j.mod || {}, max = cfg.velMax * (mod.vel || 1) * (mod.urso ? URSO.vel : 1);   // mod: jeito do veículo (veiculos.js)
    if (mod.bruxa) mod.voa = !!j.voando;   // a bruxa voa ou anda no chão, conforme o botão
    if (e.plus) { largada(e, j, ent); if (j.vaiTurbo) soltar(e, j); vacuo(e, j, dt); }
    var seg = P.achar(pista, j.z), pct = j.vel / max, corta = !mod.voa && seg.atalho && j.x * seg.atalho > ATALHO.borda ? seg.atalho : 0;   // corta: on the golden strip, and on which side
    if (corta && j.corta !== corta) e.eventos.push({ tipo: 'atalho', j: j.n }); j.corta = corta;
    var dir = Math.max(-1, Math.min(1, (ent && ent.dir) || 0));
    if (j.rodando > 0) {
      j.rodando = Math.max(0, j.rodando - dt); dir = 0;
      if (e.plus) {   // spinning, the car already slides to the free side; at the end, a push
        j.x += Math.max(-SUAVE.desvio * dt, Math.min(SUAVE.desvio * dt, j.desvio - j.x));
        if (!j.rodando) { j.livre = SUAVE.livre; j.turbo = Math.max(j.turbo, SUAVE.turbo); j.vel = Math.max(j.vel, max * 0.6); e.eventos.push({ tipo: 'volta', j: j.n }); }
      }
    } else if (j.livre > 0) j.livre = Math.max(0, j.livre - dt);
    if (e.plus) dir = volante(j, dir, dt);
    // looping (só no chão): o volante fica parado, a velocidade não cai e no fim ganha pontos
    var lp = mod.voa ? null : P.noLoop(pista, j.z);
    if (lp && j.loop !== lp) { j.loop = lp; j.pulo = 0; e.eventos.push({ tipo: 'looping', j: j.n }); }
    else if (!lp && j.loop) { j.loop = null; j.loopings++; e.eventos.push({ tipo: 'loopFeito', j: j.n }); somar(e, j, PONTOS.looping, 'looping'); }
    if (lp) { dir = 0; j.x = Math.max(-0.8, Math.min(0.8, j.x)); j.vel = Math.max(j.vel, max * 0.9); }
    // rio (1.18.0): ao entrar na água o veículo vira barco (e volta a ser carro na saída); quem voa passa por cima
    var ag = !mod.voa && !mod.bruxa && !!seg.agua;   // a vassoura passa por cima do rio (não vira barco)
    if (ag !== !!j.agua) { j.agua = ag; e.eventos.push({ tipo: ag ? 'agua' : 'terra', j: j.n }); }
    if (j.chegou) dir *= 0.5;
    // botão PULAR: um pulinho que passa por cima de cone, lama e carrinho
    if (j.recarga > 0) j.recarga = Math.max(0, j.recarga - dt);
    if (mod.bruxa && ent && ent.pular && j.pulo <= 0 && j.recarga <= 0 && j.rodando <= 0 && !j.chegou && !lp) {
      j.voando = !j.voando; mod.voa = j.voando; j.pulo = j.puloMax = BRUXA.troca; j.recarga = RECARGA; if (j.raioAviso > 0) j.desviando = true;
      e.eventos.push({ tipo: j.voando ? 'bruxaSobe' : 'bruxaDesce', j: j.n });
    } else if (ent && ent.pular && j.pulo <= 0 && j.recarga <= 0 && j.rodando <= 0 && !j.chegou && !lp) {
      j.pulo = j.puloMax = PULINHO; j.recarga = RECARGA; if (j.raioAviso > 0) j.desviando = true; e.eventos.push({ tipo: 'pulo', j: j.n, manual: true });
    }
    // ⚡ RAIO (só a bruxa): no rival mais perto na frente
    if (j.raioRec > 0) j.raioRec = Math.max(0, j.raioRec - dt);
    if (j.raio > 0) j.raio = Math.max(0, j.raio - dt);
    if (mod.bruxa && ent && ent.raio && !(j.raioRec > 0) && !j.chegou) {
      var alvoR = -1, dR = Infinity;
      e.rivais.forEach(function (rv, k) { var d = rv.z - j.z; if (!rv.remoto && !rv.chegou && d > SEG && d < RAIO.alcance && d < dR) { dR = d; alvoR = k; } });
      if (alvoR >= 0) {
        var rvR = e.rivais[alvoR];
        rvR.lento = Math.max(rvR.lento, RAIO.lento); rvR.raio = RAIO.mostra; j.raioRec = RAIO.recarga;
        if (rvR.proxRaio != null) rvR.proxRaio += 3;   // acertou a outra bruxa: ela demora mais para soltar o dela
        e.eventos.push({ tipo: 'raio', j: j.n, r: alvoR }); somar(e, j, PONTOS.raio, 'raio');
      } else { j.raioRec = 0.6; e.eventos.push({ tipo: 'raioNada', j: j.n }); }
    }
    // raio da bruxa do computador: depois do aviso, cai
    if (j.raioAviso > 0) {
      j.raioAviso = Math.max(0, j.raioAviso - dt);
      if (j.raioAviso <= 0) {
        j.raio = RAIO.mostra;
        if (mod.urso) rir(e, j);   // o Ursão nem sente
        else if (j.desviando || j.pulo > 0 || j.escudo > 0) { e.eventos.push({ tipo: 'raioDesviou', j: j.n }); somar(e, j, PONTOS.desviou, 'desviou'); }
        else { j.vel *= cfg.raioFreia || 0.6; j.tremor = 0.6; e.eventos.push({ tipo: 'raioPegou', j: j.n }); perder(e, j, cfg.perdeCone); }
        j.desviando = false;
      }
    }
    // o urso, virando para o lado, vai saltitando (um pulinho atrás do outro enquanto segura)
    if (mod.urso && Math.abs(dir) > 0.3 && j.pulo <= 0 && j.rodando <= 0 && !j.chegou && !lp) { j.pulo = j.puloMax = URSO.saltito; e.eventos.push({ tipo: 'saltito', j: j.n }); }

    // volante e força da curva (empurra para fora; no nível Criança quase nada). A força da curva nunca passa
    // de 40% do volante: segurando para dentro, sempre dá para fazer a curva (antes, nas curvas fortes, ela
    // chegava a 1,5x o volante no Normal e 2,5x no Turbo, e o carro ia para o acostamento mesmo segurando)
    var dx = dt * 2 * Math.max(pct, 0.35) * (mod.curva || 1);
    var fora = Math.max(-FORA_MAX, Math.min(FORA_MAX, seg.curva * cfg.centrifuga)); if (corta) fora *= 0.3;
    var apoio = e.plus ? j.apoio : 0; fora *= 1 - 0.6 * apoio;
    // derrapagem: numa curva forte, rápido, segurando para dentro. Derrapando, a curva puxa menos para fora
    var derrapando = !mod.voa && !lp && j.pulo <= 0 && j.rodando <= 0 && !j.chegou && Math.abs(seg.curva) > 1.2 && dir * seg.curva > 0 && Math.abs(dir) > 0.5 && pct > 0.55;
    if (derrapando) {
      if (j.derrapa === 0) e.eventos.push({ tipo: 'derrapa', j: j.n });
      var nAntes = nivelDerrapa(j.derrapa);
      j.derrapa += dt; j.ladoDerrapa = dir > 0 ? 1 : -1; fora *= 0.5;
      if (nivelDerrapa(j.derrapa) > nAntes) e.eventos.push({ tipo: 'faisca', j: j.n, nivel: nivelDerrapa(j.derrapa) });
    } else if (j.derrapa > 0) {
      var nv = nivelDerrapa(j.derrapa);
      if (nv) { j.turbo = Math.max(j.turbo, MINI_TURBO[nv]); e.eventos.push({ tipo: 'miniturbo', j: j.n, nivel: nv }); somar(e, j, PONTOS.miniturbo * nv, 'miniturbo'); }
      j.derrapa = 0; j.ladoDerrapa = 0;
    }
    if (j.derrapa > 0) {   // derrapando, o carro desliza de lado e segura na beirada de dentro da curva (não sai da pista)
      var xd = j.x + dx * dir * 0.6;
      if (e.plus && atalhoPerto(pista, j.z, dir > 0 ? 1 : -1)) j.x = xd;   // the golden strip is on this side: let it in
      else j.x = dir > 0 ? Math.min(xd, Math.max(j.x, 0.85)) : Math.max(xd, Math.min(j.x, -0.85));
    } else {
      // help: near the edge, steering out of the road weighs less (never where a golden strip is)
      var borda = apoio && !corta && dir * j.x > 0 ? Math.max(0, Math.min(1, (Math.abs(j.x) - 0.6) / 0.4)) : 0;
      j.x += dx * dir * (borda && !atalhoPerto(pista, j.z, dir > 0 ? 1 : -1) ? 1 - 0.9 * apoio * borda : 1);
    }
    j.x -= dx * pct * fora;
    // nível Criança: sem mexer no volante, o carro volta sozinho para a estrada
    if (corta) {   // the strip has a side, and at its end the car comes back to the road by itself
      j.x = corta * Math.min(ATALHO.fora, j.x * corta); if (!(P.achar(pista, j.z + ATALHO.volta * SEG).atalho)) j.x -= corta * dt * 1.4;
    }
    if ((e.plus ? apoio : cfg.ajuda) && !dir && !corta && Math.abs(j.x) > 0.8) j.x -= (j.x > 0 ? 1 : -1) * dt * (e.plus ? 1.6 * apoio : 0.8);
    j.x = Math.max(-cfg.limiteX, Math.min(cfg.limiteX, j.x));
    if (seg.tunel) j.x = Math.max(-1.1, Math.min(1.1, j.x));   // dentro do túnel as paredes seguram o carro na pista

    // acelera sozinho (criança não precisa segurar nada); freio é opcional
    var alvo = corta ? max * ATALHO.vel : max;
    if (j.turbo > 0) { alvo = max * 1.45; j.turbo = Math.max(0, j.turbo - dt); }
    if (j.chegou) alvo = max * 0.3;
    if (ent && ent.freio) j.vel -= max * 1.4 * dt;
    else if (j.vel < alvo) j.vel = Math.min(alvo, j.vel + max * (j.turbo > 0 ? 1.2 : 0.45) * dt);
    else j.vel = Math.max(alvo, j.vel - max * 0.6 * dt);

    // o urso encostou na beirada da pista: freia bastante (é aí que os outros passam)
    if (mod.urso && !lp) {
      var naBeira = Math.abs(j.x) > URSO.beirada;
      if (naBeira) { if (j.vel > max * URSO.freioAte) j.vel -= max * URSO.freio * dt; j.tremor = 0.2; j.x -= (j.x > 0 ? 1 : -1) * dt * 0.25; if (!j.naBeira) e.eventos.push({ tipo: 'ursoBate', j: j.n }); }
      j.naBeira = naBeira;
    }
    // fora da estrada: grama, areia ou neve seguram o carro
    j.fora = Math.abs(j.x) > 1.05 && j.pulo <= 0 && !corta;
    if (j.fora) apoiar(e, j, SOBE.fora * dt); else if (e.plus) apoiar(e, j, -DESCE * dt);
    if (j.fora && j.vel > max * (e.plus ? SUAVE.gramaMin : 0.4)) { j.vel -= max * (e.plus ? SUAVE.grama : 1.3) * dt; j.tremor = 0.15; }
    j.vel = Math.max(0, Math.min(max * 1.5, j.vel));
    if (j.tremor > 0) j.tremor = Math.max(0, j.tremor - dt);
    if (j.pulo > 0) j.pulo = Math.max(0, j.pulo - dt);
    if (j.empurrao > 0) j.empurrao = Math.max(0, j.empurrao - dt);
    if (j.ri > 0) j.ri = Math.max(0, j.ri - dt);
    if (j.escudo > 0) j.escudo = Math.max(0, j.escudo - dt);
    if (j.foguete > 0) j.foguete = Math.max(0, j.foguete - dt);
    if (j.roleta > 0) { j.roleta -= dt; if (j.roleta <= 0) { j.roleta = 0; usarPoder(e, j, max); } }
    // morcego (1.11.1): perto de obstáculo vira o Conde Drácula (e volta a ser morcego quando passa); joga abóbora no rival da frente
    if (mod.dracula) {
      var iJ = Math.floor(j.z / SEG), perto = false;
      for (var q = iJ + 1; q < iJ + 16 && !perto; q++) { var sq = pista.segs[q]; if (sq) for (var w = 0; w < sq.coisas.length; w++) { var cq = sq.coisas[w]; if ((cq.tipo === 'cone' || cq.tipo === 'lama') && !cq.pego[j.n] && Math.abs(cq.x - j.x) < 0.6) perto = true; } }
      e.carros.forEach(function (cr) { if (cr.z > j.z && cr.z < j.z + SEG * 15 && Math.abs(cr.x - j.x) < 0.6) perto = true; });
      e.rivais.forEach(function (rv) { if (rv.z > j.z && rv.z < j.z + SEG * 10 && Math.abs(rv.x - j.x) < 0.5) perto = true; });
      if (perto !== !!j.dracula) { j.dracula = perto; e.eventos.push({ tipo: 'vira', j: j.n, dracula: perto }); }
    }
    if (mod.abobora && e.fase === 'corrida') {
      j.tAbobora = (j.tAbobora == null ? 3 : j.tAbobora) - dt;
      if (j.tAbobora <= 0) {
        var alvoA = -1, dA = Infinity;
        e.rivais.forEach(function (rv, k) { var d = rv.z - j.z; if (d > 0 && d < SEG * 70 && d < dA && !rv.chegou) { dA = d; alvoA = k; } });
        if (alvoA >= 0) { e.tiros.push({ tipo: 'abobora', z: j.z + SEG, x: j.x, vel: Math.max(j.vel, max) * 1.5, alvo: alvoA, de: j.n, vida: 4 }); e.eventos.push({ tipo: 'abobora', j: j.n }); j.tAbobora = 4 + Math.random() * 2; }
        else j.tAbobora = 1;
      }
    }

    var zAntes = j.z;
    j.z = Math.min(pista.comprimento - SEG, j.z + j.vel * dt);

    // coisas da pista que ficaram para trás neste quadro
    var i0 = Math.floor(zAntes / SEG), i1 = Math.floor(j.z / SEG);
    for (var i = i0; i <= i1; i++) {
      var s = pista.segs[i];
      if (!s) continue;
      var zc = i * SEG + SEG / 2;
      if (zc <= zAntes || zc > j.z) continue;
      for (var k = 0; k < s.coisas.length; k++) {
        var c = s.coisas[k];
        if (c.pego[j.n] || Math.abs(j.x - c.x) > TOQUE[c.tipo] * (c.tipo === 'cone' || c.tipo === 'lama' ? 1 - 0.3 * apoio : c.tipo === 'estrela' || c.tipo === 'caixa' ? 1 + 0.35 * apoio : 1)) continue;
        var noAr = j.pulo > 0;
        if (c.tipo === 'estrela') {
          if ((c.alt > P.ALT_CHAO) !== noAr) continue;   // estrela do ar só para quem pulou
          c.pego[j.n] = true; j.estrelas++; e.eventos.push({ tipo: 'estrela', j: j.n, ar: noAr });
          somar(e, j, noAr ? PONTOS.estrelaAr : PONTOS.estrela, 'estrela');
          continue;
        }
        if (c.tipo === 'caixa') {   // caixa surpresa: pega mesmo pulando; com poder girando, a caixa só quebra
          c.pego[j.n] = true; e.eventos.push({ tipo: 'caixa', j: j.n, nova: !j.roleta });
          if (!j.roleta) j.roleta = ROLETA;
          continue;
        }
        if (noAr) continue;                               // no ar passa por cima de tudo
        if (j.livre > 0 && (c.tipo === 'cone' || c.tipo === 'lama')) continue;   // just after a crash nothing hits again
        c.pego[j.n] = true;
        if (mod.urso && (c.tipo === 'cone' || c.tipo === 'lama')) { rir(e, j); continue; }   // o urso nem sente
        if (j.escudo > 0 && (c.tipo === 'cone' || c.tipo === 'lama')) { e.eventos.push({ tipo: 'escudoBate', j: j.n }); continue; }   // a bolha protege
        if (c.tipo === 'cone') {
          if (j.rodando > 0) continue;
          j.vel *= e.plus ? SUAVE.cone : 0.5; j.batidas++; j.tremor = 0.4; apoiar(e, j, SOBE.cone);
          e.eventos.push({ tipo: 'cone', j: j.n }); perder(e, j, cfg.perdeCone); somar(e, j, PONTOS.cone, 'cone');
        } else if (c.tipo === 'lama') {
          if (j.vel > max * 0.3) j.vel *= e.plus ? SUAVE.lama : 0.6; apoiar(e, j, SOBE.lama);
          j.tremor = 0.7; e.eventos.push({ tipo: 'lama', j: j.n });
        } else if (c.tipo === 'turbo') {
          j.turbo = TURBO; e.eventos.push({ tipo: 'turbo', j: j.n }); somar(e, j, PONTOS.turbo, 'turbo');
        } else if (c.tipo === 'rampa') {
          j.pulo = j.puloMax = PULO; e.eventos.push({ tipo: 'pulo', j: j.n }); somar(e, j, PONTOS.rampa, 'rampa');
        }
      }
    }

    // trânsito: bater por trás deixa lento, rodopia e derruba estrelas
    if ((j.pulo <= 0 || mod.urso) && j.rodando <= 0 && !lp && !(j.livre > 0 && !mod.urso)) {
      for (k = 0; k < e.carros.length; k++) {
        var car = e.carros[k];
        if (Math.abs(car.x - j.x) < (mod.urso ? URSO.largura : 0.42 * (1 - 0.25 * apoio)) && j.z > car.z - SEG * 0.8 && j.z < car.z + SEG * 0.4 && j.vel > car.vel) {
          if (mod.urso) { if (!car.pulou) { car.pulou = 1; car.x += (car.x >= j.x ? 1 : -1) * 0.7; rir(e, j); } continue; }   // o urso joga o carrinho para o lado
          if (j.escudo > 0) {   // com a bolha: o carrinho é jogado para o lado e ninguém perde nada
            if (!car.pulou) { car.pulou = 1; car.x += (car.x >= j.x ? 1 : -1) * 0.5; e.eventos.push({ tipo: 'escudoBate', j: j.n }); }
            continue;
          }
          j.vel = car.vel * 0.6; j.z = car.z - SEG * 0.9; j.rodando = e.plus ? SUAVE.rodando : RODANDO; j.batidas++;
          if (e.plus) { j.desvio = ladoLivre(e, j, car); apoiar(e, j, SOBE.batida); }
          e.eventos.push({ tipo: 'batida', j: j.n }); perder(e, j, cfg.perdeCarro); somar(e, j, PONTOS.batida, 'batida');
          break;
        }
      }
    }

    // mudou de mundo?
    var m = P.achar(pista, j.z).mundo;
    if (m !== j.mundo) {
      j.mundo = m; e.eventos.push({ tipo: 'mundo', j: j.n, mundo: m, nome: pista.mundos[m] });
      // cada portal de mundo é um CHECKPOINT: 500 pontos + bônus de tempo
      var bt = bonusTempo(e, j, pista.chegada / 4);
      e.eventos.push({ tipo: 'checkpoint', j: j.n, numero: m, tempo: bt.tempo, bonus: bt.bonus });
      somar(e, j, PONTOS.checkpoint + bt.bonus, 'checkpoint');
    }

    // chegada
    if (!j.chegou && j.z >= pista.zChegada) {
      j.chegou = true; j.tempo = e.t;
      var antes = e.jogadores.filter(function (o) { return o !== j && o.chegou; }).length;
      antes += e.rivais.filter(function (r) { return r.chegou; }).length;
      e.eventos.push({ tipo: 'chegou', j: j.n, lugar: antes + 1 });
      var bc = bonusTempo(e, j, pista.chegada / 4), concorrentes = e.jogadores.length + e.rivais.length;
      somar(e, j, PONTOS.chegada + bc.bonus + (concorrentes > 1 && antes < 3 ? PONTOS_LUGAR[antes] : 0), 'chegada');
    }
  }

  // ---------- poderes da caixa surpresa ----------
  // escudo: bolha verde que protege de cone, lama e trânsito; foguete: turbo grande; gosma: uma bola de gosma
  // que vai até o rival da frente e deixa ele lento (sem rival na frente, vira foguete)
  function usarPoder(e, j, max) {
    var opcoes = ['escudo', 'foguete'], alvo = -1, melhor = Infinity;
    e.rivais.forEach(function (rv, k) { var d = rv.z - j.z; if (d > 0 && d < SEG * 80 && d < melhor && !rv.chegou) { melhor = d; alvo = k; } });
    if (alvo >= 0) opcoes.push('gosma', 'gosma');
    var p = opcoes[Math.floor(Math.random() * opcoes.length)];
    j.poder = p; j.poderT = 2;
    if (p === 'escudo') j.escudo = ESCUDO;
    else if (p === 'foguete') { j.foguete = FOGUETE; j.turbo = Math.max(j.turbo, FOGUETE); }
    else e.tiros.push({ z: j.z + SEG, x: j.x, vel: Math.max(j.vel, max) * 1.6, alvo: alvo, de: j.n, vida: 4 });
    e.eventos.push({ tipo: 'poder', j: j.n, poder: p });
  }
  function moverTiros(e, dt) {
    e.tiros = e.tiros.filter(function (tr) {
      var rv = e.rivais[tr.alvo]; tr.vida -= dt;
      if (!rv || tr.vida <= 0) return false;
      tr.z += tr.vel * dt; tr.x += Math.max(-dt * 3, Math.min(dt * 3, rv.x - tr.x));
      if (tr.z < rv.z - SEG * 0.3) return true;
      rv.lento = Math.max(rv.lento, 1.8); rv.gosma = 2.6; rv.gosmaCor = tr.tipo === 'abobora' ? '#ff8c1a' : '#7ae03d';
      var j = e.jogadores[tr.de]; if (j) somar(e, j, PONTOS.splat, 'splat');
      e.eventos.push({ tipo: 'splat', j: tr.de, r: tr.alvo, abobora: tr.tipo === 'abobora' });
      return false;
    });
  }

  // ---------- rivais ----------
  function bloqueado(e, i0, i1, x) {   // tem cone, lama ou carrinho nessa faixa entre os pedaços i0 e i1?
    var pista = e.pista;
    for (var i = i0; i <= i1; i++) {
      var s = pista.segs[i]; if (!s) continue;
      for (var k = 0; k < s.coisas.length; k++) { var c = s.coisas[k]; if ((c.tipo === 'cone' || c.tipo === 'lama') && Math.abs(c.x - x) < 0.3) return true; }
    }
    for (k = 0; k < e.carros.length; k++) { var ci = Math.floor(e.carros[k].z / SEG); if (ci >= i0 && ci <= i1 && Math.abs(e.carros[k].x - x) < 0.4) return true; }
    return false;
  }
  function moverRival(e, rv, dt) {
    var pista = e.pista, cfg = pista.cfg, max = cfg.velMax * (rv.mod.vel || 1);
    var lider = e.jogadores.reduce(function (a, j) { return j.z > a.z ? j : a; }, e.jogadores[0]);
    // fica por perto dos jogadores: quem dispara segura, quem fica para trás acelera (corrida sempre disputada)
    var d = (rv.z - lider.z) / SEG, f = d > 18 ? 0.86 : d < -18 ? 1.15 : 1 - d * 0.006;
    var alvo = rv.chegou ? max * 0.3 : max * rv.garra * f;
    // disputa de perto: de vez em quando um rival que está logo atrás dá um turbo e tenta passar
    rv.proxTurbo -= dt;
    if (rv.proxTurbo <= 0) { rv.proxTurbo = 5 + Math.random() * 6; if (d < 2 && d > -14 && !rv.chegou) { rv.turbo = 1.6; e.eventos.push({ tipo: 'turboRival', r: rv.r }); } }
    if (rv.turbo > 0) { rv.turbo -= dt; alvo *= 1.35; }
    if (rv.gosma > 0) rv.gosma -= dt;
    if (rv.raio > 0) rv.raio -= dt;
    // a bruxa do computador solta raio de vez em quando (com aviso antes) em quem está na frente dela ou do lado
    if (rv.mod.bruxa && e.fase === 'corrida' && !rv.chegou) {
      var cada = cfg.raioCada || [12, 18];
      if (rv.proxRaio == null) rv.proxRaio = RAIO.primeiro + Math.random() * (cada[1] - cada[0]);
      rv.proxRaio -= dt;
      if (rv.proxRaio <= 0) {
        var alvoJ = null, dJ = Infinity;
        e.jogadores.forEach(function (j) { var dz = j.z - rv.z; if (!j.chegou && !(j.raioAviso > 0) && dz > -SEG * 5 && dz < RAIO.alcance && Math.abs(dz) < dJ) { dJ = Math.abs(dz); alvoJ = j; } });
        if (alvoJ) {
          alvoJ.raioAviso = cfg.raioAviso || 1.4; alvoJ.desviando = false;
          rv.proxRaio = cada[0] + Math.random() * (cada[1] - cada[0]);
          e.eventos.push({ tipo: 'raioAviso', j: alvoJ.n, r: rv.r });
        } else rv.proxRaio = 2;
      }
    }
    if (rv.lento > 0) { rv.lento -= dt; alvo *= 0.55; }
    var lpR = P.noLoop(pista, rv.z);
    if (lpR) alvo = Math.max(alvo, max * 0.95);
    rv.vel += Math.max(-max * 0.8 * dt, Math.min(max * 0.45 * dt, alvo - rv.vel));
    var i = Math.floor(rv.z / SEG);
    // decide a faixa um pouco antes: foge de cone, lama e carrinho (às vezes se distrai)
    rv.pensa -= dt;
    if (rv.pensa <= 0) {
      rv.pensa = 0.25;
      if (bloqueado(e, i + 3, i + 14, rv.faixa) && Math.random() < 0.8) {
        var livres = P.FAIXAS.filter(function (fx) { return !bloqueado(e, i + 3, i + 14, fx); });
        if (livres.length) rv.faixa = livres.sort(function (a, b) { return Math.abs(a - rv.x) - Math.abs(b - rv.x); })[0];
      } else if (Math.random() < 0.02) rv.faixa = P.FAIXAS[Math.floor(Math.random() * 3)];
    }
    var dx = (lpR ? Math.max(-0.7, Math.min(0.7, rv.faixa)) : rv.faixa) - rv.x; rv.x += Math.max(-dt * 1.3, Math.min(dt * 1.3, dx));
    var zAntes = rv.z; rv.z = Math.min(pista.comprimento - SEG, rv.z + rv.vel * dt);
    // se não desviou a tempo, o cone/lama segura (só o rival, a pista dele é a mesma de todos)
    for (var k = Math.floor(zAntes / SEG); k <= Math.floor(rv.z / SEG); k++) {
      var s = pista.segs[k]; if (!s) continue;
      for (var q = 0; q < s.coisas.length; q++) { var c = s.coisas[q]; if ((c.tipo === 'cone' || c.tipo === 'lama') && Math.abs(c.x - rv.x) < 0.25 && (k * SEG + SEG / 2) > zAntes && (k * SEG + SEG / 2) <= rv.z) rv.lento = 0.8; }
    }
    // encostou num jogador: um empurrãozinho dos dois lados e o rival muda para a faixa do outro lado
    // (antes ele voltava para a mesma faixa, encostava de novo e ficava tremendo do lado do jogador)
    if (rv.encostou > 0) rv.encostou -= dt;
    if (rv.empurrado > 0) rv.empurrado -= dt;
    e.jogadores.forEach(function (j) {
      if (j.mod && j.mod.urso && !lpR && Math.abs(j.z - rv.z) < SEG * 0.9 && Math.abs(j.x - rv.x) < URSO.largura) {   // o urso joga o rival para longe
        var ld = rv.x >= j.x ? 1 : -1;
        rv.x = Math.max(-1.4, Math.min(1.4, j.x + ld * (URSO.largura + 0.1)));
        rv.faixa = P.FAIXAS.filter(function (fx) { return ld > 0 ? fx > j.x + 0.3 : fx < j.x - 0.3; }).sort(function (a, b) { return Math.abs(a - rv.x) - Math.abs(b - rv.x); })[0] || rv.faixa;
        rv.lento = Math.max(rv.lento, 0.7); rv.empurrado = 0.8;
        e.eventos.push({ tipo: 'ursoEmpurra', j: j.n, r: rv.r }); rir(e, j);
        return;
      }
      if (j.pulo > 0 || lpR || Math.abs(j.z - rv.z) > SEG * 0.6 || Math.abs(j.x - rv.x) > 0.38) return;
      var lado = j.x <= rv.x ? -1 : 1, longe = P.FAIXAS.filter(function (fx) { return lado < 0 ? fx > j.x + 0.4 : fx < j.x - 0.4; });
      if (longe.length) rv.faixa = longe.sort(function (a, b) { return Math.abs(a - rv.x) - Math.abs(b - rv.x); })[0];
      if (rv.encostou > 0) return;
      rv.encostou = 0.6; j.x += lado * 0.07; rv.x -= lado * 0.05;
      if (j.empurrao <= 0) { j.empurrao = 0.5; e.eventos.push({ tipo: 'tum', j: j.n }); }
    });
    if (!rv.chegou && rv.z >= pista.zChegada) { rv.chegou = true; rv.tempo = e.t; }
  }
  // posição de cada jogador na corrida (contando os rivais): quem chegou antes, depois quem está mais na frente
  function posicoes(e) {
    var todos = e.jogadores.map(function (j) { return { j: j, z: j.z, fim: j.chegou ? j.tempo : Infinity }; })
      .concat(e.rivais.map(function (r) { return { z: r.z, fim: r.chegou ? r.tempo : Infinity }; }));
    todos.sort(function (a, b) { return a.fim !== b.fim ? a.fim - b.fim : b.z - a.z; });
    todos.forEach(function (o, k) {
      if (!o.j) return;
      if (o.j.lugar && o.j.lugar !== k + 1 && !o.j.chegou && e.t - (o.j.tLugar || 0) > 0.8) { e.eventos.push({ tipo: 'lugar', j: o.j.n, lugar: k + 1, subiu: k + 1 < o.j.lugar }); o.j.tLugar = e.t; }
      o.j.lugar = k + 1;
    });
    e.total = todos.length;
  }

  function atualizar(e, entradas, dt) {
    e.eventos = [];
    if (e.fase === 'fim') return e;
    if (e.fase === 'contagem') {
      var antes = Math.ceil(e.contagem); if (e.plus) e.jogadores.forEach(function (j) { largada(e, j, entradas && entradas[j.n]); });
      e.contagem -= dt;
      if (e.contagem <= 0) { e.fase = 'corrida'; e.contagem = 0; e.eventos.push({ tipo: 'vai' }); }
      else if (Math.ceil(e.contagem) !== antes) e.eventos.push({ tipo: 'bip', n: Math.ceil(e.contagem) });
      return e;
    }
    e.t += dt;
    var pista = e.pista;
    e.carros.forEach(function (c) {
      c.z += c.vel * dt;
      if (c.z > pista.zChegada - 30 * SEG) c.z = 260 * SEG;
      var lc = P.noLoop(pista, c.z + SEG * 10); if (lc) c.z = (lc.fim + 12) * SEG;   // o trânsito não entra no looping
      if (c.pulou) { c.pulou += dt; if (c.pulou > 1.5) c.pulou = 0; }
    });
    moverTiros(e, dt);
    e.jogadores.forEach(function (j) { moverJogador(e, j, entradas && entradas[j.n], dt); });

    // dois carros lado a lado: um empurrãozinho, sem perder nada
    if (e.jogadores.length === 2) {
      var a = e.jogadores[0], b = e.jogadores[1];
      var ua = a.mod && a.mod.urso, ub = b.mod && b.mod.urso;
      if (Math.abs(a.z - b.z) < SEG * 0.6 && Math.abs(a.x - b.x) < (ua || ub ? URSO.largura : 0.38) && ((a.pulo <= 0 && b.pulo <= 0) || ua || ub)) {
        var lado = a.x <= b.x ? -1 : 1;
        a.x += lado * (ub && !ua ? 0.25 : ua && !ub ? 0 : 0.06); b.x -= lado * (ua && !ub ? 0.25 : ub && !ua ? 0 : 0.06);
        if (ua !== ub) rir(e, ua ? a : b);
        if (a.empurrao <= 0) { a.empurrao = b.empurrao = 0.5; e.eventos.push({ tipo: 'tum' }); }
      }
    }

    e.rivais.forEach(function (rv) { if (!rv.remoto) moverRival(e, rv, dt); });   // remoto (duelo): quem move é o canal (duelo.js)
    posicoes(e);

    if (e.jogadores.every(function (j) { return j.chegou; })) {
      e.depoisDoFim += dt;
      if (e.depoisDoFim >= DEPOIS_DO_FIM) { e.fase = 'fim'; e.eventos.push({ tipo: 'fim' }); }
    }
    return e;
  }

  var VruuumMotor = { LARGADA: LARGADA, VACUO: VACUO, ATALHO: ATALHO, nivelDerrapa: nivelDerrapa, DERRAPA: DERRAPA, MINI_TURBO: MINI_TURBO, ROLETA: ROLETA, ESCUDO: ESCUDO, FOGUETE: FOGUETE, usarPoder: usarPoder, URSO: URSO, BRUXA: BRUXA, RAIO: RAIO, PONTOS: PONTOS, PONTOS_LUGAR: PONTOS_LUGAR, novaCorrida: novaCorrida, atualizar: atualizar, CONTAGEM: CONTAGEM, TURBO: TURBO, PULO: PULO, PULINHO: PULINHO, RECARGA: RECARGA, RODANDO: RODANDO, DEPOIS_DO_FIM: DEPOIS_DO_FIM };
  if (typeof module !== 'undefined' && module.exports) module.exports = VruuumMotor;
  else raiz.VruuumMotor = VruuumMotor;
})(this);
