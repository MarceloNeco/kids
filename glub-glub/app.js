/* GLUB GLUB — telas (começo, jogo, fim, álbum), botões, placar, baldes, faixas e o laço do jogo.
   As regras ficam em regras.js (GlubRegras), o desenho em arte.js (GlubArte), os sons em som.js (GlubSom).
   Dupla online (cada um no seu celular): a sala é a de rede.js (GlubRede); o anfitrião roda o lago e manda fotos, o
   convidado desenha as fotos e manda os toques (ficha docs/specs/glub-glub-dupla-online.md).
   Com ?teste aparece window.GlubDebug (usado pelos testes no navegador); ?vitrine põe todos os bichos no lago (prints).
   Versão: APP_VERSION aqui = VERSAO no sw.js = primeira entrada do versoes.json. */
(function () {
  'use strict';
  var APP_VERSION = '0.4.1', APP_DATA = '24/Dez/2026';
  var R = window.GlubRegras, A = window.GlubArte, Som = window.GlubSom, G = window.GlubRede;
  var $ = function (id) { return document.getElementById(id); };
  var BUSCA = location.search, TESTE = /[?&]teste\b/.test(BUSCA), VITRINE = /[?&]vitrine\b/.test(BUSCA), RODADA_PEDIDA = (BUSCA.match(/[?&]rodada=(\w+)/) || [])[1];
  var calmo = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // trilha: músicas alegres de sol e água, que já moram na Bagunçolândia, na Rabiscolândia e na Purpurina (créditos em CREDITOS.md)
  var KM = 'Kevin MacLeod', CC = 'CC BY 4.0', CC0 = 'CC0 1.0 (FreePD)', B = '../baguncolandia/musicas/', RB = '../rabiscolandia/musicas/';
  var MUSICAS = [
    { a: B + 'ukulele-song.mp3', t: 'Ukulele Song', au: 'Rafael Krux', lic: CC0 },
    { a: B + 'funshine.mp3', t: 'Funshine', au: KM, lic: CC0 },
    { a: B + 'city-sunshine.mp3', t: 'City Sunshine', au: KM, lic: CC0 },
    { a: B + 'llama-in-pajama.mp3', t: 'Llama in Pajama', au: 'Rafael Krux', lic: CC0 },
    { a: B + 'my-giant-bunny-friend.mp3', t: 'My Giant Bunny Friend', au: 'Bryan Teoh', lic: CC0 },
    { a: B + 'silly-boy.mp3', t: 'Silly Boy', au: 'Rafael Krux', lic: CC0 },
    { a: B + 'spring-chicken.mp3', t: 'Spring Chicken', au: 'Bryan Teoh', lic: CC0 },
    { a: RB + 'life-of-riley.mp3', t: 'Life of Riley', au: KM, lic: CC },
    { a: RB + 'carpe-diem.mp3', t: 'Carpe Diem', au: KM, lic: CC },
    { a: RB + 'sunflower-dance-party.mp3', t: 'Sunflower Dance Party', au: KM, lic: CC },
    { a: RB + 'music-to-delight.mp3', t: 'Music to Delight', au: KM, lic: CC },
    { a: '../purpurina/musicas/moonlight-beach.mp3', t: 'Moonlight Beach', au: KM, lic: CC }
  ];

  /* ---------- preferências e álbum (no aparelho) ---------- */
  var CH_PREF = 'bolinho:glub-glub:pref', CH_ALBUM = 'bolinho:glub-glub:album';
  function lerJSON(k, pad) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : pad; } catch (e) { return pad; } }
  function gravarJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var pref = Object.assign({ modo: 'sozinho', quem: 'juca', niveis: ['facil', 'facil'], hora: 'auto', efeitos: true }, lerJSON(CH_PREF, {}));
  if (!Array.isArray(pref.niveis) || pref.niveis.length !== 2) pref.niveis = ['facil', 'facil'];
  delete pref.lingua;   // o idioma não fica mais nas preferências do jogo: vem da estante (../idioma.js)
  var lingua = window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt';   // 'pt' | 'en' | 'es', escolhido na estante
  function salvarPref() { gravarJSON(CH_PREF, pref); }
  var album = lerJSON(CH_ALBUM, {}), CH_RECORDES = 'bolinho:glub-glub:recordes';

  /* ---------- missão do dia e prêmios (0.3.0; docs/specs/glub-glub-missoes.md) ---------- */
  var CH_MISSAO = 'bolinho:glub-glub:missao', QUEM = ['juca', 'lili'];
  function hoje() { var d = new Date(), dois = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function missaoDeHoje() {   // { dia, n = quantos já pescou hoje, feitas = missões cumpridas até hoje }
    var g = lerJSON(CH_MISSAO, {}), dia = hoje(), feitas = g.feitas > 0 ? Math.floor(g.feitas) : 0;
    return { dia: dia, n: g.dia === dia && g.n > 0 ? Math.floor(g.n) : 0, feitas: feitas };
  }
  function premiosAbertos() { return R.premios(album, missaoDeHoje().feitas); }
  if (!pref.roupa || typeof pref.roupa !== 'object') pref.roupa = {};
  // o que cada um veste, [chapéu, vara]; prêmio que não está aberto neste aparelho não vale
  function roupaDe(q) {
    var r = pref.roupa[q], ab = premiosAbertos();
    return [R.CHAPEUS, R.VARAS].map(function (l, k) { var i = Array.isArray(r) ? r[k] : 0; return l[i] && ab.indexOf(l[i]) >= 0 ? i : 0; });
  }
  function vestir(q, premio, tira) {   // tira = tocar de novo no que já veste volta ao original
    var r = roupaDe(q), k = R.CHAPEUS.indexOf(premio) > 0 ? 0 : 1, i = (k ? R.VARAS : R.CHAPEUS).indexOf(premio);
    r[k] = tira && r[k] === i ? 0 : i; pref.roupa[q] = r; salvarPref();
  }
  function nomePremio(p) {
    return { 'chapeu-azul': t('Chapéu azul', 'Blue hat', 'Sombrero azul'), 'chapeu-roxo': t('Chapéu roxo', 'Purple hat', 'Sombrero morado'), 'chapeu-arcoiris': t('Chapéu arco-íris', 'Rainbow hat', 'Sombrero arcoíris'),
      'vara-vermelha': t('Vara vermelha', 'Red rod', 'Caña roja'), 'vara-dourada': t('Vara dourada', 'Golden rod', 'Caña dorada'), 'vara-arcoiris': t('Vara arco-íris', 'Rainbow rod', 'Caña arcoíris') }[p];
  }
  function nomePagina(id) {
    return { raso: t('🐟 Rasinho', '🐟 The shallows', '🐟 Lo menos hondo'), meio: t('🐢 Meio do lago', '🐢 Middle of the lake', '🐢 En medio del lago'), tesouros: t('🧰 Tesouros', '🧰 Treasures', '🧰 Tesoros'),
      fundo: t('🦈 Fundo', '🦈 The deep', '🦈 El fondo'), encantado: t('🧜‍♀️ Lago encantado', '🧜‍♀️ Enchanted lake', '🧜‍♀️ Lago encantado'), raros: t('🌟 Raros', '🌟 Rare ones', '🌟 Raros') }[id];
  }
  function desenharPeca(cv, q, premio) {   // o ícone do prêmio: a peça do próprio desenho, já pintada
    GlubArte.prontas(q).then(function () {
      var k = R.CHAPEUS.indexOf(premio) > 0 ? 0 : 1, r = [0, 0]; r[k] = (k ? R.VARAS : R.CHAPEUS).indexOf(premio);
      var p = GlubArte.peca(q, r, k ? 'vara' : 'chapeu'); if (!p) return;
      var e = Math.min(cv.width / p.width, cv.height / p.height); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
      cv.getContext('2d').drawImage(p, (cv.width - p.width * e) / 2, (cv.height - p.height * e) / 2, p.width * e, p.height * e);
    });
  }
  function pintarMissao() {
    var g = missaoDeHoje(), m = R.missao(g.dia), feita = g.n >= m.n, d = $('missao'); d.textContent = ''; d.classList.toggle('feita', feita);
    var im = document.createElement('img'); im.src = 'img/' + m.id + '.webp'; im.alt = ''; d.appendChild(im);
    var s = document.createElement('span'), p = document.createElement('small'); p.textContent = feita ? t('✅ Missão cumprida!', '✅ Mission done!', '✅ ¡Misión cumplida!') : t('🎯 Missão de hoje', "🎯 Today's mission", '🎯 Misión de hoy');
    s.appendChild(p); s.appendChild(document.createTextNode(nomeBicho(m.id) + ' ' + Math.min(g.n, m.n) + '/' + m.n)); d.appendChild(s);
  }
  function contarMissao(e) {
    var g = missaoDeHoje(), m = R.missao(g.dia); if (e.bicho.id !== m.id || g.n >= m.n) return;
    g.n++; if (g.n >= m.n) g.feitas++;
    gravarJSON(CH_MISSAO, g);
    var pt = R.ponta(E, e.j); efeito('pontos', pt.x, E.sup + 60, '🎯 ' + g.n + '/' + m.n, '#9dffb0');
    if (g.n >= m.n) { Som.balde(); faixa(t('🎯 Missão do dia cumprida!', "🎯 Today's mission done!", '🎯 ¡Misión del día cumplida!'), 2200); }
  }

  var IDX = { pt: 0, en: 1, es: 2 };
  function t(pt, en, es) { return lingua === 'en' ? en : lingua === 'es' ? es : pt; }
  function nomeBicho(id) { var d = R.POR_ID[id]; return d ? d.nome[lingua] || d.nome.pt : id; }
  function dataVersao() {   // PT 14/Nov/2026 · EN Nov/14/2026 · ES 14/nov/2026
    var p = APP_DATA.split('/');
    var mes = ({ Jan: ['Jan', 'ene'], Fev: ['Feb', 'feb'], Abr: ['Apr', 'abr'], Mai: ['May', 'may'], Ago: ['Aug', 'ago'], Set: ['Sep', 'sep'], Out: ['Oct', 'oct'], Dez: ['Dec', 'dic'] })[p[1]] || [p[1], p[1].toLowerCase()];   // month in EN and ES
    return t(APP_DATA, mes[0] + '/' + p[0] + '/' + p[2], p[0] + '/' + mes[1] + '/' + p[2]);
  }
  function traduzir() {
    document.documentElement.lang = t('pt-BR', 'en-US', 'es-ES');   // os mesmos do ../idioma.js
    function parte(el, at) { var p = el.getAttribute(at).split('|'); return p[IDX[lingua]] != null ? p[IDX[lingua]] : p[0]; }
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = parte(el, 'data-t'); });
    document.querySelectorAll('[data-rotulo]').forEach(function (el) { el.setAttribute('aria-label', parte(el, 'data-rotulo')); });
    $('versao').textContent = t('Versão ', 'Version ', 'Versión ') + APP_VERSION + ' · ' + dataVersao();
    pintarMenu();
  }
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function (c) {   // trocaram o idioma na estante, noutra aba
    lingua = c; traduzir(); pintarHud(true);
    if (tela === 'album') abrirAlbum();
  });

  /* ---------- telas ---------- */
  var tela = 'menu', empurrado = false;
  function mostrar(id) {
    document.querySelectorAll('.tela').forEach(function (s) { s.classList.toggle('ativa', s.id === id); });
    tela = id;
    document.body.classList.toggle('jogando', id === 'jogo'); document.body.setAttribute('data-tela', id);
  }
  function entrar(id) { if (!empurrado) { try { history.pushState({ glub: id }, ''); empurrado = true; } catch (e) {} } mostrar(id); }
  function irMenu() {
    sairDaSala(true);
    fecharFim(); E = null; humano = []; if (guia) { guia = null; guiar(0); }
    if (window.Trilha) Trilha.volume(null);
    mostrar('menu'); pintarMenu(); novoLagoDeEnfeite();
  }
  window.addEventListener('popstate', function () { empurrado = false; if (tela !== 'menu') irMenu(); });
  function voltarMenu() { if (empurrado) history.back(); else irMenu(); }
  if (window.BolinhoNav) BolinhoNav.iniciar({ jogo: 'glub-glub', noInicio: function () { return tela === 'menu'; }, irParaInicio: voltarMenu,
    emAndamento: function () { return tela === 'jogo' && !!E && !E.acabou; } });

  /* ---------- menu ---------- */
  function deitado() { return innerWidth > innerHeight; }
  function cabemDois() { return deitado() || innerWidth >= 700; }   // celular em pé: os botões dos dois não cabem
  function marcar(sel, attr, valor) { document.querySelectorAll(sel).forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute(attr) === valor)); }); }
  function pintarMenu() {
    marcar('[data-modo]', 'data-modo', pref.modo);
    marcar('[data-quem]', 'data-quem', pref.quem);
    marcar('[data-nivel-j="0"]', 'data-nivel', pref.niveis[0]);
    marcar('[data-nivel-j="1"]', 'data-nivel', pref.niveis[1]);
    var dois = pref.modo === 'dois';
    $('linhaSozinho').hidden = dois;   // no online, quem cria a sala escolhe o personagem (o outro fica com o outro)
    $('linhaNivel1').hidden = !dois;
    $('rotuloNivel0').textContent = dois ? t('Nível do Juca', "Juca's level", 'Nivel de Juca') : t('Nível', 'Level', 'Nivel');
    var bloqueia = dois && !cabemDois();
    $('avisoDeitar').hidden = !bloqueia;
    $('btJogar').disabled = bloqueia;
    pintarMissao(); $('btAlbum').classList.toggle('tem-premio', premiosAbertos().length > (pref.premiosVistos || 0));
    $('btHora').textContent = { auto: '🕒', dia: '☀️', tarde: '🌅', noite: '🌙' }[pref.hora] || '🕒';
    $('btHora').setAttribute('aria-label', t('Hora do dia: ', 'Time of day: ', 'Momento del día: ') + ({ auto: t('a do relógio', 'the clock', 'la del reloj'), dia: t('dia', 'day', 'día'), tarde: t('entardecer', 'sunset', 'atardecer'), noite: t('noite', 'night', 'noche') }[pref.hora]));
  }
  document.querySelectorAll('[data-modo]').forEach(function (b) { b.addEventListener('click', function () { pref.modo = b.getAttribute('data-modo'); salvarPref(); pintarMenu(); Som.toque(); }); });
  document.querySelectorAll('[data-quem]').forEach(function (b) { b.addEventListener('click', function () { pref.quem = b.getAttribute('data-quem'); salvarPref(); pintarMenu(); Som.toque(); }); });
  document.querySelectorAll('[data-nivel-j]').forEach(function (b) {
    b.addEventListener('click', function () { pref.niveis[+b.getAttribute('data-nivel-j')] = b.getAttribute('data-nivel'); salvarPref(); pintarMenu(); Som.toque(); });
  });
  $('btHora').addEventListener('click', function () { var o = ['auto', 'dia', 'tarde', 'noite']; pref.hora = o[(o.indexOf(pref.hora) + 1) % o.length]; salvarPref(); pintarMenu(); Som.toque(); montarTela(true); });
  $('btAjuda').addEventListener('click', function () { var a = $('ajuda'); a.hidden = !a.hidden; this.setAttribute('aria-expanded', String(!a.hidden)); });
  function pintarEfeitos() { $('btEfeitos').textContent = pref.efeitos ? '🔊' : '🔈'; $('btEfeitos').setAttribute('aria-pressed', String(!!pref.efeitos)); Som.ligar(pref.efeitos); }
  $('btEfeitos').addEventListener('click', function () { pref.efeitos = !pref.efeitos; salvarPref(); pintarEfeitos(); Som.toque(); });
  $('btJogar').addEventListener('click', function () { Som.acordar(); $('avisoSala').hidden = true; if (pref.modo === 'online') abrirSala(); else novaPartida(); });
  $('btAlbum').addEventListener('click', function () { Som.toque(); abrirAlbum(); });
  $('btDeNovo').addEventListener('click', function () {
    if (E && E.convidado) { mandar({ tipo: 'denovo' }); $('btDeNovo').disabled = true; return; }   // quem começa é o anfitrião
    fecharFim(); novaPartida();
  });
  $('btFimMenu').addEventListener('click', voltarMenu);

  /* ---------- hora do dia e cenário ---------- */
  function periodo() {
    if (pref.hora !== 'auto') return pref.hora;
    var h = new Date().getHours();
    return h >= 6 && h < 17 ? 'dia' : h >= 17 && h < 19 ? 'tarde' : 'noite';
  }
  var cenario = 'roca';

  /* ---------- lago (canvas) ---------- */
  var cv = $('lago'), ctx = cv.getContext('2d'), E = null, enfeite = null, humano = [], efeitos = [], t0 = performance.now();
  function aspecto() { return innerWidth / Math.max(1, innerHeight); }
  // o convidado desenha o lago no formato da tela do anfitrião, com faixas nas bordas se a dele for diferente
  function caixaDoLago() {
    var w = innerWidth, h = innerHeight;
    if (E && E.convidado && rede && rede.fB) { var asp = rede.fB.W / R.H; if (w / h > asp) w = Math.round(h * asp); else h = Math.round(w / asp); }
    return { w: w, h: h };
  }
  function montarTela(trocouHora) {
    var cx = caixaDoLago();
    A.preparar(cv, cx.w, cx.h, Math.min(2, devicePixelRatio || 1), { periodo: periodo(), cenario: cenario });
    cv.style.width = cx.w + 'px'; cv.style.height = cx.h + 'px';
    cv.style.left = Math.round((innerWidth - cx.w) / 2) + 'px'; cv.style.top = Math.round((innerHeight - cx.h) / 2) + 'px';
    if (E && !E.convidado) R.redimensionar(E, aspecto());
    if (enfeite) R.redimensionar(enfeite, aspecto());
    if (!trocouHora) pintarMenu();
  }
  var esperaResize = 0;
  addEventListener('resize', function () { clearTimeout(esperaResize); esperaResize = setTimeout(function () { montarTela(); }, 80); });
  // na tela de começo, o lago fica vivo atrás do painel, com os dois pescando sozinhos
  function novoLagoDeEnfeite() {
    enfeite = R.criar({ semente: Math.floor(Math.random() * 1e6), aspecto: aspecto(), jogadores: [{ lado: 'esq', nivel: 'medio', robo: true }, { lado: 'dir', nivel: 'medio', robo: true }] });
    enfeite.bonusFeito = true; enfeite.tempo = 1e9; enfeite.enfeite = true; enfeite.j.forEach(function (J, j) { J.roupa = roupaDe(QUEM[j]); });   // enfeite: sem os números dos bichos
    if (VITRINE) vitrine(enfeite);
  }
  function vitrine(L) {   // ?vitrine: todos os bichos parados no lago, para os prints
    L.bichos = []; L.repor = false; L.proxBolha = Infinity; L.proxRaro = Infinity; L.proxPiranha = Infinity; L.j.forEach(function (J) { J.robo = false; });
    var porFaixa = {};
    R.BICHOS.forEach(function (b) { if (b.tipo === 'bicho' || b.tipo === 'premio') (porFaixa[b.faixa] = porFaixa[b.faixa] || []).push(b.id); });
    Object.keys(porFaixa).forEach(function (f) {
      var ids = porFaixa[f], linhas = R.LINHAS[f];
      ids.forEach(function (id, i) { var o = R.colocar(L, id, (i + 0.5) / ids.length * L.W, L.sup + (R.H - L.sup) * linhas[i % linhas.length], { vel: 0 }); o.fy0 = o.fy; o.dir = i % 2 ? -1 : 1; });
    });
  }

  /* ---------- sala online: cada um no seu celular (rede.js, ficha docs/specs/glub-glub-dupla-online.md) ---------- */
  var rede = null, relogioSala = 0;
  var NOMES = ['Juca', 'Lili'];
  function statusSala(txt) { $('salaStatus').textContent = txt; }
  function abrirSala() {
    sairDaSala(true);
    $('salaEscolha').hidden = false; $('salaEspera').hidden = true; $('codigoSala').value = ''; statusSala('');
    entrar('sala');
  }
  function mandar(m) { if (rede && rede.canal) { m.de = rede.id; rede.canal.mandar(m); } }
  function sairDaSala(avisar) {
    var r = rede; if (!r) return;
    if (avisar && r.canal && r.outro) mandar({ tipo: 'tchau' });
    rede = null; clearInterval(relogioSala);
    if (r.canal) r.canal.fechar();
  }
  // a outra ponta saiu ou sumiu: aviso no começo
  function caiu(saiu) {
    if (!rede) return;
    sairDaSala(false);
    var aviso = saiu ? t('O outro celular saiu da sala.', 'The other phone left the room.', 'El otro móvil ha salido de la sala.')
      : t('A conexão com o outro celular caiu.', 'The connection to the other phone dropped.', 'Se ha caído la conexión con el otro móvil.');
    voltarMenu();
    $('avisoSala').textContent = aviso; $('avisoSala').hidden = false;
  }
  function conectar(papel, codigo) {
    sairDaSala(true);
    var r = rede = { papel: papel, codigo: codigo, id: BolinhoRede.idNovo(), canal: null, outro: null, quem: pref.quem === 'lili' ? 1 : 0, nvOutro: 'facil',
      p: 0, k: -1, evs: [], ultimaFoto: 0, ultimo: performance.now(), oiEm: 0, pulsoEm: 0, fA: null, fB: null, tA: 0, tB: 0 };
    statusSala(t('Ligando…', 'Connecting…', 'Conectando…'));
    G.abrir(codigo, receber, function () { if (rede === r) caiu(false); }).then(function (c) {
      if (rede !== r) { c.fechar(); return; }
      r.canal = c; r.ultimo = performance.now();
      if (papel === 'anf') statusSala(t('Esperando o outro celular digitar o código…', 'Waiting for the other phone to type the code…', 'Esperando a que el otro móvil escriba el código…'));
      else { statusSala(t('Procurando a sala…', 'Looking for the room…', 'Buscando la sala…')); mandar({ tipo: 'oi', nv: pref.niveis[0], rp: QUEM.map(roupaDe) }); r.oiEm = performance.now(); }
      relogioSala = setInterval(cuidarDaSala, 500);
    }, function () {
      if (rede !== r) return;
      rede = null;
      statusSala(t('Não deu para ligar. Confira a internet e tente de novo.', "Couldn't connect. Check the internet and try again.", 'No se ha podido conectar. Revisa internet e inténtalo otra vez.'));
    });
  }
  // a cada meio segundo: avisa que está aqui e confere se o outro continua
  function cuidarDaSala() {
    var r = rede; if (!r || !r.canal) return;
    var agora = performance.now(), jogando = tela === 'jogo' && E && (E.online || E.convidado) && !E.encerrado;
    if (r.papel === 'conv' && !r.outro) { if (agora - r.oiEm > 1500) { mandar({ tipo: 'oi', nv: pref.niveis[0], rp: QUEM.map(roupaDe) }); r.oiEm = agora; } return; }
    if (!r.outro) return;
    if (agora - r.pulsoEm > 2000) {
      r.pulsoEm = agora;
      if (r.papel === 'conv') mandar({ tipo: 'pulso' });
      else if (!jogando) mandar({ tipo: 'sala', para: r.outro, quem: r.quem });   // no jogo, as fotos já dizem "estou aqui"
    }
    if (agora - r.ultimo > 10000) caiu(false);
  }
  function receber(m) {
    var r = rede; if (!r || m.de === r.id) return;
    if (r.papel === 'anf') {
      if (m.tipo === 'oi') {
        if (!r.outro) {
          r.outro = m.de; r.nvOutro = m.nv; r.rpOutro = m.rp || [[0, 0], [0, 0]]; r.ultimo = performance.now();
          statusSala(t(NOMES[1 - r.quem] + ' chegou! Aperte ▶ para pescar.', NOMES[1 - r.quem] + ' is here! Press ▶ to fish.', '¡' + NOMES[1 - r.quem] + ' ha llegado! Pulsa ▶ para pescar.'));
          $('btComecarSala').disabled = false; Som.toque();
        }
        if (r.outro === m.de) mandar({ tipo: 'sala', para: m.de, quem: r.quem });
        else mandar({ tipo: 'cheia', para: m.de });
        return;
      }
      if (m.de !== r.outro) return;
      r.ultimo = performance.now();
      var j = 1 - r.quem;
      if (m.tipo === 'pesca' && E && E.online && tela === 'jogo' && R.pescar(E, j, m.ang)) { /* o som vem com o próximo evento no convidado */ }
      else if (m.tipo === 'sobe' && E && E.online) R.subir(E, j, m.s);
      else if (m.tipo === 'denovo' && E && E.online && !$('fim').hidden) { fecharFim(); novaPartida(); }
      else if (m.tipo === 'tchau') caiu(true);
      return;
    }
    // convidado
    if (m.tipo === 'sala' && m.para === r.id) {
      if (!r.outro) {
        r.outro = m.de; r.quem = m.quem;
        statusSala(t('Você é ' + NOMES[1 - m.quem] + '. Esperando ' + NOMES[m.quem] + ' começar…', "You're " + NOMES[1 - m.quem] + '. Waiting for ' + NOMES[m.quem] + ' to start…', 'Eres ' + NOMES[1 - m.quem] + '. Esperando a que ' + NOMES[m.quem] + ' empiece…'));
        Som.toque();
      }
      if (m.de === r.outro) r.ultimo = performance.now();
      return;
    }
    if (m.tipo === 'cheia' && m.para === r.id && !r.outro) {
      sairDaSala(false);
      statusSala(t('Essa sala já está cheia: já tem dupla lá.', 'That room is full: there are already two players.', 'Esa sala ya está llena: ya hay dos jugadores.'));
      return;
    }
    if (m.de !== r.outro) return;
    r.ultimo = performance.now();
    if (m.tipo === 'foto') receberFoto(m);
    else if (m.tipo === 'tchau') caiu(true);
  }
  // anfitrião: a foto do lago e os eventos desde a última (para os sons, as faixas e os pontos do convidado)
  function mandarFoto() {
    var r = rede; if (!r || !r.outro || !E) return;
    r.ultimaFoto = performance.now(); r.k++;
    var ev = r.evs.slice(-40); r.evs = [];
    mandar({ tipo: 'foto', p: r.p, k: r.k, f: G.foto(E), ev: ev });
  }
  // convidado: partida nova monta o lago; foto nova vira o alvo do movimento suave
  function receberFoto(m) {
    var r = rede, nova = !E || !E.convidado || m.p !== r.p;
    if (!nova && m.k <= r.k) return;   // chegou atrasada
    var trocouFormato = !r.fB || r.fB.W !== m.f.W;
    r.k = m.k; r.fA = nova ? m.f : r.fB; r.tA = nova ? performance.now() - 100 : r.tB; r.fB = m.f; r.tB = performance.now();
    if (nova) {
      r.p = m.p; fecharFim();
      E = R.criar({ semente: 1, aspecto: m.f.W / R.H, jogadores: [{ lado: 'esq', nivel: 'facil' }, { lado: 'dir', nivel: 'facil' }] });
      E.modoDois = true; E.online = true; E.convidado = true; humano = [1 - r.quem];
      G.montar(E, m.f);
      comecarNaTela();
    } else {
      G.montar(E, m.f);
      if (trocouFormato) montarTela();
    }
    guardarAntes(r.fA);
    tratar(m.ev);
  }
  // de onde cada bicho e cada anzol saem no movimento suave até a foto nova
  function guardarAntes(fA) {
    var antes = {};
    fA.b.forEach(function (b) { antes[b[0]] = b; });
    E.bichos.forEach(function (o) { var b = antes[o.n]; o.bx = o.x; o.by = o.y; o.ax = b ? b[2] : o.x; o.ay = b ? b[3] : o.y; });
    E.j.forEach(function (J, j) { var a = J.anzol, x = fA.j[j]; a.bx = a.x; a.by = a.y; a.bang = a.ang; a.ax = x[2]; a.ay = x[3]; a.aang = x[4]; });
  }
  function interpolar() {
    var r = rede; if (!r || !r.fB) return;
    var k = Math.min(1, (performance.now() - r.tB) / Math.max(60, Math.min(400, r.tB - r.tA)));
    E.bichos.forEach(function (o) { if (o.bx == null) return; o.x = o.ax + (o.bx - o.ax) * k; o.y = o.ay + (o.by - o.ay) * k; });
    E.j.forEach(function (J) { var a = J.anzol; if (a.bx == null) return; a.x = a.ax + (a.bx - a.ax) * k; a.y = a.ay + (a.by - a.ay) * k; a.ang = a.aang + (a.bang - a.aang) * k; });
  }
  $('btCriarSala').addEventListener('click', function () {
    Som.toque();
    var codigo = BolinhoRede.codigoNovo();
    $('salaCodigo').textContent = codigo; $('salaEscolha').hidden = true; $('salaEspera').hidden = false; $('btComecarSala').disabled = true;
    conectar('anf', codigo);
  });
  $('codigoSala').addEventListener('input', function () { var v = this.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6); if (v !== this.value) this.value = v; });
  function entrarNaSala() {
    var codigo = $('codigoSala').value.toUpperCase().replace(/[^A-Z]/g, '');
    if (!/^[A-HJ-NP-Z]{6}$/.test(codigo)) { statusSala(t('O código tem 6 letras.', 'The code has 6 letters.', 'El código tiene 6 letras.')); return; }
    Som.toque(); conectar('conv', codigo);
  }
  $('btEntrarSala').addEventListener('click', entrarNaSala);
  $('codigoSala').addEventListener('keydown', function (e) { if (e.key === 'Enter') entrarNaSala(); });
  $('btComecarSala').addEventListener('click', function () { if (rede && rede.outro) { Som.acordar(); novaPartida(); } });
  $('btSairSala').addEventListener('click', voltarMenu);

  /* ---------- partida ---------- */
  function novaPartida() {
    var online = !!(rede && rede.papel === 'anf' && rede.outro);
    var dois = pref.modo === 'dois' && cabemDois() && !online;
    var jogadores;
    if (online) {   // cada um no seu celular: o anfitrião fica com o personagem que escolheu, o convidado com o outro
      jogadores = [{ lado: 'esq', nivel: 'facil' }, { lado: 'dir', nivel: 'facil' }];
      jogadores[rede.quem].nivel = pref.niveis[0]; jogadores[1 - rede.quem].nivel = rede.nvOutro;
    }
    else if (dois) jogadores = [{ lado: 'esq', nivel: pref.niveis[0], robo: false }, { lado: 'dir', nivel: pref.niveis[1], robo: false }];
    else {
      // sozinho (dono, 23/Dez/2026): o outro personagem não pesca nem concorre; fica olhando, acenando, cochilando
      var eu = pref.quem === 'lili' ? 1 : 0, nv = pref.niveis[0];
      jogadores = [{ lado: 'esq', nivel: nv, fora: eu !== 0 }, { lado: 'dir', nivel: nv, fora: eu !== 1 }];
    }
    humano = jogadores.map(function (j, i) { return j.robo || j.fora ? -1 : i; }).filter(function (i) { return i >= 0; });
    cenario = ['roca', 'mar', 'serra'][Math.floor(Math.random() * 3)];
    if (online) { humano = [rede.quem]; rede.p++; rede.k = 0; rede.evs = []; rede.ultimaFoto = 0; }
    E = R.criar({ semente: Math.floor(Math.random() * 1e9), aspecto: aspecto(), jogadores: jogadores, rodada: RODADA_PEDIDA });
    E.modoDois = dois || online; E.online = online;
    E.j.forEach(function (J, j) { J.roupa = online && j !== rede.quem ? rede.rpOutro[j] : roupaDe(QUEM[j]); });
    // aparelho novo, sozinho: a mãozinha ensina (guiar, no laço); as piranhas esperam a aula acabar
    guia = !dois && !online && !Object.keys(album).length ? { ate: 25, pegos: 0 } : null;
    if (guia) E.proxPiranha += guia.ate;
    comecarNaTela();
    if (online) mandarFoto();
  }
  // o que a tela faz ao começar uma partida (a mesma no anfitrião, no convidado e fora da sala)
  function comecarNaTela() {
    var umPar = !E.modoDois || E.online;
    novasDaPartida = []; premiosAntes = premiosAbertos(); maior = null; ultimoTique = 11;
    // no fácil, a linha pontilhada mostra por onde o anzol desce (no convidado, o nível dele é o que ele escolheu)
    E.j.forEach(function (J, j) { J.mira = humano.indexOf(j) >= 0 && (E.convidado ? pref.niveis[0] : J.nivel) === 'facil'; });
    efeitos = []; ultimoT = 0; pausado = false;
    montarTela();
    document.body.classList.toggle('sozinho', umPar);
    $('placar0').classList.toggle('fora', !!E.j[0].fora); $('placar1').classList.toggle('fora', !!E.j[1].fora);
    // botões: no modo dois, os da esquerda são do Juca e os da direita da Lili; sozinho e online, só os da esquerda, de quem joga
    $('controles1').hidden = umPar;
    $('btDeNovo').disabled = false;
    pintarHud(true);
    entrar('jogo');
    if (window.Trilha) Trilha.volume(0.55);
    faixa(t('Pesque! 🎣', "Let's fish! 🎣", '¡A pescar! 🎣'), 1200);
  }
  function doisNaTela() { return !!E && E.modoDois && !E.online; }
  function jogadorDoBotao(n) { return doisNaTela() ? n : humano[0]; }
  function pescar(n) {
    if (!E || tela !== 'jogo' || pausado) return; var j = jogadorDoBotao(n); if (j == null) return;
    if (E.convidado) {   // o convidado só manda o toque, com o ângulo que ele está vendo; o lago do anfitrião decide
      var a = E.j[j].anzol;
      if (a.fase === 'balanca' && !E.acabou) { mandar({ tipo: 'pesca', ang: Math.round(a.ang * 1000) / 1000 }); if (E.bonus && E.bonus.tipo === 'socorro') Som.boia(); else Som.mergulho(); }
      return;
    }
    if (R.pescar(E, j)) { if (E.j[j].anzol.fase === 'joga') Som.boia(); else Som.mergulho(); }
  }
  function subir(n, s) { if (!E || tela !== 'jogo') return; var j = jogadorDoBotao(n); if (j == null) return; if (E.convidado) { mandar({ tipo: 'sobe', s: !!s }); return; } R.subir(E, j, s); }
  ['0', '1'].forEach(function (n) {
    var bp = $('pescar' + n), bs = $('subir' + n);
    bp.addEventListener('pointerdown', function (e) { e.preventDefault(); pescar(+n); });
    bs.addEventListener('pointerdown', function (e) { e.preventDefault(); bs.classList.add('segurando'); subir(+n, true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { bs.addEventListener(ev, function () { bs.classList.remove('segurando'); subir(+n, false); }); });
    bp.addEventListener('contextmenu', function (e) { e.preventDefault(); }); bs.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  // tocar no lago também pesca: sozinho em qualquer lugar; em dois, cada um no seu lado da tela
  cv.addEventListener('pointerdown', function (e) {
    if (tela !== 'jogo' || !E) return;
    if (!doisNaTela()) pescar(0); else pescar(e.clientX < innerWidth / 2 ? 0 : 1);
  });
  addEventListener('keydown', function (e) {
    if (tela !== 'jogo' || e.repeat) return;
    var k = e.key.toLowerCase();
    if (!doisNaTela()) { if (k === ' ' || k === 'arrowdown' || k === 'enter') { e.preventDefault(); pescar(0); } else if (k === 'arrowup') subir(0, true); return; }
    if (k === 'a' || k === 's') pescar(0); else if (k === 'w') subir(0, true);
    else if (k === 'l' || k === 'arrowdown') pescar(1); else if (k === 'o' || k === 'arrowup') subir(1, true);
  });
  addEventListener('keyup', function (e) {
    if (tela !== 'jogo' || !E) return;
    var k = e.key.toLowerCase();
    if (!doisNaTela()) { if (k === 'arrowup') subir(0, false); return; }
    if (k === 'w') subir(0, false); else if (k === 'o' || k === 'arrowup') subir(1, false);
  });

  /* ---------- HUD ---------- */
  var ultimoHud = '', ultimoTique = 11;
  function pintarHud(forcar) {
    if (!E) return;
    var seg = Math.ceil(E.tempo), chave = seg + '|' + E.j.map(function (J) { return J.pontos + ':' + J.balde.pedido.map(function (p) { return p.id + p.falta; }).join(','); }).join('|');
    if (!forcar && chave === ultimoHud) return;
    ultimoHud = chave;
    $('relogio').textContent = String(seg);
    $('relogio').classList.toggle('pouco', seg <= 10 && !E.acabou);
    if (seg > 10) ultimoTique = 11; else if (seg > 0 && seg < ultimoTique && !E.acabou && tela === 'jogo') { ultimoTique = seg; Som.tique(); }
    E.j.forEach(function (J, j) {
      $('pontos' + j).textContent = String(J.pontos);
      var b = $('balde' + j); b.textContent = '';
      J.balde.pedido.forEach(function (p) {
        var it = document.createElement('span'); it.className = 'item' + (p.falta === 0 ? ' ok' : '');
        it.title = nomeBicho(p.id);
        var im = document.createElement('img'); im.src = 'img/' + p.id + '.webp'; im.alt = nomeBicho(p.id); it.appendChild(im);
        var n = document.createElement('i'); n.textContent = p.falta === 0 ? '✓' : String(p.falta); it.appendChild(n);
        b.appendChild(it);
      });
    });
  }
  var faixaT = 0;
  function faixa(texto, ms, ruim) {
    var f = $('faixa'); f.textContent = texto; f.hidden = false; f.classList.toggle('aviso-ruim', !!ruim);
    clearTimeout(faixaT); faixaT = setTimeout(function () { f.hidden = true; }, ms || 1600);
  }

  /* ---------- efeitos no lago: pontos que sobem, respingos ---------- */
  function efeito(tipo, x, y, texto, cor) { efeitos.push({ tipo: tipo, x: x, y: y, ini: agoraS(), texto: texto, cor: cor }); }
  // o aviso da sequência sobe por dentro da água (em cima tem o botão de música e o rosto de quem pesca) e nunca sai pela lateral
  function avisoSequencia(x, texto) { var m = larguraDe(texto) / 2 + 12; efeito('pontos', Math.max(m, Math.min(E.W - m, x)), E.sup + SOBE + letra(), texto, '#ffb04d'); }
  var SOBE = 90;   // quanto o texto sobe até sumir
  function letra() { return 15 / (innerHeight / 1000) * 1.7; }
  function larguraDe(texto) { ctx.save(); ctx.font = '700 ' + letra().toFixed(1) + 'px Fredoka, system-ui, sans-serif'; var w = ctx.measureText(texto).width + letra() * 0.27; ctx.restore(); return w; }
  function agoraS() { return (performance.now() - t0) / 1000; }
  function desenharEfeitos(tm) {
    var s = 15 / (innerHeight / 1000);
    for (var i = efeitos.length - 1; i >= 0; i--) {
      var f = efeitos[i], k = (tm - f.ini) / (f.tipo === 'pontos' ? 1.3 : 0.7);
      if (k >= 1) { efeitos.splice(i, 1); continue; }
      if (f.tipo === 'pontos') {
        ctx.globalAlpha = 1 - k * k; ctx.font = '700 ' + letra().toFixed(1) + 'px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.lineWidth = s * 0.45; ctx.strokeStyle = 'rgba(60,20,0,0.9)'; ctx.strokeText(f.texto, f.x, f.y - k * SOBE);
        ctx.fillStyle = f.cor || '#ffd23f'; ctx.fillText(f.texto, f.x, f.y - k * SOBE);
      } else {   // respingo na superfície
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = 'rgba(230,250,255,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, 10 + k * 60, 3 + k * 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(230,250,255,0.85)';
        for (var g = 0; g < 7; g++) { var a = -Math.PI * (0.15 + g / 8 * 0.7), d = k * 60; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 1.4 + k * k * 60, 4 * (1 - k) + 1, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- eventos das regras ---------- */
  var novasDaPartida = [];
  // as rodadas especiais: o aviso do começo e o do fim
  var RODADA = {
    limpa: [function () { return t('♻️ Limpa o Rio! Pegue o lixo com a rede!', '♻️ Clean the River! Scoop the trash with the net!', '♻️ ¡Limpia el río! ¡Recoge la basura con la red!'); }, function () { return t('Rio limpo! 🌿', 'The river is clean! 🌿', '¡Río limpio! 🌿'); }],
    socorro: [function () { return t('🛟 Socorro na Água! Jogue as boias!', '🛟 Rescue time! Throw the life rings!', '🛟 ¡Socorro en el agua! ¡Lanza los flotadores!'); }, function () { return t('Todo mundo salvo! 🏖️', 'Everyone is safe! 🏖️', '¡Todos a salvo! 🏖️'); }],
    filhotes: [function () { return t('🐢 Leva os Filhotes! Pesque um e leve até a mamãe!', '🐢 Baby turtles! Catch one and take it to mom!', '🐢 ¡Las tortuguitas! ¡Pesca una y llévala con su mamá!'); }, function () { return t('A família de tartarugas agradece! 💚', 'The turtle family says thanks! 💚', '¡La familia tortuga te da las gracias! 💚'); }],
    estrelas: [function () { return t('⭐ Chuva de Estrelas! Pegue as douradas!', '⭐ Star shower! Catch the golden ones!', '⭐ ¡Lluvia de estrellas! ¡Coge las doradas!'); }, function () { return t('Que céu brilhante! ✨', 'What a sparkly sky! ✨', '¡Qué cielo tan brillante! ✨'); }],
    gigante: [function () { return t('🐉 O Gigante! Acerte o anzol 3 vezes!', '🐉 The Giant! Hit it with the hook 3 times!', '🐉 ¡El Gigante! ¡Dale con el anzuelo 3 veces!'); }, function () { return t('O gigante foi embora nadando! 🌊', 'The giant swam away! 🌊', '¡El gigante se fue nadando! 🌊'); }]
  };
  function figurinha(b) { return !!b && (b.tipo === 'bicho' || b.tipo === 'premio' || b.tipo === 'chefe'); }
  function colar(id) {
    if (!album[id]) novasDaPartida.push(id);
    album[id] = (album[id] || 0) + 1; gravarJSON(CH_ALBUM, album);
  }
  // o personagem de quem pescou reage: comemora o que vale, coça a cabeça quando volta vazio ou perde a linha
  function reagir(e) {
    if (e.j == null || !E.j[e.j]) return;
    var quem = E.j[e.j].lado === 'dir' ? 'lili' : 'juca';
    if ((e.tipo === 'pegou' && e.pontos >= 3) || e.tipo === 'salvou' || e.tipo === 'entregou' || e.tipo === 'chefe' || e.tipo === 'balde') A.reagir(quem, 'comemora');
    else if (e.tipo === 'vazio' || e.tipo === 'cortou') A.reagir(quem, 'coca');
  }
  // a fisgada treme o celular de quem pescou (sons desligados ou menos movimento no aparelho: não; iPhone não tem)
  function vibrar(peso) { if (pref.efeitos && !calmo && navigator.vibrate) try { navigator.vibrate(10 + peso * 12); } catch (e) {} }
  var maior = null;   // o maior bicho da partida: { id, j }
  function medir(e) {
    var d = R.POR_ID[e.bicho ? e.bicho.id : 'gigante'];
    if ((d.tipo === 'bicho' || d.tipo === 'chefe') && (!maior || d.tam > R.POR_ID[maior.id].tam)) maior = { id: d.id, j: e.j };
  }
  /* ---------- mãozinha da primeira partida: mostra a hora de apertar 🎣 e de segurar ⬆️ ---------- */
  var guia = null, premiosAntes = [];
  function guiar(dt) {
    var m = $('maozinha'), em = '', j = humano[0], a = E && !E.convidado && humano.length ? E.j[j].anzol : null;
    if (guia && a) {
      guia.ate -= dt;
      if (guia.pegos >= 2 || guia.ate <= 0 || E.acabou) guia = null;
      else {
        E.tempo += dt - 1e-6;   // enquanto ela ensina, o relógio não anda
        if (a.fase === 'sobe' && a.presos.length) em = 'subir';
        else if (a.fase === 'balanca') { var o = R.vaiPegar(E, j); if (o && m.getAttribute('data-em') !== 'pescar' && R.vaiPegar(E, j, 0.08) !== o) o = null;   // já ia sair da mira: a mão só ia piscar
          if (o && o.tipo !== 'piranha') { em = 'pescar'; a.tb -= dt * 0.96; } }   // bicho na mira: o anzol quase para, dá tempo de apertar
      }
    } else guia = null;
    if (!em) { if (!m.hidden) { m.hidden = true; m.removeAttribute('data-em'); } return; }
    if (m.getAttribute('data-em') !== em) { m.setAttribute('data-em', em); m.hidden = false; }
    var b = $(em + '0').getBoundingClientRect(); m.style.left = b.left + b.width / 2 - 32 + 'px'; m.style.top = b.top + b.height / 2 - 14 + 'px';
  }
  function meu(e) { return !E.online && !E.convidado ? true : e.j === humano[0]; }   // online: cada um cola só o que pescou
  function tratar(ev) {
    ev.forEach(function (e) {
      reagir(e);
      if (e.tipo === 'fisgou') { if (!e.n) { Som.fisgou(); if (humano.indexOf(e.j) >= 0) vibrar(R.POR_ID[e.bicho.id].peso); } if (e.bicho.faixa === 6) Som.raro(); }
      else if (e.tipo === 'pegou') {
        var J = E.j[e.j], pt = R.ponta(E, e.j);
        efeito('respingo', J.anzol.x, E.sup);
        efeito('pontos', pt.x, E.sup - 40, '+' + e.pontos, e.j ? '#7ff0ff' : '#ffd23f');
        Som.ponto(e.pontos); medir(e);
        if (figurinha(R.POR_ID[e.bicho.id]) && meu(e)) colar(e.bicho.id);
        if (meu(e)) contarMissao(e);
        if (guia) guia.pegos++;
        if (e.bicho.faixa === 6) faixa(t('🌟 Pirarucu Dourado! +500', '🌟 Golden Arapaima! +500', '🌟 ¡Arapaima Dorado! +500'), 2200);
        else if (e.bicho.raro) faixa('✨ ' + nomeBicho(e.bicho.id) + '! +' + e.pontos, 2200);
      }
      else if (e.tipo === 'salvou' || e.tipo === 'entregou' || e.tipo === 'acertou' || e.tipo === 'chefe') {
        efeito('pontos', e.x, e.y - 30, '+' + e.pontos, e.j ? '#7ff0ff' : '#ffd23f');
        if (e.tipo === 'salvou') { Som.salvou(); efeito('respingo', e.x, E.sup); faixa(t('🛟 Salvou! Que alegria!', '🛟 Saved! Hooray!', '🛟 ¡Salvado! ¡Qué alegría!'), 1300); }
        else if (e.tipo === 'entregou') { Som.balde(); faixa(t('🐢 O filhote voltou para a mamãe!', '🐢 The baby is back with mom!', '🐢 ¡La tortuguita volvió con su mamá!'), 1500); }
        else if (e.tipo === 'acertou') { Som.acerto(); faixa(t('🎯 Acertou! Faltam ', '🎯 Hit! ', '🎯 ¡Tocado! Faltan ') + (3 - e.acertos) + t('', ' to go', ''), 1200); }
        else { Som.gigante(); medir(e); if (meu(e)) colar('gigante'); faixa(t('🐉 Você pescou o Dragão-do-mar! +', '🐉 You caught the Sea Dragon! +', '🐉 ¡Has pescado el Dragón marino! +') + e.pontos, 2400); }
      }
      else if (e.tipo === 'filhote') { Som.poder(); faixa(t('🐢 Agora leve o filhote até a mamãe, lá no fundo!', '🐢 Now take the baby down to its mom!', '🐢 ¡Ahora lleva la tortuguita hasta su mamá, al fondo!'), 1800); }
      else if (e.tipo === 'cortou') { Som.corte(); efeito('pontos', e.x, e.y, '✂️', '#ff8a80'); faixa(t('✂️ As piranhas cortaram a linha!', '✂️ The piranhas cut the line!', '✂️ ¡Las pirañas cortaron el sedal!'), 1600, true); }
      else if (e.tipo === 'piranhas') { Som.piranhas(); faixa(t('🐟 Cuidado: piranhas!', '🐟 Watch out: piranhas!', '🐟 ¡Cuidado: pirañas!'), 1500, true); }
      else if (e.tipo === 'raro' && e.id !== 'pirarucu') { Som.raro(); faixa(t('✨ Um gigante que brilha passou lá no fundo!', '✨ A glowing giant is down deep!', '✨ ¡Un gigante que brilla pasa por el fondo!'), 1800); }
      else if (e.tipo === 'sequencia') { avisoSequencia(R.ponta(E, e.j).x, '🔥 ' + e.n + t(' seguidos! +', ' in a row! +', ' seguidos! +') + e.pontos); }
      else if (e.tipo === 'vazio') Som.glub();
      else if (e.tipo === 'balde') { Som.balde(); faixa(t('🪣 Balde cheio! +10 segundos', '🪣 Bucket full! +10 seconds', '🪣 ¡Cubo lleno! +10 segundos'), 1800); }
      else if (e.tipo === 'poder') { Som.poder(); faixa({ rede: t('🕸️ Rede da vovó!', "🕸️ Grandma's net!", '🕸️ ¡La red de la abuela!'), ligeiro: t('⚡ Anzol ligeiro!', '⚡ Quick hook!', '⚡ ¡Anzuelo veloz!'), minhoca: t('🪱 Minhoca dourada!', '🪱 Golden worm!', '🪱 ¡Lombriz dorada!') }[e.poder], 1500); }
      else if (e.tipo === 'bonus') { Som.bonus(); faixa(RODADA[e.rodada][0](), 2600, true); }
      else if (e.tipo === 'bonusFim') { Som.rioLimpo(); faixa(RODADA[e.rodada][1](), 2000); }
      else if (e.tipo === 'fim') { faixa(t('⏱ Acabou o tempo!', "⏱ Time's up!", '⏱ ¡Se acabó el tiempo!'), 1500); }
    });
  }
  function mostrarFim() {
    var P = R.placar(E), nomes = ['Juca', 'Lili'];
    var sozinho = E.j.some(function (J) { return J.fora; });
    var niveis = E.j.map(function (J, j) { return E.convidado && j === humano[0] ? pref.niveis[0] : J.nivel; });
    var est = E.j.map(function (J, j) { return R.estrelas(J.pontos, niveis[j]); }), minhas = est[humano[0]];
    // recorde do aparelho: um por nível sozinho e um por nível para a dupla (a soma dos dois)
    var chave = sozinho ? niveis[humano[0]] : 'dupla-' + R.ORDEM[Math.min.apply(null, niveis.map(function (n) { return R.ORDEM.indexOf(n); }))];
    var recordes = lerJSON(CH_RECORDES, {}), antes = recordes[chave] || 0, bateu = P.time > antes, festa = bateu && antes > 0;
    if (bateu) { recordes[chave] = P.time; gravarJSON(CH_RECORDES, recordes); }
    $('fimTitulo').textContent = festa ? t('Novo recorde! 🏆', 'New record! 🏆', '¡Nuevo récord! 🏆')
      : sozinho ? [t('Quase! Vamos de novo? 🎣', 'So close! Try again? 🎣', '¡Casi! ¿Otra vez? 🎣'), t('Boa pescaria! 🎣', 'Nice fishing! 🎣', '¡Buena pesca! 🎣'),
        t('Muito bem! 🎣', 'Well done! 🎣', '¡Muy bien! 🎣'), t('Uau, que pescaria! 🌟', 'Wow, what a catch! 🌟', '¡Menuda pesca! 🌟')][minhas]
      : P.vencedor < 0 ? t('Empate! 🤝', "It's a tie! 🤝", '¡Empate! 🤝') : E.modoDois ? t(nomes[P.vencedor] + ' venceu! 🏆', nomes[P.vencedor] + ' wins! 🏆', '¡' + nomes[P.vencedor] + ' gana! 🏆')
      : (humano[0] === P.vencedor ? t('Você venceu! 🏆', 'You win! 🏆', '¡Has ganado! 🏆') : t('Quase! 🎣', 'So close! 🎣', '¡Casi! 🎣'));
    var fp = $('fimPlacar'); fp.textContent = '';
    E.j.forEach(function (J, j) {
      if (J.fora) return;
      var d = document.createElement('div'); d.className = 'lado' + (P.vencedor === j && !sozinho ? ' venceu' : '');
      var n = document.createElement('span'); n.textContent = nomes[j]; d.appendChild(n);
      var b = document.createElement('b'); b.textContent = String(J.pontos); d.appendChild(b);
      var es = document.createElement('div'); es.className = 'estrelas'; es.setAttribute('role', 'img');
      es.setAttribute('aria-label', est[j] + t(' de 3 estrelas', ' of 3 stars', ' de 3 estrellas'));
      for (var k = 0; k < 3; k++) { var s = document.createElement('span'); s.className = 'estrela' + (k < est[j] ? ' acesa' : ''); s.textContent = '★'; s.style.animationDelay = (0.25 + k * 0.3) + 's'; es.appendChild(s); }
      d.appendChild(es);
      fp.appendChild(d);
    });
    $('fimTime').textContent = sozinho ? '' : t('Juntos vocês pescaram ', 'Together you scored ', '¡Juntos habéis pescado ') + P.time + t(' pontos!', ' points!', ' puntos!');
    $('fimTime').hidden = sozinho;
    $('fimRecorde').textContent = festa ? t('Antes era ', 'It was ', 'Antes era ') + antes + t('. Agora é ', '. Now it is ', '. ¡Ahora es ') + P.time + '!'
      : antes || bateu ? '🏆 ' + t('Seu recorde: ', 'Your best: ', 'Tu récord: ') + Math.max(antes, P.time) : '';
    $('fimRecorde').hidden = !$('fimRecorde').textContent;
    var fm = $('fimMaior'); fm.textContent = ''; fm.hidden = !maior;
    if (maior) {
      var mi = document.createElement('img'); mi.src = 'img/' + maior.id + '.webp'; mi.alt = ''; fm.appendChild(mi);
      var mt = document.createElement('span'); mt.textContent = t('O maior da partida: ', 'Biggest catch: ', 'El más grande: ') + nomeBicho(maior.id) + (sozinho ? '' : ' (' + nomes[maior.j] + ')'); fm.appendChild(mt);
    }
    // página completa ou 3 missões: o prêmio novo já vai vestido em quem pescou
    var novos = premiosAbertos().filter(function (p) { return premiosAntes.indexOf(p) < 0; }), fp = $('fimPremio'), donos = E.modoDois && !E.online ? [0, 1] : [humano[0]];
    fp.textContent = ''; fp.hidden = !novos.length;
    novos.forEach(function (p, i) {
      donos.forEach(function (j) { vestir(QUEM[j], p); E.j[j].roupa = roupaDe(QUEM[j]); });
      if (i > 1) return;
      var cv = document.createElement('canvas'); cv.width = 120; cv.height = 88; fp.appendChild(cv); desenharPeca(cv, QUEM[donos[0]], p);
      var s = document.createElement('span'); s.textContent = (i ? '' : t('🎁 Prêmio: ', '🎁 Prize: ', '🎁 Premio: ')) + nomePremio(p) + '!'; fp.appendChild(s);
    });
    premiosAntes = premiosAbertos(); if (novos.length) festa = true;
    var ff = $('fimFesta'); ff.textContent = '';
    if (festa) for (var c = 0; c < 36; c++) {   // confete: cai sozinho (estilo.css) e some na partida nova
      var pc = document.createElement('i'); pc.style.left = (c * 37 % 100) + '%'; pc.style.background = ['#ffd23f', '#7ff0ff', '#ff7a6b', '#7ee081', '#d9a6ff'][c % 5];
      pc.style.animationDelay = (c % 9) * 0.18 + 's'; pc.style.animationDuration = 2.4 + (c % 5) * 0.35 + 's'; ff.appendChild(pc);
    }
    var nv = $('fimNovas'); nv.textContent = '';
    if (novasDaPartida.length) {
      var p = document.createElement('p'); p.textContent = t('Figurinhas novas no álbum:', 'New stickers in your album:', 'Cromos nuevos en el álbum:'); p.style.margin = '4px 0'; p.style.width = '100%'; nv.appendChild(p);
      novasDaPartida.forEach(function (id) { var im = document.createElement('img'); im.src = 'img/' + id + '.webp'; im.alt = nomeBicho(id); im.title = nomeBicho(id); nv.appendChild(im); });
    }
    $('fim').hidden = false; document.body.classList.remove('jogando');   // a música volta para o canto, longe do título
    if (festa) Som.gigante(); else Som.fim();
  }
  function fecharFim() { $('fim').hidden = true; $('fimFesta').textContent = ''; }

  /* ---------- álbum ---------- */
  function abrirAlbum() {
    var g = $('grade'), tem = 0, todas = 0; g.textContent = '';
    R.PAGINAS.forEach(function (pg) {
      var falta = R.faltam(pg, album).length, sec = document.createElement('section'), h = document.createElement('h3'), sm = document.createElement('small'), gr = document.createElement('div');
      todas += pg.ids.length; tem += pg.ids.length - falta;
      sec.className = 'pagina' + (falta ? '' : ' completa'); gr.className = 'grade';
      h.textContent = nomePagina(pg.id) + ' '; sm.textContent = (pg.ids.length - falta) + '/' + pg.ids.length + (pg.premio ? ' · 🎁 ' + nomePremio(pg.premio) + (falta ? '' : ' ✓') : ''); h.appendChild(sm);
      sec.appendChild(h); sec.appendChild(gr); g.appendChild(sec);
      pg.ids.forEach(function (id) {
        var b = R.POR_ID[id], n = album[id] || 0;
        var d = document.createElement('div'); d.className = 'figurinha' + (n ? ' tem' : ''); d.setAttribute('data-figurinha', b.id);
        var im = document.createElement('img'); im.src = 'img/' + b.id + '.webp'; im.alt = n ? nomeBicho(b.id) : '?'; d.appendChild(im);
        var nome = document.createElement('span'); nome.textContent = n ? nomeBicho(b.id) : '?'; d.appendChild(nome);
        var pts = document.createElement('b'); pts.textContent = b.pontos + (b.pontos === 1 ? t(' ponto', ' point', ' punto') : t(' pontos', ' points', ' puntos')); d.appendChild(pts);
        if (n) { var q = document.createElement('small'); q.textContent = '×' + n; d.appendChild(q); }
        gr.appendChild(d);
      });
    });
    $('albumConta').textContent = tem + t(' de ', ' of ', ' de ') + todas + t(' figurinhas', ' stickers', ' cromos');
    pref.premiosVistos = premiosAbertos().length; salvarPref();
    $('premioDica').textContent = premiosAbertos().length ? t('Toque num prêmio para vestir.', 'Tap a prize to wear it.', 'Toca un premio para ponértelo.') : t('Complete uma página para ganhar um prêmio.', 'Complete a page to win a prize.', 'Completa una página para ganar un premio.');
    pintarPremios();
    entrar('album');
  }
  var veste = 'juca';
  function pintarPremios() {
    var ab = premiosAbertos(), r = roupaDe(veste), l = $('premiosLista'); l.textContent = '';
    R.CHAPEUS.concat(R.VARAS).filter(Boolean).forEach(function (p) {
      var b = document.createElement('button'), cv = document.createElement('canvas'), aberto = ab.indexOf(p) >= 0;
      b.type = 'button'; b.className = 'premio' + (aberto ? '' : ' trancado'); b.setAttribute('data-premio', p); b.setAttribute('aria-label', nomePremio(p) + (aberto ? '' : ' 🔒'));
      b.setAttribute('aria-pressed', String(p === R.CHAPEUS[r[0]] || p === R.VARAS[r[1]]));
      cv.width = 110; cv.height = 100; b.appendChild(cv); desenharPeca(cv, veste, p);
      b.addEventListener('click', function () { tocarPremio(p); });
      l.appendChild(b);
    });
    marcar('[data-veste]', 'data-veste', veste);
    QUEM.forEach(function (q) {
      var cv = document.querySelector('[data-veste="' + q + '"] canvas'), ro = roupaDe(q);
      GlubArte.prontas(q).then(function () {
        var im = GlubArte.pose(q, 'base', ro), x = cv.getContext('2d'); if (!im) return;
        var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, e = Math.min(150 / w, 150 / h);
        x.clearRect(0, 0, 150, 150); x.drawImage(im, (150 - w * e) / 2, (150 - h * e) / 2, w * e, h * e);
      });
    });
  }
  function tocarPremio(p) {
    var d = $('premioDica');
    if (premiosAbertos().indexOf(p) < 0) {   // trancado: diz o que falta
      var pg = R.PAGINAS.filter(function (x) { return x.premio === p; })[0], n = pg ? pg.ids.length : R.MISSOES_PREMIO, tem = pg ? n - R.faltam(pg, album).length : missaoDeHoje().feitas;
      d.textContent = '🔒 ' + nomePremio(p) + ': ' + (pg ? t('complete a página ', 'complete the page ', 'completa la página ') + nomePagina(pg.id) : t('cumpra missões do dia', 'complete daily missions', 'cumple misiones del día')) + ' (' + tem + t(' de ', ' of ', ' de ') + n + ')';
      Som.glub(); return;
    }
    vestir(veste, p, true); if (enfeite) enfeite.j.forEach(function (J, j) { J.roupa = roupaDe(QUEM[j]); });
    d.textContent = nomePremio(p) + (roupaDe(veste).some(function (i, k) { return i && (k ? R.VARAS : R.CHAPEUS)[i] === p; }) ? ' ✓' : t(': guardado', ': put away', ': guardado'));
    Som.toque(); pintarPremios();
  }
  document.querySelectorAll('[data-veste]').forEach(function (b) { b.addEventListener('click', function () { veste = b.getAttribute('data-veste'); Som.toque(); pintarPremios(); }); });

  /* ---------- laço ---------- */
  var ultimoT = 0, pausado = false, ultimaCarretilha = 0;
  document.addEventListener('visibilitychange', function () { pausado = document.hidden; ultimoT = 0; });
  function quadro(agora) {
    requestAnimationFrame(quadro);
    var tm = (agora - t0) / 1000, dt = ultimoT ? Math.min(0.05, (agora - ultimoT) / 1000) : 0;
    ultimoT = agora;
    if (pausado) dt = 0;
    var L = tela === 'jogo' && E ? E : enfeite;
    if (!L) return;
    if (L === E && E.convidado) {   // convidado: nada de regras aqui, só a foto mais nova do anfitrião, com movimento suave
      if (dt) interpolar();
      pintarHud();
      if (E.encerrado && !E.fimMostrado) { E.fimMostrado = true; mostrarFim(); }
    }
    else if (dt) {
      var ev = R.passo(L, dt);
      if (L === E && E.online && rede) { rede.evs = rede.evs.concat(ev); if (agora - rede.ultimaFoto >= 100) mandarFoto(); }
      if (L === E) {
        tratar(ev); if (guia) guiar(dt); pintarHud();
        if (E.encerrado && !E.fimMostrado) { E.fimMostrado = true; mostrarFim(); }   // depois da folga de 1,5 s do último peixe
        if (E.j.some(function (J) { return J.anzol.fase === 'sobe' && J.anzol.presos.length; }) && tm - ultimaCarretilha > 0.12) { ultimaCarretilha = tm; Som.carretilha(); }
      }
      if (L === enfeite && enfeite.acabou) novoLagoDeEnfeite();
    }
    A.quadro(ctx, L, calmo ? 0 : tm);
    desenharEfeitos(tm);
  }

  /* ---------- começo ---------- */
  var pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; $('btInstalar').hidden = false; });
  $('btInstalar').addEventListener('click', function () { if (!pedidoInstalar) return; pedidoInstalar.prompt(); pedidoInstalar.userChoice.then(function () { pedidoInstalar = null; $('btInstalar').hidden = true; }); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !TESTE) navigator.serviceWorker.register('sw.js').catch(function () { /* sem modo offline */ });

  if (window.SolverRecursos && !SolverRecursos.ligado('glub-glub', true)) { document.querySelectorAll('.tela').forEach(function (s) { s.classList.remove('ativa'); }); $('desligado').hidden = false; traduzir(); return; }
  traduzir(); pintarEfeitos();
  montarTela(); novoLagoDeEnfeite();
  if (window.Trilha) Trilha.iniciar({ jogo: 'glub-glub', creditos: 'CREDITOS.md', volume: 0.4, musicas: MUSICAS });
  // o lago só começa a se mexer quando a página terminou de abrir (dono, 19/Nov/2026: no tablet Fire velho, o lago
  // animando desde o começo não deixava a página terminar de carregar e o jogo ficava preso no "Carregando…")
  // e só depois que a tela "Carregando…" (../carregando.js) sai: enquanto ela está na frente o lago nem aparece
  (function esperar(n) {
    if (document.readyState === 'complete' && (!document.documentElement.classList.contains('bc-carregando') || n > 150)) { requestAnimationFrame(quadro); return; }
    setTimeout(function () { esperar(n + 1); }, 100);
  })(0);

  if (TESTE) window.GlubDebug = {
    pronto: true, versao: APP_VERSION,
    estado: function () {
      return { tela: tela, aspecto: aspecto(), album: album, fim: !$('fim').hidden,
        fases: E ? E.j.map(function (J) { return J.anzol.fase; }) : [], fora: E ? E.j.map(function (J) { return !!J.fora; }) : [],
        vida: { juca: A.vida('juca'), lili: A.vida('lili') }, vista: E ? [A.vista(0), A.vista(1)] : [], niveis: E ? E.j.map(function (J) { return J.nivel; }) : [], roupa: { juca: roupaDe('juca'), lili: roupaDe('lili') }, missoes: missaoDeHoje().feitas,
        tempo: E ? E.tempo : null, pontos: E ? E.j.map(function (J) { return J.pontos; }) : [], bichos: E ? E.bichos.length : 0, bonus: E ? !!E.bonus : false,
        rodada: E ? E.rodada : null, tipos: E ? E.bichos.map(function (o) { return o.tipo; }) : [] };
    },
    pescar: function (j) { pescar(j); }, subir: function (j, s) { subir(j, s); }, irMenu: function () { irMenu(); },
    lago: function () { return E; }, hoje: hoje,
    // uma piranha bem no caminho do anzol de j: o anzol desce, encosta e a linha é cortada
    cortar: function (j) {
      var a = E.j[j].anzol, p = R.repouso(E, j, 0);
      E.bichos = []; a.ang = 0; R.pescar(E, j, 0);
      R.colocar(E, 'piranha', p.x, p.y + 120, { vel: 0 });
      for (var s = 0; s < 2 && E.j[j].anzol.fase !== 'cortada'; s += 0.05) tratar(R.passo(E, 0.05));
      return E.j[j].anzol.fase;
    },
    // para as fotos: cardume de piranhas no meio e dois gigantes que brilham no fundo
    cena: function () {
      E.bichos = E.bichos.filter(function (o) { return o.faixa <= 2 && o.tipo === 'bicho'; }); E.proxPiranha = E.proxRaro = Infinity;
      var y = function (fy) { return E.sup + (R.H - E.sup) * fy; };
      for (var i = 0; i < 6; i++) R.colocar(E, 'piranha', E.W * (0.42 + i * 0.05), y(0.42 + (i % 3 - 1) * 0.04), { vel: 0 });
      R.colocar(E, 'lula-gigante', E.W * 0.25, y(0.76), { vel: 0 }); R.colocar(E, 'peixe-dragao', E.W * 0.72, y(0.76), { vel: 0 });
      R.colocar(E, 'agua-viva-gigante', E.W * 0.5, y(0.74), { vel: 0 });
      E.j[0].anzol.fase = 'cortada'; E.j[0].anzol.ate = Infinity;
    },
    // pula para a rodada especial (faltando 32 s)
    irRodada: function () { E.tempo = 32.05; tratar(R.passo(E, 0.1)); pintarHud(true); },
    efeitos: function () { return efeitos.map(function (f) { return { texto: f.texto, x: f.x, y: f.y, larg: f.texto ? larguraDe(f.texto) : 0, alt: letra(), sobe: SOBE }; }); },
    avancar: function (seg) { for (var s = 0; s < seg; s += 0.05) tratar(R.passo(E, 0.05)); pintarHud(true); },
    // põe um bicho bem embaixo do anzol de quem joga e pesca (para testar o álbum)
    pescarUm: function (id) {
      var j = humano[0], a = E.j[j].anzol, p = R.ponta(E, j), ang = 0;
      E.bichos = E.bichos.filter(function (o) { return o.preso != null; });
      R.colocar(E, id, p.x, E.sup + 200, { vel: 0 });
      a.ang = ang; R.pescar(E, j, ang);
    }
  };
})();

/* Botão "📲 Instalar" do Bolinho de Chuva: o cartão abre o jogo com ?instalar=1 e só então carrega a barra
   "Instalar o aplicativo" (instalar.js, na raiz do repositório kids). Quem só quer jogar não baixa nada a mais. */
(function () {
  if (!/[?&]instalar\b/.test(location.search) || location.protocol === 'file:') return;
  var s = document.createElement('script');
  s.src = '../instalar.js';
  s.setAttribute('data-nome', 'GLUB GLUB'); s.setAttribute('data-icone', 'icone-192.png');
  s.setAttribute('data-so-com', 'instalar'); s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
  document.body.appendChild(s);
})();
