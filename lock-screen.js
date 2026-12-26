/* Music with the phone locked (owner, 26/Dec/2026; spec docs/specs/tela-travada.md). Used by the radio of the shelf (radio.js) and by
   Bolinho FM (biblioteca.js), each with its own <audio>.
   - The next songs are kept whole in memory before their turn: with the screen off the phone cuts the internet of the page, and the
     silence while a song downloads makes the system put the page to sleep.
   - Locked and the next one did not arrive: another song that is on the device plays instead of silence. In sight, the order never changes.
   - The lock screen shows and commands whoever is playing.
     var lock = BolinhoLock.follow(audio, { song: f -> { t, au }, next: f -> [{ urls: [...], go: f }], step: f(n), play: f, pause: f });
     audio.src = lock.url(urls)   the copy in memory, or the address
     lock.after()                 what plays when this one ends
     lock.rescue()                locked and this one failed: plays one that is here (true), or false
     lock.refused()               play() was refused: try again when the person is back */
(function () {
  'use strict';
  var d = document, MAX = 5, pool = [], owner = null, noNet = 0, ms = 'mediaSession' in navigator ? navigator.mediaSession : null;
  function full(u) { return new URL(u, location.href).href; }
  function copyOf(urls) { for (var i = 0; i < pool.length; i++) if (pool[i].key === full(urls[0])) return pool[i].blob; return null; }
  function drop(i) { URL.revokeObjectURL(pool[i].blob); pool.splice(i, 1); }

  // the whole song: from any drawer of the device, or from the internet
  function get(urls) {
    var stored = window.caches ? urls.reduce(function (line, u) {
      return line.then(function (r) { return r || caches.match(full(u)); });
    }, Promise.resolve(null)) : Promise.resolve(null);
    return stored.catch(function () { return null; }).then(function (r) {
      if (r) return r.blob();
      if (navigator.onLine === false || Date.now() < noNet) return null;
      var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 25000);
      return fetch(urls[0], stop ? { signal: stop.signal } : {}).then(function (r) { return r.ok ? r.blob() : null; })
        .catch(function () { noNet = Date.now() + 30000; return null; })
        .then(function (b) { clearTimeout(t); return b; });
    }).catch(function () { return null; });
  }

  function follow(audio, o) {
    var me = {}, busy = false, heard = 0, last = 0, looked = 0, missing = {}, again = false, stuck = null;
    function wanted() { var c = navigator.connection; return c && c.saveData ? 1 : d.hidden || heard > 40 ? 3 : 1; }
    function prepare() {
      if (busy || owner !== me || audio.paused || audio.loop || !(d.hidden || heard > 10)) return;
      var l = o.next(), need = wanted(), here = 0, i;
      for (i = 0; i < l.length && here < need; i++) {
        if (copyOf(l[i].urls)) here++;
        else if (!(Date.now() < missing[l[i].urls[0]])) return bring(l[i].urls);
      }
    }
    function bring(urls) {
      busy = true;
      get(urls).then(function (b) {
        busy = false;
        if (!b) missing[urls[0]] = Date.now() + 30000;
        else if (!copyOf(urls)) {
          pool.push({ key: full(urls[0]), blob: URL.createObjectURL(b) });
          var soon = o.next().slice(0, 3).map(function (x) { return copyOf(x.urls); });
          for (var i = 0; pool.length > MAX && i < pool.length; i++) if (pool[i].blob !== audio.src && soon.indexOf(pool[i].blob) < 0) drop(i--);
        }
        prepare();
      });
    }
    function here() { var l = o.next(); for (var i = 0; i < l.length; i++) if (copyOf(l[i].urls)) return l[i]; return null; }

    me.url = function (urls) { return copyOf(urls) || urls[0]; };
    me.after = function () { return d.hidden && here() || o.next()[0]; };
    me.rescue = function () {
      for (var i = 0; i < pool.length; i++) if (audio.error && pool[i].blob === audio.src) { drop(i); break; }   // a broken copy
      var x = d.hidden && here(); if (x) x.go();
      return !!x;
    };
    me.refused = function () { again = d.hidden; };

    // ---------- the lock screen ----------
    function where() {
      if (!ms || !ms.setPositionState || owner !== me || !isFinite(audio.duration) || !(audio.duration > 0)) return;
      try { ms.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: audio.playbackRate || 1 }); } catch (e) {}
    }
    me.show = function () {
      var s = o.song(); if (!ms || owner !== me || !s) return;
      if (window.MediaMetadata) ms.metadata = new MediaMetadata({ title: s.t, artist: s.au, album: 'Bolinho de Chuva', artwork: [{ src: '/kids/icone-512.png', sizes: '512x512', type: 'image/png' }] });
    };
    function command(name, f) { try { ms.setActionHandler(name, f); } catch (e) {} }   // an old browser may not know the button
    function take() {
      if (owner === me) return;
      owner = me; if (!ms) return;
      command('play', function () { o.play(); });
      command('pause', function () { again = false; o.pause(); });
      command('previoustrack', function () { o.step(-1); });
      command('nexttrack', function () { var x = d.hidden && here(); if (x) x.go(); else o.step(1); });
      command('seekto', function (e) { if (e && isFinite(e.seekTime)) audio.currentTime = e.seekTime; });
    }

    audio.addEventListener('play', function () { take(); me.show(); if (ms) ms.playbackState = 'playing'; });
    audio.addEventListener('playing', function () { again = false; last = audio.currentTime; where(); prepare(); });
    audio.addEventListener('pause', function () { if (ms && owner === me && !audio.ended) ms.playbackState = 'paused'; });
    audio.addEventListener('loadedmetadata', where); audio.addEventListener('seeked', where);
    audio.addEventListener('timeupdate', function () {
      var t = audio.currentTime; if (t > last && t - last < 3) heard += t - last;
      last = t;
      if (Date.now() - looked > 3000) { looked = Date.now(); prepare(); }
    });
    audio.addEventListener('waiting', function () {
      clearTimeout(stuck); var t = audio.currentTime;
      stuck = setTimeout(function () { if (owner === me && !audio.paused && audio.currentTime === t) me.rescue(); }, 5000);
    });
    d.addEventListener('visibilitychange', function () {
      if (d.hidden) return prepare();
      if (again && owner === me && audio.paused) { again = false; o.play(); }
    });
    return me;
  }
  window.BolinhoLock = { follow: follow };
})();
