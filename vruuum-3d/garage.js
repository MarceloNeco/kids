/* Vruuum! 2.0: the garage. Wheels, stickers and spoilers that go on the cars, everything free. Spec: docs/specs/vruuum-fantasma-garagem.md.
   A kit is { rodas, adesivo, asa } with the ids below (missing = as the car comes). ../vruuum/modelos3d.js calls `dress` after it builds a car and
   lends its own pieces (T: box, sheet, shade of a colour), so the same kit shows in real 3D and in the simple drawing. No page, no storage here. */
(function (root) {
  'use strict';
  var PARTS = [
    { id: 'rodas', pic: '🛞', name: ['Rodas', 'Wheels', 'Ruedas'], list: [
      { id: '', name: ['Rodas de fábrica', 'Original wheels', 'Ruedas de fábrica'], cap: '#c9ced6' }, { id: 'ouro', name: ['Rodas douradas', 'Gold wheels', 'Ruedas doradas'], cap: '#ffc21a' },
      { id: 'rosa', name: ['Rodas rosa', 'Pink wheels', 'Ruedas rosas'], cap: '#ff3d9a' }, { id: 'azul', name: ['Rodas azuis', 'Blue wheels', 'Ruedas azules'], cap: '#22c8ff' },
      { id: 'verde', name: ['Rodas verdes', 'Green wheels', 'Ruedas verdes'], cap: '#a6f02b' }, { id: 'arco', name: ['Rodas arco-íris', 'Rainbow wheels', 'Ruedas arcoíris'], cap: '' }] },
    { id: 'adesivo', pic: '⭐', name: ['Adesivo', 'Sticker', 'Pegatina'], list: [
      { id: '', name: ['Sem adesivo', 'No sticker', 'Sin pegatina'] }, { id: 'estrela', name: ['Estrela', 'Star', 'Estrella'] }, { id: 'raio', name: ['Raio', 'Lightning', 'Rayo'] },
      { id: 'coracao', name: ['Coração', 'Heart', 'Corazón'] }, { id: 'flor', name: ['Flor', 'Flower', 'Flor'] }, { id: 'chama', name: ['Chama', 'Flame', 'Llama'] }] },
    { id: 'asa', pic: '🏁', name: ['Aerofólio', 'Spoiler', 'Alerón'], list: [
      { id: '', name: ['Sem aerofólio', 'No spoiler', 'Sin alerón'] }, { id: 'baixo', name: ['Aerofólio baixo', 'Low spoiler', 'Alerón bajo'] },
      { id: 'alto', name: ['Aerofólio alto', 'Tall spoiler', 'Alerón alto'] }, { id: 'duplo', name: ['Aerofólio duplo', 'Double spoiler', 'Alerón doble'] }] }
  ];

  /* where each part goes, measured on the models. side: middle of the door { z, y, r } and x of the bodywork at each height; top: roof or boot
     { y, z, w, l } (half sizes); wing: where the feet stand { y, z, w (whole width), h (height of the tall one), foot (distance from the middle) } */
  var FIT = {
    classico: { side: { z: 0, y: 0.78, r: 0.27, x: [[0.5, 0.9], [0.6, 0.97], [0.7, 0.99], [0.8, 0.99], [0.9, 0.97], [1, 0.9], [1.1, 0.9]] }, top: { y: 1.85, z: -0.4, w: 0.42, l: 0.62 }, wing: { y: 1.06, z: -1.88, w: 1.9, h: 0.36, foot: 0.62 } },
    conversivel: { side: { z: 0.1, y: 0.68, r: 0.23, x: [[0.4, 0.67], [0.5, 0.91], [0.6, 0.96], [0.7, 0.96], [0.8, 0.92], [0.9, 0.79], [1, 0.79]] }, top: { y: 1.115, z: -1.45, w: 0.26, l: 0.36 }, wing: { y: 0.98, z: -1.95, w: 1.9, h: 0.36, foot: 0.6 } },
    gt: { side: { z: -0.05, y: 0.66, r: 0.23, x: [[0.4, 0.82], [0.5, 1.01], [0.6, 1.05], [0.7, 1.05], [0.8, 1.02], [0.9, 0.85], [1, 0.85]] }, top: { y: 1.63, z: -0.1, w: 0.34, l: 0.34 }, wing: { y: 0.95, z: -1.9, w: 2, h: 0.38, foot: 0.66 } },
    super: { side: { z: 0.1, y: 0.58, r: 0.2, x: [[0.3, 0.8], [0.4, 1.08], [0.5, 1.13], [0.6, 1.13], [0.7, 1.11], [0.8, 0.9]] }, top: { y: 1.36, z: 0.06, w: 0.32, l: 0.3 }, wing: { y: 1.04, z: -2, w: 2.2, h: 0.25, foot: 0.75 } },
    monstrao: { side: { z: 0, y: 2, r: 0.2, x: [[1.7, 1], [1.8, 1.1], [1.9, 1.15], [2.1, 1.15], [2.2, 1.1], [2.3, 1.05]] }, top: { y: 3.2, z: 0.1, w: 0.5, l: 0.6 }, wing: { y: 2.28, z: -1.9, w: 2.3, h: 0.3, foot: 0.8 } },
    escolar: { top: { y: 2.57, z: -1.9, w: 0.62, l: 1.15 }, wing: { y: 2.55, z: -3.2, w: 2.3, h: 0.42, foot: 0.8 } }, van: { top: { y: 3.1, z: -0.7, w: 0.55, l: 0.95 }, wing: { y: 2.78, z: -2.7, w: 2.1, h: 0.42, foot: 0.75 } },
    policia: { wing: { y: 2.14, z: -1.42, w: 1.7, h: 0.3, foot: 0.6 } }, kart: { wing: { y: 0.5, z: -1.24, w: 1.5, h: 0.62, foot: 0.6 } },
    furgao: {}, turismo: {}, pelucias: {}, guincho: {}, hamburguer: {}, pipoca: {}, sorvete: {}
  };
  // which parts a vehicle takes: ['rodas', 'adesivo', 'asa'] or fewer; none for whoever has no four wheels
  function fits(id) { var f = Object.prototype.hasOwnProperty.call(FIT, id) && FIT[id]; return !f ? [] : ['rodas'].concat(f.top || f.side ? ['adesivo'] : [], f.wing ? ['asa'] : []); }
  function item(part, id) { return PARTS.filter(function (p) { return p.id === part; })[0].list.filter(function (o) { return o.id === id; })[0]; }
  function clean(kit) {   // whatever is stored: only the ids that exist
    var o = {}; PARTS.forEach(function (p) { var v = kit && typeof kit === 'object' ? kit[p.id] : ''; if (typeof v === 'string' && v && item(p.id, v)) o[p.id] = v; }); return o;
  }
  function key(kit) { return PARTS.map(function (p) { return kit && kit[p.id] || ''; }).join('-'); }

  function read(t) { var p = typeof t === 'string' ? t.split('-') : []; return clean({ rodas: p[0], adesivo: p[1], asa: p[2] }); }   // the text of `key` back into a kit (duel)

  // ---------- drawings of the stickers: outline seen from the middle, from -1 to 1 ----------
  function round(n, f) { var l = []; for (var k = 0; k < n; k++) { var a = k / n * Math.PI * 2, r = f(a, k); l.push([Math.sin(a) * r, Math.cos(a) * r]); } return l; }
  var DISC = round(14, function () { return 1; });
  var ART = {
    estrela: [[round(10, function (a, k) { return k % 2 ? 0.46 : 1; }), '#ffd21f', 1]],
    raio: [[[[0.12, 0.22], [0.54, 0.2], [-0.34, -1], [-0.1, -0.06], [-0.52, -0.02], [0.3, 1]], '#19d3ff', 1]],
    coracao: [[round(24, function (a) { var s = Math.abs(a > Math.PI ? Math.PI * 2 - a : a) / Math.PI; return 0.48 + 0.52 * Math.sin(Math.min(1, s / 0.24) * Math.PI / 2) * (1 - 0.28 * Math.sin(Math.max(0, (s - 0.24) / 0.76) * Math.PI)); }), '#ff1f5a', 1]],
    flor: [[round(30, function (a) { return 0.72 + 0.28 * Math.cos(a * 5); }), '#ff7ac6', 1], [DISC, '#ffe14a', 0.34]],
    chama: [[[[0.12, 1], [0.34, 0.42], [0.62, 0.56], [0.72, -0.2], [0.5, -0.78], [0, -0.98], [-0.5, -0.78], [-0.72, -0.2], [-0.5, 0.3], [-0.3, 0.22]], '#ff6a00', 1], [[[0.06, 0.62], [0.5, -0.1], [0.4, -0.72], [0, -0.9], [-0.4, -0.72], [-0.5, -0.1]], '#ffe14a', 0.62]]
  };
  function across(list, y) { for (var k = 1; k < list.length; k++) if (y <= list[k][0]) { var a = list[k - 1], b = list[k], t = Math.max(0, (y - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * t; } return list[list.length - 1][1]; }
  // one sticker: a white edge and its layers. at(u, v, up): point of the bodywork, `up` away from it
  function glue(T, art, n, at) {
    [[art[0][0], '#ffffff', 1.2]].concat(art).forEach(function (l, i) {
      var o = l[0].map(function (p) { return at(p[0] * l[2], p[1] * l[2], 0.012 + i * 0.012); }), e = o[0], z = o[o.length - 1];
      T.sheet(T.cam, T.L, [at(0, 0, 0.012 + i * 0.012)].concat(o, [[e[0] + (z[0] - e[0]) * 0.01, e[1] + (z[1] - e[1]) * 0.01, e[2] + (z[2] - e[2]) * 0.01]]), l[1], { n: n, vies: -0.4 - i * 0.02 });
    });
  }
  function blade(T, y, z, w, deep, cor) { T.box(T.cam, T.L, [0, y, z], [w, 0.08, deep], T.shade(cor, -0.35), null, { vies: -0.1 }); T.box(T.cam, T.L, [0, y, z - deep / 2 - 0.02], [w, 0.09, 0.05], T.shade(cor, 0.45), null, { vies: -0.12 }); }

  function dress(id, kit, cor, T) {
    var can = fits(id), f = FIT[id], art = can.indexOf('adesivo') >= 0 && ART[kit.adesivo], W = can.indexOf('asa') >= 0 && kit.asa && f.wing;
    if (art && f.side) [-1, 1].forEach(function (l) { var s = f.side; glue(T, art, [l, 0, 0], function (u, v, up) { return [l * (across(s.x, s.y + v * s.r) + up), s.y + v * s.r, s.z - l * u * s.r]; }); });
    if (art && f.top) glue(T, art, [0, 1, 0], function (u, v, up) { return [u * f.top.w, f.top.y + up, f.top.z + v * f.top.l]; });
    if (!W) return;
    if (kit.asa === 'baixo') { blade(T, W.y + 0.05, W.z, W.w * 0.86, 0.34, cor); return; }
    [-1, 1].forEach(function (l) { T.box(T.cam, T.L, [l * W.foot, W.y + W.h / 2 - 0.02, W.z], [0.09, W.h + 0.04, 0.2], '#2b2b36'); });
    blade(T, W.y + W.h, W.z, W.w, 0.42, cor); if (kit.asa === 'duplo') blade(T, W.y + W.h * 0.48, W.z, W.w * 0.88, 0.32, cor);
    [-1, 1].forEach(function (l) { T.box(T.cam, T.L, [l * (W.w / 2 + 0.02), W.y + W.h * (kit.asa === 'duplo' ? 0.78 : 0.96), W.z], [0.07, W.h * (kit.asa === 'duplo' ? 0.8 : 0.5), 0.52], T.shade(cor, 0.45)); });
  }
  // colour of the hub now (the rainbow turns with the clock t); null = the one of the car
  function cap(kit, t) {
    if (!kit || !kit.rodas) return null; if (kit.rodas !== 'arco') return item('rodas', kit.rodas).cap;
    var h = Math.floor(((t || 0) * 0.35 % 1) * 24) / 24 * 6, c = [0, 4, 2].map(function (o) { return Math.round(255 * Math.min(1, Math.max(0.12, Math.abs((h + o) % 6 - 3) - 1))); }); return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }

  // the drawing of the button of an option (c: 2D context of s × s)
  function icon(c, s, part, id) {
    var m = s / 2, r = s * 0.4; c.clearRect(0, 0, s, s); c.lineJoin = 'round';
    if (!id && part !== 'rodas') { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = s * 0.07; c.beginPath(); c.arc(m, m, r * 0.72, 0, 7); c.moveTo(m - r * 0.5, m + r * 0.5); c.lineTo(m + r * 0.5, m - r * 0.5); c.stroke(); return; }
    if (part === 'rodas') {
      c.fillStyle = '#17171d'; c.beginPath(); c.arc(m, m, r * 1.1, 0, 7); c.fill();
      for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2; c.fillStyle = id === 'arco' ? ['#ff4d6d', '#ffb020', '#d9f02b', '#22c8ff', '#b46bff'][k] : item(part, id).cap; c.beginPath(); c.moveTo(m, m); c.arc(m, m, r * 0.8, a - 0.44, a + 0.44); c.closePath(); c.fill(); }
      c.fillStyle = '#17171d'; c.beginPath(); c.arc(m, m, r * 0.2, 0, 7); c.fill(); return;
    }
    if (part === 'adesivo') {
      [[ART[id][0][0], '#ffffff', 1.16]].concat(ART[id]).forEach(function (l) { c.fillStyle = l[1]; c.beginPath(); l[0].forEach(function (p) { c.lineTo(m + p[0] * r * l[2], m - p[1] * r * l[2]); }); c.closePath(); c.fill(); }); return;
    }
    var bar = function (y, w) { c.fillStyle = '#ffd166'; c.fillRect(m - w / 2, y, w, s * 0.1); }; c.fillStyle = '#9aa0b8';
    if (id === 'baixo') { c.fillRect(m - r * 0.8, m + r * 0.36, r * 1.6, s * 0.12); bar(m + r * 0.05, r * 1.9); return; }
    [-1, 1].forEach(function (l) { c.fillRect(m + l * r * 0.5 - s * 0.03, m - r * 0.5, s * 0.06, r * 1.2); }); bar(m - r * 0.6, r * 2.1); if (id === 'duplo') bar(m, r * 1.8);
  }

  var api = { PARTS: PARTS, FIT: FIT, ART: ART, fits: fits, clean: clean, key: key, read: read, cap: cap, dress: dress, icon: icon };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VruuumGaragem = api;
})(this);
