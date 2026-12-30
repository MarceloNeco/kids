// Helpers of the tests "the commands always on the screen" (not a test; spec docs/specs/mao-na-massa-telas.md).
// meter(): runs inside the page and lists what is wrong on the screen as it is now (R2 to R5, R7).
// walk(): plays the whole game at one screen size and measures every screen on the way.
const path = require('path');
const fs = require('fs');
const N = require('./navegador.js');

// What is not a fault, and why. Keep it short: a new line here needs a reason.
const ALLOWED = [
  // two fruits of the same kind that touch: a tap on either one picks that fruit
  /^under button\.fruta\.(f-[\w-]+)\[[^\]]*\] \d\/5 by button\.fruta\.\1\[/,
  // the name of a place of the town is small, but the whole building under it takes the tap
  /^small button\.lugar/,
  // the link to the credits, at the end of the menu, is a line of text for grown-ups
  /^small a\b/
];
// passing things that are over the scene on purpose and go away by themselves
const SKIP = '.mao, .mao-gesto, .mao-dica, .festa, .enfeite, .confete, .sobe-texto, .brilho';

function meter(opt) {
  opt = opt || {};
  const vw = document.documentElement.clientWidth, vh = innerHeight, out = [];
  const css = e => getComputedStyle(e), box = e => e.getBoundingClientRect();
  const shown = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && box(e).width > 1 && box(e).height > 1;
  const name = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) +
    (e.dataset && (e.dataset.lugar || e.dataset.u || e.dataset.ing || e.dataset.rec) ? '[' + (e.dataset.lugar || e.dataset.u || e.dataset.ing || e.dataset.rec) + ']' : '');
  const words = e => '"' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 28) + '"';
  const pinned = e => { for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const s = css(p).position; if (s === 'fixed' || s === 'sticky') return p; } return null; };
  const solid = e => { const s = css(e), c = (s.backgroundColor.match(/[\d.]+/g) || []).map(Number); return s.backgroundImage !== 'none' || (c.length >= 3 && (c.length < 4 || c[3] >= 0.9)); };
  // a strip: something that stays put, solid, from side to side, at the top or at the bottom of the screen (R3)
  let top = 0, bottom = vh; const strips = [];
  for (const e of document.querySelectorAll('body *')) {
    const s = css(e).position; if (s !== 'fixed' && s !== 'sticky') continue; if (!shown(e) || !solid(e)) continue;
    const r = box(e); if (r.left > 1 || r.right < vw - 1) continue;
    if (r.top <= 1 && r.bottom < vh * 0.5) { top = Math.max(top, r.bottom); strips.push(e); } else if (r.bottom >= vh - 1 && r.top > vh * 0.5) { bottom = Math.min(bottom, r.top); strips.push(e); }
  }
  const inStrip = e => strips.some(s => s === e || s.contains(e) || (() => { const a = box(s), b = box(e); return b.top >= a.top - 1 && b.bottom <= a.bottom + 1; })());
  const page = document.scrollingElement, rolls = page.scrollHeight > vh + 2;
  // the box that scrolls an element: a list of its own, or the page
  const roller = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = css(p); if (s.position === 'fixed' && p !== e) { if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; return null; } if (p !== page && p !== document.body && /(auto|scroll)/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; } return rolls && !pinned(e) ? page : null; };
  // what of a box is in sight: inside every box that cuts it, inside the screen and, when it scrolls with the page, between the strips
  const sight = (e, r) => {
    let b = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    // a box cuts only what it holds: something placed by "absolute" is held by the nearest placed box above it, not by the boxes in between
    for (let p = e; p && p !== document.body && css(p).position !== 'fixed';) {
      const q = css(p).position === 'absolute' ? p.offsetParent : p.parentElement; if (!q || q === document.body || q === document.documentElement) break;
      const s = css(q); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const k = box(q); b = { l: Math.max(b.l, k.left), t: Math.max(b.t, k.top), r: Math.min(b.r, k.right), b: Math.min(b.b, k.bottom) }; }
      p = q;
    }
    const free = !pinned(e); return { l: Math.max(b.l, 0), t: Math.max(b.t, free ? top : 0), r: Math.min(b.r, vw), b: Math.min(b.b, free ? bottom : vh) };
  };
  const scope = opt.scope && document.querySelector(opt.scope);
  const mine = e => !scope || scope.contains(e) || !!pinned(e) && !e.closest('.tela');
  const skip = e => !!e.closest(opt.skip || '.none-such');
  // an area of touch nobody sees (a tap area over the 3D scene): it has no text, picture, colour or border of its own
  const faint = s => parseFloat(s.fontSize) < 1 || /, 0\)$/.test(s.color) || s.color === 'transparent';
  const unseen = e => { const s = css(e); return ![...e.querySelectorAll('*')].some(shown) && (faint(s) || ![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) && !solid(e) && parseFloat(s.borderTopWidth) === 0 && s.boxShadow === 'none'; };
  // what only a screen reader reads (a box of one point, cut): not on the screen
  const spoken = e => { for (let p = e, k = 0; p && k < 4; p = p.parentElement, k++) { const s = css(p), r = box(p); if (/inset\(50%\)/.test(s.clipPath) || (s.clip !== 'auto' && r.width <= 2) || (s.overflow === 'hidden' && r.width <= 2 && r.height <= 2)) return true; } return false; };

  const items = [];
  const controls = [...document.querySelectorAll('button, a[href], input, select, [role="button"], [role="radio"]')].filter(e => shown(e) && css(e).pointerEvents !== 'none' && mine(e) && !skip(e));
  for (const e of controls) {
    const r = box(e), v = sight(e, r), w = v.r - v.l, h = v.b - v.t, n = name(e), part = w > 0 && h > 0 ? (w * h) / (r.width * r.height) : 0, sc = roller(e);
    if (part < 0.98) {
      if (!sc) out.push('out ' + n + ' ' + Math.round(part * 100) + '% in sight');
      else if (sc === page && r.height > bottom - top + 1) out.push('out ' + n + ' taller than the room between the strips');
      if (part <= 0) continue;
    }
    // a tap area nobody sees may touch its neighbour at the corners: its middle is what must be free
    let hid = 0, by = ''; const ghost = unseen(e);
    for (const [fx, fy] of ghost ? [[0.5, 0.5]] : [[0.5, 0.5], [0.25, 0.3], [0.75, 0.3], [0.25, 0.7], [0.75, 0.7]]) { const t = document.elementFromPoint(v.l + w * fx, v.t + h * fy); if (t && t !== e && !e.contains(t) && !t.contains(e)) { hid++; by = name(t); } }
    if (hid) out.push('under ' + n + ' ' + hid + '/5 by ' + by);
    if (Math.min(r.width, r.height) < 30) out.push('small ' + n + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (rolls && pinned(e) && !inStrip(e) && !e.closest('.tela')) out.push('loose ' + n + ' stays over a page that scrolls, outside a strip');
    items.push({ e, n, r: v, ghost });
  }
  const holders = [...document.querySelectorAll('body *')].filter(e => !e.closest('script, style, [aria-hidden="true"]') && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && shown(e) && mine(e) && !skip(e) && !spoken(e) && !faint(css(e)));
  for (const e of holders) {
    const s = css(e), rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const size = parseFloat(s.fontSize); if (size < (opt.floor || 9) - 0.05) out.push('tiny ' + name(e) + ' ' + words(e) + ' ' + Math.round(size * 10) / 10 + 'px');
    if ((s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) || (s.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 2)) out.push('cut ' + name(e) + ' ' + words(e) + ' ends in "..."');
    const v = sight(e, r), w = v.r - v.l, h = v.b - v.t, part = w > 0 && h > 0 ? (w * h) / (r.width * r.height) : 0;
    if (part < 0.97 && !roller(e)) out.push('cut ' + name(e) + ' ' + words(e) + ' ' + Math.round(part * 100) + '% in sight');
    if (part <= 0 || e.closest('button, a[href], [role="button"], [role="radio"]')) continue;
    items.push({ e, n: name(e) + ' ' + words(e), r: v });
  }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j]; if (a.ghost || b.ghost || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.r, b.r.r) - Math.max(a.r.l, b.r.l), h = Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t);
    if (w > 3 && h > 3) out.push('over ' + a.n + ' x ' + b.n + ' ' + Math.round(w) + 'x' + Math.round(h));
  }
  if (page.scrollWidth > vw + 1) out.push('sideways the page is ' + page.scrollWidth + ' wide');
  return out;
}

const FLAGS = '&vila3d&lugar3d&cozinha3d&lavar3d&passo3d';
const PLACES = ['rio', 'pomar', 'horta', 'galinheiro', 'vaca', 'mercado', 'vizinha', 'padaria', 'feira'];

// Plays one recipe from the entry to the end of the last page. op = { lang, flat (no 3D), only ('kitchen' or 'entry'), rec, level }
// Returns { rows: [{ screen, faults }], base (font size of the page), cook (height of the "Cozinhar" button), errors }.
async function walk(size, op) {
  op = op || {};
  const r = await N.abrir(size, { hasTouch: size.width < 1100, deviceScaleFactor: 0.5 }, null, op.lang || 'pt'), pg = r.pg, rows = [];
  pg.setDefaultTimeout(15000);
  if (!op.flat) await pg.goto(pg.url() + FLAGS);
  const shots = process.env.LAYOUT_SHOTS, tag = size.width + 'x' + size.height + (op.lang ? '-' + op.lang : '') + (op.flat ? '-flat' : '');
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const floor = size.width >= 1920 && size.height >= 1080 ? 13 : 9;
  // the plain drawing (no 3D) keeps its page that scrolls: there only the buttons are measured (whole, free), and the sideways scroll (R10)
  const one = async (screen, scope) => { const f = (await pg.evaluate(meter, { scope, skip: SKIP, floor })).filter(x => !ALLOWED.some(a => a.test(x)) && (!op.flat || /^(out|under|sideways) /.test(x))); rows.push({ screen, faults: f }); if (shots) await pg.screenshot({ path: path.join(shots, tag + '-' + screen + '.png') }); };
  // a page that scrolls is measured at its beginning, in the middle and at its end
  const scan = async (screen, wait, scope) => {
    await pg.waitForTimeout(wait || 500); await one(screen, scope);
    const far = await pg.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
    if (far > 2 && !scope) { for (const [k, f] of [['mid', 0.5], ['end', 1]]) { await pg.evaluate(y => scrollTo(0, y), Math.round(far * f)); await pg.waitForTimeout(150); await one(screen + '-' + k); } await pg.evaluate(() => scrollTo(0, 0)); }
  };
  const click = (sel, o) => pg.click(sel, Object.assign({ force: true }, o));
  // the menu may be scrolled: bring each thing to the middle of the screen before the tap
  const reach = async sel => { await pg.evaluate(q => { window.scrollTo(0, 0); document.querySelector(q).scrollIntoView({ block: 'center', inline: 'center' }); }, sel); await pg.waitForTimeout(120); await click(sel); };
  let base = 0, cook = 0;
  if (op.only === 'entry') { await scan('entry', 600); const errors = r.erros.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e)); await r.ctx.close(); return { rows, base, cook, errors }; }
  try {
    if (op.only !== 'kitchen') {
      await scan('entry');
      await click('#btEntrar'); await scan('menu');
      base = await pg.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize)); cook = await pg.evaluate(() => document.querySelector('#btCozinhar').getBoundingClientRect().height);
      await click('#btAjuda'); await scan('menu-help', 300, await pg.evaluate(() => getComputedStyle(document.querySelector('#ajuda')).position === 'absolute' ? '#ajuda' : null)); await click('#btAjuda');
      await click('#btPremios'); await scan('rewards', 900); await click('#premios .voltar');
      await click('#btAlbum'); await scan('album'); await click('#album .voltar');
      await reach('[data-nivel="' + (op.level || 'facil') + '"]'); await reach('[data-rec="' + (op.rec || 'bolo-cenoura') + '"]'); await pg.waitForSelector('#receita.ativa'); await scan('recipe');
      await click('#btBuscar'); await pg.waitForSelector('#mapa.ativa'); await scan('town', 2000);
      for (const id of PLACES) {
        await pg.evaluate(i => document.querySelector('[data-lugar="' + i + '"]').click(), id); await pg.waitForSelector('#lugar.ativa', { timeout: 30000 });
        await scan('place-' + id, 1200); await click('#lugar .voltar'); await pg.waitForSelector('#mapa.ativa');
      }
      await scan('town-back', 900);
    } else { await pg.waitForSelector('#btEntrar', { state: 'visible' }); await click('#btEntrar'); await reach('[data-nivel="' + (op.level || 'facil') + '"]'); await reach('[data-rec="' + (op.rec || 'bolo-cenoura') + '"]'); await pg.waitForSelector('#receita.ativa'); await click('#btBuscar'); await pg.waitForSelector('#mapa.ativa'); }
    await pg.evaluate(() => { const j = window.Cozinha.jogo(); j.imprevistoFeito = true; j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); });
    await pg.evaluate(() => document.querySelector('[data-lugar="casa"]').click()); await pg.waitForSelector('#cozinha.ativa', { timeout: 30000 });
    const n = await pg.evaluate(() => window.Cozinha.jogo().passos.length);
    for (let k = 0; k < n; k++) {
      await pg.waitForFunction(() => { const j = window.Cozinha.jogo(); return window.Cozinha.atual() === 'cozinha' && j.cz.fase === 'utensilio'; });
      const p = await pg.evaluate(() => { const j = window.Cozinha.jogo(); return j.passos.find(x => x.id === j.cz.atual); });
      const done = await pg.evaluate(() => window.Cozinha.jogo().cz.feitos.length), id = 'step-' + String(k).padStart(2, '0') + '-' + p.a + '-' + p.u;
      if (k < 2) await scan('tool-' + k, 900);
      await click('[data-u="' + p.u + '"]'); await pg.waitForFunction(() => window.Cozinha.jogo().cz.fase === 'acao');
      if (p.a === 'lavar' && p.u === 'pia' && !op.flat) {   // washing the hands in 3D: eight stages, measured at three of them
        await pg.waitForSelector('.lavar3d canvas', { timeout: 25000 });
        const stage = () => pg.evaluate(() => document.querySelector('.lavar3d').dataset.etapa);
        const next = async e => { for (let t = 0; t < 5; t++) { await click('.lv-bt'); if (await pg.waitForFunction(x => { const el = document.querySelector('.lavar3d'); return !el || el.dataset.etapa !== x || el.classList.contains('limpo'); }, e, { timeout: 8000 }).then(() => true, () => false)) return; } throw new Error('the washing stage ' + e + ' did not go on'); };
        await scan(id + '-up', 900);
        for (const e of ['subir', 'abrir', 'molhar', 'sabao']) await next(e);
        await scan(id + '-rub', 600);
        for (let t = 0; t < 6 && await stage() === 'esfregar'; t++) { await N.circulos(pg, '.lavar3d .lv-cena', 2.2); await pg.waitForTimeout(500); }
        await pg.waitForFunction(() => document.querySelector('.lavar3d').dataset.etapa === 'enxaguar', null, { timeout: 25000 });
        await scan(id + '-rinse', 400);
        for (const e of ['enxaguar', 'fechar', 'secar']) await next(e);
      } else {
        await scan(id, 900);
        switch (p.a) {
          case 'lavar': case 'mexer': await N.circulos(pg, '#palco .alvo-giro', 3.2); break;
          case 'cortar': for (let i = 0; i < 12 && await pg.evaluate(q => window.Cozinha.jogo().cz.feitos.length === q, done); i++) { await N.deslizar(pg, '#palco .tabua-alvo'); await pg.waitForTimeout(i % 4 === 3 ? 520 : 40); } break;
          case 'por': for (const i of p.ing) await click('#palco .chip-ing[data-ing="' + i + '"]'); break;
          case 'bater': { const c = await N.centro(pg, '#palco .bt-segurar'); await pg.mouse.move(c.x, c.y); await pg.mouse.down(); await pg.waitForFunction(q => window.Cozinha.jogo().cz.feitos.length > q, done); await pg.mouse.up(); break; }
          case 'ligar': case 'desligar': await click('#palco .botao-fogao'); break;
          case 'despejar': await click('#palco .origem'); break;
          case 'virar': await pg.waitForSelector('#palco .bt-virar.luz'); await click('#palco .bt-virar'); break;
          case 'assar': case 'gelar': case 'esperar': await click('#palco .bt-timer'); await scan(id + '-wait', 250); await pg.waitForSelector('#palco .bt-timer.luz:not(:disabled)'); await click('#palco .bt-timer'); break;
          case 'maos': for (let i = 0; i < 5; i++) await click('#palco .massa-mao'); break;
          case 'servir': await click('#palco .bt-servir'); break;
        }
      }
      await pg.waitForFunction(q => window.Cozinha.jogo().cz.feitos.length > q, done, { timeout: 25000 });
      if (op.only === 'kitchen' && k >= 1) break;
    }
    if (op.only !== 'kitchen') { await pg.waitForSelector('#pronto.ativa'); await scan('table', 2500); }
  } catch (e) { rows.push({ screen: 'walk', faults: ['the walk stopped after "' + (rows.length ? rows[rows.length - 1].screen : 'nothing') + '": ' + e.message.split('\n')[0]] }); }
  const errors = r.erros.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e));
  await r.ctx.close();
  return { rows, base, cook, errors };
}
// every fault with its screen, each one once
const faults = (rows, size) => { const seen = new Set(), out = []; for (const r of rows) for (const f of r.faults) { const k = r.screen.replace(/-(mid|end)$/, '') + ': ' + f.replace(/ \d+x\d+$/, '').replace(/ \d+% in sight$/, '').replace(/ \d\/5 by/, ' by'); if (!seen.has(k)) { seen.add(k); out.push(size.width + '×' + size.height + ' ' + r.screen + ': ' + f); } } return out; };

module.exports = { meter, walk, faults, ALLOWED, SKIP };
