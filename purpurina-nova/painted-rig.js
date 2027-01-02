/* Painted rig: one flat painting + one 3D skeleton. Every bone is posed in 3D (x right, y down, z to the viewer),
   projected by one camera, and the painting is bent over it. Any clothes painted on the same base pose move for free.
   create(canvas) -> { model(L, turning), warm(L), clear(w, h), draw(model, P, view), lost(), stale(model) }: one engine, many girls.
   In the full turn (section 13) each piece is a round shell: the painting of the front on the half that looks at you, the back on the other. */
(function (root) {
  'use strict';
  const W = 720, H = 1280, CX = 360, CAM_Y = 620, CAM_D = 2300;
  const J = { neck: [360, 306], head: [360, 262], waist: [360, 470], hips: [360, 620],
    shL: [272, 346], elL: [212, 508], wrL: [160, 630], tipL: [137, 742], shR: [448, 346], elR: [508, 508], wrR: [560, 630], tipR: [583, 742],
    hipL: [304, 632], knL: [298, 862], anL: [285, 1088], solL: [274, 1216], hipR: [416, 632], knR: [422, 862], anR: [435, 1088], solR: [446, 1216] };
  const BONES = { pelvis: ['hips', 'waist'], chest: ['waist', 'neck'], head: ['neck', 'head'],
    uaL: ['shL', 'elL'], faL: ['elL', 'wrL'], haL: ['wrL', 'tipL'], uaR: ['shR', 'elR'], faR: ['elR', 'wrR'], haR: ['wrR', 'tipR'],
    thL: ['hipL', 'knL'], siL: ['knL', 'anL'], foL: ['anL', 'solL'], thR: ['hipR', 'knR'], siR: ['knR', 'anR'], foR: ['anR', 'solR'] };
  const NAMES = Object.keys(BONES), IX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
  const len = (a, b) => Math.hypot(J[b][0] - J[a][0], J[b][1] - J[a][1]);
  const REST = [len('hipL', 'knL'), len('knL', 'anL')], UPPER = len('shL', 'elL'), FORE = len('elL', 'wrL'), HAND = len('wrL', 'tipL'), FOOT = len('anL', 'solL');
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t, D2R = Math.PI / 180;

  // ---------- bodies: the same painting in other proportions (section 12) ----------
  // how much each part grows compared with the painting, a child of 6 to 10. drop = how much the head sinks into the shoulders;
  // chest, hip, limb = widths; waist = how much the curve of the waist is filled; size = how big she is drawn alone on a stage
  const KID = { head: 1, trunk: 1, legs: 1, arms: 1, hand: 0.9, foot: 0.9, chest: 1, hip: 1, limb: 1, waist: 0, drop: 0, size: 1 };
  const AGE = { little: { head: 1, trunk: 0.7, legs: 0.62, arms: 0.68, hand: 0.6, foot: 0.62, chest: 0.84, hip: 0.86, limb: 0.84, thin: 0.9, waist: 0.1, drop: 12, size: 1.1 }, kid: {},
    teen: { head: 0.93, trunk: 1.04, legs: 1.1, arms: 1.04, hand: 0.95, foot: 0.93 }, grown: { head: 0.9, trunk: 1.08, legs: 1.18, arms: 1.09, hand: 1, foot: 0.96, chest: 1.03, hip: 1.03, limb: 1.02 } };
  const BOY = { little: [1.03, 1, 0.06], kid: [1.06, 0.98, 0.16], teen: [1.1, 0.96, 0.18], grown: [1.14, 0.95, 0.2] };   // wider shoulders, straight waist
  const BODY = {};
  function body(who, age) {
    const k = who + age; if (BODY[k]) return BODY[k]; const b = { ...KID, ...AGE[age] };
    if (who === 'boy') { const [c, h, w] = BOY[age]; b.chest *= c; b.hip *= h; b.waist += w; b.limb *= 1.05; b.boy = 1; } return BODY[k] = b;
  }
  // where a height of the painted head (or of the shoe) goes in that body
  const headY = (b, y) => 1080 - 448 * b.legs - 326 * b.trunk + (y - 306) * b.head + b.drop, soleY = (b, y) => 1088 + (y - 1088) * b.foot;

  // periodic smooth curve through [phase, value] keys (monotone cubic: never overshoots, so a foot never sinks)
  function curve(keys) {
    const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), h = [], d = [], m = [];
    for (let i = 0; i < n; i++) { h[i] = (i + 1 < n ? x[i + 1] : x[0] + 1) - x[i]; d[i] = (y[(i + 1) % n] - y[i]) / h[i]; }
    for (let i = 0; i < n; i++) { const p = (i + n - 1) % n; m[i] = d[p] * d[i] <= 0 ? 0 : 3 * (h[p] + h[i]) / ((2 * h[i] + h[p]) / d[p] + (h[i] + 2 * h[p]) / d[i]); }
    return t => { t -= Math.floor(t); let i = n - 1; while (i > 0 && t < x[i]) i--; if (t < x[0]) { i = n - 1; t += 1; }
      const s = (t - x[i]) / h[i], s2 = s * s, s3 = s2 * s, k = (i + 1) % n;
      return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * y[k] + (s3 - s2) * h[i] * m[k]; };
  }
  const LOW = 0.32, STANCE = 0.6, STEP = 140;
  const lift = curve([[0, 9], [0.07, 0], [0.36, 0], [0.5, 20], [0.6, 50], [0.7, 74], [0.8, 54], [0.92, 20]]);
  const pitch = curve([[0, -0.45], [0.09, 0], [0.38, 0], [0.5, 0.45], [0.6, 0.95], [0.7, 0.9], [0.84, 0.15], [0.94, -0.42]]);
  function footZ(p) { p -= Math.floor(p); if (p < STANCE) return STEP * (1 - 2 * p / STANCE);
    const u = (p - STANCE) / (1 - STANCE), v = -2 * STEP / STANCE * (1 - STANCE), u2 = u * u, u3 = u2 * u;   // leaves and lands at the speed of the floor
    return (2 * u3 - 3 * u2 + 1) * -STEP + (u3 - 2 * u2 + u) * v + (-2 * u3 + 3 * u2) * STEP + (u3 - u2) * v; }

  const EASE = 7;
  // a foot never goes further than the leg reaches. ease (0 to 1): the leg never locks, so the knee does not snap
  function within(hip, an, k0, ease) {
    const full = (REST[0] + REST[1]) * k0 - 0.5, soft = EASE * k0, near = full - soft, d = Math.hypot(...an.map((q, i) => q - hip[i])), c = mix(Math.min(d, full), d > near ? full - soft * Math.exp((near - d) / soft) : d, ease); for (let i = 0; i < 3; i++) an[i] = hip[i] + (an[i] - hip[i]) * c / d;
  }
  function solve(hip, ank, side, k0, ease) {   // knee of a two-bone leg, always bending to the front. ease (0 to 1): the leg never locks, so the knee does not snap
    const THIGH = REST[0] * k0, SHIN = REST[1] * k0, dx = ank[0] - hip[0], dy = ank[1] - hip[1], dz = ank[2] - hip[2], full = THIGH + SHIN - 0.5; let d = Math.hypot(dx, dy, dz);
    const near = full - EASE, c = mix(Math.min(d, full), d > near ? full - EASE * Math.exp((near - d) / EASE) : d, ease || 0), a = (THIGH * THIGH - SHIN * SHIN + c * c) / (2 * c), h = Math.sqrt(Math.max(0, THIGH * THIGH - a * a));
    const u = [dx / d, dy / d, dz / d]; let f = [side * 0.10, 0, 1]; const k = f[0] * u[0] + f[2] * u[2]; f = f.map((v, i) => v - k * u[i]); const n = Math.hypot(...f);
    return [0, 1, 2].map(i => hip[i] + u[i] * a * (d / c) + f[i] / n * h);
  }
  // ---------- the full turn (section 13): spin = half turns, 0 = front, 1 = back, 2 = front again ----------
  const AXIS = [CX + 8, 10], turned = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - AXIS[0], z = p[2] - AXIS[1]; return [AXIS[0] + x * c + z * s, p[1], AXIS[1] - x * s + z * c]; };
  // little steps of each half turn: [from, to, angle where the foot lands]. One foot at a time, and it turns in its place on the floor
  const STEPS = { R: [[0, 0.26, 1 / 3], [0.5, 0.75, 1]], L: [[0.25, 0.5, 2 / 3], [0.74, 1, 1]] };
  function footTurn(k, spin) {
    const n = Math.floor(spin), p = spin - n; let a = 0, up = 0;
    for (const [from, to, at] of STEPS[k]) { if (p >= to) { a = at; continue; } if (p > from) { const u = (p - from) / (to - from), v = Math.min(1, Math.max(0, (u - 0.03) / 0.94)); a = mix(a, at, v * v * v * (v * (6 * v - 15) + 10)); up = Math.sin(Math.PI * u) ** 2; } break; }
    return { a: Math.PI * (n + a), up };
  }
  // t = walking phase (0..1 = two steps); w = how much it is walking (0 standing, 1 walking); s = seconds, for breathing
  // o: arms (extra opening, degrees), hip and wave (gestures, 0 to 1); for standing and dancing: side, dip (hips, pixels), roll, yaw,
  // twist, head (degrees), lean (shoulders, pixels), upL and upR (feet off the floor, pixels), out, fwd and toe with L or R (feet to the side, to the front, and the toe down, radians), onHead with L or R (that hand is on the head: its back is seen), face (degrees, + = to the right of the picture: hips, legs and arms turn, the head turns less), shoulders (how much more they turn than the hips), tilt (the trunk, degrees, + = to the right of the picture; only with face), drag (skirt and hair), armL and armR
  // (three pairs of angles each), free (how much the arms obey them, 0 to 1), spin (half turns) and body (proportions, KID when it is missing)
  const SHUT = 13.5, PRESS = -0.07, CURL = 0.34;   // clapping: from the middle of the hand to its palm, and how much the hand leans so the whole palm touches, not only the finger tips (measured on the drawing, CB-9). How much shorter a hanging hand looks when it is closing
  const HIP = [[-10, 48], [18, -50], [14, -44]];   // hand on the waist, elbow out
  const HOLD = [[22, 24], [-34, 158], [-24, 172]];   // the phone at the height of the face: she looks at its screen, you see its back
  const FOLD = { L: [[40, 0], [60, -104], [60, -104], 14], R: [[40, 0], [64, -104], [64, -112], 36] };   // arms crossed: the left one goes under, the right one lies over it. The last number: how far past the other shoulder the finger tips end
  // which hand is seen. all = how much there is of each one ('' = hanging, raised, on the hip, from the side); it turns from one to the other, and changes when it is narrow. Open and closed are the same raised hand: the fingers bend
  const pick = (all, grip) => { const [first, next] = Object.keys(all).sort((a, b) => all[b] - all[a]), w = all[first] - all[next]; return { kind: first === 'palm' && grip > 0.5 ? 'fist' : first, wide: 0.42 + 0.58 * w, long: first ? 1 : 1 - CURL * grip * (1 - w), grip, all }; };
  const withPhone = (show, lie) => ({ ...pick({ '': 0, hip: 1 - show, palm: show, clap: 0 }, 1), lie: lie || 0 });   // the hand of the phone, on the left of the picture. show = 1: its screen looks at you, the fingers over it; 0: you see its back and the back of the hand
  const hand = (kind, grip) => pick({ '': 0, hip: 0, palm: 0, clap: 0, [kind]: 1 }, grip == null ? 1 : grip);
  // ---------- the phone follows the hand (spec purpurina-celular.md, RN-17 to RN-19) ----------
  // The hand that points up shows the back of the phone (she is looking at its screen); the hand that points down, or the one she turns to you in a wave (P.showing), shows the screen.
  // The side changes only when the hand is clearly on the other side (CLEAR), and then the phone turns around itself in FLIP seconds, thin in the middle (THIN): never a swap from one frame to the next
  const CLEAR = 0.15, FLIP = 0.28, THIN = 0.18, OPENS = 8, KEPT = 0.6, FREE = 0.85, SWING = 22, PAST = 0.04, MOST = 20;   // FREE: from which length on the screen the hand is left as the arm puts it; SWING: how fast it goes round, radians in a second
  const upOf = P => { const k = P.phoneIn || 'L', w = P['wr' + k], t = P['tip' + k]; return (w[1] - t[1]) / (Math.hypot(t[0] - w[0], t[1] - w[1], t[2] - w[2]) || 1); };
  const aim = P => { const u = upOf(P), v = sst(0.35, 0.65, P.showing || 0); return u * (1 - v) - v; };   // +1 = the hand points up, -1 = it points down or shows the screen
  const sideOf = (a, was) => a > CLEAR ? 0 : a < -CLEAR ? 1 : was;   // how much of the screen that asks for: 0 = the back. Near the horizontal: what it was
  const snap = P => { const a = aim(P); return sideOf(a, a > 0 ? 0 : 1); };   // a pose alone, with nothing before it
  // The phone in the fingers (RN-27 to RN-30). With the hand down it lies across the hand, its lower edge at the limit of the fingers (LIE.edge points from the wrist, whatever the model), and the fingers pass in front of that edge.
  // lie (0 = it stands in the hand, 1 = it lies) = how much of the screen is seen, times how much the hand pointed down in the last FLIP seconds: it turns in the hand little by little, with the turn of RN-19
  const LIE = { edge: 44, turn: 84, from: 24 }, down = P => sst(0.15, 0.6, -upOf(P));   // from: where the phone that stands begins, past the wrist
  // an angle that follows another one (from a to b, by the shortest way, in dt seconds) and never turns faster than SWING: on it, it stays on it; behind it, it catches up
  const short = d => Math.atan2(Math.sin(d), Math.cos(d));
  function chase(x, a, b, dt) {
    if (dt <= 0) return x; const w = short(b - a) / dt, e = short(a - x), s = e < 0 ? -1 : 1, close = SWING - w * s;   // close: how fast the gap shrinks
    if (Math.abs(e) < 1e-9) return Math.abs(w) <= SWING ? x + w * dt : x + Math.sign(w) * SWING * dt;
    const t = close > 0 ? Math.abs(e) / close : Infinity; if (t >= dt) return x + s * SWING * dt;
    return Math.abs(w) <= SWING ? x + e + w * dt : x + s * SWING * t + Math.sign(w) * SWING * (dt - t);
  }
  const nudge = (v, to, by) => v < to ? Math.min(to, v + by) : Math.max(to, v - by);
  // past(d) = the pose of the same person d seconds before, now = the clock. The hand of the phone gets as much of each side as there is at this moment: it looks back until the side was the same one for a whole turn, and comes from there.
  // It looks at the same moments in every frame (every PAST of the clock), so what was decided at one of them is decided the same way in the next frame
  function facing(P, past, now) {
    const k = P.phoneIn || 'L', h = P['hand' + k]; if (!P.body.phone || !h) return P;
    const since = now == null ? 0 : now - Math.floor(now / PAST) * PAST, ago = j => j ? since + (j - 1) * PAST : 0, got = [P], at = j => got[j] || (got[j] = past(ago(j))), long = j => Math.hypot(...onScreen(at(j), k));
    // the hand that points at you (RN-17): from the last moment it had been whole for a while, it never goes round faster than SWING. So when the arm makes it jump over, it goes round instead
    let j = 0, whole = 0; while (j < 12 && whole < 3) whole = long(j++) >= FREE ? whole + 1 : 0; P.handTo = null;   // half a second back is enough: by then it has caught up
    if (j > 3) { const way = Q => { const q = onScreen(Q, k); return Math.hypot(...q) < 1e-3 ? null : Math.atan2(q[1], q[0]); }, first = whole < 3 ? j - 1 : j - 3; let a = way(at(first)), was = a, then = ago(first);
      // where it jumps over between two of the moments, it looks in the middle (twice) for when that was
      const go = (to, when, deep) => { if (to == null) return; if (a == null) { a = was = to; then = when; return; } const dt = then - when; if (deep && dt > 0.006 && Math.abs(short(to - was)) > SWING * dt) { const mid = (then + when) / 2; go(way(past(mid)), mid, deep - 1); go(to, when, deep - 1); return; } a = chase(a, was, to, dt); was = to; then = when; };
      for (let i = first - 1; i >= 0; i--) go(way(at(i)), ago(i), 2); P.handTo = a; }
    if (h.all.hold) return P;   // the hand of the selfie: she looks at the screen
    // the side (RN-18, RN-19)
    const a = j => aim(at(j)); let from = -1, want = null;
    for (let j = 1; j <= MOST && from < 0; j++) { const c = sideOf(a(j), null); if (c == null || ago(j) < FLIP) continue; let i = j, calm = true; while (calm && ago(j) - ago(i) < FLIP - 1e-9) { const q = sideOf(a(--i), null); calm = q == null || q === c; } if (calm) { from = i; want = c; } }
    if (from < 0) { from = MOST; for (let d = ago(MOST) + 0.3; want == null && d < 3; d += 0.3) want = sideOf(aim(past(d)), null); if (want == null) want = a(from) > 0 ? 0 : 1; }   // it did not rest in all that time: the last time it was clearly on one side, however long ago
    let v = want; for (let i = from - 1; i >= 0; i--) { const dt = (ago(i + 1) - ago(i)) / FLIP, c = sideOf(a(i), want); if (c === want) { v = nudge(v, want, dt); continue; } const f = Math.min(1, Math.max(0, ((c ? -CLEAR : CLEAR) - a(i + 1)) / (a(i) - a(i + 1)))); v = nudge(nudge(v, want, f * dt), c, (1 - f) * dt); want = c; }
    // how much the hand pointed down in the last FLIP seconds: the mean, over the same moments
    let sum = 0, t0 = 0, d0 = down(P); for (let i = 1; t0 < FLIP; i++) { const t1 = ago(i), full = t1 - t0; if (full <= 0) continue; const d = down(at(i)), end = Math.min(FLIP, t1), d1 = d0 + (d - d0) * (end - t0) / full; sum += (d0 + d1) / 2 * (end - t0); t0 = t1; d0 = d; }
    P['hand' + k] = withPhone(v, v * sum / FLIP); return P;
  }
  // how wide the phone is seen: whole from the front and from the back, its edge in the middle of the turn. In the hand of the selfie it does what the hand does
  const thin = h => { const f = h.all.palm || 0, b = h.all.hip || 0; return mix(Math.max(THIN, Math.abs(Math.cos(Math.PI * f / (f + b || 1)))), h.wide, Math.min(1, Math.max(0, (1 - f - b) / 0.15))); };
  // takes a hand to a place of the picture, [x, y] with the arm as straight as it goes, to the front, or [x, y, z] with the elbow down. The hand stands up; lean = how much to the outside
  // way = { elbow, tip }: where the elbow and the finger tips point instead (the arm that goes to the back pocket)
  function reach(P, k, to, lean, way) {
    const B = P.body, sd = k === 'L' ? -1 : 1, up = UPPER * B.arms, fore = FORE * B.arms, full = (up + fore) * 0.985, S = P['sh' + k]; let z = to[2] == null ? S[2] : to[2], v;
    for (let i = 0; i < 12; i++) { const s = CAM_D / (CAM_D - z); v = [CX + (to[0] - CX) / s - S[0], CAM_Y + (to[1] - CAM_Y) / s - S[1], z - S[2]]; if (to[2] == null) { v[2] = Math.sqrt(Math.max(0, full * full - v[0] * v[0] - v[1] * v[1])); z = S[2] + v[2]; } }
    const l = Math.hypot(...v), d = Math.min(l, full), u = v.map(c => c / l), a = (up * up - fore * fore + d * d) / (2 * d), h = Math.sqrt(Math.max(0, up * up - a * a)); let f = way ? way.elbow : [sd * 0.3, 1, 0]; const q = f[0] * u[0] + f[1] * u[1] + f[2] * u[2]; f = f.map((c, i) => c - q * u[i]); const n = Math.hypot(...f), t = way ? way.tip : [sd * (lean || 0), -1, 0], m = Math.hypot(...t);
    P['el' + k] = S.map((c, i) => c + u[i] * a + f[i] / n * h); P['wr' + k] = S.map((c, i) => c + u[i] * d); P['tip' + k] = P['wr' + k].map((c, i) => c + t[i] / m * HAND * B.hand);
  }
  // the arm that goes to the back pocket (spec purpurina-celular.md, RN-32, RN-33): while it is behind her (P.tuck = L or R) it is drawn before the legs, and the body covers it
  const tucked = P => P.tuck || null;
  // as a phone held up in front of her sees the same pose: from above by a, so what is lower is farther and smaller, and what comes to the lens grows. near = how close the lens is
  function fromAbove(P, a, near) {
    const c = Math.cos(a), s = Math.sin(a), [, y0, z0] = P.neck, turn = p => [p[0], y0 + (p[1] - y0) * c + (p[2] - z0) * s, z0 + ((p[2] - z0) * c - (p[1] - y0) * s) * near];
    for (const k in P) if (Array.isArray(P[k]) && P[k].length === 3) P[k] = turn(P[k]); if (P.cloth) for (const k in P.cloth) P.cloth[k] = turn(P.cloth[k]); return P;
  }
  const GRAB = [26, 83];   // the middle of the phone, from the wrist of the hand that shows its back: towards her and up, in the painting
  function phoneAt(P) { const k = P.phoneIn || 'L', sd = k === 'L' ? 1 : -1, w = project(P['wr' + k]), t = handTip(P, k), l = Math.hypot(t[0] - w[0], t[1] - w[1]) || 1, u = [(t[0] - w[0]) / l, (t[1] - w[1]) / l], long = l / HAND, wide = P.body.hand * w[2]; return [w[0] + u[0] * GRAB[1] * long - u[1] * GRAB[0] * sd * wide, w[1] + u[1] * GRAB[1] * long + u[0] * GRAB[0] * sd * wide, wide]; }
  function pose(t, w, s, o) {
    o = o || {}; const n0 = k => o[k] || 0;
    const B = o.body || KID, spin = (o.spin || 0) % 2, face = n0('face') * D2R, P = { body: B, clock: s, spin: spin || (o.face == null ? 0 : 1e-6), dance: o.face != null && !spin }, TAU = Math.PI * 2, stand = 1 - w, breath = Math.sin(s * 1.5);
    const sway = Math.cos(TAU * (t - 0.3));          // +1 = weight on the left-of-picture leg
    const reach = Math.cos(TAU * t);                 // +1 = left-of-picture foot in front
    const half = spin % 1, ease = sst(0, 0.12, half) * sst(1, 0.88, half), bent = -3 * ease;   // she stands tall while she turns
    const hx = CX - sway * 20 * w - 13 * stand + n0('side'), hy = 1088 + (-448 + (6 * Math.cos(2 * TAU * (t - 0.04)) + 7) * w + 3 * stand + n0('dip') + bent) * B.legs;
    const roll = (sway * 4.8 * w + 3.2 * stand + n0('roll')) * D2R, yaw = (reach * 8 * w + n0('yaw')) * D2R;
    P.hips = [hx, hy - 12, 0]; P.floor = 1088 + (o.face == null ? 0 : LOW * FOOT * B.foot * Math.abs(Math.sin(face)));   // where the ankle is with the shoe on the floor: a shoe seen from the side is not as tall as the painted one
    for (const [k, sd] of [['L', -1], ['R', 1]]) {
      const p = k === 'L' ? t : t + 0.5, q = p - Math.floor(p), u = q < STANCE ? 0 : (q - STANCE) / (1 - STANCE);
      const hw = 56 * B.hip; P['hip' + k] = [hx + sd * hw * Math.cos(yaw), hy + sd * hw * Math.sin(roll), -sd * hw * Math.sin(yaw)];
      const walk = [CX + sd * (24 + 30 * Math.sin(Math.PI * u) ** 2) * B.hip, 1088 - lift(p) * B.legs, footZ(p) * B.legs];
      const still = k === 'L' ? [CX - 40 * B.hip, 1088, 0] : [CX + 62 * B.hip, 1086, 26];
      const an = [0, 1, 2].map(i => mix(still[i], walk[i], w));
      const up = n0('up' + k) * B.legs; an[0] += sd * n0('out' + k) * B.legs; an[1] -= up; an[2] += up * 0.5 + n0('fwd' + k) * B.legs;
      an[1] += P.floor - 1088;
      if (spin) {   // the foot goes where the step takes it; the knee is found with her seen from the front
        const f = footTurn(k, spin), a = Math.PI * spin; P['foot' + k] = f.a; an[1] -= f.up * 18 * B.legs; const to = turned(an, f.a), seen = turned(to, -a);
        P['kn' + k] = turned(solve(P['hip' + k], seen, sd, B.legs, ease), a); P['hip' + k] = turned(P['hip' + k], a); P['an' + k] = to; P['pitch' + k] = f.up * 0.25; P['turn' + k] = sd * (k === 'R' ? 0.2 : 0.06); continue;
      }
      if (P.dance) within(P['hip' + k], an, B.legs, Math.min(1, 1.3 * Math.abs(Math.sin(face))));
      P['an' + k] = an; P['kn' + k] = solve(P['hip' + k], an, sd, B.legs); P['pitch' + k] = pitch(p) * w + n0('up' + k) * 0.011 + n0('toe' + k); P['turn' + k] = sd * (0.05 * w + (k === 'R' ? 0.2 : 0.06) * stand + n0('turn' + k));
    }
    P.flap = (1 - Math.cos(s * 3.1)) / 2;   // wings: 0 = open
    P.drag = -Math.cos(TAU * (t - 0.42)) * w + Math.sin(s * 1.1) * 0.08 + n0('drag'); P.flare = Math.cos(2 * TAU * (t - 0.12)) * w;
    const lean = (sway * 13 * w + 7 * stand) + n0('lean'), sroll = (-sway * 2.8 * w - 2.4 * stand - n0('roll') * 0.6) * D2R, syaw = (-reach * 7 * w + n0('twist')) * D2R;
    P.waist = [hx + lean * 0.35, hy - 162 * B.trunk, 4]; P.neck = [hx + lean, hy - 326 * B.trunk - breath * 1.6, 6];
    P.headRoll = (sway * 1.6 * w + 2.2 * stand + Math.sin(s * 0.7) * 0.7 + n0('head')) * D2R; P.headNod = Math.cos(2 * TAU * (t - 0.1)) * 1.6 * w;
    for (const [k, sd] of [['L', -1], ['R', 1]]) {
      const hw = 87 * B.chest, f = -sd * -reach * w;            // +1 = this arm in front (opposite to the leg of its side)
      const sh = [P.neck[0] + sd * hw * Math.cos(syaw), P.neck[1] + 40 * B.trunk + sd * hw * Math.sin(sroll) - breath * 1.2, -sd * hw * Math.sin(syaw)];
      const a = f * 21 * D2R, ab = (9 + (o.arms || 0)) * D2R, bend = (15 + (f + 1) * 9 * w) * D2R, inw = (4 + 2 * stand + (f + 1) * 2 * w) * D2R;
      const dir = (sag, abd) => [sd * Math.sin(abd), Math.cos(abd) * Math.cos(sag), Math.cos(abd) * Math.sin(sag)];
      const add = (o, v, l) => o.map((c, i) => c + v[i] * l);
      // two gestures, each a target the arm glides to: hand on the hip (o.hip) and a wave (o.wave)
      let A = [[a, ab], [a + bend, ab - inw], [a + bend * 0.7, ab - inw * 1.6]]; const to = (B, v) => { A = A.map((q, i) => [mix(q[0], B[i][0] * D2R, v), mix(q[1], B[i][1] * D2R, v)]); };
      if (k === 'R' && o.hip) to(HIP, o.hip); if (k === 'L' && B.phone) { if (!o.free) to(HOLD, o.hold == null ? 1 : o.hold); } else if (k === 'L' && o.hipL) to(HIP, o.hipL); if (o['fold' + k] && !(k === 'L' && B.phone)) {   // the elbow opens as much as it takes for the hand to end at the other arm, whatever the size of the body
        const [, f, h, past] = FOLD[k], reach = -FORE * B.arms * Math.sin(f[1] * D2R) - HAND * B.hand * Math.sin(h[1] * D2R); to([[FOLD[k][0][0], Math.asin(Math.max(-0.2, Math.min(0.5, (reach - past - 2 * hw) / (UPPER * B.arms)))) / D2R], f, h], o['fold' + k]); const by = Math.sin(Math.PI * o['fold' + k]) * D2R; A = A.map((q, i) => [q[0] + [0, 34, 34][i] * by, q[1] + [24, 20, 14][i] * by]);   // on the way the elbow opens and the forearm comes up, so the hand goes over the belly and not lower
      }
      if (k === 'L' && o.wave) { const q = Math.sin(s * 7) * 13; to(B.phone ? [[20, 28], [-22, 156 + q * 0.6], [-12, 168 + q]] : [[14, 62], [10, 150 + q], [6, 158 + q * 1.6]], o.wave); }
      if (o.free) to(o['arm' + k], o.free);
      P['sh' + k] = sh; P['el' + k] = add(sh, dir(...A[0]), UPPER * B.arms);
      // clapping: the forearm goes to where its hand has to be (o.shut: 0 = open as the shoulders, 1 = palm to palm), whatever the size of the body, and the hand stands up
      if (o.clap) { const q = mix(1.12 * hw, SHUT * B.hand, n0('shut')), in1 = Math.max(-0.95, Math.min(0.95, (q - sd * (P['el' + k][0] - P.neck[0])) / (FORE * B.arms))); A[1][1] = mix(A[1][1], Math.PI - Math.asin(in1), o.clap); A[2][1] = mix(A[2][1], Math.PI + mix(-0.12, PRESS, n0('shut')), o.clap); }
      P['wr' + k] = add(P['el' + k], dir(...A[1]), FORE * B.arms); P['tip' + k] = add(P['wr' + k], dir(...A[2]), HAND * B.hand);
      // the hand: hanging, palm to you (a raised arm), from the side (clapping) or on the hip. When the wrist rolls the hand gets narrow, and there it changes. o.fist = how closed it is (grip): one of the 10 pictures from the open hand to the fist
      const up = sst(25, 125, Math.max(A[1][1], Math.acos(Math.cos(A[1][1]) * Math.cos(A[1][0]))) / D2R), rest = o.free ? sst(0, 0.6, k === 'R' && o.onHip || 0) : k === 'R' && o.hip || k === 'L' && o.hipL || 0, fold = sst(0.25, 0.75, n0('fold' + k)), all = { '': (1 - up) * (1 - rest), hip: (1 - up) * rest + up * n0('onHead' + k), palm: up * (1 - n0('clap')) * (1 - n0('onHead' + k)), clap: up * n0('clap') }, grip = n0('fist');
      if (fold) { for (const h in all) all[h] *= 1 - fold; all.hip += fold; }
      if (k === 'L' && B.phone) { P.showing = o.free ? 0 : n0('wave'); const v = snap(P); P.handL = withPhone(v, v * down(P)); } else P['hand' + k] = pick(all, grip);
    }
    if (o.face != null && !spin) {   // dancing turned to one side: everything was placed from the front, now it goes round
      const move = n0('side'), at = (p, a) => { const q = turned([p[0] - move, p[1], p[2]], a); q[0] += move; return q; }; P.angle = { hips: face, chest: face * 0.9 + n0('shoulders') * D2R, head: face * 0.42 };
      for (const k of ['hips', 'waist', 'hipL', 'hipR', 'knL', 'knR', 'anL', 'anR']) P[k] = at(P[k], face); for (const k of ['neck', 'shL', 'elL', 'wrL', 'tipL', 'shR', 'elR', 'wrR', 'tipR']) P[k] = at(P[k], P.angle.chest); P.footL = P.footR = face;
      const tip = (k, v) => { const a = n0('tilt') * v * D2R, x = P[k][0] - P.hips[0], y = P[k][1] - P.hips[1]; P[k][0] = P.hips[0] + x * Math.cos(a) - y * Math.sin(a); P[k][1] = P.hips[1] + x * Math.sin(a) + y * Math.cos(a); };
      tip('waist', 0.45); for (const k of ['neck', 'shL', 'elL', 'wrL', 'tipL', 'shR', 'elR', 'wrR', 'tipR']) tip(k, 1); P.headRoll += n0('tilt') * 0.35 * D2R;   // the trunk bends from the hips, the head follows a little
    }
    if (spin) {   // the head looks first, the shoulders follow the hips
      const a = Math.PI * spin, wave = Math.sin(a) ** 2; P.angle = { hips: a, chest: a - 0.09 * wave, head: a + 0.36 * wave };
      P.hips = turned(P.hips, a); P.waist = turned(P.waist, a); for (const k of ['neck', 'shL', 'elL', 'wrL', 'tipL', 'shR', 'elR', 'wrR', 'tipR']) P[k] = turned(P[k], P.angle.chest); P.headRoll *= Math.cos(a);
    }
    return P;
  }
  // a dance captured from a real person (section 19): m = one instant of it, the direction of every bone (x right, y down, z to the viewer) and the angles of hips, shoulders, trunk, head and feet.
  // Only directions come in, so every body dances it with its own size, and no bone ever changes its length
  const LEG = REST[0] + REST[1], go = (p, v, l) => p.map((c, i) => c + v[i] * l);
  const high = (m, k) => Math.acos(Math.max(-1, Math.min(1, m['fa' + k][1]))) / D2R;   // how high a forearm is: 0 = hanging, 180 = straight up
  function follow(m, s, B) {
    B = B || KID; const face = m.hips * D2R, chest = m.chest * D2R, tilt = m.tilt * D2R, breath = Math.sin(s * 1.5), hw = 56 * B.hip, hx = CX + m.x * LEG * B.legs;
    const P = { body: B, clock: s, spin: 1e-6, dance: true, angle: { hips: face, chest, head: m.turn * D2R }, floor: 1088, flap: (1 - Math.cos(s * 3.1)) / 2, drag: 0, flare: 0, headNod: 0, headRoll: m.head * D2R };
    const low = []; for (const [k, sd] of [['L', -1], ['R', 1]]) {
      const hip = P['hip' + k] = [hx + sd * hw * Math.cos(face), sd * hw * Math.sin(m.hipRoll * D2R), -sd * hw * Math.sin(face)], kn = P['kn' + k] = go(hip, m['th' + k], REST[0] * B.legs), an = P['an' + k] = go(kn, m['si' + k], REST[1] * B.legs);
      P['foot' + k] = m['foot' + k] * D2R; P['turn' + k] = sd * 0.06; low.push(an[1] - LOW * FOOT * B.foot * Math.abs(Math.sin(P['foot' + k])));
    }
    const gap = Math.abs(low[0] - low[1]), drop = 1088 - Math.max(...low) - (gap < 16 * B.legs ? (16 * B.legs - gap) ** 2 / (64 * B.legs) : 0); for (const k of ['L', 'R']) for (const j of ['hip', 'kn', 'an']) P[j + k][1] += drop;   // the lowest foot is on the floor
    for (const k of ['L', 'R']) { const sole = 1088 + LOW * FOOT * B.foot * Math.abs(Math.sin(P['foot' + k])), up = (sole - P['an' + k][1]) / B.legs; P['pitch' + k] = m['toe' + k] * (m['toe' + k] < 0 ? 1 : sst(4, 60, up)); }
    const down = [0, 1, 2].map(i => (m.thL[i] + m.thR[i]) / 2 + (i === 1 ? 0.3 : 0)); P.cloth = {}; for (const k of ['L', 'R']) { const v = [0, 1, 2].map(i => mix(down[i], m['th' + k][i], 0.45)), l = Math.hypot(...v); P.cloth['kn' + k] = go(P['hip' + k], v, REST[0] * B.legs / l); }
    const up = [Math.sin(tilt), -Math.cos(tilt), 0], half = [Math.sin(tilt * 0.55), -Math.cos(tilt * 0.55), 0]; P.hips = [hx, drop - 12, 0]; P.waist = go([hx, drop, 4], half, 162 * B.trunk); P.neck = go(P.waist, go(up.map(v => v * 326), half, -162), B.trunk); P.neck[2] = 6;
    const sh = go(P.neck, up, -40 * B.trunk); for (const [k, sd] of [['L', -1], ['R', 1]]) {
      const w = 87 * B.chest, r = m.shoulderRoll * D2R; P['sh' + k] = [sh[0] + sd * w * Math.cos(chest) * Math.cos(r), sh[1] + sd * w * Math.sin(r) - breath, -sd * w * Math.sin(chest)];
      P['el' + k] = go(P['sh' + k], m['ua' + k], UPPER * B.arms); P['wr' + k] = go(P['el' + k], m['fa' + k], FORE * B.arms); P['tip' + k] = go(P['wr' + k], m['fa' + k], HAND * B.hand);
      const u = m['fist' + k] == null ? sst(25, 75, high(m, k)) : m['fist' + k]; P['hand' + k] = k === 'L' && B.phone ? withPhone(snap(P)) : pick({ '': 1 - u, hip: 0, palm: u, clap: 0 }, 0.8 + 0.2 * Math.max(0, 2 * u - 1));
    }
    return P;
  }
  // how high the ankle is over the place where it stands (a shoe seen from the side is not as tall as the painted one)
  const above = (P, k) => 1088 + (P.dance ? LOW * FOOT * P.body.foot * Math.abs(Math.sin(P['foot' + k])) : 0) - P['an' + k][1];
  // from one dance to another one: the bones turn, so none changes its size, and the lowest foot stays on the floor. Both poses with an angle (P.dance)
  const CHAIN = ['L', 'R'].flatMap(k => [['hip', 'kn'], ['kn', 'an'], ['sh', 'el'], ['el', 'wr'], ['wr', 'tip']].map(([a, b]) => [a + k, b + k]));
  function blend(A, B, t) {
    const v = (a, b) => a.map((c, i) => mix(c, b[i], t)), P = { ...A, angle: {} }, h = Math.min(above(A, 'L'), above(A, 'R')), g = Math.min(above(B, 'L'), above(B, 'R'));
    for (const k of ['drag', 'flare', 'headNod', 'headRoll', 'flap', 'footL', 'footR', 'turnL', 'turnR', 'pitchL', 'pitchR']) P[k] = mix(A[k], B[k], t); for (const k in A.angle) P.angle[k] = mix(A.angle[k], B.angle[k], t);
    for (const k of ['hips', 'waist', 'neck', 'hipL', 'hipR', 'shL', 'shR']) P[k] = v(A[k], B[k]);
    for (const [a, b] of CHAIN) { const p = A[b].map((c, i) => c - A[a][i]), q = B[b].map((c, i) => c - B[a][i]), l = Math.hypot(...p), m = Math.hypot(...q), u = p.map((c, i) => mix(c / l, q[i] / m, t)), far = (1 - (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / l / m) / 2; u[2] += 4 * t * (1 - t) * far; P[b] = go(P[a], u, mix(l, m, t) / Math.hypot(...u)); }   // almost opposite: it goes round in front of the body
    const lift = Math.min(above(P, 'L'), above(P, 'R')) - mix(h, g, t); for (const k of [...new Set(CHAIN.flat()), 'hips', 'waist', 'neck']) P[k][1] += lift;
    const cloth = (Q, k) => (Q.cloth && Q.cloth['kn' + k] || Q['kn' + k]).map((c, i) => c - Q['hip' + k][i]); P.cloth = {}; for (const k of ['L', 'R']) P.cloth['kn' + k] = go(P['hip' + k], v(cloth(A, k), cloth(B, k)), 1);
    for (const k of ['L', 'R']) { const a = A['hand' + k], b = B['hand' + k], d = P['wr' + k].map((c, i) => c - P['el' + k][i]), all = {}; for (const h in { ...a.all, ...b.all }) all[h] = mix(a.all[h] || 0, b.all[h] || 0, t);
      const up = all[''] * sst(60, 130, Math.acos(Math.max(-1, Math.min(1, d[1] / Math.hypot(...d)))) / D2R) * Math.min(1, 5 * t, 5 - 5 * t); all[''] -= up; all.palm += up;   // an arm that goes up on the way has a raised hand
      P['hand' + k] = pick(all, mix(a.grip, b.grip, t)); const from = a.lie || 0, to = b.lie || 0; if (from || to) P['hand' + k].lie = mix(from, to, from > to ? Math.min(1, 2 * t) : Math.max(0, 2 * t - 1)); }   // on the way to the hand of the selfie the phone stands up in the first half: the picture changes with it already standing
    return P;
  }
  const project = p => { const s = CAM_D / (CAM_D - p[2]); return [CX + (p[0] - CX) * s, CAM_Y + (p[1] - CAM_Y) * s, s]; };
  // the hand as the arm puts it on the screen, from the wrist, in hand lengths
  const onScreen = (P, k) => { const w = project(P['wr' + k]), t = project(P['tip' + k]), n = HAND * P.body.hand * w[2]; return [(t[0] - w[0]) / n, (t[1] - w[1]) / n]; };
  // where the hand ends on the screen. The hand of the phone never points at you so much that it becomes a line (RN-17): it keeps KEPT of its length, and points where it was pointing (P.handTo, from facing) instead of jumping over
  function handTip(P, k) {
    const t = project(P['tip' + k]); if (!P.body.phone || k !== (P.phoneIn || 'L')) return t; const q = onScreen(P, k), r = Math.hypot(...q); if (r >= FREE && P.handTo == null) return t;
    const w = project(P['wr' + k]), n = HAND * P.body.hand * w[2], a = P.handTo != null ? P.handTo : r > 1e-3 ? Math.atan2(q[1], q[0]) : -Math.PI / 2, l = r >= FREE ? r : Math.sqrt(r * r + KEPT * KEPT * (1 - (r / FREE) ** 2) ** 2); return [w[0] + Math.cos(a) * l * n, w[1] + Math.sin(a) * l * n, t[2]];
  }
  // where the middle of the sole of a shoe is on the picture: the shoe goes out from the ankle the way the foot is turned. Its shadow is there, not under the ankle (section 27)
  function toe(P, k) {
    const a = project(P['an' + k]), B = P.body, pt = P['pitch' + k], r = P['turn' + k], fl = FOOT * B.foot * a[2] * (pt > 0 ? 1 + 0.2 * pt : 1 + 0.32 * pt), rest = (J['sol' + k][0] - J['an' + k][0]) / FOOT, foot = P['foot' + k];
    if (P.dance) { const v = pt * Math.sin(foot), x = (rest * 0.4 + r) * Math.cos(foot) * fl, h = fl * (1 - LOW * Math.abs(Math.sin(foot))), c = Math.cos(v), s = Math.sin(v); return [a[0] + x * c - h * s, a[1] + x * s + h * c]; }
    return [a[0] + (rest * 0.4 + r) * (P.spin ? Math.cos(foot) : 1) * fl, a[1] + fl];
  }
  // 2D affine of each bone: rest segment -> projected segment (length may shrink with depth, width follows the camera)
  function matrices(P) {
    const out = new Float32Array(NAMES.length * 6), B = P.body;
    const put = (n, A, B, wide) => { const [a, b] = BONES[n].map(k => J[k]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      const vx = (B[0] - A[0]) / L, vy = (B[1] - A[1]) / L, l = Math.hypot(vx, vy) || 1e-6, px = -vy / l * wide, py = vx / l * wide;   // image of u and of its perpendicular
      const m0 = vx * ux - px * uy, m1 = vx * uy + px * ux, m2 = vy * ux - py * uy, m3 = vy * uy + py * ux;
      out.set([m0, m1, m2, m3, A[0] - m0 * a[0] - m1 * a[1], A[1] - m2 * a[0] - m3 * a[1]], IX[n] * 6); };
    const q = k => project(P[k]);
    const seg = (n, a, b, k) => put(n, a, b, (a[2] + b[2]) / 2 * k);
    seg('pelvis', q('hips'), q('waist'), B.hip); seg('chest', q('waist'), q('neck'), B.chest);
    const n = q('neck'), hl = len('neck', 'head') * B.head, ny = n[1] + P.headNod + B.drop; put('head', [n[0], ny], [n[0] + Math.sin(P.headRoll) * hl, ny - Math.cos(P.headRoll) * hl], n[2] * B.head);
    for (const k of ['L', 'R']) {
      const arm = B.limb * (B.thin || 1); seg('ua' + k, q('sh' + k), q('el' + k), arm); seg('fa' + k, q('el' + k), q('wr' + k), arm); seg('ha' + k, q('wr' + k), handTip(P, k), B.hand);
      seg('th' + k, q('hip' + k), q('kn' + k), B.limb); seg('si' + k, q('kn' + k), q('an' + k), B.limb);
      const a = q('an' + k); put('fo' + k, a, toe(P, k), a[2] * B.foot);
    }
    return out;
  }
  // angle of each bone in the turn
  function angles(P) { const a = P.angle, leg = k => ['th' + k, a.hips, 'si' + k, (a.hips + P['foot' + k]) / 2, 'fo' + k, P['foot' + k]], out = new Float32Array(NAMES.length * 2);
    const all = ['pelvis', a.hips, 'chest', a.chest, 'head', a.head, ...['uaL', 'faL', 'haL', 'uaR', 'faR', 'haR'].flatMap(n => [n, a.chest]), ...leg('L'), ...leg('R')]; for (let i = 0; i < all.length; i += 2) { out[IX[all[i]] * 2] = Math.cos(all[i + 1]); out[IX[all[i]] * 2 + 1] = Math.sin(all[i + 1]); } return out; }
  // each bone in the painting: where it starts and the direction to the right of it
  const SIDE = NAMES.map(n => { const [a, b] = BONES[n].map(k => J[k]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l, y = -(b[0] - a[0]) / l, d = x < 0 ? -1 : 1; return [a[0], a[1], x * d, y * d]; });
  // how round each piece is: depth = half of its width x ratio, never more than the limit. The head is a ball, the trunk is oval, the shoe goes to the front
  const soft = (z, most) => most * Math.tanh(z / most);
  function thick(name, half, y, front) {
    if (name === 'body' || name === 'hairB') { const t = sst(312, 276, y), tall = name === 'body' ? [0.76, 70] : [0.62, 84]; return mix(soft(half * tall[0], tall[1]), soft(half * 0.92, 112), t); }
    if (name === 'hips') return soft(half * 0.78, 82); if (name === 'skirt') return soft(half * 0.9, 240); if (name === 'hair') return soft(half * 0.62, 84); if (name === 'hat') return soft(half * 0.96, 150); if (name.startsWith('arm')) return soft(half * 0.95, 78);
    return mix(soft(half, 62), front ? 104 : 42, sst(1096, front ? 1204 : 1180, y));
  }
  // the shape of a piece in the turn, from its own outline: every stretch of a row is half an ellipse, deep in the middle and closed at both ends
  const HEAD = [45, 62, 73, 81, 86, 89, 91, 92, 91, 90, 91, 91, 88, 80, 61, 54, 40, 30, 29];   // half of the width of the head without the hair tails, every 12 lines from 64 on
  const wideAt = y => { const i = Math.min(17.99, Math.max(0, (y - 64) / 12)), n = Math.floor(i); return Math.round(mix(HEAD[n], HEAD[n + 1], i - n)); };
  const JAW = 246, HEM = 50;   // the tips of the long hair
  // the head seen from the side, in the painting of the front: the head itself stays where it is painted (a face spread along the curve is not a face), and the hair beside it, up to the outline, is spread along the curve
  function beside(x, s, y, inset) {
    const sd = x < CX ? -1 : 1, e = sd < 0 ? s[0] : s[1], b = CX + sd * wideAt(y), mid = (s[0] + s[1]) / 2, half = (s[1] - s[0]) / 2;
    if (s[0] > CX || s[1] < CX || (e - b) * sd < inset + 2 || (x - b) * sd <= 0) return Math.min(s[1] - inset, Math.max(s[0] + inset, x));
    const turn = q => Math.acos(Math.min(1, Math.max(-1, sd * (q - mid) / half))); return e - sd * (inset + ((e - b) * sd - inset) * turn(x) / turn(b));
  }
  function relief(name, cut, x0, y0, w, h, tails) {   // tails: hair tied at both sides, or 'loose': long hair that goes on behind her shoulders
    const loose = tails === 'loose';
    const apart = (s, y) => { const wide = wideAt(y), cuts = [CX - wide, CX + wide].filter(x => x > s[0] + 4 && x < s[1] - 4 && (y < 276 || Math.abs((x < CX ? s[0] : s[1]) - CX) > 75)), e = [s[0], ...cuts, s[1]]; return e.slice(1).map((x, i) => [e[i], x]); };   // hair tied at both sides: the head keeps its round outline and each tail is round by itself
    const rows = []; for (let r = 0; r < h; r++) { const out = [], d = cut.data, k = r * w * 4 + 3; let l = -1; for (let x = 0; x <= w; x++) { const on = x < w && d[k + x * 4] > 120; if (on && l < 0) l = x; if (!on && l >= 0) { if (out.length && l + x0 - out[out.length - 1][1] < 4) out[out.length - 1][1] = x + x0; else if (x - l > 3) out.push([l + x0, x + x0]); l = -1; } } rows.push((name === 'skirt' || name === 'hairB') && out.length > 1 ? [[out[0][0], out[out.length - 1][1]]] : tails && name === 'body' && r + y0 < 306 && !loose ? out.flatMap(q => apart(q, r + y0)) : out); }
    // the colour just inside each end of every stretch: front and back meet there, and each one goes half way to the other
    const rims = rows.map((row, r) => row.map(s => [0, 1].map(e => { const m = [0, 0, 0, 0]; for (let j = 5; j < 12; j++) { const x = e ? s[1] - j : s[0] + j, k = (r * w + x - x0) * 4; if (x < s[0] || x >= s[1] || cut.data[k + 3] < 200) continue; for (let c = 0; c < 3; c++) m[c] += cut.data[k + c]; m[3]++; } return m; })));
    function rim(x, y, e) { const m = [0, 0, 0, 0]; for (let r = Math.max(0, y - y0 - 6); r <= Math.min(h - 1, y - y0 + 6); r++) { let best = 1e9, i = -1; rows[r].forEach((s, j) => { const d = Math.abs(s[e] - x); if (d < best) { best = d; i = j; } }); if (i >= 0 && best < 40) rims[r][i][e].forEach((v, c) => { m[c] += v; }); } return m[3] ? m.slice(0, 3).map(v => v / m[3]) : null; }
    const at = y => rows[Math.round(y) - y0] || [], near = y => { for (let k = 0; k <= 13; k++) for (const q of [y - k, y + k]) if (at(q).length) return at(q); return []; };
    // a hem is a ring: below the widest row the cloth stays as open as there
    const from = name === 'skirt' ? y0 : name === 'body' ? 470 : name.startsWith('leg') ? 1150 : 1e9, ring = []; let l = 1e9, r = -1, widest = y0; for (let y = Math.max(from, y0); y < y0 + h; y++) { for (const s of at(y)) { if (s[0] < l || s[1] > r) widest = y; l = Math.min(l, s[0]); r = Math.max(r, s[1]); } ring[y] = [l, r]; }
    if (name === 'hairB') for (let y = y0 + h - HEM; y < y0 + h; y++) ring[y] = near(y0 + h - HEM)[0];   // long hair: the tips stay as far from her back as the hair just above them, or they show through her front
    const shut = name === 'body' && !(tails && !loose) && (loose || at(288).every(q => q[1] - q[0] < 130));
    const head = y => name === 'body' || name === 'hairB' ? sst(285, 262, y) : 0;   // near the ears the head closes earlier: from the side an ear is not as wide as the head
    function depth(x, y, front) {
      let s = ring[Math.round(y)]; if (!s || s[1] < 0) { let far = 1e9; s = null; for (const q of near(y)) { const d = Math.max(q[0] - x, x - q[1], 0); if (d < far) { far = d; s = q; } } } if (!s) return 0;
      const oval = (l, r, part) => { const half = (r - l) / 2, u = Math.min(1, Math.abs(x - (l + r) / 2) / half); return thick(part, half, y, front) * Math.pow(1 - u * u, 0.5 + 0.22 * head(y)); };
      let z = oval(s[0], s[1], name); if (name === 'hips' && y > 552) z = mix(z, x < CX ? oval(s[0], CX, 'leg') : oval(CX, s[1], 'leg'), sst(620, 700, y));   // the hips end as two legs
      if (shut && front && s[1] - s[0] > 130 && y < 300) {   // under the chin the face closes to meet the neck, and long locks go back to meet the hair behind her
        const t = sst(JAW, 281, y), u = (2 * x - s[0] - s[1]) / (s[1] - s[0]); z *= 1 - 0.68 * t; if (loose) z -= 70 * t * sst(34, 84, Math.abs(x - CX)) * Math.sqrt(Math.max(0, 1 - u * u));
      }
      return front && name === 'body' ? z + 15 * Math.exp(-(((x - CX) / 13) ** 2) - ((y - 214) / 15) ** 2) : z;
    }
    // the net follows the outline, so front and back meet on the same line. at = where each point is in the painting; to = where it goes
    // when she is seen from the side (a hem is closed all around); from = the painting it shows then, without the thin edge of the outline
    function net(end, tucked, rear) {
      const STEP_Y = 7, list = [], last = y0 + h - 1; for (let y = y0; y <= last; y++) if (at(y).length && (!list.length || y - list[list.length - 1] >= STEP_Y || y === last || !at(y + 1).length)) list.push(y);
      let flat = last; if (name === 'skirt') while (flat > widest && !(at(flat).length && at(flat)[0][1] - at(flat)[0][0] > 0.6 * (ring[flat][1] - ring[flat][0]))) flat--;   // the last tips of the cloth go in when she turns
      const rest = [], to = [], from2 = [], ends = [], strips = [], low = end ? end - last : 0, laps = name.startsWith('arm') ? 0.6 : 0;
      const q0 = q => (q[0] + q[1]) / 2, strip = (ya, a, sa, yb, b, sb) => { const n = Math.min(18, Math.max(3, Math.round(Math.max(a[1] - a[0], b[1] - b[0]) / 11))), o = rest.length / 2;
        for (const [y, q, whole, lap] of [[ya, a, sa, -laps], [yb, b, sb, laps]]) for (let i = 0; i <= n; i++) {
          const x = q[0] + (q[1] - q[0]) * (1 - Math.cos(Math.PI * i / n)) / 2, mid = (whole[0] + whole[1]) / 2, half = (whole[1] - whole[0]) / 2, u = (x - mid) / half, g = ring[y], open = g && g[1] > 0 && name !== 'hairB' && (name === 'skirt' || y > widest), inset = Math.min(6, half * 0.3);
          ends.push([whole, y, u]); rest.push(x, y + lap);   // each strip of an arm goes a little over the next one: with it bent, thin lines opened between them
          to.push(open ? (g[0] + g[1]) / 2 + u * (g[1] - g[0]) / 2 : x, Math.min(flat, y) + low * sst(1150, last, y));
          const wrap = mid + (half - inset) * 0.96 * Math.asin(Math.min(1, Math.max(-1, u))) * 2 / Math.PI, plain = Math.min(whole[1] - inset, Math.max(whole[0] + inset, x)), upper = name === 'body' ? sst(336, 306, y) : 0, collar = upper && sst(281, 296, y);   // from the side, every piece goes around her: the painting is spread along the curve, so its sides do not stretch into lines. Only the face, the neck and the collar stay as they are painted
          from2.push(upper ? mix(wrap, mix(rear ? wrap : beside(x, whole, y, inset), plain, collar), upper) : wrap, y);
        }
        const idx = []; strips.push([(q0(a) + q0(b)) / 2, idx, ya]); for (let i = 0; i < n; i++) idx.push(o + i, o + i + 1, o + n + 1 + i, o + i + 1, o + n + 2 + i, o + n + 1 + i); };
      const part = (s, i, all) => [i ? Math.max(s[0], (all[i - 1][1] + all[i][0]) / 2) : s[0], i < all.length - 1 ? Math.min(s[1], (all[i][1] + all[i + 1][0]) / 2) : s[1]];   // a stretch that opens in two gives a part to each one
      for (let j = 1; j < list.length; j++) { const A = at(list[j - 1]), B = at(list[j]), where = q => !tails || loose || Math.abs(q0(q) - CX) < 45 ? 0 : q[0] < CX ? -1 : 1, touch = (p, q) => p[0] < q[1] && q[0] < p[1] && where(p) === where(q); if (list[j] - list[j - 1] > STEP_Y + 6) continue;
        for (const p of A) for (const q of B) if (touch(p, q)) { const bs = B.filter(k => touch(p, k)), as = A.filter(k => touch(k, q)), u = part(p, bs.indexOf(q), bs), v = part(q, as.indexOf(p), as); if (u[1] > u[0] && v[1] > v[0]) strip(list[j - 1], u, p, list[j], v, q); } }
      const right = strips.slice().sort((a, b) => a[0] - b[0]).flatMap(s => s[1]), left = strips.sort((a, b) => b[0] - a[0]).flatMap(s => s[1]);   // what is near you is drawn last
      const tail = tails && name === 'body' ? strips.filter(s => s[0] > CX + 70).reduce((n, s) => n + s[1].length, 0) : 0, tail2 = tail && strips.filter(s => s[0] < CX - 70).reduce((n, s) => n + s[1].length, 0);
      return { rest, to, from: from2, ends, tail, tail2, idx: right, other: left, down: name.startsWith('arm') ? strips.slice().sort((a, b) => a[2] - b[2]).flatMap(s => s[1]) : null, tilt: name === 'skirt' ? (y => Math.min(64, last - widest) * sst(y0 + 40, widest, y)) : name === 'body' && !tucked ? (y => Math.min(14, last - widest) * sst(500, widest, y)) : null, wide: (r - l) / 2 };
    }
    const neck = y => near(y).find(s => s[0] < CX && s[1] > CX);
    return { depth, net, rim, neck, last: y0 + h - 1 };
  }
  // how much each point of the painting obeys each bone
  // with hair that hangs behind, the hair of the head painting beside the neck goes with the head alone, as the hanging hair does (section 26):
  // the neck ends 56 to 76 points from the axis; above row 284 to 294 what is beside it is hair
  const BESIDE = [56, 76, 284, 294];
  function weights(part, x, y, opt) {
    const w = {}, L = x < CX, sd = L ? 'L' : 'R', mx = L ? x : 2 * CX - x;     // the base is mirrored, so one side is described
    const add = (n, v) => { if (v > 1e-4) w[n] = (w[n] || 0) + v; };
    const arm = (v, s) => { const e = sst(-34, 34, along('el', s, x, y)), h = sst(-16, 16, along('wr', s, x, y)); add('ua' + s, v * (1 - e)); add('fa' + s, v * e * (1 - h)); add('ha' + s, v * e * h); };
    const leg = (v, s) => { const e = sst(806, 918, y), f = sst(1064, 1108, y); add('th' + s, v * (1 - e)); add('si' + s, v * e * (1 - f)); add('fo' + s, v * e * f); };
    if (part.endsWith('B')) part = part.slice(0, -1);
    if (part === 'face' || part === 'shade' || part === 'eyes' || part === 'hat' || part === 'rise' || part === 'earL' || part === 'earR' || part === 'side') return part === 'eyes' ? (trunk(1), w) : { head: 1 }; if (part === 'strap' || part === 'bag') { trunk(1); return w; } if (part === 'back') return { chest: 1 }; if (part === 'neck' || part === 'front' || part === 'smile' || part === 'wink' || part === 'grin' || part === 'kiss' || part === 'pout' || part.startsWith('braid')) { trunk(1); return w; }
    if (part === 'hair') { const v = sst(280, 470, y); add('head', 1 - 0.45 * v); add('chest', 0.45 * v); return w; }
    if (part === 'skirt') { const c = opt.follow * sst(opt.waist + 40, opt.hem, y), r = sst(CX - 95, CX + 95, x); add('thL', c * (1 - r)); add('thR', c * r); trunk(1 - c); return w; }
    if (part.startsWith('phone')) return part === 'phoneR' ? { haR: 1 } : { haL: 1 };
    if (/[LR]$/.test(part) && HANDS.includes(part.slice(0, -1))) { const k = part.slice(-1), h = sst(-16, 16, along('wr', k, x, y)); add('fa' + k, 1 - h); add('ha' + k, h); return w; }
    if (part === 'armL' || part === 'armR') { const s = part[3], m = s === 'L' ? x : 2 * CX - x, v = y > opt.armpit[s] ? 1 : sst(24, -24, m - edge(y)); arm(v, s); trunk(1 - v); return w; }
    if (part === 'legL' || part === 'legR') { const v = sst(556, 690, y); leg(v, part[3]); trunk(1 - v); return w; }
    const v = y > 300 && y <= opt.armpit[sd] ? sst(24, -24, mx - edge(y)) : 0; if (v) arm(v, sd);
    const g = sst(556, 690, y) * (1 - v), half = 46, r = sst(CX - half, CX + half, x); if (g) { leg(g * (1 - r), 'L'); leg(g * r, 'R'); }
    trunk(1 - v - g); return w;
    function trunk(k) { if (k <= 1e-4) return; const c = sst(560, 400, y), h = part === 'body' && opt && opt.long ? Math.max(sst(312, 262, y), sst(BESIDE[0], BESIDE[1], Math.abs(x - CX)) * sst(BESIDE[3], BESIDE[2], y)) : sst(312, 262, y); add('pelvis', k * (1 - c)); add('chest', k * c * (1 - h)); add('head', k * c * h); }
  }
  const edge = y => y < 432 ? mix(246, 284, sst(318, 432, y)) : mix(284, 206, (y - 432) / 330);   // line between arm and trunk
  const SPIN = Object.fromEntries(['L', 'R'].map(k => { const [a, b] = [J['el' + k], J['wr' + k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, off = k === 'L' ? 2 : -2; return [k, [b[0] - uy * off, b[1] + ux * off, ux, uy]]; }));   // the middle of the wrist and the way the forearm points, in the painting
  function along(j, s, x, y) { const from = j === 'el' ? 'sh' : 'el', a = J[from + s], b = J[j + s], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((x - b[0]) * (b[0] - a[0]) + (y - b[1]) * (b[1] - a[1])) / l; }
  const inPart = { armL: (x, y, l) => y > 318 && x < l[y], armR: (x, y, l, r) => y > 318 && 2 * CX - x < r[y], legL: (x, y) => y > 600 && x < CX + 1 && (x > edge(y) || y > 770), legR: (x, y) => y > 600 && x > CX - 1 && (2 * CX - x > edge(y) || y > 770),
    hair: () => true, eyes: () => true, skirt: () => true, hat: () => true, hips: (x, y) => y < 652,
    body: (x, y, l, r) => y < 652 && !(y > 318 && (x < l[y] - 1 || 2 * CX - x < r[y] - 1)) };

  // accessories come already cut, in their own box of the painting: behind her, around the neck, across the body, on the face and head
  const EXTRA = ['back', 'braids', 'neck', 'front', 'shade', 'wink', 'kiss', 'face', 'smile', 'grin', 'pout'];
  const GRIPS = 10, HOOK = 7, HANDS = ['clap', 'hip', ...Array.from({ length: GRIPS }, (_, i) => 'grip' + i), 'vee', 'thumb', 'hold', 'hook'], pic = h => /palm|fist/.test(h.kind) ? 'grip' + Math.round(Math.max(0, Math.min(1, h.grip)) * (GRIPS - 1)) : h.kind;   // the pictures of the hand, and which one shows
  const AREA = { armL: [0, 316, CX, H], armR: [CX, 316, W, H], legL: [0, 598, CX + 3, H], legR: [CX - 2, 598, W, H], hips: [0, 0, W, 654], body: [0, 0, W, 654] };   // left, top, right, bottom

  const TRUNK = ['body', 'hips', 'skirt', 'front'];
  const VS = 'attribute vec2 p;attribute vec2 q;attribute vec2 r;attribute vec3 m;uniform float k;varying vec3 tint;uniform vec4 view;varying vec2 uv;void main(){uv=mix(q,r,k)/vec2(720.,1280.);tint=mix(vec3(1.),m,k);vec2 s=p*view.z+view.xy;gl_Position=vec4(2.*s.x/view.w-1.,1.-s.y/640.,0.,1.);}';
  // look = where the iris goes (to the right, down) and its size, eyes = where the two are in the painting.
  // the iris moves inside the white of the eye; the lids, the lashes and the skin are never touched
  const FS = `precision highp float;uniform sampler2D t;uniform vec4 box;uniform float lum;uniform float al;uniform vec3 look;uniform vec3 eyes;uniform float fade;uniform vec3 wipe;uniform float crop;uniform float shut;varying vec2 uv;varying vec3 tint;
vec4 px(vec2 w){return texture2D(t,(w-box.xy)/box.zw);}
vec4 gaze(vec2 w,vec2 o,vec4 c,float s){float d=distance(w,o);if(d>25.)return c;float r=look.z,hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),old=1.-smoothstep(r-.2,r+1.3,d),white=smoothstep(.3,.16,(hi-lo)/max(hi,.01))*smoothstep(.42,.6,hi);
vec2 v=w-look.xy;vec3 e=mix(mix(c.rgb,px(o+vec2(s*(r+3.5),1.)).rgb,old),px(v).rgb,1.-smoothstep(r-.6,r+.6,distance(v,o)));return vec4(mix(c.rgb,e,max(white,old)),c.a);}
void main(){vec2 w=uv*vec2(720.,1280.);vec4 c=px(w);if(look.z>0.)c=w.x<360.?gaze(w,eyes.xz,c,-1.):gaze(w,eyes.yz,c,1.);
float k=1.+(lum-1.)*smoothstep(.5,.68,uv.y);gl_FragColor=vec4(min(c.rgb*k*tint,vec3(c.a)),c.a)*(1.-smoothstep(al-.004,al+.004,uv.y))*fade*mix(clamp((uv.x-wipe.x)*wipe.y+1.,0.,1.),1.,smoothstep(wipe.z-.0012,wipe.z+.0012,uv.y))*smoothstep(crop-.0012,crop+.0012,uv.y)*(1.-smoothstep(shut-.014,shut,uv.x));}`;
  function create(canvas) {
    const gl = ['webgl2', 'webgl'].reduce((g, k) => g || canvas.getContext(k, { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }), null);
    const mips = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    // the cuts of the turn are born off (crop -1, shut 2): the flat drawing never sets them, and a crop left at 0 hides what is above the top of the painting (a tall hat)
    const aP = gl.getAttribLocation(pr, 'p'), aQ = gl.getAttribLocation(pr, 'q'), aR = gl.getAttribLocation(pr, 'r'), aT = gl.getAttribLocation(pr, 'm'), uK = gl.getUniformLocation(pr, 'k'), uV = gl.getUniformLocation(pr, 'view'), uL = gl.getUniformLocation(pr, 'lum'), uA = gl.getUniformLocation(pr, 'al'), uB = gl.getUniformLocation(pr, 'box'), uW = gl.getUniformLocation(pr, 'look'), uE = gl.getUniformLocation(pr, 'eyes'), uF = gl.getUniformLocation(pr, 'fade'), uX = gl.getUniformLocation(pr, 'wipe'), uY = gl.getUniformLocation(pr, 'crop'), uZ = gl.getUniformLocation(pr, 'shut'); gl.uniform1f(uZ, 2); gl.uniform1f(uY, -1);
    gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aQ); gl.enableVertexAttribArray(aR); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const KEEP = 200, store = new Map();   // pieces already in the video memory, the oldest leaves first (one girl = up to 18, 24 hands and 14 more for her back; three of them dance together)
    // L = { hair, legs, skirt, top (with the head on it), eyes: { key, draw() -> image }; cloth: { waist, hem, follow, swing } }
    // plus the accessories, back, neck, front and face: { key, box: [x, y, w, h], draw() -> image of the box in any size, flap, swing }
    // key = what makes that picture different from another one: the same key is never built twice
    function pixels(img) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), a = new Uint32Array(d.data.buffer); let l = W, t = H, r = 0, b = 0;
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (a[i] >>> 24) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y; }
      return { data: d.data, box: [Math.max(0, l - 2), Math.max(0, t - 2), Math.min(W, r + 3), Math.min(H, b + 3)] }; }
    const SOURCE = { hair: 'hair', eyes: 'eyes', legL: 'legs', legR: 'legs', hips: 'legs', skirt: 'skirt', armL: 'top', armR: 'top', body: 'top' };
    // what the back needs: pieces of the painting of the back (L.behind) and accessories with depth
    const BACK = { bodyB: 'top', legLB: 'legs', legRB: 'legs', hipsB: 'legs', skirtB: 'skirt', hairB: 'hair', hat: 'hat' }, WORN = { rise: 'rise', bag: 'bag', strap: 'strap', earL: 'earL', earR: 'earR', braidL: 'braidL', braidR: 'braidR', faceS: 'face', side: 'side', sideL: 'sideL', quarter: 'quarter', quarterL: 'quarterL' }, ROUND = { neckS: 'neck', backS: 'back' };
    function rear(L, parts, most) {   // builds up to 'most' of the missing ones; true = all there
      let left = most; const waist = (L.cloth || {}).waist, take = (name, o, make) => { if (!o) return; const id = name + '|' + o.key; let p = store.get(id); if (!p) { if (left-- <= 0) return; p = make(); } store.delete(id); store.set(id, p); parts[name] = p; };
      for (const n in BACK) { const o = L.behind[BACK[n]]; take(n, o, () => { const all = {}; build({ [BACK[n]]: o, cloth: L.cloth }, Object.keys(BACK).filter(k => BACK[k] === BACK[n]), all, parts.body.armpit); return all[n]; }); }
      // the blouse without the head, front and back, as a round piece of its own (for a head whose hair goes below the chin: see drawTurn)
      if (L.behind.hood && parts.bodyB) { take('hood', L.behind.hood, () => { const f = {}, b = {}; build({ top: L.behind.hood, cloth: L.cloth }, ['body'], f, parts.body.armpit); build({ top: L.behind.hoodB, cloth: L.cloth }, ['bodyB'], b, parts.body.armpit); if (!f.body.n || !b.bodyB.n) return { n: 0 }; curl('body', f.body, b.bodyB, 0, false); curl('body', b.bodyB, f.body, 0, true); f.body.mate = b.bodyB; return f.body; }); if (parts.hood && parts.hood.mate) parts.hoodB = parts.hood.mate; }
      for (const n in WORN) take(n, L.behind[WORN[n]], () => { const q = L.behind[WORN[n]]; return Object.assign(extra(n === 'faceS' ? 'face' : n === 'sideL' || n.startsWith('quarter') ? 'side' : n, q, 14), { pin: q.pin || (n.startsWith('ear') ? q.box[0] + q.box[2] / 2 : 0), low: q.low || 0, whole: !!q.whole, ear: q.ear, neck: q.neck }); }); if (left >= 0) for (const n in parts) if (parts[n].relief && n !== 'eyes') { const p = parts[n]; if (p.round && /^body/.test(n) && p.opt.waist !== waist) { loose(p); }   // the same blouse, now tucked in a skirt or out of the trousers
        if (p.round) continue; if (left-- <= 0) break; if (/^body/.test(n)) p.opt = { ...p.opt, waist }; curl(n.replace(/B$/, ''), parts[n], parts[/B$/.test(n) ? n.slice(0, -1) : n + 'B'], /^leg.B$/.test(n) && parts[n.slice(0, 4)].relief ? parts[n.slice(0, 4)].relief.last : 0, n === 'bodyB'); } for (const n in ROUND) take(n, L[ROUND[n]], () => extra(ROUND[n], L[ROUND[n]], 14)); return left >= 0;
    }
    // the round net of a piece, front and back; the two halves overlap a little, so no line shows between them
    function curl(name, o, mate, end, nape) {
      const { rest, to, from, ends, tail, tail2, idx, other, down, tilt, wide } = o.relief.net(end, o.opt.waist, nape), n = rest.length / 2, get = f => Float32Array.from({ length: n }, (_, i) => f(to[2 * i], ends[i][1])), r = gl.createBuffer(), e2 = gl.createBuffer(), e3 = down && gl.createBuffer();
      if (down) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e3); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(down), gl.STATIC_DRAW); }   // an arm from the shoulder to the hand: a forearm folded up is over the sleeve
      gl.bindBuffer(gl.ARRAY_BUFFER, r); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(from), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e2); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(other), gl.STATIC_DRAW);
      const swing = o.opt.swing || 0, c = o.opt, tint = new Float32Array(n * 3).fill(1), seen = new Map(), m = mate && mate.relief && gl.createBuffer();
      if (m) {
        ends.forEach(([s, y, u], i) => {
          const e = u > 0 ? 1 : 0, w = sst(0.45, 1, Math.abs(u)), id = s[e] + '/' + y + '/' + e; if (!w) return;
          if (!seen.has(id)) { const a = o.relief.rim(s[e], y, e), b = mate.relief.rim(s[e], y, e); seen.set(id, a && b && a.map((v, k) => Math.min(1.5, Math.max(0.6, (v + b[k] + 8) / 2 / (v + 4))))); }
          const k = seen.get(id); if (k) for (let j = 0; j < 3; j++) tint[3 * i + j] = mix(1, k[j], w);
        }); gl.bindBuffer(gl.ARRAY_BUFFER, m); gl.bufferData(gl.ARRAY_BUFFER, tint, gl.STATIC_DRAW);
      }
      // facing you, the nape is as narrow as the neck in front of it, and it opens as she turns: no skin beside the collar when the turn starts and ends
      const shape = rest.slice(); if (nape) for (let i = 0; i < n; i++) { const y = rest[2 * i + 1], a = y > 276 && y < 316 && o.relief.neck(y), b = a && mate.relief.neck(y); if (!b) continue; const x = rest[2 * i]; if (x >= a[0] && x <= a[1]) shape[2 * i] = Math.min(b[1] - 1, Math.max(b[0] + 1, x)); }
      o.round = { tx: o.tx, box: o.box, rest: shape, to, r, e2, e3, m, tail, tail2, bone: Array.from({ length: n }, (_, i) => Object.entries(weights(name, rest[2 * i], rest[2 * i + 1], o.opt)).map(([k, v]) => [IX[k], v])), front: get((x, y) => o.relief.depth(x, y, true) - 1.5), back: get((x, y) => 1.5 - o.relief.depth(x, y, false)), tilt: tilt && get((x, y) => tilt(y)), wide,
        p2: gl.createBuffer(), drag: name === 'skirt' ? get((x, y) => swing * Math.pow(Math.min(1.1, Math.max(0, (y - c.waist) / (c.hem - c.waist))), 1.5)) : name === 'hair' ? get((x, y) => 9 * Math.pow(Math.max(0, (y - 290) / 200), 1.5)) : null, ...buffers(rest, idx) };
    }
    // the wrist rolls: the hand (from the wrist on) gets narrow, or short
    // whole (the phone): all of it gets narrow and short, also what is near the wrist or behind it when it lies, so it never bends
    const rolled = (h, x, y) => { const [bx, by, ux, uy] = SPIN[h.k], a = (x - bx) * ux + (y - by) * uy, k = (h.wide - 1) * (h.whole ? 1 : sst(-4, 26, a)) * ((x - bx) * uy - (y - by) * ux), l = (h.long - 1) * (h.whole ? a : Math.max(0, a)); return [x + uy * k + ux * l, y + uy * l - ux * k]; };
    // the phone lies in the fingers: it turns around its middle, and its middle goes from where it stands (LIE.from past the wrist) to where its lower edge is at the limit of the fingers. size = how wide and how long it is, in the painting
    const laid = (h, x, y) => { const [bx, by, ux, uy] = SPIN[h.k], [w, l] = h.size, v = h.lie, c0 = LIE.from + l / 2, c = mix(c0, LIE.edge - w / 2, v), a = (x - bx) * ux + (y - by) * uy - c0, q = (y - by) * ux - (x - bx) * uy, t = (h.k === 'L' ? 1 : -1) * LIE.turn * D2R * v, a2 = c + a * Math.cos(t) - q * Math.sin(t), q2 = a * Math.sin(t) + q * Math.cos(t); return [bx + ux * a2 - uy * q2, by + uy * a2 + ux * q2]; };
    const turned = (roll, x, y) => { if (roll.lie && roll.size) [x, y] = laid(roll, x, y); return roll.wide < 1 || roll.long < 1 ? rolled(roll, x, y) : [x, y]; };
    // the hand and what it holds, in the order they are drawn; put(piece, hand, how much of it is seen). Lying in the fingers: the hand half closed, the phone over it, and the fingers that pass in front of its edge. Standing: the phone, and the hand over it
    function holding(parts, P, k, h, put) {
      const mine = P.body.phone && k === (P.phoneIn || 'L') && parts.phoneF, lie = mine && h.lie || 0, palm = /palm|fist/.test(h.kind); if (!mine) return put(pic(h) + k, h);
      if (lie && palm) put('grip' + Math.round(GRIPS - 1 - (GRIPS - 1 - HOOK) * sst(0, 0.6, lie)) + k, h);
      const name = phoneOf(parts, { ...h, k }, P.clock); put(name, { ...h, k, wide: thin(h), whole: 1, lie, size: parts[name] && parts[name].size });
      if (!palm) return put((lie > 0.5 ? 'hold' : pic(h)) + k, h);   // its back: the back of the hand over it
      const f = sst(0.35, 0.65, lie); if (f < 1) put(pic(h) + k, h, 1 - f); if (f > 0) put('hook' + k, h, f);
    }

    // where the painted arm is thinnest just before the hand (along, and from side to side): from there on it keeps that width, so nothing of the painted hand shows
    const across = (k, x, y) => { const [bx, by, ux, uy] = SPIN[k]; return [(x - bx) * ux + (y - by) * uy, (y - by) * ux - (x - bx) * uy]; };
    function wrist(cut, k, x0, y0, w, h) {
      const [bx, by, ux, uy] = SPIN[k]; let best = null;
      for (let a = -24; a <= -2; a++) { let l = 1e9, r = -1e9; for (let t = -30; t <= 30; t += 0.5) { const x = Math.round(bx + ux * a - uy * t) - x0, y = Math.round(by + uy * a + ux * t) - y0; if (x >= 0 && y >= 0 && x < w && y < h && cut.data[(y * w + x) * 4 + 3] > 128) { l = Math.min(l, t); r = Math.max(r, t); } } if (r > l && (!best || r - l < best.r - best.l - 0.4)) best = { at: a, l, r }; }
      return best || { at: 0, l: -99, r: 99 };
    }
    function warm(L) { return rear(L, model(L), 1); }
    function model(L, turning) {
      const parts = {}, missing = [];
      for (const name of Object.keys(inPart)) { const k = SOURCE[name]; if (!L[k]) continue; const id = name + '|' + L[k].key, o = store.get(id); if (o) { store.delete(id); store.set(id, o); parts[name] = o; } else missing.push(name); }
      if (missing.length) build(L, missing, parts);
      for (const name of EXTRA) { if (!L[name]) continue; const id = name + '|' + L[name].key, o = store.get(id) || extra(name, L[name]); store.delete(id); store.set(id, o); parts[name] = o; }
      if (L.hands) for (const k of HANDS) for (const sd of ['L', 'R']) { const name = k + sd, q = L.hands[name], id = name + '|' + q.key, o = store.get(id) || extra(name, q, 9); store.delete(id); store.set(id, o); parts[name] = o; }
      for (const name of ['phoneF', 'phoneB', 'phoneH', 'phoneR']) if (L[name]) { const id = name + '|' + L[name].key, o = store.get(id) || Object.assign(extra(name, L[name], 14), { live: L[name].live, opens: L[name].opens, dims: L[name].dims, size: L[name].dims && L[name].dims(1) }); store.delete(id); store.set(id, o); parts[name] = o; }
      if (turning) rear(L, parts, 99);
      const mine = new Set(Object.values(parts)); for (const [id, o] of store) { if (store.size <= KEEP) break; if (!mine.has(o)) { drop(o); store.delete(id); } }
      return parts;
    }
    function drop(o) { if (!o.n) return; gl.deleteTexture(o.tx); gl.deleteTexture(o.tx2 || null); gl.deleteBuffer(o.q); gl.deleteBuffer(o.e); gl.deleteBuffer(o.p); o.gone = true; loose(o); }
    function loose(o) { if (o.round) for (const k of ['q', 'e', 'p', 'r', 'p2', 'e2', 'e3', 'm']) gl.deleteBuffer(o.round[k] || null); o.round = null; }
    function texture(img) {
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      if (mips) gl.generateMipmap(gl.TEXTURE_2D); return tx;
    }
    function buffers(rest, idx) {
      const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rest), gl.STATIC_DRAW);
      const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); return { q, e, n: idx.length, now: new Float32Array(rest.length), p: gl.createBuffer() };
    }
    function extra(name, o, step) {   // an accessory: a plain net of points over its box
      const [x0, y0, w, h] = o.box, nx = Math.max(1, Math.round(w / (step || 30))), ny = Math.max(1, Math.round(h / (step || 30))), rest = [], idx = [], bone = [], drag = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + w * i / nx, y = y0 + h * j / ny; rest.push(x, y); bone.push(Object.entries(weights(name, x, y)).map(([n, v]) => [IX[n], v])); drag.push((o.swing || 0) * Math.pow(j / ny, 1.5)); if (i < nx && j < ny) { const a = j * (nx + 1) + i, c = a + nx + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } }
      return { tx: texture(o.draw()), box: o.box, rest, bone, drag: o.swing ? drag : null, flap: o.flap || 0, ...buffers(rest, idx) };
    }
    function build(L, missing, parts, armpits) {
      const data = {}, from = n => SOURCE[n] || BACK[n]; for (const name of missing) { const k = from(name); if (!data[k]) { data[k] = pixels(L[k].draw()); data[k].tails = L[k].tails; data[k].up = L[k].up; } }
      // sleeve and trunk part along the empty gap of each painting, not along a fixed line
      // (a gap has the arm on its outer side: the air outside a wide sleeve is not one)
      const armpit = { L: 0, R: 0 }; const cutL = new Float32Array(H), cutR = new Float32Array(H), al = data.top && data.top.data;
      for (let y = 0; y < H; y++) for (const [arr, sd] of [[cutL, 1], [cutR, -1]]) { const e = edge(y); arr[y] = e; if (y < 396 || !al || armpits) continue;
        let best = 0; for (let k = 0; k < 46 && !best; k++) for (const q of [k, -k]) { const m = Math.round(e + q), x = sd > 0 ? m : 2 * CX - m; if (al[(y * W + x) * 4 + 3] < 12) { let arm = 0; for (let j = 4; j < 90 && arm < 12; j++) if (al[(y * W + x - sd * j) * 4 + 3] > 128) arm++; if (arm < 12) continue; best = m; break; } } if (best) { arr[y] = best; const s = sd > 0 ? 'L' : 'R'; if (!armpit[s]) armpit[s] = y + 4; } }
      const opt = { ...L.cloth, long: !!L.hair, armpit: armpits || { L: armpit.L || 432, R: armpit.R || 432 } };
      for (const name of missing) {
        const src = data[from(name)], id0 = name + '|' + L[from(name)].key, flat = name.replace(/B$/, ''), none = { n: 0 };
        // only the box that holds the piece is read and sent to the video memory (a slow phone changes clothes more than twice as fast)
        const [ax, ay, bx, by] = AREA[flat] || [0, 0, W, H], x0 = Math.max(ax, src.box[0]), y0 = Math.max(ay, src.box[1]), w = Math.min(bx, src.box[2]) - x0, h = Math.min(by, src.box[3]) - y0; if (w <= 0 || h <= 0) { store.set(id0, none); parts[name] = none; continue; }
        const cut = new ImageData(w, h), hit = flat !== name && flat === 'body' ? () => true : inPart[flat], used = new Set(), G = /^arm/.test(name) ? 6 : 12, pix = new Uint32Array(src.data.buffer), to = new Uint32Array(cut.data.buffer);
        for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = pix[y * W + x]; if (c >>> 24 && hit(x, y, cutL, cutR)) { to[(y - y0) * w + x - x0] = c; used.add(Math.floor(y / G) * 1000 + Math.floor(x / G)); } }
        const id = new Map(), rest = [], idx = [], bone = [];
        const vert = (i, j) => { const k = j * 1000 + i; if (!id.has(k)) { id.set(k, rest.length / 2); rest.push(i * G, j * G); bone.push(Object.entries(weights(name, i * G, j * G, opt)).map(([n, v]) => [IX[n], v])); } return id.get(k); };
        for (const k of used) { const j = Math.floor(k / 1000), i = k % 1000, a = vert(i, j), b = vert(i + 1, j), c2 = vert(i, j + 1), d = vert(i + 1, j + 1); idx.push(a, b, c2, b, d, c2); }
        const top = y0 - (src.up || 0);   // a hat may go over the top of the painting: it came drawn lower
        const arm = /^arm/.test(name) && name[3], free = arm && L.hands && new ImageData(new Uint8ClampedArray(cut.data), w, h), slim = free && wrist(cut, arm, x0, y0, w, h); if (free) for (let y = 560 - y0; y < h; y++) for (let x = 0; x < w; x++) { const [a, t] = across(arm, x + x0, y + y0); free.data[(y * w + x) * 4 + 3] *= sst(0, -7, a) * (a > slim.at ? sst(slim.l - 1.5, slim.l + 0.5, t) * sst(slim.r + 1.5, slim.r - 0.5, t) : 1); }   // the arm without its hand, for the other hands
        parts[name] = { tx: texture(cut), tx2: free ? texture(free) : null, box: [x0, top, w, h], rest, bone, armpit: opt.armpit, relief: relief(name === 'hairB' ? name : flat, cut, x0, top, w, h, src.tails), opt, ...buffers(rest, idx), drag: flat === 'skirt' ? rest.filter((_, i) => i % 2).map(y => L.cloth.swing * Math.pow(Math.min(1.1, Math.max(0, (y - L.cloth.waist) / (L.cloth.hem - L.cloth.waist))), 1.5)) : flat === 'hair' ? rest.filter((_, i) => i % 2).map(y => 9 * Math.pow(Math.max(0, (y - 290) / 200), 1.5)) : null };
        store.set(id0, parts[name]);
      }
    }
    function clear(w, h) { if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    // one piece on the screen
    const place = (o, p) => { gl.bindBuffer(gl.ARRAY_BUFFER, p); gl.bufferData(gl.ARRAY_BUFFER, o.now, gl.DYNAMIC_DRAW); };
    function send(o, p, eye, dim, k, left, part) {   // part of a head with hair tied at both sides: 0 = the tail far from you, 1 = the head, 2 = the tail near you
      if (o.m) { gl.enableVertexAttribArray(aT); gl.bindBuffer(gl.ARRAY_BUFFER, o.m); gl.vertexAttribPointer(aT, 3, gl.FLOAT, false, 0, 0); } else { gl.disableVertexAttribArray(aT); gl.vertexAttrib3f(aT, 1, 1, 1); }
      gl.bindBuffer(gl.ARRAY_BUFFER, p); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.q); gl.vertexAttribPointer(aQ, 2, gl.FLOAT, false, 0, 0); if (o.r) gl.bindBuffer(gl.ARRAY_BUFFER, o.r); gl.vertexAttribPointer(aR, 2, gl.FLOAT, false, 0, 0); gl.uniform1f(uK, o.r ? k || 0 : 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, left === 'down' ? o.e3 : left && o.e2 || o.e); gl.bindTexture(gl.TEXTURE_2D, o.tx);
      gl.uniform4f(uB, o.box[0], o.box[1], o.box[2], o.box[3]); gl.uniform1f(uA, eye); gl.uniform1f(uL, dim); const near = (left ? o.tail2 : o.tail) || 0, far = (left ? o.tail : o.tail2) || 0, [from, n] = part == null ? [0, o.n] : [[0, far], [far, o.n - far - near], [o.n - near, near]][part]; if (n) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2);
    }
    // the phone: which side of it is seen, and its picture, that moves (10 pictures in a second are enough at this size)
    function phoneOf(parts, h, clock) {
      const name = h.kind === 'hold' ? h.k === 'R' ? 'phoneR' : 'phoneH' : h.kind === 'hip' ? 'phoneB' : 'phoneF', o = parts[name], at = Math.round((clock || 0) * 10), open = o && o.opens ? Math.round((1 - (h.lie || 0)) * OPENS) / OPENS : 1;   // what folds or slides is closed while it lies, and opens as it stands up (RN-30)
      if (o && o.live && (o.at !== at || (o.open == null ? 1 : o.open) !== open)) { if (o.at != null || open !== 1) { gl.bindTexture(gl.TEXTURE_2D, o.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.live(at / 10, open)); if (mips) gl.generateMipmap(gl.TEXTURE_2D); } o.at = at; o.open = open; if (o.dims) o.size = o.dims(open); } return name;
    }
    let faint = 1;   // how much of a piece is seen, when it comes in little by little (the fingers in front of the phone)
    // where the eyes look (P.look = to the right, down, in the painting)
    function gazeOf(P) { const l = P.look, on = l && (l[0] || l[1]), b = P.body.boy; return name => { gl.uniform3f(uW, on ? l[0] : 0, on ? l[1] : 0, on && name === 'body' ? 11.4 : 0); gl.uniform3f(uE, b ? 329 : 321.4, b ? 391.5 : 392.4, b ? 192.4 : 188.4); gl.uniform1f(uF, (name === 'eyes' ? 1 : seen(name, P)) * faint); }; }
    // the closed eyes, the open smile and the wink (the eye squeezed shut with its brow and cheek, and the laugh of that side) are paintings over the face. So is the kiss (the two eyes and the pout), that takes the place of the smile
    const seen = (name, P) => name === 'eyes' ? P.blink || 0 : name === 'smile' ? (P.smile || 0) * (1 - (P.kiss || 0)) : name === 'shade' ? 1 - (P.kiss || 0) : name === 'kiss' || name === 'pout' ? P.kiss || 0 : name === 'wink' || name === 'grin' ? P.wink || 0 : name.startsWith('side') ? P.sideways || 0 : name.startsWith('quarter') ? P.quartered || 0 : 1;
    // the bones of every point in three plain lists: the turn moves thousands of points in each frame
    function bones(all) { const n = all.reduce((s, l) => s + l.length, 0), from = new Uint32Array(all.length + 1), ix = new Uint8Array(n), v = new Float32Array(n); let q = 0; all.forEach((l, i) => { from[i] = q; for (const [b, w] of l) { ix[q] = b; v[q++] = w; } }); from[all.length] = q; return { from, ix, v }; }
    // the turn: every point goes around its bone with its own depth, and only the side that looks at you is drawn
    const SIDEWAYS = [0.8, 0.85, 0.9], QUARTER = 0.4, TURNED = 40 * D2R, SKULL = [204, 96, 0.8], NAPE = [236, 268], THROAT = [268, 282], CHIN = 271, SHOULDER = 300, OVER = 20, JOIN = 275, BAND = 12, EDGE = 10, AHEAD = 30, INSIDE = 30, AWAY = 46, FACING = 0.22, ASIDE = [0.72, 0.55], SHADE = 0.1, REACH = 190, SHY = 0.3, HEADY = /^(body|bodyB|hair|hairB|eyes|shade|wink|kiss|faceS|smile|grin|pout|braid[LR]|hat|rise)$/;
    function drawTurn(parts, P, view) {
      let upTo = 2, only = 0, hang = null;   // upTo: down to where the painting of the side of the head is drawn (2 = all of it); only: the blouse is drawn again down to this row, without the head; hang: the ear of the painting of the side, where the earring hangs
      // half turned to you (section 25): from QUARTER on, the painting of three quarters takes the place of the round head in one frame (nothing is mixed), and stays until the painting of the side has come over it
      const sin = Math.sin(P.angle.head), sideways = parts.side && !P.dance ? sst(SIDEWAYS[0], SIDEWAYS[1], Math.abs(sin)) : 0, half = parts.quarter && parts.side && !P.dance && Math.cos(P.angle.head) > 0 && Math.abs(sin) >= QUARTER, quartered = half && sideways < 1 ? 1 : 0, gone = half ? 1 : sideways < 1 ? 0 : sst(SIDEWAYS[1], SIDEWAYS[2], Math.abs(sin)), F = quartered ? parts.quarter : parts.side; if (sideways || quartered) P = { ...P, sideways, quartered };
      // the painting of three quarters shows her turned TURNED: a little before and after it, what is on the round of the skull (SKULL: its row, its radius, how much) goes around with the head
      const more = quartered ? Math.asin(Math.min(1, Math.abs(sin))) - TURNED : 0, cm = Math.cos(more), sm = Math.sin(more) * SKULL[2], way = sin < 0 ? -1 : 1;   // first the painting of the side of the head comes over the round head, then the round head goes away under it: she is never seen through
      const gaze = gazeOf(P), behind = Math.cos(P.angle.head) < 0 && parts.bodyB && parts.bodyB.round; let lying = false;
      // a piece that leaves from one edge to the other, with a soft border (t: 0 = all of it, 1 = nothing; low: the left of the painting leaves first)
      const sweep = (a, b, t, low, soft, row) => gl.uniform3f(uX, (low ? a + (b + soft - a) * t : b - (b + soft - a) * t) / W, (low ? W : -W) / soft, row || 2);
      const M0 = matrices(P), A = angles(P), fill = P.body.waist, c = Math.cos(P.angle.hips), s = Math.sin(P.angle.hips), side = Math.abs(s) > 0.35, open = sst(0.02, 0.5, Math.abs(s)); gl.uniform4f(uV, view.x, view.y, view.s, view.w || W);
      // each bone: how far a point moves along the direction the bone looks at (T 0 to 3) and what that is on the screen (T 4 and 5)
      const reach = M => { const T = new Float32Array(NAMES.length * 7); for (let b = 0; b < NAMES.length; b++) { const [ax, ay, nx, ny] = SIDE[b], g = A[2 * b] - 1, m = b * 6; T.set([g * nx, g * ny, -g * (ax * nx + ay * ny), A[2 * b + 1], M[m] * nx + M[m + 1] * ny, M[m + 2] * nx + M[m + 3] * ny], b * 7); } return T; };
      const T0 = reach(M0), MS = P.cloth ? matrices({ ...P, ...P.cloth }) : M0, TS = P.cloth ? reach(MS) : T0;   // a skirt follows the knees only half of the way
      const body = parts.body, over = (k, up) => (x, y, front) => body.relief.depth(x, y, front) * k + up;
      const depth = (o, id, get) => (o.deep && o.on === body ? o.deep : (o.on = body, o.deep = {}))[id] || (o.deep[id] = Float32Array.from(o.bone, (_, i) => get(o.rest[2 * i], o.rest[2 * i + 1])));
      // cull: 1 = the front half, -1 = the back half, 0 = both sides (thin things)
      // veil: the earring that hangs on the painted ear comes with the painting of the side (the one that turns with the round head ends under that painting)
      // the neck of the painting of three quarters ends over the neck that is drawn with the body: its two edges go to the edges of that one (section 25). [edge of the painting, how far it goes] of the nape and of the side of the chin, on the screen. With long hair the outline of the body is the hair: there it is the neck as the head carries it
      const tug = o => {
        if (!quartered || lying || !o.neck) return null; const k = NAMES.indexOf('head') * 6, at = x => M0[k] * (CX + (x - CX) * way) + M0[k + 1] * JOIN + M0[k + 4]; let lo = 1e9, hi = -1e9;
        if (o.whole) { lo = Math.min(at(CX - 28), at(CX + 28)); hi = Math.max(at(CX - 28), at(CX + 28)); } else for (const n of F.low && parts.hood ? ['hood', 'hoodB'] : ['body', 'bodyB']) { const q = parts[n] && parts[n].round; if (q && q.now) for (let i = 0; i < q.bone.length; i++) if (Math.abs(q.rest[2 * i + 1] - JOIN) < 5) { lo = Math.min(lo, q.now[2 * i]); hi = Math.max(hi, q.now[2 * i]); } }
        if (hi < lo) return null; const [a, b] = o.neck.map(at), [na, nb] = way > 0 ? [lo, hi] : [hi, lo]; return [a, na - a, b, nb - b];
      };
      const one = (name, id, z, cull, tx, roll) => {   // tx = another picture of the same piece, roll = the hand of that side
        const flat = parts[name], o = flat && z ? flat : flat && flat.round; if (!o || !o.n) return; const see = seen(name, P), hung = hang && name.startsWith('ear'), veil = hung ? Math.max(P.sideways || 0, P.quartered || 0) : 1; if (!see || !veil || quartered && !hung && name.startsWith('ear')) return; const deep = z ? depth(o, id, z) : o[id], trunk = fill && TRUNK.includes(name.replace(/B$/, '')), skirt = name.startsWith('skirt'), M = skirt ? MS : M0, T = skirt ? TS : T0;
        const shy = sideways && id === 'front' && HEADY.test(name) ? SHY * sideways : 0, away = name === 'hair' || name === 'hairB' ? AWAY * Math.max(sst(FACING, 0, c), sst(ASIDE[0], ASIDE[1], Math.abs(s))) : 0, list = o.list || (o.list = bones(o.bone)), { from, ix, v } = list, flap = o.flap ? 1 - o.flap * P.flap : 1;
        const pull = name.startsWith('quarter') ? tug(o) : null;
        for (let i = 0; i < o.bone.length; i++) {
          let x = o.rest[2 * i], y = o.rest[2 * i + 1], d = deep[i], grow = flap; if (o.to) { x += (o.to[2 * i] - x) * open; y += (o.to[2 * i + 1] - y) * open; }
          if (trunk) grow = 1 + fill * Math.exp(-(((y - 470) / 75) ** 2)); if (skirt) { grow *= 1 + 0.0012 * o.drag[i] * P.flare; d *= grow; }
          if (shy) d *= 1 - shy * sst(CHIN + 24, CHIN - 24, y); if (away) d -= away * sst(276, 336, y);
          if (roll) [x, y] = turned(roll, x, y);
          if (hung) { x += hang[0] - o.pin; y += hang[1] - o.box[1]; }
          if (name.startsWith('side') || hung && !quartered) grow = sin;   // the painting faces the right of the picture: it is turned over when she looks to the left
          // the neck does not go around with the skull: behind the jaw the move ends from the ear down (NAPE), under the chin from the chin down (THROAT)
          else if (name.startsWith('quarter') || hung) { const rx = x - CX, ry = y - SKULL[0], dz = Math.sqrt(Math.max(0, SKULL[1] * SKULL[1] - rx * rx - ry * ry)), front = sst(-12, 12, rx), held = mix(sst(NAPE[1], NAPE[0], y), sst(THROAT[1], THROAT[0], y), front); x = CX + rx * mix(1, cm, held) + dz * sm * held; grow = way; }
          if (c < 0 && name.startsWith('braid')) x = 2 * o.pin - x;   // from behind, a braid is seen from the other side
          x = CX + (x - CX) * grow; const wx = hung ? F.pin : o.pin || x; let X = 0, Y = 0;
          for (let q = from[i]; q < from[i + 1]; q++) { const k = ix[q] * 7, m = T[k] * wx + T[k + 1] * y + T[k + 2] + T[k + 3] * d, b = ix[q] * 6; X += v[q] * (M[b] * x + M[b + 1] * y + M[b + 4] + m * T[k + 4]); Y += v[q] * (M[b + 2] * x + M[b + 3] * y + M[b + 5] + m * T[k + 5]); }
          if (pull) { const u = (X - pull[0]) / (pull[2] - pull[0]), y0 = o.rest[2 * i + 1], t = Math.max(0, Math.min(1, u)), fall = 1 - sst(280, 292, y0), out = Math.abs(u - t) * Math.abs(pull[2] - pull[0]); X += fall * mix(pull[1] * sst(238, 268, y0) * Math.max(0, 1 - out / 34), pull[3] * sst(262, 272, y0) * Math.max(0, 1 - out / 14), t); }
          o.now[2 * i] = o.drag ? X + o.drag[i] * P.drag : X; o.now[2 * i + 1] = o.tilt ? Y + open * o.tilt[i] * (Math.max(-1, (d * c - (x - CX) * s) / o.wide) - 1) : Y;
        }
        const p = !z && id === 'back' ? o.p2 : o.p, heady = (sideways >= 1 || quartered) && !only && HEADY.test(name), whole = name.startsWith('braid') || heady && F.whole && name.startsWith('hair') || name === 'hat' || name === 'rise', show = (way, part) => { gaze(name); if (veil < 1) gl.uniform1f(uF, veil);
          // nothing is ever see-through: the painting of the side comes and goes from the face to the back of the head, and the round head under it leaves from the far side to the near one (down to the chin, or all of it: a tail, a braid, long hair, a hat)
          if (name.startsWith('side') || name.startsWith('quarter')) { gl.uniform1f(uF, faint); const left = o.edge || (o.edge = o.rest.reduce((m, v, i) => i % 2 ? m : Math.min(m, v), W)); if (lying) gl.uniform1f(uY, (SHOULDER - 8) / H);
            if (P.sideways < 1 && name.startsWith('side')) { const end = (parts.side.ear ? parts.side.ear[0] : o.box[0] + o.box[2] / 2) - AHEAD; sweep(left, end, 1 - P.sideways, true, BAND); gl.uniform1f(uZ, end / W); } }
          else if (heady) { const low = (Math.cos(P.angle.head) < 0) === sin > 0, row = part === 0 || part === 2 || whole ? 2 : (F.low || (F.whole ? THROAT[1] : CHIN)) / H, keep = whole ? REACH : -INSIDE; if (low) sweep(CX - keep, CX + REACH, gone, true, EDGE, row); else sweep(CX - REACH, CX + keep, gone, false, EDGE, row); }
          if (way) { gl.enable(gl.CULL_FACE); gl.frontFace(way > 0 ? gl.CW : gl.CCW); } else gl.disable(gl.CULL_FACE); const to = (q, eye) => send(q, p, eye, name === legs[0] ? 1 - SHADE * sst(0.35, 0.8, Math.abs(s)) : 1, open, P.posing && o.e3 ? 'down' : s > 0, part);
          // the head seen from behind: what is seen of its front half, at the edge, is the painting of the back of the head on its own shell turned to the front (hair that goes around, not a strip of the face pulled wide)
          if (behind && name === 'body' && id === 'front' && !only) gl.uniform1f(uY, (CHIN - 5) / H);
          to(tx ? { ...o, tx } : o, name === 'eyes' ? (158 + 68 * see) / H : name.startsWith('side') || name.startsWith('quarter') ? upTo : name === 'bodyB' && id === 'front' ? CHIN / H : only || 2);
          gl.uniform3f(uX, 0, 0, 0); gl.uniform1f(uY, -1); gl.uniform1f(uZ, 2); gaze(''); };
        place(o, p); if (cull == null) return show; show(cull);
      };
      // first the inside of the far half (it closes what the outlines of front and back do not share), then the half that looks at you
      const shell = n => { const f = parts[n]; if (!f || !f.n) return; const g = parts[n + 'B'], held = P.body.phone && n === 'arm' + (P.phoneIn || 'L') && parts.phoneF, h = (P.dance || held) && n.startsWith('arm') ? held && c < 0 && !P.dance ? { ...P.handL, kind: P.handL.kind === 'hip' ? 'palm' : 'hip', k: 'L' } : { ...P['hand' + n[3]], k: n[3] } : null, bare = h && h.kind && f.tx2 && (!g || g.tx2), back = one(g ? n + 'B' : n, 'back', null, undefined, bare && (g || f).tx2, bare ? null : h), front = one(n, 'front', null, undefined, bare && f.tx2, bare ? null : h), nape = n === 'body' && behind && !only && one('bodyB', 'front'), both = nape ? (way, p) => { front(way, p); nape(way, p); } : front; if (!back || !front) return;
        for (const p of f.round && f.round.tail ? [0, 1, 2] : [undefined]) { if (!P.dance || /^(leg|body)/.test(n)) back(1, p); if (!P.dance) both(-1, p); if (c > 0) { back(-1, p); both(1, p); } else { both(1, p); back(-1, p); } } if (bare) holding(parts, P, h.k, h, (n, roll, f) => { faint = f == null ? 1 : f; one(n, 'side', () => 0, 0, null, { ...roll, k: h.k }); faint = 1; }); };
      const far = P.shL[2] < P.shR[2] ? 'armL' : 'armR', close = far === 'armL' ? 'armR' : 'armL', wrist = P.wrL[2] < P.wrR[2] ? ['armL', 'armR'] : ['armR', 'armL'], legs = P.anL[2] < P.anR[2] ? ['legL', 'legR'] : ['legR', 'legL'];
      const behindHer = () => one('backS', 'back', (x, y) => parts.backS.flap ? -60 - 0.25 * Math.abs(x - CX) : -70 + 56 * Math.min(1, ((x - CX) / 170) ** 2), 0), bag = () => one('bag', 'side', () => 0, 0), bagLast = side && !P.dance ? s < 0 : c > 0;   // in a dance the bag stays in front: it never goes away and comes back
      const flats = [quartered && (sin < 0 && parts.quarterL ? 'quarterL' : 'quarter'), sideways && (sin < 0 && parts.sideL ? 'sideL' : 'side')].filter(Boolean), flat = far => { for (const n of flats) if (!far || parts[n].whole) { lying = !!far; upTo = !far && parts[n].whole ? SHOULDER / H : 2; one(n, 'side', () => 0, 0); } lying = false; upTo = 2; }; flat(true);   // long hair seen from the side falls behind her: all of it is drawn first, and the head again at the end
      if (c >= 0) { behindHer(); one('hair', 'back', null, 0); } else one('rise', 'back', () => 0, 0);
      const tuck = tucked(P) ? 'arm' + P.tuck : null, other = tuck === 'armL' ? 'armR' : 'armL'; if (tuck) shell(tuck);
      if (side) { if (!tuck) shell(far); for (const k of ['braid', 'ear']) one(k + far[3], 'side', () => 0, 0); } if (!bagLast) bag();
      shell('hips'); legs.forEach(shell); const first = wrist[0][3], early = !tuck && !side && c > 0 && !parts.skirt && !((P.posing || parts.phoneF && P.body && P.body.phone && first === (P.phoneIn || 'L')) && P['wr' + first][2] > 12);   // a phone in front of her is not drawn behind her, nor any hand while she poses; only the phone she carries counts, not the one painted for the look (the runway, CA-65)
       shell('skirt'); if (early) shell(wrist[0]); shell('body');
      // hair that goes below the chin took the neck and the top of the blouse away with the round head: they are drawn again from the blouse without the head (a neck, a hood, a collar), a little over what stayed (OVER), or a line of the inside of the back shows between them
      if (gone && F.low && parts.hood && parts.hoodB) { only = (F.low + OVER) / H; const back = one('hoodB', 'back'), front = one('hood', 'front'); if (back && front) { back(1); front(-1); if (c > 0) { back(-1); front(1); } else { front(1); back(-1); } } only = 0; }
      one('neckS', 'front', over(1, 3), 1); one('strap', 'front', over(1, 3), 1); one('strap', 'back', (x, y) => -parts.bodyB.relief.depth(x, y, false) - 3, -1); one('eyes', 'front', over(1, 0), 1); one('shade', 'front', over(1, 1), 1); one('wink', 'front', over(1, 2), 1); one('kiss', 'front', over(1, 2), 1); one('faceS', 'front', over(1, 4), 1); one('smile', 'front', over(1, 5), 1); one('grin', 'front', over(1, 6), 1); one('pout', 'front', over(1, 6), 1); for (const k of ['L', 'R']) for (const n of ['braid', 'ear']) if (!side || k === close[3] || n === 'ear' && P.dance) one(n + k, 'side', () => 0, 0); shell('hat');
      if (!side && c < 0) wrist.forEach(shell); const covered = side && c < 0.3 && parts.hairB && !tuck; if (covered) shell(close);   // long hair falls over the shoulder
      one('hairB', 'back', null, -1); if (c < 0) behindHer();
      if (flats.length) { flat(); hang = F.ear; one('ear' + (sin > 0 ? 'L' : 'R'), 'side', () => 0, 0); hang = null; }   // the head seen from its side, and the earring of that ear
      if (bagLast) bag(); if (tuck) shell(other); else if (side) { if (!covered) shell(close); } else if (c > 0) { if (!early) shell(wrist[0]); shell(wrist[1]); }
      gl.disable(gl.CULL_FACE);
    }
    // view: the point (0, 0) of the painting goes to x, y; s = size; w = width of the picture when its height is 1280
    function draw(parts, P, view) {
      if (P.spin && parts.bodyB) return drawTurn(parts, P, view);
      const M = matrices(P), fill = P.body.waist; gl.uniform4f(uV, view.x, view.y, view.s, view.w || W);
      const legs = P.anL[2] < P.anR[2] ? ['legL', 'legR'] : ['legR', 'legL'], arms = P.wrL[2] < P.wrR[2] || P.handR.kind === 'hip' ? ['armL', 'armR'] : ['armR', 'armL'];   // the hand on the hip is over the clothes
      if (tucked(P)) { const t = 'arm' + P.tuck; arms.sort((a, b) => (b === t) - (a === t)); }
      const order = tucked(P) ? ['back', 'hair', arms[0], ...legs, 'hips', 'skirt', 'body', 'braids', 'neck', 'eyes', 'front', 'shade', 'wink', 'kiss', 'face', 'smile', 'grin', 'pout', arms[1]] : parts.skirt || P['wr' + arms[0][3]][2] > 12 ? ['back', 'hair', ...legs, 'hips', 'skirt', 'body', 'braids', 'neck', 'eyes', 'front', 'shade', 'wink', 'kiss', 'face', 'smile', 'grin', 'pout', ...arms] : ['back', 'hair', ...legs, 'hips', arms[0], 'body', 'braids', 'neck', 'eyes', 'front', 'shade', 'wink', 'kiss', 'face', 'smile', 'grin', 'pout', arms[1]];   // over a skirt, or with both hands in front of her, the two arms are drawn last
      const joint = { L: elbow(M, 'L'), R: elbow(M, 'R') }, gaze = gazeOf(P);
      const one = (name, tx, joints, roll) => {
        const o = parts[name], see = seen(name, P); if (!o || !o.n || !see) return;
        const trunk = fill && TRUNK.includes(name), a = joints && IX['ua' + joints], f = joints && IX['fa' + joints], j = joints && joint[joints];
        for (let i = 0; i < o.bone.length; i++) {
          let y = o.rest[2 * i + 1], x = CX + (o.rest[2 * i] - CX) * (o.flap ? 1 - o.flap * P.flap : trunk ? 1 + fill * Math.exp(-(((y - 470) / 75) ** 2)) : 1), X = 0, Y = 0, u = 0, w = 0;
          if (roll) [x, y] = turned({ ...roll, k: joints }, x, y);
          if (j) for (const [b, v] of o.bone[i]) if (b === a) u = v; else if (b === f) w = v;
          const round = u && w; for (const [b, v] of o.bone[i]) { if (round && (b === a || b === f)) continue; const k = b * 6; X += v * (M[k] * x + M[k + 1] * y + M[k + 4]); Y += v * (M[k + 2] * x + M[k + 3] * y + M[k + 5]); }
          if (round) { const q = j(x, y, w / (u + w)); X += (u + w) * q[0]; Y += (u + w) * q[1]; }
          if (o.drag) { X += o.drag[i] * P.drag; X += (x - CX) * 0.0012 * o.drag[i] * P.flare; } o.now[2 * i] = X; o.now[2 * i + 1] = Y;
        }
        const z = name.startsWith('leg') ? P['an' + name[3]][2] : 0; place(o, o.p); gaze(name); send(tx ? { ...o, tx } : o, o.p, name === 'eyes' ? (158 + 68 * see) / H : 2, 1 + Math.max(-0.2, Math.min(0, z) * 0.0011)); gaze('');
      };
      for (const name of order) {
        if (!name.startsWith('arm') || !parts[name] || !parts[name].n) { one(name); continue; }
        const k = name[3], h = P['hand' + k], other = h.kind && parts[name].tx2; one(name, other, k, other ? null : h); if (other) holding(parts, P, k, h, (n, roll, f) => { faint = f == null ? 1 : f; one(n, null, k, roll); faint = 1; });
      }
    }
    // around the elbow a point goes along an arc, so a bent elbow is round and keeps the width of the arm (a mean of two bones would make it sharp)
    function elbow(M, k) {
      const [ex, ey] = J['el' + k], of = n => { const [a, b] = BONES[n + k].map(q => J[q]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, m = IX[n + k] * 6, vx = M[m] * ux + M[m + 1] * uy, vy = M[m + 2] * ux + M[m + 3] * uy; return { rest: Math.atan2(uy, ux), at: Math.atan2(vy, vx), long: Math.hypot(vx, vy), wide: Math.hypot(M[m + 1] * ux - M[m] * uy, M[m + 3] * ux - M[m + 2] * uy) }; };
      const A = of('ua'), F = of('fa'), m = IX['ua' + k] * 6, X = M[m] * ex + M[m + 1] * ey + M[m + 4], Y = M[m + 2] * ex + M[m + 3] * ey + M[m + 5], out = k === 'L' ? 1 : -1; let d = (F.at - A.at) * out, r = F.rest - A.rest; while (d < -2.3) d += 2 * Math.PI; while (d > 2 * Math.PI - 2.3) d -= 2 * Math.PI; d *= out;
      return (x, y, e) => { const n = A.rest + r * e, a = A.at + d * e, dx = x - ex, dy = y - ey, slim = 1 - 0.32 * Math.sin(Math.PI * e) * Math.min(1, Math.abs(d) / 2.6), l = (dx * Math.cos(n) + dy * Math.sin(n)) * mix(A.long, F.long, e) * slim, t = (dy * Math.cos(n) - dx * Math.sin(n)) * mix(A.wide, F.wide, e) * slim; return [X + l * Math.cos(a) - t * Math.sin(a), Y + l * Math.sin(a) + t * Math.cos(a)]; };
    }
    return { model, warm, clear, draw, lost: () => gl.isContextLost(), stale: m => Object.values(m).some(o => o.gone) };
  }
  root.PaintedRig = { create, HIP, FOLD, HOLD, LIE, HOOK, HANDS, GRIPS, WRIST: SPIN, GRAB, hand, reach, tucked, fromAbove, phoneAt, facing, flat: thin, handTip, toe, pose, follow, blend, high, above, project, weights, body, wideAt, headY, soleY, J, STEP, STANCE };
})(typeof window === 'undefined' ? globalThis : window);
