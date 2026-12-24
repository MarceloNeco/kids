/* Meu Pequeno Amiguinho 3D — paints the grey pictures of the plush studio (ferramentas/amiguinho-3d/) with the colours the child picked.
   shade = grey picture; mask (half size): red = light part, green = accent, blue = mark. Colours: { base, light, accent, mark }, each '#rrggbb'
   or a list of them (a gradient from top to bottom). Runs in the page; nothing is redrawn while a colour does not change. */
(function (root) {
  'use strict';
  var MID = 0.80;                                          // grey of a well lit coat in the pictures: it becomes exactly the colour picked
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  var TABLES = {}, count = 0;                               // tables already made: few colours are used again and again
  // 256 greys → colour: shadows keep the colour (they get richer, not greyer), highlights go towards white
  function ramp(c) {
    var key = Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]); if (TABLES[key]) return TABLES[key]; if (++count > 400) { TABLES = {}; count = 1; }
    var t = TABLES[key] = new Uint8ClampedArray(768);
    for (var i = 0; i < 256; i++) { var v = i / 255 / MID; for (var k = 0; k < 3; k++) { var x = Math.max(c[k] / 255, 0.02) * (v < 1 ? 1 - [0.02, 0.13, 0.12][k] * (1 - v) * 1.4 : 1); t[i * 3 + k] = 255 * (v <= 1 ? Math.pow(x, 1 + 0.75 * (1 - v)) * Math.pow(v, 1.25) : x + (1 - x) * Math.min(1, (v - 1) * 1.5)); } }
    return t;
  }
  // the same for every colour value of a print: grey × value, made once
  var PRINT = null;
  function prints() { if (PRINT) return; PRINT = []; for (var i = 0; i < 256; i++) for (var k = 0; k < 3; k++) { var t = new Uint8ClampedArray(256), v = i / 255 / MID; for (var c = 0; c < 256; c++) { var x = Math.max(c / 255, 0.02) * (v < 1 ? 1 - [0.02, 0.13, 0.12][k] * (1 - v) * 1.4 : 1); t[c] = 255 * (v <= 1 ? Math.pow(x, 1 + 0.75 * (1 - v)) * Math.pow(v, 1.25) : x + (1 - x) * Math.min(1, (v - 1) * 1.5)); } PRINT.push(t); } }
  function ramps(c, rows) {                                // one table, or one per row for a gradient
    if (typeof c === 'string') { var one = ramp(rgb(c)); return function () { return one; }; }
    var l = c.map(rgb), N = 24, T = []; for (var i = 0; i < N; i++) { var u = i / (N - 1) * (l.length - 1), k = Math.min(l.length - 2, Math.floor(u)); T.push(ramp(mix(l[k], l[k + 1], u - k))); }
    return function (y) { return T[Math.max(0, Math.min(N - 1, Math.round(rows(y) * (N - 1))))]; };
  }
  // shade, mask: images already loaded; tex: canvas with what is printed on the cloth (takes the place of the base colour); at: [top, height] of this piece inside the whole buddy (0..1), so a gradient runs through all pieces; size: 1 or smaller
  function paint(shade, mask, colors, at, tex, size) {
    var w = Math.ceil((shade.naturalWidth || shade.width) * (size || 1)), h = Math.ceil((shade.naturalHeight || shade.height) * (size || 1)), c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true }), m = null; at = at || [0, 1]; x.imageSmoothingQuality = 'high'; if (tex) prints();
    var t = tex ? tex.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data : null;
    if (mask) { x.drawImage(mask, 0, 0, w, h); m = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); }
    x.drawImage(shade, 0, 0, w, h); var im = x.getImageData(0, 0, w, h), d = im.data, rows = function (y) { return at[0] + at[1] * y / h; };
    var B = ramps(colors.base, rows), L = ramps(colors.light || '#ffffff', rows), A = ramps(colors.accent || '#f7a8b8', rows), K = ramps(colors.mark || '#33303a', rows);
    for (var y = 0, i = 0; y < h; y++) {
      var b = B(y), l = L(y), a = A(y), k = K(y);
      for (var q = 0; q < w; q++, i += 4) {
        if (!d[i + 3]) continue;
        var g = d[i] * 3, r = b[g], gg = b[g + 1], bb = b[g + 2], o;
        if (t && t[i + 3]) { o = g; r = PRINT[o + 0][t[i]]; gg = PRINT[o + 1][t[i + 1]]; bb = PRINT[o + 2][t[i + 2]]; }
        if (m) { var u = m[i] / 255, v = m[i + 1] / 255, z = m[i + 2] / 255; if (z > .03) { r += (k[g] - r) * z; gg += (k[g + 1] - gg) * z; bb += (k[g + 2] - bb) * z; } if (u > .03) { r += (l[g] - r) * u; gg += (l[g + 1] - gg) * u; bb += (l[g + 2] - bb) * u; } if (v > .03) { r += (a[g] - r) * v; gg += (a[g + 1] - gg) * v; bb += (a[g + 2] - bb) * v; } }
        d[i] = r; d[i + 1] = gg; d[i + 2] = bb;
      }
    }
    x.putImageData(im, 0, 0); return c;
  }
  root.BuddyTint = { paint: paint, rgb: rgb, hex: hex, mix: mix };
})(typeof window !== 'undefined' ? window : globalThis);
