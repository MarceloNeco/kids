// The plush look (spec docs/specs/amiguinho-desenho-novo.md, CA-7): fur on the edge, volume on every limb, no SVG filter
// (slow tablets), nothing broken in the drawing, same drawing every time, and the coat really painted on head and body.
// Run from the repository root: node --test meu-amiguinho/teste/pelucia.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { chromium } = require('playwright');
const dir = path.join(__dirname, '..');
global.window = global;
require(path.join(dir, 'dados.js')); require(path.join(dir, 'arte.js')); require(path.join(dir, 'regras.js'));
const D = global.AmiguinhoDados, A = global.AmiguinhoArte, R = global.AmiguinhoRegras;
const make = (b, c) => { const a = R.novo(b); R.escolherCorpo(a, c); return a; };

test('CA-7: every animal is whole, light, without filters and always drawn the same', () => {
  const bad = [];
  const check = (a, name) => {
    const s = A.svg(a, { id: 'z', anim: true });
    if (/NaN|undefined|Infinity/.test(s)) bad.push(name + ': broken number');
    if (/<filter/.test(s)) bad.push(name + ': filter');
    if (s.length > 90000) bad.push(name + ': heavy, ' + s.length);
    if (s !== A.svg(a, { id: 'z', anim: true })) bad.push(name + ': changes when drawn again');
  };
  for (const b of D.BASES) for (const c of b.corpos) {
    check(make(b.id, c), b.id + '/' + c);
    for (const r of D.ROUPAS) { const a = make(b.id, c); R.vestir(a, r.id); check(a, b.id + '/' + c + ' ' + r.id); }
    for (const x of D.ACESS) { const a = make(b.id, c); if (R.porAcess(a, x.id)) check(a, b.id + '/' + c + ' ' + x.id); }
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test('CA-7: fur on the edge and volume on head, body, arms and legs', () => {
  for (const b of D.BASES) for (const c of b.corpos) {
    const s = A.svg(make(b.id, c), { id: 'z', anim: true }), vol = (s.match(/<radialGradient/g) || []).length;
    const parts = s.split('class="ma-' + (c === 'q' ? 'pata' : 'braco') + '"').slice(1);
    assert.equal(parts.length, c === 'q' ? 4 : 2, b.id);
    assert.ok(vol >= 2, b.id + ': volume');
    for (const p of parts) assert.ok(/fill="url\(#z-r\d+\)"/.test(p.slice(0, p.indexOf('</g>'))), b.id + '/' + c + ': limb without volume');
    const longest = Math.max(...(s.match(/ d="[^"]+"/g) || []).map((d) => (d.match(/[QqC]/g) || []).length));
    assert.ok(longest >= 30, b.id + '/' + c + ': edge without fur (' + longest + ')');
  }
});

test('CA-7: the coat colour is really there, on the forehead and on the body', async () => {
  const br = await chromium.launch();
  try {
    const pg = await br.newPage(); await pg.setContent('<body></body>');
    for (const f of ['dados.js', 'arte.js', 'regras.js']) await pg.addScriptTag({ path: path.join(dir, f) });
    const bad = await pg.evaluate(async () => {
      const D = AmiguinhoDados, A = AmiguinhoArte, R = AmiguinhoRegras, bad = [];
      const far = (p, h) => Math.hypot(p[0] - parseInt(h.substr(1, 2), 16), p[1] - parseInt(h.substr(3, 2), 16), p[2] - parseInt(h.substr(5, 2), 16));
      for (const b of D.BASES) for (const c of b.corpos) for (const pelo of ['caramelo', 'azul']) {
        const a = R.novo(b.id); R.escolherCorpo(a, c); a.pelo = pelo;
        const g = A.geo(a.base, a.corpo, null, a), im = new Image();
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(A.svg(a, { id: 'z', viewBox: [0, -40, 300, 412], largura: 300, altura: 412 })); await im.decode();
        const cv = document.createElement('canvas'); cv.width = 300; cv.height = 412; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
        const mean = (px, py) => { const d = x.getImageData(px - 4, py + 40 - 4, 9, 9).data, m = [0, 0, 0, 0]; for (let i = 0; i < d.length; i++) m[i % 4] += d[i] / 81; return m; };
        const spots = { body: c === 'q' ? [g.b.x + 66, g.b.y + 6] : [150 + g.t.wb - 18, g.t.y1 - 26] };
        if (b.id === 'panda') delete spots.body;   // black arms and legs around a white belly
        if (!['ovelha', 'poodle'].includes(b.id) && b.id !== 'ovelha-preta' && b.id !== 'unicornio' && b.id !== 'cachorro' && b.id !== 'husky') spots.head = [g.cab.x + 22, g.cab.y - g.cab.ry * 0.62];
        for (const k in spots) { const m = mean(Math.round(spots[k][0]), Math.round(spots[k][1])), d = far(m, D.pelo[pelo].cor); if (m[3] < 250 || d > 75) bad.push([b.id, c, pelo, k, Math.round(d), Math.round(m[3])].join(' ')); }
      }
      return bad;
    });
    assert.deepEqual(bad, []);
  } finally { await br.close(); }
});
