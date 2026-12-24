/* Vruuum! 2.0: the replay of the best moment, shown in the frame of the podium. Spec: docs/specs/vruuum-rastros-replay.md.
   During the race the last seconds stay in memory, as numbers; the best moment keeps its own piece. Afterwards frame() makes a race state
   out of it, standing on the real one without changing it, and the usual drawing paints it with the camera going round the car. */
(function (root) {
  'use strict';
  var STEP = 0.05, KEEP = 6, BEFORE = 2.3, AFTER = 1.7, SLOW = [0.35, 0.45], WAIT = 4.5;   // SLOW: half speed from a little before the moment to a little after
  // how much a moment is worth; a crash is never here
  function worth(v) { switch (v.tipo) { case 'miniturbo': return v.nivel >= 3 ? 9 : v.nivel === 2 ? 6 : 2; case 'lugar': return v.subiu ? v.lugar === 1 ? 8 : 7 : 0; case 'raioPegou': return 6; case 'atalho': return 5; case 'loopFeito': return 4; case 'largadaTurbo': return 3; case 'chegou': return 1; default: return 0; } }
  var NAMES = { miniturbo: ['Que derrapagem!', 'What a drift!', '¡Qué derrape!'], lugar: ['Que ultrapassagem!', 'What an overtake!', '¡Qué adelantamiento!'], raioPegou: ['Que raio!', 'What a zap!', '¡Qué rayo!'], atalho: ['Atalho dourado!', 'Golden shortcut!', '¡Atajo dorado!'], loopFeito: ['Looping!', 'Loop!', '¡Looping!'], largadaTurbo: ['Largada turbo!', 'Turbo start!', '¡Salida turbo!'], chegou: ['A chegada!', 'The finish!', '¡La llegada!'] };

  // ---------- recording ----------
  function begin() { return { last: [], mark: null, clip: null }; }
  function bare(o) { var r = {}, k, v; for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) { v = o[k]; if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') r[k] = v; } return r; }
  function shot(e, looks) { return { t: e.t, j: e.jogadores.map(bare), r: e.rivais.map(bare), c: e.carros.map(function (c) { return [c.z, c.x]; }), f: e.fantasma ? bare(e.fantasma) : null, v: (looks || []).map(bare) }; }
  function watch(rec, e, looks) {   // after every step of the race
    if (e.fase === 'contagem' || rec.over) return; var L = rec.last, n = L.length;
    if (!n || e.t - L[n - 1].t >= STEP - 1e-6) { L.push(shot(e, looks)); while (L.length > KEEP / STEP) L.shift(); }
    e.eventos.forEach(function (v) { var w = v.j != null && e.jogadores[v.j] ? worth(v) : 0; if (w && (!rec.mark || w >= rec.mark.worth)) rec.mark = { what: v.tipo, worth: w, at: e.t, j: v.j }; });
    if (rec.mark && !rec.mark.cut && e.t >= rec.mark.at + AFTER) cut(rec); if (e.fase === 'fim') rec.over = true;
  }
  function cut(rec) { var m = rec.mark; m.cut = true; rec.clip = { what: m.what, at: m.at, j: m.j, shots: rec.last.filter(function (s) { return s.t >= m.at - BEFORE; }) }; }
  function best(rec) { if (rec.mark && !rec.mark.cut) cut(rec); return rec.clip && rec.clip.shots.length > 20 ? rec.clip : null; }

  // ---------- playing ----------
  function slow(clip) { var S = clip.shots, t0 = S[0].t, d = S[S.length - 1].t - t0, a = clip.at - t0, s0 = Math.max(0, a - SLOW[0]), s1 = Math.min(d, a + SLOW[1]); return { t0: t0, d: d, s0: s0, s1: Math.max(s0, s1) }; }
  function long(clip) { var q = slow(clip); return q.d + q.s1 - q.s0; }
  function stand(o, a, b, f) {   // the real one below, the numbers of that moment on top
    var r = Object.assign(Object.create(o), a); if (b && Math.abs(b.z - a.z) < 4000) ['z', 'x', 'pulo', 'jump', 'sky'].forEach(function (k) { if (typeof a[k] === 'number' && typeof b[k] === 'number') r[k] = a[k] + (b[k] - a[k]) * f; }); return r;
  }
  function frame(clip, e, time) {   // time: seconds since the replay began
    var q = slow(clip), S = clip.shots, w = q.s1 - q.s0, t = time < q.s0 ? time : time < q.s0 + w * 2 ? q.s0 + (time - q.s0) / 2 : time - w, k = 0; t = q.t0 + Math.min(q.d, Math.max(0, t)); while (k < S.length - 2 && S[k + 1].t <= t) k++;
    var a = S[k], b = S[k + 1] || a, f = b.t > a.t ? Math.min(1, (t - a.t) / (b.t - a.t)) : 0, r = Object.create(e), p = Math.min(1, time / long(clip)), s = p * p * (3 - 2 * p);
    r.t = t; r.fase = 'corrida'; r.eventos = []; r.tiros = []; r.missao = null; r.aviso = null; r.fantasma = e.fantasma && a.f ? stand(e.fantasma, a.f, b.f, f) : null;
    r.jogadores = a.j.map(function (o, i) { return stand(e.jogadores[i], o, b.j[i], f); }); r.rivais = a.r.map(function (o, i) { return stand(e.rivais[i], o, b.r[i], f); });
    r.carros = e.carros.map(function (c, i) { var u = a.c[i], v = b.c[i]; return u && v ? stand(c, { z: u[0], x: u[1] }, { z: v[0], x: v[1] }, f) : c; });
    r.looks = a.v; r.view = { th: -0.55 + s * 3.1, zoom: 0.25 + 0.55 * Math.sin(Math.PI * p) }; return r;   // from behind, round the side, to the face of the driver
  }

  // ---------- on the page ----------
  var show = null;
  var api = { begin: begin, watch: watch, best: best, frame: frame, long: long, NAMES: NAMES, rec: null };
  api.open = function (e, wait) { var clip = api.rec && best(api.rec); show = clip ? { clip: clip, e: e, start: null, left: wait ? WAIT : null, born: null } : null; if (show && root.VruuumMundo3D && root.VruuumMundo3D.on) e.pista.mundos.forEach(function (w) { root.VruuumMundo3D.load(w).catch(function () {}); }); return !!clip; };   // wait: it plays once by itself
  api.play = function () { if (show) { show.start = -1; show.left = null; } };
  api.stop = function () { show = null; };
  api.playing = function () { return !!show && show.start != null; };
  api.tick = function (now) {   // the state to paint now, or null: the podium's turn
    if (!show) return null; if (show.born == null) show.born = now; if (show.left != null && now - show.born >= show.left) api.play(); if (show.start == null) return null; if (show.start < 0) show.start = now;
    var t = now - show.start; if (t >= long(show.clip)) { show.start = null; return null; } var f = frame(show.clip, show.e, t); f.who = show.clip.j; f.what = NAMES[show.clip.what]; f.part = t / long(show.clip); return f;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VruuumReplay = api;
})(this);
