/* Haircut module of the Peluqueria — the basin (spec docs/specs/estudio-fatia-7.md). The client is seen from above, upside
   down on the screen, the hair inside the bowl. Two paintings per client, on the same sheet of 768 x 1024 points: the whole
   picture, and its hair alone. Only the hair changes: it gets wet (a darker copy of it shows through a mask painted where
   the water passed), it gets foam (white bubbles on a sheet of their own), and it moves aside where the water hits (the
   hair is drawn again through a net of knots that the water pushes and that comes back by itself).
   What the wash knows is kept in cells of 16 points: how wet and how foamy the hair of each cell is, 0 to 1. A step is
   over when most of the hair has it; the rest follows by itself: wet, then foam, then rinse, then clean.
   No tool is named here: a tool of the list (clients.js) has water: true (it wets and rinses, and hits `reach` points
   above the finger, which holds its base) or foam: true (the finger rubs foam into wet hair), and how far it pushes the hair.
   The water runs (spec docs/specs/estudio-fatia-9.md): from where it hits the hair it goes on through the hair towards the
   drain of the basin (drain, in the line of the client), as far as there is hair; on its way it wets and rinses, weaker
   than where it hits (flow, in the line of the tool), and at the tip drops go on to the drain.
   The screen (studio.js) places the sheet, shows the buttons and plays the sounds. Nothing is drawn while nothing happens. */
(function () {
  'use strict';
  var d = document;
  var W = 768, H = 1024, TALL = 1100, CAPE = 150, SIDE = 34;   // the sheet: the painting, the room under it for the finger, how much of its top may be off the screen, and of each side (the rim of the basin)
  var C = 16, GW = W / C, GH = H / C, N = GW * GH;         // the cells
  var Q = 8, QW = W / Q + 1, QH = H / Q + 1;               // the knots of the net
  var R_WATER = 44, R_FOAM = 40, STEP = 14;                // how far the water and the rubbing reach; a pass is a row of dabs this far apart
  var SOAK = 0.25, RINSE = 0.3;                            // still water wets the hair under it in this long, and takes its foam in this long (s)
  var DAB = 1.1;                                           // how much foam one dab of rubbing makes at its middle
  var WET_ALL = 0.8, FOAM_ALL = 0.75, FOAM_NONE = 0.2;     // the share of the hair that ends a step
  var SPREAD = 34, EASE = 0.3, REST = 0.86, WOBBLE = 0.18; // the push: widest at this distance, how fast it comes and goes (per frame of 1/60 s), how much it trembles
  var FILL = 0.4;                                          // the rest of a step follows in this long (s)
  var DARK = 0.58, RICH = 1.25, GLINT = 90, DEEP = 0.9;    // wet hair: darker, richer in colour, with glints on its lightest strands (more of them on dark hair, which cannot get darker)
  var RUN = 16, R_RUN = 26, FAR = 0.6;                     // the water that runs: a point of its way every so far, how wide it wets, how much weaker it is at the tip than at its start
  // the curves the water may take to the drain: where their middle is pulled to, as shares of the way across and of the way down. The first goes
  // almost straight; the others bow more and more to the side away from the drain, around the face and the towel
  var BOWS = [[0.2, 0.65], [0, 0.65], [-0.25, 0.65], [-0.5, 0.8], [-1, 0.5], [-1.25, 0.3], [-1.5, 0.15]], LEAP = 2;
  var THIN = 3 * RUN / (4 * R_RUN);                        // the points of the way overlap: each gives this share, so that the hair on the way gets what the line of the tool says
  var GUSH = 0.35, EBB = 0.3;                              // it reaches the tip in this long, and is gone in this long once the water leaves the hair (s)
  var FAINT = 0.04, WIDE = 56, SLIM = 26;                  // the least water a sheet shows at a time; how wide its threads are at the start and at the tip
  var STRANDS = 7;                                         // the threads of the water that runs

  var stage, sink, view, vc, on = {}, tools = [], clients = {}, dressed = null;   // dressed: the client at the basin in other colours, in the place of the painting
  var cur = null, open = false, calmly = false, tool = null, next = null;
  var wet, foam, soaked, lathered, clean;
  var mask, comp, tmp, suds, brush, bubbles;               // sheets: where it is wet, the hair as it is now, a scratch, the foam; and the stamps
  var kx, ky, ax, ay, live = null, pushed = 0;             // the net: how far each knot is from its place and where it is pushed to, the knots that are away, the furthest
  var way = [], spring = null, gush = 0;                   // the water that runs: the points of its way (with the side of each), where it starts, how much of it is there (0 to 1)
  var finger = -1, fx = 0, fy = 0, lx = 0, ly = 0, carry = 0, moved = 0, hit = null;
  var bits = [], fills = [], dirty = null;
  var made = 0;                                            // how much hair was made again, in points of area, since the page opened (for the tests)
  var raf = 0, last = 0, frames = 0, spent = 0, clock = 0;

  function sheet(w, h) { var c = d.createElement('canvas'); c.width = w; c.height = h; return c; }
  function load(file, done) {                              // a painting, in WebP; a device that cannot open WebP gets the PNG copy
    var img = new Image(), png = false;
    img.onload = function () { done(img); };
    img.onerror = function () { if (png) { done(null); return; } png = true; img.src = file + '.png'; };
    img.src = file + '.webp';
  }
  function by(id) { return tools.filter(function (o) { return o.id === id; })[0]; }
  function role(key) { var o = tools.filter(function (o) { return o[key]; })[0]; return o ? o.id : null; }

  // ---------- the paintings of a client ----------
  function dress(c, skin, hair) {                          // in other colours: the hair is built again from its painting in them
    var look = (skin || '') + (hair || ''), L = window.StudioLooks;
    if (c.look === look) return;
    [c.dressed, c.hairAs].forEach(function (e) { if (e && e.getContext) e.width = e.height = 0; });   // the sheets of the other colours give their memory back
    c.look = look; c.dressed = null; c.hairAs = c.hairPic;
    if (look) {
      c.dressed = L.dress(c.pic, 'basin', c.line, skin, hair, W, H, c.hairPic); c.dressed.className = 'dressed';
      c.hairAs = L.dress(c.hairPic, 'basinHair', c.line, skin, hair, W, H);
    }
    build(c);
  }
  function build(c) {
    var x, p, i, gx, gy, n, l, k, g, sum = 0, m = 0, mean, shine, img, box = [W, H, 0, 0];
    c.dry = sheet(W, H); x = c.dry.getContext('2d'); x.drawImage(c.hairAs, 0, 0, W, H);
    img = x.getImageData(0, 0, W, H); p = img.data;
    c.cells = new Uint8Array(N); c.n = 0;
    for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {   // a cell is hair when half of it is
      for (n = 0, i = 0; i < 4; i++) if (p[((gy * C + 4 + (i >> 1) * 8) * W + gx * C + 4 + (i & 1) * 8) * 4 + 3] > 128) n++;
      if (n >= 2) { c.cells[gy * GW + gx] = 1; c.n++; if (gx < box[0]) box[0] = gx; if (gy < box[1]) box[1] = gy; if (gx > box[2]) box[2] = gx; if (gy > box[3]) box[3] = gy; }
    }
    c.box = [box[0] * C, box[1] * C, (box[2] + 1) * C, (box[3] + 1) * C];
    for (i = 0; i < p.length; i += 4) if (p[i + 3] > 128) { sum += 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; m++; }
    mean = m ? sum / m : 0; shine = GLINT * (1 + DEEP * Math.max(0, 1 - mean / 110));
    for (i = 0; i < p.length; i += 4) {                    // the same hair, wet
      if (!p[i + 3]) continue;
      l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
      k = Math.max(0, Math.min(1, (l - mean * 1.25) / (mean * 0.75 + 8))); g = k && inside(p, i) ? k * k * shine : 0;
      p[i] = Math.min(255, (l + (p[i] - l) * RICH) * DARK + g * 0.86); p[i + 1] = Math.min(255, (l + (p[i + 1] - l) * RICH) * DARK + g * 0.93); p[i + 2] = Math.min(255, (l + (p[i + 2] - l) * RICH) * DARK + g);
    }
    c.dark = sheet(W, H); c.dark.getContext('2d').putImageData(img, 0, 0);
    c.ready = c.n > 0;
  }
  // is this point of the painting well inside the hair? (its edge is lighter than the hair: a glint there is a line of light dots)
  function inside(p, i) { var e = 7 * 4, r = 7 * W * 4; return p[i + 3] > 250 && p[i + 3 - e] > 250 && p[i + 3 + e] > 250 && p[i + 3 - r] > 250 && p[i + 3 + r] > 250; }
  function stamps() {
    var r = R_WATER + 8, x, g;
    brush = sheet(2 * r, 2 * r); x = brush.getContext('2d');
    g = x.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.6, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 2 * r, 2 * r);
    bubbles = [9, 13, 17, 22].map(function (r) {
      var c = sheet(2 * r + 4, 2 * r + 4), x = c.getContext('2d'), g;
      x.translate(r + 2, r + 2);
      x.fillStyle = 'rgba(150,178,212,0.6)'; x.beginPath(); x.arc(0, 1.5, r, 0, 7); x.fill();
      g = x.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.75, '#f7fbff'); g.addColorStop(1, '#e2ecf7');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r - 1, 0, 7); x.fill();
      return c;
    });
  }

  // ---------- what the wash knows ----------
  function cellAt(x, y) { var gx = Math.floor(x / C), gy = Math.floor(y / C); return gx < 0 || gy < 0 || gx >= GW || gy >= GH ? -1 : gy * GW + gx; }
  function hairAt(x, y) { var i = cellAt(x, y); return i >= 0 && !!cur.cells[i]; }
  function share(a) { for (var i = 0, n = 0; i < N; i++) if (cur.cells[i] && a[i] >= 0.5) n++; return cur.n ? n / cur.n : 0; }
  function near(x, y, r, each) {                           // the hair cells whose middle is within r of a point, and how near each is (1 at the point, 0 at r)
    var x0 = Math.max(0, Math.floor((x - r) / C)), x1 = Math.min(GW - 1, Math.floor((x + r) / C)), y0 = Math.max(0, Math.floor((y - r) / C)), y1 = Math.min(GH - 1, Math.floor((y + r) / C)), gx, gy, dx, dy, w;
    for (gy = y0; gy <= y1; gy++) for (gx = x0; gx <= x1; gx++) {
      if (!cur.cells[gy * GW + gx]) continue;
      dx = (gx + 0.5) * C - x; dy = (gy + 0.5) * C - y; w = 1 - (dx * dx + dy * dy) / (r * r);
      if (w > 0) each(gy * GW + gx, w);
    }
  }
  function mark(x, y, r) { var b = [x - r, y - r, x + r, y + r]; dirty = dirty ? [Math.min(dirty[0], b[0]), Math.min(dirty[1], b[1]), Math.max(dirty[2], b[2]), Math.max(dirty[3], b[3])] : b; }
  // water at a point: the hair near it gets wetter and loses foam
  // (reach: how far around the point, the jet when not said; a point of the way of the water is narrower and is not heard)
  function water(x, y, much, reach) {
    var r = (reach || R_WATER) + 8, mx = mask.getContext('2d'), sx = suds.getContext('2d'), did = false, a = Math.min(1, much);
    near(x, y, reach || R_WATER, function (i, w) {
      if (wet[i] < 1) { wet[i] = Math.min(1, wet[i] + much * w); did = true; }
      if (foam[i] > 0) { foam[i] = Math.max(0, foam[i] - much * w); did = true; if (!calmly && !reach && Math.random() < 0.3) bits.push(drop(x, y, true)); }
    });
    if (did) {
      mx.globalAlpha = a; mx.drawImage(brush, x - r, y - r, 2 * r, 2 * r); mx.globalAlpha = 1;
      sx.globalCompositeOperation = 'destination-out'; sx.globalAlpha = a; sx.drawImage(brush, x - r, y - r, 2 * r, 2 * r); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over';
      mark(x, y, r);
    }
    if (reach) return;
    if (hairAt(x, y) && on.work) on.work(tool);            // water on hair is heard
    steps();
  }
  // the way of the water from where it hits: a soft curve to the drain, as far as there is hair. Each point knows its side.
  // The first curve that does not cross the face or the towel is taken: a way that leaves the hair and finds hair again
  // further on is not a way. A notch in the hair (up to LEAP points in a row) does not stop the water
  function course(h) {
    var to = cur.drain, n = Math.ceil(Math.sqrt((to[0] - h.x) * (to[0] - h.x) + (to[1] - h.y) * (to[1] - h.y)) / RUN), out, cx, cy, last, miss, more, j, i, t, x, y, a, b, l;
    for (j = 0; j < BOWS.length; j++) {
      cx = h.x + (to[0] - h.x) * BOWS[j][0]; cy = h.y + (to[1] - h.y) * BOWS[j][1]; out = []; last = 0; miss = 0; more = false;
      for (i = 1; i <= n && !more; i++) {
        t = i / n; x = (1 - t) * (1 - t) * h.x + 2 * t * (1 - t) * cx + t * t * to[0]; y = (1 - t) * (1 - t) * h.y + 2 * t * (1 - t) * cy + t * t * to[1];
        if (miss > LEAP) { more = hairAt(x, y); continue; }
        out.push({ x: x, y: y, nx: 0, ny: 0 });
        if (hairAt(x, y)) { last = out.length; miss = 0; } else miss++;
      }
      if (!more) break;
    }
    if (more) return [];
    out.length = last;
    for (i = 0; i < out.length; i++) {
      a = i ? out[i - 1] : h; b = i < out.length - 1 ? out[i + 1] : out[i]; l = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)) || 1;
      out[i].nx = (b.y - a.y) / l; out[i].ny = -(b.x - a.x) / l;
    }
    return out;
  }
  function reached() { return Math.ceil(way.length * Math.min(1, gush)); }   // how many points of its way the water has reached
  // a dab of rubbing at a point: wet hair near it gets foam
  function rub(x, y) {
    var sx = suds.getContext('2d'), did = false, i, a, r, px, py, b;
    near(x, y, R_FOAM, function (i, w) { if (wet[i] >= 0.5 && foam[i] < 1) { foam[i] = Math.min(1, foam[i] + DAB * w); did = true; } });
    if (!did) return;
    for (i = 0; i < 5; i++) {                              // bubbles, on the hair only
      a = Math.random() * 6.283; r = Math.sqrt(Math.random()) * R_FOAM * 0.8; px = x + Math.cos(a) * r; py = y + Math.sin(a) * r;
      if (!hairAt(px, py)) continue;
      b = bubbles[Math.floor(Math.random() * bubbles.length)]; sx.drawImage(b, px - b.width / 2, py - b.height / 2);
    }
    if (on.work) on.work(tool);
    steps();
  }
  // a step is over when most of the hair has it: the rest follows by itself, and the tool of the next step is offered
  // (it comes to the hand when the finger lifts: a step only ends under a finger)
  function steps() {
    var i, was = step();
    if (!soaked && share(wet) >= WET_ALL) { soaked = true; for (i = 0; i < N; i++) if (cur.cells[i]) wet[i] = 1; follow('wet'); }
    if (soaked && !clean && !lathered && share(foam) >= FOAM_ALL) { lathered = true; follow('foam'); for (i = 0; i < N; i++) if (cur.cells[i]) foam[i] = 1; }
    if (lathered && !clean && share(foam) <= FOAM_NONE) { clean = true; for (i = 0; i < N; i++) foam[i] = 0; follow('rinse'); }
    if (step() === was) return;
    next = step() === 'foam' ? role('foam') : step() === 'rinse' ? role('water') : null;
    if (next === tool) next = null;
    if (clean) { if (!calmly) for (i = 0; i < 16; i++) bits.push(star()); if (on.clean) on.clean(); }
    if (on.change) on.change();
    run();
  }
  function step() { return !soaked ? 'wet' : clean ? 'clean' : !lathered ? 'foam' : 'rinse'; }
  function take(id) { tool = id; if (next === id) next = null; hit = null; if (on.change) on.change(); }

  // ---------- what is seen ----------
  // the rest of a step, by itself: all the hair wet, all of it with foam, or no foam at all
  function follow(what) {
    var list = [], i;
    if (what === 'foam') { for (i = 0; i < N; i++) if (cur.cells[i]) list.push(i); list.sort(function () { return Math.random() - 0.5; }); }
    fills.push({ what: what, t: calmly ? FILL : 0, list: list, at: 0 });
    if (calmly) filling(0);
  }
  function filling(dt) { for (var i = fills.length - 1; i >= 0; i--) { fills[i].t += dt; some(fills[i]); if (fills[i].t >= FILL) fills.splice(i, 1); } }
  function some(f) {
    var x, i, n, b, px, py;
    if (f.what === 'wet') {
      x = mask.getContext('2d'); x.globalAlpha = f.t >= FILL ? 1 : 0.25; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; dirty = [0, 0, W, H];
    } else if (f.what === 'foam') {
      x = suds.getContext('2d'); n = f.t >= FILL ? f.list.length : Math.ceil(f.list.length * f.t / FILL);
      for (; f.at < n; f.at++) for (i = 0; i < 2; i++) {
        px = (f.list[f.at] % GW + Math.random()) * C; py = (Math.floor(f.list[f.at] / GW) + Math.random()) * C;
        b = bubbles[Math.floor(Math.random() * bubbles.length)]; x.drawImage(b, px - b.width / 2, py - b.height / 2);
      }
    } else {
      x = suds.getContext('2d');
      if (f.t >= FILL) x.clearRect(0, 0, W, H);
      else { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.3; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    }
  }
  // the hair as it is now: dry, and its wet copy where the mask says so. Only the part that changed is made again
  function compose(b) {
    var x0 = Math.max(0, Math.floor(b[0])), y0 = Math.max(0, Math.floor(b[1])), w = Math.min(W, Math.ceil(b[2])) - x0, h = Math.min(H, Math.ceil(b[3])) - y0, cx = comp.getContext('2d'), tx = tmp.getContext('2d');
    if (w <= 0 || h <= 0) return;
    made += w * h;
    tx.save(); tx.beginPath(); tx.rect(x0, y0, w, h); tx.clip();
    tx.clearRect(x0, y0, w, h); tx.drawImage(cur.dark, x0, y0, w, h, x0, y0, w, h);
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(mask, x0, y0, w, h, x0, y0, w, h); tx.restore();
    cx.clearRect(x0, y0, w, h); cx.drawImage(cur.dry, x0, y0, w, h, x0, y0, w, h); cx.drawImage(tmp, x0, y0, w, h, x0, y0, w, h);
  }
  // the net: the knots near a push go away from it, the others come back to their places. A push has its place, how far
  // it pushes (a) and how far from it the push is widest (s)
  function net(dt, list) {
    var k = 1 - Math.pow(1 - EASE, dt * 60), back = Math.pow(REST, dt * 60), b, qx, qy, i, j, p, far, dx, dy, r2, r, t, tx, ty, most = 0, keep = null;
    for (j = 0; list && j < list.length; j++) {
      p = list[j]; far = p.s * 3;
      b = [Math.max(0, Math.floor((p.x - far) / Q)), Math.max(0, Math.floor((p.y - far) / Q)), Math.min(QW - 1, Math.ceil((p.x + far) / Q)), Math.min(QH - 1, Math.ceil((p.y + far) / Q))];
      live = live ? [Math.min(live[0], b[0]), Math.min(live[1], b[1]), Math.max(live[2], b[2]), Math.max(live[3], b[3])] : b;
      for (qy = b[1]; qy <= b[3]; qy++) for (qx = b[0]; qx <= b[2]; qx++) {
        dx = qx * Q - p.x; dy = qy * Q - p.y; r2 = dx * dx + dy * dy;
        if (r2 <= 1 || r2 >= far * far) continue;
        i = qy * QW + qx; r = Math.sqrt(r2); t = p.a * (r / p.s) * Math.exp(0.5 - r2 / (2 * p.s * p.s)) * (1 + WOBBLE * Math.sin(clock * 18 + i * 1.7)) / r;
        ax[i] += dx * t; ay[i] += dy * t;
      }
    }
    if (!live) { pushed = 0; return; }
    for (qy = live[1]; qy <= live[3]; qy++) for (qx = live[0]; qx <= live[2]; qx++) {
      i = qy * QW + qx; tx = ax[i]; ty = ay[i]; ax[i] = ay[i] = 0;
      if (tx || ty) { kx[i] += (tx - kx[i]) * k; ky[i] += (ty - ky[i]) * k; } else { kx[i] *= back; ky[i] *= back; }
      t = Math.abs(kx[i]) + Math.abs(ky[i]);
      if (t > 0.05) { r = Math.sqrt(kx[i] * kx[i] + ky[i] * ky[i]); if (r > most) most = r; keep = keep ? [Math.min(keep[0], qx), Math.min(keep[1], qy), Math.max(keep[2], qx), Math.max(keep[3], qy)] : [qx, qy, qx, qy]; }
      else kx[i] = ky[i] = 0;
    }
    live = keep; pushed = most;
  }
  function drop(x, y, white) { return { x: x + (Math.random() - 0.5) * 80, y: y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 90, vy: 110 + Math.random() * 170, t: 0, life: 0.4 + Math.random() * 0.35, white: white }; }
  function drip(p) {                                       // a drop that leaves the tip of the hair for the drain
    var to = cur.drain, dx = to[0] - p.x, dy = to[1] - p.y, l = Math.sqrt(dx * dx + dy * dy) || 1, v = 140 + Math.random() * 90;
    return { x: p.x + (Math.random() - 0.5) * 16, y: p.y + (Math.random() - 0.5) * 10, vx: dx / l * v + (Math.random() - 0.5) * 30, vy: dy / l * v + (Math.random() - 0.5) * 30, t: 0, life: Math.min(0.7, l / v), drip: true };
  }
  function star() { var b = cur.box; return { x: b[0] + Math.random() * (b[2] - b[0]), y: b[1] + Math.random() * (b[3] - b[1]), vx: 0, vy: 0, t: -Math.random() * 0.5, life: 0.9, star: true, s: 10 + Math.random() * 14 }; }
  function draw() {
    var x = vc, qx, qy, i, l, r, t, b, p, o = by(tool), u, k;
    x.clearRect(0, 0, W, TALL);
    x.drawImage(comp, 0, 0);
    if (live) for (qy = live[1]; qy < live[3]; qy++) for (qx = live[0]; qx < live[2]; qx++) {   // the hair near the push, each square of the net where its knots are
      i = qy * QW + qx;
      l = qx * Q + (kx[i] + kx[i + QW]) / 2; r = (qx + 1) * Q + (kx[i + 1] + kx[i + QW + 1]) / 2; t = qy * Q + (ky[i] + ky[i + 1]) / 2; b = (qy + 1) * Q + (ky[i + QW] + ky[i + QW + 1]) / 2;
      if (qy * Q >= H || (Math.abs(l - qx * Q) + Math.abs(r - (qx + 1) * Q) + Math.abs(t - qy * Q) + Math.abs(b - (qy + 1) * Q)) < 0.1) continue;
      x.drawImage(comp, qx * Q, qy * Q, Q, Q, l, t, r - l + 0.6, b - t + 0.6);
    }
    if (hit && hit.hair && o && o.water) {                 // where the water hits, the hair is pressed down: a dark hollow, on the hair only
      p = x.createRadialGradient(hit.x, hit.y, 4, hit.x, hit.y, 52); p.addColorStop(0, 'rgba(20,10,5,0.5)'); p.addColorStop(0.55, 'rgba(20,10,5,0.22)'); p.addColorStop(1, 'rgba(20,10,5,0)');
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = p; x.beginPath(); x.arc(hit.x, hit.y, 52, 0, 7); x.fill();
      p = x.createRadialGradient(hit.x, hit.y, 36, hit.x, hit.y, 80); p.addColorStop(0, 'rgba(255,244,228,0)'); p.addColorStop(0.4, 'rgba(255,244,228,0.26)'); p.addColorStop(1, 'rgba(255,244,228,0)');   // and piles up around it: a lighter rim
      x.fillStyle = p; x.beginPath(); x.arc(hit.x, hit.y, 80, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over';
    }
    x.drawImage(suds, 0, 0);
    if (gush && way.length) stream(x);
    for (i = 0; i < bits.length; i++) {
      p = bits[i]; if (p.t < 0) continue; k = 1 - p.t / p.life;
      if (p.star) { u = p.s * Math.sin(Math.PI * (1 - k)); x.fillStyle = 'rgba(255,255,255,' + (0.9 * Math.sin(Math.PI * (1 - k))).toFixed(2) + ')'; x.beginPath(); x.moveTo(p.x, p.y - u); x.lineTo(p.x + u * 0.25, p.y - u * 0.25); x.lineTo(p.x + u, p.y); x.lineTo(p.x + u * 0.25, p.y + u * 0.25); x.lineTo(p.x, p.y + u); x.lineTo(p.x - u * 0.25, p.y + u * 0.25); x.lineTo(p.x - u, p.y); x.lineTo(p.x - u * 0.25, p.y - u * 0.25); x.fill(); continue; }
      x.strokeStyle = p.drip ? 'rgba(104,176,236,' + (0.95 * k).toFixed(2) + ')' : p.white ? 'rgba(255,255,255,' + (0.9 * k).toFixed(2) + ')' : 'rgba(214,240,255,' + (0.8 * k).toFixed(2) + ')'; x.lineWidth = p.white ? 7 : p.drip ? 5.5 : 4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); x.stroke();
    }
    if (finger >= 0 && o && o.water) shower(x, o.reach);
  }
  // the water that runs: a soft sheet of it and threads that run along its way, over the hair only
  function stream(x) {
    var n = reached(), tip, g, i, j, u, p, w;
    if (n < 1) return;
    tip = way[n - 1];
    x.save(); x.globalCompositeOperation = 'source-atop'; x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = 'rgba(214,240,255,' + (0.22 * gush).toFixed(3) + ')'; x.lineWidth = 40;
    x.beginPath(); x.moveTo(spring.x, spring.y); for (i = 0; i < n; i++) x.lineTo(way[i].x, way[i].y); x.stroke();
    x.setLineDash([20, 13]);
    for (j = 0; j < STRANDS; j++) {
      u = j / (STRANDS - 1) - 0.5;
      g = x.createLinearGradient(spring.x, spring.y, tip.x, tip.y);
      g.addColorStop(0, (j % 2 ? 'rgba(255,255,255,' : 'rgba(186,226,255,') + (0.9 * gush).toFixed(3) + ')'); g.addColorStop(1, (j % 2 ? 'rgba(255,255,255,' : 'rgba(186,226,255,') + (0.45 * gush).toFixed(3) + ')');
      x.strokeStyle = g; x.lineWidth = j % 2 ? 2.5 : 3.5; x.lineDashOffset = -clock * 300 + j * 9;
      x.beginPath(); x.moveTo(spring.x + way[0].nx * WIDE * u, spring.y + way[0].ny * WIDE * u);
      for (i = 0; i < n; i++) { p = way[i]; w = (WIDE - (WIDE - SLIM) * (i + 1) / way.length) * u + 2.5 * Math.sin(clock * 6 + j * 2 + i * 0.7); x.lineTo(p.x + p.nx * w, p.y + p.ny * w); }
      x.stroke();
    }
    x.restore();
  }
  // the shower head: the finger holds its base, the head is above the finger and the water goes on up to where it hits
  function shower(x, reach) {
    var i, u, g, a, r, top = fy - 64, end = fy - reach, n = 13;
    x.lineCap = 'round';
    g = x.createLinearGradient(0, top - 18, 0, end); g.addColorStop(0, 'rgba(214,240,255,0.5)'); g.addColorStop(1, 'rgba(214,240,255,0.08)');   // the body of the jet
    x.fillStyle = g; x.beginPath(); x.moveTo(fx - 30, top - 14); x.lineTo(fx + 30, top - 14); x.lineTo(fx + 56, end + 6); x.lineTo(fx - 56, end + 6); x.fill();
    x.setLineDash([14, 9]); x.lineDashOffset = -clock * 260;
    for (i = 0; i < n; i++) {                              // and its threads, which run
      u = i / (n - 1) - 0.5;
      x.strokeStyle = i % 2 ? 'rgba(255,255,255,0.95)' : 'rgba(176,222,255,0.9)'; x.lineWidth = i % 2 ? 3.5 : 5;
      x.beginPath(); x.moveTo(fx + u * 58, top - 14); x.lineTo(fx + u * 108, end + Math.abs(u) * 18); x.stroke();
    }
    x.setLineDash([]);
    if (hit && hit.hair) {                                 // on the hair the water spreads: a ring that beats and threads that run away from the middle
      for (i = 0; i < 12; i++) {
        a = i * 0.5236 + Math.sin(clock * 7 + i) * 0.18; r = 16 + ((clock * 90 + i * 17) % 44);
        x.strokeStyle = 'rgba(255,255,255,' + (0.75 * (1 - (r - 16) / 44)).toFixed(2) + ')'; x.lineWidth = 4;
        x.beginPath(); x.moveTo(fx + Math.cos(a) * r, end + Math.sin(a) * r * 0.62); x.lineTo(fx + Math.cos(a) * (r + 12), end + Math.sin(a) * (r + 12) * 0.62); x.stroke();
      }
      x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 4; x.beginPath(); x.ellipse(fx, end, 40 + 6 * Math.sin(clock * 14), 24 + 4 * Math.sin(clock * 14), 0, 0, 7); x.stroke();
    }
    x.strokeStyle = '#6f798c'; x.lineWidth = 26; x.beginPath(); x.moveTo(fx, fy - 4); x.lineTo(fx, top + 12); x.stroke();   // the handle
    g = x.createLinearGradient(fx - 11, 0, fx + 11, 0); g.addColorStop(0, '#aab3c4'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#8e98ab');
    x.strokeStyle = g; x.lineWidth = 19; x.beginPath(); x.moveTo(fx, fy - 4); x.lineTo(fx, top + 12); x.stroke();
    g = x.createLinearGradient(fx - 46, 0, fx + 46, 0); g.addColorStop(0, '#8e98ab'); g.addColorStop(0.4, '#f7f9fc'); g.addColorStop(1, '#7d8798');
    x.fillStyle = g; x.strokeStyle = '#6f798c'; x.lineWidth = 3.5; x.beginPath(); x.ellipse(fx, top, 46, 24, 0, 0, 7); x.fill(); x.stroke();   // the head
    x.fillStyle = '#4c5567'; x.beginPath(); x.ellipse(fx, top - 7, 35, 12, 0, 0, 7); x.fill();
    x.fillStyle = '#d9f0ff'; for (i = 0; i < 7; i++) { x.beginPath(); x.arc(fx + (i - 3) * 9, top - 7 + (i % 2 ? 2.5 : -2), 2.4, 0, 7); x.fill(); }
  }

  // ---------- the loop: only while something happens ----------
  function run() { if (!raf && open) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    var t0 = performance.now(), dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60, o = by(tool), p = null, runs = false, rate, every, n, i, b;
    raf = 0; last = now; clock += dt; frames++;
    if (!open) return;
    if (finger >= 0 && o) {
      if (o.water) {
        hit = { x: fx, y: fy - o.reach, hair: hairAt(fx, fy - o.reach) };
        rate = dt / (lathered && !clean ? RINSE : SOAK);
        water(hit.x, hit.y, rate);
        if (hit.hair) {
          p = [{ x: hit.x, y: hit.y, a: o.push || 0, s: SPREAD }]; if (!calmly) { bits.push(drop(hit.x, hit.y, false)); bits.push(drop(hit.x, hit.y, false)); }
          if (o.flow && cur.drain) { way = course(hit); spring = { x: hit.x, y: hit.y }; runs = way.length > 0; }
        }
      } else if (o.foam && moved > 0 && hairAt(fx, fy)) p = [{ x: fx, y: fy, a: o.push || 0, s: SPREAD }];
      moved = Math.max(0, moved - dt * 600);               // rubbing moves the hair while the finger goes
    } else hit = null;
    gush = runs ? Math.min(1, gush + dt / GUSH) : Math.max(0, gush - dt / EBB);
    if (!gush) way = [];
    if (runs) {                                            // on its way the water wets and rinses, weaker the further it goes
      // (so little water at a time would not show on a sheet of 256 steps, and wetting a little of the way in every frame makes the whole way be
      // drawn again in every frame: the way gets its water once in a few frames, all of it in the same frame, with the water of those frames)
      every = Math.max(1, Math.ceil(FAINT / (rate * o.flow * THIN * (1 - FAR))));
      if (!(frames % every)) for (n = reached(), i = 0; i < n; i++) { water(way[i].x, way[i].y, every * rate * o.flow * THIN * (1 - FAR * (i + 1) / way.length), R_RUN); }
      steps();
      if (gush >= 1 && !calmly && Math.random() < 0.6) bits.push(drip(way[way.length - 1]));
    }
    if (calmly) p = null;
    filling(dt);
    net(dt, p);
    for (i = bits.length - 1; i >= 0; i--) { b = bits[i]; b.t += dt; if (b.t > 0) { b.x += b.vx * dt; b.y += b.vy * dt; } if (b.t >= b.life) bits.splice(i, 1); }
    if (dirty) { compose(dirty); dirty = null; }
    draw();
    spent += performance.now() - t0;
    if (finger >= 0 || live || bits.length || fills.length || gush) raf = requestAnimationFrame(tick);
  }

  // ---------- the finger ----------
  function place(e) { var r = sink.getBoundingClientRect(), s = r.width / W; fx = (e.clientX - r.left) / s; fy = (e.clientY - r.top) / s; }
  function down(e) {
    if (!open || !e.isPrimary || finger >= 0) return;
    finger = e.pointerId; place(e); lx = fx; ly = fy; carry = 0; moved = 0;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}   // the gesture ends where the finger lifts, over a button of the bar too
    run();
  }
  function move(e) {
    var o = by(tool), dx, dy, len, n, i, t;
    if (e.pointerId !== finger) return;
    place(e); dx = fx - lx; dy = fy - ly; len = Math.sqrt(dx * dx + dy * dy);
    if (!o || !len) return;
    for (carry += len, n = 0; carry >= STEP; carry -= STEP, n++) {   // a row of dabs along the way of the finger
      t = 1 - (carry - STEP) / len; if (t < 0) t = 0;
      if (o.water) water(lx + dx * t, ly + dy * t - o.reach, 1); else if (o.foam) rub(lx + dx * t, ly + dy * t);
    }
    if (o.foam) moved = 100;
    lx = fx; ly = fy; run();
  }
  function up(e) {
    if (e.pointerId !== finger) return;
    finger = -1; hit = null;
    if (next) take(next);
    run();
  }

  function reset() {
    var x;
    wet = new Float32Array(N); foam = new Float32Array(N); soaked = lathered = clean = false;
    kx = new Float32Array(QW * QH); ky = new Float32Array(QW * QH); ax = new Float32Array(QW * QH); ay = new Float32Array(QW * QH); live = null; pushed = 0;
    way = []; spring = null; gush = 0;
    bits = []; fills = []; dirty = null; finger = -1; hit = null; next = null; moved = 0;
    [mask, tmp, suds].forEach(function (c) { c.getContext('2d').clearRect(0, 0, W, H); });
    x = comp.getContext('2d'); x.clearRect(0, 0, W, H); if (cur) x.drawImage(cur.dry, 0, 0);
    tool = role('water');
  }

  window.StudioWash = {
    // list: the clients (clients.js; one with basin and basinHair has paintings of the basin); what: the tools of the basin.
    // callbacks: loaded(id) the paintings of a client came; change() the tool in the hand, the tool offered or the step
    // changed; work(tool) the tool changed the hair; clean() the hair has just become clean
    start: function (stageEl, sinkEl, list, what, callbacks) {
      stage = stageEl; sink = sinkEl; view = sink.querySelector('canvas'); vc = view.getContext('2d'); on = callbacks || {}; tools = what || [];
      mask = sheet(W, H); comp = sheet(W, H); tmp = sheet(W, H); suds = sheet(W, H); stamps();
      stage.addEventListener('pointerdown', down); stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      list.forEach(function (c) {
        if (!c.basin || !c.basinHair) return;
        var o = { id: c.id, drain: c.drain, line: c, look: '' }, left = 2;
        function got() { if (--left) return; if (!o.pic || !o.hairPic) return; build(o); if (o.ready) { clients[o.id] = o; if (on.loaded) on.loaded(o.id); } }
        load(c.basin, function (img) { o.pic = img; got(); });
        load(c.basinHair, function (img) { o.hairPic = o.hairAs = img; got(); });
      });
    },
    has: function (id) { return !!clients[id]; },
    // a client at the basin, dry: a new visit. skin, hair: its colours, '#rrggbb', or null for as painted
    show: function (id, skin, hair) {
      if (!clients[id]) return false;
      cur = clients[id]; dress(cur, skin, hair); open = true; calmly = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      sink.querySelector('img').src = cur.pic.src; sink.querySelector('img').hidden = !!cur.dressed;
      if (dressed) sink.removeChild(dressed);
      dressed = cur.dressed; if (dressed) sink.insertBefore(dressed, view);
      reset(); draw(); if (on.change) on.change();
      return true;
    },
    leave: function () {                                   // away from the basin: how wet the hair leaves, 0 to 1
      var v = !cur ? 0 : soaked ? 1 : share(wet);
      open = false; finger = -1; if (raf) { cancelAnimationFrame(raf); raf = 0; }
      return v;
    },
    tool: function (id) { if (id !== undefined && open && by(id)) take(id); return tool; },
    // the sheet on the screen: as wide as the screen (a little of the rim of the basin may go off each side) or as tall as
    // the room above the buttons lets it be; its top (the cape) may go off the screen, its end never goes under the buttons
    layout: function (w, h) {
      var s = Math.min(w / (W - 2 * SIDE), h / (TALL - CAPE));
      sink.style.transform = 'translate(' + ((w - W * s) / 2) + 'px,' + Math.min(0, h - TALL * s) + 'px) scale(' + s + ')';
    },
    at: function (x, y) { var r = sink.getBoundingClientRect(), s = r.width / W; return { x: r.left + x * s, y: r.top + y * s }; },
    // for the screen and the tests: without a place, the visit; with one, the hair there
    state: function (x, y) {
      var i;
      if (x !== undefined) { i = cur ? cellAt(x, y) : -1; return i < 0 || !cur.cells[i] ? { hair: false, wet: 0, foam: 0 } : { hair: true, wet: wet[i], foam: foam[i] }; }
      return { who: open && cur ? cur.id : null, tool: tool, offered: next, step: cur ? step() : null, wet: !cur ? 0 : soaked ? 1 : share(wet), foam: cur ? share(foam) : 0,
        push: pushed, frames: frames, cost: frames ? spent / frames : 0, made: made, running: !!raf,
        run: reached() * RUN, course: way.slice(0, reached()).map(function (p) { return [Math.round(p.x), Math.round(p.y)]; }) };
    }
  };
})();
