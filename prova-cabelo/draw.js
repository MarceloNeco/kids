/* Hair proof — drawing (browser only). Spec: docs/specs/estudio-prova-do-cabelo.md, RN-10.
   Two canvases for the hair (behind the head and in front of it) and one for the cut tips that fall.
   Standing still, nothing is painted. When strands change, only the band they cover (before and after) is cleared
   and painted again, with every strand that touches that band. The head tilts and zooms by moving the finished
   pictures (CSS transform outside this file), never by painting. */
(function (root) {
  'use strict';
  var H = root.HairProof;
  /* The look (owner, 27 Dec 2026: "do not leave the hair ugly"). Straight hair: each strand is a filled ribbon, wide in the
     middle and pointed at the tip, darker at the root, with a band of light a third of the way down and no outline.
     Coily hair: one volume, made of crisp round tufts with little coils, lit from above. */
  var MID = [['#8a6041', '#96694a', '#a37452'], ['#6f4c33', '#78533a', '#815a40']];   // [dry, wet][tone]
  var ROOT = ['#5e3f29', '#4a3220'], TIP = ['#b08560', '#8b664a'];
  var SHINE = ['rgba(255,232,200,0.34)', 'rgba(255,255,255,0.36)'];
  var COIL = [{ base: '#2b1a10', coils: ['#7a5136', '#5c3a25', '#150c07'] }, { base: '#170e09', coils: ['#8f7e74', '#4a3628', '#0b0705'] }];

  function create(back, front, fx) {
    var d = { ctx: [back.getContext('2d'), front.getContext('2d')], fx: fx.getContext('2d'), cv: [back, front, fx],
      s: null, k: 1, bb: null, order: [[], []], full: true, pieces: [], fxBox: null, seed: 7,
      stats: { renders: 0, drawn: 0 }, sprites: null, width: 34, blob: 34, px: new Float32Array(64), py: new Float32Array(64), pu: new Float32Array(64) };

    // s: the hair; k: canvas pixels for one stage unit
    d.set = function (s, k) {
      d.s = s; d.k = k;
      var w = Math.round(H.W * k), h = Math.round(H.H * k);
      for (var c = 0; c < 3; c++) { if (d.cv[c].width !== w) d.cv[c].width = w; if (d.cv[c].height !== h) d.cv[c].height = h; }
      var thin = Math.sqrt(160 / s.n);
      d.width = 34 * thin; d.blob = 34 * thin;
      d.bb = new Float32Array(s.n * 4);
      d.order = [[], []];
      var idx = []; for (var i = 0; i < s.n; i++) idx.push(i);
      idx.sort(function (a, b) { return s.rootY[b] - s.rootY[a] || a - b; });   // lower roots first, the top of the head last
      for (i = 0; i < idx.length; i++) d.order[s.layer[idx[i]]].push(idx[i]);
      d.sprites = s.type === 'crespo' ? tufts(d.blob * k) : null;
      d.pieces = []; d.fxBox = null; d.fx.clearRect(0, 0, w, h);
      d.full = true;
    };

    // a coily tuft, drawn once and stamped along each strand: [dry, wet][4 looks]. Crisp edge: the tufts together make one outline.
    function tufts(r) {
      var out = [[], []], size = Math.ceil(r * 2) + 2, rnd = 99;
      function next() { rnd = (rnd * 1103515245 + 12345) % 2147483648; return rnd / 2147483648; }
      for (var wet = 0; wet < 2; wet++) for (var v = 0; v < 4; v++) {
        var c = document.createElement('canvas'); c.width = c.height = size;
        var x = c.getContext('2d'), m = size / 2, look = COIL[wet];
        x.fillStyle = look.base; x.beginPath(); x.arc(m, m, r, 0, Math.PI * 2); x.fill();
        x.save(); x.beginPath(); x.arc(m, m, r - 0.5, 0, Math.PI * 2); x.clip();
        x.lineCap = 'round'; x.lineWidth = Math.max(1, r * 0.075);
        for (var n = 0; n < 16; n++) {
          var a = next() * Math.PI * 2, q = Math.sqrt(next()) * r * 0.9, rr = r * (0.1 + next() * 0.1), from = next() * Math.PI * 2;
          x.strokeStyle = look.coils[n % 3]; x.globalAlpha = n % 3 === 0 ? 0.75 : 0.9;
          x.beginPath(); x.arc(m + Math.cos(a) * q, m + Math.sin(a) * q, rr, from, from + Math.PI * (1.2 + next() * 0.6)); x.stroke();
        }
        x.restore();
        out[wet].push(c);
      }
      return out;
    }

    // one side of a ribbon through the points kept in d.px/d.py (m of them), each pushed sideways by half[j]
    function side(ctx, m, half, sign, back) {
      var px = d.px, py = d.py, j, first = true, lx = 0, ly = 0;
      for (var q = 0; q < m; q++) {
        j = back ? m - 1 - q : q;
        var a = j > 0 ? j - 1 : 0, b = j < m - 1 ? j + 1 : m - 1, tx = px[b] - px[a], ty = py[b] - py[a], l = Math.sqrt(tx * tx + ty * ty) || 1;
        var x = px[j] - ty / l * half[j] * sign, y = py[j] + tx / l * half[j] * sign;
        if (first) { if (back) ctx.lineTo(x, y); else ctx.moveTo(x, y); first = false; }
        else if (q === m - 1) ctx.quadraticCurveTo(lx, ly, x, y);
        else ctx.quadraticCurveTo(lx, ly, (lx + x) / 2, (ly + y) / 2);
        lx = x; ly = y;
      }
    }
    var HALF = new Float32Array(64), GLOW = new Float32Array(64);

    function box(i, o) {   // where strand i is on the canvas, in pixels, with room for its thickness
      var s = d.s, k = d.k; H.points(s, i);
      var pad = (s.type === 'crespo' ? d.blob : d.width * 0.5) * k + 2;
      o[0] = s.box[i * 4] * k - pad; o[1] = s.box[i * 4 + 1] * k - pad; o[2] = s.box[i * 4 + 2] * k + pad; o[3] = s.box[i * 4 + 3] * k + pad;
    }

    function strand(ctx, i) {
      var s = d.s, k = d.k, p = H.points(s, i), N = s.N, wet = s.level[i] > H.LEVELS / 2 ? 1 : 0, j;
      if (s.type === 'crespo') {
        var shown = H.shown(s, i), r = Math.max(10, Math.min(d.blob, shown * 0.45)) * (wet ? 0.85 : 1), gap = r * 0.7, sp = d.sprites[wet];
        var size = r * 1.5 * k;   // smaller at the root, full at the tip
        ctx.drawImage(sp[i & 3], p[0] * k - size / 2, p[1] * k - size / 2, size, size);
        var whole = s.whole[i] || 1, walked = 0;
        for (j = 0; j < N - 1; j++) {
          var ax = p[j * 2], ay = p[j * 2 + 1], bx = p[j * 2 + 2], by = p[j * 2 + 3], seg = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
          if (seg < 0.01) continue;
          var parts = Math.max(1, Math.ceil(seg / gap));
          for (var q = 1; q <= parts; q++) {
            size = r * (1.5 + 0.5 * Math.min(1, (walked + seg * q / parts) / whole)) * k;
            ctx.drawImage(sp[(i + j + q) & 3], (ax + (bx - ax) * q / parts) * k - size / 2, (ay + (by - ay) * q / parts) * k - size / 2, size, size);
          }
          walked += seg;
        }
        return;
      }
      // straight: the points that are really there (a cut strand repeats its tip), with how far along each one is
      var px = d.px, py = d.py, pu = d.pu, m = 1, total = 0;
      px[0] = p[0] * k; py[0] = p[1] * k; pu[0] = 0;
      for (j = 1; j < N; j++) {
        var x = p[j * 2] * k, y = p[j * 2 + 1] * k, l = Math.sqrt((x - px[m - 1]) * (x - px[m - 1]) + (y - py[m - 1]) * (y - py[m - 1]));
        if (l < 0.5) continue;
        total += l; px[m] = x; py[m] = y; pu[m] = total; m++;
      }
      var w = d.width * k * (wet ? 0.86 : 1) * 0.5, lean = (i & 1) ? 1 : -1;
      if (m < 2) { ctx.fillStyle = MID[wet][s.tone[i]]; ctx.beginPath(); ctx.arc(px[0], py[0], w * 0.6, 0, Math.PI * 2); ctx.fill(); return; }
      var short = Math.min(1, total / (d.width * k * 3));   // a very short strand is a thin tuft, not a fat drop
      for (j = 0; j < m; j++) {
        var u = pu[j] / total;
        HALF[j] = w * short * (u < 0.12 ? 0.55 + 0.45 * u / 0.12 : u < 0.62 ? 1 : Math.max(0.04, 1 - 0.96 * Math.pow((u - 0.62) / 0.38, 1.4)));
        GLOW[j] = u > 0.14 && u < 0.56 ? HALF[j] * 0.5 * Math.sin(Math.PI * (u - 0.14) / 0.42) : 0;
      }
      var g = ctx.createLinearGradient(px[0], py[0], px[m - 1], py[m - 1]);
      g.addColorStop(0, ROOT[wet]); g.addColorStop(0.3, MID[wet][s.tone[i]]); g.addColorStop(0.8, MID[wet][s.tone[i]]); g.addColorStop(1, TIP[wet]);
      ctx.fillStyle = g; ctx.beginPath(); side(ctx, m, HALF, 1, false); side(ctx, m, HALF, -1, true); ctx.closePath(); ctx.fill();
      // a soft dark seam on one edge keeps a strand apart from its neighbour without an outline
      ctx.strokeStyle = wet ? 'rgba(20,12,6,0.22)' : 'rgba(60,34,18,0.18)'; ctx.lineWidth = Math.max(1, w * 0.12);
      ctx.beginPath(); side(ctx, m, HALF, lean, false); ctx.stroke();
      // the band of light, a little to the other side
      ctx.fillStyle = SHINE[wet]; ctx.beginPath(); side(ctx, m, GLOW, 1, false); side(ctx, m, GLOW, -1, true); ctx.closePath(); ctx.fill();
    }

    // coily hair is lit from above as one volume: a soft light over what was just painted, only where there is hair
    function light(ctx, x0, y0, x1, y1) {
      var k = d.k, cx = (H.HEAD.cx - 50) * k, cy = (H.HEAD.cy - H.HEAD.ry - 90) * k, g = ctx.createRadialGradient(cx, cy, 20 * k, cx, cy, 430 * k);
      g.addColorStop(0, 'rgba(255,196,140,0.30)'); g.addColorStop(0.55, 'rgba(255,196,140,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.globalCompositeOperation = 'source-over';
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
        if (s.type === 'crespo') light(ctx, x0, y0, x1, y1);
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
        ctx.globalAlpha = Math.min(1, p.life * 2.5);
        if (d.sprites) ctx.drawImage(d.sprites[p.wet][i & 3], p.x * k - w / 2, p.y * k - w / 2, w, w);
        else { ctx.strokeStyle = MID[p.wet][p.tone]; ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo((p.x - hx) * k, (p.y - hy) * k); ctx.lineTo((p.x + hx) * k, (p.y + hy) * k); ctx.stroke(); }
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
