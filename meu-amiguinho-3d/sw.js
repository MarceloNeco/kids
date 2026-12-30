/* Meu Pequeno Amiguinho 3D: service worker. Keeps the whole game on the device through ../sw-comum.js: its own files and the ones of ../meu-amiguinho it
   uses. The prefix cannot start with "meu-amiguinho-": the service worker of that game throws away the old drawers with that start. */
var VERSAO = '0.1.2';
var PIECES = '7d25fac84e';   // fingerprint of the shared files and of the pictures (node ferramentas/amiguinho-3d/page.js)
var ARQUIVOS = ['./', 'index.html', 'config.js', 'layers.js', 'looks.js', 'tint.js', 'wardrobe.js', 'extras.js', 'art3d.js', 'ready.js', 'extra.css', 'pack-plush.bin', 'pack-wear.bin', 'pack-extras.bin', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json',
  '../meu-amiguinho/estilo.css', '../meu-amiguinho/dados.js', '../meu-amiguinho/arte.js', '../meu-amiguinho/regras.js', '../meu-amiguinho/voz.js', '../meu-amiguinho/vivo.js', '../meu-amiguinho/app.js', '../meu-amiguinho/vozes/lista.json', '../meu-amiguinho/vozes/pt-fina.bin', '../meu-amiguinho/vozes/pt-grossa.bin', '../meu-amiguinho/vozes/pt-devagar.bin', '../meu-amiguinho/vozes/en-fina.bin', '../meu-amiguinho/vozes/en-grossa.bin', '../meu-amiguinho/vozes/en-devagar.bin', '../meu-amiguinho/vozes/es-fina.bin', '../meu-amiguinho/vozes/es-grossa.bin', '../meu-amiguinho/vozes/es-devagar.bin',
  '../fontes/fredoka.woff2', '../old-browser.js', '../recursos.js', '../carregando.js', '../idioma.js', '../personagens.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../trilha.js', '../instalar.js'];
importScripts('../sw-comum.js');
var CACHE = BolinhoSW({ prefixo: 'amiguinho-td-', versao: VERSAO, arquivos: ARQUIVOS, pular: function (url) { return /\.mp3$/i.test(url.pathname); } });
