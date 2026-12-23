// Beach, forest, snow and canyon models. Each entry: [width, height, pixels wide, builder(night), options]
import { THREE, rng, fbm, col, mix, mat, glossy, glow, mesh, group, at, ball, cyl, cone, torus, box, lathe, tube, paint, lumpy, rock, foliage, core, blade, tuft, picture } from './kit.js';

export const bark = (pts, r, a, b, seed, k = 7) => paint(tube(pts, r, 'white', { n: 60 }), (x, y, z) => mix(a, b, fbm(x * k * 2 + 5, y * k * 0.7 + 5, z * k * 2 + 5, seed, 3) * 1.6 - 0.3));

export function palm(seed, lean) {
  const r = rng(seed), top = [lean * 0.75, 2.35, 0], g = new THREE.Group();
  const trunk = tube([[-lean * 0.35, -0.03, 0], [-lean * 0.2, 0.7, 0], [lean * 0.25, 1.6, 0], top], t => 0.15 - 0.075 * t + 0.012 * Math.abs(Math.sin(t * 60)), 'white', { n: 160 });
  g.add(paint(trunk, (x, y, z) => mix('#6d4522', '#c08b52', 0.5 + 0.5 * Math.sin(y * 42) * 0.7 + (fbm(x * 9, y * 6, z * 9, seed) - 0.5)).multiplyScalar(0.7 + y * 0.14)));
  for (let i = 0; i < 17; i++) { const b = blade(1.15 + r() * 0.35, 0.2, 1.35 + r() * 0.5, '#1c7a35', i % 3 ? '#58c94b' : '#93df57', { fold: 0.75 }); b.position.set(top[0], top[1] + 0.02, 0); b.rotation.set(0, i / 17 * 6.283 * 2.02 + r() * 0.3, (i < 8 ? 0.75 : 0.28) + r() * 0.25, 'YXZ'); g.add(b); }
  for (let i = 0; i < 4; i++) g.add(ball(0.105, glossy('#7a4a22'), top[0] + Math.cos(i * 1.7) * 0.13, top[1] - 0.1, Math.sin(i * 1.7) * 0.13 + 0.03));
  return g;
}
export function parasol() {
  const g = new THREE.Group(), n = 10, tilt = new THREE.Group();
  for (let i = 0; i < n; i++) { const k = mesh(new THREE.SphereGeometry(0.72, 14, 20, i / n * 6.283, 6.283 / n, 0, 1.12), mat(i % 2 ? '#ffffff' : '#ff3b5c', { side: THREE.DoubleSide }), 0, 0, 0, { s: [1, 0.72, 1] }); tilt.add(k); }
  tilt.add(ball(0.045, glossy('#ffd166'), 0, 0.55, 0)); tilt.position.set(0, 0.83, 0); tilt.rotation.z = -0.16; g.add(tilt, cyl(0.026, 0.026, 1.25, '#f4f4f6', -0.06, 0.62, 0, { r: [0, 0, -0.1] }));
  const bed = group(box(0.86, 0.05, 0.34, '#1fb5d6', 0, 0.16, 0), box(0.86, 0.02, 0.09, '#ffffff', 0, 0.19, 0), box(0.34, 0.05, 0.34, '#1fb5d6', 0.5, 0.28, 0, { r: [0, 0, 0.75] })); [-0.35, 0.3].forEach(x => [-0.13, 0.13].forEach(z => bed.add(cyl(0.018, 0.018, 0.16, '#e8e8ee', x, 0.08, z)))); g.add(at(bed, 0.12, 0, 0.32, -0.2));
  g.add(ball(0.13, picBall(), -0.45, 0.13, 0.42)); return g;
}
const picBall = () => new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.7, map: picture(240, 60, (c, W, H) => ['#ff3b5c', '#fff', '#ffd23f', '#fff', '#1f9be0', '#fff'].forEach((q, i) => { c.fillStyle = q; c.fillRect(i * W / 6, 0, W / 6 + 1, H); })) });
const sandy = (k, s = 1) => paint(k, (x, y, z) => mix('#d79f55', '#f7d692', fbm(x * 9 + 3, y * 9 + 3, z * 9 + 3, s, 3) * 1.4 - 0.2));
function sandcastle() {
  const g = new THREE.Group(), tower = (x, z, r, h, flag) => {
    g.add(sandy(lathe([[r * 1.12, 0], [r, h * 0.9], [r * 1.14, h * 0.92], [r * 1.14, h], [0, h]], 'white', x, 0, z)));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.add(sandy(box(r * 0.42, r * 0.42, r * 0.3, 'white', x + Math.cos(a) * r, h + r * 0.18, z + Math.sin(a) * r, { r: [0, -a + 1.57, 0] }))); }
    if (flag) { g.add(cyl(0.01, 0.01, 0.34, '#ffffff', x, h + 0.17, z)); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.2, -0.06); f.lineTo(0, -0.12); g.add(mesh(new THREE.ShapeGeometry(f), mat(flag, { side: THREE.DoubleSide }), x, h + 0.33, z)); }
  };
  tower(-0.4, 0.05, 0.16, 0.42, '#ff3b5c'); tower(0.4, 0.05, 0.16, 0.42, '#1f9be0'); tower(0, -0.15, 0.2, 0.66, '#ffb703');
  g.add(sandy(box(0.8, 0.3, 0.2, 'white', 0, 0.15, 0.06))); [-0.24, -0.08, 0.08, 0.24].forEach(x => g.add(sandy(box(0.09, 0.09, 0.2, 'white', x, 0.34, 0.06))));
  g.add(cyl(0.085, 0.085, 0.03, '#7b4a22', 0, 0.12, 0.165, { r: [1.57, 0, 0] }), box(0.17, 0.12, 0.03, '#7b4a22', 0, 0.06, 0.165, { round: 0.005 }));
  g.add(sandy(mesh(new THREE.SphereGeometry(0.72, 40, 20), 'white', 0, 0, 0, { s: [1, 0.09, 0.62] }))); g.add(at(group(lathe([[0.07, 0], [0.1, 0.17]], mat('#ff5d8f', { side: THREE.DoubleSide })), torus(0.1, 0.012, '#ff8fb3', 0, 0.17, 0, { r: [1.57, 0, 0] })), 0.55, 0.05, 0.3)); return g;
}
export function tree(seed, cols, apples) {
  const r = rng(seed), k = [[0, 1.55, 0, 0.62], [-0.42, 1.3, 0.12, 0.42], [0.45, 1.32, 0.05, 0.44], [-0.2, 1.88, -0.05, 0.4], [0.28, 1.86, 0.1, 0.38], [0.02, 1.25, 0.34, 0.42]].map(q => [q[0] + (r() - 0.5) * 0.12, q[1] + (r() - 0.5) * 0.12, q[2], q[3]]);
  const g = group(bark([[0.02, -0.03, 0], [-0.03, 0.4, 0], [0.03, 0.9, 0], [0, 1.4, 0]], t => 0.17 - 0.07 * t + 0.09 * Math.pow(1 - t, 8), '#4f3019', '#a06c3c', seed), bark([[0, 0.75, 0], [0.22, 1.05, 0.05], [0.42, 1.3, 0.05]], 0.05, '#4f3019', '#8f5f34', seed), bark([[0, 0.7, 0], [-0.2, 0.98, 0.05], [-0.4, 1.25, 0.1]], 0.05, '#4f3019', '#8f5f34', seed), core(k, cols[0]), foliage(k, cols, { seed, leaf: 0.1, density: 1500 }));
  if (apples) for (let i = 0; i < 13; i++) { const c = k[i % k.length], a = r() * 6.283, u = r() * 1.2 - 0.6, s = Math.sqrt(1 - u * u); g.add(ball(0.058, glossy(apples), c[0] + Math.sin(a) * s * c[3] * 0.98, c[1] + u * c[3] * 0.85, c[2] + Math.abs(Math.cos(a)) * s * c[3] * 0.98)); }
  return g;
}
export function pine(seed, snow) {
  const r = rng(seed), g = group(bark([[0, -0.03, 0], [0.01, 0.5, 0], [0, 2.1, 0]], t => 0.13 * (1 - t * 0.8), '#3d2614', '#7f5430', seed)), n = 15, P = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), R = 0.68 * Math.pow(1 - t, 0.9) + 0.1, y = 0.42 + t * 1.76, m = Math.round(26 - 14 * t);
    for (let j = 0; j < m; j++) { const b = blade(R * (0.92 + 0.2 * r()), 0.115 * (1.05 - t * 0.5), 0.85, snow ? '#12503f' : '#17693c', snow ? '#2f8f73' : (j % 3 ? '#3fb55a' : '#7bdc6a'), { fold: 0.5 }); b.position.set(0, y + r() * 0.06, 0); b.rotation.set(0, j / m * 6.283 + i * 0.7, -0.12 - r() * 0.14, 'YXZ'); g.add(b);
      if (snow && r() < 0.75) { const s = blade(R * (0.8 + 0.2 * r()), 0.1 * (1.05 - t * 0.5), 0.85, '#ffffff', '#ffffff', { fold: 0.3 }); s.position.set(0, y + 0.06, 0); s.rotation.copy(b.rotation); g.add(s); } } }
  if (snow) g.add(cone(0.09, 0.2, '#ffffff', 0, 2.28, 0)); else g.add(cone(0.05, 0.2, '#3aa54f', 0, 2.27, 0)); return g;
}
function mushroom() {
  const one = (R, h, c) => { const g = group(lathe([[R * 0.42, 0], [R * 0.34, h * 0.4], [R * 0.3, h * 0.8], [0, h * 0.82]], '#fff4e2')); const cap = mesh(new THREE.SphereGeometry(R, 48, 24, 0, 6.283, 0, 1.75), glossy(c), 0, h * 0.72, 0, { s: [1, 0.82, 1] }); g.add(cap, mesh(new THREE.CircleGeometry(R * 0.97, 48), '#f3dcc0', 0, h * 0.72 - R * 0.13, 0, { r: [1.57, 0, 0] })); const q = rng(4); for (let i = 0; i < 17; i++) { const a = i * 2.4, u = 0.12 + i / 17 * 0.85, s = Math.sqrt(1 - (1 - u) * (1 - u)); g.add(ball(R * (0.1 + 0.06 * q()), '#ffffff', Math.sin(a) * s * R * 0.985, h * 0.72 + (1 - u) * R * 0.82 * 0.985, Math.cos(a) * s * R * 0.985, [1, 0.6, 1])); } return g; };
  return group(at(one(0.33, 0.56, '#ef233c'), -0.05, 0, 0), at(one(0.17, 0.3, '#ff6b35'), 0.3, 0, 0.16), at(one(0.12, 0.2, '#ef233c'), -0.33, 0, 0.2), tuft(12, 0.22, 0.03, '#2a7d32', '#7ed957', 3, { spread: 0.7 }));
}
export function flower(cs, seed, n = 7) {
  const r = rng(seed), g = group(tuft(16, 0.32, 0.035, '#227a35', '#74d25a', seed, { spread: 0.35 }));
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 0.36, z = (r() - 0.5) * 0.3, h = 0.32 + r() * 0.38, c = cs[i % cs.length], f = new THREE.Group(); g.add(tube([[x * 0.5, 0, z * 0.5], [x * 0.8, h * 0.5, z], [x, h, z]], 0.011, '#2f8f3c', { n: 12 }));
    for (let p = 0; p < 6; p++) { const a = p / 6 * 6.283; f.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), mat(c, { roughness: 0.5 }), Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0, { s: [1, 1, 0.35] })); } f.add(ball(0.034, '#ffd23f', 0, 0, 0.012)); f.position.set(x, h, z); f.rotation.set(-0.35, (r() - 0.5) * 0.8, 0); g.add(f); }
  return g;
}
function snowman() {
  const s = (R, y, k) => paint(ball(R, 'white', 0, y, 0, [1, 0.93, 1]), (x, y2, z) => mix('#d5e4fa', '#ffffff', 0.55 + fbm(x * 6, y2 * 6, z * 6, k) * 0.7));
  const g = group(s(0.4, 0.33, 1), s(0.29, 0.84, 2), s(0.215, 1.21, 3), cone(0.04, 0.24, '#ff7a1a', 0.02, 1.2, 0.3, { r: [1.57, 0, 0] }), ball(0.028, glossy('#14151c'), -0.08, 1.27, 0.195), ball(0.028, glossy('#14151c'), 0.09, 1.27, 0.195));
  [-2, -1, 0, 1, 2].forEach(i => g.add(ball(0.016, '#14151c', i * 0.036, 1.115 + Math.abs(i) * 0.012, 0.192))); [0.74, 0.88].forEach(y => g.add(ball(0.03, glossy('#14151c'), 0, y, 0.292)));
  g.add(torus(0.17, 0.055, '#e63946', 0, 1.05, 0.01, { r: [1.57, 0, 0], s: [1, 1, 0.9] }), box(0.1, 0.3, 0.05, '#e63946', 0.13, 0.9, 0.24, { r: [-0.15, 0, 0.12] }), cyl(0.27, 0.27, 0.025, '#1b2033', 0, 1.375, 0), cyl(0.17, 0.18, 0.25, '#1b2033', 0, 1.5, 0), cyl(0.183, 0.183, 0.06, '#e63946', 0, 1.42, 0));
  [[-1, 0.2], [1, 0.35]].forEach(([k, u]) => g.add(tube([[k * 0.24, 0.9, 0.04], [k * 0.42, 0.98 + u * 0.1, 0.08], [k * 0.52, 1.02 + u * 0.2, 0.1]], 0.02, '#5b3a1e'), tube([[k * 0.44, 1.0, 0.08], [k * 0.5, 0.96, 0.14]], 0.013, '#5b3a1e'))); return g;
}
function gifts() {
  const one = (w, h, a, b) => group(box(w, h, w, glossy(a), 0, h / 2, 0, { round: 0.02 }), box(w * 1.06, h * 0.2, w * 1.06, glossy(a), 0, h * 0.94, 0, { round: 0.02 }), box(w * 0.2, h * 1.07, w * 1.08, glossy(b), 0, h * 0.53, 0, { round: 0.01 }), box(w * 1.08, h * 1.07, w * 0.2, glossy(b), 0, h * 0.53, 0, { round: 0.01 }), [-1, 1].map(k => torus(w * 0.17, w * 0.05, glossy(b), k * w * 0.17, h * 1.14, 0, { r: [0, 0.3 * k, 0], s: [1, 0.7, 1.6] })));
  return group(at(one(0.44, 0.4, '#8b3ff0', '#ffd23f'), -0.08, 0, -0.05, 0.4), at(one(0.27, 0.24, '#ff3b5c', '#ffffff'), 0.27, 0, 0.18, -0.35), at(one(0.2, 0.17, '#1fb5d6', '#ff8fb3'), -0.3, 0, 0.27, 0.8));
}
export function cactus(seed) {
  const rib = (pts, R) => { const N = 70, k = tube(pts, 1, 'white', { n: N }), c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), p = k.geometry.attributes.position, q = new THREE.Vector3(); const g = new THREE.TubeGeometry(c, N, 1, 96), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const t = Math.floor(i / 97) / N, j = i % 97, e = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.86) / 0.14), 2)))), rr = R * e * (1 + 0.11 * Math.cos(j / 96 * 6.283 * 12)); c.getPointAt(t, q); a.setXYZ(i, q.x + (a.getX(i) - q.x) * rr, q.y + (a.getY(i) - q.y) * rr, q.z + (a.getZ(i) - q.z) * rr); a._ = p; } g.computeVertexNormals(); const col2 = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const j = i % 97, m = mix('#1f6b3a', '#6cc465', 0.5 + 0.5 * Math.cos(j / 96 * 6.283 * 12)); col2.set([m.r, m.g, m.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col2, 3)); return mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); };
  const f = seed % 2 ? -1 : 1, g = group(rib([[0, -0.02, 0], [0, 0.8, 0], [0, 1.72, 0]], 0.19), rib([[0.05 * f, 0.72, 0], [0.36 * f, 0.76, 0.03], [0.42 * f, 1.0, 0.03], [0.42 * f, 1.36, 0.03]], 0.115), rib([[-0.05 * f, 0.5, 0], [-0.33 * f, 0.54, 0.03], [-0.38 * f, 0.76, 0.03], [-0.38 * f, 1.02, 0.03]], 0.105));
  [[0, 1.74, 0.02], [0.42 * f, 1.38, 0.05]].forEach(p => { for (let i = 0; i < 7; i++) g.add(mesh(new THREE.SphereGeometry(0.055, 12, 8), '#ff4f8b', p[0] + Math.cos(i * 0.9) * 0.05, p[1] + 0.02, p[2] + Math.sin(i * 0.9) * 0.05, { s: [0.6, 1.1, 0.6] })); g.add(ball(0.035, '#ffd23f', p[0], p[1] + 0.05, p[2])); });
  g.add(at(rock(0.3, 0.2, 0.26, ['#a65a34', '#e09a62'], seed, { detail: 4 }), 0.3, 0, 0.22), at(rock(0.2, 0.13, 0.2, ['#a65a34', '#e09a62'], seed + 3, { detail: 4 }), -0.28, 0, 0.26)); return g;
}
export const RED = ['#b04a28', '#f79a5c', '#ffc890'];
export const butte = seed => group(at(rock(1.5, 2.0, 1.2, RED, seed, { square: 0.6, strata: 10, detail: 26, rough: 1.0, sink: 0.45 }), -0.1, 0, 0), at(rock(0.95, 1.1, 0.8, RED, seed + 9, { square: 0.7, strata: 7, detail: 18, rough: 0.7 }), 0.62, 0, 0.3), at(rock(0.5, 0.36, 0.5, RED, seed + 5, { detail: 8 }), -0.8, 0, 0.45), tuft(9, 0.26, 0.03, '#6b7f35', '#b7c25a', seed, { spread: 0.2 }));
function sign() {
  const wood = (w, h, d, x, y, z, o) => paint(box(w, h, d, 'white', x, y, z, o), (a, b, c) => mix('#7a4b24', '#cf9458', fbm(a * 4 + 2, b * 24 + 2, c * 4, 5, 3) * 1.5 - 0.25));
  const t = picture(420, 150, (c, W, H) => { c.strokeStyle = '#4a2a12'; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; [90, 200, 310].forEach(x => { c.beginPath(); c.moveTo(x, 32); c.lineTo(x + 48, H / 2); c.lineTo(x, H - 32); c.stroke(); }); });
  return group(wood(0.09, 0.95, 0.09, -0.28, 0.47, 0), wood(0.09, 0.95, 0.09, 0.28, 0.47, 0), wood(0.94, 0.38, 0.07, 0, 0.72, 0.07, { r: [0, 0, 0.03] }), mesh(new THREE.PlaneGeometry(0.84, 0.3), new THREE.MeshStandardMaterial({ map: t, transparent: true }), 0, 0.72, 0.112, { r: [0, 0, 0.03], shadow: false }), at(rock(0.28, 0.2, 0.24, RED, 4, { detail: 4 }), 0.42, 0, 0.14));
}
export const GREENS = [['#145c2b', '#4fc24b', '#b6ea5e'], ['#1c6a38', '#79cf46', '#e2f06b'], ['#0f5240', '#36b277', '#a3efa0']];
export const props1 = {
  coqueiro: [3.1, 3.2, 330, () => at(palm(3, 0.5), -0.2, 0, 0)], 'coqueiro~2': [3.1, 3.2, 330, () => at(palm(8, -0.42), 0.2, 0, 0)],
  guardasol: [1.6, 1.5, 230, parasol], castelo: [1.5, 1.05, 230, () => at(sandcastle(), 0, 0, 0, -0.25)],
  arvore: [2.0, 2.6, 300, () => tree(5, GREENS[0], '#ff2f45')], 'arvore~2': [2.0, 2.6, 300, () => tree(11, GREENS[1])],
  pinheiro: [1.5, 2.5, 250, () => pine(2)], cogumelo: [1.0, 0.95, 170, mushroom], flor: [0.85, 0.95, 150, () => flower(['#ff5fa2', '#ffffff', '#ffb703'], 6)],
  pinheiroNeve: [1.5, 2.5, 250, () => pine(4, true)], boneco: [1.25, 1.75, 220, snowman], presente: [1.0, 0.7, 180, gifts],
  cacto: [1.25, 2.0, 210, () => cactus(2)], 'cacto~2': [1.25, 2.0, 210, () => cactus(5)], rochedo: [2.4, 2.1, 300, () => butte(3)], 'rochedo~2': [2.4, 2.1, 300, () => butte(21)], placa: [1.2, 1.1, 190, sign]
};
