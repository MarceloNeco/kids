/* Mão na Massa — as brincadeiras de cada lugar da vila: pomar, horta, galinheiro, vaca, rio, mercadinho, padaria, feira e
   vizinha (até a 0.12.8 moravam dentro do app.js; ficha docs/specs/mao-na-massa-3d.md, regra R2).
   Aqui mora a REGRA (o que está maduro, quantas puxadas, o troco, a pescaria), em botões. Quem desenha:
   - aparelho com 3D: places3d.js põe cada botão, transparente, em cima do objeto 3D e lê o estado dele (classes, hidden);
   - aparelho sem 3D: os próprios botões, com os desenhos de desenhos.js e vila.js.
   window.CozinhaLugares(K) devolve MINI, com uma função por lugar: MINI[id](area). K = o que o app.js empresta. */
window.CozinhaLugares = function (K) {
  'use strict';
  var D = K.D, L = K.L, ART = K.ART, VI = K.VI, C = K.C, RAPIDO = K.RAPIDO, V = K.V, VA = K.VA, pref = K.pref, Som = K.Som;
  var t = K.t, tx = K.tx, ix = K.ix, calmo = K.calmo, icone = K.icone, embaralhar = K.embaralhar, qs = K.qs, qsa = K.qsa, tiposDe = K.tiposDe;
  var coletar = K.coletar, recebeu = K.recebeu, erro = K.erro, agendar = K.agendar, repetir = K.repetir, segurar = K.segurar, aviso = K.aviso, falar = K.falar;
  var desenharCarteira = K.desenharCarteira, usaGravada = K.usaGravada, tocarVovo = K.tocarVovo, pararVovo = K.pararVovo, vozDaVovo = K.vozDaVovo, jeitoVovo = K.jeitoVovo, trocarVozVovo = K.trocarVozVovo;
  var MINI = {};
  // Pomar: cada fruta só nasce na sua planta de verdade (macieira, laranjeira, limoeiro, bananeira, pé de morango,
  // parreira), com o nome da planta embaixo. Aparecem só as plantas do que a receita pede (e mais uma, se for uma só).
  MINI.pomar = function (area) {
    var tipos = tiposDe('pomar', 2), nv = K.jogo().cfg;
    area.innerHTML = '<p class="instr">' + t('Cada fruta nasce na sua planta! Toque nas frutas maduras e coloridas. As verdinhas ainda precisam esperar.', 'Each fruit grows on its own plant! Tap the ripe, colorful fruit. The green ones still need to wait.', '¡Cada fruta crece en su planta! Toca las frutas maduras y de colores. Las verdes todavía tienen que esperar.') + '</p>' +
      '<div class="pomar"></div>';
    var pomar = qs(area, '.pomar');
    ajudante(pomar, '.pe');
    tipos.forEach(function (tipo) {
      var pid = D.ingrediente[tipo].planta, pl = D.planta[pid];
      var pe = document.createElement('div'); pe.className = 'pe p-' + pid; pe.setAttribute('data-planta', pid);
      pe.innerHTML = '<div class="pe-quadro">' + ART.planta(pid) + '</div><p class="pe-nome"><b>' + tx(pl) + '</b></p>';
      var quadro = qs(pe, '.pe-quadro');
      ART.FRUTOS[pid].forEach(function (pos) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'fruta f-' + tipo;
        b.style.left = pos[0] + '%'; b.style.top = (pos[1] / 1.25) + '%';
        quadro.appendChild(b);
        function nascer(madura) {
          b.setAttribute('data-ing', tipo); b.innerHTML = ART.fruto(tipo) || ART.icone(tipo, true); b.disabled = false;
          b.classList.remove('caiu', 'colhe'); b.classList.toggle('madura', !!madura); b.classList.toggle('verde', !madura);
          b.setAttribute('aria-label', L.nomeIng(tipo, K.lingua()) + (madura ? t(' madura', ' ripe', ' madura') : t(' verde', ' unripe', ' verde')) + ' — ' + tx(pl));
        }
        nascer(RAPIDO || Math.random() < nv.madura);
        b.addEventListener('click', function () {
          if (b.disabled) return;
          if (b.classList.contains('madura')) {
            // balança, solta do galho com um pulinho e voa para a cesta
            b.disabled = true; b.classList.add('colhe');
            coletar(tipo, b, { atraso: calmo() ? 0 : 300, arco: 110, gira: 30 });
            agendar(function () { b.classList.remove('colhe'); b.classList.add('caiu'); }, calmo() ? 0 : 320);
            agendar(function () { nascer(RAPIDO); }, 1600 * V);
          } else {
            b.classList.remove('balanca'); void b.offsetWidth; b.classList.add('balanca'); Som.toca('toque');
            aviso(t('Ainda está verde! Espere ficar madura. 🟢➜🟠', 'Still green! Wait until it\'s ripe. 🟢➜🟠', '¡Todavía está verde! Espera a que madure. 🟢➜🟠'), 1800);
          }
        });
      });
      pomar.appendChild(pe);
    });
    repetir(function () {
      var verdes = qsa(pomar, '.fruta.verde:not(:disabled)');
      if (verdes.length) { var b = verdes[Math.floor(Math.random() * verdes.length)]; b.classList.remove('verde'); b.classList.add('madura'); b.setAttribute('aria-label', L.nomeIng(b.getAttribute('data-ing'), K.lingua()) + t(' madura', ' ripe', ' madura')); }
    }, 1500 * V);
  };

  // ajudante (v0.9.0): o bonequinho entra no lugar junto e anda até a planta, a árvore ou a galinha que a criança tocar
  // (só enfeite: a brincadeira não espera por ele). Com "reduzir movimento" ele chega na hora.
  function ajudante(caixa, seletor) {
    if (K.usa3D()) return;   // no 3D quem anda é o cozinheirinho da cena
    caixa.classList.add('tem-ajudante');
    var a = document.createElement('span'); a.className = 'ajudante'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = VI.boneco(); caixa.appendChild(a);
    var x = 0, tAnda = 0;
    function por(nx, ny, dur) {
      a.style.setProperty('--dur', dur + 's'); a.classList.toggle('esq', nx < x); x = nx;
      a.style.left = nx + 'px'; a.style.top = ny + 'px';
    }
    requestAnimationFrame(function () { por(Math.min(40, caixa.clientWidth * 0.1), caixa.clientHeight - 4, 0); });
    caixa.addEventListener('pointerdown', function (e) {
      var el = e.target.closest(seletor); if (!el || !caixa.contains(el)) return;
      var cr = caixa.getBoundingClientRect(), r = el.getBoundingClientRect();
      var cx = r.left - cr.left + r.width / 2, nx = cx > caixa.clientWidth / 2 ? cx - r.width * 0.42 : cx + r.width * 0.42, ny = Math.min(caixa.clientHeight - 2, r.bottom - cr.top);
      var dist = Math.abs(nx - x) + Math.abs(ny - (parseFloat(a.style.top) || 0)), dur = calmo() || VA < 1 ? 0 : Math.min(0.9, 0.15 + dist / 420);
      a.classList.remove('puxa'); a.classList.add('anda'); por(nx, ny, dur);
      clearTimeout(tAnda); tAnda = setTimeout(function () { a.classList.remove('anda'); void a.offsetWidth; a.classList.add('puxa'); }, dur * 1000);
    });
  }

  // Horta: cenoura e batata crescem EMBAIXO da terra (dá para ver pela terra) e se arrancam puxando 3 vezes;
  // tomate no tomateiro com estaca, alface (bola de folhas) e cheiro-verde em cima da terra: um toque colhe.
  MINI.horta = function (area) {
    var tipos = tiposDe('horta', 3);
    var forma = function (id) { return D.planta[D.ingrediente[id].planta].forma; };
    var raiz = tipos.some(function (id) { return forma(id) === 'raiz'; }), cima = tipos.some(function (id) { return forma(id) !== 'raiz'; });
    area.innerHTML = '<p class="instr">' + (raiz ? t('O que cresce embaixo da terra: toque 3 vezes (ou puxe o dedo para cima) para arrancar. ', 'What grows under the ground: tap 3 times (or swipe up) to pull it out. ', 'Lo que crece bajo la tierra: toca 3 veces (o desliza el dedo hacia arriba) para arrancarlo. ') : '') +
      (cima ? t('O que cresce em cima da terra: um toque colhe.', 'What grows above the ground: one tap picks it.', 'Lo que crece sobre la tierra: con un toque lo coges.') : '') + '</p><div class="canteiro cercado"></div>';
    var cant = qs(area, '.canteiro');
    ajudante(cant, '.planta');
    for (var i = 0; i < 6; i++) (function (i) {
      var tipo = tipos[i % tipos.length], f = forma(tipo), pl = D.planta[D.ingrediente[tipo].planta], vezes = f === 'raiz' ? 3 : 1;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'planta f-' + f; b.setAttribute('data-ing', tipo);
      b.innerHTML = '<span class="puxa" aria-hidden="true">' + ART.horta(tipo) + '</span><span class="terra" aria-hidden="true"></span>' +
        (f === 'estaca' ? '<span class="legume" aria-hidden="true">' + ART.icone(tipo, true) + '</span>' : '') +
        '<span class="pe-nome" aria-hidden="true"><b>' + tx(pl) + '</b></span>';
      cant.appendChild(b);
      var puxou = 0, y0 = null;
      function nascer() {
        puxou = 0; b.disabled = false; b.classList.remove('saiu');
        b.style.setProperty('--sobe', '0');
        b.setAttribute('aria-label', (vezes > 1 ? t('Puxar ', 'Pull ', 'Arrancar ') : t('Colher ', 'Pick ', 'Coger ')) + L.nomeIng(tipo, K.lingua()) + ' — ' + tx(pl));
      }
      function puxar(n) {
        if (b.disabled) return;
        puxou = Math.min(vezes, puxou + n); b.style.setProperty('--sobe', String(puxou)); Som.toca('toque');
        terra(puxou >= vezes ? 12 : 5);
        if (puxou >= vezes) { b.disabled = true; b.classList.add('saiu'); coletar(tipo, b, { arco: 70, gira: -20 }); agendar(nascer, 1700 * V); }
      }
      // pedacinhos de terra pulando (só do que cresce embaixo da terra; o resto solta folhinhas)
      function terra(n) {
        if (calmo()) return;
        var r = b.getBoundingClientRect();
        if (f === 'raiz') C.migalhas(r.left + r.width * 0.47, r.top + r.height * 0.44, '#6e452c', n, { abre: 70, sobe: 26, cai: 34 });
        else C.migalhas(r.left + r.width * 0.47, r.top + r.height * 0.36, '#6cc65a', Math.ceil(n / 2), { abre: 50, sobe: 14, cai: 40 });
      }
      b.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
      b.addEventListener('pointerup', function (e) { var dy = y0 == null ? 0 : e.clientY - y0; y0 = null; puxar(dy < -30 ? 3 : 1); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); puxar(1); } });
      nascer();
    })(i);
  };

  MINI.galinheiro = function (area) {
    var n = K.jogo().cfg.id === 'facil' || RAPIDO ? 3 : K.jogo().cfg.id === 'medio' ? 2 : 1;
    area.innerHTML = '<p class="instr">' + t('Toque numa galinha para ela levantar. Se tiver ovo, pegue com cuidado!', 'Tap a hen so she stands up. If there\'s an egg, pick it up gently!', 'Toca una gallina para que se levante. Si hay un huevo, ¡cógelo con cuidado!') + '</p><div class="poleiro casinha-galinha"></div>';
    var pol = qs(area, '.poleiro');
    ajudante(pol, '.ninho');
    var ordem = embaralhar([0, 1, 2]);
    [0, 1, 2].forEach(function (i) {
      var temOvo = ordem.indexOf(i) < n;
      var ninho = document.createElement('div'); ninho.className = 'ninho';
      ninho.innerHTML = '<button type="button" class="galinha" aria-label="' + t('Galinha', 'Hen', 'Gallina') + ' ' + (i + 1) + '">🐔</button><button type="button" class="ovo" hidden aria-label="' + t('Pegar o ovo', 'Pick up the egg', 'Coger el huevo') + '">🥚</button><span class="palha" aria-hidden="true"></span>';
      pol.appendChild(ninho);
      var g = qs(ninho, '.galinha'), o = qs(ninho, '.ovo');
      g.addEventListener('click', function () {
        g.classList.remove('levanta'); void g.offsetWidth; g.classList.add('levanta'); Som.toca('toque');
        if (temOvo) { o.hidden = false; aviso(t('Có-có! Tem um ovo! 🥚', 'Cluck-cluck! There\'s an egg! 🥚', '¡Coc-coc! ¡Hay un huevo! 🥚'), 1600, true); }
        else aviso(t('Có-có... Essa galinha ainda não botou ovo. Tente outra ou volte daqui a pouco!', 'Cluck... This hen hasn\'t laid an egg yet. Try another one or come back soon!', 'Coc... Esta gallina todavía no ha puesto ningún huevo. ¡Prueba otra o vuelve dentro de un ratito!'), 2400);
      });
      o.addEventListener('click', function () {
        coletar('ovo', o, { arco: 46, gira: 25, dur: 950 }); o.hidden = true; temOvo = false;
        agendar(function () { temOvo = true; }, 4000 * V);
      });
    });
  };

  MINI.vaca = function (area) {
    area.innerHTML = '<p class="instr">' + t('Faça carinho na Mimosa e segure o botão para tirar o leite no balde.', 'Pet Mimosa and hold the button to milk her into the bucket.', 'Acaricia a Mimosa y mantén pulsado el botón para ordeñarla en el cubo.') + '</p>' +
      // v0.9.0: a Mimosa desenhada grande e a criança sentada no banquinho, tirando o leite no balde
      '<div class="pasto pasto-v2"><button type="button" class="mimosa" aria-label="' + t('Fazer carinho na vaca', 'Pet the cow', 'Acariciar a la vaca') + '">' + VI.vacaGrande() + '</button>' +
      '<div class="jarra-zona" aria-hidden="true"><span class="jorro-leite"></span><div class="jarra balde"><div class="leite-nivel"></div></div></div>' +
      '<span class="ordenhador" aria-hidden="true">' + VI.ordenha() + '</span></div>' +
      '<button type="button" class="grande bt-segurar" id="btOrdenhar">' + t('🥛 Segure para tirar o leite', '🥛 Hold to get the milk', '🥛 Mantén pulsado para sacar la leche') + '<span class="barra"><span></span></span></button>';
    var vaca = qs(area, '.mimosa'), nivelEl = qs(area, '.leite-nivel'), bt = qs(area, '.bt-segurar'), barra = qs(bt, '.barra span'), pasto = qs(area, '.pasto');
    // o leite cai em jorro na xícara enquanto o dedo segura
    bt.addEventListener('pointerdown', function () { pasto.classList.add('ordenhando'); });
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup'].forEach(function (k) { bt.addEventListener(k, function () { pasto.classList.remove('ordenhando'); }); });
    vaca.addEventListener('click', function () {
      var c = document.createElement('span'); c.className = 'coracao'; c.textContent = '❤️'; vaca.appendChild(c); setTimeout(function () { c.remove(); }, 900);
      aviso(t('Muuu! A Mimosa gostou do carinho. 💛', 'Mooo! Mimosa loved the petting. 💛', '¡Muuu! A Mimosa le han encantado las caricias. 💛'), 1500, true);
    });
    var parar = segurar(bt, 1700 * V, function (p) { nivelEl.style.height = (p * 100) + '%'; barra.style.width = (p * 100) + '%'; }, function () {
      pasto.classList.remove('ordenhando');
      coletar('leite', qs(area, '.jarra'), { arco: 60 }); setTimeout(function () { nivelEl.style.height = '0%'; barra.style.width = '0%'; }, 300);
    });
    K.aoSair(parar);
  };

  // Rio: 3 peixinhos nadam; o anzol fica parado no meio, dentro do círculo. Puxar com um peixe no círculo = fisgou:
  // o peixe nada até o anzol, a linha recolhe e ele sobe se mexendo, sai da água com respingo, a vara leva até o
  // balde e ele cai lá dentro. Os outros peixes continuam nadando, e um peixe novo entra pelo lado.
  // Tudo desenhado num quadro só (requestAnimationFrame, só transform e atributos do SVG). Movimento reduzido:
  // sobe reto, sem se mexer e sem respingo.
  MINI.rio = function (area) {
    // ?teste deixa o círculo enorme (os testes pescam de primeira); ?teste&pescareal usa o círculo de verdade do nível
    var nv = K.jogo().cfg, zona = RAPIDO && !/[?&]pescareal\b/.test(location.search) ? 0.5 : nv.zonaPeixe, vel = nv.velPeixe;
    var varia = nv.id === 'dificil' ? 1.0 : 0.7, parado = false;   // cada peixe tem a sua velocidade (no Difícil, uns bem mais rápidos)
    function sortearVel() { return parado ? 0 : vel * (0.6 + Math.random() * varia); }
    var calmo = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var SUP = 0.42, ANZOL_Y = 0.7, TIP0 = [0.5, 0.05], TIP_B = [0.6, 0.02], BASE = [0.05, 0.36], ESC = 1.3, RAIAS = [0.58, 0.71, 0.84];
    area.innerHTML = '<p class="instr">' + t('Toque em Puxar quando um peixinho passar dentro do círculo, perto do anzol. Ele fica preso no anzol e vai para o balde!', 'Tap Pull when a little fish swims inside the circle, near the hook. It gets hooked and goes into the bucket!', 'Toca Tirar cuando un pececito pase dentro del círculo, cerca del anzuelo. ¡Se queda en el anzuelo y va al cubo!') + '</p>' +
      '<div class="agua" data-fase="pronto"><div class="ondas"></div><div class="superficie"></div><div class="margem m-esq"></div><div class="margem m-dir"></div>' +
      '<div class="alvo" style="--z:' + (zona * 200) + '%"></div><div class="balde-boca"></div><div class="cardume"></div>' +
      '<svg class="pesca" aria-hidden="true"><path class="vara-sombra"/><path class="vara"/><path class="vara-luz"/><path class="cabo"/><circle class="carretilha" r="5"/>' +
      '<path class="fio-halo"/><path class="fio"/>' +
      '<g class="boia"><circle r="5.5" class="boia-b"/><path class="boia-v" d="M-5.5,0 A5.5,5.5 0 0 1 5.5,0 Z"/><path class="boia-pino" d="M0,-5.5 V-9"/></g>' +
      '<g class="anzol"><circle class="anzol-olho" r="2.2"/><path class="anzol-c" d="M0,2 V13 A4.5,4.5 0 0 1 -9,13 V9 L-6.5,11.5"/></g></svg>' +
      '<div class="balde"><span class="no-balde" hidden>🐟</span><span class="balde-alca"></span><span class="balde-corpo"></span></div></div>' +
      '<button type="button" class="grande" id="btPuxar">' + t('🎣 Puxar!', '🎣 Pull!', '🎣 ¡Tirar!') + '</button>';
    var agua = qs(area, '.agua'), cardume = qs(area, '.cardume'), svg = qs(area, '.pesca'), alvo = qs(area, '.alvo'), balde = qs(area, '.balde');
    var vara = qs(svg, '.vara'), varaS = qs(svg, '.vara-sombra'), varaL = qs(svg, '.vara-luz'), cabo = qs(svg, '.cabo'), carr = qs(svg, '.carretilha');
    var fio = qs(svg, '.fio'), fioH = qs(svg, '.fio-halo'), boia = qs(svg, '.boia'), anzol = qs(svg, '.anzol');
    var W = 1, H = 1, bocaY = 0, baldeX = 0.87;
    function medir() {
      W = agua.clientWidth || 1; H = agua.clientHeight || 1;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      bocaY = balde.offsetTop; baldeX = (balde.offsetLeft + balde.offsetWidth / 2) / W;
      peixes.forEach(function (p) { p.w = p.el.offsetWidth || 40; p.h = p.el.offsetHeight || 40; });
    }
    var peixes = [], relogio = 0;
    function novoPeixe(raia, x, dir) {
      var el = document.createElement('span'); el.className = 'peixe'; el.textContent = '🐟'; cardume.appendChild(el);
      var p = { el: el, y0: raia, x: x, dir: dir, v: sortearVel(), fase: Math.random() * 6, virar: parado ? Infinity : relogio + 3 + Math.random() * 4, foge: 0, w: el.offsetWidth || 40, h: el.offsetHeight || 40 };
      peixes.push(p); return p;
    }
    embaralhar(RAIAS).forEach(function (r, i) { novoPeixe(r, 0.15 + i * 0.35 + Math.random() * 0.08, Math.random() < 0.5 ? 1 : -1); });
    medir();
    // the scene may get its size after this first measure (with the animations off it did, and the fishing had no height)
    if (window.ResizeObserver) { var olho = new ResizeObserver(medir); olho.observe(agua); K.aoSair(function () { olho.disconnect(); }); }
    window.addEventListener('resize', medir); window.addEventListener('lugar3d-medido', medir); K.aoSair(function () { window.removeEventListener('resize', medir); window.removeEventListener('lugar3d-medido', medir); });

    // estado da pescaria: pronto → vai (o peixe nada até o anzol) → sobe → balanca (até o balde) → solta → volta → pronto.
    // O anzol fica sempre pendurado na ponta da vara: comprimento da linha (l) e ângulo (fi, 0 = reto para baixo).
    var DUR = { treme: 0.35, vai: 0.18, sobe: calmo ? 0.8 : 1.1, balanca: calmo ? 0.5 : 0.85, solta: 0.45, volta: 0.8 };
    var fase = 'pronto', t0 = 0, preso = null, creditou = false, saiu = false, ult = 0, raf = 0, vivo = true;
    function mudar(f) { fase = f; t0 = relogio; agua.setAttribute('data-fase', f); }
    function suave(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
    function balanco(p) { var c = 1.1; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }   // passa um pouco e volta
    function mix(a, b, p) { return a + (b - a) * p; }
    function mover(el, x, y, rot, sx, op) { el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg) scaleX(' + sx + ')'; if (op != null) el.style.opacity = op; }
    function respingo(x, y, forte) {
      if (calmo) return;
      var r = document.createElement('div'); r.className = 'respingo'; r.style.left = x + 'px'; r.style.top = y + 'px';
      var h = '<span class="anel"></span>';
      var n = forte === true ? 7 : forte || 0;   // gotas: 7 no peixe que sai da água, 3 no peixe que foge
      for (var i = 0; i < n; i++) { var a = -Math.PI * (0.15 + 0.7 * i / Math.max(1, n - 1)); h += '<span class="gota" style="--dx:' + Math.round(Math.cos(a) * 34) + 'px;--up:' + Math.round(14 + Math.random() * 22) + 'px"></span>'; }
      r.innerHTML = h; agua.appendChild(r); agendar(function () { r.remove(); }, 800);
    }
    function ponta(tip, carga) { return [tip[0] * W, (tip[1] + 0.025 * carga) * H]; }
    function quadro(ts) {
      if (!vivo) return;
      var dt = ult ? Math.min(0.1, (ts - ult) / 1000) : 0; ult = ts; relogio += dt;
      var p = Math.min(1, (relogio - t0) / (DUR[fase] || 1)), e = suave(p);
      // vara, linha e anzol
      var tipF = TIP0, carga = 0, lRest = (ANZOL_Y - TIP0[1]) * H, lSobe = 0.06 * H, l = lRest, fi = calmo ? 0 : 0.012 * Math.sin(relogio * 1.1);
      var tB = ponta(TIP_B, 1), alvoB = [baldeX * W - 2, bocaY - 22], lB = Math.hypot(alvoB[0] - tB[0], alvoB[1] - tB[1]), fiB = Math.atan2(alvoB[0] - tB[0], alvoB[1] - tB[1]);
      if (fase === 'treme') { l = lRest - 0.12 * H * Math.sin(Math.PI * p); }
      else if (fase === 'vai') carga = e;
      else if (fase === 'sobe') { carga = 1; l = mix(lRest, lSobe, e); fi = 0; }
      else if (fase === 'balanca') { carga = 1; tipF = [mix(TIP0[0], TIP_B[0], e), mix(TIP0[1], TIP_B[1], e)]; var b = calmo ? e : balanco(p); l = mix(lSobe, lB, e); fi = mix(0, fiB, b); }
      else if (fase === 'solta') { carga = 1; tipF = TIP_B; l = lB; fi = fiB; }
      else if (fase === 'volta') { carga = 1 - e; tipF = [mix(TIP_B[0], TIP0[0], e), mix(TIP_B[1], TIP0[1], e)]; l = mix(lB, lRest, e); fi = mix(fiB, 0, e); }
      var tp = ponta(tipF, carga), tx = tp[0], ty = tp[1], bx = BASE[0] * W, by = BASE[1] * H;
      if (fase === 'treme') ty -= 0.02 * H * Math.sin(Math.PI * p);
      var hx = tx + l * Math.sin(fi), hy = ty + l * Math.cos(fi);
      var dx = tx - bx, dy = ty - by, len = Math.sqrt(dx * dx + dy * dy), nx = dy / len, ny = -dx / len, curva = len * (0.03 + 0.09 * carga);
      var cx = (bx + tx) / 2 + nx * curva, cy = (by + ty) / 2 + ny * curva, dRod = 'M' + bx.toFixed(1) + ',' + by.toFixed(1) + ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + tx.toFixed(1) + ',' + ty.toFixed(1);
      vara.setAttribute('d', dRod); varaS.setAttribute('d', dRod); varaL.setAttribute('d', dRod);
      cabo.setAttribute('d', 'M' + (bx - dx / len * 8).toFixed(1) + ',' + (by - dy / len * 8).toFixed(1) + ' L' + (bx + dx / len * 26).toFixed(1) + ',' + (by + dy / len * 26).toFixed(1));
      carr.setAttribute('cx', (bx + dx / len * 18 - nx * 6).toFixed(1)); carr.setAttribute('cy', (by + dy / len * 18 - ny * 6).toFixed(1));
      var dFio = 'M' + tx.toFixed(1) + ',' + ty.toFixed(1) + ' L' + hx.toFixed(1) + ',' + hy.toFixed(1);
      fio.setAttribute('d', dFio); fioH.setAttribute('d', dFio);
      var giro = -fi * 180 / Math.PI;
      anzol.setAttribute('transform', 'translate(' + hx.toFixed(1) + ',' + hy.toFixed(1) + ') rotate(' + giro.toFixed(1) + ') scale(' + ESC + ')');
      // peixes nadando
      var temPerto = false;
      peixes.forEach(function (f) {
        if (f === preso) return;
        var fugindo = f.foge > relogio;   // levou um susto: nada rápido para longe do anzol
        f.x += f.dir * (fugindo ? Math.max(vel, 0.1) * 3 : f.v) * dt;
        if (f.x > 0.07 && f.x < 0.93) f.entrando = false;
        if (!f.entrando) {
          if (f.x >= 0.93 && f.dir > 0) f.dir = -1; else if (f.x <= 0.07 && f.dir < 0) f.dir = 1;
          else if (relogio > f.virar) { f.virar = relogio + 3 + Math.random() * 4; f.v = sortearVel(); if (Math.random() < 0.35) f.dir = -f.dir; }
        }
        var y = (f.y0 + (calmo ? 0 : 0.02 * Math.sin(relogio * 1.3 + f.fase))) * H;
        f.y = y;
        mover(f.el, f.x * W - f.w / 2, y - f.h / 2, 0, f.dir > 0 ? -1 : 1);
        if (!f.entrando && !fugindo && Math.abs(f.x - 0.5) <= zona) temPerto = true;
      });
      if (nv.brilho) alvo.classList.toggle('tem-peixe', temPerto && fase === 'pronto');
      // boia: presa na linha, um pouco acima do anzol (na superfície quando o anzol está na água); belisca quando há peixe perto
      var dB = Math.min((ANZOL_Y - SUP) * H, l * 0.55), sB = (fase === 'pronto' && !calmo) ? Math.sin(relogio * 2.2) * 1.5 + (temPerto ? 3 + Math.sin(relogio * 24) * 1.5 : 0) : 0;
      boia.setAttribute('transform', 'translate(' + (hx - dB * Math.sin(fi)).toFixed(1) + ',' + (hy - dB * Math.cos(fi) + sB).toFixed(1) + ')');
      // o peixe fisgado: pendurado pela boca na curva do anzol, ao longo da linha, se mexendo
      if (preso) {
        var c = Math.cos(-fi), s = Math.sin(-fi), ox = -4.5 * ESC, oy = 15 * ESC;
        var mx = hx + ox * c - oy * s, my = hy + ox * s + oy * c;
        var fora = my + preso.w * 0.45 < SUP * H;
        var mexe = calmo ? 0 : (fora ? 22 * Math.sin(relogio * 20) : 14 * Math.sin(relogio * 14));
        var base = (preso.sx > 0 ? 90 : -90) + giro, op = 1;
        if (fase === 'vai') { mx = mix(preso.hx0, mx, e); my = mix(preso.hy0, my, e); base *= e; mexe *= e; }
        else if (fase === 'solta') { mx = mix(mx, baldeX * W, e); my = mix(my, bocaY + preso.w * 0.9, e * e); base = mix(base, preso.sx > 0 ? 90 : -90, e); mexe *= 1 - p; op = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4; }
        if (fase === 'sobe' && !saiu && fora) { saiu = true; respingo(mx, SUP * H, true); Som.toca('agua'); }
        mover(preso.el, mx - preso.w * 0.1, my - preso.h / 2, base + mexe, preso.sx, op);
        if (fase === 'solta' && p >= 0.55 && !creditou) {
          creditou = true; qs(balde, '.no-balde').hidden = false;
          balde.classList.remove('pula'); void balde.offsetWidth; balde.classList.add('pula');
          coletar('peixe', balde);
          aviso(t('Fisgou! O peixinho foi para o balde. 🐟💦', 'Hooked it! The little fish went into the bucket. 🐟💦', '¡Lo has pescado! El pececito ha ido al cubo. 🐟💦'), 1800, true);
        }
      }
      // a pescaria em 3D (places3d.js) desenha exatamente o que foi calculado aqui
      if (area.aoQuadro) area.aoQuadro({ W: W, H: H, vara: [bx, by, cx, cy, tx, ty], anzol: [hx, hy], boia: [hx - dB * Math.sin(fi), hy - dB * Math.cos(fi) + sB], zona: zona * W, sup: SUP * H, perto: temPerto && fase === 'pronto', fase: fase,
        balde: [baldeX * W, bocaY], peixes: peixes.filter(function (f) { return f !== preso; }).map(function (f) { return { x: f.x * W, y: f.y, dir: f.dir }; }), preso: preso ? { x: mx, y: my, op: op, mexe: mexe, sobe: fase !== 'vai' } : null });
      if (p >= 1) {
        if (fase === 'treme') mudar('pronto');
        else if (fase === 'vai') mudar('sobe');
        else if (fase === 'sobe') mudar('balanca');
        else if (fase === 'balanca') mudar('solta');
        else if (fase === 'solta') {
          preso.el.remove(); peixes.splice(peixes.indexOf(preso), 1);
          var lado = Math.random() < 0.5; novoPeixe(preso.y0, lado ? -0.1 : 1.1, lado ? 1 : -1).entrando = true;   // um peixe novo chega nadando pelo lado
          preso = null; mudar('volta');
        } else if (fase === 'volta') { mudar('pronto'); respingo(hx, SUP * H, false); }
      }
      raf = requestAnimationFrame(quadro);
    }
    raf = requestAnimationFrame(quadro);
    // saiu do rio no meio da pescaria: o peixe que já estava no anzol vai para a cesta do mesmo jeito
    K.aoSair(function () { vivo = false; cancelAnimationFrame(raf); if (preso && !creditou) { creditou = true; L.por(K.jogo().cesta, 'peixe', 1); K.desenharCesta(); } });
    function puxar() {
      if (fase !== 'pronto') return;
      var livres = peixes.filter(function (f) { return !f.entrando && !(f.foge > relogio); }).sort(function (a, b) { return Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5); });
      var perto = livres.filter(function (f) { return Math.abs(f.x - 0.5) <= zona; })[0];
      var quase = !perto && livres.filter(function (f) { return Math.abs(f.x - 0.5) <= zona + 0.2; })[0];
      if (perto) {
        preso = perto; creditou = false; saiu = false; alvo.classList.remove('tem-peixe');
        preso.sx = preso.dir > 0 ? -1 : 1;
        var y = (preso.y0 + (calmo ? 0 : 0.02 * Math.sin(relogio * 1.3 + preso.fase))) * H;
        preso.hx0 = preso.x * W + (preso.sx > 0 ? -0.4 : 0.4) * preso.w; preso.hy0 = y;   // a cabeça do peixe
        preso.el.classList.add('fisgado'); preso.el.style.transformOrigin = '10% 50%';
        mudar('vai'); Som.toca('fisgou');
      } else {
        mudar('treme');
        agua.classList.remove('balanca'); void agua.offsetWidth; agua.classList.add('balanca'); Som.toca('toque');
        if (quase) {
          // puxou cedo (o peixe ainda vinha chegando) ou tarde (já tinha passado): ele se assusta e foge com um respingo
          var cedo = (0.5 - quase.x) * quase.dir > 0;
          quase.dir = quase.x < 0.5 ? -1 : 1; quase.foge = relogio + 1.4;
          respingo(quase.x * W, (quase.y0 + (calmo ? 0 : 0.02 * Math.sin(relogio * 1.3 + quase.fase))) * H, 3); Som.toca('agua');
          aviso(cedo ? t('Quase! Puxou cedo: espere o peixe entrar no círculo ⭕', 'Almost! Too early: wait for the fish to get inside the circle ⭕', '¡Casi! Has tirado demasiado pronto: espera a que el pez entre en el círculo ⭕')
            : t('Quase! Puxou tarde: o peixe já tinha passado ⭕', 'Almost! Too late: the fish had already swum past ⭕', '¡Casi! Has tirado demasiado tarde: el pez ya había pasado ⭕'), 2000);
        } else aviso(t('Escapou! Puxe quando um peixe estiver dentro do círculo ⭕', 'It got away! Pull when a fish is inside the circle ⭕', '¡Se ha escapado! Tira cuando un pez esté dentro del círculo ⭕'), 1600);
      }
    }
    qs(area, '#btPuxar').addEventListener('click', puxar);
    agua.addEventListener('click', puxar);
    // só nos testes (?teste): parar os peixes e pôr um peixe num lugar para conferir o "quase" e o fisgar na hora certa
    if (RAPIDO) window.Cozinha.rio = {
      zona: function () { return zona; },
      peixes: function () { return peixes.map(function (f) { return { x: f.x, dir: f.dir, foge: f.foge > relogio, preso: f === preso }; }); },
      parar: function () { parado = true; peixes.forEach(function (f) { f.v = 0; f.virar = Infinity; }); },
      por: function (i, x, dir) { var f = peixes[i]; f.x = x; f.dir = dir; f.entrando = false; f.foge = 0; }
    };
  };

  // lojas (v0.10.0): o mercadinho do Seu Zé, a padaria do Seu Joaquim e a feira da Dona Rosa funcionam do mesmo jeito
  // (de graça no Fácil; moedas e troco no Médio e no Difícil); cada uma vende as suas coisas (logica.vende)
  // o mercadinho por dentro (v0.11.0, "achar os setores no mercado"): hortifrúti nos caixotes, geladeira, açougue,
  // padaria e a mercearia nas prateleiras; o setor que tem algo da lista brilha (Fácil e Médio). Padaria e feira: uma
  // banca só.
  var SETORES = [
    { id: 'hortifruti', e: '🥕', pt: 'Hortifrúti', en: 'Fruit & veg', es: 'Frutas y verduras', tem: function (g) { return g.de === 'pomar' || g.de === 'horta'; } },
    { id: 'geladeira', e: '🧊', pt: 'Geladeira', en: 'Fridge', es: 'Nevera', tem: function (g) { return ['leite', 'manteiga', 'queijo', 'ovo'].indexOf(g.id) >= 0; } },
    { id: 'acougue', e: '🥩', pt: 'Açougue', en: 'Butcher', es: 'Carnicería', tem: function (g) { return g.id === 'carne'; } },
    { id: 'padaria', e: '🥖', pt: 'Padaria', en: 'Bakery', es: 'Panadería', tem: function (g) { return g.id === 'pao'; } },
    { id: 'mercearia', e: '🛒', pt: 'Mercearia', en: 'Pantry', es: 'Despensa', tem: function () { return true; } }
  ];
  function setorDe(id) { var g = D.ingrediente[id]; for (var i = 0; i < SETORES.length; i++) if (SETORES[i].tem(g)) return SETORES[i]; return SETORES[SETORES.length - 1]; }
  function prateleiraHtml(loja, itens, falta, nv) {
    var k = 0;
    function produto(id) {
      var p = L.preco(id, nv);
      return '<button type="button" class="produto' + (falta.indexOf(id) >= 0 && nv.brilho ? ' precisa' : '') + '" data-ing="' + id + '" style="--i:' + (k++) + '" aria-label="' + L.nomeIng(id, K.lingua()) + ' — ' + (p ? p + t(' moedas', ' coins', ' monedas') : t('grátis', 'free', 'gratis')) + '">' + icone(id) +
        '<span class="pn">' + L.nomeIng(id, K.lingua()) + '</span><span class="preco">' + (p ? '💰 ' + p : t('grátis', 'free', 'gratis')) + '</span></button>';
    }
    if (loja !== 'mercado') return '<div class="prateleira banca-' + loja + '">' + itens.map(produto).join('') + '</div>';
    return '<div class="prateleira mercado-setores">' + SETORES.map(function (st) {
      var aqui = itens.filter(function (id) { return setorDe(id) === st; });
      if (!aqui.length) return '';
      var temFalta = nv.brilho && aqui.some(function (id) { return falta.indexOf(id) >= 0; });
      return '<section class="setor s-' + st.id + (temFalta ? ' tem-falta' : '') + '" data-setor="' + st.id + '"><h4 class="placa">' + st.e + ' ' + tx(st) + (temFalta ? ' <span class="seta-setor" aria-hidden="true">⬇️</span>' : '') + '</h4>' +
        '<div class="itens">' + aqui.map(produto).join('') + '</div></section>';
    }).join('') + '</div>';
  }
  MINI.padaria = function (area) { MINI.mercado(area, 'padaria'); };
  MINI.feira = function (area) { MINI.mercado(area, 'feira'); };
  MINI.mercado = function (area, loja) {
    loja = loja || 'mercado';
    var nv = K.jogo().cfg, dono = D.lugar[loja].dono, ze = ix(dono);
    var falta = L.faltando(K.jogo().precisa, K.jogo().cesta).map(function (r) { return r.id; });
    var itens = D.INGREDIENTES.filter(function (g) { return L.vende(loja, g.id); }).map(function (g) { return g.id; });
    area.classList.add('loja-' + loja);
    itens.sort(function (a, b) { return (falta.indexOf(a) < 0) - (falta.indexOf(b) < 0); });
    area.innerHTML = '<div class="toldo" aria-hidden="true"></div><p class="instr">' + (nv.moedas ? t('Toque no que quer comprar e pague com as suas moedas. ' + ze + ' dá o troco!', 'Tap what you want to buy and pay with your coins. ' + ze + ' gives you the change!', 'Toca lo que quieres comprar y paga con tus monedas. ¡' + ze.charAt(0).toUpperCase() + ze.slice(1) + ' te da el cambio!')
      : t('Hoje ' + ze + ' está dando tudo de presente! Toque no que precisa. 🎁', 'Today ' + ze + ' is giving everything away! Tap what you need. 🎁', '¡Hoy ' + ze + ' lo regala todo! Toca lo que necesitas. 🎁')) + '</p>' +
      prateleiraHtml(loja, itens, falta, nv) + '<div class="caixa" hidden></div><div class="ajudar-zona"></div>';
    ajudante(qs(area, '.prateleira'), '.produto');
    var caixa = qs(area, '.caixa');
    function mostrarAjudar() {
      var z = qs(area, '.ajudar-zona');
      z.innerHTML = L.precisaAjudar(K.jogo(), K.jogo().precisa, nv) ? '<button type="button" class="medio verde" id="btAjudar">' + t('🧹 Ajudar ' + (loja === 'feira' ? 'a ' : 'o ') + ze + ' a arrumar (+2 💰)', '🧹 Help ' + ze + ' tidy up (+2 💰)', '🧹 Ayudar a ' + ze + ' a ordenar (+2 💰)') + '</button>' : '';
      var b = qs(z, '#btAjudar'); if (b) b.addEventListener('click', ajudar);
    }
    function ajudar() {
      var z = qs(area, '.ajudar-zona');
      z.innerHTML = '<p class="instr">' + t('Toque nas caixas para guardar na prateleira.', 'Tap the boxes to put them on the shelf.', 'Toca las cajas para guardarlas en la estantería.') + '</p><div class="caixas"></div>';
      var cx = qs(z, '.caixas'), restam = 5;
      for (var i = 0; i < 5; i++) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'caixinha'; b.textContent = '📦';
        b.style.left = (3 + i * 19 + Math.random() * 6) + '%'; b.style.top = (Math.random() * 50) + '%'; b.setAttribute('aria-label', t('Caixa', 'Box', 'Caja'));
        b.addEventListener('click', function () {
          this.disabled = true; this.classList.add('guardou'); Som.toca('toque'); restam--;
          if (!restam) { K.jogo().moedas += 2; Som.toca('moeda'); desenharCarteira(); aviso(t('Obrigado pela ajuda! Tome 2 moedas. 💰💰', 'Thanks for helping! Here are 2 coins. 💰💰', '¡Gracias por ayudar! Toma 2 monedas. 💰💰')); mostrarAjudar(); }
        });
        cx.appendChild(b);
      }
    }
    function abrirCaixa(id, de) {
      var p = L.preco(id, nv), naMao = [];
      var carteira = L.moedasPara(K.jogo().moedas);
      if (K.jogo().moedas < p) { Som.toca('erro'); aviso(t('Suas moedas não dão para isso. Tente outro lugar, peça para a vizinha ou ajude ' + (loja === 'feira' ? 'a ' : 'o ') + ze + '.', 'You don\'t have enough coins for that. Try another place, ask the neighbor or help ' + ze + '.', 'No te llegan las monedas para eso. Prueba en otro sitio, pídeselo a la vecina o ayuda a ' + ze + '.'), 3600); mostrarAjudar(); return; }
      caixa.hidden = false;
      function desenhar() {
        var soma = L.soma(naMao);
        caixa.innerHTML = '<p class="cx-item">' + icone(id) + ' <b>' + L.nomeIng(id, K.lingua()) + '</b> — ' + t('custa', 'costs', 'cuesta') + ' <b>💰 ' + p + '</b></p>' +
          '<p class="cx-instr">' + t('Toque nas suas moedas para colocar no balcão:', 'Tap your coins to put them on the counter:', 'Toca tus monedas para ponerlas en el mostrador:') + '</p>' +
          '<div class="cx-carteira">' + carteira.map(function (m, i) { return '<button type="button" class="moeda m' + m + '" data-i="' + i + '" aria-label="' + t('moeda de ', 'coin of ', 'moneda de ') + m + '">' + m + '</button>'; }).join('') + '</div>' +
          '<div class="cx-balcao" aria-label="' + t('balcão', 'counter', 'mostrador') + '">' + naMao.map(function (m, i) { return '<button type="button" class="moeda m' + m + '" data-b="' + i + '">' + m + '</button>'; }).join('') + '</div>' +
          '<p class="cx-soma">' + t('Você deu: ', 'You gave: ', 'Has dado: ') + '<b>💰 ' + soma + '</b>' + (soma > p ? ' · ' + t('troco: ', 'change: ', 'cambio: ') + '<b>💰 ' + L.troco(soma, p) + '</b>' : '') + '</p>' +
          '<div class="linha-botoes"><button type="button" class="medio verde cx-pagar"' + (soma >= p ? '' : ' disabled') + '>' + t('✅ Pagar', '✅ Pay', '✅ Pagar') + '</button><button type="button" class="medio cx-cancelar">' + t('Voltar', 'Back', 'Volver') + '</button></div>';
      }
      desenhar();
      caixa.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-i')) { var i = +b.getAttribute('data-i'); naMao.push(carteira[i]); carteira.splice(i, 1); Som.toca('moeda'); desenhar(); }
        else if (b.hasAttribute('data-b')) { var j = +b.getAttribute('data-b'); carteira.push(naMao[j]); carteira.sort(function (a, c) { return c - a; }); naMao.splice(j, 1); Som.toca('toque'); desenhar(); }
        else if (b.classList.contains('cx-cancelar')) { caixa.hidden = true; caixa.onclick = null; }
        else if (b.classList.contains('cx-pagar')) {
          var pago = L.soma(naMao), r = L.comprar(K.jogo(), id, nv, pago);
          caixa.hidden = true; caixa.onclick = null;
          if (!r.ok) { erro(); aviso(t('Não deu certo. Tente de novo.', 'That didn\'t work. Try again.', 'No ha funcionado. Inténtalo de nuevo.')); return; }
          recebeu(id, de);
          aviso(r.troco > 0 ? t('Você deu 💰 ' + pago + ', custou 💰 ' + r.preco + '. Troco: 💰 ' + r.troco + '. Obrigado!', 'You gave 💰 ' + pago + ', it cost 💰 ' + r.preco + '. Change: 💰 ' + r.troco + '. Thank you!', 'Has dado 💰 ' + pago + ' y ha costado 💰 ' + r.preco + '. Cambio: 💰 ' + r.troco + '. ¡Gracias!')
            : t('Pagou certinho: 💰 ' + r.preco + '. Obrigado!', 'Exact amount: 💰 ' + r.preco + '. Thank you!', 'Has pagado justo: 💰 ' + r.preco + '. ¡Gracias!'), 3400);
          Som.toca('moeda'); desenharCarteira(); mostrarAjudar();
        }
      };
    }
    qs(area, '.prateleira').addEventListener('click', function (e) {
      var b = e.target.closest('.produto'); if (!b) return;
      var id = b.getAttribute('data-ing');
      if (!nv.moedas) { L.comprar(K.jogo(), id, nv); recebeu(id, b); return; }
      abrirCaixa(id, b);
    });
    mostrarAjudar();
  };

  MINI.vizinha = function (area) {
    var falta = L.faltando(K.jogo().precisa, K.jogo().cesta).map(function (r) { return r.id; });
    var itens = D.INGREDIENTES.filter(function (g) { return g.vizinha; }).map(function (g) { return g.id; });
    itens.sort(function (a, b) { return (falta.indexOf(a) < 0) - (falta.indexOf(b) < 0); });
    area.innerHTML = '<div class="casinha"><div class="cida" aria-hidden="true">👵</div><div class="balao" aria-live="polite"></div><div class="na-mao" aria-hidden="true"></div></div>' +
      '<p class="favores-txt"></p><button type="button" class="mini-link bt-voz-vovo">' + t('🔁 Trocar a voz da vovó', "🔁 Change grandma's voice", '🔁 Cambiar la voz de la abuelita') + '</button><div class="pedidos">' + itens.map(function (id, i) {
        return '<button type="button" class="pedido' + (falta.indexOf(id) >= 0 && K.jogo().cfg.brilho ? ' precisa' : '') + '" data-ing="' + id + '" style="--i:' + i + '">' + icone(id) + '<span>' + L.nomeIng(id, K.lingua()) + '</span></button>';
      }).join('') + '</div><button type="button" class="grande verde" id="btObrigado" hidden>' + t('💛 Obrigado, Dona Cida!', '💛 Thank you, Mrs. Cida!', '💛 ¡Gracias, doña Cida!') + '</button>';
    var balao = qs(area, '.balao'), mao = qs(area, '.na-mao'), bt = qs(area, '#btObrigado'), cida = qs(area, '.cida'), falando = null;
    // a Dona Cida fala em voz alta (se a voz 🗣️ estiver ligada), com voz de vovó: mais devagar e mais fininha;
    // o balão mostra sempre o que ela disse. fila = espera o aviso anterior acabar de ser lido.
    function fala(pt, ing, esp, fila, chave) {
      var txt = t(pt, ing, esp);
      balao.textContent = txt; balao.classList.remove('novo'); void balao.offsetWidth; balao.classList.add('novo');
      if (chave && pref.voz && usaGravada()) {
        if (!fila && window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* ok */ }
        var marca = {}; falando = marca; cida.classList.add('falando');
        if (tocarVovo(chave, fila, function () { if (falando === marca) { falando = null; cida.classList.remove('falando'); } }, function () { falarAparelho(); })) return;
      }
      falarAparelho(fila);
    }
    function falarAparelho(fila) {
      var txt = balao.textContent;
      var vv = vozDaVovo(), jv = jeitoVovo(vv);
      var u = falar(txt, { rate: jv.rate, pitch: jv.pitch, voz: vv, fila: fila });
      if (!u) return;
      falando = u; cida.classList.add('falando');
      var acabou = function () { if (falando === u) { falando = null; cida.classList.remove('falando'); } };
      try { u.addEventListener('end', acabou); u.addEventListener('error', acabou); } catch (e) { /* ok */ }
      agendar(acabou, 1500 + txt.length * 110);   // alguns aparelhos não avisam quando a fala acaba
    }
    function favores() { qs(area, '.favores-txt').textContent = t('💛 Favores hoje: ' + K.jogo().favores, '💛 Favors today: ' + K.jogo().favores, '💛 Favores de hoy: ' + K.jogo().favores); }
    if (K.jogo().favores > 0) fala('Oi, meu bem, que bom te ver! Precisa de alguma coisa emprestada? 😊', 'Hello, sweetie, how nice to see you! Do you need to borrow something? 😊', '¡Hola, cariño, qué alegría verte! ¿Necesitas que te preste algo? 😊', false, 'oi');
    else fala('Oi, meu bem! Hoje eu já emprestei tudo o que podia. Tente o mercadinho! 😊', 'Hello, sweetie! I have already lent all I could today. Try the shop! 😊', '¡Hola, cariño! Hoy ya he prestado todo lo que podía. ¡Prueba en la tienda! 😊', false, 'oi-sem');
    favores();
    qs(area, '.bt-voz-vovo').addEventListener('click', trocarVozVovo);
    // saiu da casa no meio da fala: a vovó para de falar
    K.aoSair(function () { pararVovo(); if (falando && window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* ok */ } });
    qs(area, '.pedidos').addEventListener('click', function (e) {
      var b = e.target.closest('.pedido'); if (!b) return;
      var id = b.getAttribute('data-ing'), r = L.pedirFavor(K.jogo(), id);
      if (r.ok) {
        fala('Claro, meu bem! Aqui está 1 ' + L.nomeIng(id, 'pt') + '. 😊', 'Of course, sweetie! Here is 1 ' + L.nomeIng(id, 'en') + '. 😊', '¡Claro, cariño! Aquí tienes 1 ' + L.nomeIng(id, 'es') + '. 😊', false, 'aqui-' + id);
        mao.innerHTML = icone(id); bt.hidden = false; bt.focus(); Som.toca('toque');
        qsa(area, '.pedido').forEach(function (x) { x.disabled = true; });
        agendar(function () { if (K.jogo().pendente) fala('Como é que se diz? 😉', 'What do we say? 😉', '¿Cómo se dice? 😉', false, 'diz'); }, 4500 * V);
      } else if (r.motivo === 'sem-favor') {
        fala('Hoje eu já emprestei bastante! Tente o mercadinho ou outro lugar. 😊', 'I have lent a lot today! Try the shop or another place. 😊', '¡Hoy ya he prestado bastante! Prueba en la tienda o en otro sitio. 😊', false, 'bastante'); Som.toca('erro');
      }
    });
    bt.addEventListener('click', function () {
      var r = L.agradecer(K.jogo()); if (!r.ok) return;
      bt.hidden = true; recebeu(r.id, mao); mao.innerHTML = '';
      if (K.jogo().favores > 0) fala('De nada, meu bem! Volte sempre. Tchau, tchau! 💛', 'You are welcome, sweetie! Come back any time. Bye-bye! 💛', '¡De nada, cariño! Vuelve cuando quieras. ¡Adiós, adiós! 💛', true, 'tchau');
      else fala('De nada, meu bem! Agora acabaram os favores de hoje. Tchau, tchau! 💛', 'You are welcome, sweetie! That was my last favor for today. Bye-bye! 💛', '¡De nada, cariño! Ya se han acabado los favores de hoy. ¡Adiós, adiós! 💛', true, 'tchau-fim');
      favores();
      qsa(area, '.pedido').forEach(function (x) { x.disabled = false; });
      desenharCarteira();
    });
    K.aoSair(function () { if (K.jogo().pendente) K.jogo().pendente = null; });
  };
  return MINI;
};
