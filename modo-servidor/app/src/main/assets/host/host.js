/* The screen of the host phone. The app (window.Host) says how things are; this page asks twice a second and shows it. */
(function () {
  'use strict';
  var L = /^en/i.test(navigator.language) ? 1 : /^es/i.test(navigator.language) ? 2 : 0;
  function t(pt, en, es) { return [pt, en, es][L]; }
  function $(id) { return document.getElementById(id); }
  document.documentElement.lang = ['pt-BR', 'en', 'es'][L];
  [].forEach.call(document.querySelectorAll('[data-t]'), function (e) { e.textContent = e.getAttribute('data-t').split('|')[L]; });
  $('title').textContent = t('Bolinho de Chuva: modo servidor', 'Rainy Day Donuts: host', 'Buñuelos de Lluvia: modo servidor');

  function draw(canvas, text) {
    var q = HostQR.code(qrcode, text), n = q.getModuleCount(), k = 8, g = canvas.getContext('2d');
    canvas.width = canvas.height = (n + 8) * k;
    g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + 4) * k, (r + 4) * k, k, k);
  }
  var WHY = {
    'permission': t('Para abrir a rede, o Android pede a permissão "Dispositivos por perto" (ou "Localização", nos mais antigos, com a Localização ligada). Toque abaixo e permita. Se não aparecer, permita nos ajustes do aplicativo.',
      'To open the network, Android asks for the "Nearby devices" permission (or "Location" on older phones, with Location on). Tap below and allow it. If nothing shows, allow it in the app settings.',
      'Para abrir la red, Android pide el permiso "Dispositivos cercanos" (o "Ubicación" en los más antiguos, con la Ubicación activada). Toca abajo y permítelo. Si no aparece, permítelo en los ajustes de la aplicación.'),
    'no-network': t('O celular não deixou abrir a rede. Ligue o Roteador Wi-Fi nos ajustes do celular e toque abaixo.', 'The phone did not allow opening the network. Turn on the Wi-Fi hotspot in the phone settings and tap below.', 'El móvil no ha dejado abrir la red. Activa el punto de acceso wifi en los ajustes del móvil y toca abajo.'),
    'server': t('Não deu para ligar. Feche o aplicativo, abra de novo e toque abaixo.', 'It could not turn on. Close the app, open it again and tap below.', 'No se ha podido encender. Cierra la aplicación, ábrela otra vez y toca abajo.')
  };
  var last = '';
  function look() {
    var text = window.Host.state(), s;
    if (text === last) return;
    last = text; s = JSON.parse(text);
    if (s.step === 'on') {
      var own = !!s.name;
      $('join').hidden = !own; $('same').hidden = own;
      $('openTitle').textContent = own ? t('2. Abrir os jogos', '2. Open the games', '2. Abrir los juegos') : t('Abrir os jogos', 'Open the games', 'Abrir los juegos');
      if (own) { draw($('qrWifi'), HostQR.wifiText(s.name, s.password)); $('name').textContent = s.name; $('password').textContent = s.password; }
      draw($('qrOpen'), s.address); $('address').textContent = s.address.replace(/^http:\/\/|\/$/g, '');
      var low = s.battery >= 0 && s.battery < 20;
      $('battery').hidden = !low; $('battery').textContent = t('Bateria em ' + s.battery + '%: ponha para carregar.', 'Battery at ' + s.battery + '%: plug it in.', 'Batería al ' + s.battery + '%: ponlo a cargar.');
    }
    if (s.step === 'error') $('why').textContent = WHY[s.error] || WHY.server;
    $('detail').hidden = !s.detail; $('detail').textContent = s.detail || '';
    document.body.setAttribute('data-step', s.step);
  }
  $('start').onclick = $('retry').onclick = function () { window.Host.start(); };
  $('stop').onclick = function () { window.Host.stop(); };
  $('play').onclick = function () { window.Host.play(); };
  look(); setInterval(look, 500);
})();
