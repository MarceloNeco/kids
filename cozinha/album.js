/* Mão na Massa — the album of dishes: one small picture for each recipe, kept only on this device (IndexedDB "bolinho-cozinha").
   put(recipe, { url, day, stars, family }) · all() → { recipe: … }. Without IndexedDB it works until the game is closed.
   The pictures are drawings of the game, never of the camera (spec docs/specs/mao-na-massa-premios.md, R9). */
(function (root) {
  'use strict';
  var memory = {}, opening = null;
  function open() {
    return opening = opening || new Promise(function (ok) {
      var q; try { q = root.indexedDB.open('bolinho-cozinha', 1); } catch (e) { ok(null); return; }
      q.onupgradeneeded = function () { q.result.createObjectStore('dishes', { keyPath: 'rec' }); };
      q.onsuccess = function () { ok(q.result); }; q.onerror = q.onblocked = function () { ok(null); };
    });
  }
  function put(rec, dish) {
    var d = { rec: rec, url: dish.url, day: dish.day, stars: dish.stars, family: dish.family }; memory[rec] = d;
    return open().then(function (db) { return db && new Promise(function (ok) { try { var x = db.transaction('dishes', 'readwrite'); x.objectStore('dishes').put(d); x.oncomplete = function () { ok(true); }; x.onerror = x.onabort = function () { ok(false); }; } catch (e) { ok(false); } }); });
  }
  function all() {
    return open().then(function (db) {
      if (!db) return memory;
      return new Promise(function (ok) { try { var q = db.transaction('dishes').objectStore('dishes').getAll(); q.onsuccess = function () { var o = {}; q.result.forEach(function (d) { o[d.rec] = d; }); ok(Object.assign(o, memory)); }; q.onerror = function () { ok(memory); }; } catch (e) { ok(memory); } });
    });
  }
  root.CozinhaAlbum = { put: put, all: all };
})(window);
