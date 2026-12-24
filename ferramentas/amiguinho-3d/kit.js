// Helpers to model clothes and accessories: a part from a shape and a look, placed shapes, bows, beads, points on the body.
import { ell, cap, box, su, sd, ss, both, tube, THREE, hex, len, mix, cl, along } from './sdf.js';
import { ALL, OCC, torso, arm, leg, armT, SHO, ELB, HAND, skull0, surfOf } from './body.js';
export * from './sdf.js'; export { ALL, OCC, torso, arm, leg, armT, SHO, ELB, HAND, skull0, surfOf };
// the box of a shape, found with a coarse look around the buddy
function boxOf(f, h) { const a = [9, 9, 9], b = [-9, -9, -9], g = .055; for (let x = h[0][0]; x < h[1][0]; x += g) for (let y = h[0][1]; y < h[1][1]; y += g) for (let z = h[0][2]; z < h[1][2]; z += g) if (f([x, y, z]) < g) { const p = [x, y, z]; for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); } } return [a.map(v => v - .09), b.map(v => v + .09)]; }
const AROUND = [[-1.5, -.12, -1.2], [1.5, 3.1, 1.4]];
// look: '#hex' = fixed colour · [r, g, b] = where the picked colours go (light, accent, mark) · function(p) → { m } or, with fix, { c }
// o: k kind of material, g gloss, fur length of the pile, open thin shell seen from inside, geo ready geometry, s mesh step
export function P(f, look, o = {}) {
  const p = { s: o.s || (o.fur ? .024 : .013), kind: o.k || 0, gloss: o.g || 0, open: o.open, scale: o.sc }; if (o.geo) p.geo = o.geo; else { p.f = f; [p.b0, p.b1] = o.box || boxOf(f, AROUND); }
  let q; if (typeof look === 'string') { const c = hex(look); q = () => ({ c }); } else if (Array.isArray(look)) { p.tint = 1; q = () => ({ m: look }); } else { p.tint = o.fix ? 0 : 1; q = look; }
  if (o.fur) { p.fur = 1; p.dens = o.dens || 84; p.look = (a, n) => ({ l: o.fur, comb: o.comb || [0, -.5, .1], ...q(a, n) }); } else p.look = q; return p;
}
export const G = (pts, r, look, o = {}) => P(null, look, { ...o, geo: tube(pts, r, o.closed) });
export const L = (parts, o = {}) => ({ parts: [].concat(parts).flat(9), occ: ALL, ...o });
// a shape made around the origin, put at c with size s, turned by rz (picture plane), ry (around the body) and rx (nodding)
export const at = (f, c, s = 1, rz = 0, ry = 0, rx = 0) => { const [a, b, u, v, m, n] = [Math.cos(rz), Math.sin(rz), Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)]; return p => { let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; [x, z] = [u * x - v * z, v * x + u * z]; [y, z] = [m * y + n * z, -n * y + m * z]; [x, y] = [a * x + b * y, -b * x + a * y]; return f([x / s, y / s, z / s]) * s; }; };
export const uni = (...f) => p => { let d = 9; for (const g of f) d = Math.min(d, g(p)); return d; };
export const melt = (k, ...f) => p => { let d = 9; for (const g of f) d = su(d, g(p), k); return d; };
export const ball = (c, r) => p => len(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
// flat shapes with a rounded edge (star, heart, any outline given as a distance in the plane), t = half thickness
export const slab = (d2, t = .06, r = .03) => p => { const a = d2(p[0], p[1]) + r, b = Math.abs(p[2]) - t + r; return Math.min(Math.max(a, b), 0) + len(Math.max(a, 0), Math.max(b, 0)) - r; };
export const star2 = (R = 1, n = 5, k = .5) => (x, y) => { const a = Math.atan2(x, y), s = Math.PI / n, u = Math.abs(((a / s / 2 + 1000.5) % 1) - .5) * 2 * s, l = len(x, y), px = l * Math.cos(u), py = l * Math.sin(u), qx = R * k * Math.cos(s), qy = R * k * Math.sin(s), nx = qy, ny = R - qx, m = len(nx, ny); return ((px - R) * nx + py * ny) / m; };
export const heart2 = (S = 1) => (x, y) => { x = Math.abs(x) / S; y = y / S + .5; const d = x + y > 1 ? len(x - .25, y - .75) - .3536 : Math.sqrt(Math.min(x * x + (y - 1) ** 2, (x - .5 * Math.max(x + y, 0)) ** 2 + (y - .5 * Math.max(x + y, 0)) ** 2)) * Math.sign(x - y); return d * S; };
export const bowF = p => { let d = 9; const x = Math.abs(p[0]), k = p[0] < 0 ? -1 : 1, fold = .020 * Math.sin(Math.atan2(p[1], x + .02) * 13) * ss(.95, .15, x) * ss(.05, .2, x); d = cap([x, p[1] - .03 * k, p[2] * 1.7], [.16, 0, 0], [.66, .03, .02], .12, .33) * .75 + fold; d = Math.max(d, -(ell([x, p[1], p[2]], [.86, .02, .06], [.10, .20, .16]))); d = su(d, ell(p, [0, 0, .07], [.13, .17, .17]), .05); return Math.min(d, cap([x, p[1], (p[2] + .06) * 2.6], [.05, -.10, 0], [.34, -.62, 0], .06, .14) * .55); };
export const bow = (c, s, rz = 0, ry = 0, rx = 0) => at(bowF, c, s, rz, ry, rx);
export const beads = (pts, r, look, o = {}) => pts.map((p, i) => P(null, typeof look === 'function' ? look(i) : look, { g: .5, ...o, geo: new THREE.SphereGeometry(typeof r === 'function' ? r(i) : r, 14, 10).translate(...p) }));
// points around: a ring of n points, radius a (x) and b (z), at height y(angle)
export const round = (n, a, b, y, c = [0, 0], from = 0, to = 2 * Math.PI) => Array.from({ length: n }, (_, i) => { const t = from + (to - from) * i / (Math.abs(to - from) > 6.28 ? n : n - 1); return [c[0] + a * Math.sin(t), typeof y === 'function' ? y(t) : y, c[1] + b * Math.cos(t)]; });
export const chest = (off = .12) => { const f = surfOf(p => torso(p) - off); return (x, y) => [x, y, f(x, y)]; }, brow = (off = .02) => { const f = surfOf(p => skull0(p) - off); return (x, y) => [x, y, f(x, y)]; };
// ring of points around the left (k = -1) or right arm at t (0 shoulder … 1 hand)
export const wrist = (k, t, r, n, from = 0, to = 2 * Math.PI) => { const a = new THREE.Vector3(...SHO(k)), b = new THREE.Vector3(...ELB(k)), d = b.clone().sub(a).normalize(), u = new THREE.Vector3(0, 0, 1).cross(d).normalize(), v = d.clone().cross(u), c = a.clone().lerp(b, t); return Array.from({ length: n }, (_, i) => { const w = from + (to - from) * i / (to - from > 6.28 ? n : n - 1 || 1), q = c.clone().addScaledVector(u, Math.sin(w) * r).addScaledVector(v, Math.cos(w) * r); return [q.x, q.y, q.z]; }); };
