/* Hair proof — rules (pure: no DOM, no canvas; runs in the browser and in the Node tests).
   Spec: docs/specs/estudio-prova-do-cabelo.md. Throwaway page of the haircut module of the hair salon game.
   The stage is W x H units; angles in radians, 0 = right, PI/2 = down (screen axes).
   A strand keeps numbers only: root, real length, maximum, where it is combed to (aim) and how wet it is.
   Tools change those numbers; the drawing only reads them (points()). What shows of a coily strand is shorter
   than its real length when dry (shrinkage) and stretches when wet; the real length never changes with water. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.HairProof = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var W = 1000, H = 1250, PI = Math.PI;
  var HEAD = { cx: 500, cy: 540, rx: 185, ry: 212 };   // the skull of the painted clients (crown at cy - ry, chin near cy + ry)
  var MIN_LEN = 12, GROW = 160, STEP = 1 / 60, KEEP = 30, LEVELS = 16;
  var RADIUS = { comb: 70, water: 80, tonic: 80 };
  var SPRING = 80, DAMP = 12;
  /* n: points of the path; shrink: part of the length hidden when dry; bend: how fast the strand turns to where it
     is combed, dry and wet; fall: how much the tip hangs down whatever the combing (weight); sag: how much a wet
     strand hangs down instead of standing; dry: seconds to dry */
  var TYPES = {
    liso: { n: 10, len: 430, max: 560, shrink: 0, bend: 0.5, wetBend: 0.7, fall: 0.8, wetFall: 0.8, sag: 0, out: false, dry: 12 },
    crespo: { n: 7, len: 230, max: 320, shrink: 0.35, bend: 0.05, wetBend: 0.3, fall: 0, wetFall: 0.55, sag: 0, out: true, cone: 0.6, wetCone: 0.6, dry: 12 }
  };

  function random(seed) {   // mulberry32: the same seed gives the same hair
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function turn(to, from) { var d = (to - from) % (2 * PI); if (d > PI) d -= 2 * PI; if (d <= -PI) d += 2 * PI; return d; }
  function wrap(a) { return turn(a, 0); }
  function hairline(x) { var t = Math.min(1, Math.abs(x - HEAD.cx) / HEAD.rx); return HEAD.cy - HEAD.ry * (0.52 - 0.42 * t * t); }
  function onFace(x, y) {   // where hair may not lie: inside the face, under the brow
    var dx = (x - HEAD.cx) / (HEAD.rx * 0.98), dy = (y - HEAD.cy) / (HEAD.ry * 0.98);
    return dx * dx + dy * dy < 1 && y > HEAD.cy - HEAD.ry * 0.16;
  }

  function create(o) {
    o = o || {};
    var T = TYPES[o.type] || TYPES.liso, n = o.count || 160, rnd = random(o.seed || 1), i, k;
    var s = {
      type: TYPES[o.type] ? o.type : 'liso', T: T, n: n, N: T.n,
      rootX: new Float32Array(n), rootY: new Float32Array(n), out: new Float32Array(n), side: new Int8Array(n), layer: new Uint8Array(n), tone: new Uint8Array(n),
      len: new Float32Array(n), max: new Float32Array(n), aim: new Float32Array(n), aim0: new Float32Array(n), wet: new Float32Array(n), level: new Uint8Array(n),
      sway: new Float32Array(n), swayV: new Float32Array(n),
      pts: new Float32Array(n * T.n * 2), box: new Float32Array(n * 4), whole: new Float32Array(n), stale: new Uint8Array(n),
      flag: new Uint8Array(n), changed: [], pieces: [], history: [], pending: null, dirty: false, acc: 0
    };
    // roots: over the cap of the head, each new one as far as possible from the others (best of 12 tries)
    for (i = 0; i < n; i++) {
      var best = -1, bx = 0, by = 0;
      for (k = 0; k < 12; k++) {
        var x, y, tries = 0;
        do {
          var a = PI - 0.25 + rnd() * (PI + 0.5), r = 0.93 * Math.sqrt(0.08 + 0.92 * rnd());   // a little inside the rim: a painted skull is not an exact ellipse
          x = HEAD.cx + HEAD.rx * r * Math.cos(a); y = HEAD.cy + HEAD.ry * r * Math.sin(a);
        } while (y > hairline(x) && ++tries < 50);
        var near = 1e9;
        for (var j = 0; j < i; j++) { var d = (s.rootX[j] - x) * (s.rootX[j] - x) + (s.rootY[j] - y) * (s.rootY[j] - y); if (d < near) near = d; }
        if (near > best) { best = near; bx = x; by = y; }
      }
      s.rootX[i] = bx; s.rootY[i] = by;
      var nx = (bx - HEAD.cx) / HEAD.rx, ny = (by - HEAD.cy) / HEAD.ry;
      s.out[i] = Math.atan2(ny, nx);
      s.side[i] = bx >= HEAD.cx ? 1 : -1;
      s.layer[i] = (Math.sqrt(nx * nx + ny * ny) > 0.78 && i % 2 === 0) ? 0 : 1;   // 0 = behind the head, 1 = in front
      s.tone[i] = Math.floor(rnd() * 3);
      s.len[i] = T.len * (0.9 + 0.2 * rnd()); s.max[i] = T.max;
      s.aim[i] = s.aim0[i] = T.out ? s.out[i] + s.side[i] * 0.55 * Math.cos(s.out[i]) * Math.cos(s.out[i]) : PI / 2;   // coily: out of the head, the sides a little down, so the volume is round to the ears
      s.stale[i] = 1;
    }
    return s;
  }

  function shown(s, i) { return s.len[i] * (1 - s.T.shrink * (1 - s.level[i] / LEVELS)); }

  function trace(s, i) {
    var T = s.T, N = s.N, wet = s.level[i] / LEVELS, o = i * N * 2;
    // the path bends by length, not by point: N - 1 steps cover the longest the strand can be, and a shorter strand
    // stops on the way with the same shape, so a cut tip stays where the scissors passed
    var left = shown(s, i), full = s.max[i] * (1 - T.shrink * (1 - wet)) / (N - 1), st;
    var x = s.rootX[i], y = s.rootY[i], a = s.out[i], k = T.bend + (T.wetBend - T.bend) * wet;
    var combed = s.aim[i] + turn(PI / 2, s.aim[i]) * T.sag * wet;
    // coily hair grows out of the head and holds: comb and water turn it only so far from where it grows, so the volume stays round
    if (T.out) { var off = turn(combed, s.aim0[i]), cone = T.cone + (T.wetCone - T.cone) * wet; combed = s.aim0[i] + (off > cone ? cone : off < -cone ? -cone : off); }
    var down = turn(PI / 2, combed) * (T.fall + (T.wetFall - T.fall) * wet);   // wet hair is heavy: the tip hangs
    var x0 = x, y0 = y, x1 = x, y1 = y, whole = 0;
    s.pts[o] = x; s.pts[o + 1] = y;
    for (var j = 1; j < N; j++) {
      st = left > full ? full : left; left -= st;
      if (st <= 0) { s.pts[o + j * 2] = x; s.pts[o + j * 2 + 1] = y; continue; }
      var d = turn(combed + down * j / (N - 1) + s.sway[i], a);
      if (Math.abs(d) > PI - 0.02) d = s.side[i] * PI;   // straight back: go round by the side of the root
      a += d * k;
      var nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st;
      if (onFace(nx, ny)) { a = (x >= HEAD.cx ? 1 : -1) > 0 ? 0 : PI; nx = x + Math.cos(a) * st; ny = y; }   // slide out along the brow
      whole += Math.sqrt((nx - x) * (nx - x) + (ny - y) * (ny - y));
      x = nx; y = ny;
      s.pts[o + j * 2] = x; s.pts[o + j * 2 + 1] = y;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    s.box[i * 4] = x0; s.box[i * 4 + 1] = y0; s.box[i * 4 + 2] = x1; s.box[i * 4 + 3] = y1;
    s.whole[i] = whole; s.stale[i] = 0;
  }
  function points(s, i) { if (s.stale[i]) trace(s, i); return s.pts.subarray(i * s.N * 2, (i + 1) * s.N * 2); }
  function touch(s, i) { s.stale[i] = 1; if (!s.flag[i]) { s.flag[i] = 1; s.changed.push(i); } }
  function takeChanged(s) { var c = s.changed; s.changed = []; for (var k = 0; k < c.length; k++) s.flag[c[k]] = 0; return c; }
  function takePieces(s) { var p = s.pieces; s.pieces = []; return p; }

  // is any point of the path of strand i closer than r to the segment a-b?
  function close(s, i, ax, ay, bx, by, r) {
    if (s.stale[i]) trace(s, i);
    var b = i * 4;
    if (Math.min(ax, bx) - r > s.box[b + 2] || Math.max(ax, bx) + r < s.box[b] || Math.min(ay, by) - r > s.box[b + 3] || Math.max(ay, by) + r < s.box[b + 1]) return false;
    var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, o = i * s.N * 2;
    for (var j = 0; j < s.N; j++) {
      var px = s.pts[o + j * 2], py = s.pts[o + j * 2 + 1], t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      var ex = px - (ax + t * dx), ey = py - (ay + t * dy);
      if (ex * ex + ey * ey <= r * r) return true;
    }
    return false;
  }
  // where the segment a-b first crosses the path of strand i: part of the path walked (0 to 1), or -1; at = the crossing point
  function cross(s, i, ax, ay, bx, by, at) {
    if (s.stale[i]) trace(s, i);
    var b = i * 4;
    if (Math.min(ax, bx) > s.box[b + 2] || Math.max(ax, bx) < s.box[b] || Math.min(ay, by) > s.box[b + 3] || Math.max(ay, by) < s.box[b + 1]) return -1;
    var o = i * s.N * 2, ex = bx - ax, ey = by - ay, walked = 0;
    for (var j = 0; j < s.N - 1; j++) {
      var cx = s.pts[o + j * 2], cy = s.pts[o + j * 2 + 1], dx = s.pts[o + j * 2 + 2] - cx, dy = s.pts[o + j * 2 + 3] - cy;
      var den = dx * ey - dy * ex, seg = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(den) > 1e-9) {
        var t = ((ax - cx) * ey - (ay - cy) * ex) / den, u = ((ax - cx) * dy - (ay - cy) * dx) / den;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { at.x = cx + dx * t; at.y = cy + dy * t; at.a = Math.atan2(dy, dx); return s.whole[i] ? (walked + t * seg) / s.whole[i] : -1; }
      }
      walked += seg;
    }
    return -1;
  }

  function begin(s) { if (s.pending) end(s); s.pending = { len: new Float32Array(s.len), aim: new Float32Array(s.aim), wet: new Float32Array(s.wet) }; s.dirty = false; }
  function end(s) {
    if (s.pending && s.dirty) { s.history.push(s.pending); if (s.history.length > KEEP) s.history.shift(); }
    s.pending = null; s.dirty = false;
  }
  function undo(s) {
    if (s.pending) end(s);
    var h = s.history.pop(); if (!h) return false;
    s.len.set(h.len); s.aim.set(h.aim); s.wet.set(h.wet);
    for (var i = 0; i < s.n; i++) { s.level[i] = Math.ceil(s.wet[i] * LEVELS); s.sway[i] = 0; s.swayV[i] = 0; touch(s, i); }
    s.pieces = [];
    return true;
  }

  /* One move of a tool, from (ax, ay) to (bx, by); dt = seconds held, for the tools that work with time (tonic).
     Returns how many strands changed. */
  function apply(s, tool, ax, ay, bx, by, dt) {
    var n = 0, i, at = { x: 0, y: 0, a: 0 };
    if (tool === 'scissors') {
      if (ax === bx && ay === by) return 0;
      for (i = 0; i < s.n; i++) {
        var f = cross(s, i, ax, ay, bx, by, at); if (f < 0) continue;
        var cut = Math.max(MIN_LEN, s.len[i] * f);
        if (cut >= s.len[i] - 0.01) continue;
        if (s.pieces.length < 40) s.pieces.push({ x: at.x, y: at.y, a: at.a, len: shown(s, i) * (1 - f), wet: s.level[i] > LEVELS / 2, layer: s.layer[i], tone: s.tone[i] });
        s.len[i] = cut; s.swayV[i] += s.side[i] * 0.8; touch(s, i); n++;
      }
    } else if (tool === 'comb') {
      var dx = bx - ax, dy = by - ay; if (dx * dx + dy * dy < 1) return 0;
      var way = Math.atan2(dy, dx);
      for (i = 0; i < s.n; i++) {
        if (!close(s, i, ax, ay, bx, by, RADIUS.comb)) continue;
        var d = turn(way, s.aim[i]); if (Math.abs(d) < 0.001) continue;
        s.aim[i] = wrap(s.aim[i] + d * 0.5); s.swayV[i] += d > 0 ? 2.5 : -2.5; touch(s, i); n++;
      }
    } else if (tool === 'water') {
      for (i = 0; i < s.n; i++) {
        if (s.wet[i] >= 1 || !close(s, i, ax, ay, bx, by, RADIUS.water)) continue;
        s.wet[i] = 1; s.level[i] = LEVELS; touch(s, i); n++;
      }
    } else if (tool === 'tonic') {
      if (!(dt > 0)) return 0;
      for (i = 0; i < s.n; i++) {
        if (s.len[i] >= s.max[i] || !close(s, i, ax, ay, bx, by, RADIUS.tonic)) continue;
        s.len[i] = Math.min(s.max[i], s.len[i] + GROW * dt); touch(s, i); n++;
      }
    }
    if (n) s.dirty = true;
    return n;
  }

  // time: wet hair dries by the clock (the same on a slow device); moved hair swings and settles in fixed steps, at most two a call.
  function step(s, dt) {
    s.acc += dt;
    var steps = Math.min(2, Math.floor(s.acc / STEP + 1e-6));
    s.acc -= steps * STEP; if (s.acc > STEP || s.acc < 0) s.acc = 0;
    for (var i = 0; i < s.n; i++) {
      if (s.wet[i] > 0) {
        s.wet[i] = Math.max(0, s.wet[i] - dt / s.T.dry);
        var l = Math.ceil(s.wet[i] * LEVELS); if (l !== s.level[i]) { s.level[i] = l; touch(s, i); }
      }
    }
    for (var k = 0; k < steps; k++) {
      for (i = 0; i < s.n; i++) {
        if (s.sway[i] !== 0 || s.swayV[i] !== 0) {
          s.swayV[i] += (-SPRING * s.sway[i] - DAMP * s.swayV[i]) * STEP; s.sway[i] += s.swayV[i] * STEP;
          if (Math.abs(s.sway[i]) < 0.004 && Math.abs(s.swayV[i]) < 0.05) { s.sway[i] = 0; s.swayV[i] = 0; }
          touch(s, i);
        }
      }
    }
  }
  function moving(s) { for (var i = 0; i < s.n; i++) if (s.wet[i] > 0 || s.sway[i] !== 0 || s.swayV[i] !== 0) return true; return false; }
  function total(s) { var t = 0; for (var i = 0; i < s.n; i++) t += s.len[i]; return t; }
  function turned(s) { var t = 0; for (var i = 0; i < s.n; i++) if (s.aim[i] !== s.aim0[i]) t++; return t; }

  return { W: W, H: H, HEAD: HEAD, MIN_LEN: MIN_LEN, RADIUS: RADIUS, TYPES: TYPES, LEVELS: LEVELS,
    create: create, shown: shown, points: points, begin: begin, apply: apply, end: end, undo: undo, step: step,
    moving: moving, takeChanged: takeChanged, takePieces: takePieces, total: total, turned: turned };
});
