/* Rabiscolândia — telas, barra de ferramentas, painéis, colinha, Meus desenhos, mão na câmera, foto e instalar.
   O desenho em si é do motor (pintura.js); a folha esperta (girar, zoom) é da folha.js; a TV é do tv.js.
   Guarda só neste aparelho: preferências em localStorage ("rabiscolandia.pref") e os desenhos em IndexedDB
   (banco "rabiscolandia"). Nada vai para a internet. */
(function () {
  'use strict';
  var APP_VERSION = '0.1.30';
  var $ = function (id) { return document.getElementById(id); };
  var F = window.DesenhoFolha, P = window.DesenhoPaginas || { LISTA: [], CATEGORIAS: [] }, Pt = window.DesenhoPintura;
  var Som = window.DesenhoSom || { iniciar: function () {}, musica: function () {}, musicaLigada: function () { return false; }, efeito: function () {}, efeitos: function () {}, efeitosLigados: function () { return false; }, proxima: function () {}, nomeAtual: function () { return ''; } };
  var UA = navigator.userAgent || '';
  var TV = /[?&]tv=auto\b/.test(location.search) || /Web0S|webOS|Tizen|SmartTV|SMART-TV|HbbTV|BRAVIA|AFT[A-Z]|CrKey|GoogleTV/i.test(UA);
  var TOQUE = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  var CALMO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function tipoAparelho() {
    if (TV) return 'tv';
    if (!TOQUE) return 'computador';
    var menor = Math.min(screen.width || innerWidth, screen.height || innerHeight);
    return menor < 600 ? 'celular' : 'tablet';
  }
  if (TV) document.documentElement.classList.add('tv');
  if (TOQUE) document.documentElement.classList.add('toque');

  function ler(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var pref = ler('rabiscolandia.pref', null) || {};
  // idioma: o escolhido na estante (../idioma.js: português, inglês ou espanhol); o jogo não guarda mais o seu
  var lingua = window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt';
  delete pref.lingua;
  if (typeof pref.musica !== 'boolean') pref.musica = true;
  if (typeof pref.efeitos !== 'boolean') pref.efeitos = true;
  pref.feitas = pref.feitas || {};
  pref.tour = pref.tour || {};
  if (typeof pref.voz !== 'boolean') pref.voz = true;
  function salvarPref() { gravar('rabiscolandia.pref', pref); }

  // ---------- idioma ----------
  function t(pt, en, es) { return lingua === 'en' ? en : lingua === 'es' && es != null ? es : pt; }
  function N(x) { return x ? t(x.pt, x.en, x.es) : ''; }
  function traduzir() {
    document.documentElement.lang = lingua === 'en' ? 'en' : lingua === 'es' ? 'es' : 'pt-BR';
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = t(p[0], p[1], p[2]); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-rotulo]'), function (el) { var p = el.getAttribute('data-rotulo').split('|'); el.setAttribute('aria-label', t(p[0], p[1], p[2])); });
    $('ctrlNome').placeholder = t('Ex.: Ana', 'e.g. Ana', 'Ej.: Ana');
    $('versao').textContent = t('Versão ', 'Version ', 'Versión ') + APP_VERSION + t(' · Músicas gravadas: Kevin MacLeod (incompetech.com), CC BY', ' · Recorded music: Kevin MacLeod (incompetech.com), CC BY', ' · Música grabada: Kevin MacLeod (incompetech.com), CC BY');
  }

  // ---------- telas e o botão Voltar do celular ----------
  var atual = 'entrada', pilha = [], ignorar = 0, janelaAberta = false, aposFechar = null;
  function mostrar(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.tela'), function (s) { s.classList.toggle('ativa', s.id === id); });
    var saiu = atual, saved = null; atual = id; window.scrollTo(0, 0);
    if (saiu === 'pintar' && id !== 'pintar') saved = sairDoPintar();
    if (id === 'menu') { if (saved) saved.then(contarMeus); else contarMeus(); }
    if (id === 'meus') listaMeus();
    if (id === 'livro') listaLivro();
    if (id === 'pintar') entrarNoPintar();
    if (window.DesenhoTV && DesenhoTV.aoMostrar) DesenhoTV.aoMostrar(id, saiu);
    setTimeout(focarPrimeiro, 30);
  }
  function ir(id) { if (id === atual) return; pilha.push(atual); try { history.pushState({ desenho: pilha.length }, ''); } catch (e) { /* sem histórico */ } mostrar(id); }
  function voltar() { if (pilha.length) history.back(); else mostrar('menu'); }
  window.addEventListener('popstate', function () {
    if (ignorar) { ignorar--; if (aposFechar) { var fn = aposFechar; aposFechar = null; fn(); } return; }
    if (window.DesenhoTour && DesenhoTour.aberto()) { tourNoHistorico = false; DesenhoTour.terminar(true); return; }   // Voltar do celular fecha só o passo a passo
    if (janelaAberta) { fecharJanela(); return; }
    if (!$('painel').hidden) { fecharPainel(true); return; }
    if (!$('vidaFaixa').hidden) { closeLife(true); return; }
    if (pilha.length) mostrar(pilha.pop());
  });
  Array.prototype.forEach.call(document.querySelectorAll('.voltar'), function (b) { b.addEventListener('click', voltar); });
  function focarPrimeiro() { if (TOQUE && !TV) return; var el = document.querySelector('.tela.ativa button:not([hidden]):not(:disabled)'); if (el) el.focus(); }

  if (window.SolverRecursos && !SolverRecursos.ligado('rabiscolandia', true)) { mostrar('desligado'); $('desligado').hidden = false; traduzir(); return; }

  // ---------- aviso rápido e janela ----------
  var tAviso = null;
  function aviso(txt, ms) { var a = $('aviso'); a.textContent = txt; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(function () { a.hidden = true; }, ms || 2200); }
  var onWindowClose = null;
  function abrirJanela(o) {
    $('janelaTitulo').textContent = o.titulo || ''; $('janelaTexto').textContent = o.texto || ''; $('janelaTexto').hidden = !o.texto;
    var img = $('janelaImg'); img.hidden = !o.img; if (o.img) { img.src = o.img; img.alt = o.alt || ''; }
    var film = $('janelaFilme'); film.innerHTML = ''; film.hidden = !o.film; if (o.film) o.film.forEach(function (el) { film.appendChild(el); }); onWindowClose = o.onClose || null;
    var caixa = $('janelaBotoes'); caixa.innerHTML = '';
    o.botoes.forEach(function (b) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = b.classe || 'medio'; bt.textContent = b.t;
      bt.addEventListener('click', function () { if (b.ficar) { b.fn(); return; } fecharPeloBotao(b.fn); });
      caixa.appendChild(bt);
    });
    $('janela').hidden = false;
    if (!janelaAberta) { janelaAberta = true; try { history.pushState({ janela: 1 }, ''); } catch (e) { /* ok */ } }
    setTimeout(function () { var p = caixa.querySelector('button'); if (p) p.focus(); }, 30);
  }
  function fecharJanela() { $('janela').hidden = true; janelaAberta = false; var img = $('janelaImg'); if (img.src && img.src.indexOf('blob:') === 0) URL.revokeObjectURL(img.src); img.removeAttribute('src'); $('janelaFilme').innerHTML = ''; var fn = onWindowClose; onWindowClose = null; if (fn) fn(); }
  function fecharPeloBotao(fn) { if (!janelaAberta) { if (fn) fn(); return; } fecharJanela(); ignorar++; aposFechar = fn || null; history.back(); }

  // ---------- som ----------
  // música gravada começando: mostra nome e autor (a licença CC BY pede o crédito) — só quando a pessoa está desenhando
  if (Som.aoTrocar) Som.aoTrocar(function (nome, gravada) { if (gravada && (atual === 'pintar' || atual === 'menu')) aviso('🎵 ' + nome, 3500); });
  function aplicarSom() {
    Som.efeitos(pref.efeitos); Som.musica(pref.musica);
    $('btMusica').textContent = pref.musica ? '🎵' : '🔇'; $('btMusica').setAttribute('aria-pressed', pref.musica ? 'true' : 'false');
    $('btMusica2').querySelector('i').textContent = pref.musica ? '🎵' : '🔇'; $('btMusica2').setAttribute('aria-pressed', pref.musica ? 'true' : 'false');
    $('btEfeitos').textContent = pref.efeitos ? '🔊' : '🔈';
  }
  function trocarMusica() { pref.musica = !pref.musica; salvarPref(); aplicarSom(); aviso(pref.musica ? t('🎵 Música ligada', '🎵 Music on', '🎵 Música encendida') + (Som.nomeAtual() ? ': ' + Som.nomeAtual() : '') : t('🔇 Música desligada', '🔇 Music off', '🔇 Música apagada')); }
  $('btMusica').addEventListener('click', trocarMusica);
  $('btMusica2').addEventListener('click', function () { abrirPainel('musica'); });
  if (Som.aoAvisar) Som.aoAvisar(function (o) {
    if (o.tipo === 'toque') aviso(t('Toque na tela para a música começar 🎵', 'Tap the screen to start the music 🎵', 'Toca la pantalla para que empiece la música 🎵'), 3000);
    if (o.tipo === 'soApp') aviso(t('As músicas gravadas não estão abrindo (internet?). Tocando as do app 🎵', 'Recorded songs are not loading (internet?). Playing the app songs 🎵', 'Las canciones grabadas no cargan (¿internet?). Sonando las del juego 🎵'), 3500);
    if (painelAberto === 'musica') renderPainel('musica');
  });
  $('btEfeitos').addEventListener('click', function () { pref.efeitos = !pref.efeitos; salvarPref(); aplicarSom(); Som.efeito('toque'); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button') && !e.target.closest('.cor, .num, .emoji')) Som.efeito('toque'); }, true);

  // ---------- entrada e menu ----------
  $('btEntrar').addEventListener('click', function () {
    Som.iniciar(); aplicarSom(); telaCheia();
    if (/[?&]tv=auto\b/.test(location.search) && window.DesenhoTV) { mostrar('menu'); DesenhoTV.virarTV(); return; }
    mostrar('menu');
  });
  if (window.Trilha && Trilha.podeTocarJa && Trilha.podeTocarJa()) { Som.iniciar(); aplicarSom(); }   // aberto pelo Bolinho, já começa com música (dono, 20/Nov/2026); senão, no primeiro toque, como antes
  function telaCheia() {
    if (tipoAparelho() !== 'celular') return;
    var d = document, el = d.documentElement;
    try { if (!(d.fullscreenElement || d.webkitFullscreenElement)) { var p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : (el.webkitRequestFullscreen && el.webkitRequestFullscreen()); if (p && p.catch) p.catch(function () {}); } } catch (e) { /* sem tela cheia */ }
  }
  // trocaram o idioma na estante (noutra aba): traduz o que está à vista
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function (c) { lingua = c; traduzir(); if (atual === 'livro') listaLivro(); if (atual === 'pintar' && motor) { montarBarra(); var pg = motor.pagina(); $('tituloPintar').textContent = pg ? N(pg) : t('Desenho livre', 'Free drawing', 'Dibujo libre'); } });
  $('btAjuda').addEventListener('click', function () { var a = $('ajuda'); a.hidden = !a.hidden; this.setAttribute('aria-expanded', a.hidden ? 'false' : 'true'); });
  $('btLivre').addEventListener('click', function () { abrirLivre(); });
  $('btLivro').addEventListener('click', function () { livroModo = 'colorir'; ir('livro'); });
  $('btNumeros').addEventListener('click', function () { livroModo = 'numeros'; ir('livro'); });
  $('btComMao').addEventListener('click', function () { abrirLivre(); setTimeout(function () { ligarMao(true); }, 300); });
  $('btMeus').addEventListener('click', function () { ir('meus'); });
  $('btTV').addEventListener('click', function () { ir('tvEscolha'); });
  $('btTVMao').addEventListener('click', function () { abrirLivre(); setTimeout(function () { ligarMao(true); }, 300); });

  // ---------- livro de colorir / pintar por números ----------
  var livroModo = 'colorir', livroCat = 'todas', book = null;   // book: which pictures are started, once read
  function listaLivro() {
    $('livroTitulo').textContent = livroModo === 'numeros' ? t('🔢 Pintar por números', '🔢 Paint by numbers', '🔢 Pintar por números') : t('📚 Livro de colorir', '📚 Coloring book', '📚 Libro para colorear');
    var cats = $('livroCats'); cats.innerHTML = '';
    [{ id: 'todas', ico: '🌟', pt: 'Todos', en: 'All', es: 'Todos' }].concat(P.CATEGORIAS || []).forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', c.id === livroCat ? 'true' : 'false');
      b.textContent = (c.ico ? c.ico + ' ' : '') + N(c);
      b.addEventListener('click', function () { livroCat = c.id; listaLivro(); });
      cats.appendChild(b);
    });
    var g = $('livroGrade'); g.innerHTML = '';
    P.LISTA.filter(function (p) { return livroCat === 'todas' || p.cat === livroCat; }).forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'carta';
      var feita = pref.feitas[p.id + ':' + livroModo];
      var c = Pt.miniaturaPagina(p, 220, feita ? p.cores : null); c.setAttribute('aria-hidden', 'true');
      b.appendChild(c);
      var nm = document.createElement('span'); nm.className = 'nome'; nm.textContent = N(p); b.appendChild(nm);
      if (feita) { var f = document.createElement('span'); f.className = 'feito'; f.textContent = '✓'; b.appendChild(f); }
      b.dataset.page = p.id;
      b.addEventListener('click', function () { book.then(function (started) { if (started[p.id]) abrirGuardado(started[p.id]); else abrirPagina(p, livroModo, -1); }); });
      g.appendChild(b);
    });
    showStarted();
  }
  /* 📚 a picture already started shows what was painted, and goes on from there (docs/specs/livro-comecado-e-amostras.md) */
  function showStarted() {
    var mode = livroModo, mine = book = (again || saving || Promise.resolve()).then(todosMeus).then(function (l) {
      var started = {}; l.forEach(function (d) { if (d.estado.modo === mode && pageOf(d) && !started[d.estado.pagina] && unfinished(d)) started[d.estado.pagina] = d; });
      return started;
    });
    mine.then(function (started) {
      if (mine !== book || atual !== 'livro') return;
      Array.prototype.forEach.call($('livroGrade').querySelectorAll('.carta'), function (old) { var d = started[old.dataset.page]; if (d) startCard(old, d); });
    });
  }
  function startCard(old, d) {
    var p = pageOf(d), focus = document.activeElement === old, card = document.createElement('div'), img = document.createElement('img'), go = document.createElement('b'), fresh = document.createElement('button');
    card.className = 'carta started'; old.className = 'go-on'; img.src = d.mini || ''; img.alt = ''; if (d.mini) old.replaceChild(img, old.firstChild);
    go.textContent = t('▶ Continuar', '▶ Continue', '▶ Seguir'); old.appendChild(go);
    fresh.type = 'button'; fresh.className = 'fresh'; fresh.textContent = t('📄 Folha nova', '📄 New sheet', '📄 Hoja nueva'); fresh.addEventListener('click', function () { abrirPagina(p, d.estado.modo, -1); });
    old.parentNode.replaceChild(card, old); card.appendChild(old); card.appendChild(fresh); if (focus) old.focus();
  }

  // ---------- Meus desenhos (IndexedDB) ----------
  var MAX_MEUS = 40, banco = null;
  function abrirBanco() {
    if (banco) return banco;
    banco = new Promise(function (ok, falha) {
      if (!window.indexedDB) { falha(new Error('sem-indexeddb')); return; }
      var r = indexedDB.open('rabiscolandia', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('desenhos', { keyPath: 'id' }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { falha(r.error); };
    });
    banco.catch(function () { banco = null; });
    return banco;
  }
  function loja(modo, fn) { return abrirBanco().then(function (db) { return new Promise(function (ok, falha) { var tx = db.transaction('desenhos', modo), st = tx.objectStore('desenhos'), r = fn(st); tx.oncomplete = function () { ok(r && r.result); }; tx.onerror = function () { falha(tx.error); }; }); }); }
  function todosMeus() { return loja('readonly', function (st) { return st.getAll(); }).then(function (l) { return (l || []).sort(function (a, b) { return b.quando - a.quando; }); }).catch(function () { return []; }); }
  function contarMeus() { return todosMeus().then(function (l) { $('qtdMeus').textContent = l.length; showLast(l.filter(unfinished)[0] || null); }); }
  /* ▶ the last drawing, in the menu (docs/specs/continuar-e-festa.md) */
  var last = null;
  function pageOf(d) { return P.LISTA.filter(function (p) { return p.id === d.estado.pagina; })[0] || null; }
  function unfinished(d) { var p; return d.estado.modo !== 'numeros' || (!!(p = pageOf(d)) && d.estado.feitos.length < p.formas.length); }
  function showLast(d) {
    last = d; $('btContinuar').hidden = !d; $('btContinuar').parentNode.classList.toggle('has-last', !!d); if (!d) return;
    var img = $('btContinuar').querySelector('img'), p = pageOf(d); img.hidden = !d.mini; if (d.mini) img.src = d.mini;
    $('continuarNome').textContent = p ? N(p) : t('Desenho livre', 'Free drawing', 'Dibujo libre');
  }
  $('btContinuar').addEventListener('click', function () { (again || saving || Promise.resolve()).then(function () { if (last && atual === 'menu') abrirGuardado(last); }); });
  function listaMeus() {
    todosMeus().then(function (l) {
      var g = $('meusGrade'); g.innerHTML = ''; $('meusVazio').hidden = l.length > 0;
      l.forEach(function (d) {
        var b = document.createElement('div'); b.className = 'carta';
        var abrir = document.createElement('button'); abrir.type = 'button'; abrir.style.cssText = 'background:none;width:100%;display:grid;gap:6px';
        var img = document.createElement('img'); img.src = d.mini || ''; img.alt = d.titulo || ''; abrir.appendChild(img);
        var nm = document.createElement('span'); nm.className = 'nome'; nm.textContent = d.titulo || ''; abrir.appendChild(nm);
        abrir.addEventListener('click', function () { abrirGuardado(d); });
        var x = document.createElement('button'); x.type = 'button'; x.className = 'apagar'; x.textContent = '🗑️'; x.setAttribute('aria-label', t('Apagar', 'Delete', 'Borrar'));
        x.addEventListener('click', function () {
          abrirJanela({ titulo: t('Apagar este desenho?', 'Delete this drawing?', '¿Borrar este dibujo?'), img: d.mini, botoes: [
            { t: t('🗑️ Apagar', '🗑️ Delete', '🗑️ Borrar'), fn: function () { loja('readwrite', function (st) { return st.delete(d.id); }).then(listaMeus); } },
            { t: t('Não', 'No', 'No') }] });
        });
        b.appendChild(abrir); b.appendChild(x); g.appendChild(b);
      });
    });
  }
  var atualId = null, tSalvar = null, saving = null, again = null;
  function idNovo() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function agendarSalvar() { clearTimeout(tSalvar); tSalvar = setTimeout(salvarAgora, 2500); }
  function salvarAgora() {
    clearTimeout(tSalvar);
    if (saving) return again || (again = saving.then(function () { again = null; return salvarAgora(); }));   // what was done meanwhile is kept too
    if (!motor || motor.vazio()) return Promise.resolve();
    var e = motor.estado(), pag = motor.pagina(), id = atualId || (atualId = idNovo());
    var titulo = pag ? N(pag) : t('Desenho livre', 'Free drawing', 'Dibujo libre');
    var mini; try { mini = motor.miniatura(300); } catch (x) { mini = ''; }
    var d = { id: id, quando: Date.now(), titulo: titulo, mini: mini, estado: e, pintura: null };
    if (unfinished(d)) showLast(d);                                // already in the menu when it opens: nothing jumps under the finger
    saving = motor.pinturaBlob().then(function (blob) {
      d.pintura = blob; return loja('readwrite', function (st) { return st.put(d); });
    }).then(function () { return todosMeus(); }).then(function (l) {
      if (l.length > MAX_MEUS) return loja('readwrite', function (st) { l.slice(MAX_MEUS).forEach(function (d) { st.delete(d.id); }); });
    }).catch(function () { /* sem espaço: segue sem guardar */ }).then(function () { saving = null; });
    return saving;
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && atual === 'pintar') salvarAgora(); });
  window.addEventListener('pagehide', function () { if (atual === 'pintar') salvarAgora(); });
  function abrirGuardado(d) {
    var pag = pageOf(d);
    preparar(function () {
      atualId = d.id;
      motor.carregar(d.estado, d.pintura, pag).then(function () { depoisDeAbrir(); });
    });
  }

  // ---------- pintar ----------
  var motor = null;
  var CORES = ['#ff4f6d', '#e63946', '#ff8a3d', '#ffd23f', '#fff3a3', '#7ed957', '#2a9d8f', '#3ee8ff', '#3a86ff', '#1d3557', '#8338ec', '#ff70d9', '#ffc8dd', '#f4a261', '#8b5a2b', '#ffe0c2', '#000000', '#7d8597', '#ffffff'];
  var TAMANHOS = [6, 14, 26, 46, 80];
  function criarMotor() {
    if (motor) return;
    motor = Pt.criar($('tela'), {
      calmo: CALMO,
      aoMudar: function () { cancelParty(); showSteps(); if (motor.modo() === 'numeros') atualizarPaleta(); updateLifeButton(); if (!$('vidaFaixa').hidden) renderLife(); agendarSalvar(); },
      aoNumero: function (ok, n, terminouCor) {
        if (!ok) { Som.efeito('erro'); var b = document.querySelector('.num[data-n="' + n + '"]'); if (b && !CALMO && b.animate) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 400); aviso(t('Essa área é a cor ', 'That area is color ', 'Esa parte es del color ') + n + ' 🎨', 1400); return; }
        Som.efeito('acerto');
        if (terminouCor) { var prox = proximaCorQueFalta(); if (prox) { motor.numero(prox); atualizarPaleta(); } }
      },
      aoTerminar: function () {
        Som.efeito('festa'); var p = motor.pagina(); if (p) { pref.feitas[p.id + ':numeros'] = 1; salvarPref(); }
        clearTimeout(tParty); tParty = setTimeout(partyWindow, CALMO ? 900 : 5400); if (!CALMO) tPartySound = setTimeout(function () { Som.efeito('festa'); }, 2600);
      },
      aoBalde: function () { Som.efeito('balde'); }, aoAdesivo: function () { Som.efeito('adesivo'); },
      aoApagarObjeto: function () { Som.efeito('apagar'); },
      aoTocar: function () { if (tParty) partyWindow(); if (!$('painel').hidden) fecharPainel(); },
      onLifePick: function (some, circled) { if (some) Som.efeito(circled ? 'adesivo' : 'toque'); renderLife(); }
    });
    window.DesenhoMotor = motor;
  }
  /* 🎉 the end of a paint by numbers: the drawing dances (motor.festejar), and then the window. Leaving, undoing or ✨ ends it */
  var tParty = null, tPartySound = null;
  function cancelParty() { if (!tParty) return; clearTimeout(tParty); clearTimeout(tPartySound); tParty = null; motor.endParty(); }
  function partyWindow() {
    cancelParty(); if (atual !== 'pintar' || janelaAberta || !$('painel').hidden || (window.DesenhoTour && DesenhoTour.aberto())) return;
    abrirJanela({ titulo: t('🎉 Ficou lindo!', '🎉 It looks great!', '🎉 ¡Te ha quedado precioso!'), img: motor.miniatura(600), botoes: [{ t: t('✨ Dar vida', '✨ Bring to life', '✨ Dar vida'), fn: openLife }, { t: t('📸 Salvar foto', '📸 Save photo', '📸 Guardar foto'), fn: tirarFoto }, { t: t('Continuar', 'Continue', 'Seguir') }] });
  }
  function preparar(fn) { criarMotor(); cancelParty(); fecharPainel(true); closeLife(true); if (atual !== 'pintar') ir('pintar'); else entrarNoPintar(); requestAnimationFrame(function () { aplicarLado(); if (again) again.then(fn); else fn(); }); }   // a save still in line reads the sheet: only then the other drawing opens
  function abrirLivre() { preparar(function () { atualId = null; motor.livre(); depoisDeAbrir(); }); }
  function abrirPagina(p, modo, vi) {
    preparar(function () {
      atualId = null; motor.abrirPagina(p, modo, vi);
      if (modo === 'colorir') motor.ferramenta({ pincel: 'balde', cor: p.cores[0] });
      depoisDeAbrir();
      if (modo === 'numeros') setTimeout(function () { if (!motor.numerosVisiveis()) { $('avisoPerto').hidden = false; setTimeout(function () { $('avisoPerto').hidden = true; }, 4000); } }, 400);
    });
  }
  function depoisDeAbrir() {
    var pag = motor.pagina(), m = motor.modo();
    $('tituloPintar').textContent = pag ? N(pag) : t('Desenho livre', 'Free drawing', 'Dibujo libre');
    $('btColinha').hidden = !pag; $('btVariacao').hidden = !pag; $('btDica').hidden = m !== 'numeros'; $('btLinha').hidden = m !== 'colorir';
    showLines(); showMirror(); colinha(false); montarBarra(); motor.fit(); showSteps();
    // primeira vez neste jeito de brincar: o Rabisquinho aparece sozinho e ensina (na TV, só pelo ❓)
    var qual = tourDe(m);
    if (!TV && !pref.tour[qual]) setTimeout(function () { if (atual === 'pintar' && !(window.DesenhoTour && DesenhoTour.aberto())) comecarTour(qual); }, 700);
  }
  /* ---------- passo a passo com o Rabisquinho (tour.js): balões animados, lidos em voz alta ---------- */
  function tourDe(m) { return m === 'numeros' ? 'numeros' : m === 'colorir' ? 'colorir' : 'livre'; }
  function comecarTour(qual) {
    if (!window.DesenhoTour) return;
    fecharPainel(true); closeLife();
    pref.tour[qual] = 1; salvarPref();   // já viu (mesmo que saia no meio): não abre sozinho de novo
    if (!tourNoHistorico) { tourNoHistorico = true; try { history.pushState({ tour: 1 }, ''); } catch (e) { /* ok */ } }
    DesenhoTour.comecar(qual, { t: t, lingua: lingua, voz: pref.voz, aoMudarVoz: function (v) { pref.voz = v; salvarPref(); },
      aoTerminar: function () { if (tourNoHistorico) { tourNoHistorico = false; ignorar++; history.back(); } } });
  }
  var tourNoHistorico = false;
  $('btTour').addEventListener('click', function () { if (motor) comecarTour(tourDe(motor.modo())); });
  $('btAprender').addEventListener('click', function () { pref.tour.livre = 0; abrirLivre(); });
  function entrarNoPintar() { if (motor) { motor.iniciar(); aplicarLado(); } }
  function sairDoPintar() {
    if (window.DesenhoTour) { DesenhoTour.terminar(true); tourNoHistorico = false; } cancelParty(); var saved = salvarAgora(); fecharPainel(true); closeLife(true); if (motor) motor.parar(); desligarMao(); return saved; }
  // navegação padrão (../navegacao.js): 🏠 Início volta ao menu de qualquer tela (fecha antes o passo a passo, o painel e a
  // janela, e tira do histórico as telas de dentro); o ← do Controle continua voltando um passo; 🚪 Saída sai do jogo
  function irAoMenu() {
    if (janelaAberta) { fecharPeloBotao(irAoMenu); return; }
    var extra = (tourNoHistorico ? 1 : 0) + (painelNoHistorico ? 1 : 0) + (lifeInHistory ? 1 : 0);
    tourNoHistorico = false; painelNoHistorico = false; lifeInHistory = false;
    if (window.DesenhoTour && DesenhoTour.aberto()) DesenhoTour.terminar(true);
    fecharPainel(true);
    var i = pilha.lastIndexOf('menu'), n = extra + (i < 0 ? 0 : pilha.length - i);
    if (i >= 0) pilha = pilha.slice(0, i);
    if (n) { ignorar++; history.go(-n); }
    mostrar('menu');
  }
  if (window.BolinhoNav) BolinhoNav.iniciar({ jogo: 'rabiscolandia',
    noInicio: function () { return atual === 'entrada' || atual === 'menu' || atual === 'desligado'; }, irParaInicio: irAoMenu,
    emAndamento: function () { return atual === 'pintar'; }, esconder: function () { return TV; } });
  $('btDesfazer').addEventListener('click', function () { if (motor && motor.desfazer()) Som.efeito('desfazer'); });
  $('btRefazer').addEventListener('click', function () { if (motor && motor.refazer()) Som.efeito('pincel'); });
  function showSteps() { $('btDesfazer').disabled = !motor.podeDesfazer(); $('btRefazer').disabled = !motor.podeRefazer(); }
  // 🦋 what is drawn on one side of the line shows on the other (docs/specs/toque-certo-e-espelho.md)
  function showMirror() { $('btEspelho').hidden = motor.modo() !== 'livre'; $('btEspelho').setAttribute('aria-pressed', motor.mirror() ? 'true' : 'false'); }
  $('btEspelho').addEventListener('click', function () {
    var on = motor.mirror(!motor.mirror()); showMirror(); Som.efeito('toque');
    aviso(on ? t('Desenhe de um lado da linha: o outro lado se desenha sozinho! 🦋', 'Draw on one side of the line: the other side draws itself! 🦋', '¡Dibuja a un lado de la línea: el otro lado se dibuja solo! 🦋')
      : t('Espelho desligado', 'Mirror off', 'Espejo apagado'), on ? 3200 : 1400);
  });
  $('btZoomMais').addEventListener('click', function () { motor.zoom(1.4); });
  $('btZoomMenos').addEventListener('click', function () { motor.zoom(1 / 1.4); });
  $('btAjustar').addEventListener('click', function () { motor.ajustar(); });
  $('btDica').addEventListener('click', function () { if (!motor.dica()) aviso(t('Essa cor já está pronta! Escolha outra 🎨', 'This color is done! Pick another 🎨', '¡Ese color ya está listo! Elige otro 🎨')); });
  $('btLimpar').addEventListener('click', function () {
    abrirJanela({ titulo: t('Começar de novo?', 'Start over?', '¿Empezar de nuevo?'), texto: t('Tudo some, mas dá para desfazer com ↩.', 'Everything goes away, but ↩ brings it back.', 'Todo desaparece, pero ↩ lo trae de vuelta.'), botoes: [
      { t: t('🗑️ Limpar a folha', '🗑️ Clear the page', '🗑️ Limpiar la hoja'), fn: function () { motor.limpar(); Som.efeito('apagar'); } },
      { t: t('📄 Desenho novo', '📄 New drawing', '📄 Dibujo nuevo'), fn: function () { salvarAgora(); var p = motor.pagina(); if (p) abrirPagina(p, motor.modo(), motor.varIdx()); else abrirLivre(); } },
      { t: t('Não', 'No', 'No') }] });
  });
  $('btFoto').addEventListener('click', tirarFoto);
  function tirarFoto() {
    Som.efeito('foto');
    motor.foto(2048).then(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob), botoes = fileButtons(blob, url, 'png');
      if (canRecord()) botoes.push({ t: t('🎬 Gravar vídeo', '🎬 Record video', '🎬 Grabar vídeo'), fn: recordVideo });
      botoes.push({ t: t('Fechar', 'Close', 'Cerrar') });
      abrirJanela({ titulo: t('📸 Seu desenho', '📸 Your drawing', '📸 Tu dibujo'), img: url, alt: t('Seu desenho', 'Your drawing', 'Tu dibujo'), botoes: botoes });
    });
  }
  // save and share, the same for the photo and the video
  function fileButtons(blob, url, ext) {
    var nome = 'rabiscolandia-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.' + ext;
    var botoes = [{ t: t('💾 Salvar no aparelho', '💾 Save to device', '💾 Guardar en el dispositivo'), ficar: true, fn: function () { var a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); aviso(t('Salvo! Veja em Downloads.', 'Saved! Check Downloads.', '¡Guardado! Míralo en Descargas.')); } }];
    var arq = null; try { arq = new File([blob], nome, { type: blob.type }); } catch (e) { /* navegador velho */ }
    if (arq && navigator.canShare && navigator.canShare({ files: [arq] })) botoes.push({ t: t('📤 Compartilhar', '📤 Share', '📤 Compartir'), ficar: true, fn: function () { navigator.share({ files: [arq], title: 'Rabiscolândia' }).catch(function () {}); } });
    return botoes;
  }

  // ---------- 🎬 video of the living drawing (video.js + motor.film; docs/specs/video-do-desenho.md) ----------
  function canRecord() { return !TV && !!window.DesenhoVideo && DesenhoVideo.supported() && motor.life.moves(); }
  function recordVideo() {
    var film = motor.film(720);
    if (!film) { aviso(t('Desenhe alguma coisa primeiro, e ela vai se mexer! ✏️', 'Draw something first, and it will move! ✏️', '¡Dibuja algo primero y se moverá! ✏️'), 2800); return; }
    var bar = document.createElement('progress'), job = null; bar.max = 1; bar.value = 0; bar.setAttribute('aria-label', t('Quanto já gravou', 'Recorded so far', 'Cuánto se ha grabado'));
    function stop() { if (job) job.cancel(); document.removeEventListener('visibilitychange', away); motor.rest(false); }
    function away() { if (document.hidden) { fecharPeloBotao(); aviso(t('O vídeo parou porque o jogo saiu da tela. Toque em 🎬 para gravar de novo.', 'The video stopped because the game left the screen. Tap 🎬 to record again.', 'El vídeo se paró porque el juego salió de la pantalla. Toca 🎬 para grabar otra vez.'), 5000); } }
    motor.rest(true); document.addEventListener('visibilitychange', away);
    abrirJanela({ titulo: t('🎬 Gravando…', '🎬 Recording…', '🎬 Grabando…'), texto: t('Seu desenho está virando um vídeo!', 'Your drawing is turning into a video!', '¡Tu dibujo se está convirtiendo en un vídeo!'),
      film: [film.canvas, bar], onClose: stop, botoes: [{ t: t('Cancelar', 'Cancel', 'Cancelar') }] });
    job = DesenhoVideo.record(film.canvas, film.draw, function (u) { bar.value = u; }, function (video) { stop(); Som.efeito('festa'); showVideo(video); },
      function () { fecharPeloBotao(); aviso(t('Este aparelho não conseguiu fazer o vídeo. A 📸 foto funciona!', 'This device could not make the video. The 📸 photo works!', 'Este dispositivo no ha podido hacer el vídeo. ¡La 📸 foto sí funciona!'), 4500); });
  }
  function showVideo(video) {
    var url = URL.createObjectURL(video.blob), el = document.createElement('video'), buttons = fileButtons(video.blob, url, video.ext).reverse();   // share first: that is what the video is for
    el.muted = el.loop = el.autoplay = el.playsInline = el.controls = true; el.src = url; el.setAttribute('aria-label', t('Seu vídeo', 'Your video', 'Tu vídeo'));
    buttons.push({ t: t('🎬 Gravar de novo', '🎬 Record again', '🎬 Grabar otra vez'), fn: recordVideo }, { t: t('Fechar', 'Close', 'Cerrar') });
    abrirJanela({ titulo: t('🎬 Seu vídeo', '🎬 Your video', '🎬 Tu vídeo'), film: [el], onClose: function () { URL.revokeObjectURL(url); }, botoes: buttons });
  }
  $('btVideo').addEventListener('click', recordVideo);

  // ---------- colinha e variações ----------
  function colinha(ligar) {
    var p = motor && motor.pagina(), mostrar = !!(ligar && p);
    $('colinha').hidden = !mostrar; $('btColinha').setAttribute('aria-pressed', mostrar ? 'true' : 'false');
    if (mostrar) $('colinhaImg').src = Pt.miniaturaPagina(p, 360, motor.cores()).toDataURL();
  }
  $('btColinha').addEventListener('click', function () { colinha($('colinha').hidden); });
  /* painting under the cheat sheet: it goes to the other side */
  $('tela').addEventListener('pointermove', awayFromFinger); $('tela').addEventListener('pointerdown', awayFromFinger);
  function awayFromFinger(e) {
    var c = $('colinha'); if (c.hidden || (e.type === 'pointermove' && !e.buttons)) return;
    var r = c.getBoundingClientRect(); if (e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY < r.bottom + 12) c.classList.toggle('right');
  }
  $('btVariacao').addEventListener('click', function () { abrirPainel('variacoes'); });
  // the brush that stays inside the lines (region.js): on until the child turns it off
  function showLines() { $('btLinha').setAttribute('aria-pressed', pref.linha === 0 ? 'false' : 'true'); if (motor) motor.insideLines(pref.linha !== 0); }
  $('btLinha').addEventListener('click', function () {
    pref.linha = pref.linha === 0 ? 1 : 0; salvarPref(); showLines(); Som.efeito('toque');
    aviso(pref.linha ? t('A tinta fica só na parte onde você começou 🖍️', 'The paint stays in the part where you began 🖍️', 'La pintura se queda en la parte donde empezaste 🖍️')
      : t('Agora a tinta passa da linha!', 'Now the paint can cross the lines!', '¡Ahora la pintura puede salirse!'), 2400);
  });

  // ---------- lado da barra (folha esperta) ----------
  function angulo() { return screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : (window.orientation || 0); }
  var ladoAtual = '';
  function aplicarLado() {
    var lado = F.ladoDaBarra(tipoAparelho(), innerWidth, innerHeight, angulo()), h = document.documentElement;
    if (lado !== ladoAtual) { h.classList.remove('barra-baixo', 'barra-direita', 'barra-esquerda'); h.classList.add('barra-' + lado); ladoAtual = lado; }
    if (motor && atual === 'pintar') { fitBar(); motor.redimensionar(); posicionarPainel(); }
  }
  aplicarLado();
  var tLado = null;
  function aoMudarTamanho() { clearTimeout(tLado); tLado = setTimeout(aplicarLado, 120); }
  window.addEventListener('resize', aoMudarTamanho);
  window.addEventListener('orientationchange', aoMudarTamanho);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', aoMudarTamanho);

  // ---------- barra de ferramentas ----------
  var PINCEIS_LIVRES = ['canetinha', 'lapis', 'giz', 'pincel', 'spray', 'arcoiris', 'neon', 'purpurina', 'minhoca'];
  function infoPincel(id) { return Pt.PINCEIS.filter(function (p) { return p.id === id; })[0]; }
  var ultimoPincel = 'canetinha';
  function botaoFerr(id, ico, nome, rotulo, fn, apertado) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ferramenta'; b.setAttribute('aria-label', rotulo); b.title = rotulo;
    if (!(ico instanceof Node)) { var i = document.createElement('i'); i.textContent = ico; i.setAttribute('aria-hidden', 'true'); ico = i; }
    var s = document.createElement('span'); s.className = 'nome-f'; s.textContent = nome; b.appendChild(ico); b.appendChild(s);
    b.setAttribute('aria-pressed', apertado ? 'true' : 'false'); b.dataset.f = id;
    b.addEventListener('click', fn); return b;
  }
  function montarBarra() {
    if (!motor) return;
    var m = motor.modo(), f = motor.ferramenta(), caixa = $('ferramentas'), cores = $('cores');
    updateLifeButton();
    if (!$('vidaFaixa').hidden) { renderLife(); return; }
    $('flutua').hidden = false; $('paleta').hidden = m !== 'numeros'; caixa.hidden = cores.hidden = $('grossuras').hidden = m === 'numeros';
    if (m === 'numeros') { montarPaleta(); fitBar(); return; }
    caixa.innerHTML = '';
    var pinc = PINCEIS_LIVRES.indexOf(f.pincel) >= 0 ? f.pincel : ultimoPincel, ip = infoPincel(pinc);
    caixa.appendChild(botaoFerr('pinceis', ip.ico, t('Pincéis', 'Brushes', 'Pinceles'), t('Pincéis', 'Brushes', 'Pinceles') + ': ' + N(ip), function () { if (motor.ferramenta().pincel !== pinc) { motor.ferramenta({ pincel: pinc }); montarBarra(); } else abrirPainel('pinceis'); }, f.pincel === pinc));
    caixa.appendChild(botaoFerr('balde', '🪣', t('Balde', 'Bucket', 'Cubo'), t('Balde de tinta', 'Paint bucket', 'Cubo de pintura'), function () { escolherPincel('balde'); }, f.pincel === 'balde'));
    caixa.appendChild(botaoFerr('borracha', iconeBorracha(), t('Borracha', 'Eraser', 'Goma'), t('Borracha', 'Eraser', 'Goma de borrar'), function () { escolherPincel('borracha'); aviso(t('Borracha: apaga traços, adesivos e animados — é só passar por cima', 'Eraser: erases strokes, stickers and animations — just rub over them', 'Goma: borra trazos, pegatinas y animaciones — solo pásala por encima'), 2600); }, f.pincel === 'borracha'));
    caixa.appendChild(botaoFerr('adesivo', f.pincel === 'adesivo' && f.adesivo.tipo === 'emoji' ? f.adesivo.v : '⭐', t('Adesivos', 'Stickers', 'Pegatinas'), t('Adesivos', 'Stickers', 'Pegatinas'), function () { abrirPainel('adesivos'); }, f.pincel === 'adesivo'));
    caixa.appendChild(botaoFerr('mover', '✋', t('Mover', 'Move', 'Mover'), t('Mover adesivo', 'Move sticker', 'Mover pegatina'), function () { escolherPincel('mover'); aviso(t('Arraste um adesivo para mudar de lugar ✋', 'Drag a sticker to move it ✋', 'Arrastra una pegatina para cambiarla de lugar ✋')); }, f.pincel === 'mover'));
    caixa.appendChild(botaoFerr('fundo', '🏞️', t('Fundo', 'Scene', 'Fondo'), t('Fundo', 'Scene behind the drawing', 'Fondo'), function () { abrirPainel('fundos'); }, false));
    montarCores(cores); fitBar();
  }
  /* ---------- every color in sight (docs/specs/tela-de-pintar.md): measures what is left for the colors (or the numbers)
     and picks the biggest dots with which all of them fit; the drawing keeps the size it had before this bar ---------- */
  var DOT_GAP = 4, DOT_MOST = 52, DOT_LEAST = 30;
  function fitBar() {
    var bar = $('barra'), box = $('cores').hidden ? $('paleta') : $('cores'), n = box.children.length, side = ladoAtual !== 'baixo';
    if (!n || box.hidden || atual !== 'pintar') return;
    bar.style.setProperty('--n', Array.prototype.filter.call($('flutua').children, function (b) { return b.offsetParent; }).length);
    var style = getComputedStyle(bar), wide = bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), high = bar.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if (!side) {
      box.style.display = 'none'; var whole = $('pintar').clientHeight, room = whole - $('topo').offsetHeight, rest = bar.offsetHeight + 6; box.style.display = '';
      high = room - rest - (motor.pagina() ? Math.ceil(0.948 * Math.min($('pintar').clientWidth, room - 124)) : whole * 0.56);
    }
    else {                                                      // at the side: what the drawing and the other columns leave
      var others = 0; Array.prototype.forEach.call(bar.children, function (e) { if (e !== box) others += e.offsetWidth ? e.offsetWidth + 6 : 0; });
      wide = $('pintar').clientWidth - others - 14 - (motor.pagina() ? 0.948 * bar.clientHeight : $('pintar').clientWidth * 0.5);
    }
    function dotFor(lines) {                                    // lines: rows, or columns with the bar at the side
      var per = Math.ceil(n / lines), along = side ? high : wide, across = side ? wide : high;
      return Math.floor(Math.min(DOT_MOST, (along - (per - 1) * DOT_GAP) / per, (across - (lines - 1) * DOT_GAP) / lines));
    }
    var lines = 1, dot = dotFor(1);
    for (var k = 2; k <= 8 && dot < 44; k++) if (dotFor(k) > dot) { dot = dotFor(k); lines = k; }
    if (dot < DOT_LEAST) { dot = DOT_LEAST; lines = Math.ceil(n / Math.floor((wide + DOT_GAP) / (dot + DOT_GAP))); }
    var per = Math.ceil(n / lines);                            // low screen: dots wider than high, to be easier to hit
    bar.style.setProperty('--dot', dot + 'px'); bar.style.setProperty('--per', per);
    bar.style.setProperty('--dot-w', (side ? dot : Math.floor(Math.max(dot, Math.min(44, (wide - (per - 1) * DOT_GAP) / per)))) + 'px');
  }
  /* borracha de escola desenhada (rosa e azul): o 🧽 parecia um amendoim para a criança */
  function iconeBorracha() {
    var s = document.createElement('span'); s.className = 'ico-borracha'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<svg viewBox="0 0 48 48" width="36" height="36"><g transform="rotate(-32 24 24)"><rect x="5" y="14" width="38" height="20" rx="5" fill="#ff8fb1" stroke="#2b2b2b" stroke-width="2.5"/>' +
      '<path d="M26 14h12a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H26z" fill="#4f8cff" stroke="#2b2b2b" stroke-width="2.5"/><rect x="9" y="17.5" width="13" height="3.5" rx="1.7" fill="#fff" opacity=".7"/></g>' +
      '<circle cx="8" cy="40" r="2" fill="#ff8fb1"/><circle cx="14" cy="43" r="1.6" fill="#ff8fb1"/><circle cx="4" cy="44" r="1.4" fill="#ff8fb1"/></svg>';
    return s;
  }
  /* two colors a child would call the same */
  function almost(a, b) { var d = 0; [1, 3, 5].forEach(function (i) { var e = parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16); d += e * e; }); return d < 900; }
  function coresDaVez() {
    var p = motor.pagina(), lista = CORES.slice();
    if (p) { var c = motor.cores() || p.cores; lista = c.concat(lista.filter(function (x) { return !c.some(function (y) { return almost(x, y); }); })); }
    return lista;
  }
  /* Grossura do traço: cinco traços de verdade, do fininho ao bem grosso, na cor escolhida, sempre à vista
     em cima das ferramentas (a filha do dono não achava o botão da bolinha). Tocar num traço = desenhar daquela grossura.
     Também muda o tamanho do adesivo. Usado aqui e no celular de controle da TV (tv.js). */
  var NOMES_GROSSURA = [['Traço fininho', 'Very thin line', 'Trazo finito'], ['Traço fino', 'Thin line', 'Trazo fino'], ['Traço médio', 'Medium line', 'Trazo mediano'], ['Traço grosso', 'Thick line', 'Trazo grueso'], ['Traço bem grosso', 'Very thick line', 'Trazo muy grueso']];
  function grossuras(tamAtual, cor, aoEscolher) {
    var frag = document.createDocumentFragment(), LARG = [2.5, 5, 8, 12, 17];
    TAMANHOS.forEach(function (tm, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'grossura';
      var nome = t(NOMES_GROSSURA[i][0], NOMES_GROSSURA[i][1], NOMES_GROSSURA[i][2]); b.setAttribute('aria-label', nome); b.title = nome;
      b.setAttribute('aria-pressed', tamAtual === tm ? 'true' : 'false');
      var cl = /^#f{6}$/i.test(cor || '') ? '#ffffff' : (cor || '#ffffff');
      b.innerHTML = '<svg viewBox="0 0 56 40" width="48" height="34" aria-hidden="true"><path d="M8 24 C16 8, 24 34, 32 20 S 44 10, 48 18" fill="none" stroke="' + cl + '" stroke-width="' + LARG[i] + '" stroke-linecap="round"/></svg>';
      b.addEventListener('click', function () { aoEscolher(tm, nome); });
      frag.appendChild(b);
    });
    return frag;
  }
  function montarCores(caixa) {
    caixa.innerHTML = $('grossuras').innerHTML = '';
    var f = motor.ferramenta(), list = coresDaVez();
    $('grossuras').appendChild(grossuras(f.tam, f.pincel === 'borracha' ? '#c9c4e6' : f.cor, function (tm, nome) {
      motor.ferramenta({ tam: tm, tamAdesivo: 60 + tm * 3.2 }); Som.efeito('pincel'); montarBarra(); aviso('✏️ ' + nome, 1100);
    }));
    list.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cor'; b.style.background = c; b.setAttribute('aria-label', t('Cor ', 'Color ', 'Color ') + c); b.setAttribute('aria-pressed', f.cor === c ? 'true' : 'false');
      b.addEventListener('click', function () { escolherCor(c); });
      caixa.appendChild(b);
    });
    var arco = document.createElement('button'); arco.type = 'button'; arco.className = 'cor arco'; arco.setAttribute('aria-label', t('Qualquer cor', 'Any color', 'Cualquier color'));
    var own = list.indexOf(f.cor) < 0; arco.setAttribute('aria-pressed', own ? 'true' : 'false');
    if (own) { var spot = document.createElement('span'); spot.style.background = f.cor; arco.appendChild(spot); }   // the invented color in use
    arco.addEventListener('click', function () { abrirPainel('cores'); });
    caixa.appendChild(arco);
  }
  function escolherCor(c) {
    var f = motor.ferramenta(), muda = { cor: c };
    if (f.pincel === 'borracha' || f.pincel === 'mover' || f.pincel === 'adesivo') muda.pincel = ultimoPincel;
    motor.ferramenta(muda); Som.efeito('cor'); montarBarra(); if (painelAberto === 'pinceis') renderPainel('pinceis');
  }
  function escolherPincel(id) { if (PINCEIS_LIVRES.indexOf(id) >= 0) ultimoPincel = id; motor.ferramenta({ pincel: id }); Som.efeito('pincel'); montarBarra(); }

  // ---------- ✨ bring to life (docs/specs/dar-vida.md): one tap and the drawing moves; the choices take the place of the tools ----------
  var lifeInHistory = false;
  function updateLifeButton() {
    var b = $('btVida'); if (!motor) return;
    b.hidden = motor.modo() === 'numeros' && !motor.completo();
    var video = canRecord(); $('btVideo').hidden = !video; $('tituloPintar').hidden = video;
    b.setAttribute('aria-pressed', motor.estado().life ? 'true' : 'false'); b.classList.toggle('novo', !pref.vida);
  }
  function openLife() {
    if (!$('vidaFaixa').hidden) return;
    if (!motor.life.start()) { aviso(t('Desenhe alguma coisa primeiro, e ela vai se mexer! ✏️', 'Draw something first, and it will move! ✏️', '¡Dibuja algo primero y se moverá! ✏️'), 2800); return; }
    fecharPainel(true); pref.vida = 1; salvarPref(); Som.efeito('festa');
    motor.life.edit(true); $('vidaFaixa').hidden = false; $('vidaDica').hidden = false; $('flutua').hidden = $('grossuras').hidden = $('ferramentas').hidden = $('cores').hidden = $('paleta').hidden = true;
    if (!lifeInHistory) { lifeInHistory = true; try { history.pushState({ life: 1 }, ''); } catch (e) { /* ok */ } }
    renderLife(); updateLifeButton();
  }
  function closeLife(noHistory) {
    if ($('vidaFaixa').hidden) return;
    $('vidaFaixa').hidden = $('vidaDica').hidden = true; motor.life.edit(false); montarBarra();
    if (lifeInHistory) { lifeInHistory = false; if (!noHistory) { ignorar++; history.back(); } }
  }
  function renderLife() {
    var box = $('vidaFaixa'); if (box.hidden) return;
    var now = motor.life.current(), part = motor.life.info().selected, focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.m : '';
    $('vidaDica').textContent = part ? t('Agora escolha como esta parte se mexe 👇', 'Now choose how this part moves 👇', 'Ahora elige cómo se mueve esta parte 👇')
      : t('👆 Toque numa parte do desenho, ou faça um círculo em volta dela', '👆 Tap a part of the drawing, or draw a circle around it', '👆 Toca una parte del dibujo, o haz un círculo a su alrededor');
    box.innerHTML = '';
    function choice(id, icon, name, fn) {
      var b = document.createElement('button'), i = document.createElement('span'); b.type = 'button'; b.dataset.m = id; i.textContent = icon; i.setAttribute('aria-hidden', 'true');
      b.appendChild(i); b.appendChild(document.createTextNode(name)); b.setAttribute('aria-pressed', now === id ? 'true' : 'false'); b.addEventListener('click', fn); box.appendChild(b); return b;
    }
    function set(id) { return function () { motor.life.set(id); Som.efeito('adesivo'); renderLife(); }; }
    choice('magic', '✨', part ? t('Surpresa', 'Surprise', 'Sorpresa') : t('Mágica', 'Magic', 'Magia'), set('magic'));
    window.DesenhoMotion.MOTIONS.forEach(function (m) { choice(m.id, m.icon, N(m), set(m.id)); });
    choice('still', '⏸️', t('Parar', 'Stop', 'Parar'), set('still'));
    var done = choice('done', '✅', t('Pronto', 'Done', 'Listo'), function () { closeLife(); }); done.id = 'vidaPronto'; done.removeAttribute('aria-pressed');
    if (focused) { var f = box.querySelector('[data-m="' + focused + '"]'); if (f) f.focus(); }
  }
  $('btVida').addEventListener('click', openLife);

  // ---------- pintar por números: paleta numerada ----------
  function corTexto(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#222' : '#fff'; }
  function montarPaleta() {
    var caixa = $('paleta'); caixa.innerHTML = '';
    (motor.cores() || []).forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'num'; b.dataset.n = i + 1;
      b.style.setProperty('--c', c); b.style.setProperty('--tc', corTexto(c)); b.setAttribute('aria-label', t('Cor número ', 'Color number ', 'Color número ') + (i + 1));
      var s = document.createElement('span'), it = document.createElement('i'); it.textContent = i + 1; s.appendChild(it); b.appendChild(s);
      b.addEventListener('click', function () { motor.numero(i + 1); Som.efeito('cor'); atualizarPaleta(); });
      caixa.appendChild(b);
    });
    atualizarPaleta();
  }
  function atualizarPaleta() {
    var prog = motor.progresso(), sel = motor.numero();
    Array.prototype.forEach.call(document.querySelectorAll('#paleta .num'), function (b) {
      var n = +b.dataset.n, p = prog[n - 1] || { total: 1, feitos: 0 };
      b.style.setProperty('--p', p.total ? p.feitos / p.total : 1);
      b.classList.toggle('pronto', p.feitos === p.total);
      b.setAttribute('aria-pressed', n === sel ? 'true' : 'false');
    });
  }
  function proximaCorQueFalta() { var prog = motor.progresso(); for (var i = 0; i < prog.length; i++) if (prog[i].feitos < prog[i].total) return i + 1; return 0; }

  // ---------- painéis (pincéis, cores, tamanho, adesivos, fundos, variações) ----------
  var painelAberto = '', painelNoHistorico = false;
  function abrirPainel(qual) {
    if (painelAberto === qual && !$('painel').hidden) { fecharPainel(); return; }
    renderPainel(qual);
    $('painel').hidden = false; posicionarPainel();
    if (!painelNoHistorico) { painelNoHistorico = true; try { history.pushState({ painel: 1 }, ''); } catch (e) { /* ok */ } }
    if (!TOQUE || TV) setTimeout(function () { var b = $('painelCorpo').querySelector('button'); if (b) b.focus(); }, 30);
  }
  function renderPainel(qual) {
    painelAberto = qual;
    var corpo = $('painelCorpo'); corpo.innerHTML = '';
    var titulos = { pinceis: t('🖌️ Pincéis', '🖌️ Brushes', '🖌️ Pinceles'), cores: t('🎨 Cores', '🎨 Colors', '🎨 Colores'), adesivos: t('⭐ Adesivos', '⭐ Stickers', '⭐ Pegatinas'), fundos: t('🏞️ Fundo', '🏞️ Background', '🏞️ Fondo'), variacoes: t('🎨 Outras cores do desenho', '🎨 Other color sets', '🎨 Otros colores del dibujo'), musica: t('🎵 Músicas', '🎵 Music', '🎵 Canciones') };
    $('painelTitulo').textContent = titulos[qual] || '';
    ({ pinceis: painelPinceis, cores: painelCores, adesivos: painelAdesivos, fundos: painelFundos, variacoes: painelVariacoes, musica: painelMusica })[qual](corpo);
  }
  function fecharPainel(semHistorico) {
    if ($('painel').hidden) return;
    $('painel').hidden = true; painelAberto = '';
    if (painelNoHistorico) { painelNoHistorico = false; if (!semHistorico) { ignorar++; history.back(); } }
  }
  $('painelFechar').addEventListener('click', function () { fecharPainel(); });
  function posicionarPainel() {
    var p = $('painel'); if (p.hidden) return;
    var r = $('barra').getBoundingClientRect();
    p.style.bottom = p.style.top = p.style.left = p.style.right = p.style.maxHeight = p.style.maxWidth = '';
    if (ladoAtual === 'baixo') { p.style.bottom = (innerHeight - r.top + 8) + 'px'; p.style.maxHeight = Math.min(560, r.top - 16 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-alto')) || 0)) + 'px'; }   // below 🏠 🚪
    else if (ladoAtual === 'direita') { p.style.right = (innerWidth - r.left + 8) + 'px'; p.style.maxWidth = (r.left - 16) + 'px'; }
    else { p.style.left = (r.right + 8) + 'px'; p.style.maxWidth = (innerWidth - r.right - 16) + 'px'; }
  }
  function opcao(ico, rotulo, apertado, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'opcao'; b.setAttribute('aria-pressed', apertado ? 'true' : 'false');
    var i = document.createElement('span'); i.className = 'ico'; if (ico instanceof Node) i.appendChild(ico); else i.textContent = ico; b.appendChild(i);
    var r = document.createElement('span'); r.textContent = rotulo; b.appendChild(r);
    b.addEventListener('click', fn); return b;
  }
  function titulo4(txt) { var h = document.createElement('h4'); h.textContent = txt; return h; }
  function caixaOpcoes() { var d = document.createElement('div'); d.className = 'opcoes'; return d; }
  function painelPinceis(corpo) {
    var f = motor.ferramenta(), a = caixaOpcoes(), b = caixaOpcoes(), moving = [];
    a.className = b.className = 'samples';
    PINCEIS_LIVRES.forEach(function (id) {
      var p = infoPincel(id), c = document.createElement('canvas'); c.className = 'sample'; c.width = 184; c.height = 80; Pt.sample(c, id, f.cor, 1);
      (p.vivo ? b : a).appendChild(opcao(c, p.ico + ' ' + N(p), f.pincel === id, function () { escolherPincel(id); fecharPainel(); }));
      if (p.vivo) moving.push({ c: c, id: id });
    });
    if (!CALMO) moveSamples(moving, f.cor);
    corpo.appendChild(a);
    corpo.appendChild(titulo4(t('✨ Pincéis vivos (mexem sozinhos!)', '✨ Live brushes (they move!)', '✨ Pinceles vivos (¡se mueven solos!)'))); corpo.appendChild(b);
  }
  /* the live brushes move in their samples while the panel shows them: at most 30 times a second */
  function moveSamples(list, cor) {
    var drawn = 0;
    requestAnimationFrame(function step(ms) {
      if ($('painel').hidden || !$('painelCorpo').contains(list[0].c)) return;
      if (ms - drawn > 32) { drawn = ms; list.forEach(function (m) { Pt.sample(m.c, m.id, cor, ms / 1000); }); }
      requestAnimationFrame(step);
    });
  }
  function painelCores(corpo) {
    var f = motor.ferramenta(), p = motor.pagina();
    function faixa(lista) { var d = caixaOpcoes(); lista.forEach(function (c) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'cor'; bt.style.background = c; bt.setAttribute('aria-label', c); bt.setAttribute('aria-pressed', f.cor === c ? 'true' : 'false'); bt.addEventListener('click', function () { escolherCor(c); fecharPainel(); }); d.appendChild(bt); }); return d; }
    if (p) { corpo.appendChild(titulo4(t('Cores deste desenho', 'Colors of this picture', 'Colores de este dibujo'))); corpo.appendChild(faixa(motor.cores() || p.cores)); }
    corpo.appendChild(titulo4(t('Cores alegres', 'Happy colors', 'Colores alegres'))); corpo.appendChild(faixa(CORES));
    corpo.appendChild(titulo4(t('Tons pastel', 'Pastel tones', 'Tonos pastel'))); corpo.appendChild(faixa(['#ffd6e0', '#ffe5b4', '#fff9c4', '#d8f3dc', '#c7f9ff', '#d0e1ff', '#e4d7ff', '#f8d7ff', '#e6ccb2', '#ddd5d0']));
    var outra = document.createElement('label'); outra.className = 'medio'; outra.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 14px;justify-self:start';
    outra.textContent = t('🌈 Qualquer cor: ', '🌈 Any color: ', '🌈 Cualquier color: ');
    var inp = document.createElement('input'); inp.type = 'color'; inp.value = f.cor; inp.style.cssText = 'width:56px;height:40px;border:0;background:none';
    inp.addEventListener('input', function () { motor.ferramenta({ cor: inp.value }); montarBarra(); });
    outra.appendChild(inp); corpo.appendChild(outra);
  }
  /* 🎵 Músicas: liga/desliga, anterior/próxima e a lista de todas (tocar uma = toque da pessoa, o navegador sempre deixa) */
  function painelMusica(corpo) {
    var ctl = document.createElement('div'); ctl.className = 'opcoes';
    var lig = document.createElement('button'); lig.type = 'button'; lig.className = 'medio'; lig.textContent = pref.musica ? t('🔇 Desligar a música', '🔇 Music off', '🔇 Apagar la música') : t('🎵 Ligar a música', '🎵 Music on', '🎵 Encender la música');
    lig.addEventListener('click', function () { trocarMusica(); renderPainel('musica'); });
    var ant = document.createElement('button'); ant.type = 'button'; ant.className = 'mini'; ant.textContent = '⏮'; ant.setAttribute('aria-label', t('Música anterior', 'Previous song', 'Canción anterior'));
    ant.addEventListener('click', function () { garantirMusica(); Som.anterior(); setTimeout(function () { renderPainel('musica'); }, 50); });
    var prx = document.createElement('button'); prx.type = 'button'; prx.className = 'mini'; prx.textContent = '⏭'; prx.setAttribute('aria-label', t('Próxima música', 'Next song', 'Siguiente canción'));
    prx.addEventListener('click', function () { garantirMusica(); Som.proxima(); setTimeout(function () { renderPainel('musica'); }, 50); });
    ctl.appendChild(lig); ctl.appendChild(ant); ctl.appendChild(prx); corpo.appendChild(ctl);
    // diagnóstico em linguagem de gente: as músicas gravadas (instrumentos de verdade) estão tocando neste aparelho?
    var es = Som.estado ? Som.estado() : null, diag = document.createElement('p'); diag.className = 'dica';
    if (es && es.gravadasOk > 0) diag.textContent = t('✅ As músicas gravadas (🎻 instrumentos de verdade) estão tocando neste aparelho.', '✅ Recorded songs (🎻 real instruments) are playing on this device.', '✅ Las canciones grabadas (🎻 instrumentos de verdad) están sonando en este dispositivo.');
    else if (es && es.esperandoToque) diag.textContent = t('👆 Toque em qualquer lugar da tela para a música começar.', '👆 Tap anywhere on the screen to start the music.', '👆 Toca en cualquier parte de la pantalla para que empiece la música.');
    else if (es && (es.soApp || es.ultimoErro)) diag.textContent = t('⚠️ As músicas gravadas não abriram aqui (', '⚠️ Recorded songs did not open here (', '⚠️ Las canciones grabadas no se han abierto aquí (') + es.ultimoErro + t('). Tocando as do app. Toque numa 🎻 para tentar de novo.', '). Playing the app songs. Tap a 🎻 to try again.', '). Sonando las del juego. Toca una 🎻 para intentarlo otra vez.');
    if (diag.textContent) corpo.appendChild(diag);
    var agora = document.createElement('p'); agora.className = 'dica'; agora.textContent = pref.musica && Som.nomeAtual() ? t('Tocando agora: ', 'Now playing: ', 'Sonando ahora: ') + Som.nomeAtual() : t('Toque numa música para ouvir.', 'Tap a song to listen.', 'Toca una canción para escucharla.'); corpo.appendChild(agora);
    var l = document.createElement('div'); l.className = 'lista-musicas';
    (Som.listar ? Som.listar() : []).forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'musica-item'; b.setAttribute('aria-pressed', m.atual ? 'true' : 'false');
      var ic = document.createElement('span'); ic.className = 'ico'; ic.textContent = m.atual ? '🔊' : (m.gravada ? '🎻' : '🎹'); b.appendChild(ic);
      var tx = document.createElement('span'); tx.className = 'txt';
      var nm = document.createElement('b'); nm.textContent = m.nome; tx.appendChild(nm);
      var au = document.createElement('small'); au.textContent = m.gravada ? m.autor + ' · CC BY' : t('feita pela Rabiscolândia', 'made by Rabiscolândia', 'hecha por Rabiscolândia'); tx.appendChild(au);
      b.appendChild(tx);
      b.addEventListener('click', function () { pref.musica = true; salvarPref(); Som.iniciar(); Som.tocar(m.i); aplicarSom(); setTimeout(function () { renderPainel('musica'); }, 50); });
      l.appendChild(b);
    });
    corpo.appendChild(l);
  }
  function garantirMusica() { if (!pref.musica) { pref.musica = true; salvarPref(); aplicarSom(); } }

  /* Painel de adesivos no jeito do teclado de emojis do celular (a filha do dono não achou os adesivos quando as
     categorias ocupavam o painel todo): no alto, uma faixa pequena de ícones das categorias e o "como mexe";
     logo embaixo, TODOS os adesivos numa lista só, com o título de cada categoria. Tocar num ícone rola até a
     categoria; rolar a lista acende o ícone da categoria que está à vista. Os animados mexem dentro do painel. */
  var abaAdesivo = 'vivos', animaPainel = 0;
  function painelAdesivos(corpo) {
    var A = window.DesenhoAdesivos; if (!A) return;
    var f = motor.ferramenta(), grupos = [{ id: 'vivos', ico: '✨', pt: 'Animados', en: 'Animated', es: 'Animadas' }].concat(A.GRUPOS);
    var topo = document.createElement('div'); topo.className = 'topo-adesivos';
    var abas = document.createElement('div'); abas.className = 'abas-ad'; abas.setAttribute('role', 'tablist');
    var secoes = {}, botoesAba = {}, pulando = 0;
    grupos.forEach(function (g) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'aba-ad'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', N(g)); b.title = N(g);
      var ic = document.createElement('span'); ic.className = 'ico'; ic.textContent = g.ico; b.appendChild(ic);
      var nm = document.createElement('span'); nm.textContent = N(g).split(' ')[0]; b.appendChild(nm);
      b.addEventListener('click', function () { marcarAba(g.id); pulando = Date.now(); var sec = secoes[g.id]; if (sec) corpo.scrollTo({ top: sec.offsetTop - topo.offsetTop - topo.offsetHeight - 6, behavior: CALMO ? 'auto' : 'smooth' }); });
      botoesAba[g.id] = b; abas.appendChild(b);
    });
    topo.appendChild(abas);
    var mv = document.createElement('div'); mv.className = 'mov-ad';
    var rot = document.createElement('span'); rot.textContent = t('Como mexe:', 'How it moves:', 'Cómo se mueve:'); mv.appendChild(rot);
    A.MOVIMENTOS.forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mov'; b.textContent = m.ico; b.title = N(m); b.setAttribute('aria-label', N(m)); b.setAttribute('aria-pressed', f.adesivo.mov === m.id ? 'true' : 'false');
      b.addEventListener('click', function () { var ad = motor.ferramenta().adesivo; motor.ferramenta({ adesivo: { tipo: ad.tipo, v: ad.v, mov: m.id } }); Array.prototype.forEach.call(mv.querySelectorAll('.mov'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); aviso(m.ico + ' ' + N(m), 1200); });
      mv.appendChild(b);
    });
    topo.appendChild(mv);
    corpo.appendChild(topo);
    function escolher(tipo, v) { motor.ferramenta({ pincel: 'adesivo', adesivo: { tipo: tipo, v: v, mov: motor.ferramenta().adesivo.mov } }); montarBarra(); fecharPainel(); aviso(t('Toque na folha para colar ⭐', 'Tap the page to stick it ⭐', 'Toca la hoja para pegarla ⭐')); }
    var vivos = [];
    grupos.forEach(function (g) {
      var sec = document.createElement('section'); sec.className = 'sec-ad';
      var h = document.createElement('h4'); h.textContent = g.ico + ' ' + N(g); sec.appendChild(h);
      var grade = document.createElement('div'); grade.className = 'grade-ad';
      if (g.id === 'vivos') A.VIVOS.forEach(function (v) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'item-ad vivo'; b.setAttribute('aria-label', N(v)); b.title = N(v);
        b.setAttribute('aria-pressed', f.pincel === 'adesivo' && f.adesivo.v === v.id ? 'true' : 'false');
        var c = document.createElement('canvas'); c.width = c.height = 128; b.appendChild(c);
        var nm = document.createElement('span'); nm.textContent = N(v); b.appendChild(nm);
        b.addEventListener('click', function () { escolher('vivo', v.id); });
        vivos.push({ c: c, v: v.id, fase: Math.random() }); grade.appendChild(b);
      });
      else g.itens.forEach(function (e) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'item-ad'; b.textContent = e;
        b.setAttribute('aria-pressed', f.pincel === 'adesivo' && f.adesivo.v === e ? 'true' : 'false');
        b.addEventListener('click', function () { escolher('emoji', e); });
        grade.appendChild(b);
      });
      sec.appendChild(grade); secoes[g.id] = sec; corpo.appendChild(sec);
    });
    function marcarAba(id) { abaAdesivo = id; Object.keys(botoesAba).forEach(function (k) { botoesAba[k].setAttribute('aria-selected', k === id ? 'true' : 'false'); }); var b = botoesAba[id]; if (b) { var esq = b.offsetLeft - abas.offsetLeft; if (esq < abas.scrollLeft || esq + b.offsetWidth > abas.scrollLeft + abas.clientWidth) abas.scrollLeft = esq - 8; } }   // só a faixa de ícones anda (scrollIntoView rolaria o painel e cortaria o pulo)
    corpo.onscroll = function () {
      if (Date.now() - pulando < 900) return;                    // enquanto pula para a categoria tocada, não troca o ícone
      var y = corpo.scrollTop + topo.offsetTop + topo.offsetHeight + 20, atualId = grupos[0].id;
      grupos.forEach(function (g) { if (secoes[g.id].offsetTop <= y) atualId = g.id; });
      if (atualId !== abaAdesivo) marcarAba(atualId);
    };
    marcarAba(abaAdesivo);
    if (abaAdesivo !== 'vivos') setTimeout(function () { var sec = secoes[abaAdesivo]; if (sec) { pulando = Date.now(); corpo.scrollTop = sec.offsetTop - topo.offsetTop - topo.offsetHeight - 6; } }, 0);
    // os animados mexem de verdade aqui dentro (com "reduzir movimento", ficam parados)
    var meu = ++animaPainel, t0 = performance.now();
    function anima(agora) {
      if (meu !== animaPainel || $('painel').hidden || painelAberto !== 'adesivos') { corpo.onscroll = null; return; }
      vivos.forEach(function (it) { var x = it.c.getContext('2d'); x.clearRect(0, 0, 128, 128); try { window.DesenhoAdesivos.desenhar(x, { tipo: 'vivo', v: it.v, x: 64, y: 64, s: 100, mov: 'parado', fase: it.fase }, CALMO ? 0.6 : (agora - t0) / 1000); } catch (e) { /* ok */ } });
      if (!CALMO) requestAnimationFrame(anima);
    }
    requestAnimationFrame(anima);
  }
  function painelFundos(corpo) {
    var fu = motor.fundo();
    corpo.appendChild(titulo4(t('Paisagens', 'Landscapes', 'Paisajes')));
    var d = caixaOpcoes();
    (window.DesenhoFundos ? DesenhoFundos.LISTA : []).forEach(function (f) {
      var c = document.createElement('canvas'); c.width = c.height = 92;
      setTimeout(function () { try { var x = c.getContext('2d'); x.scale(92 / 2048, 92 / 2048); DesenhoFundos.parado(x, f.id, 2048, 2048); } catch (e) { /* ok */ } }, 0);
      d.appendChild(opcao(c, (f.vivo ? '✨ ' : '') + N(f), fu.tipo === 'paisagem' && fu.v === f.id, function () { motor.fundo({ tipo: 'paisagem', v: f.id }); fecharPainel(); }));
    });
    corpo.appendChild(d);
    corpo.appendChild(titulo4(t('Papel e cores', 'Paper and colors', 'Papel y colores')));
    var c2 = caixaOpcoes();
    c2.appendChild(opcao('📄', t('Papel', 'Paper', 'Papel'), fu.tipo === 'papel', function () { motor.fundo({ tipo: 'papel', v: '#ffffff' }); fecharPainel(); }));
    ['#fff4d6', '#ffe0ec', '#dff6ff', '#e6ffe0', '#efe6ff', '#1b1446', '#000000'].forEach(function (c) { var s = document.createElement('span'); s.style.cssText = 'display:block;width:40px;height:40px;border-radius:50%;border:2px solid #fff;background:' + c; c2.appendChild(opcao(s, '', fu.tipo === 'cor' && fu.v === c, function () { motor.fundo({ tipo: 'cor', v: c }); fecharPainel(); })); });
    corpo.appendChild(c2);
    corpo.appendChild(titulo4(t('Sua foto (fica só neste aparelho)', 'Your photo (stays on this device)', 'Tu foto (se queda solo en este dispositivo)')));
    var c3 = caixaOpcoes(); c3.appendChild(opcao('📷', t('Escolher foto', 'Pick a photo', 'Elegir foto'), fu.tipo === 'foto', function () { $('arquivoFoto').click(); }));
    corpo.appendChild(c3);
  }
  $('arquivoFoto').addEventListener('change', function () {
    var arq = this.files && this.files[0]; this.value = '';
    if (!arq) return;
    var url = URL.createObjectURL(arq), img = new Image();
    img.onload = function () {
      // diminui para no máximo 1600 px: fica leve para guardar e não sai do aparelho
      var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      motor.fundo({ tipo: 'foto', v: c.toDataURL('image/jpeg', 0.85) }); fecharPainel();
    };
    img.onerror = function () { URL.revokeObjectURL(url); aviso(t('Não consegui abrir essa foto.', 'Could not open that photo.', 'No he podido abrir esa foto.')); };
    img.src = url;
  });
  function painelVariacoes(corpo) {
    var p = motor.pagina(); if (!p) return;
    var d = caixaOpcoes();
    [{ pt: 'Original', en: 'Original', es: 'Original', cores: p.cores, i: -1 }].concat((p.variacoes || []).map(function (v, i) { return { pt: v.pt, en: v.en, es: v.es, cores: v.cores, i: i }; })).forEach(function (v) {
      var c = Pt.miniaturaPagina(p, 92, v.cores);
      d.appendChild(opcao(c, N(v), motor.varIdx() === v.i, function () { motor.variacao(v.i); fecharPainel(); montarBarra(); colinha(true); }));
    });
    corpo.appendChild(titulo4(t('A colinha 👀 e as cores mudam juntas', 'The cheat sheet 👀 and colors change together', 'El modelo 👀 y los colores cambian juntos'))); corpo.appendChild(d);
  }

  // ---------- desenhar com a MÃO na câmera ----------
  var maoLigada = false, dwell = { el: null, ini: 0 }, maoAnt = 'nenhuma', sobreTela = false;
  function ligarMao(ligar) {
    if (!ligar) { desligarMao(); return; }
    if (maoLigada) return;
    if (!window.DesenhoMao) return;
    maoLigada = true; $('btMao').setAttribute('aria-pressed', 'true'); $('camBox').hidden = false;
    $('camStatus').textContent = t('Ligando a câmera… (a 1ª vez baixa uns 8 MB)', 'Starting the camera… (first time downloads about 8 MB)', 'Encendiendo la cámara… (la 1.ª vez descarga unos 8 MB)');
    DesenhoMao.ligar($('camVideo'), aoMao, function (p) { $('camStatus').textContent = t('Preparando a mão… ', 'Getting the hand ready… ', 'Preparando la mano… ') + Math.round(p * 100) + '%'; }).then(function () {
      $('camStatus').textContent = t('✋ Mão aberta mira · ✊ fechada desenha', '✋ Open hand aims · ✊ closed hand draws', '✋ Mano abierta apunta · ✊ cerrada dibuja');
      aviso(t('Levante a mão aberta ✋ na frente da câmera', 'Raise your open hand ✋ in front of the camera', 'Levanta la mano abierta ✋ delante de la cámara'), 3500);
    }).catch(function (e) {
      desligarMao();
      var msg = e && (e.name === 'NotAllowedError' || e.message === 'sem-camera') ? t('Preciso da câmera: toque no cadeado 🔒 do navegador → Câmera → Permitir.', 'I need the camera: tap the lock 🔒 in the browser → Camera → Allow.', 'Necesito la cámara: toca el candado 🔒 del navegador → Cámara → Permitir.') : t('Não consegui ligar a mão neste aparelho. Tente no Chrome.', 'Could not start hand mode on this device. Try Chrome.', 'No he podido activar la mano en este dispositivo. Prueba en Chrome.');
      abrirJanela({ titulo: t('🖐 A mão não ligou', '🖐 Hand mode did not start', '🖐 La mano no se ha activado'), texto: msg, botoes: [{ t: 'OK' }] });
    });
  }
  function desligarMao() {
    if (!maoLigada) return;
    maoLigada = false; if (window.DesenhoMao) DesenhoMao.desligar();
    $('btMao').setAttribute('aria-pressed', 'false'); $('camBox').hidden = true; $('mira').hidden = true;
    if (motor) motor.apontar('mao', 0, 0, false); sobreTela = false;
  }
  $('btMao').addEventListener('click', function () { ligarMao(!maoLigada); });
  function aoMao(m) {
    var cv = $('camPontos'); DesenhoMao.desenharPontos(cv.getContext('2d'), m.pontos, cv.width, cv.height, m.estado);
    var mira = $('mira');
    if (m.estado === 'nenhuma') { mira.hidden = true; if (sobreTela) { motor.apontar('mao', 0, 0, false); sobreTela = false; } dwell.el = null; maoAnt = 'nenhuma'; return; }
    var x = m.x * innerWidth, y = m.y * innerHeight;
    mira.hidden = false; mira.style.left = x + 'px'; mira.style.top = y + 'px'; mira.classList.toggle('fechada', m.estado === 'fechada');
    var el = document.elementFromPoint(x, y), tela = $('tela'), r = tela.getBoundingClientRect();
    var noCanvas = el === tela && atual === 'pintar' && $('janela').hidden;
    if (noCanvas) {
      dwell.el = null; mira.style.setProperty('--p', 0);
      var fechada = m.estado === 'fechada';
      if (fechada && maoAnt !== 'fechada') Som.efeito('pegar');
      if (!fechada && maoAnt === 'fechada') Som.efeito('soltar');
      motor.apontar('mao', x - r.left, y - r.top, fechada);
      sobreTela = fechada;
    } else {
      if (sobreTela) { motor.apontar('mao', x - r.left, y - r.top, false); sobreTela = false; }
      var alvo = el && el.closest ? el.closest('button, .carta, label, input[type=color]') : null;
      if (alvo && m.estado === 'fechada' && maoAnt === 'aberta') { alvo.click(); dwell.el = null; mira.style.setProperty('--p', 0); }
      else if (alvo && m.estado === 'aberta') {
        // mão aberta parada em cima de um botão por 1 s = aperta
        if (dwell.el !== alvo) { dwell.el = alvo; dwell.ini = performance.now(); }
        var p = Math.min(1, (performance.now() - dwell.ini) / 1000); mira.style.setProperty('--p', p);
        if (p >= 1) { alvo.click(); dwell.ini = performance.now() + 600; }
      } else { dwell.el = null; mira.style.setProperty('--p', 0); }
    }
    maoAnt = m.estado;
  }

  // ---------- instalar e service worker ----------
  var pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; $('btInstalar').hidden = false; });
  $('btInstalar').addEventListener('click', function () { if (!pedidoInstalar) return; pedidoInstalar.prompt(); pedidoInstalar.userChoice.then(function () { pedidoInstalar = null; $('btInstalar').hidden = true; }); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* sem modo offline */ });

  // ---------- teclado e controle da TV: setas andam entre os botões ----------
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'GoBack' || e.keyCode === 461) { if (janelaAberta || !$('painel').hidden || pilha.length) { e.preventDefault(); voltar(); } return; }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && motor && atual === 'pintar') { e.preventDefault(); motor.desfazer(); return; }
    var dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (!dir || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
    var raizEl = !$('janela').hidden ? $('janela') : !$('painel').hidden ? $('painel') : document.querySelector('.tela.ativa');
    var bts = Array.prototype.filter.call(raizEl.querySelectorAll('button, input'), function (b) { return b.offsetParent && !b.disabled; });
    var at = document.activeElement; if (bts.indexOf(at) < 0) { if (bts[0]) bts[0].focus(); e.preventDefault(); return; }
    var a = at.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, melhor = null, md = Infinity;
    bts.forEach(function (b) { if (b === at) return; var r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay; if (dx * dir[0] + dy * dir[1] <= 4) return; var d = Math.abs(dx * dir[0] + dy * dir[1]) + 2.5 * Math.abs(dx * dir[1] + dy * dir[0]); if (d < md) { md = d; melhor = b; } });
    if (melhor) { e.preventDefault(); melhor.focus(); melhor.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  });

  traduzir(); aplicarSom(); contarMeus();
  if (/[?&]tv=auto\b/.test(location.search)) $('btEntrar').focus();

  // usado pelo tv.js
  window.DesenhoApp = {
    t: t, N: N, ir: ir, mostrar: mostrar, voltar: voltar, aviso: aviso, abrirJanela: abrirJanela, som: Som, pref: pref, salvarPref: salvarPref, aplicarSom: aplicarSom,
    motor: function () { criarMotor(); return motor; }, abrirLivre: abrirLivre, abrirPagina: abrirPagina, montarBarra: montarBarra, atual: function () { return atual; },
    CORES: CORES, PINCEIS_LIVRES: PINCEIS_LIVRES, iconeBorracha: iconeBorracha, grossuras: grossuras, TV: TV, tipoAparelho: tipoAparelho, versao: APP_VERSION
  };
})();

/* Botão "📲 Instalar" do Bolinho de Chuva: o cartão abre o jogo com ?instalar=1 e só então carrega a barra
   "Instalar o aplicativo" (instalar.js, na raiz do repositório kids). Quem só quer jogar não baixa nada a mais. */
(function () {
  if (!/[?&]instalar\b/.test(location.search) || location.protocol === 'file:') return;
  var s = document.createElement('script');
  s.src = '../instalar.js';
  s.setAttribute('data-nome', 'Rabiscolândia'); s.setAttribute('data-icone', 'icone-192.png');
  s.setAttribute('data-so-com', 'instalar'); s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
  document.body.appendChild(s);
})();
