// Vruuum! scenery studio: building blocks for the 3D models (used only to bake the images, never by the game page).
// 1 unit = 1000 world units of the game (the road is 4 wide). y is up; the sun comes from the right, front and above.
import * as THREE from '/motor-pixel/1.0/libs/three.module.js';
export { THREE };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lat = (x, y, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = t => t * t * t * (t * (t * 6 - 15) + 10), mod = (a, n) => ((a % n) + n) % n;
// value noise; px, py: period in cells (0 = no period), so the image repeats without a seam
export function noise(x, y, z = 0, s = 1, px = 0, py = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const g = (i, j, k) => lat(px ? mod(X + i, px) : X + i, py ? mod(Y + j, py) : Y + j, Z + k, s), m = (a, b, t) => a + (b - a) * t;
  return m(m(m(g(0, 0, 0), g(1, 0, 0), u), m(g(0, 1, 0), g(1, 1, 0), u), v), m(m(g(0, 0, 1), g(1, 0, 1), u), m(g(0, 1, 1), g(1, 1, 1), u), v), w);
}
export function fbm(x, y, z = 0, s = 1, oct = 4, px = 0, py = 0) {
  let a = 0.5, t = 0, n = 0;
  for (let o = 0; o < oct; o++) { t += a * noise(x, y, z, s + o * 17, px, py); n += a; a *= 0.5; x *= 2; y *= 2; z *= 2; px *= 2; py *= 2; }
  return t / n;
}
export const col = h => new THREE.Color(h);
export const mix = (a, b, t) => col(a).lerp(col(b), Math.max(0, Math.min(1, t)));

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o });
export const glossy = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.25, ...o });
export const glow = (color, k = 1.4) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: k, roughness: 1 });
const VC = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...o });

export function mesh(geo, m, x = 0, y = 0, z = 0, o = {}) {
  const k = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); k.position.set(x, y, z);
  if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  k.castShadow = o.shadow !== false; k.receiveShadow = true; return k;
}
export const group = (...a) => { const g = new THREE.Group(); a.flat(9).forEach(k => k && g.add(k)); return g; };
export const at = (g, x, y, z, ry = 0, s = 1) => { g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); return g; };
export const ball = (r, m, x, y, z, s) => mesh(new THREE.SphereGeometry(r, 40, 28), m, x, y, z, { s });
export const cyl = (r1, r2, h, m, x, y, z, o = {}) => mesh(new THREE.CylinderGeometry(r1, r2, h, o.seg || 36, 1, !!o.open), m, x, y, z, o);
export const cone = (r, h, m, x, y, z, o = {}) => mesh(new THREE.ConeGeometry(r, h, o.seg || 36), m, x, y, z, o);
export const torus = (R, r, m, x, y, z, o = {}) => mesh(new THREE.TorusGeometry(R, r, 18, 60, o.arc || Math.PI * 2), m, x, y, z, o);
// box with soft edges
export function box(w, h, d, m, x = 0, y = 0, z = 0, o = {}) {
  const r = Math.min(o.round ?? 0.03, w / 2.01, h / 2.01, d / 2.01), s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - r * 2), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3 }); g.translate(0, 0, -(d - r * 2) / 2);
  return mesh(g, m, x, y, z, o);
}
export const lathe = (pts, m, x = 0, y = 0, z = 0, o = {}) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 64), m, x, y, z, o);
export function tube(pts, r, m, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, o.n || 40, 1, 14), p = g.attributes.position, N = o.n || 40, q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 15) / N, k = typeof r === 'function' ? r(t) : r; c.getPointAt(t, q); p.setXYZ(i, q.x + (p.getX(i) - q.x) * k, q.y + (p.getY(i) - q.y) * k, q.z + (p.getZ(i) - q.z) * k); }
  g.computeVertexNormals(); return mesh(g, m, 0, 0, 0, o);
}
// colour a mesh point by point: f(x, y, z, normal) -> THREE.Color
export function paint(k, f, o = {}) {
  const g = k.geometry = k.geometry.index && o.flat ? k.geometry.toNonIndexed() : k.geometry; if (o.flat) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); k.material = VC({ flatShading: !!o.flat, roughness: o.rough ?? 0.85, side: o.side ?? THREE.FrontSide }); return k;
}
// push the surface in and out with noise
export function lumpy(k, amp, freq, seed = 1) {
  const g = k.geometry, p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length() || 1, d = (fbm(v.x * freq + 9, v.y * freq + 9, v.z * freq + 9, seed) - 0.5) * 2 * amp; v.multiplyScalar(1 + d / l); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return k;
}
// rock: faceted, with darker cracks and an optional top colour (moss, snow, sand)
export function rock(w, h, d, colors, seed, o = {}) {
  const g = new THREE.IcosahedronGeometry(1, o.detail ?? 9), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = 1 + (fbm(v.x * 1.6 + 5, v.y * 1.6 + 5, v.z * 1.6 + 5, seed, 3) - 0.5) * (o.rough ?? 0.9), q = o.square ?? 0.35, m = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)), s = n * (1 - q + q / m);
    let y = v.y * s; if (o.strata) y = Math.round(y * o.strata) / o.strata * 0.55 + y * 0.45;
    p.setXYZ(i, v.x * s * w / 2, y * h / 2, v.z * s * d / 2);
  }
  g.computeVertexNormals(); const k = mesh(g, '#fff', 0, h * (o.sink ?? 0.42), 0);
  return paint(k, (x, y, z, ny) => { const n = fbm(x * 3 / w + 7, y * 5 / h + 7, z * 3 / d + 7, seed + 4, 4); const c = mix(colors[0], colors[1], n * 1.7 - 0.35).lerp(col(colors[2] || colors[1]), Math.max(0, y / h) * 0.5); if (o.top && ny > (o.topAt ?? 0.55) + (n - 0.5) * 0.7) c.lerp(col(o.top), 0.95); return c.multiplyScalar(0.72 + 0.35 * Math.min(1, (y / h + 0.55))); }, { flat: o.flat !== false });
}
// fluffy foliage: thousands of small leaves whose light follows the round shape of each clump
export function foliage(clumps, colors, o = {}) {
  const r = rng(o.seed || 1), P = [], N = [], C = [], a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3(), nrm = new THREE.Vector3(), size = o.leaf || 0.11, stretch = o.stretch || 1.5;
  let y0 = 1e9, y1 = -1e9; clumps.forEach(c => { y0 = Math.min(y0, c[1] - c[3]); y1 = Math.max(y1, c[1] + c[3]); });
  for (const [cx, cy, cz, R, sy = 0.85] of clumps) {
    const n = Math.round((o.density || 900) * R * R);
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1, th = r() * 6.283, s = Math.sqrt(1 - u * u); nrm.set(s * Math.cos(th), u, s * Math.sin(th));
      const d = R * (0.72 + 0.32 * r()), x = cx + nrm.x * d, y = cy + nrm.y * d * sy, z = cz + nrm.z * d;
      a.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(nrm).normalize(); b.crossVectors(nrm, a).addScaledVector(nrm, (r() - 0.5) * 1.2).normalize();
      const L = size * (0.7 + 0.7 * r()), W = L / stretch, k = (y - y0) / (y1 - y0);
      const c = mix(colors[0], colors[1], k * 1.1 - 0.1 + (r() - 0.5) * 0.35); if (colors[2] && r() < k * 0.35) c.lerp(col(colors[2]), 0.7); c.multiplyScalar(0.7 + 0.3 * ((d / R - 0.72) / 0.32));
      t.set(x, y, z); const v = [[0, -1], [0.8, -0.2], [0.6, 0.5], [0, 1], [-0.6, 0.5], [-0.8, -0.2]].map(([i2, j2]) => q.copy(t).addScaledVector(a, i2 * W).addScaledVector(b, j2 * L).clone());
      for (let f = 1; f < 5; f++) for (const e of [v[0], v[f], v[f + 1]]) { P.push(e.x, e.y, e.z); N.push(nrm.x, nrm.y + 0.25, nrm.z); C.push(c.r, c.g, c.b); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = VC({ side: THREE.DoubleSide, roughness: 0.7 }); if (o.emissive) { m.emissive = col(o.emissive); m.emissiveIntensity = o.emissiveIntensity || 0.4; }
  // leaves seen from behind keep the light of the clump
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vNormal ); nonPerturbedNormal = normal;'); };
  const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; return k;
}
// core that hides the holes between the leaves
export const core = (clumps, c) => clumps.map(([x, y, z, R, sy = 0.85]) => ball(R * 0.74, c, x, y, z, [1, sy, 1]));
// a long curved blade (palm leaf, fern, grass)
export function blade(len, wid, droop, c0, c1, o = {}) {
  const n = 14, P = [], I = [], C = [], fold = o.fold ?? 0.35;
  for (let i = 0; i <= n; i++) { const t = i / n, w = wid * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07)) * (1 - t * 0.35), x = len * Math.sin(t * droop) / Math.max(0.01, droop), y = -len * (1 - Math.cos(t * droop)) / Math.max(0.01, droop) + (o.lift || 0) * len * t; const c = mix(c0, c1, t); [-1, 0, 1].forEach(s => { P.push(x, y - Math.abs(s) * w * fold, s * w); const q = c.clone().multiplyScalar(s ? 1 : 0.82); C.push(q.r, q.g, q.b); }); if (i < n) for (const s of [0, 1]) { const a = i * 3 + s; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const k = new THREE.Mesh(g, VC({ side: THREE.DoubleSide, roughness: 0.55 })); k.castShadow = k.receiveShadow = true; return k;
}
export function tuft(n, len, wid, c0, c1, seed, o = {}) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = blade(len * (0.6 + 0.5 * r()), wid, o.droop ?? 1.3, c0, c1, { lift: 0 }); b.rotation.set(0, r() * 6.283, 0.75 + 0.6 * r(), 'YXZ'); b.position.set((r() - 0.5) * (o.spread || 0.2), 0, (r() - 0.5) * (o.spread || 0.2)); g.add(b); }
  return g;
}
// image painted by code and stuck on a surface
export function picture(w, h, f) { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
