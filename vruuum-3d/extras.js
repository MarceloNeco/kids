/* Vruuum! 2.0: reasons to come back (docs/specs/vruuum-jogabilidade.md, RN-12 to RN-14): the cup of 3 races, the sticker album and the
   mission of the race. Only rules here, without a screen, so they run in Node too; ../vruuum/app.js calls them when this file is on the page. */
(function (root) {
  'use strict';
  var POINTS = [10, 8, 6, 5, 4, 3], RACES = 3;
  // stickers: id, picture, name and how to win it (PT, EN, ES)
  var WORLDS = [['praia', '🏖️'], ['floresta', '🌲'], ['doces', '🍭'], ['neve', '⛄'], ['neon', '🌃'], ['canion', '🏜️'], ['templo', '🗿'], ['lava', '🌋'], ['flutuante', '🎈'], ['lanche', '🍔'], ['blocos', '🧱']];
  var FEATS = [
    ['largada', '🚦', ['Largada turbo', 'Turbo start', 'Salida turbo'], ['aperte ⬆ no verde', 'press ⬆ on green', 'pulsa ⬆ en verde']],
    ['vento', '💨', ['Carona do vento', 'Slipstream', 'Rebufo'], ['siga um carro de perto', 'follow a car closely', 'sigue a un coche de cerca']],
    ['atalho', '✨', ['Atalho dourado', 'Golden shortcut', 'Atajo dorado'], ['entre na faixa dourada', 'take the golden strip', 'entra en la franja dorada']],
    ['looping', '🌀', ['De ponta-cabeça', 'Upside down', 'Boca abajo'], ['passe pelo looping', 'go through the loop', 'pasa por el looping']],
    ['derrapagem', '🔥', ['Derrapagem máxima', 'Max drift', 'Derrape máximo'], ['derrape até a faísca roxa', 'drift until the sparks turn purple', 'derrapa hasta la chispa morada']],
    ['barco', '⛵', ['Capitão do rio', 'River captain', 'Capitán del río'], ['passe pelo rio', 'cross the river', 'cruza el río']],
    ['estrelas', '🌟', ['Chuva de estrelas', 'Star shower', 'Lluvia de estrellas'], ['pegue 40 estrelas numa corrida', 'catch 40 stars in one race', 'coge 40 estrellas en una carrera']],
    ['voador', '🐸', ['Pula-pula', 'Super jumper', 'Saltarín'], ['pule 12 vezes numa corrida', 'jump 12 times in one race', 'salta 12 veces en una carrera']],
    ['surpresa', '🎁', ['Caça-surpresas', 'Surprise hunter', 'Cazasorpresas'], ['abra 4 caixas numa corrida', 'open 4 boxes in one race', 'abre 4 cajas en una carrera']],
    ['cuidado', '🛡️', ['Sem um arranhão', 'Not a scratch', 'Sin un rasguño'], ['chegue sem bater', 'finish without crashing', 'llega sin chocar']],
    ['vitoria', '🥇', ['Primeiro lugar', 'First place', 'Primer puesto'], ['chegue na frente dos rivais', 'finish ahead of the rivals', 'llega antes que los rivales']],
    ['missao', '🎯', ['Missão cumprida', 'Mission done', 'Misión cumplida'], ['cumpra a missão da corrida', 'do the mission of the race', 'cumple la misión de la carrera']],
    ['copa', '🏆', ['Copa completa', 'Whole cup', 'Copa completa'], ['corra as 3 corridas da copa', 'race the 3 races of the cup', 'corre las 3 carreras de la copa']]
  ];
  var STICKERS = WORLDS.map(function (w) { return { id: w[0], pic: w[1], world: true }; }).concat(FEATS.map(function (f) { return { id: f[0], pic: f[1], name: f[2], how: f[3] }; }));
  // missions: what is counted, how many for each level, the request
  var MISSIONS = [
    { id: 'estrelas', on: 'estrela', n: { crianca: 15, normal: 20, turbo: 25 }, txt: ['pegue # estrelas', 'catch # stars', 'coge # estrellas'], pic: '⭐' },
    { id: 'pulos', on: 'pulo', n: { crianca: 5, normal: 7, turbo: 9 }, txt: ['pule # vezes', 'jump # times', 'salta # veces'], pic: '⬆️' },
    { id: 'caixas', on: 'caixa', n: { crianca: 3, normal: 3, turbo: 4 }, txt: ['abra # caixas surpresa', 'open # surprise boxes', 'abre # cajas sorpresa'], pic: '🎁' },
    { id: 'derrapa', on: 'miniturbo', n: { crianca: 2, normal: 3, turbo: 4 }, txt: ['faça # derrapagens com faísca', 'make # drifts with sparks', 'haz # derrapes con chispas'], pic: '🔥', ground: true },
    { id: 'atalhos', on: 'atalho', n: { crianca: 1, normal: 2, turbo: 2 }, txt: ['pegue # atalho(s) dourado(s)', 'take # golden shortcut(s)', 'entra en # atajo(s) dorado(s)'], pic: '✨', ground: true },
    { id: 'vento', on: 'vacuo', n: { crianca: 1, normal: 2, turbo: 3 }, txt: ['pegue carona do vento # vez(es)', 'ride the slipstream # time(s)', 'coge rebufo # vez/veces'], pic: '💨', rivals: true }
  ];
  function wording(m, n, k) { return m.txt[k].replace('#', n).replace(/(\S*)\(e?s\)/g, function (a, w) { return n > 1 ? a.replace(/[()]/g, '') : w; }).replace('vez/veces', n > 1 ? 'veces' : 'vez'); }
  // drawn for this race: never one it cannot give, and never the same twice in a row
  function mission(level, o) {
    var l = MISSIONS.filter(function (m) { return !(m.ground && o.fly) && !(m.rivals && !o.rivals) && m.id !== o.last; }), m = l[Math.floor((o.draw == null ? Math.random() : o.draw) * l.length)], n = m.n[level] || m.n.normal;
    return { id: m.id, on: m.on, n: n, have: 0, done: false, pic: m.pic, txt: [0, 1, 2].map(function (k) { return wording(m, n, k); }) };
  }
  // what happened in a race; follow it with event(), close it with end()
  function begin(level, o) { return { mission: mission(level, o), n: {}, won: [], o: o }; }
  function give(r, album, id) { if (album[id] || r.won.indexOf(id) >= 0) return null; r.won.push(id); return id; }
  // returns what to tell now: { sticker: id } or { mission: true }
  function event(r, album, ev) {
    var out = [], add = function (id) { if (give(r, album, id)) out.push({ sticker: id }); }, c = r.n[ev.tipo] = (r.n[ev.tipo] || 0) + 1, m = r.mission;
    if (ev.tipo === 'largadaTurbo') add('largada'); else if (ev.tipo === 'vacuo') add('vento'); else if (ev.tipo === 'atalho') add('atalho'); else if (ev.tipo === 'loopFeito') add('looping'); else if (ev.tipo === 'agua') add('barco');
    else if (ev.tipo === 'miniturbo' && ev.nivel === 3) add('derrapagem'); else if (ev.tipo === 'estrela' && c >= 40) add('estrelas'); else if (ev.tipo === 'pulo' && c >= 12) add('voador'); else if (ev.tipo === 'caixa' && c >= 4) add('surpresa');
    if (ev.tipo === m.on && !m.done && ++m.have >= m.n) { m.done = true; out.unshift({ mission: true }); add('missao'); }
    return out;
  }
  // the end: worlds seen, place, crashes. o: { worlds, place, rivals, crashes, cup: the cup ended }
  function end(r, album, o) {
    o.worlds.forEach(function (w) { give(r, album, w); }); if (!o.crashes) give(r, album, 'cuidado'); if (o.rivals && o.place === 1) give(r, album, 'vitoria'); if (o.cup) give(r, album, 'copa');
    var next = {}; Object.keys(album).forEach(function (k) { next[k] = album[k]; }); r.won.forEach(function (k) { next[k] = 1; }); return next;
  }
  function clean(album) { var o = {}; STICKERS.forEach(function (s) { if (album && album[s.id]) o[s.id] = 1; }); return o; }
  // the cup: who runs is a list of keys in the order of arrival
  function cup(rivals) { return { race: 0, rivals: rivals, points: {}, over: false }; }
  function score(c, order) { order.forEach(function (k, i) { c.points[k] = (c.points[k] || 0) + (POINTS[i] || 2); }); c.race++; c.over = c.race >= RACES; c.last = order; return table(c); }
  function table(c) { return Object.keys(c.points).sort(function (a, b) { return c.points[b] - c.points[a] || c.last.indexOf(a) - c.last.indexOf(b); }).map(function (k) { return { key: k, points: c.points[k] }; }); }

  var X = { RACES: RACES, POINTS: POINTS, STICKERS: STICKERS, MISSIONS: MISSIONS, begin: begin, event: event, end: end, clean: clean, mission: mission, cup: cup, score: score, table: table };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.VruuumExtras = X;
})(this);
