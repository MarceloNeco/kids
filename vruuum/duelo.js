/* Vruuum! — duelo, cada um no seu celular (dono, 16/Nov/2026: "2 no mesmo celular não funciona no celular").

   O CANAL: o mesmo dos outros jogos do Bolinho que jogam em aparelhos diferentes (Batalha Naval, Rabiscolândia):
   Supabase Realtime "broadcast" num canal "vruuum-<código>" (código de 6 letras), aberto pela peça comum
   ../sala-rede.js (endereço, chave publishable e o supabase-js da pasta comum, carregado só quando alguém joga em rede). Com ?teste (ou ?local) o canal é um BroadcastChannel do navegador (testes sem internet).
   A sala é pública (quem tem o código manda mensagem): TODA mensagem passa por validar() antes de ser usada, e a tela
   só usa textContent com o que veio de fora.

   AS MENSAGENS (t = tipo):
     oi     { id, nome, veic, cor, pers, h }   estou aqui (a cada 2 s na sala; h = 1 se sou quem criou o duelo)
     largar { id, rid, sem, niv, mun, riv }    quem criou começa a corrida: semente, nível, cenários e os rivais do
                                               computador ([{ id, veic, cor, vel, curva }], vazio = sem rivais)
     pos    { id, rid, z, x, v, tu, pu, c, tm, pt }   onde eu estou (10 por segundo durante a corrida)
     riv    { id, rid, r: [[z, x, tu, c, tm], ...] }  onde estão os rivais do computador (só quem criou manda)
     tchau  { id }                              saí do duelo
   CELULAR COMO CONTROLE DA TV (canal "vruuum-tv-<código>"; a TV mostra o código, cada celular vira um controle):
     ctl    { id, d, p, g, r? }   do celular: direção (-1 a 1), quantos pulos já pediu, quantas vezes tocou em Começar, quantos raios
     vaga   { id, alvo, j, b? }   da TV: o celular "alvo" é o jogador j (0 ou 1; -1 = já tem dois controles); b 1 = é a Bruxinha (mostra o ⚡)
   Cada aparelho corre a SUA corrida (mesma semente = mesma pista); o outro aparece como mais um corredor, movido pelo
   que chega do canal (com um pouquinho de atraso, que o dono aceitou). Os rivais do computador quem move é quem criou.

   VruuumDuelo.abrir(codigo, aoReceber, aoCair) → Promise<{ mandar(msg), fechar() }>
   VruuumDuelo.validar(msg) → a mensagem limpa, ou null */
(function (raiz) {
  'use strict';
  var R = raiz.BolinhoRede || (typeof require === 'function' ? require('../sala-rede.js') : null);   // shared piece
  function codigo(v) { v = typeof v === 'string' ? v.trim().toUpperCase() : ''; return /^[A-Z]{6}$/.test(v) ? v : null; }

  // ---------- validar o que chega ----------
  function id8(v) { return typeof v === 'string' && /^[a-z0-9]{8}$/.test(v) ? v : null; }
  function nome(v) { return typeof v === 'string' ? v.replace(/[<>&"'`\\\u0000-\u001f\u007f]/g, '').trim().slice(0, 14) : ''; }
  function palavra(v) { return typeof v === 'string' && /^[a-z0-9-]{1,24}$/i.test(v) ? v : null; }
  function cor(v) { return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null; }
  function num(v, min, max) { return typeof v === 'number' && isFinite(v) && v >= min && v <= max ? v : null; }
  var Z = 1e8;
  function validar(m) {
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return null;
    var id = id8(m.id); if (!id) return null;
    if (m.t === 'oi') {
      var o = { t: 'oi', id: id, nome: nome(m.nome), veic: palavra(m.veic), cor: cor(m.cor), pers: palavra(m.pers), h: m.h === 1 ? 1 : 0 };
      if (typeof m.kit === 'string' && /^[a-z]{0,8}-[a-z]{0,8}-[a-z]{0,8}$/.test(m.kit)) o.kit = m.kit;   // 2.0: the parts of the garage
      return o.veic && o.cor ? o : null;
    }
    if (m.t === 'largar') {
      var rid = id8(m.rid), sem = num(m.sem, 1, 2147483647), niv = ['crianca', 'normal', 'turbo'].indexOf(m.niv) >= 0 ? m.niv : null;
      if (!rid || sem === null || !niv || !Array.isArray(m.mun) || m.mun.length > 4 || !Array.isArray(m.riv) || m.riv.length > 8) return null;
      var mun = m.mun.map(palavra); if (mun.some(function (x) { return !x; })) return null;
      var riv = [];
      for (var k = 0; k < m.riv.length; k++) {
        var r = m.riv[k]; if (!r || typeof r !== 'object') return null;
        var rr = { id: palavra(r.id), veic: palavra(r.veic), cor: cor(r.cor), vel: num(r.vel, 0.5, 1.5), curva: num(r.curva, 0.5, 1.5) };
        if (!rr.id || !rr.veic || !rr.cor || rr.vel === null || rr.curva === null) return null;
        riv.push(rr);
      }
      return { t: 'largar', id: id, rid: rid, sem: sem, niv: niv, mun: mun, riv: riv };
    }
    if (m.t === 'pos') {
      var p = { t: 'pos', id: id, rid: id8(m.rid), z: num(m.z, -Z, Z), x: num(m.x, -5, 5), v: num(m.v, -1e5, 1e5), tu: num(m.tu, 0, 60), pu: num(m.pu, 0, 60), c: m.c === 1 ? 1 : 0, tm: num(m.tm, 0, 1e5), pt: num(m.pt, 0, 1e7) };
      for (var c in p) if (p[c] === null) return null;
      return p;
    }
    if (m.t === 'riv') {
      var rd = id8(m.rid); if (!rd || !Array.isArray(m.r) || m.r.length > 8) return null;
      var lista = [];
      for (var q = 0; q < m.r.length; q++) {
        var a = m.r[q]; if (!Array.isArray(a) || a.length !== 5) return null;
        var l = [num(a[0], -Z, Z), num(a[1], -5, 5), num(a[2], 0, 60), a[3] === 1 ? 1 : 0, num(a[4], 0, 1e5)];
        if (l.indexOf(null) >= 0) return null;
        lista.push(l);
      }
      return { t: 'riv', id: id, rid: rd, r: lista };
    }
    if (m.t === 'tchau') return { t: 'tchau', id: id };
    if (m.t === 'ctl') { var cl = { t: 'ctl', id: id, d: num(m.d, -1, 1), p: num(m.p, 0, 1e6), g: num(m.g, 0, 1e6) }; if (m.r !== undefined) { cl.r = num(m.r, 0, 1e6); if (cl.r === null) return null; } return cl.d === null || cl.p === null || cl.g === null ? null : cl; }   // r: rays (1.44.0, optional)
    if (m.t === 'vaga') { var al = id8(m.alvo), jv = [-1, 0, 1].indexOf(m.j) >= 0 ? m.j : null; if (!al || jv === null || (m.b !== undefined && m.b !== 0 && m.b !== 1)) return null; var vg = { t: 'vaga', id: id, alvo: al, j: jv }; if (m.b !== undefined) vg.b = m.b; return vg; }   // b: this player is the little witch (1.44.0, optional)
    return null;
  }

  /* 1.44.0: the room library in the syntax of older browsers (the 2021 LG TV, Chromium 79, cannot read the usual copy).
     Loaded before sala-rede.js asks for the usual one, only where it is needed */
  function preparar() {
    if (R.LOCAL || raiz.supabase || ''.replaceAll) return Promise.resolve();
    return new Promise(function (ok) { var s = document.createElement('script'); s.src = '../libs/supabase-es2019.js'; s.onload = s.onerror = function () { ok(); }; document.head.appendChild(s); });
  }

  var API = {
    validar: validar, codigoNovo: R.codigoNovo, idNovo: R.idNovo, codigo: codigo, nome: nome, LOCAL: R.LOCAL,
    abrir: function (cod, aoReceber, aoCair, tv) { return preparar().then(function () { return R.abrir({ canal: 'vruuum-' + (tv ? 'tv-' : '') + cod, validar: validar, aoReceber: aoReceber, aoCair: aoCair, eventos: 30, limite: 15000 }); }); }
  };
  raiz.VruuumDuelo = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
