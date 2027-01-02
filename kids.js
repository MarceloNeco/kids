/* Controle remoto da TV — estante do Bolinho de Chuva (solverone.com.br/kids).
   Numa TV de verdade (com nome de TV no navegador, ou sem toque e que não é computador) e no computador, as setas passam o foco entre os botões "Jogar"
   dos cartões, OK (Enter) abre; só na TV o jogo abre já no "papel de TV" (?tv=auto, que o cartão guarda em data-tv).
   No celular e no tablet (ex.: Amazon Fire), nada disso atrapalha: abre no jeito normal, por toque.
   ?debug mostra na tela cada tecla recebida (para diagnosticar numa TV de verdade). */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card .c-jogar'));
  if (!cards.length) return;
  var toque = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  var tv = /AFT|SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|Android TV|GoogleTV|CrKey|HbbTV|AppleTV|Roku|Viera|Philips|Hisense|VIDAA/i.test(navigator.userAgent || '');
  // A real TV has a TV name in its browser, or has no touch and is not a computer (docs/specs/tv-de-verdade.md). Only there the games open as a TV.
  var computer = /Windows NT|Macintosh|X11|CrOS/i.test(navigator.userAgent || '');
  var real = tv || (!toque && !computer);
  if (real) document.documentElement.classList.add('real-tv');   // radio.js puts the lyrics button out of the way of the games
  // on a real TV the page is big (the base letter follows the screen) and the arrows walk the news window (tv-keys.js, docs/specs/tv-tela-grande.md)
  var K = window.BolinhoTvKeys;
  if (real && K) { K.big(); K.start({ playing: function () { return true; }, first: function (w) { return w && w.querySelector('.nov .ok, .let-play, .bib-lista button'); },
    // the windows whose buttons the arrows walk: the news, the lyrics screen (pause, next, shuffle, repeat) and Bolinho FM; the clip has its own keys
    window: function () { var b = document.body.classList; return document.querySelector('.nov:not([hidden])') || (b.contains('clipe-aberto') ? null : document.querySelector('.let:not([hidden])') || (b.contains('bib-aberta') ? document.querySelector('.bib') : null)); } }); }
  if (real) cards.forEach(function (c) {
    var p = c.closest('.card').getAttribute('data-tv');
    if (p && c.href) c.href = c.href + (c.href.indexOf('?') < 0 ? p : p.replace('?', '&'));
  });

  var i = Math.max(0, cards.indexOf(document.activeElement)), ultimo = 0, ultimaTecla = '';
  var debug = /[?&]debug\b/.test(location.search), painel = null;
  if (debug) { painel = document.createElement('pre'); painel.id = 'debug'; painel.textContent = 'DIAGNÓSTICO: aperte as setas e OK no controle…\n'; document.body.appendChild(painel); }
  function log(e) { if (!painel) return; var ae = document.activeElement; painel.textContent += e.type + '  key=' + JSON.stringify(e.key) + '  code=' + JSON.stringify(e.code) + '  keyCode=' + e.keyCode + '  foco=' + (ae && (ae.id || ae.tagName)) + '\n'; var linhas = painel.textContent.split('\n'); if (linhas.length > 10) painel.textContent = linhas.slice(-10).join('\n'); }
  // depois do último cartão, o 📺 Clipe da rádio (radio.js monta o botão depois deste arquivo)
  function todos() {   // só os jogos à vista (filtro, tipo e arquivo fechado: catalogo.js) com o botão do arquivo no lugar dele, depois os tipos de jogo, e o 📺 da rádio no fim
    // the order is the one of the screen, from top to bottom: kinds, games, archive, clip, notice (docs/specs/estante-tipos-e-arquivo.md, RN-8; docs/specs/tv-tela-grande.md, RN-3)
    var seen = function (c) { return c.getClientRects().length > 0; }, b = document.querySelector('.radio .r-clipe');
    // on a real TV the arrows also reach Bolinho FM and the filters (docs/specs/tv-tela-grande.md, RN-8)
    var v = [].filter.call(document.querySelectorAll(real ? '#btBiblioteca, .tipos .t-bt, .filtros .f-bt' : '.tipos .t-bt'), seen);
    v = v.concat([].filter.call(document.querySelectorAll('.card .c-jogar, .arq-bt'), seen));
    if (b) v = v.concat([b]);
    v = v.concat([].slice.call(document.querySelectorAll('.bc-nova button')));   // the notice of a new version (shelf-update.js)
    return v;
  }
  // where an arrow leads: the nearest Play that way (without the piece, the next or the one before, as it was)
  function here(l) { var n = l.indexOf(document.activeElement); return n >= 0 ? n : Math.max(0, Math.min(i, l.length - 1)); }
  function walk(way) {
    var l = todos(); i = here(l);   // the list changes with the filters: the place is where the choice is, never past its end
    var n = K ? l.indexOf(K.from(l[i], way, l)) : -1;
    // nothing that way: right goes on to the next in reading order (the row below), left to the one before, as the shelf always did; up and down stay
    if (n < 0 && (!K || way === 'right' || way === 'left')) n = (i + (way === 'right' || way === 'down' ? 1 : -1) + l.length) % l.length;
    if (n >= 0) foco(n);
  }
  function foco(n, parado) { var l = todos(); i = (n + l.length) % l.length; try { l[i].focus({ preventScroll: !!parado }); } catch (e) { l[i].focus(); } cards.forEach(function (c) { c.closest('.card').classList.toggle('sel', c === l[i]); }); if (real && !parado) middle(l[i]); }
  // on a TV the chosen game goes to the middle: never under the radio (docs/specs/estante-tv-antiga.md, RN-4)
  // a kind and the button of the archive too: the browser alone leaves them under the fixed button of the top or under the radio (docs/specs/estante-tipos-e-arquivo.md, RN-12)
  function middle(el) { if (el.closest('.radio') || el.closest('.bc-nova')) return; (el.closest('.card') || el).scrollIntoView({ block: 'center' }); }

  // Só assume o controle (foco inicial, navegação por setas) numa TV de verdade. No celular/tablet,
  // deixa o toque normal — senão um cartão fica "sedado" com borda de foco sem ninguém ter mexido.
  if (!(tv || !toque)) return;
  document.body.tabIndex = -1;
  // a window open over the shelf (Bolinho FM, the clip, a notice) keeps the focus it has: the shelf never takes it back (30/Dec/2026: it took the search of Bolinho FM in the middle of a word)
  function aberta() { var c = document.body.classList; return c.contains('bc-modal') || c.contains('clipe-aberto') || c.contains('bib-aberta') || !!document.querySelector('.nov:not([hidden])'); }   // .nov: the news of the week (novidades.js)
  // the first game is where the choice begins (on a TV the buttons above the games come before it in the order)
  i = Math.max(0, todos().indexOf(document.querySelector('.grid > .card:not(.filtrado) .c-jogar')));
  foco(i, true); setTimeout(function () { if (!aberta() && document.activeElement !== todos()[i]) foco(i, true); }, 300);
  window.addEventListener('load', function () { if (!aberta()) foco(i, true); });
  var okAt = 0;   // when the OK that is down pressed: its repeats and its way up press nothing more (docs/specs/estante-tipos-e-arquivo.md, RN-11)
  var alheia = false;   // the key went down with a window open: it belongs to that window until it goes up (docs/specs/tecla-da-estante.md)
  function tecla(e) {
    log(e);
    if (e.type === 'keydown' && !e.repeat) alheia = false;
    if (aberta()) { if (e.type === 'keydown') alheia = true; return; }   // o telão do clipe cuida das teclas dele; no Bolinho FM, o teclado é da página (busca e botões)
    var k = e.key || '', c = e.keyCode || e.which || 0, agora = Date.now();
    // each arrow goes its own way: down in the column, right in the row (docs/specs/tv-tela-grande.md, RN-3)
    var dir = (k === 'ArrowRight' || k === 'Right' || c === 39) ? 'right' : (k === 'ArrowDown' || k === 'Down' || c === 40) ? 'down' : (k === 'ArrowLeft' || k === 'Left' || c === 37) ? 'left' : (k === 'ArrowUp' || k === 'Up' || c === 38) ? 'up' : '';
    var ok = k === 'Enter' || k === 'OK' || k === ' ' || c === 13 || c === 32;
    if (!dir && !ok) return;
    var ae = document.activeElement;
    if (ok && ae && ae.className && String(ae.className).indexOf('bc-') === 0) { if (e.type === 'keydown') alheia = true; return; } // OK no botão de instalar: é dele
    if (alheia) { e.preventDefault(); return; }
    if (ok) {
      // one press of OK, one action, however long it is held. A key that only goes up (some TVs) still presses; a key down that never
      // goes up (others) does not lock the next press: a new key down after 350 ms, or any event after 700 ms of silence, is a new press.
      var age = agora - okAt, same;
      if (e.type === 'keyup') { same = okAt > 0; okAt = 0; }
      else if (e.type === 'keydown' && !e.repeat) same = okAt > 0 && age <= 350;
      else same = okAt > 0 && age < 700;
      if (e.type !== 'keyup') okAt = agora;
      if (same) { e.preventDefault(); return; }
    }
    var assinatura = (dir || 'ok');
    if (agora - ultimo < 350 && ultimaTecla === assinatura) { e.preventDefault(); return; }
    ultimo = agora; ultimaTecla = assinatura;
    e.preventDefault();
    if (dir) walk(dir); else { var lista = todos(), alvo = lista[i = here(lista)]; if (!alvo) return; if (alvo.href && alvo.href.indexOf('#') < 0) location.href = alvo.href; else alvo.click(); }
  }
  ['keydown', 'keypress', 'keyup'].forEach(function (t) { window.addEventListener(t, tecla, true); });
  cards.forEach(function (c) { c.addEventListener('focus', function () { i = Math.max(0, todos().indexOf(c)); }); c.addEventListener('mouseenter', function () { i = Math.max(0, todos().indexOf(c)); }); });
  var dica = document.getElementById('dicaCursor');
  document.addEventListener('cursorStateChange', function (e) { if (dica) dica.style.display = (e.detail && e.detail.visibility) ? 'block' : 'none'; }, false);
})();
