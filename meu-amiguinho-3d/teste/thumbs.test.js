// Meu Pequeno Amiguinho, both games: the little picture of an accessory never cuts the buddy's head (owner, 01/Jan/2027:
// "a bolsas e mochilas tá cortando a cabeça"). Spec: docs/specs/amiguinho-figurinhas.md (CA-1 to CA-4).
// From the root: node --test meu-amiguinho-3d/teste/thumbs.test.js
// How it is measured, on the page itself: the frame of each little picture (its viewBox), the box of the head of the buddy
// drawn in it (the biggest group data-enche="cabeca": ears and hat included; a cub in the lap has a head too, a smaller one)
// and the face, found in two ways that do not depend on each other: the eyes as drawn (.ma-olho, the screen of the robot
// .ma-tela) and the oval of the head that the drawing gives, from FACE above its middle down to the chin (DOWN), lifted
// with the buddy. A face in the frame asks for the whole head in it.
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser; before(async () => { srv = await start(); browser = await chromium.launch(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const GAMES = ['meu-amiguinho-3d', 'meu-amiguinho'], wait = ms => new Promise(r => setTimeout(r, ms));
const BUDDIES = require('../../meu-amiguinho/dados.js').BASES.map(b => b.id);   // every buddy of the game, as it comes (standing or on four legs)
async function open(game, base, [width, height] = [384, 730], change) {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', locale: 'pt-BR' }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.name = game + ' ' + base;
  await p.goto(srv.url.replace('meu-amiguinho-3d', game) + '?teste'); await p.waitForFunction(() => window.AmiguinhoDebug); await p.click('#btCriar'); await p.click('[data-base="' + base + '"]');
  if (change) await p.evaluate(c => Object.assign(AmiguinhoDebug.amigo(), c), change);
  for (let i = 0; i < 7 && await p.evaluate(() => document.getElementById('oficina').getAttribute('data-etapa')) !== 'acess'; i++) { await p.click('#btProximo'); await wait(120); }
  return p;
}
// every little picture of the open tab: its frame, the head drawn in it and the face, in the units of the drawing
const measure = p => p.evaluate(() => { const A = window.AmiguinhoArte, D = window.AmiguinhoDados, a = AmiguinhoDebug.amigo(), FACE = 0.55, DOWN = 0.75;
  return [...document.querySelectorAll('#painel [data-acess]')].map(bt => { const id = bt.dataset.acess, s = bt.querySelector('svg'); if (!s) return { id, empty: 1 };
    const v = s.viewBox.baseVal, m = s.getScreenCTM(), box = e => { const q = e.getBoundingClientRect(); return [(q.left - m.e) / m.a, (q.top - m.f) / m.d, (q.right - m.e) / m.a, (q.bottom - m.f) / m.d].map(n => Math.round(n * 10) / 10); }, size = e => { const q = e.getBoundingClientRect(); return q.width * q.height; };
    const hd = [...s.querySelectorAll('[data-enche="cabeca"]')].sort((x, y) => size(y) - size(x))[0], out = { id, frame: [v.x, v.y, v.x + v.width, v.y + v.height].map(n => Math.round(n * 10) / 10) }; if (!hd) { out.alone = 1; return out; }
    out.head = box(hd); const eyes = [...hd.querySelectorAll('.ma-olho, .ma-tela')].map(box).filter(b => b[2] > b[0]); if (eyes.length) out.eyes = [Math.min(...eyes.map(b => b[0])), Math.min(...eyes.map(b => b[1])), Math.max(...eyes.map(b => b[2])), Math.max(...eyes.map(b => b[3]))];
    const it = D.acess[id], b = Object.assign({}, a, { acess: {} }); b.acess[it.caixa] = id; if (b.corpo === 'q' && it.so === 'pe') b.corpo = 'pe';
    const c = A.geo(b.base, b.corpo, null, b).cab, up = A.levantar(b); out.face = [c.x - c.rx * FACE, c.y - up - c.ry * FACE, c.x + c.rx * FACE, c.y - up + c.ry * DOWN].map(n => Math.round(n * 10) / 10);
    return out; }); });
const over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2;   // two boxes that share more than a hair
const shown = m => over(m.frame, m.face) || (m.eyes && over(m.frame, m.eyes));   // the face is in the picture: by the oval of the head or by the eyes as drawn
const holds = (a, b) => a[0] <= b[0] + 1 && a[1] <= b[1] + 1 && a[2] >= b[2] - 1 && a[3] >= b[3] - 1;   // a holds b
// The frames of the sloth's shoes and bracelets in the game as it was before this change (01/Jan/2027): they must stay
const WAS = {
  'meu-amiguinho-3d': {"tenis": "40 221.4 260 441.4", "tenis-brilho": "41 214.6 259 432.6", "tenis-strass": "40 221.4 260 441.4", "botinhas": "40 213 260 433", "coturno": "40 213 260 433", "sandalia": "38.5 216.9 261.5 439.9", "chinelo": "41 235.8 259 453.8", "galocha": "40 213 260 433", "bota-neve": "32.2 203 266.7 437.5", "sapatilha-bale": "40.6 212.4 259.1 430.9", "pantufa": "41.1 211.2 258.1 428.2", "tenis-luz": "40 221.4 260 441.4", "sapato-boneca": "41 218.6 259 436.6", "sapato-cadarco": "41 222.5 259 440.5", "babuche": "41.5 223 258.5 440", "bota-cadarco": "40 213 260 433", "bota-elfo": "40.5 213.5 259.5 432.5", "patins-linha": "41.5 198.9 258.5 415.9", "sapatinho": "41 229 259 447", "sapatilhas": "41.5 234.3 258.5 451.3", "patins": "41 200 259 418", "pulseira-arco-iris": "26 211 136 321", "pulseira-perolas": "26 211 136 321", "pulseira-pingentes": "26.2 211.6 136.2 321.6", "bracelete": "26 211.2 136 321.2", "relogio": "26.1 211 136.1 321", "pulseira-amizade": "26 211 136 321", "elastico-pulso": "26 211.2 136 321.2", "pulseira-strass": "26 211 136 321", "pulseira-bolinhas": "26 211 136 321"},
  'meu-amiguinho': {"tenis": "62.6 244.6 237.4 419.4", "tenis-brilho": "62.6 235.6 237.4 410.4", "tenis-strass": "62.6 244.6 237.4 419.4", "botinhas": "63.9 234.4 236.1 406.6", "coturno": "63.9 234.9 236.1 407.1", "sandalia": "62.6 243.1 237.4 417.9", "chinelo": "62.6 245.3 237.4 420.1", "galocha": "62.6 231.1 237.4 405.9", "bota-neve": "62.6 234.4 237.4 409.2", "sapatilha-bale": "63.9 229.9 236.1 402.1", "pantufa": "62.6 239.3 237.4 414.1", "tenis-luz": "62.6 243.1 237.4 417.9", "sapato-boneca": "63.9 242.1 236.1 414.3", "sapato-cadarco": "62.6 245.1 237.4 419.9", "babuche": "62.6 243.6 237.4 418.4", "bota-cadarco": "62.6 233.6 237.4 408.4", "bota-elfo": "62.6 229.6 237.4 404.4", "patins-linha": "63.9 238.2 236.1 410.4", "sapatinho": "63.9 243.3 236.1 415.5", "sapatilhas": "63.9 244.4 236.1 416.6", "patins": "60.7 234.5 243.3 417.1", "pulseira-arco-iris": "15 238 125 348", "pulseira-perolas": "15 238 125 348", "pulseira-pingentes": "15 244.4 125 354.4", "bracelete": "15 239.6 125 349.6", "relogio": "15 241 125 351", "pulseira-amizade": "16 240 126 350", "elastico-pulso": "15 237.9 125 347.9", "pulseira-strass": "14.5 230.9 124.5 340.9", "pulseira-bolinhas": "14.5 230.9 124.5 340.9"}
};
async function tabs(p, each) { const l = await p.$$eval('#painel [data-caixa]', l => l.map(e => e.dataset.caixa));
  for (const t of l) { await p.$eval('#painel [data-caixa="' + t + '"]', e => e.click()); await wait(60); for (const m of await measure(p)) await each(t, m); } return l; }

for (const game of GAMES) {
  test(game + ' · CA-1 a little picture that shows the face shows the whole head, in every tab, for every buddy of the game', { timeout: 1800000 }, async () => {
    const bad = []; let buddy = 0, alone = 0, faces = 0, eyed = 0;
    for (const base of BUDDIES) { const p = await open(game, base);
      const l = await tabs(p, (t, m) => { assert.ok(!m.empty, p.name + ' ' + t + '/' + m.id + ': no picture'); if (m.alone) { alone++; return; } buddy++; if (m.eyes) eyed++;
        if (!shown(m)) return; faces++; if (!holds(m.frame, m.head)) bad.push(p.name + ' ' + t + '/' + m.id + ': frame ' + m.frame + ' cuts the head ' + m.head); });
      assert.ok(l.length >= 10, p.name + ': tabs ' + l.length); assert.deepEqual(p.errors, [], p.name); await p.context().close(); }
    assert.ok(eyed > buddy * 0.9 && buddy > 1500 && faces > 500, 'pictures with the buddy: ' + buddy + ', with eyes found: ' + eyed + ', with the face: ' + faces + ', of the piece alone: ' + alone);
    assert.deepEqual(bad.slice(0, 12), [], bad.length + ' little pictures cut the head');
  });

  // CA-2: the head box the test measures is the painted head: nothing of the buddy is painted above it
  test(game + ' · CA-2 the head the test measures is the painted one: the top row of a picture with the whole head is empty', { timeout: 300000 }, async () => {
    const bad = []; let seen = 0;
    for (const base of ['preguica', 'coelha', 'elefante']) { const p = await open(game, base); await p.$eval('#painel [data-caixa="pescoco"]', e => e.click()); await wait(200);
      await p.addStyleTag({ content: '#painel [data-acess], #painel [data-acess] svg { background: #fff !important; box-shadow: none !important; border-color: #fff !important; }' });
      await p.evaluate(() => window.AmiguinhoArte.settled && AmiguinhoArte.settled()); await wait(400);
      const ms = await measure(p);
      for (const m of ms.filter(m => m.head && shown(m)).slice(0, 4)) { const bt = p.locator('#painel [data-acess="' + m.id + '"] svg'); await bt.scrollIntoViewIfNeeded(); const png = await bt.screenshot();
        const n = await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = 4; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const px = x.getImageData(0, 1, c.width, 1).data; let k = 0; for (let j = 0; j < px.length; j += 4) if (Math.min(px[j], px[j + 1], px[j + 2]) < 225) k++; return k; }, png.toString('base64'));
        seen++; if (n > 0) bad.push(p.name + ' ' + m.id + ': ' + n + ' painted points on the top row'); }
      await p.context().close(); }
    assert.ok(seen >= 6, 'pictures looked at: ' + seen); assert.deepEqual(bad, []);
  });

  test(game + ' · CA-3 a picture without the face is as it was: shoes show the feet, bracelets the paw (frames written down before the change)', { timeout: 300000 }, async () => {
    const p = await open(game, 'preguica'), now = {}; await tabs(p, (t, m) => { if (t === 'pes' || t === 'pulso') now[m.id] = m.alone ? 'alone' : m.frame.join(' '); });
    const was = WAS[game]; assert.ok(Object.keys(was).length >= 20, 'written down: ' + Object.keys(was).length);
    for (const id in was) assert.equal(now[id], was[id], p.name + ' ' + id);
    await p.context().close();
  });

  // CA-6: the other body of the buddies that have two (standing and on four legs), and a cub in the lap (its head is not the buddy's)
  test(game + ' · CA-6 the same on the other body of a buddy (four legs or standing) and with a cub in the lap', { timeout: 900000 }, async () => {
    const D = require('../../meu-amiguinho/dados.js'), bad = []; let seen = 0;
    for (const b of D.BASES.filter(b => b.corpos.length > 1).slice(0, 8)) { const p = await open(game, b.id, undefined, { corpo: b.corpos[1] });
      await tabs(p, (t, m) => { if (m.alone || !shown(m)) return; seen++; if (!holds(m.frame, m.head)) bad.push(p.name + ' ' + b.corpos[1] + ' ' + t + '/' + m.id + ': frame ' + m.frame + ' cuts the head ' + m.head); });
      assert.deepEqual(p.errors, [], p.name); await p.context().close(); }
    assert.ok(seen > 200, 'pictures with the face: ' + seen); assert.deepEqual(bad.slice(0, 12), [], bad.length + ' little pictures cut the head');
  });

  // CA-7: the little picture shows the buddy as made (filling 70), whatever the filling of the moment: it is kept and shown again later
  test(game + ' · CA-7 an almost empty buddy and a very full one have the same little pictures as a buddy as made, none with the head cut', { timeout: 600000 }, async () => {
    const frames = {}, bad = [];
    for (const f of [70, 10, 120]) { const p = await open(game, 'preguica', undefined, f === 70 ? null : { fofura: f }); frames[f] = {};
      await tabs(p, (t, m) => { if (t === 'laco') return; frames[f][m.id] = m.alone ? 'alone' : m.frame.join(' '); if (!m.alone && shown(m) && !holds(m.frame, m.head)) bad.push(p.name + ' filling ' + f + ' ' + t + '/' + m.id + ': frame ' + m.frame + ' cuts the head ' + m.head); });
      await p.context().close(); }
    assert.ok(Object.keys(frames[70]).length > 100); assert.deepEqual(bad.slice(0, 12), [], bad.length + ' little pictures cut the head');
    for (const f of [10, 120]) for (const id in frames[70]) assert.equal(frames[f][id], frames[70][id], game + ' filling ' + f + ' ' + id);
  });

  test(game + ' · CA-4 the pictures of the piece alone stay: backpacks are shown alone or with the whole head', { timeout: 300000 }, async () => {
    const p = await open(game, 'urso'); let alone = 0; await tabs(p, (t, m) => { if (m.alone) alone++; }); assert.ok(alone >= 5, 'pictures of the piece alone: ' + alone); await p.context().close();
  });
}
