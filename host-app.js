/* The box "Modo servidor" of the shelf: hands out the Android app that serves the games to other phones without internet.
   Only on common Android phones and tablets. Spec: docs/specs/modo-servidor.md, RN-17 to RN-19. A new version of the app = a new file in modo-servidor/ and the two lines below. */
(function () {
  'use strict';
  var VERSION = '0.1.1', SIZE = 85;   // millions of bytes, checked by teste/host-app.test.js
  var ua = navigator.userAgent, after = document.getElementById('todos');
  // kids.js, loaded before, says whether this is a real TV; the app runs on Android 8 or newer (minSdkVersion 26)
  if (!after || !/Android/.test(ua) || /Android [1-7]\b/.test(ua) || /Silk|KF[A-Z]{2,4}/.test(ua) || document.documentElement.classList.contains('real-tv')) return;
  var inApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)|GSA\//.test(ua);
  function el(tag, pt, en, es, to) {
    var e = document.createElement(tag);
    if (pt) [['pt', pt], ['en', en], ['es', es]].forEach(function (p) { var s = document.createElement('span'); s.className = p[0]; s.textContent = p[1]; e.appendChild(s); });
    if (to) to.appendChild(e);
    return e;
  }
  var box = el('section'); box.id = 'hostApp'; box.className = 'host-app'; box.setAttribute('data-recurso', 'modo-servidor');
  var h = el('h2', 'Modo servidor', 'Host mode', 'Modo servidor', box);
  el('small', 'em teste', 'on trial', 'en pruebas', h);
  el('p', 'Jogar no sítio, na praia, onde não tem internet: um celular Android passa os jogos para os outros. Só ele instala este aplicativo; os outros entram no Wi-Fi dele e abrem no navegador.',
    'Play where there is no internet: one Android phone hands the games to the others. Only that phone installs this app; the others join its Wi-Fi and open the browser.',
    'Jugar donde no hay internet: un móvil Android pasa los juegos a los demás. Solo ese móvil instala esta aplicación; los demás entran en su Wi-Fi y abren el navegador.', box);
  if (inApp) el('p', 'Para baixar, abra solverone.com.br/kids no Chrome.', 'To download it, open solverone.com.br/kids in Chrome.', 'Para descargarla, abre solverone.com.br/kids en Chrome.', box);
  else {
    var mb = ' (' + SIZE + ' MB)', go = el('a', '⬇ Baixar o aplicativo' + mb, '⬇ Download the app' + mb, '⬇ Descargar la aplicación' + mb, box);
    go.href = '/kids/modo-servidor/bolinho-modo-servidor-' + VERSION + '.apk'; go.setAttribute('download', '');
    el('p', 'Só baixa com internet; melhor no Wi-Fi de casa. Precisa de Android 8 ou mais novo.', 'Downloads only with internet, better on your home Wi-Fi. Needs Android 8 or newer.', 'Solo se descarga con internet; mejor en el Wi-Fi de casa. Necesita Android 8 o más nuevo.', box);
    var no = el('p', 'Para baixar precisa de internet. Tente de novo quando tiver.', 'Downloading needs the internet. Try again when you have it.', 'Para descargar hace falta internet. Inténtalo cuando tengas.', box); no.hidden = true; no.setAttribute('role', 'status');
    var steps = el('ol', '', '', '', box); steps.hidden = true;
    [['Espere baixar. Se o Chrome avisar que o arquivo pode ser perigoso, toque em Baixar mesmo assim: é o aplicativo do Bolinho.', 'Wait for the download. If Chrome warns that the file may be harmful, tap Download anyway: it is our own app.', 'Espera a que se descargue. Si Chrome avisa de que el archivo puede ser dañino, toca Descargar de todos modos: es nuestra aplicación.'],
      ['Quando terminar, toque em Abrir.', 'When it is done, tap Open.', 'Cuando termine, toca Abrir.'],
      ['Se o Android pedir, permita instalar desta fonte e volte. Toque em Instalar.', 'If Android asks, allow installing from this source and go back. Tap Install.', 'Si Android lo pide, permite instalar desde esta fuente y vuelve. Toca Instalar.'],
      ['Abra o "Bolinho: modo servidor" e toque em Ligar.', 'Open "Rainy Day Donuts: host" and tap Turn on.', 'Abre "Buñuelos: modo servidor" y toca Encender.']
    ].forEach(function (s) { el('li', s[0], s[1], s[2], steps); });
    go.addEventListener('click', function (e) { var off = navigator.onLine === false; if (off) e.preventDefault(); no.hidden = !off; steps.hidden = off; });
  }
  after.parentNode.insertBefore(box, after.nextSibling);
})();
