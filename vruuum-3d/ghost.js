/* Vruuum! 2.0: the ghost, a see-through car that repeats your best race. Spec: docs/specs/vruuum-fantasma-garagem.md.
   One ghost per level, only on the device, with no name and no photo. It lives in e.fantasma, apart from the rivals, so no rule of
   ../vruuum/motor.js ever sees it. way: [z, x × 100, height] at every STEP seconds; height: jump in units, or -1 when up in the sky (the witch). */
(function (root) {
  'use strict';
  var STEP = 0.125, KEY = 'vruuum.fantasma', LONGEST = 600, JUMP = 1400, LEVELS = ['crianca', 'normal', 'turbo'];
  var G = typeof require === 'function' ? require('./garage.js') : root.VruuumGaragem;

  // ---------- recording ----------
  function begin() { return { way: [], t: 0, last: null, end: null }; }
  function high(j) { return j.mod && j.mod.bruxa && j.voando ? -1 : j.pulo > 0 && !(j.mod && j.mod.bruxa) ? Math.round(Math.sin(Math.PI * (1 - j.pulo / (j.puloMax || 1.1))) * JUMP * (j.puloMax || 1.1) / 1.1) : 0; }
  function track(rec, e) {   // after every step of the race
    if (rec.end != null || e.fase === 'contagem') return; var j = e.jogadores[0], now = { t: e.t, z: j.z, x: j.x }, was = rec.last || { t: 0, z: j.z, x: j.x };
    while (rec.t <= e.t) { var f = now.t > was.t ? Math.min(1, Math.max(0, (rec.t - was.t) / (now.t - was.t))) : 1; rec.way.push(Math.round(was.z + (now.z - was.z) * f), Math.round((was.x + (now.x - was.x) * f) * 100), high(j)); rec.t += STEP; }
    rec.last = now; if (j.chegou) { rec.end = Math.round(j.tempo * 100) / 100; rec.way.push(Math.round(j.z), Math.round(j.x * 100), 0); }
  }
  // the track seen as a number: another version of the game may build another one from the same seed
  function print(track) { var n = track.segs.length, h = n; for (var k = 0; k < n; k += 7) h = (h * 31 + Math.round(track.segs[k].curva * 100) + track.segs[k].mundo) | 0; return (h * 31 + Math.round(track.zChegada)) | 0; }
  function pack(rec, e, info) {
    if (rec.end == null || rec.end > LONGEST) return null;
    return { level: info.level, seed: info.seed, worlds: (info.worlds || []).slice(0, 4), print: print(e.pista), veic: info.veic, cor: info.cor, corpo: info.corpo, kit: G.clean(info.kit), time: rec.end, way: rec.way };
  }
  // what is stored, checked: a ghost for this level and these worlds, or null
  function clean(g, level, worlds) {
    if (!g || typeof g !== 'object' || g.level !== level || LEVELS.indexOf(level) < 0 || !Array.isArray(g.worlds) || g.worlds.join() !== (worlds || []).join()) return null;
    if (typeof g.seed !== 'number' || g.seed % 1 || typeof g.print !== 'number' || typeof g.time !== 'number' || !(g.time > 0 && g.time <= LONGEST) || !/^#[0-9a-f]{6}$/i.test(g.cor) || typeof g.veic !== 'string' || !/^[a-z0-9]{1,20}$/i.test(g.veic)) return null;
    if (!Array.isArray(g.way) || g.way.length < 6 || g.way.length % 3 || g.way.length > (LONGEST / STEP + 3) * 3 || g.way.some(function (n) { return typeof n !== 'number' || !(Math.abs(n) < 1e8); })) return null;
    return { level: level, seed: g.seed, worlds: g.worlds.slice(), print: g.print, veic: g.veic, cor: g.cor, corpo: g.corpo === 'menino' ? 'menino' : 'menina', kit: G.clean(g.kit), time: g.time, way: g.way };
  }

  // ---------- running ----------
  function at(g, t) {   // where it was at the moment t: { z, x, sky (0 to 1), jump }
    var w = g.way, n = w.length / 3, k = Math.min(n - 2, Math.max(0, Math.floor(t / STEP))), a = k * 3, long = k === n - 2 ? Math.max(0.01, g.time - k * STEP) : STEP, f = Math.min(1, Math.max(0, (t - k * STEP) / long)), m = function (p, q) { return p + (q - p) * f; };
    return { z: m(w[a], w[a + 3]), x: m(w[a + 1], w[a + 4]) / 100, sky: m(w[a + 2] < 0 ? 1 : 0, w[a + 5] < 0 ? 1 : 0), jump: m(Math.max(0, w[a + 2]), Math.max(0, w[a + 5])) };
  }
  function when(g, z) {   // the moment it passed by this place
    var w = g.way, lo = 0, hi = w.length / 3 - 1; if (z >= w[hi * 3]) return g.time; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (w[m * 3] <= z) lo = m; else hi = m; }
    var a = w[lo * 3], b = w[hi * 3], last = hi === w.length / 3 - 1, t0 = lo * STEP, t1 = last ? g.time : hi * STEP; return b > a ? t0 + (t1 - t0) * Math.max(0, (z - a) / (b - a)) : t0;
  }
  // how much of it shows: nothing on top of my car, half a car see-through from a car and a half on
  function show(f, me) { return 0.55 * Math.min(1, Math.max(0, Math.max((Math.abs(f.z - me.z) - 350) / 700, (Math.abs(f.x - me.x) - 0.3) / 0.35))); }
  function join(e, g) { if (!g || print(e.pista) !== g.print) return false; e.fantasma = { ghost: g, veic: g.veic, cor: g.cor, corpo: g.corpo, kit: g.kit, z: g.way[0], x: g.way[1] / 100, sky: 0, jump: 0, alfa: 0, gap: 0 }; step(e); return true; }
  function step(e) {
    var f = e.fantasma, me = e.jogadores[0]; if (!f) return; var q = at(f.ghost, e.t); f.z = q.z; f.x = q.x; f.sky = q.sky; f.jump = q.jump;
    f.gap = me.chegou ? f.ghost.time - me.tempo : when(f.ghost, me.z) - e.t;   // seconds: above zero, I am ahead
    f.alfa = e.t > f.ghost.time + 1 ? 0 : show(f, me);
  }

  // ---------- on the device ----------
  function all() { try { var o = JSON.parse(root.localStorage.getItem(KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (x) { return {}; } }
  function keep(level, g) { var o = all(), r = {}; LEVELS.forEach(function (l) { if (l === level ? g : o[l]) r[l] = l === level ? g : o[l]; }); try { root.localStorage.setItem(KEY, JSON.stringify(r)); } catch (x) { /* no room: the race goes on without a ghost */ } }
  function load(level, worlds) { return clean(all()[level], level, worlds); }

  var api = { STEP: STEP, begin: begin, track: track, pack: pack, clean: clean, print: print, at: at, when: when, show: show, join: join, step: step, load: load, keep: keep, rec: null };
  api.watch = function (e) { if (api.rec) track(api.rec, e); step(e); };   // both, once per step of the race on the page
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VruuumFantasma = api;
})(this);
