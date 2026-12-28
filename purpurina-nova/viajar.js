/* Purpurina Nova Era — a personagem viaja para os outros jogos (dono, 22/Nov/2026; peça comum ../personagens.js).
   A personagem do "brincar livre" (localStorage "purpurinaNova.atual") vira "Purpurina Nova Era" nos outros jogos (ex.:
   pilota no Vruuum!): retrato 256×256 (rosto e busto) e corpo 384×512 (inteira), fundo transparente, desenhados pelo
   painted-stage.js. Sai ao deixar o estúdio, ao esconder/fechar a página e ao abrir o jogo, só quando ela mudou desde a última vez.
   Arquivo à parte, que se liga sozinho (não mexe no app.js): só olha a tela #estudio. Nada sai do aparelho.
   Escrito em JavaScript antigo (sem =>), como o resto do jogo. */
(function (raiz) {
  'use strict';
  var JOGO = 'purpurina-nova', ID = 'purpurina-nova:minha', NOME = 'Purpurina Nova Era';
  var ATUAL = 'purpurinaNova.atual', EXPORTADO = 'purpurinaNova.exportado';
  function BP() { return raiz.BolinhoPersonagens; }
  function ler(k) { try { var v = raiz.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  // a piece of the picture (x, y, width, height) in another size, as PNG with a transparent background
  function cut(from, r, w, h) { var c = raiz.document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(from, -r[0] * w / r[2], -r[1] * h / r[3], from.width * w / r[2], from.height * h / r[3]); return c.toDataURL('image/png'); }
  function exportar() {
    try {
      var L = raiz.PaintedLook, S = raiz.PaintedStage, bruto = ler(ATUAL);
      if (!BP() || !bruto) return Promise.resolve(false);   // ainda não brincou: nada para levar
      var e = L.clean(Object.assign({}, bruto, { phone: 'none' })), marca = JSON.stringify(e);
      var ja = BP().listar({ jogo: JOGO }).some(function (p) { return p.id === ID; });
      if (ja && ler(EXPORTADO) === marca) return Promise.resolve(false);   // não mudou
      return S.still(e, 720, 1280, { alone: true, pose: 'stand' }).then(function (girl) {
        return BP().salvar({ id: ID, jogo: JOGO, nome: NOME, tipo: 'pessoa', retrato: cut(girl, [140, 190, 440, 440], 256, 256), corpo: cut(girl, [-120, 0, 960, 1280], 384, 512) });
      }).then(function (r) { if (r) try { raiz.localStorage.setItem(EXPORTADO, JSON.stringify(marca)); } catch (x) { /* ok */ } return !!r; }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  var est = raiz.document.getElementById('estudio');
  if (est && raiz.MutationObserver) {
    var estava = est.classList.contains('ativa');
    new raiz.MutationObserver(function () { var agora = est.classList.contains('ativa'); if (estava && !agora) exportar(); estava = agora; }).observe(est, { attributes: true, attributeFilter: ['class'] });
  }
  raiz.addEventListener('pagehide', function () { exportar(); });
  raiz.document.addEventListener('visibilitychange', function () { if (raiz.document.hidden) exportar(); });
  setTimeout(exportar, 1500);
  raiz.PurpurinaViajar = { exportar: exportar };
})(this);
