// The look of the 3D people of Mão na Massa (spec docs/specs/mao-na-massa-bonecos.md): big eyes with a shine, lids that
// blink (never with the animations off, never far away), a mouth that opens with the arms up, nobody smaller than before,
// few drawings. Measured on pictures drawn by the game's own stage. Never loosen it nor shrink a character.
// From the repository root: node --test cozinha/teste/characters-look.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir } = require('./navegador.js');

test.before(iniciar);
test.after(fechar);

const real = l => l.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e));
const PEOPLE = ['cook', 'grandma', 'mercado', 'padaria', 'feira', 'mamae', 'papai', 'vovo-a', 'vovo-o', 'irmao', 'irma', 'bebe'];
// height and width of each one in version 0.19.0 (measured there with the same boxes)
const BEFORE = { cook: [2.4, 1.299], grandma: [2.12, 1.118], mercado: [2.065, 1.118], padaria: [2.34, 1.118], feira: [2.11, 1.227], mamae: [2, 1.118], papai: [2.1, 1.118], 'vovo-a': [2.12, 1.118], 'vovo-o': [1.88, 1.118], irmao: [2.01, 1.118], irma: [1.96, 1.44], bebe: [1.92, 1.118] };

// since the modelled people (spec mao-na-massa-bonecos-modelados.md) this look is the one of the body built in code,
// the one that comes when a model does not arrive: the page opens without the models
async function open() {
  const r = await abrir({ width: 500, height: 500 });
  await r.pg.goto(r.pg.url() + '&semmodelos');
  await r.pg.waitForFunction(() => window.Characters3D && window.Stage3D && window.Dinner3D);
  // helpers inside the page: a picture of the head from the front under flat light, and where a point of the head falls on it
  await r.pg.evaluate(() => {
    const T = Stage3D.THREE;
    window.shoot = async (c, S, o) => {
      o = o || {}; const u = c.userData, scene = new T.Scene(); scene.background = new T.Color('#00ff66'); scene.add(new T.AmbientLight('#ffffff', 3), c); c.rotation.y = o.side || 0; c.updateMatrixWorld(true);
      const box = new T.Box3(); if (o.whole) c.traverse(m => { if (m.isMesh && m.visible && m !== u.shadow) box.expandByObject(m); }); else box.setFromCenterAndSize(u.head.getWorldPosition(new T.Vector3()), new T.Vector3(1, 1, 1));
      const size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3()), half = Math.max(size.x, size.y) * 0.6;
      const cam = new T.OrthographicCamera(-half, half, half, -half, 0.1, 60); cam.position.set(mid.x, mid.y, 30); cam.lookAt(mid.x, mid.y, 0);
      const img = new Image(); img.src = Stage3D.still(scene, cam, S, S); await img.decode();
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, S, S).data, px = (i, j) => { const k = (Math.round(j) * S + Math.round(i)) * 4; return [d[k], d[k + 1], d[k + 2]]; };
      const at = p => { const w = u.head.localToWorld(new T.Vector3(p[0], p[1], p[2])); return [(w.x - mid.x + half) / (2 * half) * S, (mid.y - w.y + half) / (2 * half) * S]; };
      return { d, px, at, S, scale: S / (2 * half) };
    };
    window.dark = c => c[0] + c[1] + c[2] < 190;
  });
  return r;
}

test('CA-1, CA-2: two big dark eyes with a shine on every face, and lids that cover them', { timeout: 90000 }, async () => {
  const { ctx, pg, erros } = await open();
  const all = await pg.evaluate(async names => {
    const out = [];
    for (const name of names) {
      const c = Characters3D.build(name), f = c.userData.face; if (!f) { out.push({ name, face: false }); continue; }
      const row = { name, face: true, eyes: f.eyes.length, shines: f.shine.length, lids: !!f.lids, joy: !!f.joy, tall: [], bright: [], shut: [], line: [], open: [] };
      f.lids.visible = false; f.joy.visible = false;
      let p = await shoot(c, 360); const head = f.r * 2 * p.scale;
      for (const e of f.eyes) {   // the dark blob around the middle of the eye: how tall it is
        const [x, y] = p.at(e); row.open.push(dark(p.px(x, y)));
        const seen = new Set(), q = [[Math.round(x), Math.round(y)]]; let y0 = 1e9, y1 = -1;
        while (q.length && seen.size < 6000) { const [i, j] = q.pop(), k = j * p.S + i; if (seen.has(k) || i < 0 || j < 0 || i >= p.S || j >= p.S || !dark(p.px(i, j))) continue; seen.add(k); y0 = Math.min(y0, j); y1 = Math.max(y1, j); q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
        row.tall.push((y1 - y0 + 1) / head);
      }
      for (const s of f.shine) { const [x, y] = p.at(s), c3 = p.px(x, y); row.bright.push(c3[0] + c3[1] + c3[2]); }
      f.lids.visible = true; p = await shoot(c, 360);
      for (const e of f.eyes) {
        const [x, y] = p.at(e), c3 = p.px(x, y); row.shut.push(c3[0] + c3[1] + c3[2]);
        let n = 0; const r = Math.round(0.14 * p.scale); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (dark(p.px(x + i, y + j))) n++; row.line.push(n);
      }
      out.push(row);
    }
    return out;
  }, PEOPLE);
  for (const r of all) {
    assert.ok(r.face, r.name + ': the face tells nothing about itself (userData.face)');
    assert.equal(r.eyes, 2, r.name + ': two eyes'); assert.ok(r.shines >= 2, r.name + ': a shine in each eye'); assert.ok(r.lids && r.joy, r.name + ': lids and open mouth');
    assert.ok(r.open.every(Boolean), r.name + ': the middle of each eye is dark');
    assert.ok(r.tall.every(t => t >= 0.2 && t <= 0.34), r.name + ': eyes of ' + r.tall.map(t => Math.round(t * 100)) + ' % of the head (20 to 34)');
    assert.ok(r.bright.every(b => b > 600), r.name + ': shine ' + r.bright);
    assert.ok(r.shut.every(s => s > 380), r.name + ': with the lids on, skin over the eye, saw ' + r.shut);
    assert.ok(r.line.every(n => n >= 6), r.name + ': a dark line of the closed eye, points ' + r.line);
  }
  assert.deepEqual(real(erros), []); await ctx.close();
});

// draws the cook again and again for some seconds and notes when the lids are on
const watch = (pg, seconds, far) => pg.evaluate(async ([seconds, far]) => {
  const T = Stage3D.THREE, c = Characters3D.build('cook'), f = c.userData.face, scene = new T.Scene(); scene.add(new T.AmbientLight('#ffffff', 3), c);
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 400); cam.position.set(0, 1.5, far ? 150 : 6); cam.lookAt(0, 1.4, 0); cam.updateMatrixWorld(true);
  const log = [], t0 = performance.now();
  while (performance.now() - t0 < seconds * 1000) { Stage3D.still(scene, cam, 64, 64); log.push([performance.now() - t0, f.lids.visible]); await new Promise(r => requestAnimationFrame(r)); }
  const blinks = []; let from = null; log.forEach(([t, on]) => { if (on && from == null) from = t; if (!on && from != null) { blinks.push(t - from); from = null; } });
  return { frames: log.length, shut: log.filter(l => l[1]).length, blinks };
}, [seconds, far]);

test('CA-3, CA-4: the cook blinks now and then; never with the animations off, never far away', { timeout: 90000 }, async () => {
  const { ctx, pg, erros } = await open();
  await pg.evaluate(() => document.documentElement.classList.remove('parado'));
  const near = await watch(pg, 8, false);
  assert.ok(near.frames > 60, 'frames drawn: ' + near.frames);
  assert.ok(near.blinks.length >= 1, 'no blink in 8 s');
  assert.ok(near.blinks.every(b => b < 350), 'a blink lasts under 0.35 s: ' + near.blinks.map(Math.round));
  assert.ok(near.shut / near.frames < 0.15, 'eyes shut ' + near.shut + ' of ' + near.frames + ' frames');
  const far = await watch(pg, 7, true); assert.equal(far.shut, 0, 'far away nobody blinks');
  // the face looks at the switch of the animations every 0.3 s: the watch starts after that
  await pg.evaluate(() => document.documentElement.classList.add('parado')); await pg.waitForTimeout(400);
  const calm = await watch(pg, 7, false); assert.equal(calm.shut, 0, 'with the animations off nobody blinks');
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('CA-5: the mouth opens with the arms up, closes with them down, and leaves the mouth of the table alone', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open();
  const r = await pg.evaluate(async () => {
    const T = Stage3D.THREE, out = {}, red = c => c[0] > 90 && c[0] > c[1] * 1.8 && c[0] + c[1] + c[2] < 420;
    const c = Characters3D.build('cook'), u = c.userData, f = u.face;
    const twice = async () => { await shoot(c, 64); return shoot(c, 360); };   // what the face decides shows on the next picture
    let p = await twice(); out.rest = f.joy.visible; out.restRed = red(p.px(...p.at(f.mouth)));
    u.arms[0].rotation.set(0, 0, -2.6); u.arms[1].rotation.set(0, 0, 2.6); p = await twice(); out.up = f.joy.visible; out.upRed = red(p.px(...p.at(f.mouth)));
    u.arms[0].rotation.set(-2.7, 0, -0.4); u.arms[1].rotation.set(-2.7, 0, 0.4); p = await twice(); out.front = f.joy.visible;   // the cheer of the recipe steps
    u.arms.forEach(a => a.rotation.set(0, 0, 0)); p = await twice(); out.down = f.joy.visible;
    const other = new T.Mesh(new T.SphereGeometry(0.05), new T.MeshBasicMaterial({ color: '#8f2636' })); other.position.set(0, -0.13, 0.4); u.head.add(other);
    u.arms[0].rotation.set(0, 0, -2.6); u.arms[1].rotation.set(0, 0, 2.6); await twice(); out.table = f.joy.visible;
    return out;
  });
  assert.equal(r.rest, false, 'at rest the open mouth is hidden'); assert.equal(r.restRed, false, 'at rest the middle of the mouth is not dark red');
  assert.equal(r.up, true, 'arms up: open mouth'); assert.equal(r.upRed, true, 'arms up: dark red at the mouth');
  assert.equal(r.front, true, 'arms up in front (the cheer of the steps): open mouth');
  assert.equal(r.down, false, 'arms down: closed again');
  assert.equal(r.table, false, 'a mouth put by another scene: the own open mouth stays hidden');
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('CA-6, CA-7, CA-8: nobody smaller than before, few drawings, one piece with lids and open mouth on', { timeout: 90000 }, async () => {
  const { ctx, pg, erros } = await open();
  const all = await pg.evaluate(async names => {
    const T = Stage3D.THREE, out = [];
    for (const name of names) {
      const c = Characters3D.build(name), u = c.userData, f = u.face || {}; c.updateMatrixWorld(true);
      const count = () => { let meshes = 0, tris = 0; c.traverse(o => { let on = o.isMesh; for (let p = o; p && on; p = p.parent) on = p.visible; if (on) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return { meshes, tris: Math.round(tris) }; };
      const box = new T.Box3(); c.traverse(o => { if (o.isMesh && o.visible && o !== u.shadow) box.expandByObject(o); }); const size = box.getSize(new T.Vector3());
      const row = { name, h: size.y, w: size.x, rest: count(), pieces: [] };
      if (f.lids && f.joy) {
        f.lids.visible = f.joy.visible = true; row.lively = count(); u.shadow.visible = false;
        for (const side of [0, Math.PI / 2]) {
          const p = await shoot(c, 200, { whole: true, side }), S = p.S, bg = p.px(0, 0), on = new Uint8Array(S * S); let edge = false;
          for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = p.px(i, j); if (Math.abs(q[0] - bg[0]) + Math.abs(q[1] - bg[1]) + Math.abs(q[2] - bg[2]) > 60) { on[j * S + i] = 1; if (i < 4 || j < 4 || i > S - 5 || j > S - 5) edge = true; } }
          const seen = new Uint8Array(S * S); let pieces = 0;
          for (let k = 0; k < S * S; k++) { if (!on[k] || seen[k]) continue; pieces++; const q = [k]; seen[k] = 1; while (q.length) { const m = q.pop(), mx = m % S, my = (m - mx) / S; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const x = mx + a, y = my + b, n = y * S + x; if (x >= 0 && y >= 0 && x < S && y < S && on[n] && !seen[n]) { seen[n] = 1; q.push(n); } } } }
          row.pieces.push([pieces, edge]);
        }
      }
      out.push(row);
    }
    return out;
  }, PEOPLE);
  for (const r of all) {
    const [h, w] = BEFORE[r.name];
    assert.ok(r.h >= h - 0.01, r.name + ' got shorter: ' + r.h.toFixed(3) + ' (was ' + h + ')');
    assert.ok(r.w >= w - 0.01, r.name + ' got narrower: ' + r.w.toFixed(3) + ' (was ' + w + ')');
    assert.ok(r.rest.meshes <= 7, r.name + ': ' + r.rest.meshes + ' drawings at rest (at most 7)');
    assert.ok(r.lively, r.name + ': no lids or open mouth'); assert.ok(r.lively.meshes <= 9, r.name + ': ' + r.lively.meshes + ' drawings blinking and smiling (at most 9)');
    assert.ok(r.lively.tris <= 12000, r.name + ': ' + r.lively.tris + ' triangles (at most 12000)');
    assert.deepEqual(r.pieces, [[1, false], [1, false]], r.name + ': pieces and cut edge, front and side');
  }
  assert.deepEqual(real(erros), []); await ctx.close();
});
