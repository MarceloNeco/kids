/* GLUB GLUB — o jeito de nadar de cada bicho (0.4.0; docs/specs/glub-glub-lago-vivo.md). O desenho é um só: a malha do molejo.js
   o entorta em cada quadro da tira, sem recortar nada. Todos olham para a direita, com o rabo à esquerda.
   GlubNado.mover(id, q, r) → função (x, y) -> [x', y'], ou null para quem não nada (garrafa, baú, lixo…)
     q = 0 a 1 (o ciclo; 1 é igual a 0) · r = { x, y, w, h }: onde a imagem fica no quadro */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2;
  function sst(a, b, x) { var u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
  // u = 0 no rabo e 1 na boca; v = 0 em cima e 1 embaixo; f = fase; devolve quanto anda, em frações do comprimento
  var JEITO = {
    // rabo abre e fecha (de lado, ele fica mais curto) com uma onda que chega atrasada; nadadeiras de cima e de baixo tremulam
    peixe: function (u, v, f) {
      var rabo = 1 - sst(0, 0.55, u), nad = (sst(0.3, 0, v) + sst(0.72, 1, v)) * sst(0.15, 0.4, u) * (1 - sst(0.6, 0.82, u));
      return [0.045 * rabo * rabo * (1 + Math.sin(f)) + 0.016 * nad * Math.sin(f - 1.2), 0.026 * rabo * Math.sin(f - 0.8 - (1 - u) * 1.4) + 0.006 * nad * Math.sin(f + 1)];
    },
    tubarao: function (u, v, f) {
      var rabo = 1 - sst(0, 0.7, u), nad = sst(0.6, 1, v) * sst(0.2, 0.4, u) * (1 - sst(0.6, 0.85, u));
      return [0.05 * rabo * rabo * (1 + Math.sin(f)), 0.022 * rabo * Math.sin(f - 0.9 - (1 - u) * 1.2) + 0.014 * nad * Math.sin(f + 0.6)];
    },
    // baleia, orca, sereia: o rabo sobe e desce, e a frente responde um pouquinho
    rema: function (u, v, f) { var rabo = 1 - sst(0, 0.62, u), fr = sst(0.55, 1, u); return [0.018 * rabo * (1 + Math.cos(f)), 0.052 * rabo * Math.sin(f) - 0.01 * fr * Math.sin(f - 0.5)]; },
    morsa: function (u, v, f) { var pe = sst(0.6, 1, v), cab = sst(0.5, 0.1, v); return [0.02 * pe * Math.sin(f + u * 3) + 0.014 * cab * Math.sin(f - 0.8), 0.016 * (1 - sst(0, 0.4, u)) * Math.sin(f) + 0.012 * cab * Math.sin(f)]; },
    tartaruga: function (u, v, f) {
      var nad = sst(0.48, 1, v), tras = 1 - sst(0, 0.24, u), cab = sst(0.66, 0.9, u) * (1 - sst(0.3, 0.55, v));
      return [0.06 * nad * Math.sin(f) + 0.02 * tras * Math.cos(f) + 0.008 * cab * Math.sin(f - 1), -0.05 * nad * (1 - Math.cos(f)) * 0.6 + 0.024 * tras * Math.sin(f + 1.2) + 0.01 * cab * Math.sin(f)];
    },
    // o sino abre e fecha; os fios vêm atrás, atrasados
    aguaviva: function (u, v, f) {
      var sino = 1 - sst(0.38, 0.55, v), fio = sst(0.42, 1, v);
      return [0.075 * sino * (u - 0.5) * 2 * 0.5 * Math.sin(f) + 0.042 * fio * Math.sin(f - 1 - v * 4 + u * 1.5), -0.02 * sino * Math.sin(f) + 0.02 * fio * Math.sin(f - 1.4)];
    },
    polvo: function (u, v, f) {
      var br = sst(0.45, 1, v), cab = 1 - sst(0.3, 0.6, v);
      return [0.032 * br * Math.sin(f - v * 3.5 + u * 5), 0.022 * br * Math.sin(f + u * 6) - 0.016 * cab * Math.sin(f)];
    },
    cavalo: function (u, v, f) { var r = sst(0.5, 1, v), cab = 1 - sst(0.1, 0.5, v); return [0.045 * r * Math.sin(f - (v - 0.5) * 2.5) - 0.014 * cab * Math.sin(f - 0.4), 0.012 * Math.sin(f + 0.9)]; },
    caranguejo: function (u, v, f) {
      var garra = sst(0.6, 0.35, v) * sst(0.18, 0.32, Math.abs(u - 0.5)), pata = sst(0.62, 0.95, v), lado = u < 0.5 ? 0 : 2.2;
      return [0.014 * pata * Math.sin(2 * f + u * 9) + 0.014 * garra * Math.cos(f + lado), 0.03 * garra * Math.sin(f + lado) + 0.008 * (1 - pata) * Math.sin(2 * f)];
    },
    lagosta: function (u, v, f) {
      var garra = (1 - sst(0.2, 0.42, u)) * sst(0.35, 0.6, v), antena = 1 - sst(0, 0.36, v), pata = sst(0.72, 1, v) * sst(0.4, 0.55, u);
      return [0.06 * antena * Math.sin(f) + 0.02 * pata * Math.sin(2 * f + u * 10) + 0.014 * garra * Math.cos(f - 0.6), 0.045 * garra * Math.sin(f - 0.6) + 0.01 * Math.sin(f)];
    },
    // o rabo do peixe-dragão desce enrolado
    dragao: function (u, v, f) { var r = sst(0.45, 1, v), nad = 1 - sst(0, 0.25, v); return [0.05 * r * Math.sin(f - v * 1.2) + 0.014 * nad * Math.sin(f - 1), 0.018 * (1 - sst(0, 0.4, u)) * Math.sin(f - 0.7)]; },
    serpente: function (u, v, f) { var alto = 1 - sst(0.1, 0.75, v); return [0.03 * alto * Math.sin(f) + 0.012 * (1 - alto) * Math.sin(f - 1.5 - u * 4), 0.012 * Math.sin(f - 0.8) * alto + 0.012 * (1 - sst(0, 0.4, u)) * Math.sin(f + 1)]; }
  };
  var DE = { tubarao: 'tubarao', martelo: 'tubarao', 'tubarao-baleia': 'tubarao', traira: 'tubarao', pirarucu: 'tubarao', bagre: 'tubarao', baleia: 'rema', orca: 'rema', sereia: 'rema', morsa: 'morsa', tartaruga: 'tartaruga', filhote: 'tartaruga',
    'agua-viva': 'aguaviva', 'agua-viva-gigante': 'aguaviva', polvo: 'polvo', 'lula-gigante': 'polvo', 'cavalo-marinho': 'cavalo', caranguejo: 'caranguejo', lagosta: 'lagosta', 'peixe-dragao': 'dragao', gigante: 'serpente',
    lambari: 'peixe', piaba: 'peixe', palhaco: 'peixe', cirurgiao: 'peixe', tilapia: 'peixe', baiacu: 'peixe', pacu: 'peixe', abissal: 'peixe', lanterna: 'peixe', piranha: 'peixe' };

  function mover(id, q, r) {
    var j = JEITO[DE[id]]; if (!j) return null;
    var f = q * TAU, L = Math.max(r.w, r.h);
    return function (x, y) { var d = j((x - r.x) / r.w, (y - r.y) / r.h, f); return [x + d[0] * L, y + d[1] * L]; };
  }
  raiz.GlubNado = { mover: mover };
})(typeof window !== 'undefined' ? window : this);
