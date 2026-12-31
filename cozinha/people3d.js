// Mão na Massa — the people of the game as modelled characters (spec docs/specs/mao-na-massa-bonecos-modelados.md).
// Each one is two files: people/<name>.glb (shape and skeleton) and people/<name>.webp (its paint).
// A body made here obeys the same commands as the bodies built in code (characters3d.js): the scenes turn the same
// handles (userData.legs, arms, head, body, shadow) and, before every drawing, the skeleton follows the handles.
// A model that did not arrive is simply not offered: who asks gets nothing and builds the body made in code.
import { THREE, footShadow, bake, supported } from './stage3d.js';
import { GLTFLoader } from '/motor-pixel/1.0/libs/three-addons/loaders/GLTFLoader.js';

const V3 = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4;
/* The people. tall: how high the top of the model stands in the game, in the measures of the scenes (the cook built in
   code is 2.4 with the hat, and nobody but the baby stands lower than before); the cook with the hat has the same body
   as the one without. skull: the top of the
   head without the hat, in the measures of the file. mouth: [how far up between the neck and the top of the head, how
   far to the front between the middle of the head and the tip of the face]. apron: the model has a map of its apron
   (people/<name>-apron.webp: red = the cloth, green = the dots of the dotted one, blue = the pocket). */
export const PEOPLE = {
  cook: { tall: 2.55, skull: 1.165, mouth: [0.2, 0.78], apron: true },
  'cook-bare': { tall: 2.39, mouth: [0.2, 0.86], apron: true },
  irma: { tall: 2.33, mouth: [0.2, 0.86] },
  irmao: { tall: 2.55, mouth: [0.2, 0.86] },
  bebe: { tall: 1.6, mouth: [0.2, 0.86] },
  mamae: { tall: 2.7, mouth: [0.2, 0.86] },
  papai: { tall: 2.86, mouth: [0.2, 0.86] },
  'vovo-a': { tall: 2.5, mouth: [0.2, 0.86] },
  'vovo-o': { tall: 2.6, mouth: [0.2, 0.86] },
  cida: { tall: 2.5, mouth: [0.2, 0.86] },
  mercado: { tall: 2.8, mouth: [0.2, 0.86] },
  padaria: { tall: 2.75, mouth: [0.2, 0.86] },
  feira: { tall: 2.7, mouth: [0.2, 0.86] }
};
// the hand of the bodies built in code hangs this far below the shoulder: what a hand holds was drawn for it
export const OLD_HAND = 0.385;
// the hips of the body built in code stand this high: a modelled body, with longer legs, sits `drop` lower, down to that
// height or, if its shins are longer than that, until its feet rest on the floor
export const OLD_HIP = 0.42;
// seated as the scenes ask (the thigh a little short of level), the knee is this much of the thigh below the hip
const KNEE_LOW = 0.12;
// how much of the weight of a point must be of the head for the point to belong to the head
const OF_HEAD = 0.98, HEAD_BONES = ['Head', 'head_end', 'headfront'];
// an arm stretches at most this much, and folds down to this much of its length
const STRETCH = 1.4, FOLD = 0.32;
// a leg swings this much of what its handle asks, until the angle of sitting (SIT), and the heel comes up this much behind
const STRIDE = 0.6, SIT = 0.9, HEEL = 0.5;
const DOWN = new V3(0, -1, 0), X = new V3(1, 0, 0);

const models = {};
let state = 'loading';
const base = new URL('./people/', import.meta.url).href;

function prepare(name, gltf, texture) {
  const root = gltf.scene; root.updateMatrixWorld(true);
  let mesh = null; root.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  if (!mesh) throw new Error('no skin in ' + name);
  const sk = mesh.skeleton, geo = mesh.geometry, info = PEOPLE[name];
  // parents first
  const order = []; (function walk(b) { if (b.isBone && sk.bones.indexOf(b) >= 0) order.push(sk.bones.indexOf(b)); b.children.forEach(walk); })(root);
  const bones = order.map(i => sk.bones[i]), at = n => bones.findIndex(b => b.name === n), inverses = order.map(i => sk.boneInverses[i]);
  const rest = bones.map(b => b.matrixWorld.clone()), parent = bones.map(b => bones.indexOf(b.parent));
  const local = rest.map((m, i) => parent[i] < 0 ? m.clone() : rest[parent[i]].clone().invert().multiply(m));
  const pos = rest.map(m => new V3().setFromMatrixPosition(m)), quat = rest.map(m => new Q().setFromRotationMatrix(m));
  // from the numbers of the file to the places of the model at rest
  const D = rest[0].clone().multiply(inverses[0]).multiply(mesh.bindMatrix);
  // the skin of the file names the bones in its own order
  const P = geo.attributes.position, SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, isHead = new Uint8Array(P.count);
  const headBones = new Set(HEAD_BONES.map(n => sk.bones.findIndex(b => b.name === n)));
  const v = new V3(), box = new THREE.Box3(), raw = new THREE.Box3();
  let top = -1e9;
  for (let i = 0; i < P.count; i++) {
    let w = 0; for (let c = 0; c < 4; c++) if (headBones.has(SI.getComponent(i, c))) w += SW.getComponent(i, c);
    v.fromBufferAttribute(P, i); const y = v.clone().applyMatrix4(D).y; if (y > top) top = y;
    if (w >= OF_HEAD) { isHead[i] = 1; raw.expandByPoint(v); box.expandByPoint(v.clone().applyMatrix4(D)); }
  }
  const index = geo.index, head = [], body = [];
  for (let i = 0; i < index.count; i += 3) { const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2); (isHead[a] && isHead[b] && isHead[c] ? head : body).push(a, b, c); }
  const part = (list, skinned) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', geo.attributes.normal); g.setAttribute('uv', geo.attributes.uv);
    if (skinned) { g.setAttribute('skinIndex', SI); g.setAttribute('skinWeight', SW); }
    g.setIndex(list); return g;
  };
  const headGeo = part(head, false), bodyGeo = part(body, true);
  // the box of a part must be the box of its own points, not of all the points of the file
  headGeo.boundingBox = raw.clone(); headGeo.boundingSphere = raw.getBoundingSphere(new THREE.Sphere());
  texture.flipY = false; texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
  const k = info.tall / top, neck = pos[at('Head')], skull = info.skull || top, front = pos[at('headfront')];
  const middle = new V3(neck.x, (neck.y + skull) / 2, neck.z);
  const side = s => {
    const n = s < 0 ? 'Right' : 'Left', U = at(n + 'Arm'), F = at(n + 'ForeArm'), H = at(n + 'Hand'), E = at(n + 'Hand_End'), T = at(n + 'UpLeg'), S = at(n + 'Leg'), A = at(n + 'Foot');
    return { U, F, H, T, S, A, upper: pos[U].distanceTo(pos[F]), fore: pos[F].distanceTo(pos[H]), palm: pos[H].distanceTo(pos[E]) / 2, thigh: pos[T].distanceTo(pos[S]), shin: pos[S].distanceTo(pos[A]),
      dirU: pos[F].clone().sub(pos[U]).normalize(), dirF: pos[H].clone().sub(pos[F]).normalize(), dirT: pos[S].clone().sub(pos[T]).normalize(), dirS: pos[A].clone().sub(pos[S]).normalize() };
  };
  return { name, k, bones: bones.map(b => b.name), parent, local, pos, quat, inverses, bind: mesh.bindMatrix.clone(), D, headGeo, bodyGeo, texture, tints: {},
    middle, skull, r: (skull - neck.y) / 2, front: front.z - middle.z, box, top, iHead: at('Head'), iChest: at('Spine01'), iHips: at('Hips'), sides: [side(-1), side(1)], info };
}

function one(name) {
  const loader = new GLTFLoader(), paint = new THREE.TextureLoader();
  // without the map of its apron a cook still comes, with the apron as painted
  const map = PEOPLE[name].apron ? new THREE.ImageLoader().loadAsync(base + name + '-apron.webp').catch(() => null) : null;
  return Promise.all([loader.loadAsync(base + name + '.glb'), paint.loadAsync(base + name + '.webp'), map]).then(([gltf, texture, apron]) => { models[name] = prepare(name, gltf, texture); models[name].apron = apron; }, () => { /* this one stays built in code */ });
}
// the models are fetched only where there is 3D to show them
export const ready = (supported() && !/[?&]semmodelos\b/.test(location.search) ? Promise.all(Object.keys(PEOPLE).map(one)) : Promise.resolve()).then(() => { state = 'ready'; return Object.keys(models); });
export function has(name) { return !!models[name]; }

// ---------- the paint of a model, as it came or with a piece of it in another colour ----------
/* tint: { key, paint(points of the picture, points of the map of the apron) } changes the picture of the model, point by
   point (four numbers a point in both); one picture per key and model, made the first time it is asked for */
function material(M, tint) {
  const key = tint && M.apron ? tint.key : '';
  if (!M.tints[key]) {
    let map = M.texture;
    if (key) {
      const img = M.texture.image, w = img.width, h = img.height, sheet = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const c = sheet(), x = c.getContext('2d'), c2 = sheet(), x2 = c2.getContext('2d'); x.drawImage(img, 0, 0, w, h); x2.drawImage(M.apron, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h); tint.paint(d.data, x2.getImageData(0, 0, w, h).data); x.putImageData(d, 0, 0);
      map = new THREE.CanvasTexture(c); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    }
    M.tints[key] = new THREE.MeshLambertMaterial({ map });
  }
  return M.tints[key];
}

// ---------- a body ----------
const W = [], scratch = { m: new M4(), n: new M4(), q: new Q(), q2: new Q(), a: new V3(), b: new V3(), c: new V3(), d: new V3(), e: new V3(), s: new V3(), one: new V3(1, 1, 1) };
for (let i = 0; i < 64; i++) W.push(new M4());

/* opts: hold(group) adds what the hand of the basket holds, drawn for the hand of the bodies built in code;
   tint: another paint (see material) */
export function make(name, opts) {
  const M = models[name]; if (!M) return null;
  opts = opts || {}; const k = M.k, g = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(k); g.add(inner);
  const mat = material(M, opts.tint);
  const bones = M.bones.map(n => { const b = new THREE.Bone(); b.name = n; b.matrixAutoUpdate = false; return b; });
  M.parent.forEach((p, i) => { bones[i].matrix.copy(M.local[i]); (p < 0 ? inner : bones[p]).add(bones[i]); });
  const skin = new THREE.SkinnedMesh(M.bodyGeo, mat); skin.frustumCulled = false; skin.castShadow = true; inner.add(skin);
  skin.bind(new THREE.Skeleton(bones, M.inverses), M.bind);
  // the handles of the scenes, at the joints of this body
  const at = p => new V3().copy(p).multiplyScalar(k);
  const head = new THREE.Group(); head.position.copy(at(M.middle));
  const face = new THREE.Mesh(M.headGeo, mat); face.castShadow = true; face.matrixAutoUpdate = false;
  face.matrix.makeTranslation(-head.position.x, -head.position.y, -head.position.z).multiply(new M4().makeScale(k, k, k)).multiply(M.D); head.add(face);
  const arms = M.sides.map((S, i) => { const a = new THREE.Group(); a.position.copy(at(M.pos[S.U])); a.rotation.z = (i ? 1 : -1) * 0.28; return a; });
  const legs = M.sides.map(S => { const l = new THREE.Group(); l.position.copy(at(M.pos[S.T])); return l; });
  // the handle of the trunk is at the chest, the part that breathes
  const body = new THREE.Group(); body.position.copy(at(M.pos[M.iChest]));
  const shadow = footShadow(0.62);
  const hand = (M.sides[1].upper + M.sides[1].fore + M.sides[1].palm) * k, more = hand - OLD_HAND;
  if (opts.hold) { const held = new THREE.Group(); held.position.y = -more; opts.hold(held); bake(held); arms[1].add(held); }
  g.add(legs[0], legs[1], body, arms[0], arms[1], head, shadow);
  const mouth = new V3(0, (M.pos[M.iHead].y + (M.skull - M.pos[M.iHead].y) * M.info.mouth[0] - M.middle.y) * k, M.front * M.info.mouth[1] * k);
  g.userData = { legs, arms, head, body, shadow, baseY: 0, face: null, model: name, hand, more, drop: legs[0].position.y - Math.max(OLD_HIP, (M.sides[0].shin + M.sides[0].thigh * KNEE_LOW + M.pos[M.sides[0].A].y) * k), mouth, r: M.r * k, bones, skin, parts: [skin, face], M };
  g.updateMatrixWorld = function (force) { follow(this); THREE.Object3D.prototype.updateMatrixWorld.call(this, force); };
  return g;
}

// a turn that takes the direction a bone has at rest to another one, on top of how the bone lies at rest
function turned(out, restQuat, from, to) { return out.setFromUnitVectors(from, to).multiply(restQuat); }

/* The skeleton follows the handles. Everything here is in the measures of the file (the handles are k times bigger).
   An arm points where its handle points; with the handle shorter than 1 the elbow folds, longer than 1 the arm
   stretches. A leg points where its handle points; raised to the front past a sitting angle the shin hangs down, and
   swung to the back the heel comes up. The head is carried by its handle, whole. */
function follow(g) {
  const u = g.userData, M = u.M, k = M.k, n = M.bones.length, T = scratch, set = {};
  for (let s = 0; s < 2; s++) {
    const S = M.sides[s], arm = u.arms[s], leg = u.legs[s];
    // ----- the arm -----
    const dir = T.d.copy(DOWN).applyQuaternion(arm.quaternion).normalize(), long = Math.max(FOLD, Math.min(STRETCH, arm.scale.y)), grow = Math.max(1, long);
    const shoulder = new V3().copy(arm.position).divideScalar(k), a = S.upper * grow, b = S.fore * grow, reach = Math.min(long, 0.9995) * (S.upper + S.fore) * (long > 1 ? long / 0.9995 : 1);
    const along = (a * a - b * b + reach * reach) / (2 * reach), off = Math.sqrt(Math.max(0, a * a - along * along));
    // the elbow goes out, down and back
    const pole = T.e.set((s ? 1 : -1) * 0.5, -0.6, -0.6); pole.addScaledVector(dir, -pole.dot(dir)); if (pole.lengthSq() < 1e-6) pole.set(s ? 1 : -1, 0, 0); pole.normalize();
    const elbow = new V3().copy(shoulder).addScaledVector(dir, along).addScaledVector(pole, off), wrist = new V3().copy(shoulder).addScaledVector(dir, reach);
    const qU = turned(new Q(), M.quat[S.U], S.dirU, T.a.copy(elbow).sub(shoulder).normalize()), turnF = new Q().setFromUnitVectors(S.dirF, T.a.copy(wrist).sub(elbow).normalize());
    const size = new V3(1, grow, 1);
    set[S.U] = new M4().compose(shoulder, qU, size); set[S.F] = new M4().compose(elbow, new Q().copy(turnF).multiply(M.quat[S.F]), size); set[S.H] = new M4().compose(wrist, new Q().copy(turnF).multiply(M.quat[S.H]), T.one);
    // ----- the leg -----
    const asked = T.d.copy(DOWN).applyQuaternion(leg.quaternion).normalize(), wide = Math.acos(Math.max(-1, Math.min(1, -asked.y)));
    // a step: these legs are longer than the ones built in code, so they swing less for the same stride; sitting is whole
    const f = Math.max(0, Math.min(1, (wide - SIT) / 0.45)), sit = f * f * (3 - 2 * f), lift = wide * (STRIDE + (1 - STRIDE) * sit);
    const thigh = wide < 1e-4 ? asked : T.c.copy(DOWN).applyAxisAngle(T.e.crossVectors(DOWN, asked).normalize(), lift), shin = T.b.copy(thigh);
    if (thigh.z > 0) shin.lerp(DOWN, sit).normalize(); else if (thigh.z < 0) shin.applyAxisAngle(X, HEEL * Math.asin(Math.min(1, -thigh.z)));
    // a leg turns away from how it stands at rest (the legs of a model are not quite upright), so at rest nothing moves;
    // sitting, it goes where it is asked whatever its rest: thigh to the front, shin straight down (a model that
    // stands with the knees bent would otherwise sit with the knees up)
    const hip = new V3().copy(leg.position).divideScalar(k), turnT = new Q().setFromUnitVectors(DOWN, thigh), turnS = new Q().setFromUnitVectors(DOWN, shin);
    if (sit > 0) { turnT.slerp(new Q().setFromUnitVectors(S.dirT, thigh), sit); turnS.slerp(new Q().setFromUnitVectors(S.dirS, shin), sit); }
    const knee = new V3().copy(M.pos[S.S]).sub(M.pos[S.T]).applyQuaternion(turnT).add(hip), ankle = new V3().copy(M.pos[S.A]).sub(M.pos[S.S]).applyQuaternion(turnS).add(knee);
    set[S.T] = new M4().compose(hip, new Q().copy(turnT).multiply(M.quat[S.T]), T.one); set[S.S] = new M4().compose(knee, new Q().copy(turnS).multiply(M.quat[S.S]), T.one); set[S.A] = new M4().compose(ankle, new Q().copy(turnS).multiply(M.quat[S.A]), T.one);
  }
  // ----- the head: the bone goes where the handle takes the middle of the head -----
  const h = u.head, carry = T.m.compose(T.a.copy(h.position).divideScalar(k), h.quaternion, h.scale).multiply(T.n.makeTranslation(-M.middle.x, -M.middle.y, -M.middle.z));
  set[M.iHead] = new M4().multiplyMatrices(carry, new M4().compose(M.pos[M.iHead], M.quat[M.iHead], T.one));
  // ----- the chest breathes with the trunk of the scenes -----
  const breath = 1 + (u.body.scale.y - 1) * 2;
  for (let i = 0; i < n; i++) {
    const p = M.parent[i];
    if (set[i]) W[i].copy(set[i]); else { W[i].copy(M.local[i]); if (i === M.iChest && breath !== 1) W[i].scale(T.s.set(breath, breath, breath)); if (p >= 0) W[i].premultiply(W[p]); }
    const b = u.bones[i]; if (p < 0) b.matrix.copy(W[i]); else b.matrix.copy(T.m.copy(W[p]).invert()).multiply(W[i]);
  }
}

window.People3D = { estado: () => state, nomes: () => Object.keys(models), pronto: ready, tem: has };
