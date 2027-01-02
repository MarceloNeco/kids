/* Only in the package of the host app (put at the end of its copy of sala-rede.js by bundle.js): the rooms go through the host phone,
   without internet, instead of the outside server. Same contract as BolinhoRede.abrir, so no game knows the difference.
   Spec: docs/specs/modo-servidor.md, RN-13. */
(function (root) {
  'use strict';
  var R = root.BolinhoRede, before = R && R.abrir, LOST = 8000;
  if (!R || !root.EventSource) return;

  function open(o) {
    return new Promise(function (ok, fail) {
      var url = '/room/' + encodeURIComponent(o.canal) + '?id=' + R.idNovo(), line = new EventSource(url), ready = false, closed = false, lost = null, waiting = [], busy = false;
      var limit = setTimeout(function () { end(); fail(new Error('TIMED_OUT')); }, o.limite || 10000);
      function end() { closed = true; clearTimeout(limit); clearTimeout(lost); line.close(); }
      // one request at a time, so that the messages arrive in order; what gathers meanwhile goes together in the next one
      function send() {
        if (busy || closed || !waiting.length) return;
        var body = waiting.join('\n'); waiting = []; busy = true;
        function next() { busy = false; send(); }
        fetch(url, { method: 'POST', body: body }).then(next, next); // a message that got lost: the game sends again, as with the outside server
      }
      line.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } m = o.validar(m); if (m) { try { o.aoReceber(m); } catch (x) { if (root.console) console.warn(x); } } };
      line.onopen = function () {
        clearTimeout(lost); lost = null;
        if (ready) return;
        ready = true; clearTimeout(limit);
        ok({ mandar: function (m) { if (closed) return; waiting.push(JSON.stringify(m)); send(); }, fechar: end });
      };
      // the browser calls again by itself; only a long silence counts as a fall
      line.onerror = function () { if (ready && !closed && !lost) lost = setTimeout(function () { end(); if (o.aoCair) o.aoCair(); }, LOST); };
    });
  }
  R.abrir = function (o) { return o.conexao || (R.LOCAL && o.local !== false) ? before(o) : open(o); };

  // "Jogar pertinho" reads a code with the camera, which the browser does not give here; "Jogar com amigos" does the same
  var s = document.createElement('style'); s.textContent = '#btPerto{display:none !important}'; document.head.appendChild(s);
})(window);
