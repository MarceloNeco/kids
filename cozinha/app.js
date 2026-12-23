/* Cozinha — telas, vila (mini-jogos de cada lugar), cesta, cozinha passo a passo, receita pronta e progresso.
   Regras sem tela ficam em logica.js; receitas, lugares e níveis em dados.js; desenhos em desenhos.js.
   Guarda só neste aparelho: preferências ("bolinho:cozinha:pref") e receitas feitas com as estrelas
   ("bolinho:cozinha:progresso"), em localStorage, sempre com try/catch.
   ?teste no endereço: tempos de espera bem curtos e frutas já maduras (usado pelos testes automáticos). */
(function () {
  'use strict';
  var APP_VERSION = '0.13.0';
  var APP_UPDATED = '23/Dez/2026';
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
    $('versao').textContent = t('Versão ', 'Version ', 'Versión ') + APP_VERSION + ' · ' + (en() ? 'Dec/23/2026' : lingua === 'es' ? '23/dic/2026' : APP_UPDATED) +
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
    if (atual === 'pronto' && id !== 'pronto') pararMenino();
    if (atual === 'mapa' && id !== 'mapa' && window.Cidade3D) Cidade3D.pausar();
    qsa(document, '.tela').forEach(function (s) { s.classList.toggle('ativa', s.id === id); });
    atual = id; window.scrollTo(0, 0); medirCesta();
    if (id === 'mapa') {
      desenharMapa();
      if (jogo && jogo.seguir) { var sg = jogo.seguir; jogo.seguir = null; setTimeout(function () { if (atual === 'mapa' && jogo) irPara(sg); }, 700); }
    }
    if (id === 'cozinha' && jogo && jogo.cz) { if (jogo.cz.fase === 'feito') proximo(); else desenharCozinha(); }
    if (id === 'menu') { desenharMenu(); mostrarEscolhida(); }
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
    mostrar('menu');   // a capa não fica no histórico: o Voltar do celular na escolha da receita sai do jogo
    // o aparelho pede menos movimento e a família ainda não escolheu: pergunta uma vez (nos testes, não)
    if (!RAPIDO && pref.movimento == null && aparelhoPedeCalma()) setTimeout(function () {
      abrirDialogo('<div class="ing-foto emoji" aria-hidden="true">🎬</div><h3 id="dialogoTitulo">' + t('Ligar as animações do jogo?', 'Turn on the game animations?', '¿Encender las animaciones del juego?') + '</h3>' +
        '<p>' + t('Este celular está pedindo menos movimento. No jogo, as animações ajudam a brincar: o cozinheirinho anda pela vila, os carros passam e a comida cai na tigela. Dá para mudar depois no botão 🎬.', 'This phone asks for less motion. In the game, animations help kids play: the little chef walks around the village, cars drive by and food drops into the bowl. You can change it later with the 🎬 button.', 'Este móvil pide menos movimiento. En el juego, las animaciones ayudan a jugar: el cocinerito camina por el pueblo, pasan los coches y la comida cae en el bol. Puedes cambiarlo luego con el botón 🎬.') + '</p>' +
        '<div class="linha-botoes"><button type="button" class="grande verde" data-acao="ligar">' + t('🎬 Ligar as animações', '🎬 Turn them on', '🎬 Encenderlas') + '</button><button type="button" class="medio" data-acao="parado">' + t('Deixar parado', 'Keep it still', 'Dejarlo quieto') + '</button></div>',
        function (a) { if (a === 'fora') return; pref.movimento = a === 'ligar'; salvarPref(); aplicarMovimento(); });
    }, 400);
  });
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
    var r = D.receita[rp];
    $('btCozinhar').innerHTML = '<span class="ic-foto" aria-hidden="true"><img src="' + ART.foto(r.id) + '" alt="" draggable="false"></span>' +
      '<span class="cz-t">' + t('▶ Cozinhar', '▶ Cook', '▶ Cocinar') + '<b>' + tx(r) + '</b></span>';
  }
  $('niveis').addEventListener('click', function (e) { var b = e.target.closest('[data-nivel]'); if (!b) return; pref.nivel = b.getAttribute('data-nivel'); salvarPref(); Som.toca('toque'); desenharMenu(); });
  $('receitas').addEventListener('click', function (e) { var b = e.target.closest('[data-rec]'); if (!b) return; Som.toca('toque'); abrirReceita(b.getAttribute('data-rec')); });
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
      var chegou = function () { var d = achar(); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); if (!calmo()) { var r = d.getBoundingClientRect(); C.faiscas(r.left + r.width / 2, r.top + r.height / 2, 6); } };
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
  // chegou um ingrediente na cesta (já somado)
  function recebeu(id, de, op) {
    voar(icone(id), de, null, Object.assign({ id: id }, op || {})); Som.toca('pega'); festaSeguidas(de);
    var r = L.resumo(jogo.precisa, jogo.cesta).filter(function (x) { return x.id === id; })[0];
    var nome = emojiDe(id) + L.nomeIng(id, lingua);
    desenharCesta(); desenharPrecisa();
    if (L.completa(jogo.precisa, jogo.cesta)) aviso(t('🧺 Tudo na cesta! Volte para a vila e vá para 🏠 Casa cozinhar.', '🧺 Everything is in the basket! Go back to the village and head 🏠 Home to cook.', '🧺 ¡Todo está en la cesta! Vuelve al pueblo y ve a 🏠 Casa a cocinar.'), 3600);
    else if (!r) aviso(t('A receita não pede ' + nome + ', mas fica na cesta.', 'The recipe doesn\'t need ' + nome + ', but you can keep it in the basket.', 'La receta no lleva ' + nome + ', pero se queda en la cesta.'));
    else if (r.falta === 0) aviso(t('✅ Já tem ' + nome + ' que chega!', '✅ You have enough ' + nome + '!', '✅ ' + nome + ': ¡ya tienes lo que hace falta!'));
    else aviso('+1 ' + nome + ' · ' + t('falta ', 'still need ', r.falta > 1 ? 'faltan ' : 'falta ') + r.falta, 1800, true);
    ensinar(id);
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
  function erro() { if (jogo) jogo.erros++; Som.toca('erro'); }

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
    if (atual === 'mapa') desenharMapa(); else if (atual === 'lugar' && lugarAtual) abrirLugar(lugarAtual); else if (atual === 'cozinha' && jogo.cz) desenharCozinha();
  });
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
      Cidade3D.montar(vila, { pos: jogo.pos || 'casa', aoTocar: function (id) { if (!jogo) return; Som.toca('toque'); irPara(id); }, instantaneo: calmo() || VA < 1, moedas: jogo.rua, estrelas: !jogo.cfg.moedas, aoPegar: pegarMoeda,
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
    $('lugarPrecisa').classList.toggle('muitos', u.length > 2);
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
    if (palco3D) fimLugar.push(Places3D.abrir(area, id, { calmo: calmo(), dica: jogo.cfg.brilho ? 2600 * V : 0, lojaEm: lojaEm[id] = {},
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
    cz.errosPasso = 0; cz.dicaTempo = false;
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
      return '<button type="button" class="utensilio' + (brilha && p && id === p.u ? ' luz' : '') + (cz.fase === 'acao' && p && id === p.u ? ' usando' : '') + '" data-u="' + id + '"' + (cz.fase === 'utensilio' ? '' : ' aria-disabled="true"') + '>' + icone(id) + '<span>' + tx(x) + '</span></button>';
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
        '<div class="pergunta"><span class="seta" aria-hidden="true">👇</span><p>' + t('Qual utensílio usar? Escolha embaixo.', 'Which tool do we use? Pick one below.', '¿Qué utensilio usamos? Elige uno abajo.') + '</p></div>';
      if (c3) Cozinha3D.anexar(qs(palco, '.diorama'), cz.estacao || 'porta');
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
    var u = b.getAttribute('data-u');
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
  });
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
  // mexer em círculos com o dedo (ou tocando no botão)
  function giro(alvo, voltas, aoProg, aoFim) {
    var acc = 0, ant = null, fim = false, total = voltas * 2 * Math.PI;
    function ang(e) { var r = alvo.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); return Math.sqrt(dx * dx + dy * dy) < 8 ? null : Math.atan2(dy, dx); }
    function somar(v) { if (fim) return; acc += v; aoProg(Math.min(1, acc / total), acc); if (acc >= total) { fim = true; aoFim(); } }
    alvo.addEventListener('pointerdown', function (e) { e.preventDefault(); ant = ang(e); try { alvo.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
    alvo.addEventListener('pointermove', function (e) {
      if (ant == null) return; var a = ang(e); if (a == null) return;
      var d = a - ant; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ant = a; somar(Math.abs(d));
    });
    ['pointerup', 'pointercancel'].forEach(function (k) { alvo.addEventListener(k, function () { ant = null; }); });
    return somar;
  }
  // o que já está dentro de cada utensílio (para a cor da massa e o quanto está cheio)
  function dentroDe(u) { var cz = jogo.cz; cz.dentro = cz.dentro || {}; return (cz.dentro[u] = cz.dentro[u] || []); }
  function corDe(lista) { return C.misturar(lista.map(C.cor)) || jogo.rec.cor; }
  function nivelDe(lista) { return lista.length ? Math.min(0.85, 0.25 + 0.14 * lista.length) : 0; }
  function centroDe(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }
  // um ingrediente cai no recipiente: pedacinhos caem, o pó faz nuvenzinha, o pacote inclina PARA o recipiente e
  // derrama, o ovo quebra e a gema cai. Depois o recipiente fica mais cheio (com a cor da mistura).
  function cairNo(dest, id, de, depois) {
    var boca = qs(dest, '.boca') || dest, b = centroDe(boca), o = centroDe(de), j = C.jeito(id), cor = C.cor(id), dur = 1000 * VA;
    if (!qs(dest, '.boca')) b.y = centroDe(dest).y - centroDe(dest).h * 0.2;
    if (calmo() || !Element.prototype.animate) { depois(); dest.classList.remove('pula'); void dest.offsetWidth; dest.classList.add('pula'); return; }
    var px = b.x - 46, py = b.y - 74, dx = px - o.x, dy = py - o.y, tilt = j === 'po' || j === 'liquido' || j === 'granulado';
    // o ingrediente vai até em cima do recipiente; pacote: à esquerda, e inclina para a direita (para o recipiente)
    var fim = tilt ? 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) rotate(110deg)' : 'translate(calc(-50% + ' + (b.x - o.x) + 'px), calc(-50% + ' + (py - o.y) + 'px)) rotate(' + (j === 'ovo' ? 0 : 20) + 'deg)';
    var voa = C.particula(icone(id), 'ing-voa', o.x, o.y, [
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: (tilt ? 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))' : 'translate(calc(-50% + ' + (b.x - o.x) + 'px), calc(-50% + ' + (py - o.y) + 'px))') + ' rotate(0deg) scale(1.1)', opacity: 1, offset: 0.4 },
      { transform: fim + ' scale(1.1)', opacity: 1, offset: 0.62 },
      { transform: fim + ' scale(1.1)', opacity: 1, offset: 0.9 },
      { transform: fim + ' scale(.8)', opacity: 0 }], dur);
    if (voa) voa.setAttribute('data-inclina', tilt ? '110' : '0');
    var t1 = dur * 0.55;
    agendarCz(function () {
      if (j === 'pedaco') C.migalhas(b.x, py, null, 4, { html: icone(id), sobe: 0, abre: 46, cai: b.y - py + 6, dur: 520 * VA + 80, espalha: 140 * VA });
      else if (j === 'ovo') {
        C.migalhas(b.x, py, '#fff', 1, { html: '🥚', sobe: 6, abre: -70, cai: 20, dur: 450 }); C.migalhas(b.x, py, '#fff', 1, { html: '🥚', sobe: 6, abre: 70, cai: 20, dur: 450 });
        var gema = C.particula('', 'gema', b.x, py + 6, [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 }, { transform: 'translate(-50%, calc(-50% + ' + (b.y - py) + 'px)) scale(1, .7)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%, calc(-50% + ' + (b.y - py) + 'px)) scale(1.3, .4)', opacity: 0 }], 520 * VA + 60);
        if (gema) gema.style.setProperty('--c', cor);
      } else if (j === 'liquido') {
        var jr = C.particula('', 'jorrinho', b.x - 8, py + 14, [{ transform: 'translateX(-50%) scaleY(0)', opacity: 1 }, { transform: 'translateX(-50%) scaleY(1)', opacity: 1, offset: 0.3 }, { transform: 'translateX(-50%) scaleY(1)', opacity: 1, offset: 0.8 }, { transform: 'translateX(-50%) translateY(' + (b.y - py - 14) + 'px) scaleY(0)', opacity: 0.6 }], 600 * VA + 60);
        if (jr) { jr.style.height = Math.max(10, b.y - py - 14) + 'px'; jr.style.background = cor; }
      } else {   // pó e granulado: chuvinha e uma nuvenzinha quando chega
        var cores = j === 'granulado' ? ['#ff4fa3', '#3ee8ff', '#ffd166', '#7bc950', '#8b5a3c'] : [cor];
        for (var k = 0; k < 14; k++) C.migalhas(b.x - 8 + (Math.random() - 0.5) * 10, py + 14, cores[k % cores.length], 1, { sobe: 0, abre: 16, cai: b.y - py - 14, tam: j === 'granulado' ? 5 : 4, dur: 420 * VA + 60, espalha: 260 * VA });
        if (j === 'po') agendarCz(function () { C.nuvem(b.x, b.y, cor === '#ffffff' ? '#fffaf0' : cor, 7); }, 300 * VA);
      }
    }, t1);
    agendarCz(function () { depois(); dest.classList.remove('pula'); void dest.offsetWidth; dest.classList.add('pula'); }, t1 + 420 * VA);
  }
  function montarAcao(p) {
    var palco = $('palco'), a = p.a, nv = jogo.cfg;
    palco.className = 'palco acao-' + a;
    var big = function (id) { return '<div class="grandao">' + icone(id) + '</div>'; };
    if (a === 'lavar' && !p.ing.length && usaLavar3D()) {
      // v0.12.0: lavar as mãos em 3D (lavar3d.js): a criança sobe no banquinho, abre a torneira, molha, passa sabão,
      // esfrega (círculos com o dedo), enxágua, fecha a torneira e seca na toalha
      var pararL = Lavar3D.montar(palco, { calmo: calmo(), rapido: VA < 1, voltas: 1.5, aoFim: function () { Som.toca('pega'); concluir(); }, textos: {
        subir: [t('Suba no banquinho para alcançar a pia', 'Climb onto the stool to reach the sink', 'Súbete al taburete para llegar al lavabo'), t('🪜 Subir', '🪜 Climb up', '🪜 Subir')],
        abrir: [t('Abra a torneira', 'Turn on the tap', 'Abre el grifo'), t('🚰 Abrir a torneira', '🚰 Turn on the tap', '🚰 Abrir el grifo')],
        molhar: [t('Molhe as mãos na água', 'Wet your hands in the water', 'Mójate las manos en el agua'), t('💧 Molhar', '💧 Wet', '💧 Mojar')],
        sabao: [t('Aperte o sabonete', 'Press the soap', 'Aprieta el jabón'), t('🧴 Sabonete', '🧴 Soap', '🧴 Jabón')],
        esfregar: [t('Esfregue as mãos: faça círculos com o dedo na pia 🔄', 'Scrub your hands: make circles on the sink with your finger 🔄', 'Frótate las manos: haz círculos con el dedo en el lavabo 🔄'), ''],
        enxaguar: [t('Agora enxágue a espuma', 'Now rinse the foam off', 'Ahora aclara la espuma'), t('💦 Enxaguar', '💦 Rinse', '💦 Aclarar')],
        fechar: [t('Feche a torneira para não gastar água', 'Turn off the tap to save water', 'Cierra el grifo para no gastar agua'), t('🚰 Fechar', '🚰 Turn off', '🚰 Cerrar')],
        secar: [t('Seque as mãos na toalha', 'Dry your hands on the towel', 'Sécate las manos con la toalla'), t('🧺 Secar', '🧺 Dry', '🧺 Secar')],
        fim: [t('Mãos limpinhas! ✨', 'Squeaky clean hands! ✨', '¡Manos limpiecitas! ✨')] } });
      fimCz.push(pararL);
    } else if (a === 'lavar') {
      // pia com a torneira aberta: as duas mãos (ou o que está sendo lavado) esfregam junto com o dedo, a espuma
      // aparece aos poucos e, no fim, a água leva a espuma e brilha: "Mãos limpinhas!"
      var maos = !p.ing.length;
      palco.innerHTML = '<p class="instr">' + (maos ? t('Esfregue as mãos fazendo círculos com o dedo 🔄', 'Scrub your hands by making circles with your finger 🔄', 'Frótate las manos haciendo círculos con el dedo 🔄') : t('Esfregue fazendo círculos com o dedo 🔄', 'Scrub by making circles with your finger 🔄', 'Frota haciendo círculos con el dedo 🔄')) + '</p>' +
        '<div class="alvo-giro pia-giro' + (maos ? ' com-maos' : '') + '" style="--p:0">' + C.cenaPia(maos) + (maos ? '' : '<div class="itens-lavar">' + p.ing.map(icone).join('') + '</div>') +
        '<p class="limpinho" hidden>' + (maos ? t('Mãos limpinhas! ✨', 'Squeaky clean hands! ✨', '¡Manos limpiecitas! ✨') : t('Tudo limpinho! ✨', 'All clean! ✨', '¡Todo limpiecito! ✨')) + '</p><span class="barra-giro" aria-hidden="true"><span></span></span></div>' +
        '<button type="button" class="medio bt-alt">' + t('🧼 Esfregar', '🧼 Scrub', '🧼 Frotar') + '</button>';
      var pia = qs(palco, '.alvo-giro'), barraP = qs(palco, '.barra-giro span'), itensL = qs(palco, '.itens-lavar'), tEsf = 0;
      var somarL = giro(pia, 1.5, function (pr, ang) {
        barraP.style.width = (pr * 100) + '%'; C.esfregar(pia, pr, ang);
        if (itensL) itensL.style.transform = 'translate(calc(-50% + ' + (Math.cos(ang) * 6).toFixed(1) + 'px), ' + (Math.sin(ang) * 4).toFixed(1) + 'px) rotate(' + (Math.sin(ang) * 10).toFixed(1) + 'deg)';
        pia.classList.add('esfregando'); clearTimeout(tEsf); tEsf = setTimeout(function () { pia.classList.remove('esfregando'); }, 260);
      }, function () {
        pia.classList.add('limpo'); qs(pia, '.limpinho').hidden = false; Som.toca('pega');
        if (!calmo()) { var c0 = centroDe(pia); C.faiscas(c0.x, c0.y, 10); }
        agendarCz(concluir, 900 * VA + 100);
      });
      fimCz.push(function () { clearTimeout(tEsf); });
      qs(palco, '.bt-alt').addEventListener('click', function () { somarL(Math.PI / 4); Som.toca('toque'); });
    } else if (a === 'mexer') {
      // a colher gira dentro do recipiente com o dedo, e a massa faz um redemoinho
      var onde = p.em, temR = C.temRecipiente(onde), dentro = dentroDe(onde);
      palco.innerHTML = '<p class="instr">' + t('Mexa fazendo círculos com o dedo 🔄', 'Stir by making circles with your finger 🔄', 'Remueve haciendo círculos con el dedo 🔄') + '</p>' +
        '<div class="alvo-giro mexe-giro" style="--p:0">' + (temR ? '<div class="grandao com-recip">' + C.recipiente(onde) + '</div>' : big(onde)) + '<span class="colher-gira" aria-hidden="true">🥄</span></div>' +
        '<button type="button" class="medio bt-alt">' + t('🔄 Mexer', '🔄 Stir', '🔄 Remover') + '</button>';
      var alvo = qs(palco, '.alvo-giro'), col = qs(palco, '.colher-gira'), rede = qs(palco, '.redemoinho');
      if (temR) { C.encher(alvo, Math.max(0.55, nivelDe(dentro)), corDe(dentro)); qs(palco, '.giro-sup').setAttribute('opacity', '1'); }
      var somar = giro(alvo, nv.id === 'dificil' ? 3 : 2, function (pr, ang) {
        alvo.style.setProperty('--p', pr.toFixed(3));
        col.style.transform = 'translate(' + (Math.cos(ang) * 30).toFixed(1) + 'px, ' + (Math.sin(ang) * 11).toFixed(1) + 'px) rotate(' + (Math.cos(ang) * 14).toFixed(1) + 'deg)';
        if (rede) rede.style.transform = 'rotate(' + (ang * 180 / Math.PI).toFixed(1) + 'deg)';
      }, concluir);
      qs(palco, '.bt-alt').addEventListener('click', function () { somar(Math.PI / 4); Som.toca('toque'); });
    } else if (a === 'cortar') {
      var fila = p.ing.slice(), cortes = 0, PRECISA = nv.id === 'facil' ? 3 : 4;
      palco.innerHTML = '<p class="instr">' + t('Deslize o dedo por cima para cortar ✋➡️ (ou toque)', 'Swipe your finger across to cut ✋➡️ (or tap)', 'Desliza el dedo por encima para cortar ✋➡️ (o toca)') + '</p>' +
        '<div class="tabua-alvo" tabindex="0" role="button"><div class="pedacos"></div><span class="faca-mov" aria-hidden="true">' + ART.S.faca + '</span></div><p class="contador"></p>';
      var tab = qs(palco, '.tabua-alvo'), ped = qs(palco, '.pedacos'), cont = qs(palco, '.contador'), faca = qs(palco, '.faca-mov'), x0 = null;
      tab.setAttribute('aria-label', t('Cortar', 'Cut', 'Cortar'));
      function mostrarItem() { var id = fila[0]; ped.innerHTML = '<span class="inteiro">' + icone(id) + '</span>'; cont.textContent = L.nomeIng(id, lingua) + ': 0/' + PRECISA; }
      function cortar() {
        if (!fila.length) return;
        cortes++; Som.toca('toque');
        var rx = 20 + Math.random() * 60;
        var risco = document.createElement('span'); risco.className = 'risco'; risco.style.left = rx + '%'; risco.style.transform = 'rotate(' + (60 + Math.random() * 60) + 'deg)'; tab.appendChild(risco); setTimeout(function () { risco.remove(); }, 500);
        var id = fila[0];
        ped.innerHTML = Array(cortes + 1).join('<span class="pedaco">' + icone(id) + '</span>');
        var ult = ped.lastElementChild; if (ult) ult.classList.add('novo');
        // pedacinhos pulam do corte e caem na tábua
        if (!calmo()) { var r = tab.getBoundingClientRect(); C.migalhas(r.left + r.width * rx / 100, r.top + r.height * 0.45, C.cor(id), 6, { abre: 70, sobe: 22, cai: r.height * 0.3, tam: 7 }); }
        cont.textContent = L.nomeIng(id, lingua) + ': ' + cortes + '/' + PRECISA;
        if (cortes >= PRECISA) { fila.shift(); cortes = 0; if (fila.length) agendarCz(mostrarItem, 450); else concluir(); }
      }
      tab.addEventListener('pointerdown', function (e) { e.preventDefault(); x0 = [e.clientX, e.clientY]; try { tab.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
      tab.addEventListener('pointermove', function (e) { var r = tab.getBoundingClientRect(); faca.style.left = (e.clientX - r.left) + 'px'; faca.style.top = (e.clientY - r.top) + 'px'; faca.classList.add('vis'); });
      tab.addEventListener('pointerup', function () { if (x0) { x0 = null; cortar(); } faca.classList.remove('vis'); });
      tab.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cortar(); } });
      mostrarItem();
    } else if (a === 'por') {
      var certos = p.ing.slice(), outros = jogo.precisa.map(function (x) { return x.id; }).filter(function (id) { return certos.indexOf(id) < 0; });
      var chips = certos.concat(nv.id === 'facil' ? [] : embaralhar(outros).slice(0, 2));
      chips = nv.id === 'facil' ? chips : embaralhar(chips);
      var temRp = C.temRecipiente(p.u), dentroP = dentroDe(p.u);
      palco.innerHTML = '<p class="instr">' + t('Toque em cada ingrediente para colocar ', 'Tap each ingredient to put it ', 'Toca cada ingrediente para ponerlo ') + ix(D.utensilio[p.u].na) + '</p>' +
        '<div class="grandao destino' + (temRp ? ' com-recip' : '') + '">' + (temRp ? C.recipiente(p.u) : icone(p.u)) + '</div>' +
        '<div class="chips">' + chips.map(function (id) { return '<button type="button" class="chip-ing" data-ing="' + id + '">' + icone(id) + '<span>' + L.nomeQtd(id, L.quantidade(jogo.rec, jogo.nivel, id, jogo.fator), lingua) + '</span></button>'; }).join('') + '</div>';
      var faltam = certos.length, dest = qs(palco, '.destino');
      if (temRp) C.encher(dest, nivelDe(dentroP), corDe(dentroP));
      qs(palco, '.chips').addEventListener('click', function (e) {
        var b = e.target.closest('.chip-ing'); if (!b || b.disabled) return;
        var id = b.getAttribute('data-ing');
        if (certos.indexOf(id) >= 0) {
          b.disabled = true; b.classList.add('foi'); Som.toca('pega');
          dentroP.push(id);
          var n = nivelDe(dentroP), cor = corDe(dentroP);
          cairNo(dest, id, b, function () { if (temRp) C.encher(dest, n, cor); });
          if (!--faltam) agendarCz(concluir, 1500 * VA + 50);
        } else { erro(); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); aviso(t('Esse não é deste passo!', 'That one isn\'t for this step!', '¡Ese no es de este paso!'), 1800); }
      });
    } else if (a === 'bater') {
      // a máquina treme e gira por dentro (redemoinho) enquanto o dedo segura
      // v0.12.0: com o liquidificador em 3D (render), a mistura colorida gira dentro do copo de vidro dele
      var liq = p.u === 'liquidificador' && !ART.render('liquidificador'), liq3d = p.u === 'liquidificador' && !liq, dentroB = dentroDe(p.u);
      palco.innerHTML = '<p class="instr">' + t('Segure o botão até a barra encher ✋', 'Hold the button until the bar is full ✋', 'Mantén pulsado el botón hasta que se llene la barra ✋') + '</p>' +
        '<div class="grandao maquina m-' + p.u + (liq ? ' com-recip' : '') + '">' + (liq ? C.recipiente('liquidificador') : icone(p.u) + (liq3d ? '<span class="mistura3d" aria-hidden="true" style="--c:' + (corDe(dentroB) || jogo.rec.cor) + '"></span>' : '') + '<span class="turbilhao" aria-hidden="true"></span>') + '</div>' +
        '<button type="button" class="grande bt-segurar">' + (p.u === 'espremedor' ? t('🍊 Segure para espremer', '🍊 Hold to squeeze', '🍊 Mantén pulsado para exprimir') : t('✋ Segure para bater', '✋ Hold to blend', '✋ Mantén pulsado para batir')) + '<span class="barra"><span></span></span></button>';
      var maq = qs(palco, '.maquina'), bt = qs(palco, '.bt-segurar'), barra = qs(bt, '.barra span');
      if (liq) { C.encher(maq, Math.max(0.5, nivelDe(dentroB)), corDe(dentroB)); qs(maq, '.giro-sup').setAttribute('opacity', '1'); }
      var ligaM = function () { maq.classList.add('treme-sem-fim'); palco.classList.add('batendo'); };
      var paraM = function () { maq.classList.remove('treme-sem-fim'); palco.classList.remove('batendo'); };
      bt.addEventListener('pointerdown', ligaM);
      ['pointerup', 'pointerleave', 'pointercancel', 'keyup'].forEach(function (k) { bt.addEventListener(k, paraM); });
      fimCz.push(segurar(bt, 1800 * V, function (pr) {
        barra.style.width = (pr * 100) + '%';
        if (p.u === 'espremedor' && !calmo() && Math.random() < 0.18) { var c1 = centroDe(maq); C.migalhas(c1.x + (Math.random() - 0.5) * 30, c1.y, '#ffb21a', 1, { sobe: 10, abre: 40, cai: c1.h * 0.4, tam: 6 }); }
      }, function () {
        paraM(); bt.disabled = true;
        (p.ing || []).forEach(function (id) { if (dentroB.indexOf(id) < 0) dentroB.push(id); });
        concluir();
      }));
    } else if (a === 'ligar' || a === 'desligar') {
      // chama tremulando, a panela chiando e soltando vapor; desligar: a chama encolhe e o vapor some
      var liga = a === 'ligar';
      palco.innerHTML = '<p class="instr">' + (liga ? t('Gire o botão do fogão para acender o fogo 🔥', 'Turn the stove knob to light the flame 🔥', 'Gira el mando del fogón para encender el fuego 🔥') : t('Gire o botão para apagar o fogo', 'Turn the knob to put out the flame', 'Gira el mando para apagar el fuego')) + '</p>' +
        '<div class="fogao-cena' + (liga ? '' : ' quente') + '">' + big('fogao') + (p.em ? '<div class="em-cima">' + icone(p.em) + '</div>' : '') +
        '<span class="chama' + (liga ? '' : ' acesa') + '" aria-hidden="true"><i>🔥</i><i>🔥</i></span>' + vaporHtml() + '</div>' +
        '<button type="button" class="botao-fogao' + (liga ? '' : ' girado') + '" aria-label="' + (liga ? t('Ligar o fogo', 'Turn on the flame', 'Encender el fuego') : t('Desligar o fogo', 'Turn off the flame', 'Apagar el fuego')) + '"><span></span></button>';
      qs(palco, '.botao-fogao').addEventListener('click', function () {
        this.classList.toggle('girado', liga); qs(palco, '.chama').classList.toggle('acesa', liga); qs(palco, '.fogao-cena').classList.toggle('quente', liga);
        this.disabled = true; Som.toca('toque'); agendarCz(concluir, 900 * VA + 100);
      });
    } else if (a === 'despejar') {
      // o utensílio levanta, inclina PARA o lado do recipiente (bico em cima dele) e o jorro cai lá dentro, enchendo
      var de = p.de, dentroO = dentroDe(de), dentroA = dentroDe(p.u), corO = corDe(dentroO);
      var grosso = dentroO.some(function (id) { return ['farinha', 'polvilho', 'ovo', 'cenoura', 'banana', 'chocolate', 'leitecond'].indexOf(id) >= 0; });
      palco.innerHTML = '<p class="instr">' + t('Toque ' + D.utensilio[de].na[0], 'Tap the ' + D.utensilio[de].en.toLowerCase(), 'Toca ' + D.utensilio[de].na[2].replace(/^en /, '')) + t(' para despejar', ' to pour', ' para verter') + '</p>' +
        '<div class="despejo" data-fase="pronto">' + C.cenaDespejo(de, p.u) + '<button type="button" class="origem" aria-label="' + t('Despejar', 'Pour', 'Verter') + '"><span class="dedo" aria-hidden="true">👆</span></button></div>';
      var desp = qs(palco, '.despejo'), n0 = nivelDe(dentroA);
      C.encher(desp, n0, corDe(dentroA));
      qs(palco, '.origem').addEventListener('click', function () {
        if (this.disabled) return;
        this.disabled = true; desp.classList.add('despejando'); Som.toca('pega');
        var todos = dentroA.concat(dentroO.length ? dentroO : [jogo.rec.cor]);
        fimCz.push(C.animarDespejo(desp, { cor: corO, grosso: grosso, dur: 2600 * VA + 100, calmo: calmo(), n0: n0, n1: Math.max(0.6, Math.min(0.88, n0 + 0.45)), corAlvo: C.misturar(todos.filter(function (x) { return x.charAt(0) !== '#'; }).map(C.cor)) || corO,
          aoFim: function () { dentroO.forEach(function (id) { dentroA.push(id); }); dentroO.length = 0; agendarCz(concluir, 200 * VA + 50); } }));
      });
    } else if (a === 'virar') {
      palco.innerHTML = '<p class="instr">' + t('Espere dourar e toque em Virar!', 'Wait until it\'s golden and tap Flip!', '¡Espera a que se dore y luego dale la vuelta!') + '</p><div class="frigideira-cena quente">' + big(p.em) + '<span class="massa" style="--d:0"></span>' + vaporHtml() + '</div>' +
        '<button type="button" class="grande bt-virar">' + t('🔄 Virar!', '🔄 Flip!', '🔄 ¡Dale la vuelta!') + '</button>';
      var massa = qs(palco, '.massa'), btv = qs(palco, '.bt-virar'), pr = 0;
      var tv = setInterval(function () { pr = Math.min(1, pr + 0.05 / (2.6 * V)); massa.style.setProperty('--d', pr.toFixed(2)); if (pr >= 0.6) btv.classList.add('luz'); }, 50);
      fimCz.push(function () { clearInterval(tv); });
      btv.addEventListener('click', function () {
        if (pr < 0.6) { aviso(t('Ainda não dourou! Espere mais um pouquinho.', 'Not golden yet! Wait a little bit more.', '¡Todavía no se ha dorado! Espera un poquito más.'), 1800); return; }
        clearInterval(tv); btv.disabled = true; massa.classList.add('vira'); agendarCz(concluir, 700 * V + 100);
      });
    } else if (a === 'assar' || a === 'gelar' || a === 'esperar') {
      // forno: a janelinha acende e brilha, com calor subindo; geladeira: a porta abre e sai uma fumacinha gelada;
      // relógio: faz tique-taque. O relógio redondo conta o tempo.
      var cfgT = { assar: ['forno', t('🍽️ Pôr no forno', '🍽️ Put in the oven', '🍽️ Meter al horno'), t('🧤 Tirar do forno', '🧤 Take it out', '🧤 Sacar del horno'), 5], gelar: ['geladeira', t('❄️ Pôr na geladeira', '❄️ Put in the fridge', '❄️ Meter en la nevera'), t('Tirar da geladeira', 'Take it out of the fridge', 'Sacar de la nevera'), 4], esperar: ['relogio', t('⏰ Começar a esperar', '⏰ Start waiting', '⏰ Empezar a esperar'), t('✅ Pronto!', '✅ Ready!', '✅ ¡Listo!'), 4] }[a];
      var extra = a === 'assar' ? '<span class="brilho-forno" aria-hidden="true"></span><span class="calor" aria-hidden="true"><i></i><i></i><i></i></span>'
        : a === 'gelar' ? '<span class="dentro-gel" aria-hidden="true">' + ART.imgFoto(jogo.rec.id) + '</span><span class="porta-gel" aria-hidden="true"></span>' : '';
      palco.innerHTML = '<p class="instr">' + t('Coloque e espere o tempo passar', 'Put it in and wait for the time to pass', 'Mételo y espera a que pase el tiempo') + '</p><div class="timer-cena"><div class="aparelho a-' + cfgT[0] + '">' + big(cfgT[0]) + extra + '</div><div class="timer" style="--p:0"><span></span></div></div>' +
        '<button type="button" class="grande bt-timer">' + cfgT[1] + '</button>';
      var btt = qs(palco, '.bt-timer'), tim = qs(palco, '.timer'), apar = qs(palco, '.aparelho'), fase = 0;
      btt.addEventListener('click', function () {
        if (fase === 0) {
          fase = 1; btt.disabled = true; Som.toca('toque'); palco.classList.add('ligado');
          if (a === 'gelar') {
            apar.classList.add('aberta');
            if (!calmo()) [0, 260, 520].forEach(function (ms) { agendarCz(function () { var c2 = centroDe(apar); C.nuvem(c2.x + c2.w * 0.1, c2.y + c2.h * 0.15, '#e3f4ff', 5); }, ms * VA); });
            agendarCz(function () { apar.classList.remove('aberta'); }, 1100 * VA + 100);
          }
          var dur = cfgT[3] * 1000 * V, ini = Date.now();
          var iv = setInterval(function () {
            var pr2 = Math.min(1, (Date.now() - ini) / dur); tim.style.setProperty('--p', pr2.toFixed(3)); qs(tim, 'span').textContent = Math.ceil((1 - pr2) * cfgT[3]);
            if (pr2 >= 1) { clearInterval(iv); fase = 2; btt.disabled = false; btt.textContent = cfgT[2]; btt.classList.add('luz'); qs(tim, 'span').textContent = '✔'; Som.toca('pega'); palco.classList.add('pronto-t'); }
          }, 100);
          fimCz.push(function () { clearInterval(iv); });
        } else if (fase === 2) { btt.disabled = true; concluir(); }
      });
    } else if (a === 'maos') {
      var toques = 0, N = 5;
      palco.innerHTML = '<p class="instr">' + t('Toque na massa para modelar com as mãos 🤲', 'Tap the dough to shape it with your hands 🤲', 'Toca la masa para darle forma con las manos 🤲') + '</p>' +
        '<button type="button" class="massa-mao" style="--c:' + jogo.rec.cor + '" aria-label="' + t('Massa', 'Dough', 'Masa') + '"></button><div class="bolinhas"></div><p class="contador">0/' + N + '</p>';
      var mm = qs(palco, '.massa-mao'), bol = qs(palco, '.bolinhas'), cn = qs(palco, '.contador');
      mm.addEventListener('click', function () {
        if (toques >= N) return; toques++; Som.toca('toque');
        mm.classList.remove('aperta'); void mm.offsetWidth; mm.classList.add('aperta');
        if (!calmo()) { var c3 = centroDe(mm); C.nuvem(c3.x, c3.y - c3.h * 0.3, '#fff6e6', 3); }
        var s = document.createElement('span'); s.className = 'bolinha'; s.style.setProperty('--c', jogo.rec.cor); bol.appendChild(s); cn.textContent = toques + '/' + N;
        if (toques >= N) concluir();
      });
    } else if (a === 'servir') {
      palco.innerHTML = '<p class="instr">' + t('Toque para servir! 😋', 'Tap to serve! 😋', '¡Toca para servir! 😋') + '</p><button type="button" class="bt-servir" aria-label="' + t('Servir', 'Serve', 'Servir') + '">' + icone(p.u) + '<span class="comida" aria-hidden="true">' + ART.imgFoto(jogo.rec.id) + '</span>' + vaporHtml() + '</button>';
      qs(palco, '.bt-servir').addEventListener('click', function () {
        this.disabled = true; this.classList.add('servido');
        if (!calmo()) { var c4 = centroDe(this); C.faiscas(c4.x, c4.y - c4.h * 0.1, 9); }
        agendarCz(concluir, 600 * V + 100);
      });
    }
  }
  function vaporHtml() { return '<span class="vapores" aria-hidden="true"><i></i><i></i><i></i></span><span class="chiado" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'; }

  // ---------- receita pronta ----------
  function terminar() {
    var r = tempoRestante(), atrasou = r != null && r <= 0;
    var est = L.estrelas({ erros: jogo.erros, atrasou: atrasou }), nv = jogo.cfg;
    clearInterval(tSol);
    salvarProgresso(jogo.rec.id, jogo.nivel, est);
    // o menininho comendo o prato (garfo e faquinha, mastiga, lambe os lábios, "Hmm!"), com vapor e brilhos
    pararMenino();
    $('prontoPrato').innerHTML = C.menino({ cor: jogo.rec.cor, prato: jogo.rec.e, foto: ART.foto(jogo.rec.id), hmm: t('Hmm!', 'Yum!', '¡Mmm!') });
    if (!calmo()) pararMenino = C.animarMenino(qs($('prontoPrato'), 'svg'));
    // a família à mesa: cada um com o seu prato (a foto de verdade), comendo junto com o menininho
    var outros = jogo.familia.filter(function (x) { return x !== 'eu'; }).map(function (id) { return Object.assign({}, D.pessoa[id], { nome: tx(D.pessoa[id]) }); });
    $('prontoFamilia').innerHTML = outros.length ? C.familia(outros, ART.foto(jogo.rec.id)) : ''; $('prontoFamilia').hidden = !outros.length;
    foto = { rec: jogo.rec, est: est, nivel: nv.e + ' ' + tx(nv) };
    $('prontoTitulo').textContent = t('🎉 Oba! Você fez: ', '🎉 Yay! You made: ', '🎉 ¡Genial! Has hecho: ') + tx(jogo.rec) + '!';
    $('prontoEstrelas').innerHTML = '<span aria-label="' + est + t(' estrelas', ' stars', ' estrellas') + '">' + '⭐'.repeat(est) + '<span class="apagada">' + '☆'.repeat(3 - est) + '</span></span>';
    $('prontoNota').textContent = atrasou ? t('🌙 Ficou de noite, mas a comida ficou uma delícia!', '🌙 It got dark, but the food is delicious!', '🌙 Se ha hecho de noche, ¡pero la comida ha quedado riquísima!')
      : jogo.erros ? t('Você acertou quase tudo! Errinhos: ' + jogo.erros, 'You got almost everything right! Little mistakes: ' + jogo.erros, '¡Has acertado casi todo! Fallitos: ' + jogo.erros) : t('Perfeito, sem nenhum erro! 👏', 'Perfect, no mistakes at all! 👏', '¡Perfecto, sin ningún error! 👏');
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
    C.foto({ titulo: t('Mão na Massa', 'My Little Big Chef', 'Manos a la Masa'), receita: tx(foto.rec), prato: foto.rec.e, foto: ART.foto(foto.rec.id), cor: foto.rec.cor, estrelas: foto.est, hmm: t('Hmm!', 'Yum!', '¡Mmm!'),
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
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* sem modo offline */ });

  traduzir(); desenharMenu();
  // trocaram o idioma na estante (outra aba): os textos e o menu mudam na hora; as outras telas, ao abrir de novo
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function (c) { lingua = c; traduzir(); desenharMenu(); });

  // para os testes e para quem quiser espiar no console
  window.Cozinha = { versao: APP_VERSION, jogo: function () { return jogo; }, atual: function () { return atual; }, ir: ir, mostrar: mostrar };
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
