/* Rabiscolândia — a "sala": canal por onde a TV e os celulares trocam mensagens pequenas. Supabase
   Realtime broadcast, canal "rabisco-<código>", aberto pela peça comum ../sala-rede.js (endereço, chave publishable
   e o supabase-js da pasta comum, carregado só quando alguém abre a TV ou conecta o celular).
   Com ?teste (ou ?local), o canal é um BroadcastChannel do próprio navegador (testes sem internet).
   Só passam pontos (onde mirar) e comandos — NUNCA imagem da câmera. Toda mensagem que chega passa por
   validar() antes de ser usada (a sala é pública: qualquer um com o código manda).
   DesenhoSala.abrir(codigo, aoReceber) → Promise<{ mandar(msg), fechar() }> */
(function (raiz) {
  'use strict';
  var R = raiz.BolinhoRede || (typeof require === 'function' ? require('../sala-rede.js') : null);   // shared piece

  var TIPOS = { oi: 1, tchau: 1, tv: 1, mira: 1, ferramenta: 1, cmd: 1 };
  var ACOES = ['desfazer', 'limpar', 'zoommais', 'zoommenos', 'ajustar', 'carimbo', 'fundo', 'pagina', 'livre', 'musica', 'foto'];
  function texto(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }
  function num01(v) { return typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(1, v)) : null; }
  function id(v, max) { return texto(v, max).replace(/[^a-z0-9-]/gi, ''); }
  function validar(m) {
    if (!m || typeof m !== 'object' || !TIPOS[m.t]) return null;
    var r = { t: m.t, id: id(m.id, 12) };
    if (m.nome != null) r.nome = texto(m.nome, 16).replace(/[<>]/g, '');
    if (m.t === 'mira') {
      var x = num01(m.x), y = num01(m.y);
      if (x == null || y == null) return null;
      r.x = x; r.y = y; r.d = m.d === 1 || m.d === true ? 1 : 0;
      r.m = ['toque', 'giro', 'mao'].indexOf(m.m) >= 0 ? m.m : 'toque';
    }
    if (m.t === 'ferramenta') {
      if (m.pincel != null) r.pincel = id(m.pincel, 20);
      if (m.cor != null && /^#[0-9a-f]{6}$/i.test(m.cor)) r.cor = m.cor;
      if (typeof m.tam === 'number' && isFinite(m.tam)) r.tam = Math.max(1, Math.min(200, m.tam));
    }
    if (m.t === 'cmd') {
      if (ACOES.indexOf(m.acao) < 0) return null;
      r.acao = m.acao;
      if (m.v != null) r.v = texto(m.v, 24).replace(/[<>"'`\\]/g, '');
      if (m.tipo != null) r.tipo = ['emoji', 'vivo'].indexOf(m.tipo) >= 0 ? m.tipo : '';
      if (m.mov != null) r.mov = id(m.mov, 12);
      if (m.modo != null) r.modo = ['livre', 'colorir', 'numeros'].indexOf(m.modo) >= 0 ? m.modo : 'colorir';
    }
    if (m.t === 'tv' && m.cor != null && /^#[0-9a-f]{6}$/i.test(m.cor)) r.cor = m.cor;
    return r;
  }

  var API = { abrir: function (codigo, aoReceber) { return R.abrir({ canal: 'rabisco-' + codigo, validar: validar, aoReceber: aoReceber, eventos: 30 }); }, validar: validar, codigoNovo: R.codigoNovo, idNovo: R.idNovo, LOCAL: R.LOCAL, ACOES: ACOES };
  raiz.DesenhoSala = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
