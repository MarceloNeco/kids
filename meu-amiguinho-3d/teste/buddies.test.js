// Meu Pequeno Amiguinho 3D: every buddy with every piece, looked at pixel by pixel (character built from parts = mandatory alignment test, owner 22/Nov/2026).
// Spec: docs/specs/amiguinho-3d.md (CA-1, CA-2, CA-3). From the root: node --test meu-amiguinho-3d/teste/buddies.test.js
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser, page; const errors = [];
before(async () => { srv = await start(); browser = await chromium.launch(); page = await browser.newPage({ viewport: { width: 400, height: 800 } }); page.on('pageerror', e => errors.push(e.message)); await page.goto(srv.url + '?teste'); await page.waitForFunction(() => window.AmiguinhoDebug); await page.evaluate(tools); });
after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
function tools() {
  const W = 300, H = 396, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true }), pics = {}, packs = {};
  const of = n => /^(body|head|marks|extra|eye|stitch)\//.test(n) ? 'plush' : /^wear\//.test(n) ? 'wear' : 'extras';
  const load = key => { const k = key.split('~'), id = k[0] + (k[1] === 'c' ? '~c' : '~s'); return pics[id] || (pics[id] = (packs[of(k[0])] = packs[of(k[0])] || fetch('pack-' + of(k[0]) + '.bin').then(r => r.arrayBuffer())).then(b => { const at = BuddyLayers.layers[k[0]][k[1] === 'c' ? 'c' : 's']; return createImageBitmap(new Blob([new Uint8Array(b, at[0], at[1])], { type: 'image/webp' })); })); };
  // draws the pictures of a buddy (without the paint: the shape is the same) and returns the opaque pixels; only: pictures to draw
  window.pixels = async (a, only, op) => {
    const doc = new DOMParser().parseFromString(AmiguinhoArte.svg(a, Object.assign({ id: 't' }, op)), 'image/svg+xml'), im = [...doc.querySelectorAll('image')].filter(e => !only || only.test(e.getAttribute('data-k'))), b = await Promise.all(im.map(e => load(e.getAttribute('data-k'))));
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    im.forEach((e, i) => { let m = new DOMMatrix(); const up = []; for (let g = e.parentNode; g && g.getAttribute; g = g.parentNode) if (g.getAttribute('transform')) up.unshift(g.getAttribute('transform')); for (const t of up) for (const q of t.matchAll(/(\w+)\(([^)]*)\)/g)) { const v = q[2].split(/[ ,]+/).map(Number); m = q[1] === 'scale' ? m.scale(v[0], v[1] === undefined ? v[0] : v[1]) : m.translate(v[0], v[1] || 0); } x.setTransform(m.a, m.b, m.c, m.d, m.e, m.f + 24); const n = k => +e.getAttribute(k); x.drawImage(b[i], n('x'), n('y'), n('width'), n('height')); });
    return x.getImageData(0, 0, W, H).data;
  };
  window.look = async (a, op) => {                        // what is wrong with this drawing (empty = fine) and its box
    const d = await pixels(a, null, op), on = new Uint8Array(W * H), seen = new Uint8Array(W * H), bad = []; let total = 0; for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 40) { on[i] = 1; total++; }
    let best = 0, box = null, pieces = 0; const st = []; for (let i = 0; i < W * H; i++) if (on[i] && !seen[i]) { let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st.push(i); seen[i] = 1; while (st.length) { const p = st.pop(), a = p % W, b = p / W | 0; n++; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; for (const [q, w] of [[p - 1, a > 0], [p + 1, a < W - 1], [p - W, b > 0], [p + W, b < H - 1]]) if (w && on[q] && !seen[q]) { seen[q] = 1; st.push(q); } } if (n > 12) pieces++; if (n > best) { best = n; box = [x0, y0 - 24, x1, y1 - 24]; } }
    if (pieces > 1) bad.push('loose piece (' + pieces + ')'); if (box[0] < 1 || box[2] > W - 2 || box[1] < -23 || box[3] > 370) bad.push('cut at the border ' + box); if (box[3] < 350 || box[3] > 368) bad.push('not on the floor: ' + box[3]);
    return { bad, box, total };
  };
  window.width = async (a, only, op) => { const d = await pixels(a, only, op); let x0 = W, x1 = -1, y0 = H, y1 = -1, sx = 0, n = 0; for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 100) { const a = i % W, b = i / W | 0; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; sx += a; n++; } return { w: x1 - x0 + 1, h: y1 - y0 + 1, cx: sx / n, y0, y1 }; };
}
test('CA-1 every animal × every outfit, bottom and accessory: one piece, on the floor, whole, on the axis', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const D = AmiguinhoDados, R = AmiguinhoRegras, bad = []; let n = 0; for (const b of D.BASES) { const list = [['bare', () => 1]].concat(D.ROUPAS.map(x => [x.id, a => R.vestir(a, x.id)]), D.BAIXOS.map(x => [x.id, a => R.vestirBaixo(a, x.id)]), D.ACESS.map(x => [x.id, a => R.porAcess(a, x.id)])); for (const [id, on] of list) { const a = R.novo(b.id); on(a); const l = await look(a); n++; if (l.bad.length) bad.push(b.id + ' ' + id + ': ' + l.bad.join(', ')); }
    const a = R.novo(b.id), h = await width(a, /^head\/[a-z-]+\/face|^eye\//), t = await width(a, /^body\/[a-z]+\/torso/); if (Math.abs(h.cx - 150) > 4 || Math.abs(t.cx - 150) > 4) bad.push(b.id + ': off the axis ' + h.cx + ' ' + t.cx); } return { bad, n }; });
  assert.ok(r.n >= 30, 'drawings: ' + r.n); assert.deepEqual(r.bad, []); assert.deepEqual(errors, []);
});
// (since 0.1.4 the whole buddy grows while it is filled, docs/specs/amiguinho-balao-e-tamanho.md, CA-9 and CA-11: the face changes size, never shape)
test('CA-2 filling from 0 to 120: one piece, on the floor, whole, never smaller, and the face keeps its shape', { timeout: 300000 }, async () => {
  const bad = await page.evaluate(async () => { const bad = [], LIVE = { sized: 1 }; for (const b of AmiguinhoDados.BASES) { let was = 0, tall = 0, face = null, full = null; for (const f of [0, 20, 45, 70, 95, 120]) { const a = AmiguinhoRegras.novo(b.id); a.fofura = f; const l = await look(a, LIVE), t = await width(a, /^body\/[a-z]+\/torso/, LIVE), e = await width(a, /^head\/[a-z-]+\/(face|head)/, LIVE), say = b.id + ' ' + f + ': ';
      if (l.bad.length) bad.push(say + l.bad); if (t.w < was) bad.push(say + 'got thinner'); was = t.w; const h = l.box[3] - l.box[1]; if (h < tall - 1) bad.push(say + 'got shorter'); tall = h;
      if (face && (e.w < face.w - 2 || e.h < face.h - 2)) bad.push(say + 'the face got smaller'); if (face && Math.abs(e.w / e.h - face.w / face.h) > 0.03 * face.w / face.h) bad.push(say + 'the face changed shape: ' + [face.w, face.h, e.w, e.h]); face = face || e;
      if (f === 45) full = e; if (f > 45 && (Math.abs(e.w - full.w) > 2 || Math.abs(e.h - full.h) > 2)) bad.push(say + 'the face changed after it was full size'); }
    const a = AmiguinhoRegras.novo(b.id); a.fofura = 0; const e0 = await width(a, /^head\/[a-z-]+\/(face|head)/, LIVE); a.fofura = 70; const e1 = await width(a, /^head\/[a-z-]+\/(face|head)/, LIVE); if (e0.w > e1.w * 0.75) bad.push(b.id + ': empty, the head is hardly smaller (' + e0.w + ' of ' + e1.w + ')'); }
    for (const x of AmiguinhoDados.ACESS) for (const f of [0, 120]) { const a = AmiguinhoRegras.novo('urso'); a.fofura = f; AmiguinhoRegras.porAcess(a, x.id); const l = await look(a, LIVE); if (l.bad.length) bad.push('urso ' + f + ' with ' + x.id + ': ' + l.bad); } return bad; });
  assert.deepEqual(bad, []);
});
test('CA-2 holding the button shows the same as drawing again, at 6 levels, with and without a skateboard', async () => {
  const same = await page.evaluate(() => [0, 1].map(sk => { const a = AmiguinhoRegras.novo('urso'), box = document.createElement('div'); if (sk) AmiguinhoRegras.porAcess(a, 'skate'); a.fofura = 70; box.innerHTML = AmiguinhoArte.svg(a, { id: 'q', sized: 1 }); const n = box.querySelectorAll('.ma-enche[data-enche="whole"]').length; return n + ':' + [0, 20, 33, 60, 95, 120].map(f => { AmiguinhoArte.encher(box, a, f); const t = [...box.querySelectorAll('.ma-enche')].map(g => g.getAttribute('transform')).join('|'); box.innerHTML = AmiguinhoArte.svg(Object.assign({}, a, { fofura: f }), { id: 'q', sized: 1 }); return t === [...box.querySelectorAll('.ma-enche')].map(g => g.getAttribute('transform')).join('|') ? 1 : 0; }).join(''); }));
  assert.equal(same[0], '1:111111', 'the whole buddy is one of the pieces that change'); assert.equal(same[1], '1:111111', 'on the skateboard');
});
test('CA-13 a portrait shows the buddy at its size whatever the filling: cards, head thumbnails, the certificate, the pictures for other games', async () => {
  const r = await page.evaluate(async () => { const R = AmiguinhoRegras, A = AmiguinhoArte, bad = [], box = document.createElement('div');
    const where = (html, key) => { box.innerHTML = html; const m = []; for (let g = box.querySelector('image[data-k^="' + key + '"]'); g && g !== box; g = g.parentNode) if (g.getAttribute && g.getAttribute('data-enche') === 'whole') m.push(g.getAttribute('transform')); return m.join('|'); };
    for (const f of [0, 30]) { const a = R.novo('urso'); a.fofura = f; const made = R.novo('urso');
      const ways = { plain: x => A.svg(x, { id: 'p' }), card: x => '<svg>' + A.pedacos(x, { id: 'c', small: 1 }).corpo + '</svg>', head: x => A.svg(x, { id: 'h', vista: 'cabeca' }), certificate: x => A.certidao(x, { titulo: 'T', nome: 'N', especie: 'e', nasceu: 'n', data: 'd', padrinho: 'p', padrinhoNome: '-', coracao: 'c', coracaoNome: 'r', fofura: 'f', fofuraNome: 'm', voz: 'v', vozNome: 'x', filhote: null, rodape: 'r' }, { id: 'ct' }) };
      for (const k in ways) { let html; try { html = ways[k](a); } catch (e) { bad.push(k + ': ' + e.message); continue; } if (where(html, 'head/urso/')) bad.push(k + ' at ' + f + ': the whole buddy is scaled ' + where(html, 'head/urso/')); }
      const e0 = await width(a, /^head\/[a-z-]+\/(face|head)/), e1 = await width(made, /^head\/[a-z-]+\/(face|head)/); if (Math.abs(e0.w - e1.w) > 2 || Math.abs(e0.y0 - e1.y0) > 12) bad.push('plain at ' + f + ': the head is ' + [e0.w, e0.y0] + ', as made ' + [e1.w, e1.y0]);
      if (!where(A.svg(a, { id: 's', sized: 1 }), 'head/urso/') || !where(A.svg(a, { id: 'v', anim: true }), 'head/urso/')) bad.push('alive at ' + f + ': the whole buddy is not scaled'); }
    return bad; });
  assert.deepEqual(r, []);
});
test('CA-3 the fur takes the colour picked, in every animal; the face stays visible', { timeout: 300000 }, async () => {
  const bad = await page.evaluate(async () => { const bad = [], box = document.createElement('div'); document.body.appendChild(box); const c = document.createElement('canvas'); c.width = 300; c.height = 396; const x = c.getContext('2d', { willReadFrequently: true }), pic = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    for (const b of AmiguinhoDados.BASES) for (const p of ['azul', 'preto', 'arco-iris']) { const a = AmiguinhoRegras.novo(b.id); a.pelo = p; box.innerHTML = AmiguinhoArte.svg(a, { id: 'k' }); await AmiguinhoArte.settled(); const im = [...box.querySelectorAll('image')].filter(e => /^body\/[a-z]+\/arm-l/.test(e.getAttribute('data-k')))[0]; x.clearRect(0, 0, 300, 396); x.drawImage(await pic(im.getAttribute('href')), 0, 0, 300, 396); const d = x.getImageData(0, 0, 300, 220).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } const [r, g, q] = s.map(v => v / n);
      if (b.id !== 'panda' && !(BuddyLooks[b.id].armMark)) { if (p === 'azul' && !(q > r + 25)) bad.push(b.id + ' azul: ' + [r, g, q]); if (p === 'preto' && (r + g + q) / 3 > 110) bad.push(b.id + ' preto: ' + [r, g, q]); }
      if (!box.querySelector('image[data-k^="head/' + b.id + '/face"]')) bad.push(b.id + ': no face'); } box.remove(); return bad; });
  assert.deepEqual(bad, []);
});
