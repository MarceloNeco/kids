/* Peluqueria — carrega e valida os personagens: personagens/personagens.json (do jogo) e meus/cenarios.json (do dono),
   e os fundos: fundos/fundos.json. Também traz o carregador comum usado por itens.js. Lista quebrada, arquivo que
   não existe ou entrada inválida nunca derrubam o jogo: ficam de fora e o motivo vai para "avisos" (aparece no ?debug).
   Each character of the game also loads its closed-eyes cut-out (imgPisca); an entry from meus/ is marked "meu". */
(function (root, fabrica) {
  if (typeof module !== 'undefined' && module.exports) module.exports = fabrica(require('./jogo.js'));
  else root.PeluqueriaCenarios = fabrica(root.Peluqueria);
})(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';
  var MAX_MEUS = 60;

  function imagem(src) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () {   // a device that cannot open WebP (iPad or iPhone before iOS 14) gets the PNG copy
        if (/\.webp$/i.test(src)) imagem(src.replace(/\.webp$/i, '.png')).then(ok); else ok(null);
      };
      im.src = src;
    });
  }

  function lista(url, avisos) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (t) {
      var v = JSON.parse(t);
      if (!Array.isArray(v)) throw new Error('não é uma lista');
      return v;
    }).catch(function (e) { avisos.push(url + ': ' + (e && e.message || e)); return []; });
  }

  /* Lê <pasta>/<arquivo> e meus/<arquivo>, valida cada entrada e carrega a imagem.
     Devolve { jogo: [...], meus: [...] }; cada entrada ganha src e img. */
  function origem(dir, arquivo, validar, avisos, max) {
    return lista(dir + '/' + arquivo, avisos).then(function (v) {
      if (v.length > max) { avisos.push(dir + '/' + arquivo + ': só as primeiras ' + max); v = v.slice(0, max); }
      return Promise.all(v.map(function (o, k) {
        var limpo = validar(o);
        if (!limpo) { avisos.push(dir + '/' + arquivo + ': entrada ' + (k + 1) + ' inválida'); return null; }
        limpo.src = dir + '/' + limpo.arquivo;
        return imagem(limpo.src).then(function (im) {
          if (!im) { avisos.push(limpo.src + ': imagem não carregou'); return null; }
          limpo.img = im;
          if (/\.webp$/i.test(limpo.src) && /\.png$/i.test(im.src)) limpo.src = limpo.src.replace(/\.webp$/i, '.png');   // the PNG copy opened
          if (!limpo.pisca) return limpo;
          return imagem(dir + '/' + limpo.pisca).then(function (fechado) {   // without it the character just does not blink
            if (fechado) limpo.imgPisca = fechado; else avisos.push(dir + '/' + limpo.pisca + ': imagem não carregou');
            return limpo;
          });
        });
      }));
    }).then(function (v) { return v.filter(Boolean); });
  }
  function carregarCatalogo(pasta, arquivo, validar, avisos, arquivoMeus) {
    return Promise.all([origem(pasta, arquivo, validar, avisos, Infinity), origem('meus', arquivoMeus || arquivo, validar, avisos, MAX_MEUS)]).then(function (r) {
      r[1].forEach(function (o) { o.meu = true; delete o.pisca; delete o.olhos; delete o.imgPisca; });   // the owner's picture: shown whole, never blinks
      return { jogo: r[0], meus: r[1] };
    });
  }

  var avisos = [];
  return {
    avisos: avisos,
    carregar: function () { return carregarCatalogo('personagens', 'personagens.json', P.validarCenario, avisos, 'cenarios.json'); },
    carregarFundos: function () { return origem('fundos', 'fundos.json', P.validarFundo, avisos, Infinity); },
    carregarCatalogo: carregarCatalogo
  };
});
