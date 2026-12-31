// The modelled people of Mão na Massa (spec docs/specs/mao-na-massa-bonecos-modelados.md, CA-1 and CA-3 to CA-9): each
// person comes from its model, obeys the handles the scenes turn, wears the prizes, weighs what the spec allows, and
// falls back to the body built in code when a model does not arrive. Measured on the skeleton and on pictures drawn
// by the game's own stage. From the repository root: node --test cozinha/teste/people-model.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');

test.before(iniciar);
test.after(fechar);

const clean = l => l.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e));
// the name the game builds each person by, and the model it comes from
const MODEL = { cook: 'cook', grandma: 'cida', mercado: 'mercado', padaria: 'padaria', feira: 'feira', mamae: 'mamae', papai: 'papai', 'vovo-a': 'vovo-a', 'vovo-o': 'vovo-o', irmao: 'irmao', irma: 'irma', bebe: 'bebe' };
const PEOPLE = Object.keys(MODEL), FILES = [...new Set(Object.values(MODEL)), 'cook-bare'].sort();
// how tall each one was in version 0.21.0 (the baby has a baby's body now: M3)
const BEFORE = { cook: 2.4, grandma: 2.12, mercado: 2.065, padaria: 2.34, feira: 2.11, mamae: 2, papai: 2.1, 'vovo-a': 2.12, 'vovo-o': 1.88, irmao: 2.01, irma: 1.96, bebe: 1.4 };
const APRONS = { 'apron-pink': [255, 143, 184], 'apron-green': [79, 201, 138], 'apron-dots': [127, 196, 255], 'apron-gold': [255, 201, 60] };
const HATS = ['hat-bow', 'hat-cap', 'hat-ears', 'hat-crown'];

async function open(flags, before) {
  const r = await abrir({ width: 500, height: 500 }, null, before);
  if (flags) await r.pg.goto(r.pg.url() + flags);
  await r.pg.waitForFunction(() => window.Characters3D && window.Stage3D && window.People3D);
  await r.pg.evaluate(() => People3D.pronto);
  // helpers inside the page: where a bone is, and a picture of a person from the front under flat light
  await r.pg.evaluate(() => {
    const T = Stage3D.THREE;
    window.bone = (c, n) => c.userData.bones.find(b => b.name === n).getWorldPosition(new T.Vector3());
    window.dress = (hat, apron) => { window.CozinhaLook = { hat, apron }; const c = Characters3D.build('cook'); window.CozinhaLook = null; return c; };
    window.photo = async (c, S, frame) => {
      const scene = new T.Scene(); scene.background = new T.Color('#00ff66'); scene.add(new T.AmbientLight('#ffffff', 3), c); c.userData.shadow.visible = false; c.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(c), size = box.getSize(new T.Vector3()), mid = frame ? new T.Vector3(frame[0], frame[1], 0) : box.getCenter(new T.Vector3()), half = frame ? frame[2] : Math.max(size.x, size.y) * 0.55;
      const cam = new T.OrthographicCamera(-half, half, half, -half, 0.1, 60); cam.position.set(mid.x, mid.y, 30); cam.lookAt(mid.x, mid.y, 0);
      const img = new Image(); img.src = Stage3D.still(scene, cam, S, S); await img.decode();
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, S, S).data;
      // the mean colour of a little square around a place of the world
      return (w, r) => { const px = Math.round((w.x - mid.x + half) / (2 * half) * S), py = Math.round((mid.y - w.y + half) / (2 * half) * S), n = r || 3; let a = 0, b = 0, g = 0, k = 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const q = ((py + j) * S + px + i) * 4; a += d[q]; b += d[q + 1]; g += d[q + 2]; k++; } return [a / k, b / k, g / k]; };
    };
  });
  return r;
}

test('CA-1, CA-3, CA-9: every person comes from its model, nobody but the baby is lower than before, and each weighs little', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await open();
  assert.deepEqual((await pg.evaluate(() => People3D.nomes())).sort(), FILES, 'the 13 models are ready');
  const all = await pg.evaluate(names => names.map(name => {
    const T = Stage3D.THREE, c = Characters3D.build(name), u = c.userData; c.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(c); let tris = 0, draws = 0;
    c.traverse(o => { if (o.isMesh && o.visible) { draws++; if (o !== u.shadow) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
    return { name, model: u.model, tall: box.max.y - box.min.y, floor: box.min.y, tris, draws, handles: !!(u.legs && u.legs.length === 2 && u.arms && u.arms.length === 2 && u.head && u.body && u.shadow) };
  }), PEOPLE);
  for (const r of all) {
    assert.equal(r.model, MODEL[r.name], r.name + ' comes from its model');
    assert.ok(r.handles, r.name + ' has the handles the scenes turn');
    assert.ok(r.tall >= BEFORE[r.name] - 0.01, r.name + ' is not lower than before: ' + r.tall.toFixed(2) + ' (was ' + BEFORE[r.name] + ')');
    assert.ok(r.tall <= 3, r.name + ' is not a giant: ' + r.tall.toFixed(2));
    assert.ok(Math.abs(r.floor) < 0.02, r.name + ' stands on the floor: ' + r.floor.toFixed(3));
    assert.ok(r.tris <= 12000 + (r.name === 'cook' ? 2600 : 0), r.name + ': triangles ' + r.tris);
    assert.ok(r.draws <= (r.name === 'cook' ? 4 : 3), r.name + ': drawings at rest ' + r.draws);
  }
  const tall = Object.fromEntries(all.map(r => [r.name, r.tall]));
  for (const adult of ['mamae', 'papai', 'vovo-a', 'vovo-o', 'grandma', 'mercado', 'padaria', 'feira']) for (const child of ['irma', 'bebe']) assert.ok(tall[adult] > tall[child], adult + ' is taller than ' + child);
  assert.ok(tall.bebe < tall.irma && tall.bebe < tall.irmao, 'the baby is the smallest');
  // the cook alone, without the basket, is one model of at most 12,000 triangles
  const bare = await pg.evaluate(() => { let n = 0; const c = Characters3D.build('cook'); c.userData.parts.forEach(m => { n += m.geometry.index.count / 3; }); return n; });
  assert.ok(bare <= 12000, 'the model of the cook: ' + bare + ' triangles');
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('CA-9: each file of a model is light, and the 13 together stay under 7 MB', () => {
  const dir = path.resolve(__dirname, '..', 'people'); let sum = 0;
  for (const n of FILES) for (const [ext, most] of [['.glb', 520e3], ['.webp', 150e3]]) { const f = path.join(dir, n + ext); assert.ok(fs.existsSync(f), 'missing ' + n + ext); const s = fs.statSync(f).size; sum += s; assert.ok(s <= most, n + ext + ' weighs ' + s); }
  for (const n of ['cook', 'cook-bare']) { const f = path.join(dir, n + '-apron.webp'); assert.ok(fs.existsSync(f), 'missing the map of the apron of ' + n); sum += fs.statSync(f).size; }
  assert.ok(sum <= 7e6, 'all together: ' + sum);
  assert.deepEqual(fs.readdirSync(dir).filter(f => !FILES.some(n => f === n + '.glb' || f === n + '.webp') && !/^cook(-bare)?-apron\.webp$/.test(f)), [], 'nothing else in the folder');
});

test('CA-4: the arm points where its handle points, folds when the handle is shorter and stretches when it is longer', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await open();
  const all = await pg.evaluate(names => names.map(name => {
    const T = Stage3D.THREE, c = Characters3D.build(name), u = c.userData, V = n => bone(c, n), out = { name };
    const pose = f => { u.arms.forEach((a, i) => { a.rotation.set(0, 0, (i ? 1 : -1) * 0.28); a.scale.set(1, 1, 1); }); f(); c.updateMatrixWorld(true); const s = V('LeftArm'), e = V('LeftForeArm'), w = V('LeftHand'); return { s, e, w, reach: s.distanceTo(w), bend: new T.Line3(s, w).closestPointToPoint(e, true, new T.Vector3()).distanceTo(e) }; };
    const rest = pose(() => {}), long = rest.s.distanceTo(rest.e) + rest.e.distanceTo(rest.w); out.long = long;
    out.rest = { down: (rest.s.y - rest.w.y) / long, side: Math.abs(rest.w.x - rest.s.x) / long, reach: rest.reach / long, mirror: Math.abs(V('RightHand').x + rest.w.x) / long };
    const up = pose(() => { u.arms[0].rotation.set(0, 0, -2.6); u.arms[1].rotation.set(0, 0, 2.6); }); out.up = (up.w.y - up.s.y) / long;
    const front = pose(() => { u.arms.forEach(a => { a.rotation.x = -Math.PI / 2; }); }); out.front = (front.w.z - front.s.z) / long;
    const fold = pose(() => { u.arms[1].rotation.x = -1; u.arms[1].scale.y = 0.6; }); out.fold = { reach: fold.reach / long, bend: fold.bend / long };
    const far = pose(() => { u.arms[1].rotation.x = -1; u.arms[1].scale.y = 1.3; }); out.far = { reach: far.reach / long, bend: far.bend / long };
    // the hand of the handle: where the scenes think the hand is
    pose(() => { u.arms[1].rotation.x = -0.9; }); const grip = u.arms[1].localToWorld(new T.Vector3(0, -u.hand, 0)); out.grip = grip.distanceTo(V('LeftHand').lerp(V('LeftHand_End'), 0.5)) / long;
    return out;
  }), PEOPLE);
  for (const r of all) {
    const who = r.name + ': ';
    assert.ok(r.rest.down > 0.85 && r.rest.side < 0.45, who + 'at rest the hand hangs beside the body ' + JSON.stringify(r.rest));
    assert.ok(Math.abs(r.rest.reach - 1) < 0.03, who + 'at rest the arm is straight ' + r.rest.reach);
    assert.ok(r.rest.mirror < 0.12, who + 'the two hands hang alike ' + r.rest.mirror);
    assert.ok(r.up > 0.75, who + 'handle up, hand up ' + r.up);
    assert.ok(r.front > 0.9, who + 'handle to the front, hand to the front ' + r.front);
    assert.ok(Math.abs(r.fold.reach - 0.6) < 0.06 && r.fold.bend > 0.15, who + 'a shorter handle folds the elbow ' + JSON.stringify(r.fold));
    assert.ok(Math.abs(r.far.reach - 1.3) < 0.1 && r.far.bend < 0.05, who + 'a longer handle stretches the arm ' + JSON.stringify(r.far));
    assert.ok(r.grip < 0.08, who + 'the hand of the handle is the middle of the hand of the body ' + r.grip);
  }
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('CA-5: a leg sits with the knee bent, walks a shorter step than asked, and at rest stands as the model stands', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await open();
  const all = await pg.evaluate(names => names.map(name => {
    const T = Stage3D.THREE, c = Characters3D.build(name), u = c.userData, V = n => bone(c, n), out = { name }, DOWN = new T.Vector3(0, -1, 0);
    const pose = f => { u.legs.forEach(l => l.rotation.set(0, 0, 0)); f(); c.updateMatrixWorld(true); return ['Left', 'Right'].map(s => { const h = V(s + 'UpLeg'), k = V(s + 'Leg'), a = V(s + 'Foot'); return { h, k, a, thigh: h.distanceTo(k), shin: k.distanceTo(a), way: k.clone().sub(h).normalize() }; }); };
    const rest = pose(() => {});
    const sit = pose(() => { u.legs.forEach(l => { l.rotation.x = -1.45; }); }); out.sit = sit.map(l => ({ knee: (l.k.z - l.h.z) / l.thigh, foot: (l.k.y - l.a.y) / l.shin }));
    // seated, the body goes `drop` lower: the hips come down to the height of a seat, and the feet never go under the floor
    c.position.y = -u.drop; const low = pose(() => { u.legs.forEach(l => { l.rotation.x = -1.45; }); }); c.position.y = 0; out.seat = { drop: u.drop, hips: low[0].h.y, foot: low[0].a.y - rest[0].a.y, stands: rest[0].h.y };
    const walk = pose(() => { u.legs[0].rotation.x = 0.85; u.legs[1].rotation.x = -0.85; });
    // legs[0] is the one at the left of the picture (the right leg of the body): it goes back, the other to the front;
    // all of it measured from where the model stands at rest (the grandmothers and the baby stand with the knees bent)
    out.walk = { back: (walk[1].a.z - rest[1].a.z) / rest[1].thigh, front: (walk[0].a.z - rest[0].a.z) / rest[0].thigh, swing: walk.map((l, i) => l.way.angleTo(rest[i].way)), heel: (walk[1].a.y - rest[1].a.y) / rest[1].shin };
    return out;
  }), PEOPLE);
  for (const r of all) {
    const who = r.name + ': ';
    r.sit.forEach(l => assert.ok(l.knee > 0.8 && l.foot > 0.7, who + 'sitting, the knee is ahead and the foot hangs below it ' + JSON.stringify(l)));
    assert.ok(r.seat.drop >= 0 && r.seat.hips >= 0.4 && r.seat.hips <= r.seat.stands + 0.001 && r.seat.foot > -0.04 && (r.seat.hips < 0.45 || r.seat.foot < 0.04), who + 'seated, the hips are at the seat and the feet on the floor, never under it ' + JSON.stringify(r.seat));
    assert.ok(r.walk.front > 0.25 && r.walk.back < -0.25, who + 'one foot to the front, the other to the back ' + JSON.stringify(r.walk));
    r.walk.swing.forEach(s => assert.ok(s > 0.35 && s < 0.7, who + 'the step is shorter than the 0.85 asked: ' + s));
    assert.ok(r.walk.heel > 0.05, who + 'the heel of the leg behind comes up ' + r.walk.heel);
  }
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('CA-6: the basket stays in the hand, and the face turns with the handle of the head', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await open();
  const m = await pg.evaluate(() => {
    const T = Stage3D.THREE, c = Characters3D.build('cook'), u = c.userData, out = { held: u.arms[1].children.length, far: [] };
    for (const x of [0, -0.9, -1.7]) {
      u.arms[1].rotation.x = x; c.updateMatrixWorld(true);
      const basket = new T.Box3().setFromObject(u.arms[1].children[0]), hand = bone(c, 'LeftHand').lerp(bone(c, 'LeftHand_End'), 0.5);
      out.far.push(basket.distanceToPoint(hand) / u.hand);
    }
    const nose = () => { c.updateMatrixWorld(true); return bone(c, 'headfront'); };
    u.head.rotation.set(0, 0, 0); const a = nose(), middle = u.head.getWorldPosition(new T.Vector3()); u.head.rotation.y = 0.6; const b = nose();
    out.turn = (b.x - a.x) / (a.z - middle.z); out.kept = Math.abs(b.y - a.y) / u.r;
    // the head of the picture (not skinned) goes with the same handle
    out.head = u.head.children.filter(o => o.isMesh).length;
    return out;
  });
  assert.equal(m.held, 1, 'the basket hangs from the handle of the arm');
  m.far.forEach((d, i) => assert.ok(d < 0.12, 'the basket is at the hand (pose ' + i + '): ' + d));
  assert.ok(Math.abs(m.turn - Math.sin(0.6)) < 0.12 && m.kept < 0.05, 'the face turns with the handle: ' + JSON.stringify(m));
  assert.ok(m.head >= 1, 'the head is carried by its handle');
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('CA-7: a prize hat sits on the head without covering the eyes, and the apron takes the colour of the prize', { timeout: 180000 }, async () => {
  const { ctx, pg, erros } = await open();
  const hats = await pg.evaluate(async hats => {
    const T = Stage3D.THREE, out = [], spots = c => { const u = c.userData, m = u.head.getWorldPosition(new T.Vector3()), r = u.r; return [[-0.3, -0.05], [0.3, -0.05], [0, -0.3], [-0.3, -0.25], [0.3, -0.25]].map(([x, y]) => new T.Vector3(m.x + x * r, m.y + y * r, m.z)); };
    // the same frame for every hat, around the head: a face is full of detail, and another frame would move the points
    const plain = dress('none'); plain.updateMatrixWorld(true); const at = plain.userData.head.getWorldPosition(new T.Vector3()), frame = [at.x, at.y + plain.userData.r, plain.userData.r * 3.2];
    const see0 = await photo(plain, 420, frame), face0 = spots(plain).map(p => see0(p, 2));
    for (const hat of hats) {
      const c = dress(hat), u = c.userData; c.updateMatrixWorld(true);
      const piece = u.head.children[u.head.children.length - 1], box = new T.Box3().setFromObject(piece), top = new T.Box3().setFromObject(u.head.children[0]).max.y, see = await photo(c, 420, frame);
      out.push({ hat, model: u.model, pieces: u.head.children.length, low: (box.min.y - top) / u.r, high: (box.max.y - top) / u.r, wide: (box.max.x - box.min.x) / (2 * u.r), face: spots(c).map((p, i) => { const a = see(p, 2), b = face0[i]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); }) });
    }
    const chef = dress('hat-chef'); return { out, chef: { model: chef.userData.model, pieces: chef.userData.head.children.length }, none: { model: plain.userData.model, pieces: plain.userData.head.children.length } };
  }, HATS);
  assert.deepEqual(hats.chef, { model: 'cook', pieces: 1 }, 'the tall hat is the one of the model');
  assert.deepEqual(hats.none, { model: 'cook-bare', pieces: 1 }, 'no hat: the bare-headed model');
  for (const h of hats.out) {
    assert.equal(h.model, 'cook-bare', h.hat + ' goes on the bare-headed model'); assert.equal(h.pieces, 2, h.hat + ' is one piece on the head');
    assert.ok(h.low < -0.03, h.hat + ' touches the head (does not float): ' + h.low.toFixed(2));
    assert.ok(h.high > 0.1 && h.high < 1.6, h.hat + ' stands above the head: ' + h.high.toFixed(2));
    assert.ok(h.wide > 0.4 && h.wide < 1.9, h.hat + ' has the size of the head: ' + h.wide.toFixed(2));
    h.face.forEach((d, i) => assert.ok(d < 36, h.hat + ' leaves the face as it is (place ' + i + '): ' + d.toFixed(0)));
  }
  const aprons = await pg.evaluate(async ids => {
    const T = Stage3D.THREE, out = {};
    for (const id of ['apron-white'].concat(ids)) for (const hat of ['hat-chef', 'hat-crown']) {
      const c = dress(hat, id), see = await photo(c, 420), hips = bone(c, 'Hips'), chest = bone(c, 'Spine');
      // on the bib (between the hips and the chest) and on the skirt of the apron (below the hips, beside the pocket)
      // 25 points around each place: an apron with dots has cloth and dots
      const around = (x, y) => { const all = [], d = c.userData.r * 0.045; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) all.push(see(new T.Vector3(x + i * d, y + j * d, 0), 1)); return all; };
      out[id + ' ' + hat] = { bib: around(hips.x, hips.y + (chest.y - hips.y) * 0.75), skirt: around(hips.x + c.userData.r * 0.32, hips.y - (chest.y - hips.y) * 0.9), shirt: see(bone(c, 'LeftArm'), 2) };
    }
    return out;
  }, Object.keys(APRONS));
  const hue = (c, t) => { const m = v => v.map(x => x - (v[0] + v[1] + v[2]) / 3), a = m(c), b = m(t), n = v => Math.hypot(v[0], v[1], v[2]) || 1; return (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / n(a) / n(b); };
  const grey = c => Math.max(...c) - Math.min(...c), isWhite = c => grey(c) < 40 && Math.min(...c) > 150, share = (all, f) => all.filter(f).length / all.length;
  for (const hat of ['hat-chef', 'hat-crown']) {
    const white = aprons['apron-white ' + hat];
    for (const place of ['bib', 'skirt']) assert.ok(share(white[place], isWhite) >= 0.8, 'the white apron is white (' + hat + ', ' + place + '): ' + share(white[place], isWhite));
    for (const [id, rgb] of Object.entries(APRONS)) {
      const a = aprons[id + ' ' + hat], dyed = c => grey(c) > 45 && hue(c, rgb) > 0.85;
      for (const place of ['bib', 'skirt']) assert.ok(share(a[place], dyed) >= (id === 'apron-dots' ? 0.4 : 0.7), id + ' has its colour (' + hat + ', ' + place + '): ' + share(a[place], dyed) + ' ' + a[place][12].map(Math.round));
      if (id === 'apron-dots') assert.ok(share(a.bib.concat(a.skirt), isWhite) >= 0.04 && share(a.bib.concat(a.skirt), isWhite) < 0.5, 'the apron with dots has white dots: ' + share(a.bib.concat(a.skirt), isWhite));
      else assert.ok(share(a.bib, isWhite) < 0.1, id + ' has no white left on the bib: ' + share(a.bib, isWhite));
      assert.ok(Math.abs(a.shirt[0] - white.shirt[0]) + Math.abs(a.shirt[1] - white.shirt[1]) + Math.abs(a.shirt[2] - white.shirt[2]) < 30, id + ' leaves the shirt as it was (' + hat + ')');
    }
  }
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('CA-8: without the models every person is built in code; with one missing, only that one', { timeout: 120000 }, async () => {
  const a = await open('&semmodelos');
  const none = await a.pg.evaluate(names => ({ ready: People3D.nomes(), state: People3D.estado(), people: names.map(n => { const u = Characters3D.build(n).userData; return [n, u.model || null, !!u.face, u.arms.length]; }) }), PEOPLE);
  assert.deepEqual(none.ready, []); assert.equal(none.state, 'ready');
  for (const [n, model, face, arms] of none.people) { assert.equal(model, null, n + ' is built in code'); assert.ok(face && arms === 2, n + ' has the face and the arms of the body built in code'); }
  assert.deepEqual(clean(a.erros), []); await a.ctx.close();

  const ctx = await (await abrir({ width: 500, height: 500 })).ctx, pg = ctx.pages()[0], thrown = [];
  pg.on('pageerror', e => thrown.push(e.message));
  await ctx.route('**/people/cook.glb', r => r.abort()); await ctx.route('**/people/mamae.webp', r => r.abort());
  await pg.reload(); await pg.waitForFunction(() => window.Characters3D && window.People3D); await pg.evaluate(() => People3D.pronto);
  const one = await pg.evaluate(() => ({ ready: People3D.nomes().length, cook: Characters3D.build('cook').userData.model || null, mamae: Characters3D.build('mamae').userData.model || null, papai: Characters3D.build('papai').userData.model, bare: (() => { window.CozinhaLook = { hat: 'hat-crown' }; const m = Characters3D.build('cook').userData.model; window.CozinhaLook = null; return m; })() }));
  assert.deepEqual(one, { ready: 11, cook: null, mamae: null, papai: 'papai', bare: 'cook-bare' }, 'only who lost a file is built in code');
  assert.deepEqual(thrown, [], 'nothing thrown'); await ctx.close();
});

test('CA-8: a device without 3D asks for no file of the models', { timeout: 60000 }, async () => {
  const asked = [];
  const r = await abrir({ width: 500, height: 500 }, null, () => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind) { return /webgl/.test(kind) ? null : get.apply(this, arguments); }; });
  r.pg.on('request', q => { if (/\/people\//.test(q.url())) asked.push(q.url()); });
  await r.pg.reload(); await r.pg.waitForFunction(() => window.People3D); await r.pg.evaluate(() => People3D.pronto);
  assert.equal(await r.pg.evaluate(() => Stage3D.supported()), false, 'this page has no 3D');
  assert.deepEqual(asked, []); assert.deepEqual(await r.pg.evaluate(() => People3D.nomes()), []);
  await r.ctx.close();
});

test('M5: the button of the entry waits for the models before the game goes on', { timeout: 60000 }, async () => {
  const r = await abrir({ width: 500, height: 700 }), pg = r.pg;
  await r.ctx.route('**/people/*.glb', async q => { await new Promise(ok => setTimeout(ok, 1500)); q.continue(); });
  await pg.reload(); await pg.waitForFunction(() => window.People3D && document.getElementById('btEntrar'));
  assert.equal(await pg.evaluate(() => People3D.estado()), 'loading', 'the models are still on their way');
  await pg.click('#btEntrar');
  // CA-16: while it waits the button shows a drawn sign of work (no new text), still when less motion is asked (the tests ask for it)
  const sign = await pg.evaluate(() => { const b = document.getElementById('btEntrar'), s = getComputedStyle(b, '::after'); return { waits: b.classList.contains('esperando'), content: s.content, w: parseFloat(s.width), h: parseFloat(s.height), shown: s.display !== 'none' && +s.opacity > 0.5, paint: s.backgroundImage, moves: s.animationName }; });
  assert.ok(sign.waits, 'the button waits');
  assert.ok(sign.content !== 'none' && sign.shown && sign.w >= 30 && sign.h >= 8 && sign.paint !== 'none', 'the waiting button shows a sign of work: ' + JSON.stringify(sign));
  assert.equal(sign.moves, 'none', 'with less motion asked the sign stands still');
  await pg.waitForSelector('#menu.ativa', { timeout: 8000 });
  assert.equal(await pg.evaluate(() => getComputedStyle(document.getElementById('btEntrar'), '::after').content), 'none', 'the sign leaves with the wait');
  assert.equal(await pg.evaluate(() => People3D.estado()), 'ready', 'the menu comes with the models ready');
  assert.equal((await pg.evaluate(() => People3D.nomes())).length, 13);
  await r.ctx.close();
});

test('M5: models that never arrive hold the entry for 5 seconds at most, and the people come built in code', { timeout: 60000 }, async () => {
  const r = await abrir({ width: 500, height: 700 }), pg = r.pg, thrown = [];
  pg.on('pageerror', e => thrown.push(e.message));
  await r.ctx.route('**/people/*.glb', () => {});
  await pg.reload(); await pg.waitForFunction(() => window.People3D && window.Characters3D && document.getElementById('btEntrar'));
  const t0 = Date.now(); await pg.click('#btEntrar');
  assert.equal(await pg.evaluate(() => document.getElementById('btEntrar').classList.contains('esperando') && !document.getElementById('menu').classList.contains('ativa')), true, 'the button waits');
  await pg.waitForSelector('#menu.ativa', { timeout: 9000 }); const took = Date.now() - t0;
  assert.ok(took > 4000 && took < 7500, 'the wait ends at 5 seconds: ' + took);
  assert.equal(await pg.evaluate(() => Characters3D.build('cook').userData.model || null), null, 'the cook is built in code');
  assert.deepEqual(thrown, []); await r.ctx.close();
});

// found by looking at the pictures of the first build: the neighbour, taller as a model, had her head behind her own balloon
for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1024, 768], [1920, 1080]]) test('CA-14 ' + w + '×' + h + ': at the neighbour, her face is whole and her balloon is not over it', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: w, height: h }, { hasTouch: true }); await pg.goto(pg.url() + '&vila3d&lugar3d');
  await pg.waitForFunction(() => window.People3D); await pg.evaluate(() => People3D.pronto); await comecar(pg, 'medio', 'bolo-cenoura');
  await pg.evaluate(() => document.querySelector('[data-lugar="vizinha"]').click()); await pg.waitForSelector('#lugar.ativa', { timeout: 30000 });
  await pg.waitForFunction(() => { const m = window.Places3D && Places3D.medir(); return m && m.rest && m.other; }, null, { timeout: 15000 }); await pg.waitForTimeout(900);
  const m = await pg.evaluate(() => {
    const s = Places3D.medir(), host = document.querySelector('#lugar canvas').getBoundingClientRect(), f = s.other.box, out = { part: s.other.part, face: f, w: s.w, h: s.h, over: [] };
    for (const el of document.querySelectorAll('#lugar .balao, #lugar .pedido, #lugar .favores, #lugar button')) { const r = el.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden' || +getComputedStyle(el).opacity < 0.1) continue;
      const ix = Math.min(f[2], r.right - host.left) - Math.max(f[0], r.left - host.left), iy = Math.min(f[3], r.bottom - host.top) - Math.max(f[1], r.top - host.top); if (ix > 0 && iy > 0) out.over.push((el.className || el.id) + ' ' + (ix * iy / ((f[2] - f[0]) * (f[3] - f[1]))).toFixed(2)); }
    // the balloon over the cook (found by the independent review: on a small upright phone it hid both heads)
    const bl = document.querySelector('#lugar .balao').getBoundingClientRect(), k = s.cook, kx = Math.min(k[2], bl.right - host.left) - Math.max(k[0], bl.left - host.left), ky = Math.min(k[3], bl.bottom - host.top) - Math.max(k[1], bl.top - host.top);
    out.onCook = kx > 0 && ky > 0 ? kx * ky / ((k[2] - k[0]) * (k[3] - k[1])) : 0;
    out.balloon = !!document.querySelector('#lugar .balao') && document.querySelector('#lugar .balao').getBoundingClientRect().height > 0; return out;
  });
  assert.ok(m.balloon, 'the balloon is on the page');
  assert.ok(m.part >= 0.9, 'her head shows: ' + m.part.toFixed(2));
  assert.ok(m.face[0] >= 0 && m.face[1] >= 0 && m.face[2] <= m.w && m.face[3] <= m.h, 'her head is inside the scene: ' + m.face + ' of ' + m.w + '×' + m.h);
  // on the smallest upright phone the balloon and the seven cards leave a strip of about 120 points for the two of them: the heads
  // are small there (game PENDENCIAS 53), but they show; everywhere else the head is at least 6 % of the smaller side
  assert.ok(m.face[3] - m.face[1] >= Math.min(m.w, m.h) * (h <= 640 && w < h ? 0.04 : 0.06), 'her head is not tiny: ' + (m.face[3] - m.face[1]));
  assert.deepEqual(m.over.filter(o => +o.split(' ').pop() > 0.1), [], 'over her face');
  assert.ok(m.onCook <= 0.05, 'the balloon covers ' + Math.round(m.onCook * 100) + ' % of the cook');
  assert.deepEqual(clean(erros), []); await ctx.close();
});

// CA-15 (seen in the pictures of the first build): at the counter the modelled cook stands behind it. His body went through
// the top of the counter and he looked like a bust resting on it.
for (const [w, h] of [[1024, 768], [390, 844]]) test('CA-15 ' + w + '×' + h + ': in a recipe step the modelled cook stands behind the counter, not through its top', { timeout: 120000 }, async () => {
  const { open3d } = require('./passo3d-abrir.js'), { fazerPasso } = require('./navegador.js');
  const r = await open3d({ width: w, height: h }, 'panqueca', 'medio', 'reduce', 1), pg = r.pg; let seen = 0;
  for (let k = 0; k < 4; k++) {
    await pg.waitForFunction(() => { const j = Cozinha.jogo(); return Cozinha.atual() === 'cozinha' && j.cz.fase === 'utensilio'; });
    const click = pg.click.bind(pg); let first = true, m = null;
    pg.click = async (sel, o) => { const x = await click(sel, o); if (!first) return x; first = false; await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao'); if (await pg.evaluate(() => !!(window.Steps3D && Steps3D.estado()))) { await pg.waitForFunction(() => Steps3D.estado().quadros > 2); m = await pg.evaluate(() => Steps3D.corpo()); } return x; };
    await fazerPasso(pg); pg.click = click; if (!m) continue; seen++;
    assert.ok(m.modelo, 'the cook of the step is the modelled one');
    assert.ok(m.bancada < -2 && m.bancada > -3, 'the back edge of the counter top: ' + m.bancada);
    for (const [name, z] of m.ossos) assert.ok(z <= m.bancada - 0.3, 'step ' + k + ': ' + name + ' at z ' + z.toFixed(2) + ' is over the counter (its back edge is at ' + m.bancada + ')');
    assert.equal(m.ossos.length, 3);
  }
  assert.ok(seen >= 3, 'steps measured: ' + seen); assert.deepEqual(clean(r.erros), []); await r.ctx.close();
});

// CA-18 (found by the independent review): in the shops the keeper, taller as a model, had the name of a product over the face
// on upright screens. Whatever the page paints over the scene stays off the face of the keeper, and the face is whole.
for (const [w, h] of [[390, 844], [360, 640], [412, 915], [768, 1024], [844, 390], [1024, 768]]) test('CA-18 ' + w + '×' + h + ': in the shops the face of the keeper is whole and nothing of the page is over it', { timeout: 180000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: w, height: h }, { hasTouch: true }); await pg.goto(pg.url() + '&vila3d&lugar3d');
  await pg.waitForFunction(() => window.People3D); await pg.evaluate(() => People3D.pronto); await comecar(pg, 'medio', 'bolo-cenoura');
  const bad = [];
  for (const id of ['mercado', 'feira', 'padaria']) {
    await pg.evaluate(i => document.querySelector('[data-lugar="' + i + '"]').click(), id); await pg.waitForSelector('#lugar.ativa', { timeout: 30000 });
    await pg.waitForFunction(i => { const m = window.Places3D && Places3D.estado() && Places3D.estado().lugar === i && Places3D.medir(); return m && m.rest && m.other; }, id, { timeout: 15000 }); await pg.waitForTimeout(1200);
    const m = await pg.evaluate(() => {
      const s = Places3D.medir(), host = document.querySelector('#lugar canvas').getBoundingClientRect(), f = s.other.box, out = { part: s.other.part, face: f, w: s.w, h: s.h, over: [] }, area = (f[2] - f[0]) * (f[3] - f[1]);
      const hit = (r, what) => { const ix = Math.min(f[2], r.right - host.left) - Math.max(f[0], r.left - host.left), iy = Math.min(f[3], r.bottom - host.top) - Math.max(f[1], r.top - host.top); if (ix > 0 && iy > 0 && ix * iy / area > 0.1) out.over.push(what + ' ' + (ix * iy / area).toFixed(2)); };
      document.querySelectorAll('#lugar *').forEach(e => {
        if (e.tagName === 'CANVAS' || e.querySelector('canvas')) return; const st = getComputedStyle(e); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity < 0.1) return;
        // a painted box counts whole; an element that only holds words counts where the words are
        if (st.backgroundColor !== 'rgba(0, 0, 0, 0)' || st.backgroundImage !== 'none') return hit(e.getBoundingClientRect(), (e.className || e.tagName) + ' "' + e.textContent.trim().slice(0, 20) + '"');
        if (st.color === 'rgba(0, 0, 0, 0)') return;
        e.childNodes.forEach(n => { if (n.nodeType !== 3 || !n.textContent.trim()) return; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 2 && r.height > 2) hit(r, 'words "' + n.textContent.trim().slice(0, 20) + '"'); });
      }); return out;
    });
    if (!(m.part >= 0.9)) bad.push(id + ': ' + Math.round(m.part * 100) + ' % of the head of the keeper shows');
    if (!(m.face[0] >= 0 && m.face[1] >= 0 && m.face[2] <= m.w && m.face[3] <= m.h)) bad.push(id + ': the head is cut by the scene: ' + m.face);
    if (m.over.length) bad.push(id + ': over the face: ' + m.over.join(', '));
    await pg.click('#lugar .voltar'); await pg.waitForSelector('#mapa.ativa');
  }
  assert.deepEqual(bad, []); assert.deepEqual(clean(erros), []); await ctx.close();
});

// CA-19 (found by the independent review): on a lying phone the end of the wall of the kitchen showed at the side of the picture
// in some steps, since the wall stands further back. In every step the wall goes past both sides of the picture.
for (const rec of ['pizza', 'vitamina']) test('CA-19 844×390 ' + rec + ': the wall and the counter of the kitchen go past both sides of the picture in every step', { timeout: 240000 }, async () => {
  const { open3d } = require('./passo3d-abrir.js'), { fazerPasso } = require('./navegador.js');
  const r = await open3d({ width: 844, height: 390 }, rec, 'medio', 'reduce', 1), pg = r.pg, bad = []; let seen = 0;
  const n = await pg.evaluate(() => Cozinha.jogo().passos.length);
  for (let k = 0; k < n; k++) {
    await pg.waitForFunction(() => { const j = Cozinha.jogo(); return Cozinha.atual() === 'cozinha' && j.cz.fase === 'utensilio'; });
    const click = pg.click.bind(pg); let first = true, m = null;
    pg.click = async (sel, o) => { const x = await click(sel, o); if (!first) return x; first = false; await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao'); if (await pg.evaluate(() => !!(window.Steps3D && Steps3D.estado()))) { await pg.waitForFunction(() => Steps3D.estado().quadros > 2); m = await pg.evaluate(() => ({ ends: Steps3D.parede(), kind: Steps3D.estado().acao })); } return x; };
    await fazerPasso(pg); pg.click = click; if (!m) continue; seen++;
    // six points of the wall, then six of the top of the counter: three at the left end, three at the right end
    assert.equal(m.ends.length, 12);
    m.ends.forEach((x, i) => { const left = i % 6 < 3; if (left ? x > -1.02 : x < 1.02) bad.push('step ' + k + ' (' + m.kind + '): the ' + (left ? 'left' : 'right') + ' end of the ' + (i < 6 ? 'wall' : 'counter') + ' is at ' + x.toFixed(2) + ' of the picture'); });
  }
  assert.ok(seen >= n - 1, 'steps measured: ' + seen + ' of ' + n); assert.deepEqual(bad, []); assert.deepEqual(clean(r.erros), []); await r.ctx.close();
});
