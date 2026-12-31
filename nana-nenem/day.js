/* Baby care: the rules of the day (docs/specs/bebe-fatia-1.md, RN-1 to RN-9). No screen, no clock, no draw of its own: every
   rule takes the baby and gives back another one; `draw` is a function that gives a number from 0 to 1. What each care does is
   written in lists.js; no care is named here. */
(function (root) {
  'use strict';
  var L = root.BabyLists || require('./lists.js').BabyLists, DAY = L.day;
  function line(list, id) { return list.filter(function (x) { return x.id === id; })[0] || null; }
  function change(b, news) { return Object.assign({}, b, news); }
  function photo(b, mark) {
    if (!mark || b.album.some(function (p) { return p.mark === mark; })) return b.album;
    return b.album.concat([{ mark: mark, age: b.age, day: b.day, outfit: b.outfit, skin: b.skin }]);
  }
  function cares(b, has) { return L.cares.filter(function (c) { return !c.off && c[has] && c.ages.indexOf(b.age) >= 0; }); }
  function used(b, id) { var c = line(L.cares, id); return !!c && !c.off && c.ages.indexOf(b.age) >= 0; }
  function owed(id) { return L.cares.some(function (c) { return c.then === id; }); }        // what follows another care, as the burp follows the milk
  function bed(b) { return cares(b, 'night')[0].id; }

  // o: id, who, skin, blanket, at (when he was made; only kept, no rule reads it)
  function born(o) {
    return { format: L.format, rev: 0, id: o.id, who: o.who, skin: o.skin || 0, blanket: o.blanket || 0, name: null, age: L.ages[0].id, outfit: 0,
      home: false, asleep: false, day: 1, nights: 0, aged: 0, plant: 1, today: 0, feeds: 0, want: null, before: null, dusk: false, album: [], made: o.at || 0, seen: o.at || 0 };
  }
  function wrap(b) { return b.home ? b : change(b, { home: true, want: DAY.first, album: photo(b, DAY.arrival) }); }
  function name(b, text) { return change(b, { name: Array.from(String(text || '').trim()).slice(0, DAY.name).join('') || null }); }

  function next(b, did, draw) {
    if (b.today >= DAY.asks) return bed(b);
    if (did.then && used(b, did.then)) return did.then;
    var last = b.today === DAY.asks - 1, wet = b.feeds >= DAY.feeds;
    var may = cares(b, 'asked').filter(function (c) { return c.id !== did.id && !(c.then && last) && !(c.fills && wet); });
    return may[Math.min(may.length - 1, Math.floor(draw() * may.length))].id;
  }
  function accepts(b, id) {
    var c = line(L.cares, id); if (!c || !b.home || b.asleep) return false;
    return b.want === id || used(b, id) && !(c.fills || c.night);
  }
  function finish(b, id, draw) {
    if (!accepts(b, id)) return b;
    var c = line(L.cares, id), asked = b.want === id;
    if (c.night) return change(b, { asleep: true, want: null, before: null, dusk: false, day: b.day + 1, nights: b.nights + 1, aged: b.aged + 1, plant: b.plant + 1, today: 0, album: photo(b, c.mark) });
    var n = change(b, { feeds: c.clears ? 0 : b.feeds + (c.fills ? 1 : 0), today: b.today + (asked ? 1 : 0), album: photo(b, c.mark) });
    if (asked) n.want = next(n, c, draw);
    if (asked && b.dusk) { n.dusk = false; n.before = n.want === bed(n) ? null : n.want; n.want = bed(n); }
    return n;
  }

  // the sun pulled to the moon, and back
  function sunset(b) {
    if (!b.home || b.asleep || b.want === bed(b)) return b;
    return owed(b.want) ? change(b, { dusk: true }) : change(b, { before: b.want, want: bed(b) });
  }
  function sunrise(b) { return b.dusk ? change(b, { dusk: false }) : b.before ? change(b, { want: b.before, before: null }) : b; }
  function wake(b) { return b.asleep ? change(b, { asleep: false, want: b.feeds >= DAY.feeds ? cares(b, 'clears')[0].id : DAY.first }) : b; }

  // growing up (docs/specs/bebe-fatia-5.md, RN-76 to RN-83): `aged` = nights slept at his age. The age after his, or none; whether the
  // candle is due; and him one age older, with its photo. Never by itself: only who calls `grow` makes him grow, one age at a time.
  function older(b) { var a = line(L.ages, b.age), n = a && L.ages.filter(function (x) { return x.order === a.order + 1; })[0]; return n ? n.id : null; }
  function ripe(b) { var a = line(L.ages, b.age); return !!a && !!older(b) && a.nights > 0 && b.aged >= a.nights; }
  function grow(b) { if (!ripe(b)) return b; var n = change(b, { age: older(b), aged: 0 }); n.album = photo(n, DAY.grew); return n; }

  // one care being done: which step, how much of it, and whether a tap is doing it
  function begin(id) { return { care: id, step: 0, at: 0, alone: false, done: false }; }
  function tap(r) { return change(r, { alone: true }); }
  function tick(r, seconds, holding) {
    if (r.done || !(holding || r.alone || r.at >= DAY.done)) return r;
    var steps = line(L.cares, r.care).steps, at = r.at + seconds / steps[r.step].seconds;
    if (at < 1 - 1e-9) return change(r, { at: at });
    return r.step + 1 < steps.length ? change(r, { step: r.step + 1, at: 0, alone: false }) : change(r, { at: 1, alone: false, done: true });
  }
  function help(waited, mistakes) { return L.help.filter(function (h) { return waited >= h.after || mistakes >= h.mistakes; }).pop().id; }

  root.BabyDay = { born: born, wrap: wrap, name: name, accepts: accepts, finish: finish, sunset: sunset, sunrise: sunrise, wake: wake, begin: begin, tap: tap, tick: tick, help: help, line: line, older: older, ripe: ripe, grow: grow };
})(typeof window !== 'undefined' ? window : module.exports);
