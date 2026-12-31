/* Mão na Massa — everybody who lives in the 3D scenes: the little cook, Dona Cida, the shop owners, hens, the cow Mimosa,
   fish and cars (specs docs/specs/mao-na-massa-3d.md and mao-na-massa-bonecos.md). Each one is a group standing on y = 0 and
   looking at +z, made of a few baked parts that move (body, head, arms, legs). walk(c, t) and idle(c, t) move them.
   A person is built by person(o): smooth turned body, arms with shoulder, cuff and thumb, legs that taper to round shoes, and a
   head whose face (face(head, o)) has big eyes with a shine, brows, nose, cheeks, ears and a smile. Two hidden pieces of the
   face cost no drawing until they show: the lids (a blink now and then, never with the animations off, never far away) and the
   open mouth (arms up). Nobody tells the face when: it looks at the clock and at the arms each time the head is drawn (lively).
   Built from parts: teste/personagens3d.test.js checks that nothing floats, is cut or leans off the axis, and
   teste/characters-look.test.js the face, the blink, the sizes and the number of drawings. */
import { THREE, box, soft, cyl, ball, cone, capsule, torus, glow, group, bake, footShadow, paint } from './stage3d.js';
import * as People from './people3d.js';

const SKIN = '#f3c19a', INK = '#3b2412', WOOD = '#c98a4b';

// ---------- smooth pieces (the shared ball and cylinder of the stage show their sides on a head or on a body) ----------
const SHAPES = {};
function piece(key, make, color, x, y, z) {
  const m = new THREE.Mesh(SHAPES[key] || (SHAPES[key] = make()), paint(color)); m.castShadow = m.receiveShadow = true;
  m.position.set(x || 0, y || 0, z || 0); m.userData.color = color; return m;
}
// a ball, or an egg when it is given three sizes; fine = with more sides than its size asks for (an eye seen up close)
export function orb(r, color, x, y, z, sx, sy, sz, fine) {
  const n = fine ? (fine.length ? fine : [16, 10]) : r > 0.3 ? [24, 16] : r >= 0.095 ? [11, 7] : r >= 0.025 ? [10, 6] : [6, 4], m = piece('o' + r + (fine ? 'f' + n : ''), () => new THREE.SphereGeometry(r, n[0], n[1]), color, x, y, z);
  if (sx) m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); return m;
}
// turned on a lathe: [[radius, height], ...] from the bottom up, rounded through the points; arc (radians) = only that much of
// the front, for an apron or a bib
export function turned(points, color, x, y, z, arc, sides) {
  const around = sides || 20;
  return piece('l' + points.join(';') + '|' + (arc || 0) + '|' + around, () => {
    const line = new THREE.SplineCurve(points.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(Math.round(points.length * (around > 20 ? 2.5 : 2))); line.forEach(p => { p.x = Math.max(0, p.x); });
    return arc && arc < 6.28 ? new THREE.LatheGeometry(line, Math.max(5, Math.round(around * arc / 6.283)), -arc / 2, arc) : new THREE.LatheGeometry(line, around);
  }, color, x, y, z);
}
// the upper half of a ball, standing on its flat side (a shoe on its sole)
export function dome(r, color, x, y, z, sx, sy, sz) { const big = r > 0.3, m = piece('d' + r, () => new THREE.SphereGeometry(r, big ? 24 : 14, big ? 8 : 6, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); return m; }
export function pill(r, len, color, x, y, z, thin) { return piece('p' + r + '|' + len + (thin ? 't' : ''), () => new THREE.CapsuleGeometry(r, len, thin ? 2 : 4, thin ? 6 : 10), color, x, y, z); }
// a ring lying flat around a trunk or a neck (a tie, a collar, a belt)
export const hoop = (r, t, color, y) => { const m = piece('h' + r + '|' + t, () => new THREE.TorusGeometry(r, t, 6, 20), color, 0, y, 0); m.rotation.x = Math.PI / 2; return m; };
// how wide a turned shape is at a height (to put a button or a pocket on it)
export const wide = (points, y) => { for (let i = 1; i < points.length; i++) { const a = points[i - 1], b = points[i]; if (y >= a[1] && y <= b[1] && b[1] > a[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return points[0][0]; };
// a point on the front of a turned shape: angle from the front (radians), height, how far out of the cloth
export const onto = (points, angle, y, out) => { const r = wide(points, y) + (out || 0); return [Math.sin(angle) * r, y, Math.cos(angle) * r]; };
const tone = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// several balls of hair: [x, y, z, radius, wide, tall, deep]
export const locks = (h, color, list) => list.forEach(([x, y, z, r, sx, sy, sz]) => h.add(orb(r, color, x, y, z, sx, sy, sz)));

// ---------- the face ----------
const FRONT = new THREE.Vector3(0, 0, 1);
// lay a piece on the ball of the head at (x, y) of its front, lifted off the skin and rolled around its own nose
function stick(m, r, x, y, lift, roll) {
  const n = new THREE.Vector3(x, y, Math.sqrt(Math.max(0.0001, r * r - x * x - y * y))).normalize();
  m.position.copy(n).multiplyScalar(r + (lift || 0)); m.quaternion.setFromUnitVectors(FRONT, n); if (roll) m.rotateZ(roll); return m;
}
/* opts: r (radius of the head), skin, cheek, nose, hair (color of the brows), lashes (true for girls and women), eye (size, 1),
   brows (false = none), freckles. It leaves on head.userData.face what the tests and the life of the face need:
   { r, eyes: [[x, y, z] x 2], shine: [[x, y, z] x 2], mouth: [x, y, z], lids, joy } in the measures of the head. */
// a thin bent line of a face (a brow, a smile, a lash): few sides, it is always small on the screen
const bent = (r, t, arc, color, x, y, z) => piece('b' + [r, t, arc].join(), () => new THREE.TorusGeometry(r, t, 6, Math.max(5, Math.round(arc * 4.4)), arc), color, x, y, z);
export function face(head, opts) {
  opts = opts || {}; const r = opts.r || 0.42, k = r / 0.42, skin = opts.skin || SKIN, big = (opts.eye || 1) * k, hair = opts.hair || INK;
  const lids = new THREE.Group(), joy = new THREE.Group(), info = { r, eyes: [], shine: [], lids, joy, mouth: null };
  for (const s of [-1, 1]) {
    const x = s * 0.37 * r, y = 0.075 * r, socket = stick(new THREE.Group(), r, x, y, -0.014 * k), lid = stick(new THREE.Group(), r, x, y, -0.014 * k);
    socket.add(orb(0.1, INK, 0, 0, 0, 0.72 * big, big, 0.36 * big, true), orb(0.06, '#5a3418', 0, -0.04 * big, 0.027 * big, 0.74 * big, 0.56 * big, 0.2 * big, [12, 6]));
    const shine = orb(0.031, '#ffffff', 0.03 * big, 0.046 * big, 0.031 * big, big, big, 0.3 * big); socket.add(shine, orb(0.025, '#ffffff', -0.028 * big, -0.05 * big, 0.04 * big, 0.56 * big, 0.56 * big, 0.2 * big, [8, 4]));
    if (opts.lashes) { const top = bent(0.074 * big, 0.011 * big, 2.3, INK, 0, 0.026 * big, 0.012 * big); top.rotation.z = (Math.PI - 2.3) / 2; top.scale.y = 1.12; socket.add(top); for (const a of [0.5, 0.95]) { const l = pill(0.009 * big, 0.035 * big, INK, s * Math.cos(a) * 0.088 * big, 0.026 * big + Math.sin(a) * 0.092 * big, 0.006 * big, true); l.rotation.z = -s * (Math.PI / 2 - a); socket.add(l); } }
    head.add(socket); socket.updateMatrix(); info.eyes.push(socket.position.toArray()); info.shine.push(shine.position.clone().setZ(shine.position.z + 0.012 * big).applyMatrix4(socket.matrix).toArray());
    // the lid: skin over the whole eye and the line of the closed eye
    const line = bent(0.058 * big, 0.0115 * big, 2.2, INK, 0, 0.012 * big, 0.05 * big); line.rotation.z = Math.PI + (Math.PI - 2.2) / 2;
    lid.add(orb(0.1, skin, 0, 0, 0, 0.82 * big, 1.1 * big, 0.56 * big), line); lids.add(lid);
    if (opts.brows !== false) { const b = bent(0.075 * k, 0.0145 * k, 1.25, hair, 0, -0.075 * k, 0); b.rotation.z = (Math.PI - 1.25) / 2; head.add(stick(group(b), r, s * 0.385 * r, 0.395 * r, 0.003, -s * 0.1)); }
    head.add(stick(orb(0.1, opts.cheek || '#f39a8c', 0, 0, 0, 0.8 * k, 0.51 * k, 0.16 * k), r, s * 0.62 * r, -0.25 * r, -0.004));
    head.add(orb(0.09, skin, s * r * 1.0, -0.03 * r, -0.02, 0.6 * k, k, 0.82 * k), orb(0.05, tone(skin, 0.86), s * r * 1.045, -0.03 * r, 0.012, 0.36 * k, 0.74 * k, 0.6 * k));
    if (opts.freckles) for (const [fx, fy] of [[0.5, -0.1], [0.6, -0.05], [0.68, -0.13]]) head.add(stick(orb(0.012, '#c98a5e', 0, 0, 0, k, k, 0.5 * k), r, s * fx * r, fy * r, 0));
  }
  head.add(stick(orb(0.04, opts.nose || tone(skin, 0.9), 0, 0, 0, 1.12 * k, 0.86 * k, 0.8 * k), r, 0, -0.07 * r, 0.004));
  // the smile: an arc with round ends; the open mouth of joy is drawn over it
  const arc = 2.5, smile = bent(0.094 * k, 0.0165 * k, arc, '#a33a3f', 0, 0, 0); smile.rotation.z = Math.PI + (Math.PI - arc) / 2;
  const lips = group(smile); for (const s of [-1, 1]) lips.add(orb(0.02, '#a33a3f', s * Math.sin(arc / 2) * 0.094 * k, -Math.cos(arc / 2) * 0.094 * k, 0, k));
  head.add(stick(lips, r, 0, -0.175 * r, 0.002));
  const open = stick(new THREE.Group(), r, 0, -0.305 * r, -0.012 * k); open.add(orb(0.1, '#8f2636', 0, 0, 0, 0.98 * k, 0.6 * k, 0.3 * k, true), orb(0.06, '#ff8a9a', 0, -0.03 * k, 0.012 * k, 0.95 * k, 0.5 * k, 0.4 * k));
  if (opts.teeth !== false) open.add(orb(0.06, '#ffffff', 0, 0.036 * k, 0.012 * k, 1.05 * k, 0.3 * k, 0.36 * k));
  joy.add(open); open.updateMatrix(); info.mouth = new THREE.Vector3(0, 0, 0.032 * k).applyMatrix4(open.matrix).toArray();
  bake(lids); bake(joy); lids.visible = joy.visible = false; head.add(lids, joy); head.userData.face = info; return info;
}
// the ball of the head with its face
export function skull(head, opts) { opts = opts || {}; const r = opts.r || 0.42; head.add(orb(0.42, opts.skin || SKIN, 0, 0, 0, r / 0.42)); return face(head, opts); }

// ---------- the life of a face: asked each time the head is drawn, shown from the next frame on ----------
let calm = false, calmAt = -1;
const still = now => { if (now - calmAt > 0.3) { calmAt = now; calm = document.documentElement.classList.contains('parado'); } return calm; };
const raised = a => Math.abs(a.rotation.z) > 2 || a.rotation.x < -2;
const spot = new THREE.Vector3();
// for a photo: nobody blinks while the picture is taken
let posed = false;
export function posing(on) { posed = !!on; }
function lively(c, camera) {
  const u = c.userData, f = u.face, now = performance.now() / 1000;
  // another scene may have put its own mouth on this head (the table, where they eat): then it rules
  f.joy.visible = u.head.children.length <= f.own && (raised(u.arms[0]) || raised(u.arms[1]));
  let shut = false;
  if (!posed && !still(now)) {
    const e = u.head.matrixWorld.elements, r = f.r * Math.hypot(e[0], e[1], e[2]);
    const half = camera.isPerspectiveCamera ? spot.set(e[12], e[13], e[14]).distanceTo(camera.position) * Math.tan(camera.fov * Math.PI / 360) : (camera.top - camera.bottom) / 2 / camera.zoom;
    if (r / half >= 0.03) shut = (now + f.phase) % f.every > f.every - 0.14;   // a head too small on the screen does not blink
  }
  f.lids.visible = shut;
}

const sole = (color, y) => { const m = cyl(0.13, 0.13, 0.036, color, 0, y, 0.065, 14); m.scale.set(0.94, 1, 1.46); return m; };
// ---------- a person: legs, arms, head and body, each one baked and hung from its joint ----------
/* o: pants, shirt, shoes, skin, hip; sole and socks (colors); sleeve ('long' or 'short'), cuff (color); body(group) and
   head(group) draw the trunk and the head; hold(arm) adds what the right hand carries. The shoulder is at hip + 0.62, the
   middle of the head 0.4 above it and the hand 0.38 below the shoulder: the scenes count on these. */
export function person(o) {
  const g = new THREE.Group(), hip = o.hip || 0.42, shoulder = hip + 0.62, skin = o.skin || SKIN, y0 = -hip + 0.09;
  const legs = [-1, 1].map(s => {
    const l = group(turned([[0.084, y0], [0.09, y0 * 0.7], [0.11, y0 * 0.25], [0.116, 0], [0.08, 0.035], [0, 0.04]], o.pants, 0, 0, 0, 0, 12),
      dome(0.13, o.shoes || '#7a4a2a', 0, -hip + 0.034, 0.065, 0.9, 0.96, 1.42), sole(o.sole || tone(o.shoes || '#7a4a2a', 0.62), -hip));
    if (o.socks) l.add(cyl(0.091, 0.089, 0.055, o.socks, 0, y0 - 0.015, 0, 16));
    l.position.set(s * 0.14, hip, 0); g.add(bake(l)); return l;
  });
  const body = new THREE.Group(); body.position.y = hip; o.body(body); g.add(bake(body));
  const arms = [-1, 1].map(s => {
    const a = group(orb(0.1, o.shirt, 0, -0.03, 0, 1.12, 0.78, 1.12));
    if (o.sleeve === 'short') a.add(pill(0.097, 0.06, o.shirt, 0, -0.1, 0), cyl(0.1, 0.1, 0.03, o.cuff || tone(o.shirt, 0.86), 0, -0.19, 0, 16), pill(0.074, 0.17, skin, 0, -0.25, 0));
    else a.add(pill(0.089, 0.23, o.shirt, 0, -0.165, 0), cyl(0.095, 0.093, 0.045, o.cuff || tone(o.shirt, 0.86), 0, -0.325, 0, 16));
    a.add(orb(0.1, skin, 0, -0.385, 0, 1, 1.04, 0.88), orb(0.045, skin, -s * 0.062, -0.365, 0.055, 0.85, 1.15, 0.85));
    if (o.hold && s > 0) o.hold(a); a.position.set(s * 0.33, shoulder, 0); a.rotation.z = s * 0.28; g.add(bake(a)); return a;
  });
  const head = new THREE.Group(); head.position.y = shoulder + 0.4; o.head(head); g.add(bake(head));
  const shadow = footShadow(0.62); g.add(shadow);
  const f = head.userData.face; g.userData = { legs, arms, head, body, shadow, baseY: 0, face: f };
  if (f) { f.own = head.children.length; f.every = 3.2 + Math.random() * 2.4; f.phase = Math.random() * f.every; const skinMesh = head.children.find(m => m.isMesh && m.userData.baked); if (skinMesh) skinMesh.onBeforeRender = (renderer, scene, camera) => lively(g, camera); }
  return g;
}
// trunks, from the hem up to the neck (heights from the hip): a shirt and a dress
export const shirtOf = low => [[0, -0.05], [low - 0.07, -0.05], [low, 0], [low - 0.008, 0.12], [0.3, 0.36], [0.262, 0.52], [0.215, 0.61], [0.12, 0.665], [0, 0.67]];
export const dressOf = (low, hem) => [[0, hem], [low - 0.05, hem], [low, hem + 0.05], [low - 0.012, hem + 0.15], [0.31, 0.26], [0.262, 0.46], [0.218, 0.6], [0.12, 0.665], [0, 0.67]];
// a piece of cloth over the front of a trunk, between two heights: an apron, a bib
export const cloth = (points, from, to, color, arc, out) => { const cut = [[wide(points, from), from]].concat(points.filter(p => p[1] > from && p[1] < to && p[0] > 0), [[wide(points, to), to]]); return turned(cut.map(p => [p[0] + (out || 0.014), p[1]]), color, 0, 0, 0, arc); };
// buttons down the front
export const buttons = (b, points, color, ys, r) => ys.forEach(y => b.add(orb(r || 0.027, color, ...onto(points, 0, y, 0.004), 1, 1, 0.6)));
// a bow: two loops and a knot, at a point, looking at +z (turn = π for the back)
export const bow = (color, x, y, z, size, turn) => { const k = size || 1, g = group(orb(0.09, color, -0.085 * k, 0, 0, 1.1 * k, 0.75 * k, 0.5 * k, k > 1.4), orb(0.09, color, 0.085 * k, 0, 0, 1.1 * k, 0.75 * k, 0.5 * k, k > 1.4), orb(0.045, tone(color, 0.82), 0, 0, 0.02 * k, k)); g.position.set(x, y, z); g.rotation.y = turn || 0; return g; };

// what the child chose to wear (rewards.js): { apron, hat, car, home }; the app keeps it in window.CozinhaLook
export function look() { return window.CozinhaLook || {}; }
const APRON = { 'apron-white': '#ffffff', 'apron-pink': '#ff8fb8', 'apron-green': '#4fc98a', 'apron-dots': '#7fc4ff', 'apron-gold': '#ffc93c' }, HAIR = '#7a4322';
// the hair of the cook: the cap of hair and the curls of the fringe, which also show under a hat
const CAP = [18, 12];
const curls = (h, low) => { h.add(orb(0.42, HAIR, 0, 0.055, -0.07, 1.06, 1.02, 1.03, CAP)); locks(h, HAIR, (low ? [[-0.3, 0.17, 0.2, 0.11], [-0.11, 0.2, 0.31, 0.1], [0.1, 0.2, 0.31, 0.1], [0.3, 0.17, 0.2, 0.11]] : [[-0.3, 0.235, 0.18, 0.145], [-0.11, 0.305, 0.25, 0.15], [0.1, 0.31, 0.25, 0.15], [0.3, 0.235, 0.18, 0.145]]).concat([ [-0.39, 0.04, 0.06, 0.11, 0.8, 1.2, 1], [0.39, 0.04, 0.06, 0.11, 0.8, 1.2, 1], [-0.28, -0.14, -0.26, 0.15], [0.28, -0.14, -0.26, 0.15], [0, -0.2, -0.33, 0.16]])); };
const topHair = h => { curls(h); locks(h, HAIR, [[-0.2, 0.34, 0.1, 0.18], [0.03, 0.385, 0.1, 0.19], [0.23, 0.33, 0.08, 0.18], [0, 0.33, -0.16, 0.24], [-0.26, 0.26, -0.1, 0.2], [0.26, 0.26, -0.1, 0.2]]); };
// (CAP: the cap of hair under the locks needs fewer sides than the bare head)
// the tall hat of the cook: a band and a puffed top
const toque = h => {
  h.add(turned([[0.325, 0.235], [0.344, 0.3], [0.346, 0.47]], '#ffffff'), turned([[0.358, 0.44], [0.43, 0.54], [0.475, 0.68], [0.45, 0.83], [0.33, 0.93], [0.15, 0.965], [0, 0.968]], '#ffffff', 0, 0, 0, 0, 24));
};
// what is worn on the head, alone: it also goes on the head of a modelled cook
const WEAR = {
  'hat-bow'(h) { h.add(bow('#ff5e9c', 0, 0.56, 0.1, 1.9)); },
  'hat-cap'(h) { h.add(dome(0.42, '#3aa0e8', 0, 0.2, -0.04, 1.13, 0.86, 1.13), soft(0.56, 0.06, 0.36, '#2678b8', 0, 0.26, 0.43, 0.025), orb(0.055, '#ffffff', 0, 0.565, -0.04), turned([[0.455, 0.185], [0.482, 0.2], [0.486, 0.24], [0.476, 0.28]], '#2678b8', 0, 0, -0.04, 0, 24)); },
  'hat-ears'(h) { for (const s of [-1, 1]) { const e = cone(0.17, 0.36, HAIR, s * 0.25, 0.42, 0.0, 16), i = cone(0.095, 0.24, '#ff9fc4', s * 0.25, 0.45, 0.075, 12); e.rotation.z = i.rotation.z = -s * 0.28; h.add(e, i); } h.add(torus(0.452, 0.035, Math.PI, '#ff9fc4', 0, 0.07, 0.04)); },
  'hat-crown'(h) { h.add(turned([[0.275, 0.4], [0.3, 0.41], [0.31, 0.5], [0.325, 0.6]], '#ffd23f'), cyl(0.3, 0.28, 0.2, '#ffd23f', 0, 0.38, 0, 24)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * 0.27, z = Math.sin(a) * 0.27; h.add(cone(0.085, 0.22, '#ffd23f', x, 0.55, z, 10), orb(0.047, i % 2 ? '#e84a3c' : '#3aa0e8', x, 0.78, z)); } h.add(orb(0.055, '#e84a3c', 0, 0.48, 0.31)); }
};
const HAT = {
  none: topHair,
  'hat-bow'(h) { topHair(h); WEAR['hat-bow'](h); },
  'hat-cap'(h) { curls(h, true); WEAR['hat-cap'](h); },
  'hat-ears'(h) { topHair(h); WEAR['hat-ears'](h); },
  'hat-crown'(h) { topHair(h); WEAR['hat-crown'](h); }
};
// the little open car of the cook: looks at +x, the seat is at its middle
const CAR = { 'car-red': '#e84a3c', 'car-blue': '#3aa0e8', 'car-pink': '#ff7fb4', 'car-purple': '#8e6bff' };
export function buggy(id) {
  const c = CAR[id] || CAR['car-red'], g = new THREE.Group();
  g.add(soft(2.5, 0.5, 1.3, c, 0, 0.26, 0, 0.2), soft(0.82, 0.24, 1.14, c, 0.78, 0.62, 0, 0.12), soft(0.36, 0.62, 1.14, c, -0.86, 0.6, 0, 0.12), soft(1.02, 0.1, 0.98, '#5b4636', -0.12, 0.7, 0, 0.04), soft(0.2, 0.5, 0.9, '#fff3dc', -0.6, 0.72, 0, 0.08));
  const glass = glow(soft(0.06, 0.42, 1.02, '#c9ecfb', 0.44, 0.8, 0, 0.02)); glass.rotation.z = 0.25; g.add(glass);
  for (const [x, z] of [[-0.78, 0.6], [0.78, 0.6], [-0.78, -0.6], [0.78, -0.6]]) { const w = cyl(0.3, 0.3, 0.2, '#2c2c34', 0, 0, 0, 16), k = cyl(0.15, 0.15, 0.22, '#ffffff', 0, 0, 0, 12); for (const m of [w, k]) { m.rotation.x = Math.PI / 2; m.position.set(x, 0.3, z); g.add(m); } }
  for (const z of [-0.42, 0.42]) { g.add(glow(ball(0.12, '#fff3b8', 1.22, 0.56, z)), glow(ball(0.09, '#ff5a4a', -1.23, 0.56, z))); }
  bake(g); const s = footShadow(1.5); s.scale.set(1.45, 0.85, 1); g.add(s); return g;
}
// sitting at the wheel
// sitting: a modelled body has longer legs and sits lower, so that its hips are where the seat is
export function drive(c, t) { const u = c.userData; u.legs.forEach(l => { l.rotation.x = -1.45; }); u.arms.forEach((a, i) => { a.rotation.x = -1.05 + Math.sin(t * 5 + i * 3) * 0.08; }); const hop = Math.abs(Math.sin(t * 9)) * 0.03; c.position.y = u.baseY - (u.drop || 0) * c.scale.y + hop; u.head.rotation.z = Math.sin(t * 3) * 0.05; u.head.rotation.x = 0; u.shadow.position.y = 0.03 - hop + (u.drop || 0); }

// the basket of the cook, hung from the hand
const basket = a => {
      a.add(turned([[0, -0.74], [0.15, -0.74], [0.18, -0.7], [0.215, -0.56], [0.225, -0.52]], WOOD, 0, 0, 0.06, 0, 14), cyl(0.236, 0.228, 0.04, '#e0a868', 0, -0.54, 0.06, 14), piece('h0.17', () => new THREE.TorusGeometry(0.17, 0.025, 6, 12, Math.PI), '#a8692f', 0, -0.52, 0.06));
      for (const y of [-0.68, -0.62]) { const w = wide([[0.18, -0.7], [0.215, -0.56]], y) + 0.006; a.add(cyl(w + 0.004, w, 0.018, '#a8692f', 0, y, 0.06, 14)); }
      a.add(orb(0.085, '#e8432f', -0.07, -0.5, 0.1), orb(0.085, '#7bc950', 0.07, -0.5, 0.03), orb(0.07, '#ffb21a', 0.0, -0.49, -0.04), cone(0.03, 0.05, '#3f8f2e', -0.07, -0.43, 0.1, 6));
};
// a hat of the wardrobe on a modelled head: [its size beside the head built in code, how far up, how far to the front]
const HAT_FIT = { 'hat-bow': [0.85, -0.15, 0], 'hat-cap': [0.9, -0.1, 0], 'hat-ears': [0.86, -0.07, 0], 'hat-crown': [0.85, -0.09, 0] };
// the modelled cook, when the model has arrived: with the tall hat, or bare-headed under a hat of the wardrobe
// the apron of a modelled cook in the colour of the wardrobe: the cloth keeps its folds (how light each point of it was)
function dyed(id) {
  if (!APRON[id] || id === 'apron-white') return null;
  const n = parseInt(APRON[id].slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return { key: id, paint(d, m) {
    for (let i = 0; i < d.length; i += 4) {
      const a = m[i] / 255, dot = id === 'apron-dots' ? m[i + 1] / 255 : 0, pocket = id === 'apron-gold' ? m[i + 2] / 255 : 0;
      if (a > 0) { const light = Math.min(1.06, Math.max(d[i], d[i + 1], d[i + 2]) / 238), R = (r + (255 - r) * dot) * light, G = (g + (255 - g) * dot) * light, B = (b + (255 - b) * dot) * light; d[i] += (R - d[i]) * a; d[i + 1] += (G - d[i + 1]) * a; d[i + 2] += (B - d[i + 2]) * a; }
      // on the golden apron the pocket is white, as on the cook built in code
      if (pocket > 0) { const light = d[i]; d[i + 1] += (light - d[i + 1]) * pocket; d[i + 2] += (light - d[i + 2]) * pocket; }
    }
  } };
}
function modelled(L, bare, hold) {
  const g = People.make(bare ? 'cook-bare' : 'cook', { hold, tint: dyed(L.apron) }); if (!g) return null;
  if (bare && WEAR[L.hat]) { const hat = new THREE.Group(), fit = HAT_FIT[L.hat], k = g.userData.r / 0.356; WEAR[L.hat](hat); hat.scale.setScalar(fit[0] * k); hat.position.set(0, fit[1] * k, fit[2] * k); g.userData.head.add(bake(hat)); }
  return g;
}
export function cook(opts) {
  opts = opts || {}; const L = opts.look || look(), color = APRON[L.apron] || APRON['apron-white'], bare = L.hat && L.hat !== 'hat-chef', T = shirtOf(0.335);
  const hold = opts.hold || (opts.basket === false ? null : basket), made = modelled(L, bare, hold); if (made) return made;
  const g = person({
    pants: '#3f6fb0', shirt: '#ff7a3d', shoes: '#e8432f', sole: '#ffffff', socks: '#ffffff', cuff: '#ffb07a',
    body: b => {
      b.add(turned(T, '#ff7a3d'), cloth(T, -0.04, 0.3, color, 2.5), cloth(T, 0.28, 0.585, color, 1.3));
      // the ties of the apron: around the neck and around the waist, with a bow at the back
      b.add(hoop(0.19, 0.04, color, 0.625), hoop(wide(T, 0.3) + 0.006, 0.022, tone(color, 0.9), 0.3), bow(tone(color, 0.9), 0, 0.3, -wide(T, 0.3) - 0.03, 1.05, Math.PI));
      // the pocket, with the wooden spoon; the kerchief
      const z = wide(T, 0.1) + 0.012; b.add(soft(0.21, 0.15, 0.05, L.apron === 'apron-gold' ? '#ffffff' : '#ffd34d', 0, 0.03, z, 0.03), cyl(0.014, 0.014, 0.14, WOOD, 0.045, 0.14, z + 0.012, 8), orb(0.034, WOOD, 0.045, 0.3, z + 0.012, 0.85, 1.2, 0.5));
      if (L.apron === 'apron-dots') for (const [a, y] of [[-0.75, 0.22], [0.75, 0.22], [-0.42, 0.44], [0.42, 0.44], [-0.9, -0.0], [0.9, 0.0], [0, 0.5], [-0.45, 0.26], [0.45, 0.26]]) b.add(orb(0.04, '#ffffff', ...onto(T, a, y, 0.016), 1, 1, 0.5));
      const knot = '#e84a3c'; b.add(orb(0.045, knot, 0, 0.57, wide(T, 0.57) + 0.035, 1.1, 0.9, 0.7)); for (const s of [-1, 1]) { const tail = cone(0.05, 0.13, knot, s * 0.05, 0.435, wide(T, 0.5) + 0.028, 8); tail.rotation.z = s * 0.5 + Math.PI; tail.scale.z = 0.35; b.add(tail); }
    },
    head: h => { skull(h, { hair: '#5c3118' }); if (bare) return HAT[L.hat] ? HAT[L.hat](h) : HAT.none(h); curls(h); toque(h); },
    hold
  });
  return g;
}
export function grandma(opts) {
  opts = opts || {}; const made = People.make(opts.dress ? 'vovo-a' : 'cida', { hold: opts.hold }); if (made) return made;
  const dress = opts.dress || '#b985e0', D = dressOf(0.455, -0.21), grey = '#eceaf2';
  return person({
    hold: opts.hold, pants: '#f6eefc', shirt: opts.dress || '#c79be8', shoes: '#6b4a8a', hip: 0.34, skin: '#f1c3a2', cuff: '#ffffff',
    body: b => {
      b.add(turned(D, dress), cloth(D, -0.16, 0.36, opts.apron || '#fff3f8', 2.1), turned([[D[2][0] + 0.004, -0.17], [D[2][0] + 0.012, -0.13]], '#ffffff'));
      buttons(b, D, '#ff7fa8', [0.0, 0.12, 0.24], 0.03);
      b.add(turned([[0.345, 0.37], [0.36, 0.41], [0.32, 0.53], [0.235, 0.625], [0.13, 0.675]], opts.shawl || '#ff9fb8'), orb(0.045, '#ffd34d', 0, 0.5, 0.345, 1, 1, 0.6));
    },
    head: h => {
      skull(h, { skin: '#f1c3a2', cheek: '#f28f9a', hair: '#c9c6d2', lashes: true });
      h.add(orb(0.42, grey, 0, 0.07, -0.075, 1.07, 1.0, 1.02, CAP)); locks(h, grey, [[-0.25, 0.25, 0.17, 0.19], [0.25, 0.25, 0.17, 0.19], [0, 0.31, 0.19, 0.2], [-0.37, 0.06, 0.02, 0.13, 0.8, 1.2, 1], [0.37, 0.06, 0.02, 0.13, 0.8, 1.2, 1], [0, 0.56, -0.1, 0.21], [0, 0.42, -0.1, 0.16]]); h.add(torus(0.13, 0.022, Math.PI * 2, '#ff9fb8', 0, 0.44, -0.1).rotateX(Math.PI / 2));
      spectacles(h, '#8a5a2b');
    }
  });
}
// round glasses in front of the eyes
export const spectacles = (h, color) => { for (const s of [-1, 1]) h.add(stick(piece('g0.128', () => new THREE.TorusGeometry(0.128, 0.016, 6, 20), color), 0.42, s * 0.155, 0.03, 0.045)); h.add(box(0.07, 0.022, 0.02, color, 0, 0.035, 0.445), box(0.02, 0.02, 0.2, color, -0.3, 0.035, 0.22), box(0.02, 0.02, 0.2, color, 0.3, 0.035, 0.22)); };
// a moustache under the nose
export const moustache = (h, color) => { for (const s of [-1, 1]) { const m = orb(0.07, color, s * 0.075, -0.125, 0.405, 1.25, 0.52, 0.5); m.rotation.z = -s * 0.32; h.add(m); } };
// kind: 'mercado' (Seu Zé), 'padaria' (Seu Joaquim), 'feira' (Dona Rosa)
export function shopkeeper(kind) {
  const made = People.make(kind); if (made) return made;
  const look = { mercado: ['#2b8a7e', '#2bb6a8'], padaria: ['#d8d2c8', '#fbf7ef'], feira: ['#d6457c', '#ff6f9f'] }[kind] || ['#2b8a7e', '#2bb6a8'], T = shirtOf(0.36);
  const skin = kind === 'mercado' ? '#c98d62' : '#efbd96', hair = kind === 'mercado' ? '#3b2412' : kind === 'padaria' ? '#a9a9b2' : '#4a2a1a';
  return person({
    pants: '#54607a', shirt: look[1], shoes: '#3a3a46', hip: 0.5, skin, sleeve: kind === 'feira' ? 'short' : 'long',
    body: b => {
      b.add(turned(T, look[1]), cloth(T, -0.04, 0.3, look[0], 2.5), cloth(T, 0.28, 0.57, look[0], 1.3), hoop(wide(T, 0.3) + 0.006, 0.022, tone(look[0], 0.85), 0.3), bow(tone(look[0], 0.85), 0, 0.3, -wide(T, 0.3) - 0.03, 1, Math.PI));
      b.add(soft(0.2, 0.14, 0.05, tone(look[0], 0.85), 0, 0.03, wide(T, 0.1) + 0.012, 0.03)); b.add(hoop(0.19, 0.035, look[0], 0.625));
    },
    head: h => {
      skull(h, { skin, cheek: kind === 'mercado' ? '#c9705a' : '#f09a86', hair: kind === 'padaria' ? '#8a8a92' : hair, lashes: kind === 'feira' });
      if (kind === 'feira') {
        h.add(orb(0.42, hair, 0, 0.06, -0.1, 1.07, 1.0, 1.0, CAP)); locks(h, hair, [[-0.32, 0.22, 0.1, 0.15], [0.32, 0.22, 0.1, 0.15], [-0.14, 0.31, 0.2, 0.12], [0.12, 0.31, 0.2, 0.12], [-0.38, -0.12, -0.06, 0.19], [0.38, -0.12, -0.06, 0.19], [-0.33, -0.33, -0.1, 0.15], [0.33, -0.33, -0.1, 0.15], [0, -0.24, -0.3, 0.22]]);
        h.add(cyl(0.62, 0.62, 0.05, '#f2cf73', 0, 0.3, 0, 30), turned([[0.36, 0.33], [0.36, 0.4], [0.33, 0.52], [0.25, 0.585], [0, 0.6]], '#f2cf73'), turned([[0.368, 0.34], [0.37, 0.41]], '#ff6f9f'), bow('#ff6f9f', 0.2, 0.39, 0.33, 0.9, 0.55));
      } else {
        moustache(h, kind === 'mercado' ? '#3b2412' : '#8a8a92'); locks(h, hair, [[-0.32, 0.04, -0.1, 0.21], [0.32, 0.04, -0.1, 0.21], [0, 0.0, -0.26, 0.24], [-0.39, 0.03, 0.05, 0.1, 0.8, 1.2, 1], [0.39, 0.03, 0.05, 0.1, 0.8, 1.2, 1]]);
        if (kind === 'padaria') h.add(turned([[0.35, 0.22], [0.365, 0.26], [0.365, 0.4]], '#ffffff'), orb(0.4, '#ffffff', 0, 0.5, 0, 1, 0.8, 1));
        else h.add(turned([[0.38, 0.2], [0.395, 0.24], [0.39, 0.32], [0.33, 0.47], [0.16, 0.54], [0, 0.545]], '#2bb6a8'), soft(0.46, 0.045, 0.34, '#2b8a7e', 0, 0.2, 0.42, 0.02), orb(0.045, '#2b8a7e', 0, 0.55, 0));
      }
    }
  });
}

export function hen(color) {
  const g = new THREE.Group(), c = color || '#fffaf0', body = new THREE.Group();
  const b = ball(0.34, c, 0, 0.44, 0); b.scale.set(0.92, 0.9, 1.15); body.add(b); const tail = ball(0.2, c, 0, 0.62, -0.36); tail.scale.set(0.5, 1, 0.7); body.add(tail);
  for (const s of [-1, 1]) { const w = ball(0.2, '#efdcc0', s * 0.28, 0.46, -0.02); w.scale.set(0.4, 0.75, 1.1); body.add(w); body.add(cyl(0.025, 0.025, 0.2, '#ff9f1a', s * 0.12, 0, 0, 6)); body.add(box(0.12, 0.03, 0.16, '#ff9f1a', s * 0.12, 0, 0.05)); }
  g.add(bake(body));
  const head = new THREE.Group(); head.position.set(0, 0.76, 0.26); head.add(ball(0.2, c, 0, 0, 0));
  for (const s of [-1, 1]) head.add(ball(0.035, INK, s * 0.12, 0.05, 0.14));
  const beak = cone(0.06, 0.14, '#ffb21a', 0, 0, 0, 8); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.02, 0.24); head.add(beak);
  for (const [y, z] of [[0.2, 0.08], [0.23, 0], [0.19, -0.08]]) head.add(ball(0.065, '#e8332a', 0, y, z)); head.add(ball(0.05, '#e8332a', 0, -0.13, 0.17));
  g.add(bake(head)); g.add(footShadow(0.45)); g.userData = { body, head }; return g;
}
export function cow() {
  const g = new THREE.Group(), body = new THREE.Group();
  const trunk = soft(1.0, 0.95, 1.8, '#ffffff', 0, 0.62, 0, 0.36); body.add(trunk);
  for (const [x, z] of [[-0.32, -0.62], [0.32, -0.62], [-0.32, 0.62], [0.32, 0.62]]) { body.add(cyl(0.14, 0.13, 0.72, '#ffffff', x, 0.1, z, 12)); body.add(cyl(0.15, 0.16, 0.16, '#5b4a44', x, 0, z, 12)); }
  for (const [x, y, z, r] of [[0.46, 1.2, 0.35, 0.3], [0.48, 1.0, -0.45, 0.34], [-0.46, 1.15, 0.05, 0.34], [-0.45, 1.05, -0.7, 0.24], [0.05, 1.52, -0.25, 0.36]]) { const p = ball(r, '#4a3f3c', x, y, z); p.scale.set(Math.abs(x) > 0.2 ? 0.2 : 1, Math.abs(x) > 0.2 ? 1 : 0.2, 1); body.add(p); }
  const ud = ball(0.24, '#ffb3c1', 0, 0.62, -0.42); body.add(ud); for (const [x, z] of [[-0.1, -0.5], [0.1, -0.5], [-0.1, -0.34], [0.1, -0.34]]) body.add(cyl(0.035, 0.03, 0.14, '#ff94a8', x, 0.32, z, 8));
  const tail = cyl(0.035, 0.035, 0.8, '#ffffff', 0, 0.6, -0.95, 8); tail.rotation.x = -0.14; body.add(tail); body.add(ball(0.1, '#4a3f3c', 0, 0.62, -0.9));
  body.add(cyl(0.22, 0.3, 0.5, '#ffffff', 0, 1.1, 0.88, 14)); g.add(bake(body));
  const head = new THREE.Group(); head.position.set(0, 1.62, 1.08);
  head.add(soft(0.62, 0.6, 0.6, '#ffffff', 0, -0.3, 0, 0.24)); head.add(soft(0.56, 0.34, 0.34, '#ffb3c1', 0, -0.36, 0.3, 0.16));
  for (const s of [-1, 1]) {
    head.add(ball(0.05, '#d97f92', s * 0.13, -0.18, 0.47)); const eye = ball(0.075, INK, s * 0.19, 0.1, 0.29); eye.scale.y = 1.3; head.add(eye); head.add(glow(ball(0.025, '#ffffff', s * 0.19 + 0.02, 0.15, 0.35)));
    const ear = ball(0.15, s > 0 ? '#4a3f3c' : '#ffffff', s * 0.38, 0.1, -0.05); ear.scale.set(1.3, 0.65, 0.5); head.add(ear); const horn = cone(0.07, 0.24, '#f0e2c0', s * 0.2, 0.26, -0.08); horn.rotation.z = -s * 0.35; head.add(horn);
  }
  const spot = ball(0.2, '#4a3f3c', 0.2, 0.14, 0.2); spot.scale.set(0.9, 1, 0.5); head.add(spot); head.add(torus(0.28, 0.05, Math.PI * 2, '#e84a3c', 0, -0.36, -0.12).rotateX(1.3)); head.add(ball(0.09, '#ffc93c', 0, -0.52, 0.12));
  g.add(bake(head)); g.add(footShadow(1.4)); g.userData = { body, head }; return g;
}
export function fish(color) {
  const g = new THREE.Group(), c = color || '#ff9f43';   // looks at +x
  const b = ball(0.34, c, 0, 0, 0); b.scale.set(1.45, 0.92, 0.55); g.add(b); const belly = ball(0.3, '#ffe2b8', 0.06, -0.08, 0); belly.scale.set(1.35, 0.75, 0.57); g.add(belly);
  const tail = new THREE.Group(); tail.position.x = -0.42; for (const s of [-1, 1]) { const t = ball(0.17, c, -0.14, s * 0.12, 0); t.scale.set(1.2, 0.6, 0.22); t.rotation.z = -s * 0.7; tail.add(t); }
  const fin = ball(0.16, c, -0.02, 0.3, 0); fin.scale.set(1.3, 0.7, 0.2); g.add(fin);
  for (const s of [-1, 1]) { g.add(ball(0.085, '#ffffff', 0.3, 0.08, s * 0.13)); g.add(ball(0.045, INK, 0.35, 0.09, s * 0.19)); }
  bake(g, { keep: [tail] }); g.add(bake(tail)); g.userData = { tail }; return g;
}
export function car(color) {
  const g = new THREE.Group();   // looks at +x
  g.add(soft(2.1, 0.55, 1.05, color, 0, 0.24, 0, 0.2)); g.add(soft(1.15, 0.55, 0.92, color, -0.12, 0.7, 0, 0.2)); g.add(glow(soft(1.17, 0.3, 0.8, '#bfe6f7', -0.12, 0.8, 0, 0.08))); g.add(soft(0.9, 0.31, 0.94, '#8fc4de', -0.12, 0.8, 0, 0.08));
  for (const [x, z] of [[-0.62, 0.5], [0.62, 0.5], [-0.62, -0.5], [0.62, -0.5]]) { const w = cyl(0.25, 0.25, 0.18, '#2c2c34', 0, 0, 0, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.25, z); g.add(w); const k = cyl(0.12, 0.12, 0.2, '#e8e8ee', 0, 0, 0, 10); k.rotation.x = Math.PI / 2; k.position.set(x, 0.25, z); g.add(k); }
  for (const z of [-0.32, 0.32]) { g.add(glow(ball(0.1, '#fff3b8', 1.02, 0.55, z))); g.add(glow(ball(0.08, '#ff5a4a', -1.03, 0.55, z))); }
  bake(g); const s = footShadow(1.3); s.scale.set(1.45, 0.85, 1); g.add(s); return g;
}

// ---------- moving ----------
export function walk(c, t) {
  const u = c.userData, k = Math.sin(t * 13);
  u.legs[0].rotation.x = k * 0.85; u.legs[1].rotation.x = -k * 0.85; u.arms[0].rotation.x = -k * 0.7; u.arms[1].rotation.x = k * 0.25;
  c.position.y = u.baseY + Math.abs(Math.cos(t * 13)) * 0.09; u.head.rotation.z = k * 0.05; u.shadow.position.y = 0.03 - (c.position.y - u.baseY);
}
export function idle(c, t) {
  const u = c.userData; u.legs.forEach(l => { l.rotation.x = 0; }); u.arms[0].rotation.x = Math.sin(t * 2) * 0.06; u.arms[1].rotation.x = -Math.sin(t * 2) * 0.06;
  c.position.y = u.baseY; u.head.rotation.z = Math.sin(t * 1.3) * 0.04; u.head.rotation.x = 0; u.body.scale.y = 1 + Math.sin(t * 2.4) * 0.012; u.shadow.position.y = 0.03;
}
// reaching for something, k from 0 to 1 and back
export function reach(c, k) { const u = c.userData; u.arms.forEach(a => { a.rotation.x = -1.7 * k; }); u.head.rotation.x = 0.18 * k; c.position.y = u.baseY + Math.sin(k * Math.PI) * 0.08; }
// a jump with both arms up, k from 0 to 1
export function cheer(c, k) { const u = c.userData, j = Math.abs(Math.sin(k * Math.PI * 3)); c.position.y = u.baseY + j * 0.42; u.arms[0].rotation.set(0, 0, -2.6); u.arms[1].rotation.set(0, 0, 2.6); u.legs.forEach((l, i) => { l.rotation.x = (i ? 1 : -1) * j * 0.4; }); u.shadow.position.y = 0.03 - (c.position.y - u.baseY); if (k >= 1) u.arms.forEach(a => a.rotation.set(0, 0, 0)); }
export function waveHand(c, t) { const u = c.userData; u.arms[0].rotation.x = 0; u.arms[0].rotation.z = -2.5 + Math.sin(t * 8) * 0.35; }

export const BUILD = { cook, grandma, hen, cow, fish, car: () => car('#e84a3c'), mercado: () => shopkeeper('mercado'), padaria: () => shopkeeper('padaria'), feira: () => shopkeeper('feira') };
window.Characters3D = { get names() { return Object.keys(BUILD); }, build: n => BUILD[n]() };
