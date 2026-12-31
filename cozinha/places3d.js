/* Mão na Massa — inside each place, in 3D (spec docs/specs/mao-na-massa-3d.md, rules R2, R8 and R10).
   The rules of each game stay in lugares.js, in plain buttons. This file is only how they look: it builds the scene, puts
   every button, transparent, over its 3D thing each frame ("hit"), and reads the state from the button (classes, hidden,
   disabled). So the game is the same with and without 3D, and keyboard and screen readers keep working.
   API: window.Places3D = { suportado(), abrir(area, id, op) → function that closes, estado() }.
   op = { calmo, falta(): ids still missing, dica: ms until the pointing hand (0 = never) }. */
import { THREE, supported, box, soft, cyl, ball, cone, leaf, torus, roof, glow, group, at, bake, picture, light, frame, show, hide, dispose, stats, shadowsChanged, seen } from './stage3d.js';
import { cook, hen, cow, fish, grandma, shopkeeper, walk, idle, reach, waveHand, cheer } from './characters3d.js';
import { crown, tree, pine, bush, flower, fence, rock, scatter, bench } from './nature3d.js';

const qa = (el, s) => Array.from(el.querySelectorAll(s)), q = (el, s) => el.querySelector(s);
const V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
let N = null;   // the place on screen

// a number that arrives bouncing
function spring(x) { return { x, v: 0, to(goal, dt, k) { const s = k || 190; for (let i = 0, h = Math.min(dt, 0.1) / 4; i < 4; i++) { this.v += ((goal - this.x) * s - this.v * 15) * h; this.x += this.v * h; } return this.x; } }; }
function link(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); V.copy(b).sub(a); m.scale.y = V.length() || 0.001; m.quaternion.setFromUnitVectors(UP, V.normalize()); }
function lawn(w, d, seed, free) { const g = group(box(w + 60, 0.1, d + 60, '#8ed46b', 0, -0.1, 0)); scatter(g, w + 14, d + 12, 90, seed, (x, z) => (Math.abs(x) > w / 2 || Math.abs(z) > d / 2) && (!free || free(x, z))); return g; }
function woods(g, w, d) {   // trees around, more behind
  const greens = ['#5cbf4a', '#4fae45', '#6cc653']; for (let i = 0; i < 16; i++) { const x = -w / 2 - 7 + i * (w + 14) / 15; g.add(at(i % 4 === 1 ? pine(3.4) : tree(greens[i % 3], 1.5, 1.3), x, 0, -d / 2 - 3.2 - (i % 3) * 1.6, i)); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(at(tree(greens[(i + 1) % 3], 1.3, 1.1), s * (w / 2 + 3 + (i % 2) * 1.4), 0, -d / 2 + i * 3.4, i));
}
function grid(n, cols, cw, cd) { const rows = Math.ceil(n / cols); return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols; return [(i % cols - (inRow - 1) / 2) * cw, (r - (rows - 1) / 2) * cd]; }); }
function corners(w, d, h) { const p = []; for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) for (const y of [0, h]) p.push(new THREE.Vector3(x, y, z)); return p; }

// ---------- fruit and vegetables that can be picked ----------
const FRUIT = {
  laranja: c => group(ball(0.3, c || '#ff9320', 0, 0, 0), leaf(0.09, '#4fae45', 0.05, 0.31, 0)), limao: c => { const b = ball(0.27, c || '#ffe03a', 0, 0, 0); b.scale.y = 1.2; return group(b, ball(0.07, c || '#ffe03a', 0, -0.33, 0), leaf(0.08, '#4fae45', 0.05, 0.34, 0)); },
  maca: c => group(ball(0.3, c || '#e8322e', 0, 0, 0), cyl(0.025, 0.025, 0.16, '#6b4a2a', 0, 0.26, 0, 6), leaf(0.09, '#4fae45', 0.1, 0.37, 0)),
  banana: c => { const g = new THREE.Group(); g.scale.setScalar(1.5); for (let i = 0; i < 5; i++) { const b = torus(0.36, 0.1, 1.7, c || '#ffd93a', 0, 0, 0); b.rotation.set(0, i * 0.5 - 1 + Math.PI / 2, 0); b.position.set((i - 2) * 0.13, 0.05, 0.1); g.add(b); } g.add(cyl(0.09, 0.07, 0.24, '#8a7a3a', 0, 0.28, 0, 8)); return g; },
  uva: c => { const g = new THREE.Group(); [4, 4, 3, 2, 1].forEach((n, r) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r; g.add(ball(0.13, c || (i % 2 ? '#7b3fb0' : '#9152c4'), n > 1 ? Math.cos(a) * 0.055 * n : 0, 0.2 - r * 0.17, n > 1 ? Math.sin(a) * 0.055 * n : 0)); } }); g.add(cyl(0.025, 0.025, 0.2, '#6b8a3a', 0, 0.28, 0, 6)); return g; },
  morango: c => { const b = cone(0.24, 0.42, c || '#f0353f', 0, -0.2, 0, 14); b.rotation.x = Math.PI; const g = group(b, ball(0.2, c || '#f0353f', 0, 0.16, 0)); for (let i = 0; i < 5; i++) { const l = cone(0.06, 0.2, '#4fae45', Math.cos(i * 1.26) * 0.11, 0.24, Math.sin(i * 1.26) * 0.11, 5); l.rotation.set(Math.sin(i * 1.26) * 1.2, 0, -Math.cos(i * 1.26) * 1.2); g.add(l); } return g; },
  jabuticaba: c => group(ball(0.21, c || '#3a1f4a', 0, 0, 0), ball(0.21, c || '#472659', 0.27, -0.1, 0.02), ball(0.19, c || '#3a1f4a', 0.1, -0.27, 0.05), glow(ball(0.04, c ? '#e8ffd0' : '#c9b0dc', -0.07, 0.1, 0.17)))
};
// where each plant gives fruit, in the order of the buttons, and its body
const PLANT = {
  arvore: { spots: [[-0.95, 3.4, 1.05], [0.95, 3.5, 1], [-0.62, 2.45, 1.35], [0.72, 2.4, 1.3]], make(g) { g.add(cyl(0.24, 0.42, 2.2, '#8f6238', 0, 0, 0, 12)); const a = cyl(0.12, 0.17, 1.1, '#8f6238', -0.4, 1.5, 0, 8); a.rotation.z = 0.7; g.add(a); const c = crown('#58ba48', 1.62, [[0, 0, 0, 1], [-0.7, -0.3, 0.1, 0.68], [0.7, -0.28, 0.12, 0.68], [0.02, -0.3, 0.42, 0.62], [0, -0.2, -0.6, 0.7], [0.3, 0.5, 0, 0.6]]); c.position.y = 3.15; return c; } },
  bananeira: { spots: [[-0.62, 2.3, 0.95], [0.66, 1.75, 0.95]], make(g) { for (let i = 0; i < 5; i++) g.add(cyl(0.24 - i * 0.015, 0.29 - i * 0.015, 0.68, i % 2 ? '#a9b85a' : '#94a84c', 0, i * 0.62, 0, 12)); const top = new THREE.Group(); top.position.y = 3.1; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, l = new THREE.Group(); for (let k = 0; k < 4; k++) { const p = soft(0.62 - k * 0.09, 0.05, 0.72, k % 2 ? '#5cb84a' : '#6cc857', 0, 0, 0, 0.02); p.position.set(0, [0.22, 0.42, 0.36, 0.05][k], 0.4 + k * 0.6); p.rotation.x = [-0.5, -0.1, 0.35, 0.75][k]; l.add(p); } l.rotation.y = a + 0.4; top.add(l); } g.add(cyl(0.05, 0.05, 1, '#94a84c', 0, 2.3, 0.45, 7)); const h = ball(0.17, '#8e2c5b', 0, 1.5, 0.55); h.scale.y = 1.5; g.add(h); return top; } },
  rasteira: { spots: [[-1.72, 0.62, 1.05], [-0.57, 0.66, 1.15], [0.57, 0.66, 1.15], [1.72, 0.62, 1.05]], make(g) { g.add(soft(4.5, 0.42, 1.9, '#8b5a33', 0, 0, 0.35, 0.2)); for (const [x, z, r] of [[-1.68, 0.05, 0.5], [-0.57, 0.1, 0.56], [0.57, 0.1, 0.56], [1.68, 0.05, 0.5]]) { g.add(leaf(r, '#4fae45', x, 0.62, z), leaf(r * 0.7, '#6cc653', x + 0.1, 0.9, z - 0.05), at(flower('#ffffff', 0.5), x - 0.25, 0.6, z + 0.2)); } return null; } },
  parreira: { spots: [[-1.05, 1.95, 0.75], [0, 2.02, 0.8], [1.05, 1.92, 0.75]], make(g) { for (const [x, z] of [[-1.7, -0.6], [1.7, -0.6], [-1.7, 0.7], [1.7, 0.7]]) g.add(soft(0.2, 2.7, 0.2, '#c98a4b', x, 0, z, 0.05)); for (let i = 0; i < 6; i++) g.add(box(3.9, 0.1, 0.12, '#dba868', 0, 2.68, -0.75 + i * 0.32)); const v = new THREE.Group(); v.position.y = 2.75; for (let i = 0; i < 15; i++) v.add(leaf(0.36 + (i % 3) * 0.07, i % 2 ? '#5cb84a' : '#76c95d', -1.7 + (i % 5) * 0.85, 0.05 + (i % 2) * 0.14, -0.6 + Math.floor(i / 5) * 0.6)); for (const x of [-1.7, 1.7]) for (let k = 0; k < 5; k++) g.add(leaf(0.22, '#5cb84a', x + (k % 2) * 0.12, 0.4 + k * 0.5, 0.82)); return v; } },
  tronco: { spots: [[0.12, 0.75, 0.42], [-0.22, 1.35, 0.42], [0.2, 1.95, 0.38], [-0.85, 2.35, 0.5], [0.9, 2.4, 0.5]], make(g) { g.add(cyl(0.3, 0.44, 2.5, '#b08a68', 0, 0, 0, 12)); for (const s of [-1, 1]) { const b = cyl(0.17, 0.24, 1.5, '#b08a68', s * 0.6, 1.75, 0, 9); b.rotation.z = -s * 0.85; g.add(b); } const c = crown('#3f9a4a', 1.5); c.position.y = 3.8; return c; } }
};
const VEG = {
  cenoura() { const r = cone(0.26, 1, '#ff8a1f', 0, 0, 0, 16), g = new THREE.Group(); r.rotation.x = Math.PI; r.position.y = -0.36; g.add(r, ball(0.255, '#ff8a1f', 0, 0.12, 0)); for (let i = 0; i < 7; i++) { const l = cone(0.1, 0.9, i % 2 ? '#4fae45' : '#6cc653', 0, 0, 0, 6); l.position.set(Math.cos(i * 0.9) * 0.16, 0.7, Math.sin(i * 0.9) * 0.16); l.rotation.set(Math.sin(i * 0.9) * 0.45, 0, -Math.cos(i * 0.9) * 0.45); g.add(l); } return g; },
  batata() { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, -0.3, 0.05, 0.3], [-0.34, -0.42, 0.1, 0.24], [0.34, -0.4, 0.05, 0.26]]) { const b = ball(r, '#d9ab6a', x, y, z); b.scale.set(1.2, 0.9, 1); g.add(b); } g.add(cyl(0.05, 0.06, 0.6, '#5a9a3e', 0, -0.1, 0, 7), leaf(0.36, '#4fae45', 0, 0.6, 0), leaf(0.27, '#6cc653', 0.32, 0.42, 0.1), leaf(0.27, '#6cc653', -0.3, 0.42, 0.08), at(flower('#ffffff', 0.2), 0.1, 0.72, 0.2)); return g; },
  tomate() { const g = group(cyl(0.05, 0.05, 1.9, '#c98a4b', -0.1, 0, -0.12, 7), leaf(0.42, '#4fae45', 0, 0.62, 0), leaf(0.38, '#58b84a', 0.08, 1.12, 0), leaf(0.28, '#6cc653', -0.05, 1.5, 0)); for (const [x, y, z] of [[-0.24, 0.6, 0.36], [0.26, 0.8, 0.34], [-0.12, 1.12, 0.36], [0.24, 1.32, 0.28]]) g.add(ball(0.19, '#ee3a2c', x, y, z), leaf(0.06, '#3f8f2e', x, y + 0.19, z)); return g; },
  alface() { const g = group(leaf(0.34, '#d2f2a0', 0, 0.36, 0)); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + r * 0.45, l = ball(0.3, r ? '#7fd055' : '#a5e06f', Math.cos(a) * (0.3 + r * 0.2), 0.32 - r * 0.1, Math.sin(a) * (0.3 + r * 0.2)); l.scale.set(1, 0.9, 0.34); l.rotation.set(0, Math.PI / 2 - a, 0); l.rotateX(0.35 + r * 0.35); g.add(l); } return g; },
  cheiro() { const g = new THREE.Group(); for (let i = 0; i < 11; i++) { const a = i * 2.4, k = 0.06 + (i % 4) * 0.06, s = cyl(0.022, 0.03, 0.8 + (i % 3) * 0.12, '#5fb548', Math.cos(a) * k, 0, Math.sin(a) * k, 5); s.rotation.set(Math.sin(a) * k * 1.4, 0, -Math.cos(a) * k * 1.4); g.add(s); if (i % 2) g.add(leaf(0.16, i % 3 ? '#4fae45' : '#76c95d', Math.cos(a) * k * 3, 0.84 + (i % 3) * 0.1, Math.sin(a) * k * 3)); } return g; }
};

// ---------- the scenes: each gives { still, keep, hits, move, points, chef: [x, z] } ----------
const BUILD = {
  horta(c) {
    const els = qa(c.area, '.planta'), spots = grid(els.length, c.tall ? 2 : 3, 3.1, 2.75), w = c.tall ? 6.4 : 9.4, d = c.tall ? 8.4 : 5.7, still = lawn(w, d, 11), keep = [], hits = [], moves = [];
    still.add(box(w, 0.05, d, '#b98a5c', 0, -0.03, 0)); woods(still, w, d); still.add(fence(-w / 2 - 0.3, -d / 2 - 0.3, w / 2 + 0.3, -d / 2 - 0.3), fence(-w / 2 - 0.3, -d / 2 - 0.3, -w / 2 - 0.3, d / 2 + 0.3), fence(w / 2 + 0.3, -d / 2 - 0.3, w / 2 + 0.3, d / 2 + 0.3));
    still.add(at(group(cyl(0.07, 0.07, 2, '#a8692f', 0, 0, 0, 7), soft(1.5, 0.12, 0.12, '#a8692f', 0, 1.25, 0, 0.04), soft(0.7, 0.7, 0.3, '#3aa0e8', 0, 0.85, 0, 0.12), ball(0.3, '#f6dba0', 0, 1.9, 0), cone(0.5, 0.5, '#d9a441', 0, 2.05, 0, 12)), w / 2 + 1.4, 0, -d / 2 - 0.4, -0.3));
    els.forEach((el, i) => {
      const [x, z] = spots[i], bed = ball(1.12, '#7d4e2b', x, 0.02, z); bed.scale.set(1.05, 0.36, 0.86); still.add(bed); for (let k = 0; k < 7; k++) still.add(ball(0.12, '#6b4124', x + Math.cos(k * 0.9) * 0.98, 0.14, z + Math.sin(k * 0.9) * 0.8));
      const type = el.dataset.ing, v = bake((VEG[type] || VEG.alface)()), root = el.classList.contains('f-raiz'), g = group(v), s = spring(1), up = spring(0); g.position.set(x, 0.38, z); g.scale.setScalar(1.2); keep.push(g); still.add(g);
      el.addEventListener('pointerup', () => { g.userData.shake = 1; });
      hits.push({ el, on: [x, 0.95, z], w: c.tall ? 2.1 : 1.7, h: 1.9, stand: [x + (x > 0 ? -1.25 : 1.25), z + 0.55], ready: () => !el.disabled });
      moves.push((t, dt) => { const gone = el.classList.contains('saiu'), pulls = +el.style.getPropertyValue('--sobe') || 0; g.userData.shake = Math.max(0, (g.userData.shake || 0) - dt * 3); if (gone) { g.userData.fly = (g.userData.fly || 0) + dt * 4.5; } else g.userData.fly = 0; const f = Math.min(1, g.userData.fly); v.scale.setScalar(Math.max(0.001, gone ? 1 - f : s.to(1, dt))); if (gone) { s.x = 0.05; s.v = 0; } v.position.y = up.to(root ? pulls * 0.16 : 0, dt) + f * 1.1; v.rotation.z = Math.sin(t * 34) * 0.16 * g.userData.shake + (c.calm ? 0 : Math.sin(t * 1.4 + i) * 0.03); });
    });
    return { still, keep, hits, move: (t, dt) => moves.forEach(m => m(t, dt)), points: corners(w, d, 1.2), tilt: c.tall ? 0.95 : 0.8, chef: [c.tall ? 0 : 1.45, d / 2 - (c.tall ? 0.2 : 0.9)], size: c.tall ? 0 : 1.09 };
  },
  pomar(c) {
    const trees = qa(c.area, '.pe'), n = trees.length, cols = c.tall ? (n > 2 ? 2 : 1) : Math.min(n, 5), cw = 4.6, cd = 6.6, spots = grid(n, cols, cw, cd), rows = Math.ceil(n / cols), w = cols * cw + 0.4, d = rows * cd - 0.6, still = lawn(w, d, 5), keep = [], hits = [], moves = [];
    woods(still, w + 2, d + 2); still.add(fence(-w / 2 - 1, -d / 2 - 1.4, w / 2 + 1, -d / 2 - 1.4));
    if (cols === 1 && n > 1) spots.forEach((s, i) => { s[0] = i % 2 ? 1.35 : -1.35; });
    const place = trees.map((pe, i) => i).sort((a, b) => (trees[a].dataset.planta === 'morangueiro') - (trees[b].dataset.planta === 'morangueiro'));
    trees.forEach((pe, i) => {
      const [x, z] = spots[place.indexOf(i)], kind = { morangueiro: 'rasteira', bananeira: 'bananeira', parreira: 'parreira', jaboticabeira: 'tronco' }[pe.dataset.planta] || 'arvore', P = PLANT[kind], g = new THREE.Group(), top = P.make(g); g.position.set(x, 0, z); still.add(g);
      const patch = cyl(1.7, 1.8, 0.05, '#7cc85a', x, 0, z, 24); still.add(patch); if (top) { bake(top, { cast: kind !== 'bananeira' }); g.add(top); keep.push(top); }
      qa(pe, '.fruta').forEach((el, k) => {
        const spot = P.spots[k % P.spots.length], type = el.dataset.ing, make = FRUIT[type] || FRUIT.maca, hang = new THREE.Group(), ripe = bake(make()), green = bake(make(type === 'jabuticaba' ? '#9fc46a' : '#8fc94f')), s = spring(1), fall = { k: 0 }; hang.add(ripe, green); hang.position.set(x + spot[0], spot[1], z + spot[2]); still.add(hang); keep.push(hang);
        el.addEventListener('click', () => { hang.userData.shake = 1; });
        hits.push({ el, on: [x + spot[0], spot[1], z + spot[2]], w: 0.95, h: 0.95, stand: [x + (spot[0] > 0 ? 1.5 : -1.5), z + 1.5], ready: () => el.classList.contains('madura') && !el.disabled });
        moves.push((t, dt) => { const isRipe = el.classList.contains('madura'), falling = el.classList.contains('colhe'), gone = el.classList.contains('caiu'); hang.userData.shake = Math.max(0, (hang.userData.shake || 0) - dt * 2.5); ripe.visible = isRipe; green.visible = !isRipe; if (isRipe !== hang.userData.ripe) { if (hang.userData.ripe === false) { s.x = 0.6; s.v = 6; } hang.userData.ripe = isRipe; } fall.k = falling ? fall.k + dt : 0; hang.scale.setScalar(Math.max(0.001, gone ? 0 : (isRipe ? 1.12 : 0.82) * (falling ? 1 - Math.min(1, fall.k * 3) : s.to(1, dt)))); if (gone) { s.x = 0.1; s.v = 0; } hang.position.y = spot[1] - fall.k * fall.k * 5; hang.rotation.z = Math.sin(t * 26) * 0.35 * hang.userData.shake + (c.calm ? 0 : Math.sin(t * 1.6 + k + i) * 0.06); });
      });
      const name = q(pe, '.pe-nome'); if (name) hits.push({ el: name, on: [x, 0, z + 1.9], label: true });
      if (top) moves.push(t => { if (!c.calm) top.rotation.z = Math.sin(t * 1.1 + i) * 0.018; });
    });
    return { still, keep, hits, move: (t, dt) => moves.forEach(m => m(t, dt)), points: corners(cols === 1 && n > 1 ? 6.6 : w, d + 1.2, 4.4), tilt: rows > 1 ? 0.8 : 0.4, chef: [c.tall ? (cols === 1 && n > 1 ? -1.9 : w / 2 - 0.7) : -w / 2 + 0.45, d / 2 + 0.15], size: 1.09 };
  },
  galinheiro(c) {
    const nests = qa(c.area, '.ninho'), spots = c.tall ? [[-1.75, -1.5], [1.75, -1.5], [0, 1.6]] : [[-3.5, 0], [0, 0.4], [3.5, 0]], w = c.tall ? 7 : 11, d = c.tall ? 7 : 4.6, still = lawn(w, d, 21), keep = [], hits = [], moves = [];
    woods(still, w + 2, d + 2); still.add(box(w, 0.04, d, '#d9bd86', 0, -0.03, 0), fence(-w / 2, -d / 2 - 1.2, w / 2, -d / 2 - 1.2));
    still.add(at(group(soft(4.6, 2, 1.6, '#e8604a', 0, 0.3, 0, 0.14), at(roof(5.4, 1.3, 2.4, '#7d5a48', 0, 0, 0), 0, 2.2, 0), soft(0.9, 1, 0.1, '#5b3415', 0, 0.32, 0.8, 0.2), soft(0.7, 0.6, 0.1, '#ffffff', -1.4, 1.05, 0.78, 0.05), soft(0.7, 0.6, 0.1, '#ffffff', 1.4, 1.05, 0.78, 0.05)), 0, 0, -d / 2 - 0.5));
    nests.forEach((el, i) => {
      const [x, z] = spots[i], bird = q(el, '.galinha'), egg = q(el, '.ovo'), h = hen(['#fffaf0', '#dd9453', '#f4ead8'][i]), e = bake(group((() => { const b = ball(0.25, '#fff1dc', 0, 0, 0); b.scale.y = 1.28; return b; })())); let up = 0; const s = spring(0);
      still.add(cyl(1.02, 0.86, 0.34, '#c98a4b', x, 0, z, 18), torus(0.8, 0.2, 6.283, '#ecc65f', x, 0.42, z).rotateX(Math.PI / 2), cyl(0.8, 0.8, 0.1, '#d9ae48', x, 0.3, z, 16)); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28, st = cone(0.04, 0.5, '#f5d67c', x + Math.cos(a) * 0.86, 0.38, z + Math.sin(a) * 0.86, 4); st.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); still.add(st); }
      h.position.set(x, 0.2, z); h.scale.setScalar(1.75); e.position.set(x, 0.62, z + 0.36); keep.push(h, e); still.add(h, e);
      bird.addEventListener('click', () => { up = 1.5; });
      hits.push({ el: bird, on: [x, 1.05, z], w: 2, h: 2.1, stand: [x + (x > 0 ? -1.5 : 1.5), z + 0.9], ready: () => egg.hidden && up <= 0 });
      hits.push({ el: egg, on: [x, 0.62, z + 0.45], w: 1, h: 0.95, front: true, stand: [x + (x > 0 ? -1.5 : 1.5), z + 0.9], ready: () => !egg.hidden, shown: () => !egg.hidden });
      moves.push((t, dt) => { up = Math.max(0, up - dt); const high = !egg.hidden || up > 0, k = s.to(high ? 1 : 0, dt, 120); h.position.set(x, 0.2 + k * 0.55, z - k * 0.72); h.userData.head.rotation.x = c.calm ? 0 : Math.max(0, Math.sin(t * 2.4 + i * 2)) * 0.35; h.rotation.y = Math.sin(t * 0.8 + i) * 0.12; h.rotation.z = up > 1 ? Math.sin(t * 30) * 0.08 : 0; e.visible = !egg.hidden; e.scale.setScalar(1 + (c.calm ? 0 : Math.sin(t * 5) * 0.05)); });
    });
    const chicks = [0, 1, 2].map(i => { const k = hen('#ffe066'); k.scale.setScalar(0.62); still.add(k); keep.push(k); return k; });
    moves.push(t => chicks.forEach((k, i) => { const a = (c.calm ? 1 : t * 0.35) + i * 2.1; k.position.set(Math.sin(a) * w * 0.42, 0, d * 0.42 + Math.cos(a * 1.3) * 0.5); k.rotation.y = Math.cos(a) > 0 ? 1.4 : -1.4; }));
    return { still, keep, hits, move: (t, dt) => moves.forEach(m => m(t, dt)), points: corners(w, d + 1, 2.2), tilt: 0.62, chef: [c.tall ? 2.4 : -4.95, d / 2 - 0.3] };
  },
  // the modelled cook sits lower (longer legs), so he is a little bigger here and his stool taller: seated, he is as tall
  // on the screen as before; his round shadow, which would be under the stool, is not drawn
  vaca(c) {
    const bt = q(c.area, '.bt-segurar'), pasture = q(c.area, '.pasto'), level = q(c.area, '.leite-nivel'), still = lawn(7, 5, 31), m = cow(), kid = c.chef, tall = !!kid.userData.model, keep = [m]; woods(still, 9, 7);
    still.add(at(group(soft(5.4, 3, 2.4, '#d8483f', 0, 0, 0, 0.12), at(roof(6.4, 2, 3.2, '#6a4a40', 0, 0, 0), 0, 3, 0), soft(2.2, 2.3, 0.1, '#ffffff', 0, 0, 1.2, 0.04), soft(1.95, 2.15, 0.12, '#b5352e', 0, 0, 1.22, 0.04)), -2.4, 0, -4.4), fence(-7, -2.8, 7, -2.8)); for (const [x, z] of [[3.6, -1.7], [4.2, -0.6]]) { const h = cyl(0.6, 0.6, 1, '#f0c95a', 0, 0, 0, 18); h.rotation.z = Math.PI / 2; h.position.set(x, 0.6, z); still.add(h); }
    m.scale.setScalar(1.6); m.position.set(0.1, 0, -0.35); m.rotation.y = Math.PI / 2 - 0.35; still.add(m);   // side view, looking right, milk side near us
    const bx = -0.62, bz = 0.42, milk = cyl(0.36, 0.36, 0.05, '#ffffff', bx, 0.1, bz, 18), jet = cyl(0.03, 0.045, 0.72, '#ffffff', bx, 0.32, bz, 8); keep.push(milk, jet);
    still.add(torus(0.45, 0.035, 6.283, '#dfe8f0', bx, 0.52, bz).rotateX(Math.PI / 2), milk, jet, cyl(0.38, 0.3, tall ? 0.62 : 0.42, '#c98a4b', -1.75, 0, 0.95, 14));
    const pail = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.52, 20, 1, true), new THREE.MeshLambertMaterial({ color: '#a9bccd', side: THREE.DoubleSide })); pail.position.set(bx, 0.26, bz); pail.castShadow = true; still.add(pail);
    c.fixed = [-1.75, 0.95, Math.PI / 2 - 0.1]; let nod = 0; q(c.area, '.mimosa').addEventListener('click', () => { nod = 1; });
    return { still, keep, points: [new THREE.Vector3(-3, 0, 1.6), new THREE.Vector3(3.1, 0, 1.6), new THREE.Vector3(-3, 3.6, 0), new THREE.Vector3(3.1, 3.6, 0)], tilt: 0.3, chef: [-1.75, 0.95], size: tall ? 1.3 : 0,
      hits: [{ el: q(c.area, '.mimosa'), on: [0.6, 1.9, 0], w: 3.8, h: 2.6, stay: true }, { el: q(c.area, '.jarra'), on: [bx, 0.4, bz], w: 0.9, h: 0.7, ghost: true }, { el: bt, plain: true, ready: () => !pasture.classList.contains('ordenhando') }],
      move(t, dt) { const on = pasture.classList.contains('ordenhando'), p = (parseFloat(level.style.height) || 0) / 100; milk.position.y = 0.06 + p * 0.4; milk.scale.setScalar(0.8 + p * 0.2); milk.visible = p > 0.02; jet.visible = on && (c.calm || Math.sin(t * 22) > -0.55); jet.scale.y = 1 - p * 0.3; nod = Math.max(0, nod - dt); m.userData.head.rotation.z = Math.sin(t * 9) * 0.16 * nod; m.userData.head.rotation.x = c.calm ? 0 : Math.sin(t * 0.9) * 0.1; m.rotation.y = Math.PI / 2 - 0.35; const u = kid.userData; kid.position.y = 0.06 - (u.drop || 0) * kid.scale.y; u.shadow.visible = !u.drop; u.legs.forEach(l => { l.rotation.x = -1.45; }); u.arms.forEach((a, i) => { a.rotation.x = -1.15 + (on ? Math.sin(t * 16 + i * Math.PI) * 0.3 : 0); }); u.head.rotation.z = Math.sin(t * 1.5) * 0.05; } };
  },
  rio(c) {
    const pond = q(c.area, '.agua'), still = new THREE.Group(), keep = [], fishes = [], colors = ['#ff9f43', '#f2645a', '#4fb8a8', '#ffc93c'], P = (x, y, z) => c.onPlane(x, y, z || 0);
    const world = new THREE.Group(), sky = box(60, 30, 0.1, '#bfe9fb', 0, -4, -16); still.add(sky);
    for (let i = 0; i < 11; i++) world.add(at(i % 3 === 1 ? pine(4) : tree(['#5cbf4a', '#4fae45', '#6cc653'][i % 3], 1.6, 1.4), -13 + i * 2.6, 0.3, -7.6 - (i % 2) * 1.4, i)); world.add(box(60, 3, 6, '#8ed46b', 0, -2.7, -8.6)); for (let i = 0; i < 9; i++) world.add(at(i % 2 ? rock(0.5) : bush(0.5), -9 + i * 2.2, 0.2, -5.7));
    const bed = soft(60, 1, 9, '#e8cf94', 0, 0, -1.5, 0.3), back = box(60, 1, 0.2, '#49b4e0', 0, 0, -5.6), low = new THREE.Group(); low.add(bed); for (let i = 0; i < 13; i++) { const x = -8 + i * 1.35; low.add(at(rock(0.24 + (i * 7 % 5) * 0.09), x, 0.95, -1.4 - (i % 3) * 1.1)); for (let k = 0; k < 3; k++) low.add(at(cone(0.1, 0.9 + ((i + k) % 3) * 0.45, k % 2 ? '#3fa35a' : '#57bb6a', 0, 0, 0, 6), x + 0.5 + k * 0.17, 0.9, -1.2 - (i % 4) * 0.8)); } still.add(back); keep.push(back);
    bake(low); bake(world); still.add(low, world); keep.push(low, world);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(60, 1), new THREE.MeshBasicMaterial({ color: '#4fc3f0', transparent: true, opacity: 0.16, depthWrite: false })), top = new THREE.Mesh(new THREE.PlaneGeometry(40, 7.4, 50, 8), new THREE.MeshLambertMaterial({ color: '#7fd8f5', transparent: true, opacity: 0.82 })); top.rotation.x = -Math.PI / 2; still.add(front, top); front.renderOrder = 3;
    const dock = bake(group(soft(3.8, 0.2, 2.2, '#c98a4b', 0, -0.2, 0, 0.05), cyl(0.14, 0.14, 7, '#8a5a2b', 1.2, -7.1, 0.7, 9), cyl(0.14, 0.14, 7, '#8a5a2b', 1.2, -7.1, -0.7, 9), box(0.05, 0.02, 2.2, '#a06c34', 0.6, 0, 0), box(0.05, 0.02, 2.2, '#a06c34', -0.2, 0, 0))), stand = bake(group(soft(2.4, 0.2, 2, '#c98a4b', 0.4, -0.2, 0, 0.05), cyl(0.14, 0.14, 7, '#8a5a2b', -0.4, -7.1, 0.5, 9))); still.add(dock, stand); keep.push(dock, stand);
    const pail = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.8, 22, 1, true), new THREE.MeshLambertMaterial({ color: '#ff7a5a', side: THREE.DoubleSide })), rim = torus(0.62, 0.05, 6.283, '#ffd6c8', 0, 0, 0); rim.rotation.x = Math.PI / 2; still.add(pail, rim); keep.push(rim);
    const rod = Array.from({ length: 7 }, (_, i) => { const m = cyl(0.045 - i * 0.004, 0.05 - i * 0.004, 1, i ? '#b5733a' : '#4a3a2e', 0, 0, 0, 7); m.userData.color = null; m.castShadow = false; still.add(m); return m; }), line = cyl(0.014, 0.014, 1, '#ffffff', 0, 0, 0, 5); line.userData.color = null; line.castShadow = false; line.material = new THREE.MeshBasicMaterial({ color: '#ffffff' }); still.add(line);
    const float = bake(group(ball(0.16, '#ffffff', 0, 0, 0), (() => { const b = ball(0.165, '#e8332a', 0, 0.02, 0); b.scale.y = 0.8; b.position.y = 0.05; return b; })())), hook = group(torus(0.13, 0.03, 3.9, '#d5dce6', 0, 0, 0)); hook.children[0].rotation.z = 2.6; hook.children[0].userData.color = null; still.add(float, hook); keep.push(float);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })); still.add(ring); ring.renderOrder = 4;
    const caught = fish('#ff9f43'); caught.scale.setScalar(1.5); still.add(caught); keep.push(caught); let D = null, lay = null;
    c.area.aoQuadro = d => { D = d; };
    function layout() { const s = P(D.W / 2, D.sup).y, base = P(D.vara[0], D.vara[1]), b = P(D.balde[0], D.balde[1]), floor = P(D.W / 2, D.H).y; world.position.y = s; top.position.set(0, s, -1.9); front.scale.y = 12; front.position.set(0, s - 6, 1.7); low.position.y = floor - 0.35; back.scale.y = Math.max(1, s - floor + 1); back.position.y = (s + floor - 1) / 2; dock.position.set(base.x - 0.5, s + 0.36, 0); stand.position.set(b.x, b.y - 0.86, 0); pail.position.set(b.x, b.y - 0.42, 0); rim.position.set(b.x, b.y - 0.02, 0); c.fixed = [base.x + 0.12, -0.25, Math.PI / 2 - 0.5, s + 0.36]; lay = D.W + 'x' + D.H; }
    return { still, keep, plane: true, points: null, chef: [0, 0], hits: [{ el: pond, plain: true }, { el: q(c.area, '#btPuxar'), plain: true, ready: () => !!(D && D.perto) }],
      move(t, dt) {
        if (!D) return; if (lay !== D.W + 'x' + D.H || c.moved) { layout(); c.moved = false; }
        const [bx, by, cx, cy, tx, ty] = D.vara, at2 = f => P((1 - f) * (1 - f) * bx + 2 * f * (1 - f) * cx + f * f * tx, (1 - f) * (1 - f) * by + 2 * f * (1 - f) * cy + f * f * ty, 0.5 - f * 0.5); rod.forEach((m, i) => link(m, at2(i / 7), at2((i + 1) / 7)));
        const h = P(D.anzol[0], D.anzol[1]); link(line, P(tx, ty), h); hook.position.set(h.x, h.y - 0.13, h.z); const f = P(D.boia[0], D.boia[1]); float.position.copy(f);
        const u = P(D.anzol[0] + D.zona, D.anzol[1]).x - P(D.anzol[0], D.anzol[1]).x, mid = P(D.W / 2, D.H * 0.71); ring.position.set(mid.x, mid.y, 0.1); ring.scale.set(Math.min(u, 3.4), Math.max(0.9, Math.min(u, 1.5)), 1); ring.material.color.set(D.perto ? '#ffe14d' : '#ffffff'); ring.material.opacity = D.perto ? 1 : 0.55; if (D.perto && !c.calm) ring.scale.multiplyScalar(1 + Math.sin(t * 14) * 0.04);
        while (fishes.length < D.peixes.length) { const m = fish(colors[fishes.length % 4]); m.scale.setScalar(1.35); c.scene.add(m); fishes.push(m); }
        fishes.forEach((m, i) => { const p = D.peixes[i]; m.visible = !!p; if (!p) return; m.position.copy(P(p.x, p.y, 0)); const goal = p.dir > 0 ? 0 : Math.PI; m.rotation.y += (goal - m.rotation.y) * Math.min(1, dt * 9); m.userData.tail.rotation.y = Math.sin(t * 11 + i) * 0.5; });
        caught.visible = !!D.preso && D.preso.op > 0.05; if (D.preso) { caught.position.copy(P(D.preso.x, D.preso.y)); if (D.preso.sobe) { caught.rotation.set(0, 0, Math.PI / 2 + D.preso.mexe * 0.02); caught.position.y -= 0.55; } else caught.rotation.set(0, 0, 0); caught.userData.tail.rotation.y = Math.sin(t * 24) * 0.7; }
        if (!c.calm) { const p = top.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 1.1 + t * 1.7) * 0.05 + Math.cos(p.getY(k) * 1.7 + t * 1.3) * 0.04); p.needsUpdate = true; }
        const k = c.chef.userData; if (!c.tall) c.chef.scale.setScalar(0.85); k.arms.forEach(a => { a.rotation.x = -1.35 + (D.fase === 'pronto' ? Math.sin(t * 1.5) * 0.03 : -0.35); });
      } };
  },
  loja(c) {   // mercadinho, padaria e feira
    const id = c.id, sectors = qa(c.area, '.setor'), single = !sectors.length, shelf = q(c.area, '.prateleira'), lists = single ? [shelf] : sectors, still = new THREE.Group(), hits = [], keep = [], stops = [];
    const cw = 1.62, rh = 1.62, base = c.tall ? 1.15 : 0.42, side = c.tall ? 0 : 1.15, zc = c.tall ? 3.5 : 1.5, spotX = (s, k) => s.x + k * (c.tall ? Math.min(s.w / 2 - 0.6, 1.75) : s.w / 2 + side * (k < 0 ? 0.3 : 0.55)); let x0 = 0; const colors = { hortifruti: '#7ccf66', geladeira: '#8fd0f5', acougue: '#f08a80', padaria: '#f3b97e', mercearia: '#ffcf5a', feira: '#7ccf66' };
    lists.forEach(sec => {
      const els = qa(sec, '.produto'), n = els.length, cols = c.tall ? 3 : n > 10 ? 7 : n > 4 ? 5 : Math.max(3, n), rows = Math.max(c.tall ? 2 : 1, Math.ceil(n / cols)), w = cols * cw + 0.5, cx = x0 + w / 2, kind = sec.dataset.setor || id, color = colors[kind] || '#ffcf5a', crate = kind === 'hortifruti' || kind === 'feira';
      still.add(soft(w + 0.2, rows * rh + base + 0.6, 0.3, color, cx, 0.1, -0.62, 0.1)); if (c.tall) still.add(soft(w + 0.1, base - 0.1, 1.3, '#fff3dc', cx, 0, 0, 0.08), soft(w - 0.4, base - 0.45, 0.08, color, cx, 0.16, 0.66, 0.05)); for (const s of [-1, 1]) still.add(soft(0.18, rows * rh + base + 0.5, 0.7, '#ffffff', cx + s * (w / 2 + 0.02), 0.1, -0.35, 0.06));
      for (let r = 0; r < rows; r++) { const y = base + (rows - 1 - r) * rh; still.add(soft(w, 0.14, 1.15, '#fff3dc', cx, y, -0.05, 0.04)); if (crate) still.add(soft(w - 0.1, 0.3, 0.1, '#c98a4b', cx, y + 0.1, 0.5, 0.03)); if (kind === 'geladeira') still.add(glow(box(w - 0.3, 0.05, 0.05, '#e8fbff', cx, y + rh - 0.12, -0.42))); }
      const roofY = base + rows * rh; for (let i = 0; i < Math.round(w / 0.6); i++) { const k = w / Math.round(w / 0.6), b = soft(k, 0.1, 1.1, i % 2 ? '#ffffff' : { hortifruti: '#2bb673', geladeira: '#3aa0e8', acougue: '#e84a3c', padaria: '#b8642a', mercearia: '#ff8a3d', feira: '#e84a3c' }[kind] || '#ff8a3d', cx - w / 2 + (i + 0.5) * k, 0, 0, 0.03); b.position.set(cx - w / 2 + (i + 0.5) * k, roofY + 0.3, 0.18); b.rotation.x = 0.42; still.add(b); }
      els.forEach((el, i) => { const r = Math.floor(i / cols), k = i % cols, inRow = r === Math.ceil(n / cols) - 1 ? n - r * cols : cols, x = cx + (k - (inRow - 1) / 2) * cw, y = base + (rows - 1 - r) * rh, img = q(el, 'img'), s = spring(1); let node; if (img) { node = picture(img.currentSrc || img.src, 1.12); node.position.set(x, y + 0.78, 0.2); keep.push(node); still.add(node); } el.addEventListener('click', () => { s.v = 5; }); const need = el.classList.contains('precisa'); hits.push({ el, on: [x, y + 0.66, 0.4], w: cw * 0.95, h: rh * 0.94, stand: [x, c.tall ? 2.6 : 1.5], back: true, ready: () => c.op.falta().indexOf(el.dataset.ing) >= 0, tag: !img, stop: stops.length, move: (t, dt) => { if (node) node.scale.setScalar(1.12 * s.to(1, dt) * (need && !c.calm ? 1 + Math.sin(t * 4 + i) * 0.035 : 1)); } }); });
      stops.push({ x: cx, w: w + 0.3, h: roofY + 0.75, sec }); x0 += w + 0.9 + side * 2.2;
    });
    const total = x0; still.add(box(total + 40, 0.1, 30, id === 'feira' ? '#e6d2a4' : '#f1dfc2', total / 2, -0.1, 4)); if (id !== 'feira') { still.add(box(total + 40, 14, 0.2, id === 'mercado' ? '#d9f0ea' : '#fbe6cf', total / 2, 0, -1.4)); for (let i = -4; i < total / 1.5 + 5; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) still.add(box(1.5, 0.02, 1.5, id === 'mercado' ? '#dcc9a6' : '#e8c9a0', i * 1.5, -0.005, 1.3 + k * 1.5)); } else { still.add(box(80, 0.1, 40, '#8ed46b', total / 2, -0.16, -22)); for (let i = 0; i < 12; i++) still.add(at(tree(['#5cbf4a', '#6cc653'][i % 2], 2.6, 1.8), total / 2 - 14 + i * 2.6, 0, -5 - (i % 3))); }
    const boss = shopkeeper(id); boss.position.set(spotX(stops[0], 1), 0, zc);
    // upright, the keeper stands in front of the lowest shelf: a modelled one, taller, is here as tall as the one built in
    // code was, so that the name of a product is not over the face
    if (boss.userData.model && c.tall) { boss.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(boss); boss.scale.setScalar(Math.min(1, KEEPER[id] / (b.max.y - b.min.y))); } keep.push(boss); still.add(boss);
    let now = Math.max(0, stops.findIndex(s => s.sec.classList.contains('tem-falta'))), tabs = null; if (c.op.lojaEm && c.op.lojaEm.i != null && stops[c.op.lojaEm.i]) now = c.op.lojaEm.i;
    function goto(i) { i = Math.max(0, Math.min(stops.length - 1, i)); now = i; if (c.op.lojaEm) c.op.lojaEm.i = i; P.points = view(i); c.reframe(); c.home = [spotX(stops[i], -1), zc]; c.go(c.home[0], c.home[1]); if (tabs) qa(tabs, 'button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); }
    const view = i => { const s = stops[i]; const m = s.w / 2 + side * 1.4; return [new THREE.Vector3(s.x - m, 0, side ? zc : 0.6), new THREE.Vector3(s.x + m, 0, side ? zc : 0.6), new THREE.Vector3(s.x - s.w / 2, s.h, 0), new THREE.Vector3(s.x + s.w / 2, s.h, 0), new THREE.Vector3(s.x, -0.1, zc + 0.3)]; };
    if (!single) {
      tabs = document.createElement('div'); tabs.className = 'abas3d'; stops.forEach((s, i) => { const b = document.createElement('button'), title = q(s.sec, '.placa'); b.type = 'button'; b.textContent = title.textContent.trim().split(' ')[0]; b.setAttribute('aria-label', title.textContent.replace('⬇️', '').trim()); b.setAttribute('aria-pressed', String(i === now)); if (s.sec.classList.contains('tem-falta')) b.classList.add('falta'); b.addEventListener('click', () => goto(i)); tabs.appendChild(b); }); c.area.appendChild(tabs); c.extra.push(tabs);
      let sx = null; c.area.addEventListener('pointerdown', c.down = e => { sx = e.clientX; }); c.area.addEventListener('pointerup', c.up = e => { if (sx != null && Math.abs(e.clientX - sx) > 60) { goto(now + (e.clientX < sx ? 1 : -1)); c.swiped = performance.now(); } sx = null; });
      c.area.addEventListener('click', c.noTap = e => { if (c.swiped && performance.now() - c.swiped < 350) { e.stopPropagation(); e.preventDefault(); } }, true); c.area.addEventListener('focusin', c.seen = e => { const h = hits.find(k => k.el === e.target); if (h && h.stop !== now && !c.pressing) goto(h.stop); });
    }
    const P = { still, keep, hits, points: view(now), tilt: c.tall ? 0.3 : 0.14, chef: (c.home = [spotX(stops[now], -1), zc]), shop: true, face: boss, move(t, dt) { hits.forEach(h => h.move(t, dt)); const goal = spotX(stops[now], 1), d = goal - boss.position.x; if (Math.abs(d) > 0.06) { boss.position.x += Math.sign(d) * Math.min(Math.abs(d), dt * 7); boss.rotation.y = Math.sign(d) * 1.2; walk(boss, t); } else { boss.rotation.y = -0.25; idle(boss, t + 1); } } };
    return P;
  },
  // the modelled neighbour is taller than the one built in code: here she stands as tall as before, below her balloon
  vizinha(c) {
    const still = lawn(8, 4, 41), cida = grandma(), keep = [cida]; let hello = c.calm ? 0 : 2.4; woods(still, 12, 6);
    still.add(at(group(soft(7.4, 3.6, 2.4, '#ffb3cb', 0, 0, 0, 0.14), at(roof(8.6, 2.3, 3.6, '#c9527a', 0, 0, 0), 0, 3.6, 0), soft(1.5, 2.4, 0.12, '#ffffff', 1.7, 0.2, 1.2, 0.05), soft(1.24, 2.2, 0.12, '#8a5bb0', 1.7, 0.2, 1.26, 0.05), ball(0.08, '#ffd23f', 1.3, 1.25, 1.36), soft(1.9, 1.5, 0.12, '#ffffff', -1.7, 1.1, 1.2, 0.06), glow(box(1.6, 1.2, 0.06, '#a8def5', -1.7, 1.25, 1.26)), box(0.08, 1.2, 0.06, '#ffffff', -1.7, 1.25, 1.3), soft(2, 0.34, 0.4, '#c98a4b', -1.7, 0.72, 1.4, 0.06)), 0, 0, -2.6), soft(8.4, 0.2, 2.6, '#e8d3ae', 0, 0, -0.5, 0.06), at(bench(), -2.5, 0.2, -0.5, 0.2));
    ['#ff5e9c', '#ffd23f', '#8e6bff', '#ff7a4d', '#ffffff'].forEach((k, i) => still.add(at(flower(k, 0.3), -2.4 + i * 0.36, 1, -1.15))); for (const x of [-4.4, 4.4]) still.add(at(bush(0.7), x, 0, -1), at(flower('#ff7fa8', 0.6), x * 0.94, 0, 0.6), at(flower('#ffd23f', 0.5), x * 0.86, 0, 0.9));
    cida.position.set(0.55, 0.2, 0.1); cida.userData.baseY = 0.2; cida.scale.setScalar(cida.userData.model ? 1.32 : 1.55); cida.rotation.y = -0.12; still.add(cida); const talk = q(c.area, '.cida');
    return { still, keep, points: [new THREE.Vector3(-2.5, 0, 1.4), new THREE.Vector3(2.5, 0, 1.4), new THREE.Vector3(-2.5, 3.5, 0), new THREE.Vector3(2.5, 3.5, 0)], tilt: 0.16, aside: true, chef: [-1.35, 1.2], face: cida, hits: [{ el: q(c.area, '.na-mao'), on: [-0.25, 1.35, 0.9], label: true }].concat(qa(c.area, '.pedido').map(el => ({ el, plain: true, ready: () => !el.disabled && c.op.falta().indexOf(el.dataset.ing) >= 0 }))),
      move(t, dt) { const giving = q(c.area, '.na-mao').innerHTML !== ''; idle(cida, t); hello = Math.max(0, hello - dt); if (giving) { cida.userData.arms.forEach(a => { a.rotation.x = -1.3; }); } else if (hello) waveHand(cida, t); else cida.userData.arms[0].rotation.z = -0.28; if (talk.classList.contains('falando') && !c.calm) { cida.userData.head.rotation.x = Math.sin(t * 9) * 0.07; cida.userData.head.rotation.z = Math.sin(t * 4) * 0.07; } } };
  }
};
BUILD.mercado = BUILD.padaria = BUILD.feira = BUILD.loja;

// ---------- opening a place ----------
function abrir(area, id, op) {
  const host = document.createElement('div'); host.className = 'palco3d'; host.setAttribute('aria-hidden', 'true'); area.insertBefore(host, area.firstChild); area.classList.add('l3d');
  // buttons that are not a thing in the scene stay as buttons, together at the bottom
  const foot = document.createElement('div'); foot.className = 'fundo3d'; ['.favores-txt', '.bt-voz-vovo', '.pedidos', '#btObrigado', '#btOrdenhar', '#btPuxar', '.ajudar-zona'].forEach(s => { const e = q(area, s); if (e) foot.appendChild(e); }); area.appendChild(foot);
  const hand = document.createElement('div'); hand.className = 'dedo3d'; hand.textContent = '👆'; hand.hidden = true; hand.setAttribute('aria-hidden', 'true'); area.appendChild(hand);
  N = { area, host, foot, hand, id, op }; build();
  const down = e => {
    if (!N) return; N.quiet = 0; N.pressing = true; setTimeout(() => { if (N) N.pressing = false; }, 0);
    const h = N.hits.find(k => k.el === e.target || k.el.contains(e.target)); if (h && h.stand) N.go(h.stand[0], h.stand[1], h);
  };
  area.addEventListener('pointerdown', down, true);
  return function fechar() { area.removeEventListener('pointerdown', down, true); if (N) { unlisten(); hide(N.view); dispose(N.scene); } area.aoQuadro = null; N = null; };
}
function unlisten() { const c = N.ctx; if (c.down) { N.area.removeEventListener('pointerdown', c.down); N.area.removeEventListener('pointerup', c.up); N.area.removeEventListener('click', c.noTap, true); N.area.removeEventListener('focusin', c.seen); } c.extra.forEach(e => e.remove()); }
function build() {
  const n = N, scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 300); scene.background = new THREE.Color('#bfe9fb'); scene.fog = new THREE.Fog('#cfeefa', 45, 110);
  if (n.scene) { unlisten(); dispose(n.scene); }
  n.tall = n.host.clientHeight > n.host.clientWidth * 0.95; n.scene = scene; n.camera = camera; n.chef = cook(); n.quiet = 0; n.walk = null; n.act = 0;
  const c = n.ctx = { area: n.area, id: n.id, op: n.op, calm: n.op.calmo, tall: n.tall, scene, chef: n.chef, extra: [], fixed: null, moved: true, go: (x, z) => n.go(x, z), reframe: () => { n.glide = true; aim(); }, onPlane(px, py, z) { const w = n.view.w || 1, h = n.view.h || 1; V.set(px / w * 2 - 1, 1 - py / h * 2, 0.5).unproject(camera).sub(camera.position); return camera.position.clone().addScaledVector(V, (z - camera.position.z) / V.z); } };
  n.go = (x, z, h) => { if (c.fixed) return; const from = n.chef.position; n.walk = { x0: from.x, z0: from.z, x, z, k: 0, time: n.op.calmo ? 0.01 : Math.min(0.75, 0.12 + Math.hypot(x - from.x, z - from.z) / 9), look: h ? Math.atan2(h.on[0] - x, h.on[2] - z) : null, back: h && h.back }; };
  const P = n.P = BUILD[n.id](c); n.hits = P.hits;
  // after picking, the cook goes back to his corner, where he covers nothing
  if (!c.home && !c.fixed && !P.plane && P.chef && P.hits) { c.home = P.chef; P.hits.forEach(h => { if (h.stand) h.back = true; }); }
  P.hits.forEach(h => { h.el.classList.remove('hit', 'rotulo3d', 'some3d'); if (!h.plain) h.el.classList.add(h.label ? 'rotulo3d' : 'hit'); if (h.ghost) h.el.classList.add('fantasma'); if (h.tag) h.el.classList.add('com-desenho'); if (h.front) h.el.classList.add('na-frente'); h.at = new THREE.Vector3().fromArray(h.on || [0, 0, 0]); });
  bake(P.still, { keep: P.keep, ground: !P.shop && !P.plane, cast: !P.shop }); scene.add(P.still); n.chef.position.set(P.chef[0], 0, P.chef[1]); n.chef.scale.setScalar(P.shop ? 1 : P.size || 1.05); scene.add(n.chef);
  window.dispatchEvent(new Event('lugar3d-medido'));
  const sun = light(scene, P.shop ? 12 : 11, P.shop ? { floor: '#fff0dc', sky: '#ffffff' } : null); n.sun = sun; n.sunAt = sun.position.clone();
  n.view = { host: n.host, scene, camera, shadows: 'static', update, after: null, busy: null, resize() { if ((n.host.clientHeight > n.host.clientWidth * 0.95) !== n.tall) { setTimeout(() => { if (N === n) build(); }, 0); return; } c.moved = true; aim(true); } };
  n.zoomIn = n.op.calmo ? 0 : 1; show(n.view);
}
// how tall each keeper built in code is
const KEEPER = { mercado: 2.065, padaria: 2.34, feira: 2.11 };
function aim(now) {
  const n = N, P = n.P, h = n.view.h || 1;
  if (P.plane) { const far = n.tall ? 19 : 12.4; n.camera.position.set(0, far * 0.12, far); n.camera.lookAt(0, 0, 0); n.camera.updateMatrixWorld(); return; }
  const room = { left: 0.02, right: 0.02, top: (n.ctx.extra.length ? 66 : 10) / h, bottom: ((n.foot.offsetHeight || 0) + 10) / h };
  if (P.shop) { room.left = room.right = 0.01; if (!n.tall) room.bottom = 10 / h; }   // lying down: helping happens over the floor, the shelves keep their size
  if (P.aside && !n.tall) room.right = 0.42;
  // upright, the balloon of who talks lies across the top of the scene: the heads stay below it
  if (P.aside && n.tall) { const bl = q(n.ctx.area, '.balao'), r = bl && bl.getBoundingClientRect(), top = n.host.getBoundingClientRect().top; if (r && r.height) room.top = Math.min(0.5, Math.max(room.top, (r.bottom - top + 6) / h)); }
  const f = frame(n.camera, P.points, 0, P.tilt, room); n.goal = f; if (now || !n.cam) n.cam = { target: f.target.clone(), dist: f.dist, dir: f.dir.clone() };
  if (P.shop) { n.sun.target.position.set(f.target.x, 0, 0); n.sun.position.copy(n.sunAt).setX(n.sunAt.x + f.target.x); n.scene.add(n.sun.target); shadowsChanged(); }
}
function update(dt, t) {
  const n = N; if (!n) return; const c = n.ctx, P = n.P, calm = n.op.calmo, chef = n.chef;
  if (n.foot.offsetHeight !== n.footH) { n.footH = n.foot.offsetHeight; aim(!n.cam); }
  // the cook runs to what was touched and reaches for it
  if (c.fixed) { chef.position.set(c.fixed[0], c.fixed[3] || 0, c.fixed[1]); chef.userData.baseY = c.fixed[3] || 0; chef.rotation.y = c.fixed[2]; idle(chef, t); }
  else if (n.walk) { const w = n.walk; w.k = Math.min(1, w.k + dt / w.time); chef.position.x = w.x0 + (w.x - w.x0) * w.k; chef.position.z = w.z0 + (w.z - w.z0) * w.k; if (Math.hypot(w.x - w.x0, w.z - w.z0) > 0.2) chef.rotation.y = Math.atan2(w.x - w.x0, w.z - w.z0); walk(chef, t); if (w.k >= 1) { if (w.look != null) { chef.rotation.y = w.look; n.act = 1; n.toHome = w.back; } else chef.rotation.y = 0; n.walk = null; } }
  else if (n.act > 0) { n.act = Math.max(0, n.act - dt * 2.6); reach(chef, Math.sin(n.act * Math.PI)); if (!n.act && n.toHome && c.home) { n.toHome = false; n.go(c.home[0], c.home[1]); } }
  else { idle(chef, t); if (!P.shop) { let d = -chef.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); chef.rotation.y += d * Math.min(1, dt * 1.6); } }
  P.move(t, dt);
  // the last ingredient of the place: the cook jumps and whoever works here waves
  if (n.party > 0) { n.party = Math.max(0, n.party - dt / 1.5); if (!calm) { if (!c.fixed && !n.walk) cheer(chef, 1 - n.party); P.still.traverse(o => { if (o !== chef && o.userData.arms && o.userData.head && !o.userData.udder) waveHand(o, t); }); } }
  if (!P.plane && n.goal) {
    n.zoomIn = Math.max(0, n.zoomIn - dt * 1.3); const e = n.zoomIn * n.zoomIn, k = calm ? 1 : Math.min(1, dt * 6), C = n.cam; C.target.lerp(n.goal.target, k); C.dist += (n.goal.dist - C.dist) * k; C.dir.copy(n.goal.dir);
    const sway = calm || P.shop ? 0 : Math.max(-0.35, Math.min(0.35, (chef.position.x) * 0.07)); n.sway = (n.sway || 0) + (sway - (n.sway || 0)) * Math.min(1, dt * 2);
    n.camera.position.copy(C.target).addScaledVector(C.dir, C.dist * (1 - e * 0.35)); n.camera.position.x += n.sway; n.camera.lookAt(C.target); n.camera.updateMatrixWorld();
  }
  place(); pointing(dt, t);
}
// put each button over its thing
function place() {
  const n = N, w = n.view.w, h = n.view.h, tan = Math.tan(n.camera.fov * Math.PI / 360);
  n.hits.forEach(k => {
    if (k.plain) return; V.copy(k.at).applyMatrix4(n.camera.matrixWorldInverse); const unit = h / (2 * -V.z * tan); V.copy(k.at).project(n.camera); const x = (V.x + 1) / 2 * w, y = (1 - V.y) / 2 * h; let s;
    if (k.label) s = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)';
    // a thing in sight keeps its whole tap area inside the scene
    else { const bw = Math.max(48, k.w * unit), bh = Math.max(48, k.h * unit); s = 'translate(' + Math.round(x < 0 || x > w ? x - bw / 2 : Math.max(0, Math.min(w - bw, x - bw / 2))) + 'px,' + Math.round(y - bh / 2) + 'px)'; const z = Math.round(bw) + 'x' + Math.round(bh); if (k.z !== z) { k.z = z; k.el.style.width = Math.round(bw) + 'px'; k.el.style.height = Math.round(bh) + 'px'; } k.px = [x, y, bh]; }
    if (k.s !== s) { k.s = s; k.el.style.transform = s; const out = x < -4 || x > w + 4; if (out !== k.out) { k.out = out; k.el.classList.toggle('some3d', out); } }
  });
}
// nothing touched for a while: a hand shows what to do (instead of a long text for who cannot read yet)
function pointing(dt, t) {
  const n = N; n.quiet += dt * 1000; if (!n.op.dica || n.quiet < n.op.dica) { if (!n.hand.hidden) n.hand.hidden = true; return; }
  const miss = n.op.falta(), ok = k => (!k.ready || k.ready()) && !k.ghost && !k.label && !k.stay && !k.out && k.el.isConnected && k.ready, h = n.hits.find(k => ok(k) && (!k.el.dataset.ing || miss.indexOf(k.el.dataset.ing) >= 0));
  if (!h || !miss.length || q(n.area, '.caixas, .caixa:not([hidden])')) { n.hand.hidden = true; return; } n.hand.hidden = false; let x, y; if (h.plain) { const r = h.el.getBoundingClientRect(), b = n.area.getBoundingClientRect(); x = r.left - b.left + r.width / 2; y = r.top - b.top + r.height * 0.6; } else { x = h.px[0]; y = h.px[1] + 10; }
  n.hand.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y + (n.op.calmo ? 0 : Math.abs(Math.sin(t * 4)) * 12)) + 'px) translateX(-40%)';
}

// a mistake: the hand comes in one second instead of waiting; the last ingredient: a little party
function help() { if (N && N.op.dica) N.quiet = Math.max(N.quiet, N.op.dica - 1000 * (N.op.ritmo || 1)); }
function party() { if (N) N.party = 1; }

// for the tests: where the cook is on the screen (seen, of the stage: his real outline), how much of him is in sight, and how much of
// each tap area his box covers
function sight() {
  const n = N, w = n.view.w || 1, h = n.view.h || 1, host = n.host.getBoundingClientRect(), cover = [], me = seen(n.chef), b = me && me.box ? me.box : [0, 0, 0, 0];
  n.hits.forEach(k => {
    if (k.plain || k.label || k.out || k.el.hidden || (k.shown && !k.shown())) return; const q = k.el.getBoundingClientRect(); if (!q.width || !q.height) return;
    const x0 = q.left - host.left, y0 = q.top - host.top, ix = Math.min(b[2], x0 + q.width) - Math.max(b[0], x0), iy = Math.min(b[3], y0 + q.height) - Math.max(b[1], y0);
    cover.push({ what: (k.el.className || '').split(' ').slice(0, 3).join('.') + (k.el.dataset.ing ? '[' + k.el.dataset.ing + ']' : ''), part: ix > 0 && iy > 0 ? ix * iy / (q.width * q.height) : 0 });
  });
  // who else is in the scene (the neighbour): how much of the head shows, and where it is on the screen
  const other = n.P.face ? seen(n.P.face.userData.head) : null;
  return { w, h, cook: b.map(Math.round), other: other && other.box ? { part: other.part, box: other.box.map(Math.round) } : null, part: me ? me.part : 0, cut: !!(me && me.cut), rest: !!(me && me.box) && !n.walk && !(n.act > 0) && !n.toHome, fixed: !!n.ctx.fixed, cover };
}
window.Places3D = { suportado: supported, abrir, ajudar: help, festejar: party, medir: () => N && sight(), estado: () => N && { festa: N.party > 0, quieto: N.op.dica ? N.quiet / N.op.dica : 0, lugar: N.id, desenhos: stats.calls, chef: { x: N.chef.position.x, z: N.chef.position.z }, mao: !N.hand.hidden } };
window.addEventListener('stage3d-lost', () => { N = null; });
