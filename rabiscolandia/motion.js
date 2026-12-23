/* Rabiscolândia — "✨ Dar vida", the pure part (no DOM; tested in Node). Spec: docs/specs/dar-vida.md.
   - MOTIONS and map(): where each point of a part goes at time t. One function for everything: painted pixels, live
     brushes, stickers and the outline all follow the same map, so a part never comes apart.
   - split(): which ink belongs together (each separate thing on the sheet becomes a part).
   - contour(): the outline of a part. magic(): which motion suits each part. readState(): checks what was saved. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DesenhoMotion = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TAU = Math.PI * 2;
  var MOTIONS = [
    { id: 'jump', icon: '🦘', pt: 'Pular', en: 'Jump', es: 'Saltar' },
    { id: 'dance', icon: '💃', pt: 'Dançar', en: 'Dance', es: 'Bailar' },
    { id: 'wave', icon: '👋', pt: 'Acenar', en: 'Wave', es: 'Saludar' },
    { id: 'spin', icon: '🌀', pt: 'Girar', en: 'Spin', es: 'Girar' },
    { id: 'pulse', icon: '💓', pt: 'Pulsar', en: 'Pulse', es: 'Latir' },
    { id: 'fly', icon: '🦋', pt: 'Voar', en: 'Fly', es: 'Volar' },
    { id: 'swim', icon: '🐟', pt: 'Nadar', en: 'Swim', es: 'Nadar' },
    { id: 'walk', icon: '🚶', pt: 'Passear', en: 'Walk', es: 'Pasear' },
    { id: 'jelly', icon: '🍮', pt: 'Tremer', en: 'Wobble', es: 'Temblar' }
  ];
  var KNOWN = {}; MOTIONS.forEach(function (m) { KNOWN[m.id] = 1; });

  function smooth(u) { return u * u * (3 - 2 * u); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* point (x, y) of a part whose resting box is b, at time t (seconds), with strength k (0 = resting, 1 = full).
     pivot: where a waving part is attached (default: middle of its base). */
  function map(id, x, y, b, t, k, pivot) {
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, base = b.y + b.h, size = clamp((b.w + b.h) / 2, 60, 420);
    var u, h, sx, sy, a, q, c, s;
    if (id === 'jump') {
      u = t / 0.95 % 1;                                                    // first 30 %: squash to gather speed; then the jump
      if (u < 0.3) { q = Math.sin(u / 0.3 * Math.PI); h = 0; sy = 1 - 0.2 * q; } else { q = (u - 0.3) / 0.7; h = 4 * q * (1 - q) * size * 0.42; sy = 1 + 0.12 * Math.sin(q * Math.PI); }
      sy = 1 + (sy - 1) * k; sx = 1 / sy;
      return [cx + (x - cx) * sx, base + (y - base) * sy - h * k];
    }
    if (id === 'dance') {
      q = (base - y) / Math.max(b.h, 1); s = Math.sin(t * 4.2); a = 1 - 0.07 * k * (0.5 - 0.5 * Math.cos(t * 8.4));
      return [x + s * k * size * 0.2 * (0.25 * q + 0.75 * q * q), base + (y - base) * a];
    }
    if (id === 'wave' || id === 'spin') {
      if (id === 'wave') { a = 0.38 * Math.sin(t * 6) * k; cx = pivot ? pivot.x : cx; cy = pivot ? pivot.y : base; } else a = spinAngle(t) * k;   // k below 1 only for an instant, while it starts
      c = Math.cos(a); s = Math.sin(a);
      return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
    }
    if (id === 'pulse') {                                                   // two quick beats and a rest, like a heart
      u = t / 1.15 % 1; q = 1 + k * 0.15 * (bump(u, 0.12) + 0.7 * bump(u, 0.36));
      return [cx + (x - cx) * q, cy + (y - cy) * q];
    }
    if (id === 'fly') {
      a = 0.1 * k * Math.sin(t * 1.7 + 0.6); c = Math.cos(a); s = Math.sin(a);
      return [cx + (x - cx) * c - (y - cy) * s + k * size * 0.32 * Math.sin(t * 1.1), cy + (x - cx) * s + (y - cy) * c - k * size * 0.24 * (0.5 - 0.5 * Math.cos(t * 2.2))];
    }
    if (id === 'swim') {
      q = (x - b.x) / Math.max(b.w, 1);
      return [x + k * size * 0.12 * Math.sin(t * 1.3), y + k * size * 0.11 * Math.sin(q * 5 - t * 6) * (0.45 + 0.55 * Math.abs(q - 0.5) * 2)];
    }
    if (id === 'walk') {                                                    // goes one way, turns around, comes back, with little steps
      u = (t / 5.2 + 0.25) % 1; var half = u < 0.5 ? u * 2 : 2 - u * 2;
      c = 1 + ((u < 0.5 ? 1 : -1) * turned(half) - 1) * k; h = Math.abs(Math.sin(t * 7)) * size * 0.06;
      return [cx + (x - cx) * c - k * size * 0.55 * Math.cos(half * Math.PI), y - h * k];
    }
    if (id === 'jelly') {
      q = 0.09 * k * Math.sin(t * 11) * (0.55 + 0.45 * Math.sin(t * 1.9)); a = (base - y) / Math.max(b.h, 1);
      return [cx + (x - cx) * (1 + q) + k * size * 0.03 * Math.sin(t * 13) * a, base + (y - base) * (1 - q)];
    }
    return [x, y];
  }
  function spinAngle(t) { return t / 3.6 % 1 * TAU; }
  function bump(u, at) { var d = Math.abs(u - at) / 0.12; return d < 1 ? 0.5 + 0.5 * Math.cos(d * Math.PI) : 0; }
  function turned(h) { return smooth(Math.min(1, h / 0.12, (1 - h) / 0.12)); }   // 1 on the way; thin as paper at both ends, where it turns around

  /* a picture can only be drawn with straight transforms: bending motions are drawn in thin slices */
  function slices(id) { return id === 'dance' ? 'rows' : id === 'swim' ? 'columns' : ''; }

  /* ---------- which ink belongs together ----------
     ink: Uint8Array w × h (1 = ink). gap: how many empty cells may separate strokes of the same thing. Returns
     { count, owner }: owner[cell] = number of the part, or -1. The space enclosed by a part belongs to it (an eye goes with
     the face). More than max parts: the smallest ones join the nearest bigger one. */
  function split(ink, w, h, gap, max) {
    var n = w * h, fat = ink, i, j, g;
    for (g = 0; g < gap; g++) fat = grow(fat, w, h);
    var owner = new Int16Array(n).fill(-1), parts = [], queue = new Int32Array(n);
    for (i = 0; i < n; i++) if (fat[i] && owner[i] < 0 && parts.length < 32000) {
      var id = parts.length, head = 0, tail = 0, P = { x0: w, y0: h, x1: 0, y1: 0, area: 0 };
      queue[tail++] = i; owner[i] = id;
      while (head < tail) {
        var p = queue[head++], x = p % w, y = (p - x) / w; P.area++;
        if (x < P.x0) P.x0 = x; if (x > P.x1) P.x1 = x; if (y < P.y0) P.y0 = y; if (y > P.y1) P.y1 = y;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = x + dx, ny = y + dy, q = ny * w + nx;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h && fat[q] && owner[q] < 0) { owner[q] = id; queue[tail++] = q; }
        }
      }
      parts.push(P);
    }
    // what is enclosed: empty space that cannot reach the border belongs to the part around it
    var out = new Uint8Array(n), head2 = 0, tail2 = 0;
    function open(p) { if (!out[p] && owner[p] < 0) { out[p] = 1; queue[tail2++] = p; } }
    for (i = 0; i < w; i++) { open(i); open((h - 1) * w + i); }
    for (j = 0; j < h; j++) { open(j * w); open(j * w + w - 1); }
    while (head2 < tail2) { var o = queue[head2++], ox = o % w; if (ox > 0) open(o - 1); if (ox < w - 1) open(o + 1); if (o >= w) open(o - w); if (o < n - w) open(o + w); }
    var into = parts.map(function (_, k) { return k; });
    function top(k) { while (into[k] !== k) k = into[k]; return k; }
    for (j = 0; j < h; j++) {
      var last = -1;
      for (i = 0; i < w; i++) {
        var c = j * w + i;
        if (out[c]) { last = -1; continue; }
        if (owner[c] >= 0) {
          var me = top(owner[c]);
          // side by side without open air between them: the bigger one is around the smaller one
          if (last >= 0 && top(last) !== me) { var ot = top(last), big = size(parts[ot]) >= size(parts[me]) ? ot : me, small = big === ot ? me : ot; into[small] = big; join(parts[big], parts[small]); }
          last = owner[c];
        } else if (last >= 0) owner[c] = last;
      }
    }
    var alive = parts.map(function (_, k) { return k; }).filter(function (k) { return into[k] === k; });
    alive.sort(function (a, b) { return parts[b].area - parts[a].area; });
    alive.slice(max).forEach(function (k) {
      var best = alive[0], d = Infinity;
      alive.slice(0, max).forEach(function (m) { var e = gapBetween(parts[k], parts[m]); if (e < d) { d = e; best = m; } });
      into[k] = best;
    });
    var number = {}, keep = alive.slice(0, max).sort(function (a, b) { return a - b; });
    keep.forEach(function (k, m) { number[k] = m; });
    for (i = 0; i < n; i++) if (owner[i] >= 0) owner[i] = number[top(owner[i])];
    return { count: keep.length, owner: owner };
  }
  function size(p) { return (p.x1 - p.x0 + 1) * (p.y1 - p.y0 + 1); }
  function join(a, b) { a.x0 = Math.min(a.x0, b.x0); a.y0 = Math.min(a.y0, b.y0); a.x1 = Math.max(a.x1, b.x1); a.y1 = Math.max(a.y1, b.y1); a.area += b.area; }
  function gapBetween(a, b) { return Math.max(0, a.x0 - b.x1, b.x0 - a.x1) + Math.max(0, a.y0 - b.y1, b.y0 - a.y1); }
  function grow(src, w, h) {
    var r = new Uint8Array(src);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (src[y * w + x]) { if (x > 0) r[y * w + x - 1] = 1; if (x < w - 1) r[y * w + x + 1] = 1; if (y > 0) r[(y - 1) * w + x] = 1; if (y < h - 1) r[(y + 1) * w + x] = 1; }
    return r;
  }

  /* outline of part id as polygons in cell units: [[x0, y0, x1, y1, …], …] (a part made of loose pieces has several) */
  function contour(owner, id, w, h) {
    function has(x, y) { return x >= 0 && y >= 0 && x < w && y < h && owner[y * w + x] === id; }
    var next = {}, x, y, W = w + 1, polys = [];
    function edge(x0, y0, x1, y1) { var k = y0 * W + x0; (next[k] = next[k] || []).push(y1 * W + x1); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (has(x, y)) {   // walk with the part on the right hand side
      if (!has(x, y - 1)) edge(x, y, x + 1, y);
      if (!has(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
      if (!has(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
      if (!has(x - 1, y)) edge(x, y + 1, x, y);
    }
    Object.keys(next).forEach(function (start) {
      while (next[start] && next[start].length) {
        var p = +start, poly = [], area = 0, guard = 4 * w * h + 8;
        do {
          var to = next[p].pop(), ax = p % W, ay = (p - ax) / W, bx = to % W, by = (to - bx) / W, m = poly.length;
          area += ax * by - bx * ay;
          if (m >= 4 && (poly[m - 2] - poly[m - 4]) * (by - ay) === (poly[m - 1] - poly[m - 3]) * (bx - ax) && ((poly[m - 2] === ax && poly[m - 1] === ay))) { poly[m - 2] = bx; poly[m - 1] = by; } else { if (!m) poly.push(ax, ay); poly.push(bx, by); }
          p = to;
        } while (p !== +start && next[p] && next[p].length && guard--);
        if (area > 0) polys.push(poly);                               // the other direction is a hole: it stays with the part
      }
    });
    return polys;
  }
  function insideOne(p, x, y) {
    var r = false;
    for (var i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r;
    return r;
  }
  function inside(polys, x, y) { return polys.some(function (p) { return insideOne(p, x, y); }); }

  /* ---------- ✨ magic: a motion that suits each part (always the same for the same drawing) ---------- */
  function magic(boxes, area) {
    var big = 0, near = ['pulse', 'jump', 'jelly', 'wave'], high = ['fly', 'pulse'], a = 0, b = 0;
    boxes.forEach(function (o, i) { if (o.w * o.h > boxes[big].w * boxes[big].h) big = i; });
    return boxes.map(function (o, i) {
      if (i === big) return 'dance';
      var round = o.w / o.h > 0.72 && o.w / o.h < 1.4, up = o.y + o.h / 2 < area.y + area.h * 0.36;
      if (up) return round && o.w > area.w * 0.05 ? 'spin' : high[a++ % 2];
      return near[b++ % 4];
    });
  }

  /* ---------- what is saved inside the drawing ----------
     { all: 'magic' | motion | null, parts: [{ motion, tap: [x, y] } | { motion, loop: [x, y, …] } | { motion, shapes: [i, …] }] } */
  function numbers(l, min) { return Array.isArray(l) && l.length >= min && l.length <= 4000 && l.every(function (v) { return typeof v === 'number' && isFinite(v); }); }
  function readState(v) {
    if (!v || typeof v !== 'object') return null;
    var all = v.all === 'magic' || KNOWN[v.all] ? v.all : null;
    var parts = (Array.isArray(v.parts) ? v.parts : []).filter(function (p) {
      return p && (KNOWN[p.motion] || p.motion === 'still') && (numbers(p.tap, 2) || (numbers(p.loop, 6) && p.loop.length % 2 === 0) || numbers(p.shapes, 1));
    }).slice(0, 24).map(function (p) { return p.shapes ? { motion: p.motion, shapes: p.shapes } : p.loop ? { motion: p.motion, loop: p.loop } : { motion: p.motion, tap: p.tap }; });
    return all || parts.length ? { all: all, parts: parts } : null;
  }

  return { MOTIONS: MOTIONS, KNOWN: KNOWN, map: map, slices: slices, split: split, contour: contour, inside: inside, magic: magic, readState: readState };
});
