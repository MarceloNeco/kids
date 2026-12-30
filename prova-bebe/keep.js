/* Baby care: keeping the baby on the device (docs/specs/bebe-fatia-1.md, RN-10 to RN-14). One browser database with two drawers:
   `babies` (as he is now) and `nights` (as he was when he last fell asleep). Every write gives the baby a higher `rev`: a window
   left behind finds a higher one and does not write. What cannot be kept stays in memory, and `kept` says so. */
(function () {
  'use strict';
  var L = window.BabyLists, D = window.BabyDay, NAME = 'bolinho-baby-trial', FORMAT = 1, WAIT = 3000;
  function whole(n, from) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= from; }
  function known(list, id) { return typeof id === 'string' && !!D.line(list, id); }
  function care(id) { return id === null || known(L.cares, id); }
  function fit(b) {
    return !!b && b.format === FORMAT && typeof b.id === 'string' && known(L.babies, b.who) && known(L.ages, b.age) && (b.name === null || typeof b.name === 'string' && b.name.length > 0) &&
      typeof b.home === 'boolean' && typeof b.asleep === 'boolean' && care(b.want) && care(b.before) && (b.want !== null) === (b.home && !b.asleep) &&
      whole(b.rev, 0) && whole(b.day, 1) && whole(b.nights, 0) && whole(b.plant, 1) && whole(b.today, 0) && whole(b.feeds, 0) && whole(b.skin, 0) && whole(b.blanket, 0) && whole(b.outfit, 0) &&
      Array.isArray(b.album) && b.album.every(function (p) { return !!p && known(L.marks, p.mark) && known(L.ages, p.age) && whole(p.day, 1); });
  }
  function later(b) { return !!b && whole(b.format, FORMAT + 1); }
  // both copies spoiled: a new baby with what can still be read
  function rescue(id, b) {
    b = b || {}; var n = D.wrap(D.born({ id: id, who: known(L.babies, b.who) ? b.who : L.babies[0].id, skin: whole(b.skin, 0) ? b.skin : 0, blanket: whole(b.blanket, 0) ? b.blanket : 0, at: whole(b.made, 0) ? b.made : 0 }));
    if (typeof b.name === 'string') n = D.name(n, b.name); if (known(L.ages, b.age)) n.age = b.age; return n;
  }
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
          if (later(r.babies)) return { from: 'later', baby: null }; if (fit(r.babies)) return { from: 'now', baby: r.babies }; if (fit(r.nights)) return { from: 'night', baby: r.nights };
          return r.babies || r.nights ? { from: 'rescued', baby: rescue(id, Object.assign({}, r.nights, r.babies)) } : { from: 'none', baby: null };
        });
      }
      function numbered(b, old) { return Object.assign({}, b, { rev: Math.max(b.rev, old && whole(old.rev, 0) ? old.rev : 0) + 1, seen: Date.now() }); }
      function save(b) {
        return inside('readwrite', function (tx, out, guard) {
          var babies = tx.objectStore('babies'), q = babies.get(b.id); q.onsuccess = guard(function () {
            var old = q.result; if (later(old)) { out.ok = false; out.baby = null; return; } if (fit(old) && old.rev > b.rev) { out.ok = false; out.baby = old; return; }
            out.ok = true; out.baby = numbered(b, old); babies.put(out.baby); if (b.asleep) tx.objectStore('nights').put(out.baby);
          });
        }).then(function (out) { if (out.ok) { delete memory[b.id]; me.kept = true; } return out; }, function () { me.kept = false; memory[b.id] = numbered(b, memory[b.id]); return { ok: true, baby: memory[b.id] }; });
      }
      // the little that the first screen shows of each one, the last visited first
      function list() {
        return inside('readonly', function (tx, out) { var q = tx.objectStore('babies').getAll(); q.onsuccess = function () { out.all = q.result; }; }).catch(function () { return { all: [] }; }).then(function (r) {
          var all = {}; r.all.forEach(function (b) { all[b.id] = b; }); Object.keys(memory).forEach(function (id) { all[id] = memory[id]; });
          return Object.keys(all).map(function (id) { var b = all[id]; return { id: id, who: b.who, name: b.name, age: b.age, skin: b.skin, seen: b.seen, good: fit(b) }; }).sort(function (a, b) { return (b.seen || 0) - (a.seen || 0); });
        });
      }
      return me;
    });
  }
  window.BabyKeep = { open: open, fit: fit, NAME: NAME };
})();
