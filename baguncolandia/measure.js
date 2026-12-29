/* Bagunçolândia — the guided measurement of the body reading (spec docs/specs/baguncolandia-medicao.md).
   No screen, no camera, no clock of its own: the phone feeds what it read and when; this counts and writes the report. */
(function (root) {
  'use strict';
  var STEPS = [{ id: 'still', s: 6, jumps: 0, crouches: 0 }, { id: 'jump', s: 12, jumps: 5, crouches: 0 }, { id: 'crouch', s: 15, jumps: 0, crouches: 5 }, { id: 'rest', s: 5, jumps: 0, crouches: 0 }];
  var LANG = { pt: 0, en: 1, es: 2 };
  var WORDS = {
    still: ['FIQUE PARADO', 'STAND STILL', 'QUÉDATE QUIETO'], jump: ['PULE 5 VEZES', 'JUMP 5 TIMES', 'SALTA 5 VECES'],
    crouch: ['AGACHE 5 VEZES', 'CROUCH 5 TIMES', 'AGÁCHATE 5 VECES'], rest: ['FIQUE PARADO', 'STAND STILL', 'QUÉDATE QUIETO'], done: ['PRONTO!', 'DONE!', '¡LISTO!']
  };
  var TXT = {
    title: ['medição da leitura do corpo', 'measurement of the body reading', 'medición de la lectura del cuerpo'],
    device: ['Aparelho', 'Device', 'Dispositivo'], screen: ['tela', 'screen', 'pantalla'], camera: ['câmera', 'camera', 'cámara'],
    child: ['criança', 'child', 'niño'], children: ['crianças', 'children', 'niños'],
    readings: ['Leituras', 'Readings', 'Lecturas'], rate: ['por segundo', 'a second', 'por segundo'], pause: ['maior pausa', 'longest pause', 'mayor pausa'], each: ['ms cada', 'ms each', 'ms cada una'],
    both: ['das leituras com as duas no mesmo quadro', 'of the readings with both on the same picture', 'de las lecturas con los dos en la misma imagen'],
    player: ['Jogador', 'Player', 'Jugador'], valid: ['vale', 'counts', 'vale'],
    none: ['sem corpo', 'no body', 'sin cuerpo'], cut: ['cortada', 'cut off', 'cortada'], far: ['longe', 'far', 'lejos'], odd: ['torta', 'crooked', 'torcida'],
    ready: ['leitura pronta em', 'reading ready in', 'lectura lista en'], never: ['a leitura não ficou pronta', 'the reading never got ready', 'la lectura no quedó lista'],
    jumps: ['pulos', 'jumps', 'saltos'], crouches: ['agachadas', 'crouches', 'agachadas'], right: ['certo', 'right', 'correcto'],
    still: ['parada', 'still', 'quieta'], jump: ['pular', 'jump', 'saltar'], crouch: ['agachar', 'crouch', 'agacharse'], rest: ['parada de novo', 'still again', 'quieta otra vez']
  };
  function pick(a, lang) { return a[LANG[lang] || 0]; }
  function word(id, lang) { return pick(WORDS[id] || WORDS.done, lang); }

  /* players: 1 or 2; t0: when the measurement starts (ms) */
  function create(players, t0) {
    var n = players === 2 ? 2 : 1, at = 0, began = t0, now = t0, first = -1, last = -1, count = 0, gap = 0, msSum = 0, bothCount = 0, P = [], i;
    function blank() { return { jumps: 0, crouches: 0 }; }
    for (i = 0; i < n; i++) P.push({ readings: 0, valid: 0, why: { none: 0, cut: 0, far: 0, odd: 0 }, readyAt: -1, steps: STEPS.map(blank), j: 0, c: 0 });
    function over() { return at >= STEPS.length; }
    function tick(t) {
      if (t > now) now = t;
      while (!over() && now - began >= STEPS[at].s * 1000) { began += STEPS[at].s * 1000; at++; }
    }
    function next() { if (!over()) { at++; began = now; } }
    /* ss: one entry per child as the reader gives it ({ o, w, r, j, c }); ms: what the reading cost; both: both children on this picture */
    function feed(ss, t, ms, both) {
      tick(t);
      gap = Math.max(gap, t - (first < 0 ? t0 : last));
      if (first < 0) first = t; last = t; count++; msSum += ms || 0; if (both) bothCount++;
      for (var p = 0; p < n; p++) {
        var s = ss[p] || {}, q = P[p], j = s.j ? 1 : 0, c = s.c ? 1 : 0;
        q.readings++;
        if (s.o) q.valid++; else if (q.why[s.w] !== undefined) q.why[s.w]++; else q.why.none++;
        if (s.r && q.readyAt < 0) q.readyAt = t - t0;
        if (!over() && s.r) { if (j && !q.j) q.steps[at].jumps++; if (c && !q.c) q.steps[at].crouches++; }
        q.j = j; q.c = c;
      }
    }
    function state() {
      var done = over();
      return {
        step: done ? 'done' : STEPS[at].id, index: at, left: done ? 0 : Math.max(0, Math.ceil(STEPS[at].s - (now - began) / 1000)),
        seen: P.map(function (q) { return done ? blank() : { jumps: q.steps[at].jumps, crouches: q.steps[at].crouches }; })
      };
    }
    function totals() {
      return {
        count: count, gap: Math.max(gap, now - (first < 0 ? t0 : last)),   // the longest time without a reading, the wait for the first and after the last included
        rate: count > 1 && last > first ? (count - 1) * 1000 / (last - first) : 0, ms: count ? Math.round(msSum / count) : 0, both: count ? Math.round(bothCount * 100 / count) : 0,
        players: P.map(function (q) { return { readings: q.readings, valid: q.valid, why: { none: q.why.none, cut: q.why.cut, far: q.why.far, odd: q.why.odd }, readyAt: q.readyAt, steps: q.steps.map(function (s) { return { jumps: s.jumps, crouches: s.crouches }; }) }; })
      };
    }
    /* info: { version, device, screen, camera }: nothing else goes into the report (no name, no room code) */
    function report(info, lang) {
      var L = function (k) { return pick(TXT[k], lang); }, tot = totals();
      var num = function (v) { var s = v.toFixed(1); return lang === 'en' ? s : s.replace('.', ','); };
      var pct = function (a, b) { return (b ? Math.round(a * 100 / b) : 0) + ' %'; };
      var lines = ['Bagunçolândia ' + info.version + ' · ' + L('title'),
        L('device') + ': ' + info.device + ' · ' + L('screen') + ' ' + info.screen + ' · ' + L('camera') + ' ' + info.camera + ' · ' + n + ' ' + L(n === 2 ? 'children' : 'child'),
        L('readings') + ': ' + count + ' · ' + (count ? num(tot.rate) : '0') + ' ' + L('rate') + ' · ' + L('pause') + ' ' + num(tot.gap / 1000) + ' s · ' + tot.ms + ' ' + L('each') + (n === 2 ? ' · ' + tot.both + ' % ' + L('both') : '')];
      tot.players.forEach(function (q, p) {
        lines.push(L('player') + ' ' + (p + 1) + ': ' + L('valid') + ' ' + pct(q.valid, q.readings) + ' · ' + ['none', 'cut', 'far', 'odd'].map(function (w) { return L(w) + ' ' + pct(q.why[w], q.readings); }).join(' · ') +
          ' · ' + (q.readyAt < 0 ? L('never') : L('ready') + ' ' + num(q.readyAt / 1000) + ' s'));
        STEPS.forEach(function (st, k) {
          var want = st.jumps ? st.jumps + ' ' + L('jumps') : st.crouches ? st.crouches + ' ' + L('crouches') : '0';
          lines.push('  ' + L(st.id) + ': ' + q.steps[k].jumps + ' ' + L('jumps') + ', ' + q.steps[k].crouches + ' ' + L('crouches') + ' (' + L('right') + ': ' + want + ')');
        });
      });
      return lines.join('\n');
    }
    return { feed: feed, tick: tick, next: next, state: state, totals: totals, report: report };
  }

  var api = { STEPS: STEPS, create: create, word: word };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Measure = api;
})(typeof self !== 'undefined' ? self : this);
