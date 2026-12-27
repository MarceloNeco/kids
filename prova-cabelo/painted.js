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
  var STEP = 24;                                           // strand ends less than this apart are one cut: no step between them
  var TIP = 12;                                            // the end that stays fades over this height, a little more or less in each strand
  var FOCUS = { x0: 150, y0: 70, x1: 890, y1: 860 };       // head and shoulders: what must be whole on the screen
  var LOW = 320;                                           // the line of the eyebrows: hair above it holds the rest and is never cut
  var FIRST = Math.ceil((LOW + TIP) / CELL);               // the first row that can be cut: its hair end fades right below the line of the eyebrows, not above it
  var FALL = 900;                                          // how long a cut piece takes to fall and fade, in ms
  var stage = $('stage'), girl = $('girl'), bar = $('bar'), hint = $('hint');
  var back = girl.querySelector('canvas.back'), front = girl.querySelector('canvas.front'), fx = girl.querySelector('canvas.fx.over'), fxb = girl.querySelector('canvas.fx.behind');
  var bc = back.getContext('2d'), fc = front.getContext('2d'), xc = fx.getContext('2d'), xb = fxb.getContext('2d');
  var pics = {}, grid = new Uint8Array(GW * GH), start = null, mark = new Uint8Array(GW * GH), queue = new Int32Array(GW * GH);
  var shape = d.createElement('canvas'), body = d.createElement('canvas');   // body: her picture kept ready, so that a lock that falls does not wait for it to be opened again
  var lvl = new Float32Array(GW), soft = new Float32Array(GW);   // where each strand end starts to fade: by itself, and after its neighbours had their say
  var made = new Float32Array(GW), madeTop = new Int16Array(GW);   // where the careful end of each strand starts, and for which cut
  var bottom = GH - 1;                                     // the last row of the stage with long hair in the paintings
  var keep = null;                                         // the two paintings as they came: a hair end is always made from them
  var tops = new Int16Array(GW), redo = new Uint8Array(GW);   // the row where each strand was last cut by the finger (-1: not cut); the strands whose ends are made now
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
    // the last row with any long hair, seen or not: a piece that falls ends there, not at the foot of the stage (review, B1)
    c = d.createElement('canvas'); c.width = GW; c.height = GH; x = c.getContext('2d');
    x.drawImage(pics.back, 0, 0, GW, GH); x.drawImage(pics.front, 0, 0, GW, GH);
    data = x.getImageData(0, 0, GW, GH).data;
    for (bottom = GH - 1; bottom > 0; bottom--) { for (i = 0; i < GW && !data[(bottom * GW + i) * 4 + 3]; i++); if (i < GW) break; }
    bottom = Math.min(GH - 1, bottom + 1);
  }
  function reset() {
    bc.globalCompositeOperation = fc.globalCompositeOperation = 'source-over';
    if (!keep) keep = [pics.back, pics.front].map(function (pic) {
      var c = d.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(pic, 0, 0, W, H); return c;
    });
    bc.clearRect(0, 0, W, H); bc.drawImage(keep[0], 0, 0);
    fc.clearRect(0, 0, W, H); fc.drawImage(keep[1], 0, 0);
    grid.set(start); tops.fill(-1); madeTop.fill(-1); redo.fill(0); pieces.length = 0; xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H); stats.paints++;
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
  // the cut line in the strands the finger crossed, seen or not) and four cells more around it where no long hair is seen or touched, so
  // that its rim is not the squares of the grid and nothing faint is left behind. Then the end that stays is made a hair end.
  function strand(c) { return 7 + 5 * Math.sin(c * 0.37) + 2 * Math.sin(c * 1.3 + 1) + 1.5 * Math.sin(c * 2.9 + 2); }   // each strand ends a little higher or lower
  function side(r) { return 16 + 5 * Math.sin(r * 0.23) + 2 * Math.sin(r * 0.61 + 1); }   // how far the hair beside a cut fades, row by row
  // how much higher the end is near the side of the hair, so that the corner of a cut is round and not square. `row` is the
  // row of hair right above the cut. A strand beside it counts as hair if it has hair in that row or up to six rows above:
  // a strand cut a little higher, a moment ago, is not the side of the hair
  function near(gx, row) { for (var q = 0; q <= 6 && row - q >= 0; q++) if (grid[(row - q) * GW + gx]) return true; return false; }
  function corner(gx, row) {
    var l = 0, r = 0, n;
    while (l < 7 && gx - l - 1 >= 0 && near(gx - l - 1, row)) l++;
    while (r < 7 && gx + r + 1 < GW && near(gx + r + 1, row)) r++;
    n = Math.min(l, r);
    return n < 7 ? (7 - n) * (7 - n) * 0.55 : 0;
  }
  // how much of its uneven end a strand cut at row `t` gets: all of it in the middle of a cut, none right beside a strand
  // that is whole at that row, so that a cut does not stop in a wall
  function share(gx, t) {
    for (var d = 1; d <= 3; d++) if ((gx - d >= 0 && grid[t * GW + gx - d]) || (gx + d < GW && grid[t * GW + gx + d])) return (d - 1) / 3;
    return 1;
  }
  function beside(gx, gy) {                                // a cell that touches hair that stays: its faint rim belongs to that hair
    for (var j = 0; j < 8; j++) if (gx + AROUND[j][0] >= 0 && gx + AROUND[j][0] < GW && gy + AROUND[j][1] >= 0 && gy + AROUND[j][1] < GH && grid[(gy + AROUND[j][1]) * GW + gx + AROUND[j][0]]) return true;
    return false;
  }
  function drop(cells, under, line) {                     // `line`: how many of the cells were cut by the line of the finger; the rest fell loose
    var x0 = GW, y0 = GH, x1 = 0, y1 = 0, all = cells.concat(under), from = cells.length + under.length, to, round, i, j, gx, gy, nx, ny, n, pb, pf, gw, gh, sc, img, a, g, u, c0, cl, cr, ends = [], more = [], t, r;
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
          if (nx >= 0 && nx < GW && ny >= 0 && ny < GH && !grid[n] && !part[n] && !held(nx, ny) && !beside(nx, ny)) { part[n] = 1; all.push(n); }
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
    // where hair stays right above what went, the end fades at once, in a plain way; the careful end comes when the finger
    // lifts (finish)
    for (i = 0; i < cells.length; i++) {
      n = cells[i]; if (n < GW || !grid[n - GW] || gone[n - GW]) continue;
      gx = n % GW; gy = (n - gx) / GW;
      if (i < line) { tops[gx] = gy; redo[gx] = 1; } else more.push(n);
      ends.push(n);
    }
    // what fell loose right beside the line of the finger, at about its height, goes on with the cut: it gets the careful
    // end too. Any other bit that fell loose keeps the plain end, so that a crumb does not eat the hair above it
    for (round = 0, u = true; u && round < GW; round++) {
      for (i = 0, u = false; i < more.length; i++) {
        gx = more[i] % GW; gy = (more[i] - gx) / GW; if (tops[gx] === gy) continue;
        for (j = -3; j <= 3; j++) {
          if (!j || gx + j < 0 || gx + j >= GW || !redo[gx + j] || Math.abs(tops[gx + j] - gy) * CELL > STEP) continue;
          tops[gx] = gy; redo[gx] = 1; u = true; break;
        }
      }
    }
    [bc, fc].forEach(function (h) {
      h.save(); h.imageSmoothingEnabled = false; h.globalCompositeOperation = 'destination-out';
      h.drawImage(shape, x0 * CELL, y0 * CELL, gw * CELL, gh * CELL);
      for (i = 0; i < ends.length; i++) {
        gx = ends[i] % GW; gy = (ends[i] - gx) / GW;
        u = Math.max(gy * CELL - TIP, LOW); if (u >= gy * CELL) continue;   // nothing changes above the line of the eyebrows
        g = h.createLinearGradient(0, u, 0, gy * CELL); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        h.fillStyle = g; h.fillRect(gx * CELL, u, CELL, gy * CELL - u);
      }
      for (i = 0; i < cells.length; i++) {                 // and a soft side where hair stays right beside what was cut
        n = cells[i]; gx = n % GW; gy = (n - gx) / GW;
        for (j = -1; j <= 1; j += 2) {
          if (gx + j < 0 || gx + j >= GW || !grid[n + j] || gone[n + j]) continue;
          t = i < line ? tops[gx] : -1;                    // under the line of the finger the side opens little by little, from three
          for (u = t === gy ? -3 * CELL : 0; u < CELL; u++) {   // rows above the cut to three below it: a round corner, not a square one
            r = gy + u / CELL; if (r * CELL < LOW) continue; a = side(r) * (t < 0 ? 1 : Math.min(1, Math.max(0, (r - t + 3) / 6))); if (a < 0.5) continue;
            c0 = (j < 0 ? gx : gx + 1) * CELL;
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
  // the finger lifted: the strands cut in this stroke, and their neighbours cut before, get their careful ends. A strand cut
  // by the finger ends a little higher or lower than the next, with a round corner at the side of the hair, and no higher than
  // the plain end beside a strand that is whole. No end is more than one point higher or lower than the next for each point
  // across: a strand that ends a little higher pulls its neighbours' ends up, so that there are no steps (one that ends much
  // higher, more than STEP, is another cut: its side fades by itself). Each end is made from the painting as it came, so
  // that making it again, when a neighbour changed, does not harden it. A bit that fell loose keeps its plain end, so that
  // a crumb does not eat the hair above it
  function finish() {
    var ends = [], rims = [], gx, gy, j, a, cl, cr, u, e, any = false;
    for (gx = 0; gx < GW; gx++) {
      gy = tops[gx]; lvl[gx] = soft[gx] = Infinity; if (redo[gx]) any = true;
      if (gy < 1 || grid[gy * GW + gx] || !grid[(gy - 1) * GW + gx]) continue;   // not cut, or the hair above it is gone
      lvl[gx] = Math.max(LOW, gy * CELL - TIP - share(gx, gy) * (strand(gx) + corner(gx, gy - 1)));   // never above the line of the eyebrows
    }
    if (!any) return;
    for (gx = 0; gx < GW; gx++) {
      a = lvl[gx]; if (a === Infinity) continue;
      for (j = 1; j <= 6; j++) {
        if (gx - j >= 0 && lvl[gx - j] > lvl[gx] - STEP && lvl[gx - j] + j * CELL < a) a = lvl[gx - j] + j * CELL;
        if (gx + j < GW && lvl[gx + j] > lvl[gx] - STEP && lvl[gx + j] + j * CELL < a) a = lvl[gx + j] + j * CELL;
      }
      soft[gx] = a;
    }
    for (gx = 0; gx < GW; gx++) {
      a = soft[gx]; gy = tops[gx];
      for (j = Math.max(0, gx - 6), u = false; j <= Math.min(GW - 1, gx + 6); j++) if (redo[j]) u = true;
      if (a === Infinity || !u) continue;
      e = [gx, gy];
      cl = gx > 0 && soft[gx - 1] !== Infinity ? soft[gx - 1] : a; cr = gx < GW - 1 && soft[gx + 1] !== Infinity ? soft[gx + 1] : a;
      for (j = 0; j < CELL; j++) { u = (j + 0.5) / CELL - 0.5; e.push(u < 0 ? a + (cl - a) * -u : a + (cr - a) * u); }   // between two strands, a little of each
      u = Math.floor(Math.min(e[2], e[3], e[4], e[5]));
      e.push(madeTop[gx] === gy ? made[gx] : gy * CELL - TIP);   // from where an end was already faded: the plain one, or the careful one made before
      made[gx] = madeTop[gx] === gy ? Math.min(made[gx], u) : u; madeTop[gx] = gy;
      ends.push(e);
      for (j = -2; j <= 2; j++) {                          // the faint rim outside the last strand ends where that strand ends
        if (!j || gx + j < 0 || gx + j >= GW || soft[gx + j] !== Infinity || grid[(gy - 1) * GW + gx + j]) continue;
        if (Math.abs(j) === 2 && soft[gx + j / 2] !== Infinity) continue;
        rims.push([gx + j, gy + 1, a, a, a, a]);
      }
    }
    redo.fill(0);
    if (!ends.length) return;
    [bc, fc].forEach(function (h, n) {
      var i, k, g, x, y;
      h.save();
      for (i = 0; i < ends.length; i++) {                  // fading what has already faded would harden the end: what an end already
        x = ends[i][0] * CELL; y = ends[i][6];             // faded is painted again first, as it came. Only that: higher up, the soft
                                                           // side of a cut made before stays as it is
        h.clearRect(x, y, CELL, ends[i][1] * CELL - y); h.drawImage(keep[n], x, y, CELL, ends[i][1] * CELL - y, x, y, CELL, ends[i][1] * CELL - y);
      }
      h.globalCompositeOperation = 'destination-out';
      for (i = 0; i < rims.length; i++) {
        g = h.createLinearGradient(0, rims[i][2], 0, rims[i][2] + TIP); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        h.fillStyle = g; h.fillRect(rims[i][0] * CELL, rims[i][2], CELL, rims[i][1] * CELL - rims[i][2]);
      }
      for (i = 0; i < ends.length; i++) for (k = 0; k < CELL; k++) {
        g = h.createLinearGradient(0, ends[i][2 + k], 0, ends[i][2 + k] + TIP); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
        h.fillStyle = g; h.fillRect(ends[i][0] * CELL + k, ends[i][2 + k], 1, ends[i][1] * CELL - ends[i][2 + k]);
      }
      h.restore();
    });
    stats.paints++;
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
      for (r = Math.max(gy + 2, FIRST), k = cells.length, t = under.length; r <= bottom; r++) { if (grid[r * GW + c]) { grid[r * GW + c] = 0; cells.push(r * GW + c); } else under.push(r * GW + c); }
      if (cells.length === k) under.length = t;            // nothing seen below in this strand: nothing to take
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
  ['pointerup', 'pointercancel'].forEach(function (n) { stage.addEventListener(n, function (e) { if (e.isPrimary && down) { down = false; timed(finish); } }); });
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
