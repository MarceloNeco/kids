/* Peluqueria — a "sala": o canal por onde a TV e os celulares trocam mensagens pequenas (sem vídeo).
   De verdade: Supabase Realtime broadcast, canal "peluqueria-<código>", aberto pela peça comum ../sala-rede.js
   (endereço, chave publishable e o supabase-js da pasta comum, carregado só quando alguém abre a TV ou o controle).
   Com ?teste (ou ?local), o canal é um BroadcastChannel do próprio navegador: o teste abre a TV e o celular em duas
   abas, sem internet.
   Toda mensagem que chega passa por Peluqueria.validarMensagem antes de ser usada.
   Sala.abrir(codigo, aoReceber) → Promise<{ mandar(msg), fechar() }> */
(function (root) {
  'use strict';
  var R = root.BolinhoRede;   // ../sala-rede.js (shared piece: address, key, code, the three transports)
  var V = root.Peluqueria.validarMensagem;

  root.PeluqueriaSala = {
    abrir: function (codigo, aoReceber) { return R.abrir({ canal: 'peluqueria-' + codigo, validar: V, aoReceber: aoReceber }); },
    codigoNovo: R.codigoNovo, idNovo: R.idNovo, LOCAL: R.LOCAL
  };
})(typeof self !== 'undefined' ? self : this);
