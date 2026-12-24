// The room comes from ../sala-rede.js. This page has no service worker of its own (the shelf one answers, network
// first): on a slow line an older stored index.html, without that script tag, can arrive with this newer app.js, so the
// piece is loaded here when it is missing instead of the page breaking.
(function (iniciar) {
  if (window.BolinhoRede) { iniciar(); return; }
  var s = document.createElement('script'); s.src = '../sala-rede.js'; s.onload = iniciar; document.head.appendChild(s);
})(function () {
'use strict';
var APP_VERSION = '1.6.0', APP_UPDATED = '24/12/2026';

var ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

/* ---------- PT / EN / ES: o idioma escolhido na estante (idioma.js, 14/Nov/2026) ---------- */
var LINGUA = window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt';
function T(pt, en, es) { return LINGUA === 'en' ? en : LINGUA === 'es' ? (es != null ? es : pt) : pt; }
document.querySelectorAll('[data-t]').forEach(function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = T(p[0], p[1] || p[0], p[2]); });
document.querySelectorAll('[data-ph]').forEach(function (el) { var p = el.getAttribute('data-ph').split('|'); el.placeholder = T(p[0], p[1] || p[0], p[2]); });
document.querySelectorAll('[data-ti]').forEach(function (el) { var p = el.getAttribute('data-ti').split('|'); el.title = T(p[0], p[1] || p[0], p[2]); });
document.getElementById('ver').textContent = 'v' + APP_VERSION + ' · ' + APP_UPDATED;
document.querySelectorAll('.ver2').forEach(function (e) { e.textContent = 'v' + APP_VERSION; });

var $ = function (id) { return document.getElementById(id); };
function tela(id) { document.querySelectorAll('.tela').forEach(function (s) { s.classList.toggle('ativa', s.id === id); }); }

/* Interruptor do RootifyONE: se o dono desligar "danca-na-sala", a página inteira para. */
if (window.SolverRecursos && !SolverRecursos.ligado('danca-na-sala', true)) { tela('desligado'); return; }

/* ---------- Canal (celular e TV): the shared live-room piece ../sala-rede.js (spec docs/specs/sala-rede.md) ---------- */
var sala = null, CODIGO = '';
// the room is public: only the messages this game sends get through (the TV and the phones ignore anything else)
var TIPOS = { tv: 1, join: 1, offer: 1, answer: 1, ice: 1, energia: 1, estado: 1, cmd: 1, sair: 1 };
function validar(m) { return m && typeof m === 'object' && typeof m.t === 'string' && TIPOS.hasOwnProperty(m.t) ? m : null; }
function abrirCanal(codigo, aoReceber) {
  return BolinhoRede.abrir({ canal: 'danca-' + codigo, validar: validar, aoReceber: aoReceber }).then(function (s) { sala = s; });
}
function enviar(m) { if (sala) sala.mandar(m); }
function idNovo() { return BolinhoRede.idNovo(); }

/* ---------- YouTube: link → id ---------- */
function idPlaylist(s) { var m = (s || '').match(/[?&]list=([A-Za-z0-9_-]{10,})/); return m ? m[1] : ''; }
function idYouTube(s) {
  s = (s || '').trim();
  var m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  return '';
}

/* =====================================================================
   TV
   ===================================================================== */
var tv = { pcs: {}, tiles: {}, pontos: {}, energia: {}, quente: {}, mov: {}, composto: {}, tocando: false, player: null, titulo: '', fimMostrado: false, videoAtual: '', lista: [], indice: -1, podioAte: 0, timerPodio: 0, sons: [], desafio: null, proxDesafio: 0, semDesafios: false };

function iniciarTV() {
  var c = BolinhoRede.codigoNovo();
  CODIGO = c;
  tela('');
  $('tv').classList.add('ativa');
  $('tvCodigo').textContent = c;
  $('tvCanto').textContent = T('Código: ', 'Code: ', 'Código: ') + c;
  $('tvUrl').textContent = /solverone\.com\.br$/.test(location.host) ? 'solverone.com.br/tv' : location.host + location.pathname.replace(/index\.html$/, '');
  try { var pf = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (pf && pf.catch) pf.catch(function () {}); } catch (e) {}   // sem toque (entrada automática) o navegador recusa: tudo bem
  jingleLigar(); dbg('TV pronta');
  try { localStorage.setItem('danca:papel', 'tv'); } catch (e) {}
  ['keydown', 'click', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { try { if (jingle.ac && jingle.ac.state === 'suspended') jingle.ac.resume(); } catch (e) {} }, { passive: true }); });

  abrirCanal(c, tvReceber).then(function () {
    enviar({ t: 'tv' });
    setInterval(tvEstado, 1500);
    setInterval(tvDesafioTick, 500);
  }).catch(function () {
    $('tvEspera').textContent = T('Sem conexão com o servidor de pareamento. Confira a internet da TV e recarregue.', 'No connection to the pairing server. Check the TV internet and reload.', 'No hay conexión con el servidor de emparejamiento. Revisa el internet de la tele y vuelve a cargar la página.');
  });
  carregarYouTube();
  fxIniciar();
  tv.jingle = jingle; window.DancaDebug = tv;   // só para testes automáticos (nada de segredo aqui)
  tv.teste = { tile: tvTile, energia: tvEnergia, comando: tvComando, estado: tvEstadoMsg, mostrarEstado: mostrarEstado, jogo: { novo: jogoNovo, pontuar: jogoPontuar, passo: jogoDesafioPasso } };
  tvDancaMontar();
}

function tvReceber(m) {
  tv.ultimaMsg = m.t + (m.acao ? ':' + m.acao : '');
  if (m.t === 'join') { enviar({ t: 'tv' }); return; }
  if (m.t === 'offer') { tvNovoJogador(m); return; }
  if (m.t === 'ice' && m.to === 'tv' && tv.pcs[m.id]) { try { tv.pcs[m.id].addIceCandidate(m.c); } catch (e) {} return; }
  if (m.t === 'energia' && tv.tiles[m.id]) { tvEnergia(m.id, m.e); tv.mov[m.id] = m.p || []; if ((!!m.c) !== !!tv.composto[m.id]) { tv.composto[m.id] = !!m.c; tv.tiles[m.id].classList.toggle('composto', !!m.c); } return; }
  if (m.t === 'sair' && tv.tiles[m.id]) { tvRemover(m.id); return; }
  if (m.t === 'cmd') { tvComando(m); return; }
}

function tvNovoJogador(m) {
  if (tv.pcs[m.id]) { try { tv.pcs[m.id].close(); } catch (e) {} }
  // o mesmo nome entrando de novo (recarregou a página) substitui o antigo, em vez de duplicar
  Object.keys(tv.tiles).forEach(function (k) { if (k !== m.id && tv.pontos[k] && tv.pontos[k].nome === m.nome) tvRemover(k); });
  var pc = new RTCPeerConnection(ICE);
  tv.pcs[m.id] = pc;
  var tile = tv.tiles[m.id] || tvTile(m.id, m.nome);
  tile.classList.remove('off');
  pc.ontrack = function (ev) { var v = tile.querySelector('video'); if (v.srcObject !== ev.streams[0]) { v.srcObject = ev.streams[0]; v.play().catch(function () {}); } };
  pc.ondatachannel = function (ev) { ev.channel.onmessage = function (x) { try { var d = JSON.parse(x.data); if (tv.tiles[m.id]) { tvEnergia(m.id, d.e); tv.mov[m.id] = d.p || []; if ((!!d.c) !== !!tv.composto[m.id]) { tv.composto[m.id] = !!d.c; tv.tiles[m.id].classList.toggle('composto', !!d.c); } } } catch (e) {} }; };
  pc.onicecandidate = function (ev) { if (ev.candidate) enviar({ t: 'ice', to: m.id, c: ev.candidate.toJSON() }); };
  pc.onconnectionstatechange = function () {
    if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected' || pc.connectionState === 'closed') {
      tile.classList.add('off');
      // sumiu de vez (fechou a página, acabou a bateria): tira da TV depois de 15 s
      clearTimeout(tile.somir); tile.somir = setTimeout(function () { if (tv.pcs[m.id] === pc && pc.connectionState !== 'connected') tvRemover(m.id); }, 15000);
    }
    if (pc.connectionState === 'connected') { tile.classList.remove('off'); clearTimeout(tile.somir); }
  };
  pc.setRemoteDescription(m.sdp).then(function () { return pc.createAnswer(); })
    .then(function (a) { return pc.setLocalDescription(a).then(function () { enviar({ t: 'answer', to: m.id, sdp: pc.localDescription.toJSON() }); }); })
    .catch(function (e) { console.warn('answer', e); });
  $('tvEspera').textContent = T('Conectado! Agora escolha a música no celular.', 'Connected! Now pick a song on the phone.', '¡Conectado! Ahora elige una canción en el móvil.');
}

function tvTile(id, nome) {
  var d = document.createElement('div');
  d.className = 'tile';
  d.innerHTML = '<video autoplay muted playsinline></video><div class="brilho"></div><div class="disco"></div><div class="barra"><i></i></div><div class="combo"></div><div class="mult"></div><div class="nome"><span></span><span class="pontos">0</span></div>';
  d.querySelector('.nome span').textContent = nome || '?';
  $('tvJogadores').appendChild(d);
  tv.tiles[id] = d;
  tv.pontos[id] = jogoNovo(nome);
  return d;
}
function tvRemover(id) {
  try { tv.pcs[id] && tv.pcs[id].close(); } catch (e) {}
  delete tv.pcs[id];
  if (tv.tiles[id]) { tv.tiles[id].remove(); delete tv.tiles[id]; }
  delete tv.pontos[id]; delete tv.energia[id]; delete tv.quente[id];
}
/* Regras do jogo, as mesmas na TV e no modo "só o celular" (ficha docs/specs/danca-jogo-2.md).
   j = uma jogadora; fator = quanto vale cada medida (o celular mede mais vezes por segundo que a TV recebe). */
function jogoNovo(nome) { return { nome: nome || '?', pontos: 0, desde: 0, baixo: 0, mult: 1, soma: 0, n: 0, bonus: 0 }; }
function jogoZerar(j) { j.pontos = 0; j.desde = 0; j.baixo = 0; j.mult = 1; j.soma = 0; j.n = 0; j.bonus = 0; }
// sequência: energia em 60+ sem parar vale x2 depois de 5 s e x3 depois de 10 s; cai com 1,5 s abaixo de 35.
// Devolve true quando o multiplicador mudou.
function jogoPontuar(j, e, agora, fator) {
  if (e >= 60) { j.desde = j.desde || agora; j.baixo = 0; }
  else if (e < 35) { j.baixo = j.baixo || agora; if (agora - j.baixo > 1500) j.desde = 0; }
  else j.baixo = 0;
  var mult = j.desde ? 1 + Math.min(2, Math.floor((agora - j.desde) / 5000)) : 1, mudou = mult !== j.mult;
  j.mult = mult; j.pontos += e / 10 * mult * fator; j.soma += e; j.n++;
  return mudou;
}
// desafio relâmpago: 4 s de "congela" ou "rapido"; quem cumpre (pela média de energia no período) ganha 500.
// st guarda desafio, proxDesafio e semDesafios; devolve null, { inicio: tipo } ou { fim: tipo, ganhou: [ids] }.
function jogoDesafioPasso(st, agora, ativo, jogs) {
  var d = st.desafio;
  if (!ativo) { st.desafio = null; st.proxDesafio = agora + 25000; return d ? { fim: d.tipo, ganhou: [] } : null; }
  if (!d) {
    if (st.semDesafios || agora < (st.proxDesafio || 0) || !Object.keys(jogs).length) return null;
    st.desafio = { tipo: Math.random() < 0.5 ? 'congela' : 'rapido', ate: agora + 4000, soma: {} };
    return { inicio: st.desafio.tipo };
  }
  if (agora < d.ate) return null;
  var ganhou = [];
  Object.keys(d.soma).forEach(function (id) {
    var s = d.soma[id], j = jogs[id]; if (!j || !s[1]) return;
    var media = s[0] / s[1];
    if (d.tipo === 'congela' ? media < 20 : media > 60) { j.bonus += 500; j.pontos += 500; ganhou.push(id); }
  });
  st.desafio = null; st.proxDesafio = agora + 30000;
  return { fim: d.tipo, ganhou: ganhou };
}
function desafioTexto(tipo) { return tipo === 'congela' ? T('CONGELA!', 'FREEZE!', '¡CONGELADOS!') : tipo === 'rapido' ? T('MAIS RÁPIDO!', 'FASTER!', '¡MÁS RÁPIDO!') : ''; }
/* Sons do jogo, feitos aqui (sem arquivo): [frequência, começo em s, duração em s]. Se o aparelho não liberou
   som, fica calado. tv.sons guarda o que foi pedido (para os testes). */
var SONS = { conta: [[660, 0, 0.13]], vai: [[880, 0, 0.35], [1320, 0.05, 0.4]], desafio: [[523, 0, 0.12], [784, 0.12, 0.12], [1047, 0.24, 0.22]],
  premio: [[784, 0, 0.1], [988, 0.09, 0.1], [1319, 0.18, 0.28]], podio: [[523, 0, 0.16], [659, 0.16, 0.16], [784, 0.32, 0.16], [1047, 0.48, 0.5]] };
function som(tipo) {
  tv.sons.push(tipo); if (tv.sons.length > 60) tv.sons.shift();
  try {
    if (!jingle.ac) jingleLigar();
    var ac = jingle.ac; if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    var t = ac.currentTime + 0.02;
    SONS[tipo].forEach(function (n) {
      var o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.linearRampToValueAtTime(0.22, t + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]);
      o.connect(g); g.connect(ac.destination); o.start(t + n[1]); o.stop(t + n[1] + n[2] + 0.05);
    });
  } catch (e) {}
}
function tvEnergia(id, e) {
  e = Math.max(0, Math.min(100, +e || 0));
  tv.energia[id] = e;
  tv.tiles[id].querySelector('.barra i').style.height = e + '%';
  var j = tv.pontos[id], agora = Date.now(), d = tv.desafio;
  if (d) { var s = d.soma[id] || (d.soma[id] = [0, 0]); s[0] += e; s[1]++; }
  if (!tv.tocando || agora < (tv.contaAte || 0)) return;
  if (jogoPontuar(j, e, agora, 1)) tvSelo(id);
  tv.tiles[id].querySelector('.pontos').textContent = Math.round(j.pontos);
}
function tvSelo(id) {
  var m = tv.tiles[id] && tv.tiles[id].querySelector('.mult'), x = tv.pontos[id].mult;
  if (!m) return;
  m.textContent = x > 1 ? 'x' + x : ''; m.classList.remove('on'); if (x > 1) { void m.offsetWidth; m.classList.add('on'); }
}
/* Relógio de meio segundo do desafio relâmpago na TV (as regras estão em jogoDesafioPasso). */
function tvDesafioTick() {
  var agora = Date.now(), el = $('tvDesafio');
  var ev = jogoDesafioPasso(tv, agora, tv.tocando && !tv.fimMostrado && agora >= (tv.contaAte || 0), tv.pontos);
  if (!ev) return;
  if (ev.inicio) { el.textContent = desafioTexto(ev.inicio); el.className = 'ativa ' + ev.inicio; som('desafio'); }
  else {
    el.classList.remove('ativa');
    ev.ganhou.forEach(function (id) { if (tv.tiles[id]) { tv.tiles[id].querySelector('.pontos').textContent = Math.round(tv.pontos[id].pontos); fxMais(tv.tiles[id], '+500 ⭐'); } });
    if (ev.ganhou.length) som('premio');
  }
  tvEstado();   // os celulares sabem na hora
}
function tvEstadoMsg() {
  var p = {};
  Object.keys(tv.pontos).forEach(function (k) { p[k] = { nome: tv.pontos[k].nome, pontos: Math.round(tv.pontos[k].pontos), mult: tv.pontos[k].mult }; });
  return { t: 'estado', tocando: tv.tocando, titulo: tv.titulo, pontos: p, lista: tv.lista, indice: tv.indice, video: tv.videoAtual, desafio: tv.desafio ? tv.desafio.tipo : '' };
}
function tvEstado() { enviar(tvEstadoMsg()); }

/* ?debug no endereço: faixa no canto da TV com os últimos eventos do YouTube e se o som foi liberado
   (estado: -1 não começou, 0 acabou, 1 tocando, 2 pausado, 3 carregando, 5 pronto). Nada de segredo. */
var DEBUG = /[?&]debug\b/.test(location.search), dbgLinhas = [];
function dbg(msg) {
  if (!DEBUG) return;
  var ua = navigator.userActivation, som = ua ? (ua.hasBeenActive ? 'toque:sim' : 'toque:NÃO') : 'toque:?';
  dbgLinhas.push(new Date().toTimeString().slice(0, 8) + ' ' + msg); dbgLinhas = dbgLinhas.slice(-8);
  var el = $('tvDebug'); if (!el) { el = document.createElement('pre'); el.id = 'tvDebug'; el.style.cssText = 'position:fixed;top:8px;left:8px;z-index:99;margin:0;padding:8px 12px;background:rgba(0,0,0,.75);color:#7fffa0;font:16px/1.3 monospace;pointer-events:none;border-radius:8px'; document.body.appendChild(el); }
  el.textContent = 'v' + APP_VERSION + ' ' + som + ' áudio:' + (jingle.ac ? jingle.ac.state : '-') + '\n' + dbgLinhas.join('\n');
}

/* --- YouTube na TV --- */
var ytFila = [], ytPedido = false;
function apiYouTube(cb) {
  if (window.YT && YT.Player) return cb();
  ytFila.push(cb);
  if (ytPedido) return;
  ytPedido = true;
  window.onYouTubeIframeAPIReady = function () { var f = ytFila; ytFila = []; f.forEach(function (x) { x(); }); };
  var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
}
function carregarYouTube() {
  apiYouTube(function () {
    tv.player = new YT.Player('yt', {
      width: '100%', height: '100%', playerVars: { autoplay: 0, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, origin: location.origin },
      events: { onReady: function () { if (tv.pendente) { var m = tv.pendente; tv.pendente = null; tvComando(m); } }, onStateChange: tvYouTubeEstado, onError: tvYouTubeErro }
    });
  });
}
function tvYouTubeEstado(ev) {
  var p = tv.player; dbg('estado ' + ev.data);
  tv.tocando = (ev.data === YT.PlayerState.PLAYING);
  // pausou sem ninguém pedir (o navegador da TV faz isso quando engasga): retoma sozinho, até 5x por música
  if (ev.data === YT.PlayerState.PAUSED && Date.now() - (tv.pausaPedida || 0) > 3000 && Date.now() >= (tv.podioAte || 0) && (tv.retomadas || 0) < 5) {
    tv.retomadas = (tv.retomadas || 0) + 1;
    setTimeout(function () { try { if (p.getPlayerState() === YT.PlayerState.PAUSED && Date.now() - (tv.pausaPedida || 0) > 3000) p.playVideo(); } catch (e) {} }, 1200);
  }
  if (ev.data === YT.PlayerState.PLAYING) tv.retomadas = Math.max(0, (tv.retomadas || 0) - 0);
  try { tv.lista = p.getPlaylist() || []; tv.indice = p.getPlaylistIndex(); } catch (e) { tv.lista = []; tv.indice = -1; }
  if (ev.data === YT.PlayerState.BUFFERING && !carga.ativa && Date.now() - (tv.ultimoPlaying || 0) > 2500) cargaMostrar(T('O YouTube está carregando…', 'YouTube is loading…', 'YouTube está cargando…'));
  if (ev.data === YT.PlayerState.PLAYING) {
    tv.ultimoPlaying = Date.now(); tv.preCarregado = true;
    if (carga.ativa) cargaEsconder();
    if (tv.contaPendente) { tv.contaPendente = false; tvContagem(); }
    var d = p.getVideoData ? p.getVideoData() : null, id = d && d.video_id;
    if (id && id !== tv.videoAtual) {
      // música nova (numa playlist o YouTube emenda sozinho): zera o placar. O pódio da música anterior
      // fica por cima até fechar o tempo dele e some sozinho; a música nunca é pausada pelo jogo
      // (pausar e tocar por código é o que o navegador da TV trata mal)
      tv.videoAtual = id; tv.titulo = (d.title || id); tv.retomadas = 0;
      $('tvTitulo').style.display = 'block'; $('tvTitulo').textContent = '🎵 ' + tv.titulo;
      tvZerar();
      if (tv.fimMostrado) {
        clearTimeout(tv.timerPodio);
        tv.timerPodio = setTimeout(function () { $('tvFim').classList.remove('ativa'); tv.fimMostrado = false; }, Math.max(0, tv.podioAte - Date.now()));
      }
    }
  }
  if (ev.data === YT.PlayerState.ENDED && !tv.fimMostrado) { tvFim(); tv.podioAte = Date.now() + 6000; }
}
/* Erros do tocador: 2 = link inválido; 5 = problema no tocador; 100 = vídeo não existe/privado;
   101 e 150 = o dono não deixa tocar fora do YouTube. Numa playlist, pula para a próxima. */
function tvYouTubeErro(ev) {
  dbg('erro ' + ev.data);
  var c = ev.data, msg = (c === 101 || c === 150) ? T('Esse clipe não deixa tocar fora do YouTube. Pulando…', 'That clip cannot play outside YouTube. Skipping…', 'Este vídeo no se puede ver fuera de YouTube. Pasamos al siguiente…')
    : (c === 100) ? T('Vídeo indisponível ou privado.', 'Video unavailable or private.', 'Vídeo no disponible o privado.')
    : (c === 2 && tv.pediuPlaylist) ? T('Playlist privada ou link inválido. No YouTube, mude a playlist para “Não listada”.', 'Private playlist or bad link. On YouTube, set the playlist to “Unlisted”.', 'Lista privada o enlace incorrecto. En YouTube, pon la lista como «No listada».')
    : (c === 2) ? T('Link do vídeo inválido. Tente outra música.', 'Invalid video link. Try another song.', 'Enlace de vídeo incorrecto. Prueba con otra canción.')
    : T('Erro do YouTube ', 'YouTube error ', 'Error de YouTube ') + c;
  tv.titulo = msg; $('tvTitulo').style.display = 'block'; $('tvTitulo').textContent = '⚠️ ' + msg;
  try { if (tv.player.getPlaylist && (tv.player.getPlaylist() || []).length > 1) setTimeout(function () { tv.player.nextVideo(); }, 1500); } catch (e) {}
}
/* Tela de carregamento: anel com a porcentagem REAL do que o YouTube já baixou, dançarina pulando,
   fundo girando e piscando, emojis subindo. Antes de começar, segura até ter ~12% baixado (uns
   30-60 s de música), para não engasgar no meio. Também aparece quando o YouTube para para carregar. */
var carga = { ativa: false, timer: 0, meta: 0.12, inicio: 0, emojiTimer: 0 };
function cargaMostrar(msg) {
  var el = $('tvCarga'); el.classList.add('ativa'); carga.ativa = true; carga.inicio = carga.inicio || Date.now();
  if (msg) $('cargaMsg').textContent = msg;
  if (!carga.emojiTimer) carga.emojiTimer = setInterval(function () {
    var e = document.createElement('span'); e.textContent = ['🎵', '✨', '💃', '🕺', '🎉', '⭐', '🌈', '💥', '🎶', '💖'][Math.floor(Math.random() * 10)];
    e.style.left = Math.random() * 95 + '%'; e.style.bottom = '-8vh'; $('cargaEmojis').appendChild(e); setTimeout(function () { e.remove(); }, 2700);
    $('cargaDancante').textContent = Math.random() < 0.5 ? '💃' : '🕺';
  }, 180);
  if (!carga.timer) carga.timer = setInterval(cargaAtualizar, 250);
  jingleTocar(true);
}
function cargaPct(p) { p = Math.max(0, Math.min(100, Math.round(p))); $('cargaPct').textContent = p + '%'; $('cargaBarra').style.strokeDashoffset = 100 - p; }
function cargaEsconder() {
  $('tvCarga').classList.remove('ativa'); carga.ativa = false; carga.inicio = 0; carga.ultimaF = -1; carga.parouEm = 0; carga.empurrou = false;
  clearInterval(carga.timer); carga.timer = 0; clearInterval(carga.emojiTimer); carga.emojiTimer = 0; $('cargaEmojis').innerHTML = '';
  jingleTocar(false);
}
function cargaAtualizar() {
  var p = tv.player; if (!p || !p.getVideoLoadedFraction) return;
  var f = 0; try { f = p.getVideoLoadedFraction() || 0; } catch (e) {}
  var st = -1; try { st = p.getPlayerState(); } catch (e2) {}
  // porcentagem só quando o navegador informa (na LG vem 0): senão mostra reticências
  if (f > 0) cargaPct(f * 100); else { $('cargaPct').textContent = '…'; $('cargaBarra').style.strokeDashoffset = 100 - ((Date.now() / 30) % 100); }
  if (st === YT.PlayerState.PLAYING) { cargaEsconder(); return; }
  var ha = Date.now() - carga.inicio;
  // o YouTube nunca é pausado pelo app: se demorar, dá um empurrão e, passado o limite, sai da frente
  if (ha > 6000 && !carga.empurrou) { carga.empurrou = true; try { p.playVideo(); } catch (e3) {} }
  if (ha > 12000) cargaEsconder();
}
/* Música de espera gerada pelo próprio app (Web Audio): bateria, baixo e arpejo estilo videogame,
   124 bpm, instrumental, sem direitos de ninguém. Toca só enquanto a tela de carregamento aparece,
   com entrada e saída suaves. Nenhum arquivo de áudio é baixado. */
var jingle = { ac: null, master: null, duck: null, timer: 0, passo: 0, proximo: 0, bpm: 128, ligado: false };
function jingleLigar() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC || jingle.ac) return;
    jingle.ac = new AC(); jingle.master = jingle.ac.createGain(); jingle.master.gain.value = 0;
    var lp = jingle.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
    jingle.master.connect(lp); lp.connect(jingle.ac.destination);
    // "bombada" de pop de pista: tudo que não é bateria passa por aqui e abaixa a cada bumbo
    jingle.duck = jingle.ac.createGain(); jingle.duck.gain.value = 1; jingle.duck.connect(jingle.master);
    if (jingle.ac.state === 'suspended') jingle.ac.resume();
  } catch (e) { jingle.ac = null; }
}
function jingleTocar(on) {
  if (!jingle.ac || on === jingle.ligado) return;
  jingle.ligado = on;
  var g = jingle.master.gain, t = jingle.ac.currentTime;
  if (jingle.ac.state === 'suspended') jingle.ac.resume();
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? 0.28 : 0, t + (on ? 0.6 : 0.8));
  if (on && !jingle.timer) { jingle.passo = 0; jingle.proximo = t + 0.05; jingle.timer = setInterval(jingleAgendar, 25); }
  if (!on && jingle.timer) { setTimeout(function () { if (!jingle.ligado) { clearInterval(jingle.timer); jingle.timer = 0; } }, 900); }
}
function jingleAgendar() {
  var ac = jingle.ac, dur16 = 60 / jingle.bpm / 4;
  while (jingle.proximo < ac.currentTime + 0.12) { jingleNota(jingle.passo, jingle.proximo, dur16); jingle.passo = (jingle.passo + 1) % 128; jingle.proximo += dur16; }
}
function jingleNota(passo, t, d) {
  var ac = jingle.ac, bat = jingle.master, syn = jingle.duck, p16 = passo % 16, compasso = Math.floor(passo / 16) % 8, refrao = compasso >= 4;
  // acordes pop (vi IV I V, a receita de "Teenage Dream"/"Firework"), em Hz
  var acordes = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [261.6, 329.6, 392.0], [196.0, 246.9, 293.7]];
  var acd = acordes[compasso % 4], raiz = acd[0] / 2;
  function osc(tipo, f, t0, dur, vol, dest, detune, para) {
    var o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0); if (detune) o.detune.value = detune;
    if (para) o.frequency.exponentialRampToValueAtTime(para, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function ruido(t0, dur, vol, hp, dest, lpf) {
    var n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
    for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
    var src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); src.buffer = b; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.value = vol; src.connect(f);
    if (lpf) { var l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lpf; f.connect(l); l.connect(g); } else f.connect(g);
    g.connect(dest); src.start(t0);
  }
  // bumbo em todos os tempos + bombada nos synths
  if (p16 % 4 === 0) {
    osc('sine', 160, t, 0.18, 1.0, bat, 0, 42);
    var dg = syn.gain; dg.cancelScheduledValues(t); dg.setValueAtTime(0.3, t); dg.linearRampToValueAtTime(1, t + 0.28);
  }
  if (p16 === 4 || p16 === 12) { ruido(t, 0.2, 0.55, 1200, bat, 6000); ruido(t + 0.012, 0.12, 0.3, 2000, bat); }   // palma + caixa
  if (refrao ? true : p16 % 2 === 0) ruido(t, p16 % 4 === 2 ? 0.09 : 0.035, p16 % 2 ? 0.08 : 0.16, 8000, bat);   // chimbal (16avos no refrão)
  // baixo pulsante em colcheias, oitava acima nos contratempos
  if (p16 % 2 === 0) { osc('sawtooth', p16 % 4 === 2 ? raiz * 2 : raiz, t, d * 1.7, 0.14, syn); osc('square', raiz, t, d * 1.7, 0.06, syn); }
  // acordes de synth brilhante em rajadas (3 serras desafinadas por nota) no ritmo pop: 1, 2e, 3e
  if (p16 === 0 || p16 === 6 || p16 === 10 || (refrao && p16 === 14)) {
    var dur = (p16 === 0 ? 5 : 3) * d;
    acd.forEach(function (f) { [-8, 0, 8].forEach(function (dt) { osc('sawtooth', f * 2, t, dur, refrao ? 0.05 : 0.035, syn, dt); }); });
  }
  // gancho de melodia no refrão (semitons acima de C5), com rajada no último compasso antes
  var ganchoA = [7, null, 7, 9, null, 7, null, 4, 2, null, 0, null, 2, null, 4, null];
  var ganchoB = [7, null, 9, 11, null, 12, null, 9, 7, null, 4, null, 2, null, 0, null];
  if (refrao) { var n = (compasso % 2 ? ganchoB : ganchoA)[p16]; if (n !== null) { var f = 523.25 * Math.pow(2, n / 12); osc('square', f, t, d * 1.8, 0.09, syn); osc('sawtooth', f, t, d * 1.8, 0.05, syn, 6); } }
  // subida ("vuuush") nos 2 compassos antes do refrão
  if (compasso === 2 && p16 === 0) {
    var n2 = Math.floor(ac.sampleRate * d * 32), b2 = ac.createBuffer(1, n2, ac.sampleRate), x2 = b2.getChannelData(0);
    for (var i2 = 0; i2 < n2; i2++) x2[i2] = (Math.random() * 2 - 1) * Math.pow(i2 / n2, 2);
    var s2 = ac.createBufferSource(), f2 = ac.createBiquadFilter(), g2 = ac.createGain(); s2.buffer = b2; f2.type = 'bandpass'; f2.Q.value = 1.2;
    f2.frequency.setValueAtTime(300, t); f2.frequency.exponentialRampToValueAtTime(7000, t + d * 32); g2.gain.value = 0.22;
    s2.connect(f2); f2.connect(g2); g2.connect(bat); s2.start(t);
  }
  // batida de caixa acelerando no fim da subida
  if (compasso === 3 && p16 >= 8 && (p16 % 2 === 0 || p16 >= 12)) ruido(t, 0.12, 0.35 + (p16 - 8) * 0.04, 1500, bat, 6000);
}
function tvZerar() {
  Object.keys(tv.pontos).forEach(function (k) {
    jogoZerar(tv.pontos[k]);
    if (tv.tiles[k]) { tv.tiles[k].querySelector('.pontos').textContent = '0'; tvSelo(k); }
  });
  tv.desafio = null; $('tvDesafio').classList.remove('ativa'); tv.proxDesafio = Math.max(Date.now(), tv.contaAte || 0) + 25000;
}
function tvComando(m) {
  var p = tv.player; dbg('cmd ' + m.acao);
  if (m.acao === 'desafios') { tv.semDesafios = !m.on; return; }
  tv.ultimoCmd = m.acao + (p && p.loadVideoById ? '' : ' (tocador ainda não pronto)');
  if (!p || !p.loadVideoById) { if (m.acao === 'carregar' || m.acao === 'playlist') tv.pendente = m; return; }   // chegou antes do tocador: toca assim que ele ficar pronto
  function comecar() { tv.contaPendente = true; tv.fimMostrado = false; tv.podioAte = 0; clearTimeout(tv.timerPodio); $('tvFim').classList.remove('ativa'); $('tvCapa').style.display = 'none'; tvZerar(); tv.preCarregado = false; cargaMostrar(T('Carregando a música…', 'Loading the song…', 'Cargando la canción…')); }
  if (m.acao === 'carregar' && m.video) {
    comecar(); tv.pediuPlaylist = false; tv.titulo = m.titulo || m.video; tv.videoAtual = m.video; tv.lista = []; tv.indice = -1;
    $('tvTitulo').style.display = 'block'; $('tvTitulo').textContent = '🎵 ' + tv.titulo;
    p.loadVideoById({ videoId: m.video, suggestedQuality: 'hd720' }); p.playVideo();
  } else if (m.acao === 'playlist' && m.lista) {
    comecar(); tv.pediuPlaylist = true; tv.videoAtual = ''; tv.titulo = T('Playlist…', 'Playlist…', 'Lista…');
    p.loadPlaylist({ list: m.lista, listType: 'playlist', index: m.indice || 0 }); p.playVideo();
  } else if (m.acao === 'indice' && tv.lista.length) {
    comecar(); p.playVideoAt(+m.i || 0);
  } else if (m.acao === 'proxima' && tv.lista.length) {
    comecar(); p.nextVideo();
  } else if (m.acao === 'anterior' && tv.lista.length) {
    comecar(); p.previousVideo();
  } else if (m.acao === 'posicao') {
    $('tv').className = 'ativa ' + (m.pos === 'esq' || m.pos === 'baixo' ? m.pos : '') + (m.grande ? ' grande' : '');
    setTimeout(fxMedir, 50);
  } else if (m.acao === 'efeitos') {
    fxModo(m.modo);
  } else if (m.acao === 'pausa') {
    tv.pausaPedida = Date.now();
    if (p.getPlayerState && p.getPlayerState() === YT.PlayerState.PLAYING) p.pauseVideo(); else p.playVideo();
  } else if (m.acao === 'reiniciar') {
    comecar(); p.seekTo(0, true); p.playVideo();
  }
}
/* Figuras dançando ao fundo da tela de espera: silhuetas desenhadas aqui (SVG), sem rosto, sem foto e sem arquivo
   de fora. Só giram e balançam (transform), que é leve para a TV. Ficha: docs/specs/danca-aparencia.md. */
function tvDancaMontar() {
  var cores = ['#ff2bd6', '#ffd60a', '#2bff88', '#2bb5ff', '#b52bff', '#ff7a2b'], h = '';
  for (var i = 0; i < 6; i++) {
    h += '<svg viewBox="0 0 100 200" style="color:' + cores[i] + ';animation-delay:-' + (i * 0.37).toFixed(2) + 's"><g class="corpo" style="animation-delay:-' + (i * 0.23).toFixed(2) + 's">' +
      '<circle cx="50" cy="26" r="15"/>' +
      '<path d="M38 46h24l6 58H32z"/>' +
      '<path class="bracoE" d="M40 52L14 30" /><path class="bracoD" d="M60 52L86 30"/>' +
      '<path class="pernaE" d="M42 102L32 176"/><path class="pernaD" d="M58 102L68 176"/>' +
      '</g></svg>';
  }
  $('tvDanca').innerHTML = h;
}
/* "3, 2, 1, DANÇA!" por cima da música que o celular pediu. Não mexe no tocador: é só um texto animado.
   Os pontos começam a contar no "DANÇA!" (tv.contaAte). */
function tvContagem() {
  var el = $('tvConta'), passos = ['3', '2', '1', T('DANÇA!', 'DANCE!', '¡BAILA!')], i = 0;
  clearTimeout(tv.timerConta); tv.contaAte = Date.now() + 2100; tv.proxDesafio = tv.contaAte + 25000;
  function passo() {
    if (i >= passos.length) { el.classList.remove('ativa'); return; }
    el.textContent = passos[i]; el.classList.remove('ativa'); void el.offsetWidth; el.classList.add('ativa');
    som(i === passos.length - 1 ? 'vai' : 'conta');
    tv.timerConta = setTimeout(passo, i === passos.length - 1 ? 1100 : 700); i++;
  }
  passo();
}
/* Estrelas da música: pela média de energia (20+ = 1, 40+ = 2, 60+ = 3). */
function tvEstrelas(j) { var m = j.n ? j.soma / j.n : 0; return m >= 60 ? 3 : m >= 40 ? 2 : m >= 20 ? 1 : 0; }
function tvFim() {
  tv.fimMostrado = true;
  var lista = Object.keys(tv.pontos).map(function (k) { return tv.pontos[k]; }).sort(function (a, b) { return b.pontos - a.pontos; });
  var med = ['🥇', '🥈', '🥉'];
  var h = lista.map(function (j, i) { return '<div class="linha' + (i === 0 ? ' campea' : '') + '" style="animation-delay:' + (i * 0.25).toFixed(2) + 's">' + (med[i] || '🎉') + ' ' + escapar(j.nome) + ' — <b style="color:#ffd66e" data-fim="' + Math.round(j.pontos) + '">0</b> <span class="estrelas">' + ['', '⭐', '⭐⭐', '⭐⭐⭐'][tvEstrelas(j)] + '</span></div>'; }).join('') || '<div>' + T('Ninguém dançou?', 'Nobody danced?', '¿Nadie ha bailado?') + '</div>';
  // recorde da casa: só neste aparelho (pontos e o nome digitado)
  var rec = {}; try { rec = JSON.parse(localStorage.getItem('danca:recorde')) || {}; } catch (e) { rec = {}; }
  var topo = lista[0], pts = topo ? Math.round(topo.pontos) : 0;
  if (pts > 0 && pts > (rec.p || 0)) {
    try { localStorage.setItem('danca:recorde', JSON.stringify({ p: pts, nome: topo.nome })); } catch (e2) {}
    h += '<div class="recorde novo">🏅 ' + T('Novo recorde da casa!', 'New house record!', '¡Nuevo récord de la casa!') + '</div>';
  } else if (rec.p) h += '<div class="recorde">' + T('Recorde da casa: ', 'House record: ', 'Récord de la casa: ') + rec.p + ' (' + escapar(rec.nome || '?') + ')</div>';
  $('tvRanking').innerHTML = h;
  // os pontos sobem contando até o valor final
  var ini = Date.now(), bs = $('tvRanking').querySelectorAll('b[data-fim]');
  clearInterval(tv.timerSobe);
  tv.timerSobe = setInterval(function () {
    var f = Math.min(1, (Date.now() - ini) / 1200);
    for (var i = 0; i < bs.length; i++) bs[i].textContent = Math.round(+bs[i].getAttribute('data-fim') * f);
    if (f >= 1) clearInterval(tv.timerSobe);
  }, 50);
  $('tvFim').classList.add('ativa');
  som('podio');
  fxConfete();
}
/* --- Efeitos: neon nas câmeras, fogos e clarões, tudo puxado pela energia de quem dança.
   Canvas em 960x540 esticado para a tela (leve para o navegador da TV). Modos: off | suave | forte.
   "forte" pisca a tela inteira (no máximo ~3 vezes por segundo): aviso de fotossensibilidade no celular. --- */
var fx = { modo: 'suave', parts: [], ctx: null, hue: 0, ultimoFlash: 0, ultimoQuadro: 0, frases: null, rect: null, esc: 0.5, leve: false, quedas: 0, lento: 0, rapido: 0 };
/* O canvas de efeitos cobre só a zona das câmeras (não o vídeo do YouTube), em meia resolução: leve para a TV. */
function fxMedir() { var c = $('tvFx'), r = c.getBoundingClientRect(); fx.rect = r; c.width = Math.max(2, Math.round(r.width * fx.esc)); c.height = Math.max(2, Math.round(r.height * fx.esc)); }
function fxXY(x, y) { return [(x - fx.rect.left) * fx.esc, (y - fx.rect.top) * fx.esc]; }   // da tela para o canvas
function fxIniciar() {
  var c = $('tvFx'); fx.ctx = c.getContext('2d'); fxMedir();
  window.addEventListener('resize', fxMedir);
  fx.frases = T(['🔥 PEGANDO FOGO!', '⭐ ARRASOU!', '💃 VAI VAI VAI!', '🎉 UAU!'], ['🔥 ON FIRE!', '⭐ AMAZING!', '💃 GO GO GO!', '🎉 WOW!'], ['🔥 ¡ESTÁS QUE ARDES!', '⭐ ¡LO HAS BORDADO!', '💃 ¡VAMOS, VAMOS!', '🎉 ¡HALA!']);
  requestAnimationFrame(fxQuadro);
}
function fxModo(m) {
  fx.modo = (m === 'off' || m === 'forte') ? m : 'suave';
  if (fx.modo === 'off') {
    fx.parts = [];
    Object.keys(tv.tiles).forEach(function (k) { var t = tv.tiles[k]; ['--hue', '--inv'].forEach(function (v) { t.style.setProperty(v, v === '--hue' ? '0deg' : '0'); }); t.style.setProperty('--luz', '1.1'); t.style.setProperty('--sat', '1.2'); t.style.setProperty('--contraste', '1.1'); t.style.setProperty('--neon', '#fff'); t.style.boxShadow = 'none'; t.querySelector('.disco').style.opacity = 0; t.querySelector('.brilho').style.opacity = 0; });
  }
}
function fxQuadro(ts) {
  requestAnimationFrame(fxQuadro);
  var bruto = fx.ultimoQuadro ? ts - fx.ultimoQuadro : 16.7, dt = Math.min(50, bruto) / 16.7; fx.ultimoQuadro = ts;   // em "quadros de 60 fps"
  // modo leve automático: se a TV não dá conta (quadros > 45 ms por 2 s), reduz os fogos e desliga os filtros e
  // brilhos da câmera (classe "leve" no #tv: é o que pesa no navegador antigo). Volta quando folga por 8 s; na
  // segunda vez fica até a página abrir de novo, para a cor da câmera não ficar ligando e desligando.
  if (bruto > 45) { fx.lento += Math.min(bruto, 250); fx.rapido = 0; if (fx.lento > 2000 && !fx.leve) { fx.leve = true; fx.quedas++; $('tv').classList.add('leve'); fx.parts.length = Math.min(fx.parts.length, 200); } }
  else { fx.rapido += bruto; fx.lento = 0; if (fx.rapido > 8000 && fx.leve && fx.quedas < 2) { fx.leve = false; $('tv').classList.remove('leve'); } }
  var ids = Object.keys(tv.tiles), ctx = fx.ctx, W = ctx.canvas.width, H = ctx.canvas.height, leve = fx.leve ? 0.45 : 1, teto = fx.leve ? 350 : 1200;
  if (!fx.rect) fxMedir();
  var soma = 0; ids.forEach(function (k) { soma += tv.energia[k] || 0; });
  if (fx.modo === 'off') { ctx.clearRect(0, 0, W, H); return; }
  var forte = fx.modo === 'forte';
  fx.hue = (fx.hue + dt * (0.6 + soma / 120)) % 360;
  var maior = 0, batida = Math.pow(Math.abs(Math.sin(ts * Math.PI / 500)), 6);   // 0..1, pico a cada 500 ms
  ids.forEach(function (k, i) {
    var t = tv.tiles[k], e = tv.energia[k] || 0; if (e > maior) maior = e;
    var h = (fx.hue + i * 120) % 360, neon = 'hsl(' + h + ',100%,60%)';
    t.style.setProperty('--neon', neon);
    t.style.boxShadow = '0 0 ' + (1.5 + e / 12) + 'vh ' + (0.3 + e / 50) + 'vh ' + neon;
    if (tv.composto[k]) return;   // o celular já desenhou tudo
    // a imagem: cores VIVAS mas pele natural (sem girar a matiz; só um tremor de ±6°), luz pulsando a 120 bpm
    t.style.setProperty('--hue', Math.round(Math.sin(ts / 700 + i) * 6 * (e / 100)) + 'deg');
    t.style.setProperty('--luz', (1.08 + batida * (0.18 + e / 300) * (forte ? 1.5 : 1)).toFixed(2));
    t.style.setProperty('--sat', forte ? 2.3 : 1.9);
    t.style.setProperty('--contraste', forte ? 1.25 : 1.15);
    // as cores fortes ficam nas BORDAS da imagem (vinheta de luz) e no brilho neon, não em cima do rosto
    var disco = t.querySelector('.disco');
    disco.style.setProperty('--c1', 'hsl(' + h + ',100%,55%)'); disco.style.setProperty('--c2', 'hsl(' + ((h + 180) % 360) + ',100%,55%)');
    disco.style.setProperty('--ang', Math.round(ts / 12 + i * 60) % 360 + 'deg');
    disco.style.opacity = (forte ? 0.85 : 0.6) * (0.5 + 0.5 * batida) * (0.5 + e / 150);
    t.querySelector('.brilho').style.opacity = (forte ? 0.35 : 0.22) * Math.min(1, e / 70) * (0.6 + 0.4 * batida);
    if (forte) {
      // clarão invertido curto quando se mexe (no máximo ~3 por segundo)
      if (e > 50 && ts - (t.ultimoInv || 0) > 330 && Math.random() < 0.6) { t.ultimoInv = ts; t.style.setProperty('--inv', '1'); setTimeout(function () { t.style.setProperty('--inv', '0'); }, 45); }
    } else t.style.setProperty('--inv', '0');
    // pontinhos subindo quando se mexe (com música valem pontos de verdade)
    if (e > 45 && ts - (t.ultimoMais || 0) > (forte ? 350 : 600)) { t.ultimoMais = ts; fxMais(t, tv.tocando ? '+' + Math.round(e / 10) : ['✨', '💥', '⭐', '🔥'][Math.floor(Math.random() * 4)]); }
    // combo: energia alta por 1,5 s acende a frase
    if (e > 65) { tv.quente[k] = (tv.quente[k] || ts); if (ts - tv.quente[k] > 1500 && !t.classList.contains('quente')) { t.querySelector('.combo').textContent = fx.frases[Math.floor(Math.random() * fx.frases.length)]; t.classList.add('quente'); } }
    else if (e < 40) { delete tv.quente[k]; t.classList.remove('quente'); }
    // fogos: quanto mais energia, mais explosões perto da câmera
    if (Math.random() < Math.pow(e / 100, 2) * (forte ? 0.4 : 0.2) * (tv.tocando ? 1 : 0.4) * leve * dt && fx.parts.length < teto) {
      var r = t.getBoundingClientRect(), xy = fxXY(r.left - 30 + Math.random() * (r.width + 60), r.top - 30 + Math.random() * (r.height + 60));
      fxFogo(xy[0], xy[1], h);
    }
  });
  // clarão de tela (só no modo forte, no máximo a cada 350 ms)
  if (forte && tv.tocando && maior > 60 && ts - fx.ultimoFlash > 350 && Math.random() < 0.5) {
    fx.ultimoFlash = ts; var f = $('tvFlash');
    f.style.display = 'block'; f.style.background = 'hsl(' + fx.hue + ',100%,70%)'; f.style.transition = 'none'; f.style.opacity = '.3';
    setTimeout(function () { f.style.transition = 'opacity .18s'; f.style.opacity = '0'; setTimeout(function () { f.style.display = 'none'; }, 200); }, 60);
  }
  // faíscas, rastros e EXPLOSÕES onde a pessoa se mexeu (pontos que o celular manda)
  ids.forEach(function (k, i) {
    var pts = tv.mov[k]; if (!pts || !pts.length || tv.composto[k]) return;
    var t = tv.tiles[k], v = t.querySelector('video'), r = t.getBoundingClientRect();
    var vw = v.videoWidth || 16, vh = v.videoHeight || 9, esc = Math.max(r.width / vw, r.height / vh), dw = vw * esc, dh = vh * esc;
    var ox = r.left + (r.width - dw) / 2, oy = r.top + (r.height - dh) / 2, h = (fx.hue + i * 120) % 360, forte = fx.modo === 'forte';
    pts.forEach(function (p, pi) {
      var cx0 = ox + (1 - p[0]) * dw, cy0 = oy + p[1] * dh;                   // (1 - x): a imagem na TV é espelhada
      if (cx0 < r.left || cx0 > r.right || cy0 < r.top || cy0 > r.bottom) return;
      var xy = fxXY(cx0, cy0), x = xy[0], y = xy[1], f = p[2] / 100, hp = (h + pi * 40) % 360;
      // rastro: bola de luz colorida que fica alguns quadros
      if (fx.parts.length < teto) fx.parts.push({ x: x, y: y, vx: 0, vy: 0, g: 0, vida: 16, tam: (14 + f * 22) * fx.esc * 2, cor: 'hsla(' + hp + ',100%,65%,.6)' });
      // faíscas saindo do ponto
      var n = Math.round(f * (forte ? 12 : 7) * leve);
      for (var j = 0; j < n && fx.parts.length < teto; j++) {
        var a = Math.random() * Math.PI * 2, vel = 1 + Math.random() * 3;
        fx.parts.push({ x: x, y: y, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel - 1, g: 0.03, vida: 20 + Math.random() * 22, tam: 2.5 + Math.random() * 3.5, cor: 'hsl(' + (hp + Math.random() * 60) + ',100%,' + (60 + Math.random() * 30) + '%)' });
      }
      // mexeu forte: EXPLODE
      if (f > 0.7 && Math.random() < (forte ? 0.12 : 0.07) * leve * dt && fx.parts.length < teto) fxFogo(x, y, hp);
      // de vez em quando um símbolo no lugar
      if (f > 0.5 && Math.random() < 0.04 * dt) { var d = document.createElement('div'); d.className = 'mais'; d.textContent = ['✨', '💫', '⚡', '🎵', '💖', '🌈', '💥', '⭐'][Math.floor(Math.random() * 8)]; d.style.left = ((cx0 - r.left) / r.width * 100) + '%'; d.style.top = ((cy0 - r.top) / r.height * 100) + '%'; t.appendChild(d); setTimeout(function () { d.remove(); }, 1200); }
    });
  });
  // partículas
  ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  for (var i = fx.parts.length - 1; i >= 0; i--) {
    var p = fx.parts[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 0.985; p.vida -= dt;
    if (p.vida <= 0 || p.y > H + 10 || p.x < -20 || p.x > W + 20) { fx.parts.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 25));
    ctx.fillStyle = p.cor;
    if (p.tam > 6) { ctx.beginPath(); ctx.arc(p.x, p.y, p.tam / 2, 0, 6.2832); ctx.fill(); } else ctx.fillRect(p.x, p.y, p.tam, p.tam);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function fxFogo(x, y, h) {
  var n = 28 + Math.floor(Math.random() * 16), hh = (h + Math.random() * 60 - 30 + 360) % 360;
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 4.5;
    fx.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.06, vida: 40 + Math.random() * 35, tam: 2 + Math.random() * 3, cor: 'hsl(' + (hh + Math.random() * 40) + ',100%,' + (55 + Math.random() * 30) + '%)' });
  }
}
function fxMais(tile, texto) {
  var d = document.createElement('div'); d.className = 'mais'; d.textContent = texto;
  d.style.left = (10 + Math.random() * 60) + '%'; d.style.top = (30 + Math.random() * 40) + '%';
  tile.appendChild(d); setTimeout(function () { d.remove(); }, 1200);
}
function fxConfete() {
  if (fx.modo === 'off') return;
  var W = fx.ctx.canvas.width;
  for (var i = 0; i < 220; i++) fx.parts.push({ x: Math.random() * W, y: -20 - Math.random() * 300, vx: Math.random() * 2 - 1, vy: 1 + Math.random() * 2, g: 0.01, vida: 300, tam: 4 + Math.random() * 5, cor: 'hsl(' + Math.random() * 360 + ',100%,60%)' });
}

function escapar(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* =====================================================================
   CELULAR
   ===================================================================== */
var cel = { id: idNovo(), nome: '', pc: null, stream: null, frente: false, cams: [], camIdx: -1, timerEnergia: 0, tvViu: false, wake: null, ultimoEstado: null };
var modo = { solo: false, comp: false };   // solo: sem TV, tudo no celular; comp: o celular desenha os efeitos e manda o vídeo pronto

function entrar() {
  var nome = $('nome').value.trim(), cod = modo.solo ? 'SOLO' : $('codigo').value.trim().toUpperCase();
  var erro = $('entrarErro'); erro.style.display = 'none';
  if (!nome || (!modo.solo && cod.length !== 6)) { erro.textContent = T('Digite o nome e as 6 letras do código.', 'Type the name and the 6-letter code.', 'Escribe el nombre y las 6 letras del código.'); erro.style.display = 'block'; return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.RTCPeerConnection) {
    erro.textContent = T('Este navegador não deixa usar a câmera. Abra no Chrome ou no Safari.', 'This browser cannot use the camera. Open it in Chrome or Safari.', 'Este navegador no deja usar la cámara. Ábrelo en Chrome o en Safari.'); erro.style.display = 'block'; return;
  }
  cel.nome = nome; CODIGO = cod;
  try { localStorage.setItem('danca:nome', nome); if (!modo.solo) localStorage.setItem('danca:codigo', cod); } catch (e) {}
  $('btEntrar').disabled = true;
  if (modo.solo) {
    ligarCamera().then(function () {
      tela('jogo'); $('jogo').classList.add('solo');
      $('jogoNome').textContent = nome; $('jogoCodigo').textContent = '🎧';
      status(T('Só o celular', 'Phone only', 'Solo el móvil'), 'ok');
      ligarComp(true); soloIniciar();
      pedirWakeLock();
      cel.timerEnergia = setInterval(medirEnergia, 120);
    }).catch(function (e) {
      $('btEntrar').disabled = false;
      erro.textContent = (e && e.name === 'NotAllowedError') ? T('Você precisa permitir a câmera.', 'You need to allow the camera.', 'Tienes que dar permiso para usar la cámara.') : T('Não deu: ', 'Failed: ', 'No ha funcionado: ') + (e && e.message || e);
      erro.style.display = 'block';
    });
    return;
  }
  ligarCamera().then(function () {
    return abrirCanal(cod, celReceber);
  }).then(function () {
    tela('jogo');
    $('jogoNome').textContent = nome; $('jogoCodigo').textContent = cod;
    status(T('Procurando a TV…', 'Looking for the TV…', 'Buscando la tele…'));
    enviar({ t: 'join', id: cel.id, nome: nome });
    setTimeout(function () { if (!cel.tvViu) status(T('TV não encontrada. Confira o código e se a TV está nesta página.', 'TV not found. Check the code and that the TV is on this page.', 'No encontramos la tele. Revisa el código y que la tele esté en esta página.'), 'erro'); }, 6000);
    pedirWakeLock();
    cel.timerEnergia = setInterval(medirEnergia, 120);
  }).catch(function (e) {
    $('btEntrar').disabled = false;
    erro.textContent = (e && e.name === 'NotAllowedError') ? T('Você precisa permitir a câmera.', 'You need to allow the camera.', 'Tienes que dar permiso para usar la cámara.') : T('Não deu para conectar: ', 'Could not connect: ', 'No se ha podido conectar: ') + (e && e.message || e);
    erro.style.display = 'block';
  });
}

/* Câmeras: a primeira vez pede a traseira; depois lista TODAS as câmeras do aparelho (nos Samsung a
   grande-angular 0.5x aparece como uma câmera separada) e o botão 🔄 vai passando por elas. Zoom quando
   o navegador oferece. */
/* Câmeras. O 🔄 alterna frontal e traseira pelo facingMode, o único jeito que sempre funciona nos
   Samsung (passar pelos deviceId abria câmeras pretas, e a lista de "câmeras ruins" da 1.3.2 acabava
   banindo a frontal para sempre). A grande-angular vem pela barra de zoom (0.5x), quando o aparelho deixa. */
try { localStorage.removeItem('danca:camsRuins'); } catch (e) {}   // limpa a lista antiga que banía a frontal
function ligarCamera(deviceId, tentativa) {
  tentativa = tentativa || 0;
  if (cel.stream) cel.stream.getTracks().forEach(function (t) { t.stop(); });
  var v = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24 } };
  if (deviceId) v.deviceId = { exact: deviceId }; else v.facingMode = cel.frente ? 'user' : 'environment';
  return navigator.mediaDevices.getUserMedia({ video: v, audio: false })
    .catch(function (err) {
      // o aparelho ainda está soltando a câmera anterior: espera e tenta de novo (2x)
      if (tentativa < 2) return new Promise(function (ok) { setTimeout(ok, 600); }).then(function () { return navigator.mediaDevices.getUserMedia({ video: v, audio: false }); });
      throw err;
    })
    .catch(function (err) {
      // último recurso: traseira (ou frontal) por facingMode, depois qualquer uma
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: cel.frente ? 'user' : 'environment' }, audio: false })
        .catch(function () { return navigator.mediaDevices.getUserMedia({ video: true, audio: false }); });
    })
    .then(function (s) {
      cel.stream = s; $('cam').srcObject = s; $('cam').play && $('cam').play().catch(function () {});
      var track = s.getVideoTracks()[0], st = track.getSettings ? track.getSettings() : {};
      cel.frente = st.facingMode === 'user' || /front|frontal|user/i.test(track.label || '');
      $('cam').classList.toggle('frente', cel.frente);
      if (cel.pc && !modo.comp) { var sender = cel.pc.getSenders().find(function (x) { return x.track && x.track.kind === 'video'; }); if (sender) sender.replaceTrack(track); }
      anterior = null;
      return listarCameras(st.deviceId).then(function () { prepararZoom(track); });
    });
}
function trocarCamera() { cel.frente = !cel.frente; ligarCamera().catch(function () {}); }
function listarCameras(atual) {
  if (!navigator.mediaDevices.enumerateDevices) return Promise.resolve();
  return navigator.mediaDevices.enumerateDevices().then(function (ds) {
    cel.cams = ds.filter(function (d) { return d.kind === 'videoinput'; });
    cel.camIdx = Math.max(0, cel.cams.findIndex(function (d) { return d.deviceId === atual; }));
    var c = cel.cams[cel.camIdx], nome = c && c.label ? nomeCamera(c.label) : '';
    $('camNome').textContent = cel.cams.length > 1 ? (cel.camIdx + 1) + '/' + cel.cams.length + ' ' + nome : nome;
    $('btCamera').disabled = cel.cams.length < 2;
  }).catch(function () {});
}
function nomeCamera(label) {
  var l = label.toLowerCase();
  if (/ultra|wide|0\.5|grande/.test(l)) return T('grande-angular', 'wide-angle', 'gran angular');
  if (/tele|zoom/.test(l)) return T('tele', 'tele', 'tele');
  if (/front|user/.test(l)) return T('frontal', 'front', 'frontal');
  if (/back|rear|environment/.test(l)) return T('traseira', 'back', 'trasera');
  return label.slice(0, 22);
}
function prepararZoom(track) {
  var box = $('zoomBox'), caps = track.getCapabilities ? track.getCapabilities() : {};
  if (!caps.zoom || caps.zoom.max <= caps.zoom.min) { box.style.display = 'none'; return; }
  var z = $('zoom'); z.min = caps.zoom.min; z.max = caps.zoom.max; z.step = caps.zoom.step || 0.1;
  if (caps.zoom.min < 1) $('camNome').textContent += T(' · arraste o zoom até 0.5x para grande-angular', ' · drag zoom to 0.5x for wide-angle', ' · arrastra el zoom hasta 0.5x para el gran angular');
  var st = track.getSettings(); z.value = st.zoom || caps.zoom.min;
  $('zoomVal').textContent = (+z.value).toFixed(1) + 'x';
  box.style.display = '';
  z.oninput = function () { $('zoomVal').textContent = (+z.value).toFixed(1) + 'x'; track.applyConstraints({ advanced: [{ zoom: +z.value }] }).catch(function () {}); };
}

function celReceber(m) {
  if (m.t === 'tv') { cel.tvViu = true; if (!cel.pc || cel.pc.connectionState === 'failed' || cel.pc.connectionState === 'closed') oferecer(); return; }
  if (m.to !== cel.id && m.t !== 'estado') return;
  if (m.t === 'answer' && cel.pc) { cel.pc.setRemoteDescription(m.sdp).then(function () { (cel.iceFila || []).forEach(function (c) { cel.pc.addIceCandidate(c).catch(function () {}); }); cel.iceFila = []; }).catch(function (e) { console.warn(e); }); return; }
  if (m.t === 'ice' && cel.pc) { if (!cel.pc.remoteDescription) { (cel.iceFila = cel.iceFila || []).push(m.c); return; } cel.pc.addIceCandidate(m.c).catch(function () {}); return; }
  if (m.t === 'estado') { if (!cel.tvViu && !desafiosLigados()) comando({ acao: 'desafios', on: false }); cel.tvViu = true; mostrarEstado(m); return; }
}

function oferecer() {
  if (cel.pc) { try { cel.pc.close(); } catch (e) {} }
  var pc = new RTCPeerConnection(ICE); cel.pc = pc;
  var fonte = (modo.comp && comp.stream) ? comp.stream : cel.stream;
  fonte.getVideoTracks().forEach(function (t) {
    try { t.contentHint = 'motion'; } catch (e) {}
    var sd = pc.addTrack(t, fonte);
    // mais bits (cor e nitidez) e sem cair a resolução quando a rede aperta
    try { var pr = sd.getParameters(); if (!pr.encodings || !pr.encodings.length) pr.encodings = [{}]; pr.encodings[0].maxBitrate = 2500000; pr.degradationPreference = 'maintain-resolution'; sd.setParameters(pr).catch(function () {}); } catch (e2) {}
  });
  try { cel.dc = pc.createDataChannel('mov', { ordered: false, maxRetransmits: 0 }); } catch (e) { cel.dc = null; }
  pc.onicecandidate = function (ev) { if (ev.candidate) enviar({ t: 'ice', id: cel.id, to: 'tv', c: ev.candidate.toJSON() }); };
  pc.onconnectionstatechange = function () {
    if (pc.connectionState === 'connected') status(T('Ao vivo na TV ✅', 'Live on the TV ✅', 'En directo en la tele ✅'), 'ok');
    else if (pc.connectionState === 'failed') { status(T('Caiu. Tentando de novo…', 'Dropped. Retrying…', 'Se ha cortado. Probando otra vez…'), 'erro'); setTimeout(function () { enviar({ t: 'join', id: cel.id, nome: cel.nome }); }, 2000); }
    else if (pc.connectionState === 'disconnected') status(T('Reconectando…', 'Reconnecting…', 'Reconectando…'));
  };
  pc.createOffer().then(function (o) { return pc.setLocalDescription(o); })
    .then(function () { enviar({ t: 'offer', id: cel.id, nome: cel.nome, sdp: pc.localDescription.toJSON() }); status(T('Conectando à TV…', 'Connecting to the TV…', 'Conectando con la tele…')); })
    .catch(function (e) { status(T('Erro ao conectar: ', 'Connect error: ', 'Error al conectar: ') + e.message, 'erro'); });
}

/* Energia: quanto a imagem mudou entre dois quadros pequenos (sem IA, leve para qualquer celular). */
var cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), anterior = null, suave = 0, ultimoEnvio = 0;
cv.width = 48; cv.height = 27;
function medirEnergia() {
  var v = $('cam'); if (!v.videoWidth) return;
  cx.drawImage(v, 0, 0, cv.width, cv.height);
  var d = cx.getImageData(0, 0, cv.width, cv.height).data, soma = 0, n = d.length / 4, W = cv.width, H = cv.height;
  var quentes = [];                                  // onde mexeu: [x 0..1, y 0..1, força 0..100]
  if (anterior) {
    for (var i = 0, c = 0; i < d.length; i += 4, c++) {
      var df = Math.abs((d[i] + d[i + 1] + d[i + 2]) - (anterior[i] + anterior[i + 1] + anterior[i + 2]));
      soma += df;
      if (df > 60) quentes.push([c % W, (c / W) | 0, df]);
    }
  }
  anterior = new Uint8ClampedArray(d);
  // junta os pontos quentes em até 6 grupos (células vizinhas viram um ponto só)
  quentes.sort(function (a, b) { return b[2] - a[2]; });
  var grupos = [];
  for (var q = 0; q < quentes.length && grupos.length < 6; q++) {
    var pt = quentes[q], perto = false;
    for (var g = 0; g < grupos.length; g++) { if (Math.abs(grupos[g][0] - pt[0]) < 5 && Math.abs(grupos[g][1] - pt[1]) < 5) { perto = true; break; } }
    if (!perto) grupos.push(pt);
  }
  var pontosMov = grupos.map(function (g) { return [+((g[0] + 0.5) / W).toFixed(3), +((g[1] + 0.5) / H).toFixed(3), Math.min(100, Math.round(g[2] / 4))]; });
  comp.mov = pontosMov;
  var dif = soma / n / 3;                          // 0..255, ruído da câmera ≈ 1–3
  var e = Math.max(0, Math.min(100, (dif - 2) * 4));
  suave = suave * 0.6 + e * 0.4;
  $('energiaBarra').style.width = Math.round(suave) + '%';
  var agora = Date.now();
  // pelo canal direto (mesmo caminho do vídeo): 10x por segundo, com os pontos de movimento
  if (cel.dc && cel.dc.readyState === 'open') {
    if (agora - ultimoEnvioDC > 100) { ultimoEnvioDC = agora; try { cel.dc.send(JSON.stringify({ e: Math.round(suave), p: modo.comp ? [] : pontosMov, c: modo.comp ? 1 : 0 })); } catch (e2) {} }
  } else if (!modo.solo && agora - ultimoEnvio > 400) { ultimoEnvio = agora; enviar({ t: 'energia', id: cel.id, e: Math.round(suave), p: pontosMov.slice(0, 3), c: modo.comp ? 1 : 0 }); }
  if (modo.solo) {
    if (solo.desafio) { var sd = solo.desafio.soma.eu || (solo.desafio.soma.eu = [0, 0]); sd[0] += suave; sd[1]++; }
    if (solo.tocando) jogoPontuar(solo.j, suave, agora, 0.3);
  }
}
var ultimoEnvioDC = 0;

/* Lista da playlist no celular: a TV manda os ids; o nome de cada música vem do YouTube (oEmbed,
   sem chave) e fica guardado no celular para não buscar de novo. */
var titulos = {}, buscandoTitulo = false;
try { titulos = JSON.parse(localStorage.getItem('danca:titulos') || '{}'); } catch (e) {}
function buscarTitulos(ids) {
  if (buscandoTitulo) return;
  var falta = ids.filter(function (id) { return !titulos[id]; });
  if (!falta.length) return;
  buscandoTitulo = true;
  fetch('https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=' + falta[0] + '&format=json')
    .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (j) {
      titulos[falta[0]] = (j && j.title) || falta[0];
      try { localStorage.setItem('danca:titulos', JSON.stringify(titulos)); } catch (e) {}
      buscandoTitulo = false; desenharLista(cel.ultimoEstado);
      if (falta.length > 1) setTimeout(function () { buscarTitulos(ids); }, 150);
    });
}
var listaDesenhada = '';
function desenharLista(m) {
  var ids = (m && m.lista) || [], d = $('plLista');
  $('btAnterior').disabled = $('btProxima').disabled = !ids.length;
  if (!ids.length) { d.style.display = 'none'; listaDesenhada = ''; return; }
  d.style.display = '';
  var chave = ids.join(',') + '|' + m.indice + '|' + Object.keys(titulos).length;
  if (chave === listaDesenhada) return;
  listaDesenhada = chave; d.innerHTML = '';
  var t = document.createElement('div'); t.className = 'muted'; t.textContent = T('Playlist (toque para tocar)', 'Playlist (tap to play)', 'Lista (toca para ponerla)'); d.appendChild(t);
  ids.forEach(function (id, i) {
    var b = document.createElement('button'); b.className = 'sec' + (i === m.indice ? ' atual' : '');
    b.textContent = (i === m.indice ? '▶️ ' : (i + 1) + '. ') + (titulos[id] || '…');
    b.onclick = function () { comando({ acao: 'indice', i: i }); };
    d.appendChild(b);
  });
  buscarTitulos(ids);
}
function mostrarEstado(m) {
  cel.ultimoEstado = m;
  desenharLista(m);
  var p = $('placar'), ks = Object.keys(m.pontos || {}).sort(function (a, b) { return m.pontos[b].pontos - m.pontos[a].pontos; });
  p.innerHTML = ks.map(function (k) { return '<div><span>' + (k === cel.id ? '⭐ ' : '') + escapar(m.pontos[k].nome) + (m.pontos[k].mult > 1 ? ' <i class="x">x' + m.pontos[k].mult + '</i>' : '') + '</span><b>' + m.pontos[k].pontos + '</b></div>'; }).join('');
  var cd = $('celDesafio'); cd.textContent = desafioTexto(m.desafio); cd.className = m.desafio ? 'ativa ' + m.desafio : '';
  if (m.tocando) status('🎵 ' + escapar(m.titulo || ''), 'ok');
  else if (modo.solo) status(T('Só o celular (sem música)', 'Phone only (no song)', 'Solo el móvil (sin música)'), 'ok');
  else if (cel.pc && cel.pc.connectionState === 'connected') status(T('Ao vivo na TV ✅ (sem música)', 'Live on the TV ✅ (no song)', 'En directo en la tele ✅ (sin música)'), 'ok');
}
function status(txt, tipo) { var s = $('jogoStatus'); s.textContent = txt; s.className = 'status' + (tipo === 'ok' ? ' ok' : ''); if (tipo === 'erro') s.style.color = '#ff9a93'; else s.style.color = ''; }

function pedirWakeLock() {
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { cel.wake = w; }).catch(function () {}); } catch (e) {}
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    pedirWakeLock();
    // voltou do YouTube (ou de outro app): se a câmera morreu no fundo, religa e reconecta
    var tr = cel.stream && cel.stream.getVideoTracks()[0];
    if (!tr || tr.readyState === 'ended' || tr.muted) ligarCamera(cel.cams[cel.camIdx] && cel.cams[cel.camIdx].deviceId).then(function () { if (!cel.pc || cel.pc.connectionState !== 'connected') enviar({ t: 'join', id: cel.id, nome: cel.nome }); }).catch(function () {});
  });
}

/* --- Música --- */
function comando(m) { if (modo.solo) soloComando(m); else enviar({ t: 'cmd', acao: m.acao, video: m.video, titulo: m.titulo, lista: m.lista, i: m.i, modo: m.modo, pos: m.pos, grande: m.grande, on: m.on }); }
function tocarLink(link) {
  link = link || $('link').value;
  var pl = idPlaylist(link);
  if (pl) {
    comando({ acao: 'playlist', lista: pl }); $('link').value = ''; status(modo.solo ? T('Carregando a playlist…', 'Loading the playlist…', 'Cargando la lista…') : T('Mandei a playlist para a TV…', 'Sent the playlist to the TV…', 'He enviado la lista a la tele…'), 'ok');
    fetch('https://www.youtube.com/oembed?url=https://www.youtube.com/playlist?list=' + pl + '&format=json')
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (j) { guardarHist('list:' + pl, (j && j.title) || (T('Playlist', 'Playlist', 'Lista') + ' ' + pl.slice(0, 6) + '…')); });
    return;
  }
  var id = idYouTube(link);
  if (!id) { status(T('Não achei um link do YouTube aí.', 'That is not a YouTube link.', 'Eso no es un enlace de YouTube.'), 'erro'); return; }
  $('btTocarLink').disabled = true;
  fetch('https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=' + id + '&format=json')
    .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (j) {
      var titulo = (j && j.title) || id;
      comando({ acao: 'carregar', video: id, titulo: titulo });
      guardarHist(id, titulo);
      $('link').value = ''; $('btTocarLink').disabled = false;
      status((modo.solo ? '🎵 ' : T('Mandei tocar: ', 'Sent to play: ', 'Ahora suena: ')) + titulo, 'ok');
    });
}
function guardarHist(id, titulo) {
  var h = lerHist().filter(function (x) { return x.id !== id; });
  h.unshift({ id: id, titulo: titulo });
  try { localStorage.setItem('danca:hist', JSON.stringify(h.slice(0, 30))); } catch (e) {}
  desenharHist();
}
function lerHist() { try { return JSON.parse(localStorage.getItem('danca:hist') || '[]'); } catch (e) { return []; } }
function desenharHist() {
  var h = lerHist(), d = $('hist'); d.innerHTML = '';
  if (!h.length) return;
  var t = document.createElement('div'); t.className = 'muted'; t.textContent = T('Suas músicas (segure para tirar)', 'Your songs (hold to remove)', 'Tus canciones (mantén pulsado para quitar)'); d.appendChild(t);
  h.forEach(function (x) {
    var b = document.createElement('button'); b.className = 'sec'; var pl = x.id.indexOf('list:') === 0; b.textContent = (pl ? '📜 ' : '🎵 ') + x.titulo;
    b.onclick = function () { tocarLink(pl ? 'https://www.youtube.com/playlist?list=' + x.id.slice(5) : x.id); };
    var seg; b.addEventListener('touchstart', function () { seg = setTimeout(function () { if (confirm(T('Tirar da lista?', 'Remove from the list?', '¿Quitar de la lista?') + ' ' + x.titulo)) { try { localStorage.setItem('danca:hist', JSON.stringify(lerHist().filter(function (y) { return y.id !== x.id; }))); } catch (e) {} desenharHist(); } }, 700); }, { passive: true });
    b.addEventListener('touchend', function () { clearTimeout(seg); }); b.addEventListener('touchmove', function () { clearTimeout(seg); });
    d.appendChild(b);
  });
}

function sair() {
  if (modo.solo) {
    clearInterval(cel.timerEnergia); clearInterval(solo.timer); clearInterval(solo.timerJogo); ligarComp(false);
    try { solo.player && solo.player.stopVideo(); } catch (e) {}
    if (cel.stream) cel.stream.getTracks().forEach(function (t) { t.stop(); });
    $('jogo').classList.remove('solo'); $('codigo').style.display = ''; $('btEntrar').textContent = T('Entrar e ligar a câmera', 'Join and start the camera', 'Entrar y encender la cámara'); $('btEntrar').disabled = false;
    modo.solo = false; tela('inicio'); return;
  }
  enviar({ t: 'sair', id: cel.id });
  clearInterval(cel.timerEnergia);
  try { cel.pc && cel.pc.close(); } catch (e) {}
  if (cel.stream) cel.stream.getTracks().forEach(function (t) { t.stop(); });
  if (sala) sala.fechar();
  sala = null; cel.pc = null; cel.tvViu = false;
  $('btEntrar').disabled = false;
  tela('entrar');
}

/* =====================================================================
   COMPOSITOR NO CELULAR: desenha a câmera já com cores, pulsos, faíscas e pontinhos num canvas.
   Usado no modo "só o celular" e no "transmitir já com os efeitos" (o canvas vira o vídeo enviado).
   ===================================================================== */
var comp = { ativo: false, stream: null, ctx: null, modo: 'suave', hue: 0, parts: [], textos: [], mov: [], ultimo: 0, ultimoMais: 0, ultimoInv: 0, inv: 0, quenteDesde: 0, frase: '', fraseAte: 0 };
function ligarComp(on) {
  var c = $('comp');
  if (on && !comp.ativo) {
    comp.ativo = true; comp.ctx = c.getContext('2d');
    try { comp.stream = c.captureStream ? c.captureStream(30) : null; } catch (e) { comp.stream = null; }
    requestAnimationFrame(compQuadro);
  }
  if (!on) comp.ativo = false;
  modo.comp = on && !!comp.ativo && (modo.solo || !!comp.stream);
  $('jogo').classList.toggle('comp', modo.comp);
  $('btComp').classList.toggle('ativo', modo.comp);
  // troca a faixa enviada para a TV: canvas pronto ou câmera crua
  if (cel.pc) {
    var sender = cel.pc.getSenders().find(function (x) { return x.track && x.track.kind === 'video' || !x.track; });
    var faixa = modo.comp && comp.stream ? comp.stream.getVideoTracks()[0] : (cel.stream && cel.stream.getVideoTracks()[0]);
    if (sender && faixa) sender.replaceTrack(faixa).catch(function () {});
  }
}
function compQuadro(ts) {
  if (!comp.ativo) return;
  requestAnimationFrame(compQuadro);
  var ctx = comp.ctx, v = $('cam'), W = 640, H = 360; if (!v.videoWidth) return;
  var dt = Math.min(50, ts - comp.ultimo) / 16.7; comp.ultimo = ts;
  var e = suave, forte = comp.modo === 'forte', off = comp.modo === 'off';
  var batida = Math.pow(Math.abs(Math.sin(ts * Math.PI / 500)), 6);
  comp.hue = (comp.hue + dt * (0.6 + e / 120)) % 360;
  var h = comp.hue, neon = 'hsl(' + h + ',100%,60%)';
  // 1) a câmera, espelhada, cobrindo o quadro, com as cores tratadas
  var esc = Math.max(W / v.videoWidth, H / v.videoHeight), dw = v.videoWidth * esc, dh = v.videoHeight * esc;
  ctx.save();
  if (!off) {
    var luz = 1.08 + batida * (0.18 + e / 300) * (forte ? 1.5 : 1);
    if (forte && e > 50 && ts - comp.ultimoInv > 330 && Math.random() < 0.6) { comp.ultimoInv = ts; comp.inv = 1; setTimeout(function () { comp.inv = 0; }, 45); }
    try { ctx.filter = 'brightness(' + luz.toFixed(2) + ') contrast(' + (forte ? 1.25 : 1.15) + ') saturate(' + (forte ? 2.3 : 1.9) + ') hue-rotate(' + Math.round(Math.sin(ts / 700) * 6 * (e / 100)) + 'deg)' + (comp.inv ? ' invert(1)' : ''); } catch (e2) {}
  }
  ctx.translate(W, 0); ctx.scale(-1, 1);
  ctx.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
  ctx.restore();
  if (!off) {
    // 2) lavagem de cor e brilho neon
    var ang = (ts / 12) % 360 * Math.PI / 180, g = ctx.createLinearGradient(W / 2 - Math.cos(ang) * W, H / 2 - Math.sin(ang) * H, W / 2 + Math.cos(ang) * W, H / 2 + Math.sin(ang) * H);
    g.addColorStop(0, 'hsl(' + h + ',100%,55%)'); g.addColorStop(0.5, 'transparent'); g.addColorStop(1, 'hsl(' + ((h + 180) % 360) + ',100%,55%)');
    // cores fortes nas bordas (vinheta de luz), pele natural no meio
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = (forte ? 0.5 : 0.3) * (0.5 + 0.5 * batida) * (0.5 + e / 150); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'transparent'); vg.addColorStop(1, 'hsl(' + h + ',100%,55%)');
    ctx.globalAlpha = (forte ? 0.85 : 0.6) * (0.5 + 0.5 * batida); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W / 2, H * 0.6, 10, W / 2, H * 0.6, W * 0.6); rg.addColorStop(0, neon); rg.addColorStop(1, 'transparent');
    ctx.globalAlpha = (forte ? 0.6 : 0.4) * Math.min(1, 0.3 + e / 70) * (0.6 + 0.4 * batida); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    // 3) faíscas e rastros onde mexeu (os mesmos pontos que iriam para a TV)
    ctx.globalCompositeOperation = 'lighter';
    comp.mov.forEach(function (p) {
      var x = (1 - p[0]) * W, y = p[1] * H, f = p[2] / 100;
      if (comp.parts.length < 900) comp.parts.push({ x: x, y: y, vx: 0, vy: 0, g: 0, vida: 14, tam: 10 + f * 16, cor: 'hsla(' + h + ',100%,70%,.55)' });
      if (f > 0.7 && Math.random() < (forte ? 0.12 : 0.07) * dt) { for (var q = 0, nq = 30; q < nq && comp.parts.length < 900; q++) { var aq = Math.random() * Math.PI * 2, vq = 1.5 + Math.random() * 4.5; comp.parts.push({ x: x, y: y, vx: Math.cos(aq) * vq, vy: Math.sin(aq) * vq, g: 0.06, vida: 40 + Math.random() * 35, tam: 2 + Math.random() * 3, cor: 'hsl(' + (h + Math.random() * 60) + ',100%,' + (55 + Math.random() * 30) + '%)' }); } }
      for (var j = 0, n = Math.round(f * (forte ? 12 : 7)); j < n && comp.parts.length < 900; j++) {
        var a = Math.random() * Math.PI * 2, vel = 0.8 + Math.random() * 2.5;
        comp.parts.push({ x: x, y: y, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel - 0.8, g: 0.03, vida: 18 + Math.random() * 18, tam: 2 + Math.random() * 3, cor: 'hsl(' + (h + Math.random() * 60) + ',100%,' + (65 + Math.random() * 25) + '%)' });
      }
      if (f > 0.5 && Math.random() < 0.025 * dt) comp.textos.push({ x: x, y: y, t: ['✨', '💫', '⚡', '🎵', '💖', '🌈'][Math.floor(Math.random() * 6)], vida: 70 });
    });
    // fogos pela energia geral
    if (Math.random() < Math.pow(e / 100, 2) * (forte ? 0.32 : 0.16) * dt && comp.parts.length < 900) {
      var fx0 = Math.random() * W, fy0 = Math.random() * H, nn = 28 + Math.floor(Math.random() * 16), hh = (h + Math.random() * 60 - 30 + 360) % 360;
      for (var i2 = 0; i2 < nn; i2++) { var a2 = Math.random() * Math.PI * 2, v2 = 1.5 + Math.random() * 4.5; comp.parts.push({ x: fx0, y: fy0, vx: Math.cos(a2) * v2, vy: Math.sin(a2) * v2, g: 0.06, vida: 40 + Math.random() * 35, tam: 2 + Math.random() * 3, cor: 'hsl(' + (hh + Math.random() * 40) + ',100%,' + (55 + Math.random() * 30) + '%)' }); }
    }
    for (var i = comp.parts.length - 1; i >= 0; i--) {
      var p2 = comp.parts[i];
      p2.x += p2.vx * dt; p2.y += p2.vy * dt; p2.vy += p2.g * dt; p2.vx *= 0.985; p2.vida -= dt;
      if (p2.vida <= 0 || p2.y > H + 10) { comp.parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, Math.min(1, p2.vida / 25)); ctx.fillStyle = p2.cor;
      if (p2.tam > 6) { ctx.beginPath(); ctx.arc(p2.x, p2.y, p2.tam / 2, 0, 6.2832); ctx.fill(); } else ctx.fillRect(p2.x, p2.y, p2.tam, p2.tam);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // 4) pontinhos e frases de combo
    if (e > 45 && ts - comp.ultimoMais > (forte ? 350 : 600)) { comp.ultimoMais = ts; comp.textos.push({ x: 60 + Math.random() * (W - 120), y: H * 0.4 + Math.random() * H * 0.3, t: (modo.solo ? solo.tocando : true) ? '+' + Math.round(e / 10) : ['✨', '💥', '⭐', '🔥'][Math.floor(Math.random() * 4)], vida: 70, grande: true }); }
    if (e > 65) { comp.quenteDesde = comp.quenteDesde || ts; if (ts - comp.quenteDesde > 1500 && ts > comp.fraseAte) { comp.frase = (T(['🔥 PEGANDO FOGO!', '⭐ ARRASOU!', '💃 VAI VAI VAI!', '🎉 UAU!'], ['🔥 ON FIRE!', '⭐ AMAZING!', '💃 GO GO GO!', '🎉 WOW!'], ['🔥 ¡ESTÁS QUE ARDES!', '⭐ ¡LO HAS BORDADO!', '💃 ¡VAMOS, VAMOS!', '🎉 ¡HALA!']))[Math.floor(Math.random() * 4)]; comp.fraseAte = ts + 2500; } }
    else if (e < 40) comp.quenteDesde = 0;
    ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)';
    for (var k = comp.textos.length - 1; k >= 0; k--) {
      var tx = comp.textos[k]; tx.vida -= dt; tx.y -= 1.2 * dt;
      if (tx.vida <= 0) { comp.textos.splice(k, 1); continue; }
      ctx.globalAlpha = Math.min(1, tx.vida / 30); ctx.font = '900 ' + (tx.grande ? 36 : 30) + 'px system-ui,sans-serif'; ctx.fillStyle = '#fff';
      ctx.strokeText(tx.t, tx.x, tx.y); ctx.fillText(tx.t, tx.x, tx.y);
    }
    ctx.globalAlpha = 1;
    if (ts < comp.fraseAte) { ctx.font = '900 34px system-ui,sans-serif'; ctx.fillStyle = '#fff'; ctx.shadowColor = neon; ctx.shadowBlur = 18; ctx.strokeText(comp.frase, W / 2, 48); ctx.fillText(comp.frase, W / 2, 48); ctx.shadowBlur = 0; }
  }
  // 5) no modo solo, o placar vai na própria imagem
  if (modo.solo) {
    ctx.font = '800 22px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, H - 40, W, 40);
    ctx.fillStyle = '#fff'; ctx.fillText(cel.nome, 12, H - 12); ctx.textAlign = 'right'; ctx.fillStyle = '#ffd66e'; ctx.font = '900 28px system-ui,sans-serif'; ctx.fillText(Math.round(solo.j.pontos), W - 12, H - 10);
  }
}

/* ---------- Só o celular: o YouTube toca aqui mesmo ---------- */
var solo = { player: null, tocando: false, titulo: '', lista: [], indice: -1, j: jogoNovo(''), videoAtual: '', timer: 0, timerJogo: 0, pendente: null, desafio: null, proxDesafio: 0, semDesafios: false };
function soloZerar() { jogoZerar(solo.j); solo.desafio = null; solo.proxDesafio = Date.now() + 25000; }
function soloEstado() { var pts = {}; pts[cel.id] = { nome: cel.nome, pontos: Math.round(solo.j.pontos), mult: solo.j.mult }; mostrarEstado({ tocando: solo.tocando, titulo: solo.titulo, pontos: pts, lista: solo.lista, indice: solo.indice, desafio: solo.desafio ? solo.desafio.tipo : '' }); }
/* As mesmas regras da TV, no celular: relógio de meio segundo do desafio relâmpago. */
function soloTick() {
  var ev = jogoDesafioPasso(solo, Date.now(), solo.tocando, { eu: solo.j });
  if (!ev) return;
  if (ev.inicio) { som('desafio'); comp.textos.push({ x: 320, y: 120, t: desafioTexto(ev.inicio), vida: 200, grande: true }); }
  else if (ev.ganhou.length) { som('premio'); comp.textos.push({ x: 320, y: 200, t: '+500 ⭐', vida: 120, grande: true }); }
  soloEstado();
}
function soloIniciar() {
  soloZerar(); solo.semDesafios = !desafiosLigados();
  apiYouTube(function () {
    if (solo.player) return;
    solo.player = new YT.Player('ytSolo', {
      width: '100%', height: '100%', playerVars: { autoplay: 0, controls: 1, rel: 0, modestbranding: 1, playsinline: 1, origin: location.origin },
      events: {
        onReady: function () { if (solo.pendente) { var m = solo.pendente; solo.pendente = null; soloComando(m); } },
        onStateChange: function (ev) {
          var p = solo.player; solo.tocando = (ev.data === YT.PlayerState.PLAYING);
          try { solo.lista = p.getPlaylist() || []; solo.indice = p.getPlaylistIndex(); } catch (e) { solo.lista = []; solo.indice = -1; }
          if (ev.data === YT.PlayerState.PLAYING) { var d = p.getVideoData ? p.getVideoData() : null, id = d && d.video_id; if (id && id !== solo.videoAtual) { solo.videoAtual = id; solo.titulo = d.title || id; soloZerar(); } }
          if (ev.data === YT.PlayerState.ENDED) comp.textos.push({ x: 320, y: 200, t: '🏆 ' + Math.round(solo.j.pontos), vida: 240, grande: true });
        },
        onError: function (ev) { status(T('Esse clipe não toca aqui. Pulando…', 'That clip cannot play here. Skipping…', 'Este vídeo no se puede ver aquí. Pasamos al siguiente…'), 'erro'); try { if ((solo.player.getPlaylist() || []).length > 1) setTimeout(function () { solo.player.nextVideo(); }, 1500); } catch (e) {} }
      }
    });
  });
  clearInterval(solo.timer);
  solo.timer = setInterval(soloEstado, 1000);
  clearInterval(solo.timerJogo); solo.timerJogo = setInterval(soloTick, 500);
}
function soloComando(m) {
  var p = solo.player;
  if (m.acao === 'efeitos') { comp.modo = m.modo; return; }
  if (m.acao === 'desafios') { solo.semDesafios = !m.on; return; }
  if (!p || !p.loadVideoById) { if (m.acao === 'carregar' || m.acao === 'playlist') solo.pendente = m; return; }
  if (m.acao === 'carregar' && m.video) { soloZerar(); solo.titulo = m.titulo || m.video; solo.videoAtual = m.video; p.loadVideoById(m.video); p.playVideo(); }
  else if (m.acao === 'playlist' && m.lista) { soloZerar(); p.loadPlaylist({ list: m.lista, listType: 'playlist', index: 0 }); p.playVideo(); }
  else if (m.acao === 'indice') { soloZerar(); p.playVideoAt(+m.i || 0); }
  else if (m.acao === 'proxima') { soloZerar(); p.nextVideo(); }
  else if (m.acao === 'anterior') { soloZerar(); p.previousVideo(); }
  else if (m.acao === 'pausa') { if (p.getPlayerState() === YT.PlayerState.PLAYING) p.pauseVideo(); else p.playVideo(); }
  else if (m.acao === 'reiniciar') { soloZerar(); p.seekTo(0, true); p.playVideo(); }
}

/* ---------- Botões ---------- */
$('btTV').onclick = iniciarTV;
$('btCel').onclick = function () { tela('entrar'); try { $('nome').value = localStorage.getItem('danca:nome') || ''; $('codigo').value = localStorage.getItem('danca:codigo') || ''; } catch (e) {} ($('nome').value ? $('codigo') : $('nome')).focus(); };
$('btEntrar').onclick = entrar;
$('codigo').addEventListener('keydown', function (e) { if (e.key === 'Enter') entrar(); });
$('btCamera').onclick = function () { if (cel.cams.length < 2) return; trocarCamera(); };
$('btSair').onclick = sair;
$('btTocarLink').onclick = function () { tocarLink(); };
$('link').addEventListener('keydown', function (e) { if (e.key === 'Enter') tocarLink(); });
$('btBuscar').onclick = function () { window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent($('busca').value.trim() || 'just dance kids'), '_blank'); };
$('btPausa').onclick = function () { comando({ acao: 'pausa' }); };
$('btReiniciar').onclick = function () { comando({ acao: 'reiniciar' }); };
$('btProxima').onclick = function () { comando({ acao: 'proxima' }); };
$('btAnterior').onclick = function () { comando({ acao: 'anterior' }); };
var posicao = { pos: 'dir', grande: false };
function mandarPosicao() { enviar({ t: 'cmd', acao: 'posicao', pos: posicao.pos, grande: posicao.grande }); }
document.querySelectorAll('button.pos').forEach(function (b) { b.onclick = function () { document.querySelectorAll('button.pos').forEach(function (x) { x.classList.remove('ativo'); }); b.classList.add('ativo'); posicao.pos = b.getAttribute('data-pos'); mandarPosicao(); }; });
$('btGrande').onclick = function () { posicao.grande = !posicao.grande; $('btGrande').classList.toggle('ativo', posicao.grande); mandarPosicao(); };
function desafiosLigados() { try { return localStorage.getItem('danca:desafios') !== '0'; } catch (e) { return true; } }
function desafiosBotao() { $('btDesafios').textContent = '⚡ ' + (desafiosLigados() ? T('Desafios: ligados', 'Challenges: on', 'Retos: activados') : T('Desafios: desligados', 'Challenges: off', 'Retos: desactivados')); }
$('btDesafios').onclick = function () { var on = !desafiosLigados(); try { localStorage.setItem('danca:desafios', on ? '1' : '0'); } catch (e) {} desafiosBotao(); comando({ acao: 'desafios', on: on }); };
desafiosBotao();
document.querySelectorAll('button.fx').forEach(function (b) { b.onclick = function () { document.querySelectorAll('button.fx').forEach(function (x) { x.classList.remove('ativo'); }); b.classList.add('ativo'); comp.modo = b.getAttribute('data-fx'); comando({ acao: 'efeitos', modo: comp.modo }); }; });
$('btComp').onclick = function () { ligarComp(!modo.comp); };
$('btSolo').onclick = function () { modo.solo = true; $('btCel').click(); $('codigo').style.display = 'none'; $('btEntrar').textContent = T('Começar', 'Start', 'Empezar'); };
window.addEventListener('pagehide', function () { if (cel.pc) enviar({ t: 'sair', id: cel.id }); });
desenharHist();
/* Playlists públicas prontas (conferidas em 31/10/2026). Toque toca na TV e guarda em "Suas músicas". */
var SUGESTOES = [
  ['PLz485Fbsk1B46Jl7_qCH9J6Omod2JUU7S', '🧒 Just Dance Kid Friendly'],
  ['PLBA7nqyBa-vzKaQUl5O1Yrlsa797OtDG8', '🧒 Just Dance Kids'],
  ['PLBA7nqyBa-vx5HSaORK0MN6tsE--tN3tq', '🕹️ Just Dance 2025 Edition'],
  ['PL83On1siwog7ORpx3c0Ym1AWnA_nOu9ui', '🇰🇷 Just Dance: K-pop'],
  ['PLz68cPKdtIOxcO2jNfWrKN-4qY6QyDvw_', T('🎤 Katy Perry – clipes oficiais', '🎤 Katy Perry – official videos', '🎤 Katy Perry – videoclips oficiales')],
  ['PL7hyetLZlkc7LhzfUBQ768INNd8r3YmKY', '🇰🇷 K-pop (BLACKPINK, BTS, NewJeans…)']
];
SUGESTOES.forEach(function (sg) { var b = document.createElement('button'); b.className = 'sec'; b.textContent = '📜 ' + sg[1]; b.onclick = function () { tocarLink('https://www.youtube.com/playlist?list=' + sg[0]); }; $('sugestoes').appendChild(b); });

/* Busca dentro do app: usa a YouTube Data API com a chave da própria pessoa, guardada no cofre comum
   (cofre.js, nome 'api:youtube', trancado pelo PIN). Nenhuma chave entra no código nem sai para outro lugar além
   do Google. Até 08/Dez/2026 a chave ficava solta no navegador ('danca:ytkey'): na primeira busca ela passa para
   o cofre e a cópia solta é apagada. */
var CHAVE_YT = 'api:youtube', CHAVE_YT_VELHA = 'danca:ytkey';
var MOTIVO_YT = { pt: 'Abra o cofre para usar a sua chave do YouTube na busca.', en: 'Open the vault to use your YouTube key for searching.', es: 'Abre la caja fuerte para usar tu clave de YouTube en la búsqueda.' };
function chaveYTVelha() { try { return localStorage.getItem(CHAVE_YT_VELHA) || ''; } catch (e) { return ''; } }
function apagarChaveYTVelha() { try { localStorage.removeItem(CHAVE_YT_VELHA); } catch (e) {} }
/* Promise: a chave ('' = ainda não tem; null = a pessoa não quis abrir o cofre agora) */
function chaveYT() {
  var C = window.SolverCofre, velha = chaveYTVelha();
  if (!C) return Promise.resolve(null);
  if (velha) return C.gravar(CHAVE_YT, velha, { motivo: MOTIVO_YT }).then(function () { apagarChaveYTVelha(); return velha; }, function () { return null; });
  if (!C.tem(CHAVE_YT)) return Promise.resolve('');
  return C.ler(CHAVE_YT, { motivo: MOTIVO_YT }).then(function (k) { return k || ''; }, function () { return null; });
}
$('btChaveYT').onclick = function () {
  var k = $('chaveYT').value.trim();
  if (!/^AIza[0-9A-Za-z_-]{20,}$/.test(k)) { alert(T('Essa não parece uma chave do Google (começa com AIza).', 'That does not look like a Google key (starts with AIza).', 'Eso no parece una clave de Google (empieza por AIza).')); return; }
  if (!window.SolverCofre) return;
  window.SolverCofre.gravar(CHAVE_YT, k, { motivo: MOTIVO_YT }).then(function () {
    $('chaveYT').value = ''; $('chaveBox').style.display = 'none'; buscarNoApp();
  }, function () {});
};
function buscarNoApp() {
  var q = $('busca').value.trim(), out = $('buscaResultados');
  if (!q) return;
  chaveYT().then(function (k) {
    if (k === null) return;
    if (!k) { $('chaveBox').style.display = ''; return; }
    buscarComChave(q, k, out);
  });
}
function buscarComChave(q, k, out) {
  out.innerHTML = '<div class="muted">' + T('Buscando…', 'Searching…', 'Buscando…') + '</div>';
  var base = 'https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=10&safeSearch=strict&key=' + encodeURIComponent(k) + '&q=' + encodeURIComponent(q);
  Promise.all([
    fetch(base + '&type=video&videoEmbeddable=true').then(function (r) { return r.json(); }),
    fetch(base + '&type=playlist&maxResults=4').then(function (r) { return r.json(); }).catch(function () { return {}; })
  ]).then(function (rs) {
    var v = rs[0], pl = rs[1];
    if (v.error) { out.innerHTML = '<div class="erro">' + T('O Google recusou a chave (', 'Google refused the key (', 'Google ha rechazado la clave (') + escapar(v.error.message || v.error.code) + ').' + T(' Confira se a YouTube Data API v3 está ativada, ou se acabou a cota do dia.', ' Check that YouTube Data API v3 is enabled, or the daily quota ran out.', ' Comprueba que YouTube Data API v3 está habilitada o si se ha acabado el cupo del día.') + '</div>'; if (v.error.code === 400 || v.error.code === 403) { $('chaveBox').style.display = ''; } return; }
    out.innerHTML = '';
    var itens = (pl.items || []).concat(v.items || []);
    if (!itens.length) { out.innerHTML = '<div class="muted">' + T('Nada encontrado.', 'Nothing found.', 'No se ha encontrado nada.') + '</div>'; return; }
    itens.forEach(function (it) {
      var ehPl = it.id.kind === 'youtube#playlist', id = ehPl ? it.id.playlistId : it.id.videoId, sn = it.snippet || {};
      var d = document.createElement('div'); d.className = 'resultado';
      d.innerHTML = '<img alt=""><div><b></b><br><small></small></div>';
      d.querySelector('img').src = (sn.thumbnails && (sn.thumbnails.medium || sn.thumbnails.default) || {}).url || '';
      d.querySelector('b').textContent = (ehPl ? '📜 ' : '🎵 ') + decodificar(sn.title || id);
      d.querySelector('small').textContent = decodificar(sn.channelTitle || '');
      d.onclick = function () { tocarLink(ehPl ? 'https://www.youtube.com/playlist?list=' + id : id); window.scrollTo(0, 0); };
      out.appendChild(d);
    });
  }).catch(function (e) { out.innerHTML = '<div class="erro">' + T('Não deu para buscar: ', 'Search failed: ', 'No se ha podido buscar: ') + escapar(e.message || e) + '</div>'; });
}
function decodificar(t) { var x = document.createElement('textarea'); x.innerHTML = t; return x.value; }
$('btBuscarApp').onclick = buscarNoApp;
$('busca').addEventListener('keydown', function (e) { if (e.key === 'Enter') buscarNoApp(); });
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js'); } catch (e) {}

/* Atalho: ?tv abre direto a tela de escolha com foco no botão da TV (para apertar OK no controle). */
/* Link que chegou pelo "Compartilhar" do YouTube (Web Share Target do manifesto): entra no campo e,
   se nome e código já são conhecidos, já entra na sala com ele. */
var compartilhado = (location.search.match(/[?&](?:link|text|url)=([^&]+)/) || []).map(decodeURIComponent)[1] || '';
if (compartilhado && (idYouTube(compartilhado) || idPlaylist(compartilhado))) {
  history.replaceState(null, '', location.pathname);
  $('btCel').click();
  $('link').value = compartilhado;
  if ($('nome').value && $('codigo').value) { entrar(); var esperaTV = setInterval(function () { if (cel.tvViu && $('jogo').classList.contains('ativa')) { clearInterval(esperaTV); tocarLink(compartilhado); } }, 500); setTimeout(function () { clearInterval(esperaTV); }, 20000); }
}
/* Controle remoto: setas para cima/baixo (ou esquerda/direita) trocam o botão selecionado na tela
   ativa, OK (Enter) aciona. O navegador da LG nem sempre faz isso sozinho quando o cursor some. */
document.addEventListener('keydown', function (e) {
  var k = e.key, dir = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : (k === 'ArrowUp' || k === 'ArrowLeft') ? -1 : 0;
  if (!dir) return;
  var tela0 = document.querySelector('.tela.ativa'); if (!tela0) return;
  var focaveis = Array.prototype.filter.call(tela0.querySelectorAll('button, input, [tabindex]'), function (el) { return !el.disabled && el.offsetParent !== null; });
  if (!focaveis.length) return;
  var i = focaveis.indexOf(document.activeElement), prox = focaveis[(i + dir + focaveis.length) % focaveis.length];
  if (prox && !(document.activeElement && document.activeElement.tagName === 'INPUT' && dir && k !== 'ArrowUp' && k !== 'ArrowDown')) { e.preventDefault(); prox.focus(); }
});

/* Detecta TV: o navegador das smart TVs se identifica (LG = "Web0S"/"webOS", Samsung = "Tizen"/"SMART-TV").
   Foca o botão da TV e espera um OK no controle. NUNCA entra sozinha: sem esse toque o navegador da LG
   bloqueia o som, e o YouTube fica preto/parado e a música de espera não toca (defeito da 1.3.0 a 1.3.3).
   Só o app instalado da LG (?tv=auto) entra direto. */
var pareceTV = /Web0S|webOS|SMART-TV|SmartTV|Tizen|NetCast|BRAVIA|AFT[A-Z]|CrKey|Android TV|GoogleTV|HbbTV|Roku|VIDAA|Philips.*TV/i.test(navigator.userAgent);
if (/[?&]tv=auto\b/.test(location.search)) iniciarTV();
else if (pareceTV) { $('detectouTV').style.display = 'block'; $('btTV').focus(); }   // aberto pelo app da LG: já entra como TV
else if (/[?&]tv\b/.test(location.search)) $('btTV').focus();
/* Navegação padrão (navegacao.js): 🏠 Início volta à escolha (TV, celular ou só o celular), saindo da sala; o Voltar do
   celular faz o mesmo (a barra cuida do histórico); 🚪 Saída sai, perguntando antes com a dança rolando. Na TV ela some. */
if (window.BolinhoNav) BolinhoNav.iniciar({ jogo: 'danca-na-sala', cuidarDoVoltar: true,
  noInicio: function () { return !!document.querySelector('#inicio.ativa, #desligado.ativa'); },
  irParaInicio: function () { if ($('jogo').classList.contains('ativa')) sair(); tela('inicio'); },
  emAndamento: function () { return $('jogo').classList.contains('ativa'); },
  esconder: function () { return /[?&]tv=auto\b/.test(location.search) || $('tv').classList.contains('ativa'); } });
});
