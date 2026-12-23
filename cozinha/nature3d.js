/* Mão na Massa — plants, fences and small street things shared by the town and by the places (spec docs/specs/mao-na-massa-3d.md).
   Everything here is still, made to be baked; what sways or is picked is built by who uses it. */
import { THREE, box, soft, cyl, ball, cone, leaf, glow, group, at } from './stage3d.js';

export function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }   // same garden every time

export function crown(color, r, parts) {   // tree top made of leaf clumps, darker below
  const g = new THREE.Group(), light = new THREE.Color(color).lerp(new THREE.Color('#e8ff9a'), 0.22).getStyle(), dark = new THREE.Color(color).multiplyScalar(0.78).getStyle();
  (parts || [[0, 0, 0, 1], [-0.62, -0.22, 0.1, 0.7], [0.62, -0.2, 0.12, 0.7], [0.05, -0.25, 0.62, 0.66], [0, -0.25, -0.6, 0.7]]).forEach(([x, y, z, k]) => g.add(leaf(r * k, y < -0.1 ? dark : color, x * r, y * r, z * r)));
  g.add(leaf(r * 0.62, light, -r * 0.2, r * 0.48, r * 0.12)); return g;
}
export function tree(color, height, r) { const c = crown(color, r || 1.05); c.position.y = (height || 1.5) + (r || 1.05) * 0.7; return group(cyl(0.13, 0.22, (height || 1.5) + 0.4, '#8f6238', 0, 0, 0, 9), c); }
export function pine(h) { return group(cyl(0.12, 0.16, 0.6, '#8f6238', 0, 0, 0, 8), cone(1, h * 0.5, '#3f8f4a', 0, 0.45, 0, 9), cone(0.78, h * 0.42, '#4a9f55', 0, 0.45 + h * 0.27, 0, 9), cone(0.5, h * 0.36, '#58b061', 0, 0.45 + h * 0.52, 0, 9)); }
export function bush(r, color) { return group(leaf(r, color || '#5cb84f', 0, r * 0.6, 0), leaf(r * 0.72, color || '#5cb84f', r * 0.8, r * 0.45, 0.1), leaf(r * 0.66, '#7ccf66', -r * 0.7, r * 0.42, 0.12)); }
export function flower(color, h) { h = h || 0.4; const g = group(cyl(0.025, 0.03, h, '#4a9a3a', 0, 0, 0, 5)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, p = ball(0.075, color, Math.cos(a) * 0.09, h, Math.sin(a) * 0.09); p.scale.y = 0.6; g.add(p); } g.add(ball(0.065, '#ffd23f', 0, h + 0.02, 0)); return g; }
export function grass(color) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = cone(0.045, 0.26 + (i % 2) * 0.1, color || '#5fae45', (i - 1.5) * 0.07, 0, (i % 2) * 0.06, 5); b.rotation.z = (1.5 - i) * 0.22; g.add(b); } return g; }
export function rock(r) { const s = leaf(r, '#a9b0ba', 0, r * 0.35, 0); s.scale.set(1.2, 0.72, 1); return s; }
// wooden fence along a line from (x0,z0) to (x1,z1)
export function fence(x0, z0, x1, z1) {
  const g = new THREE.Group(), len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.1)), a = Math.atan2(-(z1 - z0), x1 - x0), rail = new THREE.Group();
  for (let i = 0; i <= n; i++) { const f = i / n; g.add(at(soft(0.16, 0.86, 0.12, '#f7ead2', 0, 0, 0, 0.05), x0 + (x1 - x0) * f, 0.43, z0 + (z1 - z0) * f, a)); }
  for (const y of [0.28, 0.6]) rail.add(box(len, 0.1, 0.06, '#e8d3ae', 0, y, 0)); g.add(at(rail, (x0 + x1) / 2, 0, (z0 + z1) / 2, a)); return g;
}
export function lamp() { return group(cyl(0.07, 0.1, 2.5, '#4c5568', 0, 0, 0, 8), cyl(0.16, 0.2, 0.12, '#4c5568', 0, 2.42, 0, 10), glow(ball(0.21, '#fff0b0', 0, 2.68, 0)), cone(0.26, 0.18, '#4c5568', 0, 2.82, 0, 10)); }
export function bench() { return group(soft(1.4, 0.1, 0.42, '#c98a4b', 0, 0.38, 0, 0.04), soft(1.4, 0.34, 0.08, '#c98a4b', 0, 0.56, -0.2, 0.04), box(0.1, 0.4, 0.36, '#4c5568', -0.55, 0, 0), box(0.1, 0.4, 0.36, '#4c5568', 0.55, 0, 0)); }
// scatter small things over a floor, away from where people walk: free(x, z) says if the spot is allowed
export function scatter(g, w, d, n, seed, free) {
  const r = rnd(seed), colors = ['#ff7fa8', '#ffffff', '#ffb347', '#b58cff', '#ff6b5a'];
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * w, z = (r() - 0.5) * d, k = r(); if (free && !free(x, z)) continue; g.add(at(k < 0.55 ? grass() : k < 0.85 ? flower(colors[Math.floor(r() * 5)], 0.22 + r() * 0.16) : rock(0.12 + r() * 0.12), x, 0, z, r() * 6)); }
}
