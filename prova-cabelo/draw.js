/* Hair proof — drawing (browser only). Spec: docs/specs/estudio-prova-do-cabelo.md, RN-10.
   Two canvases for the hair (behind the head and in front of it) and one for the cut tips that fall.
   Standing still, nothing is painted. When strands change, only the band they cover (before and after) is cleared
   and painted again, with every strand that touches that band. The head tilts and zooms by moving the finished
   pictures (CSS transform outside this file), never by painting. */
(function (root) {
  'use strict';
  var H = root.HairProof;
  var MID = [['#8a6041', '#96694a', '#a37452'], ['#5a3c26', '#62432b', '#6b4a31']];   // [dry, wet][tone]
  var EDGE = ['rgba(84,52,30,0.4)', 'rgba(40,24,12,0.5)'];
  var SHINE = ['rgba(255,226,190,0.3)', 'rgba(255,255,255,0.38)'];

  function create(back, front, fx) {
    var d = { ctx: [back.getContext('2d'), front.getContext('2d')], fx: fx.getContext('2d'), cv: [back, front, fx],
      s: null, k: 1, bb: null, order: [[], []], full: true, pieces: [], fxBox: null, seed: 7,
      stats: { renders: 0, drawn: 0 }, sprites: null, width: 22, blob: 34 };

    // s: the hair; k: canvas pixels for one stage unit
    d.set = function (s, k) {
      d.s = s; d.k = k;
      var w = Math.round(H.W * k), h = Math.round(H.H * k);
      for (var c = 0; c < 3; c++) { if (d.cv[c].width !== w) d.cv[c].width = w; if (d.cv[c].height !== h) d.cv[c].height = h; }
      var thin = Math.sqrt(160 / s.n);
      d.width = 22 * thin; d.blob = 34 * thin;
      d.bb = new Float32Array(s.n * 4);
      d.order = [[], []];
      var idx = []; for (var i = 0; i < s.n; i++) idx.push(i);
      idx.sort(function (a, b) { return s.rootY[b] - s.rootY[a] || a - b; });   // lower roots first, the top of the head last
      for (i = 0; i < idx.length; i++) d.order[s.layer[idx[i]]].push(idx[i]);
      d.sprites = s.type === 'crespo' ? tufts(d.blob * k) : null;
      d.pieces = []; d.fxBox = null; d.fx.clearRect(0, 0, w, h);
      d.full = true;
    };

    // a coily tuft, drawn once and stamped along each strand: [dry, wet][4 looks]
    function tufts(r) {
      var out = [[], []], size = Math.ceil(r * 2) + 2, rnd = 99;
      function next() { rnd = (rnd * 1103515245 + 12345) % 2147483648; return rnd / 2147483648; }
      for (var wet = 0; wet < 2; wet++) for (var v = 0; v < 4; v++) {
        var c = document.createElement('canvas'); c.width = c.height = size;
        var x = c.getContext('2d'), m = size / 2, g = x.createRadialGradient(m, m, 0, m, m, r);
        var base = wet ? '20,12,8' : '44,26,16';
        g.addColorStop(0, 'rgba(' + base + ',1)'); g.addColorStop(0.62, 'rgba(' + base + ',1)'); g.addColorStop(1, 'rgba(' + base + ',0)');
        x.fillStyle = g; x.beginPath(); x.arc(m, m, r, 0, Math.PI * 2); x.fill();
        x.lineCap = 'round'; x.lineWidth = Math.max(1, r * 0.09);
        for (var n = 0; n < 7; n++) {
          var a = next() * Math.PI * 2, q = next() * r * 0.55, rr = r * (0.12 + next() * 0.14), from = next() * Math.PI * 2;
          x.strokeStyle = wet ? 'rgba(150,130,120,0.55)' : (n % 2 ? 'rgba(122,82,54,0.8)' : 'rgba(92,60,38,0.9)');
          x.beginPath(); x.arc(m + Math.cos(a) * q, m + Math.sin(a) * q, rr, from, from + Math.PI * 1.4); x.stroke();
        }
        out[wet].push(c);
      }
      return out;
    }

    function box(i, o) {   // where strand i is on the canvas, in pixels, with room for its thickness
      var s = d.s, k = d.k; H.points(s, i);
      var pad = (s.type === 'crespo' ? d.blob : d.width * 0.5) * k + 2;
      o[0] = s.box[i * 4] * k - pad; o[1] = s.box[i * 4 + 1] * k - pad; o[2] = s.box[i * 4 + 2] * k + pad; o[3] = s.box[i * 4 + 3] * k + pad;
    }

    function strand(ctx, i) {
      var s = d.s, k = d.k, p = H.points(s, i), N = s.N, wet = s.level[i] > H.LEVELS / 2 ? 1 : 0, j;
      if (s.type === 'crespo') {
        var shown = H.shown(s, i), r = Math.max(10, Math.min(d.blob, shown * 0.45)) * (wet ? 0.8 : 1), gap = r * 0.8, size = r * 2 * k, sp = d.sprites[wet];
        ctx.drawImage(sp[i & 3], p[0] * k - size / 2, p[1] * k - size / 2, size, size);
        for (j = 0; j < N - 1; j++) {
          var ax = p[j * 2], ay = p[j * 2 + 1], bx = p[j * 2 + 2], by = p[j * 2 + 3];
          var parts = Math.max(1, Math.ceil(Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)) / gap));
          for (var q = 1; q <= parts; q++) ctx.drawImage(sp[(i + j + q) & 3], (ax + (bx - ax) * q / parts) * k - size / 2, (ay + (by - ay) * q / parts) * k - size / 2, size, size);
        }
        return;
      }
      var w = d.width * k * (wet ? 0.8 : 1);
      ctx.beginPath(); ctx.moveTo(p[0] * k, p[1] * k);
      for (j = 1; j < N - 1; j++) ctx.quadraticCurveTo(p[j * 2] * k, p[j * 2 + 1] * k, (p[j * 2] + p[j * 2 + 2]) * 0.5 * k, (p[j * 2 + 1] + p[j * 2 + 3]) * 0.5 * k);
      ctx.lineTo(p[N * 2 - 2] * k, p[N * 2 - 1] * k);
      ctx.lineWidth = w; ctx.strokeStyle = EDGE[wet]; ctx.stroke();
      ctx.lineWidth = w * 0.88; ctx.strokeStyle = MID[wet][s.tone[i]]; ctx.stroke();
      ctx.lineWidth = Math.max(1, w * 0.3); ctx.strokeStyle = SHINE[wet]; ctx.stroke();
    }

    // paints what changed; returns how many strands were painted (0 = nothing touched the canvas)
    d.render = function () {
      var s = d.s, changed = H.takeChanged(s), total = 0, o = [0, 0, 0, 0], i, c;
      if (!changed.length && !d.full) return 0;
      for (var layer = 0; layer < 2; layer++) {
        var ctx = d.ctx[layer], cw = d.cv[layer].width, ch = d.cv[layer].height, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (c = 0; c < changed.length; c++) {
          i = changed[c]; if (s.layer[i] !== layer) continue;
          var b = i * 4;
          if (d.bb[b + 2] > d.bb[b]) { x0 = Math.min(x0, d.bb[b]); y0 = Math.min(y0, d.bb[b + 1]); x1 = Math.max(x1, d.bb[b + 2]); y1 = Math.max(y1, d.bb[b + 3]); }
          box(i, o); d.bb[b] = o[0]; d.bb[b + 1] = o[1]; d.bb[b + 2] = o[2]; d.bb[b + 3] = o[3];
          x0 = Math.min(x0, o[0]); y0 = Math.min(y0, o[1]); x1 = Math.max(x1, o[2]); y1 = Math.max(y1, o[3]);
        }
        if (d.full) {
          x0 = 0; y0 = 0; x1 = cw; y1 = ch;
          for (i = 0; i < s.n; i++) if (s.layer[i] === layer) { box(i, o); d.bb[i * 4] = o[0]; d.bb[i * 4 + 1] = o[1]; d.bb[i * 4 + 2] = o[2]; d.bb[i * 4 + 3] = o[3]; }
        }
        if (x1 < x0) continue;
        x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(cw, Math.ceil(x1)); y1 = Math.min(ch, Math.ceil(y1));
        if (x1 <= x0 || y1 <= y0) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        var list = d.order[layer];
        for (c = 0; c < list.length; c++) {
          i = list[c]; var q = i * 4;
          if (d.bb[q] > x1 || d.bb[q + 2] < x0 || d.bb[q + 1] > y1 || d.bb[q + 3] < y0) continue;
          strand(ctx, i); total++;
        }
        ctx.restore();
      }
      d.full = false;
      if (total) { d.stats.renders++; d.stats.drawn += total; }
      return total;
    };

    // the cut tips fall and fade; returns true while any is still on the way
    d.fall = function (dt) {
      var s = d.s, k = d.k, fresh = H.takePieces(s), ctx = d.fx, i, p;
      for (i = 0; i < fresh.length; i++) {
        d.seed = (d.seed * 1103515245 + 12345) % 2147483648; var r = d.seed / 2147483648;
        p = fresh[i]; d.pieces.push({ x: p.x, y: p.y, a: p.a, len: Math.min(70, Math.max(14, p.len)), vx: (r - 0.5) * 160, vy: -60, spin: (r - 0.5) * 8, life: 1.1, wet: p.wet ? 1 : 0, tone: p.tone });
      }
      if (d.pieces.length > 25) d.pieces.splice(0, d.pieces.length - 25);
      if (d.fxBox) { ctx.clearRect(d.fxBox[0], d.fxBox[1], d.fxBox[2] - d.fxBox[0], d.fxBox[3] - d.fxBox[1]); d.fxBox = null; }
      if (!d.pieces.length) return false;
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, keep = [];
      ctx.lineCap = 'round';
      for (i = 0; i < d.pieces.length; i++) {
        p = d.pieces[i]; p.vy += 1800 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt; p.life -= dt;
        if (p.life <= 0 || p.y > H.H + 80) continue;
        keep.push(p);
        var hx = Math.cos(p.a) * p.len * 0.5, hy = Math.sin(p.a) * p.len * 0.5, w = (d.s.type === 'crespo' ? d.blob * 0.7 : d.width * 0.7) * k;
        ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.strokeStyle = MID[p.wet][p.tone]; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo((p.x - hx) * k, (p.y - hy) * k); ctx.lineTo((p.x + hx) * k, (p.y + hy) * k); ctx.stroke();
        var pad = w + 2;
        x0 = Math.min(x0, (p.x - Math.abs(hx)) * k - pad); x1 = Math.max(x1, (p.x + Math.abs(hx)) * k + pad);
        y0 = Math.min(y0, (p.y - Math.abs(hy)) * k - pad); y1 = Math.max(y1, (p.y + Math.abs(hy)) * k + pad);
      }
      ctx.globalAlpha = 1; d.pieces = keep;
      if (keep.length) d.fxBox = [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)];
      return keep.length > 0;
    };
    return d;
  }

  root.HairDraw = { create: create };
})(typeof self !== 'undefined' ? self : this);
