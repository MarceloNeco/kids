/* Purpurina — música e sons. A "rádio" da Purpurina toca músicas pop gravadas, de licença livre
   (musicas/*.mp3, créditos em musicas/LICENCAS.md); as 3 músicas feitas na hora pelo navegador (WebAudio: sininhos,
   palmas e baixo dançante) só tocam sem elas. Os efeitos também são feitos na hora.
   O navegador só deixa tocar depois de um toque: iniciar() é chamado no 1º botão.
   Regra do dono (06/Nov/2026): com internet, todas as gravadas em ordem sorteada, a favorita por último
   (Trilha.embaralhar do ../trilha.js). Sem internet, só a favorita guardada no aparelho (Funky One, Trilha.offline,
   cache "bolinho-musicas"; guardada na primeira que toca com internet), mesmo que outras estejam no cache do jogo; sem
   ela, as feitas pelo jogo. */
(function (raiz) {
  'use strict';
  var ac = null, mestre = null, musGanho = null, ligado = true, musicaLigada = false, timer = null, prox = 0, passo = 0, faixa = 0;
  /* Três músicas bem animadas, compostas aqui (nenhuma copiada). 16 compassos cada: 8 de estrofe e 8 de
     refrão (mais cheio, melodia uma oitava acima), virada de bateria e prato na volta. A melodia nasce das
     notas do acorde de cada compasso, com ritmo próprio por parte, então sempre combina. */
  var MUSICAS = [
    { nome: 'Brilho de Purpurina', bpm: 128, tom: 64, acordes: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]],
      ritmoA: [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0], ritmoB: [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
      subidaA: [0, 1, 2, 1, 0, 2, 3, 2], subidaB: [3, 4, 3, 2, 3, 4, 5, 3], baixo: 'disco' },
    { nome: 'Passarela Rosa', bpm: 136, tom: 62, acordes: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12]],
      ritmoA: [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0], ritmoB: [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1],
      subidaA: [2, 1, 0, 1, 2, 3, 2, 1], subidaB: [4, 3, 4, 5, 4, 3, 2, 3], baixo: 'pulo' },
    { nome: 'Laço de Estrela', bpm: 142, tom: 67, acordes: [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]],
      ritmoA: [1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0], ritmoB: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
      subidaA: [0, 2, 1, 3, 2, 1, 2, 0], subidaB: [3, 5, 4, 3, 4, 5, 4, 2], baixo: 'oitava' }
  ];
  function PASSO() { return 60 / MUSICAS[faixa].bpm / 4; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function iniciar() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var AC = raiz.AudioContext || raiz.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    mestre = ac.createGain(); mestre.gain.value = ligado ? 0.8 : 0; mestre.connect(ac.destination);
    musGanho = ac.createGain(); musGanho.gain.value = 0.4; musGanho.connect(mestre);
  }
  function tom(tipo, f, ini, dur, vol, fFim, destino) {
    if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, ini);
    if (fFim) o.frequency.exponentialRampToValueAtTime(fFim, ini + dur);
    g.gain.setValueAtTime(0.0001, ini); g.gain.exponentialRampToValueAtTime(vol, ini + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
    o.connect(g); g.connect(destino || mestre); o.start(ini); o.stop(ini + dur + 0.05);
  }
  var ruidoBuf = null;
  function ruido(ini, dur, vol, filtro, freq, destino) {
    if (!ac) return;
    if (!ruidoBuf) { ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = ruidoBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruidoBuf; f.type = filtro; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, ini); g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
    s.connect(f); f.connect(g); g.connect(destino || mestre); s.start(ini); s.stop(ini + dur + 0.05);
  }
  // sininho: seno + uma pitada de harmônico (som de caixinha de música)
  function sino(f, ini, dur, vol, destino) { tom('sine', f, ini, dur, vol, 0, destino); tom('sine', f * 2.01, ini, dur * 0.5, vol * 0.3, 0, destino); }

  // ---------- música ----------
  function tocarPasso(n, ini) {
    var mu = MUSICAS[faixa], dur = PASSO(), compasso = Math.floor(n / 16) % 16, p = n % 16, refrao = compasso >= 8;
    var ac0 = mu.acordes[compasso % 4], raiz0 = mu.tom + ac0[0];
    var virada = (compasso === 7 || compasso === 15) && p >= 12;
    // bateria: bumbo em todo tempo (four on the floor), palma no 2 e 4, chimbal aberto no contratempo
    if (p % 4 === 0 && !virada) tom('sine', 150, ini, 0.22, 0.95, 40, musGanho);
    if (p === 4 || p === 12) { ruido(ini, 0.14, 0.45, 'bandpass', 1300, musGanho); ruido(ini + 0.015, 0.12, 0.35, 'bandpass', 2200, musGanho); ruido(ini + 0.03, 0.1, 0.25, 'bandpass', 1700, musGanho); }
    if (p % 4 === 2) ruido(ini, 0.14, 0.18, 'highpass', 7000, musGanho);
    else if (refrao || p % 2) ruido(ini, 0.03, 0.09, 'highpass', 9000, musGanho);
    if (virada) { ruido(ini, 0.08, 0.25 + (p - 12) * 0.08, 'bandpass', 1400 + (p - 12) * 350, musGanho); tom('sine', 300 - (p - 12) * 40, ini, 0.1, 0.3, 120, musGanho); }
    if (p === 0 && (compasso === 0 || compasso === 8)) ruido(ini, 1.5, 0.2, 'highpass', 5000, musGanho);
    // baixo
    var nb = -1;
    if (mu.baixo === 'disco') nb = p % 2 === 0 ? raiz0 - 24 + (p % 4 === 2 ? 12 : 0) : -1;
    if (mu.baixo === 'pulo' && [0, 3, 6, 8, 10, 11, 14].indexOf(p) >= 0) nb = raiz0 - 24 + (p === 6 || p === 14 ? 12 : 0);
    if (mu.baixo === 'oitava') nb = p % 4 === 0 ? raiz0 - 24 : p % 4 === 2 ? raiz0 - 12 : -1;
    if (nb > 0) { tom('triangle', hz(nb), ini, dur * 0.9, 0.4, 0, musGanho); tom('sawtooth', hz(nb), ini, dur * 0.7, 0.12, 0, musGanho); }
    // acordes em "pluck" no contratempo (mais cheios no refrão)
    if (p % 4 === 2 || (refrao && p % 8 === 7)) ac0.forEach(function (iv) { tom('triangle', hz(mu.tom + iv + 12), ini, dur * 1.6, refrao ? 0.08 : 0.055, 0, musGanho); tom('sawtooth', hz(mu.tom + iv + 12), ini, dur * 0.8, 0.025, 0, musGanho); });
    // sininhos em arpejo
    sino(hz(mu.tom + ac0[p % 3] + 24 + (refrao && p % 8 >= 4 ? 12 : 0)), ini, dur * 1.4, refrao ? 0.05 : 0.035, musGanho);
    // melodia
    var ritmo = refrao ? mu.ritmoB : mu.ritmoA, subida = refrao ? mu.subidaB : mu.subidaA;
    if (ritmo[p]) {
      var grau = subida[(Math.floor(p / 2) + compasso) % 8], oit = Math.floor(grau / 3), nota = mu.tom + ac0[grau % 3] + 12 * (oit + (refrao ? 1 : 0));
      var longa = !ritmo[(p + 1) % 16] ? 1.8 : 0.9;
      tom('square', hz(nota), ini, dur * longa, 0.06, 0, musGanho);
      tom('triangle', hz(nota), ini, dur * longa, 0.13, 0, musGanho);
      if (refrao) tom('sine', hz(nota + 12), ini, dur * longa, 0.04, 0, musGanho);
    }
  }
  function agendar() {
    if (!ac) return;
    while (prox < ac.currentTime + 0.12) {
      tocarPasso(passo, prox); passo++; prox += PASSO();
      if (passo >= 16 * 16 * 2) { passo = 0; setTimeout(avancar, 0); return; }   // depois de 2 voltas, a próxima da rádio
    }
  }
  function sintLigar() { if (!timer) { passo = 0; prox = ac.currentTime + 0.05; timer = setInterval(agendar, 25); } }
  function sintParar() { if (timer) { clearInterval(timer); timer = null; } }

  // ---------- a rádio: gravadas (pop, dance e R&B, licença livre) e as feitas pelo jogo ----------
  // só músicas animadas de dança e pop (sem voz), todas CC BY 4.0; a primeira é a de abertura. As com desfile: true
  // (passarela chique ou emocionante, mais sóbrias) tocam no desfile (desfile())
  // pop songs made for this game (24/Dez/2026): the first one opens the game the first time it ever plays on a device
  var NOVAS = [
    { url: 'musicas/brilha-mais-alto.mp3', bpm: 126, nome: 'Purpurina', autor: 'Bolinho de Chuva', voz: true },
    { url: 'musicas/verao-que-nao-acaba.mp3', bpm: 118, nome: 'Verão Que Não Acaba', autor: 'Bolinho de Chuva', voz: true },
    { url: 'musicas/paper-crown.mp3', bpm: 100, nome: 'Paper Crown', autor: 'Bolinho de Chuva', voz: true },
    { url: 'musicas/noite-de-estrelas.mp3', bpm: 128, nome: 'Noite de Estrelas', autor: 'Bolinho de Chuva', voz: true },
    { url: 'musicas/confetti-sky.mp3', bpm: 128, nome: 'Confetti Sky', autor: 'Bolinho de Chuva', voz: true },
    { url: 'musicas/passarela-de-neon.mp3', bpm: 122, nome: 'Passarela de Neon', autor: 'Bolinho de Chuva', voz: true, desfile: true },
    { url: 'musicas/moonlight-rooftop-disco.mp3', bpm: 120, nome: 'Moonlight Rooftop Disco', autor: 'Bolinho de Chuva', voz: true, desfile: true },
    { url: 'musicas/sem-medo-de-voar.mp3', bpm: 104, nome: 'Sem Medo de Voar', autor: 'Bolinho de Chuva', voz: true },
    { url: 'musicas/electric-heartbeat.mp3', bpm: 125, nome: 'Electric Heartbeat', autor: 'Bolinho de Chuva', voz: true, desfile: true },
    { url: 'musicas/main-character.mp3', bpm: 131, nome: 'Main Character', autor: 'Bolinho de Chuva', voz: true, desfile: true },
    { url: 'musicas/pe-de-neon.mp3', bpm: 132, nome: 'Pé de Neon', autor: 'Bolinho de Chuva' }
  ];
  var GRAVADAS = NOVAS.concat([
    { url: '../purpurina/musicas/disco-medusae.mp3', bpm: 115, nome: 'Disco Medusae', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/glitter-blast.mp3', bpm: 100, nome: 'Glitter Blast', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/who-likes-to-party.mp3', bpm: 117, nome: 'Who Likes to Party', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/miami-viceroy.mp3', bpm: 124, nome: 'Miami Viceroy', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/boogie-party.mp3', bpm: 119, nome: 'Boogie Party', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/raving-energy.mp3', bpm: 122, nome: 'Raving Energy', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/airport-lounge.mp3', bpm: 98, nome: 'Airport Lounge', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/cloud-dancer.mp3', bpm: 107, nome: 'Cloud Dancer', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/got-funk.mp3', bpm: 98, nome: 'Got Funk', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/newer-wave.mp3', bpm: 110, desfile: true, nome: 'Newer Wave', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/moonlight-beach.mp3', bpm: 118, nome: 'Moonlight Beach', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/your-call.mp3', bpm: 120, nome: 'Your Call', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/club-seamus.mp3', bpm: 112, desfile: true, nome: 'Club Seamus', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/celebration.mp3', bpm: 115, nome: 'Celebration', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/funky-one.mp3', bpm: 120, nome: 'Funky One', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/neon-laser-horizon.mp3', bpm: 107, desfile: true, nome: 'Neon Laser Horizon', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/beauty-flow.mp3', bpm: 108, nome: 'Beauty Flow', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/voxel-revolution.mp3', bpm: 122, nome: 'Voxel Revolution', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/c-funk.mp3', bpm: 117, nome: 'C-Funk', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/shiny-tech.mp3', bpm: 138, nome: 'Shiny Tech', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    // 14/Nov/2026 (0.21.0): +17 (9 novas e 8 dos outros jogos do Bolinho, sem baixar de novo); desfile: true = passarela
    { url: '../purpurina/musicas/island-meet-and-greet.mp3', bpm: 100, nome: 'Island Meet and Greet', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/paradise-found.mp3', bpm: 105, nome: 'Paradise Found', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/late-night-radio.mp3', bpm: 96, nome: 'Late Night Radio', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/vibing-over-venus.mp3', bpm: 94, nome: 'Vibing Over Venus', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../purpurina/musicas/chill-wave.mp3', bpm: 100, nome: 'Chill Wave', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0', desfile: true },
    { url: '../purpurina/musicas/ethernight-club.mp3', bpm: 117, nome: 'Ethernight Club', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0', desfile: true },
    { url: '../purpurina/musicas/dream-catcher.mp3', bpm: 93, nome: 'Dream Catcher', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0', desfile: true },
    { url: '../purpurina/musicas/miami-nights.mp3', bpm: 105, nome: 'Miami Nights', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0', desfile: true },
    { url: '../purpurina/musicas/twisting.mp3', bpm: 108, nome: 'Twisting', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0', desfile: true },
    { url: '../peluqueria/musicas/digital-lemonade.mp3', bpm: 120, nome: 'Digital Lemonade', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../peluqueria/musicas/enter-the-party.mp3', bpm: 120, nome: 'Enter the Party', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../peluqueria/musicas/disco-con-tutti.mp3', bpm: 115, nome: 'Disco con Tutti', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../peluqueria/musicas/funky-chunk.mp3', bpm: 115, nome: 'Funky Chunk', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../peluqueria/musicas/stringed-disco.mp3', bpm: 118, nome: 'Stringed Disco', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../peluqueria/musicas/abertura-show-your-moves.mp3', bpm: 136, nome: 'Show Your Moves', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../rabiscolandia/musicas/street-party.mp3', bpm: 114, nome: 'Street Party', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0' },
    { url: '../peluqueria/musicas/electro-cabello.mp3', bpm: 117, nome: 'Electro Cabello', autor: 'Kevin MacLeod (incompetech.com)', licenca: 'CC BY 4.0', desfile: true }
  ]);
  var lista = [], atual = -1, audio = null, aoTrocar = null, falhas = 0, guardouFavorita = false, sintN = 0;
  // só as gravadas, em ordem sorteada: a "Purpurina", as novas, as outras e a favorita por último; no arquivo baixado ou sem <audio> (não dá para tocar
  // MP3): as feitas pelo jogo
  // all, only the sung ones (voz: true) or only the instrumental ones; kept on the device
  var TIPOS = ['todas', 'cantadas', 'instrumentais'], TIPO = 'todas', CH_TIPO = 'purpurinaNova.tipoMusica';
  try { var antes = raiz.localStorage.getItem(CH_TIPO); if (TIPOS.indexOf(antes) >= 0) TIPO = antes; } catch (e) { /* ok */ }
  function serve(g) { return TIPO === 'todas' || !!g.voz === (TIPO === 'cantadas'); }
  function tipo(v) {
    if (TIPOS.indexOf(v) < 0 || v === TIPO) return TIPO;
    TIPO = v; try { raiz.localStorage.setItem(CH_TIPO, v); } catch (e) { /* ok */ }
    if (!lista.length || !lista[0].g) return TIPO;
    var era = lista[atual]; montarLista();
    // the song that is playing goes on when it fits; otherwise the first one of the new list
    if (era && serve(era.g)) { lista = [era].concat(lista.filter(function (it) { return it.g !== era.g; })); atual = 0; }
    else { atual = -1; if (dancing) partyList(); if (musicaLigada) tocarItem(dancing && party.length ? lista.indexOf(party[0]) : 0); }
    return TIPO;
  }
  function montarLista() {
    party = [];   // it is made of the songs of this list: made again when needed
    lista = raiz.JOGO_EM_ARQUIVO || !raiz.Audio ? MUSICAS.map(function (m, k) { return { s: k }; }) : GRAVADAS.filter(serve).map(function (g) { return { g: g }; });
    if (lista[0] && lista[0].g && raiz.Trilha && raiz.Trilha.embaralhar) {
      lista = raiz.Trilha.embaralhar(lista, 'purpurina', function (it) { return it.g.url; });
      // switched off in the shelf library, in this game's own block (never all of them)
      var liga = lista.filter(function (it) { return !raiz.Trilha.desligada('purpurina-nova', it.g.url); }); if (liga.length) lista = liga;
      var nova = function (it) { return NOVAS.indexOf(it.g) >= 0; }, velha = function (it) { return !nova(it); }, abre = function (it) { return it.g === NOVAS[0]; };   // "Purpurina" opens the game every time (owner, 28/Dec/2026)
      lista = lista.filter(nova).concat(lista.filter(velha));
      lista = lista.filter(abre).concat(lista.filter(function (it) { return !abre(it); }));
    }
  }
  // sem internet: só a favorita guardada no aparelho; sem ela, uma das feitas pelo jogo
  function semInternet(it) {
    var OFF = raiz.Trilha && raiz.Trilha.offline;
    (OFF ? OFF.tocar(audio, OFF.FAVORITAS.purpurina) : Promise.resolve(false)).then(function (ok) {
      if (!musicaLigada || lista[atual] !== it) return;
      if (ok) {
        var fav = GRAVADAS.filter(function (g) { return OFF.FAVORITAS.purpurina.indexOf('/' + g.url.replace('../', '')) > 0; })[0];
        saved = fav || null; if (fav && aoTrocar) try { aoTrocar(nomeDe({ g: fav })); } catch (e) { /* ok */ }
        var p = audio.play(); if (p && p.catch) p.catch(function () {});
        return;
      }
      faixa = sintN++ % MUSICAS.length;
      if (aoTrocar) try { aoTrocar(MUSICAS[faixa].nome); } catch (e) { /* ok */ }
      sintLigar();
    });
  }
  function nomeDe(it) { return it.g ? it.g.nome + ' — ' + it.g.autor + (it.g.licenca ? ' (' + it.g.licenca + ')' : '') : MUSICAS[it.s].nome; }
  var saved = null;   // no internet: the favorite of the device that plays instead of the song of the list
  function pararTudo() { sintParar(); if (audio) audio.pause(); }
  function tocarItem(k) {
    if (!lista.length) montarLista();
    atual = ((k % lista.length) + lista.length) % lista.length;
    var it = lista[atual];
    pararTudo(); saved = null;
    var offline = it.g && raiz.navigator && raiz.navigator.onLine === false;
    if (aoTrocar && !offline) try { aoTrocar(nomeDe(it)); } catch (e) { /* ok */ }
    if (!musicaLigada || !ac) return;
    if (it.s != null) { faixa = it.s; sintLigar(); falhas = 0; return; }
    if (!audio) {
      audio = new raiz.Audio(); audio.preload = 'auto';
      audio.addEventListener('ended', avancar);
    }
    if (offline) { audio.volume = 0.75; audio.muted = !ligado; semInternet(it); return; }
    audio.src = it.g.url; audio.volume = 0.75; audio.muted = !ligado;
    var p = audio.play(), OFF = raiz.Trilha && raiz.Trilha.offline;
    function pular() { if (musicaLigada && lista[atual] === it && ++falhas < lista.length) avancar(); }
    // sem o arquivo (sem internet e ainda não guardado): a favorita guardada no aparelho; sem ela, a próxima
    if (p && p.then) p.then(function () {
      falhas = 0;
      if (OFF && !guardouFavorita && raiz.navigator.onLine !== false) { guardouFavorita = true; OFF.guardar(['purpurina']); }
    }).catch(function () {
      if (!OFF || !musicaLigada) { pular(); return; }
      OFF.tocar(audio, OFF.FAVORITAS.purpurina).then(function (ok) {
        if (!musicaLigada || lista[atual] !== it) return;
        if (!ok) { pular(); return; }
        var fav = GRAVADAS.filter(function (g) { return OFF.FAVORITAS.purpurina.indexOf('/' + g.url.replace('../', '')) > 0; })[0];
        saved = fav || null; if (fav && aoTrocar) try { aoTrocar(nomeDe({ g: fav })); } catch (e) { /* ok */ }
        var p2 = audio.play(); if (p2 && p2.then) p2.then(function () { falhas = 0; }, pular);
      });
    });
  }
  function avancar() { step(1); }
  function musica(liga) {
    if (!ac) return;
    if (liga && !musicaLigada) {
      musicaLigada = true;
      if (dancing) { var was = atual; balada(); if (atual !== was) return; }   // turned on with the party open
      if (atual < 0) { tocarItem(0); return; }
      var it = lista[atual];
      if (it.s != null) sintLigar();
      else if (raiz.navigator && raiz.navigator.onLine === false) tocarItem(atual);   // sem internet: a favorita (ou a do jogo) de novo
      // a mesma música que estava pausada continua de onde parou; trocada enquanto estava sem música (⏭): começa
      else if (audio && audio.src && audio.src.indexOf(it.g.url) >= 0) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
      else tocarItem(atual);
    } else if (!liga && musicaLigada) { musicaLigada = false; pararTudo(); }
  }
  // desafio novo ou desfile: a próxima música, do começo
  function faixaAtual() { if (!lista.length) montarLista(); return nomeDe(lista[Math.max(0, atual)]); }
  // how fast the song that is playing is, in beats per minute (measured in each file): the party dances with it
  function bpm() { var it = lista[Math.max(0, atual)]; return !musicaLigada ? 0 : timer ? MUSICAS[faixa].bpm : saved ? saved.bpm : it && it.g ? it.g.bpm : 0; }
  function anterior() { step(-1); }
  function proxima() { step(1); }
  // desfile: uma das músicas de passarela, sorteada (sem repetir a que está tocando)
  function desfile() { dancing = false; if (!lista.length) montarLista(); var ks = []; lista.forEach(function (it, k) { if (it.g && it.g.desfile && k !== atual) ks.push(k); }); tocarItem(ks.length ? ks[Math.floor(Math.random() * ks.length)] : atual + 1); }
  // the list of the party (spec purpurina-musicas-pop.md, RN-13 and RN-14): electronic, with a straight strong beat. In order of strength:
  // the first one that fits opens the first party; the last one is only the alternative and closes each round
  var PARTY = ['raving-energy', 'confetti-sky', 'shiny-tech', 'noite-de-estrelas', 'abertura-show-your-moves', 'electric-heartbeat', 'voxel-revolution', 'pe-de-neon'], QUICK = 122;
  var dancing = false, opened = false, party = [];
  function place(it) { return it && it.g ? PARTY.indexOf(it.g.url.replace(/^.*\/|\.mp3$/g, '')) : -1; }
  function partyList() {
    var fit = lista.filter(function (it) { return place(it) >= 0; }), last = PARTY.length - 1; if (!fit.length) fit = lista.filter(function (it) { return it.g && it.g.bpm >= QUICK; });
    party = fit.map(function (it) { return { it: it, k: place(it) === last ? 2 : Math.random() }; }).sort(function (a, b) { return a.k - b.k; }).map(function (x) { return x.it; });
  }
  // the next song or the one before: at the party, inside its list
  function step(d) { if (dancing && !party.length) partyList(); var n = party.length; if (!dancing || !n) { tocarItem(atual + d); return; } var i = party.indexOf(lista[atual]); tocarItem(lista.indexOf(party[i < 0 ? 0 : (i + d + n) % n])); }
  function balada(on) {
    dancing = on !== false; if (!dancing || !musicaLigada || saved || raiz.navigator && raiz.navigator.onLine === false) return;   // no music, or no internet: nothing to choose
    if (!lista.length) montarLista(); partyList(); if (!party.length) return;
    if (!opened) { opened = true; var best = party.slice().sort(function (a, b) { return place(a) - place(b); })[0]; party = [best].concat(party.filter(function (it) { return it !== best; })); tocarItem(lista.indexOf(best)); return; }
    var now = party.indexOf(lista[atual]); if (now < 0 || place(lista[atual]) === PARTY.length - 1) tocarItem(lista.indexOf(party[0]));
  }
  // app escondido (outra aba, tela apagada): silencia; ao voltar, continua
  function dormir(sim) {
    if (!ac) return;
    if (sim) { unring(); ac.suspend(); if (audio) audio.pause(); }
    else { ac.resume(); if (musicaLigada && atual >= 0 && lista[atual].g && audio) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } }
  }

  // ---------- efeitos ----------
  var efeitos = {
    clique: function (t) { sino(1320, t, 0.12, 0.12); },
    aba: function (t) { sino(880, t, 0.1, 0.1); sino(1175, t + 0.05, 0.12, 0.1); },
    brilho: function (t) { [1568, 1976, 2349, 3136].forEach(function (f, k) { sino(f, t + k * 0.04, 0.25, 0.08); }); },
    pincel: function (t) { ruido(t, 0.25, 0.25, 'bandpass', 3000); ruido(t + 0.12, 0.2, 0.18, 'bandpass', 4200); },
    roupa: function (t) { ruido(t, 0.18, 0.2, 'highpass', 2500); tom('sine', 500, t, 0.18, 0.15, 900); },
    desfazer: function (t) { tom('triangle', 700, t, 0.15, 0.15, 350); },
    surpresa: function (t) { for (var k = 0; k < 8; k++) sino(784 * Math.pow(2, k / 6), t + k * 0.05, 0.15, 0.09); ruido(t + 0.4, 0.5, 0.12, 'highpass', 6000); },
    foto: function (t) { ruido(t, 0.06, 0.6, 'highpass', 3000); ruido(t + 0.08, 0.05, 0.4, 'highpass', 2500); },
    coracao: function (t) { tom('sine', 523, t, 0.15, 0.2); tom('sine', 784, t + 0.1, 0.25, 0.2); },
    dica: function (t) { sino(1047, t, 0.15, 0.12); sino(1568, t + 0.08, 0.3, 0.12); },
    estrela: function (t) { [1047, 1319, 1568].forEach(function (f, k) { sino(f, t + k * 0.06, 0.2, 0.12); }); },
    aplausos: function (t) { for (var k = 0; k < 26; k++) ruido(t + k * 0.06 + Math.random() * 0.04, 0.05, 0.25 + Math.random() * 0.2, 'bandpass', 1200 + Math.random() * 1500); },
    fogo: function (t) { tom('sine', 900, t, 0.25, 0.04, 2400); ruido(t + 0.22, 0.35, 0.3, 'lowpass', 900); for (var k = 0; k < 6; k++) ruido(t + 0.3 + k * 0.05 + Math.random() * 0.04, 0.04, 0.12, 'highpass', 5000); },
    tada: function (t) { [523, 659, 784, 1047].forEach(function (f, k) { tom('square', f, t + k * 0.09, k === 3 ? 0.7 : 0.12, 0.11); sino(f * 2, t + k * 0.09, 0.4, 0.06); }); ruido(t + 0.4, 1.2, 0.14, 'highpass', 5500); }
  };
  // ---------- the phone (spec purpurina-celular.md, RN-8): keys, calls and rings. The song of the game waits while it rings or calls ----------
  // tunes of our own: [note, length in steps]; 0 = silence. Two rings are the chorus of a song of ours
  var RING_SONGS = { purpurina: ['musicas/brilha-mais-alto.mp3', 25.4], confetti: ['musicas/confetti-sky.mp3', 30.6] }, RING_TIME = 12;
  var TUNES = {
    purpurina: [[79, 1], [81, 1], [83, 2], [79, 1], [76, 1], [78, 2], [74, 1], [76, 1], [79, 2], [83, 1], [86, 3], [0, 2]], confetti: [[74, 1], [78, 1], [81, 1], [86, 2], [85, 1], [81, 2], [78, 1], [83, 1], [81, 3], [0, 2]],
    box: [[72, 1], [79, 1], [76, 1], [84, 1], [83, 1], [79, 1], [74, 1], [81, 1], [77, 1], [86, 1], [84, 1], [81, 1], [71, 1], [79, 1], [74, 1], [83, 1], [81, 1], [77, 1], [76, 2], [84, 4]],
    game: [[76, 1], [76, 1], [83, 1], [0, 1], [81, 1], [79, 1], [76, 2], [74, 1], [74, 1], [81, 1], [0, 1], [79, 1], [78, 1], [74, 2]], marimba: [[67, 1], [74, 1], [72, 1], [79, 1], [0, 1], [76, 1], [74, 1], [69, 1], [72, 2], [0, 1], [67, 1], [69, 1], [72, 1], [76, 2], [0, 2]]
  };
  function tune(id, at, dest) {   // one turn of the tune; gives back how long it is
    var step = { box: 0.19, game: 0.12, marimba: 0.14 }[id] || 0.16, w = at;
    TUNES[id].forEach(function (q) { var f = hz(q[0]), d = q[1] * step; if (q[0]) { if (id === 'game') tom('square', f, w, d * 0.8, 0.12, 0, dest); else if (id === 'marimba') { tom('sine', f, w, 0.35, 0.4, 0, dest); tom('sine', f * 4, w, 0.07, 0.14, 0, dest); } else sino(f, w, id === 'box' ? 0.8 : d * 1.5, 0.26, dest); } w += d; });
    return w - at;
  }
  function chirp(from, to, at, d, dest) { tom('sine', from, at, d, 0.2, to, dest); }
  var RINGS = {
    bell: function (at, g) { for (var k = 0; k < 20; k++) { tom('triangle', k % 2 ? 1480 : 1180, at + k * 0.05, 0.07, 0.24, 0, g); tom('sine', k % 2 ? 3700 : 2950, at + k * 0.05, 0.05, 0.07, 0, g); } return 2; },
    party: function (at, g) { for (var k = 0; k < 16; k++) { var w = at + k * 0.117; if (k % 4 === 0) tom('sine', 150, w, 0.2, 0.7, 42, g); if (k % 8 === 4) ruido(w, 0.12, 0.35, 'bandpass', 1700, g); if (k % 4 === 2) ruido(w, 0.06, 0.14, 'highpass', 7500, g); var f = [0, 69, 0, 72, 76, 0, 74, 72, 0, 69, 0, 76, 79, 0, 76, 74][k]; if (f) { tom('sawtooth', hz(f), w, 0.12, 0.09, 0, g); tom('square', hz(f + 12), w, 0.1, 0.04, 0, g); } } return 16 * 0.117; },
    frog: function (at, g) { [0, 0.34, 1].forEach(function (q, i) { for (var k = 0; k < 7; k++) tom('sawtooth', (i === 2 ? 210 : 150) + k * 9, at + q + k * 0.028, 0.03, 0.34, 90, g); }); return 1.7; },
    birds: function (at, g) { [[2300, 3500, 0], [3400, 2500, 0.14], [2300, 3500, 0.28], [3900, 3000, 0.62], [3000, 4100, 0.74], [3900, 3000, 0.86], [2700, 2100, 1.2]].forEach(function (q) { chirp(q[0], q[1], at + q[2], 0.11, g); }); return 1.9; },
    robot: function (at, g) { [[220, 440], [660, 330], [330, 880], [880, 440], [520, 520], [260, 780]].forEach(function (q, k) { tom('square', q[0], at + k * 0.15, 0.12, 0.13, q[1], g); }); return 1.3; }
  };
  var ringing = null;   // { g: its own volume, el: the song, ends, goes on, done }
  function hush(on) { if (on) { ringing.synth = !!timer; pararTudo(); return; } var it = lista[atual]; if (!musicaLigada || !it) return; if (it.s != null || ringing.synth) sintLigar(); else if (audio && audio.src) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } }
  function sounds(done) { iniciar(); unring(); if (!ac) return null; var g = ac.createGain(); g.connect(mestre); ringing = { g: g, done: done }; hush(true); return ringing; }
  function unring() {
    var r = ringing; if (!r) return; clearTimeout(r.next); clearTimeout(r.end); r.g.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(function () { r.g.disconnect(); }, 150); if (r.el) r.el.pause();
    hush(false); ringing = null; if (r.done) r.done();
  }
  function ring(id, done) {
    var r = sounds(done), song = RING_SONGS[id]; if (!r) return; r.end = setTimeout(unring, (song ? RING_TIME : 8) * 1000);
    function turns() { if (ringing !== r || !ligado) return; var d = TUNES[id] ? tune(id, ac.currentTime + 0.03, r.g) : RINGS[id](ac.currentTime + 0.03, r.g); r.next = setTimeout(turns, d * 1000); }
    if (!song || !raiz.Audio) { turns(); return; }
    r.el = new raiz.Audio(); r.el.muted = !ligado; r.el.volume = 0.85; r.el.src = song[0] + '#t=' + song[1]; var p = r.el.play(); if (p && p.catch) p.catch(turns);   // no internet and the song not kept: the tune made here
  }
  // two long tones, somebody answers with a funny little voice made of notes, and hangs up
  function call(done) {
    var r = sounds(done), at; if (!r) return; at = ac.currentTime + 0.1; r.end = setTimeout(unring, 6200); if (!ligado) return;
    [0, 2].forEach(function (q) { tom('sine', 425, at + q, 1, 0.22, 0, r.g); }); [[300, 420], [420, 330], [330, 520], [500, 380], [360, 600]].forEach(function (q, k) { tom('triangle', q[0], at + 4 + k * 0.2, 0.17, 0.3, q[1], r.g); }); [0, 0.25, 0.5].forEach(function (q) { tom('sine', 425, at + 5.3 + q, 0.14, 0.14, 0, r.g); });
  }
  // the beep of a key: each one its own. Touch phones: two tones at once; old ones: a small electronic note
  var ROWS = [697, 770, 852, 941], COLUMNS = [1209, 1336, 1477], PAD = '123456789*0#', OLD_NOTES = [72, 74, 76, 79, 81, 84, 86, 88, 91, 69, 67, 93];
  function key(id, old) {
    iniciar(); if (!ac || !ligado) return; var at = ac.currentTime + 0.005, k = PAD.indexOf(id); if (k < 0) { tom('sine', 1050, at, 0.07, 0.16); return; }
    if (old) { tom('square', hz(OLD_NOTES[k]), at, 0.11, 0.12); return; } tom('sine', ROWS[Math.floor(k / 3)], at, 0.16, 0.16); tom('sine', COLUMNS[k % 3], at, 0.16, 0.16);
  }
  function tocar(nome) { if (!ac || !ligado || !efeitos[nome]) return; efeitos[nome](ac.currentTime + 0.005); }
  function alternar() { ligado = !ligado; if (mestre) mestre.gain.setTargetAtTime(ligado ? 0.8 : 0, ac.currentTime, 0.05); if (audio) audio.muted = !ligado; if (ringing && ringing.el) ringing.el.muted = !ligado; return ligado; }

  raiz.PurpurinaSom = { iniciar: iniciar, tipo: tipo, tocar: tocar, musica: musica, proxima: proxima, desfile: desfile, balada: balada, anterior: anterior, faixaAtual: faixaAtual, bpm: bpm, tocandoMusica: function () { return musicaLigada; }, aoTrocarMusica: function (fn) { aoTrocar = fn; }, GRAVADAS: GRAVADAS, dormir: dormir, alternar: alternar, ring: ring, call: call, key: key, unring: unring, hushed: function () { return !!ringing; }, ligado: function () { return ligado; }, MUSICAS: MUSICAS };
})(this);
