/*
  Rádio do Bolinho: 10 músicas de rock alegre gravadas (Kevin MacLeod, CC BY 4.0, e HoliznaCC0, domínio público; pasta musicas/) e
  as 10 cantadas da Purpurina Nova Era (dono, 24/Dez/2026; pasta purpurina-nova/musicas/,
  créditos em CREDITOS.md) tocando uma depois da outra, num player fixo no pé da página.
  - Começa sozinha ao abrir a página. Celular e computador costumam bloquear som antes de a pessoa tocar na
    página: nesse caso começa no PRIMEIRO TOQUE EM QUALQUER LUGAR (menos no próprio player, que tem os botões dele).
  - Quem pausou não é surpreendido: a página lembra (bolinho:radio:pausado) e só volta a tocar sozinha depois que
    alguém tocar ▶ de novo. Com "economia de dados" ligada, não toca sozinha.
  - ⏯ pausa e continua; ⏮ ⏭ trocam; as bolinhas mostram as músicas e escolhem uma.
  - 📺 Clipe (19/Nov/2026) abre o telão do clipe.js: bichinhos dançando a música que está tocando (parada, começa a tocar).
  - A telinha dos DJs não fica mais aqui (dono, 20/Nov/2026: "é dentro da página do Bolinho FM"): mora no alto da
    biblioteca (biblioteca.js), que segue também o som desta rádio por window.BolinhoRadio = { audio, musica() }.
  - Tocar no nome da música abre o Bolinho FM (biblioteca.js), com todas as músicas (dono, 25/Dez/2026).
  - Cada música baixa só quando vai tocar (preload="none").
  - Ordem sorteada a cada vez que abre, com a favorita (Cool Rock) sempre por último (Trilha.embaralhar; regra do
    dono, 06/Nov/2026: com internet, todas as gravadas; a favorita, que é a de sem internet, nunca é a primeira).
  - Tela de bloqueio do celular (música, botões e a próxima guardada antes da hora): lock-screen.js.
  - Sem internet (ou se a música não abre): toca em laço a favorita da estante, guardada no aparelho pelo
    Trilha.offline (trilha.js, carregado antes deste arquivo). Com internet, ela é guardada na primeira música que toca.
*/
(function () {
  function T(pt, en, es) { return window.BolinhoIdioma ? BolinhoIdioma.t(pt, en, es) : pt; }
  // Rock alegre e leve, para criança: tom maior, pouca distorção (medido em cada faixa antes de entrar).
  var K = 'Kevin MacLeod', H = 'HoliznaCC0', B = 'Bolinho de Chuva', PN = 'purpurina-nova/';
  var MUSICAS = [
    { t: 'Classic', a: 'classic', au: H },
    { t: 'Chipper', a: 'chipper', au: K },
    { t: 'Americana', a: 'americana', au: H },
    { t: 'Cool Rock', a: 'cool-rock', au: K },
    { t: 'Hotrock', a: 'hotrock', au: K },
    { t: 'Jams', a: 'jams', au: H },
    { t: 'Gearhead', a: 'gearhead', au: K },
    { t: 'Feelin Good', a: 'feelin-good', au: K },
    { t: 'Delay Rock', a: 'delay-rock', au: K },
    { t: 'RetroFuture Clean', a: 'retrofuture-clean', au: K },
    // pop com voz, feitas para a Purpurina Nova Era (dono, 24/Dez/2026): os mesmos arquivos do jogo
    { t: 'Purpurina', a: 'brilha-mais-alto', au: B, p: PN },
    { t: 'Verão Que Não Acaba', a: 'verao-que-nao-acaba', au: B, p: PN },
    { t: 'Paper Crown', a: 'paper-crown', au: B, p: PN },
    { t: 'Noite de Estrelas', a: 'noite-de-estrelas', au: B, p: PN },
    { t: 'Confetti Sky', a: 'confetti-sky', au: B, p: PN },
    { t: 'Passarela de Neon', a: 'passarela-de-neon', au: B, p: PN },
    { t: 'Moonlight Rooftop Disco', a: 'moonlight-rooftop-disco', au: B, p: PN },
    { t: 'Sem Medo de Voar', a: 'sem-medo-de-voar', au: B, p: PN },
    { t: 'Electric Heartbeat', a: 'electric-heartbeat', au: B, p: PN },
    { t: 'Main Character', a: 'main-character', au: B, p: PN }
  ];
  if (window.Trilha && window.Trilha.embaralhar) MUSICAS = window.Trilha.embaralhar(MUSICAS, 'estante', endereco);
  function endereco(m) { return '/kids/' + (m.p || '') + 'musicas/' + m.a + '.mp3'; }
  var CHAVE_PAUSA = 'bolinho:radio:pausado';
  function pausouAntes() { try { return localStorage.getItem(CHAVE_PAUSA) === '1'; } catch (e) { return false; } }
  function lembrarPausa(sim) { try { if (sim) localStorage.setItem(CHAVE_PAUSA, '1'); else localStorage.removeItem(CHAVE_PAUSA); } catch (e) {} }

  var atual = 0;
  var falhas = 0;
  var audio = new Audio();
  audio.preload = 'none';
  audio.volume = 0.8;
  var OFF = window.Trilha && window.Trilha.offline, FAV = OFF && OFF.FAVORITAS.estante, naFavorita = false, guardou = false;
  var letra = null, fila = [], misturado = false;
  var trava = window.BolinhoLock.follow(audio, { song: musicaAtual, next: seguintes, step: passo,
    play: function () { lembrarPausa(false); if (!comecou) tocar(atual); else { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } },
    pause: function () { lembrarPausa(true); audio.pause(); } });

  var css = '' +
    'body{padding-bottom:10.5rem!important}' +
    '.radio{position:fixed;left:50%;bottom:.8rem;transform:translateX(-50%);z-index:15;width:calc(100% - 1.6rem);max-width:36rem;display:flex;align-items:center;gap:.6rem;padding:.55rem .8rem .55rem .55rem;border-radius:999px;background:rgba(26,20,70,.92);border:1px solid #3a2f73;box-shadow:0 10px 30px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#f3f0ff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.radio button{flex:none;border:0;cursor:pointer;color:inherit;background:transparent;border-radius:50%;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;font:inherit}' +
    '.radio button:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    '.radio svg{width:22px;height:22px;fill:currentColor}' +
    '.radio .r-play{width:52px;height:52px;background:#ff4fa3;background:linear-gradient(135deg,#ff4fa3,#ff9f1c);color:#1a1446;box-shadow:0 0 18px rgba(255,79,163,.45)}' +
    '.radio .r-play svg{width:26px;height:26px}' +
    '.r-disco{flex:none;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle,#ffd166 0 14%,#1a1446 15% 22%,#2a1f6b 23% 60%,#14103a 61%);border:2px solid #3a2f73;display:none}' +
    '.radio.tocando .r-disco{animation:r-gira 2.4s linear infinite}' +
    '@keyframes r-gira{to{transform:rotate(360deg)}}' +
    '.r-info{position:relative;flex:1;min-width:0;overflow:hidden}' +
    // o nome é o botão do Bolinho FM; a área de toque dele cobre o bloco todo, menos os créditos e as bolinhas
    '.radio .r-lista{display:flex;align-items:center;justify-content:flex-start;gap:.3rem;width:auto;max-width:100%;height:auto;min-height:24px;padding:0;border-radius:6px;text-align:left}' +
    '.radio .r-lista::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0}' +
    '.radio .r-lista svg{flex:none;width:16px;height:16px;color:#c6ff3d}' +
    '.r-autor a,.r-bolinhas{position:relative;z-index:1}' +
    '.r-titulo{display:block;min-width:0;font-weight:800;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:transform .25s ease-out,opacity .25s ease-out}' +
    '.r-titulo.troca{transform:translateX(-18px);opacity:0}' +
    '.r-autor{font-size:.78rem;color:#b3acd6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.r-autor a{color:#3ee8ff}' +
    '.r-bolinhas{display:none;flex-wrap:wrap;max-width:240px;margin-top:.1rem}' +
    '.r-bolinhas button{width:24px;height:24px;border-radius:6px}' +
    '.r-bolinhas i{display:block;width:12px;height:5px;border-radius:3px;background:#3a2f73}' +
    '.r-bolinhas button[aria-current] i{background:#c6ff3d;width:18px}' +
    /* as bolinhas só aparecem onde cabem com alvo de toque de 24 px; no celular, ⏮ ⏭ trocam */
    // no celular o nome aparece inteiro, em duas linhas (três no menor), e a setinha vai para a linha de baixo (dono, 25/Dez/2026: virava "…")
    '@media (max-width:35.99rem){.radio{gap:.3rem}.r-titulo{white-space:normal;font-size:.92rem;line-height:1.15;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}' +
    '.radio .r-lista svg{position:absolute;right:0;bottom:0}.r-autor{padding-right:18px}}' +
    '@media (max-width:24rem){.radio{gap:0;width:calc(100% - .8rem);padding-left:.35rem;padding-right:.45rem}.r-titulo{font-size:.82rem;-webkit-line-clamp:3}.r-info{margin-right:.3rem}}' +
    '@media (min-width:36rem){.r-disco{display:block}.r-bolinhas{display:flex}}' +
    // 📺 Clipe (dono, 19/Nov/2026): abre o telão com os bichinhos dançando a música que está tocando (clipe.js)
    '.radio .r-clipe{width:auto;min-width:44px;height:44px;border-radius:999px;padding:0 .9rem 0 .75rem;gap:.35rem;font-weight:800;font-size:.92rem;' +
    'background:linear-gradient(135deg,rgba(62,232,255,.24),rgba(198,255,61,.14));border:1.5px solid #3ee8ff;box-shadow:0 0 12px rgba(62,232,255,.28);white-space:nowrap}' +
    '.r-clipe .r-tv{width:22px;height:22px;flex:none}' +
    // até 48rem, o botão fica compacto (📺 em cima, o nome embaixo) para as bolinhas das músicas continuarem cabendo
    '@media (max-width:47.99rem){.radio .r-clipe{flex-direction:column;gap:1px;padding:0 .25rem;min-width:54px;max-width:62px;font-size:.62rem;line-height:1.05;white-space:normal;text-align:center}.r-clipe .r-tv{width:20px;height:20px}}' +
    '@media (min-width:48rem){.radio{max-width:42rem}}' +
    // the lyrics are always within reach, over the bar (owner, 25/Dec/2026; spec letra-cantadas.md, RN-13)
    '.r-letra{position:fixed;left:1.4rem;z-index:15;display:inline-flex;align-items:center;cursor:pointer;color:#f3f0ff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;height:44px;padding:0 1.1rem 0 .8rem;gap:.4rem;border-radius:999px;font-weight:800;font-size:.95rem;white-space:nowrap;background:#1a1446;border:1.5px solid #5a4db0;box-shadow:0 6px 18px rgba(0,0,0,.45)}' +
    '.r-letra[hidden]{display:none}.r-letra svg{width:22px;height:22px;fill:currentColor}.r-letra:focus-visible{outline:3px solid #ffd166;outline-offset:2px}@media (min-width:36rem){.r-letra{left:calc(50% - 16.9rem)}}@media (min-width:48rem){.r-letra{left:calc(50% - 19.9rem)}}' +
    // on a real TV (kids.js) with room for it: out of the column of the games, at the height of the radio; the TV has no touch to scroll what is below (docs/specs/estante-tv-antiga.md, RN-3)
    // (on a TV the letter grows with the screen, so its place is told from the right edge: docs/specs/tv-tela-grande.md, CA-13)
    '@media (min-width:70rem){html.real-tv .r-letra{bottom:1.6rem!important;left:auto;right:1.2rem}}' +
    '.r-letra.tem{background:#c6ff3d;border-color:#c6ff3d;color:#1a1446}.r-letra b{font-weight:800}' +
    '@media (prefers-reduced-motion:reduce){.radio.tocando .r-disco{animation:none}.r-titulo{transition:none}}';
  var estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.appendChild(estilo);

  var ICONE = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    ant: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zM9.5 12L18 18V6z"/></svg>',
    prox: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>'
  };

  var barra = document.createElement('div');
  barra.className = 'radio';
  barra.setAttribute('role', 'region');
  barra.setAttribute('aria-label', T('Rádio do Bolinho', 'Rainy Day Donuts radio', 'Radio de Buñuelos de Lluvia'));
  var bolinhas = '';
  for (var k = 0; k < MUSICAS.length; k++) bolinhas += '<button type="button" data-n="' + k + '" aria-label="' + (k + 1) + ': ' + MUSICAS[k].t + '"><i></i></button>';
  barra.innerHTML = '<div class="r-disco" aria-hidden="true"></div>' +
    '<button type="button" class="r-ant" aria-label="' + T('Música anterior', 'Previous song', 'Canción anterior') + '">' + ICONE.ant + '</button>' +
    '<button type="button" class="r-play" aria-label="' + T('Tocar', 'Play', 'Reproducir') + '">' + ICONE.play + '</button>' +
    '<button type="button" class="r-prox" aria-label="' + T('Próxima música', 'Next song', 'Siguiente canción') + '">' + ICONE.prox + '</button>' +
    '<div class="r-info"><button type="button" class="r-lista" title="' + T('Ver todas as músicas', 'See all songs', 'Ver todas las canciones') + '"><span class="r-titulo" aria-live="polite"></span>' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 15.5L12 10l5.5 5.5L19 14l-7-7-7 7z"/></svg></button>' +
    '<div class="r-autor"></div><div class="r-bolinhas">' + bolinhas + '</div></div>' +
    '<button type="button" class="r-clipe" aria-label="' + T('Clipe: os bichinhos dançam a música', 'Music video: the critters dance to the song', 'Videoclip: los bichitos bailan la canción') + '">' +
    '<svg class="r-tv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="13" rx="2.5"/><path d="M10 8.3v5.4l4.6-2.7z" fill="currentColor"/><path d="M8 21h8"/></svg><span><span class="pt">Clipe</span><span class="en">Music video</span><span class="es">Videoclip</span></span></button>';
  document.body.appendChild(barra);
  var bLetra = document.createElement('button');
  bLetra.type = 'button'; bLetra.className = 'r-letra'; bLetra.hidden = true;
  bLetra.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg><b></b>';
  document.body.appendChild(bLetra);
  function lugarDaLetra() { bLetra.style.bottom = Math.round(window.innerHeight - barra.getBoundingClientRect().top + 7) + 'px'; }   // the bar grows with long names
  window.addEventListener('resize', lugarDaLetra);
  if (window.ResizeObserver) new ResizeObserver(lugarDaLetra).observe(barra); else window.addEventListener('load', lugarDaLetra);   // large letters or a late font change the bar too

  var bPlay = barra.querySelector('.r-play');
  var titulo = barra.querySelector('.r-titulo');
  var autor = barra.querySelector('.r-autor');
  var listaBolinhas = barra.querySelectorAll('.r-bolinhas button');
  var comecou = false;

  function mostrar() {
    titulo.classList.add('troca');
    setTimeout(function () {
      titulo.textContent = comecou ? MUSICAS[atual].t : T('📻 Bolinho FM', '📻 Rainy Day FM', '📻 Buñuelos FM');
      titulo.classList.remove('troca'); lugarDaLetra();
    }, 120);
    var m = MUSICAS[atual];
    autor.innerHTML = (comecou ? (atual + 1) + '/' + MUSICAS.length + ' · ' + m.au + ' · ' + (m.au === H ? 'CC0' : m.au === K ? 'CC BY 4.0' : T('música nossa', 'our own song', 'canción nuestra')) : '<span class="pt">Tocar</span><span class="en">Play</span><span class="es">Reproducir</span>') + ' · <a href="https://github.com/MarceloNeco/kids/blob/main/CREDITOS.md" target="_blank" rel="noopener"><span class="pt">créditos</span><span class="en">credits</span><span class="es">créditos</span></a>';
    botaoLetra();
    for (var i = 0; i < listaBolinhas.length; i++) {
      if (i === atual) listaBolinhas[i].setAttribute('aria-current', 'true'); else listaBolinhas[i].removeAttribute('aria-current');
    }
    trava.show();
  }

  function botaoPlay() {
    var tocando = !audio.paused;
    bPlay.innerHTML = tocando ? ICONE.pausa : ICONE.play;
    bPlay.setAttribute('aria-label', tocando ? T('Pausar', 'Pause', 'Pausar') : T('Tocar', 'Play', 'Reproducir'));
    barra.classList.toggle('tocando', tocando);
    if (letra) letra.atualizar();
  }

  // ---------- the lyrics (letra.js) with the sound of this radio ----------
  function cantada(m) { return !!(window.BolinhoLetras && window.BolinhoLetras[m.a]); }
  function botaoLetra() {
    var sim = comecou && cantada(MUSICAS[atual]);
    bLetra.hidden = !window.BolinhoLetra; bLetra.classList.toggle('tem', sim);
    bLetra.querySelector('b').textContent = sim ? T('Letra', 'Lyrics', 'Letra') : T('Músicas com letra', 'Songs with lyrics', 'Canciones con letra');
    if (letra) letra.atualizar();
  }
  // with the lyrics open, the radio walks only through the sung songs
  function andarCantadas(n) { var i = 0; while (i < fila.length && fila[i] !== MUSICAS[atual].a) i++; irPara(fila[(i + n + fila.length) % fila.length]); }
  function passo(n) { if (letra && letra.aberta()) andarCantadas(n); else tocar(atual + n); }
  // what comes next, for the lock screen (lock-screen.js): the sung songs with the lyrics open, or the whole radio
  function seguintes() {
    var so = letra && letra.aberta() ? fila : MUSICAS.map(function (m) { return m.a; }), i = so.indexOf(MUSICAS[atual].a);
    return so.slice(i + 1).concat(so.slice(0, Math.max(i, 0))).map(function (a) {
      return { urls: [endereco(MUSICAS.filter(function (m) { return m.a === a; })[0])], go: function () { irPara(a); } };
    });
  }
  function irPara(a) { for (var i = 0; i < MUSICAS.length; i++) if (MUSICAS[i].a === a) return tocar(i); }
  function misturar(sim) {
    misturado = sim; fila = MUSICAS.filter(cantada).map(function (m) { return m.a; });
    if (!sim) return;
    for (var i = fila.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = fila[i]; fila[i] = fila[j]; fila[j] = x; }
  }
  function abrirLetra() {
    if (!letra) letra = window.BolinhoLetra.criar({
      pai: document.body, estado: { bolinhoLetra: 1 }, som: function () { return audio; }, tocar: function () { bPlay.click(); },
      andar: function (n) { lembrarPausa(false); andarCantadas(n); }, misturar: misturar, misturado: function () { return misturado; },
      agora: function () { var m = MUSICAS[atual]; return comecou ? { id: m.a, t: m.t, quem: T('Música nossa', 'Our own song', 'Canción nuestra'), toca: !audio.paused } : null; },
      clipe: abrirClipe,
      aoAbrir: function (sim) {   // the page behind stays still, and the keyboard belongs to the lyrics (kids.js)
        var h = document.documentElement, n = Math.max(0, (+h.getAttribute('data-travas') || 0) + (sim ? 1 : -1));
        h.setAttribute('data-travas', n); h.classList.toggle('trava-fundo', n > 0); document.body.classList.toggle('bib-aberta', sim);
      }
    });
    if (audio.paused) bPlay.click();
    misturar(false); letra.abrir();
  }

  function abrirClipe() {   // with the Lyrics button when the song has them (letra.js)
    if (!window.BolinhoLetra) return window.BolinhoClipe.abrir({ cenas: 'radio', audio: audio, musica: musicaAtual });
    window.BolinhoLetra.clip({ audio: audio, musica: musicaAtual, id: function () { return comecou ? MUSICAS[atual].a : null; },
      letra: function () { if (!letra || !letra.aberta()) abrirLetra(); } });
  }

  function tocar(n) {
    atual = (n + MUSICAS.length) % MUSICAS.length;
    comecou = true; naFavorita = false; audio.loop = false;
    audio.src = trava.url([endereco(MUSICAS[atual])]);
    mostrar();
    var p = audio.play();
    if (p && p.catch) p.catch(function () { trava.refused(); botaoPlay(); });
  }

  function musicaAtual() { return comecou ? { t: MUSICAS[atual].t, au: MUSICAS[atual].au } : null; }
  // a tela do DJ do Bolinho FM (biblioteca.js) dança no ritmo desta rádio quando é ela que está tocando
  window.BolinhoRadio = { audio: audio, musica: musicaAtual };

  bPlay.addEventListener('click', function () {
    if (!comecou) { lembrarPausa(false); tocar(atual); return; }
    if (audio.paused) { lembrarPausa(false); var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    else { lembrarPausa(true); audio.pause(); }
  });
  // 📺 Clipe: com a rádio parada, começa a tocar; o telão (clipe.js) dança a música atual e mostra o nome dela
  barra.querySelector('.r-clipe').addEventListener('click', function () {
    if (audio.paused) bPlay.click();
    if (window.BolinhoClipe) abrirClipe();
  });
  bLetra.addEventListener('click', function () {
    if (bLetra.classList.contains('tem')) abrirLetra(); else document.getElementById('btBiblioteca').click();   // opens on the sung songs
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && letra && letra.aberta() && !document.body.classList.contains('clipe-aberto')) letra.fechar(); });
  window.addEventListener('popstate', function () { if (letra && letra.aberta() && !(history.state && history.state.bolinhoLetra)) letra.fechar(true); });
  barra.querySelector('.r-lista').addEventListener('click', function () { var b = document.getElementById('btBiblioteca'); if (b) b.click(); });
  barra.querySelector('.r-ant').addEventListener('click', function () { lembrarPausa(false); tocar(atual - 1); });
  barra.querySelector('.r-prox').addEventListener('click', function () { lembrarPausa(false); tocar(atual + 1); });
  for (var j = 0; j < listaBolinhas.length; j++) {
    listaBolinhas[j].addEventListener('click', function () { lembrarPausa(false); tocar(parseInt(this.getAttribute('data-n'), 10)); });
  }

  audio.addEventListener('play', botaoPlay);
  audio.addEventListener('pause', botaoPlay);
  audio.addEventListener('playing', function () {
    falhas = 0;
    if (OFF && !guardou && !naFavorita && navigator.onLine !== false) { guardou = true; OFF.guardar(['estante']); }   // guarda a favorita
  });
  audio.addEventListener('ended', function () { trava.after().go(); });
  // Sem internet: a favorita guardada no aparelho, em laço (blob: do arquivo inteiro).
  function favorita() {
    if (!FAV) return Promise.resolve(false);
    return OFF.tocar(audio, FAV).then(function (ok) {
      if (ok) {
        naFavorita = true; audio.loop = true; comecou = true;
        for (var i = 0; i < MUSICAS.length; i++) if (FAV.indexOf('/musicas/' + MUSICAS[i].a + '.mp3') > 0) atual = i;
        mostrar();
      }
      return ok;
    });
  }
  function pular() {
    falhas++;
    if (falhas < MUSICAS.length) passo(1);
    else { autor.innerHTML = '<span class="pt">Sem internet para tocar agora.</span><span class="en">No internet to play right now.</span><span class="es">Sin internet para sonar ahora.</span>'; botaoPlay(); }
  }
  // Música que não abriu (sem internet, arquivo faltando): a favorita guardada; sem ela, pula para a próxima, sem ficar em laço.
  audio.addEventListener('error', function () {
    if (!comecou || trava.rescue()) return;
    if (naFavorita || !FAV) { naFavorita = false; audio.loop = false; pular(); return; }
    favorita().then(function (ok) {
      if (!ok) { pular(); return; }
      var p = audio.play(); if (p && p.catch) p.catch(function () { botaoPlay(); });
    });
  });

  mostrar();
  botaoPlay();
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function () { botaoLetra(); if (letra) letra.idioma(); });

  // Tocar sozinho ao abrir. Se o navegador bloquear, espera o primeiro toque em qualquer lugar da página.
  var con = navigator.connection;
  if (!pausouAntes() && !(con && con.saveData)) {
    var esperando = false;
    var noPrimeiroToque = function (e) {
      if (e.target && e.target.closest && e.target.closest('.radio,.r-letra')) return;   // o player cuida dos botões dele
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { document.removeEventListener(t, noPrimeiroToque, true); });
      if (audio.paused && !pausouAntes()) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    };
    var comecar = function () {
      var p0 = audio.play();
      if (p0 && p0.catch) p0.catch(function (err) {
        if (!err || err.name !== 'NotAllowedError' || esperando) return;
        esperando = true;
        ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { document.addEventListener(t, noPrimeiroToque, true); });
      });
    };
    comecou = true;
    audio.src = endereco(MUSICAS[atual]);
    mostrar();
    // sem internet ao abrir: a favorita já fica pronta antes do primeiro toque
    if (FAV && navigator.onLine === false) favorita().then(comecar); else comecar();
  }
})();
