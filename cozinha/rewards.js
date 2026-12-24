/* Mão na Massa — orders of the family and rewards (spec docs/specs/mao-na-massa-premios.md). Pure: no screen, no storage.
   state = { v, wear: { apron, hat, car, home }, hearts: orders served, order: { who, rec } | null, last: recipe of the order before }.
   Nothing is bought and nothing is lost: a reward opens when the total of stars reaches its number. */
(function (root) {
  'use strict';
  var GROUPS = ['apron', 'hat', 'car', 'home'];
  function item(group, id, stars, color, pt, en, es) { return { group: group, id: id, stars: stars, color: color, name: [pt, en, es] }; }
  var ITEMS = [
    item('apron', 'apron-white', 0, '#ffffff', 'Avental branco', 'White apron', 'Delantal blanco'),
    item('apron', 'apron-pink', 2, '#ff8fb8', 'Avental rosa', 'Pink apron', 'Delantal rosa'),
    item('apron', 'apron-green', 8, '#4fc98a', 'Avental verde', 'Green apron', 'Delantal verde'),
    item('apron', 'apron-dots', 18, '#7fc4ff', 'Avental de bolinhas', 'Polka dot apron', 'Delantal de lunares'),
    item('apron', 'apron-gold', 32, '#ffc93c', 'Avental dourado', 'Golden apron', 'Delantal dorado'),
    item('hat', 'hat-chef', 0, '#ffffff', 'Chapéu de chef', 'Chef hat', 'Gorro de chef'),
    item('hat', 'hat-bow', 4, '#ff5e9c', 'Laço rosa', 'Pink bow', 'Lazo rosa'),
    item('hat', 'hat-cap', 12, '#3aa0e8', 'Boné azul', 'Blue cap', 'Gorra azul'),
    item('hat', 'hat-ears', 22, '#ff9fc4', 'Orelhas de gatinho', 'Cat ears', 'Orejas de gatito'),
    item('hat', 'hat-crown', 36, '#ffd23f', 'Coroa', 'Crown', 'Corona'),
    item('car', 'car-red', 0, '#e84a3c', 'Carro vermelho', 'Red car', 'Coche rojo'),
    item('car', 'car-blue', 6, '#3aa0e8', 'Carro azul', 'Blue car', 'Coche azul'),
    item('car', 'car-pink', 15, '#ff7fb4', 'Carro rosa', 'Pink car', 'Coche rosa'),
    item('car', 'car-purple', 28, '#8e6bff', 'Carro roxo', 'Purple car', 'Coche morado'),
    item('home', 'home-plain', 0, '#ff8242', 'Casa do cozinheiro', 'The cook\'s house', 'La casa del cocinero'),
    item('home', 'home-flags', 10, '#ffc93c', 'Bandeirinhas', 'Little flags', 'Banderines'),
    item('home', 'home-fountain', 25, '#4fc0ee', 'Fonte de água', 'Fountain', 'Fuente'),
    item('home', 'home-balloons', 40, '#ff5e9c', 'Balões', 'Balloons', 'Globos')
  ];
  var BY = {}; ITEMS.forEach(function (i) { BY[i.id] = i; });
  function fresh() { var w = {}; GROUPS.forEach(function (g) { w[g] = ITEMS.filter(function (i) { return i.group === g; })[0].id; }); return { v: 1, wear: w, hearts: 0, order: null, last: null }; }
  function whole(v, max) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0; }
  // the total of stars: the best of each recipe in each level, plus one for each order served
  function total(progress, state) {
    var n = whole(state && state.hearts, 9999), r = (progress && progress.r) || {};
    Object.keys(r).forEach(function (rec) { ['facil', 'medio', 'dificil'].forEach(function (k) { n += whole(r[rec] && r[rec][k], 3); }); }); return n;
  }
  // stars: a number, or a function of the state (the stars of the orders are inside the text being read)
  function read(text, stars) {
    var s = fresh(), o; try { o = JSON.parse(text); } catch (e) { return s; }
    if (!o || o.v !== 1) return s;
    s.hearts = whole(o.hearts, 9999); if (o.order && typeof o.order.who === 'string' && typeof o.order.rec === 'string') s.order = { who: o.order.who, rec: o.order.rec }; if (typeof o.last === 'string') s.last = o.last;
    var n = typeof stars === 'function' ? stars(s) : stars; GROUPS.forEach(function (g) { var i = o.wear && BY[o.wear[g]]; if (i && i.group === g && i.stars <= n) s.wear[g] = i.id; }); return s;
  }
  function wear(state, id, stars) { var i = BY[id]; if (!i || i.stars > stars) return false; state.wear[i.group] = id; return true; }
  function opened(before, now) { return ITEMS.filter(function (i) { return i.stars > before && i.stars <= now; }); }
  function next(stars) { return ITEMS.filter(function (i) { return i.stars > stars; }).sort(function (a, b) { return a.stars - b.stars; })[0] || null; }

  // who can ask, with the words before the name in each language
  var WHO = { mamae: ['A mamãe', 'Mom', 'Mamá'], papai: ['O papai', 'Dad', 'Papá'], 'vovo-a': ['A vovó', 'Grandma', 'La abuela'], 'vovo-o': ['O vovô', 'Grandpa', 'El abuelo'], irmao: ['O irmão', 'Your brother', 'Tu hermano'], irma: ['A irmã', 'Your sister', 'Tu hermana'] };
  var PEOPLE = Object.keys(WHO);
  // the order of now: stays until it is served
  function order(state, progress, D) {
    var o = state.order; if (o && D.receita[o.rec] && WHO[o.who]) return o;
    var done = (progress && progress.r) || {}, ids = D.RECEITAS.map(function (r) { return r.id; }), other = ids.filter(function (id) { return id !== state.last; }), fresh = other.filter(function (id) { return !done[id]; }), list = fresh.length ? fresh : other;
    // jelly first: then it walks through the list in steps, so it looks shuffled but is the same on every visit
    var rec = !state.hearts && list.indexOf('gelatina') >= 0 ? 'gelatina' : list[(state.hearts * 7 + 3) % list.length];
    return state.order = { who: PEOPLE[(state.hearts * 5 + 2) % PEOPLE.length], rec: rec };
  }
  function serve(state, meal) {
    var o = state.order; if (!o || !meal || o.rec !== meal.rec || meal.family.indexOf(o.who) < 0) return false;
    state.hearts++; state.last = o.rec; state.order = null; return true;
  }
  function sentence(o, D, lang) {
    var k = { pt: 0, en: 1, es: 2 }[lang] || 0, name = D.receita[o.rec][lang] || D.receita[o.rec].pt; if (!/^[A-Z]{2}/.test(name)) name = name.charAt(0).toLowerCase() + name.slice(1); name = name.replace(/ \(.*\)$/, '');
    return [WHO[o.who][0] + ' quer ' + name + '!', WHO[o.who][1] + ' wants ' + name + '!', '¡' + WHO[o.who][2] + ' quiere ' + name + '!'][k];
  }
  var Rewards = { GROUPS: GROUPS, ITEMS: ITEMS, item: function (id) { return BY[id]; }, fresh: fresh, total: total, read: read, wear: wear, opened: opened, next: next, order: order, serve: serve, sentence: sentence };
  if (typeof module !== 'undefined' && module.exports) module.exports = Rewards; else root.CozinhaRewards = Rewards;
})(typeof self !== 'undefined' ? self : this);
