/*
  Jogos no aparelho, sem internet (a lista vem de catalogo.js).
  - O botão ⬇ de cada cartão (feito no catalogo.js) abre o jogo com ?instalar=1 e o jogo mostra a barra
    "Instalar o aplicativo" (instalar.js) para ganhar ícone próprio.
  - Painel "Todos os jogos" (#todos):
      ⬇ Guardar todos neste aparelho → registra o service worker de cada jogo, com andamento na tela; cada jogo
        guarda o próprio código e passa a abrir sem internet (músicas e partes pesadas seguem a regra de cada jogo,
        em geral só no Wi-Fi). Depois guarda UMA música favorita de cada jogo e da rádio (Trilha.offline, trilha.js)
        e as cantadas da Purpurina Nova Era, que tocam mesmo sem internet. Ao abrir de novo, a página mostra se já está tudo guardado.
      📲 Instalar um por um → navegador nenhum instala vários ícones de uma vez (cada app só se instala a partir da
        própria página). Então abre o primeiro jogo com ?instalar=1&fila=1; depois de instalar (ou pular), a barra
        leva ao próximo; no fim, volta para cá (?fila=fim). A fila fica em localStorage "bolinho:fila".
  - Com o Bolinho instalado (aberto como aplicativo, ou logo depois de instalar), guarda todos sozinho.
  - Cartão com data-so-online (ex.: Dança na Sala: YouTube e TV) mostra o ícone "Precisa de internet" (catalogo.js).
  - Jogo já guardado no aparelho ganha data-guardado no cartão: sem internet ele continua aceso (catalogo.js, rede()).
  Sem internet não existe TV: o pareamento celular ↔ TV precisa da internet.
*/
// a estante marca a aba: os jogos abertos daqui sabem que o Voltar na tela de começo volta para cá (navegacao.js)
try { sessionStorage.setItem('bolinho:estante', '1'); } catch (e) { /* sem sessionStorage */ }
(function () {
  var CH_SEMPRE = 'bolinho:guardar-todos';   // "Guardar todos" já usado neste aparelho: manter todos atualizados
  function janelaDeApp() { return !!((window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true); }
  // texto nos três idiomas: o elemento recebe um pedaço de cada (class pt / en / es) e o idioma.js mostra o escolhido
  function tri(el, pt, en, es) {
    el.textContent = '';
    [['pt', pt], ['en', en], ['es', es]].forEach(function (p) { var s = document.createElement('span'); s.className = p[0]; s.textContent = p[1]; el.appendChild(s); });
    return el;
  }
  function T(pt, en, es) { return window.BolinhoIdioma ? BolinhoIdioma.t(pt, en, es) : pt; }
  // título da aba com o nome da marca no idioma escolhido
  function titulo() { if (window.BolinhoIdioma) document.title = BolinhoIdioma.marca() + T(' — brincadeiras para a família · SolverONE', ' — games for the whole family · SolverONE', ' — juegos para toda la familia · SolverONE'); }
  titulo(); if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(titulo);
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card[data-instalar], .card[data-so-online]'));
  if (!cards.length) return;
  var instalaveis = cards.filter(function (c) { return c.hasAttribute('data-instalar'); });
  var temSW = 'serviceWorker' in navigator;

  var css = '' +
    '.todos{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin-top:1.4rem;padding:.9rem 1rem;border-radius:18px;background:rgba(34,27,77,.7);border:1px solid #3a2f73}' +
    '.todos[hidden]{display:none}' +
    '.todos b{flex-basis:100%;font-size:1rem}' +
    '.todos button{min-height:44px;padding:.5rem 1rem;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #3a2f73;background:#221b4d;color:#f3f0ff}' +
    '.todos button.forte{background:#c6ff3d;color:#1a1446;border-color:#c6ff3d}' +
    '.todos button:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    '.todos button:disabled{opacity:.6;cursor:default}' +
    '.todos .st{flex-basis:100%;color:#b3acd6;font-size:.9rem;line-height:1.4}' +
    '.todos .st.ok{color:#c6ff3d}';
  var estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.appendChild(estilo);

  function nomeDe(card) { return ((card.querySelector('h2 .pt') || card.querySelector('h2') || {}).textContent || '').trim(); }
  function escopo(card) { return card.getAttribute('data-sw').replace(/[^\/]*$/, ''); }

  // ---------- guardar todos ----------
  // espera a versão mais nova do jogo ficar ativa (a que está chegando, se houver). true = está na última versão.
  // Se a nova falhar ou parar de andar, continua valendo a que já estava, mas NÃO conta como atualizado (dono,
  // 22/Nov/2026: o "✓ Pronto, última versão" aparecia com o jogo na versão velha). Enquanto o download anda (canal
  // "bolinho-sw" do sw-comum.js), espera: no tablet velho, um jogo grande passa de 45 s.
  function esperarAtivo(reg) {
    return new Promise(function (ok) {
      var w = reg.installing || reg.waiting;
      if (!w) return ok(!!reg.active);
      var feito = false, canal = null, parado = 0, teto = setTimeout(function () { fim(false); }, 180000);
      function fim(v) { if (feito) return; feito = true; clearTimeout(parado); clearTimeout(teto); if (canal) try { canal.close(); } catch (e) {} ok(v); }
      function andou() { clearTimeout(parado); parado = setTimeout(function () { fim(false); }, 45000); }
      andou();
      try { canal = new BroadcastChannel('bolinho-sw'); canal.onmessage = function (ev) { if (ev.data && ev.data.escopo === reg.scope) andou(); }; } catch (e) {}
      w.addEventListener('statechange', function () {
        if (w.state === 'activated') fim(true);
        if (w.state === 'redundant') fim(false);
      });
      if (w.state === 'activated') fim(true);
    });
  }
  // "Guardar" também deixa todos na última versão (dono, 20/Nov/2026: "quando eu coloco guardar local, ele já tem que
  // garantir que todos estejam atualizados"): jogo já guardado pergunta ao servidor se há versão nova e espera ela chegar
  // inteira (sw-comum.js) — assim nenhum jogo pergunta "quer atualizar?" depois
  function atualizarJa(reg) {
    return (navigator.onLine === false ? Promise.resolve() : reg.update().catch(function () {})).then(function () { return reg; });
  }
  // 3 jogos ao mesmo tempo (dono, 20/Nov/2026: "travou no 15", era um por um esperando o H-rraaa inteiro chegar);
  // aoAndar(guardados, total, nomes dos que estão baixando agora): só os que ficaram no aparelho, nunca os que só foram tentados
  var JUNTOS = 3;
  // a game switched off in the RootifyONE is neither kept nor missing
  function ligada(card) { var id = card.getAttribute('data-recurso'); return !(id && window.SolverRecursos && SolverRecursos.ligado(id, true) === false); }
  // the first page of the game is on the device
  function paginaGuardada(card) {
    if (!window.caches) return Promise.resolve(true);
    return caches.match(new URL(escopo(card), location.href).href).then(function (r) { return !!r; }, function () { return false; });
  }
  // an active keeper with no page kept would never download again by itself: it starts over
  function doZero(card) {
    return navigator.serviceWorker.getRegistrations().then(function (regs) {
      var reg = regs.filter(function (r) { return new URL(r.scope).pathname === escopo(card); })[0];
      if (!reg || !reg.active || navigator.onLine === false) return;
      return paginaGuardada(card).then(function (tem) { if (!tem) return reg.unregister(); });
    }).catch(function () {});
  }
  function guardarTodos(aoAndar) {
    if (!temSW) return Promise.resolve(0);
    var feitos = 0, guardados = 0, prox = 0, agora = [], lista = instalaveis.filter(ligada);
    function avisar() { if (aoAndar) aoAndar(guardados, lista.length, agora.slice()); }
    function um(card) {
      var nome = nomeDe(card);
      agora.push(nome); avisar();
      return doZero(card).then(function () { return navigator.serviceWorker.register(card.getAttribute('data-sw'), { scope: escopo(card) }); })
        .then(atualizarJa).then(function (reg) {
          // guardado (abre sem internet) mesmo que a versão nova não tenha chegado; só conta se está na última
          return esperarAtivo(reg).then(function (ok) { return paginaGuardada(card).then(function (tem) { if (!tem) return; if (ok) feitos++; if (ok || reg.active) { guardados++; marcar(card); } }); });
        }).catch(function () {})
        .then(function () { agora.splice(agora.indexOf(nome), 1); avisar(); });
    }
    function fila() { if (prox >= lista.length) return Promise.resolve(); return um(lista[prox++]).then(fila); }
    var trilhas = []; for (var k = 0; k < Math.min(JUNTOS, lista.length); k++) trilhas.push(fila());
    return Promise.all(trilhas).then(function () { return feitos; });
  }
  // uma música favorita por jogo (e a da rádio), inteira no cache "bolinho-musicas": toca sem internet. Depois, as cantadas
  // (dono, 25/Dez/2026: "Pode guardar as 10 cantadas também"). sozinho = atualização automática, sem o toque no botão
  function guardarMusicas(aoAndar, sozinho) {
    var O = window.Trilha && window.Trilha.offline;
    if (!O) return Promise.resolve({ feitas: 0, total: 0, sung: 0, sungTotal: 0 });
    var ids = Object.keys(O.FAVORITAS), sung = sungSongs(), all = ids.length + sung.length;
    return O.guardar(ids, function (i) { if (aoAndar) aoAndar(i, all); }).then(function (n) {
      return saveSung(sung, function (i) { if (aoAndar) aoAndar(ids.length + i, all); }, sozinho).then(function (k) { return { feitas: n, total: ids.length, sung: k, sungTotal: sung.length }; });
    });
  }
  // the sung songs live in the drawer of Purpurina Nova Era (CACHE_NOVAS in its sw.js): one copy for the game and for Bolinho FM
  var SUNG_DRAWER = 'purpurinanova-musicas-v1';
  function sungSongs() {
    var out = [];
    ((window.BolinhoBiblioteca || {}).jogos || []).forEach(function (j) { j.musicas.forEach(function (m) { var u = new URL(m.a, location.href).href; if (m.voz && out.indexOf(u) < 0) out.push(u); }); });
    return out;
  }
  function saveSung(urls, onStep, alone) {
    if (!window.caches || !urls.length) return Promise.resolve(0);
    var con = navigator.connection, may = navigator.onLine !== false && !(con && (con.saveData || (alone && con.type === 'cellular'))), done = 0;
    return caches.open(SUNG_DRAWER).then(function (c) {
      return urls.reduce(function (line, u, i) {
        return line.then(function () {
          onStep(i);
          return c.match(u).then(function (r) { return !!r || (may && fetch(u).then(function (resp) { return resp.status === 200 && c.put(u, resp).then(function () { return true; }); })); });
        }).then(function (ok) { if (ok) done++; }, function () { /* this one stays for the next time */ });
      }, Promise.resolve());
    }).then(function () { return done; }, function () { return done; });
  }
  // how many different songs of Bolinho FM are on the device (favorites, sung ones and the ones the games keep)
  function songsOnDevice() {
    if (!window.caches) return Promise.resolve(0);
    return caches.keys().then(function (names) {
      return Promise.all(names.filter(function (n) { return /musicas/.test(n); }).map(function (n) { return caches.open(n).then(function (c) { return c.keys(); }); }));
    }).then(function (lists) {
      var here = {}, ids = {};
      lists.forEach(function (l) { l.forEach(function (r) { here[r.url] = 1; }); });
      ((window.BolinhoBiblioteca || {}).jogos || []).forEach(function (j) { j.musicas.forEach(function (m) { if (here[new URL(m.a, location.href).href]) ids[m.id] = 1; }); });
      return Object.keys(ids).length;
    }).catch(function () { return 0; });
  }
  function marcar(card) {
    card.setAttribute('data-guardado', '');
    if (window.BolinhoCatalogo && BolinhoCatalogo.rede) BolinhoCatalogo.rede();
  }

  var sozinho = function () { return guardarTodos().then(function () { return guardarMusicas(null, true); }); };   // the shelf saving by itself; with the panel (below) it also tells the badge
  // ---------- painel "Todos os jogos" ----------
  var painel = document.getElementById('todos');
  if (painel && temSW) {
    painel.hidden = false;
    tri(painel.appendChild(document.createElement('b')), '📦 Todos os jogos neste aparelho', '📦 All games on this device', '📦 Todos los juegos en este dispositivo');
    var bGuardar = document.createElement('button');
    bGuardar.type = 'button'; bGuardar.className = 'forte';
    tri(bGuardar, '⬇ Guardar todos (jogar sem internet)', '⬇ Save them all (play offline)', '⬇ Guardar todos (jugar sin internet)');
    var bFila = document.createElement('button');
    bFila.type = 'button';
    tri(bFila, '📲 Instalar os ícones um por um', '📲 Install the icons one by one', '📲 Instalar los iconos uno por uno');
    var st = document.createElement('p');
    st.className = 'st';
    st.setAttribute('aria-live', 'polite');
    tri(st, 'Guardar todos: cada jogo passa a abrir sem internet. Instalar um por um: cada jogo ganha o próprio ícone na tela inicial (o navegador só deixa instalar um de cada vez).',
      'Save them all: every game will open without the internet. Install one by one: each game gets its own icon on the home screen (the browser only lets you install one at a time).',
      'Guardar todos: cada juego se abre sin internet. Instalar uno por uno: cada juego tiene su propio icono en la pantalla de inicio (el navegador solo deja instalar uno a la vez).');
    painel.appendChild(bGuardar); painel.appendChild(bFila); painel.appendChild(st);

    // ---------- the badge "ready without internet" at the top (docs/specs/estante-pronto-sem-internet.md) ----------
    var fimFila = /[?&]fila=fim\b/.test(location.search);
    function lingua() { return window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt'; }
    function nomeAqui(card) { var h = card.querySelector('h2'), n = h && (h.querySelector('.' + lingua()) || h.querySelector('.pt')); return ((n || h || {}).textContent || '').trim(); }
    // the shelf is the way to the games: its page, programs and styles have to be on the device too, all in its own drawer (sw.js lets a
    // file that failed go by). Promise<{ active, drawer, missing }>
    var RAIZ = new URL('./', location.href).href;
    function estante(regs) {
      var files = [RAIZ].concat([].map.call(document.querySelectorAll('script[src], link[rel="stylesheet"]'), function (x) { return (x.src || x.href).split('?')[0]; }).filter(function (u) { return u.indexOf(RAIZ) === 0; }));
      var out = { active: regs.some(function (r) { return r.active && r.scope === RAIZ; }), drawer: '', missing: files }, prefix = 'dgo-' + (RAIZ.replace(/\/$/, '').split('/').pop() || 'raiz') + '-v';
      if (!window.caches) { out.missing = []; return Promise.resolve(out); }
      return caches.keys().then(function (names) {
        return Promise.all(names.filter(function (n) { return n.indexOf(prefix) === 0; }).map(function (n) {
          return caches.open(n).then(function (c) { return Promise.all(files.map(function (f) { return c.match(f, { ignoreSearch: true }).then(function (r) { return r ? '' : f; }); })); })
            .then(function (l) { l = l.filter(Boolean); if (!out.drawer || l.length < out.missing.length) { out.drawer = n; out.missing = l; } });
        }));
      }).then(function () { return out; });
    }
    // downloads what the shelf does not have yet
    function completarEstante() {
      var see = function () { return navigator.serviceWorker.getRegistrations().then(estante); };
      if (navigator.onLine === false) return Promise.resolve();
      return see().then(function (e) { return e.active ? e : navigator.serviceWorker.register('sw.js').then(esperarAtivo).then(see); }).then(function (e) {
        if (!e.active || !e.drawer || !e.missing.length) return;
        return caches.open(e.drawer).then(function (c) { return Promise.all(e.missing.map(function (f) { return fetch(f, { cache: 'no-cache' }).then(function (r) { if (r.status === 200) return c.put(f, r); }).catch(function () {}); })); });
      }).catch(function () {});
    }
    // a game counts only when its keeper is active (sw-comum.js lets it be active only after the whole game arrived) and its page
    // is on the device (the keeper of Gera Sonhos is active even when its download failed)
    function estado() {
      return navigator.serviceWorker.getRegistrations().then(function (regs) {
        var ativos = {}, valem = instalaveis.filter(ligada), kept = [], missing = [];
        regs.forEach(function (r) { if (r.active) ativos[new URL(r.scope).pathname] = 1; });
        return Promise.all(valem.map(function (c) { return ativos[escopo(c)] ? paginaGuardada(c) : false; })).then(function (ok) {
          valem.forEach(function (c, i) { (ok[i] ? kept : missing).push(c); });
          return estante(regs);
        }).then(function (x) { return { total: valem.length, kept: kept, missing: missing, shelf: x.active && !x.missing.length }; });
      });
    }
    function completo(e) { return !e.missing.length && e.shelf; }
    function chave(e) { return e.missing.length + (e.shelf ? '' : '+'); }
    var barra = document.querySelector('.barra-topo'), selo = null, caixa = null, ultimo = null, ocupado = 0, curou = false, dito = '';
    var DESENHO = { ready: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', missing: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>' };
    if (barra) {
      selo = document.createElement('button'); selo.type = 'button'; selo.id = 'pronto'; selo.className = 'pronto'; selo.hidden = true;
      selo.setAttribute('aria-expanded', 'false'); selo.setAttribute('aria-controls', 'prontoInfo');
      selo.innerHTML = '<svg class="p-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg><span class="p-c"></span><span class="p-l"></span><span class="p-m"></span>';
      var radio = document.getElementById('btBiblioteca'); barra.insertBefore(selo, radio ? radio.nextSibling : barra.firstChild);
      caixa = document.createElement('div'); caixa.id = 'prontoInfo'; caixa.className = 'pronto-info'; caixa.hidden = true;
      barra.parentNode.insertBefore(caixa, barra.nextSibling);
      selo.addEventListener('click', function (e) { e.stopPropagation(); abrir(caixa.hidden); });
      document.addEventListener('click', function (e) { if (!caixa.hidden && !caixa.contains(e.target)) abrir(false); });
    }
    function abrir(sim) { if (!selo || !ultimo) return; caixa.hidden = !sim; selo.setAttribute('aria-expanded', sim ? 'true' : 'false'); if (sim) explicar(); }
    // s: ready | missing | saving | offline; a of b while saving
    function pintar(s, e, a, b) {
      if (!selo) return;
      var n = e.missing.length, t = e.total, curto, longo, nome;
      if (s === 'ready') {
        curto = ['Pronto', 'Ready', 'Listo']; longo = ['Pronto sem internet', 'Ready offline', 'Listo sin internet'];
        nome = ['Pronto para jogar sem internet: os ' + t + ' jogos estão guardados neste aparelho', 'Ready to play offline: all ' + t + ' games are saved on this device', 'Listo para jugar sin internet: los ' + t + ' juegos están guardados en este dispositivo'];
      } else if (s === 'saving') {
        curto = longo = [a + ' de ' + b, a + ' of ' + b, a + ' de ' + b];
        nome = ['Guardando os jogos para jogar sem internet: ' + a + ' de ' + b, 'Saving the games to play offline: ' + a + ' of ' + b, 'Guardando los juegos para jugar sin internet: ' + a + ' de ' + b];
      } else if (!n) {
        curto = longo = ['Quase', 'Almost', 'Casi'];
        nome = ['Falta guardar a estante para jogar sem internet', 'The shelf is still missing to play offline', 'Falta guardar la estantería para jugar sin internet'];
      } else {
        curto = longo = [(n === 1 ? 'Falta ' : 'Faltam ') + n, n + ' missing', (n === 1 ? 'Falta ' : 'Faltan ') + n];
        nome = [(n === 1 ? 'Falta 1 jogo' : 'Faltam ' + n + ' jogos') + ' para jogar sem internet', n + (n === 1 ? ' game is' : ' games are') + ' missing to play offline', (n === 1 ? 'Falta 1 juego' : 'Faltan ' + n + ' juegos') + ' para jugar sin internet'];
      }
      ultimo = { s: s, e: e, a: a, b: b };
      selo.setAttribute('data-state', s); selo.querySelector('.p-ic').innerHTML = DESENHO[s === 'ready' ? 'ready' : 'missing'];
      tri(selo.querySelector('.p-c'), curto[0], curto[1], curto[2]); tri(selo.querySelector('.p-l'), longo[0], longo[1], longo[2]);
      selo.setAttribute('aria-label', T(nome[0], nome[1], nome[2])); selo.hidden = false;
      selo.querySelector('.p-m').textContent = s === 'ready' || (s !== 'saving' && !n) ? '' : s === 'saving' ? a + '/' + b : n;
      caber();
      if (!caixa.hidden) explicar();
    }
    // the words of the badge leave (the drawing and the number stay) when they would squeeze the name of another button of the strip
    function caber() {
      if (!selo || selo.hidden) return;
      selo.classList.remove('mini');
      var fora = [].some.call(barra.querySelectorAll('button'), function (b) {
        if (!b.getClientRects().length) return false;
        var g = document.createRange(); g.selectNodeContents(b); return g.getBoundingClientRect().right > b.getBoundingClientRect().right;
      });
      selo.classList.toggle('mini', fora);
    }
    window.addEventListener('resize', caber);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(caber);
    function linha(classe) { var p = caixa.appendChild(document.createElement('p')); p.className = classe; return p; }
    function explicar() {
      var e = ultimo.e, s = ultimo.s, n = e.missing.length;
      caixa.textContent = '';
      if (s === 'ready') {
        tri(linha('pi-txt'), '✓ Os ' + e.total + ' jogos abrem sem internet neste aparelho.', '✓ All ' + e.total + ' games open without the internet on this device.', '✓ Los ' + e.total + ' juegos se abren sin internet en este dispositivo.');
        var net = cards.filter(function (c) { return c.hasAttribute('data-so-online') && ligada(c); }).map(nomeAqui).join(', ');
        if (net) tri(linha('pi-net'), 'Só funcionam com internet: ' + net + '.', 'These only work with the internet: ' + net + '.', 'Solo funcionan con internet: ' + net + '.');
        var som = linha('pi-mus');
        songsOnDevice().then(function (k) { if (k && som.parentNode) tri(som, '🎵 No Bolinho FM, ' + k + ' músicas tocam sem internet.', '🎵 On Rainy Day FM, ' + k + ' songs play offline.', '🎵 En Buñuelos FM, ' + k + ' canciones suenan sin internet.'); });
        return;
      }
      if (s === 'saving') { tri(linha('pi-txt'), '⬇ Guardando os jogos neste aparelho: ' + ultimo.a + ' de ' + ultimo.b + '…', '⬇ Saving the games on this device: ' + ultimo.a + ' of ' + ultimo.b + '…', '⬇ Guardando los juegos en este dispositivo: ' + ultimo.a + ' de ' + ultimo.b + '…'); return; }
      if (!n) tri(linha('pi-txt'), 'Os ' + e.total + ' jogos estão guardados, mas falta guardar esta página, a estante.', 'All ' + e.total + ' games are saved, but this page, the shelf, is not saved yet.', 'Los ' + e.total + ' juegos están guardados, pero falta guardar esta página, la estantería.');
      else tri(linha('pi-txt'), (n === 1 ? 'Falta 1 jogo' : 'Faltam ' + n + ' jogos') + ' para jogar sem internet:', n + (n === 1 ? ' game is' : ' games are') + ' missing to play offline:', (n === 1 ? 'Falta 1 juego' : 'Faltan ' + n + ' juegos') + ' para jugar sin internet:');
      // the button comes before the names: with many names the end of the box is under the radio on a small phone
      if (s === 'offline') tri(linha('pi-net'), 'Agora não há internet. Com internet, toque aqui de novo para guardar.', 'There is no internet right now. With the internet, tap here again to save them.', 'Ahora no hay internet. Con internet, toca aquí otra vez para guardarlos.');
      else if (!bGuardar.disabled) {
        var b = caixa.appendChild(document.createElement('button')); b.type = 'button'; b.className = 'pi-guardar';
        tri(b, '⬇ Guardar agora', '⬇ Save now', '⬇ Guardar ahora');
        b.addEventListener('click', function (ev) { ev.stopPropagation(); abrir(false); bGuardar.click(); });
      }
      if (!n) return;
      var ul = caixa.appendChild(document.createElement('ul')); ul.className = 'pi-lista';
      e.missing.forEach(function (c) { ul.appendChild(document.createElement('li')).textContent = nomeAqui(c); });
    }
    // the panel at the end of the page says the same as the badge
    function painelDiz(e) {
      var n = e.missing.length, antes = fimFila ? ['✓ Os ícones que você instalou estão na tela inicial do aparelho. ', '✓ The icons you installed are on your home screen. ', '✓ Los iconos que has instalado están en la pantalla de inicio. '] : ['', '', '']; dito = chave(e);
      if (bGuardar.disabled) return;
      if (completo(e)) {
        tri(bGuardar, '✓ Todos guardados', '✓ All saved', '✓ Todos guardados'); st.className = 'st ok';
        var show = function (k) {
          tri(st, antes[0] + '✓ Os ' + e.total + ' jogos já funcionam sem internet neste aparelho.' + (k ? ' 🎵 No Bolinho FM, ' + k + ' músicas também tocam sem internet.' : ''),
            antes[1] + '✓ All ' + e.total + ' games already work without the internet on this device.' + (k ? ' 🎵 On Rainy Day FM, ' + k + ' songs play offline too.' : ''),
            antes[2] + '✓ Los ' + e.total + ' juegos ya funcionan sin internet en este dispositivo.' + (k ? ' 🎵 En Buñuelos FM, ' + k + ' canciones también suenan sin internet.' : ''));
        }, count = function () { songsOnDevice().then(function (k) { if (k && !bGuardar.disabled && st.className === 'st ok' && dito === '0') show(k); }); };
        show(0);
        if (document.readyState === 'complete') count(); else window.addEventListener('load', count);
        return;
      }
      var quais = n <= 5 ? ': ' + e.missing.map(nomeAqui).join(', ') : '';
      tri(bGuardar, '⬇ Guardar todos (jogar sem internet)', '⬇ Save them all (play offline)', '⬇ Guardar todos (jugar sin internet)'); st.className = 'st';
      if (!n) {
        tri(st, antes[0] + 'Os jogos estão guardados, mas falta guardar a estante. Toque em "Guardar todos".', antes[1] + 'The games are saved, but the shelf is not saved yet. Tap "Save them all".', antes[2] + 'Los juegos están guardados, pero falta guardar la estantería. Toca "Guardar todos".');
        return;
      }
      tri(st, antes[0] + '⬇ ' + (n === 1 ? 'Falta ' : 'Faltam ') + n + ' de ' + e.total + ' jogos para jogar sem internet' + quais + '. Toque em "Guardar todos": cada jogo passa a abrir sem internet.',
        antes[1] + '⬇ ' + n + ' of ' + e.total + ' games ' + (n === 1 ? 'is' : 'are') + ' missing to play offline' + quais + '. Tap "Save them all": every game will open without the internet.',
        antes[2] + '⬇ ' + (n === 1 ? 'Falta ' : 'Faltan ') + n + ' de ' + e.total + ' juegos para jugar sin internet' + quais + '. Toca "Guardar todos": cada juego se abrirá sin internet.');
    }
    // looks again: what is kept, the badge and (when the number changed) the panel
    function conferir(sempre, calado) {
      return estado().then(function (e) {
        cards.forEach(function (c) { if (e.kept.indexOf(c) >= 0) c.setAttribute('data-guardado', ''); else if (instalaveis.indexOf(c) >= 0 && ligada(c)) c.removeAttribute('data-guardado'); });
        if (window.BolinhoCatalogo && BolinhoCatalogo.rede) BolinhoCatalogo.rede();
        if (!ocupado) { pintar(completo(e) ? 'ready' : navigator.onLine === false ? 'offline' : 'missing', e); if (!calado && (sempre === true || chave(e) !== dito)) painelDiz(e); }
        // only the shelf is missing: it completes itself, once per visit
        if (!ocupado && !e.missing.length && !e.shelf && !curou && navigator.onLine !== false) { curou = true; completarEstante().then(function () { conferir(); }); }
        return e;
      }).catch(function () { return null; });
    }
    function andar(guardados, total, agora) {
      if (ultimo) pintar('saving', ultimo.e, guardados, total);
      var lista = agora.join(', ');
      tri(st, '⬇ Guardando e atualizando: ' + guardados + ' de ' + total + ' prontos' + (lista ? ' · agora: ' + lista : '') + '…',
        '⬇ Saving and updating: ' + guardados + ' of ' + total + ' done' + (lista ? ' · now: ' + lista : '') + '…',
        '⬇ Guardando y actualizando: ' + guardados + ' de ' + total + ' listos' + (lista ? ' · ahora: ' + lista : '') + '…');
    }
    // the games first; the badge tells the result as soon as they end, and the songs come after. Promise<{ n, e }>
    function soJogos(mostrar, calado) {
      ocupado++;
      return guardarTodos(mostrar ? andar : null).then(function (n) {
        return completarEstante().then(function () { ocupado--; return conferir(mostrar && !calado, calado); }).then(function (e) { return { n: n, e: e }; });
      });
    }
    // the shelf saving by itself: the progress is seen only when something is missing (on a ready device it is only an update)
    sozinho = function () {
      if (navigator.onLine === false) return Promise.resolve();   // the internet may go between the opening and this moment
      return conferir().then(function (e) { return soJogos(!!e && !!e.missing.length); }).then(function () { return guardarMusicas(null, true); }).then(function () { return conferir(); });
    };
    ['online', 'offline', 'focus', 'pageshow'].forEach(function (t) { window.addEventListener(t, function () { conferir(); }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) conferir(); });
    if (window.BolinhoIdioma && BolinhoIdioma.aoMudar) BolinhoIdioma.aoMudar(function () { if (ultimo && selo && !selo.hidden) pintar(ultimo.s, ultimo.e, ultimo.a, ultimo.b); });
    if (window.SolverRecursos && SolverRecursos.aoMudar) SolverRecursos.aoMudar(function () { conferir(); });

    bGuardar.addEventListener('click', function () {
      try { localStorage.setItem(CH_SEMPRE, '1'); } catch (e) {}   // a partir daqui, o Bolinho mantém todos atualizados
      bGuardar.disabled = true;
      st.className = 'st';
      tri(bGuardar, '⏳ Atualizando…', '⏳ Updating…', '⏳ Actualizando…');
      fimFila = false; if (ultimo) pintar('saving', ultimo.e, 0, ultimo.e.total);
      var acabou = function () { bGuardar.disabled = false; conferir(false, true).then(function (e) { if (e) dito = chave(e); }); };   // the panel keeps what the saving just said
      soJogos(true, true).then(function (j) {
        return guardarMusicas(function (i, total) {
          tri(st, '🎵 Guardando as músicas: ' + (i + 1) + ' de ' + total + '…', '🎵 Saving the songs: ' + (i + 1) + ' of ' + total + '…', '🎵 Guardando las canciones: ' + (i + 1) + ' de ' + total + '…');
        }).then(function (m) { return { n: j.n, e: j.e, m: m }; });
      }).then(function (r) {
        var n = r.n, m = r.m, total = instalaveis.filter(ligada).length;
        var musicas = m.total ? ' 🎵 ' + m.feitas + ' de ' + m.total + ' músicas favoritas guardadas e ' + m.sung + ' de ' + m.sungTotal + ' cantadas: tocam até sem internet.' : '';
        var musicasEn = m.total ? ' 🎵 ' + m.feitas + ' of ' + m.total + ' favorite songs saved, and ' + m.sung + ' of ' + m.sungTotal + ' sung songs: they play even without the internet.' : '';
        var musicasEs = m.total ? ' 🎵 ' + m.feitas + ' de ' + m.total + ' canciones favoritas guardadas y ' + m.sung + ' de ' + m.sungTotal + ' cantadas: suenan incluso sin internet.' : '';
        bGuardar.disabled = false;
        if (n === total && r.e && !completo(r.e)) painelDiz(r.e);
        else if (n === total && m.feitas === m.total && m.sung === m.sungTotal) {
          st.className = 'st ok';
          tri(st, '✓ Pronto: os ' + n + ' jogos estão na última versão e funcionam sem internet neste aparelho. As músicas e as partes pesadas terminam de baixar sozinhas no Wi-Fi.' + musicas,
            '✓ All done: the ' + n + ' games are on the latest version and work without the internet on this device. The music and the bigger files finish downloading on their own over Wi-Fi.' + musicasEn,
            '✓ Listo: los ' + n + ' juegos están en la última versión y funcionan sin internet en este dispositivo. La música y las partes pesadas terminan de bajar solas con el Wi-Fi.' + musicasEs);
          tri(bGuardar, '✓ Todos guardados', '✓ All saved', '✓ Todos guardados');
        } else {
          tri(bGuardar, '⬇ Guardar todos (jogar sem internet)', '⬇ Save them all (play offline)', '⬇ Guardar todos (jugar sin internet)');
          tri(st, n + ' de ' + total + ' guardados e atualizados.' + musicas + ' Confira a internet e toque de novo para terminar.',
            n + ' of ' + total + ' saved and up to date.' + musicasEn + ' Check the internet and tap again to finish.',
            n + ' de ' + total + ' guardados y actualizados.' + musicasEs + ' Comprueba la conexión a internet y toca otra vez para terminar.');
        }
      }).then(acabou, acabou);
    });

    bFila.addEventListener('click', function () {
      // dentro do Bolinho instalado (janela de aplicativo) o Chrome não instala outro ícone: a barra do jogo aparece, mas
      // o toque não instala (dono, 19/Nov/2026, Samsung). Explica o caminho em vez de abrir o primeiro jogo.
      if (janelaDeApp()) {
        st.className = 'st';
        tri(st, '📲 Aqui dentro do aplicativo do Bolinho o celular não deixa instalar outros ícones. Abra o Chrome, digite solverone.com.br/kids e toque em "Instalar os ícones um por um" de lá.',
          '📲 Inside the Rainy Day Donuts app, the phone won\'t install other icons. Open Chrome, type solverone.com.br/kids and tap "Install the icons one by one" there.',
          '📲 Dentro de la app de Buñuelos de Lluvia, el móvil no deja instalar otros iconos. Abre Chrome, escribe solverone.com.br/kids y toca "Instalar los iconos uno por uno" desde allí.');
        return;
      }
      var fila = instalaveis.map(function (c) { return { nome: nomeDe(c), url: c.getAttribute('data-instalar') }; });
      try { localStorage.setItem('bolinho:fila', JSON.stringify(fila.slice(1))); } catch (e) {}
      location.href = fila[0].url + '?instalar=1&fila=1';
    });

    // already kept before? the badge and the panel say so without a tap
    conferir(true).then(function (e) {
      if (!e) return;
      // a device that had kept (almost) all of them before this rule existed: from now on the shelf keeps them up to date too
      var n = e.kept.length, jaSempre = false; try { jaSempre = localStorage.getItem(CH_SEMPRE) === '1'; } catch (err) {}
      if (!jaSempre && n >= e.total - 3 && n > 0) {
        try { localStorage.setItem(CH_SEMPRE, '1'); } catch (err2) {}
        if (navigator.onLine !== false && !comoApp) setTimeout(function () { sozinho(); }, 1500);
      }
    });

    // voltou do "Instalar um por um": o aviso dos ícones vem junto com a contagem (painelDiz)
    if (fimFila) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  }

  // com o Bolinho instalado, guarda todos sozinho. E quem já usou "Guardar todos" (dono, 19/Nov/2026: "se tiver internet,
  // o Bolinho já atualiza todos os jogos baixados"): toda vez que a estante abre com internet, cada jogo confere se há
  // versão nova e baixa por trás (a versão nova só entra inteira, sw-comum.js); jogo novo na estante também é guardado.
  var comoApp = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
  var sempre = false; try { sempre = localStorage.getItem(CH_SEMPRE) === '1'; } catch (e) {}
  if ((comoApp || sempre) && navigator.onLine !== false) window.addEventListener('load', function () {
    setTimeout(function () { sozinho(); }, 1500);   // depois de a estante aparecer
  });
  window.addEventListener('appinstalled', function () { sozinho(); });
})();
