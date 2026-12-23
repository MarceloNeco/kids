/* Mão na Massa — food in 3D, made of simple shapes (spec docs/specs/mao-na-massa-passos-3d.md, rules R5 and R6).
   - loaf(id, n): a whole ingredient made of n slices; each slice shows the inside when it comes loose.
   - bit(id): the small piece that falls into a bowl.     - whole(id): one small whole ingredient (washing).
   - dish(recipe): the finished dish.   Everything comes baked: one drawing per piece. */
import { THREE, paint, soft, cyl, ball, cone, torus, group, at, bake } from './stage3d.js';
import { fish } from './characters3d.js';

export function solid(geometry, color, opts) { const m = new THREE.Mesh(geometry, paint(color, opts)); m.castShadow = m.receiveShadow = !(opts && opts.transparent); if (!opts || !opts.transparent) m.userData.color = color; return m; }
export function lathe(points, color, opts, seg) { return solid(new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), seg || 26), color, opts); }

// ---------- what can be cut: length, height (y) and depth (z) of the cut, profile along the length (0..1), skin and inside ----------
const round = u => Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2)));
const long = (u, soften) => Math.min(1, Math.pow(Math.min(u, 1 - u) / soften, 0.5));   // straight with round ends
const CUT = {
  cenoura: { len: 3, r: 0.42, prof: u => long(u, 0.1) * (0.42 + 0.58 * u), skin: '#ff8a2b', flesh: '#ffb05c', core: '#ff9632', leaves: true },
  banana: { len: 2.9, r: 0.33, prof: u => long(u, 0.16) * 0.95 + 0.05, skin: '#ffd93b', flesh: '#fff3c4', core: '#ecd9a0', bend: 0.45 },
  maca: { len: 1.7, r: 0.86, prof: u => Math.pow(round(u), 0.9), skin: '#e63a35', flesh: '#fff4d8', seeds: '#5b3420', stem: true },
  morango: { len: 1.7, r: 0.74, prof: u => round(Math.pow(u, 1.5)), skin: '#ee2f47', flesh: '#ff97a4', core: '#ffd9dd', cap: true },
  laranja: { len: 1.75, r: 0.88, prof: round, skin: '#ff9a1f', flesh: '#ffb84a', spokes: '#ffe6bb' },
  limao: { len: 1.75, r: 0.72, prof: u => Math.pow(round(u), 0.85), skin: '#74bf3a', flesh: '#d8ef98', spokes: '#f6ffdd' },
  tomate: { len: 1.8, r: 0.84, tall: 0.88, prof: u => Math.pow(round(u), 0.85), skin: '#e8372a', flesh: '#ff7d66', spokes: '#ffc1ad', star: true },
  pao: { len: 3.1, r: 0.66, prof: u => long(u, 0.14), skin: '#cf8a42', flesh: '#fdebc8', scores: true },
  batata: { len: 2.3, r: 0.68, tall: 0.9, prof: u => Math.pow(round(u), 0.7), skin: '#c39556', flesh: '#fdeeb2' },
  carne: { len: 2.7, r: 0.7, tall: 0.7, prof: u => long(u, 0.12), skin: '#a8322b', flesh: '#e27468', core: '#f0938a', rim: '#fbe3d6' },
  cheiro: { len: 2.8, r: 0.4, bunch: true }
};

function slice(c, u0, u1, first, last) {
  const g = new THREE.Group(), steps = 7, pts = [], prof = u => Math.max(0.001, c.r * c.prof(Math.min(1, Math.max(0, u)))), mid = (u0 + u1) / 2;
  for (let i = 0; i <= steps; i++) { const u = u0 + (u1 - u0) * i / steps; pts.push([prof(u), (u - mid) * c.len]); }
  const round3 = new THREE.Group(); round3.rotation.z = -Math.PI / 2;   // the lathe stands up: lay it down, its top to the right
  round3.add(lathe(pts, c.skin));
  for (const [u, side] of [[u0, -1], [u1, 1]]) {
    const r = prof(u); if (r < 0.08) continue; const y = (u - mid) * c.len, disc = (k, color, lift) => { const d = solid(new THREE.CircleGeometry(r * k, 24), color); d.rotation.x = -side * Math.PI / 2; d.position.y = y + side * lift; round3.add(d); };
    disc(1, c.rim || c.flesh, 0.002); if (c.rim) disc(0.88, c.flesh, 0.006); if (!c.rim && c.spokes) disc(0.86, c.spokes, 0.006);
    if (c.core) disc(0.42, c.core, 0.012);
    if (c.spokes) for (let k = 0; k < 8; k++) { const w = solid(new THREE.CircleGeometry(r * 0.76, 5, k * Math.PI / 4 + 0.09, Math.PI / 4 - 0.18), c.flesh); w.rotation.x = -side * Math.PI / 2; w.position.y = y + side * 0.012; round3.add(w); }
    if (c.seeds) for (let k = 0; k < 5; k++) { const a = k * 1.257, s = ball(0.045, c.seeds, Math.cos(a) * r * 0.24, y + side * 0.01, Math.sin(a) * r * 0.24); round3.add(s); }
  }
  if (c.tall) round3.scale.x = c.tall;   // lying down, the lathe's x is the height
  g.add(round3);
  const x = u => (u - mid) * c.len;
  if (c.leaves && first) for (let k = 0; k < 5; k++) { const l = cone(0.07, 0.75, k % 2 ? '#4caf50' : '#66bb4a', 0, 0, 0, 6); l.rotation.z = Math.PI / 2 + (k - 2) * 0.26; l.position.set(x(u0) - 0.3, (k - 2) * -0.09, (k % 2) * 0.14 - 0.06); g.add(l); }
  if (c.cap && first) for (let k = 0; k < 6; k++) { const a = k * 1.047, l = cone(0.13, 0.42, '#4caf50', 0, 0, 0, 5); l.rotation.set(0, 0, -Math.PI / 2 + 0.5); const h = group(l); h.rotation.x = a; h.position.x = x(u0) + 0.02; g.add(h); }
  if (c.stem && u0 < 0.5 && u1 >= 0.5) { const s = cyl(0.035, 0.045, 0.34, '#6b4423', x(0.5), c.r * 0.93, 0, 6); s.rotation.z = 0.2; const l = ball(0.13, '#5cb84f', x(0.5) + 0.17, c.r + 0.18, 0); l.scale.set(1.3, 0.4, 0.8); g.add(s, l); }
  if (c.star && first) for (let k = 0; k < 5; k++) { const l = cone(0.07, 0.3, '#4c9a3f', 0, 0, 0, 5), h = group(l); l.rotation.z = 0.5; l.position.y = 0; h.rotation.x = k * 1.257; h.position.x = x(u0) + 0.02; g.add(h); }
  if (c.scores && !last) { const s = soft(0.08, 0.06, 0.8, '#f1cf95', x(u1) - 0.2, c.r - 0.05, 0, 0.02); s.rotation.y = 0.5; g.add(s); }
  if (c.bend) { const b = u => -c.bend * (1 - Math.pow(2 * u - 1, 2)); g.children.forEach(k => { k.position.z -= b(mid) * -1; }); round3.rotation.y = 0; g.rotation.y = 0; g.userData.turn = Math.atan2(b(u1) - b(u0), (u1 - u0) * c.len) * -1; }
  return g;
}
function bunchSlice(c, u0, u1, last) {   // spring onion and parsley: a bundle of green stems
  const g = new THREE.Group(), w = (u1 - u0) * c.len, mid = (u0 + u1) / 2;
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i), s = cyl(0.07, 0.07, w, mid < 0.3 ? '#cfe8a8' : ['#4caf50', '#66bb4a', '#3f9a44'][i % 3], 0, -w / 2, 0, 7), h = group(s); h.rotation.z = Math.PI / 2; h.position.set(0, Math.sin(a) * r, Math.cos(a) * r); g.add(h); }
  if (last) for (let i = 0; i < 7; i++) g.add(ball(0.17, i % 2 ? '#4caf50' : '#5cc255', w / 2 + 0.05 + (i % 3) * 0.12, Math.sin(i * 2.1) * 0.26, Math.cos(i * 2.1) * 0.26));
  return g;
}
// the whole ingredient, lying along x, in n slices from left to right; r = how high its middle is from the board
export function loaf(id, n) {
  const c = CUT[id] || { len: 2.2, r: 0.62, prof: u => Math.pow(round(u), 0.8), skin: '#f2c27a', flesh: '#ffe9c4' }, root = new THREE.Group(), slices = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, s = bake(c.bunch ? bunchSlice(c, u0, u1, i === n - 1) : slice(c, u0, u1, i === 0, i === n - 1));
    s.position.x = ((u0 + u1) / 2 - 0.5) * c.len; s.userData.home = s.position.clone(); if (s.userData.turn) s.rotation.y = s.userData.turn; root.add(s); slices.push(s);
  }
  return { root, slices, len: c.len, r: c.r * (c.tall || 1), color: c.flesh || '#66bb4a' };
}

// ---------- small pieces ----------
const mini = (id, k, from, to) => { const c = CUT[id], s = slice(c, from == null ? 0.42 : from, to == null ? 0.6 : to, false, false); s.children[0].rotation.set(0, 0, 0); const g = group(s); g.scale.setScalar(k); return g; };   // a slice lying flat
const BIT = {
  uva: () => group(ball(0.15, '#8e44ad', 0, 0, 0)), jabuticaba: () => group(ball(0.15, '#3a1a44', 0, 0, 0)),
  queijo: () => group(soft(0.42, 0.14, 0.34, '#ffd34d', 0, -0.07, 0, 0.03), ball(0.05, '#e8b52e', 0.08, 0.06, 0.05)),
  manteiga: () => group(soft(0.5, 0.2, 0.3, '#ffe680', 0, -0.1, 0, 0.04)), chocolate: () => group(soft(0.24, 0.15, 0.24, '#5a3219', 0, -0.07, 0, 0.03)),
  alface: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = ball(0.22, i % 2 ? '#7ccf4f' : '#9be06a', Math.cos(i * 1.257) * 0.24, 0, Math.sin(i * 1.257) * 0.24); b.scale.y = 0.28; b.rotation.x = 0.3 * (i % 2 ? 1 : -1); g.add(b); } return g; },
  peixe: () => { const f = fish('#8fb4cc'); f.scale.setScalar(1.5); return group(f); },
  carne: () => group(soft(0.36, 0.3, 0.34, '#b5443a', 0, -0.15, 0, 0.08), soft(0.37, 0.07, 0.35, '#f3c9bb', 0, -0.03, 0, 0.03)),
  pao: () => { const g = new THREE.Group(), a = lathe([[0.001, 0], [0.62, 0], [0.7, 0.08], [0.68, 0.17], [0.6, 0.2], [0.001, 0.2]], '#d59a55'), b = cyl(0.6, 0.6, 0.02, '#fdebc8', 0, 0.195, 0, 24); a.position.y = -0.1; b.position.y = 0.105; g.add(a, b); return g; },
  ovo: () => { const g = group(ball(0.17, '#ffc928', 0, 0.03, 0)), w = ball(0.32, '#fffdf2', 0, -0.05, 0); w.scale.y = 0.2; g.add(w); return g; },
  cheiro: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const r = torus(0.06, 0.025, 6.283, i % 2 ? '#4caf50' : '#7ccf66', Math.cos(i * 1.3) * 0.16, 0, Math.sin(i * 1.3) * 0.16); r.rotation.x = Math.PI / 2 + (i % 3 - 1) * 0.4; g.add(r); } return g; },
  cenoura: () => mini('cenoura', 0.55, 0.7, 0.8), banana: () => mini('banana', 0.75, 0.46, 0.53), maca: () => mini('maca', 0.36, 0.42, 0.56), morango: () => mini('morango', 0.42, 0.3, 0.46), laranja: () => mini('laranja', 0.42, 0.45, 0.55), limao: () => mini('limao', 0.42, 0.45, 0.55), tomate: () => mini('tomate', 0.44, 0.45, 0.55), batata: () => mini('batata', 0.5, 0.45, 0.55)
};
// one small whole ingredient, for the sink
export function whole(id) {
  if (id === 'uva' || id === 'jabuticaba') { const g = new THREE.Group(), c = id === 'uva' ? '#8e44ad' : '#3a1a44'; for (let i = 0; i < 11; i++) g.add(ball(0.16, c, Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.1 - i * 0.035, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i))); if (id === 'uva') g.add(cyl(0.03, 0.03, 0.25, '#6b8f3a', 0, 0.2, 0, 6)); return bake(g); }
  if (id === 'alface') { const g = new THREE.Group(); for (let i = 0; i < 11; i++) { const b = ball(0.3, i % 2 ? '#7ccf4f' : '#9be06a', Math.cos(i * 2.4) * 0.12 * Math.sqrt(i), 0.12 - i * 0.012, Math.sin(i * 2.4) * 0.12 * Math.sqrt(i)); b.scale.y = 0.8; g.add(b); } return bake(g); }
  const l = loaf(id, 1), g = group(l.root); g.scale.setScalar(l.len > 2.4 ? 0.52 : 0.55); return bake(g);
}

// ---------- finished dishes, standing on y = 0. Pale parts get golden in the oven (dish.brown) ----------
function spread(g, make, n, r, y, seed) { for (let i = 0; i < n; i++) { const a = i * 2.4 + (seed || 0), k = r * Math.sqrt((i + 0.4) / n), o = make(i); o.position.set(Math.cos(a) * k, y, Math.sin(a) * k); o.rotation.y = a; g.add(o); } }
const bitOf = id => (BIT[id])();
const DISH = {
  'bolo-cenoura': g => { g.add(soft(2.1, 0.66, 1.4, '#ffa64d', 0, 0, 0, 0.12)); },
  panqueca: g => { for (let i = 0; i < 4; i++) g.add(lathe([[0.001, 0], [0.86, 0], [0.92, 0.07], [0.86, 0.15], [0.001, 0.15]], i % 2 ? '#e8b05a' : '#f1c074').translateX((i % 2 - 0.5) * 0.08).translateY(i * 0.15)); const h = cyl(0.5, 0.56, 0.04, '#e08a1e', 0.03, 0.59, 0, 20); g.add(h, soft(0.3, 0.12, 0.3, '#ffe680', 0, 0.62, 0, 0.03)); spread(g, () => bitOf('banana'), 4, 0.6, 0.66); },
  brigadeiro: (g, plain) => { const dots = ['#ff4fa3', '#3ee8ff', '#ffd166', '#7bc950', '#ffffff']; [[-0.6, 0.3], [0, 0.42], [0.6, 0.3], [-0.32, -0.3], [0.32, -0.3]].forEach(([x, z], i) => { const c = cyl(0.3, 0.2, 0.2, ['#ff8fb8', '#8fd8ff', '#ffd98f', '#b8f08f', '#d8b8ff'][i], x, 0, z, 16), b = ball(0.27, '#4a2814', x, 0.36, z); g.add(c, b); for (let k = 0; k < (plain ? 0 : 14); k++) { const a = k * 2.4, y = 1 - k / 16, r = Math.sqrt(1 - y * y * 0.98); g.add(ball(0.035, dots[k % 5], x + Math.cos(a) * r * 0.27, 0.36 + y * 0.27, z + Math.sin(a) * r * 0.27)); } }); },
  pizza: g => { g.add(lathe([[0.001, 0], [1.02, 0], [1.14, 0.1], [1.08, 0.2], [0.96, 0.17], [0.001, 0.12]], '#f3cf8f'), cyl(0.95, 0.95, 0.03, '#e2492f', 0, 0.12, 0, 26), cyl(0.86, 0.88, 0.04, '#ffdc6b', 0, 0.14, 0, 22)); spread(g, () => bitOf('tomate'), 6, 0.78, 0.21); spread(g, () => bitOf('cheiro'), 4, 0.6, 0.2, 1); },
  sanduiche: g => { const bread = y => { const b = soft(1.5, 0.24, 1.3, '#dfa663', 0, y, 0, 0.1), w = soft(1.42, 0.2, 1.22, '#fdebc8', 0, y + 0.02, 0, 0.08); w.scale.set(1.02, 0.7, 1.02); return group(b, w); }; g.add(bread(0)); const l = bitOf('alface'); l.scale.set(2.1, 1, 1.9); l.position.y = 0.3; g.add(l, soft(1.52, 0.07, 1.32, '#ffd34d', 0, 0.4, 0, 0.02)); for (const x of [-0.4, 0.4]) { const t = bitOf('tomate'); t.scale.multiplyScalar(1.7); t.position.set(x, 0.53, 0.12); g.add(t); } g.add(bread(0.62)); const o = cyl(0.02, 0.02, 0.6, '#c98a4b', 0, 0.8, 0, 6); g.add(o, ball(0.1, '#7bc950', 0, 1.42, 0)); },
  'peixe-assado': g => { const f = fish('#e0a860'); f.scale.setScalar(2.3); f.position.y = 0.32; f.rotation.x = -0.9; g.add(f); for (let i = 0; i < 4; i++) { const b = bitOf(i % 2 ? 'batata' : 'cenoura'); b.position.set(-0.95 + i * 0.62, 0.1, 0.62); g.add(b); } for (const x of [-0.3, 0.15]) { const b = bitOf('limao'); b.position.set(x, 0.62, 0.08); b.rotation.x = 0.5; g.add(b); } },
  omelete: g => { const o = ball(1, '#ffd24a', 0, 0.06, 0.1); o.scale.set(1.05, 0.34, 0.68); g.add(o); spread(g, () => bitOf('cheiro'), 4, 0.5, 0.42); for (const x of [-0.4, 0.35]) { const t = bitOf('tomate'); t.position.set(x, 0.38, 0.32); t.rotation.x = 0.5; g.add(t); } },
  'pao-queijo': g => { [[-0.55, 0, 0.3], [0.05, 0, 0.45], [0.62, 0, 0.2], [-0.3, 0, -0.3], [0.35, 0, -0.35], [0, 0.42, 0.05]].forEach(([x, y, z]) => { const b = ball(0.34, '#f8dc8c', x, y + 0.27, z); b.scale.y = 0.86; g.add(b); }); },
  cookies: g => { [[-0.55, 0, 0.32], [0.55, 0, 0.32], [0, 0, -0.42], [0, 0.17, 0.1]].forEach(([x, y, z], i) => { g.add(lathe([[0.001, 0], [0.46, 0], [0.52, 0.08], [0.44, 0.16], [0.001, 0.19]], '#e6b878').translateX(x).translateY(y).translateZ(z)); for (let k = 0; k < 6; k++) { const a = k * 2.4 + i, r = 0.14 * Math.sqrt(k + 0.4); g.add(ball(0.065, '#4a2814', x + Math.cos(a) * r, y + 0.18, z + Math.sin(a) * r)); } }); },
  churrasco: g => { for (let i = 0; i < 3; i++) { const s = group(skewer(['carne', 'tomate', 'carne', 'tomate', 'carne'])); s.position.set(0, 0.2, -0.5 + i * 0.5); s.rotation.y = 0.12; g.add(s); } },
  'salada-frutas': g => { ['banana', 'maca', 'morango', 'uva', 'laranja', 'morango', 'banana', 'uva', 'maca', 'morango', 'uva', 'banana'].forEach((id, i) => { const b = bitOf(id), a = i * 2.4, r = 0.24 * Math.sqrt(i); b.position.set(Math.cos(a) * r, 0.72 - i * 0.016, Math.sin(a) * r); b.rotation.set(0.5, a, 0.3); g.add(b); }); }
};
export function skewer(ids) { const g = new THREE.Group(), s = cyl(0.03, 0.03, 2.6, '#d5a35c', 0, 0, 0, 6), h = group(s); s.position.y = 0; h.rotation.z = Math.PI / 2; g.add(h); ids.forEach((id, i) => { const b = id === 'tomate' ? EXTRA.cherry() : bitOf(id); b.position.x = (i - (ids.length - 1) / 2) * 0.4; g.add(b); }); return g; }
export const DRINKS = { vitamina: 1, 'suco-laranja': 1, 'suco-jabuticaba': 1, gelatina: 1 };
export function dish(id, plain) {
  const g = new THREE.Group(); (DISH[id] || DISH['pao-queijo'])(g, plain); bake(g); const skins = [];
  g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); skins.push(o.material); } });   // its own color, to get golden in the oven
  if (id === 'bolo-cenoura') { const top = bake(group(soft(2.14, 0.17, 1.44, '#5a3219', 0, 0.6, 0, 0.07), ...[-0.7, -0.2, 0.3, 0.75].map((x, i) => at(ball(0.07, i % 2 ? '#ffd166' : '#ffffff', 0, 0, 0), x, 0.8, i % 2 ? 0.3 : -0.25)))); g.add(top); g.userData.topping = top; }
  const gold = new THREE.Color('#dba05a'), pale = new THREE.Color('#ffffff');
  g.userData.brown = k => { skins.forEach(m => m.color.lerpColors(pale, gold, k * 0.55)); };
  return g;
}

// ---------- several pieces of the same thing in one mesh ----------
const EXTRA = {
  cherry: () => group(ball(0.19, '#e8372a', 0, 0, 0), ball(0.05, '#4c9a3f', 0, 0.18, 0)),
  mound: c => { const m = ball(0.5, c || '#fffaf0', 0, 0, 0); m.scale.y = 0.42; const t = ball(0.3, c || '#fffaf0', 0.04, 0.14, 0); t.scale.y = 0.6; return group(m, t); },
  salt: () => { const g = new THREE.Group(); for (let i = 0; i < 26; i++) { const r = 0.17 * Math.sqrt(i); g.add(ball(0.028, '#ffffff', Math.cos(i * 2.4) * r, 0.16 + (i % 3) * 0.05, Math.sin(i * 2.4) * r)); } return g; },
  dots: () => { const g = new THREE.Group(), c = ['#ff4fa3', '#3ee8ff', '#ffd166', '#7bc950', '#ffffff']; for (let i = 0; i < 44; i++) { const r = 0.125 * Math.sqrt(i), s = capsuleDot(c[i % 5]); s.position.set(Math.cos(i * 2.4) * r, (i % 4) * 0.02, Math.sin(i * 2.4) * r); s.rotation.set(i, i * 2, 0); g.add(s); } return g; },
  drizzle: c => { const g = new THREE.Group(), m = ball(0.62, c || '#f2a900', 0, 0, 0); m.scale.set(1, 0.09, 0.85); g.add(m); for (let i = 0; i < 5; i++) { const d = ball(0.2, c || '#f2a900', Math.cos(i * 1.3) * 0.62, 0, Math.sin(i * 1.3) * 0.52); d.scale.set(1.2, 0.24, 0.9); g.add(d); } return g; }
};
function capsuleDot(color) { const s = ball(0.035, color, 0, 0, 0); s.scale.set(1, 1, 2.1); return s; }
export function cluster(id, places, color) {
  const g = new THREE.Group(), make = EXTRA[id] || BIT[id] || BIT.uva;
  places.forEach(p => { const o = make(color), h = group(o); h.position.set(p.x, p.y, p.z); h.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); h.scale.setScalar(p.s || 1); g.add(h); });
  return bake(g);
}
