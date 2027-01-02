/* Purpurina Nova Era: the stage of the painted girl or boy (spec: docs/specs/purpurina-personagem-pintada.md, sections 10 to 12).
   One drawing engine for the whole game (painted-rig.js) and one plain canvas per stage: scene, shadows, girl, lights.
   PaintedStage.start(canvas, { look, mode: 'idle' | 'show' | 'dance', calm, friends, onReady, onArrive, onTrouble }) -> stage with
   wear(look), wave(), touch() (wave, then turn), spin(), tap(), crew() (looks of the friends), zoom(on), restart(), paint(...), held, stop(). PaintedStage.still(look, w, h) -> a picture.
   Without WebGL, or with less motion asked, the same stage shows her standing: every screen works the same. */
(function (root) {
  'use strict';
  const R = root.PaintedRig, L = root.PaintedLook, Phone = root.PurpurinaPhone, Crowd = root.PaintedCrowd, W = 720, H = 1280, TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const ease = x => { x = clamp(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
  const pulse = (s, a, b) => ease((s - a) / 0.75) * (1 - ease((s - b) / 0.75));

  // ---------- how she moves ----------
  // a blink every few seconds, never at the same interval: closes in 70 ms, opens in 110 ms
  const blink = q => { let b = 0; for (const [every, at] of [[4.1, 1.7], [7.3, 5.2]]) { const u = (q % every) - at; b = Math.max(b, u < 0 || u > 0.23 ? 0 : u < 0.07 ? ease(u / 0.07) : 1 - ease((u - 0.12) / 0.11)); } return Math.min(1, b); };
  // standing: breathes, moves the weight from one leg to the other, looks around, now and then a hand on the hip or a wave
  const sway = (s, k) => { const a = Math.sin(s * 0.9), b = Math.sin(s * 0.53 + 1); return { side: (9 * a + 3 * b) * k, dip: 2.5 * k, roll: 1.1 * a * k, lean: 4 * Math.sin(s * 0.9 - 0.5) * k, head: (2.2 * Math.sin(s * 0.61) + 1.2 * b) * k, drag: -0.22 * Math.cos(s * 0.9) * k }; };
  // the feet of somebody who stands: the weight goes to one leg, the other foot comes off the floor, takes a little step, lands with the toes a bit out, and later goes back. Nothing slides.
  // each step: [when it lifts, which foot, to the side, to the front, toes out]; 0, 0, 0 = back in its place. Seconds of the same 24 as the gestures: hand on the hip, the other foot opens. The boy stands firm, feet apart
  const STEP = 0.7, OPEN = [58, 22, 0.42], BACK = [0, 0, 0], WIDE = { L: [32, 4, 0.3], R: [20, 6, 0.2] };
  const FEET = [[2.3, 'L', ...OPEN], [8.3, 'L', ...BACK], [9.6, 'R', 36, 40, 0.24], [12, 'R', ...BACK], [13.1, 'L', ...OPEN], [17.1, 'L', ...BACK], [18.2, 'R', -86, 60, 0.12], [21.9, 'R', ...BACK]];
  const BOY_FEET = [[1.4, 'L', ...WIDE.L], [2.4, 'R', ...WIDE.R], [9.6, 'R', 26, 46, 0.36], [11.8, 'R', ...WIDE.R], [22, 'R', ...BACK], [22.9, 'L', ...BACK]];
  function feet(steps, s, boy, size) {
    const o = { upL: 0, upR: 0, outL: 0, outR: 0, fwdL: 0, fwdR: 0, toeL: 0, toeR: 0, turnL: 0, turnR: 0 }, was = { L: BACK, R: BACK }, next = i => { const n = steps.slice(i + 1).find(q => q[1] === steps[i][1]); return n ? n[0] : 1e9; }; let weight = 0, away = 0;
    for (const [i, [at, k, ...to]] of steps.entries()) {
      const other = k === 'L' ? 1 : -1, u = clamp((s - at) / STEP, 0, 1), go = ease((u - 0.12) / 0.8), gone = to[0] || to[1];
      weight = mix(weight, other, ease((s - at + 0.5) / 0.6)); weight = mix(weight, gone && !boy ? other : 0, ease((s - at - STEP * 0.6) / 0.8)); away = mix(away, gone ? 1 : 0, go); if (s < at) continue;
      const [x, z, t] = [0, 1, 2].map(i => mix(was[k][i], to[i], go)); was[k] = to;
      o['out' + k] = x; o['fwd' + k] = z; o['up' + k] = 15 * Math.sin(Math.PI * u) ** 1.5;
      const q = gone && u === 1 ? (s - at - STEP + (k === 'R' ? 0.7 : 0)) % 2.6 : 0, tap = Math.sin(Math.PI * clamp((q - 0.7) / 0.9, 0, 1)) ** 2 * (boy ? 0.6 : 1) * (gone && u === 1 ? 1 - ease((s - next(i) + 0.6) / 0.5) : 0);   // while it is away the foot is alive: the toes come up and turn on the heel, and rest before the next step
      o['turn' + k] = t + 0.2 * tap; o['toe' + k] = 0.34 * Math.sin(Math.PI * clamp(u / 0.7, 0, 1)) ** 2 - 0.2 * Math.sin(Math.PI * clamp((u - 0.55) / 0.45, 0, 1)) ** 2 - 0.26 * tap;
    }
    const hip = weight * (boy ? 0.35 : size); return { ...o, side: 20 * hip, roll: -4.5 * hip, lean: -7 * hip, dip: 5 * away };
  }
  // what the arms do. The girl: a hand on the hip. The boy: arms crossed, then both hands on the waist. In the crossing one arm goes first, so the hands do not run into each other
  const fold = (s, a, b) => ({ hip: 0, hipL: 0, foldL: pulse(s, a, b + 0.25), foldR: pulse(s, a + 0.25, b) });
  // with the phone: she (or he) holds it up and looks at it, puts the arm down for a while, and shows the screen instead of waving. The boy keeps the other arm down: never one hand on the hip
  const plain = body => body && body.phone ? { ...body, phone: false } : body;   // the same person, without the phone in the hand
  const bare = g => g && g.body && g.body.phone ? { ...g, body: plain(g.body), pieces: { ...g.pieces, phoneF: null, phoneB: null, phoneH: null, phoneR: null } } : g;   // and without its drawings: what orders arm and body, and the still painting, look at them (CA-65, CA-72)
  const phoned = (g, s, body, always) => body && body.phone ? { hip: body.boy ? 0 : g.hip, wave: g.wave, hold: always ? 1 : 1 - pulse(s % 24, 12.6, 16.6) } : g;
  const gesture = (s, boy) => { const u = s % 24, wave = pulse(u, 19, 21.5); if (boy) { const both = pulse(u, 13.4, 18); return { ...fold(u, 3.3, 9), hip: both, hipL: both, wave }; } return { hip: Math.max(pulse(u, 2.5, 8), pulse(u, 13, 17)), wave }; };
  // everything together, k = how much of it (0 while she turns around). The feet that are away come back with a step, one after the other; the one in the air first
  const ARMS = ['hip', 'hipL', 'foldL', 'foldR', 'hold'];
  // to wave, the boy lets go of his arms or of his waist (free)
  function together(g, sw, f, k, kf, wave) {
    const o = { ...sw }, free = g.hipL != null ? 1 - (wave || 0) : 1; for (const q of ARMS) o[q] = (g[q] || 0) * k * free; for (const q of ['side', 'roll', 'lean', 'dip']) o[q] = (o[q] || 0) + f[q] * kf;
    for (const q of ['L', 'R']) { const v = ease(2 * kf - (q === (f.first || 'L') ? 1 : 0)); for (const n of ['up', 'out', 'fwd', 'toe', 'turn']) o[n + q] = f[n + q] * v; o['up' + q] += 15 * (4 * v * (1 - v)) ** 0.5 * Math.min(1, Math.hypot(f['out' + q], f['fwd' + q]) / 30); }
    return o;
  }
  const either = (a, b) => 1 - (1 - a) * (1 - b);
  // the full turn (section 13): half a turn, the back is shown, the other half. s = seconds since it started -> half turns (0 to 2)
  const HALF = 1.7, SHOW = 0.75, TURN = 2 * HALF + SHOW, SPIN_AT = 1.9, smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const spinAt = s => s <= 0 || s >= TURN ? 0 : smooth(s / HALF) + smooth((s - HALF - SHOW) / HALF);
  const calmArms = s => 1 - smooth((s + 0.6) / 0.6) * (1 - smooth((s - TURN) / 0.6));   // hands down while she turns
  // s = seconds on the stage; arms = extra opening; wave = 0 to 1, when somebody touched her
  // turn = seconds since she started to turn (none: she is not turning)
  // the feet of who stands. When she is touched the step she was giving slows down and stops there (from), and after the turn it starts from the step she will be giving (to)
  const slows = u => 0.12 * (1 - Math.exp(-u / 0.12));
  function standing(s, t, body) {
    const boy = !!(body && body.boy), at = q => feet(boy ? BOY_FEET : FEET, Math.max(0, q) % 24, boy, body ? body.legs : 1), from = t + 0.6, left = TURN + 0.6 - t; if (from <= 0 || left <= 0) return at(s);
    const back = t >= TURN / 2, fix = back ? s + left : s - from, near = [at(fix), at(back ? fix - 0.12 : fix + 0.12)], f = at(back ? fix - slows(left) : fix + slows(from)); f.first = near[0].upR + near[1].upR > near[0].upL + near[1].upL + 0.01 ? 'R' : 'L'; return f;
  }
  // the side of the phone that is seen follows the hand and turns little by little, so the pose of a moment looks at the moments before it (R.facing). wave: a number, or what it was d seconds before
  const ago = (w, d) => typeof w === 'function' ? w(d) : w, before = (turn, d) => turn == null ? turn : turn - d;
  const idleAt = (s, arms, wave, body, turn) => { const at = d => idle(s - d, arms, ago(wave, d), body, before(turn, d)); return R.facing(at(0), at, s); };
  function idle(s, arms, wave, body, turn) {
    const boy = !!(body && body.boy), g = phoned(gesture(s, boy), s, body), t = turn == null ? -9 : turn, k = calmArms(t), sw = sway(s, boy ? 0.6 : 1);
    return R.pose(0, 0, s, { body, arms: (arms || 0) + 5 * (1 - k), wave: either(g.wave, wave || 0) * k, ...together(g, sw, standing(s, t, body), k, k, wave), spin: spinAt(t) });
  }
  // the runway: walks from the back at constant speed, slows down into the pose, hand on the hip, waves, and stays there alive
  const CYCLE = 1.22, LAPS = 7.32, BRAKE = 1.3, STRAIGHT = LAPS - BRAKE / 2, STRIDE = 2 * R.STEP / R.STANCE, ARRIVE = (STRAIGHT + BRAKE) * CYCLE, END = ARRIVE + SPIN_AT + TURN + 4;
  const phase = s => { const c = s / CYCLE; if (c < STRAIGHT) return c; const u = Math.min(1, (c - STRAIGHT) / BRAKE); return STRAIGHT + BRAKE * (u - u * u / 2); };
  const SHOW_FEET = [[ARRIVE - 0.15, 'L', ...OPEN], [ARRIVE + 1.1, 'L', ...BACK], [END - 3.9, 'L', ...OPEN], [END - 0.75, 'L', ...BACK]];
  const BOY_SHOW = [[ARRIVE - 0.15, 'L', 56, 6, 0.34], [ARRIVE + 1.15, 'L', ...BACK]];
  // turn: seconds since she started to turn; missing = the runway decides
  const poseAt = (s, arms, wave, body, turn) => { const at = d => walk(s - d, arms, ago(wave, d), body, before(turn, d)); return R.facing(at(0), at, s); };
  function walk(s, arms, wave, body, turn) {
    body = plain(body);   // on the runway she carries no phone (RN-26)
    const boy = !!(body && body.boy), t = turn == null ? s - ARRIVE - SPIN_AT : turn, k = calmArms(t), hello = ARRIVE + SPIN_AT + TURN + 0.3, own = s <= END && Math.abs(t - (s - ARRIVE - SPIN_AT)) < 0.01, late = s > END ? gesture(s - END, boy) : { hip: 0, wave: 0 };
    const g = phoned(boy ? s > END ? late : fold(s, ARRIVE - 0.35, ARRIVE + SPIN_AT - 0.9) : { hip: Math.max(late.hip, pulse(s, ARRIVE - 0.2, ARRIVE + SPIN_AT - 0.75), pulse(s, hello, END - 0.4)) }, s, body, true), f = s > END ? standing(s - END, t, body) : feet(boy ? BOY_SHOW : SHOW_FEET, s, boy, body ? body.legs : 1);
    return R.pose(phase(s), 1 - ease((s - (ARRIVE - 1.15)) / 1.15), s, { body, arms: (arms || 0) + 5 * (1 - k), wave: either(Math.max(late.wave, pulse(s, hello, hello + 2.4)), wave || 0) * k, ...together(g, sway(s, ease((s - ARRIVE) / 2) * (boy ? 0.6 : 1)), f, k, own ? 1 : k, wave), spin: spinAt(t) });
  }
  // dancing: each move is a set of numbers that follow the beat (b = beats); between two moves the numbers glide
  const BEAT = 0.52, HOLD = 13 * BEAT, CHANGE = 1.1 / HOLD;
  const step = b => { const u = b % 2, up = 44 * Math.sin(Math.PI * u) ** 2; return u < 1 ? { upL: up, upR: 0 } : { upL: 0, upR: up }; };   // one foot, then the other
  const move = (o, armL, armR) => ({ side: 0, face: 0, shoulders: 0, tilt: 0, dip: 9, roll: 0, yaw: 0, twist: 0, lean: 0, head: 0, upL: 0, upR: 0, outL: 0, outR: 0, fwdL: 0, fwdR: 0, toeL: 0, toeR: 0, drag: 0, flare: 0, jump: 0, fist: 0, clap: 0, shut: 0, onHip: 0, onHeadL: 0, onHeadR: 0, armL, armR, ...o });
  // the hands close little by little in one beat and open wide, fingers apart, in the next one
  const grip = b => { const u = ((b % 2) + 2) % 2; return ease(u / 0.68) * (1 - ease((u - 1) / 0.68)); };
  // a clap in every beat: together for an instant, the rebound opens and slows down, then they speed up until they touch. 1 = palm to palm
  const clap = b => { const u = ((b % 1) + 1) % 1; return u < 0.06 || u > 0.97 ? 1 : u < 0.64 ? (1 - (u - 0.06) / 0.58) ** 1.7 : ((u - 0.64) / 0.33) ** 2.6; };
  // one foot of the run: up and to the front in one beat, sliding to the back in the next one
  const run = b => { const u = ((b % 2) + 2) % 2, v = u < 1 ? ease(u) : 1 - ease(u - 1), k = u < 1 ? Math.sin(Math.PI * u) ** 2 : 0; return { up: 150 * k, fwd: mix(-110, 60, v), toe: 0.4 * k }; };
  const slide = b => { const u = ((b % 2) + 2) % 2, v = u < 1 ? ease(u) : 1 - ease(u - 1), k = u < 1 ? Math.sin(Math.PI * u) ** 2 : 0; return { up: 185 * k, fwd: mix(-138, 84, v), toe: 0.45 * k }; };
  const SWING = a => { const q = (1 + a) / 2; return [[mix(-46, 38, q), mix(16, 12, q)], [mix(-34, 142, q), mix(12, -16, q)], [mix(-26, 150, q), mix(8, -14, q)]]; };   // turned to the side: one arm bent in front of the chest, the other one back
  const LOOSE = a => [[-16 - 12 * a, 19], [-14 - 8 * a, 6], [-10, 2]];
  // the shuffle, pose by pose, one every half beat: side she is turned to, left foot and right foot [out, front, up, toe (minus = up)], low, trunk (degrees, + = to the right of the picture), head, jump, the arms, left and right (1 = bent in front of the chest, -1 = back), arms up, and how much more the shoulders turn
  const POSES = [
    [54, [0, 204, 0, -0.75], [0, -178, 0, 0.3], 90, -13, 2, 0, -1, 1, 0, 8],     // the heel in front with the toe up, the trunk back, the other foot slides back on its ball
    [6, [0, 0, 0, 0], [0, 10, 130, 0.5], 20, 7, -2, 0, 0, 0, 0, -14],            // the knee passes in the middle and the trunk comes over it
    [-54, [0, -178, 0, 0.3], [0, 204, 0, -0.75], 90, 13, -2, 0, 1, -1, 0, -8],    // the same to the other side, 4 heels in all
    [-6, [0, 10, 130, 0.5], [0, 0, 0, 0], 20, -7, 2, 0, 0, 0, 0, 14],
    [54, [0, 204, 0, -0.75], [0, -178, 0, 0.3], 90, -13, 2, 0, -1, 1, 0, 8],
    [6, [0, 0, 0, 0], [0, 10, 130, 0.5], 20, 7, -2, 0, 0, 0, 0, -14],
    [-54, [0, -178, 0, 0.3], [0, 204, 0, -0.75], 90, 13, -2, 0, 1, -1, 0, -8],
    [-8, [6, 0, 70, 0.5], [6, 20, 0, 0], 22, 0, 0, 0, 0.2, 0, 0, 8],
    [26, [-104, 104, 0, 0], [-88, -84, 0, 0.15], 58, 10, -3, 0, -0.6, 0.9, 0, 8],   // the legs make an X, the left one in front
    [0, [58, 0, 14, 0.2], [58, 0, 14, 0.2], 14, 0, 0, 34, 0.1, 0.1],           // a small jump opens them
    [-26, [-88, -84, 0, 0.15], [-104, 104, 0, 0], 58, -10, 3, 0, 0.9, -0.6, 0, -8],  // X again, the right one in front
    [6, [112, 10, 100, 0.5], [-14, 0, 0, 0], 26, 11, -3, 0, 0.2, 0.2, 0, 8],     // the foot of the back goes up and out, the trunk goes the other way
    [26, [-104, 104, 0, 0], [-88, -84, 0, 0.15], 58, 10, -3, 0, -0.6, 0.9, 0, 8],   // and crosses in front
    [-6, [-14, 0, 0, 0], [112, 10, 100, 0.5], 26, -11, 3, 0, 0.2, 0.2, 0, -8],
    [-26, [-88, -84, 0, 0.15], [-104, 104, 0, 0], 58, -10, 3, 0, 0.9, -0.6, 0, -8],
    [-14, [4, 0, 0, 0], [10, 40, 120, 0.35], 24, -4, 1, 0, 0.6, -0.4],
    [-28, [0, 0, 0, 0], [6, 80, 205, 0.25], 26, -8, 2, 0, 1, -0.9, 0, 6],         // the knee high, facing you
    [-42, [0, -20, 0, 0], [0, 200, 200, -0.2], 30, 4, 0, 0, 0.9, -0.8],
    [-54, [0, -50, 0, 0], [0, 290, 205, -0.65], 38, 17, -3, 0, 1, -1],          // the long kick to the side, the trunk goes back
    [-52, [0, -90, 0, 0.1], [0, 190, 40, -0.6], 44, 8, -2, 0, 0.5, -0.4],
    [-50, [0, -170, 0, 0.3], [0, 130, 0, -0.2], 80, -10, 1, 0, -0.5, 0.5],        // it lands in front, the weight goes there
    [-48, [0, -190, 130, 0.9], [0, 60, 0, 0], 40, -16, 3, 0, -1, 1],            // the other foot folds behind
    [-28, [0, -60, 150, 0.8], [0, 20, 0, 0], 26, -8, 2, 0, -0.4, 0.4],
    [-10, [4, 0, 70, 0.5], [4, 0, 0, 0], 22, -4, 0, 0, 0, 0],
  ];
  const JUMP = [[-20, [4, -80, 0, 0.3], [4, 20, 0, 0], 50, -4, 0, 0, 0.7, 0.6, 0.25], [0, [14, 0, 0, 0], [14, 0, 0, 0], 86, 0, 0, 0, 0.9, 0.9, 0.7], [0, [18, 0, 110, 0.9], [18, 0, 60, 0.7], 6, 0, 0, 150, 1, 1, 1], [0, [14, 0, 0, 0], [14, 0, 0, 0], 74, 0, 0, 0, 0.9, 0.3, 0.4]];   // the end of the second round: down, up with the arms, down
  const REST = [[0, [10, 0, 0, 0], [10, 0, 0, 0], 20, 0, 0, 0, 0.3, 0.3], [0, [10, 0, 0, 0], [10, 0, 0, 0], 46, -4, 2, 0, 0.6, 0.2, 0, -8], [0, [10, 0, 0, 0], [10, 0, 0, 0], 20, 0, 0, 0, 0.3, 0.3], [0, [8, 0, 40, 0.4], [8, 0, 0, 0], 36, 4, -2, 0, 0.2, 0.6, 0, 8]];   // two beats on the spot, while the other move comes or goes
  // 26 beats, two moves long: the 12 of the list, the same to the other side with the big jump at the end, and the two on the spot
  const KEYS = (() => { const flat = ([f, l, r, ...o]) => [f, ...l, ...r, ...o, ...[0, 0].slice(o.length - 6)], other = ([f, l, r, dip, lean, head, jump, a, b, up, more]) => [-f, r, l, dip, -lean, -head, jump, b, a, up || 0, -(more || 0)]; return [...POSES, ...POSES.slice(0, 20).map(other), ...JUMP.map(other), ...REST].map(flat); })();
  // from pose to pose with no stop in the poses it only goes through, and never beyond a pose
  function between(keys, at) { const n = keys.length, i = Math.floor(at), t = at - i, k = j => keys[(((i + j) % n) + n) % n], a = k(-1), b = k(0), c = k(1), d = k(2), slope = (x, y) => x * y <= 0 ? 0 : 2 * x * y / (x + y), t2 = t * t, t3 = t2 * t; return b.map((v, j) => { const w = c[j] - v; return v * (2 * t3 - 3 * t2 + 1) + c[j] * (3 * t2 - 2 * t3) + slope(v - a[j], w) * (t3 - 2 * t2 + t) + slope(w, d[j] - c[j]) * (t3 - t2); }); }
  function routine(b) {
    const [face, oL, fL, uL, tL, oR, fR, uR, tR, dip, tilt, head, jump, aL, aR, up, shoulders] = between(KEYS, 2 * b), toe = (t, u) => t - 0.011 * u, arm = a => SWING(a).map((p, i) => [mix(p[0], [176, 176, 178][i], up), mix(p[1], [34, 12, 8][i], up)]);
    return move({ face, fist: 1 - up, jump, outL: oL, outR: oR, fwdL: fL, fwdR: fR, upL: uL, upR: uR, toeL: toe(tL, uL), toeR: toe(tR, uR), dip, tilt, shoulders, head, drag: -face / 90, flare: jump / 150 + Math.max(uL, uR) / 400 }, arm(aL), arm(aR));
  }
  const DANCE = [
    b => { const a = Math.sin(Math.PI * b), c = Math.cos(TAU * b);                                                        // side to side, elbows bent
      return move({ fist: grip(b), side: 25 * a, dip: 14 - 4 * c, roll: -4.6 * a, lean: -9 * a, head: 4 * a, twist: 5 * a, drag: -0.5 * Math.cos(Math.PI * b) }, [[10 + 14 * a, 20], [-34, 200 - 12 * a], [-22, 192 - 14 * a]], [[10 - 14 * a, 20], [-34, 200 + 12 * a], [-22, 192 + 14 * a]]); },
    b => { const a = Math.sin(Math.PI * b), c = Math.cos(TAU * b);                                                        // arms up, swaying
      return move({ fist: grip(b + 1), side: 22 * a, dip: 14 - 4 * c, roll: -4 * a, lean: 10 * a, head: 5 * a, drag: -0.45 * Math.cos(Math.PI * b) }, [[18, 24 - 5 * a], [-14, 166 - 9 * a], [-6, 172 - 16 * a]], [[18, 24 + 5 * a], [-14, 166 + 9 * a], [-6, 172 + 16 * a]]); },
    b => { const f = step(b), a = Math.sin(Math.PI * b), lean = f.upL ? 1 : -1, k = Math.sin(Math.PI * (b % 1)) ** 2, c = clap(b), arm = [[mix(16, 30, c), mix(17, -9, c)], [-26, 170], [-14, 176]];       // marching with a clap in front, when the foot steps
      return move({ clap: 1, shut: c, ...f, side: 17 * a, dip: 11 + 5 * c, roll: -3 * a, lean: 5 * lean * k, head: -3 * a, twist: -7 * a, flare: 0.5 * k, drag: 0.3 * a }, arm, arm); },
    b => { const a = Math.sin(Math.PI * b), c = Math.cos(TAU * b), u = (1 - Math.cos(Math.PI * b)) / 2;                    // hand on the hip, the other one points up and down
      return move({ onHip: 1, side: -22 * a, dip: 14 - 4 * c, roll: 4 * a, lean: 8 * a, head: -5 * a, drag: 0.45 * Math.cos(Math.PI * b) }, [[16, mix(18, 32, u)], [mix(-28, -14, u), mix(136, 168, u)], [mix(-20, -8, u), mix(138, 170, u)]], R.HIP); },
    b => { const a = Math.sin(Math.PI * b), c = Math.cos(TAU * b);                                                        // twist: hips one way, shoulders the other
      return move({ fist: grip(b), side: 6 * a, dip: 13 - 4 * c, yaw: 13 * a, twist: -11 * a, roll: 1.5 * a, head: 3 * a, flare: 0.7 * Math.abs(a) * Math.abs(a), drag: 0.4 * a }, [[10 - 14 * a, 16], [-30, 146 + 18 * a], [-22, 150 + 20 * a]], [[10 + 14 * a, 16], [-30, 146 - 18 * a], [-22, 150 - 20 * a]]); },
    b => { const L = run(b), Q = run(b + 1), a = Math.sin(Math.PI * b), c = Math.cos(TAU * b);                               // running in place: one knee up, the other foot slides back
      return move({ fist: 1, upL: L.up, upR: Q.up, fwdL: L.fwd, fwdR: Q.fwd, outL: 8, outR: 8, toeL: L.toe, toeR: Q.toe, side: 14 * a, dip: 30 + 10 * c, roll: -3 * a, lean: -12 * a, head: 4 * a, twist: 10 * a, flare: 0.4, drag: 0.4 * a }, [[8 - 16 * a, 17], [-22, 226 - 22 * a], [-16, 214 - 20 * a]], [[8 + 16 * a, 17], [-22, 226 + 22 * a], [-16, 214 + 20 * a]]); },
    b => { const n = ((b % 2) + 2) % 2, k = Math.sin(Math.PI * (n % 1)) ** 2, l = n < 1 ? k : 0, r = n < 1 ? 0 : k, a = r - l;   // a little kick to each side, the arms go the other way
      return move({ fist: 1, outL: 158 * l, outR: 138 * r, upL: 84 * l, upR: 84 * r, toeL: -0.5 * l, toeR: -0.5 * r, side: -34 * a, dip: 20 + 12 * k, roll: 4 * a, lean: -14 * a, head: 5 * a, twist: 7 * a, drag: 0.6 * a, flare: 0.5 * k }, [[10, 18 + 20 * r], [-24, 222 + 28 * l - 66 * r], [-16, 210 + 28 * l - 48 * r]], [[10, 18 + 20 * l], [-24, 222 + 28 * r - 66 * l], [-16, 210 + 28 * r - 48 * l]]); },
    b => { const a = Math.sin(Math.PI * b), c = Math.cos(TAU * b);                                                        // legs wide apart, rocking from one to the other
      return move({ fist: 1, outL: 98, outR: 78, side: 62 * a, dip: 84 - 14 * c, roll: -5 * a, lean: 14 * a, head: -6 * a, twist: -9 * a, drag: -0.6 * Math.cos(Math.PI * b), flare: 0.5 }, [[10 + 12 * a, 26], [-24, 226 - 20 * a], [-16, 214 - 18 * a]], [[10 - 12 * a, 26], [-24, 226 + 20 * a], [-16, 214 + 18 * a]]); },
    b => { const a = Math.sin(Math.PI * b / 2), k = Math.sin(Math.PI * b) ** 2;                                            // down and up with the knees bent: fists by the belly down there, hands open at the top
      return move({ fist: k, outL: 44, outR: 28, side: 26 * a, dip: 26 + 92 * k, roll: -4 * a, lean: 14 * a, head: 7 * a, twist: 7 * a, drag: 0.4 * a, flare: 0.6 * k }, [[14 - 10 * k, 20 + 8 * k], [-20, 168 + 58 * k], [-12, 174 + 40 * k]], [[14 - 10 * k, 20 + 8 * k], [-20, 168 + 58 * k], [-12, 174 + 40 * k]]); },
    b => { const w = 0.5 - 0.5 * Math.cos(Math.PI * b), n = ((b % 4) + 4) % 4, l = n < 2 ? w * w : 0, r = n < 2 ? 0 : w * w, a = r - l, arm = [[10 - 6 * w, 20 + 62 * w], [-26 + 24 * w, 226 - 78 * w], [-16 + 16 * w, 212 - 60 * w]];   // arms wide open, hands up, with one knee up, then closed on the chest
      return move({ fist: 1 - ease(1.5 * w - 0.35), upL: 120 * l, upR: 120 * r, outL: 14, outR: 10, fwdL: 30 * l, fwdR: 30 * r, toeL: 0.4 * l, toeR: 0.4 * r, side: 16 * a, dip: 34 - 20 * w, roll: -3 * a, lean: 10 * a, head: -4 * a, drag: 0.3 * a, flare: 0.5 * w }, arm, arm); },
    b => { const n = ((b % 4) + 4) % 4, h = ease(n / 1.5) * (1 - ease((n - 2) / 1.5)), a = Math.sin(Math.PI * b), c = Math.cos(TAU * b), up = v => { const q = 1 - (1 - v) ** 2.4; return [[mix(6, 4, v), mix(18, 122, v ** 1.8)], [mix(-10, -8, v), mix(4, 214, q)], [mix(-6, 0, v), mix(4, 236, q)]]; };   // one hand on the head, the other arm down, then the other way round
      return move({ onHeadL: 1 - h, onHeadR: h, outL: 26, outR: 12, upL: 26 * Math.max(0, a) ** 2, upR: 26 * Math.max(0, -a) ** 2, side: 26 * a, dip: 26 - 8 * c, roll: -5 * a, lean: 4 * a, head: 4 * mix(-1, 1, h), twist: 5 * a, drag: 0.4 * a, flare: 0.4 }, up(1 - h), up(h)); },
    b => { const L = slide(b), Q = slide(b + 1), a = Math.sin(Math.PI * b), hop = Math.sin(Math.PI * b) ** 2, n = ((b % 8) + 8) % 8, to = 1 - 2 * ease(n - 3.5) + 2 * ease(n - 7.5) - 2 * (n < 0.5 ? 1 - ease(n + 0.5) : 0);                   // shuffle: running on the spot, 4 beats turned to one side and 4 to the other: one knee up, the other foot slides back
      return move({ upL: L.up, upR: Q.up, fwdL: L.fwd, fwdR: Q.fwd, outL: 6, outR: 6, toeL: L.toe, toeR: Q.toe, side: 9 * a, face: 50 * to, tilt: 9 * to, shoulders: 8 * a, dip: 68 - 32 * hop, roll: 0, drag: -0.5 * to, flare: 0.5 * hop }, SWING(-a), SWING(a)); },
    b => { const n = ((b % 8) + 8) % 8, go = Math.sin(Math.PI * n / 4), dir = n < 4 ? -1 : 1, k = Math.sin(Math.PI * b) ** 2, l = dir < 0 ? k : 0, r = dir < 0 ? 0 : k, edge = Math.min(1, (n % 4) * 2, (4 - n % 4) * 2), a = Math.sin(Math.PI * b);   // shuffle to the side: one foot kicks out and in while the other one slides, 4 times each way
      return move({ outL: 140 * l * edge, outR: 124 * r * edge, upL: 58 * l * edge, upR: 58 * r * edge, toeL: -0.45 * l, toeR: -0.45 * r, side: 64 * go, dip: 52 - 16 * k, face: 24 * go, tilt: -10 * (r - l) * edge, head: 3 * (r - l) * edge, twist: 5 * a, drag: 0.5 * (r - l), flare: 0.5 * k }, LOOSE(0.6 * a), LOOSE(-0.6 * a)); },
    b => routine(b)
  ];
  // the dances of the tables (dances.js): name and beat where each one starts. The new shuffle, the free step, the running man, the two of the videos, the polly pocket, the back tap, the polly pocket of two real dancers, the sequence of the Astronomia, measured from a real one, and three more next to the ones of the same name: Running Man 2, Back Tap 2 and Free Step 2
  const TABLES = [['main', 0], ['free', 0], ['real', 12], ['real', 0], ['real', 24], ['polly', 0], ['tap', 0], ['dancers', 0], ['astro', 0], ['run2', 0], ['tap2', 0], ['free2', 8]];
  // the shuffles are only for fast songs (or no song), with light under the shoes: the sequence of the Astronomia (two turns: it is seen whole), the real dancers, the main one, a plain move, two others, a plain move, one of the three added later (MORE), and again with the next ones.
  // A slow song: the real dancers and two plain ones. No picture of the back: only the plain ones. The newest plain ones come first
  const PLAIN = 11, LONG = 13, MAIN = DANCE.length, FAST = 122, REAL = MAIN + 7, ASTRO = MAIN + 8, MORE = [25, 23, 24], OTHERS = [[19, 20], [15, 15], [LONG, LONG], [16, 17], [11, 12], [18, 19]];
  const FRESH = [5, 0, 6, 1, 7, 2, 8, 3, 9, 4, 10], easy = n => FRESH[n % PLAIN], order = way => n => { const c = Math.floor(n / 10), r = n % 10; if (way === 'slow') return n % 3 ? easy(n - 1 - Math.floor(n / 3)) : REAL; return !way ? easy(n) : r === 9 ? MORE[c % MORE.length] : r < 2 ? ASTRO : r === 2 ? REAL : r < 5 ? MAIN : r === 5 || r === 8 ? easy(2 * c + (r === 8)) : OTHERS[c % OTHERS.length][r - 6]; };
  const MOVES = MAIN + TABLES.length, blend = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((p, i) => p.map((v, j) => mix(v, b[k][i][j], t))) : mix(a[k], b[k], t); return o; };
  // turn = number of the move, plus how far it is to the next one. skip = straight to the change
  const skip = turn => { const n = Math.floor(turn); return Math.max(turn, n + 1 - CHANGE); };
  // which move comes in each turn. cut = beats the taps jumped in each turn: the clock of the turns goes ahead, the dance does not
  const planOf = f => Object.assign(n => f(n), { cut: [] });
  // a tap: straight to the change to another move (a dance of two turns is skipped at once)
  function tapTo(turn, plan) { const n = Math.floor(turn); let m = n; while (m < n + 3 && plan(m + 1) === plan(m)) m++; const to = m > n ? m + 1 - CHANGE : skip(turn); plan.cut[n] = (plan.cut[n] || 0) + (to - turn) * HOLD / BEAT; return to; }
  // in the captured dances the arms go up and down fast. The hand closes before the arm goes up and stays closed for 5 rows (8 rows = a beat) or more, so it never blinks. 1 = closed
  const fists = {}, fist = (name, k, b) => {
    const D = root.PurpurinaDances, n = D.beats(name) * 8, id = name + k, at = (l, i) => l[((i % n) + n) % n];
    if (!fists[id]) {
      let l = Array.from({ length: n }, (_, i) => R.high(D.sample(name, i / 8), k) > 50 ? 1 : 0); l = l.map((_, i) => Math.max(at(l, i - 1), at(l, i), at(l, i + 1)));
      const runs = v => { const o = []; for (let i = 0; i < n; i++) if (at(l, i) === v && at(l, i - 1) !== v) { let c = 0; while (c < n && at(l, i + c) === v) c++; o.push([i, c]); } return o; }, set = (i, c) => { for (let q = 0; q < c; q++) l[(i + q) % n] = 1; };
      for (const [i, c] of runs(1)) if (c < 5) set(i, 5); for (const [i, c] of runs(0)) if (c < 5) set(i, c); fists[id] = l;
    }
    let u = 0; for (let q = -1.375; q < 1.5; q += 0.25) u += at(fists[id], Math.round(b * 8 + q)) / 12; return u;
  };
  // ---------- the selfie (spec purpurina-celular.md, RN-11 to RN-16): the friends come close, she lifts the phone, 3, 2, 1, the light, and the dance goes on ----------
  const COME = 1.6, COUNT = 0.85, FLASH = COME + 3 * COUNT, SMILE = 1.3, LEAVE = 1.5, SELFIE = FLASH + SMILE + LEAVE;
  // u = seconds since it began; how much of the way to the pose there is
  const posing = u => u <= 0 || u >= SELFIE ? 0 : Math.min(1, u / COME, (SELFIE - u) / LEAVE);
  // the 5 poses, one after the other (RN-12). Her arm goes aside and to the front, never up, and the phone past the face of the friend of that side. up = how far over the shoulder the hand is
  // k = the arm with the phone; me, lo, hi = the sign of her free hand, of the friend on the left and of the one on the right; wink = who closes one eye (-1 = her), kiss = she blows a kiss; only a girl does, a boy winks there (owner)
  const SELFIES = [{ k: 'L', up: 92, me: 'vee', hi: 'thumb' }, { k: 'L', up: 100, me: 'vee', hi: 'palm', wink: -1 }, { k: 'R', up: 92, me: 'vee', lo: 'vee' }, { k: 'R', up: 96, me: 'vee', lo: 'thumb', wink: -1 }, { k: 'L', up: 100, me: 'thumb', hi: 'vee', wink: 1 }, { k: 'L', up: 100, me: 'vee', hi: 'vee', kiss: true }], KISS = 5;
  const SIGNS = { vee: [30, 20, 0.12], palm: [34, 8, 0.2], thumb: [-6, 92, -0.1] };   // where the hand goes, from the shoulder: aside, down, and how much it leans
  // the arm of the phone, up = how far over the shoulder: the hand goes past the face of the friend of that side, who stands as close as the arm asks. An arm too short for that (a little child): she stands at the end of the three
  const beside = (b, up) => { const gap = 66 * b.head + 62 * b.hand, hand = 87 * b.chest - 14 + Math.sqrt(300 * 300 - up * up) * b.arms, friend = Math.min(238 * b.chest, hand - gap); return { hand, friend, end: friend < 195 * b.head }; };
  // i: -1 = her, 0 = the friend on the left, 1 = the one on the right. The heads come together. n = which pose; photo = as the phone sees them: her arm goes out of the picture
  function selfieAt(s, i, body, arms, n, photo) {
    const S = SELFIES[n], her = i < 0, side = i ? -1 : 1, lens = photo && her;
    const P = R.pose(0, 0, s, { face: 0, body, arms: arms || 0, wave: 0, hip: 0, hold: 0, tilt: her ? 0 : side * 5, side: Math.sin(s * 2.2 + i) * 3, lean: 0, dip: 3, ...stance({ body }) });
    const kind = her ? S.me : i ? S.hi : S.lo, k = her ? S.k === 'L' ? 'R' : 'L' : i ? 'R' : 'L';
    if (kind) { const [x, y, lean] = her ? kind === 'vee' ? [-2, 48, 0.1] : [-2, 66, -0.1] : SIGNS[kind]; P['hand' + k] = R.hand(kind, 0); R.reach(P, k, [P['sh' + k][0] + (k === 'L' ? -1 : 1) * (her ? x : photo ? x - (kind === 'palm' ? 66 : 52) : i ? x : x - 14) * body.arms, P['sh' + k][1] + y * body.arms, 130 * body.arms], lean); }
    if (her && !lens) { const sd = S.k === 'L' ? -1 : 1, sh = P['sh' + S.k], to = beside(body, S.up); R.reach(P, S.k, [360 + sd * to.hand, sh[1] - S.up * body.arms], 0.1); P['hand' + S.k] = R.hand('hold'); P.phoneIn = S.k; }
    return P;
  }
  // on the way to the other hand: the two hands meet in front of the belly, and the phone goes from one to the other
  function passing(s, body, arms) { const P = selfieAt(s, -1, body, arms, 0); for (const [k, sd] of [['L', -1], ['R', 1]]) { R.reach(P, k, [P.waist[0] + sd * R.GRAB[0] * body.hand * 1.05, P.waist[1] + 8, 130 * body.arms], 0); P['hand' + k] = R.hand('hold'); } return P; }
  // ---------- the phone of the pocket (RN-31 to RN-35): who has no phone takes one out of her back pocket, and puts it back ----------
  // t = seconds since the friends began to come (the scene begins LEAD before). She stops dancing, the arm goes out by her side (aside), then behind her (deep), and there the phone comes to the hand; then out again and to the selfie. In the end the same, the other way round.
  // The arm goes by her side on the way in and on the way out, so it never crosses her
  const LEAD = 1.05, TAIL = 1, GOT = -0.12, ramp = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
  const pocketAt = t => ({ calm: ramp(t, -LEAD, -LEAD + 0.5) * (1 - ramp(t, SELFIE + 0.45, SELFIE + TAIL)), deep: Math.max(ramp(t, -LEAD + 0.42, -0.2) * (1 - ramp(t, 0, 0.55)), ramp(t, SELFIE - 0.5, SELFIE) * (1 - ramp(t, SELFIE + 0.22, SELFIE + 0.72))), up: ramp(t, 0.3, COME) * (1 - ramp(t, SELFIE - LEAVE, SELFIE - 0.25)), has: t > GOT && t < SELFIE - GOT });
  // standing with the arm k by her side, a little open (deep = 0), or with the hand in the back pocket (1)
  function pocketPose(s, body, arms, k, deep, has) {
    const sd = k === 'L' ? -1 : 1, P = R.pose(0, 0, s, { face: 0, body, arms: arms || 0, wave: 0, hip: 0, hold: 0, side: 0, lean: 0, dip: 3, ...stance({ body }) }), Q = { ...P }, [hx, hy] = P.hips, a = body.arms, sh = P['sh' + k];
    R.reach(P, k, [sh[0] + sd * 128 * a, sh[1] + 244 * a, -20], 0, { elbow: [sd * 0.5, 0, -1], tip: [sd * 0.3, 1, 0] }); R.reach(Q, k, [hx + sd * 58 * body.hip, hy - 52 * body.hand - 8, -78], 0, { elbow: [sd, 0.1, body.boy ? -2 : -0.5], tip: [-sd, 0.1, 0] }); Q.headRoll += sd * 0.05;
    // (the boy's elbow goes more to the back than aside: he never stands with one hand on his waist)
    const B = R.blend(P, Q, deep); for (const q of ['L', 'R']) B['hand' + q] = R.hand(has && q === k ? 'hold' : ''); B.look = [sd * 5 * deep, 2.5 * deep]; B.phoneIn = k; B.tuck = deep > 0.03 ? k : null; return B;   // it leaves her side: from there on it is drawn behind her
  }
  const UP = [[18, 24], [-14, 166], [-6, 172]];   // the arm of the phone, up, in the moves where that hand would be on the head
  // ---------- the foot that holds her stays on the floor (section 26) ----------
  // In the moves that turn and in the captured ones she goes aside as much as the foot on the floor would have slid: the body passes over the foot.
  // one move alone at beat b (no change to another move, no phone): only its legs matter here
  const alone = (k, b, body) => { if (k >= MAIN) { const [name, from] = TABLES[k - MAIN], m = root.PurpurinaDances.sample(name, b + from), P = R.follow(m, 0, body); P.jump = m.jump * P.body.legs; return P; } const o = DANCE[k](b), P = R.pose(0, 0, 0, { ...o, body, arms: 0, free: 1 }); P.jump = o.jump; return P; };
  const GRIP = 16, SURER = 12, FINE = 16, AIR = 2, ROOM = 200, ROUND = 16, HEAD = [12, 6], WARM = 16, strolls = [];
  // The walk of a move is made once, for a body of reference (a girl of the middle age), and every body takes it by the length of its legs.
  // It is made ahead, a few poses a frame (warm), so that the first frame of a move costs no more than any other; asked for before that, it is finished at once.
  let model = null;
  function stride(k, most) {   // makes up to `most` more poses of the walk of move k; says how many it made
    const w = strolls[k] || (strolls[k] = { f: [], T: k >= MAIN ? root.PurpurinaDances.beats(TABLES[k - MAIN][0]) : ROUND }); if (w.at) return 0;
    const B = model || (model = R.body('girl', 'kid')), n = Math.round(w.T * FINE), f = w.f; let made = 0;
    for (; f.length < n && made < most; made++) { const P = alone(k, f.length / FINE, B); f.push({ x: [R.project(P.anL)[0], R.project(P.anR)[0]], y: [P.anL[1], P.anR[1]], air: (P.jump || 0) > AIR }); }
    if (f.length < n) return made;
    const x = new Float32Array(n + 1), hold = new Uint8Array(n), T = w.T;
    // which foot holds her: one that is on the floor; with both on it, the one that moves less under her, and it goes on being the one until the other clearly is
    const floor = i => { const q = f[i], low = Math.max(q.y[0], q.y[1]); return [0, 1].map(j => low - q.y[j] <= GRIP * B.legs); }, speed = (i, j) => Math.abs(f[(i + 1) % n].x[j] - f[i].x[j]);
    let on = f[0].y[0] >= f[0].y[1] ? 0 : 1; for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const o = 1 - on, fl = floor(i); if (!fl[on] || fl[o] && speed(i, on) > speed(i, o) + SURER * B.legs / FINE) on = o; hold[i] = on; }
    for (let i = 0; i < n; i++) { const a = f[i], b = f[(i + 1) % n], h = hold[i]; x[i + 1] = x[i] - (a.air || b.air ? 0 : b.x[h] - a.x[h]); }
    // the dance goes round: what is left after a whole round is taken away little by little, she dances around the middle and never leaves her room
    const left = x[n]; let lo = 1e9, hi = -1e9; for (let i = 0; i <= n; i++) { x[i] -= left * i / n; lo = Math.min(lo, x[i]); hi = Math.max(hi, x[i]); }
    const mid = (lo + hi) / 2, fits = Math.min(1, ROOM * B.legs / Math.max(1, (hi - lo) / 2)) / B.legs; for (let i = 0; i <= n; i++) x[i] = (x[i] - mid) * fits;
    w.f = null; w.at = b => { const u = (((b % T) + T) % T) * FINE, i = Math.min(n - 1, Math.floor(u)); return mix(x[i], x[i + 1], u - i); };
    return made;
  }
  const stroll = (k, body) => { if (!strolls[k] || !strolls[k].at) stride(k, 1e9); const at = strolls[k].at; return b => at(b) * body.legs; };
  // a few poses of the walks still to make (the stage calls it in every frame); true when there is none left
  const warm = most => { let left = most == null ? WARM : most; for (let k = PLAIN; k < MOVES && left > 0; k++) left -= stride(k, left); for (let k = PLAIN; k < MOVES; k++) if (!strolls[k] || !strolls[k].at) return false; return true; };
  // in a dance the head turns as the move asks up to HEAD[0] degrees, then less and less, never more than HEAD[0] + HEAD[1] (the face is a painting of the front)
  const DEG = Math.PI / 180, headed = a => { const d = Math.abs(a) / DEG; return d <= HEAD[0] ? a : Math.sign(a) * (HEAD[0] + HEAD[1] * Math.tanh((d - HEAD[0]) / HEAD[1])) * DEG; };
  const danceAt = (s, turn, arms, body, plan, round) => { const at = d => dance(s - d, Math.max(0, turn - d / HOLD), arms, body, plan, round); return R.facing(dance(s, turn, arms, body, plan, round), at, s); };
  function dance(s, turn, arms, body, plan, round) {   // round: as in the moves that turn, so it can become another pose
    const at = plan || (n => n % MOVES);
    const b = s / BEAT, n = Math.floor(turn), t = ease((turn - n - (1 - CHANGE)) / CHANGE);
    const lost = i => plan.cut && plan.cut[i] || 0, beat = i => { if (!plan || at(i) < LONG) return b; const from = i > 0 && at(i - 1) === at(i) ? i - 1 : i; return (turn - from) * HOLD / BEAT - lost(from) - (i > from ? lost(i) : 0); };   // the shuffles always start at their first step
    const goes = t > 0 && at(n) === at(n + 1) && Math.abs(beat(n) - beat(n + 1)) < 1e-6;   // the same dance goes on: nothing changes. The next move is only asked for when the change begins: it may still depend on a picture or a song on its way
    const on = i => at(i) >= PLAIN ? 1 : 0, next = t ? on(n + 1) : 0, side = round || on(n) || next, set = i => { const o = DANCE[at(i)](beat(i)); const p = body && body.phone ? { ...o, clap: 0, shut: 0, fist: mix(o.fist, 1, Math.max(o.clap ? 1 : 0, o.onHeadL)), onHeadL: 0, armL: o.armL.map((q, i) => q.map((v, j) => mix(v, UP[i][j], o.onHeadL))) } : o; return o.onHip && body && body.boy ? { ...p, onHip: 0, fist: 1, armR: DANCE[at(i)](beat(i) + 1).armL } : p; };   // the boy never has one hand on the hip: his two fists go up in turns
    const pose = o => { const P = R.pose(0, 0, s, { ...o, face: side ? o.face : null, body, arms: arms || 0, free: 1 }); P.jump = o.jump; return P; };
    const whole = i => { const [name, from] = TABLES[at(i) - MAIN] || []; if (!name) return pose(set(i)); const m = root.PurpurinaDances.sample(name, beat(i) + from); const u = turn - n, still = goes ? 0 : i > n ? 1 - u : Math.min(0, 1 - CHANGE - u); for (const k of ['L', 'R']) m['fist' + k] = fist(name, k, beat(i) + from + still * HOLD / BEAT);   // while one dance becomes another, each one keeps the hand it had, or will have
      const P = R.follow(m, s, body); P.jump = m.jump * P.body.legs; return P; };
    let P; if (at(n) >= MAIN || t && at(n + 1) >= MAIN) { P = whole(n); if (t && !goes) { const Q = whole(n + 1), jump = mix(P.jump, Q.jump, t); P = R.blend(P, Q, t); P.jump = jump; } } else {
      const a = set(n), o = t ? blend(a, set(n + 1), t) : a; if (t) { const both = Math.min(o.upL, o.upR) * (1 - Math.min(1, o.jump / 10)); o.upL -= both; o.upR -= both; } P = pose(o); }   // between two moves one foot stays on the floor
    const aside = i => at(i) >= PLAIN ? stroll(at(i), P.body)(beat(i)) : 0;
    P.shift = t && !goes ? mix(aside(n), aside(n + 1), t) : aside(n); if (P.angle && P.angle.head) P.angle = { ...P.angle, head: headed(P.angle.head) };
    P.neon = mix(on(n), next, t); return P;
  }

  // ---------- pictures: loaded once, painted in the colours asked ----------
  // mean brightness of the cloth (or hair) and mean colour of the skin in each painting: the new colour keeps its light and shade
  const REF = {'hands':[0,[221.6,152.4,114.7]],'eyes-boy':[0.0,[210.3,144.6,107.1]],'head-short':[62.1,[201.5,136.9,102.8]],'head-curls':[39.4,[201.2,136.8,103.3]],'head-buzz':[33.2,[203.2,141.9,109.5]],'head-spiky':[132.7,[203.2,136.2,101.3]],'head-quiff':[51.4,[205.5,142.5,108.6]],'head-afro':[24.3,[199.1,134.6,103.0]],'top-football':[190.5,[211.2,141.1,106.4]],'legs-football':[56.4,[195.8,126.0,96.1]],'top-suit':[42.8,[209.8,138.7,105.3]],'legs-suit':[39.0,null],'top-hero':[75.3,[214.8,138.0,98.4]],'legs-hero':[51.7,null],'top-dino':[99.1,[212.5,139.7,104.1]],'legs-cargo':[161.2,[208.3,138.7,103.4]],'top-plaid':[47.5,[214.4,142.8,106.7]],'legs-shorts':[60.8,[211.1,142.2,107.3]],'top-astro':[219.6,[213.1,136.9,100.6]],'legs-astro':[216.6,null],'top-plain':[224.3,[221.6,152.4,114.7]],'top-ruffles':[223.0,[218.7,146.9,109.2]],'top-sun':[189.6,[219.0,150.5,113.1]],'top-ballet':[218.0,[223.4,152.0,113.6]],'top-hoodie':[154.5,[219.2,141.4,106.0]],'top-jacket':[152.3,[216.7,145.4,110.8]],'top-stars':[196.4,[222.6,148.9,113.5]],'top-glitter':[154.9,[220.6,150.3,113.4]],'top-fairy':[178.1,[220.7,151.9,114.7]],'top-satin':[190.6,[222.5,151.9,113.6]],'top-dungarees':[78.7,[211.4,139.8,100.4]],'legs-jeans':[159.6,null],'legs-leggings':[174.3,null],'legs-joggers':[177.4,null],'legs-stars':[193.8,null],'legs-dark':[94.6,null],'legs-pleats':[0.0,null],'legs-denim':[0.0,[202.8,133.8,99.8]],'legs-tutu':[0.0,null],'legs-tulle':[0.0,null],'legs-petals':[0.0,null],'legs-gown':[0.0,[209.5,136.1,100.6]],'skirt-pleats':[209.8,null],'skirt-denim':[85.0,null],'skirt-tutu':[212.0,null],'skirt-tulle':[160.6,null],'skirt-petals':[180.4,null],'skirt-gown':[194.5,null],'head-loose':[94.8,[192.9,126.5,96.3]],'head-bun':[96.4,[205.6,137.5,104.9]],'head-curly':[35.8,[187.7,122.4,91.9]],'head-pigtails':[94.7,[207.3,139.3,107.5]],'head-bob':[42.1,[178.9,117.2,90.2]],'head-braids':[102.9,[205.6,137.7,105.6]],'eyes-loose':[0.0,[203.1,132.5,102.9]],'eyes-bun':[0.0,[203.3,132.5,102.8]],'eyes-curly':[0.0,[207.2,135.8,106.1]],'eyes-pigtails':[0.0,[203.3,132.5,102.8]],'eyes-bob':[0.0,[209.2,137.3,107.3]],'eyes-braids':[0.0,[201.3,131.1,101.7]],'back-loose':[72.4,null]};
  const cache = {};
  function picture(name) { return cache[name] || (cache[name] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[name]; no(new Error(name)); }; i.src = name + '.webp'; })); }
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), BASE = [220, 149, 112];
  const colour = (list, id) => { const c = L.by(list, id).color; return c && rgb(c); };
  function area(img, x, w) { const g = sheet(W, H).getContext('2d', { willReadFrequently: true }); g.drawImage(img, x, 0, w, img.naturalHeight || img.height, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; }
  function corner(img, box, n) { const g = sheet(W, H).getContext('2d', { willReadFrequently: true }), h = box[3] / 2; g.drawImage(img, box[2], n * h, box[2] / 2, h, ...box); return g.getImageData(0, 0, W, H).data; }
  const toSkin = (x, skin, k) => { const t = skin[k] / BASE[k]; return t <= 1 || x < BASE[k] ? x * t : 255 - (255 - x) * clamp((255 - skin[k]) / (255 - BASE[k]), 0, 9); };
  // the head seen from the side (section 21): painted/side-<hair>.webp, in SIDE_BOX of the sheet, facing the right of the picture
  Object.assign(REF, {'side-loose':[92.8,[190.0,120.9,90.1]],'side-bun':[96.6,[204.4,136.6,104.1]],'side-curly':[35.8,[202.6,133.6,101.1]],'side-pigtails':[94.6,[206.6,138.6,106.9]],'side-bob':[41.9,[199.7,132.0,102.1]],'side-braids':[102.3,[205.0,137.0,105.3]],'side-short':[61.9,[200.5,135.7,101.8]],'side-curls':[39.7,[199.8,135.6,102.2]],'side-buzz':[33.2,[202.4,141.2,108.7]],'side-spiky':[132.0,[202.1,135.2,100.1]],'side-quiff':[51.3,[204.3,141.6,107.6]],'side-afro':[24.3,[197.8,133.7,102.0]]});
  // the head half turned (section 25): painted/quarter-<hair>.webp, written by the script that cuts them
  Object.assign(REF, {'quarter-afro':[24.4,[198.2,133.7,101.9]],'quarter-bob':[41.7,[197.2,129.7,100.0]],'quarter-braids':[102.1,[204.9,134.7,102.4]],'quarter-bun':[95.3,[205.7,137.6,104.9]],'quarter-buzz':[33.1,[203.3,141.9,109.2]],'quarter-curls':[38.7,[200.4,136.2,102.6]],'quarter-curly':[35.6,[201.9,132.5,100.5]],'quarter-loose':[92.3,[190.7,121.5,90.6]],'quarter-pigtails':[93.1,[207.5,139.6,107.8]],'quarter-quiff':[50.2,[205.2,142.1,107.9]],'quarter-short':[61.3,[201.2,136.4,102.3]],'quarter-spiky':[131.2,[202.9,135.8,100.4]]});
  // paints the skin and the cloth (or hair) of one piece; mask = where each one is
  // box = a picture of the back: the painting is only this part of the sheet, with its two masks at the right of it (skin above, cloth below)
  function dye(name, img, mask, skin, cloth, box) {
    const c = sheet(W, H), g = c.getContext('2d', { willReadFrequently: true }); if (box) g.drawImage(img, 0, 0, box[2], box[3], ...box); else g.drawImage(img, 0, 0, W, H); if (!skin && !cloth) return c;
    const ref = REF[name], d = g.getImageData(0, 0, W, H), p = d.data, onSkin = skin && ref[1] && (box ? corner(img, box, 0) : mask ? area(mask, 0, mask.naturalWidth / 2) : null), onCloth = cloth && ref[0] && (box ? corner(img, box, 1) : mask && area(mask, mask.naturalWidth / 2, mask.naturalWidth / 2));
    const lum = Math.max(ref[0], 1), dark = ref[0] > 90 ? 1 : 0.8, light = ref[0] > 90 ? 0.9 : 0.45, eyelid = skin && !mask && !box;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue; const a = onSkin ? onSkin[i] / 255 : eyelid ? 1 : 0, b = onCloth ? onCloth[i] / 255 : 0; if (!a && !b) continue;
      let v = 0; if (b) { v = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / lum; v = v < 1 ? Math.pow(v, dark) : 1 + (v - 1) * light; }
      for (let k = 0; k < 3; k++) {
        const x = p[i + k]; let out = x;
        if (a) out = x + (toSkin(x, skin, k) - x) * a;   // what is darker than the skin (lashes, brows) stays dark
        if (b) out += ((v <= 1 ? cloth[k] * v : 255 - (255 - cloth[k]) * clamp(1 - (v - 1) * 0.8, 0, 1)) - x) * b;
        p[i + k] = out;
      }
    }
    g.putImageData(d, 0, 0); return c;
  }
  // the blouse goes inside a skirt with a high waist: the trunk of the blouse ends there, the arms stay
  function tuck(c, cut) {
    const g = c.getContext('2d', { willReadFrequently: true }), y0 = cut + 3, d = g.getImageData(0, y0, W, H - y0), p = d.data;
    for (let y = 0; y < H - y0; y++) { const e = 284 - 78 * (y + y0 - 432) / 330 + 2; for (let x = 0; x < W; x++) if (Math.min(x, W - x) > e) p[(y * W + x) * 4 + 3] = 0; }
    g.putImageData(d, 0, y0);
  }
  // ---------- accessories and make-up (section 11) ----------
  const SHARP = 2;   // drawn at twice the size of the painting, she is seen from close
  const FACE = [270, 110, 180];   // painted/makeup.webp: lips, open eyelid and closed eyelid, side by side, each one this square of the painting
  // grey = light and shade of the painting there (128 = middle), so the colour keeps them; alpha = how much colour it takes
  function tint(img, n, c, s, row) {   // s, row: the square and the row of another sheet (the one of the side)
    s = s || FACE[2]; const k = sheet(s, s), g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(img, n * s, (row || 0) * s, s, s, 0, 0, s, s); const d = g.getImageData(0, 0, s, s), p = d.data;
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const v = p[i] / 128; for (let j = 0; j < 3; j++) p[i + j] = v <= 1 ? c[j] * v : 255 - (255 - c[j]) * clamp(1 - (v - 1) * 0.9, 0, 1); }
    g.putImageData(d, 0, 0); return k;
  }
  // the other hands (painted/hands.webp: from the side, back and the 10 of the hand that closes; every one in a square of 180 x 260 with the wrist at 90, 200), placed over the hand of the painting
  const FINGERS = [[-48, -27, -66], [-27, -6, -60], [-6, 17, -60], [17, 38, -63]];   // the four fingers of the half-closed hand (R.HOOK) in its square: from, to, and where each one ends. They are drawn again over the phone that lies in the hand
  function hands(img, e, skin) {
    const out = {}, k = e.who === 'boy' ? 0.53 : 0.5, all = {}, sheetOf = () => all.c || (all.c = dye('hands', img, null, skin, null));
    R.HANDS.forEach((n, i) => ['L', 'R'].forEach(sd => { const [x, y, ux, uy] = R.WRIST[sd], a = Math.atan2(ux, -uy), big = /vee|thumb/.test(n) ? 1.2 : 1, box = [x - 80, y - 50, 160, big > 1 ? 190 : 160];   // the V and the thumb came smaller in the sheet
      out[n + sd] = { key: 'hands/' + skin + k, box, draw: () => { const z = i > 1 ? 1.5 : 2, c = sheet(160 * z, box[3] * z), g = c.getContext('2d'); g.scale(z, z); g.translate(80, 50); g.rotate(a); g.scale((sd === 'L' ? k : -k) * big, k * big); const hook = n === 'hook', j = hook ? 2 + R.HOOK : i; if (hook) { g.beginPath(); for (const [x0, x1, y1] of FINGERS) { const r = (x1 - x0) / 2; g.moveTo(x0, -200); g.lineTo(x0, y1 - r); g.arc(x0 + r, y1 - r, r, Math.PI, 0, true); g.lineTo(x1, -200); g.closePath(); } g.clip(); } g.drawImage(sheetOf(), j % 4 * 180, Math.floor(j / 4) * 260, 180, 260, -90, -200, 180, 260); return c; } }; }));
    return out;
  }
  // the open smile (painted/smile-girl.webp and smile-boy.webp: the mouth with the skin around it, and under it where the skin is, in red, and the lips, in green). It covers the closed mouth, and takes the lipstick
  // the laugh of who winks (painted/grin-*.webp) is made the same way, in its own box
  function smile(img, e, skin, name = 'smile', box = [312, 222, 96, 48]) {
    const lips = e.lips !== 'none' && colour(L.MAKEUP, e.lips); return { key: [name, e.who, skin, lips].join('/'), box, draw: () => {
      const w = img.naturalWidth, h = img.naturalHeight / 2, c = sheet(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, -h); const m = g.getImageData(0, 0, w, h).data; g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const a = m[i] / 255, b = lips ? m[i + 1] / 255 : 0, v = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 128; for (let k = 0; k < 3; k++) { let x = p[i + k]; if (skin && a) x = mix(x, toSkin(x, skin, k), a); if (b) x = mix(x, v <= 1 ? lips[k] * v : 255 - (255 - lips[k]) * clamp(1 - (v - 1) * 0.9, 0, 1), b * 0.8); p[i + k] = x; } }
      g.putImageData(d, 0, 0); return c; } };
  }
  // the eye squeezed shut, with its brow and its cheek (painted/wink-girl.webp and wink-boy.webp). The hair stays over it: hair = where the hair of this head is (with a fringe the open brow counts as hair, and it has to go). The lid takes the eye shadow
  // the kiss is the same with the two eyes (painted/kiss-girl.webp): lids = the middle of each lid, to = where the brows end
  function wink(img, e, skin, hair, name = 'wink', box = [284, 134, 76, 94], lids = [[320, 182]], to = 350) {
    const tone = e.shadow !== 'none' && colour(L.MAKEUP, e.shadow); return { key: [name, e.who, e.hair, skin, tone].join('/'), box, draw: () => {
      const w = img.naturalWidth, h = img.naturalHeight, c = sheet(w, h), g = c.getContext('2d', { willReadFrequently: true }), over = area(hair, hair.naturalWidth / 2, hair.naturalWidth / 2); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const x = box[0] + (i / 4 % w + 0.5) * box[2] / w - 0.5, y = box[1] + (Math.floor(i / 4 / w) + 0.5) * box[3] / h - 0.5, a = Math.floor(x), b = Math.floor(y), at = (u, v) => over[(v * W + u) * 4] * (1 - clamp(Math.min((u - 293) / 8, (to - u) / 8, (v - 148) / 8), 0, 1)); p[i + 3] *= 1 - mix(mix(at(a, b), at(a + 1, b), x - a), mix(at(a, b + 1), at(a + 1, b + 1), x - a), y - b) / 255; const lid = tone && p[i] > 120 ? 0.75 * clamp(1.6 - 1.6 * Math.min(...lids.map(q => Math.hypot((x - q[0]) / 24, (y - q[1]) / 8))), 0, 1) * clamp((p[i] - 120) / 50, 0, 1) : 0, v = p[i] / 215; for (let k = 0; k < 3; k++) { if (skin) p[i + k] = toSkin(p[i + k], skin, k); if (lid) p[i + k] = mix(p[i + k], Math.min(255, tone[k] * v), lid); } }
      g.putImageData(d, 0, 0); return c; } };
  }
  // the phone in the hand on the left of the picture, from the front (F) and from the back (B). Its size goes with the hand, so with the age
  function phone(e, art) {
    const m = Phone.MODELS.find(x => x.id === e.phone), open = Phone.open(m), key = ['phone', 'phoneColor', 'phoneCase', 'caseColor', 'stickers', 'wall', 'caseName', 'nameAt', 'nameColor'].map(k => e[k]).join('/'), out = {}; art = art || null;
    for (const side of ['F', 'B', 'H', 'R']) {   // H and R: its back in the hand of the selfie, the left one and the right one of the picture
      const grab = side === 'H' || side === 'R', [x, y, ux, uy] = R.WRIST[side === 'R' ? 'R' : 'L'], hand = Math.atan2(ux, -uy), turn = side === 'F' ? 0 : 1, k = Math.min(0.9, 142 / Phone.bounds(e, open, turn)[3]), opens = !grab && (m.fold === 'up' || m.fold === 'slide'), shut = q => opens && q != null ? q : open, box = [x - 130, y - 40, 260, 260];   // opens: closed while it lies in the fingers (RN-30); the size is the one it has open
      const c = sheet(520, 520), g = c.getContext('2d'), live = (t, q) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 520, 520); g.scale(2, 2); g.translate(130, 40); g.rotate(hand); const [bx, by, w, h] = Phone.bounds(e, shut(q), turn); if (grab) g.translate(side === 'H' ? R.GRAB[0] : -R.GRAB[0], -R.GRAB[1] + h * k / 2); else g.translate(0, -R.LIE.from); g.scale(k, k); g.translate(-bx - w / 2, -by - h); Phone.draw(g, e, { t, turn, open: shut(q), art }); return c; };
      out['phone' + side] = { key, box, draw: () => live(0), live, opens, dims: q => { const b = Phone.bounds(e, shut(q), turn); return [b[2] * k, b[3] * k]; } };
    }
    return out;
  }
  const spot = at => [at[0] - at[2] / 2, at[1], at[2], at[2] * at[3]];   // middle, top, width, height / width -> box
  // o = [{ box, paint(ctx) }] in the order they are drawn -> one accessory of the engine: the box that holds them all
  function layer(key, o) {
    const x = Math.floor(Math.min(...o.map(i => i.box[0]))) - 2, y = Math.floor(Math.min(...o.map(i => i.box[1]))) - 2, w = Math.ceil(Math.max(...o.map(i => i.box[0] + i.box[2]))) + 2 - x, h = Math.ceil(Math.max(...o.map(i => i.box[1] + i.box[3]))) + 2 - y;
    return { key, box: [x, y, w, h], draw: () => { const c = sheet(w * SHARP, h * SHARP), g = c.getContext('2d'); g.scale(SHARP, SHARP); g.translate(-x, -y); for (const i of o) { g.save(); i.paint(g); g.restore(); } return c; } };
  }
  const put = (img, box, mirror) => ({ box, paint: g => { if (mirror) { g.translate(2 * box[0] + box[2], 0); g.scale(-1, 1); } g.drawImage(img, ...box); } });
  // the strap goes from the shoulder to the bag and comes back behind her
  function bag(img, b, e, only) {
    const box = spot(L.place('bag', e)), y = box[1] + box[3] * b.rings[2], a = box[0] + box[2] * b.rings[0], c = box[0] + box[2] * b.rings[1];
    const line = g => { g.beginPath(); g.moveTo(295, 314); g.quadraticCurveTo(335, 480, a, y); g.moveTo(434, 512); g.quadraticCurveTo(476, 556, c, y); };
    const strap = { box: [292, 312, c - 292, y - 312], paint: g => { for (const [w, k] of [[5.5, '#a8733a'], [3.4, '#e9bd6c'], [1.2, '#fbe6b0']]) { g.lineWidth = w; g.strokeStyle = k; line(g); g.stroke(); } } }; return only ? [only === 'bag' ? put(img, box) : strap] : [strap, put(img, box)];
  }
  // the cape is tied in front: two bands coming over the shoulders and a gold button
  const TIE = { box: [292, 284, 136, 50], paint: g => {
    const band = d => { g.beginPath(); g.moveTo(360 + d * 41, 299); g.quadraticCurveTo(360 + d * 26, 313, 360, 318); g.lineTo(360, 327); g.quadraticCurveTo(360 + d * 34, 322, 360 + d * 52, 306); g.closePath(); g.fill(); g.stroke(); };
    const r = g.createLinearGradient(0, 290, 0, 330), o = g.createRadialGradient(357, 319, 1, 360, 322, 8); r.addColorStop(0, '#a3121c'); r.addColorStop(1, '#d8262f'); for (const [k, c] of [[0, '#fff3c4'], [0.5, '#edb84a'], [1, '#a86a1c']]) o.addColorStop(k, c);
    g.fillStyle = r; g.strokeStyle = '#e2ab45'; g.lineWidth = 1.4; band(-1); band(1); g.fillStyle = o; g.beginPath(); g.arc(360, 322, 7.5, 0, 7); g.fill();
  } };
  const blush = c => ({ box: [282, 194, 158, 42], paint: g => { for (const x of [312, 402]) { g.save(); g.translate(x, 214); g.scale(1, 0.7); const r = g.createRadialGradient(0, 0, 0, 0, 0, 29); r.addColorStop(0, `rgba(${c},.5)`); r.addColorStop(0.5, `rgba(${c},.24)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(-30, -30, 60, 60); g.restore(); } } });
  // braids are pieces of their own, cut from the painting of the head: each one hangs by itself when she turns, it is not part of the neck
  const BRAID = [272, 224, 176, 94], onBraid = (x, y) => y >= BRAID[1] && Math.abs(x + 0.5 - W / 2) > (y > 280 ? 42 : R.wideAt(y));
  const braid = (c, keep) => { const g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, W, H); for (let y = BRAID[1], i = y * W; y < 330; y++) for (let x = 0; x < W; x++, i++) if (onBraid(x, y) !== !!keep) d.data[4 * i + 3] = 0; if (keep) for (let i = 0; i < BRAID[1] * W; i++) d.data[4 * i + 3] = 0; g.putImageData(d, 0, 0); return c; };
  const braids = (head, side) => { const w = side ? BRAID[2] / 2 : BRAID[2], x = BRAID[0] + (side === 'R' ? w : 0), box = [x, BRAID[1], w, BRAID[3]]; return { key: 'braid' + (side || 's') + '/' + head.key, box, pin: W / 2 + (side === 'R' ? 64 : -64), draw: () => { const o = sheet(w, BRAID[3]); o.getContext('2d').drawImage(braid(head.draw(), true), -x, -BRAID[1]); return o; } }; };
  // look -> the accessories she wears, ready for the engine
  function gear(e) {
    const on = k => e[k] !== 'none' && L.by(L.GEAR[k], e[k]), makeup = ['lips', 'shadow', 'cheeks'].some(k => e[k] !== 'none'), acc = (k, id) => picture('painted/acc-' + k + '-' + id), need = {};
    for (const k in L.GEAR) if (on(k)) need[k] = acc(k, e[k]); if (e.paint !== 'none') need.paint = acc('paint', e.paint); if (makeup) need.makeup = picture('painted/makeup');
    return Promise.all(Object.values(need)).then(got => {
      const pic = {}, out = {}, face = [], tone = k => colour(L.MAKEUP, e[k]), square = [FACE[0], FACE[1], FACE[2], FACE[2]]; Object.keys(need).forEach((k, i) => { pic[k] = got[i]; });
      if (on('back')) { const b = on('back'); out.back = { ...layer(b.id + e.backSize, [put(pic.back, spot(L.place('back', e)))]), flap: b.flap, swing: b.swing }; }
      const around = []; if (e.back === 'cape') around.push(TIE); if (on('neck')) around.push(put(pic.neck, spot(L.place('neck', e)))); if (around.length) out.neck = layer(e.neck + e.neckSize + '/' + (e.back === 'cape'), around);
      if (on('bag')) out.front = layer(e.bag + e.bagSize, bag(pic.bag, on('bag'), e));
      if (e.cheeks !== 'none') face.push(blush(tone('cheeks')));
      if (e.shadow !== 'none') { out.shade = layer('shade/' + e.shadow, [{ box: square, paint: g => g.drawImage(tint(pic.makeup, 1, tone('shadow')), FACE[0], FACE[1]) }]); out.eyelid = c => { const g = c.getContext('2d'); g.save(); g.globalCompositeOperation = 'source-atop'; g.drawImage(tint(pic.makeup, 2, tone('shadow')), FACE[0], FACE[1]); g.restore(); return c; }; }
      if (e.lips !== 'none') face.push({ box: square, paint: g => g.drawImage(tint(pic.makeup, 0, tone('lips')), FACE[0], FACE[1]) });
      if (e.paint !== 'none') L.by(L.PAINTS, e.paint).ats.forEach((at, i) => face.push(put(pic.paint, spot(at), i > 0)));
      const ears = []; if (on('ears')) { const b = spot(L.place('ears', e)); ears.push(put(pic.ears, b), put(pic.ears, [W - b[0] - b[2], b[1], b[2], b[3]], true)); face.push(...ears); }
      if (on('glasses')) face.push(put(pic.glasses, spot(L.place('glasses', e))));
      if (on('head')) { const q = put(pic.head, spot(L.place('head', e))); face.push(q); if (ROUND_HATS.includes(e.head)) ears.push(q); }
      if (face.length) out.face = layer(['cheeks', 'lips', 'paint', 'ears', 'glasses', 'head', 'earsSize', 'glassesSize', 'headSize'].map(k => e[k]).join('/'), face); if (ears.length && face.length > ears.length) out.bare = layer(out.face.key + '/bare', face.filter(i => !ears.includes(i)));   // what the turn draws by itself is not here
      return out;
    });
  }
  // what is seen from behind (section 13). A hat goes around the head; a bow or a tiara is on the other side: only what is above the head shows
  const BOX = { top: [196, 264, 328, 352], legs: [204, 496, 312, 732], head: [168, 16, 384, 316], skirt: [36, 452, 656, 632], hair: [212, 28, 296, 464] }, OWN_BACK = ['denim', 'gown'], ROUND_HATS = ['beanie', 'beanieBlue', 'beret', 'straw', 'strawBlue', 'flowers'];
  // low = down to where the painting of the side takes the place of the head (the chin, when it is not said); whole = it has all the long hair
  // each head seen from its side: ear = where an earring hangs on the painting; low = the round head leaves down to this row (hair that goes below the chin all around the neck); whole = long hair, all of it in the painting
  const SIDES = { loose: { whole: true, box: [164, 28, 316, 500], ear: [335, 223] }, bun: { ear: [328, 231] }, curly: { low: 326, box: [164, 28, 316, 344], ear: [346, 224] }, pigtails: { low: 326, ear: [322, 227] }, bob: { ear: [330, 228] }, braids: { ear: [329, 231] }, short: { ear: [327, 229] }, curls: { ear: [333, 236] }, buzz: { ear: [334, 232] }, spiky: { ear: [334, 226] }, quiff: { ear: [337, 231] }, afro: { ear: [333, 223] } }, SIDE_BOX = [164, 28, 316, 320];
  // each head half turned to you (section 25): painted/quarter-<hair>.webp, as the painting of the side (she looks to the right of the picture, turned 40 degrees). ear, low, whole: as in SIDES
  const QUARTER_BOX = [184, 28, 316, 320], QUARTERS = { loose: { neck: [335, 393], whole: true, box: [184, 28, 316, 500], ear: [320, 220] }, bun: { neck: [327, 390], ear: [325, 221] }, curly: { neck: [331, 384], low: 326, box: [116, 4, 400, 368], ear: [324, 219] }, pigtails: { neck: [335, 395], low: 326, ear: [320, 222] }, bob: { neck: [333, 393], ear: [316, 217] }, braids: { neck: [341, 397], ear: [322, 220] }, short: { neck: [342, 405], ear: [325, 225] }, curls: { neck: [331, 396], ear: [324, 226] }, buzz: { neck: [324, 392], ear: [325, 226] }, spiky: { neck: [330, 390], ear: [322, 225] }, quiff: { neck: [330, 396], ear: [324, 222] }, afro: { neck: [320, 382], ear: [324, 225] } };
  // what she wears on the head and on the face, seen from the side (section 22). Each drawing lies on the painting of the side, she looking to the right: left, top, width, height / width (written by the script that cuts them)
  const SIDE_GEAR = { head: { beanie: [258, -24, 212, 1.156], beanieBlue: [262, -24, 203, 1.153], beret: [262, 18, 215, 0.635], bow: [331, 22, 44, 2.371], cat: [297, 21, 71, 2.52], flowers: [268, 50, 200, 0.527], stars: [325, -6, 46, 3.567], straw: [213, 38, 300, 0.363], strawBlue: [213, 38, 300, 0.43], tiara: [285, 28, 165, 0.639], unicorn: [324, -12, 72, 2.644] }, glasses: { heart: [322, 158, 140, 0.4], cateye: [322, 160, 140, 0.368], red: [322, 160, 140, 0.371], round: [322, 158, 140, 0.411], star: [322, 154, 140, 0.475], sun: [322, 156, 140, 0.429] } };
  // SNUG: hats that hold the hair (what would come out in front of them, from their middle up, is not drawn); STILL: the part of the width that stays where it is when the size bar changes a thing (a hat by its middle, glasses by the lens); SIDE_FACE: painted/side-makeup.webp, one row for each head of a girl, lips and eyelid, squares of 64 that lie here; CHEEK: the middle of the cheek, for the blush and the face painting
  const STILL = { head: 0.5, glasses: 0.78 }, SNUG = ['beanie', 'beanieBlue'], SIDE_FACE = { lips: [416, 208], shadow: [392, 150], cell: 64 }, CHEEK = [402, 214];
  const lies = (kind, e) => { const at = SIDE_GEAR[kind][e[kind]], now = L.place(kind, e), was = L.by(L.GEAR[kind], e[kind]).at, f = now[2] / was[2], h = at[2] * at[3]; return [at[0] + at[2] * (1 - f) * STILL[kind], at[1] + h * (now[1] - was[1]) / (was[2] * was[3]), at[2] * f, h * f]; };
  // the head seen from its side with all she wears on it, in one painting. got = the pictures that arrived; left = the side with the painted cheek (the painting is turned over when she looks to the left, so the face painting is drawn turned over here)
  function profile(e, q, got, skin, hair, left) {
    const on = k => e[k] && e[k] !== 'none', tone = k => colour(L.MAKEUP, e[k]), row = L.HAIRS.filter(h => h.who !== 'boy').findIndex(h => h.id === e.hair), made = ['lips', 'shadow', 'cheeks'].filter(k => on(k) && (k === 'cheeks' || row >= 0 && got.makeup)), paint = left && on('paint') && L.by(L.PAINTS, e.paint);
    const worn = ['glasses', 'head'].filter(on).map(k => put(got[k], lies(k, e))), snug = SNUG.includes(e.head) && lies('head', e), base = () => dye('side-' + e.hair, got.head0, null, skin, hair, q.box), key = ['side', e.hair, e.skin, e.hairColor];
    if (!worn.length && !made.length && !paint) return { key: key.join('/'), box: q.box, draw: () => { const c = sheet(q.box[2], q.box[3]); c.getContext('2d').drawImage(base(), -q.box[0], -q.box[1]); return c; } };
    // lipstick, eye shadow, blush and the face painting stay on her skin: they take the skin outline of the painting
    const face = () => {
      const c = sheet(W, H), g = c.getContext('2d', { willReadFrequently: true }), n = SIDE_FACE.cell;
      if (made.includes('cheeks')) { g.save(); g.translate(CHEEK[0], CHEEK[1]); g.scale(1, 0.8); const r = g.createRadialGradient(0, 0, 0, 0, 0, 27); r.addColorStop(0, `rgba(${tone('cheeks')},.5)`); r.addColorStop(0.5, `rgba(${tone('cheeks')},.24)`); r.addColorStop(1, `rgba(${tone('cheeks')},0)`); g.fillStyle = r; g.fillRect(-28, -28, 56, 56); g.restore(); }
      if (made.includes('shadow')) g.drawImage(tint(got.makeup, 1, tone('shadow'), n, row), ...SIDE_FACE.shadow); if (made.includes('lips')) g.drawImage(tint(got.makeup, 0, tone('lips'), n, row), ...SIDE_FACE.lips);
      if (paint) { const at = paint.ats[0], w = at[2], h = w * at[3]; g.save(); g.translate(2 * CHEEK[0], 0); g.scale(-1, 1); g.drawImage(got.paint, CHEEK[0] - w / 2, at[1], w, h); g.restore(); }
      const [x, y, w, h] = [352, 140, 136, 140], d = g.getImageData(x, y, w, h), p = d.data, own = corner(got.head0, q.box, 0); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[(j * w + i) * 4 + 3] *= own[((y + j) * W + x + i) * 4] / 255;
      const out = sheet(W, H); out.getContext('2d').putImageData(d, x, y); return out;
    };
    const all = [{ box: q.box }, ...worn], x = Math.floor(Math.min(...all.map(i => i.box[0]))), y = Math.floor(Math.min(...all.map(i => i.box[1]))), w = Math.ceil(Math.max(...all.map(i => i.box[0] + i.box[2]))) - x, h = Math.ceil(Math.max(...all.map(i => i.box[1] + i.box[3]))) - y;
    key.push(...['head', 'headSize', 'glasses', 'glassesSize', ...made].map(k => k + ':' + e[k])); if (paint) key.push('paint:' + e.paint);
    return { key: key.join('/'), box: [x, y, w, h], draw: () => { const c = sheet(w * SHARP, h * SHARP), g = c.getContext('2d'); g.scale(SHARP, SHARP); g.translate(-x, -y); g.drawImage(base(), 0, 0); if (made.length || paint) g.drawImage(face(), 0, 0); if (snug) g.clearRect(snug[0] + snug[2] / 2, y, w, snug[1] + snug[3] * 0.6 - y); for (const i of worn) { g.save(); i.paint(g); g.restore(); } return c; } };
  }
  function behind(e, front) {
    const b = L.by(L.BOTTOMS, e.bottom), h = L.by(L.HAIRS, e.hair), skin = colour(L.SKINS, e.skin), hair = colour(L.HAIR_COLORS, e.hairColor), top = colour(L.COLORS, e.topColor), low = colour(L.COLORS, e.bottomColor), on = k => e[k] !== 'none' && L.by(L.GEAR[k], e[k]);
    const need = { top: ['top', e.top, skin, top], head: ['head', e.hair, skin, hair], legs: ['legs', e.bottom, skin, b.cloth ? null : low] }; if (b.cloth && OWN_BACK.includes(e.bottom)) need.skirt = ['skirt', e.bottom, null, low]; if (h.back) need.hair = ['hair', e.hair, null, hair];
    const names = Object.keys(need), worn = ['bag', 'head', 'ears'].filter(on);
    // the head seen from its side, and the drawing of the side of each thing she wears on it: if one of them does not arrive, the turn stays as it was
    const side = { head0: picture('painted/side-' + e.hair) }; for (const k of ['head', 'glasses']) if (on(k)) side[k] = SIDE_GEAR[k][e[k]] ? picture('painted/acc-' + k + '-' + e[k] + '-side') : Promise.reject(new Error(e[k])); if (e.who !== 'boy' && (e.lips !== 'none' || e.shadow !== 'none')) side.makeup = picture('painted/side-makeup'); if (e.paint !== 'none') side.paint = picture('painted/acc-paint-' + e.paint);
    // half turned, only the head as it is painted: with something on the head or on the face the turn stays as it was (section 25)
    const plain = !['head', 'glasses', 'lips', 'shadow', 'cheeks', 'paint'].some(k => e[k] && e[k] !== 'none'), three = plain && QUARTERS[e.hair] ? picture('painted/quarter-' + e.hair).catch(() => null) : null;
    const flat = Promise.all(Object.values(side)).then(l => { const o = {}; Object.keys(side).forEach((k, i) => { o[k] = l[i]; }); return o; }).catch(() => null);
    return Promise.all([Promise.all(names.map(n => picture('painted/behind-' + need[n][0] + '-' + need[n][1]))), Promise.all(worn.map(k => picture('painted/acc-' + k + '-' + e[k]))), flat, three]).then(([got, acc, seen, half]) => {
      const item = n => { const i = names.indexOf(n), [k, id, s, c] = need[n]; return { key: 'behind/' + need[n].map(String).join('/'), draw: () => dye((k === 'hair' ? 'back' : k) + '-' + id, got[i], null, s, c, BOX[k]) }; }, pic = k => acc[worn.indexOf(k)], out = { legs: item('legs') }, t = item('top'), head = item('head');
      out.top = { key: t.key + head.key + (b.cut || ''), draw: () => { const c = t.draw(); if (b.cut) tuck(c, b.cut); c.getContext('2d').drawImage(h.loops ? braid(head.draw()) : head.draw(), 0, 0); return c; }, tails: h.tails || (h.back ? 'loose' : 0) };
      if (need.skirt) out.skirt = item('skirt'); if (h.back) out.hair = item('hair'); if (h.loops) for (const k of ['L', 'R']) out['braid' + k] = braids({ key: front.braids.key, draw: front.braids.from }, k);
      if (on('bag')) { out.bag = layer('bag/' + e.bag + e.bagSize, bag(pic('bag'), on('bag'), e, 'bag')); out.strap = layer('strap/' + e.bag + e.bagSize, bag(pic('bag'), on('bag'), e, 'strap')); }
      const round = ROUND_HATS.includes(e.head); if (on('ears')) { const q = spot(L.place('ears', e)); out.earL = layer('earL/' + e.ears + e.earsSize, [put(pic('ears'), q)]); out.earR = layer('earR/' + e.ears + e.earsSize, [put(pic('ears'), [W - q[0] - q[2], q[1], q[2], q[3]], true)]); }
      if (on('head')) { const q = put(pic('head'), spot(L.place('head', e))); if (round) out.hat = { key: 'hat/' + e.head + e.headSize, up: 160, draw: () => { const c = sheet(W, H), x = c.getContext('2d'); x.translate(0, 160); q.paint(x); return c; } }; else out.rise = layer('rise/' + e.head + e.headSize, [q]); }
      if (front.face) out.face = on('ears') || round ? front.bare : front.face;
      // hair that goes below the chin all around the neck: sideways the engine draws the neck and the top of the blouse again, from the blouse without the head, front and back
      if (seen && SIDES[e.hair] && SIDES[e.hair].low) { out.hood = front.collar; out.hoodB = t; }
      if (seen) { const q = { box: SIDE_BOX, ...SIDES[e.hair] }; out.side = { pin: W / 2, ...q, ...profile(e, q, seen, skin, hair) }; if (seen.paint) out.sideL = { pin: W / 2, ...q, ...profile(e, q, seen, skin, hair, true) }; }
      if (seen && half && REF['quarter-' + e.hair]) { const q = { box: QUARTER_BOX, ...QUARTERS[e.hair] }; out.quarter = { pin: W / 2, ...q, key: ['quarter', e.hair, e.skin, e.hairColor].join('/'), draw: () => { const c = sheet(q.box[2], q.box[3]); c.getContext('2d').drawImage(dye('quarter-' + e.hair, half, null, skin, hair, q.box), -q.box[0], -q.box[1]); return c; } }; }
      return out;
    });
  }
  // look -> { key, draw } of each piece, for the engine and for the flat picture. Resolves when every picture arrived
  function pieces(e) {
    const b = L.by(L.BOTTOMS, e.bottom), h = L.by(L.HAIRS, e.hair), skin = colour(L.SKINS, e.skin), hair = colour(L.HAIR_COLORS, e.hairColor), top = colour(L.COLORS, e.topColor), low = colour(L.COLORS, e.bottomColor);
    const need = [['top-' + e.top, skin, top], ['legs-' + e.bottom, skin, b.cloth ? null : low], ['head-' + e.hair, skin, hair], ['eyes-' + (h.who || e.hair), skin, null]]; if (b.cloth) need.push(['skirt-' + e.bottom, null, low]); if (h.back) need.push(['back-' + e.hair, null, hair]);
    const first = need.length; need.push(['hands', skin, null], ['smile-' + e.who, skin, null], ['wink-' + e.who, skin, null], ['grin-' + e.who, skin, null]); if (e.who !== 'boy') need.push(['kiss-girl', skin, null], ['pout-girl', skin, null]);   // a boy has no kiss
    return Promise.all([Promise.all(need.map(([name, s, c]) => Promise.all([picture('painted/' + name), (s || c || name.startsWith('head-')) && !/^(eyes|hands|smile|wink|grin|kiss|pout)/.test(name) ? picture('painted/mask-' + name) : null]))), gear(e), e.phone === 'none' ? null : picture('painted/phone-stickers'), e.phone !== 'none' && e.caseName ? Phone.font() : null]).then(([got, extra, art]) => {   // the letter of her name comes before the phone is drawn
      const item = i => ({ key: need[i].map(String).join('/'), draw: () => dye(need[i][0], got[i][0], got[i][1], need[i][1], need[i][2]) }), [t, legs, head, eyes] = [0, 1, 2, 3].map(item);
      const { eyelid, ...worn } = extra; if (eyelid) { const plain = eyes.draw; eyes.key += '/' + e.shadow; eyes.draw = () => eyelid(plain()); }
      const out = { ...worn, cloth: b.cloth, legs, eyes, collar: t, top: { key: t.key + head.key + (b.cut || ''), draw: () => { const c = t.draw(); if (b.cut) tuck(c, b.cut); c.getContext('2d').drawImage(h.loops ? braid(head.draw()) : head.draw(), 0, 0); return c; }, tails: h.tails || (h.back ? 'loose' : 0) } };   // the head goes over the clothes
      if (h.loops) { out.braids = braids(head); out.braids.from = head.draw; } if (b.cloth) out.skirt = item(4); if (h.back) out.hair = item(first - 1); const [hand, open, squeeze, laugh, eyelids, pout] = got.slice(first).map(x => x[0]); out.hands = hands(hand, e, skin); out.smile = smile(open, e, skin); out.wink = wink(squeeze, e, skin, got[2][1]); out.grin = smile(laugh, e, skin, 'grin', [308, 218, 100, 54]); if (pout) { out.kiss = wink(eyelids, e, skin, got[2][1], 'kiss', [276, 136, 162, 80], [[317, 181], [399, 181]], 423); out.pout = smile(pout, e, skin, 'pout', [314, 219, 86, 48]); } if (e.phone !== 'none') Object.assign(out, phone(e, art));
      return out;
    });
  }

  // the back is fetched only after the front is on the stage
  const backs = g => g.waiting || (g.waiting = behind(g.e, g.pieces).then(b => { g.pieces.behind = b; }, () => { g.waiting = null; g.again = Date.now() + 4000; }));   // no internet for a moment: asks again a little later

  // ---------- the engine: one for the page, browsers allow only a few ----------
  let glass = null, rig = null, broken = false, tries = 0, waking = 0;
  const flats = [];   // the last flat girls (no WebGL): { key, c }
  function engine() {
    if (broken || waking) return null;
    if (rig && rig.lost()) { rig = null; waking = setTimeout(() => { waking = 0; engine(); redraw(); }, 300); return null; }   // the phone took the video memory back: a new canvas in a moment
    if (!rig) try { glass = document.createElement('canvas'); rig = R.create(glass); } catch (e) { rig = null; if (++tries > 2 || typeof WebGLRenderingContext === 'undefined') { broken = true; } else { waking = setTimeout(() => { waking = 0; engine(); redraw(); }, 500); } }
    return rig;
  }
  const redraw = () => api.stages.forEach(s => s.frame());
  // a girl (or a boy) ready to be drawn: { e, pieces, arms, body, sole, high (top of the hair or of the hat), chin (the zoom looks at it), wide }
  // how far to the left of the drawing the phone goes while she holds it up
  const reach = b => { const P = R.pose(0, 0, 0, { body: b, hold: 1 }); return Math.min(P.wrL[0], P.tipL[0]) - 66 * b.hand; };
  function girl(e) { const t = L.by(L.TOPS, e.top), b = L.by(L.BOTTOMS, e.bottom), body = { ...R.body(e.who, e.age), phone: e.phone !== 'none' }; return pieces(e).then(p => ({ e, pieces: p, arms: Math.max(t.arms, b.arms), body, sole: R.soleY(body, b.sole), high: R.headY(body, Math.min(e.who === 'boy' ? 46 : 54, e.head === 'none' ? 54 : L.place('head', e)[1])), chin: R.headY(body, 250), wide: (b.wide || 190) * body.hip })); }
  const fit = (g, s) => Math.min(s * g.body.size, 1206 / (g.sole - g.high + 18));   // a tall hat: she gets a little smaller, the hat is never cut
  // without the engine there is no skeleton: the painting is drawn line by line, each height with the size of its part of the body
  function reshape(c, b) {
    const o = sheet(W, H), x = o.getContext('2d'), top = R.headY(b, 306), hip = 1088 - 448 * b.legs, end = R.soleY(b, H), near = (y, a, z) => clamp((y - a) / (z - a), 0, 1);
    for (let y = Math.max(0, Math.floor(R.headY(b, 0))); y < end; y += 2) {
      const from = y < top ? 306 + (y - top) / b.head : y < hip ? 306 + (y - top) / (hip - top) * 334 : y < 1088 ? 640 + (y - hip) / b.legs : 1088 + (y - 1088) / b.foot;
      const wide = mix(mix(mix(b.head, b.chest, near(from, 270, 330)), b.hip, near(from, 470, 600)), b.foot, near(from, 1040, 1110)), step = y < top ? 2 / b.head : y < hip ? 668 / (hip - top) : y < 1088 ? 2 / b.legs : 2 / b.foot;
      if (from < H) x.drawImage(c, 0, from, W, Math.min(step, H - from), 360 - 360 * wide, y, W * wide, 2);
    }
    return o;
  }
  function flat(g, plain) {
    const ORDER = ['back', 'hair', 'legs', 'skirt', 'phoneB', 'top', 'braids', 'neck', 'front', 'shade', 'face'], key = [plain ? '' : g.e.who + g.e.age].concat(ORDER.map(k => g.pieces[k] ? g.pieces[k].key : '')).join('|'), old = flats.find(x => x.key === key); if (old) return old.c;
    let c = sheet(W, H); const x = c.getContext('2d'); for (const k of ORDER) { const p = g.pieces[k]; if (p) x.drawImage(p.draw(), ...(p.box || [0, 0, W, H])); } if (!plain) c = reshape(c, g.body); flats.push({ key, c }); if (flats.length > 4) flats.shift(); return c;
  }

  // ---------- one picture ----------
  // where the scene is cut when the stage is not as tall as the painting: a little above the floor
  const CROP = 0.8, crop = (img, w, h) => { const iw = img.naturalWidth, ih = img.naturalHeight, k = Math.max(w / iw, h / ih); return [(iw - w / k) / 2, (ih - h / k) * CROP, w / k, h / k]; };
  const HORIZON = 634, FLOOR = 1192, FAR = 2300, SIZE = 0.86;
  // o = { scene: image, girls: [{ g, P, x, y, s }] from the back to the front, cam: { z, x, y }, lines, behind and over(ctx, U) }. False = not now (video memory lost)
  function compose(ctx, w, h, o) {
    const U = H * w / h, cam = o.cam || { z: 1, x: 0, y: 0 }, at = v => ({ x: cam.x + v.x * cam.z, y: cam.y + v.y * cam.z, s: v.s * cam.z, w: U }), view = q => ({ x: q.x - 360 * q.s, y: q.y - (o.plain ? L.by(L.BOTTOMS, q.g.e.bottom).sole : q.g.sole) * q.s - (q.P.jump || 0) * q.s, s: q.s });
    let gl = !o.flat && o.girls.length ? engine() : null; if (!gl && o.girls.length && waking && !o.flat) return false;
    if (gl) {
      try { gl.clear(w, h); for (const q of o.girls) gl.draw(gl.model(q.g.pieces, q.P.spin > 0 && !!q.g.pieces.behind), q.P, at(view(q))); } catch (e) { if (!gl.lost()) { broken = true; rig = null; } gl = null; }
      if (rig && rig.lost()) { engine(); return false; }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); const k = h / H, c = () => ctx.setTransform(k * cam.z, 0, 0, k * cam.z, cam.x * k, cam.y * k); c();
    if (o.scene) ctx.drawImage(o.scene, ...crop(o.scene, w, h), 0, o.drop || 0, U, H);
    if (o.lines) { ctx.save(); ctx.translate(U / 2 - 360, 0); ctx.fillStyle = 'rgba(190,150,215,.32)';   // lines of light across the runway: they show that the feet do not slide
      for (let i = 0; i < 14; i++) { const y = q => HORIZON + (FLOOR - HORIZON) * FAR / (FAR + q), a = Math.min(1330, y(i * 330)), b = y(i * 330 + 16), l = q => (q - HORIZON) * 0.455; if (b < 822) continue; ctx.beginPath(); ctx.moveTo(364 - l(a), a); ctx.lineTo(364 + l(a), a); ctx.lineTo(364 + l(b), b); ctx.lineTo(364 - l(b), b); ctx.fill(); } ctx.restore(); }
    if (o.behind) { ctx.setTransform(k, 0, 0, k, 0, 0); o.behind(ctx, U); c(); }
    if (!o.alone) for (const q of o.girls) {
      const v = view(q), shade = (x, z, rx, ry, a, at) => { const p = R.project([x, q.g.sole - 7, z]); if (at != null) { p[0] = at; p[1] += 6; } ctx.save(); ctx.translate(v.x + p[0] * v.s, v.y + (p[1] + (q.P.jump || 0)) * v.s); ctx.scale(rx * v.s * p[2], ry * v.s * p[2]); const r = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(70,35,95,' + a + ')'); r.addColorStop(1, 'rgba(70,35,95,0)'); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); };
      shade(gl ? q.P.hips[0] : 360, -10, q.g.wide, 62, 0.34);
      if (gl) for (const f of ['L', 'R']) { const up = Math.max(0, 1088 - q.P['an' + f][1]); shade(q.P['an' + f][0], q.P['an' + f][2], 62 + up * 0.3, 19, 0.6 * Math.max(0.15, 1 - up / 75), mix(R.project(q.P['an' + f])[0], R.toe(q.P, f)[0], 0.8)); }
    }
    if (gl) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(glass, 0, 0, w, h); } else for (const q of o.girls) { const v = view(q); ctx.drawImage(flat(q.g, o.plain), v.x, v.y, W * v.s, H * v.s); }
    ctx.setTransform(k, 0, 0, k, 0, 0); if (o.over) o.over(ctx, U); ctx.setTransform(1, 0, 0, 1, 0, 0);
    return true;
  }
  // coloured lights of the party, behind the girls and, much weaker, over them; n = how many taps, a = strength
  const LIGHTS = [['255,90,190', '90,220,255', '255,215,90'], ['150,110,255', '255,120,150', '110,255,190'], ['90,160,255', '255,150,240', '255,240,140'], ['255,130,90', '190,110,255', '90,255,240']];
  function lights(ctx, U, s, n, k) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    LIGHTS[n % LIGHTS.length].forEach((c, i) => { const x = U * (0.2 + 0.3 * i), a = Math.sin(s * (0.9 + i * 0.23) + i * 2) * 0.42, tip = x + Math.tan(a) * 1150, r = ctx.createLinearGradient(x, 0, tip, 1150), p = k * (0.23 + 0.07 * Math.cos(TAU * s / BEAT / 2 + i * 2));
      r.addColorStop(0, `rgba(${c},${p * 1.5})`); r.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(x - 14, 0); ctx.lineTo(x + 14, 0); ctx.lineTo(tip + 150, 1200); ctx.lineTo(tip - 150, 1200); ctx.fill(); });
    ctx.restore();
  }
  // light of the shuffle: the trail each shoe leaves (behind her) and the shoe itself (over her). g = who dances, back(t) = her pose t seconds ago, k = how strong
  const NEON = ['0,200,255', '110,255,60', '255,40,190'];
  const shoe = (g, sole, P, k) => { const p = R.project([P['an' + k][0], P['an' + k][1] + 38, P['an' + k][2] + 14]); return [g.x + (p[0] - 360 + ((P.shift || 0) - (g.P.shift || 0)) * (g.share == null ? 1 : g.share)) * g.s, g.y + (p[1] - sole - (P.jump || 0)) * g.s]; };
  function halo(ctx, [x, y], w, h, colour, a) { ctx.save(); ctx.translate(x, y); ctx.scale(w, h); const l = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); l.addColorStop(0, `rgba(${colour},${a})`); l.addColorStop(0.5, `rgba(${colour},${0.45 * a})`); l.addColorStop(1, `rgba(${colour},0)`); ctx.fillStyle = l; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
  function neon(ctx, g, sole, colour, k, back) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = ctx.lineJoin = 'round'; const past = back ? Array.from({ length: 9 }, (_, i) => back(i * 0.035)) : [g.P];
    for (const f of ['L', 'R']) { const way = past.map(P => shoe(g, sole, P, f)), z = g.s;
      for (let i = 2; i < way.length; i += 2) { ctx.strokeStyle = `rgba(${colour},${0.2 * k})`; ctx.lineWidth = z * (58 - 5 * i); ctx.beginPath(); ctx.moveTo(...way[0]); for (let n = 1; n <= i; n++) ctx.lineTo(...way[n]); ctx.stroke(); }
      if (back) halo(ctx, way[0], z * 150, z * 66, colour, k); else { halo(ctx, way[0], z * 92, z * 58, colour, 0.75 * k); halo(ctx, [way[0][0], way[0][1] + 8 * z], z * 46, z * 16, '255,255,255', 0.85 * k); } }
    ctx.restore();
  }
  // whose turn it is: the light goes from one to the other every 4 beats, then it is on everybody
  const turnOf = (i, s) => { const n = s / BEAT / 4, w = q => { q = ((q % 4) + 4) % 4; return q === 3 || q === [1, 2, 0][i % 3] ? 1 : 0.12; }; return mix(w(Math.floor(n)), w(Math.floor(n) + 1), ease((n % 1 - 0.88) / 0.12)); };
  // the long steps of the shuffles do not fit in a narrow screen: there everybody is drawn a little smaller while they last
  const room = U => Math.min(1, U / 2 / 402);
  // a glow with little stars while she changes clothes: q from 0 to 1
  function glow(ctx, x, y, r, q) {
    const a = Math.sin(Math.PI * q); ctx.save(); const l = ctx.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(255,250,255,${0.96 * a})`); l.addColorStop(0.6, `rgba(255,225,250,${0.6 * a})`); l.addColorStop(1, 'rgba(255,225,250,0)'); ctx.fillStyle = l; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.fillStyle = `rgba(255,214,90,${a})`; for (let i = 0; i < 12; i++) { const t = i * 2.4, d = r * (0.25 + 0.6 * q) * (0.7 + 0.3 * Math.sin(i * 5)), px = x + Math.cos(t) * d * 0.7, py = y + Math.sin(t) * d, z = 7 + 9 * a; ctx.beginPath(); for (let k = 0; k < 8; k++) { const m = k % 2 ? z * 0.32 : z, u = k * Math.PI / 4; ctx.lineTo(px + Math.cos(u) * m, py + Math.sin(u) * m); } ctx.fill(); }
    ctx.restore();
  }

  // ---------- a stage ----------
  function start(canvas, o) {
    const was = api.of(canvas); if (was) was.stop();
    const ctx = canvas.getContext('2d'), mode = o.mode || 'idle', calm = !!o.calm;
    let alive = true, now = null, scene = null, friends = [], wanted = null, change = null, last = 0, s = 0, turn = 0, taps = 0, arrived = false, waveAt = -9, turnAt = null, missed = false, next = 0, near = 0, goal = 0, small = 1, slow = 0, seen = 0, retry = 0, hold = null, shotAt = -99, which = 4, danced = 0, lonely = false, pocket = null;   // pocket: the drawings of the phone of this selfie when her look has none (RN-32)
    let spare = null;
    // the audience of the runway (section 27): it comes when its paintings come, the runway never waits for it. far(t): how large she is at a moment of the walk, 1 in front
    let crowd = null; if (mode === 'show' && Crowd) Crowd.load(picture).then(l => { if (alive) { crowd = l; frame(); } }); const far = t => FAR / (FAR + (LAPS - phase(t)) * STRIDE * now.body.legs);
    const song = () => (mode === 'dance' && o.song && o.song()) || 0;   // beats per minute of what is playing, 0 = nothing
    // the next move is chosen once, when the change begins, so a new song never makes her jump. What turns to the side waits for the pictures of the three backs
    const moves = []; let from = null; const sided = () => !!now && [now, ...friends].every(g => g.warm) && warm(0) && (!song() || song() >= FAST || 'slow'), plan = planOf(n => { if (moves[n] == null) { const go = sided(); if (go && from == null) from = n; moves[n] = order(go)(go ? n - from : n); } return moves[n]; });
    const me = { canvas, look: null, crew: () => friends.map(g => g.e), ready: false, wear, wave: () => { waves = waves.filter(w => s - w < 4).concat(s); waveAt = s; }, touch, spin: () => spinAt(since(s) == null ? -1 : since(s)), tap, zoom: on => { goal = on ? 1 : 0; if (calm) { near = goal; frame(); } }, restart, paint, stop, frame, time: () => s, turn: () => turn, changing: () => !!change, calm, selfie, posing: () => posingNow(), people: (at, tt) => girls(H * canvas.width / canvas.height, at, tt == null ? turn : tt).map(g => (g.P.blink = blinks(at, g), g)), close };
    let waves = [];   // a wave that comes in the middle of another one goes on from it: nothing starts again from zero, and what the hand was doing a moment ago is not forgotten (CA-49)
    const waving = t => waves.reduce((v, w) => Math.max(v, pulse(t - w, 0, 1.9)), pulse(t - waveAt, 0, 1.9));
    // seconds since she started to turn: after a touch, or on the runway. No back yet: she stays facing you and turns when it arrives
    const ready = () => !calm && !broken && !!now && !!now.warm;
    const since = t => turnAt != null && t >= turnAt - 1 ? t - turnAt : mode === 'show' && !missed && ready() ? t - ARRIVE - SPIN_AT : null;
    const busy = () => { const t = since(s); return t != null && t > -0.7 && t < TURN + 0.6; };   // until the arms and feet are back
    // somebody touched her: she waves, the next time she turns. Close to the face she only waves
    function touch() { if (busy() || calm) return; if (next++ % 2 && !goal && !change && !wanted && ready() && !(mode === 'show' && s < ARRIVE + SPIN_AT + TURN)) turnAt = s + 0.6; else me.wave(); }
    // one eye closes just before the light and opens after it: the eye farther from the phone, the one that shows more
    const winkAt = t => ease(clamp(Math.min((t - shotAt - FLASH + 0.75) / 0.25, (shotAt + FLASH + 1.15 - t) / 0.25), 0, 1)), kisses = (a, v) => a < 0 && SELFIES[which].kiss && !now.body.boy ? v : 0, winks = (a, v) => SELFIES[which].wink === a || a < 0 && SELFIES[which].kiss && now.body.boy ? v : 0;
    // where the phone is, in the scene; and somebody looks at it: the head leans a little and the eyes go there. The head never turns: the face is one painting, and it would come out crooked
    function phoneSpot(t, U) { const P = selfieAt(t, -1, now.body, now.arms, which), q = spot(U, -1), p = R.phoneAt(P); return [q.x + (p[0] - 360) * q.s, q.y + (p[1] - now.sole) * q.s, P['wr' + P.phoneIn][2] * q.s]; }
    function gaze(P, g, q, to) {
      const n = R.project(P.neck), x = (to[0] - q.x) / q.s - n[0] + 360, y = (to[1] - q.y) / q.s + g.sole - g.chin + 60 * g.body.head, d = Math.hypot(x, y, Math.max(110, to[2] / q.s - 60));
      P.angle.head = 0; P.headRoll += x / d * 0.09; P.look = [clamp(x / d * 11, -7, 7), clamp(y / d * 7, -3, 3)]; return P;
    }
    // v: how much of the way to the selfie; the three glide to their places and one pose becomes the other
    // her in the scene of the pocket: dance, pocket, selfie, pocket, dance. With the phone in her hand she is drawn as who carries one
    function fetching(g, t, U) {
      const q = pocketAt(t - shotAt), e = ease(posing(t - shotAt)), to = spot(U, -1), k = SELFIES[which].k, who = q.has ? { ...now, body: { ...now.body, phone: true }, pieces: { ...now.pieces, ...pocket } } : now, arm = pocketPose(t, who.body, now.arms, k, q.deep, q.has);
      const S = q.up && gaze(selfieAt(t, -1, who.body, now.arms, which), now, to, phoneSpot(t, U)), P = S ? R.blend(arm, S, q.up) : q.calm < 1 ? R.blend(g.P, arm, q.calm) : arm, off = 1 - q.calm;
      P.body = who.body; P.posing = true; P.phoneIn = k; P.tuck = arm.tuck; P.smile = e; P.look = arm.look.map((c, i) => S ? mix(c, S.look[i], q.up) : c * q.calm); P.wink = winks(-1, winkAt(t)); P.kiss = kisses(-1, winkAt(t)); P.jump = (g.P.jump || 0) * off; P.neon = (g.P.neon || 0) * off; P.shift = g.P.shift;
      return { g: who, P, share: g.share, x: mix(mix(g.x, U / 2, q.calm), to.x, e), y: mix(g.y, to.y, e), s: mix(g.s, to.s, q.calm) };
    }
    function together3(g, i, t, U, v) {
      const a = i === 2 ? -1 : i, q = spot(U, a), S = gaze(selfieAt(t, a, g.g.body, g.g.arms, which), g.g, q, phoneSpot(t, U)), e = ease(v), pass = a < 0 && SELFIES[which].k === 'R', mid = pass && v < 1 && passing(t, g.g.body, g.g.arms), P = v === 1 ? S : !pass ? R.blend(g.P, S, e) : v < 0.5 ? R.blend(g.P, mid, ease(2 * v)) : R.blend(mid, S, ease(2 * v - 1));
      P.posing = true; P.smile = e; P.look = S.look.map(c => c * e); P.wink = winks(a, winkAt(t)); P.kiss = kisses(a, winkAt(t)); if (pass) P.phoneIn = v < 0.5 ? 'L' : 'R'; P.jump = (g.P.jump || 0) * (1 - e); P.neon = (g.P.neon || 0) * (1 - e); P.shift = g.P.shift; return { g: g.g, P, share: g.share, x: mix(g.x, q.x, e), y: mix(g.y, q.y, e), s: mix(g.s, q.s, e) };
    }
    // the photo of the selfie is what the phone sees (RN-13): the three faces close, looking at the lens, she in front, the bodies from above, and her arm growing towards the corner on the side of the phone
    function close(w, h) {
      const U = H * w / h, k = SELFIES[which].k, sd = k === 'L' ? -1 : 1, gap = i => Math.max(212, 1.15 * 66 * (1.12 * now.body.head + 1.08 * friends[i].body.head) + 70), wide = 640 + 2 * (Math.max(gap(0), gap(1)) - 212) + (SELFIES[which].hi === 'vee' ? 30 : 0), all = friends.map((g, i) => ({ g, a: i })).concat({ g: now, a: -1 }).map(({ g, a }) => {
        const her = a < 0, body = { ...g.body, phone: false }, P = selfieAt(0.4, a, body, g.arms, which, true); P.neon = P.blink = 0; P.posing = true; P.smile = 1; P.look = [0, 0]; P.wink = winks(a, 1); P.kiss = kisses(a, 1);
        R.fromAbove(P, 0.6, 630 / (P.hips[1] - P.neck[1])); P.spin = P.angle.head = 0;
        for (const [j, q] of [['L', -1], ['R', 1]]) if (P['hand' + j].kind && !(her && j === k)) { const w = P['wr' + j]; P['el' + j] = [w[0] + q * 16 * body.arms, w[1] + 138 * body.arms, w[2] - 40]; }   // a hand that makes a sign: its elbow stays low, out of the picture
        if (her) { P['hand' + k] = R.hand(''); const sh = P['sh' + k], far = (x, y, z) => { const v = 2300 / (2300 - z); return [360 + (x - 360) / v, 620 + (y - 620) / v, z]; }, goes = u => far(sh[0] + sd * 330 * u, sh[1] + 165 * u, sh[2] + 1250 * u); P['el' + k] = goes(0.5); P['wr' + k] = goes(1); P['tip' + k] = goes(1.3); }   // near the lens an arm looks long and thick
        return { g: her ? { ...g, body, pieces: { ...g.pieces, phoneF: null, phoneB: null, phoneH: null, phoneR: null } } : g, P, x: 500 + (her ? 0 : a ? gap(1) : -gap(0)), y: her ? 1224 : 1204, s: her ? 1.12 : 1.08 }; });
      const top = Math.min(...all.map(q => q.y - (q.g.sole - q.g.high) * q.s)), z = U / wide; return { all, cam: { z, x: (Math.max(gap(0), gap(1)) - 392) * z, y: (28 - top) * z }, top };
    }
    function closeUp(c, w, h) { const { all, cam, top } = close(w, h); return compose(c, w, h, { scene, drop: top - 250, girls: all, cam, behind: (x, u) => lights(x, u, 1.3, 0, 1) }); }
    function spot(U, a) {   // where each one stands
      const s = Math.min(0.84, U / 880), wide = now.body.chest * (now.body.boy ? 1.06 : 1), S = SELFIES[which], sd = S.k === 'L' ? -1 : 1, near = a === (sd < 0 ? 0 : 1), to = beside(now.body, S.up);
      const x = to.end ? sd * (a < 0 ? 128 : near ? -72 : -264) : a < 0 ? 12 : near ? 12 + sd * to.friend : a ? 232 : -266 * wide; return { x: U / 2 + x * s, y: a < 0 ? 1215 : near ? 1180 : 1200, s: a < 0 ? s : s * 0.96 };   // the friend of the phone a little behind: her arm goes under the chin
    }
    function counting(x, U, u) {
      if (u < 0 || u > SELFIE) return; const n = Math.floor((u - COME) / COUNT), f = (u - COME) / COUNT - n;
      if (n >= 0 && n < 3) { const z = 190 * (1 + 0.5 * (1 - Math.min(1, f * 4)) ** 2); x.save(); x.globalAlpha = Math.min(1, f * 6, (1 - f) * 4); x.font = '600 ' + z + "px Fredoka, 'Baloo 2', system-ui, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.lineJoin = 'round'; x.strokeStyle = '#d6387f'; x.fillStyle = '#fff'; x.strokeText(3 - n, U / 2, 190); x.fillText(3 - n, U / 2, 190); x.restore(); }
      const l = u - FLASH; if (l > 0 && l < 0.6) { x.save(); x.globalAlpha = 0.85 * (1 - l / 0.6); x.fillStyle = '#fff'; x.fillRect(0, 0, U, H); x.restore(); }
    }
    function girls(U, t, tt, front, film, posed) {
      const mid = U / 2, turned = front ? null : film ? (ready() ? t - ARRIVE - SPIN_AT : null) : since(t);   // film: the GIF always has the turn of the runway, whatever was touched
      // without movement or without WebGL the runway carries no phone either: neither in the pose nor in the still painting (RN-26, CA-72)
      if (calm || broken) { const P = g => stands(g), her = mode === 'show' ? bare(now) : now, front = { g: her, P: P(her), x: mid, y: mode === 'show' ? FLOOR : 1218, s: mode === 'idle' ? fit(now, 0.98) : SIZE }; return mode === 'dance' ? crew(U, P).concat(front) : [front]; }
      if (mode === 'show') { const k = far(t); return [{ g: now, P: posed && t > ARRIVE ? photo(plain(now.body), now.arms) : poseAt(t, now.arms, d => waving(t - d), now.body, turned == null ? -9 : turned), x: mid, y: HORIZON + (FLOOR - HORIZON) * k, s: k * SIZE }]; }
      if (mode === 'dance') { const v = posing(t - shotAt), goes = pocket && t >= shotAt - LEAD && t < shotAt + SELFIE + TAIL, soon = v > 0 || goes || now.body.phone && t > shotAt && t - shotAt < SELFIE + 1, P = danceAt(t, tt, 0, now.body, plan, soon), k = mix(1, room(U), P.neon), way = FRIEND * k * Math.max(1, ...friends.map(g => g.body.legs)), far = Math.min(APART, U * 0.345), apart = mix(far, Math.min(far, Math.max(CLOSE, U / 2 - EDGE - MOST * way)), P.neon), share = clamp((U / 2 - apart - EDGE) / way, 0, 1), all = crew(U, g => danceAt(t, tt, 0, g.body, plan, v > 0), apart).concat({ g: now, P, x: mid, y: 1215, s: 0.84 }).map((g, i) => { const walk = (g.P.shift || 0) * g.s * k * (i < 2 ? share : 1); return { ...g, s: g.s * k, x: g.x + walk, walk, share: i < 2 ? share : 1 }; }); if (!soon) return all; if (goes) { const at = d => fetching({ ...all[2], P: danceAt(t - d, Math.max(0, tt - d / HOLD), 0, now.body, plan, true) }, t - d, U), three = all.map((g, i) => i === 2 ? fetching(g, t, U) : v ? together3(g, i, t, U, v) : g); R.facing(three[2].P, d => at(d).P, t); return three; } const three = v ? all.map((g, i) => together3(g, i, t, U, v)) : all;
        // the phone in her hand looks at the moments before. The dance waits during a selfie, so those moments have the dance as it was then (also in the second after the selfie, or the phone gives a little jump)
        const waited = d => Math.max(0, Math.min(t, shotAt + SELFIE) - Math.max(t - d, shotAt)); R.facing(three[2].P, d => { const u = posing(t - d - shotAt), Q = dance(t - d, Math.max(0, tt - (d - waited(d)) / HOLD), 0, now.body, plan, true); return u ? together3({ ...all[2], P: Q }, 2, t - d, U, u).P : Q; }, t); return three; }
      return [{ g: now, P: idleAt(t, now.arms, d => waving(t - d), now.body, turned), x: mid, y: 1218, s: fit(now, 0.98) }];
    }
    // where the stage is narrow, the friends come a little closer while a move walks, and walk as far as their room goes (at least MOST of the way): nobody comes nearer than EDGE to the border of the stage (section 26)
    const APART = 300, CLOSE = 150, EDGE = 70, MOST = 0.65, FRIEND = ROOM * 0.68, crew = (U, P, apart) => friends.map((g, i) => ({ g, P: P(g, i), x: U / 2 + (i ? 1 : -1) * (apart == null ? Math.min(APART, U * 0.345) : apart), y: 1110, s: 0.68 }));
    // nobody blinks for the photo (an eye that was closing opens at once)
    const blinks = (t, g) => calm ? 0 : blink(t + (g.g.e === now.e ? 0 : g.x)) * clamp(Math.max(1 - (t - shotAt) / 0.1, (t - shotAt - SELFIE + 0.1) / 0.1), 0, 1);
    // draws the stage in any canvas: the screen, a photo, a frame of the GIF
    function paint(c, w, h, q) {
      q = q || {}; if (!now) return false; if (q.close) return closeUp(c, w, h); const t = q.at == null ? s : q.at, tt = q.turn != null ? q.turn : q.at == null ? turn : turn + (q.at - s) / HOLD, U = H * w / h, list = q.empty ? [] : girls(U, t, tt, q.front, q.film, q.posed);
      for (const g of list) g.P.blink = blinks(t, g);
      const n = ease(near), size1 = fit(now, 0.98), head = list.length ? [U / 2 + (list[0].P.neck[0] - 360) * 0.5, 1218 - (now.sole - now.chin) * size1] : [U / 2, 250];
      // close to her: the head in the middle. With the phone up, she goes a little to the side, and a little away if it still does not fit
      const arm = now.body.phone ? (360 - reach(now.body)) * size1 : 0, z = mix(1, Math.min(2.15, U / 400, 590 / ((now.chin - now.high) * size1), arm ? (U - 14) / (arm + 118 * now.body.head * size1) : 9), n), aside = Math.max(0, arm * z + 7 - U / 2);
      return compose(c, w, h, { scene, girls: list, lines: mode === 'show', cam: { z, x: clamp(mix(0, U / 2 + aside - head[0] * z, n), U - U * z, 0), y: clamp(mix(0, 610 - head[1] * z, n), H - H * z, 0) },
        behind: mode === 'dance' ? (x, u) => { const dark = list[0] && list[0].P.neon; if (dark) { x.fillStyle = `rgba(22,6,58,${0.62 * dark})`; x.fillRect(0, 0, u, H); } lights(x, u, calm ? 0 : t, taps, 1 - 0.5 * (dark || 0)); list.forEach((g, i) => { if (g.P.neon) neon(x, g, g.g.sole, NEON[i % 3], g.P.neon * turnOf(i, t), d => dance(t - d, Math.max(0, tt - d / HOLD), 0, g.g.body, plan)); }); } : crowd ? (x, u) => Crowd.draw(x, u, calm ? 0 : t, { y: q => calm || broken ? FLOOR : HORIZON + (FLOOR - HORIZON) * far(q), still: q => q > ARRIVE - 0.3 }, crowd, calm || broken) : null, over: (x, u) => { if (mode === 'dance') { lights(x, u, calm ? 0 : t, taps, 0.12); list.forEach((g, i) => { if (g.P.neon) neon(x, g, g.g.sole, NEON[i % 3], g.P.neon * turnOf(i, t)); }); counting(x, u, t - shotAt); } if (change && !q.clean) glow(x, u / 2, near > 0.5 ? 640 : 700, near > 0.5 ? 620 : 560, change.q); } });
    }
    function frame() { warm(); if (alive && now) paint(ctx, canvas.width, canvas.height); }
    const watch = root.ResizeObserver ? new ResizeObserver(() => size()) : null;   // the row of colours comes and goes and changes the box: without this she looks squashed
    function size() {
      const box = canvas.getBoundingClientRect(); if (!box.width || !box.height) return; const k = Math.min(2, root.devicePixelRatio || 1) * small, w = Math.round(clamp(box.width * k, 200, 900 * small)), h = Math.round(w * box.height / box.width);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; frame(); }
    }
    // changes clothes, hair, colours or scene. The last choice wins; resolves to 'ok', 'old' (another choice came later) or 'failed'
    function wear(e) {
      const w = wanted = { e: L.clean(e) }; clearTimeout(retry);
      return Promise.all([girl(w.e), picture('fundos/' + (mode === 'show' ? Crowd ? 'passarela-vazia' : 'passarela' : mode === 'dance' ? 'palco' : w.e.scene))].concat(!me.ready && o.friends ? o.friends.map(girl) : [])).then(l => new Promise(done => {
        if (!alive || wanted !== w) return done('old');
        const put = () => { if (!alive || wanted !== w) return done('old'); now = l[0]; scene = l[1]; if (!calm && mode !== 'dance') backs(now); if (l.length > 2) friends = l.slice(2); me.look = w.e; wanted = null; const first = !me.ready; me.ready = true; size(); frame(); if (first) { if (o.onReady) o.onReady(); if (calm && mode === 'show') arrive(); } done('ok'); };
        const go = () => { if (!alive || wanted !== w) return done('old'); if (change) { const f = change.put; change.put = null; if (f) f(); } if (!me.ready || calm || broken || instant(me.look, w.e)) put(); else change = { q: 0, put }; };
        if (hold) { const f = hold.go; hold = null; f(); }
        if (me.ready && !broken && l[0] !== now && busy()) { backs(l[0]); hold = { g: l[0], go }; } else go();   // she is turning: the new clothes wait for their back, or for the end of the turn
      }), () => {
        if (!alive || wanted !== w) return 'old';
        if (me.ready) wanted = null; else retry = setTimeout(() => wear(e), 2500);   // nothing on the stage yet: keeps trying by itself
        if (o.onTrouble) o.onTrouble(); return 'failed';
      });
    }
    const instant = (a, b) => { const n = { ...a, scene: b.scene }; for (const k in L.GEAR) n[k + 'Size'] = b[k + 'Size']; return L.same(n, b); };   // another scene or size: no glow
    function arrive() { if (arrived) return; arrived = true; if (o.onArrive) setTimeout(() => alive && o.onArrive(), 0); }
    function tap() { if (posingNow()) return; taps++; if (mode === 'dance') turn = tapTo(turn, plan); else me.wave(); if (calm) frame(); }
    // takes the selfie. again: without waiting for the end of the last one. Without movement the photo is ready at once
    function selfie(again, alone, n) {
      if (mode !== 'dance' || !me.ready || alone && !now.body.phone || !again && posingNow() && !(lonely && !alone)) return false; if (!again && posingNow()) { lonely = false; return true; }   // she was already taking one alone: now it is the child's
      danced = 0; which = n == null ? (which + 1) % SELFIES.length : n; if (calm || broken) { if (o.onFlash) o.onFlash(!!alone); return true; }
      pocket = now.body.phone ? null : spare; shotAt = s + (pocket ? LEAD : 0); lonely = !!alone; return true;
    }
    const posingNow = () => s - shotAt < SELFIE + (pocket ? TAIL : 0), still3 = () => s >= shotAt && s - shotAt < SELFIE;   // still3: the three stand still and the dance waits. While she goes to the pocket the friends dance
    // the numbers and the light, when the clock goes by them; and now and then she takes one alone
    function shooting(was, dt) {
      const a = was - shotAt, b = s - shotAt; for (let n = 0; n < 3; n++) if (a < COME + n * COUNT && b >= COME + n * COUNT && a >= 0 && o.onCount) o.onCount(3 - n); if (a >= 0 && a < FLASH && b >= FLASH && o.onFlash) o.onFlash(lonely);
      if (!now.body.phone || posingNow() || o.free && !o.free()) return; danced += dt; if (danced > api.every && !change && !wanted) selfie(false, true);
    }
    function restart() { s = 0; arrived = false; waveAt = -9; waves = []; turnAt = null; missed = false; next = 0; if (calm) { frame(); arrive(); } }
    // sends the back to the video memory, one piece per frame, so nothing stops. True = all there. It does not fit: she just never turns
    function heat(g) { if (!g.warm && !g.cold && !calm && !broken && g.pieces.behind && rig && !rig.lost()) { try { g.warm = rig.warm(g.pieces); } catch (e) { g.cold = true; } } return !!g.warm; }
    function run(at) {
      if (!alive) return; root.requestAnimationFrame(run); if (!me.ready || me.held || document.hidden) { last = 0; return; }   // held: stands still while a GIF is being made
     
      const gap = last ? at - last : 0, dt = Math.min(0.05, gap / 1000), beat = dt * clamp((song() || 60 / BEAT) * BEAT / 60, 0.85, 1.25); last = at; s += beat; if (mode === 'dance') shooting(s - beat, dt); if (!still3()) turn += beat / HOLD; near += clamp(goal - near, -dt / 0.6, dt / 0.6);
      if (change) { change.q += dt / 0.55; if (change.q >= 0.5 && change.put) { const f = change.put; change.put = null; f(); } if (change.q >= 1) change = null; }
      if (hold && (!busy() || heat(hold.g))) { const f = hold.go; hold = null; f(); }
      if (mode === 'dance' && !now.body.phone && !spare && !change) { spare = phone(Phone.POCKET); if (rig && !rig.lost()) try { rig.model({ ...now.pieces, ...spare }); } catch (e) { /* made when it is drawn */ } }   // the phone of the pocket is painted before anybody asks for it
      const need = mode !== 'dance' ? [now] : [now, ...friends];   // who needs the picture of the back
      if (!change) { const g = need.find(g => !g.warm && !g.cold && g.pieces.behind); if (g) heat(g); } if (!calm && !broken) for (const g of need) { if (!g.waiting && Date.now() > (g.again || 0)) backs(g); }
      if (mode === 'dance' && !posingNow() && from == null && sided()) turn = skip(turn);   // the first one that turns to the side does not wait for the end of the move
      if (mode === 'show' && turnAt == null) { if (!missed && s > ARRIVE + SPIN_AT - 0.6 && !ready()) missed = true; if (missed && ready()) { turnAt = s + 0.6; } }
      // a slow device draws a smaller picture instead of a jumpy one
      if (gap && gap < 400) { slow += gap; if (++seen === 45) { if (slow / seen > 40 && small > 0.5) { small *= 0.75; size(); } slow = seen = 0; } }
      if (broken) { if (!me.flat) { me.flat = true; frame(); } else if (change || mode === 'dance' || near !== goal) frame(); } else frame();
      if (mode === 'show' && (s >= ARRIVE || broken)) arrive();
    }
    function stop() { alive = false; if (crowd) { crowd = null; Crowd.free(); } clearTimeout(retry); root.removeEventListener('resize', size); if (watch) watch.disconnect(); api.stages = api.stages.filter(x => x !== me); if (change && change.put) change.put(); }
    api.stages.push(me); root.addEventListener('resize', size); if (watch) watch.observe(canvas); size(); wear(o.look); if (!calm) root.requestAnimationFrame(run);
    return me;
  }

  // standing in a picture: the girl with a hand on the hip and the other foot open; the boy with his two hands on the waist, feet apart
  const stance = g => { const boy = !!g.body.boy; return feet(boy ? BOY_FEET : FEET, 3.3, boy, g.body.legs); };
  const stands = g => R.pose(0, 0, 0, { arms: g.arms, body: g.body, ...stance(g) });
  const photo = (body, arms) => R.pose(0, 0, 0.4, { body, arms, hip: body.boy && body.phone ? 0 : 1, hipL: body.boy ? 1 : 0, ...stance({ body }) });
  // a picture of one look, for the cards, the photo and the other games. o: alone (no scene), flat (just the painting), plain (the
  // painting in its own place and size), pose: 'stand' | 'walk', spin (half turns; the feet stay in their place, as in the turn)
  function still(e, w, h, o) {
    o = o || {}; e = L.clean(e);
    return Promise.all([girl(e).then(g => o.spin ? backs(g).then(() => g) : g), o.alone ? null : picture('fundos/' + e.scene)]).then(([g, scene]) => {
      const c = sheet(w, h), P = o.pose === 'walk' ? R.pose(0.13, 1, 0, { arms: g.arms, body: g.body }) : o.pose === 'stand' || o.spin != null ? R.pose(0, 0, 0.4, { arms: g.arms, body: g.body, hip: o.pose === 'stand' ? 0 : 1, side: 5, dip: 2, spin: o.spin || 0 }) : photo(g.body, g.arms), s = o.plain ? 1 : fit(g, 0.98), one = [{ g, P, x: H * w / h / 2, y: o.plain ? L.by(L.BOTTOMS, e.bottom).sole : 1218, s }];
      const draw = left => compose(c.getContext('2d'), w, h, { scene, girls: one, flat: o.flat, plain: o.plain, alone: o.alone }) || !left ? c : new Promise(r => setTimeout(r, 400)).then(() => draw(left - 1));
      return draw(8);
    });
  }

  const api = { every: 40, SELFIE, FLASH, LEAD, TAIL, POSES: SELFIES.length, KISS, order, BEAT, FAST, ARRIVE, END, TURN, SPIN_AT, show: (c, g, P) => compose(c, 720, H, { girls: [{ g: g.g, P, x: 360, y: g.g.sole, s: 1 }], alone: true }), spinAt, HOLD, MOVES, CROP, warm, poseAt, idleAt, danceAt, photo, room, skip, planOf, tapTo, blink, start, still, girl, backs, picture, stages: [], of: c => api.stages.find(s => s.canvas === c), gl: () => glass, moving: () => !!rig && !rig.lost() && api.stages.some(s => s.ready && !s.calm) };
  root.PaintedStage = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
