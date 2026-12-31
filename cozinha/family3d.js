/* Mão na Massa — the family that comes to eat, in 3D (spec docs/specs/mao-na-massa-mesa-3d.md, rule R1).
   Same way of building as characters3d.js: standing on y = 0, looking at +z. relative(id, { hold }) uses the ids of dados.FAMILIA;
   hold(arm) adds what the right hand carries. teste/personagens3d.test.js checks each one. */
import { soft, cyl, torus, box } from './stage3d.js';
import * as People from './people3d.js';
import { person, skull, cook, grandma, BUILD, orb, dome, turned, pill, locks, hoop, wide, onto, cloth, buttons, bow, shirtOf, dressOf, spectacles, moustache } from './characters3d.js';

const SKIN = '#f3c19a', BROWN = '#6b3e1f', DARK = '#3b2412', GREY = '#eceaf2';
// the cap of hair over the top and the back of the head
const cap = (h, color, y, z, sx, sy, sz) => h.add(orb(0.42, color, 0, y == null ? 0.06 : y, z == null ? -0.075 : z, sx || 1.07, sy || 1.01, sz || 1.03, [18, 12]));
const ring = (points, y, color, t) => hoop(wide(points, y) + 0.006, t || 0.022, color, y);

const MAMAE = dressOf(0.44, -0.17), PAPAI = shirtOf(0.36), VOVO = shirtOf(0.345), IRMAO = shirtOf(0.335), IRMA = dressOf(0.42, -0.11);
const BEBE = [[0, -0.1], [0.2, -0.1], [0.31, 0], [0.345, 0.16], [0.325, 0.33], [0.262, 0.5], [0.215, 0.6], [0.12, 0.655], [0, 0.66]];
const LOOK = {
  mamae: { pants: '#f3c19a', shirt: '#ff5e9c', shoes: '#b03a6c', hip: 0.46, sleeve: 'short', cuff: '#ffffff',
    body: b => {
      b.add(turned(MAMAE, '#ff5e9c'), ring(MAMAE, 0.27, '#ffffff', 0.03), turned([[MAMAE[2][0] + 0.004, -0.13], [MAMAE[2][0] + 0.012, -0.09]], '#ffb3d0'));
      for (let i = -3; i <= 3; i++) b.add(orb(0.03, '#fff3d6', ...onto(MAMAE, i * 0.26, 0.565 - Math.cos(i * 0.5) * 0.045, 0.012), 1, 1, 1, [8, 5]));   // the necklace
    },
    head: h => {
      skull(h, { cheek: '#f48a94', hair: '#52301a', lashes: true }); cap(h, BROWN);
      locks(h, BROWN, [[-0.25, 0.29, 0.16, 0.17], [-0.04, 0.35, 0.17, 0.18, 1.3, 0.95, 1], [0.2, 0.33, 0.14, 0.19], [0, 0.32, -0.12, 0.2], [0.36, 0.16, 0.06, 0.15], [-0.37, 0.1, 0.0, 0.15], [-0.385, -0.12, -0.06, 0.155], [0.385, -0.12, -0.06, 0.155], [-0.38, -0.32, -0.1, 0.15], [0.38, -0.32, -0.1, 0.15], [-0.31, -0.44, -0.12, 0.115], [0.31, -0.44, -0.12, 0.115], [0, -0.26, -0.27, 0.27], [-0.2, -0.4, -0.24, 0.155], [0.2, -0.4, -0.24, 0.155]]);
      h.add(orb(0.075, '#ffd34d', 0.35, 0.27, 0.17), orb(0.035, '#ff9f1a', 0.35, 0.27, 0.235));
    } },
  papai: { pants: '#3a4a66', shirt: '#3aa0e8', shoes: '#4a3a30', hip: 0.52, skin: '#eab38a', cuff: '#ffffff', sole: '#2e221b',
    body: b => {
      b.add(turned(PAPAI, '#3aa0e8'), ring(PAPAI, 0.0, '#2f3b52', 0.03), orb(0.04, '#ffd34d', ...onto(PAPAI, 0, 0.0, 0.03), 1, 0.9, 0.5)); buttons(b, PAPAI, '#ffffff', [0.16, 0.3, 0.44], 0.026);
      for (const s of [-1, 1]) { const c = orb(0.085, '#ffffff', s * 0.085, 0.6, 0.19, 1.25, 0.42, 0.85); c.rotation.set(0.5, 0, s * 0.55); b.add(c); }
    },
    head: h => {
      skull(h, { skin: '#eab38a', hair: DARK }); cap(h, DARK, 0.075, -0.07, 1.05, 1.0, 1.02);
      locks(h, DARK, [[-0.25, 0.28, 0.13, 0.16], [-0.02, 0.35, 0.16, 0.17, 1.3, 0.9, 1], [0.24, 0.28, 0.13, 0.16], [-0.12, 0.41, 0, 0.15], [0.14, 0.41, 0, 0.15], [-0.39, 0.06, 0.05, 0.09, 0.7, 1.5, 1], [0.39, 0.06, 0.05, 0.09, 0.7, 1.5, 1]]); moustache(h, DARK);
    } },
  'vovo-o': { pants: '#6b5a48', shirt: '#ffffff', shoes: '#4a3a30', hip: 0.44, skin: '#f1c3a2', cuff: '#e6e6ee', sole: '#2e221b',
    body: b => {
      b.add(turned(VOVO, '#ffffff'), cloth(VOVO, -0.04, 0.5, '#2bb673', Math.PI * 2 - 0.5, 0.014), cloth(VOVO, -0.04, 0.5, '#239a61', 0.5, 0.006)); buttons(b, VOVO, '#ffd34d', [0.08, 0.2, 0.32], 0.026);
      b.add(bow('#e84a3c', 0, 0.565, wide(VOVO, 0.565) + 0.05, 0.75));
    },
    head: h => {
      skull(h, { skin: '#f1c3a2', cheek: '#f28f9a', hair: '#c9c6d2' });
      locks(h, GREY, [[-0.39, 0.07, -0.05, 0.15], [0.39, 0.07, -0.05, 0.15], [-0.33, 0.0, -0.22, 0.17], [0.33, 0.0, -0.22, 0.17], [0, -0.04, -0.33, 0.2], [-0.18, -0.12, -0.32, 0.15], [0.18, -0.12, -0.32, 0.15]]); spectacles(h, '#8a8a99'); moustache(h, GREY);
    } },
  irmao: { pants: '#3f6fb0', shirt: '#ffd34d', shoes: '#e84a3c', hip: 0.42, sleeve: 'short', cuff: '#e84a3c', sole: '#ffffff', socks: '#ffffff',
    body: b => { b.add(turned(IRMAO, '#ffd34d'), cloth(IRMAO, 0.12, 0.24, '#e84a3c', Math.PI * 2, 0.008), cloth(IRMAO, 0.27, 0.31, '#ffffff', Math.PI * 2, 0.008), hoop(0.19, 0.03, '#e84a3c', 0.625)); },
    head: h => {
      skull(h, { hair: '#6e3a17', freckles: true }); locks(h, '#8a4b20', [[-0.31, 0.12, 0.15, 0.13], [0.31, 0.12, 0.15, 0.13], [-0.13, 0.19, 0.3, 0.11], [0.1, 0.2, 0.3, 0.11], [0, 0.02, -0.2, 0.32], [-0.27, -0.12, -0.24, 0.15], [0.27, -0.12, -0.24, 0.15]]);
      h.add(dome(0.42, '#e84a3c', 0, 0.2, -0.04, 1.06, 0.8, 1.06), turned([[0.43, 0.185], [0.452, 0.2], [0.456, 0.235], [0.446, 0.27]], '#c0392b', 0, 0, -0.04, 0, 24), soft(0.5, 0.05, 0.32, '#c0392b', 0, 0.25, 0.43, 0.022), orb(0.05, '#ffffff', 0, 0.535, -0.04));
    } },
  irma: { pants: '#ffffff', shirt: '#8e6bff', shoes: '#ff5e9c', hip: 0.42, sleeve: 'short', cuff: '#ffc93c', sole: '#ffffff', socks: '#ffffff',
    body: b => { b.add(turned(IRMA, '#8e6bff'), turned([[IRMA[2][0] + 0.004, -0.08], [IRMA[2][0] + 0.014, -0.02]], '#ffc93c'), ring(IRMA, 0.3, '#ffc93c', 0.026), bow('#ffc93c', 0, 0.3, -wide(IRMA, 0.3) - 0.03, 0.9, Math.PI)); b.add(orb(0.06, '#ffc93c', ...onto(IRMA, 0, 0.46, 0.006), 1, 1, 0.5)); for (const s of [-1, 1]) { const c = orb(0.085, '#ffffff', s * 0.085, 0.6, 0.19, 1.25, 0.42, 0.85); c.rotation.set(0.5, 0, s * 0.55); b.add(c); } },
    head: h => {
      skull(h, { cheek: '#f48a94', hair: '#7d3f22', lashes: true }); cap(h, '#a0522d');
      locks(h, '#a0522d', [[-0.24, 0.31, 0.15, 0.17], [0.0, 0.365, 0.16, 0.18, 1.3, 0.95, 1], [0.24, 0.31, 0.15, 0.17], [0, 0.33, -0.12, 0.2], [-0.38, 0.1, 0.02, 0.13], [0.38, 0.1, 0.02, 0.13], [-0.56, 0.1, -0.06, 0.19, 1, 1.1, 1], [0.56, 0.1, -0.06, 0.19, 1, 1.1, 1], [-0.6, -0.12, -0.06, 0.15], [0.6, -0.12, -0.06, 0.15], [-0.6, -0.3, -0.06, 0.1], [0.6, -0.3, -0.06, 0.1]]);
      for (const s of [-1, 1]) h.add(bow('#ff5e9c', s * 0.44, 0.2, 0.03, 0.55, s * 0.9));
    } },
  bebe: { pants: '#7fd3ff', shirt: '#7fd3ff', shoes: '#ffffff', hip: 0.26, skin: '#f8cdaa', cuff: '#ffffff', sole: '#d9f1ff',
    body: b => { b.add(turned(BEBE, '#7fd3ff'), cloth(BEBE, 0.3, 0.6, '#ffffff', 1.5, 0.012), orb(0.05, '#ff8fb8', ...onto(BEBE, 0, 0.42, 0.016), 1, 1, 0.5)); buttons(b, BEBE, '#ffffff', [0.02, 0.14], 0.028); },
    head: h => { skull(h, { r: 0.45, skin: '#f8cdaa', cheek: '#ff9aa8', hair: '#a0522d', brows: false, teeth: false }); h.add(orb(0.1, '#a0522d', 0, 0.44, 0.08, 1.1, 0.8, 1.1)); const curl = torus(0.08, 0.032, Math.PI * 1.5, '#a0522d', 0.05, 0.545, 0.1); h.add(curl, orb(0.034, '#a0522d', 0.05, 0.625, 0.1)); } }
};
export function relative(id, opts) {
  opts = opts || {};
  if (id === 'eu') return cook({ basket: false, hold: opts.hold });
  if (id === 'vovo-a') return grandma({ dress: '#8e6bff', apron: '#efe6ff', shawl: '#ffc93c', hold: opts.hold });   // not to be taken for Dona Cida
  return People.make(id, { hold: opts.hold }) || person(Object.assign({ hold: opts.hold }, LOOK[id] || LOOK.irmao));
}
['mamae', 'papai', 'vovo-a', 'vovo-o', 'irmao', 'irma', 'bebe'].forEach(id => { BUILD[id] = () => relative(id); });
