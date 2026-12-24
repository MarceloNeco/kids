/* Purpurina Nova Era: GIF of the runway and of the party (owner, 22/Nov/2026: "função pra gerar um GIF com o desfile ou a
   baladinha e compartilhar, por exemplo WhatsApp"). Made on the device, without internet or libraries: every frame is painted
   on a small canvas, gets its own 256 colours (median cut) and is compressed as the GIF89a format asks (LZW).
   PurpurinaGif.gravar(draw, { n, fps, w, h, andamento }) -> Promise<Blob image/gif>
   PurpurinaGif.codificar([ImageData], hundredths of a second) -> Blob (used by the tests) */
(function (raiz) {
  'use strict';

  // ---------- cores: corte na mediana (até 256 cores por quadro) ----------
  function paleta(px, n) {
    var amostra = [], passo = Math.max(1, Math.floor(px.length / 4 / 60000));
    for (var i = 0; i < px.length; i += 4 * passo) amostra.push((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
    var caixas = [amostra];
    function faixa(cx) {
      var mn = [255, 255, 255], mx = [0, 0, 0];
      for (var k = 0; k < cx.length; k++) { var c = cx[k], r = c >> 16, g = (c >> 8) & 255, b = c & 255;
        if (r < mn[0]) mn[0] = r; if (r > mx[0]) mx[0] = r; if (g < mn[1]) mn[1] = g; if (g > mx[1]) mx[1] = g; if (b < mn[2]) mn[2] = b; if (b > mx[2]) mx[2] = b; }
      var d = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]], canal = d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2;
      return { canal: canal, tam: d[canal] };
    }
    while (caixas.length < n) {
      var melhor = -1, nota = 0, info = null;
      for (var j = 0; j < caixas.length; j++) { if (caixas[j].length < 2) continue; var f = faixa(caixas[j]), v = f.tam * Math.sqrt(caixas[j].length); if (v > nota) { nota = v; melhor = j; info = f; } }
      if (melhor < 0 || nota === 0) break;
      var sh = info.canal === 0 ? 16 : info.canal === 1 ? 8 : 0, cx = caixas[melhor];
      cx.sort(function (a, b) { return ((a >> sh) & 255) - ((b >> sh) & 255); });
      var meio = cx.length >> 1;
      caixas.splice(melhor, 1, cx.slice(0, meio), cx.slice(meio));
    }
    var pal = [];
    caixas.forEach(function (cx) {
      if (!cx.length) return;
      var r = 0, g = 0, b = 0; for (var k = 0; k < cx.length; k++) { r += cx[k] >> 16; g += (cx[k] >> 8) & 255; b += cx[k] & 255; }
      pal.push([Math.round(r / cx.length), Math.round(g / cx.length), Math.round(b / cx.length)]);
    });
    while (pal.length < 256) pal.push([0, 0, 0]);
    return pal;
  }
  function indices(px, pal) {
    var memo = new Int16Array(32768).fill(-1), out = new Uint8Array(px.length / 4);
    for (var i = 0, p = 0; i < px.length; i += 4, p++) {
      var r = px[i], g = px[i + 1], b = px[i + 2], ch = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3), m = memo[ch];
      if (m < 0) {
        var best = 0, bd = 1e9;
        for (var k = 0; k < pal.length; k++) { var dr = pal[k][0] - r, dg = pal[k][1] - g, db = pal[k][2] - b, d = dr * dr * 2 + dg * dg * 4 + db * db * 3; if (d < bd) { bd = d; best = k; } }
        m = memo[ch] = best;
      }
      out[p] = m;
    }
    return out;
  }

  // ---------- compressão LZW do GIF (código mínimo 8 bits, até 12 bits) ----------
  function lzw(idx) {
    var saida = [], bloco = [], acum = 0, nbits = 0, tam = 9, CLEAR = 256, FIM = 257, prox = 258, dic = new Map();
    function poe(cod) {
      acum |= cod << nbits; nbits += tam;
      while (nbits >= 8) { bloco.push(acum & 255); acum >>>= 8; nbits -= 8; if (bloco.length === 255) { saida.push(255); Array.prototype.push.apply(saida, bloco); bloco = []; } }
    }
    poe(CLEAR);
    var w = idx[0];
    for (var i = 1; i < idx.length; i++) {
      var k = idx[i], chave = (w << 8) | k, achou = dic.get(chave);
      if (achou !== undefined) { w = achou; continue; }
      poe(w);
      if (prox < 4096) { dic.set(chave, prox++); if (prox > (1 << tam) && tam < 12) tam++; }
      else { poe(CLEAR); dic = new Map(); prox = 258; tam = 9; }
      w = k;
    }
    poe(w); poe(FIM);
    if (nbits > 0) { bloco.push(acum & 255); if (bloco.length === 255) { saida.push(255); Array.prototype.push.apply(saida, bloco); bloco = []; } }
    if (bloco.length) { saida.push(bloco.length); Array.prototype.push.apply(saida, bloco); }
    saida.push(0);
    return new Uint8Array(saida);
  }

  function Codificador(w, h, atraso) {
    var partes = [], cab = [];
    function txt(s) { for (var i = 0; i < s.length; i++) cab.push(s.charCodeAt(i)); }
    function u16(v) { cab.push(v & 255, (v >> 8) & 255); }
    txt('GIF89a'); u16(w); u16(h); cab.push(0x00, 0, 0);   // sem paleta global (cada quadro traz a sua)
    cab.push(0x21, 0xFF, 11); txt('NETSCAPE2.0'); cab.push(3, 1, 0, 0, 0);   // repete para sempre
    partes.push(new Uint8Array(cab));
    return {
      quadro: function (img) {
        var pal = paleta(img.data, 256), ix = indices(img.data, pal), c = [];
        c.push(0x21, 0xF9, 4, 0x04, atraso & 255, (atraso >> 8) & 255, 0, 0);   // tempo de cada quadro (centésimos)
        c.push(0x2C, 0, 0, 0, 0, w & 255, w >> 8, h & 255, h >> 8, 0x87);       // quadro inteiro, com paleta própria de 256
        pal.forEach(function (p) { c.push(p[0], p[1], p[2]); });
        c.push(8);
        partes.push(new Uint8Array(c), lzw(ix));
      },
      fim: function () { partes.push(new Uint8Array([0x3B])); return new Blob(partes, { type: 'image/gif' }); }
    };
  }
  function codificar(quadros, atraso) {
    var g = Codificador(quadros[0].width, quadros[0].height, atraso || 10);
    quadros.forEach(function (q) { g.quadro(q); });
    return g.fim();
  }

  // draw(ctx, w, h, i) paints frame i; o = { n: frames, fps, w, h, andamento(0..1) }. One frame at a time, so the screen keeps answering
  function gravar(draw, o) {
    return new Promise(function (ok, erro) {
      var cv = document.createElement('canvas'), g = Codificador(o.w, o.h, Math.round(100 / o.fps)), i = 0; cv.width = o.w; cv.height = o.h;
      var c = cv.getContext('2d', { willReadFrequently: true });
      (function next() {
        if (i >= o.n) { ok(g.fim()); return; }
        try { draw(c, o.w, o.h, i); g.quadro(c.getImageData(0, 0, o.w, o.h)); } catch (e) { erro(e); return; }
        o.andamento(++i / o.n); setTimeout(next, 0);
      })();
    });
  }

  var API = { gravar: gravar, codificar: codificar, paleta: paleta, lzw: lzw };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  raiz.PurpurinaGif = API;
})(typeof window !== 'undefined' ? window : this);
