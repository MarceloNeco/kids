/* GLUB GLUB — prêmios de vestir (0.3.0; docs/specs/glub-glub-missoes.md): o mesmo desenho do Juca e da Lili com outra cor na
   palha do chapéu e na vara. A máscara img/roupa-<desenho>.webp diz onde pintar (vermelho = palha, verde = vara, azul = o chapéu inteiro, para o ícone do prêmio); a luz e as
   sombras do desenho ficam.
   GlubRoupa.vestida(nome, im, roupa) → canvas pintado, ou null enquanto a máscara não chega (quem chama desenha o original)
     nome = 'juca', 'juca-acena'…; im = a imagem original; roupa = [chapéu, vara] (posições em GlubRegras.CHAPEUS e VARAS)
   GlubRoupa.carregar(nomes) → Promise · GlubRoupa.recorte(nome, im, roupa, 'chapeu' | 'vara') → canvas só com a peça */
(function (raiz) {
  'use strict';
  var CHAPEU = [null, [62, 142, 255], [168, 92, 240], 'arcoiris'], VARA = [null, [255, 58, 82], [255, 190, 28], 'arcoiris'];
  var MASC = {}, PRONTA = {}, base = 'img/';
  function tela(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function pontos(im, w, h) { var c = tela(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); var d = x.getImageData(0, 0, w, h); c.width = 0; return d; }
  function carregar(nomes) {
    return Promise.all(nomes.map(function (n) {
      if (!MASC[n]) MASC[n] = { p: new Promise(function (ok) { var im = new Image(); im.onload = function () { MASC[n].im = im; ok(true); }; im.onerror = function () { delete MASC[n]; ok(false); }; im.src = base + 'roupa-' + n + '.webp'; }) };
      return MASC[n].p;
    }));
  }
  function arcoiris(h) {   // h de 0 a 1 → vermelho, laranja, amarelo, verde, azul, roxo
    h = Math.max(0, Math.min(0.8, h * 0.8)) * 6;
    var x = 1 - Math.abs(h % 2 - 1), c = h < 1 ? [1, x, 0] : h < 2 ? [x, 1, 0] : h < 3 ? [0, 1, x] : h < 4 ? [0, x, 1] : [x, 0, 1];
    return [70 + 185 * c[0], 70 + 185 * c[1], 70 + 185 * c[2]];
  }
  // pinta: a cor escurece e clareia com a luz do desenho original
  function pintar(d, i, cor, m) {
    var a = d.data, luz = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255 * 1.38, brilho = Math.max(0, luz - 1) * 200;
    for (var k = 0; k < 3; k++) a[i + k] = a[i + k] * (1 - m) + Math.min(255, cor[k] * Math.min(1.12, luz) + brilho) * m;
  }
  function fazer(nome, im, roupa, so) {
    var w = im.naturalWidth, h = im.naturalHeight, d = pontos(im, w, h), q = pontos(MASC[nome].im, w, h).data, ch = CHAPEU[roupa[0]], va = VARA[roupa[1]], y, x, i;
    var cx = [], cy = [];
    if (ch === 'arcoiris') for (x = 0; x < w; x++) cx[x] = arcoiris(x / w * 1.15 - 0.05);
    if (va === 'arcoiris') for (y = 0; y < h; y++) cy[y] = arcoiris((y / h - 0.1) * 1.7);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = (y * w + x) * 4;
      if (ch && q[i] > 8 && q[i] >= q[i + 1]) pintar(d, i, ch === 'arcoiris' ? cx[x] : ch, q[i] / 255);
      if (va && q[i + 1] > 8 && q[i + 1] > q[i]) pintar(d, i, va === 'arcoiris' ? cy[y] : va, q[i + 1] / 255);
      if (so) d.data[i + 3] = d.data[i + 3] * Math.min(1, q[i + (so === 'vara' ? 1 : 2)] / 200);
    }
    var c = tela(w, h); c.getContext('2d').putImageData(d, 0, 0);
    return c;
  }
  function vestida(nome, im, roupa) {
    if (!im || !im.naturalWidth || !roupa || (!roupa[0] && !roupa[1])) return null;
    var id = roupa[0] + ',' + roupa[1], p = PRONTA[nome];
    if (p && p.id === id) return p.c;
    if (!MASC[nome] || !MASC[nome].im) { carregar([nome]); return null; }
    if (p) { if (raiz.GlubMolejo) raiz.GlubMolejo.soltar(p.c); p.c.width = 0; }   // trocou de prêmio: a pintura de antes sai da memória
    p = PRONTA[nome] = { id: id, c: fazer(nome, im, roupa) };
    return p.c;
  }
  function recorte(nome, im, roupa, peca) {   // só o chapéu ou só a vara, sem sobra em volta (para os botões do álbum)
    if (!im || !im.naturalWidth || !MASC[nome] || !MASC[nome].im) return null;
    var c = fazer(nome, im, roupa, peca), w = c.width, h = c.height, a = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) if (a[(y * w + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    var r = tela(Math.max(1, x1 - x0 + 2), Math.max(1, y1 - y0 + 2)); r.getContext('2d').drawImage(c, -x0, -y0); c.width = 0;
    return r;
  }
  raiz.GlubRoupa = { vestida: vestida, carregar: carregar, recorte: recorte, pasta: function (p) { base = p; } };
})(window);
