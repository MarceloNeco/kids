// Shapes for the plush studio: small signed-distance functions and the mesh made from them (surface nets). No library besides Three.js.
import * as THREE from '/three/three.module.js';
export { THREE };
export const len = (x, y, z = 0) => Math.hypot(x, y, z), mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const both = f => [1, -1].map(f);
// ellipsoid at c, radii r, turned by rz (in the picture plane) and rx (nodding)
export const ell = (p, c, r, rz = 0, rx = 0) => {
  let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  if (rz) { const a = Math.cos(rz), b = Math.sin(rz); [x, y] = [a * x + b * y, -b * x + a * y]; }
  if (rx) { const a = Math.cos(rx), b = Math.sin(rx); [y, z] = [a * y + b * z, -b * y + a * z]; }
  const k0 = len(x / r[0], y / r[1], z / r[2]), k1 = len(x / r[0] / r[0], y / r[1] / r[1], z / r[2] / r[2]);
  return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
};
export const along = (p, a, b) => { let n = 0, d = 0; for (let i = 0; i < 3; i++) { n += (p[i] - a[i]) * (b[i] - a[i]); d += (b[i] - a[i]) ** 2; } return n / d; };
export const cap = (p, a, b, r1, r2 = r1) => { const h = cl(along(p, a, b)); return len(p[0] - mix(a[0], b[0], h), p[1] - mix(a[1], b[1], h), p[2] - mix(a[2], b[2], h)) - mix(r1, r2, h); };
export const box = (p, c, s, r = .02, rz = 0) => {
  let x = p[0] - c[0], y = p[1] - c[1]; const z = p[2] - c[2];
  if (rz) { const a = Math.cos(rz), b = Math.sin(rz); [x, y] = [a * x + b * y, -b * x + a * y]; }
  const q = [Math.abs(x) - s[0] + r, Math.abs(y) - s[1] + r, Math.abs(z) - s[2] + r];
  return len(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r;
};
export const ring = (p, c, r, t, rx = 0) => { let y = p[1] - c[1], z = p[2] - c[2]; const x = p[0] - c[0]; if (rx) { const a = Math.cos(rx), b = Math.sin(rx); [y, z] = [a * y + b * z, -b * y + a * z]; } return len(len(x / r[0], z / r[1]) * Math.min(...r) - Math.min(...r), y) - t; };
export const flat = (p, a, b, r1, r2, f) => cap([p[0], p[1], p[2] * f], [a[0], a[1], a[2] * f], [b[0], b[1], b[2] * f], r1, r2) / Math.max(1, f * .8);
export const su = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const sd = (a, b, k) => -su(-a, b, k), si = (a, b, k) => -su(-a, -b, k);
export const min = Math.min, max = Math.max;
export const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const hash = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
// wool: round bumps over a shape
export const bumps = (p, s, h) => { const i = p.map(v => Math.floor(v / s)); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const q = [i[0] + a, i[1] + b, i[2] + c]; m = Math.min(m, len((q[0] + .2 + .6 * hash(...q)) * s - p[0], (q[1] + .2 + .6 * hash(q[1], q[2], q[0])) * s - p[1], (q[2] + .2 + .6 * hash(q[2], q[0], q[1])) * s - p[2])); } return h * (1 - ss(0, s * .85, m)); };
export const tube = (pts, r, closed = false) => { const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed); return new THREE.TubeGeometry(C, Math.max(24, pts.length * 12), r, 10, closed); };

export function mesh(f, b0, b1, s) {
  const nx = Math.ceil((b1[0] - b0[0]) / s), ny = Math.ceil((b1[1] - b0[1]) / s), nz = Math.ceil((b1[2] - b0[2]) / s), X = nx + 1, Y = ny + 1, g = new Float32Array(X * Y * (nz + 1)), I = (i, j, k) => i + X * (j + Y * k);
  // coarse pass first: far cells are skipped (the functions are close to true distances)
  const q = 4, far = s * q * 2.6;
  for (let k = 0; k <= nz; k += q) for (let j = 0; j <= ny; j += q) for (let i = 0; i <= nx; i += q) {
    const d = f([b0[0] + (i + q / 2) * s, b0[1] + (j + q / 2) * s, b0[2] + (k + q / 2) * s]), skip = Math.abs(d) > far;
    for (let c = k; c < Math.min(k + q, nz + 1); c++) for (let b = j; b < Math.min(j + q, ny + 1); b++) for (let a = i; a < Math.min(i + q, nx + 1); a++) g[I(a, b, c)] = skip ? d : f([b0[0] + a * s, b0[1] + b * s, b0[2] + c * s]);
  }
  const id = new Int32Array(g.length).fill(-1), P = [], T = [], v = new Float32Array(8);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let m = 0; for (let e = 0; e < 8; e++) { v[e] = g[I(i + (e & 1), j + (e >> 1 & 1), k + (e >> 2))]; if (v[e] < 0) m |= 1 << e; }
    if (!m || m === 255) continue; let c = 0, x = 0, y = 0, z = 0;
    for (let e = 0; e < 8; e++) for (const d of [1, 2, 4]) if (!(e & d)) { const w = e | d; if ((v[e] < 0) !== (v[w] < 0)) { const t = v[e] / (v[e] - v[w]); x += (e & 1) + (d === 1 ? t : 0); y += (e >> 1 & 1) + (d === 2 ? t : 0); z += (e >> 2) + (d === 4 ? t : 0); c++; } }
    id[I(i, j, k)] = P.length / 3; P.push(b0[0] + (i + x / c) * s, b0[1] + (j + y / c) * s, b0[2] + (k + z / c) * s);
  }
  const Q = (a, b, c, d, w) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (w) T.push(a, b, c, a, c, d); else T.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const a = g[I(i, j, k)] < 0;
    if (a !== (g[I(i + 1, j, k)] < 0)) Q(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], a);
    if (a !== (g[I(i, j + 1, k)] < 0)) Q(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], a);
    if (a !== (g[I(i, j, k + 1)] < 0)) Q(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], a);
  }
  const N = [], e = s * .6;
  for (let i = 0; i < P.length; i += 3) { const n = [0, 1, 2].map(a => { const u = [P[i], P[i + 1], P[i + 2]], w = [...u]; u[a] += e; w[a] -= e; return f(u) - f(w); }), l = len(...n) || 1; N.push(n[0] / l, n[1] / l, n[2] / l); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(T); return G;
}
