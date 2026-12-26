/* 🎵 Bolinho FM, a biblioteca de músicas da estante (pedido do dono, 14/Nov/2026): todas as músicas gravadas dos jogos e da
   rádio, com nome, autor e licença. A lista vem de biblioteca-musicas.js (gerado por ferramentas/biblioteca-musicas.js a
   partir do que cada jogo toca). Abre pelo botão #btBiblioteca da estante e pelo nome da música na barra da rádio.
   - Achar e escolher (dono, 25/Dez/2026; ficha docs/specs/bolinho-fm-navegacao.md): três botões presos no alto. Cantadas (a
     página abre nela), Todas (ordem alfabética, com busca por música, autor ou jogo) e Por jogo (os ícones; um toque abre só
     as músicas dele, as cantadas primeiro). Nenhuma música aparece duas vezes na mesma lista: mesma música = mesmo id.
   - Toca uma música por vez; ao tocar, pausa a rádio da estante. Acabou uma, toca a próxima da lista em que foi escolhida.
   - Barra no pé: a música que está tocando (desta página ou da rádio), com anterior, pausar e próxima.
   - Nas cantadas, o botão Letra da barra (e o nome da música) abre a tela da letra (letra.js; dono, 25/Dez/2026; ficha letra-cantadas.md).
   - Fecha no ✕, no Esc e no Voltar do celular (entrada no histórico ao abrir).
   - Textos em PT/EN/ES pelo idioma.js; os nomes das músicas ficam como o autor publicou.
   - Sem internet, toca a cópia guardada no aparelho (favoritas, cantadas e as que os jogos guardam); a que não estiver guardada avisa
     "precisa de internet".
   - "No jogo" / "Fora" (dono, 14/Nov/2026), na lista de um jogo: tira a música do repertório daquele jogo neste aparelho
     (Trilha.desligar do trilha.js, com o endereço do arquivo que aquele jogo usa; todas fora = o jogo toca todas).
   - Tela do DJ (dono, 20/Nov/2026: "o DJ tem que aparecer sempre, só que ele tem que mexer quando estiver tocando
     música... dentro da página do Bolinho FM"): uma TV 16:9 no alto da página, logo abaixo do título, sempre à vista
     enquanto a página está aberta. A capivara DJ e a coelhinha (desenho do clipe.js, BolinhoClipe.telinha; vídeo de IA:
     CLIPES_VIDEO.telinha) só dançam quando alguma música toca: a desta página ou a rádio da estante
     (window.BolinhoRadio, do radio.js), no ritmo da que estiver tocando. Sem música: quadro parado com um ▶ no meio, e
     tocar começa a primeira música da lista. Com música: selo "Ao vivo" e tocar abre o telão do Clipe por cima.
     A caixa é uma só e é recolocada no lugar a cada montar(). Na TV (?tv= ou navegador de TV) não aparece. */
(function () {
  'use strict';
  var d = document, bt = d.getElementById('btBiblioteca');
  if (!bt || !window.BolinhoBiblioteca) return;
  function T(pt, en, es) { return window.BolinhoIdioma ? BolinhoIdioma.t(pt, en, es) : pt; }
  function lingua() { return window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt'; }

  var css = d.createElement('style');
  css.textContent =
    '.bib{--topo:calc(env(safe-area-inset-top,0px) + 4.2rem);position:fixed;top:0;left:0;right:0;bottom:0;z-index:30;background:#0b0a1f;color:#f3f0ff;overflow-y:auto;-webkit-overflow-scrolling:touch;' +
    'padding:0 1rem calc(env(safe-area-inset-bottom,0px) + 6.5rem)}' +
    '.bib[hidden],.bib-agora[hidden]{display:none}' +
    '.bib-c{max-width:72rem;margin:0 auto}' +
    '.bib-topo{position:sticky;top:0;display:flex;align-items:center;gap:.6rem;height:var(--topo);margin:0 -1rem;padding:env(safe-area-inset-top,0px) 1rem 0;box-sizing:border-box;background:#0b0a1f;z-index:3}' +
    '.bib-topo h2{flex:1;min-width:0;margin:0;font-size:1.35rem}' +
    '.bib-x{flex:none;width:48px;height:48px;border-radius:999px;border:1px solid #3a2f73;background:#221b4d;color:#f3f0ff;font-size:1.3rem;cursor:pointer}' +
    '.bib button:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    // os três botões, presos logo abaixo do título
    '.bib-abas{position:sticky;top:calc(var(--topo) - 1px);z-index:2;margin:0 -1rem;padding:.3rem 1rem .6rem;background:#0b0a1f}' +
    '.bib-abas div{display:flex;max-width:32rem;margin:0 auto;padding:.25rem;border-radius:999px;background:#1a1446;border:1px solid #3a2f73}' +
    '.bib-abas button{flex:0 1 auto;min-width:44px;height:46px;padding:0 .85rem;border:0;border-radius:999px;background:transparent;color:#d9d3ff;font:inherit;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:.4rem;white-space:nowrap}' +
    '.bib-abas button:last-child{flex:1 1 0}' +
    '.bib-abas button[aria-pressed="true"]{background:#c6ff3d;color:#1a1446}' +
    '.bib-abas span{min-width:0;overflow:hidden;text-overflow:ellipsis}' +
    '.bib-abas img{flex:none;width:28px;height:28px;border-radius:7px}' +
    '@media (max-width:22rem){.bib-abas button{padding:0 .7rem}.bib-abas img{display:none}}' +
    // os jogos, pelo ícone
    '.bib-jogos{display:grid;grid-template-columns:repeat(auto-fill,minmax(5.5rem,1fr));gap:.9rem .5rem;padding-top:.6rem}' +
    '.bib-jogos button{min-width:0;padding:.2rem 0;border:0;border-radius:14px;background:transparent;color:#f3f0ff;font:inherit;font-size:.84rem;font-weight:700;line-height:1.2;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.4rem}' +
    '.bib-jogos img,.bib-jogos .radinho{width:64px;height:64px;border-radius:16px}' +
    '.bib-jogos .radinho{display:flex;align-items:center;justify-content:center;background:#221b4d}.bib-jogos .radinho svg{width:44px;height:36px}' +
    '.bib-jogos .radinho i,.bib-cab .radinho i{display:none}' +
    '.bib-jogos small{display:block;margin-top:.15rem;color:#c6ff3d;font-size:.76rem;font-weight:700}' +
    '.bib-cab{display:flex;align-items:center;gap:.8rem;padding:.4rem 0 .5rem}' +
    '.bib-cab img,.bib-cab .radinho{flex:none;width:52px;height:52px;border-radius:13px}' +
    '.bib-cab b{flex:1;min-width:0;font-size:1.15rem;line-height:1.25}' +
    '.bib-cab button{flex:none;min-height:44px;padding:0 .9rem;border-radius:999px;border:1px solid #5a4db0;background:#221b4d;color:#f3f0ff;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}' +
    '.bib-dica{margin:0;color:#b3acd6;font-size:.86rem;line-height:1.4}' +
    '.bib h3{margin:1rem 0 .2rem;font-size:1rem;color:#ffd166}' +
    '.bib-busca{display:block;box-sizing:border-box;width:100%;max-width:32rem;height:48px;margin:.2rem auto .5rem;padding:0 1rem;border-radius:14px;border:1px solid #5a4db0;background:#1a1446;color:#f3f0ff;font:inherit;font-size:1rem;-webkit-appearance:none;appearance:none}' +
    '.bib-busca::placeholder{color:#b3acd6;opacity:1}.bib-busca:focus{outline:3px solid #ffd166;outline-offset:-3px}' +
    '.bib-nada{margin:1.5rem 0;text-align:center;color:#d9d3ff;line-height:1.5}' +
    // uma música por linha; a linha inteira toca
    '.bib ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,20rem),1fr));grid-column-gap:1.5rem}' +
    '.bib li{display:flex;align-items:center;gap:.4rem;min-width:0;border-bottom:1px solid #251d55}' +
    '.bib li .tocar{flex:1;min-width:0;min-height:58px;display:flex;align-items:center;gap:.8rem;padding:.35rem 0;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
    '.bib li .tocar>i{flex:none;width:38px;height:38px;border-radius:50%;background:#2a2160;color:#c6ff3d;display:flex;align-items:center;justify-content:center}' +
    '.bib li .tocar>i svg{width:20px;height:20px}' +
    '.bib li.toca .tocar>i{background:#c6ff3d;color:#1a1446}.bib li.toca .nm b,.bib li.vez .nm b{color:#c6ff3d}' +
    '@media (hover:hover){.bib li .tocar:hover>i{background:#3a2f73}.bib li.toca .tocar:hover>i{background:#d8ff7a}}' +
    '.bib li .liga{flex:none;min-width:44px;min-height:44px;padding:0 .75rem;border-radius:999px;border:1px solid #5a4db0;background:transparent;color:#d9d3ff;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;white-space:nowrap}' +
    '.bib li.fora .liga{border-color:#ff8fab;color:#ff8fab}.bib li.fora .nm{opacity:.6}.bib li.fora .nm b{text-decoration:line-through}' +
    '.bib .nm{display:block;flex:1;min-width:0;line-height:1.3}' +
    '.bib .nm b{display:block;font-weight:700;overflow-wrap:anywhere}' +
    '.bib .nm b svg{width:15px;height:15px;margin-left:.35rem;vertical-align:-2px;color:#ff8fc4}' +
    '.bib .nm span{display:block;color:#b3acd6;font-size:.82rem}' +
    '.bib .nm em{display:block;color:#ffb3c7;font-size:.82rem;font-style:normal}' +
    // a música que está tocando, no pé (o mesmo desenho da barra da rádio, radio.js)
    '.bib-agora{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + .8rem);transform:translateX(-50%);z-index:4;box-sizing:border-box;width:calc(100% - 1.6rem);max-width:36rem;display:flex;align-items:center;gap:.35rem;padding:.5rem 1.2rem .5rem .5rem;border-radius:999px;background:#1a1446;border:1px solid #5a4db0;box-shadow:0 10px 30px rgba(0,0,0,.55)}' +
    '.bib-agora button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.bib-agora svg{width:22px;height:22px}' +
    '.bib-agora .p{width:52px;height:52px;background:linear-gradient(135deg,#ff4fa3,#ff9f1c);color:#1a1446}.bib-agora .p svg{width:26px;height:26px}' +
    '.bib-agora p{flex:1;min-width:0;margin:0 0 0 .4rem;line-height:1.3}' +
    '.bib-agora b,.bib-agora span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bib-agora span{color:#b3acd6;font-size:.8rem}' +
    // the lyrics button, like the clip button of the radio bar
    '.bib-agora .l{width:auto;min-width:52px;padding:0 .8rem 0 .6rem;border-radius:999px;border:1.5px solid #c6ff3d;color:#c6ff3d;font:inherit;font-size:.9rem;font-weight:800}.bib-agora .l[hidden]{display:none}.bib-agora .l span{color:inherit;font-size:inherit}.bib-agora .l svg{width:20px;height:20px;margin-right:.25rem}' +
    '@media (max-width:30rem){.bib-agora{padding-right:.6rem}.bib-agora .l{flex-direction:column;min-width:56px;padding:0 .3rem;font-size:.68rem;line-height:1.1}.bib-agora .l svg{margin:0}' +
    // the name is whole on phones: two lines, three on the smaller ones or with large letters (owner, 25/Dec/2026: it became "…")
    '.bib-agora{gap:.1rem}.bib-agora p{margin-right:.3rem}.bib-agora b{white-space:normal;font-size:.92rem;line-height:1.15;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow-wrap:break-word}}' +
    '@media (max-width:23.5rem){.bib-agora{width:calc(100% - .8rem)}.bib-agora b{font-size:.82rem}.bib-agora p span{font-size:.7rem}}' +
    '@media (max-width:21rem){.bib-agora b{font-size:min(.82rem,13.5px)}}' +
    // tela do DJ: TV 16:9 com moldura roxa e brilho lima; o brilho e a luzinha de baixo acendem com música
    '.bib-dj{position:relative;width:100%;max-width:30rem;margin:.35rem auto 1.1rem;padding:7px 7px 19px;border-radius:22px;box-sizing:border-box;' +
    'background:linear-gradient(160deg,#33287f,#15103d 70%);border:1.5px solid #4a3d8f;box-shadow:0 12px 30px rgba(0,0,0,.45),0 0 18px rgba(198,255,61,.12);transition:box-shadow .5s,border-color .5s}' +
    '.bib-dj::after{content:"";position:absolute;left:50%;bottom:7px;width:34px;height:5px;margin-left:-17px;border-radius:3px;background:#3a2f73;transition:background .4s,box-shadow .4s}' +
    '.bib-dj.tocando{border-color:rgba(198,255,61,.7);box-shadow:0 12px 30px rgba(0,0,0,.45),0 0 26px rgba(198,255,61,.3)}' +
    '.bib-dj.tocando::after{background:#c6ff3d;box-shadow:0 0 8px #c6ff3d}' +
    '.bib-tela{display:block;position:relative;width:100%;height:0;padding:56.25% 0 0;margin:0;border:0;border-radius:15px;overflow:hidden;background:#0b0a1f;color:#f3f0ff;font:inherit;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}' +
    '.bib-tela:focus-visible{outline:3px solid #ffd166;outline-offset:3px}' +
    '.bib-tela canvas,.bib-tela video{position:absolute;left:0;top:0;width:100%;height:100%;display:block}' +
    '.bib-tela video{object-fit:cover;opacity:0;transition:opacity .4s}.bib-tela.com-video video{opacity:1}' +
    '.bib-vivo{position:absolute;left:9px;top:9px;z-index:1;display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 7px;border-radius:999px;' +
    'background:rgba(14,10,40,.74);border:1px solid rgba(198,255,61,.45);font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;line-height:1.3;pointer-events:none;transition:opacity .3s}' +
    '.bib-vivo i{width:8px;height:8px;border-radius:50%;background:#ff4fa3;box-shadow:0 0 6px #ff4fa3;animation:bib-pisca 1.2s ease-in-out infinite}' +
    '@keyframes bib-pisca{50%{opacity:.3}}' +
    '.bib-tocar{position:absolute;left:50%;top:50%;z-index:1;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(14,10,40,.72);color:#c6ff3d;' +
    'display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #c6ff3d,0 6px 18px rgba(0,0,0,.5);pointer-events:none;transition:opacity .3s,transform .3s}' +
    '.bib-tocar svg{width:28px;height:28px;margin-left:4px}' +
    '.bib-amplia{position:absolute;right:9px;bottom:9px;z-index:1;width:30px;height:30px;border-radius:50%;background:rgba(14,10,40,.74);color:#c6ff3d;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .3s}' +
    '.bib-amplia svg{width:16px;height:16px}' +
    '.bib-dj.tocando .bib-tocar{opacity:0;transform:scale(.6)}' +
    '.bib-dj:not(.tocando) .bib-vivo,.bib-dj:not(.tocando) .bib-amplia{opacity:0}' +
    '@media (prefers-reduced-motion:reduce){.bib-vivo i{animation:none}.bib-tocar{transition:none}}' +
    'body.bib-aberta{overflow:hidden}';
  d.head.appendChild(css);

  var painel = d.createElement('div');
  painel.className = 'bib'; painel.hidden = true;
  painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-modal', 'true'); painel.setAttribute('aria-labelledby', 'bibTitulo');
  painel.innerHTML = '<div class="bib-c"></div><div class="bib-agora" hidden></div>';
  d.body.appendChild(painel);
  var corpo = painel.firstChild, barra = painel.lastChild;

  var audio = new Audio(); audio.preload = 'none';
  var tocandoUrl = null, naHistoria = false;
  var tocando = null;       // a música escolhida nesta página
  var fila = [];            // a lista em que ela foi escolhida: anterior e próxima andam nela
  var quem = 'radio';       // quem tocou por último: 'pagina' ou 'radio'
  var misturado = false;    // sung songs shuffled, asked on the lyrics screen
  // the lock screen and the next songs kept before their turn (lock-screen.js); with this page closed, the radio is in charge
  var trava = window.BolinhoLock.follow(audio, { song: musicaDaPagina, next: seguintes,
    step: function (n) { if (painel.hidden) daRadio(n < 0 ? 'r-ant' : 'r-prox'); else andar(n); },
    play: function () { if (painel.hidden) daRadio('r-play'); else comecar(tocando, tocandoUrl); },
    pause: function () { audio.pause(); } });
  function seguintes() {
    var i = tocando ? posicao(tocando.id) : -1;
    return fila.slice(i + 1).concat(fila.slice(0, Math.max(i, 0))).map(function (m) { return { urls: [m.a].concat(m.as), go: function () { comecar(m, m.a); } }; });
  }
  var vista = 'cantadas', jogo = null, busca = '', lista = [];   // o que está na tela

  // 📺 Tela do DJ (só fora da TV: ?tv= ou navegador de TV, o mesmo teste do kids.js)
  var naTV = /[?&]tv=/.test(location.search) || /AFT|SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|Android TV|GoogleTV|CrKey|HbbTV|AppleTV|Roku|Viera|Philips|Hisense|VIDAA/i.test(navigator.userAgent || '');
  var dj = null, djTela = null, djTl = null, djVisivel = true;
  if (!naTV) {
    dj = d.createElement('div');
    dj.className = 'bib-dj';
    dj.innerHTML = '<button type="button" class="bib-tela">' +
      '<span class="bib-vivo" aria-hidden="true"><i></i><span class="pt">Ao vivo</span><span class="en">Live</span><span class="es">En directo</span></span>' +
      '<span class="bib-tocar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>' +
      '<span class="bib-amplia" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></span></button>';
    djTela = dj.querySelector('.bib-tela');
    // longe da vista (rolou a lista), o desenho descansa (leve no tablet Fire velho)
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { djVisivel = es[es.length - 1].isIntersecting; djLigar(); }, { root: painel }).observe(dj);
  }
  function somDaRadio() { return window.BolinhoRadio && BolinhoRadio.audio || null; }
  // o som que a tela segue: o da página, se estiver tocando; senão a rádio da estante, se ela estiver tocando
  function somAtivo() { var r = somDaRadio(); return audio.paused && r && !r.paused ? r : audio; }
  function djLigar() {
    if (!dj) return;
    if (!djTl && !painel.hidden && window.BolinhoClipe && BolinhoClipe.telinha) djTl = BolinhoClipe.telinha(djTela, somAtivo());
    if (djTl) { if (!painel.hidden && djVisivel) djTl.ligar(); else djTl.desligar(); }
  }
  function djAtualizar() {
    if (!dj) return;
    var a = somAtivo(), toca = !a.paused;
    if (djTl) djTl.audio(a);
    dj.classList.toggle('tocando', toca);
    djTela.setAttribute('aria-label', toca ? T('Tela do DJ: toque para ver o clipe grande', 'DJ screen: tap to see the big music video', 'Pantalla del DJ: toca para ver el videoclip en grande')
      : T('Tela do DJ: toque para tocar música', 'DJ screen: tap to play music', 'Pantalla del DJ: toca para poner música'));
  }
  function musicaDaPagina() { return tocando ? { t: tocando.t, au: tocando.au } : null; }
  if (dj) {
    djTela.addEventListener('click', function () {
      var a = somAtivo();
      if (a.paused) {   // parada: começa a primeira música da lista
        if (!lista.length) lista = soCantadas();   // na tela dos jogos não há lista
        tocar(lista[0]);
        return;
      }
      if (window.BolinhoClipe) abrirClipe(a, a === audio ? musicaDaPagina : BolinhoRadio.musica);
    });
    ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, djAtualizar); if (somDaRadio()) somDaRadio().addEventListener(ev, djAtualizar); });
  }

  // ---------- as músicas, cada uma uma vez só ----------
  var guardadas = {};   // as cópias que ficam no aparelho para tocar sem internet
  if (window.Trilha && Trilha.offline) Object.keys(Trilha.offline.FAVORITAS).forEach(function (k) { guardadas[Trilha.offline.FAVORITAS[k]] = 1; });
  function guardada(a) { try { return !!guardadas[new URL(a, location.href).href]; } catch (e) { return false; } }
  // junta as cópias da mesma música (mesmo id): as = todos os endereços; a = o que toca (a cópia guardada, se houver)
  function juntar(jogos) {
    var por = {}, l = [];
    jogos.forEach(function (j) {
      j.musicas.forEach(function (m) {
        var x = por[m.id];
        if (!x) { x = por[m.id] = { id: m.id, a: m.a, t: m.t, au: m.au, lic: m.lic, voz: m.voz, as: [], jogos: [] }; l.push(x); }
        if (x.as.indexOf(m.a) < 0) { x.as.push(m.a); if (!guardada(x.a) && guardada(m.a)) x.a = m.a; }
        if (x.jogos.indexOf(j.id) < 0) x.jogos.push(j.id);
      });
    });
    return l;
  }
  var TODAS = juntar(BolinhoBiblioteca.jogos).sort(function (a, b) { return simples(a.t) < simples(b.t) ? -1 : 1; });
  function soCantadas() { return TODAS.filter(function (m) { return m.voz; }); }
  function doJogo(id) { return juntar(BolinhoBiblioteca.jogos.filter(function (j) { return j.id === id; })); }
  function simples(s) { s = String(s).toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; }

  function nomeJogo(id) {
    if (id === 'estante') return { nome: T('Rádio do Bolinho', 'Rainy Day Donuts radio', 'Radio de Buñuelos de Lluvia'), img: null };
    if (id === 'purpurina') id = 'purpurina-80s';   // a pasta antiga guarda as músicas da Purpurina 80's
    var j = (window.BolinhoCatalogo && BolinhoCatalogo.jogos || []).filter(function (x) { return x.id === id; })[0];
    return { nome: j ? j.nomes && j.nomes[lingua()] || j.nome : id, img: j && j.img || '/kids/' + id + '/icone-192.png' };
  }
  function figura(n) { var r = bt.querySelector('.radinho'); return n.img ? '<img src="' + n.img + '" alt="">' : r ? r.outerHTML : ''; }
  function licenca(l) { return l === 'CC0' ? T('domínio público', 'public domain', 'dominio público') : l; }
  function quemFez(m) { return m.lic === 'own work' ? T('Música nossa', 'Our own song', 'Canción nuestra') : m.au + ', ' + licenca(m.lic); }

  // ---------- desenhos ----------
  function svg(p) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  var PLAY = svg('M8 5v14l11-7z'), PAUSA = svg('M6 5h4v14H6zM14 5h4v14h-4z'), ANT = svg('M6 6h2v12H6zM9.5 12L18 18V6z'), PROX = svg('M16 6h2v12h-2zM6 18l8.5-6L6 6z'),
    MIC = svg('M12 2a3.5 3.5 0 0 0-3.5 3.5v6a3.5 3.5 0 0 0 7 0v-6A3.5 3.5 0 0 0 12 2zM5 11h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V22h-2v-4.1A7 7 0 0 1 5 11z');

  function montar() {
    // título com o mesmo radinho tocando do botão (Bolinho FM)
    var radio = bt.querySelector('.radinho');
    corpo.innerHTML = '<div class="bib-topo"><h2 id="bibTitulo">' + (radio ? radio.outerHTML : '') + '<span><span class="fm">' + T('Bolinho FM', 'Rainy Day FM', 'Buñuelos FM') + '</span><small>' +
      T('Biblioteca de músicas', 'Music library', 'Biblioteca de música') + '</small></span></h2>' +
      '<button type="button" class="bib-x" aria-label="' + T('Fechar', 'Close', 'Cerrar') + '">✕</button></div>' +
      '<div class="bib-abas"><div role="group" aria-label="' + T('Escolher músicas', 'Choose songs', 'Elegir canciones') + '"></div></div><div class="bib-lista"></div>';
    if (dj) { corpo.insertBefore(dj, corpo.children[1]); djAtualizar(); }   // a mesma tela, de volta ao lugar
    mostrar();
  }
  function aba(v, dentro) { return '<button type="button" data-vista="' + v + '" aria-pressed="' + (vista === v) + '">' + dentro + '</button>'; }
  function mostrar() {
    var n = jogo && nomeJogo(jogo), alvo = corpo.querySelector('.bib-lista'), h = '';
    corpo.querySelector('.bib-abas div').innerHTML = aba('cantadas', '<span>' + T('Cantadas', 'Sung', 'Cantadas') + '</span>') + aba('todas', '<span>' + T('Todas', 'All', 'Todas') + '</span>') +
      aba('jogo', (n && n.img ? figura(n) : '') + '<span>' + T('Por jogo', 'By game', 'Por juego') + '</span>');
    lista = vista === 'cantadas' ? soCantadas() : vista === 'todas' ? TODAS : jogo ? doJogo(jogo) : [];
    if (vista === 'jogo' && !jogo) {
      h = '<div class="bib-jogos">' + BolinhoBiblioteca.jogos.map(function (j) {
        var x = nomeJogo(j.id), c = doJogo(j.id).filter(function (m) { return m.voz; }).length;
        return '<button type="button" data-ver="' + esc(j.id) + '">' + figura(x) + '<span>' + esc(x.nome) + (c ? '<small>' + c + T(' cantadas', ' sung', ' cantadas') + '</small>' : '') + '</span></button>';
      }).join('') + '</div>';
    } else if (vista === 'jogo') {
      var com = lista.filter(function (m) { return m.voz; }), sem = lista.filter(function (m) { return !m.voz; });
      lista = com.concat(sem);   // as cantadas primeiro
      h = '<div class="bib-cab">' + figura(n) + '<b>' + esc(n.nome) + '</b><button type="button" data-vista="jogo">' + T('Outro jogo', 'Other game', 'Otro juego') + '</button></div><p class="bib-dica">' + (jogo === 'estante' ? T('Toque em "Na rádio" para tirar uma música da rádio.', 'Tap "On radio" to take a song off the radio.', 'Toca "En la radio" para quitar una canción de la radio.')
        : T('Toque em "No jogo" para tirar uma música deste jogo.', 'Tap "In game" to take a song out of this game.', 'Toca "En el juego" para quitar una canción de este juego.')) + '</p>' +
        (com.length && sem.length ? '<h3>' + T('Cantadas', 'Sung', 'Cantadas') + '</h3>' + linhas(com) + '<h3>' + T('Só instrumental', 'Instrumental only', 'Solo instrumental') + '</h3>' + linhas(sem) : linhas(lista));
    } else if (vista === 'todas') {
      var dica = T('Música, autor ou jogo', 'Song, author or game', 'Canción, autor o juego');
      h = '<input type="search" class="bib-busca" autocomplete="off" enterkeyhint="search" placeholder="' + dica + '" aria-label="' + T('Buscar: ', 'Search: ', 'Buscar: ') + dica + '"><div class="bib-res"></div>';
    } else h = linhas(lista);
    alvo.innerHTML = h;
    if (vista === 'todas') { alvo.firstChild.value = busca; achar(); }
    marcar();
  }
  // busca na lista de todas: cada palavra digitada tem de aparecer no nome, no autor ou num jogo que toca a música
  function achar() {
    var ps = simples(busca).split(/\s+/).filter(Boolean);
    lista = TODAS.filter(function (m) {
      var tudo = simples([m.t, m.au].concat(m.jogos.map(function (j) { return nomeJogo(j).nome; })).join(' | '));
      return ps.every(function (p) { return tudo.indexOf(p) >= 0; });
    });
    corpo.querySelector('.bib-res').innerHTML = lista.length ? linhas(lista) : '<p class="bib-nada" role="status">' +
      esc(T('Nenhuma música com', 'No songs with', 'Ninguna canción con') + ' "' + busca.trim() + '". ' + T('Tente uma palavra só, ou o nome de um jogo.', 'Try a single word, or the name of a game.', 'Prueba con una sola palabra o con el nombre de un juego.')) + '</p>';
    marcar();
  }
  function linhas(l) {
    return '<ol>' + l.map(function (m) {
      var fora = jogo && desligada(jogo, m.a);
      return '<li data-id="' + esc(m.id) + '" data-a="' + esc(m.a) + '"' + (jogo ? ' data-jogo="' + esc(jogo) + '"' : '') + (fora ? ' class="fora"' : '') + '><button type="button" class="tocar"><i></i>' +
        '<span class="nm"><b>' + esc(m.t) + (m.voz && vista === 'todas' ? MIC : '') + '</b>' + (m.lic === 'own work' ? '' : '<span>' + esc(quemFez(m)) + '</span>') + '</span></button>' +
        (jogo ? '<button type="button" class="liga" aria-pressed="' + !fora + '" aria-label="' + esc(rotuloLiga(fora, jogo) + ': ' + m.t) + '">' + rotuloLiga(fora, jogo) + '</button>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  // ao trocar de lista, ela aparece do começo, logo abaixo dos botões (com a tela do DJ à vista, se já estava)
  function doComeco() {
    var y = corpo.querySelector('.bib-lista').offsetTop - corpo.querySelector('.bib-abas').offsetHeight - corpo.querySelector('.bib-topo').offsetHeight;
    if (painel.scrollTop > y || painel.clientHeight < 500) painel.scrollTop = y;
  }
  function ver(v, id) { vista = v; jogo = id || null; busca = ''; mostrar(); doComeco(); }
  // música fora do repertório do jogo (Trilha.desligar, ../trilha.js): o jogo não toca mais, neste aparelho
  function desligada(jogo, a) { return !!(window.Trilha && Trilha.desligada && Trilha.desligada(jogo, a)); }
  function rotuloLiga(fora, jogo) { return fora ? T('Fora', 'Off', 'Fuera') : jogo === 'estante' ? T('Na rádio', 'On radio', 'En la radio') : T('No jogo', 'In game', 'En el juego'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // o que está tocando agora (ou parou por último): desta página ou da rádio
  function agora() {
    if (quem === 'pagina' && tocando) return { id: tocando.id, t: tocando.t, sub: quemFez(tocando), quem: quemFez(tocando), falta: !!semCopia, toca: !audio.paused };
    var m = window.BolinhoRadio && BolinhoRadio.musica(), x = m && TODAS.filter(function (y) { return y.t === m.t; })[0];
    return x ? { id: x.id, t: x.t, sub: T('Rádio do Bolinho', 'Rainy Day Donuts radio', 'Radio de Buñuelos de Lluvia'), quem: quemFez(x), toca: !somDaRadio().paused } : null;
  }
  function marcar() {
    var erro = quem === 'pagina' && !!semCopia, g = agora(),   // semCopia: sem internet e sem cópia no aparelho
      lis = painel.querySelectorAll('li'), falta = T('precisa de internet', 'needs the internet', 'necesita internet');
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i], meu = !!g && li.getAttribute('data-id') === g.id, ativo = meu && g.toca, b = li.querySelector('.tocar');
      li.classList.toggle('toca', ativo); li.classList.toggle('vez', meu);
      b.firstChild.innerHTML = ativo ? PAUSA : PLAY;
      b.setAttribute('aria-label', (ativo ? T('Pausar', 'Pause', 'Pausar') : T('Tocar', 'Play', 'Reproducir')) + ' ' + li.querySelector('.nm b').textContent);
      var aviso = li.querySelector('.nm em');
      if (meu && erro && !aviso) { aviso = d.createElement('em'); li.querySelector('.nm').appendChild(aviso); }
      if (aviso) aviso.textContent = meu && erro ? falta : '';
    }
    barra.hidden = !g;
    if (!g) return;
    if (!barra.firstChild) barra.innerHTML = '<button type="button" data-faz="ant">' + ANT + '</button><button type="button" class="p" data-faz="toca"></button><button type="button" data-faz="prox">' + PROX + '</button><p aria-live="polite"><b></b><span></span></p><button type="button" class="l" data-faz="letra">' + MIC + '<span></span></button>';
    var bs = barra.querySelectorAll('button');
    bs[0].setAttribute('aria-label', T('Música anterior', 'Previous song', 'Canción anterior'));
    bs[1].setAttribute('aria-label', g.toca ? T('Pausar', 'Pause', 'Pausar') : T('Tocar', 'Play', 'Reproducir')); bs[1].innerHTML = g.toca ? PAUSA : PLAY;
    bs[2].setAttribute('aria-label', T('Próxima música', 'Next song', 'Siguiente canción'));
    var nome = barra.querySelector('b'), sub = barra.querySelector('p span'), s = erro ? falta : g.sub;
    if (nome.textContent !== g.t) nome.textContent = g.t;
    if (sub.textContent !== s) sub.textContent = s;
    bs[3].hidden = !(letra && letra.tem(g.id)); bs[3].lastChild.textContent = T('Letra', 'Lyrics', 'Letra');
    if (letra) letra.atualizar();
  }
  function daRadio(botao) { var r = d.querySelector('.radio .' + botao); if (r) r.click(); }
  function pausarRadio() {
    var r = d.querySelector('.radio.tocando .r-play');
    if (r) r.click();
  }
  // Sem internet (ou se a internet falhar), toca a cópia guardada no aparelho, se houver: as favoritas de cada jogo e da
  // rádio ficam no cache "bolinho-musicas" (Trilha.offline, ../trilha.js). Sem cópia: "precisa de internet".
  // (dono, 14/Nov/2026: o Bolinho FM não tocava nada sem internet, nem as músicas já guardadas)
  // Desde 25/Dez/2026 procura em todas as gavetas de música do aparelho (as cantadas e as que os jogos guardam também tocam)
  var semCopia = null, procurando = {}, copy = '', copyOf = '';
  // the whole file of the song, from any drawer of the device and any of its addresses; null = not on the device
  function findCopy(urls) {
    return urls.reduce(function (line, u) {
      return line.then(function (r) { return r || caches.match(new URL(u, location.href).href); });
    }, Promise.resolve(null)).then(function (r) { return r ? r.blob() : null; }).catch(function () { return null; });
  }
  function faltou(url) { semCopia = url; if (!trava.rescue()) marcar(); }
  function daGuardada(url) {
    if (procurando[url]) return;
    if (!window.caches || (copyOf === url && audio.src === copy && audio.error)) { faltou(url); return; }   // no copies, or the copy itself failed
    procurando[url] = 1;
    findCopy(tocando.as || [url]).then(function (blob) {
      delete procurando[url];
      if (tocandoUrl !== url) return;
      if (!blob) return faltou(url);
      if (copy) URL.revokeObjectURL(copy);
      copy = audio.src = URL.createObjectURL(blob); copyOf = url;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { trava.refused(); semCopia = url; marcar(); });
    });
  }
  function tocar(m) {
    var url = m.a, g = agora();
    if (quem === 'radio' && g && g.toca && g.id === m.id) return daRadio('r-play');   // é a que a rádio está tocando: pausa
    if (tocando && tocando.id === m.id && !audio.paused) { audio.pause(); return; }
    pausarRadio();
    quem = 'pagina'; fila = lista.slice(); misturado = false;
    comecar(m, url);
  }
  function comecar(m, url) {
    if (!tocando || tocando.id !== m.id || semCopia) {
      if (!tocando || tocando.id !== m.id) audio.loop = false;   // repeat belongs to the song where it was asked
      tocando = m; tocandoUrl = url; semCopia = null;
      var ja = trava.url([url]);
      if (ja === url && navigator.onLine === false) { audio.pause(); marcar(); return daGuardada(url); }
      audio.src = ja;
    }
    marcar();
    var p = audio.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') trava.refused(); if (tocandoUrl === url && !(e && e.name === 'AbortError')) daGuardada(url); });
  }
  // anterior e próxima, na lista em que a música foi escolhida (na rádio, os botões dela)
  function andar(n) {
    if (quem === 'radio') return daRadio(n < 0 ? 'r-ant' : 'r-prox');
    for (var i = 0; i < fila.length; i++) if (fila[i].id === tocando.id) { var m = fila[(i + n + fila.length) % fila.length]; return comecar(m, m.a); }
  }
  // ---------- the lyrics screen (letra.js) ----------
  function daVez() { if (quem === 'radio') return daRadio('r-play'); if (audio.paused) comecar(tocando, tocandoUrl); else audio.pause(); }
  function posicao(id) { for (var i = 0; i < fila.length; i++) if (fila[i].id === id) return i; return -1; }
  // the lyrics screen always follows the sound of this page and walks only through sung songs
  function abrirLetra() {
    var g = agora(); if (!letra || !g || !letra.tem(g.id)) return;
    if (quem === 'radio') {   // the radio hands over the song at the same second, without counting as paused by the person
      var r = somDaRadio(), t = r.currentTime, m = TODAS.filter(function (x) { return x.id === g.id; })[0], tocava = !r.paused;
      r.pause(); quem = 'pagina'; fila = soCantadas(); misturado = false; tocando = null; comecar(m, m.a);
      if (!tocava) audio.pause();
      var volta = function () { audio.removeEventListener('loadedmetadata', volta); if (tocando === m) audio.currentTime = t; };
      audio.addEventListener('loadedmetadata', volta);
    }
    fila = fila.filter(function (x) { return letra.tem(x.id); });
    if (fila.length < 2) fila = soCantadas();
    letra.abrir();
  }
  function abrirClipe(som, musica) {   // with the Lyrics button when the song has them (letra.js)
    if (!window.BolinhoLetra) return BolinhoClipe.abrir({ cenas: 'radio', audio: som, musica: musica });
    BolinhoLetra.clip({ audio: som, musica: musica, id: function () { var g = agora(); return g && g.id; }, letra: function () { if (!letra.aberta()) abrirLetra(); } });
  }
  function misturar(sim) {
    misturado = sim; fila = soCantadas();
    if (!sim) return;
    var agoraMesmo = fila.splice(posicao(tocando.id), 1);   // the song on now stays first, the others are drawn
    for (var i = fila.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = fila[i]; fila[i] = fila[j]; fila[j] = x; }
    fila = agoraMesmo.concat(fila);
  }
  var letra = window.BolinhoLetra ? BolinhoLetra.criar({ pai: painel, estado: { bolinhoBiblioteca: 1, bolinhoLetra: 1 }, som: function () { return audio; }, agora: agora, tocar: daVez, andar: andar, misturar: misturar, misturado: function () { return misturado; },
    clipe: function () { abrirClipe(audio, musicaDaPagina); } }) : null;

  ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, function () { marcar(); }); });
  audio.addEventListener('ended', function () { var x = trava.after(); if (x) x.go(); else andar(1); });
  audio.addEventListener('error', function () { if (tocandoUrl) daGuardada(tocandoUrl); });
  if (somDaRadio()) {
    somDaRadio().addEventListener('play', function () { quem = 'radio'; if (!audio.paused) audio.pause(); marcar(); });
    somDaRadio().addEventListener('pause', function () { marcar(); });
  }

  // trava a página de trás enquanto a janela está aberta (dono, 14/Nov/2026: rolar até o fim da janela não pode mexer o fundo)
  function travarFundo(sim) {
    var h = document.documentElement, n = Math.max(0, (+h.getAttribute('data-travas') || 0) + (sim ? 1 : -1));
    h.setAttribute('data-travas', n); h.classList.toggle('trava-fundo', n > 0);
  }
  function abrir() {
    vista = 'cantadas'; jogo = null; busca = '';
    montar();
    painel.hidden = false; painel.scrollTop = 0; doComeco();
    d.body.classList.add('bib-aberta'); travarFundo(true);
    djLigar(); djAtualizar();
    painel.querySelector('.bib-x').focus();
    try { history.pushState({ bolinhoBiblioteca: 1 }, ''); naHistoria = true; } catch (e) { naHistoria = false; }
  }
  function fechar(pelaHistoria) {
    if (painel.hidden) return;
    if (letra) letra.fechar(true);
    painel.hidden = true;
    d.body.classList.remove('bib-aberta'); travarFundo(false);
    audio.pause(); djLigar();
    if (naHistoria && !pelaHistoria) { naHistoria = false; history.back(); }
    naHistoria = false;
    bt.focus();
  }
  bt.addEventListener('click', abrir);
  painel.addEventListener('click', function (e) {
    if (e.target.closest('.bib-x')) return fechar();
    if (e.target.closest('.let')) return;   // letra.js takes care of its own buttons
    var b = e.target.closest('button'), li = e.target.closest('li');
    if (!b && e.target.closest('.bib-agora p')) return abrirLetra();
    if (!b || b === djTela) return;
    if (b.hasAttribute('data-vista')) return ver(b.getAttribute('data-vista'));
    if (b.hasAttribute('data-ver')) return ver('jogo', b.getAttribute('data-ver'));
    var faz = b.getAttribute('data-faz');
    if (faz === 'ant') return andar(-1);
    if (faz === 'prox') return andar(1);
    if (faz === 'toca') return daVez();
    if (faz === 'letra') return abrirLetra();
    if (!li) return;
    var m = lista.filter(function (x) { return x.id === li.getAttribute('data-id'); })[0];
    if (b.className === 'tocar') return tocar(m);
    if (window.Trilha && Trilha.desligar) {   // No jogo / Fora: todas as cópias que este jogo usa
      var fora = !desligada(jogo, m.a);
      m.as.forEach(function (a) { Trilha.desligar(jogo, a, fora); });
      li.classList.toggle('fora', fora); b.setAttribute('aria-pressed', String(!fora)); b.textContent = rotuloLiga(fora, jogo);
      b.setAttribute('aria-label', rotuloLiga(fora, jogo) + ': ' + m.t);
    }
  });
  painel.addEventListener('input', function (e) { if (e.target.className === 'bib-busca') { busca = e.target.value; achar(); } });
  // com o teclado do celular aberto, a busca sobe para os resultados caberem
  painel.addEventListener('focusin', function (e) { if (e.target.className === 'bib-busca') painel.scrollTop = Math.max(painel.scrollTop, corpo.querySelector('.bib-lista').offsetTop - corpo.querySelector('.bib-abas').offsetHeight - corpo.querySelector('.bib-topo').offsetHeight); });
  d.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || painel.hidden || d.body.classList.contains('clipe-aberto')) return; if (letra && letra.aberta()) letra.fechar(); else fechar(); });
  // o Voltar que só fecha o telão do Clipe (aberto pela tela do DJ) cai de novo na entrada desta página: ela continua aberta
  window.addEventListener('popstate', function () { if (letra && letra.aberta() && !(history.state && history.state.bolinhoLetra)) letra.fechar(true); });
  window.addEventListener('popstate', function () { if (!painel.hidden && !(history.state && history.state.bolinhoBiblioteca)) fechar(true); });
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function () { if (!painel.hidden) montar(); if (letra) letra.idioma(); });
})();
