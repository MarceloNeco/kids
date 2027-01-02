/* The QR codes of the host screen: the text that joins a Wi-Fi network (\ ; , : and " get a \ before them) and the code itself, in UTF-8. */
(function (root) {
  'use strict';
  function esc(t) { return String(t).replace(/([\\;,:"])/g, '\\$1'); }
  function wifiText(name, password) { return 'WIFI:T:WPA;S:' + esc(name) + ';P:' + esc(password) + ';;'; }
  // lib: libs/qrcode.js; its own default breaks letters with accents
  function code(lib, text) { lib.stringToBytes = lib.stringToBytesFuncs['UTF-8']; var q = lib(0, 'M'); q.addData(text, 'Byte'); q.make(); return q; }
  var API = { wifiText: wifiText, code: code };
  root.HostQR = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
