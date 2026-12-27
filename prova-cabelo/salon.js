/* Third hair proof — the page (spec docs/specs/estudio-prova-salao.md). Test page of the haircut module, off the shelf.
   No hair is drawn by code. Each client is a painting with very short hair; over it, the painting of the full hair (the
   girl's has her hairline under it, a painting of its own: her long hair is thin at the forehead). What is
   kept of a hair is one number for each strand: how far along the strand the scissors cut it. The screen is always made
   from those numbers: the full hair painting, seen through a mask that is whole up to each cut and fades at the end.
   Straight hair: a strand is a column, it hangs from top to bottom, and hair that is no longer joined to the hair on the head
   falls too. Coily hair: a strand grows outwards from the head, in every direction, so a cut makes the hair smaller.
   The scissors cut where the finger passes, the tonic makes the strands it rubs grow back, undo takes the last gesture back. */
(function () {
  'use strict';
  var d = document, $ = function (id) { return d.getElementById(id); };
  var T = function (pt, en, es) { return window.BolinhoIdioma ? window.BolinhoIdioma.t(pt, en, es) : pt; };
  var W = 1040, H = 1400, CELL = 4, GW = W / CELL, GH = H / CELL, N = GW * GH;
  var R = 30;                                              // half the width of the finger, in points of the painting
  var BAND = 10;                                           // the finger cuts a strand that has hair this close to it, along the strand
  var TIP = 12;                                            // the end that stays fades over this length
  var REACH = 6;                                           // a cut pulls the ends of this many strands on each side: a round corner, not a square one
  var UNCUT = 32000, BIG = 1e9;
  // Layers (fourth proof, spec docs/specs/estudio-prova-camadas.md): with data-layers="3" on the body each strand is three
  // layers, one behind the other, and one pass of the finger cuts one of them. Without the mark L is 1 and a stroke cuts all.
  var L = +(d.body.getAttribute('data-layers') || 1), THICK = [0, 0.5, 0.8, 1], NEAR = 40, HOLD = 24;   // THICK: how full the hair looks with 0 to 3 layers; NEAR: a pass this close to an earlier cut is a pass at the same place; HOLD: the finger has left a strand when it is this far beyond its own edge from it
  var GROW = 16;                                           // how much the tonic makes a strand grow each time the finger passes
  var KEEP = 10;                                           // gestures that can be undone
  var SCARE = 60;                                          // cells of hair cut from the top of the head in one gesture that startle the client
  var OH = 1600;                                           // how long the startled face stays, in ms
  var FALL = 900;                                          // how long a cut piece takes to fall and fade, in ms
  var LOW = 320;                                           // the line of the eyebrows: the hair that holds the rest is above it
  var SKIN = 40;                                           // coily hair: how far along a strand the outline of the head is
  var FOCUS = { x0: 150, y0: 70, x1: 890, y1: 860 };       // head and shoulders: what must be whole on the screen
  var CLIENTS = {
    girl: { kind: 'straight', body: 'client-girl-short', blink: 'client-girl-blink', oh: 'face-girl-oh', front: 'long-front', back: 'long-back', under: 'girl-hairline' },
    boy: { kind: 'coily', body: 'client-boy', blink: 'client-boy-blink', oh: 'face-boy-oh', front: 'coily-front', back: null, cx: 520, cy: 330 }
  };
  var stage = $('stage'), box = $('client'), bar = $('bar'), hint = $('hint');
  var back = box.querySelector('canvas.back'), front = box.querySelector('canvas.front'), fx = box.querySelector('canvas.fx.over'), fxb = box.querySelector('canvas.fx.behind');
  var bc = back.getContext('2d'), fc = front.getContext('2d'), xc = fx.getContext('2d'), xb = fxb.getContext('2d');
  var mark = new Uint8Array(N), queue = new Int32Array(N), gone = new Uint8Array(N), runAt = new Int32Array(GW + 1), run0 = new Int16Array(N), run1 = new Int16Array(N), runOf = new Int16Array(N), flag = new Uint8Array(512), todo = [], changed = [];
  var seenAt = new Int32Array(512), sample = 0;
  var shape = d.createElement('canvas');
  var view = { s: 1, x: 0, y: 0 }, down = false, finger = -1, px = 0, py = 0, pieces = [], running = false, last = 0;
  var step = 0, armed = [];                                // layers: the count of places the finger was at, and the strands under a pass
  var cur = null, name = 'girl', tool = 'scissors', gesture = null, face = 'calm', timer = 0;
  var stats = { paints: 0, dropped: 0, moves: 0, work: 0, worst: 0 };

  d.querySelectorAll('[data-t]').forEach(function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = T(p[0], p[1], p[2]); });
  d.querySelectorAll('[data-label]').forEach(function (el) { var p = el.getAttribute('data-label').split('|'); el.setAttribute('aria-label', T(p[0], p[1], p[2])); });

  function layout() {
    var sw = stage.clientWidth, sh = stage.clientHeight - bar.offsetHeight, fw = FOCUS.x1 - FOCUS.x0, fh = FOCUS.y1 - FOCUS.y0;
    view.s = Math.min(sw / fw, sh / fh);
    view.x = sw / 2 - (FOCUS.x0 + fw / 2) * view.s;
    view.y = Math.max(0, (sh - fh * view.s) / 2) - FOCUS.y0 * view.s;
    box.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.s + ')';
  }

  // a picture, in WebP; a device that cannot open WebP gets the PNG copy
  function load(file, into, done) {
    var img = into || new Image(), png = false;
    img.onload = function () { done(img); };
    img.onerror = function () { if (!png) { png = true; img.src = file + '.png'; } };
    img.src = file + '.webp';
  }
  function sheet(pic) { var c = d.createElement('canvas'); c.width = W; c.height = H; if (pic) c.getContext('2d').drawImage(pic, 0, 0, W, H); return c; }
  function small(c) {                                      // how solid the picture is in each cell: halved twice, each cell gets the mean of its 16 points
    var w = W, h = H, half, data, out = new Uint8Array(N), i;
    while (w > GW) { half = d.createElement('canvas'); half.width = w / 2; half.height = h / 2; half.getContext('2d').drawImage(c, 0, 0, w, h, 0, 0, w / 2, h / 2); c = half; w /= 2; h /= 2; }
    data = c.getContext('2d').getImageData(0, 0, GW, GH).data;
    for (i = 0; i < N; i++) out[i] = data[i * 4 + 3];
    return out;
  }

  // everything a client needs, made once from the paintings: where the hair is seen, which strand each cell belongs to and
  // how far along the strand it is, the cells of each strand, the hair that sits on the head
  function build(c) {
    var body = sheet(c.pics.body), all = sheet(null), x = all.getContext('2d'), a, ink, solid, i, j, k, gx, gy, s, o, dx, dy, r, n, edge, S;
    c.keep = [c.pics.back ? sheet(c.pics.back) : null, sheet(c.pics.under || c.pics.front)];
    if (c.pics.under) c.keep[1].getContext('2d').drawImage(c.pics.front, 0, 0, W, H);   // her hairline goes under the long hair, as part of it
    // what falls is hair: the full hair alone (the hairline under it goes without falling), and without the paint of the
    // colour of the skin it has here and there (an ear seen between the strands), which would fall as an ear
    c.loose = sheet(c.pics.front); a = c.loose.getContext('2d'); ink = a.getImageData(0, 0, W, H); solid = ink.data;
    for (i = 0; i < solid.length; i += 4) if (solid[i + 3] && solid[i] > 195 && solid[i + 1] > 140 && solid[i] - solid[i + 2] > 40) solid[i + 3] = 0;
    a.putImageData(ink, 0, 0);
    if (c.keep[0]) {                                       // hair behind the client is seen where the body does not cover it
      x.drawImage(c.keep[0], 0, 0); x.globalCompositeOperation = 'destination-out';
      [[0, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(function (p) { x.drawImage(body, p[0], p[1]); });   // two points wider: the soft rim of the outline is not hair
      x.globalCompositeOperation = 'source-over';
    }
    x.drawImage(c.keep[1], 0, 0);
    a = small(all); c.start = new Uint8Array(N);
    for (i = 0; i < N; i++) c.start[i] = a[i] > 40 ? 1 : 0;   // a faint rim is not hair
    x.clearRect(0, 0, W, H); if (c.keep[0]) x.drawImage(c.keep[0], 0, 0); x.drawImage(c.keep[1], 0, 0);
    a = small(all); ink = new Uint8Array(N);              // every cell with any paint of hair, seen or not, and two cells around it
    for (i = 0; i < N; i++) {
      if (!a[i]) continue; gx = i % GW; gy = (i - gx) / GW;
      for (j = -2; j <= 2; j++) for (k = -2; k <= 2; k++) if (gx + k >= 0 && gx + k < GW && gy + j >= 0 && gy + j < GH) ink[i + j * GW + k] = 1;
    }
    a = small(body); solid = new Uint8Array(N);
    for (i = 0; i < N; i++) solid[i] = a[i] > 200 ? 1 : 0;
    c.zone = new Uint8Array(N);                            // hair on the head: over the body, four cells inside its outline, above the eyebrows
    for (gy = 4; (gy + 0.5) * CELL < LOW; gy++) for (gx = 4; gx < GW - 4; gx++) {
      i = gy * GW + gx;
      if (c.start[i] && solid[i] && solid[i - 4] && solid[i + 4] && solid[i - 4 * GW] && solid[i + 4 * GW]) c.zone[i] = 1;
    }
    S = c.S = c.kind === 'coily' ? 256 : GW;
    c.slope = CELL; c.strandOf = new Int16Array(N); c.orderOf = new Float32Array(N); c.jit = new Float32Array(S * L);
    if (c.kind === 'coily') {
      edge = new Float32Array(S); c.edge = new Float32Array(S);
      for (s = 0; s < S; s++) {                            // how far from the middle of the head its outline is, along each strand
        a = s / S * 2 * Math.PI - Math.PI;
        for (r = 10; r < 420; r += 2) {
          gx = Math.floor((c.cx + Math.sin(a) * r) / CELL); gy = Math.floor((c.cy - Math.cos(a) * r) / CELL);
          if (gx < 0 || gx >= GW || gy < 0 || gy >= GH || !solid[gy * GW + gx]) break;
          edge[s] = r;
        }
      }
      for (s = 0; s < S; s++) { for (j = -3, o = 0; j <= 3; j++) o += edge[(s + j + S) % S]; c.edge[s] = o / 7; }
      for (i = 0; i < N; i++) {
        gx = i % GW; gy = (i - gx) / GW; dx = (gx + 0.5) * CELL - c.cx; dy = (gy + 0.5) * CELL - c.cy;
        s = Math.round((Math.atan2(dx, -dy) + Math.PI) / (2 * Math.PI) * S) % S;
        c.strandOf[i] = s; c.orderOf[i] = Math.max(1, Math.sqrt(dx * dx + dy * dy) - c.edge[s] + SKIN);
      }
      for (s = 0; s < S * L; s++) { k = Math.floor(s / L); c.jit[s] = 5 + 4 * Math.sin(k * 0.9) + 2 * Math.sin(k * 2.3 + 1) + (L > 1 ? 9 * Math.sin(s * 1.7 + (s % L) * 2.1) : 0); }
    } else {
      for (i = 0; i < N; i++) { gx = i % GW; c.strandOf[i] = gx; c.orderOf[i] = ((i - gx) / GW + 0.5) * CELL; }
      for (s = 0; s < S * L; s++) { k = Math.floor(s / L); c.jit[s] = 7 + 5 * Math.sin(k * 0.37) + 2 * Math.sin(k * 1.3 + 1) + 1.5 * Math.sin(k * 2.9 + 2); }   // each strand ends a little higher or lower
    }
    c.off = new Int32Array(S + 1); c.near = new Float32Array(S); c.far = new Float32Array(S);
    for (i = 0, n = 0; i < N; i++) if (ink[i]) { c.off[c.strandOf[i] + 1]++; n++; }
    for (s = 0; s < S; s++) { c.off[s + 1] += c.off[s]; c.near[s] = BIG; c.far[s] = 0; }
    c.list = new Int32Array(n); a = new Int32Array(S);
    for (i = 0; i < N; i++) if (ink[i]) {
      s = c.strandOf[i]; c.list[c.off[s] + a[s]++] = i; o = c.orderOf[i];
      if (o < c.near[s]) c.near[s] = o; if (o > c.far[s]) c.far[s] = o;
    }
    c.cut = new Int16Array(S * L); c.cut.fill(UNCUT);     // layer l of strand s is at s * L + l; layer 0 is the one in front
    c.turn = new Int8Array(S); c.turn.fill(-1); c.over = new Int32Array(S); c.wisp = new Float32Array(S);   // the layer this pass cuts in each strand, when the finger was last over it, and how full its wisp looks
    for (s = 0; s < S; s++) c.wisp[s] = 0.5 * Math.sin(s * 0.83 + 1) + 0.3 * Math.sin(s * 2.17) + 0.2 * Math.sin(s * 0.31 + 2);
    c.raw = new Uint8Array(N); c.raw.fill(255); c.m = new Uint8Array(N); c.m.fill(255);
    c.mask = d.createElement('canvas'); c.mask.width = GW; c.mask.height = GH; c.mc = c.mask.getContext('2d');
    c.img = c.mc.createImageData(GW, GH); for (i = 0; i < N; i++) c.img.data[i * 4 + 3] = 255;
    c.solid = new Uint8Array(c.start); c.grid = new Uint8Array(c.start); c.sig = new Int32Array(S); c.undo = [];
    if (c.kind === 'straight') { for (s = 0, a = []; s < S; s++) a.push(s); apply(c, a, false); }   // bits that hang from nothing are not shown
  }

  // straight hair: which stretches of hair are still joined to the hair on the head. A stretch is a run of hair down a strand
  // (a strand can have a gap, where the face or the neck is in front of it). It is held when it has hair on the head; a
  // stretch beside a joined one is joined when the two are side by side over five cells (20 points) or more: less than that
  // holds nothing. Leaves the stretches of each strand (run0 to run1, from runAt) and which of them are joined (mark)
  function joined(c) {
    var g = c.solid, z = c.zone, n = 0, m = 0, gx, gy, i, on, q, k, a, b;
    for (gx = 0; gx < GW; gx++) {
      runAt[gx] = m;
      for (gy = 0; gy < GH; gy++) {
        if (!g[gy * GW + gx]) continue;
        for (a = gy, on = 0; gy < GH && g[gy * GW + gx]; gy++) if (z[gy * GW + gx]) on++;
        run0[m] = a; run1[m] = gy - 1; runOf[m] = gx; mark[m] = on >= 2 ? 1 : 0; if (mark[m]) queue[n++] = m; m++;
      }
    }
    runAt[GW] = m;
    while (n) {
      q = queue[--n]; gx = runOf[q];
      for (i = -1; i <= 1; i += 2) {
        if (gx + i < 0 || gx + i >= GW) continue;
        for (k = runAt[gx + i]; k < runAt[gx + i + 1]; k++) {
          if (mark[k]) continue;
          a = run0[k] > run0[q] ? run0[k] : run0[q]; b = run1[k] < run1[q] ? run1[k] : run1[q];
          if (b - a >= 4) { mark[k] = 1; queue[n++] = k; }
        }
      }
    }
  }
  // is the cell at row gy of strand gx on joined hair, or on the rim of two cells around it?
  function held(gx, gy) {
    var x, k;
    for (x = gx < 2 ? 0 : gx - 2; x <= gx + 2 && x < GW; x++) for (k = runAt[x]; k < runAt[x + 1]; k++) if (mark[k] && gy >= run0[k] - 2 && gy <= run1[k] + 2) return true;
    return false;
  }

  // the strands in `list` changed: the mask of those strands and of their neighbours is made again from the cuts; in straight
  // hair, what is no longer joined to the head leaves the mask too (it is worked out again each time, the cuts stay as they
  // are); the two hair pictures are painted again where the mask changed and, with `fall`, what left the screen becomes a
  // piece that falls
  function level(c, s) { return c.cut[s] >= UNCUT ? BIG : c.cut[s] - c.jit[s]; }
  function least(c, s) { var v = c.cut[s * L], l; for (l = 1; l < L; l++) if (c.cut[s * L + l] < v) v = c.cut[s * L + l]; return v; }   // the shortest layer of a strand
  function apply(c, list, fall) {
    var S = c.S, ring = c.kind === 'coily', data = c.img.data, x0 = GW, y0 = GH, x1 = -1, y1 = -1, fx0 = GW, fy0 = GH, fx1 = -1, fy1 = -1, fell = 0, scare = 0, i, j, s, t, e, v, k, cell, old, gx, gy, l, sum, ends = [], thin = L > 1 && !ring;
    todo.length = 0;
    for (i = 0; i < list.length; i++) for (j = -REACH; j <= REACH; j++) {
      t = list[i] + j; if (ring) t = (t + S) % S; else if (t < 0 || t >= S) continue;
      if (!flag[t]) { flag[t] = 1; todo.push(t); }
    }
    for (i = 0; i < todo.length; i++) {
      s = todo[i];
      for (l = 0; l < L; l++) {
        e = BIG;
        for (j = -REACH; j <= REACH; j++) {                // no end is much longer than the ends beside it, layer by layer
          t = s + j; if (ring) t = (t + S) % S; else if (t < 0 || t >= S) continue;
          v = level(c, t * L + l) + (j < 0 ? -j : j) * c.slope; if (v < e) e = v;
        }
        ends[l] = e;
      }
      if (L > 1 && ring) {                                 // coily hair in layers gets shorter: its end is the mean of the ends of its layers
        for (l = 0, sum = 0, e = 0; l < L; l++) { if (ends[l] >= BIG) { sum++; e += c.far[s]; } else e += Math.min(ends[l], c.far[s]); }
        ends[0] = sum === L ? BIG : e / L;
      }
      for (k = c.off[s]; k < c.off[s + 1]; k++) {
        cell = c.list[k];
        for (l = 0, sum = 0; l < (ring ? 1 : L); l++) { e = ends[l]; if (e >= BIG) v = 255; else { v = (e - c.orderOf[cell]) / TIP; v = v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255); } sum += v; }
        if (L > 1 && !ring) {                               // straight hair in layers gets thinner: the fewer layers, the more it lets through, in wisps
          v = sum >= 128 ? 1 : 0; sum /= 255; l = Math.min(L - 1, Math.floor(sum)); e = THICK[l] + (THICK[l + 1] - THICK[l]) * (sum - l);
          e += c.wisp[s] * 1.3 * e * (1 - e); if (c.start[cell]) c.solid[cell] = v;   // it is hair, joined or not, while one layer is left
          v = Math.round(255 * (e < 0 ? 0 : e > 1 ? 1 : e));
        } else if (c.start[cell]) c.solid[cell] = v >= 128 ? 1 : 0;
        c.raw[cell] = v;
      }
    }
    if (!ring) {
      joined(c);
      for (s = 0; s < S; s++) {                            // where the joined hair of a strand changed, the strands beside it are looked at again
        for (k = runAt[s], v = 0; k < runAt[s + 1]; k++) if (mark[k]) v = (v * 31 + run0[k] * 512 + run1[k] + 1) | 0;
        if (v === c.sig[s]) continue;
        c.sig[s] = v;
        for (t = s < 2 ? 0 : s - 2; t <= s + 2 && t < S; t++) if (!flag[t]) { flag[t] = 1; todo.push(t); }
      }
    }
    for (i = 0; i < todo.length; i++) {
      s = todo[i]; flag[s] = 0;
      for (k = c.off[s]; k < c.off[s + 1]; k++) {
        cell = c.list[k]; v = c.raw[cell]; old = c.m[cell];
        gx = cell % GW; gy = (cell - gx) / GW;
        if (v && !ring && !held(gx, gy)) v = 0;
        if (v === old) continue;
        c.m[cell] = v; data[cell * 4 + 3] = v;
        if (gx < x0) x0 = gx; if (gx > x1) x1 = gx; if (gy < y0) y0 = gy; if (gy > y1) y1 = gy;
        if (v < old) { gone[cell] = thin ? Math.min(255, (old - v) * 3) : old - v; if (gx < fx0) fx0 = gx; if (gx > fx1) fx1 = gx; if (gy < fy0) fy0 = gy; if (gy > fy1) fy1 = gy; }
        if (!c.start[cell]) continue;
        if (thin) {                                         // thin hair is still hair: it is gone when its last layer is
          e = v && c.solid[cell] ? 1 : 0;
          if (c.grid[cell] && !e) { c.grid[cell] = 0; fell++; if (c.zone[cell]) scare++; } else if (!c.grid[cell] && e) c.grid[cell] = 1;
        }
        else if (old >= 128 && v < 128) { c.grid[cell] = 0; fell++; if (c.zone[cell]) scare++; }
        else if (old < 128 && v >= 128) c.grid[cell] = 1;
      }
    }
    if (x1 < 0) return;
    if (fall && (fell || (thin && fx1 >= 0))) drop(c, fx0, fy0, fx1, fy1);   // a layer that is cut drops a little hair too
    for (gy = fy0; gy <= fy1; gy++) for (gx = fx0; gx <= fx1; gx++) gone[gy * GW + gx] = 0;
    paint(c, x0, y0, x1, y1);
    if (!fall) return;
    stats.dropped += fell;
    if (gesture) { gesture.scare += scare; if (gesture.scare >= SCARE && !gesture.scared) { gesture.scared = true; startle(); } }
  }
  // the two hair pictures, painted again from the paintings as they came and the mask, in the cells from (x0, y0) to (x1, y1)
  function paint(c, x0, y0, x1, y1) {
    var rx = Math.max(0, x0 * CELL - 8), ry = Math.max(0, y0 * CELL - 8), rw = Math.min(W, (x1 + 1) * CELL + 8) - rx, rh = Math.min(H, (y1 + 1) * CELL + 8) - ry;
    var sx = Math.max(0, x0 - 3), sy = Math.max(0, y0 - 3), sw = Math.min(GW, x1 + 4) - sx, sh = Math.min(GH, y1 + 4) - sy;
    c.mc.putImageData(c.img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    [[bc, c.keep[0]], [fc, c.keep[1]]].forEach(function (on) {
      var h = on[0]; if (!on[1]) return;
      h.save(); h.beginPath(); h.rect(rx, ry, rw, rh); h.clip();
      h.clearRect(rx, ry, rw, rh); h.drawImage(on[1], rx, ry, rw, rh, rx, ry, rw, rh);
      h.globalCompositeOperation = 'destination-in';
      h.drawImage(c.mask, sx, sy, sw, sh, sx * CELL, sy * CELL, sw * CELL, sh * CELL);
      h.restore();
    });
    stats.paints++;
  }
  function paintAll(c) {
    c.mc.putImageData(c.img, 0, 0);
    [[bc, c.keep[0]], [fc, c.keep[1]]].forEach(function (on) {
      var h = on[0];
      h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, W, H); if (!on[1]) return;
      h.drawImage(on[1], 0, 0);
      h.globalCompositeOperation = 'destination-in'; h.drawImage(c.mask, 0, 0, GW, GH, 0, 0, W, H);
      h.globalCompositeOperation = 'source-over';
    });
    stats.paints++;
  }
  // what left the screen becomes a piece that falls: the hair in front of the client on the canvas over it, the hair behind
  // on the canvas behind, so that it passes behind the body
  function drop(c, x0, y0, x1, y1) {
    var gw, gh, sc, img, x, y;
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(GW - 1, x1 + 1); y1 = Math.min(GH - 1, y1 + 1);
    gw = x1 - x0 + 1; gh = y1 - y0 + 1;
    shape.width = gw; shape.height = gh; sc = shape.getContext('2d'); img = sc.createImageData(gw, gh);
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) img.data[((y - y0) * gw + x - x0) * 4 + 3] = gone[y * GW + x];
    sc.putImageData(img, 0, 0);
    pieces.push({ b: c.keep[0] ? part(c.keep[0], x0, y0, gw, gh) : null, f: part(c.loose, x0, y0, gw, gh), x: x0 * CELL, y: y0 * CELL, t: 0, turn: ((x0 + gw / 2) * CELL < W / 2 ? -1 : 1) * 0.25 * Math.min(1, gw * CELL / 240) });   // a thin strip falls straight, a whole lock turns a little
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  }
  function part(from, x0, y0, gw, gh) {
    var c = d.createElement('canvas'), pc;
    c.width = gw * CELL; c.height = gh * CELL; pc = c.getContext('2d');
    pc.drawImage(from, -x0 * CELL, -y0 * CELL);
    pc.globalCompositeOperation = 'destination-in'; pc.drawImage(shape, 0, 0, gw * CELL, gh * CELL);
    return c;
  }
  function frame(now) {
    var dt = last ? Math.min(now - last, 50) : 16, i, p, k;
    last = now;
    xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H);
    for (i = pieces.length - 1; i >= 0; i--) {
      p = pieces[i]; p.t += dt;
      if (p.t >= FALL) { pieces.splice(i, 1); continue; }
      k = p.t / FALL;
      [[xb, p.b], [xc, p.f]].forEach(function (on) {
        if (!on[1]) return;
        on[0].save();
        on[0].globalAlpha = 1 - k * k;
        on[0].translate(p.x + on[1].width / 2, p.y + on[1].height / 2 + 520 * k * k);
        on[0].rotate(p.turn * k);
        on[0].drawImage(on[1], -on[1].width / 2, -on[1].height / 2);
        on[0].restore();
      });
    }
    stats.paints++;
    if (pieces.length) requestAnimationFrame(frame); else running = false;
  }
  function still() { if (pieces.length) { pieces.length = 0; xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H); stats.paints++; } }

  // how far along its strand the place (x, y) is
  function along(c, x, y) {
    if (c.kind !== 'coily') return y;
    var dx = x - c.cx, dy = y - c.cy;
    return Math.max(1, Math.sqrt(dx * dx + dy * dy) - c.edge[Math.round((Math.atan2(dx, -dy) + Math.PI) / (2 * Math.PI) * c.S) % c.S] + SKIN);
  }
  function note(c, s) { if (gesture && !(s in gesture.old)) gesture.old[s] = c.cut[s]; }
  // the scissors at (x, y): every strand with hair under the finger, at the height of the finger along the strand, is cut there
  function snip(c, x, y) {
    var o = along(c, x, y), lvl = Math.max(1, Math.round(o)), ax = Math.max(0, Math.floor((x - R) / CELL)), bx = Math.min(GW - 1, Math.floor((x + R) / CELL));
    var ay = Math.max(0, Math.floor((y - R) / CELL)), by = Math.min(GH - 1, Math.floor((y + R) / CELL)), gx, gy, i, dx, dy, s;
    for (gy = ay; gy <= by; gy++) for (gx = ax; gx <= bx; gx++) {
      i = gy * GW + gx; if (!c.start[i] || !c.m[i]) continue;   // hair that is seen
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; if (dx * dx + dy * dy > R * R) continue;
      if (Math.abs(c.orderOf[i] - o) > BAND) continue;
      s = c.strandOf[i]; if (c.cut[s] <= lvl) continue;
      note(c, s); c.cut[s] = lvl; changed.push(s);
    }
  }
  // the scissors at (x, y) with layers: in every strand with hair under the finger this pass cuts one layer, the one most in
  // front that still has hair there. The pass of a strand lasts while the finger is over it; it ends when the finger leaves
  // the strand (by more than HOLD) or lifts, so going back and forth counts as passes and a finger that stays cuts no more
  function pass(c, x, y) {
    var o = along(c, x, y), lvl = Math.max(1, Math.round(o)), far = R + HOLD, ax = Math.max(0, Math.floor((x - far) / CELL)), bx = Math.min(GW - 1, Math.floor((x + far) / CELL));
    var ay = Math.max(0, Math.floor((y - far) / CELL)), by = Math.min(GH - 1, Math.floor((y + far) / CELL)), gx, gy, i, dx, dy, s, l, v;
    step++;
    for (gy = ay; gy <= by; gy++) for (gx = ax; gx <= bx; gx++) {
      i = gy * GW + gx;
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; v = dx * dx + dy * dy; if (v > far * far) continue;
      s = c.strandOf[i]; c.over[s] = step;                 // the finger is still at this strand, so a finger that rocks on one place does not start a new pass
      if (v > R * R) continue;
      if (!c.start[i] || !c.m[i]) continue;   // hair that is seen
      if (Math.abs(c.orderOf[i] - o) > BAND) continue;
      if (c.turn[s] < 0) {
        for (l = 0; l < L && c.cut[s * L + l] <= lvl + NEAR; l++) {}
        if (l === L) for (l = 0; l < L && c.cut[s * L + l] <= lvl; l++) {}   // every layer was cut about here: trim the front one that is still longer
        if (l === L) continue;
        c.turn[s] = l; armed.push(s);
      }
      v = s * L + c.turn[s]; if (c.cut[v] <= lvl) continue;
      note(c, v); c.cut[v] = lvl; changed.push(s);
    }
    for (i = armed.length - 1; i >= 0; i--) if (step - c.over[armed[i]] > 3) { c.turn[armed[i]] = -1; armed.splice(i, 1); }   // the finger left the strand
  }
  function rest(c) { while (armed.length) c.turn[armed.pop()] = -1; }   // no pass is going on
  // the tonic at (x, y): every cut strand that had hair under the finger grows a little, until it is whole again
  function grow(c, x, y) {
    var ax = Math.max(0, Math.floor((x - R) / CELL)), bx = Math.min(GW - 1, Math.floor((x + R) / CELL));
    var ay = Math.max(0, Math.floor((y - R) / CELL)), by = Math.min(GH - 1, Math.floor((y + R) / CELL)), gx, gy, i, dx, dy, s;
    var lone = -1, lo = c.S, hi = -1, a, b;
    sample++;
    for (gy = ay; gy <= by; gy++) for (gx = ax; gx <= bx; gx++) {
      i = gy * GW + gx; if (!c.start[i]) continue;
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; if (dx * dx + dy * dy > R * R) continue;
      s = c.strandOf[i];
      if (least(c, s) < UNCUT) more(c, s);
      if (!c.m[i] && least(c, s) - 16 > c.orderOf[i]) { if (c.orderOf[i] > lone) lone = c.orderOf[i]; if (s < lo) lo = s; if (s > hi) hi = s; }   // gone, and not by a cut of its own strand
    }
    if (lone < 0) return;
    // hair that fell because nothing held it, or that a cut next to it took along: the nearest strands cut above the finger grow
    for (a = lo; a >= 0 && least(c, a) >= lone; a--) {}
    for (b = hi; b < c.S && least(c, b) >= lone; b++) {}
    if (a >= 0 && (b >= c.S || lo - a <= b - hi)) for (i = 0; i <= 2 * REACH && a - i >= 0; i++) { if (least(c, a - i) < lone) more(c, a - i); }
    if (b < c.S && (a < 0 || b - hi <= lo - a)) for (i = 0; i <= 2 * REACH && b + i < c.S; i++) { if (least(c, b + i) < lone) more(c, b + i); }
  }
  function more(c, s) {
    var v, l, t;
    if (seenAt[s] === sample) return;
    seenAt[s] = sample;
    for (l = 0; l < L; l++) {                               // every cut layer of the strand grows
      t = s * L + l; if (c.cut[t] >= UNCUT) continue;
      note(c, t); v = Math.max(c.cut[t], c.near[s]) + GROW;
      c.cut[t] = v >= c.far[s] + 30 ? UNCUT : Math.round(v);
    }
    changed.push(s);
  }
  // the finger passes from (x0, y0) to (x1, y1), in points of the painting, with the tool in the hand
  function stroke(x0, y0, x1, y1) {
    var c = cur, cuts = tool === 'scissors', n = Math.max(1, Math.ceil(Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 8)), i;
    changed.length = 0;
    for (i = 1; i <= n; i++) (cuts ? L > 1 ? pass : snip : grow)(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n);
    if (!changed.length) return;
    apply(c, changed, cuts);
  }

  // a gesture: from the finger down to the finger up, or one tap on Again. Undo takes the last one back, up to KEEP of them
  function begin() { gesture = { old: {}, scare: 0, scared: false }; }
  function end() {
    var g = gesture, c = cur, s, any = false;
    gesture = null; rest(c); if (!g) return;
    for (s in g.old) { if (c.cut[s] !== g.old[s]) any = true; else delete g.old[s]; }
    if (any) { c.undo.push(g.old); if (c.undo.length > KEEP) c.undo.shift(); }
    buttons();
  }
  function stop() { var was = gesture && gesture.scared; if (!down) return; down = false; end(); if (was) startle(); }   // the gesture ends here; the startled face stays a moment after it
  function undo() {
    var c, old, list = [], s;
    stop(); c = cur; old = c.undo.pop();
    if (!old) return;
    for (s in old) { c.cut[s] = old[s]; list.push(Math.floor(s / L)); }
    still(); apply(c, list, false); buttons();
  }
  function again() {
    var c = cur, list = [], s;
    stop(); calm(); begin();
    for (s = 0; s < c.S * L; s++) if (c.cut[s] < UNCUT) { note(c, s); c.cut[s] = UNCUT; list.push(Math.floor(s / L)); }
    still(); if (list.length) apply(c, list, false);
    end();
  }
  function startle() { face = 'oh'; box.classList.add('oh'); clearTimeout(timer); timer = setTimeout(calm, OH); }
  function calm() { clearTimeout(timer); face = 'calm'; box.classList.remove('oh'); }
  function buttons() {
    $('undo').disabled = !cur || !cur.undo.length;
    $('scissors').setAttribute('aria-pressed', tool === 'scissors' ? 'true' : 'false');
    $('tonic').setAttribute('aria-pressed', tool === 'tonic' ? 'true' : 'false');
  }
  // the client in the chair: its three pictures and its hair, as it was left
  function show(who) {
    stop(); name = who; cur = CLIENTS[who];
    box.querySelectorAll('img').forEach(function (img) { img.hidden = img.getAttribute('data-who') !== who; });
    calm(); pieces.length = 0; xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H);
    paintAll(cur); buttons();
  }

  function unit(e) { return { x: (e.clientX - view.x) / view.s, y: (e.clientY - view.y) / view.s }; }
  function timed(f) { var t = performance.now(); f(); t = performance.now() - t; stats.work += t; stats.moves++; if (t > stats.worst) stats.worst = t; }
  stage.addEventListener('pointerdown', function (e) {
    if (!api.ready || !e.isPrimary || down) return;
    var p = unit(e); down = true; finger = e.pointerId; px = p.x; py = p.y; hint.hidden = true;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    begin();
    timed(function () { stroke(px, py, px, py); });
    e.preventDefault();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!down || e.pointerId !== finger) return;
    var p = unit(e);
    timed(function () { stroke(px, py, p.x, p.y); });
    px = p.x; py = p.y;
  });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    stage.addEventListener(n, function (e) { if (down && e.pointerId === finger) stop(); });
  });
  $('scissors').addEventListener('click', function () { tool = 'scissors'; buttons(); });
  $('tonic').addEventListener('click', function () { tool = 'tonic'; buttons(); });
  $('undo').addEventListener('click', function () { if (api.ready) undo(); });
  $('again').addEventListener('click', function () { if (api.ready) again(); });
  $('swap').addEventListener('click', function () { if (api.ready) show(name === 'girl' ? 'boy' : 'girl'); });
  window.addEventListener('resize', function () { stop(); layout(); });   // the points of the finger are no longer the same
  d.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function point(c, x, y) { return c.getImageData(Math.round(x), Math.round(y), 1, 1).data[3]; }
  var api = window.__salon = {
    ready: false,
    at: function (x, y) { return { x: view.x + x * view.s, y: view.y + y * view.s }; },
    count: function (x0, y0, x1, y1) {                     // cells of full hair whose middle is in the box (no box: all)
      var g = cur.grid, n = 0, gx, gy, cx, cy;
      for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {
        if (!g[gy * GW + gx]) continue;
        cx = (gx + 0.5) * CELL; cy = (gy + 0.5) * CELL;
        if (x0 === undefined || (cx >= x0 && cx < x1 && cy >= y0 && cy < y1)) n++;
      }
      return n;
    },
    alpha: function (x, y) { return Math.max(point(bc, x, y), point(fc, x, y)); },
    busy: function () { return running; },
    who: function () { return name; },
    face: function () { return face; },
    tool: function () { return tool; },
    undoable: function () { return cur.undo.length; },
    // what is kept of the hair in the chair: who it is and, for each strand (with layers: for each layer of it), where it was cut (0: not cut)
    state: function () { var out = [], s; for (s = 0; s < cur.S * L; s++) out.push(cur.cut[s] >= UNCUT ? 0 : cur.cut[s]); return { who: name, cut: out }; },
    restore: function (st) {
      var c = st && CLIENTS[st.who], list = [], s, v;
      if (!c || !st.cut || st.cut.length !== c.S * L) return false;
      if (st.who !== name) show(st.who);
      for (s = 0; s < c.S * L; s++) { v = st.cut[s] | 0; c.cut[s] = v > 0 && v < UNCUT ? v : UNCUT; if (s % L === 0) list.push(s / L); }
      c.undo.length = 0; still(); apply(c, list, false); buttons();
      return true;
    },
    stats: function () { return { paints: stats.paints, dropped: stats.dropped, moves: stats.moves, work: stats.work, worst: stats.worst }; }
  };

  layout();
  var waiting = 0;
  function want(c, key, into) { waiting++; load(c[key], into, function (img) { c.pics[key] = img; if (!--waiting) ready(); }); }
  function ready() { build(CLIENTS.girl); build(CLIENTS.boy); show('girl'); layout(); api.ready = true; }
  Object.keys(CLIENTS).forEach(function (who) {
    var c = CLIENTS[who];
    c.pics = {};
    ['body', 'blink', 'oh'].forEach(function (key) { want(c, key, box.querySelector('img.' + key + '[data-who="' + who + '"]')); });
    want(c, 'front'); if (c.back) want(c, 'back'); if (c.under) want(c, 'under');
  });
})();
