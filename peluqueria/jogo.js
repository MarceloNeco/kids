/* Peluqueria — motor do jogo (puro: sem DOM, sem canvas; roda no navegador e nos testes do Node).
   Coordenadas em fração da imagem do cenário (0..1 na largura e na altura); a distância é medida em
   fração do LADO MENOR da imagem. O tempo é passado por quem chama (avancar(estado, dt em segundos)).
   Uma rodada tem 10 quedas; cada queda é um par (cenário, item) e o item tem de parar no lugar do
   seu tipo (cabeca | olhos | nariz | boca) naquele cenário.
   New look (spec docs/specs/peluqueria-visual-novo.md): a "cenario" is now a character (tipo: bicho | homem |
   mulher; estilo: desenho | real). A drop never mixes styles: character, item and background share the same
   estilo, and an item for men never falls on a woman (nor the other way round). See combina(). */
(function (root, fabrica) {
  if (typeof module !== 'undefined' && module.exports) module.exports = fabrica();
  else root.Peluqueria = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var NIVEIS = {
    crianca: { vel: 0.22, amp: 0, per: 0, desloc: 0, giro: false, tol: 1.5 },
    normal: { vel: 0.32, amp: 0.08, per: 2.2, desloc: 0, giro: false, tol: 1.0 },
    maluco: { vel: 0.42, amp: 0.15, per: 1.6, desloc: 0, giro: true, tol: 0.8 }
  };
  var GIRO = { amp: 40, per: 4 / 3 };          // ≈ 120 °/s em média
  var LIMITES = { PERFEITO: 0.03, BOM: 0.08, QUASE: 0.15 };
  var BASE = { PERFEITO: 100, BOM: 60, QUASE: 30, LONGE: 0 };
  var ORDEM = ['PERFEITO', 'BOM', 'QUASE', 'LONGE'];
  var MULTS = [1, 1.5, 2, 2.5, 3];
  var QUEDAS = 10, TOPO = -0.25, FUNDO = 1.25, ACELERA = 0.05, GIRO_LIMITE = 25;
  var LUGARES = ['cabeca', 'olhos', 'nariz', 'boca', 'mao', 'orelha', 'ombro', 'pescoco', 'cabelo', 'peruca', 'enfeite', 'bigode', 'queixo'];
  var TIPOS = ['bicho', 'homem', 'mulher'], ESTILOS = ['desenho', 'real'], GRUPOS = ['todos', 'homem', 'mulher'];
  var MODALIDADES = ['desenho', 'real', 'pessoas', 'tudo'];                 // what the player chose to see
  var ENFEITES = ['cloud', 'petal', 'spark', 'bubble', 'bokeh', 'dust', 'snow'];    // moving pieces a background may have
  var LATERAIS = ['mao', 'orelha', 'ombro'];   // fora do centro (o resto fica no meio do corpo)
  /* quais quedas da rodada são de lado: Criança nenhuma, Normal metade, Maluco 8 de 10 */
  var DE_LADO = { crianca: function () { return false; }, normal: function (k) { return k % 2 === 1; }, maluco: function (k) { return k % 5 !== 0; } };

  /* mulberry32: sorteio repetível pela semente */
  function aleatorio(semente) {
    var a = (semente >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* An entry without estilo or tipo (the owner's pictures in meus/) counts as a real-style animal, for everyone. */
  function estiloDe(x) { return x.estilo === 'desenho' ? 'desenho' : 'real'; }
  function tipoDe(c) { return c.tipo === 'homem' || c.tipo === 'mulher' ? c.tipo : 'bicho'; }
  function modalidadeDe(c) { return tipoDe(c) !== 'bicho' ? 'pessoas' : estiloDe(c); }
  /* May this item fall on this character? Same style, the character has the item's place, and the item's group
     allows it (men's items only on men, women's only on women; animals take them all). */
  function combina(c, it) {
    if (!c || !it || !c.lugares || !c.lugares[it.lugar]) return false;
    if (estiloDe(c) !== estiloDe(it)) return false;
    var g = it.grupo || 'todos', t = tipoDe(c);
    return g === 'todos' || t === 'bicho' || g === t;
  }

  /* op (optional): { modalidade, fundos }. With fundos, each drop gets a background of the character's style. */
  function sortear(cenarios, itens, n, rnd, nivel, op) {
    var modalidade = op && MODALIDADES.indexOf(op.modalidade) >= 0 ? op.modalidade : 'tudo', fundos = (op && op.fundos) || [];
    if (modalidade !== 'tudo') {
      var escolhidos = cenarios.filter(function (c) { return modalidadeDe(c) === modalidade; });
      if (escolhidos.length) cenarios = escolhidos;   // nobody of that kind (e.g. only the owner's pictures): use what there is
    }
    var todos = [];
    cenarios.forEach(function (c) { itens.forEach(function (it) { if (combina(c, it)) todos.push({ cenario: c, item: it, lugar: it.lugar }); }); });
    if (!todos.length) return [];
    var lado = todos.filter(function (p) { return LATERAIS.indexOf(p.lugar) >= 0; }), meio = todos.filter(function (p) { return LATERAIS.indexOf(p.lugar) < 0; });
    var regra = DE_LADO[nivel];
    var lista = [], ant = null, fundoAnt = null;
    for (var k = 0; k < n; k++) {
      var pares = !regra ? todos : regra(k) ? (lado.length ? lado : todos) : (meio.length ? meio : todos);
      var cand = pares;
      if (ant) {
        // prefere mudar cenário E item; se não der, ao menos o item; depois ao menos o cenário
        // first try to change the kind too (cartoon animal, real animal, person), so "everything" takes turns
        var filtros = [
          function (p) { return modalidadeDe(p.cenario) !== modalidadeDe(ant.cenario) && p.cenario !== ant.cenario && p.item !== ant.item; },
          function (p) { return p.cenario !== ant.cenario && p.item !== ant.item; },
          function (p) { return p.item !== ant.item; },
          function (p) { return p.cenario !== ant.cenario; }
        ];
        for (var f = 0; f < filtros.length; f++) { var c2 = pares.filter(filtros[f]); if (c2.length) { cand = c2; break; } }
      }
      ant = cand[Math.floor(rnd() * cand.length) % cand.length];
      var queda = { cenario: ant.cenario, item: ant.item, lugar: ant.lugar, fundo: null };
      var doEstilo = fundos.filter(function (x) { return estiloDe(x) === estiloDe(ant.cenario); });
      if (doEstilo.length) {
        var outros = doEstilo.filter(function (x) { return x !== fundoAnt; });
        if (outros.length) doEstilo = outros;
        queda.fundo = fundoAnt = doEstilo[Math.floor(rnd() * doEstilo.length) % doEstilo.length];
      }
      lista.push(queda);
    }
    return lista;
  }

  /* O balanço e o giro são SINCRONIZADOS com a queda: no instante em que o item chega na altura do lugar
     certo (tAlvo), ele passa exatamente pelo meio do alvo e reto. Acertar depende só de tocar na hora certa;
     o zigue-zague é enfeite e desafio de leitura. O lado para onde ele balança é sorteado (queda.d). */
  function posicao(queda, nivel, i, t) {
    var n = NIVEIS[nivel], L = queda.cenario.lugares[queda.lugar];
    var vel = n.vel * (1 + ACELERA * i), y = TOPO + vel * t, tAlvo = (L.y - TOPO) / vel;
    var lado = (queda.d || 0) < 0 ? -1 : 1, x = L.x;
    if (n.amp) x = L.x + lado * n.amp * Math.sin(2 * Math.PI * (t - tAlvo) / n.per);
    var rot = (L.rot || 0) + (n.giro ? lado * GIRO.amp * Math.sin(2 * Math.PI * (t - tAlvo) / GIRO.per) : 0);
    return { x: x, y: y, rot: rot };
  }

  /* measured against the picture's height, the same unit as the speed of the fall: the time window to stop is the
     same on every picture, whatever its shape (on a square or wide picture the height is also the smaller side) */
  function distancia(pos, lugar, cenario) {
    var w = cenario.largura, h = cenario.altura;
    return Math.hypot((pos.x - lugar.x) * w, (pos.y - lugar.y) * h) / h;
  }

  function pontuar(d, rotErro, nivel) {
    var n = NIVEIS[nivel], r = d / n.tol, k;
    if (r <= LIMITES.PERFEITO) k = 0; else if (r <= LIMITES.BOM) k = 1; else if (r <= LIMITES.QUASE) k = 2; else k = 3;
    if (n.giro && Math.abs(rotErro) > GIRO_LIMITE) k = Math.min(3, k + 1);
    return ORDEM[k];
  }

  function criarRodada(op) {
    var rnd = aleatorio(op.semente == null ? Date.now() : op.semente);
    var quedas = sortear(op.cenarios, op.itens, QUEDAS, rnd, op.nivel, { modalidade: op.modalidade, fundos: op.fundos }).map(function (q) {
      q.fase = rnd() * 2 * Math.PI; q.d = rnd() * 2 - 1; return q;
    });
    return { nivel: op.nivel, quedas: quedas, i: 0, t: 0, fase: quedas.length ? 'caindo' : 'fim', pontos: 0, combo: 0, mult: 1, resultados: [] };
  }

  function registrar(e, categoria, d) {
    if (categoria === 'PERFEITO' || categoria === 'BOM') { e.combo++; e.mult = MULTS[Math.min(e.combo - 1, MULTS.length - 1)]; }
    else { e.combo = 0; e.mult = 1; }
    var r = { categoria: categoria, pontos: Math.round(BASE[categoria] * e.mult), distancia: d, mult: e.mult };
    e.pontos += r.pontos; e.resultados.push(r); e.fase = 'parado';
    return r;
  }

  function atual(e) { return posicao(e.quedas[e.i], e.nivel, e.i, e.t); }

  /* After a stop the item rests where it stopped and then slides to the right place, so the child sees where it
     should have stopped (spec docs/specs/peluqueria-crianca-sozinha.md, RN-4). This is only what is drawn: the points
     were decided at the stop. s = seconds since the stop; still = "reduce motion" (the item jumps, no frame on the way). */
  var ASSENTA = { ESPERA: 0.3, DESLIZE: 0.45 };
  function assentar(pos, lugar, s, still) {
    var k = still ? (s >= ASSENTA.ESPERA ? 1 : 0) : Math.max(0, Math.min(1, (s - ASSENTA.ESPERA) / ASSENTA.DESLIZE));
    k = 1 - Math.pow(1 - k, 3);
    var de = pos.rot || 0, ate = lugar.rot || 0;
    if (k >= 1 - 1e-9) return { x: lugar.x, y: lugar.y, rot: ate };
    return { x: pos.x + (lugar.x - pos.x) * k, y: pos.y + (lugar.y - pos.y) * k, rot: de + (ate - de) * k };
  }

  /* The hand that teaches when to tap (RN-6). It shows on the first drop of a round while the device has not seen a
     tap that scores, and on the drop right after one that went by without a tap. */
  var MAO = { DESCE: 0.3, SEGURA: 0.25, SOBE: 0.15 };
  function mostrarMao(e, aprendeu) {
    if (!e || e.fase !== 'caindo') return false;
    if (e.i === 0) return !aprendeu;
    var antes = e.resultados[e.i - 1];
    return !!antes && antes.distancia === Infinity;
  }
  /* how far the hand is pressed, 0 to 1: it goes down just before the item reaches the place, holds and lets go */
  function maoAperta(queda, nivel, i, t) {
    var L = queda.cenario.lugares[queda.lugar], d = t - (L.y - TOPO) / (NIVEIS[nivel].vel * (1 + ACELERA * i));
    if (d < -MAO.DESCE) return 0;
    if (d < -1e-9) return 1 + d / MAO.DESCE;
    if (d <= MAO.SEGURA) return 1;
    return Math.max(0, 1 - (d - MAO.SEGURA) / MAO.SOBE);
  }

  function avancar(e, dt) {
    if (e.fase !== 'caindo') return;
    e.t += dt;
    if (atual(e).y > FUNDO) registrar(e, 'LONGE', Infinity);
  }

  /* atraso (s): na TV, o gesto chega pela internet um pouco depois; o item para onde estava no instante do
     gesto (limitado a 0,5 s, nunca negativo) */
  function parar(e, atraso) {
    if (e.fase !== 'caindo') return null;
    var a = Math.max(0, Math.min(0.5, +atraso || 0));
    var q = e.quedas[e.i], L = q.cenario.lugares[q.lugar], pos = posicao(q, e.nivel, e.i, Math.max(0, e.t - a));
    var d = distancia(pos, L, q.cenario);
    return registrar(e, pontuar(d, pos.rot - (L.rot || 0), e.nivel), d);
  }

  function proxima(e) {
    if (e.fase === 'fim') return;
    e.i++; e.t = 0;
    e.fase = e.i >= e.quedas.length ? 'fim' : 'caindo';
  }

  function estrelas(e) {
    var bons = e.resultados.filter(function (r) { return r.categoria === 'PERFEITO' || r.categoria === 'BOM'; }).length;
    return bons >= 7 ? 3 : bons >= 4 ? 2 : bons >= 1 ? 1 : 0;
  }

  /* ---------- validação dos catálogos (segurança: nada de fora entra sem passar aqui) ---------- */
  var ID = /^[a-z0-9-]{1,30}$/;
  var ARQ = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,60}\.(svg|png|jpe?g|webp)$/;
  function num(v, a, b) { return typeof v === 'number' && isFinite(v) && v >= a && v <= b; }
  function texto(v) { return typeof v === 'string' && v.length > 0 && v.length <= 30; }
  function nomeOk(n) {
    if (texto(n)) return n;
    if (n && typeof n === 'object' && texto(n.pt) && texto(n.en)) {
      if (n.es == null) return { pt: n.pt, en: n.en };
      return texto(n.es) ? { pt: n.pt, en: n.en, es: n.es } : null;
    }
    return null;
  }
  function arquivoOk(a) { return typeof a === 'string' && ARQ.test(a) && a.indexOf('..') < 0; }
  function base(o) {
    if (!o || typeof o !== 'object') return null;
    if (typeof o.id !== 'string' || !ID.test(o.id)) return null;
    if (!arquivoOk(o.arquivo)) return null;
    var nome = nomeOk(o.nome); if (!nome) return null;
    return { id: o.id, nome: nome, arquivo: o.arquivo };
  }
  function validarCenario(o) {
    var c = base(o); if (!c) return null;
    if (!num(o.largura, 1, 8000) || !num(o.altura, 1, 8000)) return null;
    if (!o.lugares || typeof o.lugares !== 'object') return null;
    var lug = {}, chaves = Object.keys(o.lugares);
    if (!chaves.length) return null;
    for (var k = 0; k < chaves.length; k++) {
      var nomeL = chaves[k], L = o.lugares[nomeL];
      if (LUGARES.indexOf(nomeL) < 0 || !L || typeof L !== 'object') return null;
      var rot = L.rot == null ? 0 : L.rot;
      if (!num(L.x, 0, 1) || !num(L.y, 0, 1) || !num(L.tam, 0.03, 1) || !num(rot, -45, 45)) return null;
      lug[nomeL] = { x: L.x, y: L.y, tam: L.tam, rot: rot };
    }
    if (o.tipo != null) { if (TIPOS.indexOf(o.tipo) < 0) return null; c.tipo = o.tipo; }
    if (ESTILOS.indexOf(o.estilo) >= 0) c.estilo = o.estilo;   // anything else (the old "foto") is dropped: counts as real
    if ((c.tipo === 'homem' || c.tipo === 'mulher') && c.estilo !== 'desenho') return null;   // people exist only as drawings
    if (o.pisca != null) {   // closed-eyes cut-out, painted over the rectangle "olhos" (fractions of the picture)
      var z = o.olhos;
      if (!arquivoOk(o.pisca) || !z || typeof z !== 'object') return null;
      if (!num(z.x, 0, 1) || !num(z.y, 0, 1) || !num(z.l, 0.01, 1) || !num(z.a, 0.01, 1) || z.x + z.l > 1 || z.y + z.a > 1) return null;
      c.pisca = o.pisca;
    }
    c.largura = o.largura; c.altura = o.altura;
    if (c.pisca) c.olhos = { x: o.olhos.x, y: o.olhos.y, l: o.olhos.l, a: o.olhos.a };
    c.lugares = lug;
    return c;
  }
  function validarItem(o) {
    var it = base(o); if (!it) return null;
    if (LUGARES.indexOf(o.lugar) < 0) return null;
    if (!o.encaixe || !num(o.encaixe.x, 0, 1) || !num(o.encaixe.y, 0, 1)) return null;
    it.lugar = o.lugar; it.encaixe = { x: o.encaixe.x, y: o.encaixe.y };
    if (o.escala != null) { if (!num(o.escala, 0.3, 3)) return null; it.escala = o.escala; }   // largura = tam do lugar × escala
    if (o.estilo != null) { if (ESTILOS.indexOf(o.estilo) < 0) return null; it.estilo = o.estilo; }
    if (o.grupo != null) { if (GRUPOS.indexOf(o.grupo) < 0) return null; it.grupo = o.grupo; }
    return it;
  }
  /* background: { id, arquivo, estilo, enfeite: [up to 4 moving pieces] } */
  function validarFundo(o) {
    if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !ID.test(o.id) || !arquivoOk(o.arquivo)) return null;
    if (ESTILOS.indexOf(o.estilo) < 0) return null;
    var e = o.enfeite == null ? [] : o.enfeite;
    if (!Array.isArray(e) || e.length > 4 || e.some(function (x) { return ENFEITES.indexOf(x) < 0; })) return null;
    return { id: o.id, arquivo: o.arquivo, estilo: o.estilo, enfeite: e.slice() };
  }

  /* ---------- mensagens TV ↔ celular (v0.4.0): tudo que vem do canal passa aqui antes de ser usado ---------- */
  var IDM = /^[a-z0-9]{6,12}$/, CHAVE = /^[a-z0-9]{12,24}$/, NOMES_NIVEL = ['crianca', 'normal', 'maluco'], ACOES = ['parar', 'comecar', 'nivel', 'deNovo', 'menu'], FASES = ['lobby', 'contagem', 'jogo', 'fim'];
  function nomeMsg(n) { if (typeof n !== 'string') return null; n = n.replace(/\s+/g, ' ').trim(); return n && n.length <= 14 ? n : null; }
  function numero(v, a, b) { return typeof v === 'number' && isFinite(v) && v >= a && v <= b; }
  function validarMensagem(m) {
    if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string') return null;
    var o = { t: m.t };
    if ('id' in m) { if (typeof m.id !== 'string' || !IDM.test(m.id)) return null; o.id = m.id; }
    if ('to' in m) { if (typeof m.to !== 'string' || !IDM.test(m.to)) return null; o.to = m.to; }
    // senha do celular (k): só o celular e a TV conhecem; a TV nunca a repete no estado
    var comChave = m.t === 'join' || m.t === 'cmd' || m.t === 'sair' || m.t === 'ping';
    if (comChave) { if (typeof m.k !== 'string' || !CHAVE.test(m.k)) return null; o.k = m.k; }
    switch (m.t) {
      case 'tv': return o;
      case 'join': if (!o.id) return null; o.nome = nomeMsg(m.nome); if (m.dois === true) o.dois = true; return o.nome ? o : null;
      case 'sair': return o.id ? o : null;
      case 'cheia': return o.to ? o : null;
      case 'ping': if (!o.id || !numero(m.a, 0, 1e15)) return null; o.a = m.a; return o;
      case 'pong': if (!o.to || !numero(m.a, 0, 1e15) || !numero(m.b, 0, 1e15)) return null; o.a = m.a; o.b = m.b; return o;
      case 'cmd':
        if (!o.id || ACOES.indexOf(m.acao) < 0) return null;
        o.acao = m.acao;
        if ('q' in m) { if (!numero(m.q, 0, 1e15)) return null; o.q = m.q; }
        if ('j' in m) o.j = m.j === 1 ? 1 : 0;
        if (m.acao === 'nivel') { if (NOMES_NIVEL.indexOf(m.nivel) < 0) return null; o.nivel = m.nivel; }
        return o;
      case 'estado':
        if (FASES.indexOf(m.fase) < 0) return null;
        o.fase = m.fase; o.nivel = NOMES_NIVEL.indexOf(m.nivel) >= 0 ? m.nivel : 'normal';
        o.jogadores = (Array.isArray(m.jogadores) ? m.jogadores : []).slice(0, 2).map(function (j) {
          j = j || {};
          return { id: typeof j.id === 'string' && IDM.test(j.id) ? j.id : '', nome: nomeMsg(j.nome) || '?', pontos: numero(j.pontos, 0, 999999) ? Math.round(j.pontos) : (numero(j.pontos, 0, Infinity) ? 999999 : 0), j: j.j === 1 ? 1 : 0 };
        });
        if ('vencedor' in m) o.vencedor = m.vencedor === 0 || m.vencedor === 1 ? m.vencedor : -1;
        return o;
      default: return null;
    }
  }

  return {
    validarMensagem: validarMensagem,
    NIVEIS: NIVEIS, GIRO: GIRO, LIMITES: LIMITES, BASE: BASE, MULTS: MULTS, QUEDAS: QUEDAS, TOPO: TOPO, FUNDO: FUNDO, LUGARES: LUGARES, LATERAIS: LATERAIS, MODALIDADES: MODALIDADES,
    aleatorio: aleatorio, sortear: sortear, posicao: posicao, distancia: distancia, pontuar: pontuar,
    criarRodada: criarRodada, avancar: avancar, parar: parar, proxima: proxima, estrelas: estrelas,
    ASSENTA: ASSENTA, assentar: assentar, MAO: MAO, mostrarMao: mostrarMao, maoAperta: maoAperta,
    validarCenario: validarCenario, validarItem: validarItem, validarFundo: validarFundo, combina: combina, modalidadeDe: modalidadeDe
  };
});
