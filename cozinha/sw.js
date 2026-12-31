/* Cozinha — service worker: guarda o jogo inteiro no aparelho, de forma segura, pela peça comum ../sw-comum.js: a versão nova só entra
   quando chega INTEIRA (senão continua a anterior) e tudo abre da cópia do próprio jogo.
   Músicas (../rabiscolandia/musicas/*.mp3 e ../baguncolandia/musicas/*.mp3): o service worker não mexe (o navegador busca direto; sem internet,
   a trilha pula a música que não abre e some sem erro).
   Voz gravada da Dona Cida (voz/cida-*.mp3, v0.6.1): guardada na instalação e servida da cópia (funciona sem internet).
   Cache com o nome do app: só apaga caches "cozinha-" (nunca os dos outros apps da mesma origem).
   Bonecos modelados (people/*.glb e *.webp, v0.22.0): guardados na instalação, como o resto do jogo.
   Subir VERSAO a cada release (igual a APP_VERSION em app.js e à primeira entrada de versoes.json). */
var VERSAO = '0.22.0';
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'dados.js', 'logica.js', 'save.js', 'rewards.js', 'album.js', 'desenhos.js', 'cenas.js', 'vila.js', 'lugares.js', 'passos.js', 'app.js', 'stage3d.js', 'characters3d.js', 'nature3d.js', 'cidade3d.js', 'places3d.js', 'lavar3d.js', 'cozinha3d.js', 'food3d.js', 'vessels3d.js', 'steps3d.js', 'family3d.js', 'dinner3d.js', 'wardrobe3d.js', 'people3d.js',
  'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', '../fontes/fredoka.woff2', '../recursos.js', '../carregando.js', '../idioma.js', '../navegacao.js', '../atualizar.js', '../telacheia.js',
  '../versao.js', '../trilha.js', 'fotos/acucar.jpg', 'fotos/alface.jpg', 'fotos/banana.jpg', 'fotos/batata.jpg', 'fotos/bolo-cenoura.jpg', 'fotos/brigadeiro.jpg', 'fotos/carne.jpg', 'fotos/cenoura.jpg', 'fotos/cheiro.jpg', 'fotos/chocolate.jpg',
  'fotos/churrasco.jpg', 'fotos/cookies.jpg', 'fotos/farinha.jpg', 'fotos/fermento.jpg', 'fotos/gelatina-po.jpg', 'fotos/gelatina.jpg', 'fotos/granulado.jpg', 'fotos/jabuticaba.jpg', 'fotos/laranja.jpg', 'fotos/leite.jpg', 'fotos/leitecond.jpg', 'fotos/limao.jpg',
  'fotos/maca.jpg', 'fotos/manteiga.jpg', 'fotos/mel.jpg', 'fotos/morango.jpg', 'fotos/oleo.jpg', 'fotos/omelete.jpg', 'fotos/ovo.jpg', 'fotos/panqueca.jpg', 'fotos/pao-queijo.jpg', 'fotos/pao.jpg', 'fotos/peixe-assado.jpg', 'fotos/peixe.jpg',
  'fotos/pizza.jpg', 'fotos/polvilho.jpg', 'fotos/queijo.jpg', 'fotos/sal.jpg', 'fotos/salada-frutas.jpg', 'fotos/sanduiche.jpg', 'fotos/suco-jabuticaba.jpg', 'fotos/suco-laranja.jpg', 'fotos/tomate.jpg', 'fotos/uva.jpg', 'fotos/vitamina.jpg', 'voz/cida-aqui-acucar.mp3',
  'voz/cida-aqui-farinha.mp3', 'voz/cida-aqui-leite.mp3', 'voz/cida-aqui-manteiga.mp3', 'voz/cida-aqui-mel.mp3', 'voz/cida-aqui-ovo.mp3', 'voz/cida-aqui-sal.mp3', 'voz/cida-bastante.mp3', 'voz/cida-diz.mp3', 'voz/cida-exemplo.mp3', 'voz/cida-oi-sem.mp3', 'voz/cida-oi.mp3', 'voz/cida-tchau-fim.mp3',
  'voz/cida-tchau.mp3', 'render/acucar.webp', 'render/alface.webp', 'render/banana.webp', 'render/batata.webp', 'render/carne.webp', 'render/cenoura.webp', 'render/cheiro.webp', 'render/chocolate.webp', 'render/farinha.webp', 'render/fermento.webp', 'render/gelatina-po.webp',
  'render/granulado.webp', 'render/jabuticaba.webp', 'render/laranja.webp', 'render/leite.webp', 'render/leitecond.webp', 'render/limao.webp', 'render/maca.webp', 'render/manteiga.webp', 'render/mel.webp', 'render/morango.webp', 'render/oleo.webp', 'render/ovo.webp',
  'render/pao.webp', 'render/peixe.webp', 'render/polvilho.webp', 'render/queijo.webp', 'render/sal.webp', 'render/tomate.webp', 'render/u-batedeira.webp', 'render/u-colher.webp', 'render/u-copo.webp', 'render/u-espatula.webp', 'render/u-espeto.webp', 'render/u-espremedor.webp',
  'render/u-fogao.webp', 'render/u-forma.webp', 'render/u-forno.webp', 'render/u-frigideira.webp', 'render/u-geladeira.webp', 'render/u-grelha.webp', 'render/u-liquidificador.webp', 'render/u-maos.webp', 'render/u-panela.webp', 'render/u-pia.webp', 'render/u-prato.webp', 'render/u-relogio.webp',
  'render/u-tabua.webp', 'render/u-tigela.webp', 'render/uva.webp',
  'people/bebe.glb', 'people/bebe.webp', 'people/cida.glb', 'people/cida.webp', 'people/cook-apron.webp', 'people/cook-bare-apron.webp', 'people/cook-bare.glb', 'people/cook-bare.webp', 'people/cook.glb', 'people/cook.webp',
  'people/feira.glb', 'people/feira.webp', 'people/irma.glb', 'people/irma.webp', 'people/irmao.glb', 'people/irmao.webp', 'people/mamae.glb', 'people/mamae.webp', 'people/mercado.glb', 'people/mercado.webp',
  'people/padaria.glb', 'people/padaria.webp', 'people/papai.glb', 'people/papai.webp', 'people/vovo-a.glb', 'people/vovo-a.webp', 'people/vovo-o.glb', 'people/vovo-o.webp'];
// the reader of the modelled people (people/*.glb), from the image engine: kept once, in the drawer of the engine
var MODEL_READER = ['/motor-pixel/1.0/libs/three-addons/loaders/GLTFLoader.js', '/motor-pixel/1.0/libs/three-addons/utils/BufferGeometryUtils.js', '/motor-pixel/1.0/libs/three-addons/utils/SkeletonUtils.js'];
importScripts('../sw-comum.js');
// músicas (de outras pastas): o navegador busca direto; a voz gravada da Dona Cida está na lista e vem da cópia
var CACHE = BolinhoSW({ prefixo: 'cozinha-', versao: VERSAO, arquivos: ARQUIVOS, motor: MOTOR_PIXEL_3D.concat(MODEL_READER), pular: function (url) { return /\.mp3$/i.test(url.pathname) && url.pathname.indexOf('/cozinha/voz/') < 0; } });
