// Vehicles drawn right on both sides (spec docs/specs/vruuum-veiculos-dois-lados.md).
// node --test vruuum/teste/lados.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const M3 = require('../modelos3d.js');

const SIZE = 300;
let browser, page;
test.before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage();
  await page.setContent('<!doctype html><body></body>');
  await page.addScriptTag({ path: path.join(__dirname, '..', 'modelos3d.js') });
  await page.evaluate(SIZE => {
    window.draw = (id, side, t, color) => {
      const k = document.createElement('canvas'); k.width = k.height = SIZE;
      const g = k.getContext('2d', { willReadFrequently: true });
      window.VruuumModelos.vivo(g, id, 45, 45, SIZE - 90, SIZE - 90, color || '#2f6fe0', 0.62, side, 0,
        { t, cabeca: (c, x, y, r) => { c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
      return g.getImageData(0, 0, SIZE, SIZE).data;
    };
  }, SIZE);
});
test.after(() => browser.close());

// share of the lower half (wheels, body) that differs between one side and the mirror of the other; the top is left out:
// the police siren lights one side at a time
const mirrorDiff = id => page.evaluate(([id, S]) => {
  const a = window.draw(id, -0.8, 0.62), b = window.draw(id, 0.8, 0.62);
  let union = 0, diff = 0;
  for (let y = S * 0.55 | 0; y < S; y++) for (let x = 0; x < S; x++) {
    const p = a[(y * S + x) * 4 + 3] > 250, q = b[(y * S + S - 1 - x) * 4 + 3] > 250;
    if (p || q) union++; if (p !== q) diff++;
  }
  return diff / union * 100;
}, [id, SIZE]);

for (const id of ['moto', 'motopolicia', 'bebe']) {
  test('CA-1 ' + id + ': the left side is the mirror of the right side', async () => {
    const d = await mirrorDiff(id);
    assert.ok(d < 8, id + ': ' + d.toFixed(1) + '% different');
  });
}

// far rear wheel: the first dark pixel run from the outer bottom edge must not have a hole inside
for (const id of ['hamburguer', 'monstrao', 'pipoca', 'sorvete']) {
  test('CA-2 ' + id + ': the far wheel is not hollow', async () => {
    for (const side of [-0.8, 0.8]) {
      const wheels = []; M3.montar(id, 45, 45, SIZE - 90, SIZE - 90, '#2f6fe0', 0.62, side, 0, { t: 0.62, rodas: wheels });
      const c = wheels.filter(w => w.z < 0).sort((a, b) => b.d - a.d)[0];
      const px = await page.evaluate(([id, side, x, y, S]) => { const a = window.draw(id, side, 0.62), i = (y * S + x) * 4; return [...a.slice(i, i + 4)]; }, [id, side, Math.round(c.x), Math.round(c.y), SIZE]);
      assert.ok(px[3] > 250, id + ' side ' + side + ': alpha ' + px[3] + ' in the middle of the wheel');
    }
  });
}

test('CA-3 van: nothing dark crosses the side between the windows and the grey band', async () => {
  for (const side of [-0.7, 0.7]) {
    const worst = await page.evaluate(([side, S]) => {
      const a = window.draw('van', side, 0.62); let worst = 0;
      const px = (x, y) => { const i = (y * S + x) * 4; return [a[i], a[i + 1], a[i + 2]]; };
      const green = p => p[1] > p[0] * 1.6 && p[1] > p[2] * 1.4 && p[1] > 70, grey = p => p[1] > 60 && Math.abs(p[0] - p[2]) < 24 && Math.abs(p[0] - p[1]) < 24;
      const from = side < 0 ? 60 : 200, to = side < 0 ? 100 : 240;
      let measured = 0;
      for (let x = from; x < to; x += 4) {   // each column: from the window sill down to the grey band
        let sill = 0; for (let y = 95; y < 190; y++) if (px(x, y)[1] < 60) sill = y;
        let band = 0; for (let y = sill + 1; sill && y < 230 && !band; y++) if (grey(px(x, y))) band = y;
        if (!sill || band - sill < 8) continue;
        const col = []; for (let y = sill + 2; y < band - 1; y++) if (green(px(x, y))) col.push(px(x, y)[1]);
        const usual = 166; let run = 0;   // the van's own green, #27a645
        for (const v of col.concat(999)) { if (v < usual * 0.9) run++; else { worst = Math.max(worst, run); run = 0; } }
        measured++;
      }
      if (measured < 4) return 'only ' + measured + ' columns measured';
      return worst;
    }, [side, SIZE]);
    assert.ok(typeof worst === 'number' && worst <= 3, 'side ' + side + ': dark band of ' + worst + ' px');
  }
});

// canvas that records the ball seams (white strokes made of single segments)
function seamEnds() {
  const count = {}; let segs = [], cur = null;
  const c = new Proxy({}, {
    get: (o, k) => k in o ? o[k]
      : k === 'beginPath' ? () => { segs = []; }
      : k === 'moveTo' ? (x, y) => { cur = [x, y]; }
      : k === 'lineTo' ? (x, y) => { segs.push([cur, [x, y]]); }
      : k === 'stroke' ? () => { if (/^rgba\(150,180,205/.test(o.strokeStyle)) for (const s of segs) for (const p of s) { const id = p.map(v => v.toFixed(1)).join(','); count[id] = (count[id] || 0) + 1; } }
      : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : () => {},
    set: (o, k, v) => { o[k] = v; return true; }
  });
  M3.vivo(c, 'bolha', 0, 0, 800, 900, '#2f6fe0', 0.3, 0.4, 0, { t: 0.7 });
  return Object.values(count).filter(n => n >= 8).length;
}
test('CA-4 ball: the 8 seams meet in one point at each pole', () => assert.equal(seamEnds(), 2));

for (const id of ['classico', 'policia', 'van', 'moto', 'palhaco', 'pipoca']) {
  test('CA-5 ' + id + ': the shadow on the ground is rounded', () => {
    // outline of the shadow in the ground plane: no point may sit in the corner of its own box
    const pts = M3.contornoSombra(M3.MODELOS[id].larg, M3.MODELOS[id].comp);
    const w = Math.max(...pts.map(p => p[0])), l = Math.max(...pts.map(p => p[2]));
    assert.ok(pts.length >= 16);
    assert.ok(pts.every(p => !(Math.abs(p[0]) > w * 0.95 && Math.abs(p[2]) > l * 0.95)), 'square corner');
    assert.ok(w >= M3.MODELOS[id].larg * 0.98 && l >= M3.MODELOS[id].comp * 0.98, 'as big as the vehicle');
  });
}

test('CA-6 ball: flattens on the ground, stretches on the way up', async () => {
  const box = t => page.evaluate(([t, S]) => {
    const a = window.draw('bolha', 0, t); let x0 = S, x1 = 0, y0 = S, y1 = 0;
    // the bright rim: opaque enough and light
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; if (a[i + 3] > 170 && a[i] > 200 && a[i + 2] > 220) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    return (y1 - y0) / (x1 - x0);
  }, [t, SIZE]);
  const ground = await box(0.625), rising = await box(0.625 + 0.12);
  assert.ok(ground < 0.93, 'on the ground ' + ground.toFixed(3));
  assert.ok(rising > 1.02, 'rising ' + rising.toFixed(3));
});

test('CA-9 Dracula: both wings of the cape show the same colour from behind', async () => {
  const [left, right] = await page.evaluate(S => {
    const a = window.draw('dracula', 0, 0.62), n = [0, 0];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; if (a[i + 3] > 250 && a[i] > 90 && a[i + 1] < 50 && a[i + 2] < 60) n[x < S / 2 ? 0 : 1]++; }
    return n;
  }, SIZE);
  assert.ok(Math.abs(left - right) < 150, 'red pixels: left ' + left + ', right ' + right);
});

test('CA-7 police car: the chosen colour changes nothing', async () => {
  const same = await page.evaluate(() => { const a = window.draw('policia', 0.5, 0.62, '#ff4fa3'), b = window.draw('policia', 0.5, 0.62, '#2f6fe0'); return a.every((v, i) => v === b[i]); });
  assert.ok(same);
});

test('CA-8 clown seen from behind: the red nose shows part of the time only', async () => {
  const seen = await page.evaluate(S => {
    const out = [];
    for (let t = 0.1; t < 10; t += 0.4) {
      const a = window.draw('palhaco', 0, t); let n = 0;
      for (let y = 45; y < 125; y++) for (let x = 90; x < 210; x++) { const i = (y * S + x) * 4; if (a[i + 3] > 250 && a[i] > 180 && a[i + 1] < 60 && a[i + 2] < 80) n++; }
      out.push(n);
    }
    return out;
  }, SIZE);
  assert.ok(seen.some(n => n >= 12), 'never looks back: ' + seen);
  assert.ok(seen.filter(n => n < 4).length > seen.length / 2, 'always looking back: ' + seen);
});
