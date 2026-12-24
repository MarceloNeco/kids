/* Painted rig: one flat painting + one 3D skeleton. Every bone is posed in 3D (x right, y down, z to the viewer),
   projected by one camera, and the painting is bent over it. Any clothes painted on the same base pose move for free.
   create(canvas) -> { model(L), clear(w, h), draw(model, P, view), lost(), stale(model) }: one engine, many girls. */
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
  const KID = { head: 1, trunk: 1, legs: 1, arms: 1, foot: 1, chest: 1, hip: 1, limb: 1, waist: 0, drop: 0, size: 1 };
  const AGE = { little: { head: 1, trunk: 0.7, legs: 0.62, arms: 0.68, foot: 0.8, chest: 0.84, hip: 0.86, limb: 0.84, waist: 0.1, drop: 12, size: 1.1 }, kid: {},
    teen: { head: 0.93, trunk: 1.04, legs: 1.1, arms: 1.08 }, grown: { head: 0.9, trunk: 1.08, legs: 1.18, arms: 1.13, foot: 1.03, chest: 1.03, hip: 1.03, limb: 1.02 } };
  const BOY = { little: [1.03, 1, 0.06], kid: [1.06, 0.98, 0.16], teen: [1.1, 0.96, 0.18], grown: [1.14, 0.95, 0.2] };   // wider shoulders, straight waist
  const BODY = {};
  function body(who, age) {
    const k = who + age; if (BODY[k]) return BODY[k]; const b = { ...KID, ...AGE[age] };
    if (who === 'boy') { const [c, h, w] = BOY[age]; b.chest *= c; b.hip *= h; b.waist += w; b.limb *= 1.05; } return BODY[k] = b;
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
  const STANCE = 0.6, STEP = 140;
  const lift = curve([[0, 9], [0.07, 0], [0.36, 0], [0.5, 20], [0.6, 50], [0.7, 74], [0.8, 54], [0.92, 20]]);
  const pitch = curve([[0, -0.45], [0.09, 0], [0.38, 0], [0.5, 0.45], [0.6, 0.95], [0.7, 0.9], [0.84, 0.15], [0.94, -0.42]]);
  function footZ(p) { p -= Math.floor(p); if (p < STANCE) return STEP * (1 - 2 * p / STANCE);
    const u = (p - STANCE) / (1 - STANCE), v = -2 * STEP / STANCE * (1 - STANCE), u2 = u * u, u3 = u2 * u;   // leaves and lands at the speed of the floor
    return (2 * u3 - 3 * u2 + 1) * -STEP + (u3 - 2 * u2 + u) * v + (-2 * u3 + 3 * u2) * STEP + (u3 - u2) * v; }

  function solve(hip, ank, side, k0) {   // knee of a two-bone leg, always bending to the front
    const THIGH = REST[0] * k0, SHIN = REST[1] * k0, dx = ank[0] - hip[0], dy = ank[1] - hip[1], dz = ank[2] - hip[2], full = THIGH + SHIN - 0.5; let d = Math.hypot(dx, dy, dz);
    const c = Math.min(d, full), a = (THIGH * THIGH - SHIN * SHIN + c * c) / (2 * c), h = Math.sqrt(Math.max(0, THIGH * THIGH - a * a));
    const u = [dx / d, dy / d, dz / d]; let f = [side * 0.10, 0, 1]; const k = f[0] * u[0] + f[2] * u[2]; f = f.map((v, i) => v - k * u[i]); const n = Math.hypot(...f);
    return [0, 1, 2].map(i => hip[i] + u[i] * a * (d / c) + f[i] / n * h);
  }
  // t = walking phase (0..1 = two steps); w = how much it is walking (0 standing, 1 walking); s = seconds, for breathing
  // o: arms (extra opening, degrees), hip and wave (gestures, 0 to 1); for standing and dancing: side, dip (hips, pixels), roll, yaw,
  // twist, head (degrees), lean (shoulders, pixels), upL and upR (feet off the floor, pixels), drag (skirt and hair), armL and armR
  // (three pairs of angles each), free (how much the arms obey them, 0 to 1) and body (proportions, KID when it is missing)
  function pose(t, w, s, o) {
    o = o || {}; const n0 = k => o[k] || 0;
    const B = o.body || KID, P = { body: B }, TAU = Math.PI * 2, stand = 1 - w, breath = Math.sin(s * 1.5);
    const sway = Math.cos(TAU * (t - 0.3));          // +1 = weight on the left-of-picture leg
    const reach = Math.cos(TAU * t);                 // +1 = left-of-picture foot in front
    const hx = CX - sway * 20 * w - 13 * stand + n0('side'), hy = 1088 + (-448 + (6 * Math.cos(2 * TAU * (t - 0.04)) + 7) * w + 3 * stand + n0('dip')) * B.legs;
    const roll = (sway * 4.8 * w + 3.2 * stand + n0('roll')) * D2R, yaw = (reach * 8 * w + n0('yaw')) * D2R;
    P.hips = [hx, hy - 12, 0];
    for (const [k, sd] of [['L', -1], ['R', 1]]) {
      const p = k === 'L' ? t : t + 0.5, q = p - Math.floor(p), u = q < STANCE ? 0 : (q - STANCE) / (1 - STANCE);
      const hw = 56 * B.hip; P['hip' + k] = [hx + sd * hw * Math.cos(yaw), hy + sd * hw * Math.sin(roll), -sd * hw * Math.sin(yaw)];
      const walk = [CX + sd * (24 + 30 * Math.sin(Math.PI * u) ** 2) * B.hip, 1088 - lift(p) * B.legs, footZ(p) * B.legs];
      const still = k === 'L' ? [CX - 40 * B.hip, 1088, 0] : [CX + 62 * B.hip, 1086, 26];
      const an = [0, 1, 2].map(i => mix(still[i], walk[i], w));
      const up = n0('up' + k) * B.legs; an[1] -= up; an[2] += up * 0.5;
      P['an' + k] = an; P['kn' + k] = solve(P['hip' + k], an, sd, B.legs); P['pitch' + k] = pitch(p) * w + n0('up' + k) * 0.011; P['turn' + k] = sd * (0.05 * w + (k === 'R' ? 0.2 : 0.06) * stand);
    }
    P.flap = (1 - Math.cos(s * 3.1)) / 2;   // wings: 0 = open
    P.drag = -Math.cos(TAU * (t - 0.42)) * w + Math.sin(s * 1.1) * 0.08 + n0('drag'); P.flare = Math.cos(2 * TAU * (t - 0.12)) * w;
    const lean = (sway * 13 * w + 7 * stand) + n0('lean'), sroll = (-sway * 2.8 * w - 2.4 * stand - n0('roll') * 0.6) * D2R, syaw = (-reach * 7 * w + n0('twist')) * D2R;
    P.waist = [hx + lean * 0.35, hy - 162 * B.trunk, 4]; P.neck = [hx + lean, hy - 326 * B.trunk - breath * 1.6, 6];
    P.headRoll = (sway * 1.6 * w + 2.2 * stand + Math.sin(s * 0.7) * 0.7 + n0('head')) * D2R; P.headNod = Math.cos(2 * TAU * (t - 0.1)) * 1.6 * w;
    for (const [k, sd] of [['L', -1], ['R', 1]]) {
      const hw = 87 * B.chest, f = -sd * -reach * w;            // +1 = this arm in front (opposite to the leg of its side)
      const sh = [P.neck[0] + sd * hw * Math.cos(syaw), P.neck[1] + 40 * B.trunk + sd * hw * Math.sin(sroll) - breath * 1.2, -sd * hw * Math.sin(syaw)];
      const a = f * 21 * D2R, ab = (11 + stand * 1.5 + (o.arms || 0)) * D2R, bend = (15 + (f + 1) * 9 * w) * D2R, inw = (3 + 4 * stand + (f + 1) * 2.5 * w) * D2R;
      const dir = (sag, abd) => [sd * Math.sin(abd), Math.cos(abd) * Math.cos(sag), Math.cos(abd) * Math.sin(sag)];
      const add = (o, v, l) => o.map((c, i) => c + v[i] * l);
      // two gestures, each a target the arm glides to: hand on the hip (o.hip) and a wave (o.wave)
      let A = [[a, ab], [a + bend, ab - inw], [a + bend * 0.7, ab - inw * 1.6]]; const to = (B, v) => { A = A.map((q, i) => [mix(q[0], B[i][0] * D2R, v), mix(q[1], B[i][1] * D2R, v)]); };
      if (k === 'R' && o.hip) to([[-12, 44], [16, -38], [10, -20]], o.hip);
      if (k === 'L' && o.wave) { const q = Math.sin(s * 7) * 13; to([[14, 62], [10, 150 + q], [6, 158 + q * 1.6]], o.wave); }
      if (o.free) to(o['arm' + k], o.free);
      P['sh' + k] = sh; P['el' + k] = add(sh, dir(...A[0]), UPPER * B.arms); P['wr' + k] = add(P['el' + k], dir(...A[1]), FORE * B.arms); P['tip' + k] = add(P['wr' + k], dir(...A[2]), HAND * B.arms);
    }
    return P;
  }
  const project = p => { const s = CAM_D / (CAM_D - p[2]); return [CX + (p[0] - CX) * s, CAM_Y + (p[1] - CAM_Y) * s, s]; };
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
      seg('ua' + k, q('sh' + k), q('el' + k), B.limb); seg('fa' + k, q('el' + k), q('wr' + k), B.limb); seg('ha' + k, q('wr' + k), q('tip' + k), B.limb);
      seg('th' + k, q('hip' + k), q('kn' + k), B.limb); seg('si' + k, q('kn' + k), q('an' + k), B.limb);
      const a = q('an' + k), pt = P['pitch' + k], fl = FOOT * B.foot * a[2] * (pt > 0 ? 1 + 0.2 * pt : 1 + 0.32 * pt), r = P['turn' + k] - (k === 'L' ? 0 : 0);
      const rest = (J['sol' + k][0] - J['an' + k][0]) / FOOT; put('fo' + k, a, [a[0] + (rest * 0.4 + r) * fl, a[1] + fl], a[2] * B.foot);
    }
    return out;
  }
  // how much each point of the painting obeys each bone
  function weights(part, x, y, opt) {
    const w = {}, L = x < CX, sd = L ? 'L' : 'R', mx = L ? x : 2 * CX - x;     // the base is mirrored, so one side is described
    const add = (n, v) => { if (v > 1e-4) w[n] = (w[n] || 0) + v; };
    const arm = (v, s) => { const e = sst(-34, 34, along('el', s, x, y)), h = sst(-16, 16, along('wr', s, x, y)); add('ua' + s, v * (1 - e)); add('fa' + s, v * e * (1 - h)); add('ha' + s, v * e * h); };
    const leg = (v, s) => { const e = sst(806, 918, y), f = sst(1064, 1108, y); add('th' + s, v * (1 - e)); add('si' + s, v * e * (1 - f)); add('fo' + s, v * e * f); };
    if (part === 'face') return { head: 1 }; if (part === 'back') return { chest: 1 }; if (part === 'neck' || part === 'front') { trunk(1); return w; }
    if (part === 'hair') { const v = sst(280, 470, y); add('head', 1 - 0.45 * v); add('chest', 0.45 * v); return w; }
    if (part === 'skirt') { const c = opt.follow * sst(opt.waist + 40, opt.hem, y), r = sst(CX - 95, CX + 95, x); add('thL', c * (1 - r)); add('thR', c * r); trunk(1 - c); return w; }
    if (part === 'armL' || part === 'armR') { const s = part[3], m = s === 'L' ? x : 2 * CX - x, v = y > opt.armpit[s] ? 1 : sst(24, -24, m - edge(y)); arm(v, s); trunk(1 - v); return w; }
    if (part === 'legL' || part === 'legR') { const v = sst(556, 690, y); leg(v, part[3]); trunk(1 - v); return w; }
    const v = y > 300 && y <= opt.armpit[sd] ? sst(24, -24, mx - edge(y)) : 0; if (v) arm(v, sd);
    const g = sst(556, 690, y) * (1 - v), half = 46, r = sst(CX - half, CX + half, x); if (g) { leg(g * (1 - r), 'L'); leg(g * r, 'R'); }
    trunk(1 - v - g); return w;
    function trunk(k) { if (k <= 1e-4) return; const c = sst(560, 400, y), h = sst(312, 262, y); add('pelvis', k * (1 - c)); add('chest', k * c * (1 - h)); add('head', k * c * h); }
  }
  const edge = y => y < 432 ? mix(246, 284, sst(318, 432, y)) : mix(284, 206, (y - 432) / 330);   // line between arm and trunk
  function along(j, s, x, y) { const from = j === 'el' ? 'sh' : 'el', a = J[from + s], b = J[j + s], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((x - b[0]) * (b[0] - a[0]) + (y - b[1]) * (b[1] - a[1])) / l; }
  const inPart = { armL: (x, y, l) => y > 318 && x < l[y], armR: (x, y, l, r) => y > 318 && 2 * CX - x < r[y], legL: (x, y) => y > 600 && x < CX + 1 && (x > edge(y) || y > 770), legR: (x, y) => y > 600 && x > CX - 1 && (2 * CX - x > edge(y) || y > 770),
    hair: () => true, eyes: () => true, skirt: () => true, hips: (x, y) => y < 652,
    body: (x, y, l, r) => y < 652 && !(y > 318 && (x < l[y] - 1 || 2 * CX - x < r[y] - 1)) };

  // accessories come already cut, in their own box of the painting: behind her, around the neck, across the body, on the face and head
  const EXTRA = ['back', 'neck', 'front', 'face'];
  const AREA = { armL: [0, 316, CX, H], armR: [CX, 316, W, H], legL: [0, 598, CX + 3, H], legR: [CX - 2, 598, W, H], hips: [0, 0, W, 654], body: [0, 0, W, 654] };   // left, top, right, bottom

  const TRUNK = ['body', 'hips', 'skirt', 'front'];
  const VS = 'attribute vec2 p;attribute vec2 q;uniform vec4 view;varying vec2 uv;void main(){uv=q/vec2(720.,1280.);vec2 s=p*view.z+view.xy;gl_Position=vec4(2.*s.x/view.w-1.,1.-s.y/640.,0.,1.);}';
  const FS = 'precision highp float;uniform sampler2D t;uniform vec4 box;uniform float lum;uniform float al;varying vec2 uv;void main(){vec4 c=texture2D(t,(uv*vec2(720.,1280.)-box.xy)/box.zw);float k=1.+(lum-1.)*smoothstep(.5,.68,uv.y);gl_FragColor=vec4(c.rgb*k,c.a)*(1.-smoothstep(al-.004,al+.004,uv.y));}';
  function create(canvas) {
    const gl = ['webgl2', 'webgl'].reduce((g, k) => g || canvas.getContext(k, { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }), null);
    const mips = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const aP = gl.getAttribLocation(pr, 'p'), aQ = gl.getAttribLocation(pr, 'q'), uV = gl.getUniformLocation(pr, 'view'), uL = gl.getUniformLocation(pr, 'lum'), uA = gl.getUniformLocation(pr, 'al'), uB = gl.getUniformLocation(pr, 'box');
    gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aQ); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const G = 12, KEEP = 52, store = new Map();   // pieces already in the video memory, the oldest leaves first (one girl = up to 13)
    // L = { hair, legs, skirt, top (with the head on it), eyes: { key, draw() -> image }; cloth: { waist, hem, follow, swing } }
    // plus the accessories, back, neck, front and face: { key, box: [x, y, w, h], draw() -> image of the box in any size, flap, swing }
    // key = what makes that picture different from another one: the same key is never built twice
    function pixels(img) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), a = new Uint32Array(d.data.buffer); let l = W, t = H, r = 0, b = 0;
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (a[i] >>> 24) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y; }
      return { data: d.data, box: [Math.max(0, l - 2), Math.max(0, t - 2), Math.min(W, r + 3), Math.min(H, b + 3)] }; }
    const SOURCE = { hair: 'hair', eyes: 'eyes', legL: 'legs', legR: 'legs', hips: 'legs', skirt: 'skirt', armL: 'top', armR: 'top', body: 'top' };
    function model(L) {
      const parts = {}, missing = [];
      for (const name of Object.keys(inPart)) { const k = SOURCE[name]; if (!L[k]) continue; const id = name + '|' + L[k].key, o = store.get(id); if (o) { store.delete(id); store.set(id, o); parts[name] = o; } else missing.push(name); }
      if (missing.length) build(L, missing, parts);
      for (const name of EXTRA) { if (!L[name]) continue; const id = name + '|' + L[name].key, o = store.get(id) || extra(name, L[name]); store.delete(id); store.set(id, o); parts[name] = o; }
      const mine = new Set(Object.values(parts)); for (const [id, o] of store) { if (store.size <= KEEP) break; if (!mine.has(o)) { drop(o); store.delete(id); } }
      return parts;
    }
    function drop(o) { if (!o.n) return; gl.deleteTexture(o.tx); gl.deleteBuffer(o.q); gl.deleteBuffer(o.e); gl.deleteBuffer(o.p); o.gone = true; }
    function texture(img) {
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      if (mips) gl.generateMipmap(gl.TEXTURE_2D); return tx;
    }
    function buffers(rest, idx) {
      const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rest), gl.STATIC_DRAW);
      const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); return { q, e, n: idx.length, now: new Float32Array(rest.length), p: gl.createBuffer() };
    }
    function extra(name, o) {   // an accessory: a plain net of points over its box
      const [x0, y0, w, h] = o.box, nx = Math.max(1, Math.round(w / 30)), ny = Math.max(1, Math.round(h / 30)), rest = [], idx = [], bone = [], drag = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + w * i / nx, y = y0 + h * j / ny; rest.push(x, y); bone.push(Object.entries(weights(name, x, y)).map(([n, v]) => [IX[n], v])); drag.push((o.swing || 0) * Math.pow(j / ny, 1.5)); if (i < nx && j < ny) { const a = j * (nx + 1) + i, c = a + nx + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } }
      return { tx: texture(o.draw()), box: o.box, rest, bone, drag: o.swing ? drag : null, flap: o.flap || 0, ...buffers(rest, idx) };
    }
    function build(L, missing, parts) {
      const data = {}; for (const name of missing) { const k = SOURCE[name]; if (!data[k]) data[k] = pixels(L[k].draw()); }
      // sleeve and trunk part along the empty gap of each painting, not along a fixed line
      // (a gap has the arm on its outer side: the air outside a wide sleeve is not one)
      const armpit = { L: 0, R: 0 }; const cutL = new Float32Array(H), cutR = new Float32Array(H), al = data.top && data.top.data;
      for (let y = 0; y < H; y++) for (const [arr, sd] of [[cutL, 1], [cutR, -1]]) { const e = edge(y); arr[y] = e; if (y < 396 || !al) continue;
        let best = 0; for (let k = 0; k < 46 && !best; k++) for (const q of [k, -k]) { const m = Math.round(e + q), x = sd > 0 ? m : 2 * CX - m; if (al[(y * W + x) * 4 + 3] < 12) { let arm = 0; for (let j = 4; j < 90 && arm < 12; j++) if (al[(y * W + x - sd * j) * 4 + 3] > 128) arm++; if (arm < 12) continue; best = m; break; } } if (best) { arr[y] = best; const s = sd > 0 ? 'L' : 'R'; if (!armpit[s]) armpit[s] = y + 4; } }
      const opt = { ...L.cloth, armpit: { L: armpit.L || 432, R: armpit.R || 432 } };
      for (const name of missing) {
        const src = data[SOURCE[name]], id0 = name + '|' + L[SOURCE[name]].key, none = { n: 0 };
        // only the box that holds the piece is read and sent to the video memory (a slow phone changes clothes more than twice as fast)
        const [ax, ay, bx, by] = AREA[name] || [0, 0, W, H], x0 = Math.max(ax, src.box[0]), y0 = Math.max(ay, src.box[1]), w = Math.min(bx, src.box[2]) - x0, h = Math.min(by, src.box[3]) - y0; if (w <= 0 || h <= 0) { store.set(id0, none); parts[name] = none; continue; }
        const cut = new ImageData(w, h), hit = inPart[name], used = new Set(), from = new Uint32Array(src.data.buffer), to = new Uint32Array(cut.data.buffer);
        for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = from[y * W + x]; if (c >>> 24 && hit(x, y, cutL, cutR)) { to[(y - y0) * w + x - x0] = c; used.add(Math.floor(y / G) * 1000 + Math.floor(x / G)); } }
        const id = new Map(), rest = [], idx = [], bone = [];
        const vert = (i, j) => { const k = j * 1000 + i; if (!id.has(k)) { id.set(k, rest.length / 2); rest.push(i * G, j * G); bone.push(Object.entries(weights(name, i * G, j * G, opt)).map(([n, v]) => [IX[n], v])); } return id.get(k); };
        for (const k of used) { const j = Math.floor(k / 1000), i = k % 1000, a = vert(i, j), b = vert(i + 1, j), c2 = vert(i, j + 1), d = vert(i + 1, j + 1); idx.push(a, b, c2, b, d, c2); }
        parts[name] = { tx: texture(cut), box: [x0, y0, w, h], rest, bone, ...buffers(rest, idx), drag: name === 'skirt' ? rest.filter((_, i) => i % 2).map(y => L.cloth.swing * Math.pow(Math.min(1.1, Math.max(0, (y - L.cloth.waist) / (L.cloth.hem - L.cloth.waist))), 1.5)) : name === 'hair' ? rest.filter((_, i) => i % 2).map(y => 9 * Math.pow(Math.max(0, (y - 290) / 200), 1.5)) : null };
        store.set(id0, parts[name]);
      }
    }
    function clear(w, h) { if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    // view: the point (0, 0) of the painting goes to x, y; s = size; w = width of the picture when its height is 1280
    function draw(parts, P, view) {
      const M = matrices(P), fill = P.body.waist; gl.uniform4f(uV, view.x, view.y, view.s, view.w || W);
      const legs = P.anL[2] < P.anR[2] ? ['legL', 'legR'] : ['legR', 'legL'], arms = P.wrL[2] < P.wrR[2] ? ['armL', 'armR'] : ['armR', 'armL'];
      const order = parts.skirt ? ['back', 'hair', ...legs, 'hips', 'skirt', 'body', 'neck', 'eyes', 'front', 'face', ...arms] : ['back', 'hair', ...legs, 'hips', arms[0], 'body', 'neck', 'eyes', 'front', 'face', arms[1]];
      for (const name of order) {
        const o = parts[name], see = name === 'eyes' ? P.blink || 0 : 1; if (!o || !o.n || !see) continue;
        const trunk = fill && TRUNK.includes(name);
        for (let i = 0; i < o.bone.length; i++) { const y = o.rest[2 * i + 1], x = CX + (o.rest[2 * i] - CX) * (o.flap ? 1 - o.flap * P.flap : trunk ? 1 + fill * Math.exp(-(((y - 470) / 75) ** 2)) : 1); let X = 0, Y = 0; for (const [b, v] of o.bone[i]) { const k = b * 6; X += v * (M[k] * x + M[k + 1] * y + M[k + 4]); Y += v * (M[k + 2] * x + M[k + 3] * y + M[k + 5]); } if (o.drag) { X += o.drag[i] * P.drag; X += (x - CX) * 0.0012 * o.drag[i] * P.flare; } o.now[2 * i] = X; o.now[2 * i + 1] = Y; }
        gl.bindBuffer(gl.ARRAY_BUFFER, o.p); gl.bufferData(gl.ARRAY_BUFFER, o.now, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, o.q); gl.vertexAttribPointer(aQ, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.e); gl.bindTexture(gl.TEXTURE_2D, o.tx);
        const z = name.startsWith('leg') ? P['an' + name[3]][2] : 0; gl.uniform4f(uB, o.box[0], o.box[1], o.box[2], o.box[3]); gl.uniform1f(uA, name === 'eyes' ? (158 + 68 * see) / H : 2); gl.uniform1f(uL, 1 + Math.min(0, z) * 0.0011); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0);
      }
    }
    return { model, clear, draw, lost: () => gl.isContextLost(), stale: m => Object.values(m).some(o => o.gone) };
  }
  root.PaintedRig = { create, pose, project, body, headY, soleY, J, STEP, STANCE };
})(typeof window === 'undefined' ? globalThis : window);
