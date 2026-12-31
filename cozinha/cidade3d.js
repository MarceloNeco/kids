/* Mão na Massa — the town in 3D (spec docs/specs/mao-na-massa-3d.md, rules R4 to R7).
   The camera follows the little cook along the streets; 🗺️ shows the whole town; a finger drags, two fingers zoom, ⟳ turns.
   Tapping a place walks to its door and enters; tapping the street just walks there, picking up the coins on the way.
   Upright phone: 2 columns of places; wide screen: 5 columns.
   The names are the app's own buttons (data-lugar), put over each building every frame. The next place of the mission never
   disappears: out of the screen, its name waits at the edge.
   API kept from the first version (window.Cidade3D): suportado(), montar(el, op), andar(id, cb), porNaPorta(id), pausar(),
   continuar(), girar(step), zoom(f), vista('perto' | 'tudo'), estado().
   op = { pos, aoTocar(id), placas: { mercado, padaria }, instantaneo, moedas: [true/false taken], aoPegar(i), estrelas }. */
import { THREE, supported, box, soft, cyl, ball, cone, leaf, capsule, torus, roof, glow, group, at, bake, sign, light, frame, show, hide, wake, isShown, dispose, stats, canvas, seen } from './stage3d.js';
import { cook, hen, cow, fish, car, grandma, shopkeeper, walk, idle, waveHand, look, buggy, drive } from './characters3d.js';
import { relative } from './family3d.js';
import { tree, pine, bush, flower, fence, lamp, bench, rock, rnd } from './nature3d.js';

// what the child chose for the house (rewards.js), on the lot of the house or in the preview: { g, move(t) }
export function homeDecor(id) {
  const g = new THREE.Group(), colors = ['#e84a3c', '#ffc93c', '#2bb673', '#3aa0e8', '#ff5e9c', '#8e6bff'];
  if (id === 'home-flags') {
    for (const x of [-4, 4]) g.add(cyl(0.07, 0.07, 3.3, '#f7ead2', x, 0, 3.6, 7), ball(0.14, '#ffc93c', x, 3.36, 3.6));
    for (let i = 0; i < 13; i++) { const f = i / 12, k = cone(0.26, 0.5, colors[i % 6], -4 + 8 * f, 2.75 - Math.sin(f * Math.PI) * 0.6, 3.6, 3); k.rotation.x = Math.PI; g.add(k); } bake(g); return { g };
  }
  if (id === 'home-fountain') {
    const water = bake(group(cone(0.34, 1.1, '#bfeaff', 0, 0, 0, 14), ball(0.2, '#e6f8ff', 0, 1.02, 0), ...[0, 1, 2, 3, 4].map(i => ball(0.13, '#d6f3ff', Math.cos(i * 1.257) * 0.5, 0.5, Math.sin(i * 1.257) * 0.5)))); water.position.y = 0.55;
    g.add(cyl(1.15, 1.25, 0.42, '#d9dfe8', 0, 0, 0, 24), cyl(1, 1, 0.06, '#4fc0ee', 0, 0.4, 0, 24), cyl(0.2, 0.28, 0.7, '#c3ccd8', 0, 0.3, 0, 12)); bake(g); g.add(water); g.position.set(2.2, 0, 3);
    return { g, move: t => { water.scale.set(1 + Math.sin(t * 6) * 0.06, 0.95 + Math.sin(t * 5) * 0.14, 1 + Math.cos(t * 6) * 0.06); water.rotation.y = t * 1.5; } };
  }
  if (id === 'home-balloons') {
    const b = new THREE.Group(); [[-0.5, 2.6, 0], [0.45, 2.9, 0.1], [0, 3.4, -0.1], [-0.2, 2.2, 0.35], [0.7, 2.3, -0.2]].forEach(([x, y, z], i) => { const m = ball(0.4, colors[i], x, y, z), s = cyl(0.018, 0.018, y - 0.3, '#ffffff', x / 2, 0.15, z / 2, 5); m.scale.y = 1.18; s.rotation.z = -x / y; b.add(m, s); }); bake(b);
    b.position.set(2, 0, 2.6); g.add(b); return { g, move: t => { b.rotation.z = Math.sin(t * 1.3) * 0.07; b.rotation.x = Math.cos(t * 1.1) * 0.05; } };
  }
  return { g };
}
const STEP = 12, LOT = 9;
const UPRIGHT = [['rio', 'pomar'], ['horta', 'galinheiro'], ['vaca', 'mercado'], ['padaria', 'feira'], ['vizinha', 'casa']];
const WIDE = [['rio', 'pomar', 'horta', 'galinheiro', 'vaca'], ['mercado', 'padaria', 'feira', 'vizinha', 'casa']];
let S = null;   // the town on screen

// ---------- small building parts ----------
function awning(w, d, a, b, y, z) {
  const g = new THREE.Group(), n = Math.round(w / 0.55);
  for (let i = 0; i < n; i++) { const s = box(w / n, 0.08, d, i % 2 ? b : a, -w / 2 + (i + 0.5) * w / n, 0, 0); g.add(s); const e = cyl(w / n / 2, w / n / 2, 0.08, i % 2 ? b : a, -w / 2 + (i + 0.5) * w / n, -0.02, d / 2, 12); g.add(e); }
  g.position.set(0, y, z); g.rotation.x = 0.36; return g;
}
function windowAt(x, y, z, w, h, ry) { const g = group(soft(w + 0.24, h + 0.24, 0.1, '#ffffff', 0, -h / 2 - 0.12, 0, 0.05), glow(box(w, h, 0.06, '#a8def5', 0, -h / 2, 0.04)), box(0.07, h, 0.05, '#ffffff', 0, -h / 2, 0.07), box(w, 0.07, 0.05, '#ffffff', 0, -0.03, 0.07), soft(w + 0.3, 0.12, 0.24, '#e8d3ae', 0, -h / 2 - 0.2, 0.1, 0.04)); return at(g, x, y, z, ry || 0); }
function doorAt(x, z, color, h) { h = h || 1.7; return at(group(soft(1.16, h + 0.14, 0.12, '#ffffff', 0, 0, 0, 0.05), soft(0.94, h, 0.12, color, 0, 0, 0.05, 0.05), ball(0.06, '#ffd23f', 0.32, h * 0.48, 0.13), soft(1.3, 0.12, 0.7, '#d9cbb8', 0, 0, 0.4, 0.04)), x, 0, z); }
function house(w, h, d, wall, top) { return group(soft(w + 0.24, 0.3, d + 0.24, '#d9cbb8', 0, 0, 0, 0.08), soft(w, h, d, wall, 0, 0.1, 0, 0.16), roof(w + 0.9, w * 0.4, d + 0.9, top, 0, h, 0)); }

// ---------- each place: { g, keep: moving parts, move(t) } ----------
export const PLACE = {
  casa() {
    const g = group(at(house(4.8, 2.7, 4, '#8fd0f5', '#ff8242'), 0, 0, -0.8), doorAt(-1, 1.24, '#c8562f'), windowAt(1.1, 1.6, 1.22, 1.1, 0.9), windowAt(2.42, 1.6, -0.8, 1.1, 0.9, Math.PI / 2), at(soft(0.6, 1.5, 0.6, '#c86a4a', 0, 0, 0, 0.06), 1.3, 3.9, -1.8));
    g.add(at(bush(0.42), 2.3, 0, 1.7), at(bush(0.36), 0.4, 0, 1.75), box(1.2, 0.04, 2.2, '#e6d8bf', -1, 0, 2.7), at(tree('#6cc653', 1.3, 0.85), 3.4, 0, 2.9));
    for (const [x, c] of [[-2.1, '#ff7fa8'], [-2.5, '#ffd23f'], [-2.9, '#ff7fa8']]) g.add(at(flower(c, 0.42), x, 0, 1.7)); g.add(at(cyl(0.05, 0.05, 0.8, '#8a5a2b'), 0.2, 0.4, 3.7), at(soft(0.5, 0.36, 0.3, '#e84a3c', 0, 0, 0, 0.1), 0.2, 0.95, 3.7));
    return { g, smoke: [1.3, 5, -1.8] };
  },
  vizinha() {
    const cida = grandma(); cida.position.set(0.5, 0, 2.6); cida.scale.setScalar(1.05);
    const g = group(at(house(4.6, 2.6, 3.8, '#ffb3cb', '#c9527a'), 0, 0, -0.9), doorAt(-1, 1.02, '#8a5bb0'), windowAt(1.1, 1.5, 1.02, 1.2, 0.9), windowAt(2.32, 1.5, -0.9, 1, 0.9, Math.PI / 2), at(bench(), 2.6, 0, 2.3, -0.3), box(1.2, 0.04, 2.4, '#e6d8bf', -1, 0, 2.6));
    const c = ['#ff5e9c', '#ffd23f', '#8e6bff', '#ff7a4d', '#ffffff']; for (let i = 0; i < 9; i++) g.add(at(flower(c[i % 5], 0.36 + (i % 3) * 0.08), -3.8 + (i % 3) * 0.5, 0, 1.4 + Math.floor(i / 3) * 0.65)); g.add(cida, at(bush(0.4, '#6cc653'), 3.6, 0, 0.8), fence(-4.2, 4.1, -2, 4.1), fence(0.1, 4.1, 4.2, 4.1));
    return { g, keep: [cida], move: t => idle(cida, t) };
  },
  mercado(op) {
    const g = group(soft(7, 0.3, 4.8, '#d9cbb8', 0, 0, -0.9, 0.08), soft(6.6, 3.1, 4.4, '#ffd76a', 0, 0.1, -0.9, 0.18), soft(6.9, 0.4, 4.7, '#f0a94a', 0, 3.1, -0.9, 0.14), glow(box(1.7, 2, 0.08, '#a8def5', 0, 0.12, 1.3)), box(0.08, 2, 0.1, '#ffffff', 0, 0.12, 1.33), windowAt(-2.1, 1.35, 1.32, 1.4, 1.1), windowAt(2.1, 1.35, 1.32, 1.4, 1.1), awning(6.4, 1.3, '#2bb6a8', '#ffffff', 2.42, 1.95));
    const s = sign(op.placas && op.placas.mercado || 'MERCADO', '#ffffff', '#b8541c', 3.8, 0.8); s.position.set(0, 3.95, 1.3); g.add(soft(4, 1, 0.16, '#b8541c', 0, 3.45, 1.18, 0.06), s);
    const b = group(cyl(1.1, 0.8, 0.9, '#d99a4c', 0, 0, 0, 18), cyl(1.18, 1.18, 0.16, '#c07f36', 0, 0.82, 0, 18), at(torus(0.95, 0.09, Math.PI, '#c07f36', 0, 0, 0), 0, 0.95, 0)); for (const [x, z, c, r] of [[-0.45, 0.2, '#e8432f', 0.4], [0.4, 0.3, '#7bc950', 0.38], [0, -0.4, '#ff9a1f', 0.42], [0.1, 0.55, '#ffd23f', 0.3]]) b.add(ball(r, c, x, 1.05, z)); g.add(at(b, 1.4, 3.5, -1.4));
    for (const [x, c] of [[-2.9, '#ff9a1f'], [-1.9, '#7bc950'], [2.4, '#e8432f']]) { g.add(soft(0.9, 0.5, 0.6, '#c98a4b', x, 0, 2.7, 0.05)); for (let k = 0; k < 5; k++) g.add(ball(0.16, c, x - 0.28 + (k % 3) * 0.28, 0.56, 2.58 + Math.floor(k / 3) * 0.24)); }
    return { g };
  },
  padaria(op) {
    const g = group(soft(6, 0.3, 4.5, '#d9cbb8', 0, 0, -0.9, 0.08), soft(5.6, 2.9, 4.1, '#f3b97e', 0, 0.1, -0.9, 0.18), soft(5.9, 0.36, 4.4, '#8f5230', 0, 2.9, -0.9, 0.12), doorAt(-1.7, 1.18, '#8f5230'), windowAt(1, 1.25, 1.18, 2.4, 1.2), awning(5.5, 1.2, '#e84a3c', '#fff6e8', 2.3, 1.75));
    for (const x of [0.3, 1, 1.7]) { const p = ball(0.26, '#d98b3a', x, 0.98, 1.4); p.scale.set(1.35, 0.72, 0.8); g.add(p); }
    const s = sign(op.placas && op.placas.padaria || 'PADARIA', '#fff6e0', '#7a3b12', 3.4, 0.76); s.position.set(0, 3.66, 1.2); g.add(soft(3.6, 0.94, 0.16, '#7a3b12', 0, 3.2, 1.08, 0.06), s);
    const loaf = capsule(0.6, 2, '#e6a452', -0.5, 3.85, -1.2); loaf.rotation.z = Math.PI / 2; g.add(loaf); for (const x of [-1.2, -0.5, 0.2]) { const k = torus(0.58, 0.07, Math.PI, '#b8702a', x, 3.88, -1.2); k.rotation.y = Math.PI / 2; g.add(k); }
    g.add(at(soft(0.7, 1.4, 0.7, '#c86a4a', 0, 0, 0, 0.06), 2, 3.8, -2)); return { g, smoke: [2, 4.8, -2] };
  },
  feira() {
    const g = group(box(8.6, 0.05, 8.6, '#eddcb4', 0, 0, 0)), rosa = shopkeeper('feira'); rosa.position.set(-0.5, 0, -0.1);
    [[-2.4, -2, '#2b8fd6', ['#ff9a1f', '#e8342e', '#ffd23f']], [2.3, -1.6, '#2bb673', ['#7bc950', '#ff8a1a', '#8e2c6b']], [-1.4, 2, '#e84a3c', ['#e8432f', '#ffe27a', '#3fa34d']], [2.7, 2.3, '#ffb21a', ['#ff7fa8', '#ffd23f', '#b58cff']]].forEach(([x, z, c, fruit], i) => {
      const b = new THREE.Group(); for (const [px, pz] of [[-1.25, -0.7], [1.25, -0.7], [-1.25, 0.7], [1.25, 0.7]]) b.add(cyl(0.06, 0.06, 2.2, '#f7ead2', px, 0, pz, 7)); b.add(soft(2.6, 0.75, 1.35, '#c98a4b', 0, 0, 0, 0.08));
      fruit.forEach((f, k) => { b.add(soft(0.74, 0.2, 1.1, '#e0b070', -0.82 + k * 0.82, 0.72, 0.05, 0.05)); for (let n = 0; n < 7; n++) b.add(ball(0.15, f, -1.02 + k * 0.82 + (n % 3) * 0.2, 0.98 + (n > 5 ? 0.12 : 0), -0.26 + Math.floor(n / 3) * 0.28)); });
      b.add(awning(2.9, 1.9, c, '#ffffff', 2.16, 0)); b.children[b.children.length - 1].rotation.x = 0.2; g.add(at(b, x, 0, z, (i % 2 ? -1 : 1) * 0.12));
    });
    const flags = [], colors = ['#e84a3c', '#ffc93c', '#2bb673', '#3aa0e8', '#ff5e9c', '#8e6bff']; g.add(cyl(0.07, 0.07, 3.6, '#f7ead2', -4.2, 0, 3.9, 7), cyl(0.07, 0.07, 3.6, '#f7ead2', 4.2, 0, 3.9, 7));
    for (let i = 0; i < 13; i++) { const f = i / 12, k = cone(0.22, 0.44, colors[i % 6], -4.2 + 8.4 * f, 3.05 - Math.sin(f * Math.PI) * 0.6, 3.9, 3); k.rotation.x = Math.PI; flags.push(k); g.add(k); }
    g.add(rosa); return { g, keep: [rosa], move: t => idle(rosa, t + 2) };
  },
  galinheiro() {
    const g = group(...[[-1.4, -2.2], [1.4, -2.2], [-1.4, 0], [1.4, 0]].map(([x, z]) => soft(0.24, 1, 0.24, '#a8692f', x, 0, z, 0.05)), soft(3.6, 1.9, 2.7, '#e8604a', 0, 0.95, -1.1, 0.12), at(roof(4.3, 1.4, 3.5, '#7d5a48', 0, 0, 0), 0, 2.85, -1.1), soft(0.9, 1.05, 0.1, '#5b3415', -0.6, 1.1, 0.26, 0.2), windowAt(0.9, 1.95, 0.27, 0.7, 0.6));
    const ramp = soft(0.9, 0.08, 2.1, '#d99a4c', -0.6, 0.5, 1.15, 0.03); ramp.rotation.x = 0.48; g.add(ramp, fence(-4.2, -4.2, 4.2, -4.2), fence(-4.2, -4.2, -4.2, 4.2), fence(4.2, -4.2, 4.2, 4.2), fence(-4.2, 4.2, 0.9, 4.2), fence(3.3, 4.2, 4.2, 4.2));
    g.add(at(group(cyl(0.7, 0.6, 0.22, '#d9b25a', 0, 0, 0, 14), ball(0.16, '#fffaf0', -0.15, 0.26, 0.05), ball(0.16, '#f3d9b5', 0.17, 0.26, -0.05)), 2.9, 0, -0.4), at(tree('#6cc653', 1.2, 0.8), -3.2, 0, -3));
    const hens = [0, 1, 2].map(i => { const h = hen(['#fffaf0', '#d98b4a', '#fffaf0'][i]); h.userData.base = [-1.8 + i * 1.7, 2.5 - (i % 2) * 0.7]; g.add(h); return h; });
    return { g, keep: hens, move: t => hens.forEach((h, i) => { const k = t * 0.5 + i * 2.1; h.position.set(h.userData.base[0] + Math.sin(k) * 0.8, 0, h.userData.base[1] + Math.cos(k * 0.8) * 0.5); h.rotation.y = Math.atan2(Math.cos(k), -Math.sin(k * 0.8) * 0.5); h.userData.head.rotation.x = Math.max(0, Math.sin(t * 3 + i)) * 0.7; }) };
  },
  vaca() {
    const mimosa = cow(); mimosa.position.set(2, 0, 2); mimosa.rotation.y = 0.9; const blades = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = soft(0.34, 1.35, 0.06, i % 2 ? '#ffffff' : '#ffd23f', 0, 0.12, 0, 0.03), h = group(b); h.rotation.z = i * Math.PI / 3; blades.add(h); } blades.add(ball(0.16, '#e84a3c', 0, 0, 0.05)); bake(blades); blades.position.set(3.1, 4.9, -2.3);
    const g = group(at(house(4.4, 2.7, 3.8, '#d8483f', '#6a4a40'), -1, 0, -1.2), soft(1.9, 2, 0.1, '#ffffff', -1, 0.1, 0.72, 0.04), soft(1.66, 1.86, 0.12, '#b5352e', -1, 0.1, 0.74, 0.04), blades, cyl(0.09, 0.26, 5, '#f7ead2', 3.1, 0, -2.5, 8), fence(-4.2, -4.2, 4.2, -4.2), fence(-4.2, -4.2, -4.2, 4.2), fence(4.2, -4.2, 4.2, 4.2), fence(-4.2, 4.2, 0.9, 4.2), fence(3.3, 4.2, 4.2, 4.2), mimosa);
    for (const s of [-1, 1]) { const x = soft(2.3, 0.14, 0.06, '#ffffff', 0, 0, 0, 0.03); x.position.set(-1, 1.05, 0.83); x.rotation.z = s * 0.83; g.add(x); }
    for (const [x, z] of [[-3.1, 1.6], [-2.6, 2.4]]) { const h = cyl(0.55, 0.55, 0.9, '#f0c95a', 0, 0, 0, 16); h.rotation.z = Math.PI / 2; h.position.set(x, 0.55, z); g.add(h); }
    return { g, keep: [mimosa, blades], move: t => { blades.rotation.z = t * 1.3; mimosa.userData.head.rotation.x = 0.15 + Math.max(0, Math.sin(t * 0.7)) * 0.5; mimosa.userData.head.position.y = 1.62 - Math.max(0, Math.sin(t * 0.7)) * 0.35; } };
  },
  pomar() {
    const g = group(fence(-4.2, -4.2, 4.2, -4.2), fence(-4.2, -4.2, -4.2, 4.2), fence(4.2, -4.2, 4.2, 4.2), fence(-4.2, 4.2, 0.9, 4.2), fence(3.3, 4.2, 4.2, 4.2)), tops = [];
    [[-2.5, -2.4, '#5cbf4a', '#ff8c1a'], [0.2, -2.6, '#4fae45', '#e8342e'], [2.7, -2.2, '#66c653', '#ffd23f'], [-2.6, 1.3, '#66c653', '#e8342e'], [2.7, 1.3, '#5cbf4a', '#ff8c1a']].forEach(([x, z, c, f], i) => {
      const t = tree(c, 1.3, 1.15), top = t.children[1]; for (let k = 0; k < 9; k++) { const a = k * 2.4, y = ((k * 37) % 10) / 10 - 0.35; top.add(ball(0.19, f, Math.cos(a) * 1.12, y * 1.1, Math.sin(a) * 1.12)); } bake(top); tops.push(top); g.add(at(t, x, 0, z));
    });
    g.add(at(group(cyl(0.5, 0.4, 0.45, '#c98a4b', 0, 0, 0, 14), ball(0.19, '#e8342e', -0.18, 0.5, 0), ball(0.19, '#ff8c1a', 0.16, 0.5, 0.1), ball(0.19, '#e8342e', 0, 0.52, -0.2)), 0, 0, 2.2));
    return { g, keep: tops, move: t => tops.forEach((k, i) => { k.rotation.z = Math.sin(t * 1.1 + i) * 0.035; }) };
  },
  horta() {
    const g = group(fence(-4.2, -4.2, 4.2, -4.2), fence(-4.2, -4.2, -4.2, 4.2), fence(4.2, -4.2, 4.2, 4.2), fence(-4.2, 4.2, 0.9, 4.2), fence(3.3, 4.2, 4.2, 4.2));
    [-2.7, -0.5, 1.7].forEach((z, i) => { g.add(soft(7, 0.42, 1.35, '#8b5a33', 0, 0, z, 0.18)); for (let k = 0; k < 6; k++) { const x = -2.9 + k * 1.16; if (i === 0) { for (const d of [-0.12, 0.12, 0]) { const l = cone(0.1, 0.62, '#4faa3c', x + d, 0.42, z + (d ? 0 : 0.1), 6); l.rotation.z = -d * 2; g.add(l); } g.add(ball(0.15, '#ff8a1a', x, 0.42, z)); } else if (i === 1) { g.add(leaf(0.4, '#7bc950', x, 0.62, z), leaf(0.26, '#a5e07a', x, 0.82, z)); } else { g.add(cyl(0.035, 0.035, 1.2, '#c98a4b', x, 0.3, z, 6), leaf(0.32, '#4fae45', x, 0.95, z)); for (const [a, b] of [[-0.2, 0.75], [0.2, 0.95], [0.02, 1.2]]) g.add(ball(0.14, '#e8432f', x + a, b, z + 0.26)); } } });
    const s = group(cyl(0.07, 0.07, 2, '#a8692f', 0, 0, 0, 7), soft(1.5, 0.12, 0.12, '#a8692f', 0, 1.25, 0, 0.04), soft(0.7, 0.7, 0.3, '#3aa0e8', 0, 0.85, 0, 0.12), ball(0.3, '#f6dba0', 0, 1.9, 0), cone(0.5, 0.5, '#d9a441', 0, 2.05, 0, 12)); g.add(at(s, 3.4, 0, 3, -0.3)); return { g };
  },
  rio() {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 7.2, 14, 12), new THREE.MeshLambertMaterial({ color: '#4fc0ee', emissive: '#1a6f9c', emissiveIntensity: 0.35 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.1, -0.6);
    const jumper = fish(), g = group(box(9, 0.06, 9, '#ecd9a0', 0, 0, 0), water, jumper, soft(1.5, 0.16, 3.6, '#c98a4b', 2.2, 0.42, 1.9, 0.05)); for (const [x, z] of [[1.6, 0.4], [2.8, 0.4], [1.6, 3.4], [2.8, 3.4]]) g.add(cyl(0.12, 0.12, 0.7, '#8a5a2b', x, 0, z, 8));
    for (const [x, z, r] of [[-3.6, 3.1, 0.5], [-2.6, 3.6, 0.32], [3.8, -3.8, 0.55], [-4, -3.6, 0.45], [4, 3.4, 0.35]]) g.add(at(rock(r), x, 0, z)); for (const [x, z] of [[-3.7, -2.2], [-3.4, -2.6], [-3.9, -1.7], [3.7, -1.9]]) g.add(cyl(0.05, 0.05, 1.3, '#4a9a3a', x, 0, z, 6), at(capsule(0.09, 0.3, '#8a5a2b', 0, 0, 0), x, 1.35, z));
    for (const [x, z] of [[-1.6, -2.4], [-0.4, 1.2], [-2.6, 0.4]]) { const p = cyl(0.42, 0.42, 0.05, '#5cb84f', x, 0.14, z, 14); g.add(p); g.add(ball(0.13, '#ff9fc4', x + 0.1, 0.24, z)); }
    const wp = water.geometry.attributes.position;
    return { g, keep: [water, jumper], move: t => { for (let k = 0; k < wp.count; k++) wp.setZ(k, Math.sin(wp.getX(k) * 1.4 + t * 1.8) * 0.05 + Math.cos(wp.getY(k) * 1.6 + t * 1.2) * 0.05); wp.needsUpdate = true; const c = (t % 5) / 5, f = (c - 0.72) / 0.28; jumper.visible = f > 0; if (f > 0) { jumper.position.set(-2 + f * 2.6, 0.1 + Math.sin(f * Math.PI) * 1.7, -1); jumper.rotation.z = Math.cos(f * Math.PI) * 1.1; } } };
  }
};

// ---------- building the town ----------
function montar(el, op) {
  op = op || {}; const host = el.querySelector('.cidade3d'); if (!host) return;
  const upright = el.clientHeight > el.clientWidth * 1.05, grid = upright ? UPRIGHT : WIDE;
  if (S && S.upright === upright) { S.el = el; S.host = host; S.op = op; labels(el); place(op.pos || 'casa'); coins(); listen(host); follow(true); show(S); return; }
  if (S) dispose(S.scene);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe9fb');
  const cols = grid[0].length, rows = grid.length, W = cols * STEP, D = rows * STEP, still = new THREE.Group(), xs = [], zs = [], lots = {}, keep = [], movers = [];
  for (let c = 0; c <= cols; c++) xs.push(-W / 2 + c * STEP); for (let r = 0; r <= rows; r++) zs.push(-D / 2 + r * STEP);
  scene.fog = new THREE.Fog('#bfe9fb', 90, 220);
  // ground, streets with sidewalks, dashes and crossings
  still.add(box(W + 130, 0.1, D + 130, '#86cf63', 0, -0.16, 0));
  zs.forEach(z => { still.add(box(W + 5, 0.06, 5, '#e6dcc8', 0, -0.05, z)); }); xs.forEach(x => still.add(box(5, 0.06, D + 5, '#e6dcc8', x, -0.05, 0)));
  zs.forEach(z => still.add(box(W + 3.2, 0.06, 3.2, '#737a86', 0, -0.03, z))); xs.forEach(x => still.add(box(3.2, 0.062, D + 3.2, '#737a86', x, -0.03, 0)));
  zs.forEach(z => { for (let x = -W / 2 + 2.6; x < W / 2 - 1.6; x += 1.9) if (Math.abs(((x + W / 2) % STEP) - STEP / 2) < 3.7) still.add(box(0.9, 0.02, 0.14, '#ffffff', x, 0.025, z)); });
  xs.forEach(x => { for (let z = -D / 2 + 2.6; z < D / 2 - 1.6; z += 1.9) if (Math.abs(((z + D / 2) % STEP) - STEP / 2) < 3.7) still.add(box(0.14, 0.02, 0.9, '#ffffff', x, 0.025, z)); });
  xs.forEach((x, i) => zs.forEach((z, k) => { if (i && i < xs.length - 1) for (let n = -2; n <= 2; n++) still.add(box(0.34, 0.02, 1.1, '#ffffff', x + n * 0.58, 0.026, z + (k < rows ? 2.2 : -2.2))); }));
  const bulbs = new THREE.Group();   // the street lamps, lit at the end of the afternoon
  grid.forEach((row, r) => row.forEach((id, c) => {
    const x = -W / 2 + c * STEP + STEP / 2, z = -D / 2 + r * STEP + STEP / 2, P = PLACE[id](op);
    still.add(soft(LOT + 0.5, 0.26, LOT + 0.5, '#f4ecdc', x, -0.04, z, 0.1), soft(LOT, 0.3, LOT, '#9be078', x, -0.02, z, 0.1));
    P.g.position.set(x, 0.28, z); (P.keep || []).forEach(k => keep.push(k)); if (P.move) movers.push({ x, z, move: P.move }); still.add(P.g);
    lots[id] = { x, z, door: new THREE.Vector3(x + 2.1, 0.03, z + STEP / 2), smoke: P.smoke && [x + P.smoke[0], P.smoke[1], z + P.smoke[2]] };
    still.add(at(lamp(), x - LOT / 2 - 0.55, 0, z + LOT / 2 + 0.55)); bulbs.add(glow(ball(0.36, '#ffe27a', x - LOT / 2 - 0.55, 2.68, z + LOT / 2 + 0.55))); if ((r + c) % 2) still.add(at(bush(0.34), x + LOT / 2 + 0.4, 0, z - LOT / 2 - 0.3));
  }));
  const r = rnd(7), greens = ['#5cbf4a', '#4fae45', '#6cc653', '#7ccf5a'];
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, k = 5 + r() * 24, x = Math.max(-W / 2 - k, Math.min(W / 2 + k, Math.cos(a) * (W + D))), z = Math.max(-D / 2 - k, Math.min(D / 2 + k, Math.sin(a) * (W + D))), t = r() < 0.3 ? pine(2.6 + r() * 1.4) : tree(greens[Math.floor(r() * 4)], 1 + r() * 0.8, 0.9 + r() * 0.5); still.add(at(t, x, -0.06, z, r() * 6)); }
  for (const [x, z, s] of [[-W / 2 - 34, -D / 2 - 30, 15], [W / 2 + 20, -D / 2 - 38, 19], [0, -D / 2 - 46, 22]]) { const h = ball(s, '#76c257', x, -s * 0.55, z); h.scale.y = 0.9; still.add(h); }
  bake(still, { keep }); scene.add(still); bake(bulbs); bulbs.visible = false; scene.add(bulbs);
  const decor = homeDecor(look().home); decor.g.position.add(new THREE.Vector3(lots.casa.x, 0.28, lots.casa.z)); scene.add(decor.g); if (decor.move) movers.push({ x: lots.casa.x, z: lots.casa.z, move: decor.move });
  const smoke = []; Object.values(lots).forEach(L => { if (L.smoke) for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true })); b.userData = { from: L.smoke, f: i / 3, fleeting: true }; smoke.push(b); scene.add(b); } });
  const mid = zs[Math.floor(rows / 2)], outside = [[xs[0], zs[0]], [xs[cols], zs[0]], [xs[cols], zs[rows]], [xs[0], zs[rows]]], inside = [[xs[0], mid], [xs[cols], mid], [xs[cols], zs[rows]], [xs[0], zs[rows]]];
  const cars = [['#e84a3c', outside, 0, 5], ['#3aa0e8', outside, 0.5, 5], ['#ffc93c', inside, 0.25, 4.2]].map(([c, loop, f, v]) => { const m = car(c); scene.add(m); return { m, loop, d: f * length(loop), v }; });
  const chef = cook(); chef.userData.baseY = 0.03; chef.scale.setScalar(1.12); scene.add(chef); const own = buggy(look().car); scene.add(own);
  // the size of the cook and of his head, standing (the camera and the names keep clear of them)
  chef.updateMatrixWorld(true); const whole3 = new THREE.Box3().setFromObject(chef), head3 = new THREE.Box3().setFromObject(chef.userData.head);
  const body = { tall: whole3.max.y + 0.1, half: Math.max(whole3.max.x - whole3.min.x, whole3.max.z - whole3.min.z) / 2, head: [head3.min.y, head3.max.y + 0.1, Math.max(head3.max.x - head3.min.x, head3.max.z - head3.min.z) / 2 + 0.08] };
  // people on the sidewalks, each one around a block, and a few birds (one mesh for the flock)
  const walkers = [['mamae', 0, rows - 2, 0.1, 1.25], ['vovo-o', cols - 1, Math.floor(rows / 2), 0.55, 0.9], ['irma', Math.min(1, cols - 1), rows - 1, 0.3, 1.5]].map(([who, c, r, f, v]) => {
    const m = relative(who), k = 2.15, x0 = xs[c] + k, x1 = xs[c + 1] - k, z0 = zs[r] + k, z1 = zs[r + 1] - k, loop = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; m.userData.baseY = 0.05; m.scale.setScalar(1.05); scene.add(m); return { m, loop, d: f * length(loop), v };
  });
  const flock = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); flock.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(5 * 18), 3)); flock.frustumCulled = false; scene.add(flock);
  // the pin that jumps over the next place, and the ring where the finger touched the street
  const tip = cone(0.5, 1, '#ff5e3a', 0, 0, 0, 16); tip.rotation.x = Math.PI; const pin = bake(group(tip, ball(0.56, '#ff5e3a', 0, 1.15, 0), ball(0.24, '#ffffff', 0, 1.18, 0.42), ball(0.24, '#ffffff', 0, 1.18, -0.42)), { cast: false }); scene.add(pin);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.68, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  const sun = light(scene, Math.max(W, D) * 0.72), sky = scene.children.find(o => o.isHemisphereLight);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 400);
  S = { el, host, op, upright, scene, camera, body, fixed: [still, decor.g], lift: 0, liftGoal: 0, lots, xs, zs, W, D, movers, smoke, cars, walkers, flock, bulbs, sun, sky, late: op.tarde || 0, own, ride: 0, chef, pin, ring, coins: [], labels: {}, walking: null, az: 0.05, azGoal: 0.05, mode: 'perto', wide: null, dist: 40, distGoal: 40, close: upright ? 36 : 30, eye: new THREE.Vector3(), eyeGoal: new THREE.Vector3(), free: false, touching: false, shadows: 'static', update, resize, after: names, busy: () => !!(S.walking || S.touching || Math.abs(S.dist - S.distGoal) > 0.1 || Math.abs(S.lift - S.liftGoal) > 0.002 || S.azGoal !== S.az || S.eye.distanceToSquared(S.eyeGoal) > 0.01), hidden: () => { S.touching = false; } };
  place(op.pos || 'casa'); labels(el); coins(); listen(host); show(S); follow(true);
}
function length(loop) { return loop.reduce((s, a, i) => { const b = loop[(i + 1) % loop.length]; return s + Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }, 0); }
function along(loop, d, lane) {   const off = lane == null ? 0.78 : lane;   // cars keep to their side of the street
  for (let i = 0; i < loop.length; i++) { const a = loop[i], b = loop[(i + 1) % loop.length], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (d <= l) { const f = d / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return { x: a[0] + (b[0] - a[0]) * f - dz * off, z: a[1] + (b[1] - a[1]) * f + dx * off, ry: Math.atan2(-dz, dx) }; } d -= l; }
  return { x: loop[0][0], z: loop[0][1], ry: 0 };
}
function labels(el) { S.labels = {}; el.querySelectorAll('[data-lugar]').forEach(b => { S.labels[b.getAttribute('data-lugar')] = b; b.style.transform = ''; }); }

// ---------- coins (or little stars) on the street ----------
function coins() {
  const taken = S.op.moedas || []; S.coins.forEach(c => c.m.removeFromParent()); S.coins = [];
  const spots = S.upright ? [[1, 1, 5], [2, 1, -4], [0, 2, 3], [1, 3, 4.6], [2, 3, 5], [0, 4, 5]] : [[1, 1, 4], [2, 1, 5], [3, 1, 4], [4, 1, -5], [1, 2, 5], [3, 2, -4]];
  taken.forEach((gone, i) => {
    if (gone || !spots[i]) return; const [c, r, dx] = spots[i], m = new THREE.Group();
    if (S.op.estrelas) { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, q = k % 2 ? 0.2 : 0.42; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, -0.06); m.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#ffe04a', emissive: '#c98a00', emissiveIntensity: 0.5 }))); }
    else { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), new THREE.MeshLambertMaterial({ color: '#ffd23f', emissive: '#c98a00', emissiveIntensity: 0.45 })); k.rotation.x = Math.PI / 2; m.add(k); }
    m.position.set(Math.max(S.xs[0], Math.min(S.xs[S.xs.length - 1], S.xs[c] + (c === S.xs.length - 1 ? -Math.abs(dx) : dx))), 0.75, S.zs[r]); S.scene.add(m); S.coins.push({ m, i });
  });
}

// ---------- walking ----------
// where his car parks, from him: beside him and a little behind him as the camera sees it, on the side that is inside the town
function parking(c) { const q = Math.round(S.azGoal / (Math.PI / 2)), sn = Math.round(Math.sin(q * Math.PI / 2)), cs = Math.round(Math.cos(q * Math.PI / 2)); let side = sn ? -sn * 2.6 : 2.6; if (Math.abs(c.x + side) > S.W / 2 + 1.4) side = -side; return { x: side, z: -PARKED * cs }; }
// he appears at a door at once (the screen is changing): his car is already parked there, and a car of the street that
// was on that stretch backs along its own lane until it is STOP away, so that none drives on through the parked car
function place(id) {
  const L = S && S.lots[id]; if (!L) return; S.walking = null; S.ride = 0; S.chef.position.copy(L.door); S.chef.rotation.y = 0; S.pos = id; S.free = false;
  if (!S.own || !S.cars) return; const P = S.park = parking(L.door), x = L.door.x + P.x, z = L.door.z + P.z; S.own.position.set(x, 0.03, z);
  S.cars.forEach(c => { const all = length(c.loop); for (let i = 0; i < 40; i++) { const p = along(c.loop, c.d); if (Math.hypot(p.x - x, p.z - z) >= STOP) break; c.d = (c.d - 0.5 + all) % all; } c.off = 0; });
}
function route(a, b) {   // along the streets: x = one of xs or z = one of zs
  const on = (v, list) => list.find(k => Math.abs(k - v) < 0.2), az = on(a.z, S.zs), bz = on(b.z, S.zs), ax = on(a.x, S.xs), bx = on(b.x, S.xs), P = (x, z) => new THREE.Vector3(x, a.y, z), out = [a.clone()];
  const best = (list, p, q) => list.slice().sort((m, n) => Math.abs(p - m) + Math.abs(q - m) - Math.abs(p - n) - Math.abs(q - n))[0];
  if (az != null && bz != null) { if (az !== bz) { const x = best(S.xs, a.x, b.x); out.push(P(x, az), P(x, bz)); } }
  else if (ax != null && bx != null) { if (ax !== bx) { const z = best(S.zs, a.z, b.z); out.push(P(ax, z), P(bx, z)); } }
  else out.push(az != null ? P(b.x, a.z) : P(a.x, b.z));
  out.push(P(b.x, b.z)); return out.filter((p, i) => !i || p.distanceTo(out[i - 1]) > 0.01);
}
function go(points, speed, done) {
  const seg = []; let total = 0; for (let i = 1; i < points.length; i++) { const l = points[i].distanceTo(points[i - 1]); seg.push(l); total += l; }
  if (!total) { if (done) setTimeout(done, 60); return; }
  S.walking = { points, seg, total, d: 0, v: Math.max(speed, total / 2.8), done }; S.free = false; S.mode = 'perto'; wake();
}
function andar(id, cb) {
  const L = S && S.lots[id]; if (!L) { if (cb) cb(); return; }
  if (S.op.instantaneo) { place(id); if (cb) cb(); return; }
  const from = S.chef.position.clone(); from.y = 0.03; S.pos = id; go(route(from, L.door), 7.5, cb);
}
function walkTo(p) {   // a tap on the ground: the nearest point of the streets
  if (S.op.instantaneo || (S.walking && S.walking.done)) return;
  const x = Math.max(S.xs[0], Math.min(S.xs[S.xs.length - 1], p.x)), z = Math.max(S.zs[0], Math.min(S.zs[S.zs.length - 1], p.z)), near = (v, l) => l.slice().sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0], nx = near(x, S.xs), nz = near(z, S.zs);
  const to = Math.abs(nx - x) < Math.abs(nz - z) ? new THREE.Vector3(nx, 0.03, z) : new THREE.Vector3(x, 0.03, nz), from = S.chef.position.clone(); from.y = 0.03;
  S.ring.position.set(to.x, 0.06, to.z); S.ring.userData.t = 0; S.ring.visible = true; go(route(from, to), 7.5, null);
}

// ---------- camera ----------
function resize() {
  const pts = []; for (const x of [-S.W / 2 - 1, S.W / 2 + 1]) for (const z of [-S.D / 2 - 1, S.D / 2 + 1]) for (const y of [0, 3.6]) pts.push(new THREE.Vector3(x, y, z)); S.wide = { pts }; S.wideAz = null; aim();
}
const tilt = k => 0.78 + 0.3 * k;   // close: more from the side; whole town: more from above
function whole() { if (S.wideAz !== S.az) { S.wide.f = frame(S.camera, S.wide.pts, S.az, tilt(1), { left: 0.02, right: 0.02, top: 0.05, bottom: 0.02 }); S.wideAz = S.az; } return S.wide.f; }
// the next place of the mission (or the one the cook is walking to), and the view that shows it together with the cook
function nextId() { return Object.keys(S.labels).find(id => S.labels[id].classList.contains('proximo') || S.labels[id].classList.contains('pronta')); }
function goalLot() { return S.lots[S.walking && S.walking.done ? S.pos : nextId()]; }
function together(L, lift) {
  lift = lift || 0; const c = S.chef.position, key = [c.x.toFixed(1), c.z.toFixed(1), L.x, L.z, S.az.toFixed(2), S.close, S.w, S.h, lift].join(); if (S.pair && S.pair.key === key) return S.pair;
  const p = [], far = whole().dist; for (const dx of [-1.2, 1.2]) for (const y of [0, Math.max(2.8, S.body.tall)]) p.push(new THREE.Vector3(c.x + dx, y, c.z)); for (const dx of [-LOT * 0.42, LOT * 0.42]) for (const [y, dz] of [[0, LOT / 2 + 1], [3.6, -1]]) p.push(new THREE.Vector3(L.x + dx, y, L.z + dz));
  let k = 0, f; for (let i = 0; i < 3; i++) { f = frame(S.camera, p, S.az, Math.max(tilt(k), lift), { left: 0.06, right: 0.06, top: 0.07, bottom: 0.06 }); k = Math.max(0, Math.min(1, (f.dist - S.close) / Math.max(1, far - S.close))); }
  return S.pair = { key, dist: Math.max(S.close, Math.min(far * 1.1, f.dist)), target: f.target };
}

// ---------- nothing in front of the cook (spec docs/specs/mao-na-massa-cidade-lugares.md, C1 to C3) ----------
// The height of everything that does not move, on a grid of CELL: one number a cell, the highest point there. Made once a town.
const CELL = 0.25, LOW = 0.45, EDGE = 12;
function heights() {
  const x0 = -S.W / 2 - EDGE, z0 = -S.D / 2 - EDGE, nx = Math.ceil((S.W + 2 * EDGE) / CELL), nz = Math.ceil((S.D + 2 * EDGE) / CELL), h = new Float32Array(nx * nz), v = new THREE.Vector3(); let top = 0;
  const mark = (x, z, y) => { const i = Math.floor((x - x0) / CELL), k = Math.floor((z - z0) / CELL); if (i >= 0 && k >= 0 && i < nx && k < nz && y > h[k * nx + i]) { h[k * nx + i] = y; if (y > top) top = y; } };
  S.fixed.forEach(root => { root.updateMatrixWorld(true); root.traverse(o => {
    const p = o.isMesh && o.geometry.attributes.position; if (!p) return;
    const w = new Float32Array(p.count * 3), idx = o.geometry.index, n = idx ? idx.count : p.count;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); w[i * 3] = v.x; w[i * 3 + 1] = v.y; w[i * 3 + 2] = v.z; }
    for (let t = 0; t + 2 < n; t += 3) {
      const a = (idx ? idx.getX(t) : t) * 3, b = (idx ? idx.getX(t + 1) : t + 1) * 3, c = (idx ? idx.getX(t + 2) : t + 2) * 3, ax = w[a], ay = w[a + 1], az = w[a + 2], bx = w[b], by = w[b + 1], bz = w[b + 2], cx = w[c], cy = w[c + 1], cz = w[c + 2];
      if (Math.max(ay, by, cy) < LOW) continue;
      mark(ax, az, ay); mark(bx, bz, by); mark(cx, cz, cy);
      // seen from above a wall is a line: its corners were marked, and the roof over it does the rest
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / CELL)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / CELL)), k0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - z0) / CELL)), k1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / CELL));
      for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
        const px = x0 + (i + 0.5) * CELL, pz = z0 + (k + 0.5) * CELL, u = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / d, q = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / d, r = 1 - u - q;
        if (u < -0.02 || q < -0.02 || r < -0.02) continue; const y = u * ay + q * by + r * cy; if (y > h[k * nx + i]) { h[k * nx + i] = y; if (y > top) top = y; }
      }
    }
  }); });
  return { x0, z0, nx, nz, h, top };
}
// how much of the cook a camera at (cx, cy, cz) sees past what does not move, from 0 to 1: 40 points of him, each one followed
// towards the camera over the heights. A row is [how high in him, how far towards the camera]: the shadow under his feet and
// his belly are the points of him nearest the camera, so the two lowest rows are taken on the side of him that faces it.
const ROWS = [[0.02, 1], [0.3, 0.55], [0.1, 0], [0.3, 0], [0.5, 0], [0.7, 0], [0.88, 0], [1, 0]], SPARE = 0.1;
function clear(cx, cy, cz) {
  const H = S.high || (S.high = heights()), c = S.chef.position, l = Math.hypot(cx - c.x, cz - c.z) || 1, fx = (cx - c.x) / l, fz = (cz - c.z) / l, R = S.body.half; let free = 0;
  for (let a = -2; a <= 2; a++) for (const [part, front] of ROWS) {
    const px = c.x + fz * a * R / 2 + fx * front * R, pz = c.z - fx * a * R / 2 + fz * front * R, py = S.body.tall * part, dx = cx - px, dy = cy - py, dz = cz - pz, d = Math.hypot(dx, dy, dz), end = dy > 0.01 ? Math.min(d, (H.top - py) * d / dy) : d; let hit = false;
    for (let t = 0.3; t < end && !hit; t += CELL * 0.8) { const i = Math.floor((px + dx / d * t - H.x0) / CELL), k = Math.floor((pz + dz / d * t - H.z0) / CELL); hit = i >= 0 && k >= 0 && i < H.nx && k < H.nz && H.h[k * H.nx + i] + SPARE > py + dy / d * t; }
    if (!hit) free++;
  }
  return free / (5 * ROWS.length);
}
// The close view of a moment, for a camera at least this high (lift, an angle): { dist, target, el }
function view(lift) {
  const L = goalLot(), far = whole().dist, f = L ? together(L, lift) : { dist: S.close, target: S.free ? S.eyeGoal : V.set(S.chef.position.x, 1, S.chef.position.z - (S.upright ? 3.4 : 1.8)).clone() };
  return { dist: f.dist, target: f.target, el: Math.max(tilt(Math.max(0, Math.min(1, (f.dist - S.close) / Math.max(1, far - S.close)))), lift) };
}
// Stopped, the cook shows: the lowest camera of LIFTS that sees all of him past roofs and trees (the most of him, if none does).
// It is worked out once for each place he stops at, never under the finger nor in the middle of a walk.
const STOP = 3.6;
// how far from the middle of the street his car parks: past its own lane (0.78), towards the kerb, so that a car that drives by in
// the other lane passes 2 away from it, middle to middle (a car is 1.7 wide)
const PARKED = 1.25;
const LIFTS = [0, 0.86, 0.92, 0.98, 1.04, 1.1, 1.16, 1.22, 1.28, 1.34];
function settle() {
  const c = S.chef.position, L = goalLot(), key = [c.x.toFixed(1), c.z.toFixed(1), L ? L.x + ' ' + L.z : '', S.az.toFixed(2), S.close.toFixed(1), S.w, S.h].join(); if (S.settled === key) return; S.settled = key;
  let best = 0, most = -1;
  for (const lift of LIFTS) { const f = view(lift), co = Math.cos(f.el), part = clear(f.target.x + Math.sin(S.az) * co * f.dist, f.target.y + Math.sin(f.el) * f.dist, f.target.z + Math.cos(S.az) * co * f.dist); if (part > most + 0.001) { most = part; best = lift; } if (part > 0.99) break; }
  S.liftGoal = best;
}
function follow(now) {
  if (!S.wide) return; if (S.op.instantaneo && !S.free) S.mode = 'tudo';
  if (S.mode === 'tudo') { const f = whole(); S.distGoal = f.dist; S.eyeGoal.copy(f.target); S.liftGoal = 0; S.settled = null; }
  else {
    if (!S.free && !S.walking && !S.touching) settle();
    if (!S.free && goalLot()) { const f = together(goalLot(), S.liftGoal); S.distGoal = f.dist; S.eyeGoal.copy(f.target); }
    else { S.distGoal = S.close; if (!S.free) S.eyeGoal.set(S.chef.position.x, 1, S.chef.position.z - (S.upright ? 3.4 : 1.8)); }
  }
  if (now) { S.dist = S.distGoal; S.eye.copy(S.eyeGoal); S.az = S.azGoal; S.lift = S.liftGoal; aim(); }
}
function aim() {
  if (!S.wide) return; const f = whole().dist, k = Math.max(0, Math.min(1, (S.dist - S.close) / Math.max(1, f - S.close))), el = Math.max(tilt(k), S.lift);
  S.camera.position.set(S.eye.x + Math.sin(S.az) * Math.cos(el) * S.dist, S.eye.y + Math.sin(el) * S.dist, S.eye.z + Math.cos(S.az) * Math.cos(el) * S.dist); S.camera.lookAt(S.eye); S.camera.updateMatrixWorld();
}
function vista(mode) { if (!S) return; S.mode = mode || (S.mode === 'tudo' ? 'perto' : 'tudo'); S.free = false; follow(S.op.instantaneo); wake(); }
function zoom(f) { if (!S) return; const w = whole().dist; if (S.mode === 'tudo') { S.eyeGoal.copy(S.eye); } S.mode = 'livre'; S.free = true; S.close = Math.max(15, Math.min(w, S.distGoal / f)); S.distGoal = S.close; if (S.op.instantaneo) { S.dist = S.distGoal; aim(); } S.closeTouched = true; wake(); }
function girar(step) { if (!S) return; S.azGoal += step * Math.PI / 2; wake(); }

// ---------- fingers ----------
function listen(host) {
  if (host.dataset.ready) return; host.dataset.ready = '1'; host.style.touchAction = 'none';
  const on = {}; let start = null, spread = 0, center = null;
  const list = () => Object.values(on), drag = (dx, dy) => { const u = 2 * S.dist * Math.tan(S.camera.fov * Math.PI / 360) / S.h, c = Math.cos(S.az), s = Math.sin(S.az), k = dy * u / Math.sin(tilt(0)); if (S.mode !== 'livre') S.mode = 'livre'; S.free = true; S.eyeGoal.x = Math.max(-S.W / 2, Math.min(S.W / 2, S.eyeGoal.x - dx * u * c - k * s)); S.eyeGoal.z = Math.max(-S.D / 2, Math.min(S.D / 2, S.eyeGoal.z + dx * u * s - k * c)); S.eye.copy(S.eyeGoal); S.distGoal = S.dist; };
  host.addEventListener('pointerdown', e => { on[e.pointerId] = [e.clientX, e.clientY]; start = { x: e.clientX, y: e.clientY, last: [e.clientX, e.clientY], moved: list().length > 1 }; S.touching = true; if (list().length === 2) { const [a, b] = list(); spread = Math.hypot(a[0] - b[0], a[1] - b[1]); center = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } try { host.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } wake(); });
  host.addEventListener('pointermove', e => {
    if (!on[e.pointerId] || !start) return; on[e.pointerId] = [e.clientX, e.clientY];
    if (list().length === 2) { const [a, b] = list(), d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; S.dist = Math.max(15, Math.min(whole().dist, S.dist * spread / Math.max(20, d))); S.close = S.dist; spread = d; drag(m[0] - center[0], m[1] - center[1]); center = m; return; }
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) start.moved = true; if (start.moved) drag(e.clientX - start.last[0], e.clientY - start.last[1]); start.last = [e.clientX, e.clientY];
  });
  const end = e => { delete on[e.pointerId]; if (list().length) return; S.touching = false; if (start && !start.moved && e.type === 'pointerup') tap(e); start = null; };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  host.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 0.9); }, { passive: false });
}
function ground(e) {
  const b = canvas().getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), S.camera);
  // the first thing under the finger: a building sends to its place; the street sends to the street
  const solid = []; S.scene.traverse(o => { if (o.isMesh && o.userData.baked) solid.push(o); });
  const first = ray.intersectObjects(solid, false)[0], floor = new THREE.Vector3(), p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), floor) && floor, q = first ? first.point : p;
  return { id: q && Object.keys(S.lots).find(id => Math.abs(S.lots[id].x - q.x) < LOT / 2 && Math.abs(S.lots[id].z - q.z) < LOT / 2), p };
}
function tap(e) { const g = ground(e); if (g.id) { if (S.op.aoTocar) S.op.aoTocar(g.id); } else if (g.p) walkTo(g.p); }

// ---------- every frame ----------
// is this point of the ground between the camera and the cook (within `wide` of the line from one to the other)?
function before(p, wide) { const c = S.chef.position, sn = Math.sin(S.az), cs = Math.cos(S.az), dx = p.x - c.x, dz = p.z - c.z; return dx * sn + dz * cs > 0 && Math.abs(dx * cs - dz * sn) < wide; }
function update(dt, t) {
  const calm = S.op.instantaneo, chef = S.chef;
  // in the car while going; standing beside it when stopped
  S.ride = calm ? 0 : Math.max(0, Math.min(1, S.ride + (S.walking ? dt : -dt) * 4)); const aboard = S.ride > 0.5; chef.userData.baseY = 0.03 + 0.3 * S.ride;
  if (S.walking) {
    const A = S.walking; A.d = Math.min(A.total, A.d + dt * A.v); let s = A.d, i = 0; while (i < A.seg.length - 1 && s > A.seg[i]) { s -= A.seg[i]; i++; }
    chef.position.lerpVectors(A.points[i], A.points[i + 1], Math.min(1, s / A.seg[i])); const want = Math.atan2(A.points[i + 1].x - A.points[i].x, A.points[i + 1].z - A.points[i].z); let d = want - chef.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); chef.rotation.y += d * Math.min(1, dt * 14); if (aboard) drive(chef, t); else walk(chef, t);
    S.coins.slice().forEach(c => { if (!c.got && Math.hypot(c.m.position.x - chef.position.x, c.m.position.z - chef.position.z) < 1.1) { c.got = 0.001; if (S.op.aoPegar) { const v = c.m.position.clone().project(S.camera), b = S.host.getBoundingClientRect(); S.op.aoPegar(c.i, b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height); } } });
    if (A.d >= A.total) { S.walking = null; chef.rotation.y = A.done ? Math.PI : chef.rotation.y; if (A.done) setTimeout(A.done, 180); }
  } else if (aboard) drive(chef, t); else idle(chef, t);
  // parked beside him and a little behind him, as the camera sees it, so that his own car never stands in front of him
  { const e = S.ride * S.ride * (3 - 2 * S.ride), goal = parking(chef.position);
    const P = S.park || (S.park = goal), k = calm ? 1 : Math.min(1, dt * 5); P.x += (goal.x - P.x) * k; P.z += (goal.z - P.z) * k;
    S.own.position.set(chef.position.x + P.x * (1 - e), 0.03, chef.position.z + P.z * (1 - e)); const go = chef.rotation.y - Math.PI / 2, d = Math.atan2(Math.sin(go), Math.cos(go)); S.own.rotation.y = S.walking ? d : S.own.rotation.y * Math.max(0, 1 - dt * 6); if (calm) S.own.rotation.y = 0; }
  S.coins.forEach(c => { c.m.rotation.y = t * 2.4; if (c.got) { c.got += dt * 2.6; c.m.position.y = 0.75 + c.got * 2.2; c.m.scale.setScalar(Math.max(0.01, 1 - c.got)); } else c.m.position.y = 0.75 + Math.sin(t * 3 + c.i) * 0.1; });
  S.coins = S.coins.filter(c => { if (c.got > 1) { c.m.removeFromParent(); return false; } return true; });
  if (S.ring.visible) { S.ring.userData.t += dt; const k = S.ring.userData.t / 0.7; S.ring.scale.setScalar(0.6 + k); S.ring.material.opacity = Math.max(0, 1 - k); if (k > 1) S.ring.visible = false; }
  // cars pull over and wait for the cook. His parked car is in their way too: a car that comes up behind it in the same lane stops
  // STOP before it (from middle to middle), and pulls over only where the kerb is free of it; one that is already beside it drives on.
  S.cars.forEach(c => {
    let p = along(c.loop, c.d); const o = S.own.position, near = Math.hypot(p.x - chef.position.x, p.z - chef.position.z) < 3.6, wait = near && !before(p, 2.2);
    const kerb = near && along(c.loop, c.d, 0.78 + 1.35), room = kerb && Math.hypot(kerb.x - o.x, kerb.z - o.z) >= STOP;
    c.off = (c.off || 0) + ((room ? 1.35 : 0) - (c.off || 0)) * Math.min(1, dt * 7); if (c.off > 0.02) p = along(c.loop, c.d, 0.78 + c.off);
    const q = along(c.loop, c.d + 0.5, 0.78 + (c.off || 0)), ux = q.x - p.x, uz = q.z - p.z, n = Math.hypot(ux, uz) || 1, ahead = ((o.x - p.x) * ux + (o.z - p.z) * uz) / n, aside = Math.abs((o.x - p.x) * uz - (o.z - p.z) * ux) / n;
    const held = !(S.ride > 0.5) && ahead > STOP - 1.2 && ahead < STOP && aside < 1.9;
    if (!wait && !held && !calm) c.d = (c.d + dt * c.v) % length(c.loop); c.m.position.set(p.x, 0.03, p.z); c.m.rotation.y = p.ry;
  });
  S.walkers.forEach(w => {
    const p = along(w.loop, w.d, 0), near = Math.hypot(p.x - chef.position.x, p.z - chef.position.z) < 4.2 && !before(p, 1.5); w.m.position.x = p.x; w.m.position.z = p.z;
    if (near && !S.walking) { idle(w.m, t); waveHand(w.m, t); w.m.rotation.y = Math.atan2(chef.position.x - p.x, chef.position.z - p.z); } else { w.m.rotation.y = p.ry + Math.PI / 2; if (calm) idle(w.m, 0); else { w.d = (w.d + dt * w.v) % length(w.loop); walk(w.m, t * 0.55 * w.v + w.v); } }
  });
  evening(dt, calm);
  if (!calm) {
    birds(t); const reachOf = S.dist * 0.9; S.movers.forEach(m => { if (Math.hypot(m.x - S.eye.x, m.z - S.eye.z) < reachOf) m.move(t); });
    S.smoke.forEach(b => { const f = (b.userData.f + t * 0.22) % 1, o = b.userData.from; b.position.set(o[0] + f * 0.8, o[1] + f * 2.2, o[2]); b.scale.setScalar(0.6 + f * 1.3); b.material.opacity = 0.75 * (1 - f); });
  } else if (!S.moved) { S.moved = true; S.movers.forEach(m => m.move(1)); }
  const next = nextId(), N = next && S.lots[next]; S.next = next;
  S.pin.visible = !!N && S.mode !== 'tudo'; if (N) { S.pin.position.set(N.door.x, 2.9 + (calm ? 0 : Math.abs(Math.sin(t * 3)) * 0.5), N.door.z - 1.2); S.pin.rotation.y = t * 1.5; }
  if (S.az !== S.azGoal) { const d = S.azGoal - S.az; S.az = Math.abs(d) < 0.004 ? S.azGoal : S.az + d * Math.min(1, dt * 6); }
  follow(calm); if (!calm) { const k = Math.min(1, dt * 3.6); S.dist += (S.distGoal - S.dist) * k; S.lift = Math.abs(S.liftGoal - S.lift) < 0.002 ? S.liftGoal : S.lift + (S.liftGoal - S.lift) * k; S.eye.lerp(S.eyeGoal, S.touching ? 1 : k * 1.2); } aim();
}

// the light goes from morning to the end of the afternoon as the basket fills (op.tarde, 0 to 1)
const NOON = ['#bfe9fb', '#fff0d0', '#eaf6ff'].map(c => new THREE.Color(c)), LATE = ['#ffcfa0', '#ffb36b', '#ffd9c4'].map(c => new THREE.Color(c));
function evening(dt, now) {
  const goal = S.op.tarde || 0; if (S.lit === goal) return; S.late = now || Math.abs(goal - S.late) < 0.004 ? goal : S.late + (goal - S.late) * Math.min(1, dt * 1.2); if (S.late === goal) S.lit = goal; const k = S.late;
  S.scene.background.lerpColors(NOON[0], LATE[0], k); S.scene.fog.color.copy(S.scene.background); S.sun.color.lerpColors(NOON[1], LATE[1], k); S.sun.intensity = 2.5 - 0.5 * k; S.sky.color.lerpColors(NOON[2], LATE[2], k); S.sky.intensity = 1.75 - 0.35 * k; S.bulbs.visible = k > 0.6;
}
function birds(t) {
  const a = S.flock.geometry.attributes.position, r = S.W * 0.5 + 3; let n = 0;
  for (let i = 0; i < 5; i++) {
    const w = t * 0.22 - i * 0.075, x = Math.cos(w) * r + (i % 2) * 0.9, z = Math.sin(w) * S.D * 0.42 + (i % 3) * 0.8, y = 6.6 + Math.sin(t * 0.7 + i) * 0.4, fx = -Math.sin(w), fz = Math.cos(w), up = Math.sin(t * 9 + i * 1.7) * 0.55;
    for (const s of [-1, 1]) { a.setXYZ(n++, x + fx * 0.3, y, z + fz * 0.3); a.setXYZ(n++, x - fx * 0.16, y, z - fz * 0.16); a.setXYZ(n++, x - fz * s * 0.62 - fx * 0.12, y + up * 0.6, z + fx * s * 0.62 - fz * 0.12); }
  }
  a.needsUpdate = true;
}

// the names over the buildings; when two would touch, the more important stays
const V = new THREE.Vector3();
function names() {
  const boxes = [], w = S.w, h = S.h, c = S.chef.position, B = S.body.head, head = [1e9, 1e9, -1e9, -1e9];
  for (const dx of [-B[2], B[2]]) for (const dz of [-B[2], B[2]]) for (const y of [B[0], B[1]]) { V.set(c.x + dx, y, c.z + dz).project(S.camera); const x = (V.x + 1) / 2 * w, py = (1 - V.y) / 2 * h; head[0] = Math.min(head[0], x - 4); head[1] = Math.min(head[1], py - 4); head[2] = Math.max(head[2], x + 4); head[3] = Math.max(head[3], py + 4); }
  Object.keys(S.labels).forEach(id => {
    const L = S.lots[id], b = S.labels[id]; if (!L) return; if (!b._w) { b._w = b.offsetWidth || 60; b._h = b.offsetHeight || 24; }
    V.set(L.x, 0.4, L.z + LOT / 2).project(S.camera); let x = (V.x + 1) / 2 * w, y = (1 - V.y) / 2 * h; const out = x < b._w / 2 || x > w - b._w / 2 || y < b._h + 4 || y > h - 4, first = id === S.next;
    const far = x < -b._w || x > w + b._w || y < 0 || y > h + b._h;
    if (first && out) { x = Math.max(b._w / 2 + 8, Math.min(w - b._w / 2 - 8, x)); y = Math.max(b._h + 26, Math.min(h - 10, y)); } b.classList.toggle('na-borda', first && far);
    // a name never stands over the head of the cook: it steps aside (or up) by the shortest way that keeps it on the screen
    if (x - b._w / 2 < head[2] && x + b._w / 2 > head[0] && y - b._h < head[3] && y > head[1]) {
      const ways = [[head[0] - b._w / 2 - x, 0], [head[2] + b._w / 2 - x, 0], [0, head[1] - y]].filter(m => x + m[0] >= b._w / 2 + 2 && x + m[0] <= w - b._w / 2 - 2 && y + m[1] >= b._h + 4).sort((m, n) => Math.abs(m[0]) + Math.abs(m[1]) - Math.abs(n[0]) - Math.abs(n[1]));
      if (ways[0]) { x += ways[0][0]; y += ways[0][1]; }
    }
    const s = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%, -100%)'; if (b._s !== s) b.style.transform = b._s = s;
    boxes.push({ b, first: first ? 3 : b.classList.contains('util') ? 2 : 1, r: [x - b._w / 2, y - b._h, x + b._w / 2, y], out: out && !first });
  });
  boxes.sort((a, c) => c.first - a.first); const put = [];
  boxes.forEach(k => { const hidden = k.out || put.some(p => k.r[0] < p[2] - 2 && k.r[2] > p[0] + 2 && k.r[1] < p[3] - 2 && k.r[3] > p[1] + 2); k.b.classList.toggle('escondido', hidden); if (!hidden) put.push(k.r); });
}
// where a point of the street is on the screen (tests tap there)
function naTela(x, z) { V.set(x, 0, z).project(S.camera); const b = S.host.getBoundingClientRect(); return { x: b.left + (V.x + 1) / 2 * b.width, y: b.top + (1 - V.y) / 2 * b.height }; }

// how the view is doing (tests): where the cook and the goal are, from 0 to 1, and how much of the picture is grass around the town
function measure() {
  const at01 = p => { V.set(p.x, 0, p.z).project(S.camera); return [(V.x + 1) / 2, (1 - V.y) / 2]; }, ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), q = new THREE.Vector3(), L = goalLot(); let out = 0;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { ray.setFromCamera(new THREE.Vector2((i + 0.5) / 6 - 1, (j + 0.5) / 6 - 1), S.camera); const hit = ray.ray.intersectPlane(floor, q); if (!hit || Math.abs(q.x) > S.W / 2 + 1 || Math.abs(q.z) > S.D / 2 + 1) out++; }
  return { chef: at01(S.chef.position), goal: L ? at01(L.door) : null, empty: out / 144 };
}

// how well the cook shows (tests): the part of him in sight (seen, of the stage), his box and the box of his head on the page,
// the box of the scene, and whether the picture cuts him
function sight() {
  const s = seen(S.chef), b = S.host.getBoundingClientRect(), k = new THREE.Box3().setFromObject(S.chef.userData.head), h = [1e9, 1e9, -1e9, -1e9];
  for (const x of [k.min.x, k.max.x]) for (const y of [k.min.y, k.max.y]) for (const z of [k.min.z, k.max.z]) { V.set(x, y, z).project(S.camera); const px = b.left + (V.x + 1) / 2 * b.width, py = b.top + (1 - V.y) / 2 * b.height; h[0] = Math.min(h[0], px); h[1] = Math.min(h[1], py); h[2] = Math.max(h[2], px); h[3] = Math.max(h[3], py); }
  return { part: s ? s.part : 0, cut: !s || s.cut, box: s && s.box ? [b.left + s.box[0], b.top + s.box[1], b.left + s.box[2], b.top + s.box[3]] : null, head: h, scene: [b.left, b.top, b.right, b.bottom] };
}

window.Cidade3D = {
  suportado: supported, montar, andar, aVista: () => S && sight(), porNaPorta: (id, now) => { place(id); if (S && now) follow(true); }, medir: measure, girar, zoom, vista, naTela, pausar: () => { if (S && isShown(S)) hide(S); }, continuar: wake,
  estado: () => S && { pos: S.pos, andando: !!S.walking, az: S.az, subida: S.liftGoal, zoom: S.wide ? whole().dist / S.distGoal : 1, vista: S.mode, pan: { x: S.eyeGoal.x, y: S.eyeGoal.z }, chef: { x: S.chef.position.x, z: S.chef.position.z }, carro: { x: S.own.position.x, z: S.own.position.z, dentro: S.ride > 0.5 }, carros: S.cars.map(c => [c.m.position.x, c.m.position.z]), gente: S.walkers.map(w => [w.m.position.x, w.m.position.z]), passaro: S.flock.geometry.attributes.position.getX(0), luz: S.late, postes: S.bulbs.visible, moedas: S.coins.filter(c => !c.got).map(c => ({ i: c.i, x: c.m.position.x, z: c.m.position.z })), desenhos: stats.calls }
};
window.addEventListener('stage3d-lost', () => { S = null; });
window.addEventListener('cozinha-look', () => { if (S) { if (isShown(S)) hide(S); dispose(S.scene); S = null; } });   // new clothes, car or house: built again next time
window.dispatchEvent(new Event('cidade3d-pronta'));
