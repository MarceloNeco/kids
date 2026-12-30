// Helpers of the "nothing covers anything" tests (not a test): cook a recipe with the steps in 3D and measure, at every step,
// how much of the cook's head the screen really shows (Steps3D.rosto, counted on the picture) and what of the page is over it.
const { fazerPasso } = require('./navegador.js');
const { clean, open3d } = require('./passo3d-abrir.js');

// the smallest set of recipes that goes through every kind of step with every tool (27 kinds in the list of recipes), found on 30/Dec/2026;
// CA-1 checks that it still does
const COVER = ['gelatina', 'panqueca', 'brigadeiro', 'bolo-cenoura', 'salada-frutas', 'pizza', 'cookies', 'churrasco'];
const kind = p => p.a + '/' + p.u;

// in the page: the head on the screen and the painted things of the page that are over it
function look() {
  const f = window.Steps3D && Steps3D.rosto(); if (!f || !f.box) return f ? { part: f.part, cut: true, tall: 0, over: [], side: 0 } : null;
  const host = document.querySelector('#palco .cena3d').getBoundingClientRect(), b = [f.box[0] + host.left, f.box[1] + host.top, f.box[2] + host.left, f.box[3] + host.top], over = [];
  const tabs = [...document.querySelectorAll('.tela-inteira-bt')].filter(e => getComputedStyle(e).display !== 'none');
  document.querySelectorAll('#palco *, .trilha, .trilha *, .bolinho-nav, .tela-inteira-bt').forEach(e => {
    if (e.tagName === 'CANVAS' || e.classList.contains('cena3d')) return; const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05) return;
    const paints = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0 && s.borderTopColor !== 'rgba(0, 0, 0, 0)' || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && s.color !== 'rgba(0, 0, 0, 0)';
    if (!paints) return; const q = e.getBoundingClientRect(), x = Math.min(b[2], q.right) - Math.max(b[0], q.left), y = Math.min(b[3], q.bottom) - Math.max(b[1], q.top);
    if (x > 1 && y > 1) over.push((e.className || e.tagName) + ' ' + Math.round(x) + '×' + Math.round(y));
  });
  return { part: f.part, cut: f.cut, tall: b[3] - b[1], over, side: Math.min(host.width, host.height), tabs: tabs.length };
}

// cook the whole recipe; returns one line a step: { id, kind, open: look() when the step opens, least: the least of the head in sight until it ends }
async function cook(size, rec, motion) {
  const r = await open3d(size, rec, 'medio', motion || 'reduce', 0.5), pg = r.pg, rows = [];
  // the other tests take the "Tela inteira" tab away so that it does not take their clicks; here it stays on the page, as small as it
  // is while one plays (it shrinks 5 s after it shows), and lets the clicks through
  await pg.addStyleTag({ content: '.tela-inteira-bt{display:flex!important;pointer-events:none!important}' });
  await pg.waitForFunction(() => { const b = document.querySelector('.tela-inteira-bt'); return b && b.classList.contains('pequeno'); });
  await pg.evaluate(() => { window.__least = 1; const tick = () => { const j = Cozinha.jogo(); if (j && j.cz && j.cz.fase === 'acao' && window.Steps3D && Steps3D.estado()) { const f = Steps3D.rosto(); if (f) window.__least = Math.min(window.__least, f.part); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const n = await pg.evaluate(() => Cozinha.jogo().passos.length);
  for (let k = 0; k < n; k++) {
    await pg.waitForFunction(() => { const j = Cozinha.jogo(); return Cozinha.atual() === 'cozinha' && j.cz.fase === 'utensilio'; });
    const p = await pg.evaluate(() => { const j = Cozinha.jogo(); return j.passos.find(x => x.id === j.cz.atual); });
    const click = pg.click.bind(pg); let first = true, open = null;
    pg.click = async (sel, o) => {   // the first click picks the tool: the step opens, and it is measured before anything is done
      // with the animations on, the button of the tool pulses and never rests: the click does not wait for it
      const x = await click(sel, motion && motion !== 'reduce' ? Object.assign({ force: true }, o) : o); if (!first) return x; first = false;
      await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao'); const is3d = await pg.evaluate(() => !!(window.Steps3D && Steps3D.estado()));
      if (is3d) { await pg.waitForFunction(() => Steps3D.estado().quadros > 2); await pg.evaluate(() => { window.__least = 1; }); open = await pg.evaluate(look); }
      return x;
    };
    await fazerPasso(pg); pg.click = click;
    rows.push({ id: p.id, kind: kind(p), open, least: open ? await pg.evaluate(() => window.__least) : 1 });
  }
  await pg.waitForSelector('#pronto.ativa'); const errors = clean(r.erros); await r.ctx.close(); return { rows, errors };
}

// what is wrong in a recipe, in words (empty = nothing covers the cook)
function faults(rows, rec, size) {
  const bad = [], at = rec + ' ' + size.width + '×' + size.height + ' ';
  for (const [i, s] of rows.entries()) {
    // only the washing of the hands, the first step of every recipe, has no scene of its own: a step that did not open in 3D was not measured
    if (!s.open) { if (i || s.kind !== 'lavar/pia') bad.push(at + s.kind + ': o passo não abriu em 3D, nada foi medido'); continue; }
    const o = s.open, say = at + s.kind + ': ';
    if (!o.tabs) bad.push(say + 'a aba Tela inteira não está na página, não foi medida');
    if (o.part < 0.98) bad.push(say + 'ao abrir só ' + Math.round(o.part * 100) + '% da cabeça aparece');
    if (s.least < 0.98) bad.push(say + 'durante o passo só ' + Math.round(s.least * 100) + '% da cabeça aparece');
    if (o.cut) bad.push(say + 'a cabeça está cortada pela borda da cena');
    if (o.over.length) bad.push(say + 'em cima da cabeça: ' + o.over.join(', '));
    if (o.tall < o.side * 0.2) bad.push(say + 'cabeça pequena demais: ' + Math.round(o.tall) + ' de ' + Math.round(o.side));
  }
  return bad;
}
module.exports = { COVER, kind, cook, faults };
