/* Jogoteca — service worker: guarda a Jogoteca inteira no aparelho, de forma segura, pela peça comum ../sw-comum.js: a
   versão nova só entra quando chega INTEIRA (senão continua a anterior) e tudo abre da cópia do próprio jogo. Músicas
   gravadas (*.mp3, inclusive musicas/tensao-interloper.mp3, a da queda do Bolinhas): o service worker não mexe (o navegador
   busca direto).
   Subir VERSAO a cada release (igual a APP_VERSION em app.js e a versoes.json). Jogo novo em jogos/ entra no ARQUIVOS. */
var VERSAO = '0.4.4';
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'capas.js', 'jogos/paciencia.js', 'jogos/sudoku.js', 'jogos/boliche.js', 'jogos/bolinhas-perguntas.js', 'jogos/bolinhas.js', 'jogos/batalha.js', 'jogos/velha.js', 'jogos/xadrez.js', 'app.js',
  'icone.svg', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', '../fontes/fredoka.woff2',
  '../old-browser.js', '../recursos.js', '../carregando.js', '../idioma.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../carrossel.js', '../trilha.js', '../instalar.js'];
importScripts('../sw-comum.js');
var CACHE = BolinhoSW({ prefixo: 'jogoteca-', versao: VERSAO, arquivos: ARQUIVOS, pular: function (url) { return /\.mp3$/i.test(url.pathname); } });
