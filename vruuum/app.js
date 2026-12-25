/* Vruuum! — telas, menu, controles (toque, teclado, controle da TV, videogame, acelerômetro do celular)
   e o laço da corrida. As regras ficam em motor.js; o desenho em desenho.js; o som em som.js. */
(function () {
  'use strict';
  var EDICAO = window.VruuumEdicao || { base: '', nome: 'Vruuum!' };   // a edição 2.0 (../vruuum-3d/config.js) usa este mesmo código, com outra página
  var APP_VERSION = '1.45.0'; if (EDICAO.versao) APP_VERSION = EDICAO.versao;
  var $ = function (id) { return document.getElementById(id); };
  if (EDICAO.plus) document.documentElement.classList.add('plus');   // looks that only the 2.0 has (estilo.css)
  /* Página e código têm de ser da mesma versão. Com internet lenta, o aparelho pode juntar a página guardada de uma
     versão com o código de outra (a garagem perdia botões e o corpo escolhido não valia). Se acontecer, recarrega
     uma vez para pegar tudo da mesma versão. */
  (function () {
    var m = document.querySelector('meta[name="versao"]'), vp = m && m.getAttribute('content');
    try {
      if (vp !== APP_VERSION && sessionStorage.getItem('vruuum.recarregou') !== APP_VERSION && navigator.onLine !== false) {
        sessionStorage.setItem('vruuum.recarregou', APP_VERSION); location.reload(); return;
      }
    } catch (e) { /* sem sessionStorage: segue */ }
  })();
  var M = window.VruuumMotor, D = window.VruuumDesenho, Som = window.VruuumSom;
  var TV = /[?&]tv=auto\b/.test(location.search);
  if (TV) document.documentElement.classList.add('tv');
  var TOQUE = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  var NIVEIS = ['crianca', 'normal', 'turbo'];

  function ler(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* aparelho sem espaço ou modo privado: segue sem gravar */ } }
  var pref = ler('vruuum.pref', null) || {};
  pref.jogadores = 1;   // sempre abre com 1 jogador (2 jogadores só quando alguém escolhe, nesta vez)
  if (NIVEIS.indexOf(pref.nivel) < 0) pref.nivel = 'crianca';
  if (pref.controle !== 'maos') pref.controle = 'toque';
  var EX = window.VruuumExtras || null, taca = null, extra = null, FA = EDICAO.plus && window.VruuumFantasma || null, GA = EDICAO.plus && window.VruuumGaragem || null, RE = EDICAO.plus && window.VruuumReplay || null, nascendo = null;   // 2.0 (../vruuum-3d/extras.js): the cup going on, and what happened in this race
  if (pref.rivais !== 'sem' && !(EX && pref.rivais === 'copa') && !(FA && pref.rivais === 'fantasma')) pref.rivais = 'com';
  var PE = window.VruuumPersonagens;
  if (!Array.isArray(pref.mundos)) pref.mundos = [];   // cenários escolhidos (vazio = surpresa)
  if (['neon', 'colorido', 'misto'].indexOf(pref.visual) < 0 || !pref.visualV2) { pref.visual = 'misto'; pref.visualV2 = true; }   // misto: alterna dia e noite (padrão desde a 1.0)
  D.definirEstilo(pref.visual);
  delete pref.lingua;   // 1.17.0: o idioma não fica mais nas preferências do jogo; vem da estante (../idioma.js)
  if (!pref.carros || pref.carros.length !== 2) pref.carros = [{ cor: 0, piloto: 0 }, { cor: 2, piloto: 1 }];
  var VE = window.VruuumVeiculos, SE = window.VruuumSelfie, AM = window.VruuumAmigos;
  // a selfie do jogador k, se ele escolheu usar a foto (fica só neste aparelho: selfie.js); ou o rosto do amigo de outro
  // jogo que ele escolheu (1.37.0, amigos.js + ../personagens.js)
  function fotoDe(k) { var c = k >= 0 && pref.carros[k]; if (c && c.amigo && AM) return AM.foto(c.amigo); return c && c.foto && SE ? SE.carregar(k) : null; }
  pref.carros.forEach(function (c, k) { if (!VE.achar(c.veic)) c.veic = k ? 'gt' : 'classico'; if (c.corpo !== 'menino') c.corpo = 'menina'; if (GA) c.kit = GA.clean(c.kit); });
  function salvar() { gravar('vruuum.pref', pref); }

  // ---------- idioma: escolhido na estante (🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES, ../idioma.js); o jogo não tem botão próprio ----------
  var lingua = window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt';
  function t(pt, en, es) { return lingua === 'en' ? en : lingua === 'es' && es != null ? es : pt; }
  function tn(nome) { return t(nome[0], nome[1], nome[2]); }   // nomes em lista [pt, en, es] (veículos, personagens, mundos)
  function traduzir() {
    var i = lingua === 'en' ? 1 : lingua === 'es' ? 2 : 0;
    document.documentElement.lang = lingua === 'en' ? 'en' : lingua === 'es' ? 'es' : 'pt-BR';
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = p[i] != null ? p[i] : p[0]; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-aria]'), function (el) { var p = el.getAttribute('data-aria').split('|'); el.setAttribute('aria-label', p[i] != null ? p[i] : p[0]); });
  }

  function tela(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.tela'), function (s) { s.classList.toggle('ativa', s.id === id); });
    estadoTela = id; if (RE && id !== 'fim') RE.stop();
    // a corrida de demonstração fica atrás da apresentação e do menu (1.14.0); na corrida e no fim, some
    var comDemo = id === 'entrada' || id === 'menu';
    document.body.classList.toggle('com-demo', comDemo); document.body.classList.toggle('demo-menu', id === 'menu');
    if (comDemo && !demo) try { iniciarDemo(); } catch (e) { demo = null; }
  }
  var estadoTela = 'entrada';

  if (window.SolverRecursos && !SolverRecursos.ligado('vruuum', true)) { tela('desligado'); traduzir(); return; }

  // ---------- entrada: apresentação ----------
  /* Atrás do logo roda uma corrida de demonstração (como no fliperama): dois pilotos sorteados correndo sozinhos,
     com cortes de câmera a cada 5 s (um, o outro, e às vezes direto para um looping). O primeiro toque na tela já
     liga a música; o botão entra no menu. */
  var demo = null, demoLaco = 0;   // demoLaco: the only loop of the demo
  function iniciarDemo() {
    var cv = $('demo'); if (!cv || demo || !PE || !M.novaCorrida) return;
    var noChao = VE.LISTA.filter(function (v) { return !VE.voa(v.id) && !v.urso; }).map(function (v) { return v.id; });
    function sorteia(l) { return l[Math.floor(Math.random() * l.length)]; }
    var ps = PE.sortear(7, []), configs = ps.slice(2).map(function (p) { var v = VE.achar(sorteia(noChao)); return { id: p.id, veic: v.id, cor: p.cor, mod: { vel: v.vel, curva: v.curva } }; });
    var jd = ps.slice(0, 2).map(function (p, k) { return { cor: p.cor || D.CORES[k], piloto: D.PILOTOS[k], veic: sorteia(noChao), foto: null, personagem: p.id, corpo: PE.corpoDe(p.id) || 'menino' }; });
    var e = M.novaCorrida('normal', (Date.now() % 100000) | 0, 2, configs);
    e.jogadores.forEach(function (j, k) { var v = VE.achar(jd[k].veic); j.mod = { vel: v.vel, curva: v.curva }; j.x = k ? 0.66 : -0.66; });
    D.preparar(e, jd, lingua, pref.visual);
    demo = { e: e, jogs: jd, cena: 0, tCena: 0, ultimo: performance.now(), faixas: [-0.66, 0.66], pensa: 0 };
    cancelAnimationFrame(demoLaco); demoLaco = requestAnimationFrame(passoDemo);
  }
  function pilotoDemo(e, j, k) {   // fica na faixa, foge de cone e lama, e às vezes troca de faixa (para ter curva e derrapagem)
    var i = Math.floor(j.z / window.VruuumPista.SEG), alvo = demo.faixas[k];
    var segs = e.pista.segs, ruim = function (fx) { for (var q = i + 2; q < i + 14 && q < segs.length; q++) for (var w = 0; w < segs[q].coisas.length; w++) { var co = segs[q].coisas[w]; if ((co.tipo === 'cone' || co.tipo === 'lama') && Math.abs(co.x - fx) < 0.35) return true; } return false; };
    if (ruim(alvo)) { var livres = [-0.66, 0, 0.66].filter(function (fx) { return !ruim(fx); }); if (livres.length) demo.faixas[k] = alvo = livres[0]; }
    var seg = segs[Math.min(segs.length - 1, i)];
    return { dir: Math.max(-1, Math.min(1, (alvo - j.x) * 4 + seg.curva * 0.25)), pular: Math.random() < 0.004 };
  }
  function passoDemo(agora) {
    if (!demo) return;
    if (estadoTela !== 'entrada' && estadoTela !== 'menu') { demo = null; return; }
    demoLaco = requestAnimationFrame(passoDemo);   // asked first: an error in one drawing never stops the demo
    // on a phone the race behind the menu stands still (the picture stays): it cost as much as racing. It moves on only until the scenery arrives, or the size changes
    if (TOQUE && estadoTela === 'menu') {
      var m3 = window.VruuumMundo3D, md = demo.e.pista.mundos[0], cena = [window.innerWidth, window.innerHeight, !!(m3 && m3.on), m3 && m3.on ? m3.ready(md) : !!(window.VruuumScenery && VruuumScenery.ready(md))].join();
      if (demo.parada !== cena) { demo.parada = cena; demo.faltam = 12; } if (demo.faltam-- <= 0) { demo.faltam = 0; demo.ultimo = agora; return; }
    }
    var cv = $('demo'), W2 = cv.clientWidth, H2 = cv.clientHeight, e = demo.e, dt = Math.min(0.05, Math.max(0, (agora - demo.ultimo) / 1000)); demo.ultimo = agora;
    if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; }
    var ent = e.jogadores.map(function (j, k) { return pilotoDemo(e, j, k); });
    M.atualizar(e, ent, dt); e.eventos.forEach(function (ev) { D.evento(ev, e); }); D.passo(dt, e, ent);
    demo.tCena += dt;
    e.jogadores.forEach(function (j) { if (e.fase === 'corrida' && j.turbo <= 0 && Math.random() < dt * 0.25) j.turbo = 2.5; });   // turbo de vez em quando: linhas de velocidade e fogo
    if (demo.tCena > 5 && e.fase === 'corrida') {   // corte de câmera
      demo.tCena = 0; demo.cena++;
      var l = e.pista.loops && e.pista.loops[demo.cena % e.pista.loops.length];
      e.jogadores.forEach(function (j) { j.turbo = 2.5; });
      if (demo.cena % 3 === 2 && l) e.jogadores.forEach(function (j, k) { j.z = (l.ini - 45 - k * 6) * window.VruuumPista.SEG; j.vel = e.pista.cfg.velMax; j.x = k ? 0.3 : -0.3; });
      if (e.jogadores[0].z > e.pista.zChegada - 30000) { demo = null; iniciarDemo(); return; }
    }
    D.desenhar(cv.getContext('2d'), W2, H2, e, { toque: false, jogadores: demo.jogs, margem: {}, so: demo.cena % 2, semPlacar: true });
  }
  // ?controle=ABCDEF: opened by the camera pointed at the QR code of the TV (1.44.0)
  var tvDoLink = (/[?&]controle=([A-Za-z]{6})\b/.exec(location.search) || [])[1] || null;
  if (tvDoLink) $('btEntrar').setAttribute('data-t', '🚗 Toque para virar o volante da TV!|🚗 Tap to become the TV wheel!|🚗 ¡Toca para ser el volante de la tele!');
  // o primeiro toque em qualquer lugar da apresentação já liga a música (o navegador só deixa tocar depois de um toque)
  $('entrada').addEventListener('pointerdown', function () { if (estadoTela === 'entrada' && !tvDoLink) { Som.iniciar(); Som.musica(true); } });
  function entrar() {
    if (estadoTela !== 'entrada') return;
    if (tvDoLink) { Som.iniciar(); ctlConectar(tvDoLink); return; }   // opened from the QR code of the TV: straight to the wheel
    Som.iniciar(); Som.tocar('whoosh'); Som.musica(true);
    $('entrada').classList.add('saindo');
    setTimeout(function () { $('entrada').classList.remove('saindo'); if (estadoTela !== 'entrada') return; etapa = etapaDoHistorico(); tela('menu'); montarMenu(); focarPrimeiro(); }, 380);
  }
  $('btEntrar').addEventListener('click', entrar);
  if (window.Trilha && Trilha.podeTocarJa && Trilha.podeTocarJa() && estadoTela === 'entrada') { Som.iniciar(); Som.musica(true); }   // aberto pelo Bolinho, já começa com música (dono, 20/Nov/2026); senão, no primeiro toque, como antes

  // ---------- menu e garagem ----------
  var montado = false, editando = 0, animPrevia = 0;
  // rotulo: texto, ou a lista [pt, en, es] (aí o traduzir() troca junto com o idioma)
  function botao(classe, rotulo, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = classe; if (Array.isArray(rotulo)) { b.setAttribute('data-aria', rotulo.join('|')); rotulo = tn(rotulo); } b.setAttribute('aria-label', rotulo); b.addEventListener('click', fn); return b; }
  /* fotinho de cada cenário (1.24.0): o próprio jogo desenha um instante da corrida naquele mundo, uma vez, quando o
     menu é montado; depois a corrida de demonstração do fundo volta a ser a dela */
  function fotosDosMundos() {   // 1.43.0: as fotinhos já vêm prontas numa folha só (scenery/cards.webp); sem ela, o jogo desenha
    var folha = new Image();
    folha.onload = function () { fotosNosCartoes(folha); };
    folha.onerror = function () { fotosNosCartoes(null); };
    folha.src = EDICAO.base + 'scenery/cards.webp';
  }
  function fotosNosCartoes(folha) {
    if (!M.novaCorrida || !D.desenhar) return;
    var jf = [{ cor: '#ff4fa3', piloto: '🐱', veic: 'classico', foto: null, personagem: null, corpo: 'menina' }];
    Array.prototype.forEach.call(document.querySelectorAll('.cartao-mundo'), function (b) {
      var m = b.getAttribute('data-mundo'), cv = b.querySelector('canvas'), c = cv.getContext('2d');
      if (!m) {   // 🎲 Surpresa: as cores de todos os mundos e um dado grande
        var g = c.createLinearGradient(0, 0, cv.width, cv.height); ['#ff4fa3', '#ffd166', '#2bf4ff', '#7b2cbf'].forEach(function (k, i) { g.addColorStop(i / 3, k); });
        c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); c.font = '110px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🎲', cv.width / 2, cv.height / 2 + 6);
        return;
      }
      if (folha) { var qual = window.VruuumPista.MUNDOS.indexOf(m); c.drawImage(folha, qual % 4 * 320, Math.floor(qual / 4) * 200, 320, 200, 0, 0, cv.width, cv.height); return; }
      try {
        var e = M.novaCorrida('crianca', 7, 1, [], [m]), j = e.jogadores[0];
        j.mod = { vel: 1, curva: 1 }; e.fase = 'corrida'; e.t = 5; j.z = 70 * window.VruuumPista.SEG; j.vel = e.pista.cfg.velMax * 0.8;
        D.preparar(e, jf, lingua, 'colorido');
        D.desenhar(c, cv.width, cv.height, e, { toque: false, jogadores: jf, margem: {}, semPlacar: true });
      } catch (err) { /* sem foto: fica só o nome */ }
    });
    if (demo && !folha) D.preparar(demo.e, demo.jogs, lingua, pref.visual);
  }
  // a fileira de cenários dá uma tremidinha para mostrar que tem mais para o lado (quando cabe tudo, não treme)
  // setas da fileira de cenários: aparecem só quando há mais para aquele lado; tocando, anda uma tela
  function setasCenarios() {
    var t = $('mundosEsc'); if (!t) return;
    var tem = t.scrollWidth > t.clientWidth + 4;
    $('mundosDir').hidden = !tem || t.scrollLeft + t.clientWidth >= t.scrollWidth - 8;
    $('mundosEsq').hidden = !tem || t.scrollLeft <= 8;
  }
  $('mundosDir').addEventListener('click', function () { var t = $('mundosEsc'); t.scrollBy({ left: t.clientWidth * 0.75, behavior: 'smooth' }); Som.tocar('clique'); });
  $('mundosEsq').addEventListener('click', function () { var t = $('mundosEsc'); t.scrollBy({ left: -t.clientWidth * 0.75, behavior: 'smooth' }); Som.tocar('clique'); });
  $('mundosEsc').addEventListener('scroll', setasCenarios, { passive: true });
  window.addEventListener('resize', setasCenarios);
  function tremerCenarios() {
    setasCenarios();
    var t = $('mundosEsc'); if (!t || t.scrollWidth <= t.clientWidth + 4) return;
    t.classList.remove('treme'); void t.offsetWidth; t.classList.add('treme');
  }
  // ---------- etapas do menu (1.30.0, dono 20/Nov/2026) ----------
  /* Em vez de uma coluna comprida com o Correr lá no fim, as escolhas vêm em etapas curtas, cada uma cabendo na tela do
     celular em pé: 1 Quem corre (jogadores, nível, rivais, duelo e TV) · 2 Cenários · 3 Veículo · 4 Música e mais ·
     5 Piloto (só quando o personagem aparece no veículo; 1.34.0). O 🏁 Correr! fica sempre embaixo e corre com as escolhas de agora (as de padrão ou as da última vez).
     O Voltar do celular volta uma etapa: cada avanço (feito com toque ou tecla) põe uma entrada no histórico, com a
     etapa e o caminho até ela; voltar pelos botões anda para trás no próprio histórico, para os dois ficarem iguais.
     A etapa de agora é sempre a da entrada do histórico em que o menu está (fora das nossas entradas: a 1). */
  /* 1.34.0 (dono, 21/Nov/2026): o Piloto é a última etapa, e só aparece quando o personagem aparece no veículo
     (no Ovo, no Ursão, na Bruxinha e no trenó do Papai Noel não tem por que escolher: são 4 etapas). */
  var ETAPAS = [['Quem corre', "Who's racing", 'Quién corre'], ['Cenários', 'Worlds', 'Escenarios'], ['Veículo', 'Ride', 'Vehículo'], ['Música e mais', 'Music & more', 'Música y más'], ['Piloto', 'Driver', 'Piloto']];
  var ETAPA_PILOTO = 4, etapa = 0;
  function temPiloto() { for (var k = 0; k < pref.jogadores; k++) { var v = VE.achar(pref.carros[k].veic); if (!v || !v.semPiloto) return true; } return false; }
  function nEtapas() { return temPiloto() ? ETAPAS.length : ETAPAS.length - 1; }
  function etapaDoHistorico() { var s = history.state; return s && typeof s.vruuumEtapa === 'number' && s.vruuumEtapa < nEtapas() ? s.vruuumEtapa : 0; }
  function pintarEtapa() {
    $('etapaNum').textContent = t('Etapa ', 'Step ', 'Paso ') + (etapa + 1) + t(' de ', ' of ', ' de ') + nEtapas() + ' ·';
    $('etapaNome').textContent = tn(ETAPAS[etapa]);
    Array.prototype.forEach.call(document.querySelectorAll('[data-ir-etapa]'), function (b) {
      var k = +b.getAttribute('data-ir-etapa');
      b.setAttribute('aria-label', t('Etapa ', 'Step ', 'Paso ') + (k + 1) + ': ' + tn(ETAPAS[k]));
    });
  }
  // o escolhido (veículo, piloto) no meio da fileira de arrastar
  function centrarEscolhido(sel, fileira, suave) {
    var b = document.querySelector(sel), c = $(fileira); if (!b || !c || b.offsetParent === null) return;
    var rb = b.getBoundingClientRect(), rc = c.getBoundingClientRect();
    if (c.scrollWidth <= c.clientWidth) return;
    var x = c.scrollLeft + (rb.left + rb.width / 2) - (rc.left + rc.width / 2);
    if (suave && c.scrollTo) c.scrollTo({ left: x, behavior: 'smooth' }); else c.scrollLeft = x;
  }
  // 1.35.0 (dono): o veículo escolhido fica grande em cima; a escolha é pelo carrossel (arrastar e soltar escolhe o do
  // meio; tocar ou ◀ ▶ escolhe e traz para o meio)
  var mexeuVeic = 0;
  function escolherVeic(id, som) {
    pref.carros[editando].veic = id; salvar(); Som.tocar(som || 'buzina', editando); marcar();
    if (som !== 'clique') { mexeuVeic = 0; centrarEscolhido('.cartao-veic[aria-pressed="true"]', 'veiculos', true); }
  }
  function vizinhoVeic(d) {
    var l = document.querySelectorAll('#veiculos .cartao-veic'), i = 0;
    for (var k = 0; k < l.length; k++) if (l[k].getAttribute('data-veic') === pref.carros[editando].veic) i = k;
    escolherVeic(l[(i + d + l.length) % l.length].getAttribute('data-veic'));
  }
  function carrosselVeic() {
    var c = $('veiculos'), espera = null;
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { c.addEventListener(ev, function () { mexeuVeic = Date.now(); }, { passive: true }); });
    c.addEventListener('scroll', function () {
      clearTimeout(espera);
      espera = setTimeout(function () {
        if (!mexeuVeic || Date.now() - mexeuVeic > 4000) return;   // só quando a pessoa arrastou (não ao centralizar sozinho)
        var rc = c.getBoundingClientRect(), meio = rc.left + rc.width / 2, melhor = null, dm = 1e9;
        Array.prototype.forEach.call(c.querySelectorAll('.cartao-veic'), function (b) {
          var r = b.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - meio); if (d < dm) { dm = d; melhor = b; }
        });
        if (melhor && melhor.getAttribute('data-veic') !== pref.carros[editando].veic) escolherVeic(melhor.getAttribute('data-veic'), 'clique');
      }, 180);
    }, { passive: true });
    $('veicAnt').addEventListener('click', function () { vizinhoVeic(-1); });
    $('veicProx').addEventListener('click', function () { vizinhoVeic(1); });
  }
  // mostra ou esconde a etapa do Piloto (bolinha, "de 4/5", botão Próximo) conforme o veículo escolhido
  function ajustarEtapas() {
    var n = nEtapas();
    Array.prototype.forEach.call(document.querySelectorAll('[data-ir-etapa]'), function (b) { b.parentNode.hidden = +b.getAttribute('data-ir-etapa') >= n; });
    var ult = etapa >= n - 1;
    $('btProximo').hidden = $('btProximo').disabled = ult;
    $('menuBaixo').classList.toggle('sem-proximo', ult);
    pintarEtapa();
  }
  function mostrarEtapa(n) {
    etapa = Math.max(0, Math.min(nEtapas() - 1, n | 0));
    $('menu').setAttribute('data-etapa', String(etapa));
    Array.prototype.forEach.call(document.querySelectorAll('.etapa'), function (el) { el.hidden = (' ' + el.getAttribute('data-etapas') + ' ').indexOf(' ' + etapa + ' ') < 0; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ir-etapa]'), function (b) {
      var k = +b.getAttribute('data-ir-etapa');
      if (k === etapa) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('feita', k < etapa);
    });
    var pri = etapa === 0;
    $('btVoltarEtapa').hidden = $('btVoltarEtapa').disabled = pri;
    $('menuBaixo').classList.toggle('sem-voltar', pri);
    ajustarEtapas();
    $('etapas').scrollTop = 0;
    if (etapa === 1) setTimeout(tremerCenarios, 400);
    if (etapa === 2) centrarEscolhido('.cartao-veic[aria-pressed="true"]', 'veiculos');
    if (etapa === ETAPA_PILOTO) centrarEscolhido('#bichos [aria-pressed="true"]', 'bichos');
    var f = document.activeElement;   // o botão com o foco sumiu (Voltar na 1ª, Próximo na última): o foco vai para o Correr
    if (estadoTela === 'menu' && f && f !== document.body && (f.disabled || f.offsetParent === null)) try { $('btCorrer').focus(); } catch (e) { /* ok */ }
  }
  function irEtapa(n) {   // a pessoa pediu (toque ou tecla)
    if (n === etapa || n < 0 || n >= nEtapas()) return;
    var s = history.state, pilha = s && Array.isArray(s.vruuumPilha) ? s.vruuumPilha : [0];
    try {
      if (n > etapa) history.pushState({ vruuumEtapa: n, vruuumPilha: pilha.concat(n) }, '');
      else {
        var i = pilha.length > 1 ? pilha.lastIndexOf(n, pilha.length - 2) : -1;
        if (i >= 0) history.go(i - (pilha.length - 1));   // essa etapa está no histórico: volta até ela
        else history.replaceState({ vruuumEtapa: n, vruuumPilha: pilha.slice(0, -1).concat(n) }, '');
      }
    } catch (e) { /* sem histórico: só troca a etapa */ }
    Som.tocar('clique'); mostrarEtapa(n);
  }
  window.addEventListener('popstate', function () { if (estadoTela === 'menu' && montado) mostrarEtapa(etapaDoHistorico()); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-ir-etapa]'), function (b) { b.addEventListener('click', function () { irEtapa(+b.getAttribute('data-ir-etapa')); }); });
  $('btProximo').addEventListener('click', function () { irEtapa(etapa + 1); });
  $('btVoltarEtapa').addEventListener('click', function () { irEtapa(etapa - 1); });

  function montarMenu() {
    if (!montado) {
      montado = true;
      // todos os veículos à mostra, por grupo, cada um com miniatura e nome
      var caixa = $('veiculos');
      VE.GRUPOS.forEach(function (gr) {
        var g = document.createElement('div'); g.className = 'grupo-veic';
        var h3 = document.createElement('h3'); h3.setAttribute('data-t', gr.nome.join('|')); g.appendChild(h3);
        var lista = document.createElement('div'); lista.className = 'cartoes'; g.appendChild(lista);
        VE.LISTA.filter(function (v) { return v.grupo === gr.id; }).forEach(function (v) {
          var b = botao('cartao-veic' + (v.grupo === 'ar' ? ' ar' : ''), v.nome, function () { escolherVeic(v.id); });
          b.setAttribute('data-veic', v.id);
          var cv = document.createElement('canvas'); cv.width = 192; cv.height = 128; b.appendChild(cv);
          var sp = document.createElement('span'); sp.setAttribute('data-t', v.nome.join('|')); b.appendChild(sp);
          lista.appendChild(b);
        });
        caixa.appendChild(g);
      });
      carrosselVeic();
      D.CORES.forEach(function (cor, k) {
        var b = botao('cor', ['Cor ' + (k + 1), 'Color ' + (k + 1), 'Color ' + (k + 1)], function () { pref.carros[editando].cor = k; salvar(); Som.tocar('clique'); marcar(); });
        b.style.background = cor; b.setAttribute('data-cor', k); $('cores').appendChild(b);
      });
      D.PILOTOS.forEach(function (emo, k) {
        var b = botao('bicho', emo, function () { pref.carros[editando].piloto = k; pref.carros[editando].foto = false; pref.carros[editando].personagem = null; pref.carros[editando].amigo = null; salvar(); Som.tocar('buzina', editando); marcar(); });
        b.textContent = emo; b.setAttribute('data-piloto', k); $('bichos').appendChild(b);
      });
      if (SE) {
        // a própria foto (aparece depois de tirar) e o botão de tirar/trocar a selfie
        var bf = botao('bicho foto', ['Minha foto', 'My photo', 'Mi foto'], function () { pref.carros[editando].foto = true; pref.carros[editando].personagem = null; pref.carros[editando].amigo = null; salvar(); Som.tocar('buzina', editando); marcar(); });
        bf.id = 'btFoto'; var cvf = document.createElement('canvas'); cvf.width = cvf.height = 76; bf.appendChild(cvf); $('bichos').appendChild(bf);
        var bc = botao('bicho camera', ['Tirar selfie', 'Take a selfie', 'Hacerte un selfie'], abrirSelfie); bc.textContent = '📸'; $('bichos').appendChild(bc);
      }
      if (PE) PE.LISTA.forEach(function (p) {   // personagens de domínio público como piloto
        var b = botao('bicho pers', p.nome, function () { var cc = pref.carros[editando]; cc.personagem = p.id; cc.foto = false; cc.amigo = null; if (PE.corpoDe(p.id)) cc.corpo = PE.corpoDe(p.id); salvar(); Som.tocar('buzina', editando); marcar(); });
        b.setAttribute('data-personagem', p.id); b.title = tn(p.nome);
        var cv = document.createElement('canvas'); cv.width = cv.height = 80; p.frente(cv.getContext('2d'), 40, 46, 26); b.appendChild(cv);
        $('bichos').appendChild(b);
      });
      // 1.37.0 (dono): amigos dos outros jogos (Meu Pequeno Amiguinho, Purpurina...) como piloto, com o rosto deles
      if (AM) AM.iniciar($('amigos'), { escolher: function (id) { var cc = pref.carros[editando]; cc.amigo = id; cc.foto = false; cc.personagem = null; salvar(); Som.tocar('buzina', editando); marcar(); }, mudou: function () { if (montado) marcar(); } });
      // cenários (1.24.0, dono): fileira de fotinhos com o nome embaixo, para arrastar com o dedo; a ordem é sorteada
      // cada vez que o jogo abre (🎲 Surpresa sempre no começo). Toque para escolher (até 4, na ordem do toque).
      var ordemM = window.VruuumPista.MUNDOS.slice();
      for (var q = ordemM.length - 1; q > 0; q--) { var r = Math.floor(Math.random() * (q + 1)), tq = ordemM[q]; ordemM[q] = ordemM[r]; ordemM[r] = tq; }
      [''].concat(ordemM).forEach(function (m) {
        var tm = m && D.TEMAS[m], b = botao('cartao-mundo', m ? tm.nome : ['Surpresa', 'Surprise', 'Sorpresa'], function () {
          if (!m) pref.mundos = [];
          else if (pref.mundos.indexOf(m) >= 0) pref.mundos.splice(pref.mundos.indexOf(m), 1);
          else { pref.mundos.push(m); if (pref.mundos.length > 4) pref.mundos.shift(); }
          salvar(); Som.tocar('clique'); marcar();
        });
        b.setAttribute('data-mundo', m);
        var cv = document.createElement('canvas'); cv.width = 320; cv.height = 200; b.appendChild(cv);
        var ord = document.createElement('b'); ord.className = 'ordem'; b.appendChild(ord);
        var leg = document.createElement('span'); leg.setAttribute('data-t', m ? tm.nome.map(function (n) { return tm.emoji + ' ' + n; }).join('|') : '🎲 Surpresa|🎲 Surprise|🎲 Sorpresa'); b.appendChild(leg);
        $('mundosEsc').appendChild(b);
      });
      fotosDosMundos();
      Array.prototype.forEach.call(document.querySelectorAll('[data-aba]'), function (b) {
        b.addEventListener('click', function () { editando = +b.getAttribute('data-aba'); Som.tocar('clique'); marcar(); if (etapa === 2) centrarEscolhido('.cartao-veic[aria-pressed="true"]', 'veiculos'); });
      });
      if ($('tirarJ2')) $('tirarJ2').addEventListener('click', function () { editando = 0; Som.tocar('clique'); escolher(1, modo.onde); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-corpo]'), function (b) {
        b.addEventListener('click', function () { pref.carros[editando].corpo = b.getAttribute('data-corpo'); salvar(); Som.tocar('clique'); marcar(); });
      });
      traduzir();
    }
    marcar();
    mostrarEtapa(etapa);
    animarPrevia();
  }
  // a prévia fica sempre animada enquanto o menu está aberto (hélice, rotor, fogo, estrada andando)
  function animarPrevia() {
    if (animPrevia) return;
    var antes = 0, passo = function (agora) {
      if (estadoTela !== 'menu') { animPrevia = 0; return; }
      animPrevia = requestAnimationFrame(passo);   // asked first: an error in one drawing never stops the menu
      if (agora - antes < 30) return; antes = agora; pintarCartoes();
      var c = pref.carros[editando];
      if ($('previa').offsetParent !== null) D.previa($('previa'), D.CORES[c.cor], D.PILOTOS[c.piloto], c.veic, fotoDe(editando), c.personagem, c.corpo, GA ? c.kit : undefined);
    };
    animPrevia = requestAnimationFrame(passo);
  }
  // ---------- selfie: tirar, achar o rosto (sem internet), ajustar o círculo, recortar ----------
  var ed = { img: null, url: null, esc: 1, roda: null, arrasta: null };
  function abrirSelfie() {
    $('selfie').hidden = false; $('selfieEditor').hidden = true; $('selfieAviso').textContent = '';
    $('selfieApagar').hidden = !SE.tem(editando);
    SE.prepararDetector();   // já vai carregando o reconhecedor de rosto (só na primeira vez precisa de internet)
    try { $('selfieCamera').parentNode.querySelector('input').focus(); } catch (e) { /* ok */ }
  }
  function fecharSelfie() {
    $('selfie').hidden = true;
    if (ed.url) { URL.revokeObjectURL(ed.url); ed.url = null; }
    ed.img = null; $('selfieCamera').value = ''; $('selfieGaleria').value = '';
    marcar();
  }
  function desenharEditor() {
    var cv = $('selfieTela'), c = cv.getContext('2d'), r = ed.roda, k = ed.esc;
    if (!ed.img || !r) return;
    c.drawImage(ed.img, 0, 0, cv.width, cv.height);
    c.fillStyle = 'rgba(11,10,31,.62)'; c.beginPath(); c.rect(0, 0, cv.width, cv.height); c.arc(r.x * k, r.y * k, r.r * k, 0, Math.PI * 2, true); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 3; if (c.setLineDash) c.setLineDash([10, 7]);
    c.beginPath(); c.arc(r.x * k, r.y * k, r.r * k, 0, Math.PI * 2); c.stroke(); if (c.setLineDash) c.setLineDash([]);
  }
  function abrirFoto(arquivo) {
    if (!arquivo) return;
    if (ed.url) URL.revokeObjectURL(ed.url);
    ed.url = URL.createObjectURL(arquivo);
    var img = new Image();
    img.onload = function () {
      ed.img = img;
      var cv = $('selfieTela'), deitado = window.innerWidth > window.innerHeight;
      var maxW = Math.min(window.innerWidth - 60, deitado ? 520 : 480), maxH = window.innerHeight * (deitado ? 0.62 : 0.5);
      ed.esc = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
      cv.width = Math.round(img.naturalWidth * ed.esc); cv.height = Math.round(img.naturalHeight * ed.esc);
      var menor = Math.min(img.naturalWidth, img.naturalHeight);
      ed.roda = { x: img.naturalWidth / 2, y: img.naturalHeight * 0.42, r: menor * 0.3 };
      $('selfieTam').value = 30; $('selfieEditor').hidden = false;
      $('selfieAviso').textContent = t('🔎 Procurando o rosto…', '🔎 Looking for the face…', '🔎 Buscando la cara…');
      desenharEditor();
      SE.acharRosto(img).then(function (achou) {
        if (ed.img !== img) return;
        if (achou) { ed.roda = achou; $('selfieTam').value = Math.round(achou.r / menor * 100); $('selfieAviso').textContent = t('✅ Achei o rosto! Se precisar, arraste o círculo ou mude o tamanho.', '✅ Found the face! Drag the circle or change its size if needed.', '✅ ¡He encontrado la cara! Si hace falta, arrastra el círculo o cambia el tamaño.'); }
        else $('selfieAviso').textContent = t('🙂 Não achei o rosto sozinho. Arraste o círculo até ele.', "🙂 I couldn't find the face on my own. Drag the circle onto it.", '🙂 No he encontrado la cara. Arrastra el círculo hasta ella.');
        desenharEditor();
      });
    };
    img.src = ed.url;
  }
  if (SE) {
    $('selfieCamera').addEventListener('change', function (e) { abrirFoto(e.target.files && e.target.files[0]); });
    $('selfieGaleria').addEventListener('change', function (e) { abrirFoto(e.target.files && e.target.files[0]); });
    $('selfieTam').addEventListener('input', function () { if (!ed.img) return; ed.roda.r = +$('selfieTam').value / 100 * Math.min(ed.img.naturalWidth, ed.img.naturalHeight); desenharEditor(); });
    var telaSelfie = $('selfieTela');
    var ponto = function (e) { var b = telaSelfie.getBoundingClientRect(); return { x: (e.clientX - b.left) * telaSelfie.width / b.width / ed.esc, y: (e.clientY - b.top) * telaSelfie.height / b.height / ed.esc }; };
    telaSelfie.addEventListener('pointerdown', function (e) { if (!ed.img) return; e.preventDefault(); try { telaSelfie.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } var p = ponto(e); ed.arrasta = { dx: ed.roda.x - p.x, dy: ed.roda.y - p.y }; });
    telaSelfie.addEventListener('pointermove', function (e) {
      if (!ed.arrasta) return; e.preventDefault();
      var p = ponto(e), W = ed.img.naturalWidth, H = ed.img.naturalHeight;
      ed.roda.x = Math.max(0, Math.min(W, p.x + ed.arrasta.dx)); ed.roda.y = Math.max(0, Math.min(H, p.y + ed.arrasta.dy)); desenharEditor();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { telaSelfie.addEventListener(n, function () { ed.arrasta = null; }); });
    $('selfieUsar').addEventListener('click', function () {
      if (!ed.img) return;
      if (SE.salvar(editando, SE.recortar(ed.img, ed.roda))) { pref.carros[editando].foto = true; salvar(); Som.tocar('chegou'); fecharSelfie(); }
      else $('selfieAviso').textContent = t('Não deu para guardar a foto neste aparelho.', "Couldn't save the photo on this device.", 'No se ha podido guardar la foto en este aparato.');
    });
    $('selfieApagar').addEventListener('click', function () { SE.apagar(editando); pref.carros[editando].foto = false; salvar(); fecharSelfie(); });
    $('selfieFechar').addEventListener('click', fecharSelfie);
  }

  function nomePiloto(k) {
    var c = pref.carros[k], p = c.personagem && PE ? PE.achar(c.personagem) : null;
    if (c.amigo && AM && AM.existe(c.amigo)) return AM.nome(c.amigo) || '🧸';
    return p ? tn(p.nome) : (c.foto && fotoDe(k) ? '📸' : D.PILOTOS[c.piloto]);
  }
  // little pictures of the vehicles: up to 3 per turn, the ones next to the chosen one first, and only when what they show has changed
  var pintados = [], olhar = null;
  function pintarCartoes() {
    var c = pref.carros[editando], f = fotoDe(editando), o = [c.cor, c.piloto, c.personagem, c.corpo, !!(f && f.img && f.img.complete)].join('|');
    if (!olhar || olhar.o !== o || olhar.f !== f) olhar = { o: o, f: f };
    var l = document.querySelectorAll('[data-veic]'), meio = 0, falta = [];
    Array.prototype.forEach.call(l, function (b, k) { if (b.getAttribute('data-veic') === c.veic) meio = k; if (pintados[k] !== olhar) falta.push(k); });
    falta.sort(function (a, b) { return Math.abs(a - meio) - Math.abs(b - meio); }).slice(0, 3).forEach(function (k) {
      pintados[k] = olhar; D.miniatura(l[k].querySelector('canvas'), D.CORES[c.cor], D.PILOTOS[c.piloto], l[k].getAttribute('data-veic'), f, c.personagem, c.corpo);
    });
  }
  function barra(v) { return Math.max(25, Math.min(100, 30 + (v - 0.92) / 0.2 * 70)) + '%'; }
  // how many race and where (docs/specs/vruuum-quantos-e-onde.md): here, on the TV (this device is the screen or a controller) or each on their own phone
  var modo = { quantos: 1, onde: 'aqui', telona: !TOQUE };
  function escolher(quantos, onde, telona) {
    modo.quantos = quantos; modo.onde = onde; if (telona !== undefined) modo.telona = telona;
    pref.jogadores = quantos === 2 && onde === 'tv' && modo.telona ? 2 : 1;   // only the TV splits the screen
    if (onde !== 'cel') dueloSair();
    if (onde === 'tv' && modo.telona) tvAbrir(); else tvFechar();
    salvar(); marcar();
  }
  // Race was tapped but something is missing: back to the first step, with the message in sight
  function falta(id, txt) { if (estadoTela !== 'menu') irMenu(); irEtapa(0); $(id).textContent = txt; setTimeout(function () { $(id).scrollIntoView({ block: 'nearest' }); }, 200); }   // after the browser has gone back in the history
  function marcar() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-jogadores]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-jogadores') === modo.quantos)); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-onde]'), function (b) { b.hidden = +b.getAttribute('data-para') !== modo.quantos; b.setAttribute('aria-pressed', String(b.getAttribute('data-onde') === modo.onde)); });
    $('duelo').hidden = modo.onde !== 'cel'; $('naTv').hidden = modo.onde !== 'tv'; $('tvControles').hidden = !modo.telona; $('serControle').hidden = modo.telona;
    $('btTvControles').setAttribute('aria-pressed', String(modo.telona)); $('btSerControle').setAttribute('aria-pressed', String(!modo.telona));
    Array.prototype.forEach.call(document.querySelectorAll('[data-nivel]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-nivel') === pref.nivel)); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-rivais]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-rivais') === (pref.rivais === 'fantasma' && modo.quantos === 2 ? 'com' : pref.rivais))); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-controle]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-controle') === pref.controle)); });
    $('dicaMaos').hidden = pref.controle !== 'maos';
    Array.prototype.forEach.call(document.querySelectorAll('[data-visual]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-visual') === pref.visual)); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-mundo]'), function (b) {
      var m = b.getAttribute('data-mundo'), k = m ? pref.mundos.indexOf(m) : -1, o = b.querySelector('.ordem');
      b.setAttribute('aria-pressed', String(m === '' ? !pref.mundos.length : k >= 0));
      if (o) o.textContent = k >= 0 && pref.mundos.length > 1 ? String(k + 1) : '';   // a ordem dos escolhidos na corrida
    });
    if (editando >= pref.jogadores) editando = 0;
    if (FA) { var bg = document.querySelector('[data-rivais="fantasma"]'); bg.hidden = modo.quantos === 2; }   // the ghost is for who races alone
    if (GA) GA.show(pref.carros[editando], function () { salvar(); Som.tocar('clique'); marcar(); });
    var c = pref.carros[editando], v = VE.achar(c.veic);
    if (AM) { pref.carros.forEach(function (cc) { if (cc.amigo && !AM.existe(cc.amigo)) { cc.amigo = null; salvar(); } }); AM.marcar(c.amigo); }   // o amigo foi apagado no outro jogo
    $('abas').hidden = pref.jogadores < 2;
    Array.prototype.forEach.call(document.querySelectorAll('[data-aba]'), function (b) {
      var k = +b.getAttribute('data-aba'); b.setAttribute('aria-selected', String(k === editando));
      b.textContent = nomePiloto(k) + ' · ' + t('Jogador ', 'Player ', 'Jugador ') + (k + 1);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-veic]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-veic') === c.veic));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-cor]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-cor') === c.cor)); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-corpo]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-corpo') === c.corpo)); });
    $('btCorrer').textContent = pref.jogadores === 2 ? t('🏁 Correr! · 2 jogadores', '🏁 Race! · 2 players', '🏁 ¡A correr! · 2 jugadores') : t('🏁 Correr!', '🏁 Race!', '🏁 ¡A correr!');
    Array.prototype.forEach.call(document.querySelectorAll('[data-piloto]'), function (b) { b.setAttribute('aria-pressed', String(!c.foto && !c.personagem && !c.amigo && +b.getAttribute('data-piloto') === c.piloto)); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-personagem]'), function (b) { b.setAttribute('aria-pressed', String(c.personagem === b.getAttribute('data-personagem'))); });
    var bf = $('btFoto'), fot = SE && SE.carregar(editando);
    if (bf) {
      bf.hidden = !fot; bf.setAttribute('aria-pressed', String(!!c.foto && !!fot));
      if (fot) { var desenhaFoto = function () { var x = bf.querySelector('canvas').getContext('2d'); x.clearRect(0, 0, 76, 76); x.save(); x.beginPath(); x.arc(38, 38, 37, 0, Math.PI * 2); x.clip(); x.drawImage(fot.img, 0, 0, 76, 76); x.restore(); }; if (fot.img.complete) desenhaFoto(); else fot.img.onload = function () { desenhaFoto(); marcar(); }; }
    }
    if (c.foto && !fot) c.foto = false;
    $('nomeVeic').textContent = (pref.jogadores === 2 || ((c.personagem || (c.amigo && AM && AM.existe(c.amigo))) && !v.semPiloto) ? nomePiloto(editando) + ' · ' : '') + tn(v.nome) + (v.bruxa ? t(' · voa e desce 🧹', ' · flies and lands 🧹', ' · vuela y baja 🧹') : VE.voa(v.id) ? t(' · voa no céu ✈️', ' · flies in the sky ✈️', ' · vuela por el cielo ✈️') : '');
    $('barraVel').style.width = barra(v.vel); $('barraCurva').style.width = barra(v.curva);
    var dica = $('dicaTecla'); dica.hidden = TOQUE || pref.jogadores < 2;
    dica.textContent = editando ? t('Teclado: setas e ⬆', 'Keyboard: arrows and ⬆', 'Teclado: flechas y ⬆') : t('Teclado: A, D e W', 'Keyboard: A, D and W', 'Teclado: A, D y W');
    $('recordeMenu').textContent = D.milhar(ler('vruuum.recordePts.' + pref.nivel, 0));
    if (montado) ajustarEtapas();
  }
  function opcao(atributo, fn) {
    Array.prototype.forEach.call(document.querySelectorAll('[' + atributo + ']'), function (b) {
      b.addEventListener('click', function () { fn(b.getAttribute(atributo)); salvar(); Som.tocar('clique'); marcar(); });
    });
  }
  opcao('data-jogadores', function (v) { if (+v !== modo.quantos) escolher(+v, modo.onde === 'tv' ? 'tv' : +v === 1 ? 'aqui' : TOQUE ? 'cel' : 'tv'); });
  opcao('data-onde', function (v) { escolher(modo.quantos, v); });
  opcao('data-nivel', function (v) { pref.nivel = v; });
  opcao('data-controle', function (v) { pref.controle = v; });
  opcao('data-rivais', function (v) { pref.rivais = v; });
  opcao('data-visual', function (v) { pref.visual = v; D.definirEstilo(v); });
  $('btSom').addEventListener('click', function () { Som.iniciar(); var lig = Som.alternar(); $('btSom').textContent = $('btSomJogo').textContent = lig ? '🔊' : '🔇'; });
  function ajuda(abrir) { $('ajuda').hidden = !abrir; $('btAjuda').setAttribute('aria-expanded', String(abrir)); }
  $('btAjuda').addEventListener('click', function () { ajuda($('ajuda').hidden); });
  $('ajuda').addEventListener('click', function () { ajuda(false); });   // a ajuda fica por cima da etapa: um toque fecha
  $('btCorrer').addEventListener('click', function () { iniciarCorrida(); });

  // setas andam entre os botões visíveis (controle da TV e teclado)
  function botoesVisiveis() {
    var raiz = EX && EX.screen.open() ? EX.screen.box : estadoTela === 'jogo' ? $('pausa') : $(estadoTela);
    if (!raiz) return [];
    return Array.prototype.filter.call(raiz.querySelectorAll('button, a[href]'), function (b) { return b.offsetParent !== null && !b.disabled; });
  }
  function focarPrimeiro() { var l = botoesVisiveis(), alvo = estadoTela === 'menu' ? $('btCorrer') : l[0]; if (alvo) try { alvo.focus({ preventScroll: !!EX && estadoTela === 'fim' }); } catch (e) { alvo.focus(); } }
  function moverFoco(d) {
    var l = botoesVisiveis(); if (!l.length) return;
    var i = l.indexOf(document.activeElement), n = i < 0 ? 0 : (i + d + l.length) % l.length;
    l[n].focus(); if (l[n].scrollIntoView) l[n].scrollIntoView({ block: 'nearest' });
  }

  // ---------- corrida ----------
  var cv = $('tela'), ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
  var estado = null, jogs = [], rodando = false, pausado = false, ultimo = 0, trava = null, laco = 0;   // laco: the only loop of the race
  function redimensionar() {
    dpr = Math.min(window.devicePixelRatio || 1, TV ? 1 : 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', function () { if (rodando) redimensionar(); });
  cv.addEventListener('contextrestored', function () { redimensionar(); pintados = []; });   // the phone had taken the drawings back: right size again, and new little pictures

  function iniciarCorrida(dl) {   // dl: a largada que veio de quem criou o duelo (só para quem entrou)
    if (modo.onde === 'cel' && !duelo) { falta('dueloStatus', t('Toque em Criar duelo ou digite o código de quem criou.', 'Tap Create duel or type the code of whoever created it.', 'Pulsa Crear duelo o escribe el código de quien lo creó.')); return; }
    if (modo.onde === 'tv' && !modo.telona) { falta('controleStatus', t('Digite o código que aparece na TV e toque em Conectar.', 'Type the code shown on the TV and tap Connect.', 'Escribe el código que sale en la tele y pulsa Conectar.')); return; }
    if (duelo && !dl) {   // no duelo, só quem criou dá a largada
      if (!duelo.host) { falta('dueloStatus', t('Espere ', 'Wait for ', 'Espera a ') + (duelo.outro ? duelo.outro.nome : '') + t(' tocar em Correr.', ' to tap Race.', ' a que pulse A correr.')); return; }
      if (!duelo.outro) { falta('dueloStatus', t('Espere alguém entrar no duelo (código ', 'Wait for someone to join the duel (code ', 'Espera a que alguien entre en el duelo (código ') + duelo.cod + ').'); return; }
    }
    if (duelo) pref.jogadores = 1;   // no duelo cada um joga no seu aparelho
    Som.iniciar();
    if (TOQUE && pref.jogadores === 1 && pref.controle !== 'maos') ligarMovimento();   // com as mãos na câmera, o celular fica parado (sem inclinar)
    mov.zerar(); mov.calibrar();
    jogs = pref.carros.slice(0, pref.jogadores).map(function (c) { return { cor: D.CORES[c.cor], piloto: D.PILOTOS[c.piloto], veic: c.veic, foto: fotoDe(pref.carros.indexOf(c)), personagem: c.personagem || null, corpo: c.corpo || 'menina', kit: GA ? c.kit : undefined }; });
    var sozinho = !!FA && pref.jogadores === 1 && !duelo, contra = sozinho && pref.rivais === 'fantasma', eco = contra ? FA.load(pref.nivel, pref.mundos) : null;   // 2.0: racing against my own best race
    // rivais: personagens sorteados (fora os escolhidos), no chão ou no céu como o jogador 1
    var configs = [];
    if (dl) configs = dl.riv.map(function (r) { return { id: r.id, veic: r.veic, cor: r.cor, mod: { vel: r.vel, curva: r.curva } }; });   // os rivais de quem criou
    else if (EX && pref.rivais === 'copa' && !duelo && taca && !taca.over && taca.quantos === pref.jogadores) configs = taca.rivals;   // the same rivals in the 3 races
    else if (pref.rivais !== 'sem' && !contra && PE) {
      var voa1 = VE.voa(jogs[0].veic), opcoes = VE.LISTA.filter(function (v) { return (jogs[0] && VE.achar(jogs[0].veic) && VE.achar(jogs[0].veic).bruxa ? true : VE.voa(v.id) === voa1) && !v.urso; });   // a bruxa corre contra carros e voadores (ela sobe e desce)   // o Ursão gigante não é rival (taparia a tela)
      // 1.13.0: ninguém repetido — nem o personagem, nem o veículo de quem joga (escolheu a galinha, não corre contra galinha)
      var livres = opcoes.filter(function (v) { return jogs.every(function (j) { return j.veic !== v.id; }); });
      for (var q = livres.length - 1; q > 0; q--) { var w = Math.floor(Math.random() * (q + 1)), tq = livres[q]; livres[q] = livres[w]; livres[w] = tq; }
      // 1.36.0 (dono): a Bruxinha do computador (solta raio de vez em quando) aparece em mais ou menos metade das corridas
      var nRiv = pref.jogadores === 1 ? 5 : 3;
      for (q = 0; q < livres.length; q++) if (livres[q].bruxa) { var vb = livres.splice(q, 1)[0]; if (Math.random() < 0.5) livres.splice(Math.floor(Math.random() * Math.min(livres.length, nRiv)), 0, vb); break; }
      PE.sortear(nRiv, jogs.map(function (j) { return j.personagem; })).forEach(function (p, k) {   // 1.11.0: mais rivais, disputa de perto
        var v = livres.length ? livres[k % livres.length] : opcoes[k % opcoes.length];
        configs.push({ id: p.id, veic: v.id, cor: p.cor || D.CORES[(k + 3) % D.CORES.length], mod: { vel: v.vel, curva: v.curva, bruxa: !!v.bruxa } });
      });
    }
    var semente = dl ? dl.sem : eco ? eco.seed : (Date.now() % 1000000007) | 0, nivel = dl ? dl.niv : pref.nivel, mundos = dl ? dl.mun : pref.mundos;
    if (duelo && !dl) {   // quem criou: manda a largada (repetida, o canal pode perder uma)
      duelo.rid = DU.idNovo();
      var larg = { t: 'largar', id: duelo.meuId, rid: duelo.rid, sem: semente, niv: nivel, mun: mundos.slice(0, 4), riv: configs.map(function (c) { return { id: c.id, veic: c.veic, cor: c.cor, vel: c.mod.vel, curva: c.mod.curva }; }) };
      [0, 400, 900, 1500, 2200].forEach(function (ms) { setTimeout(function () { if (duelo && duelo.rid === larg.rid) duelo.canal.mandar(larg); }, ms); });
    }
    if (duelo && duelo.outro) {   // o outro jogador entra como mais um corredor, movido pelo canal
      var o = duelo.outro, vo = VE.achar(o.veic) || VE.LISTA[0];
      configs.push({ id: o.pers && PE && PE.achar(o.pers) ? o.pers : (PE ? PE.LISTA[0].id : 'x'), veic: vo.id, cor: o.cor, mod: { vel: vo.vel, curva: vo.curva } });
    }
    estado = M.novaCorrida(nivel, semente, pref.jogadores, configs, mundos, { plus: !!EDICAO.plus, apoio: pref.jogadores === 1 ? [(ler('vruuum.ajuda', {}) || {})[nivel]] : null });
    if (FA) { FA.rec = null; nascendo = null; }
    if (RE) { RE.stop(); RE.rec = RE.begin(); }
    if (sozinho && pref.rivais !== 'copa') {
      FA.rec = FA.begin(); nascendo = { level: nivel, seed: semente, worlds: mundos.slice(0, 4), veic: jogs[0].veic, cor: jogs[0].cor, corpo: jogs[0].corpo, kit: jogs[0].kit, contra: contra };
      if (contra) estado.aviso = '👻 ' + (FA.join(estado, eco) ? t('Vença o seu fantasma!', 'Beat your ghost!', '¡Gana a tu fantasma!') : t('Corra! Seu fantasma vai nascer!', 'Go! Your ghost will be born!', '¡Corre! ¡Va a nacer tu fantasma!'));
    }
    if (EX) {
      if (pref.rivais !== 'copa' || duelo) taca = null; else if (!taca || taca.over || taca.rivals !== configs) { taca = EX.cup(configs); taca.quantos = pref.jogadores; }
      extra = EX.begin(nivel, { rivals: configs.length > 0, fly: jogs.some(function (j) { return VE.voa(j.veic) || (VE.achar(j.veic) || {}).bruxa; }), last: ler('vruuum.missao', '') }); gravar('vruuum.missao', extra.mission.id);
      estado.missao = { txt: tn(extra.mission.txt), pic: extra.mission.pic };
    }
    if (duelo && duelo.outro) {
      estado.rivais.forEach(function (r) { if (!duelo.host) r.remoto = true; });   // quem entrou: os rivais do computador vêm de quem criou
      var hum = estado.rivais[estado.rivais.length - 1]; hum.remoto = true; hum.nome = duelo.outro.nome || t('Amigo', 'Friend', 'Amigo');
      if (GA) hum.kit = GA.read(duelo.outro.kit); duelo.alvo = null; duelo.rivAlvo = null; duelo.tPos = 0;
    }
    estado.jogadores.forEach(function (j, k) { var v = VE.achar(jogs[k].veic); j.mod = { vel: v.vel, curva: v.curva, voa: VE.voa(v.id), urso: !!v.urso, bruxa: !!v.bruxa }; });
    D.preparar(estado, jogs, lingua, pref.visual);
    guia = !(EDICAO.plus && ler('vruuum.aprendeu', 0));
    tela('jogo'); redimensionar();
    $('pausa').hidden = true; pausado = false; ponteiros = {}; pularPend = [false, false]; raioPend = [false, false];
    lerBordas(); telaCheia(true);
    ligarMaos();
    // a música escolhida no menu continua na corrida; sem escolha, cada corrida começa uma música nova
    if (musicaEscolhida) musicaEscolhida = false; else Som.proxima();
    Som.musica(true);
    if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (l) { trava = l; }).catch(function () { /* sem trava de tela: segue normal */ });
    if (!rodando) { rodando = true; ultimo = performance.now(); cancelAnimationFrame(laco); laco = requestAnimationFrame(quadro); }   // racing again: the loop of the race before still had a frame to come
  }
  // ---------- volante no ar (mãos na câmera) ----------
  var MA = window.VruuumMaos, ctrlMaos = [], maosLigadas = false;
  function ligarMaos() {
    if (pref.controle !== 'maos' || !MA) { pararMaos(); return; }
    ctrlMaos = [MA.criar(), MA.criar()];
    $('camMaos').hidden = false; $('maosAviso').textContent = t('Ligando a câmera…', 'Starting the camera…', 'Encendiendo la cámara…');
    if (maosLigadas) return;
    MA.iniciar($('videoMaos'), function (maos, agora) {
      var partes = MA.separar(maos, estado ? estado.jogadores.length : 1);
      partes.forEach(function (m, k) { if (ctrlMaos[k]) ctrlMaos[k].ler(m, agora); });
      desenharCamMaos(maos);
    }).then(function () { maosLigadas = true; $('maosAviso').textContent = ''; })
      .catch(function () { $('maosAviso').textContent = t('Sem câmera: use a tela ou o celular.', 'No camera: use the screen or the phone.', 'Sin cámara: usa la pantalla o el móvil.'); setTimeout(function () { $('camMaos').hidden = true; }, 4000); });
  }
  function pararMaos() { if (MA) MA.parar(); maosLigadas = false; $('camMaos').hidden = true; }
  // janelinha: a imagem espelhada, as mãos marcadas e o volante girando
  function desenharCamMaos(maos) {
    var cv = $('maosTela'), c = cv.getContext('2d'), v = $('videoMaos'), W = cv.width, H = cv.height;
    c.save(); c.translate(W, 0); c.scale(-1, 1); try { c.drawImage(v, 0, 0, W, H); } catch (e) { /* sem quadro ainda */ } c.restore();
    c.fillStyle = 'rgba(5,3,20,.35)'; c.fillRect(0, 0, W, H);
    if (estado && estado.jogadores.length === 2) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(W / 2 - 1, 0, 2, H); }
    maos.forEach(function (m) { c.fillStyle = '#c6ff3d'; c.beginPath(); c.arc(m.x * W, m.y * H, 9, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#1a1446'; c.lineWidth = 2; c.stroke(); });
    (estado ? estado.jogadores : []).forEach(function (j, k) {
      var cm = ctrlMaos[k]; if (!cm) return;
      var cx = estado.jogadores.length === 2 ? (k ? W * 0.75 : W * 0.25) : W / 2, cy = H - 26, r = 20;
      c.save(); c.translate(cx, cy); c.rotate(cm.direcao() * 0.9);
      c.strokeStyle = '#2bf4ff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, 0); c.lineTo(0, r); c.stroke(); c.restore();
      if (cm.maos() === 0) { c.fillStyle = '#fff'; c.font = '700 13px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(t('mostre as mãos 🙌', 'show your hands 🙌', 'muestra las manos 🙌'), cx, 22); }
    });
  }

  function soltarTrava() { if (trava) { trava.release().catch(function () {}); trava = null; } }

  // 2.0: the tips on the screen leave once the child has steered and jumped (kept on the device)
  var guia = true, aprendendo = {};
  function aprender(ent) {
    if (!EDICAO.plus || aprendendo.fim || estado.fase !== 'corrida') return;
    ent.forEach(function (x) { if (x.dir) aprendendo.virou = true; if (x.pular) aprendendo.pulou = true; });
    if (aprendendo.virou && aprendendo.pulou) { aprendendo.fim = true; gravar('vruuum.aprendeu', 1); }
  }
  var tortos = 0;   // frames in a row that could not be drawn
  function quadro(agora) {
    if (!rodando) return;
    laco = requestAnimationFrame(quadro);   // asked first: an error in one frame never stops the race
    if (agora - ultimo < 9.5) return;   // screens of 120 frames a second: 60 are enough, and the phone does not heat up
    var dt = Math.min(0.05, Math.max(0, (agora - ultimo) / 1000)); ultimo = agora;
    if (!pausado) {
      var ent = lerEntradas();
      if (duelo && duelo.outro) dueloPasso(agora);
      if (EDICAO.plus && estado.fase === 'contagem') lerBordas();   // the 🏠 of the bar arrives a moment after the race opens
      aprender(ent); M.atualizar(estado, ent, dt); if (FA) FA.watch(estado); if (RE) RE.watch(RE.rec, estado, D.nucleo.VS);
      for (var i = 0; i < estado.eventos.length; i++) tratar(estado.eventos[i]);
      D.passo(dt, estado, ent);
      var max = estado.pista.cfg.velMax;
      Som.motor(estado.jogadores.map(function (j, k) { var v = VE.achar(jogs[k].veic); return v && v.semMotor ? null : estado.fase === 'contagem' ? 0.05 : Math.min(1.5, j.vel / max); }));   // bicho e skate não roncam
      estado.jogadores.forEach(function (j, k) {   // a galinha cacareja de vez em quando enquanto corre
        if (jogs[k].veic !== 'galinha' || estado.fase !== 'corrida') return;
        j.tCoco = (j.tCoco || 2) - dt; if (j.tCoco <= 0) { j.tCoco = 2.5 + Math.random() * 3; Som.tocar('galinha'); }
      });
      Som.chiado(estado.jogadores.map(function (j) { return j.derrapa > 0 ? Math.min(1, 0.5 + j.derrapa * 0.3) : 0; }));
    }
    try { D.desenhar(ctx, W, H, estado, { toque: TOQUE, guia: guia, jogadores: jogs, margem: bordas, botoes: $('btPausa').parentNode.offsetWidth || 0 }); tortos = 0; }   // largura dos botões 🔄 🔊 ⏸ (a barra do caminho não passa por baixo)
    catch (e) { var m3 = window.VruuumMundo3D; redimensionar(); if (++tortos > 9 && m3 && m3.on) { m3.on = false; m3.flat = true; } throw e; }   // a clean canvas for the next frame; 10 in a row: without the 3D
    if (estado.fase === 'fim') acabar();
  }

  var SONS = { estrela: 1, cone: 1, batida: 1, lama: 1, turbo: 1, pulo: 1, perdeu: 1, tum: 1, bip: 1, vai: 1, mundo: 1, chegou: 1, derrapa: 1, caixa: 1, poder: 1, escudoBate: 1, splat: 1, looping: 1, loopFeito: 1, turboRival: 1, agua: 1, risada: 1, saltito: 1, ursoBate: 1, ursoEmpurra: 1, bruxaSobe: 1, bruxaDesce: 1, raio: 1, raioNada: 1, raioAviso: 1, raioPegou: 1, raioDesviou: 1 };
  // o aparelho treme junto (celular e tablet que deixam; iPhone não deixa): milissegundos de vibração e de pausa
  var TREME = { batida: [90, 40, 90], cone: [50], lama: [40, 30, 40, 30, 40], turbo: [35], miniturbo: [30, 30, 60], caixa: [15], poder: [20, 40, 20], escudoBate: [60], splat: [25], looping: [40, 60, 40, 60, 40, 60, 80], loopFeito: [30, 40, 30], chegou: [100, 60, 100, 60, 200], tum: [30], pulo: [20], faisca: [15], vai: [120], agua: [40, 30, 40], ursoBate: [80, 40, 80], ursoEmpurra: [40], raio: [30, 30, 60], raioAviso: [20, 60, 20], raioPegou: [120, 50, 120] };
  function tremer(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* sem vibrar */ } }
  function premiar(ev) {   // 2.0: the mission done and the new stickers, told on the spot
    EX.event(extra, EX.screen.album(), ev).forEach(function (r) {
      if (r.mission) { estado.jogadores[ev.j].pontos = (estado.jogadores[ev.j].pontos || 0) + 500; Som.tocar('aplausos'); }
      var s = r.sticker && EX.STICKERS.filter(function (q) { return q.id === r.sticker; })[0];
      if (r.mission || r.sticker !== 'missao') D.evento({ tipo: 'premio', j: ev.j, txt: r.mission ? t('🎯 MISSÃO CUMPRIDA! +500', '🎯 MISSION DONE! +500', '🎯 ¡MISIÓN CUMPLIDA! +500') : t('📒 Figurinha nova! ', '📒 New sticker! ', '📒 ¡Cromo nuevo! ') + s.pic }, estado);
    });
  }
  function tratar(ev) {
    if (extra && ev.j != null && estado.jogadores[ev.j]) premiar(ev);
    if (ev.tipo === 'vai') mov.fimCalibrar();   // no 3-2-1 só descobre o sinal do sensor; o meio é o reto de verdade
    var vj = ev.j != null && jogs[ev.j] ? VE.achar(jogs[ev.j].veic) : null;
    if (ev.tipo === 'vai') estado.jogadores.forEach(function (j, k) { var v = VE.achar(jogs[k].veic); if (v && v.voz) setTimeout(function () { Som.tocar(v.voz); }, 300 + k * 400); });   // cada bicho dá o seu grito na largada
    if (ev.tipo === 'pulo' && vj && vj.galinha) { Som.tocar('galo'); Som.tocar('asas'); D.evento(ev, estado); return; }
    if (ev.tipo === 'turbo' && vj && vj.id === 'dino') Som.tocar('dino');
    if (ev.tipo === 'vira') { Som.tocar(ev.dracula ? 'dracula' : 'morcego'); D.evento(ev, estado); return; }
    if (ev.tipo === 'abobora') { Som.tocar('plop'); return; }
    if (ev.tipo === 'splat' && ev.abobora) { Som.tocar('abobora'); tremer([25]); D.evento(ev, estado); return; }
    if (ev.tipo === 'estrela' && ev.ar) Som.tocar('estrelaAr');
    else if (ev.tipo === 'faisca' || ev.tipo === 'miniturbo') Som.tocar(ev.tipo, ev.nivel);
    else if (ev.tipo === 'poder' && ev.poder === 'gosma') Som.tocar('gosma');
    else if (ev.tipo === 'largadaTurbo') { Som.tocar('miniturbo', 3); tremer([30, 30, 60]); }
    else if (ev.tipo === 'vacuo' || ev.tipo === 'volta') Som.tocar('miniturbo', 1);
    else if (ev.tipo === 'atalho') Som.tocar('faisca', 2);
    else if (SONS[ev.tipo]) Som.tocar(ev.tipo);
    if (TREME[ev.tipo] && (ev.j == null || ev.j === 0 || estado.jogadores.length === 1)) tremer(TREME[ev.tipo]);
    D.evento(ev, estado);
  }
  function buzinar(j) {
    if (!estado || pausado || estadoTela !== 'jogo' || j >= estado.jogadores.length) return;
    var v = VE.achar(jogs[j].veic);
    Som.tocar(v && v.voz ? v.voz : 'buzina', j); D.evento({ tipo: 'buzina', j: j }, estado);   // a buzina da galinha é o cocoricó, a do cavalo é o relincho...
  }

  function pausar() {
    if (!rodando || pausado || !estado || estado.fase === 'fim') return;
    pausado = true; $('pausa').hidden = false; Som.motor([]); Som.chiado([]); soltarTrava();
    try { $('btContinuar').focus(); } catch (e) { /* foco opcional */ }
  }
  function continuar() {
    if (!pausado) return;
    pausado = false; $('pausa').hidden = true; ultimo = performance.now(); ponteiros = {};
    if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (l) { trava = l; }).catch(function () {});
  }
  function irMenu() {
    if (EX) { taca = null; extra = null; }
    rodando = false; pausado = false; Som.motor([]); Som.chiado([]); Som.musica(true); soltarTrava(); telaCheia(false); pararMaos();
    tela('menu'); montarMenu(); focarPrimeiro();
  }
  $('btPausa').addEventListener('click', pausar);
  // durante a corrida: som liga/desliga e virar a tela (deitado <-> em pé) sem precisar pausar
  $('btSomJogo').addEventListener('click', function () { Som.iniciar(); var lig = Som.alternar(); $('btSomJogo').textContent = $('btSom').textContent = lig ? '🔊' : '🔇'; });
  $('btGirar').hidden = !(TOQUE && screen.orientation && screen.orientation.lock);
  $('btGirar').addEventListener('click', function () {
    var o = screen.orientation, quer = o && o.type && o.type.indexOf('portrait') === 0 ? 'landscape' : 'portrait';
    Som.tocar('clique');
    try { var p = o.lock(quer); if (p && p.catch) p.catch(function () { /* este aparelho não deixa girar pelo botão */ }); } catch (e) { /* ok */ }
  });
  $('btContinuar').addEventListener('click', continuar);
  $('btRecomecar').addEventListener('click', function () { rodando = false; iniciarCorrida(); });
  $('btSair').addEventListener('click', irMenu);
  $('btMenu').addEventListener('click', irMenu);
  if (EX) ['btAlbum', 'btAlbumFim'].forEach(function (id) { $(id).addEventListener('click', function () { Som.tocar('clique'); EX.screen.show(traduzir); }); });
  if (RE) EX.screen.film.addEventListener('click', function () { Som.tocar('clique'); RE.play(); window.scrollTo(0, 0); });
  if (FA) EX.screen.ghost.addEventListener('click', function () {   // 2.0: race against the race that has just ended, or ask for another track
    if (!nascendo) return; Som.tocar('clique'); FA.keep(nascendo.level, nascendo.contra ? null : nascendo.novo); pref.rivais = 'fantasma'; salvar(); iniciarCorrida();
  });
  $('btDeNovo').addEventListener('click', function () { if (duelo && !duelo.host) { irMenu(); iniciarCorrida(); return; } iniciarCorrida(); });
  // a música toca o tempo todo; só silencia quando o app fica escondido (outra aba, tela apagada)
  document.addEventListener('visibilitychange', function () { if (document.hidden) pausar(); Som.dormir(document.hidden); });

  // tela cheia no celular: a barra do navegador não tampa o jogo (deitado ou em pé)
  function telaCheia(liga) {
    if (!TOQUE) return;
    var d = document, el = d.documentElement;
    try {
      if (liga && !(d.fullscreenElement || d.webkitFullscreenElement)) {
        var p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : (el.webkitRequestFullscreen && el.webkitRequestFullscreen());
        if (p && p.then) p.then(travarTela).catch(function () {}); else travarTela();
      } else if (liga) travarTela();
      else if (!liga) {
        destravarTela();
        if (d.fullscreenElement || d.webkitFullscreenElement) { var q = d.exitFullscreen ? d.exitFullscreen() : (d.webkitExitFullscreen && d.webkitExitFullscreen()); if (q && q.catch) q.catch(function () {}); }
      }
    } catch (e) { /* navegador sem tela cheia (iPhone): segue normal */ }
  }
  // durante a corrida a tela não gira: inclinar o celular para virar o carro não pode trocar deitado/em pé
  function travarTela() {
    try {
      var o = screen.orientation;
      if (o && o.lock && o.type) { var t2 = o.lock(o.type); if (t2 && t2.catch) t2.catch(function () {}); }
    } catch (e) { /* o navegador não deixa travar: segue normal */ }
  }
  function destravarTela() { try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* ok */ } }
  // bordas seguras: recorte da câmera e cantos (principalmente com o celular deitado)
  var bordas = { t: 0, r: 0, b: 0, l: 0 };
  function lerBordas() {
    var s = getComputedStyle($('sondaBorda'));
    bordas = { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
    if (EDICAO.plus) {   // 2.0: where the 🏠 🚪 bar is, to use the space beside it (desenho.js, desenharPlacar)
      var bn = document.querySelector('.bolinho-nav'), rn = bn && bn.getBoundingClientRect();
      bordas.t0 = rn && rn.height ? Math.max(0, rn.top - 6) : bordas.t; bordas.nav = rn && rn.height ? { r: rn.right, y: rn.top, h: rn.height } : null;
    }
  }
  window.addEventListener('resize', lerBordas);
  window.addEventListener('orientationchange', function () { setTimeout(function () { lerBordas(); if (rodando) { redimensionar(); mov.calibrar(); } }, 300); });   // girou (pelo botão 🔄): o "reto" do volante é o novo jeito de segurar

  // 2.0: what the ghost says at the end, and which button goes with it: { txt, own (a race against the ghost) } or null
  function fantasmaFim(j) {
    var novo = nascendo && FA.pack(FA.rec, estado, nascendo), velho = estado.fantasma && estado.fantasma.ghost; if (!novo) { nascendo = null; return null; }
    nascendo.novo = novo; if (!nascendo.contra) return { own: false };
    var d = velho ? velho.time - novo.time : 0, s = Math.abs(d).toFixed(1); if (lingua !== 'en') s = s.replace('.', ','); if (!velho || d > 0) FA.keep(novo.level, novo);
    return { own: true, txt: !velho ? t('👻 Seu fantasma está pronto. Corra de novo contra ele!', '👻 Your ghost is ready. Race against it!', '👻 Tu fantasma está listo. ¡Corre contra él!') : s === '0,0' || s === '0.0' ? t('👻 Empate com o seu fantasma!', '👻 A tie with your ghost!', '👻 ¡Empate con tu fantasma!') : d > 0 ? t('👻 Você ganhou do seu fantasma por ', '👻 You beat your ghost by ', '👻 ¡Has ganado a tu fantasma por ') + s + ' s!' : t('👻 Faltaram ', '👻 You were ', '👻 Te faltaron ') + s + t(' s para ganhar do fantasma. Quase!', ' s behind your ghost. So close!', ' s para ganar al fantasma. ¡Casi!') };
  }
  function tempoTxt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
  function acabar() {
    rodando = false; Som.motor([]); Som.chiado([]); soltarTrava(); destravarTela(); pararMaos();
    var total = 0;
    estado.pista.segs.forEach(function (s) { s.coisas.forEach(function (c) { if (c.tipo === 'estrela') total++; }); });
    if (EDICAO.plus && estado.jogadores.length === 1) { var aj = ler('vruuum.ajuda', {}); if (!aj || typeof aj !== 'object') aj = {}; aj[estado.nivel] = Math.round(estado.jogadores[0].apoio * 100) / 100; gravar('vruuum.ajuda', aj); }   // help that adapts: a number per level
    var js = estado.jogadores, melhor = Math.max.apply(null, js.map(function (j) { return j.pontos || 0; }));
    var empate = js.length === 2 && js[0].pontos === js[1].pontos;
    var caixa = $('resultado'); caixa.innerHTML = '';
    js.forEach(function (j) {
      var p = total ? j.estrelas / total : 0;
      var medalha = p >= 0.4 ? t('🥇 Ouro', '🥇 Gold', '🥇 Oro') : p >= 0.2 ? t('🥈 Prata', '🥈 Silver', '🥈 Plata') : t('🥉 Bronze', '🥉 Bronze', '🥉 Bronce');
      var div = document.createElement('div'); div.className = 'cartao' + (js.length === 2 && j.pontos === melhor ? ' vencedor' : '');
      var linhas = [
        ['quem', jogs[j.n].piloto + (js.length === 2 ? ' ' + t('Jogador ', 'Player ', 'Jugador ') + (j.n + 1) : '')],
        ['estrelas', D.milhar(j.pontos || 0) + ' ' + t('pontos', 'points', 'puntos')],
        ['tempo', '⭐ ' + j.estrelas + ' · ' + t('batidas ', 'crashes ', 'choques ') + j.batidas],
        ['medalha', medalha],
        ['tempo', '⏱ ' + tempoTxt(j.tempo)]
      ];
      if (js.length === 2) linhas.push(['medalha', empate ? t('🤝 Empate!', '🤝 Tie!', '🤝 ¡Empate!') : j.pontos === melhor ? t('🏆 Mais pontos!', '🏆 Most points!', '🏆 ¡Más puntos!') : t('👏 Muito bem!', '👏 Well done!', '👏 ¡Muy bien!')]);
      linhas.forEach(function (l) { var el = document.createElement('div'); el.className = l[0]; el.textContent = l[1]; div.appendChild(el); });
      caixa.appendChild(div);
    });
    if (estado.rivais.length) {   // classificação com os rivais
      var todos = js.map(function (j) { return { nome: (jogs[j.n].personagem && PE ? tn(PE.achar(jogs[j.n].personagem).nome) : jogs[j.n].piloto) + (js.length === 2 ? ' (' + t('Jogador ', 'Player ', 'Jugador ') + (j.n + 1) + ')' : ' (' + t('você', 'you', 'tú') + ')'), fim: j.chegou ? j.tempo : Infinity, z: j.z, eu: true }; })
        .concat(estado.rivais.map(function (r) { var p = PE.achar(r.id); return { nome: r.nome ? '🌐 ' + r.nome : r.veic === 'bruxa' ? t('🧹 Bruxinha', '🧹 Little Witch', '🧹 Brujita') : tn(p.nome), fim: r.chegou ? r.tempo : Infinity, z: r.z, eu: false }; }));
      todos.sort(function (a, b) { return a.fim !== b.fim ? a.fim - b.fim : b.z - a.z; });
      var ol = document.createElement('ol'); ol.className = 'classificacao';
      todos.forEach(function (o, k) { var li = document.createElement('li'); if (o.eu) li.className = 'eu'; li.textContent = ['🥇', '🥈', '🥉'][k] || ((k + 1) + 'º'); var sp = document.createElement('span'); sp.textContent = o.nome; li.appendChild(sp); ol.appendChild(li); });
      caixa.appendChild(ol);
    }
    if (extra) {   // 2.0: mission, new stickers and the points of the cup
      var eus = js.map(function (j) { return 'eu' + j.n; }), nomes = {}, ordem = js.map(function (j) { return { k: 'eu' + j.n, fim: j.chegou ? j.tempo : Infinity, z: j.z }; }).concat(estado.rivais.map(function (r, k) { return { k: 'r' + k, fim: r.chegou ? r.tempo : Infinity, z: r.z }; }));
      ordem.sort(function (a, b) { return a.fim !== b.fim ? a.fim - b.fim : b.z - a.z; }); ordem = ordem.map(function (o) { return o.k; });
      js.forEach(function (j) { nomes['eu' + j.n] = js.length === 2 ? t('Jogador ', 'Player ', 'Jugador ') + (j.n + 1) : t('Você', 'You', 'Tú'); }); estado.rivais.forEach(function (r, k) { var p = PE.achar(r.id); nomes['r' + k] = r.nome || (r.veic === 'bruxa' ? t('🧹 Bruxinha', '🧹 Little Witch', '🧹 Brujita') : p ? tn(p.nome) : '🌐'); });
      var tabela = taca ? EX.score(taca, ordem) : null, vistos = {}; estado.pista.segs.forEach(function (s) { if (s.i * 200 <= estado.pista.zChegada) vistos[estado.pista.mundos[s.mundo]] = 1; });
      EX.screen.save(EX.end(extra, EX.screen.album(), { worlds: Object.keys(vistos), place: 1 + Math.min.apply(null, eus.map(function (k) { return ordem.indexOf(k); })), rivals: estado.rivais.length > 0, crashes: Math.min.apply(null, js.map(function (j) { return j.batidas; })), cup: !!(taca && taca.over) }));
      EX.screen.finish({ ghost: fantasmaFim(js[0]), race: extra, cup: taca, table: tabela, names: nomes, me: eus, won: extra.won, lang: lingua === 'en' ? 1 : lingua === 'es' ? 2 : 0 }); extra = null;
    }
    var chave = 'vruuum.recordePts.' + estado.pista.nivel, antes = ler(chave, 0);
    $('novoRecorde').hidden = !(melhor > antes);
    if (melhor > antes) gravar(chave, melhor);
    $('recordeFim').textContent = D.milhar(Math.max(antes, melhor));
    Som.musica(true);
    tela('fim'); traduzir(); focarPrimeiro(); if (EX) window.scrollTo(0, 0);   // 2.0: the podium first; the button to race again is always in sight
    // pódio animado (estádio, torcida, fogos e os pontos subindo)
    Som.tocar('torcida');
    var t0 = performance.now(), corrida = estado;
    if (RE) EX.screen.film.hidden = !RE.open(estado, !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
    (function animar() {
      if (estadoTela !== 'fim' || estado !== corrida) return; var f = RE && RE.tick(performance.now() / 1000);   // 2.0: the best moment, once, in the place of the podium
      if (f) D.replay($('podio'), f, jogs); else D.podio($('podio'), estado, (performance.now() - t0) / 1000); requestAnimationFrame(animar);
    })();
  }

  // ---------- controles ----------
  var pularPend = [false, false];
  function pular(j) { if (estado && j < estado.jogadores.length && !pausado) pularPend[j] = true; }
  var raioPend = [false, false];   // ⚡ RAIO da Bruxinha (1.36.0)
  function raio(j) { if (estado && j < estado.jogadores.length && !pausado) raioPend[j] = true; }
  var teclas = {}, ponteiros = {}, botoesAntes = [{}, {}];
  function nomeTecla(e) {
    var k = e.key || '', c = e.keyCode || e.which || 0;
    if (k === 'ArrowLeft' || k === 'Left' || c === 37) return 'esq';
    if (k === 'ArrowRight' || k === 'Right' || c === 39) return 'dir';
    if (k === 'ArrowUp' || k === 'Up' || c === 38) return 'cima';
    if (k === 'ArrowDown' || k === 'Down' || c === 40) return 'baixo';
    if (k === 'Enter' || k === 'OK' || c === 13) return 'ok';
    if (k === ' ' || c === 32) return 'espaco';
    if (k === 'Escape' || k === 'GoBack' || k === 'BrowserBack' || c === 27 || c === 461 || c === 10009) return 'voltar';
    var l = k.toLowerCase();
    if (l === 'a' || l === 'd' || l === 'w' || l === 's' || l === 'p' || l === 'h' || l === 'e' || l === 'r') return l;
    return '';
  }
  document.addEventListener('keydown', function (e) {
    var n = nomeTecla(e);
    if (!$('selfie').hidden) { if (n === 'voltar') { e.preventDefault(); fecharSelfie(); } return; }
    if (EX && EX.screen.open()) { if (n === 'voltar') { e.preventDefault(); EX.screen.hide(); } else if (n === 'cima' || n === 'baixo') { e.preventDefault(); document.querySelector('#album .figs').scrollTop += n === 'cima' ? -160 : 160; } return; }
    if (estadoTela === 'entrada') { if (n === 'ok' || n === 'espaco') { e.preventDefault(); entrar(); } return; }
    if (estadoTela !== 'jogo' || pausado) {
      if (n === 'esq' || n === 'cima') { e.preventDefault(); moverFoco(-1); }
      else if (n === 'dir' || n === 'baixo') { e.preventDefault(); moverFoco(1); }
      else if (n === 'voltar' && pausado) { e.preventDefault(); continuar(); }
      else if (n === 'voltar' && estadoTela === 'fim') { e.preventDefault(); irMenu(); }
      else if (n === 'voltar' && estadoTela === 'menu' && !$('ajuda').hidden) { e.preventDefault(); ajuda(false); }
      else if (n === 'voltar' && estadoTela === 'menu' && etapa > 0) { e.preventDefault(); irEtapa(etapa - 1); }   // controle da TV: Voltar volta uma etapa
      return;
    }
    if (!n) return;
    e.preventDefault();
    if (n === 'voltar' || n === 'p') { pausar(); return; }
    if (e.repeat) return;
    teclas[n] = true;
    var dois = estado && estado.jogadores.length === 2;
    if (n === 'cima' || n === 'ok' || n === 'espaco') pular(dois ? 1 : 0);
    if (n === 'w') pular(0);
    if (n === 'h') buzinar(0);
    if (n === 'e') raio(0);
    if (n === 'r') raio(dois ? 1 : 0);
  });
  document.addEventListener('keyup', function (e) { var n = nomeTecla(e); if (n) teclas[n] = false; });
  window.addEventListener('blur', function () { teclas = {}; });

  // toque: segurar a metade esquerda ou direita do seu pedaço da tela
  function ondeToque(x, y) {
    if (!estado) return null;
    var vv = D.vistas(W, H, estado.jogadores.length);
    for (var k = 0; k < vv.length; k++) { var v = vv[k]; if (x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h) return { j: k, dir: x < v.x + v.w / 2 ? -1 : 1 }; }
    return null;
  }
  // botão ⬆ PULAR de cada vista
  function noBotaoPulo(x, y) {
    if (!estado) return -1;
    var vv = D.vistas(W, H, estado.jogadores.length);
    for (var k = 0; k < vv.length; k++) { var b = D.botaoPulo(vv[k], D.margemLocal(vv[k], W, H, bordas)); if (Math.pow(x - b.x, 2) + Math.pow(y - b.y, 2) <= Math.pow(b.r * 1.25, 2)) return k; }
    return -1;
  }
  // botão ⚡ RAIO (só de quem está de Bruxinha)
  function noBotaoRaio(x, y) {
    if (!estado) return -1;
    var vv = D.vistas(W, H, estado.jogadores.length);
    for (var k = 0; k < vv.length; k++) {
      if (!jogs[k] || jogs[k].veic !== 'bruxa') continue;
      var b = D.botaoRaio(vv[k], D.margemLocal(vv[k], W, H, bordas)); if (Math.pow(x - b.x, 2) + Math.pow(y - b.y, 2) <= Math.pow(b.r * 1.25, 2)) return k;
    }
    return -1;
  }
  var inicioToque = {};
  function tocou(e) {
    if (estadoTela !== 'jogo' || pausado) return;
    e.preventDefault();
    var p = ponteiros[e.pointerId];
    if (p && p.pulo) return;
    // deslizar o dedo para cima também pula
    var ini = inicioToque[e.pointerId];
    if (ini && !ini.pulou && ini.y - e.clientY > Math.min(W, H) * 0.09 && Date.now() - ini.t < 500) { ini.pulou = true; var rr = ondeToque(ini.x, ini.y); if (rr) pular(rr.j); }
    var r = ondeToque(e.clientX, e.clientY); if (r) ponteiros[e.pointerId] = r; else delete ponteiros[e.pointerId];
  }
  function soltou(e) { delete ponteiros[e.pointerId]; delete inicioToque[e.pointerId]; }
  if (window.PointerEvent) {
    cv.addEventListener('pointerdown', function (e) {
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
      if (estadoTela !== 'jogo' || pausado) return;
      var bj = noBotaoPulo(e.clientX, e.clientY), br = noBotaoRaio(e.clientX, e.clientY);
      if (bj >= 0) { e.preventDefault(); pular(bj); ponteiros[e.pointerId] = { j: bj, dir: 0, pulo: true }; return; }
      if (br >= 0) { e.preventDefault(); raio(br); ponteiros[e.pointerId] = { j: br, dir: 0, pulo: true }; return; }
      inicioToque[e.pointerId] = { x: e.clientX, y: e.clientY, t: Date.now() };
      tocou(e);
    });
    cv.addEventListener('pointermove', function (e) { if (ponteiros[e.pointerId] || inicioToque[e.pointerId]) tocou(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { cv.addEventListener(t, soltou); });
  } else {
    var porToque = function (e) {
      e.preventDefault();
      if (e.type === 'touchstart') Array.prototype.forEach.call(e.changedTouches, function (tq) { var bj = noBotaoPulo(tq.clientX, tq.clientY), br = noBotaoRaio(tq.clientX, tq.clientY); if (bj >= 0) pular(bj); else if (br >= 0) raio(br); });
      ponteiros = {}; Array.prototype.forEach.call(e.touches, function (tq) { if (noBotaoPulo(tq.clientX, tq.clientY) >= 0 || noBotaoRaio(tq.clientX, tq.clientY) >= 0) return; var r = ondeToque(tq.clientX, tq.clientY); if (r) ponteiros[tq.identifier] = r; });
    };
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) { cv.addEventListener(t, porToque, { passive: false }); });
  }
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // acelerômetro: inclinar o celular vira, toquinho para cima pula (1 jogador, celular/tablet)
  var mov = window.VruuumMovimento.criar(), movLigado = false;
  function aoMover(e) {
    var ang = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
    mov.ler(e.accelerationIncludingGravity, e.acceleration, ang, Date.now());
  }
  function ligarMovimento() {
    if (movLigado || !('DeviceMotionEvent' in window)) return;
    // escuta sempre; sem permissão os eventos só não chegam (e o toque continua valendo)
    movLigado = true; window.addEventListener('devicemotion', aoMover);
    // iPhone e Chrome novo pedem permissão (precisa vir do toque em "Correr")
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try { var p = DeviceMotionEvent.requestPermission(); if (p && p.catch) p.catch(function () { /* sem permissão: fica no toque */ }); } catch (e) { /* idem */ }
    }
  }

  function lerEntradas() {
    var n = estado.jogadores.length, ent = [], k;
    for (k = 0; k < n; k++) ent.push({ dir: 0, freio: false });
    if (n === 1) {
      ent[0].dir = (teclas.esq || teclas.a ? -1 : 0) + (teclas.dir || teclas.d ? 1 : 0);
      ent[0].freio = !!(teclas.baixo || teclas.s);
    } else {
      ent[0].dir = (teclas.a ? -1 : 0) + (teclas.d ? 1 : 0); ent[0].freio = !!teclas.s;
      ent[1].dir = (teclas.esq ? -1 : 0) + (teclas.dir ? 1 : 0); ent[1].freio = !!teclas.baixo;
    }
    for (var id in ponteiros) { var p = ponteiros[id]; if (p.j < n) ent[p.j].dir += p.dir; }
    var usaMov = movLigado && n === 1 && estado.fase === 'corrida' && pref.controle !== 'maos';
    if (usaMov) ent[0].dir += mov.direcao();
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (k = 0; k < Math.min(2, pads.length); k++) {
      var gp = pads[k]; if (!gp) continue;
      var alvo = n === 1 ? 0 : k, b = gp.buttons || [], eixo = gp.axes && gp.axes[0] || 0;
      if (Math.abs(eixo) > 0.2) ent[alvo].dir += eixo;
      if (b[14] && b[14].pressed) ent[alvo].dir -= 1;
      if (b[15] && b[15].pressed) ent[alvo].dir += 1;
      if ((b[13] && b[13].pressed) || (b[1] && b[1].pressed)) ent[alvo].freio = true;
      var pul = !!(b[0] && b[0].pressed), buz = !!(b[2] && b[2].pressed), pausa = !!(b[9] && b[9].pressed), rai = !!(b[3] && b[3].pressed);
      if (pul && !botoesAntes[k].pul) pular(alvo);
      if (rai && !botoesAntes[k].rai) raio(alvo);
      if (buz && !botoesAntes[k].buz) buzinar(alvo);
      if (pausa && !botoesAntes[k].pausa) setTimeout(pausar, 0);
      botoesAntes[k] = { pul: pul, buz: buz, pausa: pausa, rai: rai };
    }
    if (tvc) for (k = 0; k < n; k++) {   // 1.27.0: celular como controle (o jogador k é o k-ésimo celular que entrou)
      var sc = tvc.ctl[k]; if (!sc || performance.now() - sc.visto > 1500) continue;
      sc.v += (sc.d - sc.v) * 0.4; if (Math.abs(sc.d - sc.v) < 0.01) sc.v = sc.d;   // about 0.1 s to follow: the messages come 20 times a second, the picture 60
      ent[k].dir += sc.v;
      if (sc.p > sc.pAnt) { sc.pAnt = sc.p; pularPend[k] = true; }
      if (sc.r > sc.rAnt) { sc.rAnt = sc.r; raioPend[k] = true; }
    }
    for (k = 0; k < n; k++) { ent[k].dir = Math.max(-1, Math.min(1, ent[k].dir)); ent[k].pular = pularPend[k]; pularPend[k] = false; ent[k].raio = raioPend[k]; raioPend[k] = false; }
    if (usaMov && mov.pulou()) ent[0].pular = true;
    if (maosLigadas && estado.fase === 'corrida') for (k = 0; k < n; k++) {
      var cm = ctrlMaos[k]; if (!cm) continue;
      ent[k].dir = Math.max(-1, Math.min(1, ent[k].dir + cm.direcao()));
      if (cm.freio()) ent[k].freio = true;
      if (cm.pulou()) ent[k].pular = true;
    }
    return ent;
  }

  // ---------- guardar no celular: UM botão só ----------
  // Se o navegador deixa instalar, instala (vira ícone na tela, abre sem internet). Senão, baixa o
  // arquivo vruuum.html com o jogo inteiro dentro (abre direto do celular, sem internet).
  var pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; });
  var EM_ARQUIVO = !!window.JOGO_EM_ARQUIVO || location.protocol === 'file:' || location.protocol === 'content:';
  var INSTALADO = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (EM_ARQUIVO || INSTALADO || !window.BaixarJogo) $('guardar').hidden = true;
  window.addEventListener('appinstalled', function () { $('guardar').hidden = true; });
  $('btGuardar').addEventListener('click', function () {
    var aviso = $('guardarAviso');
    if (pedidoInstalar) {
      var p = pedidoInstalar; pedidoInstalar = null;
      p.prompt();
      p.userChoice.then(function (r) {
        aviso.textContent = r && r.outcome === 'accepted' ? t('Pronto! O Vruuum! ficou na tela do celular, com ícone. Abre até sem internet.', 'Done! Vruuum! is on your home screen. It opens even offline.', '¡Listo! Vruuum! ya está en la pantalla del móvil, con su icono. Se abre incluso sin internet.') : t('Tudo bem. Se mudar de ideia, toque de novo: aí baixa o arquivo do jogo.', 'No problem. Tap again to download the game file instead.', 'Está bien. Si cambias de idea, toca otra vez y se descarga el archivo del juego.');
      }).catch(function () {});
      return;
    }
    aviso.textContent = t('Preparando o arquivo…', 'Preparing the file…', 'Preparando el archivo…');
    BaixarJogo.baixar('vruuum.html').then(function () {
      aviso.textContent = t('Pronto! O arquivo vruuum.html foi para os Downloads. Toque nele para jogar, mesmo sem internet.', 'Done! vruuum.html is in your Downloads. Tap it to play, even offline.', '¡Listo! El archivo vruuum.html está en Descargas. Tócalo para jugar, incluso sin internet.');
    }).catch(function () {
      aviso.textContent = t('Não deu agora. Abra o jogo com internet e tente de novo.', "That didn't work this time. Open the game while online and try again.", 'Esta vez no ha funcionado. Abre el juego con internet y vuelve a intentarlo.');
    });
  });

  // ---------- música no menu (1.14.0): ⏮ ⏭ e a lista para escolher; na corrida continua a que estiver tocando ----------
  var musicaEscolhida = false;
  function pintarMusica(i) {
    $('musNome').textContent = '🎵 ' + (i ? i.nome : t('Toque para escolher', 'Tap to choose', 'Toca para elegir')) + ' ▾';
    $('musOff').hidden = navigator.onLine !== false;
    var at = Som.musicaAtual();
    Array.prototype.forEach.call($('musLista').children, function (b, k) { b.setAttribute('aria-pressed', k === at ? 'true' : 'false'); });
  }
  function escolherMusica(k) { Som.iniciar(); Som.escolherMusica(k); musicaEscolhida = true; }
  $('musAnt').addEventListener('click', function () { escolherMusica(Som.musicaAtual() - 1); });
  $('musProx').addEventListener('click', function () { escolherMusica(Som.musicaAtual() + 1); });
  $('musNome').addEventListener('click', function () {
    var l = $('musLista'), abrir = l.hidden;
    if (abrir && !l.children.length) Som.listaMusicas().forEach(function (m, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mus-item';
      b.textContent = m.nome + ' · ' + m.autor.replace(/ \(.*\)$/, '');
      b.addEventListener('click', function () { escolherMusica(k); l.hidden = true; $('musNome').setAttribute('aria-expanded', 'false'); });
      l.appendChild(b);
    });
    l.hidden = !abrir; $('musNome').setAttribute('aria-expanded', abrir ? 'true' : 'false');
    pintarMusica(Som.listaMusicas()[Som.musicaAtual()]);
  });
  window.addEventListener('online', function () { pintarMusica(Som.listaMusicas()[Som.musicaAtual()]); });
  window.addEventListener('offline', function () { pintarMusica(Som.listaMusicas()[Som.musicaAtual()]); });

  // ---------- duelo: cada um no seu celular (1.26.0; o canal é o duelo.js) ----------
  var DU = window.VruuumDuelo, duelo = null;
  var dueloId = (function () {   // quem eu sou no duelo (um por aba)
    var id = null; try { id = sessionStorage.getItem('vruuum.dueloId'); } catch (e) { /* ok */ }
    if (!id || !/^[a-z0-9]{8}$/.test(id)) { id = DU ? DU.idNovo() : 'aaaaaaaa'; try { sessionStorage.setItem('vruuum.dueloId', id); } catch (e) { /* ok */ } }
    return id;
  })();
  function dueloAviso(txt) { $('dueloStatus').textContent = txt; }
  function dueloTela() {
    var em = !!duelo;
    $('dueloComeco').hidden = em; $('dueloSala').hidden = !em;
    if (em) $('dueloCod').textContent = (duelo.host ? t('Seu código: ', 'Your code: ', 'Tu código: ') : t('Duelo ', 'Duel ', 'Duelo ')) + duelo.cod;
    if (!em) return;
    var o = duelo.outro;
    if (duelo.host) dueloAviso(o ? o.nome + t(' entrou! Escolha o nível, os cenários e os rivais e toque em Correr.', ' joined! Pick the level, the worlds and the rivals and tap Race.', ' ha entrado. Elige el nivel, los escenarios y los rivales y pulsa A correr.') : t('Esperando alguém entrar… Mande o código ou o convite.', 'Waiting for someone to join… Send the code or the invite.', 'Esperando a que alguien entre… Manda el código o la invitación.'));
    else dueloAviso(o ? t('Você está no duelo de ', 'You are in ', 'Estás en el duelo de ') + o.nome + t('. Escolha seu carro e espere ', "'s duel. Pick your ride and wait for ", '. Elige tu vehículo y espera a que ') + o.nome + t(' tocar em Correr.', ' to tap Race.', ' pulse A correr.') : t('Procurando quem criou o duelo…', 'Looking for whoever created the duel…', 'Buscando a quien creó el duelo…'));
  }
  function dueloOi() {
    if (!duelo || !duelo.canal) return;
    var c = pref.carros[0];
    duelo.canal.mandar({ t: 'oi', id: duelo.meuId, nome: DU.nome($('dueloNome').value) || t('Amigo', 'Friend', 'Amigo'), veic: c.veic, cor: D.CORES[c.cor], pers: c.personagem || undefined, h: duelo.host ? 1 : 0, kit: GA ? GA.key(c.kit) : undefined });
  }
  function dueloReceber(m) {
    if (!duelo || m.id === duelo.meuId) return;
    if (m.t === 'oi') {
      if (duelo.outro && duelo.outro.id !== m.id) return;   // duelo é de dois
      var novo = !duelo.outro; duelo.outro = { id: m.id, nome: m.nome || t('Amigo', 'Friend', 'Amigo'), veic: m.veic, cor: m.cor, pers: m.pers, kit: m.kit };
      if (novo) { Som.tocar('mundo'); dueloOi(); }
      dueloTela(); return;
    }
    if (!duelo.outro || m.id !== duelo.outro.id) return;
    if (m.t === 'largar' && !duelo.host && m.rid !== duelo.rid) { duelo.rid = m.rid; if (estadoTela !== 'menu') irMenu(); iniciarCorrida(m); }
    else if (m.t === 'pos' && m.rid === duelo.rid) duelo.alvo = { m: m, em: performance.now() };
    else if (m.t === 'riv' && m.rid === duelo.rid && !duelo.host) duelo.rivAlvo = { m: m, em: performance.now() };
    else if (m.t === 'tchau') { dueloAviso(duelo.outro.nome + t(' saiu do duelo.', ' left the duel.', ' ha salido del duelo.')); duelo.outro = null; }
  }
  // a cada quadro: põe o outro (e os rivais de quem criou) onde o canal disse, adiantando pelo tempo que passou; manda a minha posição
  function dueloPasso(agora) {
    if (!estado || !duelo.rid) return;
    var rv = estado.rivais, hum = rv[rv.length - 1], j = estado.jogadores[0];
    function puxar(r, z, x, k) { if (Math.abs(z - r.z) > 6000) r.z = z; else r.z += (z - r.z) * k; r.x += (x - r.x) * k; }
    if (duelo.alvo) {
      var m = duelo.alvo.m, seg = Math.min(0.6, (agora - duelo.alvo.em) / 1000);
      puxar(hum, m.z + (m.c ? 0 : m.v * seg), m.x, 0.3); hum.vel = m.v; hum.turbo = m.tu; hum.chegou = !!m.c; if (m.c) hum.tempo = m.tm;
    }
    if (duelo.rivAlvo) duelo.rivAlvo.m.r.forEach(function (a, k) {
      var r = rv[k]; if (!r || r === hum) return;
      var seg2 = Math.min(0.6, (agora - duelo.rivAlvo.em) / 1000);
      puxar(r, a[0] + (a[3] ? 0 : (r.vel || 0) * seg2), a[1], 0.3); r.turbo = a[2]; r.chegou = !!a[3]; if (a[3]) r.tempo = a[4];
      if (r.zAnt != null && duelo.rivAlvo.em !== r.emAnt) r.vel = Math.max(0, (a[0] - r.zAnt) / Math.max(0.05, (duelo.rivAlvo.em - r.emAnt) / 1000));
      if (duelo.rivAlvo.em !== r.emAnt) { r.zAnt = a[0]; r.emAnt = duelo.rivAlvo.em; }
    });
    if (agora - duelo.tPos > 100) {   // 10 vezes por segundo
      duelo.tPos = agora;
      duelo.canal.mandar({ t: 'pos', id: duelo.meuId, rid: duelo.rid, z: j.z, x: j.x, v: j.vel, tu: Math.max(0, j.turbo), pu: Math.max(0, j.pulo), c: j.chegou ? 1 : 0, tm: j.tempo || 0, pt: j.pontos || 0 });
      if (duelo.host) duelo.canal.mandar({ t: 'riv', id: duelo.meuId, rid: duelo.rid, r: rv.filter(function (r) { return r !== hum; }).map(function (r) { return [r.z, r.x, Math.max(0, r.turbo || 0), r.chegou ? 1 : 0, r.tempo || 0]; }) });
    }
  }
  function dueloConectar(cod, host) {
    if (!DU) return;
    if (!DU.nome($('dueloNome').value)) { dueloAviso(t('Escreva seu nome primeiro (ele aparece em cima do seu carrinho no celular do outro).', 'Type your name first (it shows above your ride on the other phone).', 'Escribe tu nombre primero (sale encima de tu vehículo en el móvil del otro).')); $('dueloNome').focus(); return; }
    pref.nomeDuelo = DU.nome($('dueloNome').value); pref.jogadores = 1; salvar(); marcar();
    duelo = { cod: cod, host: host, meuId: dueloId, outro: null, canal: null, rid: null };
    dueloTela(); dueloAviso(t('Conectando…', 'Connecting…', 'Conectando…'));
    var este = duelo;
    DU.abrir(cod, dueloReceber, function () { if (duelo === este) dueloAviso(t('A internet caiu. Toque em Sair do duelo e entre de novo com o mesmo código.', 'The internet dropped. Tap Leave the duel and join again with the same code.', 'Se ha caído internet. Pulsa Salir del duelo y entra otra vez con el mismo código.')); })
      .then(function (canal) {
        if (duelo !== este) { canal.fechar(); return; }
        este.canal = canal; dueloTela(); dueloOi();
        este.pulso = setInterval(function () { if (duelo === este && (!este.rid || estadoTela !== 'jogo')) dueloOi(); }, 2000);
      }, function () { if (duelo === este) { duelo = null; dueloTela(); dueloAviso(t('Não deu para conectar. Veja se tem internet e tente de novo.', "Couldn't connect. Check the internet and try again.", 'No se ha podido conectar. Mira si hay internet y prueba otra vez.')); } });
  }
  function dueloSair() {
    if (!duelo) return;
    if (duelo.canal) { duelo.canal.mandar({ t: 'tchau', id: duelo.meuId }); var c = duelo.canal; setTimeout(function () { c.fechar(); }, 300); }
    clearInterval(duelo.pulso); duelo = null; dueloTela(); dueloAviso('');
  }
  $('dueloNome').value = pref.nomeDuelo || '';
  $('btDueloCriar').addEventListener('click', function () { Som.iniciar(); dueloConectar(DU.codigoNovo(), true); });
  $('btDueloEntrar').addEventListener('click', function () {
    var cod = DU.codigo($('dueloCodigo').value);
    if (!cod) { dueloAviso(t('O código tem 6 letras (ex.: ABCDEF).', 'The code has 6 letters (e.g. ABCDEF).', 'El código tiene 6 letras (p. ej., ABCDEF).')); return; }
    Som.iniciar(); dueloConectar(cod, false);
  });
  $('btDueloSair').addEventListener('click', dueloSair);
  $('btDueloConvite').addEventListener('click', function () {
    if (!duelo) return;
    var url = location.origin + location.pathname + '?duelo=' + duelo.cod, txt = t('Vem correr comigo no Vruuum! Código ', 'Come race with me in Vruuum! Code ', '¡Ven a correr conmigo en Vruuum! Código ') + duelo.cod;
    if (navigator.share) navigator.share({ title: 'Vruuum!', text: txt, url: url }).catch(function () { /* cancelou */ });
    else if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + url).then(function () { dueloAviso(t('Convite copiado! Cole na conversa.', 'Invite copied! Paste it in the chat.', '¡Invitación copiada! Pégala en la conversación.')); });
  });
  window.addEventListener('pagehide', function () { if (duelo && duelo.canal) duelo.canal.mandar({ t: 'tchau', id: duelo.meuId }); });
  (function () {   // abriu pelo convite (?duelo=ABCDEF): já deixa o código pronto e o painel aberto
    var m = /[?&]duelo=([A-Za-z]{6})\b/.exec(location.search); if (!m || !DU) return;
    $('dueloCodigo').value = m[1].toUpperCase(); modo.quantos = 2; modo.onde = 'cel';
  })();

  // ---------- TV com os celulares como controle (1.27.0; canal "tv-<código>" do duelo.js) ----------
  var tvc = null, ctlc = null;
  function tvStatus() {
    if (!tvc) return;
    var nomes = [0, 1].map(function (k) { return t('Jogador ', 'Player ', 'Jugador ') + (k + 1) + (tvc.ctl[k] ? ' ✓' : t(': esperando…', ': waiting…', ': esperando…')); });
    $('tvStatus').textContent = (tvc.canal ? '' : t('Conectando… ', 'Connecting… ', 'Conectando… ')) + nomes.join(' · ');
  }
  function tvReceber(m) {
    if (!tvc || m.t !== 'ctl') return;
    var agora = performance.now(), k = tvc.ctl[0] && tvc.ctl[0].id === m.id ? 0 : tvc.ctl[1] && tvc.ctl[1].id === m.id ? 1 : -1;
    if (k < 0) {   // celular novo: pega a primeira vaga livre
      k = !tvc.ctl[0] ? 0 : !tvc.ctl[1] ? 1 : -1;
      if (k < 0) { tvc.canal.mandar({ t: 'vaga', id: dueloId, alvo: m.id, j: -1 }); return; }
      tvc.ctl[k] = { id: m.id, d: 0, v: 0, p: m.p, pAnt: m.p, g: m.g, gAnt: m.g, r: m.r || 0, rAnt: m.r || 0, visto: agora };
      tvc.canal.mandar({ t: 'vaga', id: dueloId, alvo: m.id, j: k }); Som.tocar('mundo');
      if (tvc.ctl[0] && tvc.ctl[1]) { tvc.dupla = true; if (estadoTela === 'menu') escolher(2, 'tv'); }
      tvStatus();
    }
    var s = tvc.ctl[k]; s.d = m.d; s.p = m.p; s.g = m.g; s.r = m.r || 0; s.visto = agora;
    if (s.g > s.gAnt) {   // tocou em Começar no celular
      s.gAnt = s.g;
      var dois = !!(tvc.ctl[0] && tvc.ctl[1]);
      if (estadoTela === 'menu' && modo.quantos === 2 && !dois) { $('tvStatus').textContent = tvc.ctl[0] ? t('Falta o Jogador 2: conecte o outro celular ou toque em 1 jogador.', 'Player 2 is missing: connect the other phone or tap 1 player.', 'Falta el Jugador 2: conecta el otro móvil o pulsa 1 jugador.') : t('Falta o Jogador 1: conecte o outro celular ou toque em 1 jogador.', 'Player 1 is missing: connect the other phone or tap 1 player.', 'Falta el Jugador 1: conecta el otro móvil o pulsa 1 jugador.'); return; }
      if (estadoTela === 'menu' || estadoTela === 'fim') { escolher(dois ? 2 : 1, 'tv'); iniciarCorrida(); }
    }
  }
  function ehBruxa(k) { return estadoTela === 'jogo' && estado && estado.jogadores[k] && estado.jogadores[k].mod.bruxa ? 1 : 0; }
  // the QR code: the phone's camera opens the game already as the controller of this TV
  function tvQr(cod) {
    var q = $('tvQr'), link = location.origin + location.pathname + '?controle=' + cod + (DU.LOCAL ? '&teste' : '');
    function desenhar() {
      var g = window.qrcode(0, 'M'); g.addData(link, 'Byte'); g.make();
      var n = g.getModuleCount(), e = 6, c = q.getContext('2d'); q.width = q.height = (n + 8) * e;
      c.fillStyle = '#fff'; c.fillRect(0, 0, q.width, q.height); c.fillStyle = '#000';
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (g.isDark(y, x)) c.fillRect((x + 4) * e, (y + 4) * e, e, e);
      q.setAttribute('data-link', link); q.hidden = false;
    }
    if (window.qrcode) { desenhar(); return; }
    var s = document.createElement('script'); s.src = '../libs/qrcode.js'; s.onload = desenhar; document.head.appendChild(s);   // no QR code: the 6 letters are still there
  }
  function tvAbrir() {
    if (tvc || !DU) return;
    var cod = DU.codigoNovo(), este = tvc = { cod: cod, canal: null, ctl: [null, null] };
    $('tvCod').textContent = t('Código da TV: ', 'TV code: ', 'Código de la tele: ') + cod; tvStatus(); tvQr(cod);
    DU.abrir(cod, tvReceber, function () { if (tvc === este) { este.caiu = true; $('tvStatus').textContent = t('A internet caiu. Toque de novo em 📺 Esta é a TV.', 'The internet dropped. Tap 📺 This is the TV again.', 'Se ha caído internet. Pulsa otra vez 📺 Esta es la tele.'); } }, true)
      .then(function (canal) {
        if (tvc !== este) { canal.fechar(); return; }
        este.canal = canal; tvStatus();
        este.pulso = setInterval(function () {   // a cada 2 s: lembra cada celular de quem ele é; quem sumiu libera a vaga
          var agora = performance.now();
          [0, 1].forEach(function (k) { var s = este.ctl[k]; if (!s) return; if (agora - s.visto > 6000) { este.ctl[k] = null; tvStatus(); if (este.dupla && estadoTela === 'menu') { este.dupla = false; escolher(1, 'tv'); } } else canal.mandar({ t: 'vaga', id: dueloId, alvo: s.id, j: k, b: ehBruxa(k) }); });
        }, 2000);
      }, function () { if (tvc === este) { tvc = null; $('tvStatus').textContent = t('Não deu para conectar. Veja se tem internet e tente de novo.', "Couldn't connect. Check the internet and try again.", 'No se ha podido conectar. Mira si hay internet y prueba otra vez.'); } });
  }
  function tvFechar() { if (!tvc) return; clearInterval(tvc.pulso); if (tvc.canal) tvc.canal.fechar(); tvc = null; $('tvCod').textContent = ''; $('tvStatus').textContent = ''; }
  $('btTvControles').addEventListener('click', function () { Som.tocar('clique'); if (tvc && tvc.caiu) tvFechar(); escolher(modo.quantos, 'tv', true); });
  // ----- o celular que vira controle (1.44.0: volante; ficha docs/specs/vruuum-volante-tv.md) -----
  function ctlEnviar() { if (!ctlc || !ctlc.canal) return; ctlc.canal.mandar({ t: 'ctl', id: dueloId, d: ctlc.d, p: ctlc.p, g: ctlc.g, r: ctlc.r }); ctlc.mandou = performance.now(); ctlc.dMandado = ctlc.d; }
  // 20 times a second: reads the lean, turns the wheel and sends only what changed (or a sign of life every 0.4 s)
  function ctlPasso() {
    var c = ctlc; if (!c) return;
    var agora = performance.now(), mandar = agora - c.mandou > 400;
    if (mov.temSensor()) {
      if (!c.sensor) { c.sensor = agora; mov.zerar(); mov.calibrar(); if (!c.escolheu) ctlModo('volante'); }
      else if (!c.pronto && agora - c.sensor > 400) { c.pronto = true; mov.fimCalibrar(); }
    } else if (!c.escolheu && c.modo === 'volante' && agora - c.inicio > 1500) ctlModo('botoes');
    if (c.modo === 'volante') {
      c.d = Math.round(mov.direcao() * 50) / 50; $('ctlRoda').style.transform = 'rotate(' + Math.round(c.d * 75) + 'deg)';
      if (mov.pulou()) { c.p++; tremer([20]); mandar = true; }
    }
    if (mandar || c.d !== c.dMandado) ctlEnviar();
  }
  function ctlModo(m) {
    ctlc.modo = m; ctlc.d = 0; $('controle').setAttribute('data-modo', m);
    $('ctlModo').textContent = m === 'volante' ? t('🎮 Botões', '🎮 Buttons', '🎮 Botones') : t('🚗 Volante', '🚗 Wheel', '🚗 Volante');
    $('ctlDica').textContent = m === 'volante' ? t('Incline o celular para virar. Um toquinho para cima pula!', 'Lean the phone to steer. A little flick up jumps!', 'Inclina el móvil para girar. ¡Un toquecito hacia arriba salta!')
      : mov.temSensor() ? '' : t('Este aparelho não sente a inclinação: use os botões.', "This device can't feel leaning: use the buttons.", 'Este dispositivo no nota la inclinación: usa los botones.');
  }
  function ctlQuem(txt, cor) { $('ctlQuem').textContent = txt; $('ctlQuem').style.color = cor || ''; }
  function ctlReceber(m) {
    if (!ctlc || m.t !== 'vaga' || m.alvo !== dueloId) return;
    if (m.j < 0) { ctlQuem(t('Esta TV já tem dois controles.', 'This TV already has two controllers.', 'Esta tele ya tiene dos mandos.')); return; }
    if (ctlc.j !== m.j) { ctlc.j = m.j; tremer([60]); }
    $('ctlRaio').hidden = !m.b;
    ctlQuem('🎮 ' + t('Jogador ', 'Player ', 'Jugador ') + (m.j + 1), m.j ? '#3ee8ff' : '#ffd166');
  }
  function ctlConectar(doLink) {
    var cod = DU && DU.codigo(typeof doLink === 'string' ? doLink : $('controleCodigo').value);
    if (!cod) { $('controleStatus').textContent = t('O código da TV tem 6 letras (ex.: ABCDEF).', 'The TV code has 6 letters (e.g. ABCDEF).', 'El código de la tele tiene 6 letras (p. ej., ABCDEF).'); return; }
    var este = ctlc = { cod: cod, canal: null, j: null, d: 0, p: 0, g: 0, r: 0, inicio: performance.now(), mandou: 0 };
    telaCheia(true);   // leaning must not turn the screen
    ligarMovimento(); ctlModo('volante'); $('ctlRaio').hidden = true; Som.musica(false);   // the sound is the TV's
    este.pulso = setInterval(ctlPasso, 50);
    tela('controle'); ctlQuem(t('Conectando à TV…', 'Connecting to the TV…', 'Conectando a la tele…'));
    if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (l) { este.trava = l; }).catch(function () { /* ok */ });
    DU.abrir(cod, ctlReceber, function () { if (ctlc === este) ctlQuem(t('A internet caiu. Toque em Parar e conecte de novo.', 'The internet dropped. Tap Stop and connect again.', 'Se ha caído internet. Pulsa Dejar y conecta otra vez.')); }, true)
      .then(function (canal) {
        if (ctlc !== este) { canal.fechar(); return; }
        este.canal = canal; ctlQuem(t('Esperando a TV…', 'Waiting for the TV…', 'Esperando a la tele…'));
        ctlEnviar();
      }, function () { if (ctlc === este) ctlQuem(t('Não deu para conectar. Veja se tem internet e o código.', "Couldn't connect. Check the internet and the code.", 'No se ha podido conectar. Mira si hay internet y el código.')); });
  }
  function ctlSair() {
    if (!ctlc) return;
    clearInterval(ctlc.pulso); if (ctlc.canal) ctlc.canal.fechar(); if (ctlc.trava) try { ctlc.trava.release(); } catch (e) { /* ok */ }
    ctlc = null; tvDoLink = null; telaCheia(false); Som.musica(true); tela('menu'); montarMenu();
  }
  $('btSerControle').addEventListener('click', function () { Som.tocar('clique'); escolher(modo.quantos, 'tv', false); });
  $('btControleEntrar').addEventListener('click', ctlConectar);
  $('ctlSair').addEventListener('click', ctlSair);
  $('ctlModo').addEventListener('click', function () { if (!ctlc) return; ctlc.escolheu = true; ctlModo(ctlc.modo === 'volante' ? 'botoes' : 'volante'); ctlEnviar(); });
  $('ctlComecar').addEventListener('click', function () { if (!ctlc) return; ctlc.g++; ctlEnviar(); tremer([40]); });
  [['ctlEsq', -1], ['ctlDir', 1]].forEach(function (b) {   // segurar = virar; soltar = reto
    var el = $(b[0]);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!ctlc) return; ctlc.d = b[1]; el.classList.add('apertado'); ctlEnviar(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { el.addEventListener(ev, function () { if (ctlc && ctlc.d === b[1]) { ctlc.d = 0; ctlEnviar(); } el.classList.remove('apertado'); }); });
  });
  [['ctlPular', 'p'], ['ctlRaio', 'r']].forEach(function (b) {
    var el = $(b[0]);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!ctlc) return; ctlc[b[1]]++; ctlEnviar(); tremer([20]); el.classList.add('apertado'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { el.addEventListener(ev, function () { el.classList.remove('apertado'); }); });
  });

  // ---------- começo ----------
  $('ver').textContent = 'v' + APP_VERSION;
  // nome da música tocando, com autor e licença (as gravadas são CC BY-SA: o crédito aparece aqui)
  Som.aoTrocarMusica(function (i) { $('tocando').textContent = '🎵 ' + i.nome + ' — ' + i.autor + (i.licenca ? ' (' + i.licenca + ')' : ''); pintarMusica(i); });
  // navegação padrão (../navegacao.js): 🏠 Início volta ao menu (da corrida e do fim); o Voltar do celular faz o mesmo
  // (a barra cuida do histórico: este jogo não mexia nele); 🚪 Saída sai do jogo, perguntando antes no meio da corrida
  if (window.BolinhoNav) BolinhoNav.iniciar({ jogo: 'vruuum', cuidarDoVoltar: true,
    noInicio: function () { return estadoTela !== 'jogo' && estadoTela !== 'fim' && !(EX && EX.screen.open()); }, irParaInicio: function () { if (!(EX && EX.screen.hide())) irMenu(); },
    emAndamento: function () { return estadoTela === 'jogo' && rodando; } });
  // trocaram o idioma na estante (outra aba): o menu troca na hora; o que é desenhado na corrida, na próxima corrida
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function (c) { lingua = c; traduzir(); pintarEtapa(); if (montado) marcar(); pintarMusica(Som.listaMusicas()[Som.musicaAtual()]); });
  lerBordas();
  $('btSom').textContent = $('btSomJogo').textContent = Som.ligado() ? '🔊' : '🔇';
  traduzir(); pintarEtapa();
  pintarMusica(Som.listaMusicas()[Som.musicaAtual()]);
  try { iniciarDemo(); } catch (e) { demo = null; }   // apresentação: se algo falhar, fica a tela de entrada parada
  if (TV) setTimeout(function () { try { $('btEntrar').focus(); } catch (e) { /* ok */ } }, 200);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* sem modo offline */ });
})();

/* Botão "📲 Instalar" do Bolinho de Chuva: o cartão abre o jogo com ?instalar=1 e só então carrega a barra
   "Instalar o aplicativo" (instalar.js, na raiz do repositório kids). Quem só quer jogar não baixa nada a mais. */
(function () {
  if (!/[?&]instalar\b/.test(location.search) || location.protocol === 'file:') return;
  var s = document.createElement('script');
  s.src = '../instalar.js';
  s.setAttribute('data-nome', window.VruuumEdicao ? VruuumEdicao.nome : 'Vruuum!'); s.setAttribute('data-icone', 'icone-192.png');
  s.setAttribute('data-so-com', 'instalar'); s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
  document.body.appendChild(s);
})();
