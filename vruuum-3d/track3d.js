/* Vruuum! 2.0: the ground, the road, the cliffs, the tunnels and the loops. Spec: docs/specs/vruuum-3d.md.
   The race rules live on a straight line (z), as always. The mesh is built once, straight, in blocks of about 40 stretches; the curves,
   the hills and the loops come from a small table filled again at every picture (Table) and read by the graphics card. */
import * as THREE from '/motor-pixel/1.0/libs/three.module.js';

const P = window.VruuumPista, SEG = P.SEG, WIDE = P.LARGURA, PI2 = Math.PI * 2, SIZE = 512;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const loopUp = f => [0, Math.cos(f), -Math.sin(f)], loopFront = f => [0, Math.sin(f), Math.cos(f)];
export const loopMiddle = (l, f) => [l.desvio * (f - Math.sin(f)) / PI2, l.R * (1 - Math.cos(f)), l.R * Math.sin(f)];

/* where each stretch of the track is, seen from this camera. The curve grows with the distance from the camera (that is how the race has
   always been), so the table belongs to one view */
export class Table {
  constructor() { this.data = new Float32Array(SIZE * 8); this.tex = new THREE.DataTexture(this.data, SIZE, 2, THREE.RGBAFormat, THREE.FloatType); this.from = 0; this.to = 0; }
  put(i, x, y, z, a, b, c) { const k = (i - this.from) * 4, d = this.data; d[k] = x - this.o[0]; d[k + 1] = y - this.o[1]; d[k + 2] = z - this.o[2]; d[k + SIZE * 4] = a; d[k + SIZE * 4 + 1] = b; d[k + SIZE * 4 + 2] = c; }
  // anchor: stretch at x = 0, where the road runs dx sideways per stretch. origin: taken off every point. fly: the loops do not exist
  fill(track, from, to, anchor, dx0, origin, fly) {
    to = Math.min(to, from + SIZE - 1); this.from = from; this.to = to; this.o = origin;
    const segs = track.segs, last = segs.length - 1, at = i => segs[clamp(i, 0, last)], height = i => i > last ? segs[last].p2.y : at(i).p1.y, inLoop = i => !fly && i >= 0 && i <= last && segs[i].loop;
    const ring = (i, l, E, dx) => { const f = (i - l.ini) * SEG / l.R, c = loopMiddle(l, f), u = loopUp(f); this.put(i, E[0] + c[0] + dx * c[2] / SEG, E[1] + c[1], E[2] + c[2], u[0], u[1], u[2]); };
    let x = 0, dx = dx0, shift = 0, E = null, E1 = null, shift1 = 0;
    if (inLoop(anchor)) { const l = track.loops[segs[anchor].loop - 1], c = loopMiddle(l, (anchor - l.ini) * SEG / l.R); E = E1 = [-c[0] - dx * c[2] / SEG, height(l.ini), anchor * SEG - c[2]]; shift = E[2] - l.ini * SEG; shift1 = shift; }   // the camera is still leaving the loop
    for (let i = anchor; i <= to; i++) {
      if (inLoop(i)) { const l = track.loops[segs[i].loop - 1]; E = E || [x, height(i), i * SEG + shift]; ring(i, l, E, dx); if (i === l.fim - 1) { x = E[0] + l.desvio; shift -= (l.fim - l.ini) * SEG; E = null; } continue; }
      this.put(i, x, height(i), i * SEG + shift, 0, 1, 0); x += dx; dx += i < 0 || i > last ? 0 : segs[i].curva;
    }
    x = 0; dx = dx0; shift = shift1; E = E1;
    for (let i = anchor - 1; i >= from; i--) {
      if (inLoop(i)) { const l = track.loops[segs[i].loop - 1]; E = E || [x - l.desvio, height(i), (i + 1) * SEG + shift]; ring(i, l, E, dx); if (i === l.ini) { x = E[0]; shift += (l.fim - l.ini) * SEG; E = null; } continue; }
      dx -= i < 0 ? 0 : segs[i].curva; x -= dx; this.put(i, x, height(i), i * SEG + shift, 0, 1, 0);
    }
    this.tex.needsUpdate = true; return this;
  }
  // point of the road at place z (track units), x to the side (road halves), h above: writes [x, y, z] in out, the "up" in up
  point(z, x, h, out, up) {
    const g = clamp(z / SEG - this.from, 0, this.to - this.from - 0.001), i = Math.floor(g), f = g - i, k = i * 4, d = this.data, q = k + SIZE * 4, m = (a) => d[a] + (d[a + 4] - d[a]) * f;
    const a = m(q), b = m(q + 1), c = m(q + 2), l = Math.hypot(a, b, c) || 1; if (up) { up[0] = a / l; up[1] = b / l; up[2] = c / l; }
    out[0] = m(k) + x * WIDE + a / l * h; out[1] = m(k + 1) + b / l * h; out[2] = m(k + 2) + c / l * h; return out;
  }
  // direction of the road at stretch i
  way(i, out) { const k = clamp(i - this.from, 0, this.to - this.from - 1) * 4, d = this.data, x = d[k + 4] - d[k], y = d[k + 5] - d[k + 1], z = d[k + 6] - d[k + 2], l = Math.hypot(x, y, z) || 1; out[0] = x / l; out[1] = y / l; out[2] = z / l; return out; }
}

/* ---------- relief ----------
   flat near the road; away from it, hills. In the stretches with cliffs (parede) the ground goes up at once, as rock */
const COLS = [-30, -13, -7.5, -5, -3.6, -2.6, -1.75, -1.4, 0, 1.4, 1.75, 2.6, 3.6, 5, 7.5, 13, 30], REST = { 30: 2.3, 13: 1.5, 7.5: 1, 5: 0.66, 3.6: 0.36, 2.6: 0.15, 1.75: 0.02, 1.4: 0, 0: 0 }, ROCK = { 30: 0, 13: 0.55, 7.5: 0.9, 5: 1.02, 3.6: 1.06, 2.6: 1, 1.75: 0, 1.4: 0, 0: 0 };
const HILL = { praia: 520, floresta: 1000, doces: 900, neve: 1300, neon: 120, canion: 1100, templo: 800, lava: 1100, flutuante: 700, lanche: 420, blocos: 900 };
const wave = (i, l) => clamp(0.5 + 0.34 * Math.sin(i * 0.071 + l * 2.1) + 0.24 * Math.sin(i * 0.173 + l * 0.7) + 0.1 * Math.sin(i * 0.41 + l), 0, 1.2);
export class Relief {
  constructor(track, core) {
    this.track = track; this.core = core; const n = track.segs.length; this.n = n; this.calm = new Float32Array(n + 1); this.rock = new Float32Array(n + 1);
    const near = (test, span) => { const a = new Float32Array(n + 1), out = new Float32Array(n + 1); let d = 1e9; for (let i = 0; i <= n; i++) { d = test(track.segs[Math.min(i, n - 1)]) ? 0 : d + 1; a[i] = d; } d = 1e9; for (let i = n; i >= 0; i--) { d = test(track.segs[Math.min(i, n - 1)]) ? 0 : d + 1; out[i] = Math.min(1, Math.min(d, a[i]) / span); } return out; };
    const loop = near(s => s.loop, 70), tunnel = near(s => s.tunel, 12), open = near(s => !s.parede, 7); for (let i = 0; i <= n; i++) { this.calm[i] = soft(loop[i] * 1.4 - 0.4) * (0.15 + 0.85 * tunnel[i]) * Math.min(1, i / 40); this.rock[i] = soft(open[i]); }
  }
  at(i) { return clamp(i, 0, this.n); }
  hill(i, c) {
    const k = this.at(i), x = COLS[c], s = this.track.segs[Math.min(k, this.n - 1)], w = this.track.mundos[s.mundo], v = wave(i, x < 0 ? -1 : 1) * HILL[w] * REST[Math.abs(x)] * this.calm[k];
    return w === 'blocos' ? Math.round(v / 260) * 260 : v;
  }
  cliff(i, c) { const k = this.at(i), x = COLS[c], r = this.rock[k]; return r ? this.core.alturaParede(i, x < 0 ? -1 : 1) * ROCK[Math.abs(x)] * r : 0; }
  // height of the ground at x road halves from the middle; tall: how much of the cliffs counts
  height(i, x, tall) { let c = 1; while (c < COLS.length - 1 && COLS[c] < x) c++; const f = clamp((x - COLS[c - 1]) / (COLS[c] - COLS[c - 1]), 0, 1), h = q => this.hill(i, q) + this.cliff(i, q) * tall; return h(c - 1) * (1 - f) + h(c) * f; }
}

const VERT = `
uniform highp sampler2D uTable; uniform mat4 uPV; uniform float uFrom, uTo, uTall;
in float rock; in vec4 road; in vec4 kerb; in vec4 dash; in vec4 tint;
flat out vec4 fRoad, fKerb, fDash; out vec4 vTint; out highp vec4 vP; out float vZ;
void main() {
  float g = clamp(position.x, uFrom, uTo) - uFrom; int i = int(floor(g)); float f = g - float(i); int j = f > 0.0 ? i + 1 : i;
  vec3 a = mix(texelFetch(uTable, ivec2(i, 0), 0).xyz, texelFetch(uTable, ivec2(j, 0), 0).xyz, f), u = mix(texelFetch(uTable, ivec2(i, 1), 0).xyz, texelFetch(uTable, ivec2(j, 1), 0).xyz, f);
  float h = position.z + (int(kerb.a * 255.0 + 0.5) >= 8 ? 0.0 : rock * uTall);
  vec3 p = a + vec3(position.y * ${WIDE}.0, 0.0, 0.0) + u * h; gl_Position = uPV * vec4(p, 1.0); vZ = gl_Position.w;
  vP = vec4(position.xy, h, rock); fRoad = road; fKerb = kerb; fDash = dash; vTint = vec4(tint.rgb * 1.25, tint.a);
}`;
const FRAG = `
precision highp float; precision highp int;
uniform sampler2D uGround, uWall, uBrick, uGrain; uniform vec3 uHaze, uPlain, uFog, uSky; uniform vec4 uVeil, uGlow, uTrail, uUnder; uniform float uNeon, uWet; uniform float uTime, uHas, uTall;
flat in vec4 fRoad, fKerb, fDash; in vec4 vTint; in highp vec4 vP; in float vZ; out vec4 o;
float line(float d, float half_, float w) { return 1.0 - smoothstep(half_ - w * 0.5, half_ + w, abs(d)); }
void main() {
  int fl = int(fKerb.a * 255.0 + 0.5); float seg = vP.x, lat = vP.y, al = abs(lat), night = fDash.a, fw = fwidth(lat) + 1e-5, id = floor(seg + 1e-4);
  bool chess = (fl & 1) > 0, water = (fl & 2) > 0, rock = (fl & 4) > 0, tunnel = (fl & 8) > 0, loop = (fl & 16) > 0, grid = (fl & 32) > 0, inside = (fl & 64) > 0, cut = (fl & 128) > 0;
  vec2 g = vec2(lat * 0.83333, seg / 12.0), gx = dFdx(g), gy = dFdy(g), q = vec2(lat * 0.4925 + 0.5, seg * 0.125), qx = dFdx(q), qy = dFdy(q), b = vec2(seg / 12.0, vP.w), bx = dFdx(b), by = dFdy(b);
  vec3 c; bool front = gl_FrontFacing;
  if (tunnel) {
    vec4 t = textureGrad(uBrick, b, bx, by); float run = step(mod(id - uTime * 26.0, 18.0), 3.0), top = step(abs(vP.w - 1.31), 0.36), third = 1.0 - step(0.5, mod(id, 3.0));
    c = t.rgb * vTint.rgb * mix(0.62, 1.0, smoothstep(0.0, 0.5, vP.w)); if (lat > 0.0) c *= 0.84; c = mix(c, uHaze, vTint.a);
    float lamp = line(vP.w - 1.31, 0.07, fwidth(vP.w)) * third, edge = (line(vP.w - 0.72, 0.012, fwidth(vP.w)) + line(vP.w - 1.9, 0.012, fwidth(vP.w)));
    c += fDash.rgb * (lamp * 1.3 + edge * (0.25 + 0.75 * run) + exp(-abs(vP.w - 1.31) * 5.0) * 0.16 * (1.0 + run));
  } else {
    c = uHas > 0.5 ? textureGrad(uGround, g, gx, gy).rgb : uPlain; c *= vTint.rgb * (0.95 + 0.07 * sin(seg * 0.13 + lat * 1.7) * sin(lat * 0.9 - seg * 0.05));
    if (rock && al > 1.75 && al < 2.62) {
      float up = (al - 1.75) / 0.85; vec2 w = vec2(seg / 12.0, 1.0 - up); vec3 k = uHas > 1.5 ? textureGrad(uWall, w, dFdx(w), dFdy(w)).rgb : c * 0.7;
      k *= mix(vec3(1.0), vTint.rgb, 0.85) * (lat < 0.0 ? 1.12 : 0.74) * mix(0.55, 1.0, smoothstep(0.0, 0.35, up)); c = mix(c, k, smoothstep(0.25, 0.6, vTint.a) * step(0.2, uTall));
    }
    if (grid && !inside) { float e = 0.0; e += line(al - 1.8, 0.01, fw) + line(al - 2.7, 0.012, fw) + line(al - 3.9, 0.015, fw) + line(al - 5.6, 0.02, fw) + line(al - 8.0, 0.03, fw) + line(al - 13.0, 0.05, fw); float s2 = fract(seg * 0.5 + 0.25) - 0.25; e += line(s2, 0.02, fwidth(seg * 0.5)) * 0.7 * step(1.15, al); c += fKerb.rgb * e * 0.5 * night; }
    if (water) {
      c = mix(c, vec3(0.80, 0.68, 0.46) * mix(1.0, 0.36, night) * (0.93 + 0.07 * sin(seg * 9.0) * sin(lat * 60.0)), 1.0 - smoothstep(1.22 - fw, 1.27 + fw, al));
      float w1 = sin(lat * 17.0 + seg * 1.7 + uTime * 2.2) * sin(lat * 9.0 - seg * 2.3 + uTime * 1.4), w2 = sin(lat * 41.0 + seg * 4.1 - uTime * 3.0) * sin(seg * 5.3 + lat * 13.0 + uTime * 2.0);
      vec3 sea = fRoad.rgb * (0.94 + 0.10 * w1) + uSky * 0.16 + vec3(1.0) * smoothstep(0.72, 0.98, w1 * 0.62 + w2 * 0.5) * mix(0.55, 0.3, night);
      float shore = 0.035 + 0.012 * sin(seg * 3.0 + uTime * 2.0); sea = mix(sea, vec3(0.95, 0.99, 1.0) * mix(1.0, 0.6, night), smoothstep(1.0 - shore * 2.2, 1.0, al)); c = mix(c, sea, 1.0 - smoothstep(1.0 - fw, 1.02 + fw, al));
    } else {
      float day = 1.0 - night; vec3 k = fKerb.rgb;
      if (!inside) { float s = 1.0 - smoothstep(1.14, 1.32, al); c *= 1.0 - 0.28 * s; }   // the ground is a little darker by the road
      c = mix(c, k * (loop ? 1.0 : 0.92 + 0.08 * sin((al - 1.0) * 22.0)), max(day, loop ? 1.0 : 0.0) * (1.0 - smoothstep(1.143 - fw, 1.143 + fw, al)));
      if (cut) {
        float m = lat * (fRoad.a > 0.1 && fRoad.a < 0.9 ? -1.0 : 1.0), on = smoothstep(1.03 - fw, 1.03 + fw, m) * (1.0 - smoothstep(1.48 - fw, 1.48 + fw, m)), run = fract(seg * 0.2 + abs(m - 1.255) * 1.5 - uTime * 1.5), aa = fwidth(seg * 0.2) + 0.02;
        vec3 gold = mix(vec3(1.0, 0.70, 0.13), vec3(1.0, 0.90, 0.52), smoothstep(0.62 - aa, 0.62 + aa, run) * min(1.0, 0.12 / aa)); gold = mix(gold, vec3(1.0), (line(m - 1.05, 0.012, fw) + line(m - 1.46, 0.012, fw)) * 0.8 * min(1.0, 0.03 / fw)); c = mix(c, gold * mix(1.0, 0.86, night), on);
      }
      vec3 r = fRoad.rgb; vec4 n = textureGrad(uGrain, q, qx, qy); r = mix(r, n.rgb, n.a * mix(0.62, 0.3, night));
      if (chess) r = vec3(mod(floor((lat + 1.0) * 4.0) + id, 2.0) < 0.5 ? 0.96 : 0.07);
      else if (fRoad.a < 0.5) r = mix(r, fDash.rgb, line(al - 0.33333, 0.03125, fw) * min(1.0, 0.0625 / fw) * 0.96);
      if (uWet > 0.5 && !inside && !chess) {   // the temple, where it drizzles: dark asphalt, puddles with the sky and the lights of the kerb in them
        float u = lat * 6.3 + 0.9 * sin(seg * 0.61), v = seg * 0.52 + 0.8 * sin(lat * 4.3 + 1.0), pn = sin(u + v * 0.35) * sin(v - u * 0.3) + 0.45 * sin(u * 0.47 + 2.0) * sin(v * 0.31) + 0.12 * sin(lat * 31.0) * sin(seg * 2.7), pw = fwidth(pn) + 0.02;
        float pool = smoothstep(0.60 - pw, 0.60 + pw, pn), rim = smoothstep(0.30, 0.60, pn), low = clamp(vZ / ${SEG * 45}.0, 0.0, 1.0), near = 1.0 - smoothstep(${SEG * 6}.0, ${SEG * 30}.0, vZ), rip = sin(length(vec2(fract(lat * 4.0 + floor(seg * 0.5) * 0.37) - 0.5, fract(seg * 0.5) - 0.5)) * 24.0 - uTime * 8.0);
        vec3 shine = mix(uSky, uHaze, 0.35) * (0.96 + 0.055 * rip * near) + k * night * 0.4 + vec3(0.10) * smoothstep(0.75, 1.1, pn); r = mix(r * mix(0.70, 0.46, rim), shine, max(0.05 + 0.24 * low, pool * 0.66));
      }
      r += uSky * 0.05 + k * night * (0.05 + 0.20 * smoothstep(0.55, 1.0, al));
      if (inside) r *= 0.8 + 0.3 * step(mod(id - uTime * 26.0, 18.0), 3.0);
      c = mix(c, r, 1.0 - smoothstep(1.0 + 0.06 * night - fw, 1.0 + 0.06 * night + fw, al));
      if (night > 0.01) c += k * night * (line(al - 1.0, 0.025, fw) * 0.95 * min(1.0, 0.05 / fw + 0.35) + exp(-abs(al - 1.0) * 9.0) * 0.3);
    }
    if (loop) { if (al > 1.15) c = fKerb.rgb * 0.62; if (!front) c = mix(c * 0.34, vec3(0.05, 0.04, 0.09), 0.25); }
  }
  if (uTrail.w > 0.0 && !tunnel) {   // turbo: a rainbow left on the road
    float t = (lat - uTrail.x) / uTrail.y, back = uTrail.z - seg; if (abs(t) < 1.0 && back > 0.0 && back < 14.0) { float k = floor((t * 0.5 + 0.5) * 7.0); vec3 bow = uNeon > 0.5 ? (mod(k, 2.0) < 0.5 ? vec3(0.17, 0.96, 1.0) : vec3(1.0, 0.17, 0.84)) : clamp(vec3(abs(k * 0.857 - 3.0) - 1.0, 2.0 - abs(k * 0.857 - 2.0), 2.0 - abs(k * 0.857 - 4.0)), 0.0, 1.0); c = mix(c, bow, uTrail.w * (1.0 - back / 14.0)); }
  }
  if (uUnder.a > 0.0) { vec2 u = vec2((lat - uTrail.x) * 2.2, (seg - uTrail.z - 0.6) * 0.42); c += uUnder.rgb * uUnder.a * exp(-dot(u, u) * 2.2); }
  float d = vZ / ${SEG}.0; c += uGlow.rgb * uGlow.a * (1.0 - smoothstep(0.0, 1.0, abs(lat - uTrail.x) * 0.62)) * smoothstep(3.0, 9.0, d) * (1.0 - smoothstep(9.0, 46.0, d)) * (water || tunnel ? 0.3 : 1.0);
  float f = pow(clamp((d - uFog.x) / uFog.y, 0.0, 1.0), 1.35) * uFog.z; c = mix(c, uHaze, f);
  if (uVeil.a > 0.0) c = mix(c, uVeil.rgb, uVeil.a * mix(0.4, 1.0, clamp(d / 110.0, 0.0, 1.0)));
  o = vec4(c, 1.0);
}`;

const LAMP = [1, 0.82, 0.4], ARCH = [[-1.32, 0], [-1.32, 1950], [-1.12, 2480], [-0.62, 2760], [0.62, 2760], [1.12, 2480], [1.32, 1950], [1.32, 0]];
const arch = (() => { const t = [0]; for (let k = 1; k < ARCH.length; k++) t.push(t[k - 1] + Math.hypot((ARCH[k][0] - ARCH[k - 1][0]) * WIDE, ARCH[k][1] - ARCH[k - 1][1])); return t.map(v => v / t[t.length - 1] * 2.62); })();
export class Track {
  constructor(scene, core) {
    this.scene = scene; this.core = core; this.table = new Table(); this.mats = {}; this.blocks = [];
    this.u = { uTable: { value: this.table.tex }, uPV: { value: new THREE.Matrix4() }, uFrom: { value: 0 }, uTo: { value: 0 }, uTall: { value: 1 }, uHaze: { value: new THREE.Vector3() }, uFog: { value: new THREE.Vector3(100, 100, 1) }, uSky: { value: new THREE.Vector3() }, uVeil: { value: new THREE.Vector4() }, uGlow: { value: new THREE.Vector4() }, uTrail: { value: new THREE.Vector4(0, 1, 0, 0) }, uUnder: { value: new THREE.Vector4() }, uNeon: { value: 0 }, uTime: { value: 0 }, uGrain: { value: null } };
    const one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); one.needsUpdate = true; this.one = one;
  }
  material(w) {
    if (this.mats[w]) return this.mats[w]; const plain = this.core.TEMAS[w].grama[0], n = parseInt(plain.slice(1), 16);
    return this.mats[w] = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: Object.assign({}, this.u, { uGround: { value: this.one }, uWall: { value: this.one }, uBrick: { value: this.one }, uHas: { value: 0 }, uWet: { value: w === 'templo' ? 1 : 0 }, uPlain: { value: new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255) } }) });
  }
  // textures of a world arrived (or left, with null)
  dress(w, t) { const u = this.material(w).uniforms; u.uGround.value = t ? t.ground : this.one; u.uWall.value = t && t.wall || this.one; u.uBrick.value = t ? t.brick : this.one; u.uHas.value = t ? (t.wall ? 2 : 1) : 0; }
  prepare(track) {
    this.blocks.forEach(b => this.drop(b)); this.track = track; this.relief = new Relief(track, this.core); this.blocks = [];
    const segs = track.segs, n = segs.length, kind = i => i < 0 ? 's0' : (segs[i].loop ? 'l' + segs[i].loop : 's') + segs[i].mundo; let a = -60;
    for (let i = a + 1; i <= n; i++) if (i === n || i - a >= 40 || kind(i) !== kind(a)) { this.blocks.push({ a, b: i, loop: a >= 0 && segs[a].loop || 0, world: track.mundos[a < 0 ? 0 : segs[a].mundo] }); a = i; }
  }
  drop(b) { ['mesh', 'tunnel', 'plain'].forEach(k => { if (b[k]) { this.scene.remove(b[k]); b[k].geometry.dispose(); b[k] = null; } }); b.made = false; }
  make(b, flat) {
    const loop = b.loop && !flat, R = this.relief, segs = this.track.segs, core = this.core, W = this.track.mundos, night3 = core.NIGHT[b.world], shape = loop ? [[-1.18, 420], [-1.14, 0], [-1, 0], [1, 0], [1.14, 0], [1.18, 420]] : COLS.map(x => [x, 0]);
    const C = shape.length, len = b.b - b.a, tun = []; let nv = 0, ni = 0; for (let i = b.a; i < b.b; i++) if (i >= 0 && segs[i].tunel) tun.push(i);
    const fresh = (v, t) => ({ pos: new Float32Array(v * 3), rock: new Float32Array(v), road: new Uint8Array(v * 4), kerb: new Uint8Array(v * 4), dash: new Uint8Array(v * 4), tint: new Uint8Array(v * 4), idx: new Uint16Array(t * 3) }); let A = fresh(len * 2 * C, len * (C - 1) * 2);
    const put4 = (a, k, c, d) => { a[k * 4] = c[0]; a[k * 4 + 1] = c[1]; a[k * 4 + 2] = c[2]; a[k * 4 + 3] = d; };
    const v = (x, y, z, r, road, kerb, dash, tint, light) => { A.pos[nv * 3] = x; A.pos[nv * 3 + 1] = y; A.pos[nv * 3 + 2] = z; A.rock[nv] = r; put4(A.road, nv, road[0], road[1]); put4(A.kerb, nv, kerb[0], kerb[1]); put4(A.dash, nv, dash[0], dash[1]); put4(A.tint, nv, tint, light); return nv++; };
    const mesh = () => { const g = new THREE.BufferGeometry(), at = (k, a, s, m) => g.setAttribute(k, new THREE.BufferAttribute(a, s, m)); at('position', A.pos, 3); at('rock', A.rock, 1); at('road', A.road, 4, true); at('kerb', A.kerb, 4, true); at('dash', A.dash, 4, true); at('tint', A.tint, 4, true); g.setIndex(new THREE.BufferAttribute(A.idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); const m = new THREE.Mesh(g, this.material(b.world)); m.frustumCulled = false; m.renderOrder = 1; m.visible = false; this.scene.add(m); return m; };
    const strip = (f, n) => { for (let c = 0; c < n - 1; c++) { A.idx[ni++] = f + c; A.idx[ni++] = f + c + 1; A.idx[ni++] = f + n + c; A.idx[ni++] = f + c + 1; A.idx[ni++] = f + n + c + 1; A.idx[ni++] = f + n + c; } };
    const mix = (a, c, f) => [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f], data = i => {
      const s = segs[Math.max(0, i)], p = core.corPedaco(this.track, s), n = p.noite, m = p.num, stripe = i < 0 ? Math.floor((i + 600) / 3) % 2 : s.listra;
      const sea = mix([30, 159, 214], [12, 52, 98], n * 0.8), fl = (s.xadrez ? 1 : 0) | (s.agua ? 2 : 0) | (R.rock[R.at(i)] > 0 || R.rock[R.at(i + 1)] > 0 ? 4 : 0) | (s.loop && loop ? 16 : 0) | (b.world === 'neon' ? 32 : 0) | (s.tunel ? 64 : 0) | (s.atalho ? 128 : 0);   // 128: the golden shortcut; its side goes in the 4th number of the road
      return { night: n, road: [s.agua ? sea : m.pista[0], s.atalho < 0 ? 51 + stripe * 153 : stripe * 255], kerb: [mix(m.borda[stripe], m.borda[0], n), fl], dash: [m.faixa, n * 255] };
    };
    const hill = i => COLS.map((x, c) => [R.hill(i, c), R.cliff(i, c)]); let near = loop ? null : hill(b.a - 1), here = loop ? null : hill(b.a), next;
    const row = (i, d, now, before, after) => {   // one line of points across, with the light of the slope
      const n = i < 0 ? d.night : core.noiteEm(Math.min(i, segs.length - 1)), T = [1, 1, 1].map((_, k) => 1 + (night3[k] / 255 - 1) * n);
      for (let c = 0; c < C; c++) {
        let s = 1, h = 0, r = 0; if (now) { h = now[c][0]; r = now[c][1]; const l = Math.max(0, c - 1), q = Math.min(C - 1, c + 1), sx = (now[q][0] - now[l][0]) / ((COLS[q] - COLS[l]) * WIDE), sz = (after[c][0] - before[c][0]) / (2 * SEG), k = Math.hypot(sx, 1, sz); s = clamp(0.42 + 0.72 * Math.max(0, (0.45 * sx + 0.8 + 0.4 * sz) / k) + h * 0.00004, 0.4, 1.25); }
        v(i, shape[c][0], now ? h : shape[c][1], r, d.road, d.kerb, d.dash, T.map(q => clamp(q * s * 204, 0, 255)), now ? R.rock[R.at(i)] * 255 : 0);
      }
    };
    for (let i = b.a; i < b.b; i++) { const d = data(i), f = nv; if (here) { next = hill(i + 1); const n2 = hill(i + 2); row(i, d, here, near, next); row(i + 1, d, next, here, n2); near = here; here = next; } else { row(i, d); row(i + 1, d); } strip(f, C); }
    if (flat) { b.plain = mesh(); return; }
    b.mesh = mesh();
    if (tun.length) {
      const L = ARCH.length; nv = ni = 0; A = fresh(tun.length * 2 * L, tun.length * (L - 1) * 2);
      for (const i of tun) {
        const s = segs[i], t = this.track.tuneis[s.tunel - 1], d = data(i), n = d.night, neon = core.NEON[b.world].borda[Math.floor(i / 3) % 2], q = parseInt(neon.slice(1), 16), lamp = mix(LAMP.map(x => x * 255), [q >> 16, q >> 8 & 255, q & 255], n), f = nv;
        for (const e of [i, i + 1]) { const out = Math.max(soft(1 - (t[1] - e) / 16), soft(1 - (e - t[0]) / 10)) * (0.6 - 0.35 * n), g = [150, 150, 158].map((x, k) => x * (1 - n) + [92, 92, 150][k] * n); for (let c = 0; c < L; c++) v(e, ARCH[c][0], ARCH[c][1], arch[c], d.road, [d.kerb[0], 8 | 64], [lamp, d.dash[1]], g, out * 255); }
        strip(f, L);
      }
      b.tunnel = mesh();
    }
    b.made = true;
  }
  // shows the blocks between two stretches; builds what is missing and lets the far ones go. fly: no loop, no tunnel
  show(from, to, fly) {
    for (const b of this.blocks) {
      const on = b.b > from && b.a < to, flat = fly && b.loop;
      if (on && !b.made && !flat) this.make(b); else if (on && flat && !b.plain) this.make(b, true); else if ((b.made || b.plain) && (b.b < from - 160 || b.a > to + 200)) this.drop(b);
      if (b.mesh) b.mesh.visible = on && !flat; if (b.tunnel) b.tunnel.visible = on && !fly; if (b.plain) b.plain.visible = on && !!flat;
    }
  }
}
