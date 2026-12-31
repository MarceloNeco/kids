/* Purpurina Nova Era: screens, studio, challenges, runway, party, photo, GIF and saved looks.
   The girl is painted: painted-look.js knows the pieces, painted-rig.js bends them, painted-stage.js draws her on every screen.
   Kept only on this device (localStorage, "purpurinaNova.*"): preferences, the look of the free play, the saved looks and the
   stars of each challenge. Nothing goes to the internet. */
(function () {
  'use strict';
  var APP_VERSION = '0.33.0';
  var $ = function (id) { return document.getElementById(id); };
  var L = window.PaintedLook, Stage = window.PaintedStage, Som = window.PurpurinaSom;
  var TOQUE = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  /* modo TV: ?tv=auto (cartão da página Kids, solverone.com.br/tv/purpurina). Tablet ou celular de toque que abriu
     esse endereço (ex.: tablet Amazon Fire) não é TV: abre a brincadeira normal. ?tv=sim força o modo TV. */
  var TELEVISAO = /AFT|SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|Android TV|GoogleTV|CrKey|HbbTV|AppleTV|Roku|Viera|Philips|Hisense|VIDAA/i.test(navigator.userAgent || '');
  var TV = /[?&]tv=sim\b/.test(location.search) || (/[?&]tv=auto\b/.test(location.search) && (!TOQUE || TELEVISAO));
  if (TV) document.documentElement.classList.add('tv');
  var CALMO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* chegada dos quadradinhos: ao abrir uma parte, trocar de aba ou de tela, os botões entram um atrás do outro,
     rápido e suave (classe .chega no estilo.css). Só na navegação; tocar numa opção não faz tudo pular de novo. */
  function chegar() {
    if (CALMO) return;
    Array.prototype.forEach.call(arguments, function (caixa) {
      if (!caixa || caixa.hidden || !caixa.getClientRects().length) return;   // escondida: não anima
      var k = 0;
      Array.prototype.forEach.call(caixa.children, function (el) {
        if (el.hidden) return;
        el.classList.remove('chega'); void el.offsetWidth;
        el.style.setProperty('--i', Math.min(k++, 14)); el.classList.add('chega');
        el.addEventListener('animationend', function fim() { el.classList.remove('chega'); el.removeEventListener('animationend', fim); });
      });
    });
  }
  var MAX_LOOKS = 30;

  function ler(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; /* aparelho sem espaço ou modo privado: segue sem gravar */ } }
  // ---------- idioma ----------
  // português, inglês ou espanhol: escolhido só na estante (../idioma.js); o jogo não tem botão de idioma próprio
  var lingua = window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt';
  function t(pt, en, es) { return lingua === 'en' ? en : lingua === 'es' ? (es != null ? es : pt) : pt; }
  function N(x) { return x.name[lingua === 'en' ? 1 : lingua === 'es' ? 2 : 0]; }   // name of a piece, set or challenge
  function traduzir() {
    document.documentElement.lang = lingua === 'en' ? 'en' : lingua === 'es' ? 'es' : 'pt-BR';
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = t(p[0], p[1], p[2]); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-rotulo]'), function (el) { var p = el.getAttribute('data-rotulo').split('|'); el.setAttribute('aria-label', t(p[0], p[1], p[2])); });
  }

  // ---------- telas e o botão Voltar do celular ----------
  /* Cada tela nova entra no histórico do navegador; o Voltar do celular volta uma tela (ou fecha a
     janela aberta) em vez de sair do jogo. Fechar pelo botão da tela também tira a entrada (history.back). */
  var atual = 'entrada', pilha = [], ignorar = 0, janelaAberta = false;
  var stage = null;   // the girl of the open screen
  function mostrar(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.tela'), function (s) { s.classList.toggle('ativa', s.id === id); });
    atual = id; window.scrollTo(0, 0); pararConfete();
    Stage.stages.slice().forEach(function (s) { s.stop(); }); stage = null;
    if (id === 'entrada') openStage('openingStage', 'show', COVER);
    if (id === 'menu') desenharMenu();
    if (id === 'desafios') listaDesafios();
    if (id === 'looks') listaLooks();
    if (id === 'celular') openPhone(); else closePhone();
    if (id === 'estudio') openStudio();
    if (id === 'desfile') openShow();
    if (id === 'balada') openParty(); else Som.balada(false);
    if (window.PurpurinaTV && PurpurinaTV.aoMostrar) PurpurinaTV.aoMostrar(id);
    var tela = $(id);
    if (tela) chegar.apply(null, Array.prototype.slice.call(tela.querySelectorAll('.botoes-menu, .linha-menu, #listaDesafios, #listaLooks, .fontes, .controles-musica, #options, #colors')));
    setTimeout(focarPrimeiro, 30);
  }
  var COVER = L.clean({ top: 'glitter', bottom: 'tulle', hair: 'loose', skin: 's3', scene: 'passarela' });   // party clothes on the cover, the same as the icon
  function openStage(id, mode, look, more) { stage = Stage.start($(id), Object.assign({ look: look, mode: mode, calm: CALMO }, more || {})); return stage; }
  function ir(id) { if (id === atual) return; pilha.push(atual); try { history.pushState({ purpurina: pilha.length }, ''); } catch (e) { /* sem histórico: segue */ } mostrar(id); }
  function voltar() { if (pilha.length) history.back(); }
  // goes back to a screen that is already behind this one; then = what to do when the browser finished going back
  function backTo(id, then) {
    var i = pilha.lastIndexOf(id);
    if (i < 0) { mostrar(id); if (then) then(); return; }
    var passos = pilha.length - i; pilha = pilha.slice(0, i);
    ignorar++; aposFechar = then || null; history.go(-passos); if (!then) mostrar(id); else atual = id;
  }
  function irMenu() { backTo('menu'); }
  window.addEventListener('popstate', function () {
    if (ignorar) { ignorar--; if (aposFechar) { var fn = aposFechar; aposFechar = null; fn(); } return; }
    if (janelaAberta) { fecharJanela(); return; }
    if (pilha.length) mostrar(pilha.pop());
  });
  Array.prototype.forEach.call(document.querySelectorAll('.voltar'), function (b) { b.addEventListener('click', voltar); });
  // navegação padrão (../navegacao.js): 🏠 Início volta ao menu de qualquer tela (o ⬅ da Música e da TV continua voltando
  // um passo, porque elas também abrem do estúdio); 🚪 Saída sai do jogo, perguntando antes no estúdio e no desfile
  if (window.BolinhoNav) BolinhoNav.iniciar({ jogo: 'purpurina-nova',
    noInicio: function () { return atual === 'entrada' || atual === 'menu' || atual === 'desligado' || atual === 'tv'; },
    irParaInicio: function () { Som.tocar('clique'); if (janelaAberta) fecharPeloBotao(irMenu); else irMenu(); },
    emAndamento: function () { return atual === 'estudio' || atual === 'celular' || atual === 'desfile' || atual === 'balada'; },
    esconder: function () { return TV; } });

  if (window.SolverRecursos && !SolverRecursos.ligado('purpurina-nova', true)) { atual = 'desligado'; Array.prototype.forEach.call(document.querySelectorAll('.tela'), function (s) { s.classList.toggle('ativa', s.id === 'desligado'); }); traduzir(); return; }

  // ---------- janela (foto, confirmar) ----------
  var aposFechar = null;
  function abrirJanela(o, mesma) {
    $('janelaTitulo').textContent = o.titulo || ''; $('janelaTexto').textContent = o.texto || ''; $('janelaTexto').hidden = !o.texto;
    var img = $('janelaImg'); img.hidden = !o.img; if (o.img) { img.src = o.img; img.alt = o.alt || ''; }
    var caixa = $('janelaBotoes'); caixa.innerHTML = '';
    o.botoes.forEach(function (b) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = b.classe || 'medio'; bt.textContent = b.t;
      bt.addEventListener('click', function () { if (b.ficar) { b.fn(); return; } fecharPeloBotao(b.fn); });
      caixa.appendChild(bt);
    });
    $('janela').hidden = false; chegar(caixa);
    if (!(mesma && janelaAberta)) { janelaAberta = true; try { history.pushState({ janela: 1 }, ''); } catch (e) { /* ok */ } }
    setTimeout(function () { var p = caixa.querySelector('button'); if (p) p.focus(); }, 30);
  }
  function fecharJanela() { $('janela').hidden = true; janelaAberta = false; var img = $('janelaImg'); if (img.src && img.src.indexOf('blob:') === 0) URL.revokeObjectURL(img.src); img.removeAttribute('src'); }
  // fecha a janela e só depois (quando o navegador terminar de voltar no histórico) faz a ação escolhida
  function fecharPeloBotao(depois) { if (!janelaAberta) return; fecharJanela(); ignorar++; aposFechar = depois || null; history.back(); }
  $('janela').addEventListener('click', function (e) { if (e.target === $('janela')) fecharPeloBotao(); });

  var tRecado = 0;
  function recado(msg) { var r = $('recado'); r.textContent = msg; r.hidden = false; clearTimeout(tRecado); tRecado = setTimeout(function () { r.hidden = true; }, 2600); }

  // quem escolheu 🔕 sem música não ouve música ao entrar (os efeitos continuam); o ⏭ ou o 🎵 ligam de novo
  function semMusica() { try { return localStorage.getItem('purpurinaNova.semMusica') === '1'; } catch (e) { return false; } }

  // ---------- entrada e menu ----------
  // free = look of the free play. A look saved by the old doll becomes the closest painted one (painted-look.js)
  var free = L.clean(ler('purpurinaNova.atual', null)), last = free;
  // who is playing (girl or boy, age and skin of the last look) goes from one challenge to the next; the clothes of the free play stay as they were
  function player() { return L.clean(Object.assign({}, free, { who: last.who, age: last.age, skin: last.skin })); }
  function entrar() {
    if (atual !== 'entrada') return;
    Som.iniciar(); if (!semMusica()) Som.musica(true); Som.tocar('brilho');
    telaCheia();
    try { history.replaceState({ inicio: 1 }, ''); } catch (e) { /* ok */ }
    mostrar('menu');
  }
  if (window.Trilha && Trilha.podeTocarJa && Trilha.podeTocarJa() && !semMusica()) { Som.iniciar(); Som.musica(true); }   // aberto pelo Bolinho, já começa com música (dono, 20/Nov/2026); senão, no primeiro toque, como antes
  $('btEntrar').addEventListener('click', entrar);
  $('openingStage').addEventListener('click', entrar);
  function desenharMenu() { openStage('menuStage', 'idle', free); $('qtdLooks').textContent = saved().length; }
  $('menuStage').addEventListener('click', function () { if (stage) { stage.touch(); Som.tocar('coracao'); } });
  $('btSom').addEventListener('click', function () { Som.iniciar(); var lig = Som.alternar(); $('btSom').textContent = lig ? '🔊' : '🔇'; });
  $('btAjuda').addEventListener('click', function () { var a = $('ajuda'); a.hidden = !a.hidden; $('btAjuda').setAttribute('aria-expanded', String(!a.hidden)); });
  $('btLivre').addEventListener('click', function () { Som.tocar('aba'); begin(null); });
  $('btDesafios').addEventListener('click', function () { Som.tocar('aba'); ir('desafios'); });
  $('btTV').addEventListener('click', function () { Som.tocar('aba'); ir('conectar'); });
  $('btMusica').addEventListener('click', function () { Som.tocar('aba'); ir('musica'); });
  $('btMusicaPalco').addEventListener('click', function () { Som.tocar('aba'); ir('musica'); });
  // ⋯ abre e fecha a caixinha das ferramentas; escolher uma ferramenta (menos desfazer) ou tocar fora fecha
  function ferramentas(abrir) { $('ferramentas').hidden = !abrir; $('btFerramentas').setAttribute('aria-expanded', String(!!abrir)); }
  $('btFerramentas').addEventListener('click', function (ev) { ev.stopPropagation(); Som.tocar('aba'); ferramentas($('ferramentas').hidden); });
  $('ferramentas').addEventListener('click', function (ev) { if (ev.target.closest('button') && ev.target.closest('button').id !== 'btDesfazer') ferramentas(false); });
  document.addEventListener('click', function (ev) { if (!$('ferramentas').hidden && !ev.target.closest('#ferramentas') && !ev.target.closest('#btFerramentas')) ferramentas(false); });
  // ponte com a TV (tv.js): quando o celular está conectado, cada mudança vai para a TV
  function ponte(tipo, extra) { if (window.PurpurinaTV && PurpurinaTV.conectado()) PurpurinaTV.mandar(tipo, extra); }
  $('btLooks').addEventListener('click', function () { Som.tocar('aba'); ir('looks'); });

  // tela cheia no celular: a barra do navegador não tampa nada (deitado ou em pé). No iPhone não existe.
  function telaCheia() {
    if (!TOQUE || TV) return;
    var d = document, el = d.documentElement;
    try {
      if (!(d.fullscreenElement || d.webkitFullscreenElement)) { var p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : (el.webkitRequestFullscreen && el.webkitRequestFullscreen()); if (p && p.catch) p.catch(function () {}); }
    } catch (e) { /* navegador sem tela cheia: segue normal */ }
  }

  // ---------- challenges ----------
  function estrelasTxt(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function listaDesafios() {
    var caixa = $('listaDesafios'); caixa.innerHTML = '';
    L.CHALLENGES.forEach(function (d) {
      var c = L.forWho(d, player());
      var b = document.createElement('button'), est = Number(ler('purpurinaNova.estrelas.' + d.id, 0)) || 0; b.type = 'button'; b.className = 'desafio'; b.dataset.id = d.id;
      var ico = document.createElement('span'); ico.className = 'ico'; ico.textContent = c.icon;
      var txt = document.createElement('span'), nome = document.createElement('span'), e = document.createElement('span');
      nome.className = 'nome'; nome.textContent = N(c); e.className = 'est'; e.textContent = estrelasTxt(est);
      e.setAttribute('aria-label', est + ' ' + t('de 3 estrelas', 'of 3 stars', 'de 3 estrellas'));
      txt.appendChild(nome); txt.appendChild(e); b.appendChild(ico); b.appendChild(txt);
      b.addEventListener('click', function () { Som.tocar('aba'); begin(d); });
      caixa.appendChild(b);
    });
  }

  // ---------- studio ----------
  // look = what she is wearing (or about to); challenge = the open one, or null in the free play
  var look = free, challenge = null, undo = [], tab = 'set', offered = [];   // offered = what the open tab shows now
  // accessories and make-up: key = part of the look, value = what a tap puts there (another tap takes it off); a make-up product has the colours instead
  var GEAR = []; Object.keys(L.GEAR).forEach(function (key) { L.GEAR[key].forEach(function (x) { GEAR.push({ id: key + '-' + x.id, key: key, value: x.id, boy: x.boy, who: x.who, name: x.name, picture: 'painted/acc-' + key + '-' + x.id }); }); });
  var MAKEUP = [
    { id: 'lips', key: 'lips', name: ['Batom', 'Lipstick', 'Pintalabios'], picture: 'icones/batom', last: 'red' },
    { id: 'shadow', key: 'shadow', name: ['Sombra', 'Eye shadow', 'Sombra de ojos'], picture: 'icones/sombra', last: 'purple' },
    { id: 'cheeks', key: 'cheeks', name: ['Blush', 'Blush', 'Colorete'], picture: 'icones/blush', last: 'pink' }
  ].concat(L.PAINTS.map(function (x) { return { id: 'paint-' + x.id, key: 'paint', value: x.id, name: x.name, picture: 'painted/acc-paint-' + x.id }; }));
  var PHONE = { id: 'phone', key: 'phone', phone: true, name: ['Celular', 'Phone', 'Móvil'] };   // the first of the accessories: opens its own screen
  var product = MAKEUP[0];   // the one the colours of the make-up tab are for
  var piece = null;   // the accessory the size bar is for: the last one touched
  var FACE = { name: ['Pintura no rosto', 'Face paint', 'Pintura de cara'], short: ['Rosto', 'Face', 'Cara'] };   // the make-up tab when a boy is on the stage
  // short = the name that fits under the icon; icon = picture in icones/; key = part of the look it changes; colors = the dots; near = the camera goes to the face
  var TABS = [
    { id: 'who', icon: 'pele', emoji: '🙂', name: ['Quem é', 'Who', 'Quién es'] },
    { id: 'set', icon: 'vestido', emoji: '👗', name: ['Conjuntos', 'Outfits', 'Conjuntos'], short: ['Looks', 'Looks', 'Looks'] },
    { id: 'top', icon: 'blusa', emoji: '👚', name: ['Blusas', 'Tops', 'Blusas'], key: 'top', colors: L.COLORS, color: 'topColor' },
    { id: 'bottom', icon: 'saia', emoji: '👖', name: ['De baixo', 'Bottoms', 'Abajo'], short: ['Baixo', 'Bottoms', 'Abajo'], key: 'bottom', colors: L.COLORS, color: 'bottomColor' },
    { id: 'hair', icon: 'cabelo', emoji: '💇', name: ['Cabelo', 'Hair', 'Pelo'], key: 'hair', colors: L.HAIR_COLORS, color: 'hairColor', near: true },
    { id: 'gear', icon: 'acessorios', emoji: '👑', name: ['Acessórios', 'Accessories', 'Accesorios'], short: ['Extras', 'Extras', 'Extras'], near: true },
    { id: 'makeup', icon: 'maquiagem', emoji: '💄', name: ['Maquiagem', 'Make-up', 'Maquillaje'], short: ['Make', 'Make-up', 'Maqui'], colors: L.MAKEUP, near: true },
    { id: 'scene', icon: 'cenario', emoji: '🏞️', name: ['Cenário', 'Scene', 'Escenario'], short: ['Fundo', 'Scene', 'Fondo'], key: 'scene' }
  ];
  // what a tab offers to who is on the stage; tile = its place in thumbs.webp
  function tiles(kind, all, list) { return (list || all).map(function (x) { return { id: x.id, name: x.name, tile: L.SHEET[kind] + all.indexOf(x) }; }); }
  function items(id) {
    var boy = look.who === 'boy';
    if (id === 'who') return tiles('who', L.WHO).concat(tiles(look.who, L.AGES), L.SKINS);
    if (id === 'gear') return [PHONE].concat(GEAR.filter(function (x) { return L.suits(x, look); }));
    if (id === 'makeup') return boy ? MAKEUP.filter(function (x) { return x.key === 'paint'; }) : MAKEUP;
    if (id === 'scene') return tiles(id, L.SCENES);
    return tiles(id, { set: L.SETS, top: L.TOPS, bottom: L.BOTTOMS, hair: L.HAIRS }[id], L.shown(id, look));
  }
  // a tap on an item of a tab -> what changes in the look
  function choice(o, x) {
    if (o.key) { var part = {}; part[o.key] = x.id; return part; } if (o.id === 'set') return L.wear(look, L.by(L.SETS, x.id));
    return L.by(L.WHO, x.id) ? L.turn(look, x.id) : L.by(L.AGES, x.id) ? { age: x.id } : { skin: x.id };
  }
  function button(cls, id, name) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.id = id; b.setAttribute('aria-label', name); b.title = name; return b; }
  function begin(c) { challenge = c; undo = []; look = c ? L.start(c, player()) : free; last = look; tab = 'set'; ir('estudio'); }
  function openStudio() {
    openStage('studioStage', 'idle', look, { onTrouble: trouble });
    drawTabs(); drawOptions(); drawTips(); ferramentas(false); ponte('visual');
  }
  function trouble() { recado(t('Esta peça não chegou. Confira a internet e toque de novo.', "This piece didn't arrive. Check the internet and tap again.", 'Esta prenda no ha llegado. Revisa internet y toca otra vez.')); }
  function drawTabs() {
    var box = $('tabs'); box.innerHTML = '';
    TABS.forEach(function (o) {
      var face = o.id === 'makeup' && look.who === 'boy', named = face ? FACE : o, b = button('grupo-bt', o.id, N(named)), i = document.createElement('span'), n = document.createElement('span'), img = document.createElement('img'); b.setAttribute('role', 'tab');
      i.className = 'i'; img.alt = ''; img.onerror = function () { i.textContent = o.emoji; }; img.src = face ? 'painted/acc-paint-stars.webp' : 'icones/' + o.icon + '.webp'; i.appendChild(img); n.className = 't'; n.textContent = N({ name: named.short || named.name });
      b.appendChild(i); b.appendChild(n); b.addEventListener('click', function () { Som.tocar('aba'); tab = o.id; drawOptions(); chegar($('options'), $('colors')); }); box.appendChild(b);
    });
  }
  function drawOptions() {
    var o = TABS.find(function (x) { return x.id === tab; }), box = $('options'), dots = $('colors'); box.innerHTML = dots.innerHTML = ''; box.scrollLeft = 0; box.className = 'options ' + o.id;
    offered = items(tab); var hues = tab === 'makeup' && look.who === 'boy' ? null : o.colors;
    (hues || []).forEach(function (c) { var b = button('cor-bt' + (c.color ? '' : ' own'), c.id, N(c)); if (c.color) b.style.background = c.color; b.addEventListener('click', function () { var part = {}; part[o.color || product.key] = c.id; if (!o.color) product.last = c.id; Som.tocar('pincel'); change(part); }); dots.appendChild(b); });
    dots.hidden = !hues; $('sizeRow').hidden = tab !== 'gear';
    offered.forEach(function (x) {
      var b = button('op-bt', x.id, N(x)), p = document.createElement('span');
      if (x.phone) { p.className = 'item'; phoneTile(p); }
      else if (x.dot || x.color) { p.className = 'swatch'; p.style.background = x.color || x.dot; }
      else if (x.picture) { var img = document.createElement('img'); p.className = 'item'; img.alt = ''; img.onerror = function () { p.textContent = N(x); }; img.src = x.picture + '.webp'; p.appendChild(img); }
      else { var k = x.tile; p.className = 'thumb'; p.style.backgroundPosition = (k % 8) / 7 * 100 + '% ' + Math.floor(k / 8) / (L.SHEET.lines - 1) * 100 + '%'; }
      b.appendChild(p); b.addEventListener('click', function () { if (x.phone) { holdPhone(b); return; } if (x.picture) { put(x); return; } Som.tocar(o.id === 'scene' ? 'aba' : 'roupa'); change(choice(o, x)); }); box.appendChild(b);
    });
    if (stage) stage.zoom(!!o.near); mark();
  }
  function put(x) {
    if (stage) stage.zoom(x.key !== 'back' && x.key !== 'bag');   // wings and bags are seen from further away
    if (x.key in L.GEAR) { var chosen = worn() === x; piece = x; dragging = false; if (look[x.key] === x.value && !chosen) { Som.tocar('aba'); mark(); return; } }   // already on: the first tap chooses it, the next one takes it off
    if (x.value) { Som.tocar('roupa'); change(L.toggle(look, x.key, x.value)); return; }
    var other = product !== x; product = x; Som.tocar('pincel');
    if (other && look[x.key] !== 'none') mark(); else { if (look[x.key] !== 'none') x.last = look[x.key]; change(L.toggle(look, x.key, x.last)); }
  }
  // ---------- the phone (spec purpurina-celular.md): phone-screen.js draws its screen; here are the look, the history and the undo ----------
  var phoneModel = free.phone === 'none' ? 'smooth' : free.phone, phoneFrom = null, phoneWas = null;   // the last model she had; the place of the tile; the look before the visit
  // her phone, as it is now, in its tile. The stickers come later, if there is internet or they are already kept
  var phoneArt = null, phoneSeen = '';
  function phoneTile(p) {
    var e = Object.assign({}, look, { phone: phoneModel }), key = JSON.stringify(L.phoneOf(e)) + !!phoneArt; if (key !== phoneSeen || !p.firstChild) { phoneSeen = key; p.innerHTML = ''; p.appendChild(PurpurinaPhoneScreen.picture(e, 0, 0, phoneArt)); }
    if (!phoneArt) Stage.picture('painted/phone-stickers').then(function (a) { if (!phoneArt) { phoneArt = a; if (p.isConnected) phoneTile(p); } }, function () { /* sem a figura: o resto do celular aparece */ });
  }
  function holdPhone(b) { var r = b.getBoundingClientRect(); phoneFrom = [r.left, r.top, r.width, r.height]; phoneWas = look; Som.tocar('brilho'); if (look.phone === 'none') change({ phone: phoneModel }, true); ir('celular'); }
  function openPhone() {
    PurpurinaPhoneScreen.open({ look: function () { return look; }, change: function (part) { change(part, true); }, done: voltar, t: t, N: N, note: recado, from: phoneFrom, calm: CALMO, art: Stage.picture('painted/phone-stickers'),
      face: function () { return Stage.still(L.clean(Object.assign({}, look, { phone: 'none' })), 720, 1280, { pose: 'stand' }).then(function (c) { var f = document.createElement('canvas'); f.width = 330; f.height = 660; f.getContext('2d').drawImage(c, 225, 150, 270, 540, 0, 0, 330, 660); return f; }); } });
    phoneFrom = null;
  }
  // the whole visit is one step of the undo
  function closePhone() { PurpurinaPhoneScreen.close(); if (phoneWas && !L.same(phoneWas, look)) { undo.push(phoneWas); if (undo.length > 40) undo.shift(); } phoneWas = null; }
  // ---------- the size of a piece ----------
  var dragging = false;
  function worn() { var on = function (x) { return look[x.key] === x.value; }; return piece && on(piece) ? piece : GEAR.filter(on)[0] || null; }
  function sizes() {
    var x = worn(), bar = $('sizeBar'), n = x ? look[x.key + 'Size'] : 0; $('sizeHint').hidden = !!x; bar.hidden = $('sizeSmall').hidden = $('sizeBig').hidden = !x; if (!x) return;
    if ($('sizeBig').dataset.id !== x.id) { $('sizeBig').dataset.id = x.id; $('sizeSmall').src = $('sizeBig').src = x.picture + '.webp'; }
    bar.value = n; bar.setAttribute('aria-label', t('Tamanho: ', 'Size: ', 'Tamaño: ') + N(x)); bar.setAttribute('aria-valuetext', n ? (n > 0 ? t('Maior', 'Bigger', 'Más grande') : t('Menor', 'Smaller', 'Más pequeño')) + ' ' + Math.abs(n) : t('Tamanho certo', 'Right size', 'Tamaño justo'));
  }
  $('sizeBar').addEventListener('input', function () {
    var x = worn(), part = {}; if (!x) return; piece = x; part[x.key + 'Size'] = +this.value; if (!dragging) Som.tocar('aba'); change(part, dragging); dragging = true;   // the whole drag is one step of the undo
  });
  $('sizeBar').addEventListener('change', function () { dragging = false; if (undo.length && L.same(undo[undo.length - 1], look)) { undo.pop(); mark(); } });   // came back to where it was: nothing to undo
  // shows what is chosen in the open tab and in the tabs themselves
  function mark() {
    var o = TABS.find(function (x) { return x.id === tab; }), now = tab === 'gear' ? worn() : product;
    Array.prototype.forEach.call($('tabs').children, function (b) { b.setAttribute('aria-selected', String(b.dataset.id === tab)); });
    Array.prototype.forEach.call($('options').children, function (b, i) {
      var x = offered[i]; if (x.phone) { b.setAttribute('aria-pressed', String(look.phone !== 'none')); phoneTile(b.firstChild); return; } if (x.picture) { b.setAttribute('aria-pressed', String(x.value ? look[x.key] === x.value : look[x.key] !== 'none')); b.classList.toggle('now', x === now); return; }
      b.setAttribute('aria-pressed', String(tab === 'who' ? look.who === x.id || look.age === x.id || look.skin === x.id : L.same(look, L.clean(Object.assign({}, look, choice(o, x))))));
    });
    Array.prototype.forEach.call($('colors').children, function (b) { b.setAttribute('aria-pressed', String(look[o.color || product.key] === b.dataset.id)); });
    if (tab === 'gear') sizes(); $('btDesfazer').disabled = !undo.length;
  }
  function change(part, back) {
    var next = L.clean(Object.assign({}, look, part)); if (L.same(next, look)) { if (stage) stage.wave(); return; }
    if (!back) { undo.push(look); if (undo.length > 40) undo.shift(); }
    set(next); var here = stage; if (!here) return;
    here.wear(next).then(function (r) {
      if (r !== 'failed' || here !== stage || !here.look) return;   // the piece did not arrive: she stays with what she had
      var i = undo.length - 1; while (i >= 0 && !L.same(undo[i], here.look)) i--; if (i >= 0) undo.length = i; set(here.look);
    });
  }
  function set(e) { var turned = e.who !== look.who; look = last = e; if (e.phone !== 'none') phoneModel = e.phone; if (challenge) { free = L.clean(Object.assign({}, free, L.phoneOf(e))); gravar('purpurinaNova.atual', free); } if (!challenge) { free = e; gravar('purpurinaNova.atual', e); } if (turned) { var on = document.activeElement, at = $('options').contains(on) && on.dataset.id; drawTabs(); drawOptions(); on = at && $('options').querySelector('[data-id="' + at + '"]'); if (on) on.focus(); } else mark(); drawTips(); ponte('visual'); }
  function drawTips() {
    var c = challenge && L.forWho(challenge, look);
    $('titulo').textContent = c ? c.icon + ' ' + N(c) : t('🎨 Brincar livre', '🎨 Free play', '🎨 Juego libre');
    $('tipsBox').hidden = !challenge; if (!challenge) return;
    var ul = $('tips'), ok = L.score(look, challenge), before = ul.dataset.c === challenge.id ? ul.querySelectorAll('.ok').length : 9; ul.innerHTML = ''; ul.dataset.c = challenge.id;
    c.tips.forEach(function (tip, i) { var li = document.createElement('li'); li.className = ok[i] ? 'ok' : ''; li.textContent = (ok[i] ? '⭐ ' : '☆ ') + N(tip); ul.appendChild(li); });
    if (ok.filter(Boolean).length > before) Som.tocar('dica');
  }
  $('studioStage').addEventListener('click', function () { if (stage) { stage.touch(); Som.tocar('coracao'); } });
  $('btDesfazer').addEventListener('click', function () { if (!undo.length) return; dragging = false; Som.tocar('desfazer'); change(undo.pop(), true); });
  $('btSurpresa').addEventListener('click', function () { Som.tocar('surpresa'); var n = L.random(look); if (challenge) n.scene = look.scene; change(n); });
  $('btRecomecar').addEventListener('click', function () { Som.tocar('aba'); change(challenge ? L.start(challenge, look) : L.fresh(look)); });
  $('btFoto').addEventListener('click', foto);
  $('btGuardar').addEventListener('click', save);
  $('btDesfilar').addEventListener('click', function () { ir('desfile'); });
  $('btBalada').addEventListener('click', function () { Som.tocar('aba'); ir('balada'); });

  // ---------- saved looks ----------
  function saved() { var l = ler('purpurinaNova.looks', []); return Array.isArray(l) ? l : []; }
  function save() {
    var l = saved();
    if (l.some(function (x) { return L.same(L.clean(x.e), look); })) { recado(t('Este look já está guardado 💖', 'This look is already saved 💖', 'Este look ya está guardado 💖')); return; }
    if (l.length >= MAX_LOOKS) { recado(t('Já tem 30 looks guardados. Apague um para guardar outro.', 'You already have 30 saved looks. Delete one to save another.', 'Ya hay 30 looks guardados. Borra uno para guardar otro.')); return; }
    l.unshift({ id: 'l' + Date.now().toString(36), quando: new Date().toISOString(), e: look });
    if (!gravar('purpurinaNova.looks', l)) { recado(t('Não coube no aparelho. Apague um look antigo.', "There's no room on the device. Delete an old look.", 'No cabe en el dispositivo. Borra un look antiguo.')); return; }
    Som.tocar('coracao'); recado(t('💖 Look guardado!', '💖 Look saved!', '💖 ¡Look guardado!'));
  }
  var cards = 0;
  function listaLooks() {
    var box = $('listaLooks'), l = saved(), turn = ++cards; box.innerHTML = ''; $('semLooks').hidden = l.length > 0;
    var work = l.map(function (x) {
      var card = document.createElement('div'), pic = document.createElement('canvas'), line = document.createElement('div'), wear = document.createElement('button'), del = document.createElement('button');
      card.className = 'look'; card.dataset.id = x.id; pic.width = 300; pic.height = 420; line.className = 'linha'; wear.type = del.type = 'button';
      wear.className = 'vestir'; wear.textContent = t('👗 Vestir', '👗 Wear', '👗 Ponerse'); del.className = 'apagar'; del.textContent = '🗑'; del.setAttribute('aria-label', t('Apagar', 'Delete', 'Borrar'));
      function put() { Som.tocar('roupa'); free = L.clean(Object.assign({}, L.clean(x.e), L.phoneOf(free))); gravar('purpurinaNova.atual', free); begin(null); }
      wear.addEventListener('click', put); pic.addEventListener('click', put);
      del.addEventListener('click', function () { Som.tocar('clique'); abrirJanela({ titulo: t('Apagar este look?', 'Delete this look?', '¿Borrar este look?'), botoes: [
        { t: t('🗑 Apagar', '🗑 Delete', '🗑 Borrar'), classe: 'grande', fn: function () { gravar('purpurinaNova.looks', saved().filter(function (y) { return y.id !== x.id; })); listaLooks(); } },
        { t: t('Não apagar', 'Keep it', 'No borrar') }] }); });
      line.appendChild(wear); line.appendChild(del); card.appendChild(pic); card.appendChild(line); box.appendChild(card);
      return function () { return Stage.still(x.e, pic.width, pic.height).then(function (c) { pic.getContext('2d').drawImage(c, 0, 0); pic.className = 'done'; }, function () { /* sem a figura: o cartão continua servindo */ }); };
    });
    (function next() { if (turn === cards && atual === 'looks' && work.length) work.shift()().then(next); })();   // one at a time: the screen opens at once
  }

  // ---------- photo and GIF: made here, saved or shared by the person ----------
  function carimbo() { var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()); }
  function brand(c, w, h) {
    c.save(); c.textAlign = 'center'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(80,20,90,.75)'; c.shadowBlur = w * 0.016; c.font = 'italic 700 ' + Math.round(w * 0.062) + 'px Georgia, serif'; c.fillText('✨ Purpurina ' + t('Nova Era', 'New Age', 'Nueva Era') + ' ✨', w / 2, h - w * 0.035); c.restore();
  }
  function deliver(blob, name, type, title, texts) {
    var url = URL.createObjectURL(blob), file = null, buttons = []; try { file = new File([blob], name, { type: type }); } catch (e) { /* navegador antigo */ }
    buttons.push({ t: texts[0], classe: 'grande', ficar: true, fn: function () { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); recado(texts[1]); } });
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) buttons.push({ t: t('📤 Compartilhar', '📤 Share', '📤 Compartir'), ficar: true, fn: function () { navigator.share({ files: [file], title: 'Purpurina' }).catch(function () { /* cancelou */ }); } });
    buttons.push({ t: t('Fechar', 'Close', 'Cerrar') });
    abrirJanela({ titulo: title, img: url, alt: title, botoes: buttons }, true);
  }
  function sorry(title) { abrirJanela({ titulo: title, texto: t('Não deu certo agora. Tente de novo.', "It didn't work now. Try again.", 'Ahora no ha funcionado. Inténtalo otra vez.'), botoes: [{ t: t('Fechar', 'Close', 'Cerrar') }] }, true); }
  function foto() {
    var W = 1080, H = 1920, here = stage, onShow = atual === 'desfile' && here && here.ready, busy = t('📸 Preparando a foto…', '📸 Getting the photo ready…', '📸 Preparando la foto…');
    Som.tocar('foto'); abrirJanela({ titulo: busy, botoes: [] });
    new Promise(function (ok) {
      // on the runway she carries no phone (RN-26): when the stage cannot paint the photo, the still picture has none either (CA-72)
      var spare = atual === 'desfile' ? L.clean(Object.assign({}, look, { phone: 'none' })) : look;
      if (!onShow) return ok(Stage.still(spare, W, H));
      var c = document.createElement('canvas'); c.width = W; c.height = H; ok(here.paint(c.getContext('2d'), W, H, { at: Math.max(here.time(), Stage.ARRIVE + 1), clean: true, front: true, posed: true }) ? c : Stage.still(spare, W, H));
    }).then(function (c) { brand(c.getContext('2d'), W, H); return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('photo')); }, 'image/png'); }); }).then(function (blob) {
      if (!janelaAberta) return;   // closed while it was being made
      deliver(blob, 'purpurina-' + carimbo() + '.png', 'image/png', t('📸 Que foto linda!', '📸 What a lovely photo!', '📸 ¡Qué foto tan bonita!'), [t('💾 Salvar a foto', '💾 Save the photo', '💾 Guardar la foto'), t('A foto foi para a pasta Downloads (ou Arquivos).', 'The photo went to your Downloads (or Files).', 'La foto se ha guardado en la carpeta Descargas (o Archivos).')]);
    }).catch(function () { sorry('📸'); });
  }
  // from = second of the scene where the GIF starts; the frames are drawn one by one, they do not depend on the speed of the device
  function gif(from, seconds, name) {
    var here = stage; if (!here || !here.ready || janelaAberta) return; Som.tocar('clique'); here.held = true;
    abrirJanela({ titulo: t('🎞️ Preparando o GIF…', '🎞️ Making the GIF…', '🎞️ Preparando el GIF…'), texto: '0%', botoes: [] });
    PurpurinaGif.gravar(function (c, w, h, i) { if (!janelaAberta || !here.paint(c, w, h, { at: from + i / 10, clean: true, film: name === 'desfile' })) throw new Error('stopped'); brand(c, w, h); }, { n: Math.round(seconds * 10), fps: 10, w: 360, h: 640, andamento: function (p) { if (janelaAberta) $('janelaTexto').textContent = Math.round(p * 100) + '%'; } }).then(function (blob) {
      here.held = false; if (!janelaAberta) return; Som.tocar('tada');
      deliver(blob, 'purpurina-' + name + '-' + carimbo() + '.gif', 'image/gif', t('🎞️ Seu GIF!', '🎞️ Your GIF!', '🎞️ ¡Tu GIF!'), [t('💾 Salvar o GIF', '💾 Save the GIF', '💾 Guardar el GIF'), t('O GIF foi para a pasta Downloads (ou Arquivos).', 'The GIF went to your Downloads (or Files).', 'El GIF se ha guardado en la carpeta Descargas (o Archivos).')]);
    }).catch(function () { here.held = false; if (janelaAberta) sorry('🎞️ GIF'); });
  }

  // ---------- runway: she walks with the clothes the child chose ----------
  var FRASES = {
    3: [['Arrasou!', 'Amazing!', '¡Lo has bordado!'], ['Perfeito!', 'Perfect!', '¡Perfecto!'], ['Uau, que brilho!', 'Wow, so sparkly!', '¡Hala, cuánto brillo!']],
    2: [['Que lindo!', 'So pretty!', '¡Qué bonito!'], ['Muito estilo!', 'Great style!', '¡Mucho estilo!'], ['Quase 3!', 'Almost 3!', '¡Casi 3!']],
    1: [['Que fofo!', 'So cute!', '¡Qué mono!'], ['Gostei!', 'I like it!', '¡Me gusta!'], ['Veja as dicas!', 'Check the tips!', '¡Mira las pistas!']],
    0: [['Linda!', 'Gorgeous!', '¡Preciosa!'], ['Que estilo!', 'What style!', '¡Qué estilo!'], ['Brilhou!', 'You shine!', '¡Has brillado!']]
  };
  function openShow() {
    var stars = challenge ? Math.max(1, L.score(look, challenge).filter(Boolean).length) : 0;   // nobody loses: every runway wins a star
    $('showResult').hidden = true; $('btProximo').textContent = challenge ? t('⭐ Próximo desafio', '⭐ Next challenge', '⭐ Siguiente desafío') : t('✨ Desfilar de novo', '✨ Walk again', '✨ Desfilar otra vez');
    Som.desfile(); openStage('showStage', 'show', look, { onTrouble: trouble, onArrive: function () { result(stars); } }); ponte('desfile', { d: challenge ? challenge.id : '', est: stars });
  }
  function result(stars) {
    var f = FRASES[stars], p = f[Math.floor(Math.random() * f.length)], record = false;
    if (p[0] === 'Linda!' && look.who === 'boy') p = ['Lindo!', 'Awesome!', '¡Precioso!'];
    $('showTitle').textContent = t(p[0], p[1], p[2]); $('showStars').dataset.n = String(stars); $('showStars').textContent = challenge ? '⭐⭐⭐'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) : '💖💖💖';
    $('showStars').setAttribute('aria-label', challenge ? stars + ' ' + t('de 3 estrelas', 'of 3 stars', 'de 3 estrellas') : '');
    if (challenge) { var k = 'purpurinaNova.estrelas.' + challenge.id, best = Number(ler(k, 0)) || 0; record = stars > best; if (record) gravar(k, stars); }
    $('showRecord').hidden = !record; $('showTitle').hidden = record; $('showResult').hidden = false; Som.tocar('aplausos'); confete();
  }
  $('showStage').addEventListener('click', function () { if (stage) stage.touch(); });
  $('btProximo').addEventListener('click', function () {
    Som.tocar('aba');
    if (!challenge) { $('showResult').hidden = true; pararConfete(); stage.restart(); return; }
    challenge = L.CHALLENGES[(L.CHALLENGES.indexOf(challenge) + 1) % L.CHALLENGES.length]; undo = []; look = L.start(challenge, player()); tab = 'set'; voltar();
  });
  $('btMaisUm').addEventListener('click', function () { Som.tocar('aba'); voltar(); });
  $('btMenuDesfile').addEventListener('click', function () { Som.tocar('clique'); irMenu(); });
  $('btFotoDesfile').addEventListener('click', foto);
  $('btGuardarDesfile').addEventListener('click', save);
  $('btGifDesfile').addEventListener('click', function () { gif(Stage.ARRIVE - 1, 7.4, 'desfile'); });

  // ---------- party: she and two friends dance ----------
  function openParty() {
    // a girl and a boy of the same age, with other clothes, other skins and other hair (no superhero: the owner's request, section 17)
    var skins = L.SKINS.filter(function (s) { return s.id !== look.skin; }), k = Math.floor(Math.random() * skins.length), taken = [look.top];
    var friend = function (who, i) {
      var sets = L.shown('set', { who: who }).filter(function (s) { return s.id !== 'hero' && L.shown('hair', { who: who }).some(function (h) { return h.id === s.hair; }) && s.hair !== look.hair && taken.indexOf(s.top) < 0; }), s = sets[Math.floor(Math.random() * sets.length)], skin = skins[(k + i * 2) % skins.length].id;
      taken.push(s.top); return Object.assign(L.wear(L.clean({ who: who, age: look.age }), s), { skin: skin, hairColor: skin === 's5' || skin === 's6' ? 'black' : 'own' });
    };
    Som.balada();
    $('btSelfie').hidden = look.phone === 'none'; $('balada').classList.toggle('selfie', look.phone !== 'none'); hideShot();
    openStage('partyStage', 'dance', look, { onTrouble: trouble, song: Som.bpm, friends: [friend('girl', 0), friend('boy', 1)], onCount: function () { Som.tocar('clique'); }, onFlash: flash, free: function () { return !janelaAberta && !document.querySelector('.bolinho-sair:not([hidden])'); } });
  }
  // ---------- selfie: she and the friends (spec purpurina-celular.md, RN-11 to RN-16) ----------
  var shot = null, shotOff = 0;
  function selfiePhoto() {
    var c = document.createElement('canvas'), p = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 1080; p.width = 1000; p.height = 860; if (!stage || !stage.paint(p.getContext('2d'), 1000, 860, { close: true })) return null;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1080); g.drawImage(p, 40, 40); g.fillStyle = '#d6387f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "600 66px Fredoka, 'Baloo 2', system-ui, sans-serif"; g.fillText('✨ Purpurina ' + t('Nova Era', 'New Age', 'Nueva Era') + ' ✨', 540, 990); return c;
  }
  function flash(alone) { Som.tocar('foto'); var c = selfiePhoto(); if (!c) { if (!alone) sorry('🤳 Selfie'); return; } if (alone || janelaAberta) showShot(c); else openSelfie(c); }   // never in the place of a window that is open
  function openSelfie(c) {
    hideShot(); c.toBlob(function (blob) { if (!blob || atual !== 'balada') return; deliver(blob, 'purpurina-selfie-' + carimbo() + '.png', 'image/png', t('🤳 Que selfie!', '🤳 What a selfie!', '🤳 ¡Qué selfi!'), [t('💾 Salvar a foto', '💾 Save the photo', '💾 Guardar la foto'), t('A foto foi para a pasta Downloads (ou Arquivos).', 'The photo went to your Downloads (or Files).', 'La foto se ha guardado en la carpeta Descargas (o Archivos).')]); }, 'image/png');
  }
  // the one she took alone: small, for a while
  function showShot(c) { hideShot(); shot = c; $('selfieShot').appendChild(c); $('selfieShot').hidden = false; shotOff = setTimeout(waitShot, 9000); }
  function waitShot() { if (janelaAberta) shotOff = setTimeout(waitShot, 3000); else hideShot(); }
  function hideShot() { clearTimeout(shotOff); shot = null; $('selfieShot').hidden = true; $('selfieShot').innerHTML = ''; }
  $('selfieShot').addEventListener('click', function () { if (shot && !janelaAberta) openSelfie(shot); });
  $('btSelfie').addEventListener('click', function () { if (stage) stage.selfie(); });
  function partyTap() { if (stage) { stage.tap(); Som.tocar('brilho'); } }
  $('partyStage').addEventListener('click', partyTap);
  $('btPartyMove').addEventListener('click', partyTap);
  $('btBaladaVoltar').addEventListener('click', function () { Som.tocar('aba'); voltar(); });
  $('btGifBalada').addEventListener('click', function () { if (stage && stage.ready) gif(stage.time(), 4.1, 'baladinha'); });
  $('btBaladaDesfile').addEventListener('click', function () { backTo('estudio', function () { ir('desfile'); }); });

  // confete na tela inteira (canvas por cima, sem pegar toque)
  var confeteAtivo = 0;
  function pararConfete() { confeteAtivo++; var cv = $('festa'); if (cv.width) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); }
  function confete() {
    if (CALMO) return;
    var cv = $('festa'), c = cv.getContext('2d'), w = cv.width = window.innerWidth, h = cv.height = window.innerHeight, pecas = [], fim = performance.now() + 3800, id = ++confeteAtivo;
    var cores = ['#ff5fb4', '#ffd166', '#86ecc8', '#cfa8ff', '#7ee8ff', '#fff'];
    for (var i = 0; i < 150; i++) pecas.push({ x: Math.random() * w, y: -20 - Math.random() * h * 0.6, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3.5, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, t: 5 + Math.random() * 7, cor: cores[i % cores.length], estrela: i % 7 === 0 });
    function quadro(agora) {
      if (id !== confeteAtivo) return;
      c.clearRect(0, 0, w, h);
      pecas.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx += Math.sin(agora / 300 + p.t) * 0.02;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.cor;
        if (p.estrela) { c.font = (p.t * 2.4) + 'px sans-serif'; c.fillText('✨', 0, 0); } else c.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2);
        c.restore();
      });
      if (agora < fim) requestAnimationFrame(quadro); else c.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(quadro);
  }

  // ---------- teclado e controle da TV: setas andam entre os botões ----------
  function focaveis() {
    var raiz = janelaAberta ? $('janela') : $(atual); if (!raiz) return [];
    return Array.prototype.filter.call(raiz.querySelectorAll('button, a[href], input[type=range], input[type=text]'), function (b) { return b.offsetParent !== null && !b.disabled; });
  }
  function focarPrimeiro() {
    if (!TV) return;
    var alvo = atual === 'entrada' ? $('btEntrar') : atual === 'menu' ? $('btLivre') : focaveis()[0];
    if (alvo) try { alvo.focus(); } catch (e) { /* ok */ }
  }
  function moverFoco(dx, dy) {
    var l = focaveis(); if (!l.length) return;
    var at = document.activeElement;
    if (l.indexOf(at) < 0) { l[0].focus(); return; }
    var a = at.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, melhor = null, nota = Infinity;
    l.forEach(function (b) {
      if (b === at) return;
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay;
      var principal = dx ? x * dx : y * dy, lado = dx ? Math.abs(y) : b.type === 'range' && r.left <= ax && r.right >= ax ? 0 : Math.abs(x);
      if (principal <= 2) return;
      var v = principal + lado * 2.2; if (v < nota) { nota = v; melhor = b; }
    });
    if (melhor) { melhor.focus(); if (melhor.scrollIntoView) melhor.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  document.addEventListener('keydown', function (e) {
    var k = e.key || '', c = e.keyCode || 0;
    if (atual === 'entrada' && (k === 'Enter' || k === ' ' || c === 13)) { e.preventDefault(); entrar(); return; }
    var bar = document.activeElement, step = bar && bar.type === 'range' ? (k === 'ArrowLeft' || c === 37 ? -1 : k === 'ArrowRight' || c === 39 ? 1 : 0) : 0;
    if (step) { e.preventDefault(); bar.value = +bar.value + step; ['input', 'change'].forEach(function (n) { bar.dispatchEvent(new Event(n, { bubbles: true })); }); return; }
    if (bar && bar.type === 'text' && (k === 'ArrowLeft' || k === 'ArrowRight' || c === 37 || c === 39)) return;   // in a field of text, left and right walk in the text
    if (k === 'ArrowLeft' || c === 37) { e.preventDefault(); moverFoco(-1, 0); }
    else if (k === 'ArrowRight' || c === 39) { e.preventDefault(); moverFoco(1, 0); }
    else if (k === 'ArrowUp' || c === 38) { e.preventDefault(); moverFoco(0, -1); }
    else if (k === 'ArrowDown' || c === 40) { e.preventDefault(); moverFoco(0, 1); }
    else if (k === 'Escape' || k === 'GoBack' || k === 'BrowserBack' || c === 27 || c === 461 || c === 10009) {
      if (janelaAberta) { e.preventDefault(); fecharPeloBotao(); } else if (pilha.length) { e.preventDefault(); voltar(); }
    }
  });

  // a música toca o tempo todo; só silencia quando o app fica escondido (outra aba, tela apagada)
  document.addEventListener('visibilitychange', function () { Som.dormir(document.hidden); });

  // ---------- guardar no celular: instalar (com ícone) ----------
  // (o botão de baixar um arquivo .html saiu na 0.21.0, dono, 14/Nov/2026: confundia com instalar e não criava ícone)
  /* 📲 Instalar (dono, 14/Nov/2026: "não instalou um ícone no celular e agora eu não acho ele"): o botão fica sempre à vista
     no navegador. Com a janela de instalar do Chrome, o toque instala na hora; sem ela (já instalado, iPhone, Samsung,
     link de outro app), abre o passo a passo comum do Bolinho (../instalar.js), que ensina a achar o ícone na lista de apps.
     Aberta pelo ícone (janela de app), o botão some. */
  var pedidoInstalar = null;
  var JANELA_APP = !!(window.matchMedia && (matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement))) || navigator.standalone === true;
  function rotuloInstalar(ja) {
    $('btInstalar').setAttribute('data-t', ja ? '✓ Já instalado: onde está o ícone?|✓ Already installed: where is the icon?|✓ Ya instalada: ¿dónde está el icono?' : '📲 Instalar no celular (com ícone)|📲 Install on the phone (with icon)|📲 Instalar en el móvil (con icono)');
    $('btInstalar').textContent = t.apply(null, $('btInstalar').getAttribute('data-t').split('|'));
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; rotuloInstalar(false); });
  window.addEventListener('appinstalled', function () { pedidoInstalar = null; rotuloInstalar(true); });
  // o Chrome do Android diz se a Purpurina já está instalada aqui (related_applications no manifest)
  if (navigator.getInstalledRelatedApps) {
    try { navigator.getInstalledRelatedApps().then(function (a) { if (a && a.length && !pedidoInstalar) rotuloInstalar(true); }).catch(function () {}); } catch (e) { /* sem a pergunta */ }
  }
  function passoAPasso() {
    var abre = function () { var b = document.querySelector('.bc-inst .bc-btn'); if (b) b.click(); };
    if (document.querySelector('.bc-inst')) return abre();
    var s = document.createElement('script');
    s.src = '../instalar.js';
    s.setAttribute('data-nome', 'Purpurina'); s.setAttribute('data-icone', 'icone-192.png');
    s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
    s.onload = function () { var bar = document.querySelector('.bc-inst'); if (bar) bar.hidden = true; abre(); };
    document.body.appendChild(s);
  }
  $('btInstalar').hidden = JANELA_APP;
  $('btInstalar').addEventListener('click', function () {
    if (!pedidoInstalar) return passoAPasso();
    var p = pedidoInstalar; pedidoInstalar = null;   // a janela do navegador só pode ser usada uma vez
    p.prompt();
    p.userChoice.then(function (r) { if (r && r.outcome === 'accepted') rotuloInstalar(true); }).catch(function () {});
  });
  var EM_ARQUIVO = !!window.JOGO_EM_ARQUIVO || location.protocol === 'file:' || location.protocol === 'content:';
  if (EM_ARQUIVO) $('guardar').hidden = true;   // arquivo baixado nas versões antigas: sem instalar
  // no arquivo baixado não há TV nem YouTube/Spotify (precisam do site e da internet)
  if (EM_ARQUIVO) Array.prototype.forEach.call(document.querySelectorAll('[data-so-site]'), function (el) { el.hidden = true; });

  /* ---------- versão nova ----------
     Uma aba que ficou aberta continua com a versão antiga na memória. Ao abrir e ao voltar para o jogo (no máximo a cada
     5 min), confere o versoes.json no site; se a versão de lá for mais nova, mostra "✨ Versão nova! Toque para atualizar". */
  function maisNova(a, b) { var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }
  var ultimaConferida = 0;
  function conferirVersao() {
    // o aviso comum dos jogos (../atualizar.js) já cuida disso: um aviso só na tela
    if (window.SolverAtualizar || EM_ARQUIVO || !window.fetch || Date.now() - ultimaConferida < 5 * 60000) return;
    ultimaConferida = Date.now();
    fetch('versoes.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var nova = j && j.versoes && j.versoes[0] && j.versoes[0].versao;
      if (!nova || !maisNova(nova, APP_VERSION)) return;
      var b = $('btNovaVersao'); b.textContent = t('✨ Versão nova (v', '✨ New version (v', '✨ ¡Versión nueva (v') + nova + t(')! Toque para atualizar', ')! Tap to update', ')! Toca para actualizar'); b.hidden = false;
    }).catch(function () { /* sem internet: tenta da próxima vez */ });
  }
  $('btNovaVersao').addEventListener('click', function () {
    var b = $('btNovaVersao'); b.textContent = t('Atualizando…', 'Updating…', 'Actualizando…');
    // pede ao navegador para conferir os arquivos novos, mas recarrega de qualquer jeito em no máximo 1,5 s
    var feito = false, rec = function () { if (feito) return; feito = true; location.reload(); };
    setTimeout(rec, 1500);
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }).then(rec, rec);
    else rec();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) conferirVersao(); });
  setTimeout(conferirVersao, 3000);

  // ---------- começo ----------
  $('ver').textContent = 'v' + APP_VERSION;
  $('btSom').textContent = Som.ligado() ? '🔊' : '🔇';
  traduzir();
  openStage('openingStage', 'show', COVER);
  // trocaram o idioma na estante aberta noutra aba: os textos da tela trocam na hora
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function (c) {
    lingua = c; traduzir();
    if (atual === 'desafios') listaDesafios(); else if (atual === 'looks') listaLooks(); else if (atual === 'estudio') { drawTabs(); drawOptions(); drawTips(); } else if (atual === 'celular') PurpurinaPhoneScreen.relang();
  });
  if (TV) setTimeout(focarPrimeiro, 200);
  // o que o tv.js (TV, celular-controle e 🎵 Música) usa do app
  window.PurpurinaApp = {
    t: t, N: N, TV: TV && !EM_ARQUIVO, CALMO: CALMO, mostrar: mostrar, ir: ir, recado: recado, confete: confete,
    estado: function () { return Object.assign({}, look); }, telaAtual: function () { return atual; },
    // depois de conectar: volta para o estúdio se veio de lá; senão abre o brincar livre
    irEstudio: function () { if (atual === 'estudio') return; if (pilha[pilha.length - 1] === 'estudio') voltar(); else begin(null); }
  };
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* sem modo offline */ });
})();

/* Botão "📲 Instalar" do Bolinho de Chuva: o cartão abre o jogo com ?instalar=1 e só então carrega a barra
   "Instalar o aplicativo" (instalar.js, na raiz do repositório kids). Quem só quer jogar não baixa nada a mais. */
(function () {
  if (!/[?&]instalar\b/.test(location.search) || location.protocol === 'file:') return;
  var s = document.createElement('script');
  s.src = '../instalar.js';
  s.setAttribute('data-nome', 'Purpurina'); s.setAttribute('data-icone', 'icone-192.png');
  s.setAttribute('data-so-com', 'instalar'); s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
  document.body.appendChild(s);
})();
