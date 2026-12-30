// Baby care, files (specs docs/specs/bebe-fatia-1.md, CA-41, and docs/specs/bebe-prova-viva.md, CA-17).
// Run: node --test prova-bebe/teste/files.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..'), root = path.resolve(dir, '..');
const read = f => fs.readFileSync(f, 'utf8');
const PICTURES = ['baby', 'faces', 'iris', 'tint', 'mat', 'bare', 'bare-skin', 'wrap', 'lap', 'lap-skin', 'arms', 'arms-skin', 'nurse', 'nurse-skin', 'suckle', 'suckle-skin', 'shoulder', 'shoulder-skin', 'patches', 'patches-skin', 'blanket', 'cloth', 'used', 'wipe', 'diaper', 'bottle', 'crib', 'changer', 'changer-skin', 'room'];

test('CA-41: a page of its own, off the shelf, with its pictures kept here', () => {
  for (const f of ['index.html', 'baby.js', 'alive.js', 'scene.js', 'play.js', 'style.css', 'lists.js', 'day.js', 'keep.js']) {
    assert.ok(fs.existsSync(path.join(dir, f)), 'missing prova-bebe/' + f);
    const text = read(path.join(dir, f));
    for (const game of ['purpurina', 'glub-glub', 'peluqueria', 'meu-amiguinho']) assert.ok(!text.includes(game + '/'), f + ' uses a file of ' + game);
    if (f !== 'keep.js') assert.ok(!/localStorage|sessionStorage|indexedDB|https?:\/\/(?!www\.w3\.org)/.test(text), f + ' keeps something or calls outside');
  }
  for (const f of ['catalogo.js', 'sw.js', 'index.html']) assert.ok(!/prova-bebe/.test(read(path.join(root, f))), 'the proof is on the shelf: ' + f);
  for (const n of PICTURES) for (const ext of ['.webp', '.png']) {
    const f = path.join(dir, n + ext);
    assert.ok(fs.existsSync(f) && fs.statSync(f).size < 400000, n + ext + ' is missing or heavier than 400 kB');
  }
  const here = fs.readdirSync(dir).filter(f => /\.(webp|png)$/.test(f)).map(f => f.replace(/\.\w+$/, '')); for (const n of here) assert.ok(PICTURES.includes(n), n + ' is not used');
  const html = read(path.join(dir, 'index.html'));
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html) && !/\sstyle=|<style/.test(html) && !/\son[a-z]+=/.test(html), 'script, style or handler written inside the page');
});

test('CA-17: every expression melts into the still face, no seam', { timeout: 60000 }, async t => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch(); t.after(() => browser.close()); const pg = await browser.newPage();
  const url = n => 'data:image/png;base64,' + fs.readFileSync(path.join(dir, n + '.png')).toString('base64');
  await pg.addScriptTag({ path: path.join(dir, 'baby.js') });
  const worst = await pg.evaluate(async ([baby, faces]) => {
    const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
    const px = async (src) => { const i = await load(src), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
    const A = await px(baby), F = await px(faces), M = window.BabyArt.MAP, out = {};
    for (const name of ['blink', 'smile', 'laugh', 'open', 'yawn']) {
      const [c, r] = M.cells[name], [w, h] = M.cell, x0 = Math.round(M.cellAt[0]), y0 = Math.round(M.cellAt[1]); let sum = 0, n = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const f = ((r * h + y) * F.width + c * w + x) * 4, a = F.data[f + 3];
        if (a < 90 || a > 165) continue;                       // the soft border: half this picture, half the still face
        const b = ((y0 + y) * A.width + x0 + x) * 4;
        if (A.data[b + 3] < 250) continue;
        sum += (Math.abs(F.data[f] - A.data[b]) + Math.abs(F.data[f + 1] - A.data[b + 1]) + Math.abs(F.data[f + 2] - A.data[b + 2])) / 3; n++;
      }
      out[name] = [n, sum / n];
    }
    return out;
  }, [url('baby'), url('faces')]);
  for (const [name, [n, mean]] of Object.entries(worst)) { assert.ok(n > 200, name + ' has no soft border (' + n + ')'); assert.ok(mean < 14, name + ' shows its border: ' + mean.toFixed(1) + ' of 255 away from the face'); }
});
