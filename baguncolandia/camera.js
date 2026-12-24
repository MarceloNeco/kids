/* Bagunçolândia — the view of a phone held upright, when the world stays 1280 × 720 but the screen is tall:
     house  1 player in the house: the room is shown from close, with ceiling (or sky) above, and the view follows the child;
     duo    2 players: two windows of the same world, player 1 on top and player 2 below.
   Only numbers here (no drawing, no page): desenho.js draws with them and app.js turns a finger into a place of the world.
   Units: "world" = 1280 × 720; "stage" = the canvas drawing units (720 wide). Spec: docs/specs/baguncolandia-tela-de-jogo.md */
(function (root, make) {
  if (typeof module !== 'undefined' && module.exports) module.exports = make();
  else root.Camera = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var WW = 1280, WH = 720;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* fits: a duo window never shows much more than one half of the world (an upright tablet does) */
  function duoFits(w, h) { return w / (h / 2) <= 1.25; }

  function create(kind, w, h) {
    var duo = kind === 'duo', k = duo ? h / 2 / WH : clamp((h - 300) / WH, 1.1, 1.45), wide = w / k;
    var V = { kind: kind, w: w, h: h, k: k, wide: wide, top: duo ? 0 : Math.round(h - 60 - WH * k), x: duo ? [0, WW - wide] : [(WW - wide) / 2], goal: [null, null], up: 0 }, top0 = V.top;
    /* x = left edge of what window i shows */
    V.look = function (i, center, now) { var x = clamp(center - wide / 2, 0, WW - wide); if (now) { V.x[i] = x; V.goal[i] = null; } else V.goal[i] = x; };
    /* brings a place into view, moving as little as possible */
    V.reveal = function (i, x) { var m = Math.min(110, wide * 0.22), from = V.goal[i] == null ? V.x[i] : V.goal[i]; if (x < from + m) V.goal[i] = clamp(x - m, 0, WW - wide); else if (x > from + wide - m) V.goal[i] = clamp(x + m - wide, 0, WW - wide); };
    V.pan = function (i, dx) { V.goal[i] = null; V.x[i] = clamp(V.x[i] + dx, 0, WW - wide); };
    /* the whole view goes up a little (end screen: the buttons cover the lower half) */
    V.lift = function (by) { V.up = by ? V.up || by : 0; };
    V.step = function (dt) { V.top += (top0 - V.up - V.top) * Math.min(1, dt * 5); V.goal.forEach(function (g, i) { if (g == null || V.x[i] == null) return; V.x[i] += (g - V.x[i]) * Math.min(1, dt * 5); if (Math.abs(g - V.x[i]) < 0.5) { V.x[i] = g; V.goal[i] = null; } }); };
    /* world → stage */
    V.stage = function (x, y, i) { i = duo ? i || 0 : 0; return { x: (x - V.x[i]) * k, y: V.top + (duo ? i * h / 2 : 0) + y * k }; };
    /* finger (0 to 1 of the canvas) → world (0 to 1). lane: the half where this finger started */
    V.world = function (nx, ny, lane) { var i = duo ? lane == null ? (ny < 0.5 ? 0 : 1) : lane : 0, y = ny * h - V.top - (duo ? i * h / 2 : 0); return { x: clamp((V.x[i] + nx * wide) / WW, 0, 1), y: clamp(y / k / WH, 0, 1), lane: duo ? i : null }; };
    return V;
  }
  return { create: create, duoFits: duoFits, WW: WW, WH: WH };
});
