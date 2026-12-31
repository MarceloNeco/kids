/* Baby care: keeping the baby on the device (docs/specs/bebe-fatia-1.md, RN-10 to RN-14). One browser database with two drawers:
   `babies` (as he is now) and `nights` (as he was when he last fell asleep). Every write gives the baby a higher `rev`: a window
   left behind finds a higher one and does not write. What cannot be kept stays in memory, and `kept` says so. */
(function () {
  'use strict';
  var L = window.BabyLists, D = window.BabyDay, NAME = 'bolinho-baby-trial', FORMAT = L.format, WAIT = 3000;
  function whole(n, from) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= from; }
  function known(list, id) { return typeof id === 'string' && !!D.line(list, id); }
  function care(id) { return id === null || known(L.cares, id); }
  // a baby kept by a game before this one: what each older format lacks (docs/specs/bebe-fatia-5.md, RN-92). 1 > 2: the nights of his age
  var RAISE = { 1: function (b) { return Object.assign({}, b, { format: 2, aged: whole(b.nights, 0) ? b.nights : 0 }); } };
  function raise(b) { while (b && typeof b === 'object' && b.format < FORMAT && RAISE[b.format]) b = RAISE[b.format](b); return b; }
  function fit(b) {
    return !!b && b.format === FORMAT && typeof b.id === 'string' && known(L.babies, b.who) && known(L.ages, b.age) && (b.name === null || typeof b.name === 'string' && b.name.length > 0) &&
      typeof b.home === 'boolean' && typeof b.asleep === 'boolean' && typeof b.dusk === 'boolean' && care(b.want) && care(b.before) && (b.want !== null) === (b.home && !b.asleep) &&
      whole(b.rev, 0) && whole(b.day, 1) && whole(b.nights, 0) && whole(b.aged, 0) && whole(b.plant, 1) && whole(b.today, 0) && whole(b.feeds, 0) && whole(b.skin, 0) && whole(b.blanket, 0) && whole(b.outfit, 0) &&
      Array.isArray(b.album) && b.album.every(function (p) { return !!p && known(L.marks, p.mark) && known(L.ages, p.age) && whole(p.day, 1); });
  }
  function later(b) { return !!b && whole(b.format, FORMAT + 1); }
  // both copies spoiled: a new baby with what can still be read
  function rescue(id, copies) {
    var pick = function (field, good, or) { var c = copies.filter(function (b) { return b && good(b[field]); })[0]; return c ? c[field] : or; }, zero = function (v) { return whole(v, 0); };
    var n = D.wrap(D.born({ id: id, who: pick('who', known.bind(null, L.babies), L.babies[0].id), skin: pick('skin', zero, 0), blanket: pick('blanket', zero, 0), at: pick('made', zero, 0) }));
    n = D.name(n, pick('name', function (v) { return typeof v === 'string'; }, '')); n.age = pick('age', known.bind(null, L.ages), n.age); return n;
  }
  function count(b) { return b && whole(b.rev, 0) ? b.rev : 0; }
  function connect() {
    return new Promise(function (ok) {
      var over = false, end = function (d) { if (over) { if (d) d.close(); return; } over = true; ok(d); }; setTimeout(function () { end(null); }, WAIT);
      try {
        var r = indexedDB.open(NAME, 1); r.onerror = function () { end(null); };
        r.onupgradeneeded = function () { ['babies', 'nights'].forEach(function (s) { r.result.createObjectStore(s, { keyPath: 'id' }); }); };
        r.onsuccess = function () { r.result.onversionchange = function () { r.result.close(); }; end(r.result); };
      } catch (e) { end(null); }
    });
  }
  function open() {
    return connect().then(function (db) {
      var memory = {}, me = { kept: !!db, load: load, save: save, list: list };
      // runs `work` in one transaction; gives what it returns once everything is written, or fails with nothing written
      function inside(mode, work) {
        return new Promise(function (ok, bad) {
          if (!db) { bad(new Error('no database')); return; }
          var tx = db.transaction(['babies', 'nights'], mode), out = {}; tx.oncomplete = function () { ok(out); }; tx.onabort = tx.onerror = function () { bad(tx.error || new Error('not kept')); };
          var guard = function (f) { return function () { try { f.apply(null, arguments); } catch (e) { bad(e); try { tx.abort(); } catch (err) {} } }; }; guard(work)(tx, out, guard);
        });
      }
      function both(id) {
        return inside('readonly', function (tx, out) { ['babies', 'nights'].forEach(function (s) { var q = tx.objectStore(s).get(id); q.onsuccess = function () { out[s] = q.result; }; }); });
      }
      // from: now, night, rescued, later (made by a newer game), none
      function load(id) {
        if (memory[id]) return Promise.resolve({ from: 'now', baby: memory[id] });
        return both(id).catch(function () { return {}; }).then(function (r) {
          r = { babies: raise(r.babies), nights: raise(r.nights) };
          if (later(r.babies)) return { from: 'later', baby: null }; if (fit(r.babies)) return { from: 'now', baby: r.babies }; if (!r.babies && !r.nights) return { from: 'none', baby: null };
          // it goes on from the number of the spoiled one, or it could never be kept again
          var good = fit(r.nights), b = Object.assign({}, good ? r.nights : rescue(id, [r.babies, r.nights]), { rev: Math.max(count(r.babies), count(r.nights)) }); return { from: good ? 'night' : 'rescued', baby: b };
        });
      }
      // `most`: a baby not kept yet is only kept while fewer than this many are (none = no limit)
      function save(b, most) {
        return inside('readwrite', function (tx, out, guard) {
          var babies = tx.objectStore('babies'), q = babies.get(b.id); q.onsuccess = guard(function () {
            var old = raise(q.result); if (later(old)) { out.ok = false; out.baby = null; return; } if (count(old) > b.rev) { out.ok = false; out.baby = fit(old) ? old : null; out.again = !out.baby; return; }
            var write = function () { out.ok = true; out.baby = Object.assign({}, b, { rev: b.rev + 1, seen: Date.now() }); babies.put(out.baby); if (b.asleep) tx.objectStore('nights').put(out.baby); };
            if (old) { write(); return; } var n = babies.count(); n.onsuccess = guard(function () { if (most && n.result >= most) { out.ok = false; out.baby = null; out.full = true; } else write(); });        // a new one only while there is a crib
          });
        }).then(function (out) {
          delete memory[b.id]; me.kept = true; return out.again ? load(b.id).then(function (r) { return { ok: false, baby: r.baby }; }) : { ok: out.ok, baby: out.baby, full: !!out.full };
        }, function () { me.kept = false; memory[b.id] = Object.assign({}, b, { seen: Date.now() }); return { ok: true, baby: memory[b.id] }; });   // the number stays: only what is written raises it
      }
      // the little that the first screen shows of each one, the last visited first
      function list() {
        return inside('readonly', function (tx, out) { var q = tx.objectStore('babies').getAll(); q.onsuccess = function () { out.all = q.result; }; }).catch(function () { return { all: [] }; }).then(function (r) {
          var all = {}; r.all.forEach(function (b) { all[b.id] = b; }); Object.keys(memory).forEach(function (id) { all[id] = memory[id]; });
          return Object.keys(all).map(function (id) { var b = all[id]; return { id: id, who: b.who, name: b.name, age: b.age, skin: b.skin, seen: b.seen, good: fit(raise(b)) }; }).sort(function (a, b) { return (b.seen || 0) - (a.seen || 0); });
        });
      }
      return me;
    });
  }
  window.BabyKeep = { open: open, fit: fit, NAME: NAME };
})();
