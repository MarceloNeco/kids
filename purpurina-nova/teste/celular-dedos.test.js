// The runway without the phone, and the phone that lies in the fingers when the arm is down: it fits at the limit of the fingers in every model, and what folds is closed while it is carried.
// Spec: docs/specs/purpurina-celular.md (RN-26 to RN-30, CA-64 to CA-71). Run from the repository root: node --test purpurina-nova/teste/celular-dedos.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
require('../painted-rig.js'); require('../painted-look.js'); require('../dances.js');
const R = globalThis.PaintedRig, L = globalThis.PaintedLook, S = require('../painted-stage.js');
const { open, MEASURE } = require('./apoio/pagina.js');
const FPS = 60, EDGE = 44, MODELS = ['smooth', 'straight', 'maxi', 'mini', 'fold', 'flip', 'shell', 'slide', 'classic', 'brick'];
const people = fn => { for (const who of ['girl', 'boy']) for (const { id } of L.AGES) fn(R.body(who, id), who + ' ' + id); };
const waves = s => { const u = ((s % 9) + 9) % 9; return Math.max(0, Math.min(1, u - 4, 7.5 - u)); };   // somebody touches her now and then
const up = P => { const l = Math.hypot(P.tipL[0] - P.wrL[0], P.tipL[1] - P.wrL[1], P.tipL[2] - P.wrL[2]); return (P.wrL[1] - P.tipL[1]) / l; };   // +1 = the hand points up, -1 = down
const bare = P => ({ ...P, body: null });

test('CA-64: on the runway she carries no phone: every pose is the one of a look without it; standing and at the party the phone is still in her hand', () => {
  people((b, name) => { const own = { ...b, phone: true };
    for (const [how, wave, turn] of [['', () => 0, () => undefined], [', touched', s => d => waves(s - d), () => undefined], [', turned by a tap', () => 0, s => (s % 11) - 3]]) for (let i = 0; i < (S.END + 24) * 20; i++) {
      const s = i / 20, A = S.poseAt(s, 4, wave(s), own, turn(s)), B = S.poseAt(s, 4, wave(s), b, turn(s)), t = name + how + ' at ' + s.toFixed(2);
      assert.ok(!A.body.phone, t + ': the pose of the runway still says she has a phone'); assert.deepEqual(bare(A), bare(B), t + ': the pose is not the one without a phone'); }
    for (const [n, P] of [['standing', S.idleAt(14.5, 4, 0, own)], ['party', S.danceAt(3, 3 / S.HOLD, 4, own)]]) { assert.ok(P.body.phone, name + ' ' + n + ': no phone'); assert.ok(Math.abs(P.handL.all.hip + P.handL.all.palm - 1) < 1e-9, name + ' ' + n + ': the hand of the phone'); } });
});

test('CA-67: the phone lies down and stands up little by little: lie is 1 with the hand down, 0 with the hand up or in a wave, and never jumps', () => {
  const scenes = b => [['standing', s => S.idleAt(s, 4, 0, b), 48], ['waving', s => S.idleAt(s, 4, d => waves(s - d), b), 27], ['party', s => S.danceAt(s, s / S.HOLD, 4, b), S.HOLD * S.MOVES], ['party, fast song', (plan => s => S.danceAt(s, s / S.HOLD, 4, b, plan))(S.planOf(S.order(true))), S.HOLD * 30]];
  people((b0, name) => { const b = { ...b0, phone: true };
    for (const [n, at, end] of scenes(b)) { let was = null, low = 0, high = 0, lying = 0, most = 0;
      for (let i = 0; i < end * FPS; i++) { const s = i / FPS, P = at(s), h = P.handL, t = [name, n, s.toFixed(2)].join(' '), u = up(P), w = P.showing || 0;
        assert.equal(typeof h.lie, 'number', t + ': handL.lie'); assert.ok(h.lie >= -1e-9 && h.lie <= 1 + 1e-9, t + ': lie ' + h.lie); assert.ok(h.lie <= h.all.palm + 1e-9, t + ': it lies more (' + h.lie.toFixed(2) + ') than the screen is seen (' + h.all.palm.toFixed(2) + ')');
        if (was != null) most = Math.max(most, Math.abs(h.lie - was)); assert.ok(was == null || Math.abs(h.lie - was) <= 0.12, t + ': it turned in the hand at once, from ' + (was || 0).toFixed(2) + ' to ' + h.lie.toFixed(2)); was = h.lie;
        low = u < -0.6 && w < 0.2 ? low + 1 : 0; high = u > 0.3 || w > 0.8 ? high + 1 : 0; if (h.lie > 0.98) lying++;
        if (low > 0.6 * FPS) assert.ok(h.lie > 0.98, t + ': the hand is down and the phone does not lie in the fingers ' + h.lie.toFixed(2)); if (high > 0.6 * FPS) assert.ok(h.lie < 0.02, t + ': the hand is up, or she waves, and the phone lies ' + h.lie.toFixed(2)); }
      if (n === 'standing') assert.ok(lying > 4 * FPS, name + ': standing, it lies for ' + (lying / FPS).toFixed(1) + ' s of 48'); if (n.startsWith('party')) assert.ok(lying > 0.5 * FPS, name + ' ' + n + ': it never lies'); assert.ok(most > 0.01, name + ' ' + n + ': it never moves'); }
    // a pose built by hand has what that moment asks for
    for (const [o, lie] of [[{ hold: 0 }, 1], [{ hold: 1 }, 0], [{ hold: 0, wave: 1 }, 0]]) assert.ok(Math.abs(R.pose(0, 0, 14.5, { body: b, ...o }).handL.lie - lie) < 0.02, name + ': built by hand ' + JSON.stringify(o)); });
  // on the way to the hand of the selfie (and back) the phone stands up in the first half, so the picture of the hand changes with it already standing
  people((b0, name) => { const b = { ...b0, phone: true }, A = S.idleAt(14.5, 4, 0, b), B = R.pose(0, 0, 14.5, { body: b, hold: 0 }); B.handL = R.hand('hold'); let was = 1;
    assert.ok(A.handL.lie > 0.98, name + ': she was not holding it lying'); for (let i = 0; i <= 100; i++) { const t = i / 100, h = R.blend(A, B, t).handL, lie = h.lie || 0; assert.ok(lie <= was + 1e-9 && was - lie <= 0.03, name + ': to the selfie, at ' + t + ': from ' + was.toFixed(2) + ' to ' + lie.toFixed(2)); if (t >= 0.5) assert.ok(lie < 1e-9, name + ': to the selfie, at ' + t + ': still lying ' + lie); if (h.kind === 'hold') assert.ok(lie < 1e-9, name + ': the hand of the selfie with the phone lying'); was = lie; } });
  assert.ok(R.LIE && R.LIE.edge === EDGE && R.LIE.turn === 84, 'R.LIE');
});

// in the page: draws only some pieces of her, and measures the phone and the fingers along the hand
const TOOLS = `(() => { const L = PaintedLook, S = PaintedStage, R = PaintedRig, cv = document.createElement('canvas'), rig = R.create(cv), c = document.createElement('canvas'), g2 = c.getContext('2d', { willReadFrequently: true }), W = 960, H = 1280, OFF = 120; c.width = W; c.height = H;
  const shot = (parts, P) => { rig.clear(W, H); rig.draw(parts, P, { x: OFF, y: 0, s: 1, w: W }); g2.clearRect(0, 0, W, H); g2.drawImage(cv, 0, 0); return g2.getImageData(0, 0, W, H).data; };
  const far = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 40, diff = (a, b) => { const o = []; for (let i = 0; i < a.length; i += 4) if (far(a, b, i)) o.push(i >> 2); return o; };
  const rest = Math.hypot(R.J.tipL[0] - R.J.wrL[0], R.J.tipL[1] - R.J.wrL[1]);
  const hand = P => { const w = R.project(P.wrL), t = R.handTip(P, 'L'), l = Math.hypot(t[0] - w[0], t[1] - w[1]); return { w, u: [(t[0] - w[0]) / l, (t[1] - w[1]) / l], long: l / rest, wide: P.body.hand * w[2] }; };
  const at = (h, i) => { const x = i % W - OFF - h.w[0], y = Math.floor(i / W) - h.w[1]; return [(x * h.u[0] + y * h.u[1]) / h.long, (y * h.u[0] - x * h.u[1]) / h.wide]; };   // along the hand from the wrist, and across it, in points of the painted hand
  const span = v => { v.sort((a, b) => a - b); return [v[Math.min(v.length - 1, 3)], v[Math.max(0, v.length - 4)]]; };
  const pieces = g => { const m = rig.model(g.pieces, false), arm = { armL: m.armL }, phone = { ...arm, phoneF: m.phoneF, phoneB: m.phoneB }, all = { ...phone }; for (const k of R.HANDS) all[k + 'L'] = m[k + 'L']; return { m, arm, phone, all }; };
  const look = (who, age, model, more) => L.clean({ ...L.fresh({ who, age }), top: who === 'girl' ? 'plain' : 'football', hair: who === 'girl' ? 'bun' : 'short', phone: model, ...more });
  // the phone alone on the screen: how many points, and its outline without dents (convex hull)
  const hull = list => { const p = list.map(i => [i % W, Math.floor(i / W)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const v of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; }, h = half(p).concat(half(p.slice().reverse())); let a = 0; for (let i = 0; i < h.length; i++) { const q = h[(i + 1) % h.length]; a += h[i][0] * q[1] - q[0] * h[i][1]; } return Math.abs(a) / 2; };
  return { L, S, R, shot, far, diff, hand, at, span, pieces, look, hull, W, H, OFF }; })()`;

test('CA-65: the runway drawn for real with a phone in the look is, point by point, the runway without it; in the studio the phone is there', { timeout: 300000 }, async () => {
  await open({ enter: false }, async pg => { const out = await pg.evaluate(async tools => { const { S, look } = (0, eval)(tools), c = document.createElement('canvas'), g2 = c.getContext('2d', { willReadFrequently: true }), res = []; c.width = 720; c.height = 1280;
    const draw = (g, P) => { g2.clearRect(0, 0, 720, 1280); S.show(g2, { g }, P); return g2.getImageData(0, 0, 720, 1280).data; }, differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++; return n; };
    const hello = S.ARRIVE + S.SPIN_AT + S.TURN + 1.4, moments = [['walking', 2.1], ['arriving', S.ARRIVE + 0.4], ['her back', S.ARRIVE + S.SPIN_AT + S.TURN / 2], ['waving', hello], ['after, arm down', S.END + 14.5], ['after', S.END + 5]];
    for (const [who, model] of [['girl', 'maxi'], ['girl', 'flip'], ['boy', 'brick']]) { const [own, none] = await Promise.all([look(who, 'kid', model), look(who, 'kid', 'none')].map(e => S.girl(e))); await Promise.all([own, none].map(g => S.backs(g)));
      for (const [n, s] of moments) res.push([who + ' ' + model + ' ' + n, differ(draw(own, S.poseAt(s, own.arms, 0, own.body)), draw(none, S.poseAt(s, none.arms, 0, none.body))), !!own.pieces.behind]);
      res.push([who + ' ' + model + ' in the studio', -differ(draw(own, S.idleAt(14.5, own.arms, 0, own.body)), draw(none, S.idleAt(14.5, none.arms, 0, none.body))), true]); }
    return res; }, TOOLS);
    for (const [n, d, backs] of out) { assert.ok(backs, n + ': the pictures of the back did not come'); if (d < 0 || /studio/.test(n)) assert.ok(-d > 1500, n + ': the phone is not seen (' + -d + ' points)'); else assert.equal(d, 0, n + ': ' + d + ' points are not the ones of the look without a phone'); }
  });
});

test('CA-65: on a runway that runs, the frames, the GIF and the photo taken there have no phone either', { timeout: 300000 }, async () => {
  await open({ enter: false }, async pg => { const out = await pg.evaluate(async tools => { const { S, look } = (0, eval)(tools), res = [];
    const stage = e => { const box = document.createElement('canvas'); box.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:640px'; document.body.appendChild(box); return S.start(box, { look: e, mode: 'show' }); }, wait = ok => new Promise((done, fail) => { const t0 = Date.now(), go = () => ok() ? done() : Date.now() - t0 > 30000 ? fail(new Error('waited too long')) : setTimeout(go, 30); go(); });
    const own = stage(look('girl', 'kid', 'maxi')), none = stage(look('girl', 'kid', 'none')); await wait(() => own.ready && none.ready); own.held = none.held = true;
    const shot = (st, o) => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const ok = st.paint(c.getContext('2d'), 360, 640, { clean: true, ...o }); return ok ? c.getContext('2d').getImageData(0, 0, 360, 640).data : null; }, differ = (a, b) => { if (!a || !b) return -1; let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++; return n; };
    for (const [n, o] of [['walking', { at: 2.1 }], ['arrived', { at: S.ARRIVE + 0.6 }], ['the GIF', { at: S.ARRIVE + 3, film: true }], ['after', { at: S.END + 14.5 }], ['the photo', { at: S.ARRIVE + 1, front: true, posed: true }]]) { res.push([n, differ(shot(own, o), shot(none, o)), own.people(o.at).every(q => !q.P.body.phone)]); }
    own.stop(); none.stop(); return res; }, TOOLS);
    for (const [n, d, bare] of out) { assert.ok(d >= 0, n + ': the stage did not paint'); assert.equal(d, 0, n + ': ' + d + ' points are not the ones of the look without a phone'); assert.ok(bare, n + ': somebody on the runway has a phone in the pose'); }
  });
});

test('CA-66: with the arm down the phone lies in the fingers and fits at their limit, in the 10 models', { timeout: 600000 }, async () => {
  await open({ enter: false }, async pg => { const out = await pg.evaluate(async ([tools, models, measure]) => { const T = (0, eval)(tools), { S, R, L } = T, M = (0, eval)('(' + measure + ')'), res = [], c = document.createElement('canvas'), g2 = c.getContext('2d'); c.width = 720; c.height = 1280;
    const ages = L.AGES.map(a => a.id), list = models.map(m => ['girl', 'kid', m]); for (const m of ['maxi', 'mini', 'flip']) { for (const a of ages) if (a !== 'kid') list.push(['girl', a, m]); list.push(['boy', 'teen', m]); }
    for (const [who, age, model] of list) { const g = await S.girl(T.look(who, age, model)), q = T.pieces(g), P = S.idleAt(14.5, g.arms, 0, g.body), h = T.hand(P), name = [who, age, model].join(' ');
      if (!q.m.hookL || !q.m.phoneF) { res.push({ name, missing: true }); continue; }
      const a0 = T.shot(q.arm, P), a1 = T.shot(q.phone, P), a2 = T.shot({ ...q.phone, hookL: q.m.hookL }, P), full = T.shot(q.all, P), phone = T.diff(a0, a1), fingers = T.diff(a1, a2), on = new Set(fingers);
      const pa = phone.map(i => T.at(h, i)), fa = fingers.map(i => T.at(h, i)[0]), mid = pa.filter(v => Math.abs(v[1]) < 6).map(v => v[0]), along = T.span(pa.map(v => v[0])), across = T.span(pa.map(v => v[1]));
      // only where the piece is solid: at its soft rim what is under it shows through, and that is not the same in the two drawings
      let top = 0, tips = 0, over = 0, rest = 0; for (const i of fingers) if (a2[i * 4 + 3] > 250) { tips++; if (!T.far(full, a2, i * 4)) top++; } for (const i of phone) if (!on.has(i) && a1[i * 4 + 3] > 250) { rest++; if (!T.far(full, a1, i * 4)) over++; }
      g2.clearRect(0, 0, 720, 1280); S.show(g2, { g }, P);
      res.push({ name, lie: P.handL.lie, points: phone.length, edge: mid.length ? T.span(mid)[1] : null, long: across[1] - across[0], mid: (across[0] + across[1]) / 2, short: along[1] - along[0], fingers: fingers.length ? T.span(fa) : null, top: top / (tips || 1), over: over / (rest || 1), figures: M(c).figures }); }
    return res; }, [TOOLS, MODELS, MEASURE.toString()]);
    assert.equal(out.length, MODELS.length + 12);
    for (const o of out) { const t = o.name + ' ' + JSON.stringify(o); assert.ok(!o.missing, o.name + ': the piece of the fingers in front (hookL), or the phone, is missing');
      assert.ok(o.lie > 0.98, t + ': it does not lie'); assert.ok(o.points > 1500, t + ': the phone is not seen'); assert.ok(o.long > o.short * 1.02, t + ': it is not lying across the hand'); if (!/shell|brick/.test(o.name)) assert.ok(Math.abs(o.mid) <= 12, t + ': its middle is ' + o.mid.toFixed(1) + ' points to the side of the hand');   // the two with an antenna are longer to one side
      assert.ok(Math.abs(o.edge - EDGE) <= 4, t + ': its lower edge is ' + o.edge.toFixed(1) + ' points from the wrist, not ' + EDGE);
      assert.ok(o.fingers, t + ': no fingers in front of it'); const [f0, f1] = o.fingers; assert.ok(f1 >= o.edge + 2, t + ': the fingers do not go round the edge'); assert.ok(o.edge - f0 >= 6, t + ': the fingers do not pass in front of it'); assert.ok(o.edge - f0 <= 24, t + ': the fingers are in the middle of the phone');
      assert.ok(o.top > 0.97, t + ': something is over the fingers'); assert.ok(o.over > 0.97, t + ': the hand is over the phone'); assert.equal(o.figures, 1, t + ': the figure came apart'); }
    const edges = out.map(o => o.edge); assert.ok(Math.max(...edges) - Math.min(...edges) <= 4, 'the edge is not at the same place in every model: ' + edges.map(e => e.toFixed(1)).join(' '));
  });
});

test('CA-68: going down, lying, coming up, into a wave and dancing, the phone is never bent and never gone', { timeout: 600000 }, async () => {
  await open({ enter: false }, async pg => { const out = await pg.evaluate(async tools => { const T = (0, eval)(tools), { S } = T, res = [];
    const wave = s => Math.max(0, Math.min(1, (s - 14) / 0.6, (16.2 - s) / 0.6));
    for (const model of ['maxi', 'flip']) { const g = await S.girl(T.look('girl', 'kid', model)), q = T.pieces(g), b = g.body;
      const scenes = [['arm down and up', s => S.idleAt(s, g.arms, 0, b), 11.8, 17.6], ['a wave from below', s => S.idleAt(s, g.arms, d => wave(s - d), b), 13.4, 17]].concat([0, 4, 14].map(k => ['move ' + k, s => S.danceAt(s, k + s / S.HOLD, 0, b), 0, S.HOLD]));
      for (const [n, at, from, to] of scenes) for (let s = from; s < to; s += 1 / 30) { const P = at(s), phone = T.diff(T.shot(q.arm, P), T.shot(q.phone, P)); res.push([model + ' ' + n, +s.toFixed(3), phone.length, phone.length > 150 ? phone.length / T.hull(phone) : 1, +P.handL.lie.toFixed(2), +T.R.flat(P.handL).toFixed(2)]); } }
    return res; }, TOOLS);
    const sizes = out.map(o => o[2]).sort((a, b) => a - b), usual = sizes[sizes.length >> 1]; assert.ok(usual > 2500, 'the phone is not seen: ' + usual); let lying = 0, turning = 0;
    for (const [n, s, size, solid, lie, wide] of out) { const t = n + ' at ' + s + ' (lie ' + lie + ', wide ' + wide + ')'; assert.ok(size >= 0.08 * usual, t + ': the phone is gone, ' + size + ' points of ' + usual); assert.ok(solid >= 0.93, t + ': the phone is bent, ' + solid.toFixed(3) + ' of its outline'); if (lie > 0.98) lying++; if (lie > 0.2 && lie < 0.8) turning++; }
    assert.ok(lying > 60 && turning > 20, 'the scenes do not show it lying (' + lying + ') and turning (' + turning + ')');
  });
});

test('CA-69: what folds or slides is closed while it lies in the fingers and open when she looks at it; the others have the same size both ways', { timeout: 600000 }, async () => {
  await open({ enter: false }, async pg => { const out = await pg.evaluate(async ([tools, models]) => { const T = (0, eval)(tools), { S } = T, res = [];
    for (const model of models) { const e = T.look('girl', 'kid', model), g = await S.girl(e), q = T.pieces(g), m = PurpurinaPhone.MODELS.find(x => x.id === model), area = open => { const b = PurpurinaPhone.bounds(e, open, 0); return b[2] * b[3]; };
      const size = P => { const h = T.hand(P); return T.diff(T.shot(q.arm, P), T.shot(q.phone, P)).length / h.long / h.wide; }, at = s => S.idleAt(s, g.arms, 0, g.body), down = at(14.5), high = at(29);
      // as on the screen: the arm goes down, stays, and comes up again, frame by frame, so each picture of the phone has been through its closing and its opening
      const go = (from, to) => { for (let s = from; s < to; s += 1 / 30) T.shot(q.phone, at(s)); }; go(11.8, 14.5); const low = size(down); go(14.5, 19); const up = size(high);
      res.push({ model, fold: m.fold || '', down: low, up, lie: [down.handL.lie, high.handL.lie], shut: area(0) / area(1), flat: [T.R.flat(down.handL), T.R.flat(high.handL)] }); }
    return res; }, [TOOLS, MODELS]);
    for (const o of out) { const t = JSON.stringify(o), want = o.fold === 'up' || o.fold === 'slide' ? o.shut : 1; assert.ok(o.lie[0] > 0.98 && o.lie[1] < 0.02 && o.flat[0] > 0.98 && o.flat[1] > 0.98, t + ': not lying, or not up');
      assert.ok(o.up > 3000, t + ': the phone is not seen'); if (o.fold === 'up' || o.fold === 'slide') assert.ok(o.shut < 0.8, t + ': closed is not smaller');
      assert.ok(Math.abs(o.down / o.up / want - 1) <= 0.08, t + ': lying it has ' + (o.down / o.up).toFixed(3) + ' of the size it has up, and should have ' + want.toFixed(3)); }
  });
});

test('CA-70: in the turn, with her arms down, the lying phone is seen from the front and from the back, and is hidden only with that arm behind her body', { timeout: 300000 }, async () => {
  await open({ enter: false }, async pg => { const out = await pg.evaluate(async tools => { const T = (0, eval)(tools), { S } = T, c = document.createElement('canvas'), g2 = c.getContext('2d', { willReadFrequently: true }), res = []; c.width = 720; c.height = 1280;
    const [one, two] = await Promise.all([T.look('girl', 'kid', 'maxi', { phoneColor: 'pink', caseColor: 'pink', wall: 'bolt' }), T.look('girl', 'kid', 'maxi', { phoneColor: 'mint', caseColor: 'mint', wall: PurpurinaPhone.WALLS.find(w => w.id !== 'bolt').id })].map(e => S.girl(e))); await Promise.all([one, two].map(g => S.backs(g)));
    const draw = (g, P) => { g2.clearRect(0, 0, 720, 1280); S.show(g2, { g }, P); return g2.getImageData(0, 0, 720, 1280).data; }, wide = []; let box = null; const seen = P => { const a = draw(one, P), b = draw(two, P); let n = 0, x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let i = 0; i < a.length; i += 4) if (T.far(a, b, i)) { n++; const x = (i >> 2) % 720, y = Math.floor((i >> 2) / 720); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } box = n ? (x1 - x0) / (y1 - y0 + 1) : 0; return n; };
    const still = seen(S.idleAt(14.5, one.arms, 0, one.body)); for (let t = 0; t <= S.TURN + 0.01; t += S.TURN / 40) { const P = S.idleAt(5 + t, one.arms, 0, one.body, t); res.push([+t.toFixed(2), seen(P), +(P.spin || 0).toFixed(2), +P.handL.lie.toFixed(2), +box.toFixed(2)]); }
    return { still, res, backs: !!one.pieces.behind }; }, TOOLS);
    assert.ok(out.backs, 'the pictures of the back did not come'); assert.ok(out.still > 2500, 'standing, the lying phone is not seen: ' + out.still);
    const at = v => out.res.reduce((a, b) => Math.abs(b[2] - v) < Math.abs(a[2] - v) ? b : a);
    for (const [name, v] of [['from the front', 0], ['from the back', 1], ['from the front again', 2]]) { const [t, n, , lie, shape] = at(v); assert.ok(shape > 1.15, name + ' (' + t + ' s): the phone is not lying, it is ' + shape + ' times as wide as tall'); assert.ok(lie > 0.85, name + ' (' + t + ' s): it does not lie, ' + lie); assert.ok(n >= 0.5 * out.still, name + ' (' + t + ' s): ' + n + ' points of the phone, standing ' + out.still); }
    // from her side, with that arm behind her body, it is hidden: only there
    for (const [t, n, spin] of out.res) if (spin < 1.35 || spin > 1.65) assert.ok(n >= 40, 'in the turn, at ' + t + ' s (' + spin + ' half turns), the phone is gone: ' + n + ' points');
  });
});

test('CA-71: without a phone the hand has nothing of this; the other hand never lies', () => {
  people((b, name) => { for (let s = 0; s < 48; s += 0.25) { const P = S.idleAt(s, 4, 0, b), Q = S.idleAt(s, 4, 0, { ...b, phone: true }), D = S.danceAt(s, s / S.HOLD, 4, { ...b, phone: true });
    assert.ok(!P.handL.lie && !P.handR.lie, name + ' at ' + s + ': a hand without a phone lies'); assert.ok(!Q.handR.lie && !D.handR.lie, name + ' at ' + s + ': the hand without the phone lies'); } });
});
