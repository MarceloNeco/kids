/* Painted hair proof — the page (spec docs/specs/estudio-prova-cabelo-pintado.md). Throwaway test page of the haircut module.
   No hair is drawn by code here. The girl is a painting with her hair tied; over her, two more paintings: her long hair
   (one part in front of her, one part behind her shoulders). The finger is the scissors, not an eraser: it marks the cut
   line, and in the strands it crosses all the hair below the line falls at once; so does any piece that is no longer
   joined to the head. A grid of cells says where long hair is still seen. Above the line of the eyebrows the scissors do
   not cut: there the hair follows the head. */
(function () {
  'use strict';
  var d = document, $ = function (id) { return d.getElementById(id); };
  var T = function (pt, en, es) { return window.BolinhoIdioma ? window.BolinhoIdioma.t(pt, en, es) : pt; };
  var W = 1040, H = 1400, CELL = 4, GW = W / CELL, GH = H / CELL;
  var R = 30;                                              // half the width of the finger, in points of the painting
  var TIP = 12;                                            // the end that stays fades over this height, a little more or less in each strand
  var FOCUS = { x0: 150, y0: 70, x1: 890, y1: 860 };       // head and shoulders: what must be whole on the screen
  var LOW = 320;                                           // the line of the eyebrows: hair above it holds the rest and is never cut
  var FALL = 900;                                          // how long a cut piece takes to fall and fade, in ms
  var stage = $('stage'), girl = $('girl'), bar = $('bar'), hint = $('hint');
  var back = girl.querySelector('canvas.back'), front = girl.querySelector('canvas.front'), fx = girl.querySelector('canvas.fx.over'), fxb = girl.querySelector('canvas.fx.behind');
  var bc = back.getContext('2d'), fc = front.getContext('2d'), xc = fx.getContext('2d'), xb = fxb.getContext('2d');
  var pics = {}, grid = new Uint8Array(GW * GH), start = null, mark = new Uint8Array(GW * GH), queue = new Int32Array(GW * GH);
  var shape = d.createElement('canvas'), body = d.createElement('canvas');   // body: her picture kept ready, so that a lock that falls does not wait for it to be opened again
  var part = new Uint8Array(GW * GH), gone = new Uint8Array(GW * GH), AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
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
    grid.set(start); loose().forEach(function (c) { start[c] = 0; });   // wisps too thin to hold anything are not counted: they go with the lock beside them
  }
  function reset() {
    bc.globalCompositeOperation = fc.globalCompositeOperation = 'source-over';
    bc.clearRect(0, 0, W, H); bc.drawImage(pics.back, 0, 0, W, H);
    fc.clearRect(0, 0, W, H); fc.drawImage(pics.front, 0, 0, W, H);
    grid.set(start); pieces.length = 0; xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H); stats.paints++;
  }

  function held(gx, gy) { return (gy + 0.5) * CELL < LOW; }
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
    for (gy = 0; gy * CELL < LOW; gy++) for (gx = 0; gx < GW; gx++) { i = gy * GW + gx; if (grid[i] && held(gx, gy)) { mark[i] = 1; queue[n++] = i; } }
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
  // the cut cells leave the two paintings and become a piece that falls: the hair in front of her on the canvas over her, the
  // hair behind her on the canvas behind her, so that it passes behind her body. The piece takes along `under` (what is below
  // the cut line in the strands the finger crossed, seen or not) and four cells more around it where no long hair is seen, so
  // that its rim is not the squares of the grid and nothing faint is left behind. Then the end that stays is made a hair end.
  function strand(c) { return 7 + 5 * Math.sin(c * 0.37) + 2 * Math.sin(c * 1.3 + 1) + 1.5 * Math.sin(c * 2.9 + 2); }   // each strand ends a little higher or lower
  function side(r) { return 15 + 4 * Math.sin(r * 0.5) + 2 * Math.sin(r * 1.7 + 1); }   // how far the hair beside a cut fades, row by row
  // how much higher the end is near the side of the hair, so that the corner of a cut is round and not square:
  // `row` is the row of hair that stays right above the cut
  function corner(gx, row) {
    var l = 0, r = 0, n;
    while (l < 7 && gx - l - 1 >= 0 && grid[row * GW + gx - l - 1]) l++;
    while (r < 7 && gx + r + 1 < GW && grid[row * GW + gx + r + 1]) r++;
    n = Math.min(l, r);
    return n < 7 ? (7 - n) * (7 - n) * 0.55 : 0;
  }
  function drop(cells, under, line) {                     // `line`: how many of the cells were cut by the line of the finger; the rest fell loose
    var x0 = GW, y0 = GH, x1 = 0, y1 = 0, all = cells.concat(under), from = cells.length + under.length, to, round, i, j, gx, gy, nx, ny, n, pb, pf, gw, gh, sc, img, a, g, u, c0, cl, cr, ends = [], e;
    part.fill(0); gone.fill(0);
    for (i = 0; i < all.length; i++) part[all[i]] = 1;
    for (i = 0; i < cells.length; i++) gone[cells[i]] = 1;
    from = 0;
    for (round = 0; round < 4; round++) {
      to = all.length;
      for (i = from; i < to; i++) {
        gx = all[i] % GW; gy = (all[i] - gx) / GW;
        for (j = 0; j < 8; j++) {
          nx = gx + AROUND[j][0]; ny = gy + AROUND[j][1]; n = ny * GW + nx;
          if (nx >= 0 && nx < GW && ny >= 0 && ny < GH && !grid[n] && !part[n] && !held(nx, ny)) { part[n] = 1; all.push(n); }
        }
      }
      from = to;
    }
    for (i = 0; i < all.length; i++) { gx = all[i] % GW; gy = (all[i] - gx) / GW; if (gx < x0) x0 = gx; if (gx > x1) x1 = gx; if (gy < y0) y0 = gy; if (gy > y1) y1 = gy; }
    // the shape of the piece, one point for each cell, then used four times bigger: one drawing instead of thousands of squares
    gw = x1 - x0 + 1; gh = y1 - y0 + 1;
    shape.width = gw; shape.height = gh; sc = shape.getContext('2d'); img = sc.createImageData(gw, gh);
    for (i = 0; i < all.length; i++) { gx = all[i] % GW; gy = (all[i] - gx) / GW; img.data[((gy - y0) * gw + gx - x0) * 4 + 3] = 255; }
    sc.putImageData(img, 0, 0);
    pb = piece(back, x0, y0, gw, gh); pf = piece(front, x0, y0, gw, gh);
    // where hair stays right above what went, it gets a hair end: point by point across the cell (so that the ends are not a
    // row of teeth), the place where it starts to fade. Under the line of the finger each strand ends a little higher or lower
    // and the corner is round; above a bit that fell loose the end only fades, so that a crumb does not eat the hair above it
    for (i = 0; i < cells.length; i++) {
      n = cells[i]; if (n < GW || !grid[n - GW] || gone[n - GW]) continue;
      gx = n % GW; gy = (n - gx) / GW; e = [gx, gy];
      if (i < line) { c0 = corner(gx, gy - 1); cl = corner(gx - 1, gy - 1); cr = corner(gx + 1, gy - 1); }
      for (j = 0; j < CELL; j++) {
        u = (j + 0.5) / CELL - 0.5;
        e.push(gy * CELL - TIP - (i < line ? strand(gx + u) + (u < 0 ? c0 + (cl - c0) * -u : c0 + (cr - c0) * u) : 0));
      }
      ends.push(e);
    }
    [bc, fc].forEach(function (h) {
      h.save(); h.imageSmoothingEnabled = false; h.globalCompositeOperation = 'destination-out';
      h.drawImage(shape, x0 * CELL, y0 * CELL, gw * CELL, gh * CELL);
      for (i = 0; i < ends.length; i++) {
        e = ends[i];
        for (j = 0; j < CELL; j++) {
          a = e[2 + j];
          g = h.createLinearGradient(0, a, 0, a + TIP); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
          h.fillStyle = g; h.fillRect(e[0] * CELL + j, a, 1, e[1] * CELL - a);
        }
      }
      for (i = 0; i < cells.length; i++) {                 // and a soft side where hair stays right beside what was cut
        n = cells[i]; gx = n % GW; gy = (n - gx) / GW;
        for (j = -1; j <= 1; j += 2) {
          if (gx + j < 0 || gx + j >= GW || !grid[n + j] || gone[n + j]) continue;
          for (u = 0; u < CELL; u++) {
            a = side(gy + u / CELL); c0 = (j < 0 ? gx : gx + 1) * CELL;
            g = h.createLinearGradient(c0 + j * a, 0, c0, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
            h.fillStyle = g; h.fillRect(j < 0 ? c0 - a : c0, gy * CELL + u, a, 1);
          }
        }
      }
      h.restore();
    });
    pieces.push({ b: pb, f: pf, x: x0 * CELL, y: y0 * CELL, t: 0, turn: (x0 * CELL + pb.width / 2 < W / 2 ? -1 : 1) * 0.25 });
    stats.dropped += cells.length;
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  }
  function piece(from, x0, y0, gw, gh) {
    var c = d.createElement('canvas'), pc;
    c.width = gw * CELL; c.height = gh * CELL; pc = c.getContext('2d'); pc.imageSmoothingEnabled = false;
    pc.drawImage(from, -x0 * CELL, -y0 * CELL);
    pc.globalCompositeOperation = 'destination-in'; pc.drawImage(shape, 0, 0, gw * CELL, gh * CELL);
    return c;
  }
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(now - last, 50) : 16, i, p, k;
    last = now;
    xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H);
    for (i = pieces.length - 1; i >= 0; i--) {
      p = pieces[i]; p.t += dt;
      if (p.t >= FALL) { pieces.splice(i, 1); continue; }
      k = p.t / FALL;
      [[xb, p.b], [xc, p.f]].forEach(function (on) {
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

  // the scissors pass from (x0, y0) to (x1, y1), in points of the painting. In each strand (a column of the grid) within the
  // width of the finger, the cut line is the highest place where the finger passed; the finger must be on long hair there.
  function cut(x0, y0, x1, y1) {
    var ca = Math.max(0, Math.floor((Math.min(x0, x1) - R) / CELL)), cb = Math.min(GW - 1, Math.floor((Math.max(x0, x1) + R) / CELL));
    var dx = x1 - x0, dy = y1 - y0, cells = [], under = [], c, cx, ta, tb, t, y, gy, k, r, touch, more;
    for (c = ca; c <= cb; c++) {
      cx = (c + 0.5) * CELL;
      if (Math.abs(dx) < 0.5) { ta = 0; tb = 1; }
      else {
        ta = (cx - R - x0) / dx; tb = (cx + R - x0) / dx; if (ta > tb) { t = ta; ta = tb; tb = t; }
        ta = Math.max(0, ta); tb = Math.min(1, tb); if (ta > tb) continue;
      }
      y = Math.min(y0 + dy * ta, y0 + dy * tb); gy = Math.floor(y / CELL);
      if (gy < 0 || gy >= GH || held(c, gy)) continue;
      touch = false;
      for (k = -2; k <= 2 && !touch; k++) if (gy + k >= 0 && gy + k < GH && grid[(gy + k) * GW + c]) touch = true;
      if (!touch) continue;
      for (r = gy + 2, k = cells.length; r < GH; r++) { if (grid[r * GW + c]) { grid[r * GW + c] = 0; cells.push(r * GW + c); } else under.push(r * GW + c); }
      if (cells.length === k) under.length -= Math.max(0, GH - gy - 2);   // nothing seen below in this strand: nothing to take
    }
    if (!cells.length) return;                             // no long hair below the finger: nothing to do
    k = cells.length; more = loose();                      // what is no longer joined to the head goes too
    for (r = 0; r < more.length; r++) { grid[more[r]] = 0; cells.push(more[r]); }
    drop(cells, under, k);
    stats.paints++;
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
