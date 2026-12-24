/* Vruuum! 2.0: the garage on the page: in the step of the vehicle, buttons for the colour, the wheels, the sticker and the spoiler, and one row with
   the choices of the open one. Rules and drawings: garage.js; spec: docs/specs/vruuum-fantasma-garagem.md. It makes its place before ../vruuum/app.js
   wakes up; app.js calls VruuumGaragem.show(car, changed) every time the menu is drawn. */
(function () {
  'use strict';
  var G = window.VruuumGaragem, d = document, colours = d.getElementById('cores'), line = colours.parentNode, open = 'cor', car = null, changed = null;
  function button(cls, name, fn) { var b = d.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', name[0]); b.setAttribute('data-aria', name.join('|')); b.addEventListener('click', fn); return b; }
  function group(id, cls, name) { var g = d.createElement('div'); g.id = id; g.className = cls; g.setAttribute('role', 'group'); g.setAttribute('aria-label', name[0]); g.setAttribute('data-aria', name.join('|')); return g; }
  var tabs = group('pecas', 'pecas', ['Montar o carro', 'Build the car', 'Montar el coche']), row = group('opcoesPeca', 'cores opcoes-peca', ['Opções', 'Choices', 'Opciones']);
  [{ id: 'cor', pic: '🎨', name: ['Cor', 'Color', 'Color'] }].concat(G.PARTS).forEach(function (p) {
    var b = button('peca', p.name, function () { open = p.id; changed(); }); b.setAttribute('data-peca', p.id);
    var pic = d.createElement('span'), txt = d.createElement('small'); pic.textContent = p.pic; pic.setAttribute('aria-hidden', 'true'); txt.setAttribute('data-t', p.name.join('|')); b.appendChild(pic); b.appendChild(txt); tabs.appendChild(b);
  });
  line.classList.add('com-pecas'); line.insertBefore(tabs, colours); row.appendChild(colours); line.appendChild(row);
  G.PARTS.forEach(function (p) {
    var g = d.createElement('div'); g.className = 'cores'; g.setAttribute('data-de', p.id);
    p.list.forEach(function (o) {
      var b = button('cor peca-op', o.name, function () { if (o.id) car.kit[p.id] = o.id; else delete car.kit[p.id]; changed(); }), c = d.createElement('canvas'); b.setAttribute('data-opcao', o.id); c.width = c.height = 88; G.icon(c.getContext('2d'), 88, p.id, o.id); b.appendChild(c); g.appendChild(b);
    }); row.appendChild(g);
  });
  G.show = function (of, fn) {
    car = of; changed = fn; car.kit = G.clean(car.kit); var can = G.fits(car.veic); if (can.indexOf(open) < 0) open = 'cor';
    tabs.hidden = !can.length; colours.hidden = open !== 'cor';
    Array.prototype.forEach.call(tabs.children, function (b) { var id = b.getAttribute('data-peca'); b.hidden = id !== 'cor' && can.indexOf(id) < 0; b.setAttribute('aria-pressed', String(id === open)); });
    Array.prototype.forEach.call(row.querySelectorAll('[data-de]'), function (g) { var id = g.getAttribute('data-de'); g.hidden = id !== open; Array.prototype.forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String((car.kit[id] || '') === b.getAttribute('data-opcao'))); }); });
  };
})();
