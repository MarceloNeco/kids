/* Vruuum! 2.0: the vehicles in real 3D. Spec: docs/specs/vruuum-3d.md.
   The 37 vehicles are described once, in ../vruuum/modelos3d.js and cavalo.js (boxes, hulls, balls, tubes, wheels). There, a camera
   that carries a `g3` hands each piece over instead of painting it; Builder is that `g3`: it turns the pieces into triangles.
   Drawings of the faces (windows, letters, stripes) go to a small sheet of the vehicle (Atlas), painted again only when they change. */
import * as THREE from '/motor-pixel/1.0/libs/three.module.js';

const PI = Math.PI, SUN = [-0.5, 0.78, -0.38];
const cache = new Map();
/* colour text of the 2D models -> [r, g, b, a] (0 to 255) */
export function colour(t) {
  let c = cache.get(t); if (c) return c;
  if (t[0] === '#') { let h = t.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); c = [n >> 16 & 255, n >> 8 & 255, n & 255, 255]; }
  else { const v = t.match(/[\d.]+/g).map(Number); c = [v[0], v[1], v[2], v[3] == null ? 255 : v[3] * 255]; }
  if (cache.size > 4000) cache.clear(); cache.set(t, c); return c;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const length = v => Math.hypot(v[0], v[1], v[2]);

function sphere(n, m) {   // directions of a ball of n slices and m rings, and its triangles
  const dir = [], tri = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, b = j / m * PI; dir.push(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; if (j) tri.push(a, a + 1, b); if (j < m - 1) tri.push(a + 1, b + 1, b); }
  return { dir: new Float32Array(dir), tri };
}
const BALLS = [sphere(8, 5), sphere(12, 8), sphere(18, 12), sphere(26, 18)], RING = 8, COS = [], SIN = [];
for (let i = 0; i <= RING; i++) { COS.push(Math.cos(i / RING * PI * 2)); SIN.push(Math.sin(i / RING * PI * 2)); }

class Mesh3 {   // growing list of triangles that is written again at every pose
  constructor() { this.cap = 3000; this.icap = 9000; this.pos = new Float32Array(this.cap * 3); this.nor = new Int8Array(this.cap * 4); this.col = new Uint8Array(this.cap * 4); this.uv = new Float32Array(this.cap * 2); this.idx = new Uint16Array(this.icap); this.n = this.i = 0; this.grown = true; }
  room(v, t) {
    if (this.n + v > this.cap) { this.cap = Math.min(65535, Math.max(this.cap * 2, this.n + v)); for (const [k, s, T] of [['pos', 3, Float32Array], ['nor', 4, Int8Array], ['col', 4, Uint8Array], ['uv', 2, Float32Array]]) { const a = new T(this.cap * s); a.set(this[k]); this[k] = a; } this.grown = true; }
    if (this.i + t > this.icap) { this.icap = Math.max(this.icap * 2, this.i + t); const a = new Uint16Array(this.icap); a.set(this.idx); this.idx = a; this.grown = true; }
  }
  v(x, y, z, nx, ny, nz, flag, c, a, u, w) {
    const k = this.n++, p = k * 3, q = k * 4;
    this.pos[p] = x; this.pos[p + 1] = y; this.pos[p + 2] = z; this.nor[q] = nx * 127; this.nor[q + 1] = ny * 127; this.nor[q + 2] = nz * 127; this.nor[q + 3] = flag;
    this.col[q] = c[0]; this.col[q + 1] = c[1]; this.col[q + 2] = c[2]; this.col[q + 3] = a; this.uv[k * 2] = u; this.uv[k * 2 + 1] = w; return k;
  }
  t(a, b, c) { this.idx[this.i++] = a; this.idx[this.i++] = b; this.idx[this.i++] = c; }
}

/* a context that paints nothing and only sums up what it was asked to paint: when the sum changes, the drawing changed */
let sum = 0;
const mix = v => { if (typeof v === 'number') sum = (sum * 31 + Math.round(v * 16)) | 0; else if (typeof v === 'string') for (let i = 0; i < v.length; i++) sum = (sum * 33 + v.charCodeAt(i)) | 0; };
const step = { addColorStop(a, b) { mix(a); mix(b); } }, called = {};
const spy = new Proxy({}, { get(o, k) { return called[k] || (called[k] = (...a) => { mix(k); a.forEach(mix); return /^create/.test(k) ? step : k === 'measureText' ? { width: 10 } : undefined; }); }, set(o, k, v) { mix(v); return true; } });

class Atlas {   // the sheet with the face drawings of one vehicle
  constructor(size, scale) {
    this.size = size; this.scale = scale; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = size; this.c = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.NoColorSpace; this.tex.premultiplyAlpha = true; this.tex.flipY = false; this.tex.anisotropy = 4; this.clear();
  }
  clear() { this.slots = []; this.x = 8; this.y = 0; this.row = 8; this.c.clearRect(0, 0, this.size, this.size); this.c.fillStyle = '#fff'; this.c.fillRect(0, 0, 8, 8); this.tex.needsUpdate = true; this.full = false; }
  // place of drawing number k: w by h model units, over the colour `base` (alpha `alfa`)
  slot(k, w, h, base, alfa, draw, check) {
    let s = this.slots[k]; const P = 2;
    if (!s) {
      const px = Math.max(16, Math.min(this.size / 2 - 8, Math.round(w * this.scale))), py = Math.max(16, Math.min(this.size / 2 - 8, Math.round(h * this.scale)));
      if (this.x + px + P * 2 > this.size) { this.x = 0; this.y += this.row; this.row = 0; }
      if (this.y + py + P * 2 > this.size) { this.full = true; return null; }
      s = this.slots[k] = { x: this.x + P, y: this.y + P, w: px, h: py, sum: null, asp: h / (w || 1) }; this.x += px + P * 2; this.row = Math.max(this.row, py + P * 2); check = true;
    }
    if (!check) return s;
    sum = 0; mix(base); draw(spy, s.asp); if (s.sum === sum) return s; s.sum = sum;
    const c = this.c; c.save(); c.beginPath(); c.rect(s.x - P, s.y - P, s.w + P * 2, s.h + P * 2); c.clip(); c.clearRect(s.x - P, s.y - P, s.w + P * 2, s.h + P * 2);
    c.globalAlpha = alfa == null ? 1 : alfa; c.fillStyle = base; c.fillRect(s.x - P, s.y - P, s.w + P * 2, s.h + P * 2); c.globalAlpha = 1;
    c.translate(s.x, s.y); c.scale(s.w / 100, s.h / 100); draw(c, s.asp); c.restore(); this.tex.needsUpdate = true; return s;
  }
}

export class Builder {
  constructor(atlas) { this.solid = new Mesh3(); this.glass = new Mesh3(); this.atlas = atlas; this.start(); }
  start(check) { this.solid.n = this.solid.i = this.glass.n = this.glass.i = 0; this.drawing = 0; this.check = !!check; this.glows = []; this.puffs = []; this.heads = []; this.shade = null; this.white = 4 / this.atlas.size; this.parts = this.boxes ? [] : null; }
  mark(M, from) { if (!this.boxes || M.n === from) return; const b = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }; for (let k = from; k < M.n; k++) for (let a = 0; a < 3; a++) { const v = M.pos[k * 3 + a]; b.min[a] = Math.min(b.min[a], v); b.max[a] = Math.max(b.max[a], v); } this.parts.push(b); }
  // flat piece seen from one side (both: from the two)
  face(pts, n, cor, draw, alfa, both) {
    let M = alfa != null && alfa < 0.99 ? this.glass : this.solid, c = colour(cor), a = M === this.glass ? alfa * 255 : 200, s = null; const f = M.n, z = pts.length, w = this.white;
    if (draw && z === 4) {
      s = this.atlas.slot(this.drawing++, length(sub(pts[1], pts[0])), length(sub(pts[3], pts[0])), cor, M === this.glass ? alfa : null, (g, asp) => { this.aspect(asp); draw(g); this.aspect(1); }, this.check);
      if (s) { c = [255, 255, 255]; a = M === this.glass ? 255 : 200; }
    }
    M.room(z, z * 3 - 6); const S = this.atlas.size;
    for (let k = 0; k < z; k++) M.v(pts[k][0], pts[k][1], pts[k][2], n[0], n[1], n[2], both ? 0 : 1, c, a, s ? (s.x + (k === 1 || k === 2 ? s.w : 0)) / S : w, s ? (s.y + (k > 1 ? s.h : 0)) / S : w);
    for (let k = 2; k < z; k++) M.t(f, f + k - 1, f + k); this.mark(M, f);
  }
  aspect(v) { if (this.setAspect) this.setAspect(v); }
  sheet(pts, n, cor, back, alfa) { if (cor === back) { this.face(pts, n, cor, null, alfa, true); return; } this.face(pts, n, cor, null, alfa); this.face(pts, [-n[0], -n[1], -n[2]], back, null, alfa); }
  hull(cuts, cor, op) {   // rounded body made of slices, smooth
    const N = 16, M = op.alfa != null ? this.glass : this.solid, A = op.alfa != null ? op.alfa * 255 : 255, w = this.white, from = M.n;
    const ring = cuts.map(f => { const r = [], e = 2 / (f.n || 3); for (let k = 0; k < N; k++) { const a = k / N * PI * 2, c = Math.cos(a), s = Math.sin(a); r.push([(f.x || 0) + f.w * Math.sign(c) * Math.pow(Math.abs(c), e), f.y + f.h * Math.sign(s) * Math.pow(Math.abs(s), e), f.z]); } return r; });
    const nor = ring.map((r, i) => r.map((p, k) => { const a = ring[Math.max(0, i - 1)][k], b = ring[Math.min(ring.length - 1, i + 1)][k], u = r[(k + 1) % N], v = r[(k + N - 1) % N]; let n = unit(cross(sub(u, v), sub(b, a))); const f = cuts[i], o = [p[0] - (f.x || 0), p[1] - f.y, 0]; if (n[0] * o[0] + n[1] * o[1] < 0) n = [-n[0], -n[1], -n[2]]; return n; }));
    M.room((ring.length - 1) * N * 4 + N * 2 + 2, (ring.length - 1) * N * 6 + N * 6);
    for (let i = 0; i < ring.length - 1; i++) for (let k = 0; k < N; k++) {
      const q = (k + 1) % N, P = [[i, k], [i, q], [i + 1, q], [i + 1, k]], mid = [0, 1, 2].map(a => (ring[i][k][a] + ring[i][q][a] + ring[i + 1][q][a] + ring[i + 1][k][a]) / 4), c = colour((op.pinta && op.pinta(k, mid)) || cor), f = M.n;
      for (const [x, y] of P) M.v(...ring[x][y], ...nor[x][y], 0, c, A, w, w); M.t(f, f + 1, f + 2); M.t(f, f + 2, f + 3);
    }
    for (const i of [0, ring.length - 1]) { const c = colour((op.tampa && op.tampa(i)) || cor), f = M.n; for (const p of ring[i]) M.v(...p, 0, 0, i ? 1 : -1, 0, c, A, w, w); for (let k = 2; k < N; k++) M.t(f, f + k - 1, f + k); }
    this.mark(M, from);
  }
  ball(p, rx, ry, rz, cores, vies, inc) {
    const c = colour(cores[1]), seen = c[3] < 250, M = seen ? this.glass : this.solid, r = Math.max(rx, ry, rz), B = BALLS[r < 0.1 ? 0 : r < 0.3 ? 1 : r < 0.8 ? 2 : 3], D = B.dir, n = D.length / 3, f = M.n, w = this.white, ci = Math.cos(inc || 0), si = Math.sin(inc || 0);
    M.room(n, B.tri.length);
    for (let k = 0; k < n; k++) {
      const x = D[k * 3], y = D[k * 3 + 1], z = D[k * 3 + 2]; let nx = x / rx, ny = y / ry, nz = z / rz, py = y * ry, pz = z * rz; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      if (inc) { const a = py * ci + pz * si; pz = -py * si + pz * ci; py = a; const b = ny * ci + nz * si; nz = -ny * si + nz * ci; ny = b; }
      M.v(p[0] + x * rx, p[1] + py, p[2] + pz, nx, ny, nz, 0, c, seen ? c[3] : 120, w, w);
    }
    for (const t of B.tri) M.idx[M.i++] = f + t; this.mark(M, f);
  }
  tube(a, b, ra, rb, cor) {   // round bar with round ends
    const d = unit(sub(b, a)), e = unit(cross(Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], d)), g = cross(d, e), c = colour(cor), M = this.solid, f = M.n, w = this.white, h = 0.7071;
    M.room(RING * 4 + 6, RING * 24);
    const rows = [[a, ra * h, -ra * h, h, -h], [a, ra, 0, 1, 0], [b, rb, 0, 1, 0], [b, rb * h, rb * h, h, h]];
    M.v(a[0] - d[0] * ra, a[1] - d[1] * ra, a[2] - d[2] * ra, -d[0], -d[1], -d[2], 0, c, 120, w, w);
    for (const [o, r, s, nr, nd] of rows) for (let k = 0; k < RING; k++) { const x = e[0] * COS[k] + g[0] * SIN[k], y = e[1] * COS[k] + g[1] * SIN[k], z = e[2] * COS[k] + g[2] * SIN[k]; M.v(o[0] + x * r + d[0] * s, o[1] + y * r + d[1] * s, o[2] + z * r + d[2] * s, x * nr + d[0] * nd, y * nr + d[1] * nd, z * nr + d[2] * nd, 0, c, 120, w, w); }
    const end = M.v(b[0] + d[0] * rb, b[1] + d[1] * rb, b[2] + d[2] * rb, d[0], d[1], d[2], 0, c, 120, w, w);
    for (let k = 0; k < RING; k++) { const q = (k + 1) % RING; M.t(f, f + 1 + k, f + 1 + q); for (let j = 0; j < 3; j++) { const x = f + 1 + j * RING; M.t(x + k, x + RING + k, x + RING + q); M.t(x + k, x + RING + q, x + q); } M.t(end, f + 1 + 3 * RING + q, f + 1 + 3 * RING + k); }
    this.mark(M, f);
  }
  line(pts, r, cor, alfa) {   // thin line (seams, spokes, reins)
    const M = alfa < 1 ? this.glass : this.solid, c = colour(cor), w = this.white, A = alfa < 1 ? alfa * 255 : 80, from = M.n;
    for (let j = 1; j < pts.length; j++) {
      const a = pts[j - 1], b = pts[j], d = unit(sub(b, a)), e = unit(cross(Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], d)), g = cross(d, e), f = M.n; M.room(6, 18);
      for (const o of [a, b]) for (let k = 0; k < 3; k++) { const an = k / 3 * PI * 2, x = [0, 1, 2].map(i => e[i] * Math.cos(an) + g[i] * Math.sin(an)); M.v(o[0] + x[0] * r, o[1] + x[1] * r, o[2] + x[2] * r, x[0], x[1], x[2], 0, c, A, w, w); }
      for (let k = 0; k < 3; k++) { const q = (k + 1) % 3; M.t(f + k, f + 3 + k, f + 3 + q); M.t(f + k, f + 3 + q, f + q); }
    }
    if (alfa >= 1) this.mark(M, from);
  }
  ring(p, R, r, cor) {   // bicycle tyre, standing along the road
    const M = this.solid, c = colour(cor), N = 28, K = 6, f = M.n, w = this.white; M.room(N * K, N * K * 6);
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i / N * PI * 2, b = k / K * PI * 2, cy = Math.cos(a), cz = Math.sin(a), n = [Math.sin(b), Math.cos(b) * cy, Math.cos(b) * cz]; M.v(p[0] + n[0] * r, p[1] + cy * R + n[1] * r, p[2] + cz * R + n[2] * r, ...n, 0, c, 80, w, w); }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = ((i + 1) % N) * K + k, q = i * K + (k + 1) % K, s = ((i + 1) % N) * K + (k + 1) % K; M.t(f + a, f + b, f + s); M.t(f + a, f + s, f + q); } this.mark(M, f);
  }
  wheel(cen, r, wide, cap, open, clock) {
    const M = this.solid, N = 20, w = this.white, f = M.n, turn = clock * 9, side = cen[0] >= 0 ? 1 : -1, P = [[-0.5, 0.6, -1, 0], [-0.5, 0.86, -0.9, 0.4], [-0.34, 1, -0.3, 0.95], [0.34, 1, 0.3, 0.95], [0.5, 0.86, 0.9, 0.4], [0.5, 0.6, 1, 0]], dark = [30, 30, 37], light = [44, 44, 54];
    M.room(N * 6 + 100, N * 30 + 240);
    for (let i = 0; i < N; i++) { const a = i / N * PI * 2 + turn, c = Math.cos(a), s = Math.sin(a); for (const [x, q, nx, nr] of P) M.v(cen[0] + x * wide, cen[1] + c * r * q, cen[2] + s * r * q, nx, nr * c, nr * s, 0, i % 2 ? dark : light, 60, w, w); }
    for (let i = 0; i < N; i++) for (let k = 0; k < 5; k++) { const a = f + i * 6 + k, b = f + ((i + 1) % N) * 6 + k; M.t(a, b, b + 1); M.t(a, b + 1, a + 1); }
    const bright = colour(cap), deep = bright.map(v => v * 0.42), plain = [58, 58, 68];
    for (const l of [-1, 1]) {   // rim: five arms and a hub
      const showy = open || l === side || cen[0] === 0, x = cen[0] + l * wide * 0.4;
      for (let k = 0; k < 10; k++) {
        const a = (k - 0.36) / 10 * PI * 2 + turn, b = (k + 1.36 - (k % 2 ? 0.72 : 0)) / 10 * PI * 2 + turn, up = k % 2 === 0, c = showy ? (up ? bright : deep) : plain, o = M.n, xo = x + l * wide * (up ? 0.05 : 0);
        M.v(xo + l * wide * 0.03, cen[1], cen[2], l, 0, 0, 0, c, showy ? 230 : 40, w, w);
        for (let j = 0; j <= 2; j++) { const an = a + (b - a) * j / 2; M.v(xo, cen[1] + Math.cos(an) * r * 0.63, cen[2] + Math.sin(an) * r * 0.63, l * 0.94, Math.cos(an) * 0.34, Math.sin(an) * 0.34, 0, c, showy ? 230 : 40, w, w); }
        M.t(o, o + 1, o + 2); M.t(o, o + 2, o + 3);
      }
    }
    this.mark(M, f);
  }
  ribbon(pts, half, cor) {   // hair, tail: flat strip that follows a line, thick in the middle
    const z = pts.length; for (let k = 1; k < z; k++) this.tube(pts[k - 1], pts[k], Math.max(0.012, half[k - 1] * 0.85), Math.max(0.012, half[k] * 0.85), cor);
  }
  bubble(p, rx, ry) { const M = this.glass, B = BALLS[3], D = B.dir, n = D.length / 3, f = M.n, w = this.white, c = [226, 244, 255]; M.room(n, B.tri.length); for (let k = 0; k < n; k++) M.v(p[0] + D[k * 3] * rx, p[1] + D[k * 3 + 1] * ry, p[2] + D[k * 3 + 2] * rx, D[k * 3], D[k * 3 + 1], D[k * 3 + 2], 2, c, 14, w, w); for (const t of B.tri) M.idx[M.i++] = f + t; this.mark(M, f); }
  blob(r, a) { this.shade = [r, a]; }
  glow(p, r, cor, force) { this.glows.push([p, r, colour(cor), force]); }
  puff(p, r, cor, a) { this.puffs.push([p, r, colour(cor), a]); }
  head(p, r) { this.heads.push([p, r]); }
}

/* ---------- on the screen ----------
   Each vehicle is seen by a camera of its own, as in the 2D game (behind it, nine units away, turned by the curve and by the place on the
   road), and laid on its point of the road with the same size: score, fire and sparks fall in the right place. */
const VERT = `
uniform mat3 uTurn; uniform vec3 uPivot, uEye; uniform vec4 uPlace; uniform vec4 uRoll; uniform vec4 uDepth; uniform vec4 uView; uniform float uFlat, uLift;
in vec4 nor; in vec4 col; out vec3 vN, vV; out vec4 vC; out vec2 vU; out float vF;
void main() {
  vec3 p = position; if (uFlat > 0.5) p = vec3(p.x + p.y * 0.42, 0.02, p.z + p.y * 0.3);
  vec3 q = uTurn * (p - uPivot); float z = 9.0 + q.z; vec2 s = vec2(q.x, -q.y) / z * uPlace.w;
  vec2 o = vec2(uPlace.x, uPlace.y) + s; vec2 b = o - uRoll.xy; o = uRoll.xy + vec2(b.x * uRoll.z - b.y * uRoll.w, b.x * uRoll.w + b.y * uRoll.z); o.y -= uFlat > 0.5 ? 0.0 : uLift;
  float d = max(uDepth.x + q.z * uDepth.y, 130.0);
  gl_Position = vec4(o.x * uView.x - 1.0, 1.0 - o.y * uView.y, uView.z + uView.w / d, 1.0) * z;
  vN = nor.xyz; vF = nor.w; vV = uEye - p; vC = col; vU = uv;
}`;
const FRAG = `
precision highp float; uniform sampler2D uMap; uniform vec3 uSky, uGround, uHaze, uRim; uniform vec2 uLight; uniform float uFlat, uGlass, uFog, uFade;
in vec3 vN, vV; in vec4 vC; in vec2 vU; in float vF; out vec4 o;
void main() {
  if (uFlat > 0.5) { o = vec4(0.0, 0.0, 0.0, uFade); return; }
  vec3 n = normalize(vN), v = normalize(vV); float nv = dot(n, v); if (vF > 0.0 && vF < 0.0100 && nv < 0.0) discard; if (nv < 0.0) { n = -n; nv = -nv; }
  vec4 t = texture(uMap, vU); vec3 base = t.rgb * vC.rgb; vec3 L = vec3(-0.516, 0.805, -0.292);
  float dif = max(dot(n, L), 0.0), gloss = uGlass > 0.5 ? 1.0 : vC.a, up = n.y * 0.5 + 0.5; vec3 h = normalize(L + v); float sp = pow(max(dot(n, h), 0.0), 42.0) * gloss, fr = pow(1.0 - nv, 4.0) * (0.25 + 0.75 * gloss);
  vec3 r = reflect(-v, n); vec3 env = mix(uGround, uSky, smoothstep(-0.25, 0.35, r.y));
  vec3 c = base * (mix(uGround, uSky, up) * 0.42 + uLight.x * dif * 0.62 + 0.27) + env * fr * 0.55 + vec3(sp * uLight.y) + uRim * pow(1.0 - nv, 3.0) * 0.5;
  c = mix(c, uHaze, uFog);
  if (uGlass > 0.5) { float a = t.a * vC.a, f = vF > 0.0100 ? pow(1.0 - nv, 2.2) * 0.75 + pow(max(dot(n, h), 0.0), 60.0) * 0.9 : fr * 0.5 + sp * 0.6; float k = clamp(a + f, 0.0, 1.0); if (vF > 0.0100) c = mix(c, vec3(0.93, 0.98, 1.0), 0.8); else c = t.rgb * vC.rgb * vC.a * (0.75 + 0.35 * dif) + (env * 0.5 + 0.4) * f; o = vec4(vF > 0.0100 ? c * k : c, k) * uFade; return; }
  if (uFade < 1.0) c = mix(c, vec3(0.80, 0.93, 1.0), 0.3);
  o = vec4(c, 1.0) * uFade;
}`;
const common = () => ({ uTurn: { value: new THREE.Matrix3() }, uPivot: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uPlace: { value: new THREE.Vector4() }, uRoll: { value: new THREE.Vector4(0, 0, 1, 0) }, uDepth: { value: new THREE.Vector4() }, uView: { value: new THREE.Vector4() }, uLift: { value: 0 }, uSky: { value: new THREE.Vector3(0.8, 0.9, 1) }, uGround: { value: new THREE.Vector3(0.4, 0.4, 0.4) }, uHaze: { value: new THREE.Vector3() }, uRim: { value: new THREE.Vector3() }, uLight: { value: new THREE.Vector2(1, 0.7) }, uFog: { value: 0 }, uMap: { value: null } });
let serial = 0;
export class Vehicle {
  constructor(model, big) {
    this.model = model; this.atlas = new Atlas(big ? 1024 : 512, big ? 90 : 52); this.build = new Builder(this.atlas); this.u = common(); this.u.uMap.value = this.atlas.tex; this.group = new THREE.Group(); this.meshes = []; this.id = serial++; this.age = 1e9;
    const make = this.make = (flat, glass, order) => {
      const u = Object.assign({}, this.u, { uFlat: { value: flat }, uGlass: { value: glass }, uFade: { value: flat ? 0.34 : 1 } });
      const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: !flat && !glass, blending: THREE.CustomBlending, blendSrc: flat ? THREE.SrcAlphaFactor : THREE.OneFactor, blendDst: glass || flat ? THREE.OneMinusSrcAlphaFactor : THREE.ZeroFactor });
      if (flat) { m.stencilWrite = true; m.stencilFunc = THREE.EqualStencilFunc; m.stencilRef = 0; m.stencilZPass = THREE.IncrementStencilOp; }
      const g = new THREE.BufferGeometry(), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; this.group.add(mesh); return mesh;
    };
    this.shadow = make(1, 0, 20); this.body = make(0, 0, 30); this.shadow.geometry.dispose(); this.shadow.geometry = this.body.geometry; this.glass = make(0, 1, 50);
  }
  upload(mesh, M) {
    const g = mesh.geometry;
    if (M.grown || !g.index) {
      g.dispose(); const attr = (a, n, norm) => { const b = new THREE.BufferAttribute(a, n, norm); b.setUsage(THREE.DynamicDrawUsage); return b; };
      g.setAttribute('position', attr(M.pos, 3)); g.setAttribute('nor', attr(M.nor, 4, true)); g.setAttribute('col', attr(M.col, 4, true)); g.setAttribute('uv', attr(M.uv, 2)); g.setIndex(attr(M.idx, 1)); M.grown = false; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    } else {
      for (const [k, s] of [['position', 3], ['nor', 4], ['col', 4], ['uv', 2]]) { const a = g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, M.n * s); a.needsUpdate = true; }
      g.index.clearUpdateRanges(); g.index.addUpdateRange(0, M.i); g.index.needsUpdate = true;
    }
    g.setDrawRange(0, M.i); mesh.visible = M.i > 0;
  }
  // new pose: `run(g3)` calls the model with this builder
  pose(run, check) {
    const B = this.build; B.start(check); run(B);
    if (this.atlas.full && this.atlas.scale > 14) { this.atlas.scale *= 0.72; this.atlas.clear(); B.start(true); run(B); }
    this.upload(this.body, B.solid); this.upload(this.glass, B.glass); this.age = 0;
  }
  // see-through (the ghost): its depth goes first, so only the outside of the car shows; drawn after the other vehicles
  fade(a) {
    if (!this.first) {
      const m = this.body.material; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.needsUpdate = true; this.body.renderOrder = 45;
      this.first = this.make(0, 0, 44); this.first.geometry.dispose(); this.first.geometry = this.body.geometry; this.first.material.colorWrite = false;
    }
    this.body.material.uniforms.uFade.value = this.glass.material.uniforms.uFade.value = a; this.first.visible = this.body.visible; this.shadow.visible = false;
  }
  // lays it on the screen. p: { x, y (foot, px), w, h (px), zt (distance), long, yaw, elev, roll, squash, lift, view }
  place(p, cam) {
    const u = this.u, ce = Math.cos(p.elev), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), D = 9, f = [-sy * ce, -Math.sin(p.elev), cy * ce], r = [cy, 0, sy], q = cross(f, r), k = p.h / cam.alt;
    u.uTurn.value.set(r[0] * (p.squash || 1), r[1], r[2] * (p.squash || 1), q[0], q[1], q[2], f[0], f[1], f[2]); u.uPivot.value.set(0, cam.y, cam.z); u.uEye.value.set(-f[0] * D, cam.y - f[1] * D, cam.z - f[2] * D);
    const far = k * D, px = p.x, py = p.y - p.h * 0.07 - cam.y * k; u.uPlace.value.set(px, py, 0, far); u.uRoll.value.set(p.x, p.y, Math.cos(p.roll || 0), Math.sin(p.roll || 0)); u.uDepth.value.set(p.zt, p.deep, 0, 0); u.uView.value.set(2 / p.view.w, 2 / p.view.h, p.view.A, p.view.B); u.uLift.value = p.lift || 0;
    this.at = { px, py, far, r, q, f, y: cam.y, z: cam.z, p, squash: p.squash || 1 };
  }
  // where a point of the model falls on the screen: [x, y, pixels per unit, distance]
  spot(v) {
    const a = this.at, x = v[0], y = v[1] - a.y, z = v[2] - a.z, X = (x * a.r[0] + z * a.r[2]) * a.squash, Y = x * a.q[0] + y * a.q[1] + z * a.q[2], Z = 9 + x * a.f[0] + y * a.f[1] + z * a.f[2], s = a.far / Z;
    let ox = a.px + X * s - a.p.x, oy = a.py - Y * s - a.p.y; const c = Math.cos(a.p.roll || 0), n = Math.sin(a.p.roll || 0);
    return [a.p.x + ox * c - oy * n, a.p.y + ox * n + oy * c - (a.p.lift || 0), s, a.p.zt + (Z - 9) * a.p.deep];
  }
  dispose() { this.atlas.tex.dispose(); this.body.geometry.dispose(); this.glass.geometry.dispose(); [this.body, this.glass, this.shadow, this.first].forEach(m => m && m.material.dispose()); }
}
/* size and wholeness of a pose, for the tests: loose = widest gap between a piece and the rest of the body */
export function measure(B, k) {
  const box = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }, P = B.parts; for (const b of P) for (let a = 0; a < 3; a++) { box.min[a] = Math.min(box.min[a], b.min[a]); box.max[a] = Math.max(box.max[a], b.max[a]); }
  const gap = (a, b) => Math.hypot(...[0, 1, 2].map(i => Math.max(0, a.min[i] - b.max[i], b.min[i] - a.max[i]))), far = P.map(() => 1e9), done = P.map(() => false); far[0] = 0; let loose = 0;
  for (let n = 0; n < P.length; n++) { let j = -1; for (let i = 0; i < P.length; i++) if (!done[i] && (j < 0 || far[i] < far[j])) j = i; done[j] = true; loose = Math.max(loose, far[j]); for (let i = 0; i < P.length; i++) if (!done[i]) far[i] = Math.min(far[i], gap(P[i], P[j])); }
  return { min: box.min.map(v => v * k), max: box.max.map(v => v * k), parts: P.length, loose: loose * k };
}
