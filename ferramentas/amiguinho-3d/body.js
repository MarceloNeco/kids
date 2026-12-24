// The one body every upright plush shares (so each outfit is modelled once), in studio units: floor y = 0, facing +z. Same proportions as the sample the owner approved.
import { ell, cap, su, sd, ss, both, box, bumps, tube, THREE, hex, along, len } from './sdf.js';
export const EYE = { x: .262, y: 1.985, r: .142 }, HEADY = 1.98;
export const muzzle = (M, p) => su(ell(p, [0, M.y, M.z], [.25 * M.w, .19 * M.h, .23]), su(ell(p, [-.105 * M.w, M.y - .045, M.z + .09], [.15 * M.w, .13 * M.h, .15]), ell(p, [.105 * M.w, M.y - .045, M.z + .09], [.15 * M.w, .13 * M.h, .15]), .05), .10);
export const skull0 = p => { let d = ell(p, [0, HEADY, .02], [.70, .61, .59]); for (const k of [1, -1]) d = su(d, ell(p, [k * .38, 1.76, .20], [.33, .29, .33]), .25); return d; };
export const surfOf = f => (x, y) => { let z = 1.3; for (let i = 0; i < 90; i++) { const d = f([x, y, z]); if (d < .001) break; z -= d * .7; } return z; };
export const torso = p => su(ell(p, [0, .78, 0], [.55, .58, .47]), ell(p, [0, 1.16, -.01], [.40, .36, .36]), .25);
export const SHO = k => [k * .40, 1.22, .04], ELB = k => [k * .70, .80, .24], HAND = k => [k * .74, .73, .28];
export const arm = (p, k) => su(cap(p, SHO(k), ELB(k), .17, .18), ell(p, HAND(k), [.195, .21, .20], k * .5), .10);
export const FOOT = k => [k * .38, .22, .40];
export const leg = (p, k) => su(su(ell(p, [k * .33, .40, .10], [.27, .34, .30]), ell(p, [k * .37, .17, .30], [.24, .17, .36]), .12), ell(p, [k * .38, .25, .52], [.215, .225, .15]), .08);
export const armT = (p, k) => along(p, SHO(k), ELB(k));
export const OCC = {
  head: [[0, 1.98, 0, .58], [-.33, 1.76, .16, .28], [.33, 1.76, .16, .28], [0, 1.78, .62, .17]],
  torso: [[0, .78, 0, .49], [0, 1.18, 0, .33]],
  arms: [[-.55, 1.0, .14, .15], [.55, 1.0, .14, .15], [-.74, .74, .27, .18], [.74, .74, .27, .18]],
  legs: [[-.34, .38, .1, .26], [.34, .38, .1, .26], [-.38, .18, .38, .17], [.38, .18, .38, .17]] };
export const ALL = [...OCC.head, ...OCC.torso, ...OCC.arms, ...OCC.legs];
export const B = { // boxes to mesh
  arm: k => k > 0 ? [[.1, .35, -.35], [1.12, 1.6, .68]] : [[-1.12, .35, -.35], [-.1, 1.6, .68]],
  leg: k => k > 0 ? [[-.05, -.06, -.4], [.8, .9, .88]] : [[-.8, -.06, -.4], [.05, .9, .88]], torso: [[-.75, .02, -.7], [.75, 1.7, .7]] };
// kinds of coat: length and density of the strands, and how much the skin bulges (wool)
export const COAT = { short: { l: .085, d: 88 }, wool: { l: .055, d: 60, w: .11, s: .21 }, long: { l: .13, d: 78 } };
const PAD = k => p => { const f = ss(.5, .58, p[2]); return Math.max(1 - ss(.10, .135, len(p[0] - k * .38, (p[1] - .20) * 1.05)), ...[[-.115, .355], [0, .392], [.115, .355]].map(t => 1 - ss(.034, .05, len(p[0] - k * .38 - t[0], p[1] - t[1])))) * f; };
export const tummy = p => (1 - ss(.27, .32, len(p[0], (p[1] - .78) * .88))) * ss(.1, .25, p[2]);
// marks(p, where) → 0..1 dark/coloured mark; light(p, where) → extra light part
export function bodyLayers(coat, o = {}) {
  const C = COAT[coat], wool = (p, f) => C.w ? f - bumps(p, C.s, C.w) * .55 : f, mk = o.mark || (() => 0), li = o.light || (() => 0), belly = o.belly === undefined ? 1 : o.belly, acc = o.accent || (() => 0), pads = o.pads === undefined ? 1 : o.pads;
  const part = (f, b, s, look) => ({ fur: 1, tint: 1, f: p => wool(p, f(p)), b0: b[0], b1: b[1], s, dens: C.d, look });
  const T = part(torso, B.torso, .026, p => { const t = tummy(p) * belly; return { m: [Math.max(t, li(p, 'torso')), acc(p, 'torso'), mk(p, 'torso') * (1 - t)], l: C.l * (1 - .3 * t), comb: [p[0] * .5, -.8, .1] }; });
  const Ar = k => part(p => arm(p, k), B.arm(k), .023, p => ({ m: [li(p, 'arm'), acc(p, 'arm'), mk(p, 'arm')], l: C.l * .92, comb: [k * .35, -.75, .1] }));
  const L = both(k => part(p => leg(p, k), B.leg(k), .022, p => { const q = PAD(k)(p) * pads; return { m: [li(p, 'leg') * (1 - q), Math.max(q, acc(p, 'leg')), mk(p, 'leg') * (1 - q)], l: C.l * .85 * (1 - .8 * q), comb: [k * .2, -.55, .35], dark: 1 }; }));
  return { torso: { parts: [T], occ: ALL }, legs: { parts: L, occ: ALL }, 'arm-l': { parts: [Ar(-1)], occ: ALL }, 'arm-r': { parts: [Ar(1)], occ: ALL } };
}
export { box, tube, THREE, hex };
