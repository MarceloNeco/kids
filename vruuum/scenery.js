/* Vruuum! sceneries: the 3D models were lit and photographed beforehand (ferramentas/cenario-vruuum) and here the phone only
   copies the pictures. Spec: docs/specs/vruuum-cenarios.md. While a picture has not arrived (or cannot arrive), ready() is
   false and desenho.js uses its own old drawings. ES5, no dependencies. */
(function (root) {
  'use strict';
  var DATA = root.VruuumSceneryData || {}, worlds = {};
  var T = 2400, NIGHT = { praia: '#4a5ea6', floresta: '#3f6f86', doces: '#8a52a6', neve: '#5f78c0', neon: '#ffffff', canion: '#7a5488', templo: '#3f7a88', lava: '#c09088', lanche: '#7a4a78', blocos: '#4a7090', flutuante: '#5f80c8' };
  function canvas(w, h) { var k = document.createElement('canvas'); k.width = w; k.height = h; return k; }
  function image(url) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(function () { ok(i); }, function () { ok(i); }); else ok(i); }; i.onerror = function () { no(new Error('scenery image missing: ' + url)); }; i.src = url; }); }
  function average(k, y, h) { var c = canvas(1, 1), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; var m = canvas(16, 16), q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(k, 0, y, k.width, h, 0, 0, 16, 16); g.drawImage(m, 0, 0, 16, 16, 0, 0, 1, 1); var d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }
  // ground: the same tile at four sizes, repeated sideways, so that the far ground does not flicker
  function levels(img, tint) {
    var out = [], src = canvas(512, 512), c = src.getContext('2d'); c.drawImage(img, 0, 0, 512, 512, 0, 0, 512, 512);
    if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, 512, 512); }
    for (var n = 3, s = 512; n <= 24; n *= 2, s /= 2) {
      if (s < 512) { var half = canvas(s, s), q = half.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, s, s); src = half; }
      var k = canvas(s * n, s), g = k.getContext('2d'); for (var i = 0; i < n; i++) g.drawImage(src, i * s, 0); // the far ground is seen almost edge-on: versions already squeezed in height, or it would sparkle
      var tall = [k]; for (var v = s / 4; v >= 8 && tall.length < 4; v /= 4) { var z = canvas(s * n, v), zc = z.getContext('2d'), last = tall[tall.length - 1], mid = canvas(s * n, v * 2), mc = mid.getContext('2d'); mc.imageSmoothingQuality = zc.imageSmoothingQuality = 'high'; mc.drawImage(last, 0, 0, s * n, v * 2); zc.drawImage(mid, 0, 0, s * n, v); tall.push(z); }
      out.push({ img: tall, tile: s, reach: T * (n - 1) });
    }
    return { levels: out, flat: average(src, 0, src.height) };
  }
  function wall(img, tint, dark, y) {   // cliff or tunnel: darker foot; the wall on the right is in the shade
    var k = canvas(512, 256), c = k.getContext('2d'); c.drawImage(img, 0, y, 512, 256, 0, 0, 512, 256);
    var g = c.createLinearGradient(0, 150, 0, 256); g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(1, 'rgba(10,8,30,.55)'); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    if (dark) { c.fillStyle = 'rgba(12,8,40,.26)'; c.fillRect(0, 0, 512, 256); }
    if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, 512, 256); }
    return { img: k, flat: average(k, 0, 256) };
  }
  // inside of the tunnels: blocks of the stone of each world, with a lit edge and a dark joint; made here, no file
  var STONE = { praia: '#c79a62', floresta: '#85816f', doces: '#8a5236', neve: '#7f9bc8', neon: '#2a2266', canion: '#b8643a', templo: '#76877a', lava: '#4a3036', flutuante: '#6a58b4', lanche: '#c98a48', blocos: '#85878e' };
  function bricks(w) {
    var k = canvas(512, 256), c = k.getContext('2d'), rows = 6, H = 256 / rows, square = w === 'blocos'; c.fillStyle = STONE[w]; c.fillRect(0, 0, 512, 256); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, 512, 256);
    for (var y = 0; y < rows; y++) for (var n = square ? 12 : 8, x = -1; x < n; x++) {
      var W = 512 / n, v = hash((x + n) % n + y * 31), px = x * W + (square ? 0 : (y % 2) * W / 2) + 1.5, py = y * H + 1.5, bw = W - 3, bh = H - 3, g = c.createLinearGradient(0, py, 0, py + bh);
      c.fillStyle = STONE[w]; c.fillRect(px, py, bw, bh); g.addColorStop(0, 'rgba(255,255,255,' + (0.16 + v * 0.14) + ')'); g.addColorStop(0.5, 'rgba(255,255,255,' + v * 0.06 + ')'); g.addColorStop(1, 'rgba(0,0,0,' + (0.2 + v * 0.14) + ')'); c.fillStyle = g; c.fillRect(px, py, bw, bh);
      for (var i = 0; i < 16; i++) { var a = hash(i + x * 17 + y * 91 + 3), b = hash(i * 7 + x * 13 + y * 5), z = 1 + a * 3; c.fillStyle = a > 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.14)'; c.fillRect(px + a * (bw - z), py + b * (bh - z), z * 1.6, z); }
    }
    if (w === 'neon' || w === 'flutuante' || w === 'lava') { c.fillStyle = { neon: '#ff2bd6', flutuante: '#7cf9ff', lava: '#ff8a2e' }[w]; c.globalAlpha = 0.85; c.fillRect(0, H * 2 - 2, 512, 4); c.globalAlpha = 0.25; c.fillRect(0, H * 2 - 7, 512, 14); c.globalAlpha = 1; }
    return k;
  }
  // small images cut out once (the phone sends each one to the screen on its own) and of the big picture only the backdrop
  // stays in memory. One piece per turn, so that the race never stops while the next world gets ready
  function build(w, r) {
    var D = DATA[w], P = D.props, near = D.layers.near, steps = []; r.sprites = { day: {}, night: {} }; r.tex = {}; r.tunnel = {}; r.wall = D.cliff ? { day: {}, night: {} } : null;
    ['day', 'night'].forEach(function (t) {
      var names = Object.keys(P), tint = t === 'night' ? NIGHT[w] : null;
      for (var i = 0; i < names.length; i += 6) (function (part) {
        steps.push(function () { part.forEach(function (n) { var p = P[n], k = canvas(p[2], p[3]); k.getContext('2d').drawImage(r[t], p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); r.sprites[t][n] = { img: k, w: p[4], h: p[5], foot: p[6] }; }); });
      })(names.slice(i, i + 6));
      steps.push(function () { var k = canvas(near[2], near[1] + near[3]); k.getContext('2d').drawImage(r[t], 0, 0); r[t] = k; });
      steps.push(function () { r.tex[t] = levels(r.ground, tint); });
      steps.push(function () { r.stone = r.stone || bricks(w); r.tunnel[t] = { lit: wall(r.stone, tint && '#4a4a86', false, 0), shade: wall(r.stone, tint && '#4a4a86', true, 0) }; });
      if (r.wall) steps.push(function () { r.wall[t] = { lit: wall(r.ground, tint, false, 512), shade: wall(r.ground, tint, true, 512) }; });
    });
    return new Promise(function (ok, no) {
      (function next() { if (worlds[w] !== r) return ok(); if (!steps.length) { r.ground = r.stone = null; r.ready = true; return ok(); } try { steps.shift()(); } catch (e) { return no(e); } setTimeout(next, 0); })();
    });
  }
  function load(w) {
    if (worlds[w]) return worlds[w].promise;
    var r = worlds[w] = { ready: false };
    r.promise = Promise.all(['day', 'night', 'ground'].map(function (p) { return image((root.VruuumEdicao ? root.VruuumEdicao.base : '') + 'scenery/' + w + '-' + p + '.webp').then(function (i) { r[p] = i; }); })).then(function () { return build(w, r); });
    r.promise.catch(function () { r.failed = true; });
    return r.promise;
  }
  function ready(w) { return !!(worlds[w] && worlds[w].ready); }
  function get(w) { return ready(w) ? worlds[w] : null; }
  function loaded() { return Object.keys(worlds); }
  // keeps only these worlds (loads what is missing, lets the others go)
  function keep(list) { if (root.JOGO_EM_ARQUIVO) return; loaded().forEach(function (w) { if (list.indexOf(w) < 0) delete worlds[w]; }); list.forEach(function (w) { if (DATA[w] && !worlds[w]) load(w).catch(function () {}); }); }

  /* pace: how long each frame is taking. Under 26 frames a second for 2 seconds, the costly details go away, one step at a time:
     1 = plain cliffs and tunnels, no small plants; 2 = plain ground and road too. It never comes back in the same visit (it would
     keep flickering). 33 ms is a phone saving battery, not a slow one */
  var step = 0, slow = 0;
  function pace(ms) { if (ms > 250) return; slow = ms > 38 ? slow + ms : Math.max(0, slow - ms * 2); if (slow > 2000 && step < 2) { step++; slow = 0; } }
  function level() { return step; }
  function hash(i) { var v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }
  // picture of a roadside object: some have two versions, chosen by the place on the track
  function sprite(w, type, i, night) { var r = get(w); if (!r) return null; var s = r.sprites[night ? 'night' : 'day']; return (s[type + '~2'] && hash(i) < 0.5 ? s[type + '~2'] : s[type]) || null; }

  /* one stretch of ground, from (x1, y1) near to (x2, y2) far: thin horizontal slices, each one copied at its own distance.
     s1, s2: pixels per world unit; z1, z2: distance along the track; f1, f2: 1/distance (straight lines on the screen) */
  function ground(c, w, night, width, x1, y1, s1, z1, x2, y2, s2, z2, step) {
    var t = worlds[w].tex[night ? 'night' : 'day'], n = Math.max(1, Math.ceil((y1 - y2) / step)), h = (y1 - y2) / n, d1 = z1, k, L = t.levels;
    for (k = 0; k < n; k++) {
      var a = (k + 1) / n, m = (k + 0.5) / n, sm = s1 + (s2 - s1) * m, sa = s1 + (s2 - s1) * a;
      var d2 = z1 + (z2 - z1) * (sa === s1 ? a : (1 / sa - 1 / s1) / (1 / s2 - 1 / s1)), reach = width / sm, i = 0;
      while (i < 3 && L[i].reach < reach) i++;
      var q = L[i], u = q.tile / T, sx = ((-(x1 + (x2 - x1) * m) / sm) % T + T) % T * u, sw = Math.min(reach * u, q.tile * (i === 0 ? 3 : i === 1 ? 6 : i === 2 ? 12 : 24) - sx), rows = (d2 - d1) * u / h, e = 0, img;
      while (e < q.img.length - 1 && rows > 2.2) { rows /= 4; e++; }
      img = q.img[e]; var th = img.height, sh = Math.max(0.5, Math.min(th, (d2 - d1) / T * th)), sy = ((-d2 % T) + T) % T / T * th;
      if (sy + sh > th) sy = th - sh;
      c.drawImage(img, sx, sy, sw, sh, 0, y1 - h * (k + 1), width, h + 0.8);
      d1 = d2;
    }
  }
  /* ground seen by a free camera (the turn around the vehicle and the loop): for each thin row of the screen, the tile is laid
     with the size and the angle it has at that distance. cam: { p, d, u, f }; g: { cx, cy, K, KY }; prof: focal length */
  function plane(c, w, night, cam, g, prof, width, height, y0, z0, haze) {
    var t = worlds[w].tex[night ? 'night' : 'day'], L = t.levels, step = 5, row = function (y) { var v = (g.cy - y) / (g.KY * prof), dy = cam.f[1] + cam.u[1] * v, k = -cam.p[1] / dy; return [cam.p[0] + (cam.f[0] + cam.u[0] * v) * k, cam.p[2] + z0 + (cam.f[2] + cam.u[2] * v) * k, k]; };
    for (var y = Math.max(0, y0 + 2); y < height; y += step) {
      var m = y + step / 2, a = row(m - 0.5), b = row(m + 0.5), k = row(m); if (!(k[2] > 0)) continue;
      var ax = cam.d[0] * k[2] / (g.K * prof), az = cam.d[2] * k[2] / (g.K * prof), bx = b[0] - a[0], bz = b[1] - a[1], big = Math.max(Math.sqrt(ax * ax + az * az), Math.sqrt(bx * bx + bz * bz) / 3), i = 0;
      while (i < 3 && big * L[i].tile / T > 1.6) i++;
      var far = Math.min(1, Math.max(0, (big * L[i].tile / T - 1.2) / 2.4)), q = L[i], det = ax * bz - bx * az, u = T / q.tile;
      if (far < 1 && Math.abs(det) > 1e-6) {
        if (!q.paint) q.paint = c.createPattern(q.img[0], 'repeat');
        // texel (s, t) -> world (s u, -t u) -> screen
        var e = -((k[0] % (T * 24)) * bz - bx * (k[1] % (T * 24))) / det, f = -(ax * (k[1] % (T * 24)) - az * (k[0] % (T * 24))) / det;
        c.save(); c.beginPath(); c.rect(0, y, width, step + 0.7); c.transform(bz * u / det, -az * u / det, bx * u / det, -ax * u / det, g.cx + e, m + f); c.fillStyle = q.paint; c.fill(); c.restore();
      }
      if (far > 0) { c.fillStyle = 'rgba(' + haze.map(Math.round).join(',') + ',' + far.toFixed(2) + ')'; c.fillRect(0, y, width, step + 0.7); }
    }
  }
  function flat(w, night) { return worlds[w].tex[night ? 'night' : 'day'].flat; }
  // asphalt grain: dark and light grit and the marks left by the wheels, laid over the plain road
  var grain = null;
  function asphalt() {
    if (grain) return grain;
    var S = 256, c, d, k; grain = canvas(S, S); c = grain.getContext('2d'); d = c.createImageData(S, S);
    for (k = 0; k < S * S; k++) { var x = (k % S) / S, v = hash(k * 1.37), wheel = Math.max(0, 1 - Math.abs(((x * 3 + 0.22) % 1) - 0.5) * 7) + Math.max(0, 1 - Math.abs(((x * 3 - 0.22) % 1) - 0.5) * 7), edge = Math.max(0, 1 - Math.min(x, 1 - x) * 14); var dark = v < 0.5; d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = dark ? 0 : 255; d.data[k * 4 + 3] = dark ? 8 + v * 34 + wheel * 17 + edge * 40 : (v - 0.5) * 44; }
    c.putImageData(d, 0, 0); return grain;
  }
  function road(c, x1, y1, w1, z1, x2, y2, w2, z2, step) {
    var g = asphalt(), n = Math.max(1, Math.ceil((y1 - y2) / step)), h = (y1 - y2) / n;
    for (var k = 0; k < n; k++) {
      var m = (k + 0.5) / n, wm = (w1 + (w2 - w1) * m) * 0.985, sh = Math.max(1, (z2 - z1) / n / T * 256 * 1.5), sy = 256 - ((z1 + (z2 - z1) * (k + 1) / n) % 1600) / 1600 * 256;
      c.drawImage(g, 0, Math.min(256 - sh, Math.max(0, sy)), 256, sh, x1 + (x2 - x1) * m - wm, y1 - h * (k + 1), wm * 2, h);
    }
  }
  // backdrop: three layers, the near one moves the most. off: how far the view has turned (never wraps)
  var SPEED = { far: 2.2, mid: 3.7, near: 6 };
  function backdrop(c, w, night, width, y, unit, off, alpha) {
    var r = get(w), L = DATA[w].layers; if (!r || alpha <= 0) return;
    c.globalAlpha = alpha;
    ['far', 'mid', 'near'].forEach(function (n) {
      var a = L[n], q = unit * 40 / a[2], tw = a[2] * q, th = a[3] * q, x = -(((off * SPEED[n] * unit * 10 + tw * 0.13) % tw + tw) % tw);
      for (; x < width; x += tw) c.drawImage(r[night ? 'night' : 'day'], a[0], a[1], a[2], a[3], x, y - th, tw + 0.6, th);
    });
    c.globalAlpha = 1;
  }
  // one triangle of a picture: (u, v) on the picture to (x, y) on the screen. The path is laid in screen points and the picture
  // is the paint (a pattern), which costs far less than cutting the picture with clip()
  function triangle(c, paint, u0, v0, x0, y0, u1, v1, x1, y1, u2, v2, x2, y2) {
    var d = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0), ax = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / d, bx = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / d, ay = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / d, by = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / d;
    var gx = (x0 + x1 + x2) / 3, gy = (y0 + y1 + y2) / 3, g = function (x, y) { var l = Math.sqrt((x - gx) * (x - gx) + (y - gy) * (y - gy)) || 1; return [x + (x - gx) / l * 0.9, y + (y - gy) / l * 0.9]; }, p = g(x0, y0), q = g(x1, y1), w = g(x2, y2);
    c.save(); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(w[0], w[1]); c.closePath();
    c.transform(ax, ay, bx, by, x0 - ax * u0 - bx * v0, y0 - ay * u0 - by * v0); c.fillStyle = paint; c.fill(); c.restore();
  }
  // cliff wall between the foot (b) and the top (t): two triangles per stretch; far away a single upright strip is enough
  function cliff(c, w, night, side, i, b1, y1, b2, y2, t1, u1, t2, u2, inside) {
    var q = worlds[w][inside ? 'tunnel' : 'wall'][night ? 'night' : 'day'][side < 0 ? 'lit' : 'shade'], sw = 512 / 12, a = (i % 12) * sw, b = a + sw, W = b2 - b1;
    if (Math.abs(W) < 9 && Math.abs(t2 - t1 - W) < 1.5 && Math.abs((u2 - u1) - (y2 - y1)) < 1.5) { c.save(); c.transform(W + (W > 0 ? 0.9 : -0.9), y2 - y1, b1 - t1, y1 - u1, t1, u1); c.drawImage(q.img, a, 0, sw, 256, 0, 0, 1, 1); c.restore(); return; }
    if (!q.paint) q.paint = c.createPattern(q.img, 'repeat');
    triangle(c, q.paint, a, 256, b1, y1, b, 256, b2, y2, a, 0, t1, u1); triangle(c, q.paint, b, 0, t2, u2, b, 256, b2, y2, a, 0, t1, u1);
  }
  function wallFlat(w, night, side) { return worlds[w].wall[night ? 'night' : 'day'][side < 0 ? 'lit' : 'shade'].flat; }
  function tunnelFlat(w, night, side) { return worlds[w].tunnel[night ? 'night' : 'day'][side < 0 ? 'lit' : 'shade'].flat; }
  // sky: soft clouds with a shaded base, and the glow around the sun
  var clouds = null, sun = null;
  function cloudStrip() {
    if (clouds) return clouds;
    clouds = canvas(1024, 256); var c = clouds.getContext('2d');
    [[90, 170, 1], [330, 100, 0.72], [560, 190, 0.85], [790, 95, 1.05], [960, 200, 0.55]].forEach(function (q, n) {
      for (var pass = 0; pass < 2; pass++) for (var i = 0; i < 15; i++) {
        var a = hash(n * 40 + i), b = hash(n * 40 + i + 20), x = q[0] + (a - 0.5) * 190 * q[2], y = q[1] - Math.max(0, 0.5 - Math.abs(a - 0.5)) * 74 * q[2] * b, r = (20 + 26 * (1 - Math.abs(a - 0.5) * 1.6)) * q[2];
        [-1024, 0, 1024].forEach(function (o) { var g = c.createRadialGradient(x + o - r * 0.2, y - r * 0.3, r * 0.1, x + o, y, r); g.addColorStop(0, pass ? 'rgba(255,255,255,.95)' : 'rgba(190,208,236,.75)'); g.addColorStop(0.65, pass ? 'rgba(255,255,255,.55)' : 'rgba(190,208,236,.5)'); g.addColorStop(1, 'rgba(230,240,255,0)'); c.fillStyle = g; c.fillRect(x + o - r, y - r + (pass ? 0 : 9), r * 2, r * 2); });
      }
    });
    return clouds;
  }
  function sunGlow() {
    if (sun) return sun;
    sun = canvas(256, 256); var c = sun.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    [[0, 'rgba(255,255,255,1)'], [0.17, 'rgba(255,255,240,1)'], [0.21, 'rgba(255,240,180,.75)'], [0.4, 'rgba(255,232,160,.28)'], [1, 'rgba(255,225,150,0)']].forEach(function (s) { g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return sun;
  }
  root.VruuumScenery = { data: DATA, load: load, ready: ready, get: get, loaded: loaded, keep: keep, sprite: sprite, ground: ground, flat: flat, road: road, plane: plane, backdrop: backdrop, cliff: cliff, wallFlat: wallFlat, tunnelFlat: tunnelFlat, clouds: cloudStrip, sun: sunGlow, hash: hash, pace: pace, level: level, NIGHT: NIGHT, SPEED: SPEED, bricks: bricks, average: average, image: image };
})(this);
