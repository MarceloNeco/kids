// Fit of the pictures of the Peluqueria, measured on the pixels in Chromium (Playwright):
//   node --test peluqueria/teste/encaixe.test.js   (from the root of the kids repository)
// Spec sheet docs/specs/peluqueria-visual-novo.md: CA-9 (the item in the right place does not hide the face and
// every place lies on the character) and CA-10 (the closed-eyes picture is only the cut-out of the eyes).
// Spec sheet docs/specs/peluqueria-natal.md: CA-5 (no Christmas item touches the eyes; only the beard may lie on the mouth).
// The item is placed with the rule of the game: width = place.tam × item.escala × character width; height by the
// picture's own shape; the item's anchor (encaixe) lands on the place; turned by place.rot around the anchor.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const P = require('../jogo.js');
const pasta = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json' };
const json = f => JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8'));

let server, browser, page, medidas;

test.before(async () => {
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<!DOCTYPE html><title>fit</title>'); }
    const f = path.join(pasta, p);
    if (!f.startsWith(pasta) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  browser = await chromium.launch();
  page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  const pers = json('personagens/personagens.json').map(P.validarCenario), its = json('itens/itens.json').map(P.validarItem);
  const pares = [];
  for (const c of pers) for (const i of its) if (P.combina(c, i)) pares.push([c.id, i.id]);
  // everything is measured inside the page, in one go: alpha of each picture at the points that matter
  medidas = await page.evaluate(async ({ pers, its, pares }) => {
    const ler = src => new Promise((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => erro(new Error('did not load: ' + src)); im.src = src; });
    const pixels = im => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; };
    const alfa = (px, u, v) => (u < 0 || v < 0 || u >= 1 || v >= 1) ? 0 : px.d[(Math.floor(v * px.h) * px.w + Math.floor(u * px.w)) * 4 + 3];
    const P_ = {}, I_ = {}, saida = { personagens: {}, pares: [] };
    // the eye of a character = every point of its picture that changes when the closed-eyes cut-out is laid over it
    const olhoDe = (c, im, imP) => {
      const z = c.olhos, x0 = Math.floor(z.x * im.naturalWidth), y0 = Math.floor(z.y * im.naturalHeight), w = Math.round(z.l * im.naturalWidth), h = Math.round(z.a * im.naturalHeight);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
      g.drawImage(im, -x0, -y0); const a = g.getImageData(0, 0, w, h).data; g.drawImage(imP, 0, 0, w, h); const b = g.getImageData(0, 0, w, h).data, pontos = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4;
        if (Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])) > 34) pontos.push([(x0 + x + 0.5) / im.naturalWidth, (y0 + y + 0.5) / im.naturalHeight]); }
      return pontos;
    };
    for (const c of pers) { const im = await ler('personagens/' + c.arquivo), imP = await ler('personagens/' + c.pisca); P_[c.id] = { c, px: pixels(im), pisca: pixels(imP), olho: olhoDe(c, im, imP) }; }
    for (const i of its) I_[i.id] = { i, px: pixels(await ler('itens/' + i.arquivo)) };
    const olhosDe = c => { const o = c.lugares.olhos, meio = o.tam / 1.8 / 2; return [[o.x - meio, o.y], [o.x + meio, o.y]]; };   // tam of the eyes place = eye distance × 1.8
    for (const id of Object.keys(P_)) {
      const { c, px, pisca } = P_[id], z = c.olhos, olhos = olhosDe(c);
      const lugares = {}; for (const l of Object.keys(c.lugares)) lugares[l] = alfa(px, c.lugares[l].x, c.lugares[l].y);
      const borda = [0.004, 0.5, 0.996];
      saida.personagens[id] = {
        tamanho: [px.w, px.h], pisca: [pisca.w, pisca.h], lugares,
        // closed-eyes cut-out: soft edge all around, solid over each eye
        beirada: Math.max(...borda.flatMap(t => [alfa(pisca, t, 0.004), alfa(pisca, t, 0.996), alfa(pisca, 0.004, t), alfa(pisca, 0.996, t)])),
        sobreOlho: olhos.map(([x, y]) => alfa(pisca, (x - z.x) / z.l, (y - z.y) / z.a)),
        olhoNaZona: olhos.map(([x, y]) => x > z.x && x < z.x + z.l && y > z.y && y < z.y + z.a)
      };
    }
    for (const [cid, iid] of pares) {
      const { c } = P_[cid], { i, px } = I_[iid], L = c.lugares[i.lugar];
      const iw = L.tam * (i.escala || 1) * c.largura, ih = iw * px.h / px.w, r = -(L.rot || 0) * Math.PI / 180;
      const cobre = (x, y) => {   // alpha of the item over the point (x, y) of the character
        const dx = (x - L.x) * c.largura, dy = (y - L.y) * c.altura;
        const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
        return alfa(px, lx / iw + i.encaixe.x, ly / ih + i.encaixe.y);
      };
      const olhos = olhosDe(c).map(([x, y]) => cobre(x, y)), boca = cobre(c.lugares.boca.x, c.lugares.boca.y);
      const olho = P_[cid].olho, olhoTampado = olho.length ? olho.filter(([x, y]) => cobre(x, y) >= 128).length / olho.length : -1;   // share of the eye under the item
      // the mouth as a zone around its place (10 % of the character's width by 2.4 % of its height): share of it under the item
      const B = c.lugares.boca; let naBoca = 0, pontosBoca = 0;
      for (let kx = -10; kx <= 10; kx++) for (let ky = -6; ky <= 6; ky++) { pontosBoca++; if (cobre(B.x + 0.05 * kx / 10, B.y + 0.012 * ky / 6) >= 128) naBoca++; }
      saida.pares.push({ c: cid, i: iid, lugar: i.lugar, olhos, boca, olhoTampado, bocaTampada: naBoca / pontosBoca });
    }
    return saida;
  }, { pers, its, pares });
});
test.after(async () => { if (browser) await browser.close(); if (server) server.close(); });

const SOLIDO = 128;

test('CA-9: no lugar certo o item não tampa os olhos e a boca ao mesmo tempo', () => {
  assert.ok(medidas.pares.length > 250, 'poucos pares: ' + medidas.pares.length);
  const ruins = medidas.pares.filter(p => p.olhos.some(a => a >= SOLIDO) && p.boca >= SOLIDO).map(p => p.i + ' em ' + p.c);
  assert.deepEqual(ruins, []);
});

test('CA-9: só o que vai nos olhos (óculos) fica em cima dos olhos', () => {
  const ruins = medidas.pares.filter(p => p.lugar !== 'olhos' && p.olhos.some(a => a >= SOLIDO)).map(p => p.i + ' em ' + p.c);
  assert.deepEqual(ruins, []);
});

test('CA-9: só o que vai na boca ou no queixo fica em cima da boca', () => {
  const ruins = medidas.pares.filter(p => !['boca', 'queixo', 'bigode'].includes(p.lugar) && p.boca >= SOLIDO).map(p => p.i + ' em ' + p.c);
  assert.deepEqual(ruins, []);
});

test('CA-9: todo lugar cai em cima do personagem, não no vazio', () => {
  const ruins = [];
  for (const [id, m] of Object.entries(medidas.personagens)) for (const [l, a] of Object.entries(m.lugares)) if (a < SOLIDO) ruins.push(id + ': ' + l);
  assert.deepEqual(ruins, []);
});

// Christmas pack (docs/specs/peluqueria-natal.md, RN-3 and CA-5): stricter than the two eye points above. The eye is every
// point that changes in the blink; a stray point on its soft edge is not seen, so the limit is 1 % of them.
const OLHO_LIVRE = 0.01;
test('Natal CA-5: nenhum item de Natal encosta nos olhos (no máximo 1 % dos pontos que mudam na piscada fica debaixo dele)', () => {
  const natal = medidas.pares.filter(p => /-(natal|rena|noel)$/.test(p.i));
  const conta = id => natal.filter(p => p.i === id).length;
  assert.deepEqual(['gorro-natal', 'chifres-rena', 'nariz-rena', 'barba-noel', 'real-gorro-natal', 'real-chifres-rena', 'real-nariz-rena', 'real-barba-noel'].map(conta), [14, 14, 14, 11, 8, 8, 8, 8]);
  assert.ok(natal.every(p => p.olhoTampado >= 0), 'personagem sem olho medido');
  const ruins = natal.filter(p => p.olhoTampado > OLHO_LIVRE).map(p => p.i + ' em ' + p.c + ': ' + (p.olhoTampado * 100).toFixed(1) + ' % do olho');
  assert.deepEqual(ruins, []);
});

// Found by the independent review of the Christmas pack: one point at the centre of the mouth does not see an item that lies
// on the top of the mouth (the reindeer nose on the cats). For the Christmas items the mouth is the zone measured above.
const BOCA_LIVRE = 0.01;
test('Natal CA-5: só a barba de Natal fica em cima da boca (dos outros itens de Natal, no máximo 1 % da zona da boca fica debaixo)', () => {
  const natal = medidas.pares.filter(p => /-(natal|rena|noel)$/.test(p.i) && p.lugar !== 'bigode');
  assert.equal(natal.length, 14 * 3 + 8 * 3);
  const ruins = natal.filter(p => p.bocaTampada > BOCA_LIVRE).map(p => p.i + ' em ' + p.c + ': ' + (p.bocaTampada * 100).toFixed(1) + ' % da boca');
  assert.deepEqual(ruins, []);
});

// Peluqueria #28: the same zone for every item, not only the Christmas ones (the clown nose lay on the top of the mouth of five animals).
test('CA-9: só o que vai na boca, no bigode ou no queixo fica em cima da boca, medida como zona (dos outros itens, no máximo 1 % dela fica debaixo)', () => {
  const ruins = medidas.pares.filter(p => !['boca', 'queixo', 'bigode'].includes(p.lugar) && p.bocaTampada > BOCA_LIVRE).map(p => p.i + ' em ' + p.c + ': ' + (p.bocaTampada * 100).toFixed(1) + ' % da boca');
  assert.deepEqual(ruins, []);
});

// Review of 0.8.1: no test saw a nose item pushed away from the nose (the nose pictures are cut tight, so their middle is the ball's middle).
test('CA-9: o que vai no nariz fica em cima do nariz (o ponto de encaixe está a no máximo 15 % do meio da imagem do item)', () => {
  const nariz = json('itens/itens.json').filter(i => i.lugar === 'nariz');
  assert.ok(nariz.length >= 3, 'itens de nariz: ' + nariz.length);
  const ruins = nariz.filter(i => Math.abs(i.encaixe.x - 0.5) > 0.15 || Math.abs(i.encaixe.y - 0.5) > 0.15).map(i => i.id + ' ' + JSON.stringify(i.encaixe));
  assert.deepEqual(ruins, []);
});

test('CA-10: a imagem de olhos fechados é só o recorte dos olhos', () => {
  for (const c of json('personagens/personagens.json')) {
    const m = medidas.personagens[c.id], z = c.olhos;
    assert.deepEqual(m.tamanho, [c.largura, c.altura], c.id + ': tamanho da imagem');
    assert.ok(Math.abs(m.pisca[0] - z.l * c.largura) <= 2 && Math.abs(m.pisca[1] - z.a * c.altura) <= 2, c.id + ': recorte ' + m.pisca + ' fora da região ' + JSON.stringify(z));
    assert.ok(z.x >= 0 && z.y >= 0 && z.x + z.l <= 1 && z.y + z.a <= 1, c.id + ': região fora da imagem');
    assert.ok(z.l <= 0.75 && z.a <= 0.30, c.id + ': região grande demais');
    assert.ok(m.olhoNaZona.every(Boolean), c.id + ': a região não cobre os dois olhos');
    assert.ok(m.beirada <= 40, c.id + ': recorte com beirada dura (alfa ' + m.beirada + ')');
    assert.ok(m.sobreOlho.every(a => a >= SOLIDO), c.id + ': recorte não cobre o olho (alfa ' + m.sobreOlho + ')');
  }
});
