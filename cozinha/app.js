/* Cozinha — telas, vila (mini-jogos de cada lugar), cesta, cozinha passo a passo, receita pronta e progresso.
   Regras sem tela ficam em logica.js; receitas, lugares e níveis em dados.js; desenhos em desenhos.js.
   Guarda só neste aparelho: preferências ("bolinho:cozinha:pref") e receitas feitas com as estrelas
   ("bolinho:cozinha:progresso"), em localStorage, sempre com try/catch.
   ?teste no endereço: tempos de espera bem curtos e frutas já maduras (usado pelos testes automáticos). */
(function () {
  'use strict';
  var APP_VERSION = '0.22.0';
  var APP_UPDATED = '31/Dez/2026';
  var D = window.CozinhaDados, L = window.CozinhaLogica, ART = window.CozinhaDesenhos, C = window.CozinhaCenas;
  var RAPIDO = /[?&]teste\b/.test(location.search);
  var V = RAPIDO ? 0.12 : 1;   // multiplica os tempos de espera
  var VA = RAPIDO && !/[?&]devagar\b/.test(location.search) ? 0.12 : 1;   // tempo das animações (?teste&devagar = de verdade)
  // "reduzir movimento" no aparelho: as cenas ficam paradas (sem voo, sem partícula, sem balanço)
  // movimento (v0.11.2): o botão 🎬 do jogo manda (pref.movimento); sem escolha, segue o aparelho ("remover animações")
  function calmo() {
    if (pref && pref.movimento === true) return false;
    if (pref && pref.movimento === false) return true;
    return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function aparelhoPedeCalma() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function aplicarMovimento() { document.documentElement.classList.toggle('parado', calmo()); var b = document.getElementById('btMovimento'); if (b) b.setAttribute('aria-pressed', String(!calmo())); }
  function $(id) { return document.getElementById(id); }
  function qs(el, s) { return el.querySelector(s); }
  function qsa(el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); }
  function icone(id) { return ART.icone(id); }
  function emojiDe(id) { var x = D.ingrediente[id] || D.utensilio[id]; return x && x.e ? x.e + ' ' : ''; }
  function embaralhar(l) { var a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  // ---------- preferências, idioma e progresso ----------
  var CH_PREF = 'bolinho:cozinha:pref', CH_PROG = 'bolinho:cozinha:progresso';
  function ler(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var pref = ler(CH_PREF, {}) || {};
  // o idioma é escolhido só na estante (🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES, ../idioma.js) e não fica mais guardado aqui
  var lingua = window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt';
  delete pref.lingua;
  if (typeof pref.voz !== 'boolean') pref.voz = true;
  if (typeof pref.efeitos !== 'boolean') pref.efeitos = true;
  if (!D.nivel[pref.nivel]) pref.nivel = 'facil';
  // família à mesa (v0.8.0): quem vai comer ("eu" sempre); fica guardado; o nível limita quantos (logica.maxPessoas)
  if (!Array.isArray(pref.familia)) pref.familia = ['eu'];
  pref.familia = ['eu'].concat(pref.familia.filter(function (x) { return x !== 'eu' && D.pessoa[x]; }));
  function familiaDoNivel(nivel) { var m = L.maxPessoas(nivel), l = pref.familia.slice(); while (l.length > m) l.splice(1, 1); return l; }
  function salvarPref() { gravar(CH_PREF, pref); }
  aplicarMovimento();
  var prog = ler(CH_PROG, null);
  if (!prog || typeof prog !== 'object' || !prog.r) prog = { r: {} };
  function estrelasDe(rec, nivel) { return (prog.r[rec] && prog.r[rec][nivel]) || 0; }
  function salvarProgresso(rec, nivel, est) {
    prog.r[rec] = prog.r[rec] || {};
    prog.r[rec][nivel] = Math.max(prog.r[rec][nivel] || 0, est);
    prog.feitas = (prog.feitas || 0) + 1;
    gravar(CH_PROG, prog);
  }

  // orders of the family and rewards (rewards.js): what the child chose goes to every 3D scene through window.CozinhaLook
  var CH_PREM = 'bolinho:cozinha:premios', Rew = window.CozinhaRewards, Alb = window.CozinhaAlbum;
  var prem = (function () { var v = null; try { v = localStorage.getItem(CH_PREM); } catch (e) { /* ok */ } return Rew.read(v, function (s) { return Rew.total(prog, s); }); })();
  window.CozinhaLook = prem.wear;
  function estrelasTotal() { return Rew.total(prog, prem); }
  function guardarPremios() { gravar(CH_PREM, prem); }

  // the game in progress stays on the device, to continue later (save.js); in the kitchen it is saved between steps
  var CH_PART = 'bolinho:cozinha:partida', Save = window.CozinhaSave;
  function lerPartida() { var v = null; try { v = localStorage.getItem(CH_PART); } catch (e) { /* ok */ } return v ? Save.unpack(v, D, L, Date.now()) : null; }
  function guardarPartida() { if (jogo && !jogo.acabou && !(atual === 'cozinha' && jogo.cz && jogo.cz.fase === 'acao')) try { localStorage.setItem(CH_PART, Save.pack(jogo, Date.now(), atual)); } catch (e) { /* ok */ } }
  function apagarPartida() { try { localStorage.removeItem(CH_PART); } catch (e) { /* ok */ } }
  ['pagehide', 'visibilitychange'].forEach(function (k) { window.addEventListener(k, function () { if (atual === 'mapa' || atual === 'lugar' || atual === 'cozinha') guardarPartida(); }, true); });

  function en() { return lingua === 'en'; }
  var IX = { pt: 0, en: 1, es: 2 };
  // texto no idioma escolhido: t('português', 'English', 'español'); sem o espanhol, cai no português
  function t(pt, ing, esp) { return lingua === 'en' ? ing : lingua === 'es' && esp != null ? esp : pt; }
  function tx(o) { return o[lingua] != null ? o[lingua] : o.pt; }
  function ix(lista) { var v = lista[IX[lingua]]; return v != null ? v : lista[0]; }   // listas [pt, en, es]
  function traduzir() {
    document.documentElement.lang = { pt: 'pt-BR', en: 'en', es: 'es' }[lingua];
    qsa(document, '[data-t]').forEach(function (el) { el.textContent = ix(el.getAttribute('data-t').split('|')); });
    qsa(document, '[data-rotulo]').forEach(function (el) { var r = ix(el.getAttribute('data-rotulo').split('|')); el.setAttribute('aria-label', r); if (el.hasAttribute('title')) el.title = r; });
    // nome do jogo letra por letra: Mão na Massa / My Little Big Chef / Manos a la Masa (cada palavra junta; quebra linha entre palavras)
    qsa(document, '.logo[data-logo]').forEach(function (el) {
      var nome = ix(el.getAttribute('data-logo').split('|'));
      el.setAttribute('aria-label', nome); el.textContent = '';
      nome.split(' ').forEach(function (w, i) {
        if (i) el.appendChild(document.createTextNode(' '));
        var p = el.appendChild(document.createElement('span')); p.className = 'palavra';
        w.split('').forEach(function (c) { p.appendChild(document.createElement('span')).textContent = c; });
      });
    });
    document.title = ix(qs(document, '.logo[data-logo]').getAttribute('data-logo').split('|')) + ' — Bolinho de Chuva · SolverONE';
    $('versao').textContent = t('Versão ', 'Version ', 'Versión ') + APP_VERSION + ' · ' + (en() ? 'Dec/30/2026' : lingua === 'es' ? '30/dic/2026' : APP_UPDATED) +
      t(' · Músicas: Kevin MacLeod (incompetech.com), CC BY · ', ' · Music: Kevin MacLeod (incompetech.com), CC BY · ', ' · Música: Kevin MacLeod (incompetech.com), CC BY · ');
    var a = document.createElement('a'); a.href = 'CREDITOS.md'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t('créditos', 'credits', 'créditos'); $('versao').appendChild(a);
    $('btVoz').setAttribute('aria-pressed', String(pref.voz)); $('btEfeitos').setAttribute('aria-pressed', String(pref.efeitos));
    $('btEfeitos').textContent = pref.efeitos ? '🔔' : '🔕';
  }

  // ---------- sons (feitos na hora, sem arquivo) e voz ----------
  var Som = (function () {
    var ctx = null;
    function c() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
    function nota(f, ini, dur, tipo, vol) {
      var a = c(); if (!a) return;
      var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + ini;
      o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    var SONS = {
      pega: function () { nota(660, 0, 0.12, 'triangle'); nota(990, 0.08, 0.16, 'triangle'); },
      ok: function () { nota(523, 0, 0.14); nota(659, 0.1, 0.14); nota(784, 0.2, 0.22); },
      erro: function () { nota(240, 0, 0.18, 'triangle', 0.12); nota(200, 0.14, 0.22, 'triangle', 0.1); },
      toque: function () { nota(880, 0, 0.06, 'square', 0.05); },
      moeda: function () { nota(1320, 0, 0.08, 'square', 0.06); nota(1760, 0.07, 0.12, 'square', 0.06); },
      fisgou: function () { for (var i = 0; i < 5; i++) nota(1400 - i * 90, i * 0.05, 0.04, 'square', 0.04); },
      agua: function () { nota(700, 0, 0.09, 'sine', 0.12); nota(420, 0.05, 0.16, 'sine', 0.1); },
      fim: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { nota(f, i * 0.12, 0.25, 'triangle', 0.16); }); }
    };
    return { toca: function (n) { if (pref.efeitos && SONS[n]) try { SONS[n](); } catch (e) { /* sem som */ } }, acordar: c };
  })();
  // jeito (opcional): rate, pitch, voz (uma voz do aparelho), fila (true = espera a fala anterior acabar).
  // Devolve a fala (SpeechSynthesisUtterance) ou null quando a voz está desligada ou o aparelho não fala.
  function falar(txt, jeito) {
    if (!pref.voz || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return null;
    try {
      var limpo = String(txt).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').trim();
      if (!limpo) return null;
      jeito = jeito || {};
      if (!jeito.fila) speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(limpo); u.lang = window.BolinhoIdioma ? BolinhoIdioma.voz() : 'pt-BR'; u.rate = jeito.rate || 0.95;
      if (jeito.pitch) u.pitch = jeito.pitch;
      if (jeito.voz) u.voice = jeito.voz;
      if (window.Trilha) { Trilha.volume(0.3); u.onend = u.onerror = soltarMusica; }
      speechSynthesis.speak(u);
      return u;
    } catch (e) { return null; /* sem voz */ }
  }
  // a música só volta ao normal quando ninguém mais está falando (as falas da vovó podem vir em fila)
  function soltarMusica() {
    setTimeout(function () { try { if (speechSynthesis.speaking || speechSynthesis.pending) return; } catch (e) { /* ok */ } Trilha.volume(null); }, 150);
  }
  // voz da Dona Cida (a vovozinha vizinha): a melhor voz FEMININA da língua do jogo (pt-BR, en-US ou es-ES primeiro;
  // nunca uma voz de outra língua: sem voz da língua, a fala vai só com u.lang). Nomes e códigos
  // conhecidos: femininas (Luciana, Francisca, Maria, Vitória, Fernanda, Thalita, Leila, Raquel, Camila, "feminina",
  // "female", Google português do Brasil no computador; no Android, pt-br-x-afs e pt-br-x-pte) e masculinas (Daniel,
  // Antônio, Ricardo, Felipe, "masculina", "male"; no Android, pt-br-x-ptd e pt-br-x-ptz), que só entram se não houver outra.
  // Voz masculina ou desconhecida (ex.: a voz padrão do Samsung): fala mais fininha (tom 1,45) e devagar (0,88) para
  // soar como uma vovó. A família pode trocar no 👵🔁 (gira entre as vozes do aparelho e fica guardada).
  var vozes = [], CH_VOZ = 'bolinho:cozinha:voz-vovo';
  function lerVozes() { try { vozes = speechSynthesis.getVoices() || []; } catch (e) { vozes = []; } }
  if (window.speechSynthesis) { lerVozes(); try { speechSynthesis.addEventListener('voiceschanged', lerVozes); } catch (e) { /* ok */ } setTimeout(lerVozes, 300); }
  var FEMININA = /female|femin|mulher|woman|luciana|francisca|fernanda|vit[oó]ria|\bmaria\b|joana|raquel|helo[ií]sa|camila|thalita|leila|let[ií]cia|samantha|karen|victoria|zira|susan|serena|moira|tessa|fiona|allison|\bava\b|jenny|\baria\b|google portugu[eê]s|google us english|pt-br-x-(afs|pte)\b|pt-pt-x-(sfs|jfb)\b|m[oó]nica|paulina|helena|\blaura\b|elvira|sabina|dalia|marisol|google espa[nñ]ol/i;
  var MASCULINA = /\bmale\b|mascul|homem|\bman\b|daniel|ant[oô]nio|ricardo|felipe|\bjo[aã]o\b|\bpaulo\b|duarte|cristiano|f[aá]bio|\bfred\b|\balex\b|\btom\b|\breed\b|\brocko\b|\beddy\b|grandpa|ralph|albert|bruce|\bdavid\b|\bmark\b|\bguy\b|pt-br-x-(ptd|ptz)\b|pt-pt-x-(jmn|pmj)\b|\bjorge\b|\bdiego\b|\bjuan\b|\bcarlos\b|\bpablo\b|\bra[uú]l\b|[aá]lvaro|enrique/i;
  function generoVoz(v) { var n = (v.name || '') + ' ' + (v.voiceURI || ''); return MASCULINA.test(n) ? 'm' : FEMININA.test(n) ? 'f' : '?'; }
  // as vozes da língua do jogo, da melhor para a vovó à pior: pt-BR antes de outro pt (en-US, es-ES); feminina, desconhecida, masculina
  function vozesDaLingua() {
    if (!vozes.length) lerVozes();
    var lg = lingua, certa = { pt: 'pt-br', en: 'en-us', es: 'es-es' }[lingua], NOTA = { f: 0, '?': 1, m: 2 };
    var norm = function (v) { return String(v.lang || '').toLowerCase().replace('_', '-'); };
    return vozes.filter(function (v) { return norm(v).indexOf(lg) === 0; }).map(function (v, i) { return { v: v, i: i, n: (norm(v) === certa ? 0 : 3) + NOTA[generoVoz(v)] }; })
      .sort(function (a, b) { return a.n - b.n || a.i - b.i; }).map(function (x) { return x.v; });
  }
  function vozGuardada() { var g = ler(CH_VOZ, {}) || {}; return g[lingua] || null; }
  function vozDaVovo() {
    var lista = vozesDaLingua(), nome = vozGuardada();
    return lista.filter(function (v) { return v.name === nome; })[0] || lista[0] || null;
  }
  // v0.6.1: em português a Dona Cida fala com a VOZ GRAVADA (voz/cida-*.mp3, voz feminina "Dora" do Kokoro, licença
  // Apache 2.0; CREDITOS.md): é sempre de mulher, em qualquer aparelho, e funciona sem internet. É o padrão; o 👵🔁 passa
  // para as vozes do aparelho e volta para a gravada. Em inglês e em espanhol: a voz de mulher do aparelho, daquela língua
  // (as gravações são em português).
  var GRAVADA = 'gravada';
  function usaGravada() { return lingua === 'pt' && (vozGuardada() || GRAVADA) === GRAVADA; }
  var somVovo = null, filaVovo = [];
  // toca a frase gravada (chave = voz/cida-<chave>.mp3). fila: espera a anterior acabar. aoFim: quando terminar.
  // Se o arquivo não tocar (aparelho sem suporte), devolve false e quem chamou usa a voz do aparelho.
  function tocarVovo(chave, fila, aoFim, seFalhar) {
    if (!window.Audio) return false;
    if (fila && somVovo && !somVovo.ended && !somVovo.paused) { filaVovo.push([chave, aoFim, seFalhar]); return true; }
    pararVovo();
    var a = new Audio('voz/cida-' + chave + '.mp3'); somVovo = a;
    if (window.Trilha) Trilha.volume(0.3);
    var fim = function () {
      if (somVovo !== a) return;
      somVovo = null; if (aoFim) aoFim();
      var prox = filaVovo.shift();
      if (prox) tocarVovo(prox[0], false, prox[1], prox[2]); else if (window.Trilha) Trilha.volume(null);
    };
    // não tocou (arquivo que não abriu, aparelho que não deixa): fala com a voz do aparelho
    var falhou = function () { if (somVovo !== a) return; if (seFalhar) { var f = seFalhar; seFalhar = null; f(); } fim(); };
    a.addEventListener('ended', fim); a.addEventListener('error', falhou);
    try { var pr = a.play(); if (pr && pr.catch) pr.catch(falhou); } catch (e) { falhou(); }
    return true;
  }
  function pararVovo() {
    filaVovo = [];
    if (somVovo) { var a = somVovo; somVovo = null; try { a.pause(); } catch (e) { /* ok */ } if (window.Trilha) Trilha.volume(null); }
  }
  function jeitoVovo(v) { return v && generoVoz(v) === 'f' ? { rate: 0.9, pitch: 1.2 } : { rate: 0.88, pitch: 1.45 }; }
  // 👵🔁 trocar a voz da vovó: passa para a próxima voz do aparelho (só as da língua escolhida), guarda e fala uma frase de exemplo
  function trocarVozVovo() {
    var lista = vozesDaLingua(), g = ler(CH_VOZ, {}) || {}, k = lingua;
    // em português a primeira opção é a voz gravada; depois cada voz do aparelho
    var opcoes = (lingua === 'pt' ? [GRAVADA] : []).concat(lista.map(function (v) { return v.name; }));
    if (!opcoes.length) { aviso(t('👵 Este aparelho não tem outra voz nesta língua.', '👵 This device has no other voice in this language.', '👵 Este dispositivo no tiene otra voz en este idioma.'), 2600, true); return; }
    var agora = usaGravada() ? GRAVADA : (vozDaVovo() || {}).name, i = opcoes.indexOf(agora);
    var nova = opcoes[(i + 1) % opcoes.length];
    g[k] = nova; gravar(CH_VOZ, g);
    if (opcoes.length < 2) aviso(t('👵 Este aparelho só tem esta voz. Ela fala mais fininha para parecer uma vovó.', '👵 This device only has this voice. It speaks a bit higher to sound like a grandma.', '👵 Este dispositivo solo tiene esta voz. Habla más agudito para parecer una abuelita.'), 3200, true);
    else aviso(t('👵 Voz da vovó: ', "👵 Grandma's voice: ", '👵 Voz de la abuelita: ') + (nova === GRAVADA ? t('gravada da Dona Cida', "Mrs. Cida's recorded voice", 'grabada de doña Cida') : nova) + ' (' + (opcoes.indexOf(nova) + 1) + '/' + opcoes.length + ')', 2600, true);
    if (nova === GRAVADA) { tocarVovo('exemplo'); return; }
    var vz = lista.filter(function (v) { return v.name === nova; })[0], j = jeitoVovo(vz), v = pref.voz; pref.voz = true;
    falar(t('Oi, meu bem! Assim está boa a minha voz de vovó?', 'Hello, sweetie! Does my grandma voice sound nice like this?', '¡Hola, cariño! ¿Te gusta así mi voz de abuelita?'), { rate: j.rate, pitch: j.pitch, voz: vz });
    pref.voz = v;
  }

  // ---------- telas e o Voltar do celular ----------
  var atual = 'entrada', pilha = [];
  function mostrar(id) {
    if (atual === 'lugar' && id !== 'lugar') limparLugar();
    if (atual === 'cozinha' && id !== 'cozinha') limparCozinha();
    if (atual === 'pronto' && id !== 'pronto') { fotoDoAlbum(); pararMenino(); }
    if (atual === 'premios' && id !== 'premios' && previa) { previa.fechar(); previa = null; }
    if (atual === 'mapa' && id !== 'mapa' && window.Cidade3D) Cidade3D.pausar();
    qsa(document, '.tela').forEach(function (s) { s.classList.toggle('ativa', s.id === id); });
    atual = id; window.scrollTo(0, 0); medirCesta();
    if (id === 'mapa') {
      desenharMapa();
      if (jogo && jogo.seguir) { var sg = jogo.seguir; jogo.seguir = null; setTimeout(function () { if (atual === 'mapa' && jogo) irPara(sg); }, 700); }
    }
    if (id === 'cozinha' && jogo && jogo.cz) { if (jogo.cz.fase === 'feito') proximo(); else desenharCozinha(); }
    if (id === 'mapa' || id === 'lugar') guardarPartida();
    if (id === 'menu') { desenharMenu(); mostrarEscolhida(); }
    if (id === 'premios') abrirPremios();
    if (id === 'album') desenharAlbum();
  }
  // a receita do ▶ Cozinhar fica à vista na fileira das receitas (no celular a fileira corre para o lado)
  function mostrarEscolhida() {
    var f = $('receitas'), b = qs(f, '.escolhida');
    if (!b || f.scrollWidth <= f.clientWidth + 1) return;
    var l = b.offsetLeft - f.offsetLeft;
    if (l < f.scrollLeft || l + b.offsetWidth > f.scrollLeft + f.clientWidth) f.scrollLeft = Math.max(0, l - 8);
  }
  function ir(id) { if (id === atual) return; pilha.push(atual); try { history.pushState({ cozinha: pilha.length }, ''); } catch (e) { /* sem histórico */ } mostrar(id); }
  function voltar() { if (pilha.length) history.back(); else mostrar('menu'); }
  window.addEventListener('popstate', function () {
    if (atual === 'pronto') { pilha = []; mostrar('menu'); return; }
    mostrar(pilha.length ? pilha.pop() : 'menu');
  });
  qsa(document, '.voltar').forEach(function (b) { b.addEventListener('click', voltar); });
  // navegação padrão (../navegacao.js): 🏠 Início volta à escolha da receita (tira do histórico as telas de dentro, para o
  // Voltar do celular sair do jogo a partir dali); o ← de cada tela continua voltando um passo; 🚪 Saída sai do jogo
  function irAoMenu() {
    if (atual === 'pronto') { history.back(); return; }
    var i = pilha.lastIndexOf('menu');
    if (i < 0) { pilha = []; mostrar('menu'); return; }
    var n = pilha.length - i; pilha.length = i + 1; history.go(-n);
  }
  if (window.BolinhoNav) BolinhoNav.iniciar({ jogo: 'cozinha', noInicio: function () { return atual === 'entrada' || atual === 'menu' || atual === 'desligado'; }, irParaInicio: irAoMenu,
    emAndamento: function () { return !!jogo && (atual === 'mapa' || atual === 'lugar' || atual === 'cozinha'); } });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'GoBack') && atual !== 'entrada' && atual !== 'menu') { e.preventDefault(); voltar(); } });

  if (window.SolverRecursos && !SolverRecursos.ligado('cozinha', true)) { traduzir(); $('desligado').hidden = false; mostrar('desligado'); return; }

  // ---------- aviso rápido ----------
  var tAviso = null;
  function aviso(txt, ms, semVoz) {
    var a = $('aviso'); a.textContent = txt; a.hidden = false; a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra');
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.hidden = true; }, ms || 2600);
    if (!semVoz && jogo && jogo.cfg.id === 'facil') falar(txt);
  }

  // ---------- entrada e menu ----------
  $('iconeEntrada').innerHTML = ART.S.app;
  // capa: comidas de verdade (fotos) pulando em onda acima do ícone
  qs($('entrada'), '.enfeite').innerHTML = ['cenoura', 'morango', 'ovo', 'queijo', 'banana', 'tomate', 'peixe', 'leite'].map(function (id, i) { return ART.imgFoto(id, 'onda').replace('class="ic', 'style="--i:' + i + '" class="ic'); }).join('');
  $('btEntrar').addEventListener('click', function () {
    Som.acordar();
    try { if (window.matchMedia && matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); } catch (e) { /* ok */ }
    withPeople(enter);
  });
  // the modelled people (people3d.js) may still be on their way: the game goes on when they are ready, or after 5 s with whoever arrived
  function withPeople(go) {
    var P = window.People3D; if (!P || P.estado() === 'ready') return go();
    var bt = $('btEntrar'), done = false, end = function () { if (done) return; done = true; bt.classList.remove('esperando'); bt.removeAttribute('aria-busy'); go(); };
    bt.classList.add('esperando'); bt.setAttribute('aria-busy', 'true'); P.pronto.then(end, end); setTimeout(end, 5000);
  }
  function enter() {
    // a capa não fica no histórico: o Voltar do celular na escolha da receita sai do jogo
    mostrar('menu');
    // o aparelho pede menos movimento e a família ainda não escolheu: pergunta uma vez (nos testes, não)
    if (!RAPIDO && pref.movimento == null && aparelhoPedeCalma()) setTimeout(function () {
      abrirDialogo('<div class="ing-foto emoji" aria-hidden="true">🎬</div><h3 id="dialogoTitulo">' + t('Ligar as animações do jogo?', 'Turn on the game animations?', '¿Encender las animaciones del juego?') + '</h3>' +
        '<p>' + t('Este celular está pedindo menos movimento. No jogo, as animações ajudam a brincar: o cozinheirinho anda pela vila, os carros passam e a comida cai na tigela. Dá para mudar depois no botão 🎬.', 'This phone asks for less motion. In the game, animations help kids play: the little chef walks around the village, cars drive by and food drops into the bowl. You can change it later with the 🎬 button.', 'Este móvil pide menos movimiento. En el juego, las animaciones ayudan a jugar: el cocinerito camina por el pueblo, pasan los coches y la comida cae en el bol. Puedes cambiarlo luego con el botón 🎬.') + '</p>' +
        '<div class="linha-botoes"><button type="button" class="grande verde" data-acao="ligar">' + t('🎬 Ligar as animações', '🎬 Turn them on', '🎬 Encenderlas') + '</button><button type="button" class="medio" data-acao="parado">' + t('Deixar parado', 'Keep it still', 'Dejarlo quieto') + '</button></div>',
        function (a) { if (a === 'fora') return; pref.movimento = a === 'ligar'; salvarPref(); aplicarMovimento(); });
    }, 400);
  }
  $('btVoz').addEventListener('click', function () { pref.voz = !pref.voz; salvarPref(); traduzir(); aviso(pref.voz ? t('🗣️ Voz ligada', '🗣️ Voice on', '🗣️ Voz activada') : t('🗣️ Voz desligada', '🗣️ Voice off', '🗣️ Voz desactivada'), 1500, true); if (!pref.voz && window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* ok */ } });
  $('btEfeitos').addEventListener('click', function () { pref.efeitos = !pref.efeitos; salvarPref(); traduzir(); Som.toca('toque'); });
  $('btVozVovo').addEventListener('click', trocarVozVovo);
  // 🎬 animações do jogo (v0.11.2): liga e desliga, e fica guardado
  $('btMovimento').addEventListener('click', function () {
    pref.movimento = calmo(); salvarPref(); aplicarMovimento(); Som.toca('toque');
    aviso(calmo() ? t('🎬 Animações desligadas', '🎬 Animations off', '🎬 Animaciones apagadas') : t('🎬 Animações ligadas!', '🎬 Animations on!', '🎬 ¡Animaciones encendidas!'), 1600, true);
  });

  // ---------- janela (diálogo) bonita: ingrediente tocado, pergunta das animações ----------
  var fecharDialogoCb = null;
  function abrirDialogo(html, aoFechar) {
    $('dialogoCorpo').innerHTML = html; $('dialogo').hidden = false; fecharDialogoCb = aoFechar || null;
    var c = qs($('dialogo'), '.dialogo-caixa'); c.classList.remove('entra'); void c.offsetWidth; c.classList.add('entra');
    var b = qs($('dialogo'), '[data-acao]'); if (b) b.focus();
  }
  function fecharDialogo(acao) {
    if ($('dialogo').hidden) return;
    $('dialogo').hidden = true; var cb = fecharDialogoCb; fecharDialogoCb = null; if (cb) cb(acao);
  }
  $('dialogo').addEventListener('click', function (e) {
    var b = e.target.closest('[data-acao]');
    if (b) { Som.toca('toque'); fecharDialogo(b.getAttribute('data-acao')); }
    else if (e.target === $('dialogo')) fecharDialogo('fora');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('dialogo').hidden) { e.stopPropagation(); fecharDialogo('fora'); } }, true);
  // o ingrediente tocado (cesta, ficha, "daqui ainda falta"): foto grande, nome, quanto já tem, onde achar e de onde vem
  function mostrarIngrediente(id) {
    var g = D.ingrediente[id]; if (!g) return;
    var r = jogo ? L.resumo(jogo.precisa, jogo.cesta).filter(function (x) { return x.id === id; })[0] : null;
    var onde = L.lugaresDe(id).map(function (l) { return '<li>' + D.lugar[l].e + ' ' + tx(D.lugar[l]) + '</li>'; }).join('');
    var conta = r ? (r.falta ? t('Você tem ' + r.tem + ' de ' + r.precisa + '. Falta ' + r.falta + '.', 'You have ' + r.tem + ' of ' + r.precisa + '. ' + r.falta + ' to go.', 'Tienes ' + r.tem + ' de ' + r.precisa + '. Falta' + (r.falta > 1 ? 'n ' : ' ') + r.falta + '.')
      : t('✅ Já tem tudo: ' + r.tem + ' de ' + r.precisa + '!', '✅ You have it all: ' + r.tem + ' of ' + r.precisa + '!', '✅ ¡Ya lo tienes todo: ' + r.tem + ' de ' + r.precisa + '!')) : '';
    abrirDialogo('<div class="ing-foto' + (ART.render(id) ? ' render' : '') + '"><img src="' + (ART.render(id) || ART.foto(id)) + '" alt=""></div><h3 id="dialogoTitulo">' + L.nomeIng(id, lingua) + '</h3>' +
      (conta ? '<p class="ing-conta' + (r && !r.falta ? ' ok' : '') + '">' + conta + '</p>' : '') +
      '<p class="ing-onde-t">' + t('Onde achar:', 'Where to find it:', 'Dónde encontrarlo:') + '</p><ul class="ing-onde">' + onde + '</ul>' +
      (g.fato ? '<p class="ing-fato">💡 ' + ix(g.fato) + '</p>' : '') +
      '<button type="button" class="grande verde" data-acao="ok">' + t('👍 Entendi', '👍 Got it', '👍 Entendido') + '</button>');
    falar(L.nomeIng(id, lingua));
  }
  ['cestaMapa', 'cestaLugar', 'recIngredientes', 'lugarPrecisa'].forEach(function (k) {
    $(k).addEventListener('click', function (e) {
      var el = e.target.closest('[data-ing]'); if (!el || !this.contains(el)) return;
      Som.toca('toque'); mostrarIngrediente(el.getAttribute('data-ing'));
    });
    $(k).addEventListener('keydown', function (e) {
      var el = e.target.closest('[data-ing]'); if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); mostrarIngrediente(el.getAttribute('data-ing'));
    });
  });
  $('btAjuda').addEventListener('click', function () { var a = $('ajuda'); a.hidden = !a.hidden; $('btAjuda').setAttribute('aria-expanded', String(!a.hidden)); });

  // v0.12.5 (dono, 20/Nov/2026: "o jogar tem que estar sempre lá, com alguma opção padrão, visível"): o ▶ Cozinhar fica
  // sempre à vista com a receita da última vez (ou a primeira); tocar num cartão continua abrindo a receita direto.
  // No celular em pé tudo cabe sem rolar a página: as receitas viram uma fileira dupla que corre para o lado.
  function recPadrao() { return D.receita[pref.rec] ? pref.rec : D.RECEITAS[0].id; }
  function desenharMenu() {
    var nv = D.nivel[pref.nivel], rp = recPadrao(), fila = $('receitas'), x = fila.scrollLeft;
    $('niveis').innerHTML = D.NIVEIS.map(function (n) {
      return '<button type="button" class="nivel n-' + n.id + '" data-nivel="' + n.id + '" role="radio" aria-checked="' + (pref.nivel === n.id) + '">' +
        '<span class="nv-e">' + n.e + '</span><span class="nv-n">' + tx(n) + '</span><span class="nv-t">' + ix(n.txt) + '</span></button>';
    }).join('');
    $('nivelTexto').textContent = nv.e + ' ' + ix(nv.txt);
    fila.innerHTML = D.RECEITAS.map(function (r) {
      var e = estrelasDe(r.id, pref.nivel);
      return '<button type="button" class="rec' + (r.id === rp ? ' escolhida' : '') + '" data-rec="' + r.id + '" style="--c:' + r.cor + ';--i:' + D.RECEITAS.indexOf(r) + '">' +
        '<span class="rec-e rec-foto" aria-hidden="true"><img src="' + ART.foto(r.id) + '" alt="" draggable="false" decoding="async"></span><span class="rec-n">' + tx(r) + '</span>' +
        '<span class="rec-est" aria-label="' + e + t(' estrelas', ' stars', ' estrellas') + '">' + '⭐'.repeat(e) + '<span class="apagada">' + '☆'.repeat(3 - e) + '</span></span></button>';
    }).join('');
    fila.scrollLeft = x;
    desenharMural();
    var r = D.receita[rp];
    $('btCozinhar').innerHTML = '<span class="ic-foto" aria-hidden="true"><img src="' + ART.foto(r.id) + '" alt="" draggable="false"></span>' +
      '<span class="cz-t">' + t('▶ Cozinhar', '▶ Cook', '▶ Cocinar') + '<b>' + tx(r) + '</b></span>';
    var sv = lerPartida(), bc = $('btContinuar'); bc.hidden = !sv; $('menu').classList.toggle('com-partida', !!sv);
    if (sv) bc.innerHTML = '<span class="ic-foto" aria-hidden="true"><img src="' + ART.foto(sv.game.rec.id) + '" alt="" draggable="false"></span><span class="cz-t">' + t('▶ Continuar', '▶ Continue', '▶ Continuar') + '<b>' + tx(sv.game.rec) + '</b></span>';
  }
  // the order of the family, the rewards and the album, in one line of the menu
  function desenharMural() {
    var o = Rew.order(prem, prog, D), n = estrelasTotal(), feitas = D.RECEITAS.filter(function (r) { return prog.r[r.id]; }).length;
    $('btPedido').innerHTML = '<span class="mp-foto" aria-hidden="true"><img src="' + ART.foto(o.rec) + '" alt="" draggable="false"></span><span class="mp-t">💌 ' + Rew.sentence(o, D, lingua) + '</span><span class="mp-mais" aria-hidden="true">+⭐</span>';
    $('btPremios').innerHTML = '<span aria-hidden="true">🎁</span><b>⭐' + n + '</b>'; $('btAlbum').innerHTML = '<span aria-hidden="true">📖</span><b>' + feitas + '/' + D.RECEITAS.length + '</b>';
  }
  $('btPedido').addEventListener('click', function () {
    var o = Rew.order(prem, prog, D); Som.toca('toque'); guardarPremios();
    if (familiaDoNivel(pref.nivel).indexOf(o.who) < 0) { pref.familia = L.alternarPessoa(familiaDoNivel(pref.nivel), o.who, pref.nivel); salvarPref(); }
    falar(Rew.sentence(o, D, lingua)); abrirReceita(o.rec);
  });
  $('btPremios').addEventListener('click', function () { Som.toca('toque'); ir('premios'); });
  $('btAlbum').addEventListener('click', function () { Som.toca('toque'); ir('album'); });

  // ---------- rewards: the preview in 3D and the four rows ----------
  var previa = null;
  function abrirPremios() {
    var c = $('previa'), tem = !!(window.Wardrobe3D && Wardrobe3D.suportado()); c.hidden = !tem; c.innerHTML = ''; desenharPremios();
    if (tem && !previa) previa = Wardrobe3D.abrir(c, { calmo: calmo() });
  }
  function desenharPremios(aviso3) {
    var n = estrelasTotal(), p = Rew.next(n), nomes = { apron: ['Avental', 'Apron', 'Delantal'], hat: ['Chapéu', 'Hat', 'Gorro'], car: ['Carro', 'Car', 'Coche'], home: ['Casa', 'House', 'Casa'] }, emoji = { apron: '🥼', hat: '👒', car: '🚗', home: '🏠' };
    var sinal = { 'hat-chef': '👨‍🍳', 'hat-bow': '🎀', 'hat-cap': '🧢', 'hat-ears': '🐱', 'hat-crown': '👑', 'home-plain': '🏠', 'home-flags': '🎏', 'home-fountain': '⛲', 'home-balloons': '🎈' };
    $('premiosTotal').textContent = '⭐ ' + n;
    $('premiosProximo').textContent = aviso3 || (p ? t('Faltam ' + (p.stars - n) + ' ⭐ para abrir: ' + ix(p.name), (p.stars - n) + ' ⭐ to go for: ' + ix(p.name), 'Faltan ' + (p.stars - n) + ' ⭐ para abrir: ' + ix(p.name)) : t('Você abriu todos os prêmios! 🏆', 'You opened every reward! 🏆', '¡Has abierto todos los premios! 🏆'));
    $('premiosLista').innerHTML = Rew.GROUPS.map(function (g) {
      return '<div class="pr-grupo" role="radiogroup" aria-label="' + ix(nomes[g]) + '"><span class="pr-nome"><i aria-hidden="true">' + emoji[g] + '</i>' + ix(nomes[g]) + '</span>' + Rew.ITEMS.filter(function (i) { return i.group === g; }).map(function (i) {
        var ok = i.stars <= n, on = prem.wear[g] === i.id;
        return '<button type="button" class="pr-item' + (ok ? '' : ' fechado') + (i.id === 'apron-dots' ? ' bolinhas' : '') + '" role="radio" aria-checked="' + on + '" data-item="' + i.id + '" style="--c:' + i.color + '" aria-label="' + ix(i.name) + (ok ? '' : ' · ' + i.stars + t(' estrelas', ' stars', ' estrellas')) + '"><span aria-hidden="true">' + (sinal[i.id] || (g === 'car' ? '🚘' : '')) + '</span>' + (ok ? '' : '<b aria-hidden="true">⭐' + i.stars + '</b>') + '</button>';
      }).join('') + '</div>';
    }).join('');
  }
  $('premiosLista').addEventListener('click', function (e) {
    var b = e.target.closest('[data-item]'); if (!b) return; var i = Rew.item(b.getAttribute('data-item')), n = estrelasTotal();
    if (!Rew.wear(prem, i.id, n)) { Som.toca('toque'); desenharPremios('🔒 ' + ix(i.name) + ': ' + t('faltam ' + (i.stars - n) + ' ⭐', (i.stars - n) + ' ⭐ to go', 'faltan ' + (i.stars - n) + ' ⭐')); return; }
    Som.toca('pega'); guardarPremios(); window.CozinhaLook = prem.wear; window.dispatchEvent(new Event('cozinha-look')); desenharPremios('✔ ' + ix(i.name)); if (previa) previa.mudar(i.group);
    var nb = qs($('premiosLista'), '[data-item="' + i.id + '"]'); if (nb) nb.focus();
  });

  // ---------- album: one picture for each recipe ----------
  function dataBonita(d) { var p = String(d || '').split('-'), M = ix([['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']])[+p[1] - 1]; return !M ? '' : en() ? M + '/' + p[2] + '/' + p[0] : p[2] + '/' + M + '/' + p[0]; }
  function desenharAlbum() {
    Alb.all().then(function (tem) {
      $('albumTotal').textContent = D.RECEITAS.filter(function (r) { return tem[r.id] || prog.r[r.id]; }).length + '/' + D.RECEITAS.length;
      $('albumLista').innerHTML = D.RECEITAS.map(function (r) {
        var d = tem[r.id], feita = d || prog.r[r.id], est = Math.max.apply(null, ['facil', 'medio', 'dificil'].map(function (n) { return estrelasDe(r.id, n); }));
        return '<button type="button" class="figurinha' + (feita ? ' feita' : '') + '" data-fig="' + r.id + '" style="--c:' + r.cor + '"><span class="fg-foto" aria-hidden="true"><img src="' + (d && /^data:image\//.test(d.url) ? d.url : ART.foto(r.id)) + '" alt="" draggable="false">' + (feita ? '' : '<i>?</i>') + '</span><span class="fg-n">' + tx(r) + '</span><span class="fg-d">' + (feita ? '⭐'.repeat(est) + (d ? ' ' + dataBonita(d.day) : '') : t('Falta fazer', 'Not made yet', 'Falta por hacer')) + '</span></button>';
      }).join('');
    });
  }
  $('albumLista').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fig]'); if (!b) return; var id = b.getAttribute('data-fig'); Som.toca('toque');
    Alb.all().then(function (tem) {
      var d = tem[id]; if (!d) { abrirReceita(id); return; }
      abrirDialogo('<div class="fg-grande"><img src="' + qs(b, 'img').src + '" alt=""></div><h3 id="dialogoTitulo">' + tx(D.receita[id]) + '</h3><p class="ing-conta ok">' + '⭐'.repeat(d.stars) + ' ' + dataBonita(d.day) + '</p><button type="button" class="grande verde" data-acao="ok">' + t('👍 Que delícia!', '👍 Yummy!', '👍 ¡Qué rico!') + '</button>');
    });
  });
  // the picture of the dish just made: the table in 3D with everybody happy, or the photo of the dish
  var paraAlbum = null;
  function fotoDoAlbum() {
    if (!paraAlbum) return; clearTimeout(paraAlbum.t); var p = paraAlbum; paraAlbum = null; var W = 480, H = 420, src = null; try { src = mesa ? mesa.foto(W, H) : null; } catch (e) { src = null; }
    var im = new Image(); im.onload = function () {
      var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), k = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
      var url; try { url = c.toDataURL('image/jpeg', 0.8); } catch (e) { return; } Alb.put(p.rec, { url: url, day: p.day, stars: p.stars, family: p.family });
    }; im.src = src || ART.foto(p.rec);
  }

  $('niveis').addEventListener('click', function (e) { var b = e.target.closest('[data-nivel]'); if (!b) return; pref.nivel = b.getAttribute('data-nivel'); salvarPref(); Som.toca('toque'); desenharMenu(); });
  $('receitas').addEventListener('click', function (e) { var b = e.target.closest('[data-rec]'); if (!b) return; Som.toca('toque'); abrirReceita(b.getAttribute('data-rec')); });
  $('btContinuar').addEventListener('click', function () {
    var sv = lerPartida(); if (!sv) { desenharMenu(); return; }
    Som.toca('toque'); jogo = sv.game; prepararPartida(); ir('mapa');
    if (sv.screen === 'cozinha') { $('czTitulo').innerHTML = ART.imgFoto(jogo.rec.id, 'ic-titulo') + ' ' + tx(jogo.rec); ir('cozinha'); }
  });
  $('btCozinhar').addEventListener('click', function () { Som.toca('toque'); abrirReceita(recPadrao()); });

  // ---------- ficha da receita (antes de sair para buscar) ----------
  var recEscolhida = null;
  function abrirReceita(id) {
    var r = D.receita[id], nv = D.nivel[pref.nivel]; recEscolhida = id; pref.rec = id; salvarPref();
    $('recTitulo').textContent = tx(r);
    $('recPrato').innerHTML = '<img src="' + ART.foto(r.id) + '" alt="" draggable="false">'; $('recPrato').style.setProperty('--c', r.cor);
    $('recNivel').textContent = nv.e + ' ' + t('Nível ', 'Level: ', 'Nivel: ') + tx(nv);
    desenharFicha();
    ir('receita');
  }
  // o que depende de quem vai comer: rostos da família, porção, ingredientes (quantidades) e moedas
  function desenharFicha() {
    var r = D.receita[recEscolhida], nv = D.nivel[pref.nivel], fam = familiaDoNivel(nv), fator = L.fatorDe(fam.length), max = L.maxPessoas(nv);
    $('recFamilia').innerHTML = D.FAMILIA.map(function (f) {
      var on = fam.indexOf(f.id) >= 0;
      return '<button type="button" class="fam-bt' + (on ? ' on' : '') + '" data-pessoa="' + f.id + '" aria-pressed="' + on + '"' + (f.id === 'eu' ? ' disabled' : '') + '>' + C.pessoa(f, null, true) + '<span>' + tx(f) + '</span></button>';
    }).join('');
    var n = fam.length;
    $('recPorcao').textContent = t('🍽️ Para ' + n + (n > 1 ? ' pessoas' : ' pessoa') + (fator > 1 ? ' · receita x' + fator : '') + ' (até ' + max + ' neste nível)',
      '🍽️ For ' + n + (n > 1 ? ' people' : ' person') + (fator > 1 ? ' · recipe x' + fator : '') + ' (up to ' + max + ' on this level)',
      '🍽️ Para ' + n + (n > 1 ? ' personas' : ' persona') + (fator > 1 ? ' · receta x' + fator : '') + ' (hasta ' + max + ' en este nivel)');
    $('recIngredientes').innerHTML = L.ingredientesDoNivel(r, nv, fator).map(function (x, i) {
      var onde = L.lugaresDe(x.id).map(function (l) { return D.lugar[l].e; }).join(' ');
      return '<li style="--i:' + i + '" data-ing="' + x.id + '" role="button" tabindex="0">' + icone(x.id) + '<span class="q">' + L.nomeQtd(x.id, x.q, lingua) + '</span><span class="onde" title="' + t('onde achar', 'where to find', 'dónde encontrarlo') + '">' + onde + '</span></li>';
    }).join('');
    var m = L.moedasIniciais(r, nv, fator);
    var bolsa = nv.moedas ? t('Você tem 💰 ' + m + ' moedas', 'You have 💰 ' + m + ' coins', 'Tienes 💰 ' + m + ' monedas') : t('Hoje o mercadinho é de graça! 🎁', 'Today the shop is free! 🎁', '¡Hoy la tienda es gratis! 🎁');
    bolsa += t(' e 💛 ' + nv.favores + ' favores da vizinha.', ' and 💛 ' + nv.favores + ' favors from the neighbor.', ' y 💛 ' + nv.favores + ' favores de la vecina.');
    if (nv.tempo) bolsa += t(' ☀️ Tente terminar antes do sol se pôr.', ' ☀️ Try to finish before sunset.', ' ☀️ Intenta terminar antes de que se ponga el sol.');
    $('recBolsa').textContent = bolsa;
    $('recPassos').textContent = t('👩‍🍳 ' + L.passosDoNivel(r, nv).length + ' passos na cozinha.', '👩‍🍳 ' + L.passosDoNivel(r, nv).length + ' steps in the kitchen.', '👩‍🍳 ' + L.passosDoNivel(r, nv).length + ' pasos en la cocina.');
  }
  $('recFamilia').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pessoa]'); if (!b || b.disabled) return;
    var antes = familiaDoNivel(pref.nivel).length;
    pref.familia = L.alternarPessoa(familiaDoNivel(pref.nivel), b.getAttribute('data-pessoa'), pref.nivel); salvarPref();
    Som.toca(familiaDoNivel(pref.nivel).length > antes ? 'pega' : 'toque');
    desenharFicha();
    var nb = qs($('recFamilia'), '[data-pessoa="' + b.getAttribute('data-pessoa') + '"]'); if (nb) { nb.classList.add('pulou'); nb.focus(); }
  });
  $('btBuscar').addEventListener('click', function () { novoJogo(recEscolhida, pref.nivel); ir('mapa'); });

  // ---------- partida ----------
  var jogo = null, tSol = null;
  function novoJogo(recId, nivel) {
    var r = D.receita[recId], nv = D.nivel[nivel];
    var fam = familiaDoNivel(nv), fator = L.fatorDe(fam.length);
    jogo = { rec: r, nivel: nivel, cfg: nv, familia: fam, fator: fator, precisa: L.ingredientesDoNivel(r, nv, fator), passos: L.passosDoNivel(r, nv), cesta: {},
      moedas: L.moedasIniciais(r, nv, fator), favores: nv.favores, pendente: null, erros: 0, inicio: Date.now(), imprevistoFeito: false, cz: null, pos: 'casa', rua: [false, false, false, false, false, false], estrelinhas: 0 };
    prepararPartida();
  }
  function prepararPartida() {
    var r = jogo.rec, nv = jogo.cfg;
    ultimaPega = 0; seguidas = 0;
    clearInterval(tSol);
    $('sol').hidden = !nv.tempo;
    if (nv.tempo) tSol = setInterval(desenharCarteira, 1000);
    $('mapaTitulo').innerHTML = ART.imgFoto(r.id, 'ic-titulo') + ' ' + tx(r);
    desenharCesta();
  }
  function tempoRestante() { if (!jogo || !jogo.cfg.tempo) return null; return Math.max(0, jogo.cfg.tempo - (Date.now() - jogo.inicio) / 1000); }
  function desenharCarteira() {
    if (!jogo) return;
    var h = '';
    if (jogo.cfg.moedas) h += '<span class="moedas" title="' + t('moedas', 'coins', 'monedas') + '">💰 ' + jogo.moedas + '</span>';
    if (!jogo.cfg.moedas && jogo.estrelinhas) h += '<span class="estrelinhas" title="' + t('estrelinhas da rua', 'street stars', 'estrellitas de la calle') + '">⭐ ' + jogo.estrelinhas + '</span>';
    h += '<span class="favores" title="' + t('favores da vizinha', 'favors from the neighbor', 'favores de la vecina') + '">💛 ' + jogo.favores + '</span>';
    var r = tempoRestante();
    if (r != null) {
      var m = Math.floor(r / 60), s = Math.floor(r % 60);
      h += '<span class="relogio">' + (r > 0 ? '☀️ ' + m + ':' + (s < 10 ? '0' : '') + s : '🌙') + '</span>';
      var p = 1 - r / jogo.cfg.tempo;
      $('solBola').style.left = (p * 100) + '%'; $('solBola').textContent = r > 0 ? '☀️' : '🌙'; $('sol').classList.toggle('noite', r <= 0);
    }
    $('carteiraMapa').innerHTML = h; $('carteiraLugar').innerHTML = h;
  }
  function desenharCesta() {
    if (!jogo) return;
    var h = '<span class="cesta-ic" aria-hidden="true">🧺</span>' + L.resumo(jogo.precisa, jogo.cesta).map(function (r) {
      return '<span class="item' + (r.falta ? '' : ' ok') + '" data-ing="' + r.id + '" role="button" tabindex="0" aria-label="' + L.nomeIng(r.id, lingua, 2) + ': ' + r.tem + t(' de ', ' of ', ' de ') + r.precisa + '">' + icone(r.id) + '<b>' + r.tem + '/' + r.precisa + '</b><i class="ces-n">' + L.nomeIng(r.id, lingua).split(' de ').pop().split(' of ').pop() + '</i></span>';
    }).join('');
    $('cestaMapa').innerHTML = h; $('cestaLugar').innerHTML = h;
    medirCesta();
    var completa = L.completa(jogo.precisa, jogo.cesta);
    $('cestaMapa').classList.toggle('completa', completa); $('cestaLugar').classList.toggle('completa', completa);
    desenharCarteira();
  }
  // v0.12.3: a altura da cesta vai para o CSS (--cesta-alto), e a cidade ocupa exatamente o espaço que sobra em cima dela
  function medirCesta() {
    var c = qs(document, '.tela.ativa .cesta'), h = c ? Math.ceil(c.getBoundingClientRect().height) : 0;
    if (h) document.documentElement.style.setProperty('--cesta-alto', h + 'px');
  }
  window.addEventListener('resize', function () { requestAnimationFrame(medirCesta); });
  function textoFalta() {
    return L.faltando(jogo.precisa, jogo.cesta).map(function (r) { return emojiDe(r.id) + L.nomeQtd(r.id, r.falta, lingua); }).join(', ');
  }

  // voa um ícone até a cesta (ou até outro elemento), num arco, e chega com um "pop" e faíscas no item da cesta.
  // op: id (o item da cesta que dá o pop), atraso (ms), arco (px para cima), gira (graus), dur (ms).
  function voar(html, de, para, op) {
    op = op || {};
    try {
      var alvo = para || qs(document, '.tela.ativa .cesta'); if (!alvo || !de) return;
      var achar = function () { return (!para && op.id && qs(alvo, '.item[data-ing="' + op.id + '"]')) || (!para && qs(alvo, '.cesta-ic')) || alvo; };
      var a = de.getBoundingClientRect(), b = achar().getBoundingClientRect();
      var ax = a.left + a.width / 2, ay = a.top + a.height / 2, bx = b.left + b.width / 2, by = b.top + b.height / 2;
      var chegou = function () { var d = achar(); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); if (!para) { vibrar(12); balancar(alvo); } if (!calmo()) { var r = d.getBoundingClientRect(); C.faiscas(r.left + r.width / 2, r.top + r.height / 2, 6); } };
      if (calmo() || !Element.prototype.animate) { chegou(); return; }
      var v = document.createElement('div'); v.className = 'voando'; v.innerHTML = html;
      v.style.left = ax + 'px'; v.style.top = ay + 'px';
      document.body.appendChild(v);
      var dx = bx - ax, dy = by - ay, arco = op.arco != null ? op.arco : 90, gira = op.gira || 0, dur = op.dur || 820;
      var anim = v.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (dx * 0.45).toFixed(1) + 'px), calc(-50% + ' + (Math.min(0, dy) * 0.45 - arco).toFixed(1) + 'px)) scale(1.15) rotate(' + (gira / 2) + 'deg)', opacity: 1, offset: 0.45 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(.5) rotate(' + gira + 'deg)', opacity: 0.9 }
      ], { duration: dur, delay: op.atraso || 0, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' });
      anim.onfinish = function () { v.remove(); chegou(); };
      setTimeout(function () { if (v.parentNode) v.remove(); }, dur + (op.atraso || 0) + 600);
    } catch (e) { /* só enfeite */ }
  }
  // the basket swings when something lands in it
  function balancar(c) { if (calmo()) return; c.classList.remove('balanca'); void c.offsetWidth; c.classList.add('balanca'); clearTimeout(c._b); c._b = setTimeout(function () { c.classList.remove('balanca'); }, 620); }
  // chegou um ingrediente na cesta (já somado)
  function recebeu(id, de, op) {
    voar(icone(id), de, null, Object.assign({ id: id }, op || {})); Som.toca('pega'); festaSeguidas(de);
    var r = L.resumo(jogo.precisa, jogo.cesta).filter(function (x) { return x.id === id; })[0];
    var nome = emojiDe(id) + L.nomeIng(id, lingua);
    desenharCesta(); desenharPrecisa(); guardarPartida();
    if (L.completa(jogo.precisa, jogo.cesta)) aviso(t('🧺 Tudo na cesta! Volte para a vila e vá para 🏠 Casa cozinhar.', '🧺 Everything is in the basket! Go back to the village and head 🏠 Home to cook.', '🧺 ¡Todo está en la cesta! Vuelve al pueblo y ve a 🏠 Casa a cocinar.'), 3600);
    else if (!r) aviso(t('A receita não pede ' + nome + ', mas fica na cesta.', 'The recipe doesn\'t need ' + nome + ', but you can keep it in the basket.', 'La receta no lleva ' + nome + ', pero se queda en la cesta.'));
    else if (r.falta === 0) aviso(t('✅ Já tem ' + nome + ' que chega!', '✅ You have enough ' + nome + '!', '✅ ' + nome + ': ¡ya tienes lo que hace falta!'));
    else aviso('+1 ' + nome + ' · ' + t('falta ', 'still need ', r.falta > 1 ? 'faltan ' : 'falta ') + r.falta, 1800, true);
    ensinar(id);
    festejarLugar();
    seguirSePronto();
  }
  // 💡 o jogo também ensina: de onde vem cada coisa ("A banana nasce em cachos na bananeira!"). Fica escrito no
  // lugar; no Fácil, a voz lê na primeira vez de cada ingrediente (menos na casa da vizinha, onde quem fala é ela).
  function ensinar(id) {
    var g = D.ingrediente[id], el = document.querySelector('#jogoLugar .fato');
    if (!g || !g.fato || !el) return;
    el.textContent = '💡 ' + ix(g.fato); el.hidden = false;
    el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra');
    jogo.fatos = jogo.fatos || {};
    if (!jogo.fatos[id] && jogo.cfg.id === 'facil' && lugarAtual !== 'vizinha') falar(ix(g.fato), { fila: true });
    jogo.fatos[id] = true;
  }
  // pegou vários seguidos: x2!, x3!… (só festa)
  var ultimaPega = 0, seguidas = 0;
  function festaSeguidas(de) {
    var agora = Date.now(); seguidas = agora - ultimaPega < 2600 ? seguidas + 1 : 1; ultimaPega = agora;
    if (seguidas > 1 && de) subirTexto('x' + seguidas + '!', de.getBoundingClientRect(), Math.min(1.7, 1 + seguidas * 0.12));
  }
  function subirTexto(txt, r, tam) {
    var e = document.createElement('div'); e.className = 'sobe-texto'; e.textContent = txt; e.setAttribute('aria-hidden', 'true');
    e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = r.top + 'px'; e.style.setProperty('--tam', tam || 1); document.body.appendChild(e); setTimeout(function () { e.remove(); }, 1000);
  }
  // moedas da rua (mapa em 3D): no Médio e no Difícil valem 1 moeda; no Fácil são estrelinhas
  function pegarMoeda(i, x, y) {
    if (!jogo || jogo.rua[i]) return; jogo.rua[i] = true; Som.toca('moeda');
    if (jogo.cfg.moedas) jogo.moedas++; else jogo.estrelinhas++;
    desenharCarteira(); subirTexto(jogo.cfg.moedas ? '+1 💰' : '+1 ⭐', { left: x, width: 0, top: y - 20 }, 1.1); if (!calmo()) C.faiscas(x, y, 8);
  }
  function coletar(id, de, op) { L.por(jogo.cesta, id, 1); recebeu(id, de, op); }
  function erro() { if (jogo) jogo.erros++; Som.toca('erro'); if (atual === 'lugar' && window.Places3D && palco3D) Places3D.ajudar(); }
  // how long the child stays still before the hand comes to help
  function paciencia() { return (jogo.cfg.id === 'facil' ? 4000 : 7000) * V; }
  // a very short buzz on phones; it goes off with the sounds or with the animations
  function vibrar(p) { try { if (pref.efeitos && !calmo() && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ok */ } }
  // the last ingredient of this place: the cook jumps, the keeper waves and confetti falls
  function festejarLugar() {
    if (!lugarAtual || (L.lugaresUteis(jogo.precisa, jogo.cesta)[lugarAtual] || []).length) return;
    vibrar([18, 50, 18]); if (palco3D && window.Places3D) Places3D.festejar();
    if (calmo()) return; var r = $('jogoLugar').getBoundingClientRect();
    [0.2, 0.5, 0.8].forEach(function (k, i) { agendar(function () { C.faiscas(r.left + r.width * k, r.top + r.height * 0.3, 12); }, i * 160); });
  }

  // ---------- vila (v0.7.0): cidadezinha "3D" vista de cima, com ruas, e o cozinheirinho que anda até cada lugar ----------
  // Os lugares continuam botões (data-lugar) numa grade (2 colunas em pé, 4 deitado/tablet); cada um é um bloquinho
  // desenhado no vila.js. As ruas passam nos vãos: uma rua embaixo de cada fileira e ruas de cima a baixo entre as
  // colunas. O cozinheirinho começa na porta de casa e anda pelas ruas até a porta do lugar tocado; lá ele entra.
  // Missão: uma faixa diz o que buscar agora e onde (no Fácil e no Médio uma seta pula em cima do lugar). Depois de pegar
  // tudo de um lugar, no Fácil e no Médio ele segue sozinho para o próximo (e para casa, com a cesta cheia).
  var VI = window.CozinhaVila, andando = null;
  var NATUREZA = ['rio', 'pomar', 'horta', 'galinheiro', 'vaca'];
  // o próximo lugar da missão: primeiro a natureza (de graça, e o jogo ensina de onde vem), depois mercadinho e vizinha;
  // entre eles, o que tem mais coisas da lista
  function proximoLugar() {
    if (!jogo) return null;
    if (L.completa(jogo.precisa, jogo.cesta)) return 'casa';
    var u = L.lugaresUteis(jogo.precisa, jogo.cesta), ids = Object.keys(u);
    if (!jogo.cfg.moedas && u.mercado && !ids.some(function (l) { return NATUREZA.indexOf(l) >= 0; })) return 'mercado';
    ids.sort(function (a, b) {
      var na = NATUREZA.indexOf(a) >= 0 ? 0 : L.LOJAS.indexOf(a) >= 0 ? 1 : 2, nb = NATUREZA.indexOf(b) >= 0 ? 0 : L.LOJAS.indexOf(b) >= 0 ? 1 : 2;
      return na - nb || u[b].length - u[a].length || D.LUGARES.findIndex(function (l) { return l.id === a; }) - D.LUGARES.findIndex(function (l) { return l.id === b; });
    });
    if (jogo.favores <= 0) ids = ids.filter(function (l) { return l !== 'vizinha'; }).concat(ids.indexOf('vizinha') >= 0 ? ['vizinha'] : []);
    return ids[0] || null;
  }
  function textoMissao() {
    var prox = proximoLugar();
    if (prox === 'casa') return t('🧺 Tudo na cesta! Agora é ir para 🏠 Casa cozinhar!', '🧺 Everything is in the basket! Now head 🏠 Home to cook!', '🧺 ¡Todo está en la cesta! ¡Ahora ve a 🏠 Casa a cocinar!');
    if (!jogo.cfg.brilho || !prox) return t('📜 Falta: ', '📜 Still missing: ', '📜 Falta: ') + textoFalta();
    var u = L.lugaresUteis(jogo.precisa, jogo.cesta)[prox] || [], falt = L.faltando(jogo.precisa, jogo.cesta);
    var o = u.map(function (id) { var f = falt.filter(function (r) { return r.id === id; })[0]; return emojiDe(id) + L.nomeQtd(id, f.falta, lingua); }).join(', ');
    var l = D.lugar[prox];
    return t('👉 Agora: buscar ' + o + ' em ' + l.e + ' ' + l.pt, '👉 Now: get ' + o + ' at ' + l.e + ' ' + l.en, '👉 Ahora: busca ' + o + ' en ' + l.e + ' ' + l.es);
  }
  // cidade 3D de verdade (cidade3d.js, v0.12.0) quando o aparelho tem 3D; senão (ou com ?vila2d) a vila desenhada de antes
  // nos testes (?teste) fica a vila desenhada, para os testes antigos; ?teste&vila3d testa a cidade 3D
  // lavar as mãos em 3D (lavar3d.js); nos testes só com ?teste&lavar3d (os testes antigos usam a pia desenhada)
  function usaLavar3D() { return !!(window.Lavar3D && Lavar3D.suportado() && (!RAPIDO || /[?&]lavar3d\b/.test(location.search))); }
  // cozinha em 3D (cozinha3d.js); nos testes só com ?teste&cozinha3d
  function usaCozinha3D() { return !!(window.Cozinha3D && Cozinha3D.suportado() && (!RAPIDO || /[?&]cozinha3d\b/.test(location.search))); }
  // nomes curtos na cidade 3D (v0.12.1: os nomes compridos se encavalavam no celular)
  var CURTOS = { rio: ['Rio', 'River', 'Río'], pomar: ['Pomar', 'Orchard', 'Frutales'], horta: ['Horta', 'Garden', 'Huerta'], galinheiro: ['Galinheiro', 'Hen house', 'Gallinero'],
    vaca: ['Fazenda', 'Farm', 'Granja'], mercado: ['Mercado', 'Shop', 'Tienda'], padaria: ['Padaria', 'Bakery', 'Panadería'], feira: ['Feira', 'Market', 'Mercadillo'],
    vizinha: ['Dona Cida', 'Mrs. Cida', 'Doña Cida'], casa: ['Casa', 'Home', 'Casa'] };
  function nomeCurto(id) { return CURTOS[id] ? ix(CURTOS[id]) : tx(D.lugar[id]); }
  function usa3D() { return !!(window.Cidade3D && Cidade3D.suportado() && !/[?&]vila2d\b/.test(location.search) && (!RAPIDO || /[?&]vila3d\b/.test(location.search))); }
  window.addEventListener('cidade3d-pronta', function () { if (atual === 'mapa' && jogo) desenharMapa(); });
  // o aparelho apagou o 3D e não devolveu: a tela em que a criança está volta desenhada (stage3d.js)
  window.addEventListener('stage3d-lost', function () {
    if (!jogo) return;
    if (atual === 'mapa') desenharMapa(); else if (atual === 'lugar' && lugarAtual) abrirLugar(lugarAtual); else if (atual === 'cozinha' && jogo.cz) desenharCozinha(); else if (atual === 'pronto') porMesa();
  });
  // how full the basket is, 0 to 1: the light of the town follows it
  function cheia() { var q = 0, f = 0; L.resumo(jogo.precisa, jogo.cesta).forEach(function (x) { q += x.precisa; f += Math.min(x.precisa, x.tem); }); return q ? f / q : 0; }
  function desenharMapa() {
    if (!jogo) return;
    var uteis = L.lugaresUteis(jogo.precisa, jogo.cesta), completa = L.completa(jogo.precisa, jogo.cesta), prox = jogo.cfg.brilho ? proximoLugar() : null;
    $('missao').textContent = textoMissao();
    var botoes = D.LUGARES.map(function (l) {
      var aqui = jogo.cfg.brilho && uteis[l.id] ? uteis[l.id] : null;
      var extra = '';
      if (l.id === 'casa') extra = completa ? '<span class="brilho">✨</span>' : '';
      else if (aqui) extra = '<span class="brilho">✨</span><span class="aqui">' + aqui.slice(0, 4).map(function (id) { return icone(id); }).join('') + '</span>';
      if (prox === l.id) extra += '<span class="seta" aria-hidden="true">⬇️</span>';
      return '<button type="button" class="lugar l-' + l.id + (l.id === 'casa' && completa ? ' pronta' : '') + (aqui ? ' util' : '') + (prox === l.id ? ' proximo' : '') + '" data-lugar="' + l.id + '">' +
        '<span class="nome">' + (usa3D() ? nomeCurto(l.id) : tx(l)) + '</span>' + extra + '</button>';
    }).join('');
    if (usa3D()) {
      var vila = $('vila');
      vila.classList.add('vila3d'); $('mapa').classList.add('m3d');
      if (!qs(vila, '.cidade3d')) vila.innerHTML = '<div class="cidade3d" aria-hidden="true"></div><div class="rotulos"></div>' +
        '<div class="girar"><button type="button" class="mini" data-vista aria-label="' + t('Ver a cidade inteira', 'See the whole town', 'Ver todo el pueblo') + '">🗺️</button>' +
        '<button type="button" class="mini" data-girar="1" aria-label="' + t('Girar a cidade', 'Turn the town', 'Girar el pueblo') + '">⟳</button></div>';
      qs(vila, '.rotulos').innerHTML = botoes;
      desenharCesta();
      Cidade3D.montar(vila, { pos: jogo.pos || 'casa', aoTocar: function (id) { if (!jogo) return; Som.toca('toque'); irPara(id); }, instantaneo: calmo() || VA < 1, tarde: cheia(), moedas: jogo.rua, estrelas: !jogo.cfg.moedas, aoPegar: pegarMoeda,
        placas: { mercado: t('MERCADO', 'MARKET', 'MERCADO'), padaria: t('PADARIA', 'BAKERY', 'PANADERÍA') } });
      return;
    }
    $('vila').classList.remove('vila3d'); $('mapa').classList.remove('m3d');
    $('vila').innerHTML = '<svg class="ruas" aria-hidden="true" focusable="false"></svg>' + D.LUGARES.map(function (l) {
      var aqui = jogo.cfg.brilho && uteis[l.id] ? uteis[l.id] : null;
      var extra = '';
      if (l.id === 'casa') extra = completa ? '<span class="brilho">✨</span>' : '';
      else if (aqui) extra = '<span class="brilho">✨</span><span class="aqui">' + aqui.slice(0, 4).map(function (id) { return icone(id); }).join('') + '</span>';
      if (prox === l.id) extra += '<span class="seta" aria-hidden="true">⬇️</span>';
      return '<button type="button" class="lugar l-' + l.id + (l.id === 'casa' && completa ? ' pronta' : '') + (aqui ? ' util' : '') + (prox === l.id ? ' proximo' : '') + '" data-lugar="' + l.id + '">' +
        '<span class="cena" aria-hidden="true">' + VI.bloco(l.id) + '</span><span class="nome">' + tx(l) + '</span><span class="faz">' + ix(l.faz) + '</span>' + extra + '</button>';
    }).join('') +
      '<span class="nuvem n1" aria-hidden="true">' + VI.nuvem() + '</span><span class="nuvem n2" aria-hidden="true">' + VI.nuvem() + '</span>' +
      '<span class="carro" aria-hidden="true">' + VI.carro('#3aa0e8') + '</span><span class="boneco" aria-hidden="true">' + VI.boneco() + '</span>';
    desenharCesta();
    if (atual === 'mapa') { desenharRuas(); porNaPorta(jogo.pos || 'casa'); }   // na hora (a tela já está visível) e de novo no próximo quadro
    requestAnimationFrame(function () { if (atual === 'mapa' && jogo && !andando) { desenharRuas(); porNaPorta(jogo.pos || 'casa'); } });
  }
  // geometria da vila: porta de cada lugar (meio da rua embaixo dele) e as ruas de cima a baixo entre as colunas
  function geo() {
    var vila = $('vila'), bs = qsa(vila, '.lugar'), cs = getComputedStyle(vila), gapL = parseFloat(cs.rowGap) || 24, gapC = parseFloat(cs.columnGap) || 16;
    var portas = {}, xs = [], linhas = [];
    bs.forEach(function (b) {
      var x = b.offsetLeft + b.offsetWidth * 0.8, y = b.offsetTop + b.offsetHeight + gapL / 2;   // a porta fica à direita do nome
      portas[b.getAttribute('data-lugar')] = [x, y];
      if (linhas.indexOf(y) < 0) linhas.push(y);
      var dir = b.offsetLeft + b.offsetWidth + gapC / 2; if (xs.indexOf(dir) < 0) xs.push(dir);
    });
    xs.sort(function (a, b) { return a - b; }); xs.pop();   // a última coluna não tem rua à direita
    return { portas: portas, verticais: xs, linhas: linhas.sort(function (a, b) { return a - b; }), larg: vila.clientWidth, alt: vila.clientHeight, gapL: gapL };
  }
  function desenharRuas() {
    var vila = $('vila'), svg = qs(vila, '.ruas'); if (!svg || !qs(vila, '.lugar')) return;
    var g = geo(), w = g.larg, h = g.alt, rua = Math.max(12, g.gapL * 0.62), y0 = g.linhas[0], y1 = g.linhas[g.linhas.length - 1];
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('width', w); svg.setAttribute('height', h);
    var d = g.linhas.map(function (y) { return 'M6 ' + y + ' H' + (w - 6); }).join(' ') + ' ' + g.verticais.map(function (x) { return 'M' + x + ' ' + (y0 - (g.linhas.length > 1 ? 0 : 0)) + ' V' + y1; }).join(' ');
    svg.innerHTML = '<path d="' + d + '" stroke="#b8b0a2" stroke-width="' + (rua + 4) + '" stroke-linecap="round" fill="none"/>' +
      '<path d="' + d + '" stroke="#d9d3c7" stroke-width="' + rua + '" stroke-linecap="round" fill="none"/>' +
      '<path d="' + d + '" stroke="#fff" stroke-width="1.6" stroke-dasharray="7 7" fill="none" opacity=".9"/>';
    var carro = qs(vila, '.carro'); if (carro) { carro.style.top = (y0 - 13) + 'px'; carro.style.setProperty('--larg', w + 'px'); }
  }
  window.addEventListener('resize', function () { if (atual === 'mapa' && jogo && !andando && !$('vila').classList.contains('vila3d')) { desenharRuas(); porNaPorta(jogo.pos || 'casa'); } });
  function porNaPorta(id) {
    var bon = qs($('vila'), '.boneco'), p = geo().portas[id]; if (!bon || !p) return;
    bon.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; bon.classList.remove('anda', 'entra');
  }
  // anda pelas ruas até a porta do lugar e chama aoChegar. Com "reduzir movimento" ou nos testes rápidos, chega na hora.
  function andarAte(id, aoChegar) {
    if (usa3D() && qs($('vila'), '.cidade3d')) {
      jogo.pos = id; andando = id;
      Cidade3D.andar(id, function () { andando = null; if (atual === 'mapa') aoChegar(); });
      return;
    }
    var vila = $('vila'), bon = qs(vila, '.boneco'), g = geo(), de = g.portas[jogo.pos || 'casa'], ate = g.portas[id];
    jogo.pos = id;
    if (!bon || !de || !ate || calmo() || VA < 1 || !Element.prototype.animate) { aoChegar(); return; }
    var cam = [de];
    if (Math.abs(de[1] - ate[1]) > 2) {
      var vx = g.verticais.slice().sort(function (a, b) { return (Math.abs(de[0] - a) + Math.abs(a - ate[0])) - (Math.abs(de[0] - b) + Math.abs(b - ate[0])); })[0];
      if (vx == null) vx = de[0];
      cam.push([vx, de[1]], [vx, ate[1]]);
    }
    cam.push(ate);
    var dist = [0]; for (var i = 1; i < cam.length; i++) dist.push(dist[i - 1] + Math.abs(cam[i][0] - cam[i - 1][0]) + Math.abs(cam[i][1] - cam[i - 1][1]));
    var tot = dist[dist.length - 1] || 1, quadros = [], lado = 1;
    for (var k = 0; k < cam.length; k++) {
      var nl = k < cam.length - 1 && cam[k + 1][0] !== cam[k][0] ? (cam[k + 1][0] < cam[k][0] ? -1 : 1) : lado;
      var tr = function (l) { return 'translate(' + cam[k][0] + 'px,' + cam[k][1] + 'px) scaleX(' + l + ')'; };
      quadros.push({ offset: dist[k] / tot, transform: tr(lado) });
      if (nl !== lado) { quadros.push({ offset: dist[k] / tot, transform: tr(nl) }); lado = nl; }
    }
    andando = id; bon.classList.add('anda'); Som.toca('toque');
    var anim = bon.animate(quadros, { duration: Math.min(2600, 260 + tot / 0.22), easing: 'linear', fill: 'forwards' });
    anim.onfinish = function () {
      bon.style.transform = quadros[quadros.length - 1].transform; anim.cancel();
      bon.classList.remove('anda'); bon.classList.add('entra');
      setTimeout(function () { andando = null; if (atual === 'mapa') aoChegar(); }, 280);
    };
  }
  function irPara(id) {
    if (andando) return;
    var faz = function () { if (id === 'casa') irCasa(); else abrirLugar(id); };
    // em casa sem a cesta cheia: avisa na hora (não precisa andar até lá para saber)
    if (id === 'casa' && !L.completa(jogo.precisa, jogo.cesta)) { faz(); return; }
    andarAte(id, faz);
  }
  $('vila').addEventListener('click', function (e) {
    var gi = e.target.closest('[data-girar]'); if (gi && window.Cidade3D) { Cidade3D.girar(+gi.getAttribute('data-girar')); Som.toca('toque'); return; }
    if (e.target.closest('[data-vista]') && window.Cidade3D) { Cidade3D.vista(); Som.toca('toque'); return; }
    var b = e.target.closest('[data-lugar]'); if (!b || !jogo) return;
    Som.toca('toque');
    irPara(b.getAttribute('data-lugar'));
  });
  // depois de pegar tudo o que precisava de um lugar: no Fácil e no Médio volta à vila e segue sozinho para o próximo
  // lugar (ou para casa); no Difícil só volta à vila (a criança escolhe). Nos testes só com ?teste&seguir.
  var SEGUIR = !RAPIDO || /[?&]seguir\b/.test(location.search);
  function seguirSePronto() {
    if (!SEGUIR || !jogo || atual !== 'lugar' || !lugarAtual || jogo.saindo) return;
    if ((L.lugaresUteis(jogo.precisa, jogo.cesta)[lugarAtual] || []).length) return;
    var de = lugarAtual, prox = proximoLugar();
    jogo.saindo = true;
    agendar(function () {
      jogo.saindo = false;
      if (atual !== 'lugar' || lugarAtual !== de) return;
      jogo.seguir = jogo.cfg.brilho ? prox : null;
      if (prox) aviso(prox === 'casa' ? t('✔ Pronto aqui! Agora vamos para casa cozinhar! 🏠', '✔ Done here! Now let\'s go home to cook! 🏠', '✔ ¡Listo aquí! ¡Ahora vamos a casa a cocinar! 🏠')
        : t('✔ Pronto aqui! Agora: ', '✔ Done here! Next: ', '✔ ¡Listo aquí! Ahora: ') + D.lugar[prox].e + ' ' + tx(D.lugar[prox]), 2600, true);
      voltar();
    }, (de === 'vizinha' ? 3600 : de === 'mercado' ? 2400 : 1500) * V);
  }
  function irCasa() {
    if (!L.completa(jogo.precisa, jogo.cesta)) { aviso(t('Ainda falta: ', 'Still missing: ', 'Todavía falta: ') + textoFalta(), 4200); return; }
    if (jogo.cfg.evento && !jogo.imprevistoFeito) {
      jogo.imprevistoFeito = true;
      var id = L.imprevisto(jogo.precisa, jogo.cesta);
      if (id) {
        L.tirar(jogo.cesta, id, 1); desenharMapa(); Som.toca('erro');
        aviso(t('Ops! 🐶 O Biscoito, o cachorrinho, pegou 1 ' + emojiDe(id) + L.nomeIng(id, 'pt') + ' da cesta! Vá buscar mais.',
          'Oops! 🐶 Biscuit the puppy took 1 ' + emojiDe(id) + L.nomeIng(id, 'en') + ' from the basket! Go get another one.',
          '¡Uy! 🐶 Biscoito, el perrito, se ha llevado 1 ' + emojiDe(id) + L.nomeIng(id, 'es') + ' de la cesta. ¡Ve a buscar otro!'), 5000);
        return;
      }
    }
    ir('cozinha'); iniciarCozinha();
  }

  // ---------- lugares (mini-jogos) ----------
  var lugarAtual = null, tLugar = [], fimLugar = [], palco3D = false, lojaEm = {};
  // cada lugar em 3D (places3d.js): a brincadeira é a mesma; nos testes só com ?teste&lugar3d (os testes antigos usam os desenhos)
  function usaLugar3D() { return !!(window.Places3D && Places3D.suportado() && (!RAPIDO || /[?&]lugar3d\b/.test(location.search))); }
  function agendar(fn, ms) { var id = setTimeout(fn, ms); tLugar.push(function () { clearTimeout(id); }); return id; }
  function repetir(fn, ms) { var id = setInterval(fn, ms); tLugar.push(function () { clearInterval(id); }); return id; }
  function limparLugar() { if (jogo) jogo.saindo = false; tLugar.forEach(function (f) { f(); }); tLugar = []; fimLugar.forEach(function (f) { try { f(); } catch (e) { /* ok */ } }); fimLugar = []; lugarAtual = null; var j = document.getElementById('jogoLugar'); if (j) j.innerHTML = ''; }
  function desenharPrecisa() {
    if (!jogo || !lugarAtual) return;
    var u = L.lugaresUteis(jogo.precisa, jogo.cesta)[lugarAtual] || [];
    var falt = L.faltando(jogo.precisa, jogo.cesta);
    $('lugarPrecisa').classList.toggle('muitos', u.length > 2); $('lugarPrecisa').style.setProperty('--n', u.length);
    $('lugarPrecisa').innerHTML = u.length ? '<span class="lbl">' + t('Daqui ainda falta: ', 'Still needed from here: ', 'De aquí todavía falta: ') + '</span>' + u.map(function (id) {
      var f = falt.filter(function (r) { return r.id === id; })[0]; return '<span class="pq" data-ing="' + id + '" role="button" tabindex="0">' + icone(id) + ' ' + f.falta + '</span>';
    }).join(' ') : (falt.length ? t('Daqui não falta nada. Tente outro lugar! 🗺️', 'Nothing needed from here. Try another place! 🗺️', 'De aquí no falta nada. ¡Prueba en otro sitio! 🗺️') : t('🧺 Tudo na cesta! Vá para 🏠 Casa.', '🧺 Everything is in the basket! Head 🏠 Home.', '🧺 ¡Todo está en la cesta! Ve a 🏠 Casa.'));
  }
  function abrirLugar(id) {
    limparLugar();
    lugarAtual = id;
    var l = D.lugar[id];
    $('lugarTitulo').textContent = l.e + ' ' + tx(l); $('lugarPrecisa').setAttribute('data-nome', l.e + ' ' + tx(l));
    var area = $('jogoLugar'); area.className = 'jogo-lugar j-' + id; area.innerHTML = '';
    palco3D = usaLugar3D(); $('lugar').classList.toggle('p3d', palco3D);
    ir('lugar');
    lugarAtual = id;
    MINI[id](area);
    var fato = document.createElement('p'); fato.className = 'fato'; fato.hidden = true; fato.setAttribute('aria-live', 'polite'); area.appendChild(fato);
    desenharCesta(); desenharPrecisa();
    if (palco3D) fimLugar.push(Places3D.abrir(area, id, { calmo: calmo(), dica: jogo.cfg.brilho ? paciencia() : 0, ritmo: V, lojaEm: lojaEm[id] = {},
      falta: function () { return jogo ? L.faltando(jogo.precisa, jogo.cesta).map(function (r) { return r.id; }) : []; } }));
  }
  // tipos que aparecem num lugar: primeiro o que falta, depois outros do mesmo lugar
  function tiposDe(lugar, minimo) {
    var todos = D.INGREDIENTES.filter(function (g) { return g.de === lugar; }).map(function (g) { return g.id; });
    var falta = L.faltando(jogo.precisa, jogo.cesta).map(function (r) { return r.id; }).filter(function (id) { return todos.indexOf(id) >= 0; });
    var outros = embaralhar(todos.filter(function (id) { return falta.indexOf(id) < 0; }));
    return falta.concat(outros).slice(0, Math.max(minimo, falta.length));
  }
  // segurar um botão: enche aos poucos enquanto o dedo fica em cima
  function segurar(el, dur, aoProg, aoFim) {
    var p = 0, ativo = false, ult = 0, raf = 0;
    function passo(ts) {
      if (!ativo) return;
      var dt = ult ? Math.min(100, ts - ult) : 16; ult = ts; p = Math.min(1, p + dt / dur); aoProg(p);
      if (p >= 1) { parar(); p = 0; aoFim(); return; }
      raf = requestAnimationFrame(passo);
    }
    function comecar(e) { if (e && e.preventDefault) e.preventDefault(); if (ativo || el.disabled) return; ativo = true; ult = 0; el.classList.add('segurando'); raf = requestAnimationFrame(passo); }
    function parar() { ativo = false; el.classList.remove('segurando'); cancelAnimationFrame(raf); }
    el.addEventListener('pointerdown', comecar);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { el.addEventListener(k, parar); });
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') comecar(e); });
    el.addEventListener('keyup', parar);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    return parar;
  }

  // as brincadeiras de cada lugar moram em lugares.js (0.13.0); aqui fica só o que o app empresta para elas
  var MINI = window.CozinhaLugares({ D: D, L: L, ART: ART, VI: VI, C: C, RAPIDO: RAPIDO, V: V, VA: VA, pref: pref, lingua: function () { return lingua; }, Som: Som, t: t, tx: tx, ix: ix, calmo: calmo, icone: icone,
    embaralhar: embaralhar, qs: qs, qsa: qsa, tiposDe: tiposDe, coletar: coletar, recebeu: recebeu, erro: erro, agendar: agendar, repetir: repetir, segurar: segurar, aviso: aviso, falar: falar,
    desenharCesta: desenharCesta, desenharCarteira: desenharCarteira, usaGravada: usaGravada, tocarVovo: tocarVovo, pararVovo: pararVovo, vozDaVovo: vozDaVovo, jeitoVovo: jeitoVovo, trocarVozVovo: trocarVozVovo,
    jogo: function () { return jogo; }, lugar: function () { return lugarAtual; }, aoSair: function (fn) { fimLugar.push(fn); }, usa3D: function () { return !!palco3D; } });

  // ---------- cozinha ----------
  var tCz = [], fimCz = [];
  function agendarCz(fn, ms) { var id = setTimeout(fn, ms); tCz.push(function () { clearTimeout(id); }); }
  function limparCozinha() { tCz.forEach(function (f) { f(); }); tCz = []; fimCz.forEach(function (f) { try { f(); } catch (e) { /* ok */ } }); fimCz = []; }
  function passoAtual() { return jogo.cz.atual ? jogo.passos.filter(function (p) { return p.id === jogo.cz.atual; })[0] : null; }
  function texto(p) { return L.textoPasso(p, jogo.rec, jogo.nivel, lingua, jogo.fator); }
  function iniciarCozinha() {
    $('czTitulo').innerHTML = ART.imgFoto(jogo.rec.id, 'ic-titulo') + ' ' + tx(jogo.rec);
    if (jogo.cz) { desenharCozinha(); return; }
    var usados = [];
    jogo.passos.forEach(function (p) { if (usados.indexOf(p.u) < 0) usados.push(p.u); });
    var extras = embaralhar(D.UTENSILIOS.map(function (u) { return u.id; }).filter(function (u) { return usados.indexOf(u) < 0; })).slice(0, jogo.cfg.distratores);
    jogo.cz = { feitos: [], atual: null, fase: null, errosPasso: 0, dicaTempo: false, dentro: {},
      utens: D.UTENSILIOS.map(function (u) { return u.id; }).filter(function (u) { return usados.indexOf(u) >= 0 || extras.indexOf(u) >= 0; }),
      fichas: embaralhar(jogo.passos.map(function (p) { return p.id; })) };
    proximo();
  }
  function proximo() {
    var cz = jogo.cz;
    limparCozinha();
    if (cz.feitos.length === jogo.passos.length) { terminar(); return; }
    cz.errosPasso = 0; cz.dicaTempo = false; guardarPartida();
    if (jogo.cfg.fichas) { cz.fase = 'ficha'; cz.atual = null; }
    else { cz.atual = L.proximoNaOrdem(jogo.passos, cz.feitos); cz.fase = 'utensilio'; }
    desenharCozinha();
    if (cz.fase === 'utensilio' && jogo.cfg.id === 'facil') falar(texto(passoAtual()));
  }
  function deveBrilhar() {
    var cz = jogo.cz, p = passoAtual(); if (!p || cz.fase !== 'utensilio') return false;
    var d = jogo.cfg.dica;
    if (d === 'sempre') return true;
    if (d === 'metade') return jogo.passos.indexOf(p) % 2 === 0 || cz.errosPasso >= 1 || cz.dicaTempo;
    return cz.errosPasso >= 2;
  }
  function desenharCozinha() {
    limparCozinha();
    var cz = jogo.cz, p = passoAtual(), total = jogo.passos.length;
    cz.indo = false;
    // ficha da receita
    var lista = jogo.cfg.fichas ? cz.feitos.map(function (id) { return jogo.passos.filter(function (x) { return x.id === id; })[0]; }) : jogo.passos;
    $('ficha').innerHTML = lista.map(function (x) {
      var feito = cz.feitos.indexOf(x.id) >= 0;
      return '<li class="' + (feito ? 'feito' : '') + (p && x.id === p.id ? ' atual' : '') + '">' + icone(x.u) + '<span>' + texto(x) + '</span>' + (feito ? '<b aria-label="' + t('feito', 'done', 'hecho') + '">✔</b>' : '') + '</li>';
    }).join('') + (jogo.cfg.fichas && cz.feitos.length < total ? '<li class="misturadas">🃏 ' + t('Fichas misturadas: ', 'Mixed-up cards: ', 'Fichas mezcladas: ') + (total - cz.feitos.length) + '</li>' : '');
    $('passoBarra').innerHTML = jogo.passos.map(function (x, i) { return '<span class="' + (i < cz.feitos.length ? 'feito' : i === cz.feitos.length ? 'atual' : '') + '"></span>'; }).join('');
    $('cozinha').classList.toggle('escolhe3d', cz.fase !== 'acao' && usaCozinha3D());
    var at = qs($('ficha'), '.atual'); if (at) $('ficha').scrollTop = Math.max(0, at.offsetTop - $('ficha').offsetTop - 8);
    var r = tempoRestante();
    $('passoNum').textContent = t('Passo ', 'Step ', 'Paso ') + Math.min(total, cz.feitos.length + 1) + t(' de ', ' of ', ' de ') + total + (r != null ? (r > 0 ? '  ·  ☀️' : '  ·  🌙') : '');
    $('passoTexto').textContent = p ? texto(p) : t('As fichas da receita se misturaram! Qual é o próximo passo?', 'The recipe cards got mixed up! What\'s the next step?', '¡Las fichas de la receta se han mezclado! ¿Cuál es el siguiente paso?');
    var u = p && D.utensilio[p.u];
    var adulto = p && (u.adulto || (p.em && D.utensilio[p.em] && D.utensilio[p.em].adulto));
    $('dicaAdulto').hidden = !adulto;
    if (adulto) $('dicaAdulto').textContent = t('🧑‍🍳 Na cozinha de verdade, ' + tx(u).toLowerCase() + ' só com um adulto junto!', '🧑‍🍳 In a real kitchen, use the ' + tx(u).toLowerCase() + ' only with a grown-up!', '🧑‍🍳 ¡En una cocina de verdad, ' + tx(u).toLowerCase() + ' solo con un adulto al lado!');
    // utensílios
    var brilha = deveBrilhar();
    $('utensilios').innerHTML = '<div class="bandeja">' + cz.utens.map(function (id) {
      var x = D.utensilio[id];
      return '<button type="button" class="utensilio' + (brilha && p && id === p.u ? ' luz' : '') + (cz.fase === 'acao' && p && id === p.u ? ' usando' : '') + '" data-u="' + id + '"' + (cz.fase === 'utensilio' ? '' : ' aria-disabled="true"') + '>' + icone(id) + '<span>' + tx(x).replace('uidific', 'uidi\u00ADfic') + '</span></button>';
    }).join('') + '</div>';
    // palco
    var palco = $('palco'); palco.className = 'palco';
    if (cz.fase === 'ficha') {
      palco.innerHTML = '<div class="fichas">' + cz.fichas.filter(function (id) { return cz.feitos.indexOf(id) < 0; }).map(function (id) {
        var x = jogo.passos.filter(function (q) { return q.id === id; })[0];
        return '<button type="button" class="ficha-bt" data-passo="' + id + '">' + icone(x.u) + '<span>' + texto(x) + '</span></button>';
      }).join('') + '</div>';
    } else if (cz.fase === 'utensilio') {
      // v0.11.0: a cozinha "casinha cortada" com o cozinheirinho; ao acertar o utensílio ele anda até a estação
      var ep = VI.estacaoPos(cz.estacao || 'porta'), c3 = usaCozinha3D();
      palco.innerHTML = (c3 ? '<div class="diorama d3" aria-hidden="true"></div>' : '<div class="diorama">' + VI.cozinhaDiorama() + '<span class="chef-cz" aria-hidden="true" style="left:' + ep[0] + '%;top:' + ep[1] + '%">' + VI.boneco() + '</span></div>') +
        '<div class="pergunta"><span class="seta" aria-hidden="true">👇</span><p>' + (c3 ? t('O que usar? Toque na cozinha!', 'What do we use? Tap the kitchen!', '¿Qué usamos? ¡Toca la cocina!') : t('Qual utensílio usar? Escolha embaixo.', 'Which tool do we use? Pick one below.', '¿Qué utensilio usamos? Elige uno abajo.')) + '</p></div>';
      if (c3) Cozinha3D.anexar(qs(palco, '.diorama'), cz.estacao || 'porta', { aoTocar: tocarEstacao, alfinete: brilha && p ? p.u : null, calmo: calmo() });
      if (jogo.cfg.dica === 'metade' && !brilha) agendarCz(function () { cz.dicaTempo = true; desenharCozinha(); }, 8000 * V);
    } else if (cz.fase === 'acao') montarAcao(p);
  }
  $('palco').addEventListener('click', function (e) {
    var b = e.target.closest('.ficha-bt'); if (!b || jogo.cz.fase !== 'ficha') return;
    var id = b.getAttribute('data-passo');
    if (L.podeFazer(jogo.passos, jogo.cz.feitos, id)) { Som.toca('toque'); jogo.cz.atual = id; jogo.cz.fase = 'utensilio'; desenharCozinha(); }
    else {
      erro(); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme');
      var antes = L.faltamAntes(jogo.passos, jogo.cz.feitos, id).map(function (d) { return '“' + texto(jogo.passos.filter(function (q) { return q.id === d; })[0]) + '”'; });
      aviso(t('Ainda não! Antes precisa: ', 'Not yet! First you need: ', '¡Todavía no! Antes hace falta: ') + antes.join(t(' e ', ' and ', ' y ')), 4200);
    }
  });
  $('utensilios').addEventListener('click', function (e) {
    var b = e.target.closest('[data-u]'); if (!b) return;
    var cz = jogo.cz, p = passoAtual();
    if (cz.fase === 'ficha') { aviso(t('Primeiro escolha a ficha do próximo passo. 🃏', 'First pick the card for the next step. 🃏', 'Primero elige la ficha del siguiente paso. 🃏'), 2000); return; }
    if (cz.fase !== 'utensilio') return;
    escolher(b.getAttribute('data-u'), b);
  });
  function escolher(u, b) {
    var cz = jogo.cz, p = passoAtual();
    if (u === p.u) {
      if (cz.indo) return;
      Som.toca('toque');
      var ir = function () { cz.indo = false; cz.fase = 'acao'; limparCozinha(); desenharCozinha(); };
      var ms = chefAte(estacaoDe(p.u));
      if (ms) { cz.indo = true; agendarCz(ir, ms); } else ir();
    }
    else {
      erro(); cz.errosPasso++;
      b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme');
      aviso(t('Hmm, ' + tx(D.utensilio[u]).toLowerCase() + ' não serve para este passo. Tente outro!', 'Hmm, the ' + tx(D.utensilio[u]).toLowerCase() + ' is not for this step. Try another one!', '¡Ups! Para este paso no se usa: ' + tx(D.utensilio[u]).toLowerCase() + '. ¡Prueba otro!'), 2200);
      if (deveBrilhar()) desenharCozinha();
    }
  }
  // names of the stations of the 3D kitchen, for who touches the wrong one
  var ESTACAO = { maquinas: ['aqui ficam as máquinas', 'these are the machines', 'aquí están las máquinas'], pia: ['esta é a pia', 'this is the sink', 'este es el fregadero'], fogao: ['este é o fogão', 'this is the stove', 'este es el fogón'], forno: ['este é o forno', 'this is the oven', 'este es el horno'],
    geladeira: ['esta é a geladeira', 'this is the fridge', 'esta es la nevera'], bancada: ['esta é a bancada', 'this is the counter', 'esta es la encimera'], mesa: ['esta é a mesa', 'this is the table', 'esta es la mesa'] };
  // the child touched the kitchen itself: the right station picks the tool (or lights the ones that live there); the wrong one only tells
  function tocarEstacao(id) {
    var cz = jogo.cz, p = passoAtual(); if (!p || cz.fase !== 'utensilio' || cz.indo) return;
    var daqui = Cozinha3D.lugares[id].tools.filter(function (u) { return cz.utens.indexOf(u) >= 0; });
    if (Cozinha3D.lugarDe(p.u) === id) {
      if (daqui.length === 1 || jogo.cfg.id === 'facil') { escolher(p.u, qs($('utensilios'), '[data-u="' + p.u + '"]')); return; }
      Som.toca('toque'); chefAte(Cozinha3D.lugares[id].stand);
      qsa($('utensilios'), '.utensilio').forEach(function (e) { e.classList.toggle('longe', daqui.indexOf(e.getAttribute('data-u')) < 0); });
      aviso(t('Isso, é aqui! Agora escolha o utensílio.', 'Yes, it\'s here! Now pick the tool.', '¡Sí, es aquí! Ahora elige el utensilio.'), 2200); return;
    }
    Som.toca('toque'); cz.errosPasso++;
    aviso(t('Hmm, ' + ESTACAO[id][0] + '. Não é para este passo!', 'Hmm, ' + ESTACAO[id][1] + '. Not for this step!', '¡Ups! ' + ESTACAO[id][2].charAt(0).toUpperCase() + ESTACAO[id][2].slice(1) + '. ¡No es para este paso!'), 2200);
    if (deveBrilhar()) desenharCozinha();
  }
  $('btLer').addEventListener('click', function () { var p = jogo && jogo.cz && passoAtual(); var v = pref.voz; pref.voz = true; falar(p ? texto(p) : $('passoTexto').textContent); pref.voz = v; });

  // estação da cozinha de cada utensílio (onde o cozinheirinho vai ficar de pé no desenho)
  function estacaoDe(u) {
    if (u === 'pia') return 'pia';
    if (['fogao', 'frigideira', 'panela', 'espatula', 'grelha', 'forno', 'forma'].indexOf(u) >= 0) return 'fogao';
    if (u === 'geladeira') return 'geladeira';
    if (u === 'prato' || u === 'copo') return 'mesa';
    return 'bancada';
  }
  // anda até a estação; devolve quanto tempo leva (0 = chegou na hora: movimento reduzido, testes ou já está lá)
  function chefAte(est) {
    var cz = jogo.cz, de = cz.estacao || 'porta', chef = qs($('palco'), '.chef-cz'), dio = qs($('palco'), '.diorama');
    cz.estacao = est;
    if (dio && dio.classList.contains('d3')) {
      est = cz.estacao = (Cozinha3D.lugares[Cozinha3D.lugarDe((passoAtual() || {}).u)] || {}).stand || est;
      if (de === est || calmo() || VA < 1) return 0;
      Cozinha3D.ir(est);
      return 1250;
    }
    if (!chef || de === est || calmo() || VA < 1) return 0;
    var a = VI.estacaoPos(de), b = VI.estacaoPos(est), dist = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), ms = Math.round(Math.min(1100, 300 + dist * 14));
    chef.style.setProperty('--dur', ms + 'ms'); chef.classList.toggle('esq', b[0] < a[0]); chef.classList.add('anda');
    chef.style.left = b[0] + '%'; chef.style.top = b[1] + '%';
    if (dio) dio.className = 'diorama em-' + est;
    return ms + 120;
  }
  function concluir() {
    var cz = jogo.cz; if (cz.fase !== 'acao') return;
    cz.fase = 'feito'; cz.feitos.push(cz.atual); Som.toca('ok');
    $('palco').classList.add('certo');
    agendarCz(proximo, 750 * V + 150);
  }
  // o passo em si (cortar, pôr, mexer, bater...) mora em passos.js (0.14.0); aqui fica só o que o app empresta para ele
  function usaPasso3D() { return !!(window.Steps3D && Steps3D.suportado() && (!RAPIDO || /[?&]passo3d\b/.test(location.search))); }
  var montarAcao = window.CozinhaPassos({ D: D, L: L, C: C, ART: ART, V: V, VA: VA, Som: Som, t: t, ix: ix, lingua: function () { return lingua; }, calmo: calmo, icone: icone, aviso: aviso, erro: erro, embaralhar: embaralhar, segurar: segurar,
    jogo: function () { return jogo; }, paciencia: paciencia, usa3D: usaPasso3D, usaLavar3D: usaLavar3D, agendar: agendarCz, aoSair: function (fn) { fimCz.push(fn); }, concluir: concluir });

  // ---------- receita pronta ----------
  function terminar() {
    var r = tempoRestante(), atrasou = r != null && r <= 0;
    var est = L.estrelas({ erros: jogo.erros, atrasou: atrasou }), nv = jogo.cfg;
    clearInterval(tSol);
    var antes = estrelasTotal();
    salvarProgresso(jogo.rec.id, jogo.nivel, est); jogo.acabou = true; apagarPartida();
    var atendeu = Rew.serve(prem, { rec: jogo.rec.id, family: jogo.familia }), abriu = Rew.opened(antes, estrelasTotal()); guardarPremios();
    var np = $('btNovoPremio'); np.hidden = !abriu.length; if (abriu.length) np.textContent = t('🎁 Prêmio novo: ', '🎁 New reward: ', '🎁 Premio nuevo: ') + ix(abriu[abriu.length - 1].name);
    var dia = new Date(); paraAlbum = { rec: jogo.rec.id, stars: est, family: jogo.familia.slice(), day: dia.getFullYear() + '-' + ('0' + (dia.getMonth() + 1)).slice(-2) + '-' + ('0' + dia.getDate()).slice(-2) };
    var outros = jogo.familia.filter(function (x) { return x !== 'eu'; }).map(function (id) { return Object.assign({}, D.pessoa[id], { nome: tx(D.pessoa[id]) }); });
    foto = { rec: jogo.rec, est: est, nivel: nv.e + ' ' + tx(nv) };
    $('prontoTitulo').textContent = t('🎉 Oba! Você fez: ', '🎉 Yay! You made: ', '🎉 ¡Genial! Has hecho: ') + tx(jogo.rec) + '!';
    $('prontoEstrelas').innerHTML = '<span aria-label="' + est + t(' estrelas', ' stars', ' estrellas') + '">' + '⭐'.repeat(est) + '<span class="apagada">' + '☆'.repeat(3 - est) + '</span></span>';
    $('prontoNota').textContent = atrasou ? t('🌙 Ficou de noite, mas a comida ficou uma delícia!', '🌙 It got dark, but the food is delicious!', '🌙 Se ha hecho de noche, ¡pero la comida ha quedado riquísima!')
      : jogo.erros ? t('Você acertou quase tudo! Errinhos: ' + jogo.erros, 'You got almost everything right! Little mistakes: ' + jogo.erros, '¡Has acertado casi todo! Fallitos: ' + jogo.erros) : t('Perfeito, sem nenhum erro! 👏', 'Perfect, no mistakes at all! 👏', '¡Perfecto, sin ningún error! 👏');
    if (atendeu) $('prontoNota').textContent = t('❤️ Pedido atendido: +1 ⭐ ', '❤️ Order served: +1 ⭐ ', '❤️ ¡Pedido servido: +1 ⭐! ') + $('prontoNota').textContent;
    if (outros.length) {
      var nomes = outros.map(function (f) { return f.nome; }), lista = nomes.length > 1 ? nomes.slice(0, -1).join(', ') + t(' e ', ' and ', ' y ') + nomes[nomes.length - 1] : nomes[0];
      $('prontoNota').textContent += t(' 👨‍👩‍👧 ' + lista + (nomes.length > 1 ? ' comeram' : ' comeu') + ' junto com você!', ' 👨‍👩‍👧 ' + lista + ' ate with you!', ' 👨‍👩‍👧 ¡' + lista + (nomes.length > 1 ? ' han comido' : ' ha comido') + ' contigo!');
    }
    var ordem = jogo.cz.feitos.map(function (id) { return jogo.passos.filter(function (p) { return p.id === id; })[0]; });
    $('cartao').innerHTML = '<h3>📜 ' + t('Receita da família', 'Family recipe', 'Receta de la familia') + '</h3><h4>' + ART.imgFoto(jogo.rec.id, 'ic-titulo') + ' ' + tx(jogo.rec) + '</h4>' +
      '<p class="nivel-c">' + nv.e + ' ' + tx(nv) + ' · ' + hoje() + ' · 🍽️ ' + jogo.familia.length + t(jogo.familia.length > 1 ? ' pessoas' : ' pessoa', jogo.familia.length > 1 ? ' people' : ' person', jogo.familia.length > 1 ? ' personas' : ' persona') + '</p><h5>' + t('Ingredientes', 'Ingredients', 'Ingredientes') + '</h5><ul>' +
      jogo.precisa.map(function (x) { return '<li>' + icone(x.id) + ' ' + L.nomeQtd(x.id, x.q, lingua) + '</li>'; }).join('') + '</ul><h5>' + t('Modo de fazer', 'How to make it', 'Cómo se hace') + '</h5><ol>' +
      ordem.map(function (p) { return '<li>' + texto(p) + '</li>'; }).join('') + '</ol><p class="dica-adulto">' + t('🧑‍🍳 Para fazer de verdade: chame um adulto para o fogão, o forno, a faca e o liquidificador. Bom apetite!', '🧑‍🍳 To make it for real: ask a grown-up for the stove, oven, knife and blender. Enjoy your meal!', '🧑‍🍳 Para hacerla de verdad: pide ayuda a un adulto con el fogón, el horno, el cuchillo y la batidora. ¡Buen provecho!') + '</p>';
    var festa = qs($('pronto'), '.festa'); festa.innerHTML = '';
    ['🎉', '⭐', '💛', 'foto', '✨', '🎊'].forEach(function (e, i) { for (var k = 0; k < 3; k++) { var s = document.createElement('span'); if (e === 'foto') s.innerHTML = ART.imgFoto(jogo.rec.id); else s.textContent = e; s.style.left = (Math.random() * 96) + '%'; s.style.animationDelay = (Math.random() * 1.2) + 's'; festa.appendChild(s); } });
    Som.toca('fim');
    falar($('prontoTitulo').textContent);
    pilha = []; try { history.pushState({ cozinha: 'pronto' }, ''); } catch (e) { /* ok */ }
    mostrar('pronto');
    porMesa();
    if (paraAlbum) paraAlbum.t = setTimeout(function () { fotoDoAlbum(); }, 1200 * VA);
  }
  // todo mundo comendo: a mesa em 3D (dinner3d.js) ou, sem 3D no aparelho, o menininho e a família desenhados (cenas.js)
  var mesa = null;
  function usaMesa3D() { return !!(window.Dinner3D && Dinner3D.suportado() && (!RAPIDO || /[?&]passo3d\b/.test(location.search))); }
  function porMesa() {
    pararMenino();
    var em3D = usaMesa3D(), alvo = $('prontoMesa'), outros = jogo.familia.filter(function (x) { return x !== 'eu'; });
    alvo.hidden = !em3D; alvo.innerHTML = ''; $('pronto').classList.toggle('com-mesa', em3D); document.body.classList.toggle('no-passo', em3D); $('prontoPrato').hidden = em3D; $('prontoFamilia').hidden = em3D || !outros.length;
    $('prontoPrato').innerHTML = $('prontoFamilia').innerHTML = '';
    if (em3D) { mesa3D(alvo); return; }
    // o menininho comendo o prato (garfo e faquinha, mastiga, lambe os lábios, "Hmm!"), com vapor e brilhos
    $('prontoPrato').innerHTML = C.menino({ cor: jogo.rec.cor, prato: jogo.rec.e, foto: ART.foto(jogo.rec.id), hmm: t('Hmm!', 'Yum!', '¡Mmm!') });
    if (!calmo()) pararMenino = C.animarMenino(qs($('prontoPrato'), 'svg'));
    // a família à mesa: cada um com o seu prato (a foto de verdade), comendo junto com o menininho
    if (outros.length) $('prontoFamilia').innerHTML = C.familia(outros.map(function (id) { return Object.assign({}, D.pessoa[id], { nome: tx(D.pessoa[id]) }); }), ART.foto(jogo.rec.id));
  }
  function mesa3D(alvo) {
    var cena = document.createElement('div'); cena.className = 'mesa-cena'; cena.setAttribute('aria-hidden', 'true'); alvo.appendChild(cena);
    var lugares = {};
    jogo.familia.forEach(function (id) {
      var b = document.createElement('button'), n = tx(D.pessoa[id]); b.type = 'button'; b.className = 'lugar-mesa'; b.setAttribute('data-quem', id);
      b.setAttribute('aria-label', t('Servir mais: ', 'Serve more: ', 'Servir más: ') + n); b.innerHTML = '<span class="toque-prato" aria-hidden="true"></span><span class="pedido" aria-hidden="true">🙋</span><span class="nome">' + n + '</span>';
      b.addEventListener('click', function () {
        if (!mesa || !mesa.servir(id)) return; Som.toca('pega');
        if (!calmo()) { var r = b.getBoundingClientRect(); C.faiscas(r.left + r.width / 2, r.top + r.height * 0.3, 8); }
      });
      lugares[id] = b; alvo.appendChild(b);
    });
    var dica = document.createElement('p'); dica.className = 'mesa-dica'; dica.textContent = t('🙋 Quer mais? Toque para servir', '🙋 Want more? Tap to serve', '🙋 ¿Quieren más? Toca para servir'); alvo.appendChild(dica);
    mesa = Dinner3D.abrir(cena, { pessoas: jogo.familia.slice(), receita: jogo.rec, calmo: calmo(), ritmo: VA,
      aoPedir: function (id, quer) { lugares[id].classList.toggle('pede', quer); },
      aoPosicionar: function (l) {
        l.forEach(function (p) {
          // cada um tem duas áreas de toque: o rosto (com o nome) e o próprio prato (`.toque-prato`, um pedaço do mesmo botão). O nome fica
          // em cima da cabeça; só o de quem senta na fileira da frente de uma mesa comprida fica na mesa, na frente do prato. O balão de
          // quem quer mais fica no canto do rosto, abaixo do nome
          var b = lugares[p.id].style, meio = (p.rosto[0] + p.rosto[2]) / 2, larg = Math.max(p.rosto[2] - p.rosto[0], 44), px = p.prato || [meio, p.rosto[3]];
          var esq = meio - larg / 2, alto = p.acima ? Math.max(0, p.nome[1] - 22) : p.rosto[1], baixo = Math.max(alto + 44, p.acima ? p.rosto[3] : p.nome[1] + 8);
          lugares[p.id].classList.toggle('acima', !!p.acima); b.left = esq + 'px'; b.width = larg + 'px'; b.top = alto + 'px'; b.height = baixo - alto + 'px';
          b.setProperty('--nx', p.nome[0] - meio + 'px'); b.setProperty('--ny', (p.acima ? 0 : p.nome[1] - 10 - alto) + 'px');
          b.setProperty('--tx', px[0] - esq + 'px'); b.setProperty('--ty', px[1] - alto + 'px');
          b.setProperty('--px', p.rosto[2] - 16 - esq + 'px'); b.setProperty('--py', Math.max(p.rosto[1] - 6, p.acima ? p.nome[1] : 0) - alto + 'px'); });
      } });
    pararMenino = function () { if (mesa) { mesa.fechar(); mesa = null; document.body.classList.remove('no-passo'); } pararMenino = function () {}; };
  }
  function hoje() {
    var d = new Date(), M = ix([['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']]);
    var dd = (d.getDate() < 10 ? '0' : '') + d.getDate();
    return en() ? M[d.getMonth()] + '/' + dd + '/' + d.getFullYear() : dd + '/' + M[d.getMonth()] + '/' + d.getFullYear();
  }
  var pararMenino = function () {}, foto = null;
  // 📷 Guardar a foto: desenha o prato com o menininho, o nome da receita e a data num PNG; no celular abre o
  // "compartilhar" (galeria, WhatsApp), senão baixa o arquivo. Tudo no aparelho, funciona sem internet.
  function guardarFoto() {
    if (!foto) return;
    var bt = $('btFoto'); bt.disabled = true;
    var d = new Date(), dia = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var nome = 'mao-na-massa-' + foto.rec.id + '-' + dia + '.png';
    C.foto({ cena: mesa ? mesa.foto(1260, 1185) : null, titulo: t('Mão na Massa', 'My Little Big Chef', 'Manos a la Masa'), receita: tx(foto.rec), prato: foto.rec.e, foto: ART.foto(foto.rec.id), cor: foto.rec.cor, estrelas: foto.est, hmm: t('Hmm!', 'Yum!', '¡Mmm!'),
      linha: t('Feito em ', 'Made on ', 'Hecho el ') + hoje() + ' · ' + foto.nivel, rodape: 'solverone.com.br/kids · Bolinho de Chuva' }).then(function (blob) {
      var arq = null; try { arq = new File([blob], nome, { type: 'image/png' }); } catch (e) { arq = null; }
      var celular = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
      if (arq && celular && navigator.share && navigator.canShare && navigator.canShare({ files: [arq] })) {
        return navigator.share({ files: [arq], title: t('Mão na Massa', 'My Little Big Chef', 'Manos a la Masa'), text: tx(foto.rec) + ' 😋' }).then(function () {
          aviso(t('📷 Foto pronta!', '📷 Photo ready!', '📷 ¡Foto lista!'), 2000, true);
        }, function (e) { if (!e || e.name !== 'AbortError') baixar(blob, nome); });
      }
      baixar(blob, nome);
    }).catch(function () { aviso(t('Não deu para fazer a foto agora. Tente de novo!', 'Couldn\'t make the photo right now. Try again!', 'No se ha podido hacer la foto ahora. ¡Inténtalo de nuevo!'), 2600, true); })
      .then(function () { bt.disabled = false; });
  }
  function baixar(blob, nome) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nome; a.hidden = true; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    aviso(t('📷 Foto guardada no aparelho!', '📷 Photo saved on the device!', '📷 ¡Foto guardada en el dispositivo!'), 2400, true);
  }
  $('btFoto').addEventListener('click', guardarFoto);
  $('btDeNovo').addEventListener('click', function () { var id = jogo.rec.id; novoJogo(id, jogo.nivel); pilha = ['menu']; mostrar('mapa'); });
  $('btNovoPremio').addEventListener('click', function () { Som.toca('toque'); pilha = ['menu']; mostrar('premios'); });
  $('btOutra').addEventListener('click', function () { pilha = []; mostrar('menu'); });

  // ---------- música, service worker ----------
  if (window.Trilha) {
    // só músicas animadas com instrumentos de verdade (ukulele, violão, metais, acordeão, cordas, marimba...), nada de
    // som de videogame antigo; tocadas direto das pastas da Rabiscolândia e da Bagunçolândia (nenhum arquivo copiado)
    var M = '../rabiscolandia/musicas/', B = '../baguncolandia/musicas/', au = 'Kevin MacLeod', lic = 'CC BY', cc0 = 'CC0';
    Trilha.iniciar({ jogo: 'cozinha', creditos: 'CREDITOS.md', volume: 0.4, musicas: [
      { a: M + 'fluffing-a-duck.mp3', t: 'Fluffing a Duck', au: au, lic: lic },
      { a: M + 'carefree.mp3', t: 'Carefree', au: au, lic: lic },
      { a: M + 'sneaky-snitch.mp3', t: 'Sneaky Snitch', au: au, lic: lic },
      { a: M + 'scheming-weasel.mp3', t: 'Scheming Weasel', au: au, lic: lic },
      { a: M + 'life-of-riley.mp3', t: 'Life of Riley', au: au, lic: lic },
      { a: M + 'mariachi-snooze.mp3', t: 'Mariachi Snooze', au: au, lic: lic },
      { a: M + 'carpe-diem.mp3', t: 'Carpe Diem', au: au, lic: lic },
      { a: M + 'street-party.mp3', t: 'Street Party', au: au, lic: lic },
      { a: M + 'beachfront-celebration.mp3', t: 'Beachfront Celebration', au: au, lic: lic },
      { a: B + 'happy-whistling-ukulele.mp3', t: 'Happy Whistling Ukulele', au: 'Rafael Krux', lic: cc0 },
      { a: B + 'ukulele-song.mp3', t: 'Ukulele Song', au: 'Rafael Krux', lic: cc0 },
      { a: B + 'city-sunshine.mp3', t: 'City Sunshine', au: au, lic: cc0 },
      { a: B + 'funshine.mp3', t: 'Funshine', au: au, lic: cc0 }
    ] });
    var tocador = qs(document, '.trilha'); if (tocador) tocador.classList.add('mini');   // starts as the ball, so it never covers a button
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* sem modo offline */ });

  traduzir(); desenharMenu();
  // trocaram o idioma na estante (outra aba): os textos e o menu mudam na hora; as outras telas, ao abrir de novo
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function (c) { lingua = c; traduzir(); desenharMenu(); });

  // para os testes e para quem quiser espiar no console
  window.Cozinha = { versao: APP_VERSION, jogo: function () { return jogo; }, atual: function () { return atual; }, ir: ir, mostrar: mostrar, redesenhar: function () { desenharCozinha(); }, terminar: terminar, coletar: coletar };
})();

/* Botão "📲 Instalar" do Bolinho de Chuva: o cartão abre o jogo com ?instalar=1 e só então carrega a barra
   "Instalar o aplicativo" (instalar.js, na raiz do repositório kids). Quem só quer jogar não baixa nada a mais. */
(function () {
  if (!/[?&]instalar\b/.test(location.search) || location.protocol === 'file:') return;
  var s = document.createElement('script');
  s.src = '../instalar.js';
  s.setAttribute('data-nome', 'Mão na Massa'); s.setAttribute('data-icone', 'icone-192.png');
  s.setAttribute('data-so-com', 'instalar'); s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
  document.body.appendChild(s);
})();
