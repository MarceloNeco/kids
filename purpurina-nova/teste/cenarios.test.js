// Painted scenes. Spec: docs/specs/purpurina-cenarios-pintados.md
// Run from the repository root: node --test purpurina-nova/teste/cenarios.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const game = path.join(root, 'purpurina-nova');
const L = require('../painted-look.js'), { open, studio } = require('./apoio/pagina.js');
const ids = L.SCENES.map(o => o.id);
const folder = path.join(game, 'fundos');
const files = fs.readdirSync(folder);

test('CA-1: one painted WebP per scene, none left over', () => {
  assert.equal(ids.length, 13);
  assert.deepEqual(files.slice().sort(), [...ids, 'passarela-vazia'].map(i => i + '.webp').sort());   // the hall of the runway without its empty chairs: the audience sits there (section 27)
  for (const f of files) assert.equal(fs.readFileSync(path.join(folder, f)).toString('latin1', 8, 12), 'WEBP', f);
});

test('CA-2: the service worker keeps the 13 scenes', () => {
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const i of ids) assert.ok(list.includes('fundos/' + i + '.webp'), i);
});

test('CA-3: up to 900 KB in total, 110 KB each', () => {
  const sizes = files.map(f => fs.statSync(path.join(folder, f)).size);
  assert.ok(sizes.reduce((a, b) => a + b, 0) <= 900 * 1024, Math.round(sizes.reduce((a, b) => a + b, 0) / 1024) + ' KB');
  assert.ok(Math.max(...sizes) <= 110 * 1024);
});

test('CA-4, CA-5 and CA-6: every scene is the painting, in the studio and in the photo, filling the picture', { timeout: 120000 }, async () => {
  await open({}, async pg => {
    await studio(pg); await pg.click('#tabs [data-id=scene]');
    for (const id of ids) {
      await pg.click(`#options [data-id=${id}]`); await pg.waitForFunction(i => PaintedStage.of(document.querySelector('#studioStage')).look.scene === i, id);
      // the four corners of the stage and of the photo have the colours of that painting (far from the girl)
      const d = await pg.evaluate(async id => {
        const i = new Image(); i.src = 'fundos/' + id + '.webp'; await i.decode();
        const cut = (w, h) => { const c = document.createElement('canvas'), k = Math.max(w / i.naturalWidth, h / i.naturalHeight); c.width = w; c.height = h; c.getContext('2d').drawImage(i, (i.naturalWidth - w / k) / 2, (i.naturalHeight - h / k) * PaintedStage.CROP, w / k, h / k, 0, 0, w, h); return c; };
        const mean = src => { const c = document.createElement('canvas'); c.width = 9; c.height = 16; const g = c.getContext('2d'); g.drawImage(src, 0, 0, 9, 16); return g.getImageData(0, 0, 9, 16).data; };   // both made smaller the same way
        const far = (A, B) => { let m = 0; for (const [x, y] of [[0, 1], [8, 1], [0, 6], [8, 6], [0, 12], [8, 12]]) for (let k = 0; k < 3; k++) m = Math.max(m, Math.abs(A[(y * 9 + x) * 4 + k] - B[(y * 9 + x) * 4 + k])); return m; };
        const s = document.querySelector('#studioStage'), p = await PaintedStage.still(PurpurinaApp.estado(), 720, 1280, {});
        return [far(mean(s), mean(cut(s.width, s.height))), far(mean(p), mean(cut(720, 1280)))];
      }, id);
      assert.ok(d[0] < 30 && d[1] < 30, id + ' ' + d);
    }
  });
});
