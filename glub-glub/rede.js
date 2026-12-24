/* GLUB GLUB — dupla online, cada um no seu celular (ficha docs/specs/glub-glub-dupla-online.md).

   O CANAL: a peça comum ../sala-rede.js, canal "glub-glub-<código>" (6 letras). Com ?teste o canal é o do navegador
   (duas abas, sem internet). A sala é pública (quem tem o código manda mensagem): TODA mensagem que chega passa por
   validar() antes de ser usada, e nada do que vem de fora vira HTML.

   QUEM MANDA: quem criou a sala (anfitrião). O lago roda só no aparelho dele; 10 vezes por segundo ele manda uma "foto"
   do lago (só o que a tela desenha) e os eventos desde a última (para os sons, as faixas e os pontos subindo). O
   convidado desenha a foto e manda só os toques.
     oi      { nv, rp }        convidado: quero entrar (repetido a cada 1,5 s até ouvir "sala"); nv = o nível dele; rp = os prêmios que ele veste
     sala    { para, quem }    anfitrião: você entrou; quem = o personagem do anfitrião (0 Juca, 1 Lili); a cada 2 s, fora do jogo
     cheia   { para }          anfitrião: já tem dupla
     foto    { p, k, f, ev }   anfitrião: partida p, foto k, lago f, eventos ev
     pesca   { ang }           convidado: 🎣 no ângulo que ele viu
     sobe    { s }             convidado: ⬆️ segurando (s true) ou soltou
     pulso                     convidado: estou aqui (a cada 2 s)
     denovo                    convidado: "Pescar de novo" na tela de fim
     tchau                     qualquer um: saí
   Toda mensagem leva "de" (8 letras, BolinhoRede.idNovo()).

   GlubRede.validar(m) → mensagem limpa ou null · GlubRede.foto(E) → lago em poucas letras · GlubRede.montar(E, f) → põe a
   foto no lago E do convidado · GlubRede.abrir(codigo, aoReceber, aoCair) → Promise<{ mandar, fechar }> */
(function (raiz) {
  'use strict';
  var R = raiz.GlubRegras || (typeof require === 'function' ? require('./regras.js') : null);
  var BR = raiz.BolinhoRede || null;
  var FASES = ['balanca', 'desce', 'sobe', 'puxa', 'cortada', 'joga'];
  var NIVEIS = ['facil', 'medio', 'dificil'];
  var EVENTOS = ['fisgou', 'pegou', 'vazio', 'balde', 'poder', 'bonus', 'bonusFim', 'fim', 'piranhas', 'cortou', 'raro', 'salvou', 'filhote', 'entregou', 'acertou', 'chefe', 'sequencia'];
  var PODERES = ['rede', 'ligeiro', 'minhoca'];
  var MAX_BICHOS = 160, MAX_BOLHAS = 20, MAX_EV = 40;

  // ======================= a foto do lago =======================
  function r1(v) { return Math.round(v * 10) / 10; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  // bicho: [n, id, x, y, dir, fase, anda, preso, pontos, marcas (1 entregue, 2 vencido), salvo, piscou, acertos]
  function foto(E) {
    return {
      W: r1(E.W), t: r3(E.t), tp: r3(E.tempo), ac: E.acabou ? 1 : 0, en: E.encerrado ? 1 : 0, ro: E.rodada, bo: E.bonus ? E.bonus.tipo : '',
      nv: E.j.map(function (J) { return NIVEIS.indexOf(J.nivel); }),   // desde a 0.2.0 (opcional: a 0.1 não manda)
      rp: E.j.map(function (J) { return J.roupa || [0, 0]; }),   // prêmios vestidos: [chapéu, vara] do Juca e da Lili (0.3.0, opcional)
      b: E.bichos.map(function (o) {
        var b = [o.n, o.id, r1(o.x), r1(o.y), o.dir > 0 ? 1 : -1, r3(o.fase || 0), o.v ? 1 : 0, o.preso == null ? -1 : o.preso, o.pontos || 0, (o.entregue ? 1 : 0) | (o.vencido ? 2 : 0)];
        if (o.salvo != null || o.piscou || o.acertos) b.push(o.salvo == null ? -1 : o.salvo, r3(o.piscou || 0), o.acertos || 0);
        return b;
      }),
      bl: E.bolhas.map(function (o) { return [o.id, r1(o.x), r1(o.y)]; }),
      j: E.j.map(function (J) {
        var a = J.anzol;
        return [J.pontos, FASES.indexOf(a.fase), r1(a.x), r1(a.y), r3(a.ang), r3(a.dirAng), a.levando ? 1 : 0,
          J.balde.pedido.map(function (p) { return [p.id, p.falta]; }), a.presos.map(function (o) { return o.n; }), J.fora ? 1 : 0];
      })
    };
  }
  function montar(E, f) {
    R.redimensionar(E, f.W / R.H);
    E.t = f.t; E.tempo = f.tp; E.acabou = !!f.ac; E.encerrado = !!f.en; E.rodada = f.ro; E.bonus = f.bo ? { tipo: f.bo } : null;
    if (f.rp) E.j.forEach(function (J, j) { J.roupa = f.rp[j]; });
    if (f.nv) E.j.forEach(function (J, j) { J.nivel = NIVEIS[f.nv[j]]; });
    var porN = {};
    E.bichos = f.b.map(function (b) {
      var d = R.POR_ID[b[1]], o = { id: b[1], tipo: d.tipo, faixa: d.faixa, peso: d.peso, tam: d.tam, alt: d.alt, raro: !!d.raro,
        n: b[0], x: b[2], y: b[3], fy: (b[3] - E.sup) / (R.H - E.sup), dir: b[4], fase: b[5], v: b[6], preso: b[7] < 0 ? null : b[7], pontos: b[8] };
      if (b[9] & 1) o.entregue = true;
      if (b[9] & 2) o.vencido = true;
      if (b.length > 10) { if (b[10] >= 0) o.salvo = b[10]; if (b[11]) o.piscou = b[11]; if (b[12]) o.acertos = b[12]; }
      porN[o.n] = o;
      return o;
    });
    E.bolhas = f.bl.map(function (b) { return { id: b[0], x: b[1], y: b[2], fy: (b[2] - E.sup) / (R.H - E.sup) }; });
    f.j.forEach(function (x, j) {
      var J = E.j[j], a = J.anzol;
      J.pontos = x[0]; a.fase = FASES[x[1]]; a.x = x[2]; a.y = x[3]; a.ang = x[4]; a.dirAng = x[5]; a.levando = x[6] ? 'filhote' : null;
      J.balde.pedido = x[7].map(function (p) { return { id: p[0], falta: p[1] }; });
      a.presos = x[8].map(function (n) { return porN[n]; }).filter(Boolean);
      J.fora = !!x[9];
    });
    return E;
  }

  // ======================= validar o que chega =======================
  function id8(v) { return typeof v === 'string' && /^[a-z0-9]{8}$/.test(v) ? v : null; }
  function num(v, min, max) { return typeof v === 'number' && isFinite(v) && v >= min && v <= max; }
  function int(v, min, max) { return num(v, min, max) && Math.floor(v) === v; }
  function existe(id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(R.POR_ID, id); }
  function lista(v, max) { return Array.isArray(v) && v.length <= max; }
  function par(v) { return Array.isArray(v) && v.length === 2 && int(v[0], 0, R.CHAPEUS.length - 1) && int(v[1], 0, R.VARAS.length - 1); }
  var XMAX = 4000, YMIN = -500, YMAX = 1600;
  function fotoBoa(f) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) return false;
    if (!num(f.W, 300, 3000) || !num(f.t, 0, 1e5) || !num(f.tp, -10, 1e4) || !int(f.ac, 0, 1) || !int(f.en, 0, 1)) return false;
    if (R.RODADAS.indexOf(f.ro) < 0 || (f.bo !== '' && R.RODADAS.indexOf(f.bo) < 0)) return false;
    if (!lista(f.b, MAX_BICHOS) || !lista(f.bl, MAX_BOLHAS) || !Array.isArray(f.j) || f.j.length !== 2) return false;
    if (f.rp !== undefined && (!Array.isArray(f.rp) || f.rp.length !== 2 || !par(f.rp[0]) || !par(f.rp[1]))) return false;
    if (f.nv !== undefined && (!Array.isArray(f.nv) || f.nv.length !== 2 || !int(f.nv[0], 0, 2) || !int(f.nv[1], 0, 2))) return false;
    var vistos = {};
    for (var i = 0; i < f.b.length; i++) {
      var b = f.b[i];
      if (!Array.isArray(b) || (b.length !== 10 && b.length !== 13)) return false;
      if (!int(b[0], 0, 1e7) || vistos[b[0]] || !existe(b[1]) || !num(b[2], -XMAX, XMAX) || !num(b[3], YMIN, YMAX) || (b[4] !== 1 && b[4] !== -1)) return false;
      if (!num(b[5], -100, 100) || !int(b[6], 0, 1) || !int(b[7], -1, 1) || !int(b[8], 0, 5000) || !int(b[9], 0, 3)) return false;
      if (b.length === 13 && (!int(b[10], -1, 1) || !num(b[11], 0, 1e5) || !int(b[12], 0, 10))) return false;
      vistos[b[0]] = 1;
    }
    for (var k = 0; k < f.bl.length; k++) {
      var o = f.bl[k];
      if (!Array.isArray(o) || o.length !== 3 || PODERES.indexOf(o[0]) < 0 || !num(o[1], -XMAX, XMAX) || !num(o[2], YMIN, YMAX)) return false;
    }
    for (var j = 0; j < 2; j++) {
      var x = f.j[j];
      if (!Array.isArray(x) || x.length !== 10) return false;
      if (!int(x[0], 0, 1e6) || !int(x[1], 0, FASES.length - 1) || !num(x[2], -XMAX, XMAX) || !num(x[3], YMIN, YMAX)) return false;
      if (!num(x[4], -4, 4) || !num(x[5], -4, 4) || !int(x[6], 0, 1) || !int(x[9], 0, 1) || !lista(x[7], 8) || !lista(x[8], 12)) return false;
      for (var p = 0; p < x[7].length; p++) { var q = x[7][p]; if (!Array.isArray(q) || q.length !== 2 || !existe(q[0]) || !int(q[1], 0, 20)) return false; }
      for (var s = 0; s < x[8].length; s++) if (!int(x[8][s], 0, 1e7) || !vistos[x[8][s]]) return false;
    }
    return true;
  }
  // eventos: só os conhecidos, só com os campos que a tela usa; o resto é jogado fora sem derrubar a foto
  function evento(e) {
    if (!e || typeof e !== 'object' || EVENTOS.indexOf(e.tipo) < 0) return null;
    var r = { tipo: e.tipo };
    if (e.j != null) { if (!int(e.j, 0, 1)) return null; r.j = e.j; }
    if (e.pontos != null) { if (!int(e.pontos, 0, 5000)) return null; r.pontos = e.pontos; }
    if (e.n != null) { if (!int(e.n, 0, 20)) return null; r.n = e.n; }
    if (e.x != null || e.y != null) { if (!num(e.x, -XMAX, XMAX) || !num(e.y, YMIN, YMAX)) return null; r.x = e.x; r.y = e.y; }
    if (e.acertos != null) { if (!int(e.acertos, 0, 10)) return null; r.acertos = e.acertos; }
    if (e.cheios != null) { if (!int(e.cheios, 0, 1000)) return null; r.cheios = e.cheios; }
    if (e.poder != null) { if (PODERES.indexOf(e.poder) < 0) return null; r.poder = e.poder; }
    if (e.rodada != null) { if (R.RODADAS.indexOf(e.rodada) < 0) return null; r.rodada = e.rodada; }
    if (e.id != null) { if (!existe(e.id)) return null; r.id = e.id; }
    if (e.bicho != null) {
      var b = e.bicho; if (!b || !existe(b.id)) return null;
      var d = R.POR_ID[b.id];
      r.bicho = { id: b.id, tipo: d.tipo, faixa: d.faixa };
      if (b.raro != null) r.bicho.raro = !!b.raro;
    }
    if ((e.tipo === 'pegou' || e.tipo === 'fisgou') && !r.bicho) return null;
    return r;
  }
  function validar(m) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
    var de = id8(m.de); if (!de) return null;
    var r = { tipo: m.tipo, de: de };
    switch (m.tipo) {
      case 'oi': r.nv = NIVEIS.indexOf(m.nv) >= 0 ? m.nv : 'facil';
        if (Array.isArray(m.rp)) r.rp = [0, 1].map(function (j) { return par(m.rp[j]) ? m.rp[j].slice() : [0, 0]; }); return r;
      case 'sala': r.para = id8(m.para); if (!r.para || (m.quem !== 0 && m.quem !== 1)) return null; r.quem = m.quem; return r;
      case 'cheia': r.para = id8(m.para); return r.para ? r : null;
      case 'pesca': if (!num(m.ang, -2, 2)) return null; r.ang = m.ang; return r;
      case 'sobe': r.s = !!m.s; return r;
      case 'pulso': case 'denovo': case 'tchau': return r;
      case 'foto':
        if (!int(m.p, 0, 1e6) || !int(m.k, 0, 1e9) || !fotoBoa(m.f)) return null;
        r.p = m.p; r.k = m.k; r.f = m.f;
        r.ev = lista(m.ev, MAX_EV) ? m.ev.map(evento).filter(Boolean) : [];
        return r;
    }
    return null;
  }

  function abrir(codigo, aoReceber, aoCair) {
    return BR.abrir({ canal: 'glub-glub-' + codigo, validar: validar, aoReceber: aoReceber, aoCair: aoCair, eventos: 20, limite: 15000 });
  }

  var API = { validar: validar, foto: foto, montar: montar, abrir: abrir, FASES: FASES };
  raiz.GlubRede = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
