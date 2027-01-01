/* Haircut module of the Peluqueria — the colours of a client (spec docs/specs/estudio-fatia-14.md): a painting made again
   with another skin and another colour of hair, point by point, with the light and shade it has. Nothing here is a new
   painting. How much of a point is hair and how much is skin comes from which painting it is, from the outlines in the
   line of the client (clients.js) and, where the outline is not enough, from the colour of the point.
   Clothes, eyes, mouth, golden rings, the towel and the basin stay as they are. */
(function () {
  'use strict';
  var d = document, masks = {};
  var W = 1040, WASH = 768;                                // how wide a painting is, in its own points: the client in the chair, and at the basin
  var OWN = [220, 149, 112];                               // the skin of the paintings
  var INK = [82, 74, 71], INKY = 75;                       // black hair at the edge of the skin, as light as it gets, and how light that is

  var THIN = [198, 134, 101];                              // that skin at the temples

  function sheet(w, h) { var c = d.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rgb(s) { return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // how much of each point is inside some outlines of a client, 0 to 255, with a soft edge; found once for each size.
  // grow: how much wider than the outlines, in points; soft: how wide, in points, the edge that is neither in nor out (8 or 16)
  function inside(name, outlines, w, h, k, grow, soft) {
    var key = name + w, c, x, p, i, m, n;
    if (masks[key]) return masks[key];
    n = !soft ? 2 : k > 0.5 ? soft : soft / 4; c = sheet(Math.ceil(w / n), Math.ceil(h / n)); x = c.getContext('2d'); x.scale(k / n, k / n);
    outlines.forEach(function (o) { x.beginPath(); o.forEach(function (at) { x.lineTo(at[0], at[1]); }); x.closePath(); x.fill(); if (grow) { x.lineWidth = grow; x.stroke(); } });
    for (; n > 2; n /= 2) { m = sheet(c.width * 2, c.height * 2); m.getContext('2d').drawImage(c, 0, 0, m.width, m.height); c = m; }   // grown twice the size at a time: no steps
    m = sheet(w, h).getContext('2d'); m.drawImage(c, 0, 0, c.width * 2, c.height * 2); p = m.getImageData(0, 0, w, h).data;
    m = new Uint8Array(w * h); for (i = 0; i < m.length; i++) m[i] = p[i * 4 + 3];
    return (masks[key] = m);
  }
  // what each value of the skin of the paintings becomes, for red, green and blue
  function skinTable(s) {
    var t = [], k, v, r;
    for (k = 0; k < 3; k++) {
      t[k] = new Float32Array(256); r = s[k] / OWN[k];
      for (v = 0; v < 256; v++) t[k][v] = r <= 1 ? v * r : v < OWN[k] ? s[k] * Math.pow(v / OWN[k], 1 + k * 0.02) : 255 - (255 - v) * (255 - s[k]) / (255 - OWN[k]);
    }
    return t;
  }
  // what hair becomes, by how light it is there; ref: how light the hair of the painting is, on the whole. The light and
  // shade of black hair are so close that they are added to the new colour, not multiplied by it
  function hairTable(c, ref, dark) {
    var t = new Float32Array(768), g = [0.8, 1, dark ? 1.2 : 1.25], l, k, f;
    for (l = 0; l < 256; l++) {
      f = dark ? Math.max(0.42, Math.min(1.45, 0.8 + (l - ref) / 75)) : l / ref;
      for (k = 0; k < 3; k++) t[l * 3 + k] = f <= 1 ? c[k] * Math.pow(Math.max(f, 0.001), g[k]) : 255 - (255 - c[k]) * clamp(1 - (f - 1) * (dark ? 0.7 : 0.55));
    }
    return t;
  }

  window.StudioLooks = {
    // a sheet of w x h points with the painting pic in other colours. key: which painting of the client it is (its name in
    // the line of the client; 'whole' = a body that smiles, whose teeth, inside the outline teeth of the line, stay white); line: that line; skin, hair: the colours, or null for as painted; hairPic: for the painting
    // of the client at the basin, the one of the hair alone
    dress: function (pic, key, line, skin, hair, w, h, hairPic) {
      var c = sheet(w, h), x = c.getContext('2d', { willReadFrequently: true });
      var wash = key === 'basin' || key === 'basinHair', q = w / (wash ? WASH : W), dark = line.kind === 'coily';
      var whole = key === 'whole', face = key === 'blink' || key === 'oh' || key === 'smile', bare = key === 'spare', body = key === 'body' || whole, short = body || key === 'scalp';
      var m = null, only = null, white = null, deep = null, top = body ? 60 : 45, rim = !wash && line.rim, tS, tH, a, p, i, n, k, l, s, mx, r, g, b, ha, sk, thin, lit, u, v, z, gx, gy;
      x.drawImage(pic, 0, 0, w, h);
      if (!skin && !hair) return c;
      a = x.getImageData(0, 0, w, h); p = a.data;
      tS = skin && skinTable(rgb(skin)); tH = hair && hairTable(rgb(hair), line.light[short ? 1 : 0], dark);
      if (body && line.cap && !dark) deep = inside(line.id + 'deep', line.cap, w, h, q, 0, 64);   // a body seen from behind: how far inside the outline of its very short hair. From the height nape down the hair ends in skin: near the rim, there, only the dark points are hair
      if (wash) m = inside(line.id + 'wash', line.washed, w, h, q, dark ? 8 : 0);
      else if (body && line.cap) m = inside(line.id + 'cap', line.cap, w, h, q, 0, 8);   // the very short hair by its outline: black hair, and a body seen from behind (no face to go by: there the hair ends in the skin of the nape little by little, the light points first)
      else if ((body || bare) && line.face) m = inside(line.id + (bare ? 'spare' : 'body'), [line.face, [[0, line.neck], [W, line.neck], [W, 1400], [0, 1400]]], w, h, q, bare ? 0 : 26, bare ? 0 : 16);
      else if (line.plain && (key === 'front' || key === 'under' || key === 'messy')) m = inside(line.id + 'plain', [line.plain], w, h, q);
      if (whole && line.teeth && tS) white = inside(line.id + 'teeth', [line.teeth], w, h, q, 6);   // a body that smiles: her teeth are not skin
      if (key === 'basin') { only = sheet(w, h).getContext('2d'); only.drawImage(hairPic, 0, 0, w, h); only = only.getImageData(0, 0, w, h).data; }
      for (i = 0, n = 0; i < p.length; i += 4, n++) {
        if (!p[i + 3]) continue;
        r = p[i]; g = p[i + 1]; b = p[i + 2]; l = 0.3 * r + 0.59 * g + 0.11 * b;
        mx = Math.max(r, g, b); s = (mx - Math.min(r, g, b)) / Math.max(mx, 1); gx = n % w / q; gy = n / w / q;
        // ha: how much of the point is hair. At the basin the black hair has a rim, three points wide, out of its painting
        if (body) ha = dark ? m[n] / 255 * clamp((150 - l) / 105) : line.cap ? m[n] / 255 * clamp((178 - 42 * clamp((gy - line.nape + 40) / 40) * (1 - clamp((deep[n] / 255 - 0.75) * 4)) - l) / 28) : clamp((ha = 1 - m[n] / 255) + Math.max(-0.5, (line.light[1] - l) / 25) * 4 * ha * (1 - ha) * clamp((line.ear - 190 - gy) / 80));   // on the forehead it ends by strands: the dark points first
        else if (face || bare) ha = 0;
        else if (key === 'basin' && dark) ha = !only[i + 3] && !only[i - 9] && !only[i + 15] && !only[i + 3 - w * 12] && !only[i + 3 + w * 12] ? 0 : s < 0.2 ? clamp((190 - l) / 115) : clamp((125 - l) / 50);
        else if (key === 'basin') ha = (1 - m[n] / 255) * Math.max(only[i + 3] / 255, line.gap && gy > line.gap[0] && gy < line.gap[1] && r > g && g > b ? clamp((s - 0.2) / 0.1) : 0);
        else if (dark) ha = Math.max(clamp((150 - l) / 105), clamp((0.3 - s) / 0.15));
        else ha = m ? 1 - m[n] / 255 : 1;
        // black hair gets thin at the temples and the skin shows through it: how much hair there is (thin), and how light
        // it can be (lit), for light there is the skin and not a shine
        thin = 1; lit = top;
        if (dark && !wash && ha) {
          thin = Math.max(clamp((150 - l) / 105), clamp((0.3 - s) / 0.15)); lit = line.light[body ? 1 : 0]; lit += (top - lit) * clamp((0.35 - s) / 0.15);
          ha = body ? m[n] / 255 : 1;
        }
        // sk: of the rest, how much is skin
        sk = 0;
        if (tS && ha < 1 && r > b) {
          sk = clamp((s - 0.14) / 0.14) * clamp((r - b) / 30);
          if (wash) sk *= m[n] / 255 * clamp((r - g - 28) / 12) * clamp((g - b - 2) / 8);
          if (rim && l > 100 && gy < rim[2] && (gx < rim[0] || gx > rim[1])) sk = 1;
          if (bare) sk *= m && gy < line.ear ? m[n] / 255 : 0;   // a line without the outline of a face (a view from behind): its spare painting has no skin
          if (white && white[n]) sk *= 1 - white[n] / 255 * clamp((0.34 - s) / 0.08);   // inside the outline of the teeth, what has little colour is tooth
        }
        if (!ha && !sk) continue;
        for (k = 0; k < 3; k++) {
          v = p[i + k];
          u = sk ? v + (tS[k][v] - v) * sk : v;
          if (ha) {
            z = tH ? tH[((dark && l > lit ? Math.max(lit * 0.4, lit - (l - lit) * 0.5) : l) | 0) * 3 + k] : dark ? v + (INK[k] * l / INKY - v) * (tS ? clamp((s - 0.35) / 0.2) : 0) : body && tS ? v + (tS[k][v] - v) * clamp((s - 0.5) / 0.08) * clamp((l - 95) / 15) : v;
            if (thin < 1) z = (tS ? tS[k][THIN[k]] : THIN[k]) * (1 - thin) + (tH ? z : INK[k] * Math.min(1, l / INKY) * 0.6) * thin;
            u += (z - u) * ha;
          }
          p[i + k] = u;
        }
      }
      x.putImageData(a, 0, 0);
      return c;
    }
  };
})();
