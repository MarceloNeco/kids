/* Bagunçolândia — what each child is working towards in the modes that had no goal of their own:
     juice  🍉 Slice: what is cut falls into the blender; 8 pieces = a glass of juice;
     pins   🎳 Ball mayhem: a ball somebody touched knocks the bowling pins down; all six = strike.
   Rules (create, no page, tested in Node) and drawing (draw). Spec: docs/specs/baguncolandia-objetivos.md */
(function (root, make) {
  if (typeof module !== 'undefined' && module.exports) module.exports = make(root);
  else root.Goals = make(root);
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var NEED = 8, MIX = 1.4, STAND = 1.6, PIN_H = 104, BONUS = 30, PIN = 5, PER_TOUCH = 3, KIND = { corta: 'juice', bolas: 'pins' };

  /* env: lanes(j) → the lane of child j; height() → the stage; players; score(j, points) → adds (double counts); emit(event) */
  function create(env) {
    var all = {};
    function place(g) {   // bottom corner, on the outer side of each child; the stage may change in the middle of the match
      var r = env.lane(g.j), right = g.j === 1, w = g.kind === 'juice' ? 210 : 270, h = g.kind === 'juice' ? 200 : PIN_H + 24;
      g.box = { x: right ? r.x + r.w - w - 24 : r.x + (env.players === 2 ? 76 : 24), y: r.y + r.h - h - 24, w: w, h: h };
      if (g.pins) g.pins.forEach(function (p, i) { p.x = g.box.x + 26 + i * (w - 52) / 5; p.y = g.box.y + h - (i % 2 ? 14 : 0); });
    }
    function make(kind, j) {
      var g = { kind: kind, j: j, n: 0, next: 0, done: 0, need: NEED, phase: 'fill', t: 0, colors: [], nextFigs: [] };
      if (kind === 'pins') { g.phase = 'up'; g.pins = []; for (var i = 0; i < 6; i++) g.pins.push({ up: true, dir: 1, t: 9 }); }
      return g;
    }
    function of(mode) { var kind = KIND[mode]; if (!kind) return null; if (!all[kind]) { all[kind] = []; for (var j = 0; j < env.players; j++) all[kind].push(make(kind, j)); } all[kind].forEach(place); return all[kind]; }
    function cut(mode, j, fig) {
      var L = of(mode), g = L && L[j]; if (!g || g.kind !== 'juice') return;
      if (g.phase === 'mix') { g.nextFigs.push(fig); return; }
      g.n++; g.colors.push(fig); if (g.n >= NEED) { g.phase = 'mix'; g.t = 0; env.emit({ t: 'blend', j: j }); }
    }
    function step(mode, dt, things) {
      var L = of(mode); if (!L) return;
      L.forEach(function (g) {
        g.t += dt; var c = { x: g.box.x + g.box.w / 2, y: g.box.y };
        if (g.kind === 'juice') {
          if (g.phase !== 'mix' || g.t < MIX) return;
          g.done++; g.phase = 'fill'; g.t = 0; g.colors = g.nextFigs.slice(0, NEED - 1); g.n = g.colors.length; g.nextFigs = [];
          env.score(g.j, BONUS); env.emit({ t: 'juice', j: g.j, x: c.x, y: c.y, pontos: BONUS, n: g.done }); return;
        }
        g.pins.forEach(function (p) { p.t += dt; });
        if (g.phase === 'down') { if (g.t >= STAND) { g.phase = 'up'; g.pins.forEach(function (p) { p.up = true; p.t = 0; }); } return; }
        things.forEach(function (b) {
          if (b.touched > 0) b.touched -= dt / env.players;   // each lane passes here once
          if (b.morta || b.j !== g.j || b.estilo !== 'quica' || !(b.touched > 0)) return;
          g.pins.forEach(function (p) {
            if (!p.up || Math.abs(b.x - p.x) > b.raio + 10 || b.y + b.raio < p.y - PIN_H || b.y - b.raio > p.y || !(b.touched > 0)) return;
            if (++b.knocked > PER_TOUCH) { b.touched = 0; return; }
            p.up = false; p.t = 0; p.dir = b.vx < 0 ? -1 : 1; b.vx *= 0.94; env.score(g.j, PIN); env.emit({ t: 'pin', j: g.j, x: p.x, y: p.y - PIN_H, pontos: PIN });
          });
        });
        if (g.pins.every(function (p) { return !p.up; })) { g.phase = 'down'; g.t = 0; g.done++; env.score(g.j, BONUS); env.emit({ t: 'strike', j: g.j, x: c.x, y: c.y, pontos: BONUS, n: g.done }); }
      });
    }
    return { of: of, cut: cut, step: step };
  }

  /* ---------- drawing (desenho.js calls it, in world units) ---------- */
  function T(pt, en, es) { return root.BolinhoIdioma ? root.BolinhoIdioma.t(pt, en, es) : pt; }
  function box(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw(ctx, goals, o) { goals.forEach(function (g) { ctx.save(); (g.kind === 'juice' ? juice : pins)(ctx, g, o); ctx.restore(); }); }
  function hints(ctx, goals, o) { if (o.time < 5000) goals.forEach(function (g) { if (!g.done) { ctx.save(); hint(ctx, g, o); ctx.restore(); } }); }
  function count(ctx, g, icon, x, y, o) { if (!g.done) return; ctx.font = '700 34px ' + o.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.fillStyle = '#ffd166'; var t = icon + ' ' + g.done; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); }
  function hint(ctx, g, o) {   // the first seconds: what to do
    var t = g.kind === 'juice' ? T('Corte e faça suco!', 'Slice and make juice!', '¡Corta y haz zumo!') : T('Derrube os pinos!', 'Knock the pins down!', '¡Tira los bolos!'), b = g.box, y = b.y - 66 + 5 * Math.sin(o.ts / 200);
    ctx.font = '700 28px ' + o.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; var w = ctx.measureText(t).width + 36, r = o.lane(g.j), x = Math.max(r.x + w / 2 + 12, Math.min(r.x + r.w - w / 2 - 12, b.x + b.w / 2)), tip = b.x + (g.kind === 'juice' ? 62 : b.w / 2);
    ctx.fillStyle = 'rgba(255,255,255,.96)'; box(ctx, x - w / 2, y - 24, w, 48, 22); ctx.fill(); ctx.beginPath(); ctx.moveTo(tip - 12, y + 22); ctx.lineTo(tip + 12, y + 22); ctx.lineTo(tip, y + 42); ctx.fill(); ctx.fillStyle = '#2a1a5e'; ctx.fillText(t, x, y + 1);
  }
  function juice(ctx, g, o) {
    var b = g.box, mix = g.phase === 'mix', shake = mix && !o.calm ? Math.sin(o.ts / 18) * 2.5 : 0, x = b.x + 62 + shake, base = b.y + b.h, top = b.y + 26, jarH = base - 52 - top;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, base, 66, 10, 0, 0, 6.2832); ctx.fill();
    // jar: one wavy layer per piece, in the colour of the fruit; blending = one colour going round
    function side(y) { return 38 + 14 * (base - 52 - y) / jarH; }
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - 52, top); ctx.lineTo(x + 52, top); ctx.lineTo(x + 38, base - 52); ctx.lineTo(x - 38, base - 52); ctx.closePath(); ctx.fillStyle = 'rgba(225,245,254,.55)'; ctx.fill(); ctx.clip();
    var each = (jarH - 14) / NEED, y = base - 52;
    g.colors.forEach(function (fig, i) {
      var last = i === g.colors.length - 1, h = each * (last && !mix ? Math.min(1, 0.4 + g.t) : 1), y2 = y - h, wave = mix && !o.calm ? 6 : 2.5; ctx.fillStyle = o.color(mix ? g.colors[Math.floor(o.ts / 120 + i) % g.colors.length] : fig);
      ctx.beginPath(); ctx.moveTo(x - 60, y + 4); for (var k = 0; k <= 6; k++) ctx.lineTo(x - 60 + k * 20, y2 + Math.sin(o.ts / (mix ? 60 : 300) + k * 1.3 + i) * wave); ctx.lineTo(x + 60, y + 4); ctx.fill(); y = y2;
    });
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 52, top); ctx.lineTo(x - 38, base - 52); ctx.lineTo(x + 38, base - 52); ctx.lineTo(x + 52, top); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 48, top + 18); ctx.quadraticCurveTo(x + 84, top + 34, x + 42, top + jarH * 0.72); ctx.lineWidth = 9; ctx.stroke();   // handle
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - 36, top + 14, 7, jarH * 0.55);
    ctx.fillStyle = '#7c4dff'; box(ctx, x - 56, top - 14, 112, 18, 8); ctx.fill(); box(ctx, x - 14, top - 26, 28, 16, 6); ctx.fill();
    ctx.fillStyle = '#7c4dff'; ctx.beginPath(); ctx.moveTo(x - 42, base - 52); ctx.lineTo(x + 42, base - 52); ctx.lineTo(x + 54, base); ctx.lineTo(x - 54, base); ctx.fill();
    ctx.fillStyle = mix ? '#ffeb3b' : '#c6ff3d'; ctx.beginPath(); ctx.arc(x, base - 24, 11, 0, 6.2832); ctx.fill();
    // a glass that rises when it is ready, then the count
    if (g.done && g.phase === 'fill' && g.t < 1.3) glass(ctx, x + 92, base - 40 - Math.min(1, g.t * 3) * 40, 1 + 0.25 * Math.sin(Math.min(1, g.t * 2) * 3.14)); else if (g.done) glass(ctx, x + 92, base - 40, 1);
    count(ctx, g, '×', x + 92, base - 112, o);
  }
  function glass(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(16, -52); ctx.lineTo(30, -56); ctx.stroke(); ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-23, -22); ctx.lineTo(23, -22); ctx.lineTo(17, 38); ctx.lineTo(-17, 38); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-26, -34); ctx.lineTo(-18, 38); ctx.lineTo(18, 38); ctx.lineTo(26, -34); ctx.stroke(); ctx.restore(); }
  function pins(ctx, g, o) {
    g.pins.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (p) {
      var q = p.up ? 0 : Math.min(1, p.t / 0.35), rise = p.up && p.t < 0.3 && g.done ? 1 - p.t / 0.3 : 0, H = PIN_H; if (!p.up && g.phase === 'down' && g.t > STAND - 0.3) return;   // about to stand up again
      ctx.save(); ctx.translate(p.x, p.y - rise * 60); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 0, 20 + q * 26, 6, 0, 0, 6.2832); ctx.fill();
      ctx.rotate(p.dir * q * q * 1.5); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.bezierCurveTo(-27, -H * 0.3, -21, -H * 0.5, -9, -H * 0.66); ctx.bezierCurveTo(-7, -H * 0.74, -15, -H * 0.8, -13, -H * 0.9); ctx.bezierCurveTo(-10, -H * 1.02, 10, -H * 1.02, 13, -H * 0.9); ctx.bezierCurveTo(15, -H * 0.8, 7, -H * 0.74, 9, -H * 0.66); ctx.bezierCurveTo(21, -H * 0.5, 27, -H * 0.3, 11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff3c5f'; ctx.fillRect(-9, -H * 0.72, 18, 5); ctx.fillRect(-10, -H * 0.63, 20, 5);
      ctx.restore();
    });
    count(ctx, g, '🎳', g.box.x + g.box.w / 2, g.box.y - 22, o);
  }
  return { create: create, draw: draw, hints: hints, NEED: NEED };
});
