/* Mão na Massa — os passos da receita (0.14.0; ficha docs/specs/mao-na-massa-passos-3d.md, regra R1).
   Aqui mora a REGRA de cada passo: quantos cortes, quanto tempo segurar, o que é do passo, quando acaba. A tela é feita
   de botões comuns, com os desenhos de cenas.js. Com 3D no aparelho, steps3d.js veste a mesma tela: recebe avisos por T
   (T.cortar(2), T.cair('ovo')...) e mostra; os desenhos ficam escondidos e os botões viram a área de toque da cena.
   window.CozinhaPassos(K) → montarAcao(passo). K = o que o app.js empresta (jogo, sons, textos, tempos). */
(function () {
  'use strict';
window.CozinhaPassos = function (K) {
  var D = K.D, L = K.L, C = K.C, ART = K.ART, V = K.V, VA = K.VA, Som = K.Som, t = K.t, ix = K.ix, calmo = K.calmo, icone = K.icone, aviso = K.aviso, erro = K.erro, embaralhar = K.embaralhar, segurar = K.segurar, usaLavar3D = K.usaLavar3D;
  function $(id) { return document.getElementById(id); }
  function qs(el, s) { return el.querySelector(s); }
  // ---------- a roupa 3D da tela ----------
  var T = null;   // a cena 3D do passo aberto (null = desenhado)
  var GESTO = { lavar: 'gira', mexer: 'gira', cortar: 'desliza' };
  function vestir(p, lista, mais) {
    if (!K.usa3D()) return;
    var palco = $('palco'), tela = $('cozinha'), nv = K.jogo().cfg, host = document.createElement('div');
    host.className = 'cena3d'; host.setAttribute('aria-hidden', 'true'); palco.insertBefore(host, palco.firstChild);
    palco.classList.add('p3d'); tela.classList.add('passo3d'); document.body.classList.add('no-passo');
    lista = lista || [];
    var ocupado = function () {
      var r = palco.getBoundingClientRect(), y = r.bottom, x = r.right;   // quanto os botões ocupam embaixo (ou, com o celular deitado, do lado direito)
      Array.prototype.forEach.call(palco.querySelectorAll('.chips, .grande, .bt-alt, .contador'), function (e) { var q = e.getBoundingClientRect(); if (!q.height) return; if (getComputedStyle(e).position === 'absolute') x = Math.min(x, q.left); else y = Math.min(y, q.top); });
      var faixa = qs(palco, '.instr'), cima = faixa && getComputedStyle(faixa).position === 'absolute' ? faixa.getBoundingClientRect().bottom - r.top : 0;   // a instrução em cima da cena
      // a aba "Tela inteira" (peça comum, no meio da borda esquerda): quanto ela entra na cena, já pequena como fica durante o jogo
      var aba = document.querySelector('.tela-inteira-bt'), qa = aba && getComputedStyle(aba).display !== 'none' ? aba.getBoundingClientRect() : null;
      var esq = qa && qa.bottom > r.top && qa.top < r.bottom ? Math.max(0, Math.min(qa.right, qa.left + 30) - r.left) : 0;
      // o que da página flutua em cima da cena (o relógio de esperar): a cabeça do cozinheiro não fica embaixo
      var sobre = Array.prototype.map.call(palco.querySelectorAll('.timer-cena'), function (e) { var q = e.getBoundingClientRect(); return [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]; }).filter(function (q) { return q[2] > q[0]; });
      return { baixo: r.bottom - y, lado: r.right - x, cima: cima, esq: esq, sobre: sobre }; };
    var cena = Steps3D.abrir(host, Object.assign({ passo: p, receita: K.jogo().rec, lista: lista, nivel: nivelDe(lista), cor: corDe(lista), calmo: calmo(), ritmo: VA, dentro: function (u) { var l = dentroDe(u); return { lista: l, nivel: nivelDe(l), cor: corDe(l) }; }, feito: feito, ocupado: ocupado }, mais || {}));
    T = cena;
    // a mãozinha mostra o gesto só quando a criança fica parada (Fácil e Médio)
    var mao = null, esperar = null;
    if (nv.brilho) {
      var botao = qs(palco, '.chip-ing, .bt-segurar, .bt-timer, .bt-virar');
      var espera = 0, acenar = function () { if (mao || botao || K.jogo().cz.fase !== 'acao') return; mao = document.createElement('span'); mao.className = 'mao-gesto ' + (GESTO[p.a] || 'toca'); mao.textContent = '👆'; mao.setAttribute('aria-hidden', 'true'); palco.appendChild(mao); foraDoRosto(mao); };
      // a mãozinha mostra o gesto, não um lugar: se o passeio dela (estilo.css, .mao-gesto) passaria sobre a cabeça do cozinheiro,
      // ela desce para baixo da cabeça ou, sem espaço, vai para o lado
      var foraDoRosto = function (m) {
        var c = cena && cena.cabeca && cena.cabeca(); if (!c) return;
        var q = palco.getBoundingClientRect(), o = m.getBoundingClientRect(), x0 = q.width * 0.5, y0 = q.height * 0.56, w = o.width || 42, h = o.height || 52;
        var bate = function (x, y) { return x - 92 < c[2] + 4 && x + 72 + w > c[0] - 4 && y - 54 < c[3] + 4 && y + 54 + h > c[1] - 4; };
        if (!bate(x0, y0)) return;
        var chao = q.height - ocupado().baixo, y = c[3] + 60, lado = (c[0] + c[2]) / 2 < q.width / 2 ? c[2] + 98 : c[0] - 78 - w;
        if (y + 54 + h <= chao) m.style.top = y + 'px'; else m.style.left = Math.max(92, Math.min(q.width - 72 - w, lado)) + 'px';
      };
      esperar = function () { clearTimeout(espera); espera = setTimeout(acenar, K.paciencia()); };
      esperar(); K.aoSair(function () { clearTimeout(espera); });
    }
    // ao sair do passo, a mãozinha some e o relógio dela não é armado de novo (ela aparecia no passo seguinte, com o gesto do passo velho)
    var saiu = false;
    function comecou() { if (mao) { mao.remove(); mao = null; } if (esperar && !saiu) esperar(); }
    palco.addEventListener('pointerdown', comecou, true);
    K.aoSair(function () { saiu = true; palco.removeEventListener('pointerdown', comecou, true); comecou(); tela.classList.remove('passo3d'); document.body.classList.remove('no-passo'); cena.fechar(); if (T === cena) T = null; });
  }
  function feito(acao, onde) { var j = K.jogo(); return j.passos.some(function (q) { return q.a === acao && (q.u === onde || q.em === onde) && j.cz.feitos.indexOf(q.id) >= 0; }); }
  function fim() { if (T) T.festa(); K.concluir(); }
  // massa engole os pedaços quando é mexida (na salada eles ficam); lista.mexido = quantos já sumiram na mistura
  var MASSA = ['farinha', 'polvilho', 'ovo', 'gelatina-po', 'leitecond'];
  function ehMassa(lista) { return lista.some(function (id) { return MASSA.indexOf(id) >= 0; }); }
  function passar(de, para) {
    var m = de.mexido || 0, n = para.mexido || 0;
    Array.prototype.splice.apply(para, [n, 0].concat(de.slice(0, m))); para.mexido = n + m;
    de.slice(m).forEach(function (id) { para.push(id); }); de.length = 0; de.mexido = 0;
  }

  // mexer em círculos com o dedo (ou tocando no botão)
  function giro(alvo, voltas, aoProg, aoFim) {
    var acc = 0, ant = null, fim = false, total = voltas * 2 * Math.PI;
    function ang(e) { var r = alvo.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); return Math.sqrt(dx * dx + dy * dy) < 8 ? null : Math.atan2(dy, dx); }
    function somar(v) { if (fim) return; acc += v; aoProg(Math.min(1, acc / total), acc); if (acc >= total) { fim = true; aoFim(); } }
    alvo.addEventListener('pointerdown', function (e) { e.preventDefault(); ant = ang(e); try { alvo.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
    alvo.addEventListener('pointermove', function (e) {
      if (ant == null) return; var a = ang(e); if (a == null) return;
      var d = a - ant; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ant = a; somar(Math.abs(d));
    });
    ['pointerup', 'pointercancel'].forEach(function (k) { alvo.addEventListener(k, function () { ant = null; }); });
    return somar;
  }
  // o que já está dentro de cada utensílio (para a cor da massa e o quanto está cheio)
  function dentroDe(u) { var cz = K.jogo().cz; cz.dentro = cz.dentro || {}; return (cz.dentro[u] = cz.dentro[u] || []); }
  function corDe(lista) { return C.misturar(lista.map(C.cor)) || K.jogo().rec.cor; }
  function nivelDe(lista) { return lista.length ? Math.min(0.85, 0.25 + 0.14 * lista.length) : 0; }
  function centroDe(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }
  // um ingrediente cai no recipiente: pedacinhos caem, o pó faz nuvenzinha, o pacote inclina PARA o recipiente e
  // derrama, o ovo quebra e a gema cai. Depois o recipiente fica mais cheio (com a cor da mistura).
  function cairNo(dest, id, de, depois) {
    if (T) { T.cair(id, de.getBoundingClientRect(), depois); return; }
    var boca = qs(dest, '.boca') || dest, b = centroDe(boca), o = centroDe(de), j = C.jeito(id), cor = C.cor(id), dur = 1000 * VA;
    if (!qs(dest, '.boca')) b.y = centroDe(dest).y - centroDe(dest).h * 0.2;
    if (calmo() || !Element.prototype.animate) { depois(); dest.classList.remove('pula'); void dest.offsetWidth; dest.classList.add('pula'); return; }
    var px = b.x - 46, py = b.y - 74, dx = px - o.x, dy = py - o.y, tilt = j === 'po' || j === 'liquido' || j === 'granulado';
    // o ingrediente vai até em cima do recipiente; pacote: à esquerda, e inclina para a direita (para o recipiente)
    var fim = tilt ? 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) rotate(110deg)' : 'translate(calc(-50% + ' + (b.x - o.x) + 'px), calc(-50% + ' + (py - o.y) + 'px)) rotate(' + (j === 'ovo' ? 0 : 20) + 'deg)';
    var voa = C.particula(icone(id), 'ing-voa', o.x, o.y, [
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: (tilt ? 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))' : 'translate(calc(-50% + ' + (b.x - o.x) + 'px), calc(-50% + ' + (py - o.y) + 'px))') + ' rotate(0deg) scale(1.1)', opacity: 1, offset: 0.4 },
      { transform: fim + ' scale(1.1)', opacity: 1, offset: 0.62 },
      { transform: fim + ' scale(1.1)', opacity: 1, offset: 0.9 },
      { transform: fim + ' scale(.8)', opacity: 0 }], dur);
    if (voa) voa.setAttribute('data-inclina', tilt ? '110' : '0');
    var t1 = dur * 0.55;
    K.agendar(function () {
      if (j === 'pedaco') C.migalhas(b.x, py, null, 4, { html: icone(id), sobe: 0, abre: 46, cai: b.y - py + 6, dur: 520 * VA + 80, espalha: 140 * VA });
      else if (j === 'ovo') {
        C.migalhas(b.x, py, '#fff', 1, { html: '🥚', sobe: 6, abre: -70, cai: 20, dur: 450 }); C.migalhas(b.x, py, '#fff', 1, { html: '🥚', sobe: 6, abre: 70, cai: 20, dur: 450 });
        var gema = C.particula('', 'gema', b.x, py + 6, [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 }, { transform: 'translate(-50%, calc(-50% + ' + (b.y - py) + 'px)) scale(1, .7)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%, calc(-50% + ' + (b.y - py) + 'px)) scale(1.3, .4)', opacity: 0 }], 520 * VA + 60);
        if (gema) gema.style.setProperty('--c', cor);
      } else if (j === 'liquido') {
        var jr = C.particula('', 'jorrinho', b.x - 8, py + 14, [{ transform: 'translateX(-50%) scaleY(0)', opacity: 1 }, { transform: 'translateX(-50%) scaleY(1)', opacity: 1, offset: 0.3 }, { transform: 'translateX(-50%) scaleY(1)', opacity: 1, offset: 0.8 }, { transform: 'translateX(-50%) translateY(' + (b.y - py - 14) + 'px) scaleY(0)', opacity: 0.6 }], 600 * VA + 60);
        if (jr) { jr.style.height = Math.max(10, b.y - py - 14) + 'px'; jr.style.background = cor; }
      } else {   // pó e granulado: chuvinha e uma nuvenzinha quando chega
        var cores = j === 'granulado' ? ['#ff4fa3', '#3ee8ff', '#ffd166', '#7bc950', '#8b5a3c'] : [cor];
        for (var k = 0; k < 14; k++) C.migalhas(b.x - 8 + (Math.random() - 0.5) * 10, py + 14, cores[k % cores.length], 1, { sobe: 0, abre: 16, cai: b.y - py - 14, tam: j === 'granulado' ? 5 : 4, dur: 420 * VA + 60, espalha: 260 * VA });
        if (j === 'po') K.agendar(function () { C.nuvem(b.x, b.y, cor === '#ffffff' ? '#fffaf0' : cor, 7); }, 300 * VA);
      }
    }, t1);
    K.agendar(function () { depois(); dest.classList.remove('pula'); void dest.offsetWidth; dest.classList.add('pula'); }, t1 + 420 * VA);
  }
  function montarAcao(p) {
    var palco = $('palco'), a = p.a, nv = K.jogo().cfg;
    palco.className = 'palco acao-' + a; T = null;
    $('cozinha').classList.add('fazendo'); K.aoSair(function () { $('cozinha').classList.remove('fazendo'); });   // a lista e a bandeja saem: num celular baixo elas tapavam a pia
    var big = function (id) { return '<div class="grandao">' + icone(id) + '</div>'; };
    if (a === 'lavar' && !p.ing.length && usaLavar3D()) {
      // v0.12.0: lavar as mãos em 3D (lavar3d.js): a criança sobe no banquinho, abre a torneira, molha, passa sabão,
      // esfrega (círculos com o dedo), enxágua, fecha a torneira e seca na toalha
      $('cozinha').classList.add('lavando'); K.aoSair(function () { $('cozinha').classList.remove('lavando'); });   // the whole washing fits the screen: the page does not scroll
      var pararL = Lavar3D.montar(palco, { calmo: calmo(), rapido: VA < 1, voltas: 1.5, aoFim: function () { Som.toca('pega'); K.concluir(); }, textos: {
        subir: [t('Suba no banquinho para alcançar a pia', 'Climb onto the stool to reach the sink', 'Súbete al taburete para llegar al lavabo'), t('🪜 Subir', '🪜 Climb up', '🪜 Subir')],
        abrir: [t('Abra a torneira', 'Turn on the tap', 'Abre el grifo'), t('🚰 Abrir a torneira', '🚰 Turn on the tap', '🚰 Abrir el grifo')],
        molhar: [t('Molhe as mãos na água', 'Wet your hands in the water', 'Mójate las manos en el agua'), t('💧 Molhar', '💧 Wet', '💧 Mojar')],
        sabao: [t('Aperte o sabonete', 'Press the soap', 'Aprieta el jabón'), t('🧴 Sabonete', '🧴 Soap', '🧴 Jabón')],
        esfregar: [t('Esfregue as mãos: faça círculos com o dedo na pia 🔄', 'Scrub your hands: make circles on the sink with your finger 🔄', 'Frótate las manos: haz círculos con el dedo en el lavabo 🔄'), ''],
        enxaguar: [t('Agora enxágue a espuma', 'Now rinse the foam off', 'Ahora aclara la espuma'), t('💦 Enxaguar', '💦 Rinse', '💦 Aclarar')],
        fechar: [t('Feche a torneira para não gastar água', 'Turn off the tap to save water', 'Cierra el grifo para no gastar agua'), t('🚰 Fechar', '🚰 Turn off', '🚰 Cerrar')],
        secar: [t('Seque as mãos na toalha', 'Dry your hands on the towel', 'Sécate las manos con la toalla'), t('🧺 Secar', '🧺 Dry', '🧺 Secar')],
        fim: [t('Mãos limpinhas! ✨', 'Squeaky clean hands! ✨', '¡Manos limpiecitas! ✨')] } });
      K.aoSair(pararL);
    } else if (a === 'lavar') {
      // pia com a torneira aberta: as duas mãos (ou o que está sendo lavado) esfregam junto com o dedo, a espuma
      // aparece aos poucos e, no fim, a água leva a espuma e brilha: "Mãos limpinhas!"
      var maos = !p.ing.length;
      palco.innerHTML = '<p class="instr">' + (maos ? t('Esfregue as mãos fazendo círculos com o dedo 🔄', 'Scrub your hands by making circles with your finger 🔄', 'Frótate las manos haciendo círculos con el dedo 🔄') : t('Esfregue fazendo círculos com o dedo 🔄', 'Scrub by making circles with your finger 🔄', 'Frota haciendo círculos con el dedo 🔄')) + '</p>' +
        '<div class="alvo-giro pia-giro' + (maos ? ' com-maos' : '') + '" style="--p:0">' + C.cenaPia(maos) + (maos ? '' : '<div class="itens-lavar">' + p.ing.map(icone).join('') + '</div>') +
        '<p class="limpinho" hidden>' + (maos ? t('Mãos limpinhas! ✨', 'Squeaky clean hands! ✨', '¡Manos limpiecitas! ✨') : t('Tudo limpinho! ✨', 'All clean! ✨', '¡Todo limpiecito! ✨')) + '</p><span class="barra-giro" aria-hidden="true"><span></span></span></div>' +
        '<button type="button" class="medio bt-alt">' + t('🧼 Esfregar', '🧼 Scrub', '🧼 Frotar') + '</button>';
      if (!maos) vestir(p);
      var pia = qs(palco, '.alvo-giro'), barraP = qs(palco, '.barra-giro span'), itensL = qs(palco, '.itens-lavar'), tEsf = 0;
      var somarL = giro(pia, 1.5, function (pr, ang) {
        barraP.style.width = (pr * 100) + '%'; C.esfregar(pia, pr, ang); if (T) T.girar(pr, ang);
        if (itensL) itensL.style.transform = 'translate(calc(-50% + ' + (Math.cos(ang) * 6).toFixed(1) + 'px), ' + (Math.sin(ang) * 4).toFixed(1) + 'px) rotate(' + (Math.sin(ang) * 10).toFixed(1) + 'deg)';
        pia.classList.add('esfregando'); clearTimeout(tEsf); tEsf = setTimeout(function () { pia.classList.remove('esfregando'); }, 260);
      }, function () {
        pia.classList.add('limpo'); qs(pia, '.limpinho').hidden = false; Som.toca('pega');
        if (T) T.limpar(); else if (!calmo()) { var c0 = centroDe(pia); C.faiscas(c0.x, c0.y, 10); }
        K.agendar(fim, 900 * VA + 100);
      });
      K.aoSair(function () { clearTimeout(tEsf); });
      qs(palco, '.bt-alt').addEventListener('click', function () { somarL(Math.PI / 4); Som.toca('toque'); });
    } else if (a === 'mexer') {
      // a colher gira dentro do recipiente com o dedo, e a massa faz um redemoinho
      var onde = p.em, temR = C.temRecipiente(onde), dentro = dentroDe(onde);
      palco.innerHTML = '<p class="instr">' + t('Mexa fazendo círculos com o dedo 🔄', 'Stir by making circles with your finger 🔄', 'Remueve haciendo círculos con el dedo 🔄') + '</p>' +
        '<div class="alvo-giro mexe-giro" style="--p:0">' + (temR ? '<div class="grandao com-recip">' + C.recipiente(onde) + '</div>' : big(onde)) + '<span class="colher-gira" aria-hidden="true">🥄</span></div>' +
        '<button type="button" class="medio bt-alt">' + t('🔄 Mexer', '🔄 Stir', '🔄 Remover') + '</button>';
      vestir(p, dentro, { massa: ehMassa(dentro) });
      var alvo = qs(palco, '.alvo-giro'), col = qs(palco, '.colher-gira'), rede = qs(palco, '.redemoinho');
      if (temR) { C.encher(alvo, Math.max(0.55, nivelDe(dentro)), corDe(dentro)); qs(palco, '.giro-sup').setAttribute('opacity', '1'); }
      var somar = giro(alvo, nv.id === 'dificil' ? 3 : 2, function (pr, ang) {
        alvo.style.setProperty('--p', pr.toFixed(3)); if (T) T.girar(pr, ang);
        col.style.transform = 'translate(' + (Math.cos(ang) * 30).toFixed(1) + 'px, ' + (Math.sin(ang) * 11).toFixed(1) + 'px) rotate(' + (Math.cos(ang) * 14).toFixed(1) + 'deg)';
        if (rede) rede.style.transform = 'rotate(' + (ang * 180 / Math.PI).toFixed(1) + 'deg)';
      }, function () { if (ehMassa(dentro)) dentro.mexido = dentro.length; fim(); });
      qs(palco, '.bt-alt').addEventListener('click', function () { somar(Math.PI / 4); Som.toca('toque'); });
    } else if (a === 'cortar') {
      var fila = p.ing.slice(), cortes = 0, PRECISA = nv.id === 'facil' ? 3 : 4;
      palco.innerHTML = '<p class="instr">' + t('Deslize o dedo por cima para cortar ✋➡️ (ou toque)', 'Swipe your finger across to cut ✋➡️ (or tap)', 'Desliza el dedo por encima para cortar ✋➡️ (o toca)') + '</p>' +
        '<div class="tabua-alvo" tabindex="0" role="button"><div class="pedacos"></div><span class="faca-mov" aria-hidden="true">' + ART.S.faca + '</span></div><p class="contador"></p>';
      var tab = qs(palco, '.tabua-alvo'), ped = qs(palco, '.pedacos'), cont = qs(palco, '.contador'), faca = qs(palco, '.faca-mov'), x0 = null;
      vestir(p, null, { cortes: PRECISA });
      tab.setAttribute('aria-label', t('Cortar', 'Cut', 'Cortar'));
      function mostrarItem() { var id = fila[0]; if (T) T.alimento(id); ped.innerHTML = '<span class="inteiro">' + icone(id) + '</span>'; cont.textContent = L.nomeIng(id, K.lingua()) + ': 0/' + PRECISA; }
      function cortar() {
        if (!fila.length) return;
        cortes++; Som.toca('toque'); if (T) T.cortar(cortes);
        var rx = 20 + Math.random() * 60;
        var risco = document.createElement('span'); risco.className = 'risco'; risco.style.left = rx + '%'; risco.style.transform = 'rotate(' + (60 + Math.random() * 60) + 'deg)'; tab.appendChild(risco); setTimeout(function () { risco.remove(); }, 500);
        var id = fila[0];
        ped.innerHTML = Array(cortes + 1).join('<span class="pedaco">' + icone(id) + '</span>');
        var ult = ped.lastElementChild; if (ult) ult.classList.add('novo');
        // pedacinhos pulam do corte e caem na tábua
        if (!T && !calmo()) { var r = tab.getBoundingClientRect(); C.migalhas(r.left + r.width * rx / 100, r.top + r.height * 0.45, C.cor(id), 6, { abre: 70, sobe: 22, cai: r.height * 0.3, tam: 7 }); }
        cont.textContent = L.nomeIng(id, K.lingua()) + ': ' + cortes + '/' + PRECISA;
        if (cortes >= PRECISA) { fila.shift(); cortes = 0; if (fila.length) K.agendar(mostrarItem, 450); else fim(); }
      }
      tab.addEventListener('pointerdown', function (e) { e.preventDefault(); x0 = [e.clientX, e.clientY]; try { tab.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
      tab.addEventListener('pointermove', function (e) { var r = tab.getBoundingClientRect(); faca.style.left = (e.clientX - r.left) + 'px'; faca.style.top = (e.clientY - r.top) + 'px'; faca.classList.add('vis'); if (T && x0) T.faca((e.clientX - r.left) / r.width); });
      tab.addEventListener('pointerup', function () { if (x0) { x0 = null; cortar(); } faca.classList.remove('vis'); });
      tab.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cortar(); } });
      mostrarItem();
    } else if (a === 'por') {
      var certos = p.ing.slice(), outros = K.jogo().precisa.map(function (x) { return x.id; }).filter(function (id) { return certos.indexOf(id) < 0; });
      var chips = certos.concat(nv.id === 'facil' ? [] : embaralhar(outros).slice(0, 2));
      chips = nv.id === 'facil' ? chips : embaralhar(chips);
      var temRp = C.temRecipiente(p.u), dentroP = dentroDe(p.u);
      palco.innerHTML = '<p class="instr">' + t('Toque em cada ingrediente para colocar ', 'Tap each ingredient to put it ', 'Toca cada ingrediente para ponerlo ') + ix(D.utensilio[p.u].na) + '</p>' +
        '<div class="grandao destino' + (temRp ? ' com-recip' : '') + '">' + (temRp ? C.recipiente(p.u) : icone(p.u)) + '</div>' +
        '<div class="chips' + (chips.length > 6 ? ' muitas' : '') + '">' + chips.map(function (id) { return '<button type="button" class="chip-ing" data-ing="' + id + '">' + icone(id) + '<span>' + L.nomeQtd(id, L.quantidade(K.jogo().rec, K.jogo().nivel, id, K.jogo().fator), K.lingua()) + '</span></button>'; }).join('') + '</div>';
      vestir(p, dentroP);
      var faltam = certos.length, dest = qs(palco, '.destino');
      if (temRp) C.encher(dest, nivelDe(dentroP), corDe(dentroP));
      qs(palco, '.chips').addEventListener('click', function (e) {
        var b = e.target.closest('.chip-ing'); if (!b || b.disabled) return;
        var id = b.getAttribute('data-ing');
        if (certos.indexOf(id) >= 0) {
          b.disabled = true; b.classList.add('foi'); Som.toca('pega');
          if (dentroP.indexOf(id, dentroP.mexido || 0) < 0) dentroP.push(id);
          var n = nivelDe(dentroP), cor = corDe(dentroP);
          cairNo(dest, id, b, function () { if (T) T.conteudo(dentroP, n, cor); else if (temRp) C.encher(dest, n, cor); });
          if (!--faltam) K.agendar(fim, 1500 * VA + 50);
        } else { erro(); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); aviso(t('Esse não é deste passo!', 'That one isn\'t for this step!', '¡Ese no es de este paso!'), 1800); }
      });
    } else if (a === 'bater') {
      // a máquina treme e gira por dentro (redemoinho) enquanto o dedo segura
      // v0.12.0: com o liquidificador em 3D (render), a mistura colorida gira dentro do copo de vidro dele
      var liq = p.u === 'liquidificador' && !ART.render('liquidificador'), liq3d = p.u === 'liquidificador' && !liq, dentroB = dentroDe(p.u);
      palco.innerHTML = '<p class="instr">' + t('Segure o botão até a barra encher ✋', 'Hold the button until the bar is full ✋', 'Mantén pulsado el botón hasta que se llene la barra ✋') + '</p>' +
        '<div class="grandao maquina m-' + p.u + (liq ? ' com-recip' : '') + '">' + (liq ? C.recipiente('liquidificador') : icone(p.u) + (liq3d ? '<span class="mistura3d" aria-hidden="true" style="--c:' + (corDe(dentroB) || K.jogo().rec.cor) + '"></span>' : '') + '<span class="turbilhao" aria-hidden="true"></span>') + '</div>' +
        '<button type="button" class="grande bt-segurar">' + (p.u === 'espremedor' ? t('🍊 Segure para espremer', '🍊 Hold to squeeze', '🍊 Mantén pulsado para exprimir') : t('✋ Segure para bater', '✋ Hold to blend', '✋ Mantén pulsado para batir')) + '<span class="barra"><span></span></span></button>';
      var naTigela = p.u === 'batedeira' ? dentroDe('tigela') : dentroB;   // a batedeira bate o que está na tigela
      vestir(p, naTigela);
      var maq = qs(palco, '.maquina'), bt = qs(palco, '.bt-segurar'), barra = qs(bt, '.barra span');
      if (liq) { C.encher(maq, Math.max(0.5, nivelDe(dentroB)), corDe(dentroB)); qs(maq, '.giro-sup').setAttribute('opacity', '1'); }
      var ligaM = function () { maq.classList.add('treme-sem-fim'); palco.classList.add('batendo'); if (T) T.ligar(true); };
      var paraM = function () { maq.classList.remove('treme-sem-fim'); palco.classList.remove('batendo'); if (T) T.ligar(false); };
      bt.addEventListener('pointerdown', ligaM);
      ['pointerup', 'pointerleave', 'pointercancel', 'keyup'].forEach(function (k) { bt.addEventListener(k, paraM); });
      K.aoSair(segurar(bt, 1800 * V, function (pr) {
        barra.style.width = (pr * 100) + '%'; if (T) T.progresso(pr);
        if (!T && p.u === 'espremedor' && !calmo() && Math.random() < 0.18) { var c1 = centroDe(maq); C.migalhas(c1.x + (Math.random() - 0.5) * 30, c1.y, '#ffb21a', 1, { sobe: 10, abre: 40, cai: c1.h * 0.4, tam: 6 }); }
      }, function () {
        paraM(); bt.disabled = true;
        (p.ing || []).forEach(function (id) { if (dentroB.indexOf(id) < 0) dentroB.push(id); });
        dentroB.mexido = dentroB.length; naTigela.mexido = naTigela.length;
        fim();
      }));
    } else if (a === 'ligar' || a === 'desligar') {
      // chama tremulando, a panela chiando e soltando vapor; desligar: a chama encolhe e o vapor some
      var liga = a === 'ligar';
      palco.innerHTML = '<p class="instr">' + (liga ? t('Gire o botão do fogão para acender o fogo 🔥', 'Turn the stove knob to light the flame 🔥', 'Gira el mando del fogón para encender el fuego 🔥') : t('Gire o botão para apagar o fogo', 'Turn the knob to put out the flame', 'Gira el mando para apagar el fuego')) + '</p>' +
        '<div class="fogao-cena' + (liga ? '' : ' quente') + '">' + big('fogao') + (p.em ? '<div class="em-cima">' + icone(p.em) + '</div>' : '') +
        '<span class="chama' + (liga ? '' : ' acesa') + '" aria-hidden="true"><i>🔥</i><i>🔥</i></span>' + vaporHtml() + '</div>' +
        '<button type="button" class="botao-fogao' + (liga ? '' : ' girado') + '" aria-label="' + (liga ? t('Ligar o fogo', 'Turn on the flame', 'Encender el fuego') : t('Desligar o fogo', 'Turn off the flame', 'Apagar el fuego')) + '"><span></span></button>';
      vestir(p, p.em ? dentroDe(p.em) : null);
      qs(palco, '.botao-fogao').addEventListener('click', function () {
        this.classList.toggle('girado', liga); qs(palco, '.chama').classList.toggle('acesa', liga); qs(palco, '.fogao-cena').classList.toggle('quente', liga);
        if (T) T.ligar(liga);
        this.disabled = true; Som.toca('toque'); K.agendar(fim, 900 * VA + 100);
      });
    } else if (a === 'despejar') {
      // o utensílio levanta, inclina PARA o lado do recipiente (bico em cima dele) e o jorro cai lá dentro, enchendo
      var de = p.de, dentroO = dentroDe(de), dentroA = dentroDe(p.u), corO = corDe(dentroO);
      var grosso = dentroO.some(function (id) { return ['farinha', 'polvilho', 'ovo', 'cenoura', 'banana', 'chocolate', 'leitecond'].indexOf(id) >= 0; });
      palco.innerHTML = '<p class="instr">' + t('Toque ' + D.utensilio[de].na[0], 'Tap the ' + D.utensilio[de].en.toLowerCase(), 'Toca ' + D.utensilio[de].na[2].replace(/^en /, '')) + t(' para despejar', ' to pour', ' para verter') + '</p>' +
        '<div class="despejo" data-fase="pronto">' + C.cenaDespejo(de, p.u) + '<button type="button" class="origem" aria-label="' + t('Despejar', 'Pour', 'Verter') + '"><span class="dedo" aria-hidden="true">👆</span></button></div>';
      vestir(p, dentroA, { fonte: dentroO, corFonte: corO, nivelFonte: Math.max(0.45, nivelDe(dentroO)), grosso: grosso });
      var desp = qs(palco, '.despejo'), n0 = nivelDe(dentroA);
      C.encher(desp, n0, corDe(dentroA));
      qs(palco, '.origem').addEventListener('click', function () {
        if (this.disabled) return;
        this.disabled = true; desp.classList.add('despejando'); Som.toca('pega');
        var todos = dentroA.concat(dentroO.length ? dentroO : [K.jogo().rec.cor]);
        var op = { cor: corO, grosso: grosso, dur: 2600 * VA + 100, calmo: calmo(), n0: n0, n1: Math.max(0.6, Math.min(0.88, n0 + 0.45)), corAlvo: C.misturar(todos.filter(function (x) { return x.charAt(0) !== '#'; }).map(C.cor)) || corO,
          aoFim: function () { passar(dentroO, dentroA); if (T) T.conteudo(dentroA, op.n1, op.corAlvo); K.agendar(fim, 200 * VA + 50); } };
        K.aoSair(T ? T.despejar(op) : C.animarDespejo(desp, op));
      });
    } else if (a === 'virar') {
      palco.innerHTML = '<p class="instr">' + t('Espere dourar e toque em Virar!', 'Wait until it\'s golden and tap Flip!', '¡Espera a que se dore y luego dale la vuelta!') + '</p><div class="frigideira-cena quente">' + big(p.em) + '<span class="massa" style="--d:0"></span>' + vaporHtml() + '</div>' +
        '<button type="button" class="grande bt-virar">' + t('🔄 Virar!', '🔄 Flip!', '🔄 ¡Dale la vuelta!') + '</button>';
      vestir(p, dentroDe(p.em));
      var massa = qs(palco, '.massa'), btv = qs(palco, '.bt-virar'), pr = 0;
      var tv = setInterval(function () { pr = Math.min(1, pr + 0.05 / (2.6 * V)); massa.style.setProperty('--d', pr.toFixed(2)); if (T) T.progresso(pr); if (pr >= 0.6) btv.classList.add('luz'); }, 50);
      K.aoSair(function () { clearInterval(tv); });
      btv.addEventListener('click', function () {
        if (pr < 0.6) { aviso(t('Ainda não dourou! Espere mais um pouquinho.', 'Not golden yet! Wait a little bit more.', '¡Todavía no se ha dorado! Espera un poquito más.'), 1800); return; }
        clearInterval(tv); btv.disabled = true; massa.classList.add('vira'); if (T) T.virar(700 * V); K.agendar(fim, 700 * V + 100);
      });
    } else if (a === 'assar' || a === 'gelar' || a === 'esperar') {
      // forno: a janelinha acende e brilha, com calor subindo; geladeira: a porta abre e sai uma fumacinha gelada;
      // relógio: faz tique-taque. O relógio redondo conta o tempo.
      var cfgT = { assar: ['forno', t('🍽️ Pôr no forno', '🍽️ Put in the oven', '🍽️ Meter al horno'), t('🧤 Tirar do forno', '🧤 Take it out', '🧤 Sacar del horno'), 5], gelar: ['geladeira', t('❄️ Pôr na geladeira', '❄️ Put in the fridge', '❄️ Meter en la nevera'), t('Tirar da geladeira', 'Take it out of the fridge', 'Sacar de la nevera'), 4], esperar: ['relogio', t('⏰ Começar a esperar', '⏰ Start waiting', '⏰ Empezar a esperar'), t('✅ Pronto!', '✅ Ready!', '✅ ¡Listo!'), 4] }[a];
      var extra = a === 'assar' ? '<span class="brilho-forno" aria-hidden="true"></span><span class="calor" aria-hidden="true"><i></i><i></i><i></i></span>'
        : a === 'gelar' ? '<span class="dentro-gel" aria-hidden="true">' + ART.imgFoto(K.jogo().rec.id) + '</span><span class="porta-gel" aria-hidden="true"></span>' : '';
      palco.innerHTML = '<p class="instr">' + t('Coloque e espere o tempo passar', 'Put it in and wait for the time to pass', 'Mételo y espera a que pase el tiempo') + '</p><div class="timer-cena"><div class="aparelho a-' + cfgT[0] + '">' + big(cfgT[0]) + extra + '</div><div class="timer" style="--p:0"><span></span></div></div>' +
        '<button type="button" class="grande bt-timer">' + cfgT[1] + '</button>';
      vestir(p);
      var btt = qs(palco, '.bt-timer'), tim = qs(palco, '.timer'), apar = qs(palco, '.aparelho'), fase = 0;
      btt.addEventListener('click', function () {
        if (fase === 0) {
          fase = 1; btt.disabled = true; Som.toca('toque'); palco.classList.add('ligado'); if (T) T.guardar();
          if (a === 'gelar') {
            apar.classList.add('aberta');
            if (!T && !calmo()) [0, 260, 520].forEach(function (ms) { K.agendar(function () { var c2 = centroDe(apar); C.nuvem(c2.x + c2.w * 0.1, c2.y + c2.h * 0.15, '#e3f4ff', 5); }, ms * VA); });
            K.agendar(function () { apar.classList.remove('aberta'); }, 1100 * VA + 100);
          }
          var dur = cfgT[3] * 1000 * V, ini = Date.now();
          var iv = setInterval(function () {
            var pr2 = Math.min(1, (Date.now() - ini) / dur); tim.style.setProperty('--p', pr2.toFixed(3)); if (T) T.progresso(pr2); qs(tim, 'span').textContent = Math.ceil((1 - pr2) * cfgT[3]);
            if (pr2 >= 1) { clearInterval(iv); fase = 2; btt.disabled = false; btt.textContent = cfgT[2]; btt.classList.add('luz'); qs(tim, 'span').textContent = '✔'; Som.toca('pega'); palco.classList.add('pronto-t'); if (T) T.tirar(); }
          }, 100);
          K.aoSair(function () { clearInterval(iv); });
        } else if (fase === 2) { btt.disabled = true; fim(); }
      });
    } else if (a === 'maos') {
      var toques = 0, N = 5;
      palco.innerHTML = '<p class="instr">' + (K.jogo().rec.id === 'sanduiche' ? t('Toque no pão para fechar o sanduíche 🤲', 'Tap the bread to close the sandwich 🤲', 'Toca el pan para cerrar el sándwich 🤲') : t('Toque na massa para modelar com as mãos 🤲', 'Tap the dough to shape it with your hands 🤲', 'Toca la masa para darle forma con las manos 🤲')) + '</p>' +
        '<button type="button" class="massa-mao" style="--c:' + K.jogo().rec.cor + '" aria-label="' + t('Massa', 'Dough', 'Masa') + '"></button><div class="bolinhas"></div><p class="contador">0/' + N + '</p>';
      vestir(p, null, { toques: N });
      var mm = qs(palco, '.massa-mao'), bol = qs(palco, '.bolinhas'), cn = qs(palco, '.contador');
      mm.addEventListener('click', function () {
        if (toques >= N) return; toques++; Som.toca('toque');
        mm.classList.remove('aperta'); void mm.offsetWidth; mm.classList.add('aperta');
        if (T) T.apertar(toques); else if (!calmo()) { var c3 = centroDe(mm); C.nuvem(c3.x, c3.y - c3.h * 0.3, '#fff6e6', 3); }
        var s = document.createElement('span'); s.className = 'bolinha'; s.style.setProperty('--c', K.jogo().rec.cor); bol.appendChild(s); cn.textContent = toques + '/' + N;
        if (toques >= N) fim();
      });
    } else if (a === 'servir') {
      palco.innerHTML = '<p class="instr">' + t('Toque para servir! 😋', 'Tap to serve! 😋', '¡Toca para servir! 😋') + '</p><button type="button" class="bt-servir" aria-label="' + t('Servir', 'Serve', 'Servir') + '">' + icone(p.u) + '<span class="comida" aria-hidden="true">' + ART.imgFoto(K.jogo().rec.id) + '</span>' + vaporHtml() + '</button>';
      vestir(p);
      qs(palco, '.bt-servir').addEventListener('click', function () {
        this.disabled = true; this.classList.add('servido');
        if (T) T.servir(600 * V); else if (!calmo()) { var c4 = centroDe(this); C.faiscas(c4.x, c4.y - c4.h * 0.1, 9); }
        K.agendar(fim, (T ? 1100 : 600) * V + 100);
      });
    }
  }
  function vaporHtml() { return '<span class="vapores" aria-hidden="true"><i></i><i></i><i></i></span><span class="chiado" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'; }
  return montarAcao;
};
})();
