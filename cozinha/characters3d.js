/* Mão na Massa — everybody who lives in the 3D scenes: the little cook, Dona Cida, the shop owners, hens, the cow Mimosa,
   fish and cars (spec docs/specs/mao-na-massa-3d.md). Each one is a group standing on y = 0 and looking at +z, made of a few
   baked parts that move (body, head, arms, legs). walk(c, t) and idle(c, t) move them.
   Built from parts: teste/personagens3d.test.js checks that nothing floats, is cut or leans off the axis. */
import { THREE, box, soft, cyl, ball, cone, capsule, torus, glow, group, bake, footShadow } from './stage3d.js';

const SKIN = '#f3c19a', INK = '#3b2412';

export function face(head, opts) {
  opts = opts || {}; const r = opts.r || 0.42;
  for (const s of [-1, 1]) {
    const eye = ball(0.06, INK, s * r * 0.36, r * 0.04, r * 0.9); eye.scale.set(0.85, 1.25, 0.6); head.add(eye);
    head.add(glow(ball(0.02, '#ffffff', s * r * 0.36 + 0.02, r * 0.1, r * 0.99)));
    const cheek = ball(0.075, opts.cheek || '#f09a86', s * r * 0.62, -r * 0.24, r * 0.74); cheek.scale.set(1, 0.7, 0.45); head.add(cheek);
    const ear = ball(0.09, opts.skin || SKIN, s * r * 0.98, 0, 0); ear.scale.x = 0.6; head.add(ear);
  }
  const smile = torus(0.1, 0.018, Math.PI, '#a33a3f', 0, -r * 0.2, r * 0.9); smile.rotation.z = Math.PI; head.add(smile);
  head.add(ball(0.045, opts.nose || '#e8a882', 0, -r * 0.08, r * 0.99));
}
// legs, arms, head and body, each one baked and hung from its joint
export function person(o) {
  const g = new THREE.Group(), hip = o.hip || 0.42, shoulder = hip + 0.62;
  const legs = [-1, 1].map(s => { const l = group(cyl(0.11, 0.1, hip - 0.08, o.pants, 0, -hip + 0.08, 0, 10), soft(0.2, 0.13, 0.32, o.shoes || '#7a4a2a', 0, -hip, 0.05, 0.06)); l.position.set(s * 0.14, hip, 0); g.add(bake(l)); return l; });
  const body = new THREE.Group(); body.position.y = hip; o.body(body); g.add(bake(body));
  const arms = [-1, 1].map(s => { const a = group(capsule(0.09, 0.26, o.shirt, 0, -0.17, 0), ball(0.1, o.skin || SKIN, 0, -0.38, 0)); if (o.hold && s > 0) o.hold(a); a.position.set(s * 0.33, shoulder, 0); a.rotation.z = s * 0.28; g.add(bake(a)); return a; });
  const head = new THREE.Group(); head.position.y = shoulder + 0.4; o.head(head); g.add(bake(head));
  const shadow = footShadow(0.62); g.add(shadow);
  g.userData = { legs, arms, head, body, shadow, baseY: 0 };
  return g;
}

// what the child chose to wear (rewards.js): { apron, hat, car, home }; the app keeps it in window.CozinhaLook
export function look() { return window.CozinhaLook || {}; }
const APRON = { 'apron-white': '#ffffff', 'apron-pink': '#ff8fb8', 'apron-green': '#4fc98a', 'apron-dots': '#7fc4ff', 'apron-gold': '#ffc93c' }, HAIR = '#7a4322';
const topHair = h => { h.add(ball(0.43, HAIR, 0, 0.09, -0.06)); for (const [x, y, z, r] of [[-0.22, 0.31, 0.17, 0.17], [0.02, 0.35, 0.17, 0.18], [0.24, 0.3, 0.16, 0.17]]) h.add(ball(r, HAIR, x, y, z)); };
const HAT = {
  none: topHair,
  'hat-bow'(h) { topHair(h); for (const s of [-1, 1]) { const b = ball(0.17, '#ff5e9c', s * 0.17, 0.53, 0.08); b.scale.set(1.15, 0.85, 0.6); h.add(b); } h.add(ball(0.09, '#e0387c', 0, 0.52, 0.12)); },
  'hat-cap'(h) { topHair(h); const c = ball(0.47, '#3aa0e8', 0, 0.2, -0.04); c.scale.y = 0.78; h.add(c, soft(0.54, 0.06, 0.34, '#2678b8', 0, 0.27, 0.43, 0.02), ball(0.055, '#ffffff', 0, 0.56, -0.04)); },
  'hat-ears'(h) { topHair(h); for (const s of [-1, 1]) { const e = cone(0.16, 0.34, HAIR, s * 0.25, 0.4, 0.02, 12), i = cone(0.09, 0.22, '#ff9fc4', s * 0.25, 0.43, 0.09, 12); e.rotation.z = i.rotation.z = -s * 0.28; h.add(e, i); } const band = torus(0.45, 0.035, Math.PI, '#ff9fc4', 0, 0.07, 0.04); h.add(band); },
  'hat-crown'(h) { topHair(h); h.add(cyl(0.3, 0.28, 0.17, '#ffd23f', 0, 0.38, 0, 20)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * 0.25, z = Math.sin(a) * 0.25; h.add(cone(0.08, 0.22, '#ffd23f', x, 0.52, z, 8), ball(0.045, i % 2 ? '#e84a3c' : '#3aa0e8', x, 0.75, z)); } h.add(ball(0.05, '#e84a3c', 0, 0.46, 0.3)); }
};
// the little open car of the cook: looks at +x, the seat is at its middle
const CAR = { 'car-red': '#e84a3c', 'car-blue': '#3aa0e8', 'car-pink': '#ff7fb4', 'car-purple': '#8e6bff' };
export function buggy(id) {
  const c = CAR[id] || CAR['car-red'], g = new THREE.Group();
  g.add(soft(2.5, 0.5, 1.3, c, 0, 0.26, 0, 0.2), soft(0.82, 0.24, 1.14, c, 0.78, 0.62, 0, 0.12), soft(0.36, 0.62, 1.14, c, -0.86, 0.6, 0, 0.12), soft(1.02, 0.1, 0.98, '#5b4636', -0.12, 0.7, 0, 0.04), soft(0.2, 0.5, 0.9, '#fff3dc', -0.6, 0.72, 0, 0.08));
  const glass = glow(soft(0.06, 0.42, 1.02, '#c9ecfb', 0.44, 0.8, 0, 0.02)); glass.rotation.z = 0.25; g.add(glass);
  for (const [x, z] of [[-0.78, 0.6], [0.78, 0.6], [-0.78, -0.6], [0.78, -0.6]]) { const w = cyl(0.3, 0.3, 0.2, '#2c2c34', 0, 0, 0, 16), k = cyl(0.15, 0.15, 0.22, '#ffffff', 0, 0, 0, 12); for (const m of [w, k]) { m.rotation.x = Math.PI / 2; m.position.set(x, 0.3, z); g.add(m); } }
  for (const z of [-0.42, 0.42]) { g.add(glow(ball(0.12, '#fff3b8', 1.22, 0.56, z)), glow(ball(0.09, '#ff5a4a', -1.23, 0.56, z))); }
  bake(g); const s = footShadow(1.5); s.scale.set(1.45, 0.85, 1); g.add(s); return g;
}
// sitting at the wheel
export function drive(c, t) { const u = c.userData; u.legs.forEach(l => { l.rotation.x = -1.45; }); u.arms.forEach((a, i) => { a.rotation.x = -1.05 + Math.sin(t * 5 + i * 3) * 0.08; }); c.position.y = u.baseY + Math.abs(Math.sin(t * 9)) * 0.03; u.head.rotation.z = Math.sin(t * 3) * 0.05; u.head.rotation.x = 0; u.shadow.position.y = 0.03 - (c.position.y - u.baseY); }

export function cook(opts) {
  opts = opts || {}; const L = opts.look || look(), color = APRON[L.apron] || APRON['apron-white'], bare = L.hat && L.hat !== 'hat-chef';
  const g = person({
    pants: '#3f6fb0', shirt: '#ff7a3d', shoes: '#c8432f',
    body: b => {
      const t = cyl(0.24, 0.34, 0.66, '#ff7a3d', 0, -0.02, 0, 16); b.add(t);
      const apron = cyl(0.25, 0.36, 0.56, color, 0, -0.01, 0.02, 16); apron.scale.set(0.8, 1, 1); b.add(apron);
      b.add(soft(0.22, 0.16, 0.05, L.apron === 'apron-gold' ? '#ffffff' : '#ffd34d', 0, 0.1, 0.32, 0.03)); if (L.apron === 'apron-dots') for (const [x, y, z] of [[-0.17, 0.3, 0.25], [0.17, 0.3, 0.25], [-0.2, 0.05, 0.27], [0.2, 0.05, 0.27], [0, 0.36, 0.31]]) b.add(ball(0.04, '#ffffff', x, y, z)); b.add(torus(0.19, 0.045, Math.PI * 2, color, 0, 0.62, 0).rotateX(Math.PI / 2));
    },
    head: h => {
      h.add(ball(0.42, SKIN, 0, 0, 0)); face(h);
      for (const [x, y, z] of [[-0.3, 0.14, 0.2], [0.3, 0.14, 0.2], [-0.12, 0.2, 0.33], [0.12, 0.2, 0.33], [0, 0.06, -0.3], [-0.26, 0, -0.24], [0.26, 0, -0.24]]) h.add(ball(0.16, '#7a4322', x, y, z));
      h.add(ball(0.4, '#7a4322', 0, 0.03, -0.09));   // hair at the back
      if (bare) return HAT[L.hat] ? HAT[L.hat](h) : HAT.none(h);
      h.add(cyl(0.34, 0.34, 0.2, '#ffffff', 0, 0.26, 0, 20)); h.add(ball(0.25, '#ffffff', -0.2, 0.58, 0)); h.add(ball(0.25, '#ffffff', 0.2, 0.58, 0)); h.add(ball(0.26, '#ffffff', 0, 0.6, 0.16)); h.add(ball(0.26, '#ffffff', 0, 0.62, -0.14)); h.add(ball(0.24, '#ffffff', 0, 0.72, 0));
    },
    hold: opts.hold || (opts.basket === false ? null : a => {
      a.add(cyl(0.21, 0.16, 0.2, '#c98a4b', 0, -0.72, 0.06, 14)); a.add(cyl(0.225, 0.225, 0.05, '#e0a868', 0, -0.55, 0.06, 14)); a.add(torus(0.17, 0.025, Math.PI, '#a8692f', 0, -0.52, 0.06));
      a.add(ball(0.08, '#e8432f', -0.06, -0.5, 0.1)); a.add(ball(0.08, '#7bc950', 0.07, -0.5, 0.04));
    })
  });
  return g;
}
export function grandma(opts) {
  opts = opts || {}; const dress = opts.dress || '#b985e0';
  return person({
    hold: opts.hold, pants: '#8a6bb8', shirt: opts.dress || '#c79be8', shoes: '#6b4a8a', hip: 0.34,
    body: b => {
      b.add(cyl(0.26, 0.46, 0.8, dress, 0, -0.2, 0, 18)); const ap = cyl(0.27, 0.45, 0.6, opts.apron || '#fff3f8', 0, -0.05, 0.035, 18); ap.scale.x = 0.72; b.add(ap);
      for (const x of [-0.14, 0, 0.14]) b.add(ball(0.045, '#ff7fa8', x, 0.12, 0.4)); const shawl = cyl(0.2, 0.36, 0.2, opts.shawl || '#ff9fb8', 0, 0.44, 0, 18); b.add(shawl);
    },
    head: h => {
      h.add(ball(0.42, '#f1c3a2', 0, 0, 0)); face(h, { cheek: '#f28f9a' });
      for (const [x, y, z, r] of [[-0.24, 0.24, 0.16, 0.2], [0.24, 0.24, 0.16, 0.2], [0, 0.32, 0.16, 0.2], [-0.3, 0.1, -0.12, 0.22], [0.3, 0.1, -0.12, 0.22], [0, 0.2, -0.2, 0.32], [0, 0.56, -0.08, 0.2]]) h.add(ball(r, '#eceaf2', x, y, z));
      for (const s of [-1, 1]) h.add(torus(0.105, 0.018, Math.PI * 2, '#8a5a2b', s * 0.15, 0.02, 0.42)); h.add(box(0.1, 0.02, 0.02, '#8a5a2b', 0, 0.02, 0.43));
    }
  });
}
// kind: 'mercado' (Seu Zé), 'padaria' (Seu Joaquim), 'feira' (Dona Rosa)
export function shopkeeper(kind) {
  const look = { mercado: ['#2b8a7e', '#2bb6a8'], padaria: ['#d8d2c8', '#fbf7ef'], feira: ['#d6457c', '#ff6f9f'] }[kind] || ['#2b8a7e', '#2bb6a8'];
  return person({
    pants: '#54607a', shirt: look[1], shoes: '#3a3a46', hip: 0.5, skin: kind === 'mercado' ? '#c98d62' : '#efbd96',
    body: b => { b.add(cyl(0.28, 0.36, 0.72, look[1], 0, -0.04, 0, 18)); const ap = cyl(0.29, 0.38, 0.56, look[0], 0, -0.05, 0.03, 18); ap.scale.x = 0.8; b.add(ap); },
    head: h => {
      const skin = kind === 'mercado' ? '#c98d62' : '#efbd96'; h.add(ball(0.42, skin, 0, 0, 0)); face(h, { skin, nose: skin, cheek: kind === 'mercado' ? '#c9705a' : '#f09a86' });
      if (kind === 'feira') { for (const [x, y, z, r] of [[-0.26, 0.16, 0.14, 0.2], [0.26, 0.16, 0.14, 0.2], [0, 0.2, -0.16, 0.34], [-0.34, -0.12, -0.08, 0.2], [0.34, -0.12, -0.08, 0.2]]) h.add(ball(r, '#4a2a1a', x, y, z)); h.add(cyl(0.62, 0.62, 0.05, '#f2cf73', 0, 0.3, 0, 22)); h.add(cyl(0.28, 0.36, 0.26, '#f2cf73', 0, 0.33, 0, 20)); h.add(cyl(0.37, 0.37, 0.07, '#ff6f9f', 0, 0.34, 0, 20)); }
      else {
        for (const s of [-1, 1]) { const m = capsule(0.045, 0.12, kind === 'mercado' ? '#3b2412' : '#8a8a92', s * 0.09, -0.12, 0.41); m.rotation.z = s * 1.25; h.add(m); }
        for (const [x, z] of [[-0.3, -0.12], [0.3, -0.12], [0, -0.26]]) h.add(ball(0.22, kind === 'mercado' ? '#3b2412' : '#a9a9b2', x, 0.06, z));
        if (kind === 'padaria') { h.add(cyl(0.36, 0.36, 0.16, '#ffffff', 0, 0.24, 0, 20)); h.add(ball(0.38, '#ffffff', 0, 0.44, 0).rotateX(0)); } else { h.add(cyl(0.37, 0.39, 0.16, '#2bb6a8', 0, 0.22, 0, 20)); const top = ball(0.37, '#2bb6a8', 0, 0.36, 0); top.scale.y = 0.5; h.add(top); h.add(box(0.44, 0.04, 0.34, '#2b8a7e', 0, 0.22, 0.4)); }
      }
    }
  });
}

export function hen(color) {
  const g = new THREE.Group(), c = color || '#fffaf0', body = new THREE.Group();
  const b = ball(0.34, c, 0, 0.44, 0); b.scale.set(0.92, 0.9, 1.15); body.add(b); const tail = ball(0.2, c, 0, 0.62, -0.36); tail.scale.set(0.5, 1, 0.7); body.add(tail);
  for (const s of [-1, 1]) { const w = ball(0.2, '#efdcc0', s * 0.28, 0.46, -0.02); w.scale.set(0.4, 0.75, 1.1); body.add(w); body.add(cyl(0.025, 0.025, 0.2, '#ff9f1a', s * 0.12, 0, 0, 6)); body.add(box(0.12, 0.03, 0.16, '#ff9f1a', s * 0.12, 0, 0.05)); }
  g.add(bake(body));
  const head = new THREE.Group(); head.position.set(0, 0.76, 0.26); head.add(ball(0.2, c, 0, 0, 0));
  for (const s of [-1, 1]) head.add(ball(0.035, INK, s * 0.12, 0.05, 0.14));
  const beak = cone(0.06, 0.14, '#ffb21a', 0, 0, 0, 8); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.02, 0.24); head.add(beak);
  for (const [y, z] of [[0.2, 0.08], [0.23, 0], [0.19, -0.08]]) head.add(ball(0.065, '#e8332a', 0, y, z)); head.add(ball(0.05, '#e8332a', 0, -0.13, 0.17));
  g.add(bake(head)); g.add(footShadow(0.45)); g.userData = { body, head }; return g;
}
export function cow() {
  const g = new THREE.Group(), body = new THREE.Group();
  const trunk = soft(1.0, 0.95, 1.8, '#ffffff', 0, 0.62, 0, 0.36); body.add(trunk);
  for (const [x, z] of [[-0.32, -0.62], [0.32, -0.62], [-0.32, 0.62], [0.32, 0.62]]) { body.add(cyl(0.14, 0.13, 0.72, '#ffffff', x, 0.1, z, 12)); body.add(cyl(0.15, 0.16, 0.16, '#5b4a44', x, 0, z, 12)); }
  for (const [x, y, z, r] of [[0.46, 1.2, 0.35, 0.3], [0.48, 1.0, -0.45, 0.34], [-0.46, 1.15, 0.05, 0.34], [-0.45, 1.05, -0.7, 0.24], [0.05, 1.52, -0.25, 0.36]]) { const p = ball(r, '#4a3f3c', x, y, z); p.scale.set(Math.abs(x) > 0.2 ? 0.2 : 1, Math.abs(x) > 0.2 ? 1 : 0.2, 1); body.add(p); }
  const ud = ball(0.24, '#ffb3c1', 0, 0.62, -0.42); body.add(ud); for (const [x, z] of [[-0.1, -0.5], [0.1, -0.5], [-0.1, -0.34], [0.1, -0.34]]) body.add(cyl(0.035, 0.03, 0.14, '#ff94a8', x, 0.32, z, 8));
  const tail = cyl(0.035, 0.035, 0.8, '#ffffff', 0, 0.6, -0.95, 8); tail.rotation.x = -0.14; body.add(tail); body.add(ball(0.1, '#4a3f3c', 0, 0.62, -0.9));
  body.add(cyl(0.22, 0.3, 0.5, '#ffffff', 0, 1.1, 0.88, 14)); g.add(bake(body));
  const head = new THREE.Group(); head.position.set(0, 1.62, 1.08);
  head.add(soft(0.62, 0.6, 0.6, '#ffffff', 0, -0.3, 0, 0.24)); head.add(soft(0.56, 0.34, 0.34, '#ffb3c1', 0, -0.36, 0.3, 0.16));
  for (const s of [-1, 1]) {
    head.add(ball(0.05, '#d97f92', s * 0.13, -0.18, 0.47)); const eye = ball(0.075, INK, s * 0.19, 0.1, 0.29); eye.scale.y = 1.3; head.add(eye); head.add(glow(ball(0.025, '#ffffff', s * 0.19 + 0.02, 0.15, 0.35)));
    const ear = ball(0.15, s > 0 ? '#4a3f3c' : '#ffffff', s * 0.38, 0.1, -0.05); ear.scale.set(1.3, 0.65, 0.5); head.add(ear); const horn = cone(0.07, 0.24, '#f0e2c0', s * 0.2, 0.26, -0.08); horn.rotation.z = -s * 0.35; head.add(horn);
  }
  const spot = ball(0.2, '#4a3f3c', 0.2, 0.14, 0.2); spot.scale.set(0.9, 1, 0.5); head.add(spot); head.add(torus(0.28, 0.05, Math.PI * 2, '#e84a3c', 0, -0.36, -0.12).rotateX(1.3)); head.add(ball(0.09, '#ffc93c', 0, -0.52, 0.12));
  g.add(bake(head)); g.add(footShadow(1.4)); g.userData = { body, head }; return g;
}
export function fish(color) {
  const g = new THREE.Group(), c = color || '#ff9f43';   // looks at +x
  const b = ball(0.34, c, 0, 0, 0); b.scale.set(1.45, 0.92, 0.55); g.add(b); const belly = ball(0.3, '#ffe2b8', 0.06, -0.08, 0); belly.scale.set(1.35, 0.75, 0.57); g.add(belly);
  const tail = new THREE.Group(); tail.position.x = -0.42; for (const s of [-1, 1]) { const t = ball(0.17, c, -0.14, s * 0.12, 0); t.scale.set(1.2, 0.6, 0.22); t.rotation.z = -s * 0.7; tail.add(t); }
  const fin = ball(0.16, c, -0.02, 0.3, 0); fin.scale.set(1.3, 0.7, 0.2); g.add(fin);
  for (const s of [-1, 1]) { g.add(ball(0.085, '#ffffff', 0.3, 0.08, s * 0.13)); g.add(ball(0.045, INK, 0.35, 0.09, s * 0.19)); }
  bake(g, { keep: [tail] }); g.add(bake(tail)); g.userData = { tail }; return g;
}
export function car(color) {
  const g = new THREE.Group();   // looks at +x
  g.add(soft(2.1, 0.55, 1.05, color, 0, 0.24, 0, 0.2)); g.add(soft(1.15, 0.55, 0.92, color, -0.12, 0.7, 0, 0.2)); g.add(glow(soft(1.17, 0.3, 0.8, '#bfe6f7', -0.12, 0.8, 0, 0.08))); g.add(soft(0.9, 0.31, 0.94, '#8fc4de', -0.12, 0.8, 0, 0.08));
  for (const [x, z] of [[-0.62, 0.5], [0.62, 0.5], [-0.62, -0.5], [0.62, -0.5]]) { const w = cyl(0.25, 0.25, 0.18, '#2c2c34', 0, 0, 0, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.25, z); g.add(w); const k = cyl(0.12, 0.12, 0.2, '#e8e8ee', 0, 0, 0, 10); k.rotation.x = Math.PI / 2; k.position.set(x, 0.25, z); g.add(k); }
  for (const z of [-0.32, 0.32]) { g.add(glow(ball(0.1, '#fff3b8', 1.02, 0.55, z))); g.add(glow(ball(0.08, '#ff5a4a', -1.03, 0.55, z))); }
  bake(g); const s = footShadow(1.3); s.scale.set(1.45, 0.85, 1); g.add(s); return g;
}

// ---------- moving ----------
export function walk(c, t) {
  const u = c.userData, k = Math.sin(t * 13);
  u.legs[0].rotation.x = k * 0.85; u.legs[1].rotation.x = -k * 0.85; u.arms[0].rotation.x = -k * 0.7; u.arms[1].rotation.x = k * 0.25;
  c.position.y = u.baseY + Math.abs(Math.cos(t * 13)) * 0.09; u.head.rotation.z = k * 0.05; u.shadow.position.y = 0.03 - (c.position.y - u.baseY);
}
export function idle(c, t) {
  const u = c.userData; u.legs.forEach(l => { l.rotation.x = 0; }); u.arms[0].rotation.x = Math.sin(t * 2) * 0.06; u.arms[1].rotation.x = -Math.sin(t * 2) * 0.06;
  c.position.y = u.baseY; u.head.rotation.z = Math.sin(t * 1.3) * 0.04; u.head.rotation.x = 0; u.body.scale.y = 1 + Math.sin(t * 2.4) * 0.012; u.shadow.position.y = 0.03;
}
// reaching for something, k from 0 to 1 and back
export function reach(c, k) { const u = c.userData; u.arms.forEach(a => { a.rotation.x = -1.7 * k; }); u.head.rotation.x = 0.18 * k; c.position.y = u.baseY + Math.sin(k * Math.PI) * 0.08; }
// a jump with both arms up, k from 0 to 1
export function cheer(c, k) { const u = c.userData, j = Math.abs(Math.sin(k * Math.PI * 3)); c.position.y = u.baseY + j * 0.42; u.arms[0].rotation.set(0, 0, -2.6); u.arms[1].rotation.set(0, 0, 2.6); u.legs.forEach((l, i) => { l.rotation.x = (i ? 1 : -1) * j * 0.4; }); u.shadow.position.y = 0.03 - (c.position.y - u.baseY); if (k >= 1) u.arms.forEach(a => a.rotation.set(0, 0, 0)); }
export function waveHand(c, t) { const u = c.userData; u.arms[0].rotation.x = 0; u.arms[0].rotation.z = -2.5 + Math.sin(t * 8) * 0.35; }

export const BUILD = { cook, grandma, hen, cow, fish, car: () => car('#e84a3c'), mercado: () => shopkeeper('mercado'), padaria: () => shopkeeper('padaria'), feira: () => shopkeeper('feira') };
window.Characters3D = { get names() { return Object.keys(BUILD); }, build: n => BUILD[n]() };
