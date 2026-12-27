/* Painted hair proof — the page (spec docs/specs/estudio-prova-cabelo-pintado.md). Throwaway test page of the haircut module.
   No hair is drawn by code here. The girl is a painting with her hair tied; over her, two more paintings: her long hair
   (one part in front of her, one part behind her shoulders). The finger is the scissors: it rubs the long hair out where
   it passes, and the piece that is no longer joined to the head falls. A grid of cells says where long hair is still seen.
   Over the top of the head the scissors do not cut: there the hair is held by the head. */
(function () {
  'use strict';
  var d = document, $ = function (id) { return d.getElementById(id); };
  var T = function (pt, en, es) { return window.BolinhoIdioma ? window.BolinhoIdioma.t(pt, en, es) : pt; };
  var W = 1040, H = 1400, CELL = 4, GW = W / CELL, GH = H / CELL;
  var R = 18;                                              // half the width of the cut, in points of the painting
  var FOCUS = { x0: 150, y0: 70, x1: 890, y1: 860 };       // head and shoulders: what must be whole on the screen
  var SCALP = { cx: 520, cy: 330, rx: 170, ry: 215, low: 250 };   // hair over this part of the head holds the rest
  var FALL = 900;                                          // how long a cut piece takes to fall and fade, in ms
  var stage = $('stage'), girl = $('girl'), bar = $('bar'), hint = $('hint');
  var back = girl.querySelector('canvas.back'), front = girl.querySelector('canvas.front'), fx = girl.querySelector('canvas.fx');
  var bc = back.getContext('2d'), fc = front.getContext('2d'), xc = fx.getContext('2d');
  var pics = {}, grid = new Uint8Array(GW * GH), start = null, painted = null, mark = new Uint8Array(GW * GH), queue = new Int32Array(GW * GH);
  var scalp = new Path2D();                                // all the painting but the top of the head: where the scissors may cut
  scalp.rect(0, 0, W, H);
  (function () { var a = Math.asin((SCALP.low - SCALP.cy) / SCALP.ry); scalp.moveTo(SCALP.cx - SCALP.rx * Math.cos(a), SCALP.low); scalp.ellipse(SCALP.cx, SCALP.cy, SCALP.rx, SCALP.ry, 0, Math.PI - a, a + 2 * Math.PI); scalp.closePath(); })();
  var shape = d.createElement('canvas'), body = d.createElement('canvas');   // body: her picture kept ready, so that a lock that falls does not wait for it to be opened again
  var part = new Uint8Array(GW * GH), AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  var view = { s: 1, x: 0, y: 0 }, down = false, px = 0, py = 0, pieces = [], running = false;
  var stats = { paints: 0, dropped: 0, fallMs: FALL, moves: 0, work: 0, worst: 0 };

  d.querySelectorAll('[data-t]').forEach(function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = T(p[0], p[1], p[2]); });

  function layout() {
    var sw = stage.clientWidth, sh = stage.clientHeight - bar.offsetHeight, fw = FOCUS.x1 - FOCUS.x0, fh = FOCUS.y1 - FOCUS.y0;
    view.s = Math.min(sw / fw, sh / fh);
    view.x = sw / 2 - (FOCUS.x0 + fw / 2) * view.s;
    view.y = Math.max(0, (sh - fh * view.s) / 2) - FOCUS.y0 * view.s;
    girl.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.s + ')';
  }

  // a picture, in WebP; a device that cannot open WebP gets the PNG copy
  function load(name, into, done) {
    var img = into || new Image(), png = false;
    img.onload = function () { done(img); };
    img.onerror = function () { if (!png) { png = true; img.src = name + '.png'; } };
    img.src = name + '.webp';
  }

  // where long hair is seen: in front of her, or behind her where her body does not cover it
  function seen() {
    var c = d.createElement('canvas'), x = c.getContext('2d'), w = W, h = H, half, hx, data, i;
    c.width = W; c.height = H;
    body.width = W; body.height = H; body.getContext('2d').drawImage(pics.body, 0, 0, W, H);
    x.drawImage(pics.back, 0, 0, W, H);
    x.globalCompositeOperation = 'destination-out';         // her body, two points wider: the soft rim of her outline is not hair
    [[0, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(function (o) { x.drawImage(body, o[0], o[1]); });
    x.globalCompositeOperation = 'source-over'; x.drawImage(pics.front, 0, 0, W, H);
    while (w > GW) {                                       // halved twice: each cell gets the mean of its 16 points
      half = d.createElement('canvas'); half.width = w / 2; half.height = h / 2; hx = half.getContext('2d');
      hx.drawImage(c, 0, 0, w, h, 0, 0, w / 2, h / 2); c = half; x = hx; w /= 2; h /= 2;
    }
    data = x.getImageData(0, 0, GW, GH).data;
    start = new Uint8Array(GW * GH);
    for (i = 0; i < start.length; i++) start[i] = data[i * 4 + 3] > 40 ? 1 : 0;   // a faint rim is not hair
    painted = start.slice();
    grid.set(start); loose().forEach(function (c) { start[c] = 0; });   // wisps too thin to hold anything are not counted: they go with the lock beside them
  }
  function reset() {
    bc.globalCompositeOperation = fc.globalCompositeOperation = 'source-over';
    bc.clearRect(0, 0, W, H); bc.drawImage(pics.back, 0, 0, W, H);
    fc.clearRect(0, 0, W, H); fc.drawImage(pics.front, 0, 0, W, H);
    grid.set(start); pieces.length = 0; xc.clearRect(0, 0, W, H); stats.paints++;
  }

  function held(gx, gy) {
    var x = (gx + 0.5) * CELL, y = (gy + 0.5) * CELL, ex = (x - SCALP.cx) / SCALP.rx, ey = (y - SCALP.cy) / SCALP.ry;
    return y < SCALP.low && ex * ex + ey * ey <= 1;
  }
  function thick(c) {                                      // a cell with hair two cells deep all around it: a join of less than five cells (20 points) holds nothing
    var gx = c % GW, gy = (c - gx) / GW, x, y;
    if (gx < 2 || gx > GW - 3 || gy < 2 || gy > GH - 3) return false;
    for (y = -2; y <= 2; y++) for (x = -2; x <= 2; x++) if (!grid[c + y * GW + x]) return false;
    return true;
  }
  // the cells of long hair that are no longer joined to the hair on the head. Joined: through thick hair, side by side;
  // the rim of thick hair (two cells around it) stays with it
  function loose() {
    var n = 0, i, j, gx, gy, c, k, out = [];
    mark.fill(0);
    for (gy = 0; gy * CELL < SCALP.low; gy++) for (gx = 0; gx < GW; gx++) { i = gy * GW + gx; if (grid[i] && held(gx, gy)) { mark[i] = 1; queue[n++] = i; } }
    while (n) {
      c = queue[--n]; gx = c % GW;
      if (gx > 0) { k = c - 1; if (grid[k] && !mark[k] && thick(k)) { mark[k] = 1; queue[n++] = k; } }
      if (gx < GW - 1) { k = c + 1; if (grid[k] && !mark[k] && thick(k)) { mark[k] = 1; queue[n++] = k; } }
      if (c >= GW) { k = c - GW; if (grid[k] && !mark[k] && thick(k)) { mark[k] = 1; queue[n++] = k; } }
      if (c < GW * (GH - 1)) { k = c + GW; if (grid[k] && !mark[k] && thick(k)) { mark[k] = 1; queue[n++] = k; } }
    }
    for (i = 0; i < grid.length; i++) {
      if (!grid[i] || mark[i]) continue;
      gx = i % GW; gy = (i - gx) / GW;
      for (j = -2, k = 0; j <= 2 && !k; j++) for (c = -2; c <= 2 && !k; c++) {
        if (gx + c >= 0 && gx + c < GW && gy + j >= 0 && gy + j < GH && mark[(gy + j) * GW + gx + c]) k = 1;
      }
      if (!k) out.push(i);
    }
    return out;
  }
  // the loose cells leave the two paintings and become one piece that falls. The piece takes four cells more around it where
  // no long hair is seen (hair hidden behind her, or already cut), so that its rim is her outline and not the squares of the grid.
  function drop(cells) {
    var x0 = GW, y0 = GH, x1 = 0, y1 = 0, all = cells.slice(), from = 0, to, round, i, j, gx, gy, nx, ny, n, c, pc, gw, gh, sc, img;
    part.fill(0);
    for (i = 0; i < cells.length; i++) part[cells[i]] = 1;
    for (round = 0; round < 4; round++) {
      to = all.length;
      for (i = from; i < to; i++) {
        gx = all[i] % GW; gy = (all[i] - gx) / GW;
        for (j = 0; j < 8; j++) {
          nx = gx + AROUND[j][0]; ny = gy + AROUND[j][1]; n = ny * GW + nx;
          if (nx >= 0 && nx < GW && ny >= 0 && ny < GH && !grid[n] && !part[n]) { part[n] = 1; all.push(n); }
        }
      }
      from = to;
    }
    for (i = 0; i < all.length; i++) { gx = all[i] % GW; gy = (all[i] - gx) / GW; if (gx < x0) x0 = gx; if (gx > x1) x1 = gx; if (gy < y0) y0 = gy; if (gy > y1) y1 = gy; }
    // the shape of the piece, one point for each cell, then used four times bigger: one drawing instead of thousands of squares
    gw = x1 - x0 + 1; gh = y1 - y0 + 1;
    shape.width = gw; shape.height = gh; sc = shape.getContext('2d'); img = sc.createImageData(gw, gh);
    for (i = 0; i < all.length; i++) { gx = all[i] % GW; gy = (all[i] - gx) / GW; img.data[((gy - y0) * gw + gx - x0) * 4 + 3] = 255; grid[all[i]] = 0; }
    sc.putImageData(img, 0, 0);
    c = d.createElement('canvas'); c.width = gw * CELL; c.height = gh * CELL; pc = c.getContext('2d'); pc.imageSmoothingEnabled = false;
    pc.drawImage(back, -x0 * CELL, -y0 * CELL);
    pc.globalCompositeOperation = 'destination-out'; pc.drawImage(body, -x0 * CELL, -y0 * CELL);   // what her body hid stays hidden
    pc.globalCompositeOperation = 'source-over'; pc.drawImage(front, -x0 * CELL, -y0 * CELL);
    pc.globalCompositeOperation = 'destination-in'; pc.drawImage(shape, 0, 0, gw * CELL, gh * CELL);
    [bc, fc].forEach(function (h) {
      h.save(); h.imageSmoothingEnabled = false; h.globalCompositeOperation = 'destination-out';
      h.drawImage(shape, x0 * CELL, y0 * CELL, gw * CELL, gh * CELL); h.restore();
    });
    pieces.push({ c: c, x: x0 * CELL, y: y0 * CELL, t: 0, turn: (x0 * CELL + c.width / 2 < W / 2 ? -1 : 1) * 0.25 });
    stats.dropped += cells.length;
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  }
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(now - last, 50) : 16, i, p, k;
    last = now;
    xc.clearRect(0, 0, W, H);
    for (i = pieces.length - 1; i >= 0; i--) {
      p = pieces[i]; p.t += dt;
      if (p.t >= FALL) { pieces.splice(i, 1); continue; }
      k = p.t / FALL;
      xc.save();
      xc.globalAlpha = 1 - k * k;
      xc.translate(p.x + p.c.width / 2, p.y + p.c.height / 2 + 520 * k * k);
      xc.rotate(p.turn * k);
      xc.drawImage(p.c, -p.c.width / 2, -p.c.height / 2);
      xc.restore();
    }
    stats.paints++;
    if (pieces.length) requestAnimationFrame(frame); else running = false;
  }

  // the scissors pass from (x0, y0) to (x1, y1), in points of the painting
  function cut(x0, y0, x1, y1) {
    var gx0 = Math.max(0, Math.floor((Math.min(x0, x1) - R) / CELL) - 1), gx1 = Math.min(GW - 1, Math.floor((Math.max(x0, x1) + R) / CELL) + 1);
    var gy0 = Math.max(0, Math.floor((Math.min(y0, y1) - R) / CELL) - 1), gy1 = Math.min(GH - 1, Math.floor((Math.max(y0, y1) + R) / CELL) + 1);
    var dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy, near = R + CELL * 0.71, hit = false, changed = false, gx, gy, i, cx, cy, t, ex, ey, dist, cells;
    for (gy = gy0; gy <= gy1; gy++) for (gx = gx0; gx <= gx1; gx++) {
      i = gy * GW + gx; if (!painted[i] || held(gx, gy)) continue;
      cx = (gx + 0.5) * CELL; cy = (gy + 0.5) * CELL;
      t = len ? Math.max(0, Math.min(1, ((cx - x0) * dx + (cy - y0) * dy) / len)) : 0;
      ex = cx - x0 - dx * t; ey = cy - y0 - dy * t; dist = Math.sqrt(ex * ex + ey * ey);
      if (dist <= near) hit = true;
      if (dist <= R && grid[i]) { grid[i] = 0; changed = true; }   // rubbed out in the painting: no longer hair, and it joins nothing
    }
    if (!hit) return;                                      // no long hair there: nothing to do
    [bc, fc].forEach(function (c) {
      c.save(); c.clip(scalp, 'evenodd');
      c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = R * 2;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + 0.01, y1); c.stroke();
      c.restore();
    });
    stats.paints++;
    if (changed) { cells = loose(); if (cells.length) drop(cells); }
  }

  function unit(e) { return { x: (e.clientX - view.x) / view.s, y: (e.clientY - view.y) / view.s }; }
  function timed(f) { var t = performance.now(); f(); t = performance.now() - t; stats.work += t; stats.moves++; if (t > stats.worst) stats.worst = t; }
  stage.addEventListener('pointerdown', function (e) {
    if (!api.ready || !e.isPrimary) return;
    var p = unit(e); down = true; px = p.x; py = p.y; hint.hidden = true;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    timed(function () { cut(px, py, px, py); });
    e.preventDefault();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!down || !e.isPrimary) return;
    var p = unit(e);
    timed(function () { cut(px, py, p.x, p.y); });
    px = p.x; py = p.y;
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { stage.addEventListener(n, function (e) { if (e.isPrimary) down = false; }); });
  $('again').addEventListener('click', function () { if (api.ready) reset(); });
  window.addEventListener('resize', layout);
  d.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function point(c, x, y) { return c.getImageData(Math.round(x), Math.round(y), 1, 1).data[3]; }
  var api = window.__painted = {
    ready: false,
    at: function (x, y) { return { x: view.x + x * view.s, y: view.y + y * view.s }; },
    count: function (x0, y0, x1, y1) {                     // cells of long hair whose middle is in the box (no box: all)
      var n = 0, gx, gy, cx, cy;
      for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {
        if (!grid[gy * GW + gx]) continue;
        cx = (gx + 0.5) * CELL; cy = (gy + 0.5) * CELL;
        if (x0 === undefined || (cx >= x0 && cx < x1 && cy >= y0 && cy < y1)) n++;
      }
      return n;
    },
    alpha: function (x, y) { return Math.max(point(bc, x, y), point(fc, x, y)); },
    busy: function () { return running; },
    stats: function () { return { paints: stats.paints, dropped: stats.dropped, fallMs: stats.fallMs, moves: stats.moves, work: stats.work, worst: stats.worst }; }
  };

  layout();
  var waiting = 4;
  function got(key) { return function (img) { pics[key] = img; if (!--waiting) { seen(); reset(); layout(); api.ready = true; } }; }
  load('long-back', null, got('back'));
  load('long-front', null, got('front'));
  load('client-girl', girl.querySelector('img.client'), got('body'));
  load('client-girl-blink', girl.querySelector('img.blink'), got('blink'));
})();
