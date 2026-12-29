/* Peluqueria — service worker: guarda o jogo inteiro no aparelho, de forma segura, pela peça comum ../sw-comum.js: a versão nova só entra
   quando chega INTEIRA (senão continua a anterior) e tudo abre da cópia do próprio jogo. MP3: cópia primeiro (os MP3 são guardados sozinhos depois de abrir, no Wi-Fi; ver guardarMusicas). Cache com o nome do app: só
   apaga caches "peluqueria-" (nunca os dos outros apps da mesma origem).
   Subir VERSAO a cada release (igual a APP_VERSION em app.js e a versoes.json). */
var VERSAO = '0.22.0';
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'loading.svg', 'loading-still.svg', 'app.js', 'jogo.js', 'cenarios.js', 'itens.js', 'desenho.js', 'som.js', 'voz.js', 'gesto.js', 'partida.js', 'sala.js', '../sala-rede.js', '../old-browser.js', 'esqueleto.js', 'tv.js', 'controle.js', '../libs/supabase.js', 'musicas/musicas.json', 'musicas/abertura-show-your-moves.mp3', 'marcar.html', 'marcar.js', 'estudio/index.html', 'estudio/studio.css', 'estudio/clients.js', 'estudio/hair.js', 'estudio/studio.js', 'estudio/wash.js', 'estudio/looks.js', 'estudio/motor-audio-efeitos.js', 'estudio/sons/celebration.mp3', 'estudio/sons/clipper-loop.wav', 'estudio/sons/comb-brush-loop.wav', 'estudio/sons/cream-plop.wav', 'estudio/sons/dryer-loop.wav', 'estudio/sons/finished-tune.mp3', 'estudio/sons/flat-iron-loop.wav', 'estudio/sons/grow-tonic.mp3', 'estudio/sons/hair-fall.wav', 'estudio/sons/razor.wav', 'estudio/sons/scissors-1.wav', 'estudio/sons/scissors-2.wav', 'estudio/sons/scissors-3.wav', 'estudio/sons/sons.json', 'estudio/sons/thinning-scissors.wav', 'estudio/sons/undo-whoosh.wav', 'estudio/sons/water-spray.wav', 'estudio/basin-boy-hair.png', 'estudio/basin-boy-hair.webp', 'estudio/basin-boy.png', 'estudio/basin-boy.webp', 'estudio/basin-girl-hair.png', 'estudio/basin-girl-hair.webp', 'estudio/basin-girl.png', 'estudio/basin-girl.webp', 'estudio/braids.png', 'estudio/client-boy-blink.png', 'estudio/braids.webp', 'estudio/braids-spare.png', 'estudio/braids-spare.webp', 'estudio/girl-scalp.png', 'estudio/girl-scalp.webp', 'estudio/client-boy-blink.webp', 'estudio/client-boy.png', 'estudio/client-boy.webp', 'estudio/client-girl-blink.png', 'estudio/client-girl-blink.webp', 'estudio/client-girl-short.png', 'estudio/client-girl-short.webp', 'estudio/coily-front.png', 'estudio/coily-front.webp', 'estudio/coily-messy.png', 'estudio/coily-messy.webp', 'estudio/face-boy-oh.png', 'estudio/face-boy-oh.webp', 'estudio/face-boy-smile.png', 'estudio/face-boy-smile.webp', 'estudio/face-girl-oh.png', 'estudio/face-girl-oh.webp', 'estudio/face-girl-smile.png', 'estudio/face-girl-smile.webp', 'estudio/girl-hairline.png', 'estudio/girl-hairline.webp', 'estudio/long-back.png', 'estudio/long-back.webp', 'estudio/long-front.png', 'estudio/long-front.webp', 'estudio/long-messy.png', 'estudio/long-messy.webp', '../fontes/fredoka.woff2', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', 'meus/cenarios.json', 'meus/itens.json', 'itens/itens.json', 'personagens/personagens.json', 'fundos/fundos.json', 'personagens/cao-desenho.webp', 'personagens/cao-desenho-pisca.webp', 'personagens/gato-desenho.webp', 'personagens/gato-desenho-pisca.webp', 'personagens/leao-desenho.webp', 'personagens/leao-desenho-pisca.webp', 'personagens/coelho-desenho.webp', 'personagens/coelho-desenho-pisca.webp', 'personagens/panda-desenho.webp', 'personagens/panda-desenho-pisca.webp', 'personagens/macaco-desenho.webp', 'personagens/macaco-desenho-pisca.webp', 'personagens/raposa-desenho.webp', 'personagens/raposa-desenho-pisca.webp', 'personagens/porco-desenho.webp', 'personagens/porco-desenho-pisca.webp', 'personagens/cao-real.webp', 'personagens/cao-real-pisca.webp', 'personagens/gato-real.webp', 'personagens/gato-real-pisca.webp', 'personagens/coelho-real.webp', 'personagens/coelho-real-pisca.webp', 'personagens/leao-real.webp', 'personagens/leao-real-pisca.webp', 'personagens/panda-real.webp', 'personagens/panda-real-pisca.webp', 'personagens/alpaca-real.webp', 'personagens/alpaca-real-pisca.webp', 'personagens/cavalo-real.webp', 'personagens/cavalo-real-pisca.webp', 'personagens/coala-real.webp', 'personagens/coala-real-pisca.webp', 'personagens/homem-desenho.webp', 'personagens/homem-desenho-pisca.webp', 'personagens/homem2-desenho.webp', 'personagens/homem2-desenho-pisca.webp', 'personagens/homem3-desenho.webp', 'personagens/homem3-desenho-pisca.webp', 'personagens/mulher-desenho.webp', 'personagens/mulher-desenho-pisca.webp', 'personagens/mulher2-desenho.webp', 'personagens/mulher2-desenho-pisca.webp', 'personagens/mulher3-desenho.webp', 'personagens/mulher3-desenho-pisca.webp', 'itens/sorvete.webp', 'itens/pirulito.webp', 'itens/oculos-escuros.webp', 'itens/bone.webp', 'itens/chapeu-festa.webp', 'itens/coroa.webp', 'itens/nariz-palhaco.webp', 'itens/peruca-colorida.webp', 'itens/cartola.webp', 'itens/gravata.webp', 'itens/gravata-longa.webp', 'itens/bigode.webp', 'itens/barba.webp', 'itens/peruca-loira.webp', 'itens/laco.webp', 'itens/tiara.webp', 'itens/colar.webp', 'itens/real-peruca-oculos.webp', 'itens/real-gravata.webp', 'itens/real-sorvete.webp', 'itens/real-oculos-escuros.webp', 'itens/real-bone.webp', 'itens/real-chapeu-festa.webp', 'itens/real-coroa.webp', 'itens/real-cartola.webp', 'itens/real-laco.webp', 'itens/real-bigode.webp', 'itens/gorro-natal.webp', 'itens/chifres-rena.webp', 'itens/nariz-rena.webp', 'itens/barba-noel.webp', 'itens/real-gorro-natal.webp', 'itens/real-chifres-rena.webp', 'itens/real-nariz-rena.webp', 'itens/real-barba-noel.webp', 'fundos/parque.jpg', 'fundos/salao.jpg', 'fundos/praia.jpg', 'fundos/festa.jpg', 'fundos/floresta.jpg', 'fundos/circo.jpg', 'fundos/real-sala.jpg', 'fundos/real-jardim.jpg', 'fundos/real-estudio.jpg', 'fundos/real-praia.jpg', 'fundos/natal.jpg', 'fundos/real-natal.jpg', 'efeitos/uhul-1.mp3', 'efeitos/uhul-2.mp3', '../recursos.js', '../carregando.js', '../idioma.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../versao.js', '../trilha.js'];
// guarda as músicas (lista em musicas/musicas.json) uma de cada vez, em segundo plano, para jogar sem internet.
// Com "economia de dados" ligada ou no 4G, só as 6 primeiras; as outras entram na primeira vez que tocam.
function guardarMusicas() {
  var con = self.navigator && self.navigator.connection, poupar = !!(con && (con.saveData || con.type === 'cellular'));
  var base = self.registration.scope;
  return fetch(new URL('musicas/musicas.json', base).href).then(function (r) { return r.json(); }).then(function (lista) {
    lista = lista.map(function (m) { return m.arquivo; }).filter(Boolean);
    if (poupar) lista = lista.slice(0, 6);
    return caches.open(CACHE).then(function (c) {
      return lista.reduce(function (fila, a) {
        return fila.then(function () {
          var url = new URL('musicas/' + a, base).href;
          return c.match(url).then(function (r) { return r || fetch(url).then(function (resp) { if (resp.status === 200) return c.put(url, resp); }); }).catch(function () {});
        });
      }, Promise.resolve());
    });
  }).catch(function () {});
}
importScripts('../sw-comum.js');
// MP3: o <audio> pede pedaços (Range → 206), que o cache não aceita: serve a cópia inteira (200) pela URL, ou busca e guarda
function musica(e, url) {
  if (!/\.mp3$/i.test(url.pathname)) return null;
  return caches.open(CACHE).then(function (c) { return c.match(url.href); }).then(function (r) {
    return r || fetch(new Request(url.href)).then(function (resp) {
      if (resp.status === 200) { var c2 = resp.clone(); caches.open(CACHE).then(function (c) { return c.put(url.href, c2); }).catch(function () {}); }
      return resp;
    });
  });
}
// a folder address inside the game (…/estudio/) is the page of that folder, not the first page of the game
function folder(e, url) {
  if (e.request.mode !== 'navigate' || !/\/$/.test(url.pathname) || url.origin + url.pathname === self.registration.scope) return null;
  return caches.open(CACHE).then(function (c) { return c.match(url.origin + url.pathname + 'index.html'); }).then(function (r) { return r || fetch(e.request); });
}
function route(e, url) { return folder(e, url) || musica(e, url); }
var CACHE = BolinhoSW({ prefixo: 'peluqueria-', versao: VERSAO, arquivos: ARQUIVOS, depois: guardarMusicas, rota: route });
