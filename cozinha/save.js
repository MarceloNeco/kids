/* Mão na Massa — saving a game to continue later (spec docs/specs/mao-na-massa-conforto.md, R8 to R11). Pure: no screen, no storage.
   pack(game, now, screen) → text · unpack(text, D, L, now) → { game, screen } or null when the data is broken or too old.
   The elapsed time is kept instead of the start time, so the sun of the hard level stops while the game is closed. */
(function (root) {
  'use strict';
  var VERSION = 1;
  function pack(game, now, screen) {
    var cz = game.cz, inside = {};
    if (cz) Object.keys(cz.dentro || {}).forEach(function (u) { inside[u] = { list: cz.dentro[u].slice(), mixed: cz.dentro[u].mexido || 0 }; });
    return JSON.stringify({ v: VERSION, rec: game.rec.id, level: game.nivel, family: game.familia, basket: game.cesta, coins: game.moedas, favors: game.favores, errors: game.erros,
      spent: now - game.inicio, surprise: !!game.imprevistoFeito, pos: game.pos, street: game.rua, stars: game.estrelinhas, screen: screen === 'cozinha' && cz ? 'cozinha' : 'mapa',
      kitchen: cz ? { done: cz.feitos, tools: cz.utens, cards: cz.fichas, station: cz.estacao || null, inside: inside } : null });
  }
  function count(v) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function unpack(text, D, L, now) {
    var s; try { s = JSON.parse(text); } catch (e) { return null; }
    if (!s || s.v !== VERSION || !D.receita[s.rec] || !D.nivel[s.level] || !Array.isArray(s.family) || !s.basket || typeof s.basket !== 'object') return null;
    var rec = D.receita[s.rec], cfg = D.nivel[s.level], known = function (list, map) { return (Array.isArray(list) ? list : []).filter(function (id, i, l) { return map[id] && l.indexOf(id) === i; }); };
    var family = ['eu'].concat(known(s.family, D.pessoa).filter(function (x) { return x !== 'eu'; })).slice(0, L.maxPessoas(cfg)), factor = L.fatorDe(family.length), steps = L.passosDoNivel(rec, cfg), basket = {}, byId = {};
    Object.keys(s.basket).forEach(function (id) { var n = count(s.basket[id]); if (n && D.ingrediente[id]) basket[id] = n; });
    steps.forEach(function (p) { byId[p.id] = p; });
    var k = s.kitchen, cz = null;
    if (k && typeof k === 'object') {
      var inside = {}; Object.keys(k.inside || {}).forEach(function (u) { var o = k.inside[u]; if (!D.utensilio[u] || !o) return; var l = known(o.list, D.ingrediente); if (o.mixed) l.mexido = Math.min(l.length, count(o.mixed)); inside[u] = l; });
      var tools = known(k.tools, D.utensilio), cards = known(k.cards, byId);
      steps.forEach(function (p) { if (tools.indexOf(p.u) < 0) tools.push(p.u); if (cards.indexOf(p.id) < 0) cards.push(p.id); });
      cz = { feitos: known(k.done, byId), atual: null, fase: 'feito', errosPasso: 0, dicaTempo: false, dentro: inside, utens: tools, fichas: cards, estacao: typeof k.station === 'string' ? k.station : undefined };
    }
    var street = []; for (var i = 0; i < 6; i++) street.push(!!(s.street && s.street[i]));
    return { screen: cz && s.screen === 'cozinha' ? 'cozinha' : 'mapa', game: { rec: rec, nivel: s.level, cfg: cfg, familia: family, fator: factor, precisa: L.ingredientesDoNivel(rec, cfg, factor), passos: steps, cesta: basket,
      moedas: count(s.coins), favores: count(s.favors), pendente: null, erros: count(s.errors), inicio: now - count(s.spent), imprevistoFeito: !!s.surprise, cz: cz, pos: D.lugar[s.pos] ? s.pos : 'casa', rua: street, estrelinhas: count(s.stars) } };
  }
  var Save = { pack: pack, unpack: unpack };
  if (typeof module !== 'undefined' && module.exports) module.exports = Save; else root.CozinhaSave = Save;
})(typeof self !== 'undefined' ? self : this);
