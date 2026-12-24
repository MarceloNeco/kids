// Characters of Mão na Massa built from parts (characters3d.js): each one is drawn alone, from the front and from the side, and
// the pixels are checked: one piece, feet on the floor, nothing cut, head and body on the same axis (spec mao-na-massa-3d, A4).
// Never loosen this test nor shrink a character. From the repository root: node --test cozinha/teste/personagens3d.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir } = require('./navegador.js');

test.before(iniciar);
test.after(fechar);

const FAMILY = ['mamae', 'papai', 'vovo-a', 'vovo-o', 'irmao', 'irma', 'bebe'], PEOPLE = ['cook', 'grandma', 'mercado', 'padaria', 'feira'].concat(FAMILY);

test('personagens 3D: uma peça só, no chão, nada cortado, cabeça e corpo no eixo', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: 500, height: 500 });
  await pg.waitForFunction(() => window.Characters3D && window.Stage3D && window.Dinner3D);
  const names = await pg.evaluate(() => Characters3D.names);
  assert.ok(PEOPLE.every(p => names.includes(p)) && names.length >= 9, 'personagens: ' + names);
  const all = await pg.evaluate(async () => {
    const T = Stage3D.THREE, S = 240, out = [];
    for (const name of Characters3D.names) for (const side of [0, Math.PI / 2]) {
      const c = Characters3D.build(name); c.rotation.y = side; if (c.userData.shadow) c.userData.shadow.visible = false;
      const scene = new T.Scene(); scene.background = new T.Color('#ff00ff'); scene.add(new T.AmbientLight('#ffffff', 3), c); c.updateMatrixWorld(true);
      const box = new T.Box3(); c.traverse(o => { if (o.isMesh && o.visible && o !== c.userData.shadow) box.expandByObject(o); });
      const size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3()), half = Math.max(size.x, size.y) * 0.6;
      const cam = new T.OrthographicCamera(-half, half, half, -half, 0.1, 60); cam.position.set(mid.x, mid.y, 30); cam.lookAt(mid.x, mid.y, 0);
      const img = new Image(); img.src = Stage3D.still(scene, cam, S, S); await img.decode();
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, S, S).data, bg = [d[0], d[1], d[2]];
      const on = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) on[i] = Math.abs(d[i * 4] - bg[0]) + Math.abs(d[i * 4 + 1] - bg[1]) + Math.abs(d[i * 4 + 2] - bg[2]) > 60 ? 1 : 0;
      // pieces (8 neighbours)
      const pieces = [], seen = new Uint8Array(S * S); let minX = S, maxX = 0, minY = S, maxY = 0;
      for (let i = 0; i < S * S; i++) { if (!on[i] || seen[i]) continue; const q = [i]; seen[i] = 1; let n = 0; while (q.length) { const k = q.pop(), kx = k % S, ky = (k - kx) / S; n++; minX = Math.min(minX, kx); maxX = Math.max(maxX, kx); minY = Math.min(minY, ky); maxY = Math.max(maxY, ky); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const nx = kx + a, ny = ky + b, m = ny * S + nx; if (nx >= 0 && ny >= 0 && nx < S && ny < S && on[m] && !seen[m]) { seen[m] = 1; q.push(m); } } } if (n > 3) pieces.push(n); }
      const u = c.userData, wx = o => o.getWorldPosition(new T.Vector3());
      out.push({ name, side: side ? 'lado' : 'frente', pieces, edges: [minX, minY, S - 1 - maxX, S - 1 - maxY], floor: box.min.y, height: size.y, head: u.head ? wx(u.head).x : null, body: u.body ? wx(u.body).x : null });
    }
    return out;
  });
  for (const r of all) {
    const who = r.name + ' (' + r.side + ')';
    assert.equal(r.pieces.length, 1, who + ' em pedaços soltos: ' + r.pieces);
    assert.ok(r.edges.every(e => e > 4), who + ' cortado: ' + r.edges);
    if (r.name !== 'fish') assert.ok(Math.abs(r.floor) < 0.06, who + ' fora do chão: ' + r.floor);
    if (PEOPLE.includes(r.name)) {
      assert.ok(r.height > (r.name === 'bebe' ? 1.1 : 1.5) && r.height < 2.6, who + ' com altura estranha: ' + r.height);
      if (r.side === 'frente') assert.ok(Math.abs(r.head - r.body) < 0.02, who + ': cabeça fora do eixo');
    }
  }
  assert.deepEqual(erros.filter(e => !/GL Driver|GPU stall|WebGL/.test(e)), []);
  await ctx.close();
});
