/* ✨ Novidades da semana (pedido do dono, 14/Nov/2026): quando entra jogo novo na estante, em vez de um aviso seco de
   "atualize", aparece uma janela bonita com os jogos novos — ícone, nome, uma frase e ▶ para jogar.
   - Jogo novo = campo "novo" do catalogo.js com data de até 7 dias (BolinhoCatalogo.novos()).
   - Jogo atualizado (dono, 20/Nov/2026: "as novidades também têm que incluir atualizações de jogos existentes") = campo
     "atualizado" do catalogo.js com data de até 7 dias (BolinhoCatalogo.atualizados()): vem embaixo, em "Jogos que
     ganharam novidades", com a frase do que mudou. Jogo que já está entre os novos não repete: mostra a frase no cartão dele.
   - A mais recente vem primeiro. "Não mostrar mais" vale para aquela frase: frase nova aparece de novo, mesmo no mesmo dia
     (dono, 29/Dez/2026; docs/specs/novidades.md).
   - Aparece toda vez que a estante abre ou é recarregada, enquanto houver jogo novo (dono, 14/Nov/2026), até a pessoa
     tocar em "Não mostrar mais esta mensagem" (guarda os jogos em localStorage "bolinho:novidades-ocultas"; jogo novo
     depois aparece de novo). "👍 Legal!", ✕, Esc e tocar fora só fecham. Voltando de um jogo para a estante não
     aparece (para não pular na frente a cada partida). (Sem entrada no histórico: ela abre sozinha, sem toque, e o Chrome pularia
     uma entrada criada sem toque — o Voltar sairia da estante.)
   - Na TV (?tv=) não aparece por cima sozinha: os cartões já têm o selo "✨ Novo".
   - Textos em PT/EN/ES pelo idioma.js. */
(function () {
  'use strict';
  var d = document, C = window.BolinhoCatalogo;
  if (!C || !C.novos || /[?&]tv=/.test(location.search)) return;
  // "Não mostrar mais" fica numa chave nova: a antiga ("bolinho:novidades-vistas") era gravada até pelo "Legal!" da 1ª versão
  // e escondia a janela de quem só tinha fechado (dono, 14/Nov/2026: "não apareceu"). A antiga é ignorada.
  var CHAVE = 'bolinho:novidades-ocultas';
  function T(pt, en, es) { return window.BolinhoIdioma ? BolinhoIdioma.t(pt, en, es) : pt; }
  function lingua() { return window.BolinhoIdioma ? BolinhoIdioma.atual() : 'pt'; }
  function vistos() { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]') || []; } catch (e) { return []; } }
  function marcar(ids) { try { localStorage.setItem(CHAVE, JSON.stringify(vistos().concat(ids).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(-60))); } catch (e) {} }
  if (vistos().indexOf('*') >= 0) return;   // "*" = não mostrar (os testes de outras partes da estante usam)
  // voltando de um jogo para a estante (🚪, 🏠 do navegador): não aparece de novo; abrir ou recarregar a estante, aparece
  function veioDeUmJogo() {
    try { var r = new URL(d.referrer); return r.origin === location.origin && /\/kids\/./.test(r.pathname) && r.pathname !== location.pathname; } catch (e) { return false; }
  }
  if (veioDeUmJogo()) return;
  function newest(date) { return function (a, b) { return date(b).localeCompare(date(a)); }; }
  var novos = C.novos().filter(function (j) { return vistos().indexOf(j.id + '@' + j.novo) < 0; }).sort(newest(function (j) { return j.novo; }));
  function chaveAtu(j) { return j.id + '@atu:' + j.atualizado.data + ':' + j.atualizado.pt; }
  var recent = C.atualizados ? C.atualizados().sort(newest(function (j) { return j.atualizado.data; })) : [];
  var atus = recent.filter(function (j) { return vistos().indexOf(chaveAtu(j)) < 0 && novos.indexOf(j) < 0; });
  if (!novos.length && !atus.length) return;

  var css = d.createElement('style');
  css.textContent =
    '.nov{position:fixed;inset:0;z-index:25;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(5,4,20,.78)}' +
    '.nov[hidden]{display:none}' +
    '.nov-c{position:relative;width:min(30rem,100%);max-height:calc(100vh - 2rem);overflow-y:auto;padding:1.3rem 1.1rem 1.1rem;border-radius:26px;' +
    'background:linear-gradient(160deg,#2a1f66,#1a1446 60%);border:2px solid #c6ff3d;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 40px rgba(198,255,61,.18);color:#f3f0ff;' +
    'animation:nov-entra .35s ease-out}' +
    '@keyframes nov-entra{from{transform:translateY(24px) scale(.96);opacity:0}to{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.nov-c{animation:none}}' +
    '.nov-x{position:absolute;top:.6rem;right:.6rem;width:44px;height:44px;border-radius:999px;border:1px solid #3a2f73;background:#221b4d;color:#f3f0ff;font-size:1.2rem;cursor:pointer;padding:0}.nov-x svg{display:block;margin:auto}' +
    '.nov h2{margin:0 2.8rem .2rem 0;font-size:1.45rem;line-height:1.15}' +
    '.nov .sub{margin:0 0 1rem;color:#b3acd6}.nov ul+.sub{margin-top:1.2rem}' +
    '.nov ul{list-style:none;margin:0;padding:0;display:grid;gap:.7rem}' +
    '.nov li a{display:flex;align-items:center;gap:.8rem;padding:.7rem;border-radius:18px;text-decoration:none;color:inherit;' +
    'background:rgba(255,255,255,.06);border:1.5px solid var(--c,#3a2f73)}' +
    '.nov li a:hover,.nov li a:focus-visible{background:rgba(255,255,255,.12);outline:3px solid #ffd166;outline-offset:2px}' +
    '.nov .ic{flex:none;width:64px;height:64px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:2.4rem;background:rgba(0,0,0,.25);box-shadow:0 0 18px var(--c,transparent)}' +
    '.nov .ic img{width:64px;height:64px;border-radius:16px;display:block}' +
    '.nov .tx{flex:1;min-width:0}' +
    '.nov .tx b{display:block;font-size:1.1rem}' +
    '.nov .tx span{display:block;color:#cfc9ee;font-size:.88rem;line-height:1.35}' +
    '.nov .tx .nov-change{margin-top:.3rem;color:#c6ff3d}' +
    '.nov .jg{flex:none;padding:.45rem .8rem;border-radius:999px;background:#c6ff3d;color:#1a1446;font-weight:800;font-size:.9rem}' +
    '.nov .ok{display:block;width:100%;margin-top:1rem;min-height:48px;border:0;border-radius:999px;background:linear-gradient(90deg,#c6ff3d,#3ee8ff);color:#1a1446;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer}' +
    '.nov .nunca{display:block;width:100%;margin-top:.5rem;min-height:44px;border:0;background:none;color:#b3acd6;font:inherit;font-size:.92rem;text-decoration:underline;cursor:pointer}' +
    '.nov .ok:focus-visible,.nov-x:focus-visible,.nov .nunca:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    // upright phone: icon, name and Play on the first row, the whole text below, as wide as the card (docs/specs/novidades.md, RN-7)
    '@media (max-width:40rem){.nov li a{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.5rem .7rem}.nov .tx{display:contents}.nov .tx b{grid-row:1;grid-column:2;line-height:1.2}' +
    '.nov .tx span{grid-column:1/-1;font-size:.95rem}.nov .tx .nov-change{margin-top:0}.nov .jg{grid-row:1;grid-column:3}.nov .ic,.nov .ic img{width:48px;height:48px;border-radius:13px}.nov .ic{grid-row:1;font-size:1.8rem}}' +
    '@media (max-width:24rem){.nov .tx b{font-size:1rem}.nov .jg{width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center}.nov .jg-w{display:none}}' +
    // wide screens (notebook, widescreen, TV): a wide window with the list in columns (docs/specs/tv-tela-grande.md)
    '.nov li{min-width:0}' +
    '@media (min-width:60rem){.nov-c{width:min(62rem,100%)}.nov ul{grid-template-columns:1fr 1fr}.nov .ok,.nov .nunca{width:auto;min-width:18rem;margin-left:auto;margin-right:auto}}' +
    '@media (min-width:60rem){.nov .nov-pe{display:flex;align-items:center;justify-content:center;gap:1rem;margin-top:.8rem}.nov .nov-pe .ok,.nov .nov-pe .nunca{margin:0;min-width:16rem}}' +
    // on a TV: three columns, the whole card is the button (no Play pill), two lines of text, so ten pieces of news fit the screen
    'html.real-tv .nov-c{width:min(68rem,100%);padding-top:1rem}html.real-tv .nov ul{grid-template-columns:1fr 1fr 1fr;gap:.5rem}' +
    'html.real-tv .nov .jg{display:none}html.real-tv .nov li a{padding:.5rem .7rem}html.real-tv .nov .tx span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    'html.real-tv .nov .sub{margin-bottom:.5rem}html.real-tv .nov ul+.sub{margin-top:.7rem}';
  d.head.appendChild(css);

  var caixa = d.createElement('div');
  caixa.className = 'nov'; caixa.hidden = true;
  caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-labelledby', 'novTitulo');
  d.body.appendChild(caixa);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function montar() {
    var l = lingua(), h = '<div class="nov-c"><button type="button" class="nov-x" aria-label="' + T('Fechar', 'Close', 'Cerrar') + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
      '<h2 id="novTitulo">' + T('✨ Novidades da semana', '✨ New this week', '✨ Novedades de la semana') + '</h2>';
    function item(j, txt, change) {
      var nome = (j.nomes && j.nomes[l]) || j.nome;
      return '<li><a href="' + esc(j.url) + '" style="--c:' + esc(j.cor) + '" data-jogo="' + esc(j.id) + '">' +
        '<span class="ic">' + (j.img ? '<img src="' + esc(j.img) + '" alt="">' : esc(j.ico)) + '</span>' +
        '<span class="tx"><b>' + esc(nome) + '</b><span>' + esc(txt) + '</span>' + (change ? '<span class="nov-change">✨ ' + esc(change) + '</span>' : '') + '</span>' +
        '<span class="jg">▶<span class="jg-w"> ' + T('Jogar', 'Play', 'Jugar') + '</span></span></a></li>';
    }
    if (novos.length) {
      h += '<p class="sub">' + (novos.length === 1 ? T('Chegou um jogo novo no Bolinho:', 'A new game just arrived at Rainy Day Donuts:', 'Ha llegado un juego nuevo a Buñuelos de Lluvia:')
        : T('Chegaram ' + novos.length + ' jogos novos no Bolinho:', novos.length + ' new games just arrived at Rainy Day Donuts:', 'Han llegado ' + novos.length + ' juegos nuevos a Buñuelos de Lluvia:')) + '</p><ul class="nov-novos">';
      novos.forEach(function (j) { h += item(j, l === 'en' ? (j.en || j.texto) : l === 'es' ? (j.es || j.texto) : j.texto, recent.indexOf(j) >= 0 && (j.atualizado[l] || j.atualizado.pt)); });
      h += '</ul>';
    }
    if (atus.length) {
      h += '<p class="sub">' + (atus.length === 1 ? T('Um jogo ganhou novidade:', 'A game got something new:', 'Un juego tiene novedades:')
        : T(atus.length + ' jogos ganharam novidades:', atus.length + ' games got something new:', atus.length + ' juegos tienen novedades:')) + '</p><ul class="nov-atu">';
      atus.forEach(function (j) { h += item(j, j.atualizado[l] || j.atualizado.pt); });
      h += '</ul>';
    }
    caixa.innerHTML = h + '<div class="nov-pe"><button type="button" class="ok">' + T('👍 Legal!', '👍 Cool!', '👍 ¡Genial!') + '</button>' +
      '<button type="button" class="nunca">' + T('Não mostrar mais esta mensagem', "Don't show this message again", 'No volver a mostrar este mensaje') + '</button></div></div>';
  }
  function naoMostrarMais() { marcar(novos.map(function (j) { return j.id + '@' + j.novo; }).concat(recent.map(chaveAtu))); }
  // trava a página de trás enquanto a janela está aberta (dono, 14/Nov/2026: rolar até o fim da janela não pode mexer o fundo)
  function travarFundo(sim) {
    var h = document.documentElement, n = Math.max(0, (+h.getAttribute('data-travas') || 0) + (sim ? 1 : -1));
    h.setAttribute('data-travas', n); h.classList.toggle('trava-fundo', n > 0);
  }
  function abrir() {
    montar();
    caixa.hidden = false; travarFundo(true);
    caixa.querySelector('.ok').focus({ preventScroll: true });
  }
  function fechar() {
    if (caixa.hidden) return;
    caixa.hidden = true; travarFundo(false);
  }
  caixa.addEventListener('click', function (e) {
    if (e.target.closest('.nunca')) { naoMostrarMais(); return fechar(); }
    if (e.target === caixa || e.target.closest('.nov-x') || e.target.closest('.ok')) return fechar();
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !caixa.hidden) fechar(); });
  if (window.BolinhoIdioma) BolinhoIdioma.aoMudar(function () { if (!caixa.hidden) montar(); });
  // depois que a estante aparece (sem atrapalhar a primeira olhada)
  setTimeout(abrir, 900);
})();
