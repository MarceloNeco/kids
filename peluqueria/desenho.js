/* Peluqueria — draws the round on the canvas (new look, spec docs/specs/peluqueria-visual-novo.md).
   From back to front: background of the character's own style (covers the screen and drifts slowly), its moving
   pieces (clouds, petals, sparkles…), the character standing at the bottom of the screen, its closed-eyes cut-out
   (the blink), the glowing outline of the item on the right place, the falling item, confetti and the words.
   Since 0.9.0 (spec docs/specs/peluqueria-crianca-sozinha.md): the number of the countdown is drawn above the head,
   the stopped item slides to the right place, and a hand in the bottom-left corner teaches when to tap.
   The character itself never moves: the place where the item must stop stays still. Only the eyes blink.
   Everything heavy is painted once per drop on hidden canvases; a frame only copies them.
   Light mode (TV) and "reduce motion": the background stands still and has no moving pieces; the blink stays.
   Public names (criar, pintar, redimensionar, caixaImagem, quadros, leve, info) are used by app.js, tv.js and the tests. */
(function (root) {
  'use strict';
  var CONFETTI = ['#c6ff3d', '#ff4fa3', '#3ee8ff', '#ffd166'], STARS = ['#ffe9b0', '#ffffff', '#ffd166'];
  var COR_CAT = { PERFEITO: '#ffd166', BOM: '#c6ff3d', QUASE: '#3ee8ff', LONGE: '#ff8a8a' };
  var SEM_MOV = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;
  var DRIFT = 0.05;            // the background is painted this much bigger on every side, so it can drift
  var SHADOW = 14;             // room around the item for its soft shadow, in screen pixels
  var PIECES = { cloud: 4, petal: 12, spark: 14, bubble: 9, bokeh: 10, dust: 16, snow: 32 };
  var PETALS = ['#ffd1e8', '#ffffff', '#ff9ecb', '#a6e07a'];

  /* small repeatable generator: the moving pieces of a background are always born in the same places */
  function seeded(n) { var s = (n * 9301 + 49297) % 233280 || 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function wrap(v, a, b) { var w = b - a; return a + (((v - a) % w) + w) % w; }

  function criar(canvas, op) {
    var leve = !!(op && op.leve), ctx = canvas.getContext('2d');
    var still = leve || SEM_MOV;                       // background stands still, no moving pieces
    var W = 0, H = 0, dpr = 1, quadros = 0, clock = 0, light = null;   // clock: seconds of animation, moved only by pintar(dt)
    var confetti = [], lastResult = null, sinceResult = 0, dropKey = '', lastCount = '', sinceCount = 0, handSprite = null;
    var bgCache = { key: '', canvas: null }, charCache = { key: '', canvas: null }, itemCache = {}, outlineCache = { key: '' };
    var pieces = { key: '', list: [] };
    var eyes = { alpha: 0, target: 0, wait: 2, shut: 0, happy: 0, again: false, count: 0 };
    var scene = { caixa: null, contorno: null, rotulo: null, uhul: null, fundo: null, item: null, numero: null, mao: null, play: null };
    function newCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

    function redimensionar() {
      dpr = leve ? 1 : Math.min(2, root.devicePixelRatio || 1);
      W = canvas.clientWidth || root.innerWidth; H = canvas.clientHeight || root.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /* Where the character is drawn. A character of the game stands at the bottom, as tall as 80% of the screen and
       never wider than it (nothing is cut). A picture of the owner (meus/) is a whole photo: shown entire, centred. */
    function caixaImagem(c) {
      var w, h;
      if (c.meu) { var e = Math.min(W / c.largura, H / c.altura); w = c.largura * e; h = c.altura * e; return { x: (W - w) / 2, y: (H - h) / 2, w: w, h: h }; }
      h = Math.min(H * 0.8, W * c.altura / c.largura); w = h * c.largura / c.altura;
      return { x: (W - w) / 2, y: H - h, w: w, h: h };
    }

    /* ---------- background ---------- */
    function background(f) {
      var key = (f ? f.src : '-') + '|' + W + 'x' + H + '@' + dpr;
      if (bgCache.key !== key) {
        var m = still ? 0 : DRIFT, w = W * (1 + 2 * m), h = H * (1 + 2 * m), t = newCanvas(w * dpr, h * dpr), g = t.getContext('2d', { alpha: false });   // opaque: a plain copy every frame, no blending
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (f && f.img) {
          var e = Math.max(w / (f.img.naturalWidth || f.img.width || 1), h / (f.img.naturalHeight || f.img.height || 1));
          var iw = (f.img.naturalWidth || f.img.width || 1) * e, ih = (f.img.naturalHeight || f.img.height || 1) * e;
          g.drawImage(f.img, (w - iw) / 2, (h - ih) / 2, iw, ih);
        } else {   // no background came with the drop: a plain backdrop in the colours of the game
          var gr = g.createRadialGradient(w / 2, 0, 0, w / 2, h * 0.4, Math.max(w, h) * 0.8);
          gr.addColorStop(0, '#3a2d8f'); gr.addColorStop(1, '#0b0a1f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        }
        bgCache = { key: key, canvas: t, w: w, h: h, m: m };
      }
      var dx = 0, dy = 0;
      if (!still) { dx = Math.sin(clock * TAU / 26) * W * 0.035; dy = Math.sin(clock * TAU / 34 + 1) * H * 0.02; }
      ctx.drawImage(bgCache.canvas, -bgCache.m * W + dx, -bgCache.m * H + dy, bgCache.w, bgCache.h);
    }

    /* moving pieces of the background: each one is a function of the clock only (no state to keep) */
    function buildPieces(f) {
      var list = [], rnd = seeded(f.id.length * 31 + f.id.charCodeAt(0)), between = function (a, b) { return a + rnd() * (b - a); };
      (f.enfeite || []).forEach(function (kind) {
        for (var i = 0; i < PIECES[kind]; i++) {
          if (kind === 'cloud') list.push({ k: kind, x: between(-0.2, 1.1), y: between(0.04, 0.30), s: between(0.5, 1), v: between(0.012, 0.026) });
          else if (kind === 'petal') list.push({ k: kind, x: between(0, 1), y: between(-0.1, 1), s: between(5, 9), v: between(0.035, 0.07), a: between(0, 6), w: between(0.6, 1.5), c: PETALS[i % 4] });
          else if (kind === 'spark') list.push({ k: kind, x: between(0.04, 0.96), y: between(0.03, 0.5), s: between(5, 11), a: between(0, 6), w: between(1.2, 2.6) });
          else if (kind === 'bubble') list.push({ k: kind, x: between(0, 1), y: between(0, 1.1), s: between(8, 22), v: between(0.03, 0.06), a: between(0, 6), w: between(0.5, 1.1) });
          else if (kind === 'snow') list.push({ k: kind, x: between(0, 1), y: between(0, 1), s: between(2, 4.6), v: between(0.045, 0.1), a: between(0, 6), w: between(0.5, 1.4) });
          else if (kind === 'bokeh') list.push({ k: kind, x: between(0, 1), y: between(0, 0.6), s: between(26, 70), a: between(0, 6), w: between(0.25, 0.6), v: between(-0.006, 0.006) });
          else list.push({ k: 'dust', x: between(0, 1), y: between(0, 1), s: between(1, 2.4), v: between(0.008, 0.02), a: between(0, 6), w: between(0.6, 1.4) });
        }
      });
      return list;
    }
    function star(x, y, s) {
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
    }
    /* one soft light, painted once; each frame only copies it with its own size and strength */
    function lightSprite() {
      if (!light) {
        var n = 128, g, gr; light = newCanvas(n, n); g = light.getContext('2d'); gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
        gr.addColorStop(0, 'rgba(255,222,160,1)'); gr.addColorStop(0.75, 'rgba(255,214,150,0.85)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
        g.fillStyle = gr; g.fillRect(0, 0, n, n);
      }
      return light;
    }
    function drawPieces(f) {
      if (pieces.key !== f.id) pieces = { key: f.id, list: buildPieces(f) };
      var t = clock, k = Math.max(1, Math.min(W, H) / 420), x, y, a, u;
      ctx.save();
      pieces.list.forEach(function (p) {
        ctx.globalAlpha = 1;
        if (p.k === 'cloud') {
          x = wrap(p.x + p.v * t, -0.3, 1.25) * W; y = p.y * H; u = 34 * p.s * Math.max(1, W / 520);
          ctx.fillStyle = 'rgba(214,226,255,0.9)'; ctx.beginPath(); ctx.ellipse(x, y + u * 0.34, u * 1.9, u * 0.5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath();
          ctx.arc(x - u * 1.05, y, u * 0.62, 0, TAU); ctx.arc(x - u * 0.25, y - u * 0.42, u * 0.85, 0, TAU); ctx.arc(x + u * 0.7, y - u * 0.12, u * 0.7, 0, TAU); ctx.arc(x + u * 1.35, y + u * 0.08, u * 0.45, 0, TAU);
          ctx.rect(x - u * 1.5, y - u * 0.05, u * 3, u * 0.5); ctx.fill();
        } else if (p.k === 'petal') {
          a = p.a + p.w * t; x = (p.x + Math.sin(a) * 0.03) * W; y = wrap(p.y + p.v * t, -0.05, 1.05) * H;
          ctx.save(); ctx.translate(x, y); ctx.rotate(a * 1.4); ctx.scale(1, 0.55 + 0.45 * Math.cos(a * 2));
          ctx.fillStyle = p.c; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(0, 0, p.s * k, p.s * k * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
        } else if (p.k === 'spark') {
          a = Math.max(0, Math.sin(p.a + p.w * t));
          ctx.globalAlpha = a * 0.95; ctx.fillStyle = '#fff'; star(p.x * W, p.y * H, p.s * k * (0.5 + a * 0.7));
        } else if (p.k === 'bubble') {
          a = p.a + p.w * t; x = (p.x + Math.sin(a) * 0.025) * W; y = wrap(p.y - p.v * t, -0.08, 1.08) * H; u = p.s * k;
          ctx.globalAlpha = 0.75; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.beginPath(); ctx.arc(x, y, u, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - u * 0.38, y - u * 0.4, u * 0.22, u * 0.12, -0.7, 0, TAU); ctx.fill();
        } else if (p.k === 'bokeh') {
          x = wrap(p.x + p.v * t, -0.1, 1.1) * W; y = p.y * H; u = p.s * k; a = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(p.a + p.w * t));
          ctx.globalAlpha = a; ctx.drawImage(lightSprite(), x - u, y - u, u * 2, u * 2);
        } else if (p.k === 'snow') {   // flakes going down, swaying a little; the small ones fainter, as if further away. One plain circle each
          a = p.a + p.w * t;
          ctx.globalAlpha = 0.45 + p.s * 0.1; ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc((p.x + Math.sin(a) * 0.02) * W, wrap(p.y + p.v * t, -0.03, 1.03) * H, p.s * k, 0, TAU); ctx.fill();
        } else {
          a = p.a + p.w * t;
          ctx.globalAlpha = 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(a * 2)); ctx.fillStyle = '#fff3d6';
          ctx.beginPath(); ctx.arc((p.x + Math.sin(a) * 0.02) * W, wrap(p.y - p.v * t, -0.03, 1.03) * H, p.s * k, 0, TAU); ctx.fill();
        }
      });
      ctx.restore();
    }

    /* ---------- character and blink ---------- */
    function character(c, cx) {
      var key = c.src + '|' + Math.round(cx.w) + 'x' + Math.round(cx.h) + '@' + dpr;
      if (charCache.key !== key) {
        var t = newCanvas(cx.w * dpr, cx.h * dpr), g = t.getContext('2d');
        if (c.meu) {   // the owner's photo: rounded corners and a white rim, like a printed picture
          var r = Math.min(t.width, t.height) * 0.04, b = Math.max(2, Math.round(3 * dpr));
          g.beginPath(); g.moveTo(r, 0); g.arcTo(t.width, 0, t.width, t.height, r); g.arcTo(t.width, t.height, 0, t.height, r); g.arcTo(0, t.height, 0, 0, r); g.arcTo(0, 0, t.width, 0, r); g.closePath();
          g.save(); g.clip(); g.drawImage(c.img, 0, 0, t.width, t.height); g.restore();
          g.lineWidth = b * 2; g.strokeStyle = '#fff'; g.save(); g.clip(); g.stroke(); g.restore();
        } else g.drawImage(c.img, 0, 0, t.width, t.height);
        charCache = { key: key, canvas: t };
      }
      ctx.drawImage(charCache.canvas, cx.x, cx.y, cx.w, cx.h);
    }
    /* the eyes close for an instant now and then; on a Perfect they stay closed a little longer (a happy face) */
    function blink(c, cx, dt) {
      if (!c.imgPisca || !c.olhos) return;
      if (dt > 0) {
        if (eyes.happy > 0) { eyes.happy -= dt; eyes.target = eyes.happy > 0 ? 1 : 0; }
        else if (eyes.shut > 0) {
          eyes.shut -= dt;
          if (eyes.shut <= 0) { eyes.target = 0; eyes.wait = eyes.again ? 0.16 : 2.5 + Math.random() * 3; eyes.again = false; }
        } else {
          eyes.wait -= dt;
          if (eyes.wait <= 0) { eyes.target = 1; eyes.shut = 0.13; eyes.count++; eyes.again = !eyes.again && Math.random() < 0.18; }
        }
        var step = dt / 0.07;
        eyes.alpha += Math.max(-step, Math.min(step, eyes.target - eyes.alpha));
      }
      if (eyes.alpha <= 0) return;
      var z = c.olhos;
      ctx.save(); ctx.globalAlpha = eyes.alpha;
      ctx.drawImage(c.imgPisca, cx.x + z.x * cx.w, cx.y + z.y * cx.h, z.l * cx.w, z.a * cx.h);
      ctx.restore();
    }

    /* ---------- item and its outline ---------- */
    function itemBitmap(it, iw, ih) {
      var key = it.src + '|' + Math.round(iw) + '@' + dpr, bmp = itemCache[key];
      if (!bmp) {
        bmp = newCanvas(iw * dpr, ih * dpr); bmp.getContext('2d').drawImage(it.img, 0, 0, bmp.width, bmp.height);
        if (Object.keys(itemCache).length > 40) itemCache = {};
        itemCache[key] = bmp;
      }
      return bmp;
    }
    /* the item with its soft shadow, painted once per size (not in the light mode): each frame only copies it */
    function shadowed(bmp) {
      if (leve) return null;
      if (!bmp.shadowed) {
        var m = SHADOW * dpr, c = newCanvas(bmp.width + 2 * m, bmp.height + 2 * m), g = c.getContext('2d');
        g.shadowColor = 'rgba(20,8,40,0.3)'; g.shadowBlur = 6; g.shadowOffsetY = 6; g.drawImage(bmp, m, m);
        bmp.shadowed = c;
      }
      return bmp.shadowed;
    }
    /* Outline of the item on the right place: a white ring in the item's own shape (faint inside), with a dark
       rim so it shows on a light background and, outside the light mode, a golden glow. Painted once per drop. */
    function outlineBitmap(it, bmp, iw, ih) {
      var key = it.src + '|' + Math.round(iw) + '@' + dpr;
      if (outlineCache.key === key) return outlineCache;
      var t = Math.max(2.5, Math.min(5, iw * 0.022)), m = Math.ceil(t + (leve ? 3 : 18)), w = iw + 2 * m, h = ih + 2 * m;
      function grown(by, colour, hole) {   // the item's silhouette, grown by "by" pixels, in one colour, with the item cut out
        var c = newCanvas(w * dpr, h * dpr), g = c.getContext('2d');
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (var a = 0; a < 16; a++) g.drawImage(bmp, m + Math.cos(a * TAU / 16) * by, m + Math.sin(a * TAU / 16) * by, iw, ih);
        g.globalCompositeOperation = 'source-in'; g.fillStyle = colour; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'destination-out'; g.globalAlpha = hole; g.drawImage(bmp, m, m, iw, ih);
        return c;
      }
      var white = grown(t, '#fff', 0.84), dark = grown(t + 1.5, '#2b1642', 1), out = newCanvas(w * dpr, h * dpr), g = out.getContext('2d');
      if (!leve) { g.save(); g.shadowColor = '#ffd166'; g.shadowBlur = 9 * dpr; g.drawImage(white, 0, 0); g.restore(); }
      g.drawImage(dark, 0, 0); g.drawImage(white, 0, 0);
      outlineCache = { key: key, canvas: out, m: m, w: w, h: h };
      return outlineCache;
    }
    function place(x, y, rot) { ctx.translate(x, y); ctx.rotate(rot * Math.PI / 180); }
    function outline(o, it, L, cx, iw, ih, alpha) {
      var tx = cx.x + L.x * cx.w, ty = cx.y + L.y * cx.h, rot = L.rot || 0, x0 = -it.encaixe.x * iw - o.m, y0 = -it.encaixe.y * ih - o.m;
      ctx.save(); ctx.globalAlpha = alpha; place(tx, ty, rot); ctx.drawImage(o.canvas, x0, y0, o.w, o.h); ctx.restore();
      var co = Math.cos(rot * Math.PI / 180), si = Math.sin(rot * Math.PI / 180), xs = [], ys = [];
      [[x0, y0], [x0 + o.w, y0], [x0, y0 + o.h], [x0 + o.w, y0 + o.h]].forEach(function (p) { xs.push(tx + p[0] * co - p[1] * si); ys.push(ty + p[0] * si + p[1] * co); });
      var ax = Math.min.apply(null, xs) - 1, ay = Math.min.apply(null, ys) - 1;
      return { x: ax, y: ay, w: Math.max.apply(null, xs) + 1 - ax, h: Math.max.apply(null, ys) + 1 - ay, alfa: alpha };
    }
    function item(bmp, it, cx, iw, ih, pos, alpha) {
      ctx.save(); ctx.globalAlpha = alpha; place(cx.x + pos.x * cx.w, cx.y + pos.y * cx.h, pos.rot || 0);
      var sh = shadowed(bmp);
      if (sh) ctx.drawImage(sh, -it.encaixe.x * iw - SHADOW, -it.encaixe.y * ih - SHADOW, iw + 2 * SHADOW, ih + 2 * SHADOW);
      else ctx.drawImage(bmp, -it.encaixe.x * iw, -it.encaixe.y * ih, iw, ih);
      ctx.restore();
    }

    /* ---------- confetti and words ---------- */
    function burst(x, y, real) {
      var n = leve ? 30 : 110;
      for (var k = 0; k < n; k++) {
        var a = Math.random() * TAU, v = 200 + Math.random() * 500;
        confetti.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 300, cor: (real ? STARS : CONFETTI)[k % (real ? 3 : 4)], r: Math.random() * 6, s: real ? 4 + Math.random() * 5 : 0, vida: 1.6 });
      }
    }
    function moveConfetti(dt) {
      confetti = confetti.filter(function (p) { return (p.vida -= dt) > 0; });
      confetti.forEach(function (p) {
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 8;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.vida);
        ctx.fillStyle = p.cor; if (p.s) star(0, 0, p.s); else ctx.fillRect(-6, -3, 12, 6); ctx.restore();
      });
    }
    /* writes a word and returns where it is, top and bottom, so the tests can check it never sits on the face */
    function word(t, x, y, size, colour, scale) {
      ctx.font = '700 ' + size + 'px Fredoka, system-ui, sans-serif';
      var wide = ctx.measureText(t).width; if (wide > W * 0.94) { size *= W * 0.94 / wide; ctx.font = '700 ' + size + 'px Fredoka, system-ui, sans-serif'; }
      var lw = Math.max(4, size / 7);
      ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = lw; ctx.strokeStyle = '#1b1030'; ctx.strokeText(t, 0, 0);
      ctx.fillStyle = colour; ctx.fillText(t, 0, 0); ctx.restore();
      wide = Math.min(wide, W * 0.94);
      return { topo: y - size / 2 - lw / 2, base: y + size / 2 + lw / 2, esq: x - wide / 2 - lw / 2, dir: x + wide / 2 + lw / 2 };
    }
    /* words and numbers pop in, except on TV and with reduced motion */
    function popIn(since) { var p = Math.min(1, since / 0.25); return still ? 1 : 0.55 + 0.45 * (1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2)); }

    /* ---------- the hand that teaches the tap ---------- */
    function rounded(g, x, y, w, h, r) {
      g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    }
    /* a white glove pointing up, painted once in a box of 100 × 100 (the fingertip is at 40, 10): a frame only copies it */
    function handBitmap(size) {
      var n = Math.max(1, Math.round(size * dpr));
      if (handSprite && handSprite.width === n) return handSprite;
      var c = newCanvas(n, n), g = c.getContext('2d'), u = n / 100;
      function glove() {
        g.beginPath();
        rounded(g, 31, 8, 18, 58, 9);            // the pointing finger
        rounded(g, 49, 38, 15, 32, 7.5);         // the three folded fingers
        rounded(g, 62, 42, 14, 30, 7);
        rounded(g, 73, 47, 12, 28, 6);
        rounded(g, 31, 48, 54, 38, 14);          // the palm
        g.moveTo(34, 62); g.ellipse(24, 62, 9, 16, -0.45, 0, TAU);   // the thumb
      }
      g.setTransform(u, 0, 0, u, 0, 0); g.lineJoin = 'round';
      g.lineWidth = 8; g.strokeStyle = '#1b1030'; glove(); g.stroke();
      g.fillStyle = '#fff'; glove(); g.fill();
      g.lineWidth = 2.2; g.strokeStyle = 'rgba(27,16,48,0.35)'; g.beginPath(); g.moveTo(49, 50); g.lineTo(49, 66); g.moveTo(63, 50); g.lineTo(63, 68); g.moveTo(74, 53); g.lineTo(74, 70); g.stroke();
      g.lineWidth = 8; g.strokeStyle = '#1b1030'; g.fillStyle = '#ff4fa3'; g.beginPath(); rounded(g, 36, 82, 44, 14, 6); g.stroke(); g.fill();   // the cuff
      handSprite = c;
      return c;
    }
    /* In the bottom-left corner, clear of the face and of the middle of the picture. press = 0 (waiting) to 1 (down):
       the finger rises to a ring that closes on it. Returns the box it uses, for the tests. */
    function hand(press) {
      press = Math.max(0, Math.min(1, press));
      var S = Math.max(64, Math.min(120, Math.min(W, H) * 0.26)), m = Math.max(10, S * 0.12), x = m, y = H - S - m;
      var tx = x + S * 0.42, ty = y + S * 0.24, hs = S * 0.72;
      var bob = SEM_MOV || press > 0 ? 0 : Math.sin(clock * TAU / 1.4) * S * 0.015;
      ctx.save();
      ctx.globalAlpha = 0.4 + 0.6 * press; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(3, S * 0.05);
      ctx.beginPath(); ctx.arc(tx, ty, S * (0.2 - 0.08 * press), 0, TAU); ctx.stroke();
      if (press >= 1) { ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(tx, ty, S * 0.09, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.drawImage(handBitmap(hs), tx - hs * 0.4, ty - hs * 0.1 + (1 - press) * S * 0.09 + bob, hs, hs);
      ctx.restore();
      return { x: x, y: y, w: S, h: S, aperta: press };
    }

    /* estado = round of the engine; extra = { pos, resultado, rotulo, uhul, pausado, dt, semContorno, contagem, mao }
       contagem: the number of the countdown ('3', '2', '1'), drawn instead of the falling item; mao: how far the hand is
       pressed (0 to 1), or nothing for no hand */
    function pintar(estado, extra) {
      quadros++;
      if (!W) redimensionar();
      var q = estado.quedas[estado.i]; if (!q) return;
      var dt = extra.dt || 0, c = q.cenario, it = q.item, L = c.lugares[q.lugar], cx = caixaImagem(c), r = extra.resultado;
      clock += dt;
      var key = estado.i + '|' + c.src + '|' + it.src;
      if (key !== dropKey) { dropKey = key; eyes.alpha = 0; eyes.target = 0; eyes.shut = 0; eyes.happy = 0; eyes.again = false; eyes.wait = 1.5 + Math.random() * 2.5; }

      background(q.fundo);
      if (!still && q.fundo) drawPieces(q.fundo);
      character(c, cx);
      var fresh = !!r && r !== lastResult;   // the first frame of a result
      if (fresh) { lastResult = r; sinceResult = 0; }
      if (!r) lastResult = null; else sinceResult += dt;
      if (fresh && r.categoria === 'PERFEITO') eyes.happy = 1.2;
      blink(c, cx, dt);

      var iw = L.tam * (it.escala || 1) * cx.w, ih = iw * ((it.img.naturalHeight || it.img.height || 1) / (it.img.naturalWidth || it.img.width || 1));
      var bmp = itemBitmap(it, iw, ih);
      /* the outline shows the right place from the start; on Crazy only for the first second; after the stop it stays, dimmed */
      var seen = r ? 0.45 : estado.nivel === 'maluco' ? (estado.t < 0.7 ? 1 : Math.max(0, (1 - estado.t) / 0.3)) : 1;
      if (!r && seen > 0) seen *= SEM_MOV ? 0.9 : 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(clock * TAU / 1.1));
      scene.contorno = !extra.semContorno && seen > 0 ? outline(outlineBitmap(it, bmp, iw, ih), it, L, cx, iw, ih, seen) : null;
      /* no item during the countdown. After a stop it rests where it stopped and then slides to the right place (the
         points were decided at the stop; with "reduce motion" it jumps) */
      scene.item = null;
      if (extra.pos && !extra.contagem) {
        var at = r ? root.Peluqueria.assentar(extra.pos, L, sinceResult, SEM_MOV) : extra.pos;
        item(bmp, it, cx, iw, ih, at, r ? 1 : Math.min(1, 0.15 + estado.t / 0.2));
        scene.item = { x: at.x, y: at.y, rot: at.rot || 0 };
      }

      if (fresh && r.categoria === 'PERFEITO' && !SEM_MOV) burst(cx.x + L.x * cx.w, cx.y + L.y * cx.h, c.estilo !== 'desenho');
      moveConfetti(dt);
      scene.rotulo = scene.uhul = scene.numero = scene.mao = scene.play = null;
      var top = leve ? 84 : 62;   // below the score and the buttons of the page
      if (extra.contagem) {   // 3, 2, 1 above the head, where the words of the result live: never on the face
        if (extra.contagem !== lastCount) { lastCount = extra.contagem; sinceCount = 0; }
        sinceCount += dt;
        var ns = Math.min(W * 0.24, H * 0.16), nl = Math.max(4, ns / 7), ny = top + ns / 2 + nl / 2, nx = W / 2, o = scene.contorno;
        ctx.font = '700 ' + ns + 'px Fredoka, system-ui, sans-serif';
        var half = (ctx.measureText('3').width + nl) / 2;   // the widest of the three, so the number does not jump sideways
        /* when the glowing place reaches the number, the number steps aside, to the left or to the right, if it fits */
        if (o && o.y < ny + ns / 2 + nl / 2 && o.y + o.h > ny - ns / 2 - nl / 2 && o.x < nx + half && o.x + o.w > nx - half) {
          if (o.x - 8 - 2 * half >= 6) nx = o.x - 8 - half;
          else if (o.x + o.w + 8 + 2 * half <= W - 6) nx = o.x + o.w + 8 + half;
        }
        var n = word(extra.contagem, nx, ny, ns, '#ffd166', popIn(sinceCount));
        scene.numero = { texto: extra.contagem, topo: n.topo, base: n.base, esq: nx - half, dir: nx + half };
      } else lastCount = '';
      if (r) {
        /* the words live above the head and below the mouth */
        var pop = popIn(sinceResult), size = Math.min(W * 0.12, H * 0.1), y = Math.max(H * 0.11, top + size / 2);
        var a = word(extra.rotulo, W / 2, y, size, COR_CAT[r.categoria], pop);
        var b = word('+' + r.pontos + (r.mult > 1 ? '  ×' + r.mult : ''), W / 2, y + size * 0.95, size * 0.5, '#fff', pop);
        scene.rotulo = { topo: a.topo, base: b.base, esq: Math.min(a.esq, b.esq), dir: Math.max(a.dir, b.dir) };
        if (extra.uhul) scene.uhul = word(extra.uhul, W / 2, H * 0.9, size * 0.9, '#ff4fa3', pop);
        if (!extra.pausado) {   // ▶ médio, como no Instagram
          var R = Math.min(W, H) * 0.06, px = W - R * 1.6, py = H - R * 1.6;
          ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.arc(px, py, R, 0, TAU); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px - R * 0.35, py - R * 0.5); ctx.lineTo(px + R * 0.55, py); ctx.lineTo(px - R * 0.35, py + R * 0.5); ctx.closePath(); ctx.fill(); ctx.restore();
          scene.play = { x: px - R, y: py - R, w: R * 2, h: R * 2 };
        }
      } else if (typeof extra.mao === 'number' && !extra.contagem) scene.mao = hand(extra.mao);
      scene.caixa = cx; scene.fundo = q.fundo ? q.fundo.id : null;
    }

    /* what the last frame drew, in screen pixels: for the tests and the ?debug box */
    function info() { return { caixa: scene.caixa, contorno: scene.contorno, rotulo: scene.rotulo, uhul: scene.uhul, fundo: scene.fundo, piscadas: eyes.count, item: scene.item, numero: scene.numero, mao: scene.mao, play: scene.play }; }

    return { redimensionar: redimensionar, pintar: pintar, caixaImagem: caixaImagem, info: info, quadros: function () { return quadros; }, get leve() { return leve; } };
  }

  root.PeluqueriaDesenho = { criar: criar };
})(typeof self !== 'undefined' ? self : this);
