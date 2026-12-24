/* Mão na Massa — the family that comes to eat, in 3D (spec docs/specs/mao-na-massa-mesa-3d.md, rule R1).
   Same way of building as characters3d.js: standing on y = 0, looking at +z. relative(id, { hold }) uses the ids of dados.FAMILIA;
   hold(arm) adds what the right hand carries. teste/personagens3d.test.js checks each one. */
import { soft, cyl, ball, cone, capsule, torus, box } from './stage3d.js';
import { person, face, cook, grandma, BUILD } from './characters3d.js';

const SKIN = '#f3c19a', BROWN = '#6b3e1f', DARK = '#3b2412', GREY = '#eceaf2';
const locks = (h, color, list) => list.forEach(([x, y, z, r]) => h.add(ball(r, color, x, y, z)));
const shirt = (b, color, low) => b.add(cyl(0.25, low || 0.34, 0.7, color, 0, -0.03, 0, 18));
const glasses = h => { for (const s of [-1, 1]) h.add(torus(0.1, 0.013, Math.PI * 2, '#8a8a99', s * 0.15, 0.02, 0.42)); h.add(box(0.1, 0.02, 0.02, '#8a8a99', 0, 0.02, 0.43)); };
const moustache = (h, color) => { for (const s of [-1, 1]) { const m = capsule(0.045, 0.12, color, s * 0.09, -0.1, 0.41); m.rotation.z = s * 1.25; h.add(m); } };

const LOOK = {
  mamae: { pants: '#7a4a86', shirt: '#ff5e9c', shoes: '#b03a6c', hip: 0.46,
    body: b => { b.add(cyl(0.24, 0.44, 0.84, '#ff5e9c', 0, -0.16, 0, 20)); b.add(cyl(0.29, 0.3, 0.07, '#ffffff', 0, 0.26, 0, 20)); for (let i = 0; i < 5; i++) b.add(ball(0.035, '#ffe08a', (i - 2) * 0.07, 0.6 - Math.abs(i - 2) * -0.02, 0.24)); },
    head: h => { h.add(ball(0.42, SKIN, 0, 0, 0)); face(h, { cheek: '#f48a94' }); h.add(ball(0.42, BROWN, 0, 0.06, -0.09)); locks(h, BROWN, [[-0.22, 0.28, 0.16, 0.19], [0.1, 0.32, 0.18, 0.2], [0.3, 0.2, 0.1, 0.16], [-0.36, 0.02, -0.04, 0.17], [0.36, 0.02, -0.04, 0.17], [-0.38, -0.22, -0.08, 0.16], [0.38, -0.22, -0.08, 0.16], [-0.34, -0.42, -0.1, 0.14], [0.34, -0.42, -0.1, 0.14], [0, -0.26, -0.26, 0.26]]); h.add(ball(0.08, '#ffd34d', 0.36, 0.26, 0.16)); } },
  papai: { pants: '#3a4a66', shirt: '#3aa0e8', shoes: '#4a3a30', hip: 0.52,
    body: b => { shirt(b, '#3aa0e8', 0.36); for (const s of [-1, 1]) b.add(soft(0.14, 0.06, 0.1, '#ffffff', s * 0.09, 0.58, 0.18, 0.02)); for (let i = 0; i < 3; i++) b.add(ball(0.026, '#ffffff', 0, 0.46 - i * 0.16, 0.285 + i * 0.022)); },
    head: h => { h.add(ball(0.42, '#eab38a', 0, 0, 0)); face(h, { skin: '#eab38a', nose: '#e0a27a' }); h.add(ball(0.41, DARK, 0, 0.07, -0.08)); locks(h, DARK, [[-0.24, 0.28, 0.12, 0.17], [0, 0.34, 0.14, 0.18], [0.24, 0.28, 0.12, 0.17], [-0.12, 0.4, 0, 0.16], [0.14, 0.4, 0, 0.16]]); moustache(h, DARK); } },
  'vovo-o': { pants: '#6b5a48', shirt: '#2bb673', shoes: '#4a3a30', hip: 0.44,
    body: b => { shirt(b, '#ffffff'); const v = cyl(0.265, 0.36, 0.6, '#2bb673', 0, -0.04, 0, 18); b.add(v); const bow = [-1, 1].map(s => ball(0.075, '#e84a3c', s * 0.08, 0.56, 0.26)); b.add(...bow, ball(0.04, '#c0392b', 0, 0.56, 0.3)); },
    head: h => { h.add(ball(0.42, '#f1c3a2', 0, 0, 0)); face(h, { cheek: '#f28f9a' }); locks(h, GREY, [[-0.38, 0.06, -0.06, 0.15], [0.38, 0.06, -0.06, 0.15], [-0.32, -0.02, -0.22, 0.17], [0.32, -0.02, -0.22, 0.17], [0, -0.06, -0.32, 0.2]]); glasses(h); moustache(h, GREY); } },
  irmao: { pants: '#3f6fb0', shirt: '#ffd34d', shoes: '#e84a3c', hip: 0.42,
    body: b => { shirt(b, '#ffd34d'); b.add(cyl(0.305, 0.325, 0.12, '#e84a3c', 0, 0.12, 0, 20)); },
    head: h => { h.add(ball(0.42, SKIN, 0, 0, 0)); face(h); locks(h, '#8a4b20', [[-0.3, 0.1, 0.14, 0.14], [0.3, 0.1, 0.14, 0.14], [0, 0.02, -0.2, 0.32]]); const cap = ball(0.44, '#e84a3c', 0, 0.2, -0.04); cap.scale.y = 0.72; h.add(cap); h.add(soft(0.5, 0.05, 0.3, '#c0392b', 0, 0.25, 0.42, 0.02)); h.add(ball(0.05, '#ffffff', 0, 0.52, -0.04)); } },
  irma: { pants: '#ffffff', shirt: '#8e6bff', shoes: '#ff5e9c', hip: 0.42,
    body: b => { b.add(cyl(0.24, 0.42, 0.74, '#8e6bff', 0, -0.1, 0, 20)); b.add(cyl(0.4, 0.43, 0.08, '#ffc93c', 0, -0.1, 0, 20)); b.add(ball(0.07, '#ffc93c', 0, 0.3, 0.29)); },
    head: h => { h.add(ball(0.42, SKIN, 0, 0, 0)); face(h, { cheek: '#f48a94' }); h.add(ball(0.42, '#a0522d', 0, 0.06, -0.08)); locks(h, '#a0522d', [[-0.2, 0.3, 0.15, 0.18], [0.2, 0.3, 0.15, 0.18], [0, 0.35, 0.14, 0.17], [-0.52, 0.08, -0.06, 0.18], [0.52, 0.08, -0.06, 0.18], [-0.58, -0.12, -0.06, 0.14], [0.58, -0.12, -0.06, 0.14]]); for (const s of [-1, 1]) h.add(ball(0.09, '#ff5e9c', s * 0.42, 0.16, -0.02)); } },
  bebe: { pants: '#7fd3ff', shirt: '#7fd3ff', shoes: '#ffffff', hip: 0.26,
    body: b => { b.add(ball(0.33, '#7fd3ff', 0, 0.22, 0)); b.add(cyl(0.22, 0.3, 0.4, '#7fd3ff', 0, 0.2, 0, 18)); const bib = ball(0.24, '#ffffff', 0, 0.36, 0.2); bib.scale.set(0.9, 0.85, 0.5); b.add(bib); b.add(ball(0.05, '#ff8fb8', 0, 0.36, 0.32)); },
    head: h => { h.add(ball(0.45, '#f8cdaa', 0, 0, 0)); face(h, { r: 0.45, skin: '#f8cdaa', nose: '#efb692', cheek: '#ff9aa8' }); h.add(ball(0.1, '#a0522d', 0, 0.43, 0.08)); const curl = torus(0.08, 0.03, Math.PI * 1.5, '#a0522d', 0.05, 0.53, 0.1); h.add(curl); } }
};
export function relative(id, opts) {
  opts = opts || {};
  if (id === 'eu') return cook({ basket: false, hold: opts.hold });
  if (id === 'vovo-a') return grandma({ dress: '#8e6bff', apron: '#efe6ff', shawl: '#ffc93c', hold: opts.hold });   // not to be taken for Dona Cida
  return person(Object.assign({ hold: opts.hold }, LOOK[id] || LOOK.irmao));
}
['mamae', 'papai', 'vovo-a', 'vovo-o', 'irmao', 'irma', 'bebe'].forEach(id => { BUILD[id] = () => relative(id); });
