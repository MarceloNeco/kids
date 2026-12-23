/* Vruuum! 2.0: everything that is a picture facing the camera (sky, roadside props, stars, arches, lights) goes to the graphics card
   in one go. Batch keeps the list; Pages keeps the pictures, a few big sheets instead of a hundred small ones. */
import * as THREE from '/motor-pixel/1.0/libs/three.module.js';

const VERT = `
in vec4 col; in vec4 meta; out vec2 vU; out vec4 vC; flat out vec4 vM;
void main() { gl_Position = vec4(position, 1.0); vU = uv; vC = col; vM = meta; }`;
// meta: page, how much it only adds light, how much of the night picture, haze
const FRAG = `
precision highp float; uniform sampler2D uBase, uRace, uDayA, uNightA, uDayB, uNightB, uLive; uniform vec3 uHaze;
in vec2 vU; in vec4 vC; flat in vec4 vM; out vec4 o;
void main() {
  int p = int(vM.x * 255.0 + 0.5); vec2 a = dFdx(vU), b = dFdy(vU); vec4 t; float n = vM.z;
  if (p == 0) t = textureGrad(uBase, vU, a, b);
  else if (p == 1) t = textureGrad(uRace, vU, a, b);
  else if (p == 4) t = textureGrad(uLive, vU, a, b);
  else if (p == 2) { if (n < 0.996) t = textureGrad(uDayA, vU, a, b); if (n > 0.004) { vec4 q = textureGrad(uNightA, vU, a, b); t = n < 0.996 ? mix(t, q, n) : q; } }
  else { if (n < 0.996) t = textureGrad(uDayB, vU, a, b); if (n > 0.004) { vec4 q = textureGrad(uNightB, vU, a, b); t = n < 0.996 ? mix(t, q, n) : q; } }
  vec3 c = t.rgb * vC.rgb; c = mix(c, uHaze * t.a, vM.w); o = vec4(c * vC.a, t.a * vC.a * (1.0 - vM.y));
}`;
const uniforms = {}; ['uBase', 'uRace', 'uDayA', 'uNightA', 'uDayB', 'uNightB', 'uLive'].forEach(k => { uniforms[k] = { value: null }; }); uniforms.uHaze = { value: new THREE.Vector3() };
export const pages = uniforms;

export class Batch {
  constructor(scene, order, depth) {
    this.cap = 0; this.n = 0; this.geo = new THREE.BufferGeometry(); this.grow(256);
    this.mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, depthTest: depth, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; scene.add(this.mesh);
  }
  grow(cap) {
    const old = this.pos && [this.pos, this.uv, this.col, this.meta]; this.cap = cap; this.pos = new Float32Array(cap * 12); this.uv = new Float32Array(cap * 8); this.col = new Uint8Array(cap * 16); this.meta = new Uint8Array(cap * 16); const zs = this.zs; this.zs = new Float32Array(cap); if (zs) this.zs.set(zs); this.idx = new Uint16Array(cap * 6); this.order = [];
    if (old) [this.pos, this.uv, this.col, this.meta].forEach((a, k) => a.set(old[k])); this.geo.dispose();
    const at = (n, a, s, m) => { const b = new THREE.BufferAttribute(a, s, m); b.setUsage(THREE.DynamicDrawUsage); this.geo.setAttribute(n, b); }; at('position', this.pos, 3); at('uv', this.uv, 2); at('col', this.col, 4, true); at('meta', this.meta, 4, true); const ix = new THREE.BufferAttribute(this.idx, 1); ix.setUsage(THREE.DynamicDrawUsage); this.geo.setIndex(ix); this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  }
  // view: size in pixels of the picture being made; A, B: distance to depth
  start(w, h, A, B, ox, oy) { this.n = 0; this.w = w; this.h = h; this.A = A; this.B = B; this.ox = ox || 0; this.oy = oy || 0; }
  /* four corners (x, y in pixels, clockwise from the top left), distance, picture [page, u0, v0, u1, v1], colour at the top and at the
     bottom ([r, g, b] 0 to 255), opacity at the top and at the bottom */
  quad(x0, y0, x1, y1, x2, y2, x3, y3, z, t, c, a, add, night, haze, c2, a2) {
    if (this.n >= this.cap) { if (this.cap > 12000) return; this.grow(this.cap * 2); } const k = this.n++; this.zs[k] = z; const p = this.pos, u = this.uv, q = k * 12, d = z > 1e8 ? 0.99999 : Math.min(0.99998, this.A + this.B / z), W = 2 / this.w, H = 2 / this.h, X = this.ox, Y = this.oy;
    p[q] = (x0 + X) * W - 1; p[q + 1] = 1 - (y0 + Y) * H; p[q + 3] = (x1 + X) * W - 1; p[q + 4] = 1 - (y1 + Y) * H; p[q + 6] = (x2 + X) * W - 1; p[q + 7] = 1 - (y2 + Y) * H; p[q + 9] = (x3 + X) * W - 1; p[q + 10] = 1 - (y3 + Y) * H; p[q + 2] = p[q + 5] = p[q + 8] = p[q + 11] = d;
    const e = k * 8; u[e] = u[e + 6] = t[1]; u[e + 1] = u[e + 3] = t[2]; u[e + 2] = u[e + 4] = t[3]; u[e + 5] = u[e + 7] = t[4];
    c2 = c2 || c; if (a2 == null) a2 = a; for (let v = 0; v < 4; v++) { const i = k * 16 + v * 4, s = v < 2 ? c : c2; this.col[i] = s[0]; this.col[i + 1] = s[1]; this.col[i + 2] = s[2]; this.col[i + 3] = (v < 2 ? a : a2) * 255; this.meta[i] = t[0]; this.meta[i + 1] = (add || 0) * 255; this.meta[i + 2] = (night || 0) * 255; this.meta[i + 3] = (haze || 0) * 255; }
  }
  rect(x, y, w, h, z, t, c, a, add, night, haze, c2, a2) { if (x > this.w || x + w < 0 || y > this.h || y + h < 0) return; this.quad(x, y, x + w, y, x + w, y + h, x, y + h, z, t, c, a, add, night, haze, c2, a2); }
  finish() {   // farthest first
    const O = this.order, Z = this.zs, I = this.idx; O.length = this.n; for (let k = 0; k < this.n; k++) O[k] = k; O.sort((a, b) => Z[b] - Z[a] || a - b);
    for (let k = 0; k < this.n; k++) { const v = O[k] * 4, i = k * 6; I[i] = v; I[i + 1] = v + 1; I[i + 2] = v + 2; I[i + 3] = v; I[i + 4] = v + 2; I[i + 5] = v + 3; }
    this.geo.index.clearUpdateRanges(); if (this.n) this.geo.index.addUpdateRange(0, this.n * 6); this.geo.index.needsUpdate = this.n > 0;
    for (const [k, s] of [['position', 12], ['uv', 8], ['col', 16], ['meta', 16]]) { const a = this.geo.attributes[k]; a.clearUpdateRanges(); if (this.n) a.addUpdateRange(0, this.n * s); a.needsUpdate = this.n > 0; }
    this.geo.setDrawRange(0, this.n * 6); this.mesh.visible = this.n > 0;
  }
}

/* one sheet made here from the small drawings of the game: put() cuts a place for each one */
export class Sheet {
  constructor(w, h) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.c = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); setup(this.tex); this.clear(); }
  clear() { this.c.clearRect(0, 0, this.cv.width, this.cv.height); this.x = this.y = 0; this.row = 0; }
  put(page, w, h, draw) {
    const G = 4, W = Math.ceil(w), H = Math.ceil(h); if (this.x + W + G * 2 > this.cv.width) { this.x = 0; this.y += this.row; this.row = 0; }
    if (this.y + H + G * 2 > this.cv.height) return null; const x = this.x + G, y = this.y + G, c = this.c; this.x += W + G * 2; this.row = Math.max(this.row, H + G * 2);
    c.save(); c.translate(x, y); draw(c, W, H); c.restore(); this.tex.needsUpdate = true; const A = this.cv.width, B = this.cv.height; return [page, (x + 0.5) / A, (y + 0.5) / B, (x + W - 0.5) / A, (y + H - 0.5) / B];
  }
}
export function setup(t, repeat) { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.premultiplyAlpha = !repeat; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = repeat ? 8 : 1; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
