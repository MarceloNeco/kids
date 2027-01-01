// Meu Pequeno Amiguinho, both games: the balloon never covers the buddy (owner, 01/Jan/2027: "aquele texto ele tampa os bichinhos").
// Spec: docs/specs/amiguinho-balao-e-tamanho.md (CA-1 to CA-6). From the root: node --test meu-amiguinho-3d/teste/balloon.test.js
// How it is measured: the place of the balloon is photographed with the buddy and without it (the balloon itself made
// transparent); any point that differs is a point of the buddy under the balloon. The machine, the meter and the heart
// button are hidden for both pictures: they move by themselves.
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser, lab; before(async () => { srv = await start(); browser = await chromium.launch(); lab = await browser.newPage(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const GAMES = ['meu-amiguinho-3d', 'meu-amiguinho'], wait = ms => new Promise(r => setTimeout(r, ms));
const SCREENS = [[320, 480], [360, 640], [384, 730], [412, 915], [740, 360], [1024, 600], [800, 1280]];
async function open(game, [width, height], lang = 'pt', motion = 'reduce') {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: motion, locale: 'pt-BR' }); await c.addInitScript(l => { try { localStorage.setItem('bolinho:idioma', l); } catch (e) {} }, lang);
  const p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.name = game + ' ' + width + 'x' + height + ' ' + lang;
  await p.goto(srv.url.replace('meu-amiguinho-3d', game) + '?teste'); await p.waitForFunction(() => window.AmiguinhoDebug);
  await p.addStyleTag({ content: 'body.m-clear .fala { opacity: 0 !important; } body.m-bare .pelucia { visibility: hidden !important; } .tela-inteira-bt, .floco, .pap { display: none !important; } body.m-clear .maquina, body.m-clear .medidor, body.m-clear .bt-coracao { visibility: hidden !important; }' });
  return p;
}
const settle = p => p.evaluate(() => new Promise(ok => { const go = () => requestAnimationFrame(() => requestAnimationFrame(ok)); window.AmiguinhoArte.settled ? Promise.resolve(AmiguinhoArte.settled()).then(go) : go(); }));
const step = async (p, id) => { for (let i = 0; i < 7 && await p.evaluate(() => document.getElementById('oficina').getAttribute('data-etapa')) !== id; i++) { await p.click('#btProximo'); await wait(120); } await settle(p); };
// how many points of two pictures differ
const differ = (a, b) => lab.evaluate(async ([a, b]) => { const px = async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }; const A = await px(a), B = await px(b); let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) n++; return n; }, [a.toString('base64'), b.toString('base64')]);
// the balloon on the screen: its box, its lines, and how many points of the buddy are under it (null = no balloon)
async function balloon(p, sel = '#fala') {
  await settle(p);
  const b = await p.evaluate(sel => { const e = document.querySelector(sel); if (e.hidden || !e.offsetWidth) return null; const r = e.getBoundingClientRect(), s = e.parentNode.getBoundingClientRect(), cs = getComputedStyle(e);
    return { x: r.left, y: r.top, w: r.width, h: r.height, stage: s.width, inside: r.left >= s.left - 0.5 && r.right <= s.right + 0.5 && r.top >= s.top - 0.5 && r.bottom <= s.bottom + 0.5, lines: Math.round((r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight)), text: e.textContent }; }, sel);
  if (!b) return null;
  const clip = { x: Math.floor(b.x), y: Math.floor(b.y), width: Math.ceil(b.w) + 1, height: Math.ceil(b.h) + 1 };
  await p.evaluate(() => document.body.classList.add('m-clear')); const withBuddy = await p.screenshot({ clip }); await p.evaluate(() => document.body.classList.add('m-bare')); const without = await p.screenshot({ clip }); await p.evaluate(() => document.body.classList.remove('m-clear', 'm-bare'));
  b.under = await differ(withBuddy, without); return b;
}
// the box of the drawing of the buddy on the screen
const drawing = (p, sel = '#pelucia') => p.evaluate(sel => { const r = document.querySelector(sel + ' svg').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10).join(' '); }, sel);
function fine(bad, p, what, b, most) {
  if (!b) return bad.push(p.name + ' ' + what + ': no balloon on the screen');
  if (b.under) bad.push(p.name + ' ' + what + ': ' + b.under + ' points of the buddy under the balloon');
  if (!b.inside) bad.push(p.name + ' ' + what + ': the balloon leaves the stage');
  if (most && b.lines > most) bad.push(p.name + ' ' + what + ': ' + b.lines + ' lines (' + Math.round(b.w) + ' wide in a stage of ' + Math.round(b.stage) + ')');
}
const hold = async (p, sel, ms) => { const r = await p.locator(sel).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(ms); await p.mouse.up(); };

for (const game of GAMES) {
  test(game + ' · CA-1 step 1: no point of the buddy under the balloon, on 7 screens and in 3 languages', { timeout: 600000 }, async () => {
    const bad = [];
    for (const screen of SCREENS) for (const lang of ['pt', 'en', 'es']) {
      const p = await open(game, screen, lang); await p.click('#btCriar');
      for (const base of ['elefante', 'urso', 'coelha', 'girafa']) { await p.click('[data-base="' + base + '"]'); fine(bad, p, base, await balloon(p), screen[0] >= 360 ? 3 : 0); }   // elefante: wide ears; urso: the longest words; coelha and girafa: tall
      assert.deepEqual(p.errors, [], p.name); await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-2 the stuffing machine: the wish, "just right" and "chubby"', { timeout: 300000 }, async () => {
    const bad = [];
    for (const screen of [[320, 480], [384, 730], [740, 360], [1024, 600]]) for (const lang of ['pt', 'es']) {
      const p = await open(game, screen, lang); await p.click('#btCriar'); await p.click('[data-base="preguica"]'); await step(p, 'fofura');
      await hold(p, '#btDesejo', 1100); fine(bad, p, 'wish', await balloon(p));
      await hold(p, '#btEncher', 2100); fine(bad, p, 'just right', await balloon(p));
      await hold(p, '#btEncher', 1500); fine(bad, p, 'chubby', await balloon(p));
      assert.deepEqual(p.errors, [], p.name); await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-3 the voice step: every ready phrase and a written one of 60 letters, with a child name of 20', { timeout: 300000 }, async () => {
    const bad = [];
    for (const screen of SCREENS.slice(0, 6)) for (const lang of ['pt', 'es']) {
      const p = await open(game, screen, lang); await p.click('#btCriar'); await p.click('[data-base="elefante"]'); await p.evaluate(() => { AmiguinhoDebug.amigo().crianca = 'Maria Eduarda Silvas'; }); await step(p, 'voz');
      const n = await p.locator('#painel [data-pronta]').count(); assert.ok(n >= 6, 'ready phrases: ' + n);
      for (let i = 0; i < n; i++) { await p.locator('#painel [data-pronta]').nth(i).evaluate(e => e.click()); fine(bad, p, 'phrase ' + i, await balloon(p)); }
      // (on the smallest phone the list scrolls under the stage: the click goes straight to the button)
      await p.fill('#txtFrase', 'Eu gosto muito de brincar com voce todo dia depois da escola'); await p.$eval('#painel [data-ouvir]', e => e.click()); const b = await balloon(p); fine(bad, p, 'written', b); assert.match(b ? b.text : '', /depois da escola/);
      assert.deepEqual(p.errors, [], p.name); await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-4 the finished buddy: the heart says the phrase, and the buddy does not change size with its first balloon', { timeout: 300000 }, async () => {
    const bad = [];
    for (const screen of SCREENS.slice(0, 6)) {
      const p = await open(game, screen); await p.click('#btCriar'); await p.click('[data-base="elefante"]'); await p.evaluate(() => { const a = AmiguinhoDebug.amigo(); a.crianca = 'Maria Eduarda Silvas'; a.frases = [{ pronta: 'amigo' }]; });
      await p.click('#btPronto'); await p.waitForFunction(() => AmiguinhoDebug.estado().tela === 'amigo', null, { timeout: 20000 }); await wait(600);
      const was = await drawing(p, '#peluciaAmigo'); await p.click('#btCoracao'); fine(bad, p, 'heart', await balloon(p, '#falaAmigo'));
      const now = await drawing(p, '#peluciaAmigo'); if (now !== was) bad.push(p.name + ': the buddy was ' + was + ' and with its first balloon is ' + now);   // (the place for its phrase is kept from the start)
      assert.deepEqual(p.errors, [], p.name); await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-1 turning the phone with the balloon on the screen, in step 1 and in the voice step', { timeout: 300000 }, async () => {
    const bad = [];
    for (const id of ['bicho', 'voz']) {
      const p = await open(game, [384, 730]); await p.click('#btCriar'); await p.click('[data-base="elefante"]'); if (id === 'voz') await step(p, 'voz');
      const say = async () => { if (id === 'voz') await p.locator('#painel [data-pronta]').first().evaluate(e => e.click()); else await p.locator('[data-base="elefante"]').evaluate(e => e.click()); };
      for (const [width, height] of [[730, 384], [384, 730], [1024, 600], [360, 640]]) {
        await say(); await p.setViewportSize({ width, height }); await wait(300); p.name = game + ' ' + id + ' turned to ' + width + 'x' + height;
        const b = await balloon(p); if (b) fine(bad, p, 'still up', b); await say(); fine(bad, p, 'said again', await balloon(p));
      }
      assert.deepEqual(p.errors, [], p.name); await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-1 with the animations on: the buddy that breathes, answers a tap and hops does not go under the balloon', { timeout: 300000 }, async () => {
    const bad = [];
    for (const screen of [[384, 730], [1024, 600]]) {
      const p = await open(game, screen, 'pt', 'no-preference'); await p.click('#btCriar'); await p.click('[data-base="elefante"]');
      for (let i = 0; i < 4; i++) { fine(bad, p, 'at rest ' + i, await balloon(p)); await wait(250); }
      for (let i = 0; i < 3; i++) { await p.locator('[data-base="elefante"]').evaluate(e => e.click()); await p.evaluate(() => AmiguinhoDebug.vivo().tocar()); await wait(200); fine(bad, p, 'tapped ' + i, await balloon(p)); await wait(500); }
      await step(p, 'fofura'); await hold(p, '#btEncher', 2100); for (let i = 0; i < 3; i++) { fine(bad, p, 'hop ' + i, await balloon(p)); await wait(120); }
      assert.deepEqual(p.errors, [], p.name); await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-15 on a wide stage the buddy stays in the middle, with the balloon and without it', { timeout: 300000 }, async () => {
    const bad = [], off = (p, st, pe) => p.evaluate(([st, pe]) => { const s = document.getElementById(st).getBoundingClientRect(), r = document.querySelector('#' + pe + ' svg').getBoundingClientRect(); return Math.round((r.left + r.width / 2 - s.left - s.width / 2) * 10) / 10; }, [st, pe]);
    for (const screen of [[740, 360], [1280, 800], [1366, 768], [1024, 600]]) {
      const p = await open(game, screen); await p.click('#btCriar'); await p.click('[data-base="elefante"]'); await settle(p);
      let d = await off(p, 'palco', 'pelucia'); if (Math.abs(d) > 2) bad.push(p.name + ' step 1: ' + d + ' from the middle');
      await p.evaluate(() => { AmiguinhoDebug.amigo().frases = [{ pronta: 'amigo' }]; }); await p.click('#btPronto'); await p.waitForFunction(() => AmiguinhoDebug.estado().tela === 'amigo', null, { timeout: 20000 }); await wait(600);
      d = await off(p, 'palcoAmigo', 'peluciaAmigo'); if (Math.abs(d) > 2) bad.push(p.name + ' finished: ' + d + ' from the middle');
      await p.click('#btCoracao'); await settle(p); d = await off(p, 'palcoAmigo', 'peluciaAmigo'); if (Math.abs(d) > 2) bad.push(p.name + ' finished, balloon up: ' + d + ' from the middle'); fine(bad, p, 'heart', await balloon(p, '#falaAmigo'));
      await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-5 the buddy does not move or change size when the balloon goes, or when another buddy is picked', { timeout: 300000 }, async () => {
    const bad = [];
    for (const screen of [[320, 480], [360, 640], [384, 730], [412, 915], [1024, 600]]) {
      const p = await open(game, screen); await p.click('#btCriar'); await p.click('[data-base="elefante"]'); await settle(p);
      assert.ok(await balloon(p), 'the balloon is there'); const shown = await drawing(p);
      await p.click('#fala'); await settle(p); assert.equal(await p.evaluate(() => document.getElementById('fala').hidden), true); const gone = await drawing(p);
      // (another buddy: what the stage keeps free around the drawing is compared, and only while the stage has the same size: the list below may change its height; only upright, where the place is a band under the feet)
      const place = () => p.evaluate(() => { const r = document.getElementById('pelucia').getBoundingClientRect(), s = document.getElementById('palco').getBoundingClientRect(); return [[r.left - s.left, r.top - s.top, s.right - r.right, s.bottom - r.bottom].map(v => Math.round(v * 10) / 10).join(' '), Math.round(s.width) + 'x' + Math.round(s.height)]; }), mine = await place();
      await p.click('[data-base="panda"]'); await settle(p); const other = await place();
      if (gone !== shown) bad.push(p.name + ': with the balloon ' + shown + ', without it ' + gone); if (screen[0] < screen[1] && other[1] === mine[1] && other[0] !== mine[0]) bad.push(p.name + ': elephant ' + mine + ', panda ' + other);
      await p.context().close();
    }
    assert.deepEqual(bad, []);
  });
  test(game + ' · CA-6 the balloon closes on a tap and goes away by itself in 5 seconds', { timeout: 60000 }, async () => {
    const p = await open(game, [384, 730]); await p.click('#btCriar'); await p.click('[data-base="urso"]'); const gone = () => p.evaluate(() => document.getElementById('fala').hidden);
    assert.equal(await gone(), false); await p.click('#fala'); assert.equal(await gone(), true);
    await p.click('[data-base="panda"]'); assert.equal(await gone(), false); await wait(4000); assert.equal(await gone(), false, 'still there after 4 s'); await wait(1600); assert.equal(await gone(), true, 'gone after 5 s');
    await p.context().close();
  });
}
