/* Rabiscolândia — the part of a coloring page where a stroke began, for the brush that stays inside the lines.
   Pure (no DOM; the tests use it through the real screen). Spec: docs/specs/tela-de-pintar.md, RN-8 to RN-12.
   DesenhoRegion.create(outline, n) → outline: Uint8Array n × n of the page (1 = outline), n even.
     at(x, y): the part under a point (page pixels), or the nearest one when it is on the outline; outside the page, the one
       at its edge. { loops: [[x0, y0, x1, y1, …], …] (page pixels, to fill with 'evenodd'; the ink ends in the middle of
       the outline), open: it reaches the edge of the page, so it goes on outside, seed: [x, y] inside it, box, has(x, y) }
   Each part is found once and kept. The mesh has cells of 2 pixels: the outline is about 10 wide. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DesenhoRegion = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var CELL = 2, GROW = 3, FAR = 60;                                        // cells: how far under the outline; how far to look for a part

  function create(outline, size) {
    var n = size / CELL, line = new Uint8Array(n * n), owner = new Int16Array(n * n), parts = [], x, y;
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (outline[y * size + x]) line[(y >> 1) * n + (x >> 1)]++;
    for (x = 0; x < line.length; x++) line[x] = line[x] > 2 ? 1 : 0;           // mostly outline: a gap the bucket goes through stays open

    function flood(from, id) {
      var stack = [from], cells = [], p, cx;
      owner[from] = id;
      function go(q) { if (!owner[q] && !line[q]) { owner[q] = id; stack.push(q); } }
      while (stack.length) {
        p = stack.pop(); cells.push(p); cx = p % n;
        if (cx > 0) go(p - 1); if (cx < n - 1) go(p + 1); if (p >= n) go(p - n); if (p < n * (n - 1)) go(p + n);
      }
      return cells;
    }
    /* the nearest cell that is not outline */
    function free(cx, cy) {
      if (!line[cy * n + cx]) return cy * n + cx;
      for (var r = 1; r < FAR; r++) {
        var best = -1, d = Infinity;
        for (var v = -r; v <= r; v++) for (var u = -r; u <= r; u += Math.abs(v) === r ? 1 : 2 * r) {
          var X = cx + u, Y = cy + v, e = u * u + v * v;
          if (X >= 0 && Y >= 0 && X < n && Y < n && !line[Y * n + X] && e < d) { d = e; best = Y * n + X; }
        }
        if (best >= 0) return best;
      }
      return -1;
    }
    function build(from) {
      var id = parts.length + 1, cells = flood(from, id), inside = new Uint8Array(n * n), i, g, p, cx, cy, x0 = n, y0 = n, x1 = 0, y1 = 0, open = false, edge = cells;
      for (i = 0; i < cells.length; i++) { p = cells[i]; inside[p] = 1; cx = p % n; if (cx === 0 || cx === n - 1 || p < n || p >= n * (n - 1)) open = true; }
      function under(q) { if (line[q] && !inside[q]) { inside[q] = 1; edge.push(q); } }
      for (g = 0; g < GROW; g++) {                                          // the ink goes a little under the outline: no white rim
        var last = edge; edge = [];
        for (i = 0; i < last.length; i++) { p = last[i]; cx = p % n; if (cx > 0) under(p - 1); if (cx < n - 1) under(p + 1); if (p >= n) under(p - n); if (p < n * (n - 1)) under(p + n); }
        cells = cells.concat(edge);
      }
      for (i = 0; i < cells.length; i++) { cx = cells[i] % n; cy = (cells[i] - cx) / n; if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy; }
      var part = { open: open, seed: [from % n * CELL + 1, Math.floor(from / n) * CELL + 1], loops: contour(inside, n, cells).map(simplify),
        box: { x: x0 * CELL, y: y0 * CELL, w: (x1 - x0 + 1) * CELL, h: (y1 - y0 + 1) * CELL },
        has: function (px, py) { return px < 0 || py < 0 || px >= size || py >= size ? open : !!inside[(py >> 1) * n + (px >> 1)]; } };
      parts.push(part); return part;
    }
    return { at: function (px, py) {
      var cx = Math.max(0, Math.min(n - 1, px >> 1)), cy = Math.max(0, Math.min(n - 1, py >> 1)), from = free(cx, cy);
      return from < 0 ? null : owner[from] ? parts[owner[from] - 1] : build(from);
    } };
  }

  /* every border of the cells, holes too, as closed loops of cell corners */
  function contour(inside, n, cells) {
    var W = n + 1, next = {}, loops = [], i;
    function edge(a, b) { (next[a] = next[a] || []).push(b); }
    for (i = 0; i < cells.length; i++) {
      var p = cells[i], x = p % n, y = (p - x) / n, a = y * W + x;
      if (y === 0 || !inside[p - n]) edge(a, a + 1);
      if (x === n - 1 || !inside[p + 1]) edge(a + 1, a + 1 + W);
      if (y === n - 1 || !inside[p + n]) edge(a + 1 + W, a + W);
      if (x === 0 || !inside[p - 1]) edge(a + W, a);
    }
    Object.keys(next).forEach(function (k) {
      while (next[k].length) {
        var at = +k, loop = [];
        do { loop.push(at % W, Math.floor(at / W)); at = next[at].pop(); } while (at !== +k);
        loops.push(loop);
      }
    });
    return loops;
  }
  /* fewer points: at most 0.8 of a cell away from the real border, hidden under the outline */
  function simplify(loop) {
    var m = loop.length / 2, keep = new Uint8Array(m), far = 0, d = -1, i, stack, out = [];
    for (i = 1; i < m; i++) { var e = Math.hypot(loop[i * 2] - loop[0], loop[i * 2 + 1] - loop[1]); if (e > d) { d = e; far = i; } }
    keep[0] = keep[far] = 1; stack = [[0, far], [far, m]];
    while (stack.length) {
      var s = stack.pop(), a = s[0], b = s[1], ax = loop[a * 2], ay = loop[a * 2 + 1], bx = loop[b % m * 2] - ax, by = loop[b % m * 2 + 1] - ay, len = Math.hypot(bx, by) || 1, worst = 0, k = -1;
      for (i = a + 1; i < b; i++) { var o = Math.abs((loop[i * 2] - ax) * by - (loop[i * 2 + 1] - ay) * bx) / len; if (o > worst) { worst = o; k = i; } }
      if (worst > 0.8) { keep[k] = 1; stack.push([a, k], [k, b]); }
    }
    for (i = 0; i < m; i++) if (keep[i]) out.push(loop[i * 2] * CELL, loop[i * 2 + 1] * CELL);
    return out;
  }
  return { create: create };
});
