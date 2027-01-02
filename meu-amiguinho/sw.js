/* Service worker do Meu Pequeno Amiguinho: pela peça comum ../sw-comum.js (jogo íntegro no aparelho). As músicas
   gravadas (*.mp3): o service worker não mexe (o navegador busca direto); as vozes gravadas ficam guardadas.
   Subir VERSAO a cada release (igual a APP_VERSION em app.js e a versoes.json). */
var VERSAO = '0.3.8';
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'dados.js', 'arte.js', 'regras.js', 'voz.js', 'vivo.js', 'app.js', 'icone.svg', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest', 'versoes.json', 'vozes/lista.json', 'vozes/pt-fina.bin', 'vozes/pt-grossa.bin', 'vozes/pt-devagar.bin', 'vozes/en-fina.bin', 'vozes/en-grossa.bin', 'vozes/en-devagar.bin', 'vozes/es-fina.bin', 'vozes/es-grossa.bin', 'vozes/es-devagar.bin', '../fontes/fredoka.woff2', '../old-browser.js', '../recursos.js', '../carregando.js', '../idioma.js', '../personagens.js', '../navegacao.js', '../atualizar.js', '../telacheia.js', '../trilha.js', '../instalar.js'];
importScripts('../sw-comum.js');
var CACHE = BolinhoSW({ prefixo: 'meu-amiguinho-', versao: VERSAO, arquivos: ARQUIVOS, pular: function (url) { return /\.mp3$/i.test(url.pathname); } });
