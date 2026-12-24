// Everything the studio can bake. A job gives one or more layers; the name of a picture is "<job>/<layer>".
// layer: { parts, occ, want?, rule? }; rule: colours of the masks { b, l, a, k } (base, light, accent, mark): '#hex', or 'c' = colour picked, 'c+0.4' lighter, 'c-0.3' darker.
import { bodyLayers, torso, arm, leg, skull0, B } from './body.js';
import { HEADS, BODIES, IRIS, eye, lashes } from './heads.js';
import { HERD, HERD_BODIES, FIRST_TAILS } from './herd.js';
import { WEAR } from './wear.js';
import { ACC } from './acc.js';
// what is under each place, 0.05 bigger than the skin (inside the fur)
const fat = (f, b) => ({ f: p => f(p) - .05, b0: b[0].map(v => v - .1), b1: b[1].map(v => v + .1) }), HEAD = [[-.85, 1.2, -.75], [.85, 2.7, .75]];
const UNDER = { body: [fat(torso, B.torso), fat(p => leg(p, 1), B.leg(1)), fat(p => leg(p, -1), B.leg(-1))], l: [fat(p => arm(p, -1), B.arm(-1))], r: [fat(p => arm(p, 1), B.arm(1))], head: [fat(skull0, HEAD)] };
const under = n => /^(top|strap|neck|lap)$/.test(n) ? UNDER.body.slice(0, 1) : /^(bottom|feet)$/.test(n) ? UNDER.body : /^(sleeve|hand)-/.test(n) ? UNDER[n.slice(-1)] : /^hat$/.test(n) ? UNDER.head : null;
const dressed = f => () => { const l = f(); for (const k in l) if (l[k] && l[k].hide === undefined) l[k].hide = under(k); return l; };
export function jobs() {
  const J = {}; Object.assign(HEADS, HERD); Object.assign(BODIES, HERD_BODIES); for (const id in FIRST_TAILS) BODIES[id].extra = FIRST_TAILS[id];
  for (const c of ['short', 'wool', 'long']) if (c !== 'long' || Object.values(BODIES).some(b => b.coat === 'long')) J['body/' + c] = () => bodyLayers(c);
  for (const id in HEADS) J['head/' + id] = () => { const h = HEADS[id](); h.face.want = ['color']; return h; };
  for (const id in BODIES) { const b = BODIES[id]; if (b.mark || b.light || b.accent || b.belly !== undefined || b.pads !== undefined) J['marks/' + id] = () => { const l = bodyLayers(b.coat, b); for (const k in l) l[k].want = ['mask']; return l; }; if (b.extra) J['extra/' + id] = b.extra; }
  for (const c in IRIS) { J['eye/' + c] = () => ({ l: eye(-1, c), r: eye(1, c) }); J['stitch/' + c] = () => ({ l: eye(-1, c, 'bordado'), r: eye(1, c, 'bordado') }); }
  J['eye/lash'] = () => ({ l: lashes(-1), r: lashes(1) });
  for (const id in WEAR) J['wear/' + id] = dressed(WEAR[id]);
  for (const id in ACC) J['acc/' + id] = dressed(ACC[id]);
  return J;
}
