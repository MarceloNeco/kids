/* 🎤 The lyrics screen of the sung songs (owner, 25/Dec/2026; spec docs/specs/letra-cantadas.md). Opens from the bar of Bolinho FM and
   from the button over the radio of the first page.
   - The words and their times are in letras.js (window.BolinhoLetras), found by the id of the song in the catalog, never by the address of
     the file: without internet the address is a blob:.
   - Whoever opens it owns the sound and the queue (biblioteca.js or radio.js); this file only draws and asks. BolinhoLetra.criar(api) gives { tem(id), aberta(), abrir(),
     fechar(), atualizar() }; api = { pai, som(), agora(), tocar(), andar(n), misturar(on), misturado(), clipe(),
     estado (history entry of the page behind), aoAbrir(open) }.
   - Only draws again when the line, the word or the second changes (light on the old Fire tablet). */
(function () {
  'use strict';
  var d = document, ALL = window.BolinhoLetras || {};
  // the colour of each painting (purpurina-nova/fundos/): the card, and the whole screen while the picture does not arrive
  var TINT = { palco: '#43208a', praia: '#0b5872', castelo: '#5a2a55', neve: '#2b3f85', festa: '#73305f', passarela: '#4d3a86', jardim: '#1f5a43', camarim: '#66305c' };
  var LEAD = 0.15;    // seconds: the eye needs the word a little before the ear
  var REST = 3;       // a longer stretch than this with no singing shows the note
  var HOLD = 4000;    // ms: the lyrics wait this long after a finger scrolled them
  function T(pt, en, es) { return window.BolinhoIdioma ? BolinhoIdioma.t(pt, en, es) : pt; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function fill(p) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function line(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  var MIC = fill('M12 2a3.5 3.5 0 0 0-3.5 3.5v6a3.5 3.5 0 0 0 7 0v-6A3.5 3.5 0 0 0 12 2zM5 11h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V22h-2v-4.1A7 7 0 0 1 5 11z'), PLAY = fill('M8 5v14l11-7z'), PAUSE = fill('M6 5h4v14H6zM14 5h4v14h-4z'), PREV = fill('M6 6h2v12H6zM9.5 12L18 18V6z'), NEXT = fill('M16 6h2v12h-2zM6 18l8.5-6L6 6z'),
    DOWN = line('M5 9l7 7 7-7'), SHUFFLE = line('M3 7h3.5l9 10H21M18 14l3 3-3 3M3 17h3.5l2.4-2.7M12.9 9.8L15.5 7H21M18 4l3 3-3 3'), REPEAT = line('M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M17 3l3 3-3 3M20 13v1.5A3.5 3.5 0 0 1 16.5 18H4M7 21l-3-3 3-3'),
    LINES = line('M5.5 4.5h13A2.5 2.5 0 0 1 21 7v10a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17V7a2.5 2.5 0 0 1 2.5-2.5zM7 11h4M14.5 11H17M7 15.2h2M12.5 15.2H17'), GROW = line('M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7'), SHRINK = line('M20 10h-6V4M4 14h6v6M14 10l6-6M10 14l-6 6'), TV = line('M4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5zM8 21h8M10.5 8.5v5l4-2.5z');

  var css = "@font-face{font-family:'Fredoka';src:url('/kids/fontes/fredoka.woff2') format('woff2');font-weight:300 700;font-display:swap}" +
    // five rows on a phone held upright: top, the line being sung over the painting, name, time and buttons, lyrics card
    '.let{position:fixed;top:0;left:0;right:0;bottom:0;z-index:6;box-sizing:border-box;overflow:hidden;background:var(--cor);color:#fff;display:grid;grid-template-columns:100%;grid-template-rows:auto minmax(0,1fr) auto auto auto minmax(10.5rem,43%);' +
    'padding:env(safe-area-inset-top,0px) 1.25rem calc(env(safe-area-inset-bottom,0px) + 1rem)}' +
    'body>.let{z-index:30}.let[hidden]{display:none}.bib.com-letra{overflow:hidden}' +   // the page behind stays still
   
    '.let button{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.let button:focus-visible,.let-barra:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    '.let-fundo{position:absolute;top:0;left:0;right:0;bottom:0;z-index:-1;overflow:hidden}' +
    '.let-fundo img{position:absolute;left:0;top:0;width:100%;height:68%;object-fit:cover;object-position:50% 30%;opacity:0;transition:opacity .6s}.let-fundo img.pronta{opacity:1}' +
    '.let-fundo::after{content:"";position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(11,10,31,.62),rgba(11,10,31,.5) 30%,rgba(11,10,31,.86) 56%,#0b0a1f 68%)}' +
    '.let-topo{display:flex;align-items:center;justify-content:space-between;height:60px;margin:0 -.6rem}' +
    '.let-topo button,.let-cab button{flex:none;min-width:48px;height:48px;border-radius:999px;display:flex;align-items:center;justify-content:center}' +
    '.let-topo svg,.let-cab svg{width:26px;height:26px;flex:none}' +
    '.let .let-clipe{padding:0 1.1rem 0 .9rem;background:rgba(11,10,31,.55);font-weight:700;font-size:.95rem}.let-clipe svg{width:22px;height:22px;margin-right:.5rem}' +
    ".let-verso{align-self:end;margin:0;font-family:'Fredoka',system-ui,sans-serif;font-weight:600;font-size:1.9rem;line-height:1.2;text-shadow:0 2px 12px rgba(0,0,0,.55);overflow-wrap:break-word}" +
    '.let i{font-style:normal;transition:color .18s}.let i.ja{color:#d2ff5c}' +
    // the translation of an English line: small, never under 14 px
    '.let small,.let-legenda small{display:block;margin-top:.12em;font-size:.62em;font-size:max(.62em,.9rem);font-weight:500;line-height:1.25;color:rgba(255,255,255,.78)}.let-corpo .foi small{color:inherit}.let-verso small{font-size:.55em;font-size:max(.55em,.9rem)}' +
    '.let-verso .nota{display:inline-block;color:#d2ff5c;animation:let-nota 1.6s ease-in-out infinite}.let-verso .nota+.nota{margin-left:.7rem;animation-delay:.25s}.let-verso .nota+.nota+.nota{animation-delay:.5s}' +
    '@keyframes let-nota{50%{transform:translateY(-.35rem);opacity:.55}}.let.parada .nota{animation-play-state:paused}' +
    '.let-nome{margin:1rem 0 0;min-width:0;line-height:1.3}.let-nome b{display:block;font-size:1.25rem;font-weight:800}.let-nome span{display:block;font-size:.95rem;color:#cfc9ea}' +
    // the bar: a wide touch area with a thin line
    '.let-linha{min-width:0}.let-barra{display:block;width:100%;height:44px;margin:0;padding:0;background:transparent;-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:none}' +
    '.let-barra::-webkit-slider-runnable-track{height:5px;border-radius:3px;background:linear-gradient(90deg,#fff var(--p),rgba(255,255,255,.32) var(--p))}' +
    '.let-barra::-moz-range-track{height:5px;border-radius:3px;background:rgba(255,255,255,.32)}.let-barra::-moz-range-progress{height:5px;border-radius:3px;background:#fff}' +
    '.let-barra::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;margin-top:-6px;border-radius:50%;background:#fff;border:0}.let-barra::-moz-range-thumb{width:17px;height:17px;border-radius:50%;background:#fff;border:0}' +
    '.let-tempo{display:flex;justify-content:space-between;margin-top:-11px;font-size:.85rem;font-variant-numeric:tabular-nums;color:#cfc9ea}' +
    '.let-faz{display:flex;align-items:center;justify-content:space-between;margin:.2rem -.5rem .9rem}' +
    '.let-faz button{position:relative;flex:none;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center}.let-faz svg{width:28px;height:28px}.let-faz [data-let="ant"] svg,.let-faz [data-let="prox"] svg{width:38px;height:38px}' +
    '.let .let-play{width:72px;height:72px;background:#fff;color:#1a1446}.let .let-play svg{width:38px;height:38px}' +
    '.let-faz button[aria-pressed="true"]{color:#d2ff5c}.let-faz button[aria-pressed="true"]::after{content:"";position:absolute;bottom:3px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#d2ff5c}' +
    // the card
    '.let-quadro{min-width:0;min-height:0;display:flex;flex-direction:column;border-radius:20px;background:var(--cor);overflow:hidden}' +
    '.let-cab{flex:none;display:flex;align-items:center;justify-content:space-between;padding:.25rem .5rem 0 1.25rem}.let-cab h3{margin:0;font-size:1rem;font-weight:800;color:#fff}' +
    '.let-corpo{position:relative;flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 1.25rem 1rem;scrollbar-width:none}.let-corpo::-webkit-scrollbar{display:none}' +
    ".let .let-corpo button{display:block;width:100%;min-height:44px;padding:.42rem 0;text-align:left;font-family:'Fredoka',system-ui,sans-serif;font-weight:600;font-size:1.45rem;line-height:1.220;color:rgba(255,255,255,.66);overflow-wrap:break-word;transition:color .2s}" +
    '.let .let-corpo .foi{color:rgba(255,255,255,.5)}.let .let-corpo .vez{color:#fff}' +
    '.let-falta{margin:0;padding:.2rem 1.25rem;font-weight:700;color:#ffd1dd}.let-falta[hidden]{display:none}' +
    // big card: the lyrics take the place of the painting and stay above the buttons
    '.let.grande{grid-template-rows:auto auto minmax(0,1fr) auto auto}.let.grande .let-verso,.let.grande .let-clipe{display:none}.let.grande .let-nome{margin:0 0 .7rem;grid-row:2}.let.grande .let-quadro{grid-row:3}.let.grande .let-linha{grid-row:4}.let.grande .let-faz{grid-row:5;margin-bottom:0}.let.grande .let-corpo button{font-size:1.9rem;padding:.55rem 0}' +
    '@media (max-width:22rem),(max-height:39.99rem){.let-verso{font-size:1.45rem}.let-topo{height:50px}.let-nome{margin-top:.5rem}.let-nome b{font-size:1.1rem}.let-faz{margin-bottom:.5rem}.let .let-play{width:60px;height:60px}.let .let-corpo button{font-size:1.25rem}.let.grande .let-corpo button{font-size:1.5rem}}' +
    // lying down and on wide screens: the player on the left, the lyrics on the right
    '@media (orientation:landscape) and (min-width:35rem){.let,.let.grande{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:auto minmax(0,1fr) auto auto auto;grid-column-gap:1.5rem}' +
    '.let-quadro,.let.grande .let-quadro{grid-column:2;grid-row:1 / 6;margin-top:1rem}.let-fundo img{height:100%}.let-fundo::after{background:linear-gradient(180deg,rgba(11,10,31,.6),rgba(11,10,31,.5) 30%,rgba(11,10,31,.9))}' +
    '.let.grande{grid-template-columns:minmax(15.5rem,1fr) minmax(0,2fr)}.let.grande .let-nome{grid-row:3}.let.grande .let-linha{grid-row:4}.let.grande .let-faz{grid-row:5;margin-bottom:.5rem}}' +
    '@media (orientation:landscape) and (max-height:26rem){.let{padding-bottom:.4rem}.let-verso{font-size:1.25rem}.let-nome{margin-top:.3rem}.let-nome span{display:none}.let-faz,.let.grande .let-faz{margin-bottom:0}.let-faz button{width:46px;height:46px}.let .let-play{width:54px;height:54px}.let-quadro,.let.grande .let-quadro{margin-top:.5rem}}' +
    '@media (min-width:48rem) and (min-height:44rem){.let{padding-left:2.5rem;padding-right:2.5rem;padding-bottom:2rem}.let-verso{font-size:3rem}.let-nome b{font-size:1.7rem}.let-faz{width:100%;max-width:30rem;margin:.6rem auto 1.5rem}.let .let-corpo button{font-size:2rem}.let.grande .let-corpo button{font-size:2.6rem}}' +
    // the button on the big clip screen: a free place (over the name of the song; lying down, in the middle of the top), so nothing there moves
    '.let-no-clipe{position:absolute;left:50%;bottom:calc(max(.8rem,env(safe-area-inset-bottom)) + 3.4rem);-webkit-transform:translateX(-50%);transform:translateX(-50%);display:inline-flex;align-items:center;height:48px;padding:0 1.2rem 0 .9rem;border:2px solid #0b0a1f;border-radius:999px;background:#c6ff3d;color:#1a1446;font:800 1rem/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;cursor:pointer}' +
    '.let-no-clipe[hidden]{display:none}.let-no-clipe svg{width:22px;height:22px;margin-right:.4rem;fill:currentColor}.let-no-clipe:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '@media (orientation:landscape){.let-no-clipe{bottom:auto;top:max(.6rem,env(safe-area-inset-top))}}' +
    // the line being sung on the clip: a round switch beside the Lyrics button, like the others of the clip, and the line at the bottom, under the faces
    '.let-frase{position:absolute;left:50%;margin-left:4.4rem;bottom:calc(max(.8rem,env(safe-area-inset-bottom)) + 3.4rem);display:flex;align-items:center;justify-content:center;width:48px;height:48px;padding:0;border:2px solid rgba(255,255,255,.4);border-radius:50%;background:rgba(14,10,40,.62);color:#fff;cursor:pointer}.let-frase svg{width:24px;height:24px}.let-frase:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    '.let-frase[hidden],.let-legenda[hidden]{display:none}.let-frase[aria-pressed="true"]{border-color:#c6ff3d;color:#c6ff3d}' +
    ".let-legenda{position:absolute;left:50%;bottom:calc(max(.8rem,env(safe-area-inset-bottom)) + 3.4rem + 48px + .5rem);-webkit-transform:translateX(-50%);transform:translateX(-50%);box-sizing:border-box;width:-webkit-max-content;width:max-content;max-width:calc(100% - 1.2rem);padding:.35rem .9rem .45rem;border-radius:16px;background:rgba(14,10,40,.78);color:#fff;text-align:center;text-wrap:balance;font-family:'Fredoka',system-ui,sans-serif;font-weight:600;font-size:1.35rem;line-height:1.2;overflow-wrap:break-word;pointer-events:none}" +
    '.let-legenda i{font-style:normal;transition:color .18s}.let-legenda i.ja{color:#d2ff5c}.let-legenda.pausa{color:#d2ff5c}' +
    '@media (max-width:22rem){.let-legenda{font-size:1.15rem}}' +
    // lying down it takes the place of the name of the song, which comes back when nobody sings
    '@media (orientation:landscape){.let-frase{bottom:auto;top:max(.6rem,env(safe-area-inset-top))}.let-legenda{bottom:max(.5rem,env(safe-area-inset-bottom))}.let-legenda.pausa{display:none}.clp.com-frase .clp-letreiro{visibility:hidden}}' +
    '@media (min-width:48rem) and (min-height:44rem){.let-legenda{font-size:2.1rem;padding:.5rem 1.4rem .6rem}}' +
    '@media (prefers-reduced-motion:reduce){.let-legenda i{transition:none}.let-verso .nota{animation:none}.let i,.let .let-corpo button,.let-fundo img{transition:none}}';

  // ---------- where the song is (the lyrics screen and the line on the clip) ----------
  // the line being sung at second t, or -1 when nobody sings (a long stretch until the next line)
  function lineAt(data, t) {
    var L = data.lines, i = L.length - 1;
    while (i >= 0 && L[i][0] > t) i--;
    if (i < 0) return -1;
    var w = L[i][1], end = L[i][0] + (w ? w[w.length - 1] + 1.4 : 4), next = L[i + 1] ? L[i + 1][0] : Infinity;
    return t > end && next - end > REST ? -1 : i;
  }
  function wordsAt(data, i, t) { var w = data.lines[i][1], n = 0; if (!w) return 99; while (n < w.length && data.lines[i][0] + w[n] <= t) n++; return n; }
  // the words, each in its own <i> so that it can light up, and under them the translation of an English line, which never lights
  function verse(data, i) {
    var text = data.lines[i][2], x = data.tr && data.tr[text], small = x ? T(x[0], '', x[1]) : '';
    return text.split(' ').map(function (w) { return '<i>' + esc(w) + '</i>'; }).join(' ') + (small ? '<small lang="' + T('pt-BR', '', 'es-ES') + '">' + esc(small) + '</small>' : '');
  }
  function light(where, n) { var l = where ? where.querySelectorAll('i') : []; for (var k = 0; k < l.length; k++) l[k].classList.toggle('ja', k < n); }

  var style = null;
  function dress() { if (!style) { style = d.createElement('style'); style.textContent = css; d.head.appendChild(style); } }
  function criar(api) {
    dress();
    var el = d.createElement('div'); el.className = 'let'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    api.pai.appendChild(el);
    var song = null, data = null, big = false, frame = 0, drag = false, heldUntil = 0, inHistory = false, opener = null;
    var iLine = -2, nWords = -1, second = -1, lock = null, wantLock = false;
    function q(s) { return el.querySelector(s); }
    function quiet() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

    // ---------- the lyrics follow the song ----------
    function follow(now) {
      if (Date.now() < heldUntil) return;
      var c = q('.let-corpo'), v = c.querySelector('.vez') || c.children[nextLine()]; if (!v) return;
      var y = Math.max(0, v.offsetTop - (c.clientHeight - v.offsetHeight) * 0.4);
      if (now || quiet() || !c.scrollTo) c.scrollTop = y; else c.scrollTo({ top: y, behavior: 'smooth' });
    }
    function nextLine() { var L = data.lines, t = api.som().currentTime, i = 0; while (i < L.length - 1 && L[i][0] < t) i++; return i; }

    function draw(jump) {
      if (el.hidden || !data) return;
      var a = api.som(), t = (a.currentTime || 0) + LEAD, i = lineAt(data, t), n = i < 0 ? 0 : wordsAt(data, i, t), c = q('.let-corpo');
      if (i !== iLine) {
        iLine = i; nWords = -1;
        q('.let-verso').innerHTML = i < 0 ? '<span class="nota">♪</span><span class="nota">♪</span><span class="nota">♪</span>' : verse(data, i);
        for (var k = 0; k < c.children.length; k++) {
          var b = c.children[k], on = k === i;
          if (!on && b.classList.contains('vez')) light(b, 0);
          b.classList.toggle('vez', on); b.classList.toggle('foi', !on && data.lines[k][0] < t);
          if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        }
        follow(jump);
      }
      if (i >= 0 && n !== nWords) { nWords = n; light(q('.let-verso'), n); light(c.children[i], n); }
      if (!drag) time(a.currentTime || 0, a.duration);
    }
    function time(t, all) {
      if (!all || all === Infinity) all = 0;
      var b = q('.let-barra'), p = all ? t / all : 0;
      b.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      if (!drag) b.value = Math.round(p * 1000);
      if (Math.floor(t) === second && q('.let-fim').textContent === clock(all)) return;
      second = Math.floor(t);
      q('.let-foi').textContent = clock(t); q('.let-fim').textContent = clock(all);
      b.setAttribute('aria-valuetext', clock(t) + ' / ' + clock(all));
    }
    function loop() { frame = 0; draw(); if (!el.hidden && !api.som().paused) frame = requestAnimationFrame(loop); }
    function wake() { if (!frame && !el.hidden) frame = requestAnimationFrame(loop); }

    // the phone does not go dark while somebody sings along
    function stayOn(on) {
      wantLock = on;
      if (!on) { if (lock) { lock.release(); lock = null; } return; }
      if (lock || !navigator.wakeLock || d.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(function (l) {
        if (!wantLock || lock) return l.release();
        lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; });
      }).catch(function () { /* the device refused: the screen just goes dark as always */ });
    }

    // ---------- drawing ----------
    function build() {
      el.innerHTML = '<div class="let-fundo" aria-hidden="true"><img alt=""></div>' +
        '<div class="let-topo"><button type="button" data-let="fechar" aria-label="' + T('Fechar a letra', 'Close the lyrics', 'Cerrar la letra') + '">' + DOWN + '</button>' +
        (window.BolinhoClipe ? '<button type="button" class="let-clipe" data-let="clipe">' + TV + '<span>' + T('Ver clipe', 'Watch the clip', 'Ver el videoclip') + '</span></button>' : '') + '</div>' +
        '<p class="let-verso"></p>' +
        '<div class="let-nome" aria-live="polite"><b></b><span></span></div>' +
        '<div class="let-linha"><input type="range" class="let-barra" min="0" max="1000" value="0" aria-label="' + T('Ponto da música', 'Place in the song', 'Punto de la canción') + '"><div class="let-tempo" aria-hidden="true"><span class="let-foi"></span><span class="let-fim"></span></div></div>' +
        '<div class="let-faz"><button type="button" data-let="misturar" aria-label="' + T('Misturar as músicas', 'Shuffle the songs', 'Mezclar las canciones') + '">' + SHUFFLE + '</button>' +
        '<button type="button" data-let="ant" aria-label="' + T('Música anterior', 'Previous song', 'Canción anterior') + '">' + PREV + '</button>' +
        '<button type="button" class="let-play" data-let="toca"></button>' +
        '<button type="button" data-let="prox" aria-label="' + T('Próxima música', 'Next song', 'Siguiente canción') + '">' + NEXT + '</button>' +
        '<button type="button" data-let="repetir" aria-label="' + T('Repetir esta música', 'Repeat this song', 'Repetir esta canción') + '">' + REPEAT + '</button></div>' +
        '<div class="let-quadro"><div class="let-cab"><h3>' + T('Letra', 'Lyrics', 'Letra') + '</h3><button type="button" data-let="grande"></button></div><p class="let-falta" role="status" hidden></p><div class="let-corpo"></div></div>';
      song = null;
      // a finger or the wheel on the lyrics: they wait
      ['touchmove', 'wheel'].forEach(function (ev) { q('.let-corpo').addEventListener(ev, function () { heldUntil = Date.now() + HOLD; setTimeout(function () { if (!el.hidden && data) follow(); }, HOLD + 50); }, { passive: true }); });
      var bar = q('.let-barra');
      bar.addEventListener('input', function () { var all = api.som().duration || 0; drag = true; time(bar.value / 1000 * all, all); });
      bar.addEventListener('change', function () { var a = api.som(); drag = false; if (a.duration) go(bar.value / 1000 * a.duration); });
    }
    function go(t) { heldUntil = 0; api.som().currentTime = t; iLine = -2; draw(true); }
    function picture() {
      var img = q('.let-fundo img'), src = '/kids/purpurina-nova/fundos/' + data.scene + '.webp', mine = song;
      img.className = ''; img.onload = function () { img.className = 'pronta'; };
      // no internet: the copy a game keeps on the device; without it, only the colour
      img.onerror = function () {
        img.onerror = null;
        if (window.caches) caches.match(new URL(src, location.href).href).then(function (r) { return r && r.blob(); }).then(function (b) { if (b && song === mine) img.src = URL.createObjectURL(b); }).catch(function () {});
      };
      img.src = src;
    }
    // called by biblioteca.js whenever the song or its state changes
    function atualizar() {
      if (el.hidden) return;
      var g = api.agora(); if (!g || !ALL[g.id]) return fechar();
      if (g.id !== song) {
        song = g.id; data = ALL[song]; iLine = -2; second = -1; heldUntil = 0; drag = false;
        el.style.setProperty('--cor', TINT[data.scene]); el.setAttribute('aria-label', T('Letra de ', 'Lyrics of ', 'Letra de ') + g.t);
        q('.let-nome b').textContent = g.t; q('.let-nome span').textContent = g.quem;
        var c = q('.let-corpo'), lang = data.lang === 'en' ? 'en-US' : 'pt-BR'; c.lang = q('.let-verso').lang = lang;
        c.innerHTML = data.lines.map(function (l, i) { return '<button type="button" data-i="' + i + '">' + verse(data, i) + '</button>'; }).join('');
        picture(); draw(true);
      }
      var p = q('.let-play'), m = q('[data-let="misturar"]'), r = q('[data-let="repetir"]'), z = q('[data-let="grande"]'), f = q('.let-falta');
      p.innerHTML = g.toca ? PAUSE : PLAY; p.setAttribute('aria-label', g.toca ? T('Pausar', 'Pause', 'Pausar') : T('Tocar', 'Play', 'Reproducir'));
      m.setAttribute('aria-pressed', String(!!api.misturado())); r.setAttribute('aria-pressed', String(api.som().loop));
      z.innerHTML = big ? SHRINK : GROW; z.setAttribute('aria-label', big ? T('Diminuir a letra', 'Smaller lyrics', 'Letra más pequeña') : T('Letra na tela toda', 'Lyrics on the whole screen', 'Letra en toda la pantalla'));
      el.classList.toggle('grande', big); el.classList.toggle('parada', !g.toca);
      f.hidden = !g.falta; f.textContent = g.falta ? T('Esta música precisa de internet.', 'This song needs the internet.', 'Esta canción necesita internet.') : '';
      stayOn(g.toca); wake();
    }
    function abrir() {
      var g = api.agora(); if (!el.hidden || !g || !ALL[g.id]) return;
      big = false; opener = d.activeElement; build(); el.hidden = false; api.pai.classList.add('com-letra'); if (api.aoAbrir) api.aoAbrir(true); atualizar();
      q('[data-let="fechar"]').focus();
      try { history.pushState(api.estado || { bolinhoLetra: 1 }, ''); inHistory = true; } catch (e) { inHistory = false; }
    }
    function fechar(byHistory) {
      if (el.hidden) return;
      el.hidden = true; api.pai.classList.remove('com-letra'); if (api.aoAbrir) api.aoAbrir(false); stayOn(false); data = null; song = null;
      if (inHistory && !byHistory) history.back();
      inHistory = false;
      if (opener && opener.focus) opener.focus();
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var i = b.getAttribute('data-i'), what = b.getAttribute('data-let'), a = api.som();
      if (i !== null) { go(data.lines[+i][0]); if (a.paused) api.tocar(); return; }
      if (what === 'fechar') fechar();
      else if (what === 'clipe') api.clipe();
      else if (what === 'toca') api.tocar();
      else if (what === 'ant') api.andar(-1);
      else if (what === 'prox') api.andar(1);
      else if (what === 'misturar') { api.misturar(!api.misturado()); atualizar(); }
      else if (what === 'repetir') { a.loop = !a.loop; atualizar(); }
      else if (what === 'grande') { big = !big; atualizar(); heldUntil = 0; follow(true); }
    });
    ['seeked', 'loadedmetadata', 'durationchange'].forEach(function (ev) { api.som().addEventListener(ev, function () { draw(); }); });
    window.addEventListener('resize', function () { if (!el.hidden && data) follow(true); });
    d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible' && wantLock) stayOn(true); });
    return { tem: function (id) { return !!ALL[id]; }, aberta: function () { return !el.hidden; }, abrir: abrir, fechar: fechar, atualizar: atualizar,
      idioma: function () { if (!el.hidden) { build(); atualizar(); } } };
  }
  // ---------- on the big clip screen: the Lyrics button (spec RN-16 to RN-18) and the line being sung (RN-20 to RN-22) ----------
  // o: { audio, musica() for the name on the clip, id() of the song on now, letra() opens the lyrics }
  // clipe.js stays as it is: it belongs to the claw game too, and a change there makes every game download again
  var onTV = /[?&]tv=/.test(location.search) || /AFT|SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|Android TV|GoogleTV|CrKey|HbbTV|AppleTV|Roku|Viera|Philips|Hisense|VIDAA/i.test(navigator.userAgent || '');
  var bClip = null, onClip = null, watch = 0, okDown = false;
  var bLine = null, legend = null, lineOn = false, lineFrame = 0, shown = '', lit = -1, KEY = 'bolinho:clipe-frase';
  function clip(o) {
    if (BolinhoClipe.aberto()) return;
    BolinhoClipe.abrir({ cenas: 'radio', audio: o.audio, musica: o.musica });
    var box = d.querySelector('.clp'); if (onTV || !box) return;
    if (!bClip) {
      dress();
      bClip = d.createElement('button'); bClip.type = 'button'; bClip.className = 'let-no-clipe'; box.appendChild(bClip);
      bClip.addEventListener('click', leaveClip);
      legend = d.createElement('p'); legend.className = 'let-legenda'; legend.hidden = true; legend.style.margin = 0; box.appendChild(legend);
      bLine = d.createElement('button'); bLine.type = 'button'; bLine.className = 'let-frase'; bLine.innerHTML = LINES;
      box.appendChild(bLine);
      try { lineOn = localStorage.getItem(KEY) === '1'; } catch (e) { /* no storage: off */ }
      bLine.addEventListener('click', function () { lineOn = !lineOn; try { localStorage.setItem(KEY, lineOn ? '1' : '0'); } catch (e) { /* only for now */ } clipSong(); });
      ['keydown', 'keyup'].forEach(function (ev) { window.addEventListener(ev, clipKeys, true); });
    }
    bLine.setAttribute('aria-label', T('Mostrar a letra no clipe', 'Show the lyrics on the clip', 'Mostrar la letra en el videoclip')); shown = '';
    bClip.innerHTML = MIC + '<span>' + T('Letra', 'Lyrics', 'Letra') + '</span>';
    onClip = o; okDown = false; clearInterval(watch); watch = setInterval(clipSong, 300); clipSong();
  }
  function clipSong() {
    if (!BolinhoClipe.aberto()) { clearInterval(watch); onClip = null; bClip.hidden = true; clipLine(); return; }
    var no = !ALL[onClip.id()];
    if (no && (d.activeElement === bClip || d.activeElement === bLine)) d.querySelector('.clp-x').focus();
    bClip.hidden = bLine.hidden = no; bLine.setAttribute('aria-pressed', String(lineOn));
    if (!lineFrame) clipLine();
  }
  // the line being sung, over the clip; draws at every frame only while it is on and the song plays
  function clipLine() {
    lineFrame = 0;
    var id = onClip && lineOn && BolinhoClipe.aberto() ? onClip.id() : null, data = ALL[id], i = -1, t = data ? onClip.audio.currentTime + LEAD : 0;
    if (data) i = lineAt(data, t);
    var key = data ? id + ' ' + i + ' ' + T('pt', 'en', 'es') : '';
    if (key !== shown || !data) {
      shown = key; lit = -1; legend.hidden = !data; legend.classList.toggle('pausa', i < 0); d.querySelector('.clp').classList.toggle('com-frase', i >= 0);
      if (data) { legend.lang = data.lang === 'en' ? 'en-US' : 'pt-BR'; legend.innerHTML = i < 0 ? '♪' : verse(data, i); }
    }
    if (!data) return;
    var n = i < 0 ? 0 : wordsAt(data, i, t); if (n !== lit) { lit = n; light(legend, n); }
    if (!onClip.audio.paused) lineFrame = requestAnimationFrame(clipLine);
  }
  function leaveClip() {
    var open = onClip && onClip.letra; if (!open) return;
    // the clip leaves the history first; only then the lyrics enter it
    if (history.state && history.state.bolinhoClipe) window.addEventListener('popstate', function gone() { window.removeEventListener('popstate', gone); setTimeout(open, 0); });
    else setTimeout(open, 0);
    BolinhoClipe.fechar(); clipSong();
  }
  // Tab and the arrows also stop at this button; everything else stays with clipe.js
  function clipKeys(e) {
    if (!onClip || bClip.hidden || !BolinhoClipe.aberto()) return;
    // OK works when the key goes up: with the clip already closed, that key would press a game of the page behind (kids.js)
    if ((e.key === 'Enter' || e.key === ' ') && d.activeElement === bClip) { e.preventDefault(); if (e.type === 'keyup' && okDown) leaveClip(); okDown = e.type === 'keydown'; return; }
    if (e.type === 'keyup') return;
    var step = e.key === 'Tab' ? (e.shiftKey ? -1 : 1) : /^Arrow(Right|Down)$/.test(e.key) ? 1 : /^Arrow(Left|Up)$/.test(e.key) ? -1 : 0; if (!step) return;
    e.preventDefault(); e.stopPropagation();
    var l = [bClip, bLine, d.querySelector('.clp-cheia'), d.querySelector('.clp-x')].filter(function (b) { return !b.hidden; }), i = l.indexOf(d.activeElement);
    l[i < 0 ? l.length - 1 : (i + step + l.length) % l.length].focus();
  }

  window.BolinhoLetra = { criar: criar, clip: clip };
})();
