/* Nana Neném: service worker. Keeps the whole game on the device, safely, through the shared piece ../sw-comum.js: a new version only
   enters when it arrives WHOLE (or the one before goes on) and everything opens from the game's own copy. Recorded music (*.mp3):
   the service worker does not touch it (the browser fetches it). The PNG twins of the pictures stay out: only a device without WebP asks for them.
   Raise VERSAO at every release (equal to APP_VERSION in app.js and to versoes.json). */
var VERSAO = '0.3.1';
// the baby of 7 months (their names have a 7)
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'lists.js', 'day.js', 'keep.js', 'baby.js', 'alive.js', 'scene.js', 'app.js', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', '../fontes/fredoka.woff2', '../recursos.js', '../carregando.js', '../idioma.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../trilha.js', '../instalar.js',
  'arms-skin.webp', 'arms.webp', 'baby.webp', 'bare-skin.webp', 'bare.webp', 'blanket.webp', 'bottle.webp', 'changer-skin.webp', 'changer.webp', 'cloth.webp', 'crib.webp', 'diaper.webp', 'faces.webp', 'iris.webp', 'lap-skin.webp', 'lap.webp', 'mat.webp', 'nurse-skin.webp', 'nurse.webp', 'patches-skin.webp', 'patches.webp', 'room.webp', 'shoulder-skin.webp', 'shoulder.webp', 'suckle-skin.webp', 'suckle.webp', 'tint.webp', 'used.webp', 'wipe.webp', 'wrap.webp',
  'arms7-skin.webp', 'arms7.webp', 'baby7.webp', 'bare7-skin.webp', 'bare7.webp', 'faces7-skin.webp', 'faces7.webp', 'lap7-skin.webp', 'lap7.webp', 'lying7-skin.webp', 'lying7.webp', 'nurse7-skin.webp', 'nurse7.webp', 'patches7-skin.webp', 'patches7.webp', 'shoulder7-skin.webp', 'shoulder7.webp', 'suckle7-skin.webp', 'suckle7.webp', 'tint7.webp'];
importScripts('../sw-comum.js');
var CACHE = BolinhoSW({ prefixo: 'nana-nenem-', versao: VERSAO, arquivos: ARQUIVOS, pular: function (url) { return /\.mp3$/i.test(url.pathname); } });
