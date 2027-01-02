/* Only in the package of the host app (put at the end of its copy of sala-rede.js by bundle.js): the rooms go through the host phone,
   without internet, instead of the outside server. Same contract as BolinhoRede.abrir, so no game knows the difference.
   Spec: docs/specs/modo-servidor.md, RN-13, RN-16. */
(function (root) {
  'use strict';
  var R = root.BolinhoRede, before = R && R.abrir;
  // ms: without getting back before the game is told · without a sound from the server (it beats every 10 s) · for one request
  var LOST = 8000, SILENT = 30000, REQUEST = 10000;
  if (!R || !root.EventSource) return;
  var leaving = false;   // the page is closing: this listener comes before the ones of the games
  root.addEventListener('pagehide', function () { leaving = true; });
  root.addEventListener('pageshow', function () { leaving = false; });

  function open(o) {
    return new Promise(function (ok, fail) {
      var url = '/room/' + encodeURIComponent(o.canal) + '?id=' + R.idNovo(), line = null, ready = false, closed = false, lost = null, silent = null, waiting = [], busy = false;
      var limit = setTimeout(function () { end(); fail(new Error('TIMED_OUT')); }, o.limite || 10000);
      function end() { closed = true; clearTimeout(limit); clearTimeout(lost); clearTimeout(silent); line.close(); }
      function fall() { if (ready && !closed && !lost) lost = setTimeout(function () { end(); waiting = []; if (o.aoCair) o.aoCair(); }, LOST); }
      function heard() { clearTimeout(silent); silent = setTimeout(function () { if (closed) return; line.close(); call(); fall(); }, SILENT); }

      // one request at a time, so that the messages arrive in order; what gathers meanwhile goes together in the next one
      function send() {
        if ((busy && !leaving) || !waiting.length) return;
        var body = waiting.join('\n'), stop = root.AbortController ? new AbortController() : null, done = false; waiting = []; busy = true;
        var late = setTimeout(function () { if (stop) stop.abort(); next(); }, REQUEST);
        function next() { if (done) return; done = true; clearTimeout(late); busy = false; send(); }
        // keepalive: a small message (a goodbye) still leaves when the page closes. One that got lost: the game sends again, as with the outside server
        fetch(url, { method: 'POST', body: body, keepalive: body.length < 4000, signal: stop ? stop.signal : undefined }).then(next, next);
      }
      function call() {
        line = new EventSource(url);
        line.onmessage = function (e) { heard(); var m; try { m = JSON.parse(e.data); } catch (x) { return; } m = o.validar(m); if (m) { try { o.aoReceber(m); } catch (x) { if (root.console) console.warn(x); } } };
        line.addEventListener('beat', heard);
        line.onopen = function () {
          clearTimeout(lost); lost = null; heard();
          if (ready) return;
          ready = true; clearTimeout(limit);
          ok({ mandar: function (m) { if (closed) return; waiting.push(JSON.stringify(m)); send(); }, fechar: end });
        };
        // the browser calls again by itself; only a long silence counts as a fall
        line.onerror = fall;
      }
      call();
    });
  }
  R.abrir = function (o) { return o.conexao || (R.LOCAL && o.local !== false) ? before(o) : open(o); };

  // "Jogar pertinho" reads a code with the camera, which the browser does not give here; "Jogar com amigos" does the same
  var s = document.createElement('style'); s.textContent = '#btPerto{display:none !important}'; document.head.appendChild(s);
})(window);
