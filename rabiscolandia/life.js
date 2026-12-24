/* Rabiscolândia — "✨ Dar vida": cuts the drawing into parts and shows each one moving. Spec: docs/specs/dar-vida.md.
   The painting itself is never changed: build() copies each part into its own picture once (after every change), and
   draw() only places those pictures at each frame, following motion.js.

   Free drawing: ink that touches (or almost) is one part. A circle made with the finger cuts a part by its line.
   Coloring page: the page is made of shapes, so parts are groups of whole shapes. Shapes that go from one side of the
   sheet to the other (sky, ground, wall) stay still, and are drawn complete behind what moves: what was hidden gets the
   color the child gave to that shape. */
(function (root) {
  'use strict';
  var M = root.DesenhoMotion, MAX_PARTS = 24, MAX_SIDE = 1600;

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function reader(w, h) { return canvas(w, h).getContext('2d', { willReadFrequently: true }); }
  function cut(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
  function join(a, b) { if (!a) return { x: b.x, y: b.y, w: b.w, h: b.h }; var x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x: x, y: y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; }
  function pad(b, m) { return { x: b.x - m, y: b.y - m, w: b.w + 2 * m, h: b.h + 2 * m }; }
  function boxOf(polys) { var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; polys.forEach(function (p) { for (var i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
  function trace(c, polys) { c.beginPath(); polys.forEach(function (p) { c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }); }
  function toWorld(polys, area, cell) { return polys.map(function (p) { return p.map(function (v, i) { return (i % 2 ? area.y : area.x) + v * cell; }); }); }
  /* a picture of a piece of the world, with its own scale */
  function picture(box) {
    var q = Math.min(1, MAX_SIDE / Math.max(box.w, box.h)), c = canvas(box.w * q, box.h * q), x = c.getContext('2d');
    x.setTransform(q, 0, 0, q, -box.x * q, -box.y * q);
    return { c: c, x: x, q: q, box: { x: box.x, y: box.y, w: c.width / q, h: c.height / q } };
  }
  function most(votes) { var best = null, n = 0; Object.keys(votes).forEach(function (k) { if (votes[k] > n) { n = votes[k]; best = k; } }); return best === null ? -1 : +best; }

  /* src: { page, paths, origin, unit, line, colors (paint by numbers) or null, paper (color) or null, tiles(ctx), tilesBox,
            pictures (kept by the caller while the painting is the same), lives, stickers, drawLive(ctx, v, t), drawSticker(ctx, a, t), state } */
  function build(src) {
    var s = src.page ? buildPage(src) : buildFree(src);
    s.parts.forEach(function (p) {
      p.phase = src.state.all === 'magic' ? p.i * 0.37 : 0;
      p.area = p.box.w * p.box.h;
      p.pivot = pivotOf(p, s.parts[p.parent]);
    });
    s.moving = s.parts.some(function (p) { return p.motion !== 'still'; });
    s.src = src;
    return s;
  }
  /* a waving part turns around the point where it meets the bigger one */
  function pivotOf(p, parent) {
    if (!parent) return null;
    var cx = parent.box.x + parent.box.w / 2, cy = parent.box.y + parent.box.h / 2, best = null, d = Infinity;
    p.polys.forEach(function (l) { for (var i = 0; i < l.length; i += 2) { var e = Math.hypot(l[i] - cx, l[i + 1] - cy); if (e < d) { d = e; best = { x: l[i], y: l[i + 1] }; } } });
    return best;
  }
  function motionsFor(list, all, area) {
    var auto = all === 'magic' ? M.magic(list.map(function (p) { return p.box; }), area) : null;
    list.forEach(function (p, i) { if (!p.motion) p.motion = auto ? auto[i] : all || 'still'; });
  }
  /* live brushes and stickers go with the part they are on */
  function passengers(src, where) {
    var lives = src.lives.map(function (v) { if (v.inside) return where(v.inside[0], v.inside[1]); var votes = {}; for (var i = 0; i < v.pts.length; i += 2) { var k = where(v.pts[i], v.pts[i + 1]); votes[k] = (votes[k] || 0) + 1; } return most(votes); });
    return { lives: lives, stickers: src.stickers.map(function (a) { return where(a.x, a.y); }) };
  }

  /* ================= free drawing ================= */
  function buildFree(src) {
    var none = { parts: [], order: [], ride: { lives: [], stickers: src.stickers.map(function () { return -1; }) }, pick: null };
    var area = src.tilesBox; src.lives.forEach(function (v) { for (var i = 0; i < v.pts.length; i += 2) area = join(area, { x: v.pts[i] - v.tam, y: v.pts[i + 1] - v.tam, w: 2 * v.tam, h: 2 * v.tam }); });
    if (!area) return none;
    area = pad(area, 40);
    var cell = Math.max(8, Math.max(area.w, area.h) / 420), w = Math.ceil(area.w / cell), h = Math.ceil(area.h / cell), x = reader(w, h);
    x.imageSmoothingQuality = 'high'; x.setTransform(1 / cell, 0, 0, 1 / cell, -area.x / cell, -area.y / cell);
    src.tiles(x); src.lives.forEach(function (v) { x.save(); src.drawLive(x, v, 0); x.restore(); });
    var d = x.getImageData(0, 0, w, h).data, ink = new Uint8Array(w * h), faint = false, i, any = false;
    for (i = 0; i < ink.length; i++) { if (d[i * 4 + 3] > 14) { ink[i] = 1; any = true; } else if (d[i * 4 + 3]) faint = true; }
    if (!any) return none;
    var sp = M.split(ink, w, h, Math.max(1, Math.round(20 / cell)), MAX_PARTS), total = new Array(sp.count).fill(0), left, parts = [], loops = [];
    for (i = 0; i < ink.length; i++) if (ink[i]) total[sp.owner[i]]++;
    left = total.slice();
    function cellAt(px, py) { var cx = Math.floor((px - area.x) / cell), cy = Math.floor((py - area.y) / cell); return cx >= 0 && cy >= 0 && cx < w && cy < h ? cy * w + cx : -1; }
    // circles made with the finger: they take the ink inside them (the last one wins)
    var taken = new Int16Array(w * h).fill(-1);
    src.state.parts.forEach(function (p, e) {
      if (!p.loop) return;
      var b = boxOf([p.loop]), votes = {}, n = 0;
      for (var cy = Math.max(0, Math.floor((b.y - area.y) / cell)); cy < h && area.y + cy * cell < b.y + b.h; cy++) for (var cx = Math.max(0, Math.floor((b.x - area.x) / cell)); cx < w && area.x + cx * cell < b.x + b.w; cx++) {
        var k = cy * w + cx; if (!ink[k] || !M.inside([p.loop], area.x + (cx + 0.5) * cell, area.y + (cy + 0.5) * cell)) continue;
        if (taken[k] < 0) left[sp.owner[k]]--;
        taken[k] = e; votes[sp.owner[k]] = (votes[sp.owner[k]] || 0) + 1; n++;
      }
      if (n) loops.push({ polys: [p.loop], box: b, motion: p.motion, explicit: e, from: most(votes), child: true });
    });
    var chosen = {};
    src.state.parts.forEach(function (p, e) { if (p.tap) { var k = nearest(p.tap); if (k >= 0) chosen[k] = { motion: p.motion, explicit: e }; } });
    function nearest(q) { for (var r = 0; r < 4; r++) for (var a = 0; a < 8; a++) { var k = cellAt(q[0] + Math.cos(a * 0.785) * r * cell, q[1] + Math.sin(a * 0.785) * r * cell); if (k >= 0 && sp.owner[k] >= 0) return sp.owner[k]; } return -1; }
    var numberOf = {};
    for (var c = 0; c < sp.count; c++) {
      if (left[c] <= 0) continue;
      var polys = toWorld(M.contour(sp.owner, c, w, h), area, cell), seed = -1;
      for (i = 0; i < ink.length && seed < 0; i++) if (ink[i] && sp.owner[i] === c && taken[i] < 0) seed = i;
      numberOf[c] = parts.length;
      parts.push({ polys: polys, box: boxOf(polys), motion: chosen[c] ? chosen[c].motion : null, explicit: chosen[c] ? chosen[c].explicit : -1, parent: -1, tap: [Math.round(area.x + (seed % w + 0.5) * cell), Math.round(area.y + (Math.floor(seed / w) + 0.5) * cell)] });
    }
    motionsFor(parts, src.state.all, area);
    var main = parts.length;
    loops.forEach(function (l) { l.parent = numberOf[l.from] !== undefined && left[l.from] > total[l.from] * 0.12 ? numberOf[l.from] : -1; parts.push(l); });
    parts.forEach(function (p, n) {
      p.i = n; var P = picture(p.box); p.picture = P;
      P.x.save(); trace(P.x, p.polys); P.x.clip(); src.tiles(P.x); P.x.restore();
      parts.slice(Math.max(main, n + 1)).forEach(function (l) {        // leave out what a later circle took
        if (!cut(l.box, p.box)) return;
        P.x.globalCompositeOperation = 'destination-out'; trace(P.x, l.polys); P.x.fill(); P.x.globalCompositeOperation = 'source-over';
        if (l.parent === n && painted(l)) heal(P, l);
      });
    });
    function painted(l) {                                               // is there paint all around the circle?
      var p = l.polys[0], n = 0, on = 0, cx = l.box.x + l.box.w / 2, cy = l.box.y + l.box.h / 2;
      for (var k = 0; k < p.length; k += 2) { var g = cellAt(cx + (p[k] - cx) * 1.12, cy + (p[k + 1] - cy) * 1.12); n++; if (g >= 0 && ink[g]) on++; }
      return on > n * 0.55;
    }
    // very light specks (spray) too faint to belong to any part: they stay where they are
    var still = null;
    if (faint) { still = picture(area); src.tiles(still.x); still.x.globalCompositeOperation = 'destination-out'; parts.forEach(function (p) { trace(still.x, p.polys); still.x.fill(); }); }
    var order = parts.slice().sort(function (a, b) { return (a.child ? 1 : 0) - (b.child ? 1 : 0) || b.box.w * b.box.h - a.box.w * a.box.h; });
    function where(px, py) { for (var k = order.length - 1; k >= 0; k--) if (M.inside(order[k].polys, px, py)) return order[k].i; return -1; }
    return { parts: parts, order: (still ? [{ picture: still, lives: [] }] : []).concat(order), ride: passengers(src, where),
      choose: function (loop) { for (var k = 0; k < ink.length; k++) if (ink[k] && M.inside([loop], area.x + (k % w + 0.5) * cell, area.y + (Math.floor(k / w) + 0.5) * cell)) return { loop: loop }; return null; } };
  }
  /* fills the hole left by a circled part with the colors around it, softly (smaller and smaller copies, then back) */
  function heal(P, l) {
    var soft = spread(P.c, 99);
    P.x.save(); trace(P.x, l.polys); P.x.clip(); P.x.globalCompositeOperation = 'destination-over'; P.x.setTransform(1, 0, 0, 1, 0, 0);
    P.x.drawImage(soft, 0, 0, P.c.width, P.c.height); P.x.drawImage(soft, 0, 0, P.c.width, P.c.height); P.x.restore();
  }
  /* the same picture at half size with its colors spread into the empty space around them (more levels = further) */
  function spread(c, levels) {
    var steps = [c], w = c.width, h = c.height, i;
    while (levels-- && w > 2 && h > 2) { w = Math.ceil(w / 2); h = Math.ceil(h / 2); var n = canvas(w, h); n.getContext('2d').drawImage(steps[steps.length - 1], 0, 0, w, h); steps.push(n); }
    for (i = steps.length - 2; i > 0; i--) { var x = steps[i].getContext('2d'); x.globalCompositeOperation = 'destination-over'; x.drawImage(steps[i + 1], 0, 0, steps[i].width, steps[i].height); }
    return steps[1] || c;
  }

  /* ================= coloring page ================= */
  var facts = {};     // what never changes in a page: visible cells, still shapes, natural groups, detail lines
  var N = 350, S = 50;
  function code(i) { return (i * 37 + 11) % 251; }
  function factsOf(src) {
    var page = src.page, shapes = src.paths.formas; if (facts[page.id]) return facts[page.id];
    var x = reader(N, N), id = new Int16Array(N * N).fill(-1), i, d; x.setTransform(N / 1000, 0, 0, N / 1000, 0, 0);
    shapes.forEach(function (p, k) { x.fillStyle = 'rgb(' + (k + 1) * 4 % 256 + ',' + code(k) + ',' + (k >> 6) + ')'; x.fill(p); });
    d = x.getImageData(0, 0, N, N).data;
    // edges are a mix of two colors: only exact codes count
    for (i = 0; i < id.length; i++) { var k = (d[i * 4] >> 2) + 64 * d[i * 4 + 2] - 1; if (d[i * 4] % 4 === 0 && k >= 0 && k < shapes.length && d[i * 4 + 1] === code(k)) id[i] = k; }
    var y = reader(S, S); y.setTransform(S / 1000, 0, 0, S / 1000, 0, 0);
    function cells(paintIt) { y.clearRect(0, 0, 1000, 1000); paintIt(); var e = y.getImageData(0, 0, S, S).data, l = []; for (var q = 0; q < S * S; q++) if (e[q * 4 + 3] > 20) l.push(q); return l; }
    function boxFrom(l) { var b = null; l.forEach(function (q) { b = join(b, { x: q % S * 20, y: Math.floor(q / S) * 20, w: 20, h: 20 }); }); return b || { x: 0, y: 0, w: 1, h: 1 }; }
    var boxes = shapes.map(function (p) { return boxFrom(cells(function () { y.fill(p); })); });
    var row = [], still = boxes.map(function (b) { return b.w >= 900 || b.w * b.h > 620000; });
    // a row of five or more equal shapes side by side is a fence or an awning: scenery too
    boxes.forEach(function (b, k) { if (!still[k] && boxes.filter(function (o) { return Math.abs(o.y - b.y) <= 20 && Math.abs(o.w - b.w) <= 20 && Math.abs(o.h - b.h) <= 20 && b.h > b.w * 0.8; }).length >= 5) row.push(k); });
    row.forEach(function (k) { still[k] = true; });
    var ink = new Uint8Array(N * N); for (i = 0; i < ink.length; i++) if (id[i] >= 0 && !still[id[i]]) ink[i] = 1;
    var sp = M.split(ink, N, N, 1, MAX_PARTS), votes = shapes.map(function () { return {}; });
    for (i = 0; i < ink.length; i++) if (ink[i]) votes[id[i]][sp.owner[i]] = (votes[id[i]][sp.owner[i]] || 0) + 1;
    var group = votes.map(function (v, k) { if (still[k]) return -1; var g = most(v); return g >= 0 ? g : null; });
    group.forEach(function (g, k) { if (g === null) { var b = boxes[k], q = Math.floor((b.y + b.h / 2) * N / 1000) * N + Math.floor((b.x + b.w / 2) * N / 1000), o = sp.owner[q]; group[k] = o >= 0 ? o : -1; if (o < 0) still[k] = true; } });
    for (var g = 0; g < sp.count; g++) {                                 // what hangs from one side to the other (party flags) stays too
      var all = null; group.forEach(function (o, k) { if (o === g) all = join(all, boxes[k]); });
      if (all && all.w >= 900) group.forEach(function (o, k) { if (o === g) { group[k] = -1; still[k] = true; } });
    }
    // detail lines (whiskers, sun rays, waves): with the shape under them or the nearest part; far from everything they stay still
    var lines = (page.linhas || []).map(function (l) {
      var p = new Path2D(l), on = {}, near = {}, touch = {}, all = cells(function () { y.lineWidth = 8; y.stroke(p); });
      all.forEach(function (q) {
        var cx = Math.round((q % S + 0.5) * N / S), cy = Math.round((Math.floor(q / S) + 0.5) * N / S), at = id[cy * N + cx]; if (at >= 0) on[at] = (on[at] || 0) + 1;
        for (var r = 0; r <= 18; r += 2) for (var a = 0; a < 8; a++) { var nx = Math.round(cx + Math.cos(a * 0.785) * r), ny = Math.round(cy + Math.sin(a * 0.785) * r), o = nx >= 0 && ny >= 0 && nx < N && ny < N ? id[ny * N + nx] : -1; if (o >= 0 && !still[o]) { near[o] = (near[o] || 0) + 1; if (r <= 4) touch[o] = (touch[o] || 0) + 1; r = 99; break; } }
      });
      var u = most(on), v = most(near), n = 0; Object.keys(near).forEach(function (q) { n += near[q]; });
      var B = boxFrom(all), wide = B.w >= 900;                           // from side to side (the string of the party flags): scenery
      return { path: p, cells: all, box: B, touch: wide ? [] : Object.keys(touch).map(Number), wide: wide, shape: wide ? 0 : u >= 0 && !still[u] ? u : n > all.length * 0.34 ? v : most(touch) >= 0 ? most(touch) : u >= 0 ? u : 0 };
    });
    // a line that continues another one goes with it, and a line that ties two parts (umbrella handle, balloon string) makes them one
    lines.forEach(function (l) {
      if (still[l.shape] && !l.wide) lines.some(function (o) { if (o === l || still[o.shape] || !o.cells.some(function (q) { return l.cells.indexOf(q) >= 0; })) return false; l.shape = o.shape; return true; });
      l.touch.forEach(function (k) { var from = group[k], to = group[l.touch[0]]; if (from !== to) group = group.map(function (g) { return g === from ? to : g; }); });
    });
    return (facts[page.id] = { id: id, boxes: boxes, still: still, group: group, count: sp.count, lines: lines });
  }
  function buildPage(src) {
    var f = factsOf(src), shapes = src.paths.formas, O = src.origin, U = src.unit, groups = [], groupOf = f.group.slice(), i;
    function world(b) { return { x: O.x + b.x * U, y: O.y + b.y * U, w: b.w * U, h: b.h * U }; }
    for (i = 0; i < f.count; i++) groups.push({ motion: null, explicit: -1, from: {} });
    // what the child chose takes its shapes from the natural groups (or from an earlier choice)
    var lost = {};
    src.state.parts.forEach(function (p, e) {
      if (!p.shapes) return;
      var g = { motion: p.motion, explicit: e, from: {} }, n = groups.length; groups.push(g);
      p.shapes.forEach(function (s) { if (s < 0 || s >= shapes.length || f.still[s]) return; var o = groupOf[s]; g.from[o] = (g.from[o] || 0) + 1; lost[o] = lost[o] || {}; lost[o][n] = (lost[o][n] || 0) + 1; groupOf[s] = n; });
    });
    groups.forEach(function (g, n) { g.shapes = []; groupOf.forEach(function (o, s) { if (o === n) g.shapes.push(s); }); });
    // the average color the child gave to each shape, for what was hidden behind something
    var mean = src.colors ? null : meanColors(src, f);
    var parts = [], numberOf = {};
    groups.forEach(function (g, n) {
      if (!g.shapes.length) return;
      var b = null; g.shapes.forEach(function (s) { b = join(b, f.boxes[s]); });
      f.lines.forEach(function (l) { if (g.shapes.indexOf(l.shape) >= 0) b = join(b, l.box); });
      numberOf[n] = parts.length; g.box = pad(world(b), 34); g.i = parts.length; parts.push(g);
    });
    parts.forEach(function (g) {
      var p = most(g.from), guard = 9; while (p >= 0 && numberOf[p] === undefined && guard--) p = lost[p] ? most(lost[p]) : -1;
      g.parent = p >= 0 && numberOf[p] !== undefined && numberOf[p] !== g.i ? numberOf[p] : -1;
      g.key = g.shapes.reduce(function (a, s) { return a + s; }, 0) / g.shapes.length;
      if (g.parent >= 0) g.key = Math.max(g.key, g.shapes[0]);
    });
    // a loop of parents would never end
    parts.forEach(function (g) { var p = g.parent, n = 0; while (p >= 0 && n++ < 30) p = parts[p].parent; if (n >= 30) g.parent = -1; });
    var owner = new Int16Array(N * N).fill(-1); for (i = 0; i < owner.length; i++) if (f.id[i] >= 0 && groupOf[f.id[i]] >= 0) owner[i] = numberOf[groupOf[f.id[i]]];
    parts.forEach(function (g) { g.polys = toWorld(M.contour(owner, g.i, N, N), O, 1000 / N * U); if (!g.polys.length) g.polys = [[g.box.x, g.box.y, g.box.x + g.box.w, g.box.y, g.box.x + g.box.w, g.box.y + g.box.h, g.box.x, g.box.y + g.box.h]]; });
    motionsFor(parts, src.state.all, O);
    var ride = passengers(src, function (px, py) { var cx = Math.floor((px - O.x) / U * N / 1000), cy = Math.floor((py - O.y) / U * N / 1000); return cx >= 0 && cy >= 0 && cx < N && cy < N ? owner[cy * N + cx] : -1; });
    parts.forEach(function (g) { paintGroup(src, f, g, mean, ride.lives.indexOf(g.i) >= 0); });
    // order: still shapes below, parts above; a still shape painted over a part (a counter in front of the bear) stays in front of it
    var order = [], base = [], waiting = [];
    var items = parts.map(function (g) { return { key: g.key, part: g }; }); f.still.forEach(function (st, s) { if (st) items.push({ key: s, shape: s }); });
    items.sort(function (a, b) { return a.key - b.key; });
    function flush() {
      if (base.length) { var g = { shapes: base, box: pad(O, 12), base: true }; paintGroup(src, f, g, mean, ride.lives.indexOf(-1) >= 0); order.push(g); }
      order = order.concat(waiting); base = []; waiting = [];
    }
    items.forEach(function (it) { if (it.part) { waiting.push(it.part); return; } if (waiting.some(function (g) { return cut(g.box, world(f.boxes[it.shape])); })) flush(); base.push(it.shape); });
    flush();
    order.forEach(function (g, n) { if (g.base) g.last = !order.slice(n + 1).some(function (o) { return o.base; }); });
    return { parts: parts, order: order, ride: ride, outside: O,
      choose: function (loop) {
        var seen = {}, inn = {}; for (var k = 0; k < f.id.length; k++) { var s = f.id[k]; if (s < 0 || f.still[s]) continue; seen[s] = (seen[s] || 0) + 1; if (M.inside([loop], O.x + (k % N + 0.5) * 1000 / N * U, O.y + (Math.floor(k / N) + 0.5) * 1000 / N * U)) inn[s] = (inn[s] || 0) + 1; }
        var l = Object.keys(inn).filter(function (s) { return inn[s] > seen[s] * 0.5; }).map(Number); return l.length ? { shapes: l } : null;
      } };
  }
  function meanColors(src, f) {
    var x = reader(N, N), k = N / 1000 / src.unit; x.setTransform(k, 0, 0, k, -src.origin.x * k, -src.origin.y * k); src.tiles(x);
    var d = x.getImageData(0, 0, N, N).data, sum = f.boxes.map(function () { return [0, 0, 0, 0, 0]; });
    for (var i = 0; i < f.id.length; i++) { var s = f.id[i]; if (s < 0) continue; s = sum[s]; s[4]++; if (d[i * 4 + 3] > 110) { s[0] += d[i * 4]; s[1] += d[i * 4 + 1]; s[2] += d[i * 4 + 2]; s[3]++; } }
    return sum.map(function (s) { return s[3] > s[4] * 0.5 && s[3] ? 'rgb(' + Math.round(s[0] / s[3]) + ',' + Math.round(s[1] / s[3]) + ',' + Math.round(s[2] / s[3]) + ')' : null; });
  }
  /* the picture of a group of shapes: paint (g.picture) and, when live brushes go between them, the outline apart (g.outline) */
  function paintGroup(src, f, g, mean, apart) {
    var key = [g.shapes.join(), g.box.x, g.box.y, apart, src.paper].join('|'), had = src.pictures[key];
    if (had) { g.picture = had.picture; g.outline = had.outline; return; }
    var shapes = src.paths.formas, P = picture(g.box), U = src.unit, O = src.origin, inGroup = {}, first = g.shapes[0];
    g.shapes.forEach(function (s) { inGroup[s] = 1; });
    function page(x, fn) { x.save(); x.translate(O.x, O.y); x.scale(U, U); fn(x); x.restore(); }
    page(P.x, function (x) { g.shapes.forEach(function (s) { var c = src.colors ? src.colors[s] : mean[s] || src.paper; if (c) { x.fillStyle = c; x.fill(shapes[s]); } }); });
    if (!src.colors) {
      var seen = picture(g.box), paint = picture(g.box);
      // only what was in sight, without the strip under the neighbour's outline (the child's paint does not reach there)
      page(seen.x, function (x) { x.lineJoin = 'round'; x.lineWidth = src.line + 11; for (var s = first; s < shapes.length; s++) { x.globalCompositeOperation = inGroup[s] ? 'source-over' : 'destination-out'; x.fill(shapes[s]); if (!inGroup[s]) x.stroke(shapes[s]); } x.globalCompositeOperation = 'destination-out'; f.lines.forEach(function (l) { if (!inGroup[l.shape]) x.stroke(l.path); }); });
      src.tiles(paint.x);
      if (src.paper) { paint.x.globalCompositeOperation = 'destination-over'; paint.x.fillStyle = src.paper; paint.x.fillRect(g.box.x, g.box.y, g.box.w + 9, g.box.h + 9); } else over(P, seen.c, 'destination-out');
      over(paint, seen.c, 'destination-in');
      // right beside what was in sight, the neighbour's color; further inside, the average color of the shape
      if (src.paper) { var near = picture(g.box), soft = spread(paint.c, 5); near.x.setTransform(1, 0, 0, 1, 0, 0); for (var n = 0; n < 3; n++) near.x.drawImage(soft, 0, 0, near.c.width, near.c.height); over(near, P.c, 'destination-in'); over(P, near.c, 'source-over'); }
      over(P, paint.c, 'source-over');
    }
    var L = picture(g.box);
    page(L.x, function (x) {
      x.lineWidth = src.line; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#2b2b2b';
      g.shapes.forEach(function (s) { x.globalCompositeOperation = 'destination-out'; x.fill(shapes[s]); x.globalCompositeOperation = 'source-over'; x.stroke(shapes[s]); });
      f.lines.forEach(function (l) { if (inGroup[l.shape]) x.stroke(l.path); });
    });
    if (apart) g.outline = L; else over(P, L.c, 'source-over');
    g.picture = P; src.pictures[key] = { picture: P, outline: g.outline };
  }
  function over(P, c, how) { P.x.save(); P.x.setTransform(1, 0, 0, 1, 0, 0); P.x.globalCompositeOperation = how; P.x.drawImage(c, 0, 0); P.x.restore(); }

  /* ================= every frame ================= */
  /* where a point of part p goes: its own motion, then the motion of the part that carries it */
  function place(s, p, x, y, t, k) {
    var guard = 9;
    while (p && guard--) { var q = M.map(p.motion, x, y, p.box, t + p.phase, k, p.pivot); x = q[0]; y = q[1]; p = s.parts[p.parent]; }
    return [x, y];
  }
  function drawPicture(c, s, p, P, t, k) {
    var rows = 1, cols = 1, b = P.box, q = p, guard = 9;
    while (q && guard--) { var how = M.slices(q.motion); if (how === 'rows') rows = Math.max(4, Math.min(36, Math.round(b.h / 16))); if (how === 'columns') cols = Math.max(4, Math.min(36, Math.round(b.w / 16))); q = s.parts[q.parent]; }
    if (rows > 1 && cols > 1) { rows = Math.min(rows, 14); cols = Math.min(cols, 14); }
    var w = b.w / cols, h = b.h / rows, extra = 2 / P.q;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = b.x + i * w, y = b.y + j * h, o = place(s, p, x, y, t, k), r = place(s, p, x + w, y, t, k), d = place(s, p, x, y + h, t, k);
      var a1 = (r[0] - o[0]) / w, b1 = (r[1] - o[1]) / w, c1 = (d[0] - o[0]) / h, d1 = (d[1] - o[1]) / h, ew = i < cols - 1 ? extra : 0, eh = j < rows - 1 ? extra : 0;
      c.save(); c.transform(a1, b1, c1, d1, o[0] - a1 * x - c1 * y, o[1] - b1 * x - d1 * y);
      c.drawImage(P.c, (x - b.x) * P.q, (y - b.y) * P.q, (w + ew) * P.q, (h + eh) * P.q, x, y, w + ew, h + eh); c.restore();
    }
  }
  /* t: seconds since it came alive; k: strength (0 to 1); clock: the clock of live brushes and stickers (0 = resting) */
  function draw(c, s, t, k, clock) {
    var src = s.src;
    if (s.outside) { c.save(); c.beginPath(); c.rect(-1, -1, 9000, 9000); c.rect(s.outside.x, s.outside.y, s.outside.w, s.outside.h); c.clip('evenodd'); src.tiles(c); c.restore(); }
    function lives(n, p) {
      src.lives.forEach(function (v, i) {
        if (s.ride.lives[i] !== n) return;
        var u = v; if (p) { u = Object.create(v); u.pts = []; for (var q = 0; q < v.pts.length; q += 2) { var o = place(s, p, v.pts[q], v.pts[q + 1], t, k); u.pts.push(o[0], o[1]); }
          var l = src.loopsOf(v); if (l) u.loops = l.map(function (loop) { var m = []; for (var e = 0; e < loop.length; e += 2) { var w = place(s, p, loop[e], loop[e + 1], t, k); m.push(w[0], w[1]); } return m; }); }
        c.save(); src.drawLive(c, u, clock); c.restore();
      });
    }
    var baseDone = false;
    s.order.forEach(function (g) {
      if (g.motion === undefined) {                                    // still picture
        c.drawImage(g.picture.c, g.picture.box.x, g.picture.box.y, g.picture.box.w, g.picture.box.h);
        if (g.last) { lives(-1, null); baseDone = true; }
        if (g.outline) c.drawImage(g.outline.c, g.outline.box.x, g.outline.box.y, g.outline.box.w, g.outline.box.h);
        return;
      }
      drawPicture(c, s, g, g.picture, t, k); lives(g.i, g); if (g.outline) drawPicture(c, s, g, g.outline, t, k);
    });
    if (!baseDone) lives(-1, null);
    src.stickers.forEach(function (a, i) {
      var p = s.parts[s.ride.stickers[i]], u = a; if (p) { var o = place(s, p, a.x, a.y, t, k); u = Object.create(a); u.x = o[0]; u.y = o[1]; }
      src.drawSticker(c, u, clock);
    });
  }
  function movedPolys(s, p, t, k) { return p.polys.map(function (l) { var r = []; for (var i = 0; i < l.length; i += 2) { var o = place(s, p, l[i], l[i + 1], t, k); r.push(o[0], o[1]); } return r; }); }
  /* the area everything that moves passes through in so many seconds (the video must not cut anything) */
  function reach(s, seconds, k) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    function add(p, x, y, m) { for (var t = 0; t <= seconds; t += 0.05) { var o = place(s, p, x, y, t, k); x0 = Math.min(x0, o[0] - m); y0 = Math.min(y0, o[1] - m); x1 = Math.max(x1, o[0] + m); y1 = Math.max(y1, o[1] + m); } }
    s.parts.forEach(function (p) { var b = p.box; for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) if (i % 4 === 0 || j % 4 === 0) add(p, b.x + b.w * i / 4, b.y + b.h * j / 4, 4); });
    s.src.stickers.forEach(function (a, i) { add(s.parts[s.ride.stickers[i]], a.x, a.y, a.s * 0.75); });   // stickers also have a motion of their own
    return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  /* which part is under this point right now (they are moving) */
  function hit(s, x, y, t, k) {
    for (var i = s.order.length - 1; i >= 0; i--) { var p = s.order[i]; if (p.motion !== undefined && M.inside(movedPolys(s, p, t, k), x, y)) return p; }
    return null;
  }
  function outline(c, s, p, t, k, unit) {
    c.save(); trace(c, movedPolys(s, p, t, k)); c.lineJoin = 'round'; c.lineWidth = 7 * unit; c.strokeStyle = '#ffffff'; c.stroke();
    c.lineWidth = 4 * unit; c.strokeStyle = '#8338ec'; c.setLineDash([12 * unit, 8 * unit]); c.lineDashOffset = -t * 30 * unit; c.stroke(); c.restore();
  }

  root.DesenhoLife = { build: build, draw: draw, reach: reach, hit: hit, outline: outline };
})(window);
