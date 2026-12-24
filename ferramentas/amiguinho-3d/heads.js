// The heads: one per animal, on the shared skull (so hats and glasses fit everybody). Masks: red = light part, green = accent (inner ear…), blue = mark.
import { ell, cap, su, sd, ss, both, flat, bumps, tube, THREE, hex, mixc, len, mix, cl, box } from './sdf.js';
import { EYE, ALL, OCC, COAT, skull0, muzzle, surfOf } from './body.js';
const inside = (d, a) => 1 - ss(-a, a, d);
const DARK = '#33191a';
export function head(o) {
  const M = o.muz || { y: 1.78, z: .60, w: 1, h: 1 }, C = COAT[o.coat || 'short'], L = o.len || C.l, mz = p => o.noMuzzle ? 9 : muzzle(M, p), skull = p => su(skull0(p), mz(p), .09), surf = surfOf(skull);
  const eyes = both(k => [k * EYE.x, EYE.y, surf(k * EYE.x, EYE.y) - EYE.r * .42]), dent = p => Math.min(...eyes.map(e => len(p[0] - e[0], p[1] - e[1], p[2] - e[2]) - EYE.r));
  const ear = o.ear || (() => 9), earIn = o.earIn || (() => 0), mk = o.mark || (() => 0), li = o.light || (() => 0);
  const f = p => { let d = skull(p); if (C.w && !o.bare) d -= bumps(p, C.s, C.w) * ss(.0, .16, dent(p)) * ss(-.02, .12, mz(p)) * (o.woolAt ? o.woolAt(p) : 1); d = su(d, Math.min(ear(p, 1), ear(p, -1)), o.earK || .07); if (o.more) d = o.more(p, d); return sd(d, dent(p), .04); };
  const fur = { fur: 1, tint: 1, f, b0: [-(o.wide || 1.15), 1.1, -.75], b1: [o.wide || 1.15, o.top || 2.85, 1.3], s: o.s || .023, dens: o.dens || C.d, look: p => {
    const mu = 1 - ss(-.01, .05, mz(p)), e = earIn(p), ed = ss(0, .1, dent(p)), x = p[0], y = p[1] - 1.85, d = len(x, y) || 1, face = o.face ? o.face(p) : 0, lt = Math.max(mu * (o.lightMuzzle === undefined ? 1 : o.lightMuzzle), li(p));
    return { m: [lt * (1 - e), e, mk(p) * (1 - mu * (o.markOver ? 0 : 1)) * (1 - e)], l: L * (1 - .78 * Math.max(mu, inside(muzzle({ ...M, w: M.w * 1.06, h: M.h * 1.22 }, p), .07) * (o.noMuzzle ? 0 : 1))) * (1 - .6 * e) * (1 - .7 * face) * (.35 + .65 * ed), comb: [x / d * .7, y / d * .6 - .25, -.1] }; } };
  const nose = hex(o.nose || DARK), thread = hex(o.thread || DARK), ny = M.y + .075 * M.h, nz = surf(0, ny) - .012, at = (x, y, e = .012) => [x, y, surf(x, y) + e], S = [];
  if (!o.noNose) S.push({ f: o.noseShape ? p => o.noseShape(p, ny, nz) : p => su(ell(p, [0, ny + .018, nz], [.098, .048, .055]), ell(p, [0, ny - .015, nz], [.05, .05, .05]), .06), b0: [-.3, ny - .2, nz - .2], b1: [.3, ny + .2, nz + .2], s: .008, gloss: .3, kind: 2, look: () => ({ c: nose }) });
  const m0 = ny - .055, m1 = M.y - .045 * M.h - .03, t = (...q) => S.push({ geo: tube(q.map(a => at(...a, .03)), .0105), gloss: .05, look: () => ({ c: thread }) });
  if (!o.noMouth) { if (!o.noNose) t([0, m0], [0, (m0 + m1) / 2], [0, m1]); for (const k of [1, -1]) t([0, m1], [k * .05 * M.w, m1 - .034], [k * .11 * M.w, m1 - .026], [k * .155 * M.w, m1 + .012]); }
  if (!o.noBrow) for (const k of [1, -1]) { const bx = k * (EYE.x + .015), by = EYE.y + EYE.r + .115; S.push({ geo: tube([at(bx - k * .07, by + .004, .085), at(bx, by + .032, .09), at(bx + k * .07, by - .004, .085)], .0125), gloss: .05, kind: 2, look: () => ({ c: thread }) }); }
  const occ = [...ALL, ...(o.occ || [])];
  if (o.smile) S.push({ geo: tube([-.13, -.07, 0, .07, .13].map(x => [x, 1.755 - .05 * Math.cos(x * 11), surf0(x, 1.72) + .08]), .016), gloss: .1, look: () => ({ c: hex('#2a6f96') }) });
  const layers = { head: { parts: [fur, ...(o.screen || [])], occ }, face: { parts: [{ ...fur, look: undefined, fur: 0, hidden: 1, tint: 1 }, ...S, ...(o.solid || [])], occ } };
  if (o.behind) layers.mane = { parts: o.behind, occ: [...OCC.torso, ...OCC.head] };
  if (o.front) layers.front = { parts: o.front, occ };
  return layers;
}
const roundEar = (r = .24, x = .53, y = 2.42) => (p, k) => sd(ell(p, [k * x, y, -.02], [r, r, .12]), ell(p, [k * (x + .01), y - .01, .13], [r * .63, r * .63, .10]), .06);
const roundIn = (r = .24, x = .54, y = 2.41) => p => Math.max(...both(k => 1 - ss(r * .42, r * .7, len(p[0] - k * x, p[1] - y)))) * ss(-.02, .05, p[2]);
const inCap = (p, a, b, r1, r2) => 1 - ss(-.03, .03, cap([p[0], p[1], 0], [...a, 0], [...b, 0], r1, r2));
export const RAINBOW = ['#f58fb4', '#f9b26f', '#f7df76', '#8fdcae', '#86bff2', '#b99af0'];
// locks of yarn-like hair: each lock is a fat tapering tube with strands along it
export const lock = (pts, r, color, tip = .25) => { const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = 48, G = new THREE.TubeGeometry(C, n, 1, 18), P = G.attributes.position, N = G.attributes.normal, dir = []; for (let i = 0; i <= n; i++) { const c = C.getPointAt(i / n), t = C.getTangentAt(i / n), u = i / n, w = r * Math.pow(Math.sin(Math.PI * Math.min(1, u * .86 + .14)), .55) * mix(1, tip + .6, u); for (let j = 0; j <= 18; j++) { const q = i * 19 + j; P.setXYZ(q, c.x + N.getX(q) * w, c.y + N.getY(q) * w, c.z + N.getZ(q) * w); dir.push([t.x, t.y, t.z, j / 18]); } } let q = 0; const col = hex(color); return { geo: G, kind: 4, gloss: .02, look: () => { const v = dir[q++]; return { c: col, dir: v.slice(0, 3), dark: v[3] }; } }; };
export const HEADS = {
  urso: () => head({ ear: roundEar(), earIn: roundIn() }),
  panda: () => head({ ear: roundEar(.25), earIn: () => 0, mark: p => Math.max(...both(k => Math.max(1 - ss(.0, .05, ell(p, [k * .275, 1.955, .55], [.215, .25, .4], -k * .5)), ss(2.24, 2.32, p[1]) * ss(.33, .40, Math.abs(p[0]))))) }),
  cachorro: () => { const flap = (p, k) => { const q = [p[0], p[1], p[2]], w = ell(q, [k * .80, 1.90, .16], [.145, .36, .25], k * .14); return su(w, cap(q, [k * .52, 2.42, .0], [k * .76, 2.16, .10], .10, .15), .16); }; return head({ muz: { y: 1.78, z: .64, w: 1.12, h: 1.08 }, light: p => (1 - ss(.06, .12, Math.abs(p[0]) - .06 * ss(2.4, 1.9, p[1]))) * ss(1.8, 1.9, p[1]) * ss(.0, .15, p[2]),
    earK: .05, ear: flap, mark: p => Math.max(...both(k => 1 - ss(-.01, .04, flap(p, k)))), occ: [[.80, 1.95, .14, .19], [-.80, 1.95, .14, .19]] }); },
  ovelha: () => { const face = p => 1 - ss(-.06, .03, ell(p, [0, 1.86, .42], [.44, .37, .5])); return head({ coat: 'wool', len: .05, top: 3.0, nose: '#e58aa0', thread: '#5a3a3c', muz: { y: 1.79, z: .56, w: .92, h: .9 }, face, light: p => face(p), woolAt: p => 1 - face(p),
    more: (p, d) => { let t = d; for (const [x, y, z, r] of [[0, 2.55, .22, .20], [-.22, 2.50, .24, .17], [.22, 2.50, .24, .17], [-.10, 2.40, .44, .14], [.12, 2.41, .43, .14]]) t = su(t, len(p[0] - x, p[1] - y, p[2] - z) - r, .05); return t; },
    earK: .05, ear: (p, k) => sd(ell(p, [k * .82, 1.98, .06], [.24, .115, .09], -k * .42), ell(p, [k * .83, 1.965, .15], [.17, .065, .06], -k * .42), .03), earIn: p => Math.max(...both(k => 1 - ss(-.01, .03, ell(p, [k * .83, 1.965, .15], [.17, .065, .07], -k * .42)))), dens: 74 }); },
  leao: () => head({ top: 2.95, nose: '#5a2b18', thread: '#4a2413', muz: { y: 1.77, z: .62, w: 1.1, h: 1.05 }, ear: (p, k) => sd(ell(p, [k * .50, 2.46, .26], [.20, .20, .11]), ell(p, [k * .51, 2.45, .38], [.12, .12, .08]), .05), earIn: p => Math.max(...both(k => 1 - ss(.08, .13, len(p[0] - k * .51, p[1] - 2.45)))) * ss(.24, .30, p[2]),
    behind: [{ fur: 1, tint: 1, f: p => { const a = Math.atan2(p[1] - 1.93, p[0]); return ell(p, [0, 1.93, -.10], [.90 + .05 * Math.sin(a * 9), .84 + .05 * Math.sin(a * 9 + 1), .40]) * .9; }, b0: [-1.2, .85, -.75], b1: [1.2, 3.05, .6], s: .03, dens: 50, look: p => { const x = p[0], y = p[1] - 1.93, d = len(x, y) || 1, w = .5 + .5 * Math.sin(Math.atan2(y, x) * 17 + d * 5); return { m: [0, 0, 1], dark: .62 + .50 * w * (.55 + .45 * Math.sin(Math.atan2(y, x) * 41)) + .1, l: .28, comb: [x / d * 1.2, y / d * 1.2 - .12, .05] }; } }] }),
  unicornio: () => { const locks = [], H = (i, ...p) => locks.push(lock(p, .115, RAINBOW[i], .3));
    // forelock swept to one side (the horn stays free), and the mane down the other side
    H(2, [-.02, 2.56, .30], [-.12, 2.60, .46], [-.30, 2.50, .56], [-.46, 2.36, .52]); H(1, [.02, 2.55, .34], [-.06, 2.56, .52], [-.24, 2.44, .64], [-.42, 2.26, .60]); H(0, [.06, 2.53, .36], [.02, 2.51, .56], [-.12, 2.38, .68], [-.30, 2.22, .68]);
    const side = [], G = (i, r, ...p) => side.push(lock(p, r, RAINBOW[i], .35));
    G(5, .17, [.20, 2.62, -.16], [.62, 2.66, -.16], [.92, 2.36, -.10], [.92, 1.98, -.02]); G(4, .17, [.34, 2.52, -.14], [.78, 2.44, -.08], [1.0, 2.06, 0], [.90, 1.68, .06]); G(3, .17, [.42, 2.34, -.14], [.86, 2.18, -.04], [1.0, 1.78, .06], [.80, 1.42, .14]); G(0, .16, [.44, 2.14, -.16], [.82, 1.92, -.04], [.90, 1.54, .10], [.62, 1.26, .20]);
    const horn = { f: p => { const t = cl((p[1] - 2.46) / .62), a = Math.atan2(p[2] - .26 - t * .1, p[0]); return (len(p[0], p[2] - .26 - t * .1) - mix(.125, .018, t) - .014 * (1 - t * .7) * Math.sin(a - t * 30)) * .7 + Math.max(0, p[1] - 3.08, 2.36 - p[1]); }, b0: [-.22, 2.34, 0], b1: [.22, 3.14, .56], s: .009, kind: 8, gloss: .5, look: () => ({ c: hex('#ffcf5c') }) };
    return head({ top: 2.95, nose: '#c9718c', thread: '#6a3a4c', noNose: 1, muz: { y: 1.76, z: .60, w: 1.12, h: 1.05 }, earK: .06, ear: (p, k) => sd(flat(p, [k * .42, 2.38, 0], [k * .55, 2.74, -.02], .15, .03, 1.5), flat(p, [k * .43, 2.40, .13], [k * .54, 2.66, .11], .085, .015, 1.2), .05), earIn: p => Math.max(...both(k => inCap(p, [k * .43, 2.40], [k * .54, 2.66], .085, .02))) * ss(-.03, .04, p[2]),
      solid: both(k => ({ geo: new THREE.SphereGeometry(.026, 20, 16).scale(1, .8, .6).translate(k * .075, 1.835, .855), gloss: .1, look: () => ({ c: hex('#b8607c') }) })), front: [horn, ...locks], behind: side }); }
};
// The eyes are the same for everybody (glass, or embroidered), one picture per eye and colour, so they can blink.
export const IRIS = { preto: '#1c1620', castanho: '#6b3a1a', avela: '#7f8a3e', azul: '#2f7fd6', verde: '#2f9a58', lilas: '#9560d8', rosa: '#e0568f', mel: '#dc9a1c' };
const surf0 = surfOf(skull0), eyeAt = k => [k * EYE.x, EYE.y, surf0(k * EYE.x, EYE.y) - EYE.r * .42];
export function eye(k, color, style) {
  const e = eyeAt(k), I = hex(IRIS[color]), dark = color === 'preto', parts = [];
  if (style === 'bordado') parts.push({ f: p => ell(p, [e[0], e[1], e[2] + EYE.r * .72], [.098, .125, .035]), b0: [e[0] - .2, e[1] - .2, e[2] - .1], b1: [e[0] + .2, e[1] + .2, e[2] + .25], s: .008, kind: 2, gloss: .02, look: p => { const s = ss(.030, .022, len(p[0] - e[0] + .03, p[1] - e[1] - .045)); return { c: mixc(mixc(I, [0, 0, 0], dark ? 0 : .25), [1, 1, 1], s) }; } });
  else parts.push({ geo: new THREE.SphereGeometry(EYE.r, 200, 140).translate(...e), gloss: 1, look: p => { const d = len(p[0] - e[0], p[1] - e[1]) / EYE.r, low = ss(.15, -.75, (p[1] - e[1]) / EYE.r); const q = mixc(mixc(I, hex('#08040a'), ss(.76, .94, d)), mixc(I, [1, 1, 1], .35), low * (1 - ss(.72, .85, d))); return { c: mixc([.003, .002, .004], dark ? mixc(q, hex('#4a3a5c'), low * .5 * (1 - ss(.75, .9, d))) : q, ss(.55, .62, d)) }; } },
    ...[[-.30, .36, .27], [.30, -.28, .12]].map(([x, y, r]) => ({ geo: new THREE.SphereGeometry(EYE.r * r, 32, 24).scale(1, 1.1, .3).translate(e[0] + x * EYE.r, e[1] + y * EYE.r, e[2] + EYE.r * .93), look: () => ({ c: [1.6, 1.6, 1.6] }) })));
  return { parts, occ: [] };
}
export const lashes = k => { const e = eyeAt(k); return { occ: [], parts: [.30, .68, 1.05].map(a => { const q = (r, z, u = 0) => [e[0] + k * Math.cos(a) * r * EYE.r, e[1] + Math.sin(a) * r * EYE.r + u, e[2] + EYE.r * z]; return { geo: tube([q(.93, .44), q(1.26, .56, -.004), q(1.55, .52, .022)], .0105), gloss: .1, look: () => ({ c: hex('#1d1218') }) }; }) }; };
// the marks each animal has on its body
export const BODIES = {
  urso: { coat: 'short' }, leao: { coat: 'short' }, unicornio: { coat: 'short' }, ovelha: { coat: 'wool', belly: 0 },
  panda: { coat: 'short', belly: 0, mark: (p, w) => w === 'torso' ? ss(1.04, 1.12, p[1]) : 1 }, cachorro: { coat: 'short', light: (p, w) => w === 'arm' ? 1 - ss(.72, .80, p[1]) : w === 'leg' ? 1 - ss(.24, .32, p[1]) : 0 }
};
