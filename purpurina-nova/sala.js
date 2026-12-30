/* Purpurina — a "sala": canal por onde a TV e os celulares trocam mensagens pequenas (o visual de cada
   personagem, giro, desfile e os comandos de música). Supabase Realtime broadcast, canal "purpurina-<código>",
   aberto pela peça comum ../sala-rede.js (endereço, chave publishable e o supabase-js da pasta comum, carregado só
   quando alguém abre a TV ou conecta o celular).
   Com ?teste (ou ?local), o canal é um BroadcastChannel do próprio navegador (testes sem internet).
   Toda mensagem que chega passa por validar() antes de ser usada.
   PurpurinaSala.abrir(codigo, aoReceber) → Promise<{ mandar(msg), fechar() }> */
(function (raiz) {
  'use strict';
  var R = raiz.BolinhoRede || (typeof require === 'function' ? require('../sala-rede.js') : null);   // shared piece

  var TIPOS = { oi: 1, visual: 1, giro: 1, volta: 1, desfile: 1, musica: 1, som: 1, tchau: 1, tv: 1 };
  function texto(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }
  /* Só passa o que o app sabe usar; o resto é jogado fora (a sala é pública: qualquer um com o código manda). */
  function validar(m) {
    if (!m || typeof m !== 'object' || !TIPOS[m.t]) return null;
    var r = { t: m.t, id: texto(m.id, 12).replace(/[^a-z0-9]/gi, '') };
    if (m.nome != null) r.nome = texto(m.nome, 16).replace(/[<>]/g, '');
    if (m.e && typeof m.e === 'object' && !Array.isArray(m.e)) {
      var e = {}; Object.keys(m.e).slice(0, 80).forEach(function (k) { if (/^[a-zA-Z]{2,20}$/.test(k) && typeof m.e[k] === 'string') e[k] = k === 'caseName' ? m.e[k].slice(0, 48).replace(/[^\p{L}\p{N} .!'-]/gu, '').slice(0, 24) : m.e[k].slice(0, 24); else if (/Size$/.test(k) && typeof m.e[k] === 'number' && [1, 2, 3, 4].indexOf(Math.abs(m.e[k])) >= 0) e[k] = m.e[k]; });   // size of a piece: -4 to 4
      r.e = e;   // caseName, the name on the phone case, comes with only what may be written there
    }
    if (typeof m.ang === 'number' && isFinite(m.ang)) r.ang = ((m.ang % 360) + 360) % 360;
    if (m.d != null) r.d = texto(m.d, 20).replace(/[^a-z]/gi, '');
    if (typeof m.est === 'number') r.est = Math.max(0, Math.min(3, Math.round(m.est)));
    if (m.fonte != null) r.fonte = ['purpurina', 'youtube', 'spotify'].indexOf(m.fonte) >= 0 ? m.fonte : '';
    if (m.ref != null) r.ref = texto(m.ref, 60).replace(/[^A-Za-z0-9_:-]/g, '');
    if (m.acao != null) r.acao = ['tocar', 'pausar', 'prox', 'ant', 'parar'].indexOf(m.acao) >= 0 ? m.acao : '';
    if (m.titulo != null) r.titulo = texto(m.titulo, 80);
    if (typeof m.tocando === 'boolean') r.tocando = m.tocando;
    return r;
  }

  var API = { abrir: function (codigo, aoReceber) { return R.abrir({ canal: 'purpurina-' + codigo, validar: validar, aoReceber: aoReceber }); }, validar: validar, codigoNovo: R.codigoNovo, idNovo: R.idNovo, LOCAL: R.LOCAL };
  raiz.PurpurinaSala = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
