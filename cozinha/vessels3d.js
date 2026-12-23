/* Mão na Massa — pots, bowls, glasses and what is inside them (spec docs/specs/mao-na-massa-passos-3d.md, rules R6 and R7).
   vessel(id) = { root, prof, rim, lip, shallow }: prof is the inside wall [radius, height] from the bottom to the rim; lip is where it pours.
   Liquid: a body with the shape of the inside, cut by a flat horizontal plane, so the surface stays level when the vessel tilts. */
import { THREE, soft, cyl, ball, torus, box, group, bake } from './stage3d.js';
import { lathe, cluster, skewer } from './food3d.js';

const GLASS = { transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide };
const shell = (prof, thick) => prof.concat(prof.slice().reverse().map(p => [p[0] ? p[0] + thick : 0, Math.max(0, p[1] - (p[1] < 0.2 ? thick * 0.7 : 0))]));
function wall(prof, color, glass) { const m = lathe(shell(prof, 0.05), color, glass ? GLASS : { side: THREE.DoubleSide }, 32); if (glass) { m.renderOrder = 5; m.castShadow = false; } return m; }
function ring(r, y, color, t) { const o = torus(r, t || 0.035, Math.PI * 2, color, 0, y, 0); o.rotation.x = Math.PI / 2; return o; }
const PROF = {
  tigela: [[0.001, 0.08], [0.55, 0.1], [0.86, 0.36], [1.02, 0.7], [1.08, 0.98]],
  panela: [[0.001, 0.06], [0.9, 0.06], [0.95, 0.14], [0.95, 0.9]],
  frigideira: [[0.001, 0.05], [1.02, 0.05], [1.18, 0.3]],
  forma: [[0.001, 0.05], [1.08, 0.05], [1.2, 0.42]],
  copo: [[0.001, 0.1], [0.42, 0.12], [0.56, 1.3]],
  prato: [[0.001, 0.06], [0.95, 0.07], [1.35, 0.2]],
  liquidificador: [[0.001, 0.08], [0.46, 0.08], [0.54, 0.5], [0.68, 1.5]],
  espremedor: [[0.001, 0.06], [0.66, 0.06], [0.78, 0.6]]
};
export function vessel(id) {
  const root = new THREE.Group(), prof = PROF[id] || PROF.prato, last = prof[prof.length - 1], rim = last[1], R = last[0], still = new THREE.Group();
  if (id === 'tigela') { root.add(wall(prof, '#bfe6fa', true)); still.add(ring(1.1, 0.98, '#e9f8ff'), cyl(0.5, 0.56, 0.08, '#a9d8ef', 0, 0, 0, 24)); }
  if (id === 'copo') { root.add(wall(prof, '#cdefff', true)); still.add(ring(0.58, 1.3, '#f0fbff', 0.028), cyl(0.44, 0.44, 0.1, '#bfe3f2', 0, 0, 0, 24)); }
  if (id === 'panela') { root.add(wall(prof, '#e84a5f')); still.add(ring(0.98, 0.9, '#f7f7f7', 0.05)); for (const s of [-1, 1]) { const h = torus(0.17, 0.05, Math.PI, '#3b3f4a', s * 1.0, 0.68, 0); h.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); still.add(h); } }
  if (id === 'frigideira') { root.add(wall(prof, '#4a5160')); const h = soft(1.3, 0.12, 0.24, '#8a4b2a', 1.75, 0.22, 0, 0.05), g = group(h); g.rotation.y = -0.62; still.add(g, ring(1.21, 0.3, '#6d7687', 0.035)); }
  if (id === 'forma') { root.add(wall(prof, '#b9c3cf')); still.add(ring(1.24, 0.42, '#dfe6ee', 0.05)); }
  if (id === 'prato') { root.add(wall(prof, '#ffffff')); still.add(ring(1.38, 0.2, '#7fc6ee', 0.03), ring(1.0, 0.085, '#e4eef6', 0.02)); }
  if (id === 'liquidificador') { root.add(wall(prof, '#cdefff', true)); still.add(ring(0.7, 1.5, '#f0fbff', 0.03), cyl(0.5, 0.52, 0.1, '#3b3f4a', 0, -0.02, 0, 24)); const h = torus(0.42, 0.07, Math.PI, '#e84a5f', -0.62, 0.86, 0); h.rotation.z = Math.PI / 2; h.scale.y = 0.7; still.add(h); }
  if (id === 'espremedor') { root.add(wall(prof, '#ffe9b8', true)); still.add(ring(0.81, 0.6, '#fff7e0', 0.04), cyl(0.7, 0.72, 0.06, '#ff9f43', 0, 0, 0, 24)); const h = torus(0.24, 0.06, Math.PI, '#ff9f43', -0.76, 0.34, 0); h.rotation.z = Math.PI / 2; still.add(h); }
  if (id === 'espeto') { still.add(soft(3, 0.1, 1, '#d9a566', 0, 0, 0, 0.05)); for (const x of [-1.25, 1.25]) still.add(soft(0.16, 0.36, 0.3, '#b97f42', x, 0.08, 0, 0.04)); const s = group(skewer([])); s.position.y = 0.42; still.add(s); }
  if (id === 'grelha') { still.add(soft(3, 0.5, 1.8, '#3f4654', 0, 0, 0, 0.1), box(2.7, 0.04, 1.5, '#2a2e38', 0, 0.48, 0)); for (let i = 0; i < 12; i++) still.add(ball(0.17, i % 3 ? '#ff6a2b' : '#7a2b18', -1.15 + (i % 6) * 0.46, 0.5, i < 6 ? -0.35 : 0.35)); for (let i = 0; i < 9; i++) still.add(box(0.05, 0.05, 1.6, '#aab3c0', -1.2 + i * 0.3, 0.66, 0)); }
  bake(still); root.add(still);
  return { id, root, prof, R, rim: id === 'espeto' ? 0.6 : id === 'grelha' ? 0.75 : rim, lip: new THREE.Vector3(R, rim, 0), shallow: ['prato', 'forma', 'frigideira', 'espeto', 'grelha'].indexOf(id) >= 0, hollow: !!PROF[id] };
}
export function radiusAt(prof, y) { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const a = prof[i - 1], b = prof[i], f = b[1] === a[1] ? 1 : (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * Math.max(0, f); } return prof[prof.length - 1][0]; }

let swirl = null;   // white spiral over the mix, so the eye sees it turning
function swirlTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.lineCap = 'round';
  for (let a = 0; a < 3; a++) { x.rotate(Math.PI * 2 / 3); x.beginPath(); for (let i = 0; i < 40; i++) { const r = 6 + i * 1.35, q = i * 0.085; x.lineTo(Math.cos(q) * r, Math.sin(q) * r); } x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 7; x.stroke(); }
  return new THREE.CanvasTexture(c);
}
export class Liquid {
  constructor(v) {
    this.v = v; this.level = 0; this.color = new THREE.Color('#ffffff'); this.plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const inside = v.prof.map(p => [p[0] * 0.975, p[1] + 0.012]), g = new THREE.LatheGeometry(inside.map(p => new THREE.Vector2(p[0], p[1])), 32);
    this.body = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, clippingPlanes: [this.plane] }); this.flat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, clippingPlanes: [this.plane] });
    this.outer = new THREE.Mesh(g, this.body); this.cap = new THREE.Mesh(g, this.flat); this.cap.visible = false;   // seen through the cut, the far wall in one flat color looks like the surface
    this.top = new THREE.Mesh(new THREE.CircleGeometry(1, 36), new THREE.MeshLambertMaterial()); this.top.rotation.x = -Math.PI / 2; this.top.receiveShadow = true;
    this.spin = new THREE.Mesh(new THREE.CircleGeometry(1, 36), new THREE.MeshBasicMaterial({ map: swirl || (swirl = swirlTexture()), transparent: true, depthWrite: false })); this.spin.rotation.x = -Math.PI / 2; this.spin.visible = false;
    this.all = group(this.outer, this.cap, this.top, this.spin); v.root.add(this.all); this.set(0);
  }
  y(n) { const p = this.v.prof; return p[0][1] + 0.02 + (this.v.rim - p[0][1]) * 0.94 * (n == null ? this.level : n); }
  set(n, color) {
    this.level = n; if (color) this.color.set(color);
    this.body.color.copy(this.color); this.top.material.color.copy(this.color).lerp(new THREE.Color('#ffffff'), 0.1); this.flat.color.copy(this.top.material.color);
    this.all.visible = n > 0.01; const y = this.y(), r = radiusAt(this.v.prof, y) * 0.97; this.top.position.y = y; this.top.scale.setScalar(r); this.spin.position.y = y + 0.012; this.spin.scale.setScalar(r * 0.96);
  }
  // every frame: the surface is level, and never higher than the lip it is pouring from
  update(tilt) {
    const v = this.v.root; v.updateWorldMatrix(true, false); const p = v.localToWorld(new THREE.Vector3(0, this.y(), 0)); let y = p.y;
    if (tilt > 0.03) y = Math.min(y, v.localToWorld(this.v.lip.clone()).y - 0.02);
    this.plane.constant = y; this.top.visible = tilt < 0.03; this.cap.visible = !this.top.visible; this.body.side = this.cap.visible ? THREE.FrontSide : THREE.DoubleSide;
  }
}

// ---------- the solid things inside: one mesh per ingredient ----------
const MANY = { queijo: 5, manteiga: 2, chocolate: 6, uva: 6, jabuticaba: 8, peixe: 1, pao: 1, alface: 1, carne: 4, ovo: 2, cheiro: 4, granulado: 1 };
export function pieces(v, id, index, kind, opts) {   // where the pieces of this ingredient rest (heights are counted from the surface)
  const n = opts.stack || id === 'pao' ? 1 : MANY[id] || 5, list = [], R = v.shallow ? v.R * 0.72 : radiusAt(v.prof, opts.y) * 0.72;
  if (kind === 'po') return cluster(v.shallow ? 'salt' : 'mound', [{ x: Math.cos(index * 2.1) * R * 0.3, y: 0, z: Math.sin(index * 2.1) * R * 0.3, s: v.shallow ? 1 : R * 1.25 }], opts.color);
  if (kind === 'granulado') return cluster('dots', [{ x: 0, y: opts.dots || 0.1, z: 0, s: R / 0.75 }]);
  if (kind === 'liquido') return v.shallow && !opts.wet ? cluster('drizzle', [{ x: 0, y: 0.04, z: 0, s: R }], opts.color) : null;
  if (v.id === 'espeto') { for (let i = 0; i < 3; i++) list.push({ x: -0.95 + (i * 2 + (id === 'carne' ? 0 : 1)) * 0.38, y: 0.42, z: 0, s: 1 }); return cluster(id === 'tomate' ? 'cherry' : id, list); }
  if (opts.stack) return cluster(id, [{ x: 0, y: 0.09, z: 0, s: id === 'tomate' || id === 'cenoura' ? 2 : id === 'alface' ? 1.7 : id === 'queijo' ? 2.4 : 1.15 }]);
  for (let i = 0; i < n; i++) { const k = i * 5 + index * 3 + 1, a = k * 2.4, r = n === 1 ? 0 : R * Math.sqrt(((i * 7 + index * 3) % 17 + 1) / 18); list.push({ x: Math.cos(a) * r, y: 0.06 + (i % 2) * 0.05, z: Math.sin(a) * r, s: v.id === 'copo' ? 0.72 : id === 'peixe' ? 1.3 : 1, ry: a, rx: v.shallow ? 0 : (i % 3 - 1) * 0.3 }); }
  return cluster(id, list);
}
