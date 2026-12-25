/* Vruuum! 2.0: service worker. Keeps the whole game on the device through ../sw-comum.js: its own files, the ones of ../vruuum it uses and Three.js
   from the drawer of the image engine. The songs live in the common drawer of Bolinho (one copy for every game). The prefix cannot start with "vruuum-":
   the service worker of Vruuum! throws away the old drawers with that start. */
var VERSAO = '2.8.0';
var PIECES = 'ac540692f3';   // fingerprint of the files of ../vruuum (node ferramentas/vruuum-3d.js): when one changes, this file changes and the device gets the new one
function of(list) { return list.map(function (f) { return '../vruuum/' + f; }); }
var ARQUIVOS = ['./', 'index.html', 'config.js', 'world3d.js', 'vehicle3d.js', 'batch3d.js', 'track3d.js', 'extras.js', 'extras-screen.js', 'garage.js', 'garage-screen.js', 'ghost.js', 'replay.js', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', '../sala-rede.js', '../fontes/fredoka.woff2', '../recursos.js', '../carregando.js', '../idioma.js', '../personagens.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../versao.js', '../trilha.js']
  .concat(of(['estilo.css', 'pista.js', 'motor.js', 'sprites.js', 'modelos3d.js', 'cavalo.js', 'veiculos.js', 'personagens.js', 'cabeca.js', 'scenery-data.js', 'scenery.js', 'desenho.js', 'rock.js', 'som.js', 'movimento.js', 'maos.js', 'selfie.js', 'amigos.js', 'app.js', 'duelo.js', 'rosto.tflite']),
    of(['sons/aparece.mp3', 'sons/aplausos.mp3', 'sons/arara.mp3', 'sons/asas.mp3', 'sons/batida.mp3', 'sons/bip.mp3', 'sons/boing.mp3', 'sons/buzina.mp3', 'sons/caixa.mp3', 'sons/cavalo.mp3', 'sons/chegou.mp3', 'sons/cone.mp3', 'sons/derrapa.wav', 'sons/dino.mp3', 'sons/dracula.mp3', 'sons/risada.mp3', 'sons/escudo.mp3', 'sons/estrela-ar.mp3', 'sons/estrela.mp3', 'sons/explosao.mp3', 'sons/fogos.mp3', 'sons/galinha1.mp3', 'sons/galinha2.mp3', 'sons/galo.mp3', 'sons/gosma.mp3', 'sons/lama.mp3', 'sons/morcego.mp3', 'sons/motor.wav', 'sons/pipoca.mp3', 'sons/plop.mp3', 'sons/pulo.mp3', 'sons/ronco.mp3', 'sons/splat.mp3', 'sons/tum.mp3', 'sons/turbo.mp3', 'sons/vai.mp3']),
    of(['scenery/praia-day.webp', 'scenery/praia-night.webp', 'scenery/praia-ground.webp', 'scenery/floresta-day.webp', 'scenery/floresta-night.webp', 'scenery/floresta-ground.webp', 'scenery/doces-day.webp', 'scenery/doces-night.webp', 'scenery/doces-ground.webp', 'scenery/neve-day.webp', 'scenery/neve-night.webp', 'scenery/neve-ground.webp', 'scenery/neon-day.webp', 'scenery/neon-night.webp', 'scenery/neon-ground.webp', 'scenery/canion-day.webp', 'scenery/canion-night.webp', 'scenery/canion-ground.webp', 'scenery/templo-day.webp', 'scenery/templo-night.webp', 'scenery/templo-ground.webp', 'scenery/lava-day.webp', 'scenery/lava-night.webp', 'scenery/lava-ground.webp', 'scenery/flutuante-day.webp', 'scenery/flutuante-night.webp', 'scenery/flutuante-ground.webp', 'scenery/lanche-day.webp', 'scenery/lanche-night.webp', 'scenery/lanche-ground.webp', 'scenery/blocos-day.webp', 'scenery/blocos-night.webp', 'scenery/blocos-ground.webp', 'scenery/cards.webp']));
var CACHE_MUSICAS = 'bolinho-musicas';   // the common drawer of Bolinho (trilha.js), of every game: nothing is ever deleted from it here
var GAVETA_ANTIGA = 'vruuum-musicas-v1';   // the drawer only Vruuum! had, until 25/Dec/2026
var MUSICAS = of(['musicas/volatile-reaction.mp3', 'musicas/kart-grand-prix.mp3', 'musicas/heroic-age.mp3', 'musicas/lava.mp3', 'musicas/unholy-knight.mp3', 'musicas/las-dunas-champions.mp3', 'musicas/metalmania.mp3', 'musicas/ready-aim-fire.mp3', 'musicas/summon-the-rawk.mp3', 'musicas/noise-attack.mp3', 'musicas/hotrock.mp3', 'musicas/neolith.mp3', 'musicas/iron-bacon.mp3', 'musicas/take-the-lead.mp3', 'musicas/exhilarate.mp3', 'musicas/cool-hard-facts.mp3', 'musicas/bet-you-can.mp3', 'musicas/pump.mp3', 'musicas/breakdown.mp3', 'musicas/what-you-want.mp3', 'musicas/holizna-jams.mp3', 'musicas/holizna-punk.mp3', 'musicas/holizna-americana.mp3', 'musicas/holizna-grunge.mp3', 'musicas/holizna-classic.mp3', 'musicas/anthem-rock-this-house.mp3', 'musicas/anthem-bad-nostalgia.mp3', 'musicas/anthem-so-my-love.mp3', 'musicas/anthem-leave-the-country.mp3', 'musicas/holizna-way-of-the-samurai.mp3', 'musicas/retrofuture-clean.mp3', 'musicas/zap-beat.mp3', 'musicas/el-magicia.mp3', 'musicas/gearhead.mp3', 'musicas/bet-you-can-2.mp3']);
// the song kept on the device: in the old drawer, if it has not moved yet, or in the common one (in this order: a song moving right now is already in the common one when it leaves the old one)
function guardada(href) {
  return caches.has(GAVETA_ANTIGA).then(function (tem) { return tem ? caches.open(GAVETA_ANTIGA).then(function (c) { return c.match(href); }) : null; })
    .then(function (r) { return r || caches.open(CACHE_MUSICAS).then(function (c) { return c.match(href); }); });
}
// moves the songs from the old drawer to the common one, one at a time: copies, and only then takes it out of the old one (no new download). Stopped
// halfway (device off, no room)? The rest stays in the old one, plays from there, and goes on the next time the game opens
var mudando = null;
function mudarGaveta() {
  if (mudando) return mudando;
  mudando = caches.has(GAVETA_ANTIGA).then(function (tem) {
    if (!tem) return;
    return Promise.all([caches.open(GAVETA_ANTIGA), caches.open(CACHE_MUSICAS)]).then(function (g) {
      var velha = g[0], comum = g[1];
      return velha.keys().then(function (ks) {
        return ks.reduce(function (fila, k) {
          return fila.then(function () { return comum.match(k.url); })
            .then(function (r) { return r || velha.match(k).then(function (v) { return v && comum.put(k.url, v); }); })
            .then(function () { return velha.delete(k); }).catch(function () {});
        }, Promise.resolve());
      }).then(function () { return velha.keys(); }).then(function (ks) { if (!ks.length) return caches.delete(GAVETA_ANTIGA); });
    });
  }).catch(function () {}).then(function () { mudando = null; });
  return mudando;
}
// songs one at a time, in the background; on mobile data or saving data, only the first 6 (the others when they play)
function guardarMusicas() {
  var con = self.navigator && self.navigator.connection, poupar = !!(con && (con.saveData || con.type === 'cellular'));
  var lista = poupar ? MUSICAS.slice(0, 6) : MUSICAS;
  return mudarGaveta().then(function () { return caches.open(CACHE_MUSICAS); }).then(function (c) {
    return lista.reduce(function (fila, m) {
      return fila.then(function () {
        var url = new URL(m, self.registration.scope).href;
        return guardada(url).then(function (r) { return r || fetch(url).then(function (resp) { if (resp.status === 200) return c.put(url, resp); }); }).catch(function () {});
      });
    }, Promise.resolve());
  });
}
importScripts('../sw-comum.js');
// music: the stored copy (sounds in the drawer of the version, songs in the common drawer), else the internet, and it is stored
function musica(e, url) {
  if (e.request.mode === 'navigate') e.waitUntil(mudarGaveta());
  if (!/\.mp3$/i.test(url.pathname)) return null;
  return caches.open(CACHE).then(function (c) { return c.match(url.href); }).then(function (r) {
    return r || guardada(url.href);
  }).then(function (r) {
    return r || fetch(new Request(url.href)).then(function (resp) {
      if (resp.status === 200) { var c2 = resp.clone(); caches.open(CACHE_MUSICAS).then(function (c) { return c.put(url.href, c2); }).catch(function () {}); }
      return resp;
    });
  });
}
var CACHE = BolinhoSW({ prefixo: 'vruuum3d-', versao: VERSAO + '-' + PIECES, arquivos: ARQUIVOS, motor: MOTOR_PIXEL_3D, manter: [CACHE_MUSICAS], depois: guardarMusicas, rota: musica });
