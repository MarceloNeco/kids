// Stuffing the plush (spec docs/specs/amiguinho-desenho-novo.md, CA-1 to CA-5; owner, 24/Dez/2026: "o bichinho quando enche
// ele fica achatado"). The stuffing fills the BODY; the face never gets squashed or stretched. For several shapes, upright and on
// four legs, at every stuffing level: one single piece, on the floor, nothing cut, eyes with the same proportion as at the right level.
// Run from the repository root: node --test meu-amiguinho/teste/enchimento.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { chromium } = require('playwright');
const dir = path.join(__dirname, '..');

function inPage() {
  // same reading as alinhamento.test.js: loose pieces, lowest point, pixels outside the picture
  window.measure = async function (svg) {
    const X0 = -40, Y0 = -40, W = 380, H = 412, N = W * H;
    svg = svg.replace('<defs>', '<style>.ma-efeito{display:none}</style><defs>');
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, W, H);
    const d = cx.getImageData(0, 0, W, H).data, on = new Uint8Array(N), seen = new Uint8Array(N), areas = [];
    let low = -1e9, cut = 0;
    for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 60) { on[i] = 1; const x = i % W + X0, y = ((i / W) | 0) + Y0; if (y > low) low = y; if (x < 0 || x >= 300 || y < -24) cut++; }
    for (let i = 0; i < N; i++) if (on[i] && !seen[i]) {
      const st = [i]; seen[i] = 1; let a = 0;
      while (st.length) { const j = st.pop(), x = j % W; a++; for (const k of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (k >= 0 && k < N && on[k] && !seen[k]) { seen[k] = 1; st.push(k); } }
      areas.push(a);
    }
    return { loose: areas.sort((p, q) => q - p).slice(1).filter((a) => a >= 10).length, low, cut };
  };
  window.VB = [-40, -40, 380, 412];
}
async function open(b) {
  const pg = await b.newPage();
  await pg.setContent('<html><body><div id="box" style="width:380px"></div></body></html>');
  for (const f of ['dados.js', 'arte.js', 'regras.js']) await pg.addScriptTag({ path: path.join(dir, f) });
  await pg.addScriptTag({ content: '(' + inPage.toString() + ')()' });
  return pg;
}
const LEVELS = [0, 6, 20, 45, 70, 100, 120];

test('CA-1 to CA-3: at every stuffing level it is one piece, on the floor, whole, and the face keeps its shape', { timeout: 300000 }, async () => {
  const b = await chromium.launch();
  try {
    const pg = await open(b);
    const bad = await pg.evaluate(async (LEVELS) => {
      const A = window.AmiguinhoArte, R = window.AmiguinhoRegras, D = window.AmiguinhoDados, box = document.getElementById('box'), bad = [];
      for (const base of D.BASES) for (const body of base.corpos) {
        const looks = [[null, null]].concat(['urso', 'preguica', 'pinguim', 'ovelha', 'elefante'].includes(base.id) ? [['vestido-nuvens', null], ['noel', null], [null, 'cadeira'], [null, 'filhote']] : []);
        for (const [dress, acc] of looks) {
          for (const f of LEVELS) {
            const a = R.novo(base.id); R.escolherCorpo(a, body);
            if (dress) R.vestir(a, dress);
            if (acc && !R.porAcess(a, acc)) break;
            a.fofura = f;
            const svg = A.svg(a, { id: 'z', viewBox: window.VB, largura: 380, altura: 412 }), name = [base.id, body, dress || acc || 'nothing', f].join(' ');
            const m = await window.measure(svg), g = A.geo(a.base, a.corpo, null, a);
            if (m.loose) bad.push(name + ': loose piece');
            if (m.cut) bad.push(name + ': ' + m.cut + ' px outside the picture');
            if (m.low < g.chao - 6 || m.low > g.chao + 16) bad.push(name + ': floor ' + g.chao + ', lowest ' + m.low);
            box.innerHTML = svg;
            // the real stretch of the face on the screen (its matrix), so a leaning head does not count as distorted
            const M = box.querySelector('.ma-cabeca .ma-olho, .ma-cabeca .ma-tela, .ma-olho, .ma-tela').getScreenCTM();
            const k = Math.hypot(M.a, M.b) / Math.hypot(M.c, M.d), skew = Math.abs(M.a * M.c + M.b * M.d) / (Math.hypot(M.a, M.b) * Math.hypot(M.c, M.d));
            if (Math.abs(k - 1) > 0.01 || skew > 0.01) bad.push(name + ': face distorted, ' + k.toFixed(2));
          }
        }
      }
      return bad;
    }, LEVELS);
    assert.equal(bad.length, 0, bad.length + ' problems:\n' + bad.slice(0, 40).join('\n'));
  } finally { await b.close(); }
});

test('CA-4: the body gets fatter as it fills, and taller while it is floppy', async () => {
  const b = await chromium.launch();
  try {
    const pg = await open(b);
    const r = await pg.evaluate((LEVELS) => {
      const A = window.AmiguinhoArte, R = window.AmiguinhoRegras, box = document.getElementById('box'), out = [];
      for (const [base, body] of [['urso', 'pe'], ['ovelha', 'q']]) {
        const sizes = LEVELS.map((f) => { const a = R.novo(base); R.escolherCorpo(a, body); a.fofura = f; box.innerHTML = A.svg(a, { id: 'z', anim: true }); const q = box.querySelector('.ma-corpo').getBoundingClientRect(); return [q.width, q.height]; });
        out.push({ base, sizes });
      }
      return out;
    }, LEVELS);
    for (const { base, sizes } of r) {
      for (let i = 1; i < sizes.length; i++) assert.ok(sizes[i][0] >= sizes[i - 1][0] - 0.5, base + ' never gets thinner while filling: ' + JSON.stringify(sizes));
      assert.ok(sizes[6][0] > sizes[4][0] * 1.05, base + ' too full is visibly fatter');
      assert.ok(sizes[1][0] < sizes[4][0] * 0.97 && sizes[1][1] < sizes[4][1] * 0.95, base + ' floppy is visibly thinner and lower');
    }
  } finally { await b.close(); }
});

test('CA-5: filling with the button held (no redraw) shows the same as drawing again', async () => {
  const b = await chromium.launch();
  try {
    const pg = await open(b);
    const dif = await pg.evaluate((LEVELS) => {
      const A = window.AmiguinhoArte, R = window.AmiguinhoRegras, box = document.getElementById('box'), dif = [];
      const read = () => [...box.querySelectorAll('.ma-enche')].map((e) => e.getAttribute('transform')).join('|');
      for (const [base, body] of [['urso', 'pe'], ['girafa', 'q']]) for (const f of LEVELS) {
        const a = R.novo(base); R.escolherCorpo(a, body);
        a.fofura = f; box.innerHTML = A.svg(a, { id: 'z', anim: true }); const drawn = read();
        a.fofura = 70; box.innerHTML = A.svg(a, { id: 'z', anim: true });
        A.encher(box, a, f);
        if (!drawn || read() !== drawn) dif.push(base + ' ' + f);
      }
      return dif;
    }, LEVELS);
    assert.deepEqual(dif, []);
  } finally { await b.close(); }
});
