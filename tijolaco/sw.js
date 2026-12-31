/* TIJOLAÇO — service worker: guarda o jogo inteiro no aparelho, de forma segura, pela peça comum ../sw-comum.js: a versão
   nova só entra quando chega INTEIRA (senão continua a anterior) e tudo abre da cópia do próprio jogo. Músicas
   gravadas (*.mp3): o service worker não mexe (o navegador busca direto).
   Subir VERSAO a cada release (igual a APP_VERSION em app.js e a versoes.json). */
var VERSAO = '0.1.3';
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'regras.js', 'fases.js', 'arte.js', 'som.js', 'app.js', 'icone.svg', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', '../fontes/fredoka.woff2', '../old-browser.js', '../recursos.js', '../carregando.js', '../idioma.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../carrossel.js', '../trilha.js', '../instalar.js'];
importScripts('../sw-comum.js');
var CACHE = BolinhoSW({ prefixo: 'tijolaco-', versao: VERSAO, arquivos: ARQUIVOS, pular: function (url) { return /\.mp3$/i.test(url.pathname); } });
