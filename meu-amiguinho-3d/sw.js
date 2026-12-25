/* Meu Pequeno Amiguinho 3D: service worker. Keeps the whole game on the device through ../sw-comum.js: its own files and the ones of ../meu-amiguinho it
   uses. The prefix cannot start with "meu-amiguinho-": the service worker of that game throws away the old drawers with that start. */
var VERSAO = '0.1.2';
var PIECES = '534596cf5d';   // fingerprint of the shared files and of the pictures (node ferramentas/amiguinho-3d/page.js)
var ARQUIVOS = ['./', 'index.html', 'config.js', 'layers.js', 'looks.js', 'tint.js', 'wardrobe.js', 'extras.js', 'art3d.js', 'ready.js', 'extra.css', 'pack-plush.bin', 'pack-wear.bin', 'pack-extras.bin', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json',
  '../meu-amiguinho/estilo.css', '../meu-amiguinho/dados.js', '../meu-amiguinho/arte.js', '../meu-amiguinho/regras.js', '../meu-amiguinho/voz.js', '../meu-amiguinho/vivo.js', '../meu-amiguinho/app.js', '../meu-amiguinho/vozes/lista.json',
  '../fontes/fredoka.woff2', '../recursos.js', '../carregando.js', '../idioma.js', '../personagens.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../trilha.js', '../instalar.js'];
// vozes gravadas das frases prontas (docs/specs/amiguinho-vozes.md)
['pt', 'en', 'es'].forEach(function (l) { ['f', 'm'].forEach(function (g) { ['fina', 'grossa', 'devagar'].forEach(function (s) { ['teamo', 'abraco', 'amigo', 'noite', 'brincar', 'beijo'].forEach(function (p) {
  ARQUIVOS.push('../meu-amiguinho/vozes/' + l + '/' + g + '/' + s + '-' + p + '.mp3');
}); }); }); });
importScripts('../sw-comum.js');
var CACHE = BolinhoSW({ prefixo: 'amiguinho-td-', versao: VERSAO, arquivos: ARQUIVOS, pular: function (url) { return /\.mp3$/i.test(url.pathname) && url.pathname.indexOf('/meu-amiguinho/vozes/') < 0; } });
