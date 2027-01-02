/*
  Service worker da estante do Bolinho de Chuva (solverone.com.br/kids/). Serve para duas coisas: o navegador
  aceitar instalar a estante como aplicativo e ela abrir mesmo sem internet. Rede primeiro (sempre a versão mais
  nova do site); sem resposta em 4 s, usa a cópia guardada. Cada jogo (/kids/<jogo>/) tem o próprio service
  worker, que cuida das páginas dele. O cache leva o nome da pasta (dgo-kids-vN) e só apaga caches do próprio
  Bolinho, porque todos os apps da SolverONE moram no mesmo endereço e dividem o cache.
  Este endereço (/kids/sw.js) é o mesmo da antiga página /kids do Portal: quem já tinha, atualiza sozinho.
  A cada mudança na estante, suba a VERSAO.
*/
var VERSAO = 268;
var PASTA = (self.registration.scope.replace(/\/$/, '').split('/').pop() || 'raiz');
var PREFIXO = 'dgo-' + PASTA + '-';
var CACHE = PREFIXO + 'v' + VERSAO;
var BASICO = ['./', 'manifest.webmanifest', 'estante.css', 'catalogo.js', 'jogos.js', 'kids.js', 'instalar.js', 'recursos.js', 'old-browser.js', 'tv-keys.js', 'idioma.js', 'navegacao.js', 'trilha.js', 'versao.js',
  'lock-screen.js', 'radio.js', 'clipe.js', 'dj-videos.js', 'clipes/dj-piscina.webp', 'clipes/dj-discoteca.webp', 'clipes/dj-luau.webp', 'tela-cheia.js', 'telacheia.js', 'biblioteca.js', 'biblioteca-musicas.js', 'letra.js', 'letras.js', 'fontes/fredoka.woff2', 'novidades.js', 'shelf-update.js', 'host-app.js', 'icone-192.png', 'icone-512.png', 'icone-180.png',
  'campo-minado/icone.svg', 'batalha-naval/icone.svg', 'enigmas/icone.svg', 'labirinto/icone.svg', 'cozinha/icone.svg', 'a-garra/icone.svg', 'aqua/icone.svg', 'quem-e/icone.svg', 'vruuum-3d/icone-192.png', 'meu-amiguinho-3d/icone-192.png', 'glub-glub/icone-192.png', 'nana-nenem/icone-192.png', 'jogoteca/icone.svg', 'fruta-podre/icone.svg', 'tijolaco/icone.svg', 'meu-amiguinho/icone.svg',
  'peluqueria/icone-192.png', 'vruuum/icone-192.png', 'purpurina-80s/icone-192.png', 'purpurina-nova/icone-192.png', 'rabiscolandia/icone-192.png',   // os jogos no Bolinho FM
  'cartoes-fundos.css', 'cartoes/baguncolandia.svg', 'cartoes/peluqueria.svg', 'cartoes/danca-na-sala.svg', 'cartoes/vruuum.svg',
  'cartoes/purpurina.svg', 'cartoes/rabiscolandia.svg', 'cartoes/generico.svg', 'baguncolandia/icone.svg',
  'bandeiras/br.svg', 'bandeiras/us.svg', 'bandeiras/es.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(BASICO.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n.indexOf(PREFIXO) === 0 && n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// The 3D videos of the DJs (owner, 26/Dec/2026; spec docs/specs/clipe-dj-videos.md, RN-10): each one is downloaded whole, once, and kept
// on the device; the browser asks for it in pieces (Range) and gets them from the copy. A changed video = a new name or a new drawer.
var CLIPS = 'bolinho-clipes-v1', SCENES = ['clipes/dj-piscina.mp4', 'clipes/dj-discoteca.mp4', 'clipes/dj-luau.mp4'], coming = {};
function clip(url) {
  if (coming[url]) return coming[url];
  var go = function (left) {
    return fetch(url).then(function (r) { if (r.status !== 200) throw new Error('clip ' + r.status); return r.blob(); }).catch(function (err) {
      if (!left) throw err;
      return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return go(left - 1); });
    });
  };
  var job = caches.open(CLIPS).then(function (c) {
    return c.match(url).then(function (r) {
      return r ? r.blob() : go(3).then(function (b) { return c.put(url, new Response(b, { headers: { 'Content-Type': 'video/mp4' } })).catch(function () { /* no room: plays without keeping */ }).then(function () { return b; }); });
    });
  });
  coming[url] = job; var end = function () { delete coming[url]; }; job.then(end, end);
  return job;
}
function clipPiece(req) {
  return clip(req.url).then(function (b) {
    var m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''), h = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
    if (!m) { h['Content-Length'] = b.size; return new Response(b, { headers: h }); }
    var from = +m[1], to = Math.min(m[2] ? +m[2] : b.size - 1, b.size - 1);
    h['Content-Range'] = 'bytes ' + from + '-' + to + '/' + b.size; h['Content-Length'] = to - from + 1;
    return new Response(b.slice(from, to + 1), { status: 206, headers: h });
  }).catch(function () { return Response.error(); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  var escopo = new URL(self.registration.scope);
  // Só o que é do próprio Bolinho (/kids/...). As páginas de cada jogo seguem com o service worker do jogo.
  if (req.method !== 'GET' || url.origin !== escopo.origin || url.pathname.indexOf(escopo.pathname) !== 0) return;
  // A cópia guardada vem SÓ da gaveta da estante (CACHE). caches.match sem gaveta procurava em todas, inclusive nas dos
  // jogos instalados, e trazia uma peça comum antiga (ex.: idioma.js velho) quando a internet demorava: a estante saía
  // com os três idiomas misturados (dono, 14/Nov/2026).
  // Música não passa por aqui: arquivo grande, tocado em pedaços pelo navegador; vem sempre da internet.
  if (/\.mp3$/i.test(url.pathname)) return;
  // The host app (modo-servidor/) is one big file that is installed, never kept here (docs/specs/modo-servidor.md, RN-19).
  if (/\.apk$/i.test(url.pathname)) return;
  // Slide (slide/) has no worker of its own yet and is online only: its requests go straight to the network, nothing is kept (docs/specs/slide-no-kids.md, RN-9).
  if (url.pathname.indexOf(escopo.pathname + 'slide/') === 0) return;
  if (SCENES.some(function (s) { return url.href === new URL(s, escopo).href; })) {
    var piece = clipPiece(req); e.respondWith(piece);
    // with one on the device, the others come too, one at a time
    e.waitUntil(piece.then(function () { return SCENES.reduce(function (line, s) { return line.then(function () { return clip(new URL(s, escopo).href); }); }, Promise.resolve()); }).catch(function () {}));
    return;
  }
  // Vídeo também não (o vídeo de IA da telinha dos DJs e do telão do Clipe, em clipes/; ver CLIPES_VIDEO no clipe.js).
  if (/\.(mp4|webm)$/i.test(url.pathname)) return;
  e.respondWith(new Promise(function (resolve) {
    var respondeu = false;
    function daCopia() {
      if (respondeu) return;
      caches.open(CACHE).then(function (c) { return c.match(req, { ignoreSearch: true }); }).then(function (r) {
        if (respondeu) return;
        if (r) { respondeu = true; resolve(r); }
      });
    }
    var prazo = setTimeout(daCopia, 4000);
    fetch(req, { cache: 'no-cache' }).then(function (r) {
      clearTimeout(prazo);
      if (r && r.ok) { var copia = r.clone(); caches.open(CACHE).then(function (c) { return c.put(req, copia); }).catch(function () { /* aparelho cheio: segue sem guardar */ }); }
      if (!respondeu) { respondeu = true; resolve(r); }
    }).catch(function () {
      clearTimeout(prazo);
      caches.open(CACHE).then(function (c) { return c.match(req, { ignoreSearch: true }); }).then(function (r) {
        if (!respondeu) { respondeu = true; resolve(r || Response.error()); }
      });
    });
  }));
});
