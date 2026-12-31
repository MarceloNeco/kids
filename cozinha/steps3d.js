/* Mão na Massa — the recipe steps in 3D (spec docs/specs/mao-na-massa-passos-3d.md).
   This file only shows (rule R1): passos.js holds the rules and tells what happened (cortar(2), cair('ovo'), girar(0.4, angle)...).
   The buttons of the step stay on the page, transparent over the scene, so finger, keyboard and tests use the same ones.
   Steps3D.abrir(host, info) opens the counter with the cook behind it. Times come scaled in info.ritmo; info.calmo = no flying things. */
import { THREE, supported, box, soft, cyl, ball, cone, torus, group, at, glow, picture, bake, dispose, light, frame, show, hide, seen } from './stage3d.js';
import { cook } from './characters3d.js';
import { loaf, whole, dish, lathe, solid, skewer, DRINKS } from './food3d.js';
import { vessel, Liquid, pieces } from './vessels3d.js';

const V3 = THREE.Vector3, C = () => window.CozinhaCenas, ease = f => f * f * (3 - 2 * f), mix = (a, b, f) => a + (b - a) * f, clamp = f => Math.max(0, Math.min(1, f));
let open = null, kitchen = null;   // the kitchen and the cook are built once and lent to every step

// ---------- the kitchen around the counter ----------
function room() {
  const g = new THREE.Group();
  g.add(soft(COUNTER_W, 0.34, (-0.2 - COUNTER_BACK) * 2, '#f3dfc0', 0, -0.34, -0.2, 0.1), box(COUNTER_W, 7, 4.2, '#5aa9a0', 0, -7.34, -0.3));
  for (let i = -Math.floor(COUNTER_W / 4.4); i <= COUNTER_W / 4.4; i++) g.add(soft(2, 1.6, 0.08, '#6cbab0', i * 2.2, -2.2, 1.84, 0.04), soft(0.5, 0.08, 0.1, '#f7e3b2', i * 2.2, -0.85, 1.92, 0.03));
  // the wall stands 0.7 further back than it did until 0.21.0: a modelled cook stands between it and the counter
  g.add(box(WALL_W, 10, 0.2, '#fbe8cf', 0, -3, -4.8));
  for (let y = 0; y < 3; y++) for (let x = -WALL_W / 2 + 1; x < WALL_W / 2 - 1; x++) g.add(box(0.94, 0.56, 0.05, (x + y) % 2 ? '#ffffff' : '#d9f0ee', x + 0.5 + (y % 2) * 0.5, -0.25 + y * 0.6, -4.68));
  g.add(box(WALL_W, 0.12, 0.14, '#5aa9a0', 0, 1.56, -4.65));
  // window with the sky, and shelves with jars
  g.add(soft(2.5, 2.1, 0.16, '#ffffff', 2.4, 2.1, -4.65, 0.06), glow(box(2.16, 1.76, 0.04, '#aee3ff', 2.4, 2.27, -4.56)), glow(ball(0.3, '#fff3b0', 3.05, 3.5, -4.65)), box(0.09, 1.76, 0.08, '#ffffff', 2.4, 2.27, -4.52), box(2.16, 0.09, 0.08, '#ffffff', 2.4, 3.1, -4.52));
  g.add(soft(3.2, 0.12, 0.7, '#c98a4b', -2.4, 2.35, -4.3, 0.04));
  ['#ff8fb8', '#ffd166', '#7bc950', '#8fd8ff'].forEach((c, i) => g.add(cyl(0.24, 0.24, 0.55, c, -3.6 + i * 0.75, 2.47, -4.3, 16), cyl(0.26, 0.26, 0.12, '#8a5a34', -3.6 + i * 0.75, 3.02, -4.3, 16)));
  g.add(cyl(0.2, 0.15, 0.3, '#d9764a', 0.62, 1.68, -4.45, 14)); for (let i = 0; i < 5; i++) g.add(ball(0.16, i % 2 ? '#4caf50' : '#66bb4a', 0.62 + Math.cos(i * 1.26) * 0.16, 2.08 + (i % 2) * 0.12, -4.45 + Math.sin(i * 1.26) * 0.12));
  return bake(g, { cast: false });
}
function stove() {
  const g = bake(group(soft(3.3, 0.36, 2.7, '#e9edf2', 0, 0, 0.05, 0.08), soft(3.1, 0.05, 2.1, '#39404d', 0, 0.34, -0.15, 0.02), ...[0, 1, 2, 3].map(i => { const b = box(0.09, 0.09, 0.66, '#8b94a3', 0, 0.39, 0.62); const h = group(b); h.rotation.y = i * Math.PI / 2; h.position.z = -0.15; return h; })));
  const knob = bake(group(cyl(0.25, 0.28, 0.12, '#39404d', 0, 0, 0, 24), soft(0.13, 0.16, 0.46, '#8b94a3', 0, 0.1, 0, 0.05), ball(0.05, '#ff9a2b', 0, 0.26, -0.17))); knob.rotation.x = 0.9; knob.position.set(0, 0.34, 1.32); g.add(knob);
  const flames = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, f = group(glow(cone(0.13, 0.34, '#ff9a2b', 0, 0, 0, 7)), glow(cone(0.075, 0.24, '#5ab6ff', 0, 0, 0.06, 7))); f.position.set(Math.cos(a), 0, Math.sin(a)); flames.add(f); }
  bake(flames, { cast: false }); flames.position.set(0, 0.38, -0.15); flames.visible = false; g.add(flames);
  return { root: g, knob, flames, top: 0.48, z: -0.15 };
}
function alarmClock() {
  const g = new THREE.Group(), still = group(cyl(0.62, 0.62, 0.3, '#ff6b81', 0, -0.15, 0, 30), cyl(0.52, 0.52, 0.02, '#ffffff', 0, 0.15, 0, 30)); still.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; still.add(ball(0.035, '#3b2412', Math.sin(a) * 0.42, 0.18, Math.cos(a) * 0.42)); }
  g.add(still); for (const s of [-1, 1]) { g.add(ball(0.2, '#ffd166', s * 0.4, 0.62, 0)); const l = cyl(0.05, 0.05, 0.3, '#ffd166', s * 0.38, -0.82, 0, 8); l.rotation.z = s * 0.4; g.add(l); }
  bake(g); const hand = (w, l, c, z) => { const h = group(box(w, l, 0.03, c, 0, 0, 0)); h.position.z = z; g.add(bake(h)); return h; };
  const big = hand(0.06, 0.4, '#3b2412', 0.2), small = hand(0.08, 0.26, '#e84a5f', 0.23); return { root: g, big, small };
}
const softDot = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
let steamMat = null;

// ---------- pouring: where the vessel is at each moment (f from 0 to 1). The lip stays over the mouth while it pours (R7) ----------
function pourPose(from, target, f, start) {
  const P = new V3(target.root.position.x - 0.08, target.root.position.y + target.rim + 0.72, target.root.position.z), L0 = start.clone().add(from.lip), L1 = new V3(P.x - 1.1, P.y + 0.35, P.z);
  let L, a;
  if (f < 0.24) { const k = ease(f / 0.24); L = L0.clone().lerp(L1, k); a = k * 0.3; }
  else if (f < 0.38) { const k = ease((f - 0.24) / 0.14); L = L1.clone().lerp(P, k); a = mix(0.3, 1.1, k); }
  else if (f < 0.84) { L = P; a = mix(1.1, 2.05, (f - 0.38) / 0.46); }
  else { const k = ease((f - 0.84) / 0.16); L = P.clone().lerp(L0, k); L.y += Math.sin(k * Math.PI) * 0.4; a = 2.05 * (1 - k); }
  from.root.rotation.z = -a; from.root.position.copy(L).sub(from.lip.clone().applyAxisAngle(new V3(0, 0, 1), -a)); return a;
}
const POUR = [0.4, 0.8];
// the modelled cook has the head of a real child, smaller than the head of the toy built in code: at the counter he
// stands closer (bigger) and lower, so that his face is as easy to see as before (spec nada-tapa-nada, R4)
const MODEL_SIZE = 2.15, MODEL_FLOOR = -2.5, HEAD_SHARE = 0.215;
// the top of the counter goes from this z to the front
const COUNTER_BACK = -0.2 - 4.6 / 2, BEHIND = 0.42;
// how wide the wall behind the counter is
const WALL_W = 50, COUNTER_W = 44;

function abrir(host, info) {
  const p = info.passo, a = p.a, calm = info.calmo, R = info.ritmo, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 1, 0.1, 80), st = { acao: a, quadros: 0, soltas: 0, nivel: info.nivel || 0, pedacos: 0 };
  const sun = light(scene, 5, { floor: '#e8c9a0' }); sun.shadow.mapSize.set(1024, 1024);
  if (!kitchen) kitchen = { room: room(), chef: cook({ basket: false }) };
  scene.add(kitchen.room); const chef = kitchen.chef; chef.rotation.y = 0; const FLOOR0 = chef.userData.model ? MODEL_FLOOR : -1.05, SIZE0 = chef.userData.model ? MODEL_SIZE : 1.5; let FLOOR = FLOOR0; chef.scale.setScalar(SIZE0); chef.position.set(0, FLOOR, -2.35); chef.userData.legs.forEach(l => { l.visible = false; }); chef.userData.shadow.visible = false; scene.add(chef);
  let back = -2.35, view, closed = false, clock = 0, arms = 0.25, armsNow = 0, cheer = 0, busyUntil = 0, box3 = { w: 2, h: 1.5, z0: -0.9, z1: 1.3 };
  const jobs = [], each = [], timers = [];
  const touch = s => { busyUntil = clock + (s || 1); };
  function tween(ms, step, done, always) { const dur = calm && !always ? 0 : ms * R / 1000; if (!dur) { step(1); if (done) done(); return; } jobs.push({ t: 0, dur, step, done }); }
  function later(ms, fn) { timers.push(setTimeout(() => { if (!closed) fn(); }, ms)); }

  // ----- little drops, crumbs and sparks: one mesh for all -----
  const N = 110, grains = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 7, 6), new THREE.MeshLambertMaterial(), N), pool = [], M = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) { pool.push({ life: 0 }); grains.setMatrixAt(i, hidden); grains.setColorAt(i, new THREE.Color('#ffffff')); } grains.frustumCulled = false; grains.userData.fleeting = true; scene.add(grains); let next = 0;
  function spit(x, y, z, color, n, o) {
    if (calm) return; o = o || {};
    for (let k = 0; k < n; k++) { const d = pool[next], q = Math.random() * 6.283, s = (o.wide == null ? 1 : o.wide) * Math.random(); d.p = new V3(x + (Math.random() - 0.5) * (o.area || 0.1), y, z + (Math.random() - 0.5) * (o.area || 0.1)); d.v = new V3(Math.cos(q) * s, (o.up == null ? 2 : o.up) * (0.6 + Math.random() * 0.5), Math.sin(q) * s); d.life = d.full = o.life || 0.7; d.g = o.g == null ? 7 : o.g; d.s = (o.size || 1) * (0.7 + Math.random() * 0.6); d.floor = o.floor == null ? 0.05 : o.floor; grains.setColorAt(next, new THREE.Color(Array.isArray(color) ? color[k % color.length] : color)); next = (next + 1) % N; }
    grains.instanceColor.needsUpdate = true; touch(1);
  }
  const SPARK = ['#ffd166', '#fff2a8', '#ff8fb8', '#8fd8ff'];
  // ----- steam -----
  if (!steamMat) steamMat = new THREE.SpriteMaterial({ map: softDot(), transparent: true, depthWrite: false, opacity: 0.5 });
  const steam = { on: 0, at: new V3(), wide: 0.5, list: [] }; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(steamMat); s.visible = false; scene.add(s); steam.list.push(s); }

  // ----- a vessel with what is inside it -----
  function filled(id, data, opts) {
    opts = opts || {}; const v = vessel(id), box = { v, bits: new Map(), liq: v.hollow ? new Liquid(v) : null, tilt: 0 }; scene.add(v.root);
    const base = opts.base || null; if (base) { v.root.add(base); box.base = base; }
    box.put = function (list, level, color, drop) {
      const melted = opts.solid ? 0 : list.mexido || 0, kinds = list.map(C().jeito), flat = v.shallow && id !== 'frigideira', wet = !opts.dry && (melted > 0 || opts.wet || (!flat && kinds.some(k => k !== 'pedaco' && k !== 'granulado')));
      const n = wet ? (v.shallow ? Math.min(level, 0.62) : level) : 0; if (box.liq) box.liq.set(n, color); st.nivel = level;
      const alive = new Set(), stack = id === 'prato' && list.indexOf('pao') >= 0 && !base; let pile = opts.top || 0;
      list.forEach((ing, i) => {
        if (i < melted) return; const key = ing + i; alive.add(key); let b = box.bits.get(key);
        const y0 = wet ? box.liq.y(n) : v.prof[0][1] + 0.02, dryY = v.shallow ? (stack ? pile : opts.top || 0) : (i - melted) * 0.13;
        if (stack) pile += ing === 'pao' ? 0.2 : ing === 'alface' ? 0.13 : 0.1;
        if (!b) { const mesh = pieces(v, ing, i, kinds[i], { y: Math.max(0.3, y0), wet, stack, color: C().cor(ing), dots: opts.dots }); if (!mesh) return; b = { mesh, kind: kinds[i], i }; box.bits.set(key, b); v.root.add(mesh); if (drop) { mesh.position.y = v.rim + 1.2; b.fall = 0; } else mesh.position.y = v.id === 'espeto' ? 0 : y0 + (wet && !v.shallow ? 0 : dryY); }
        b.y = v.id === 'espeto' ? 0 : Math.max(y0 + (wet && !v.shallow ? 0 : dryY), y0); if (!drop && b.fall == null) b.mesh.position.y = b.y;
      });
      box.bits.forEach((b, k) => { if (!alive.has(k)) { v.root.remove(b.mesh); box.bits.delete(k); } }); st.pedacos = box.bits.size;
      if (opts.sugar && list.indexOf('granulado') >= 0) { opts.sugar[0].visible = false; opts.sugar[1].visible = true; }
    };
    each.push((dt, t) => {
      if (box.liq) { box.liq.update(box.tilt); if (box.turn) { box.liq.spin.visible = box.liq.level > 0.01; box.liq.spin.rotation.z = -box.turn; } }
      box.bits.forEach(b => { if (b.fall != null) { b.fall += dt / R; b.mesh.position.y = Math.max(b.y, b.mesh.position.y - b.fall * 9 * dt / R); if (b.mesh.position.y <= b.y) { b.fall = null; spit(v.root.position.x, v.root.position.y + b.y + 0.1, v.root.position.z, '#fff6e6', 6, { up: 1.6, wide: 1.2, area: 0.5 }); } } else if (box.liq && box.liq.level > 0.05 && !v.shallow && !calm) b.mesh.position.y = b.y + Math.sin(t * 2 + b.i) * 0.012; if (box.turn) b.mesh.rotation.y = -box.turn * 0.8; });
    });
    if (data) box.put(data.lista, data.nivel, data.cor); return box;
  }
  const stock = u => info.dentro(u), onFire = u => info.feito('ligar', u) && !info.feito('desligar', u);
  // what is already standing in the vessel in this recipe (pizza dough, pancake, brigadeiros...)
  function baseFor(u) {
    const r = info.receita.id;
    if (u === 'forma' && r === 'pizza') { const d = bake(group(lathe([[0.001, 0], [0.98, 0], [1.08, 0.1], [1.02, 0.2], [0.92, 0.15], [0.001, 0.12]], '#f6dcaa'), cyl(0.9, 0.9, 0.02, '#e2492f', 0, 0.12, 0, 26))); d.position.y = 0.06; return { base: d, top: 0.12 }; }
    if (u === 'prato' && r === 'brigadeiro') { const d = group(dish(r, true), dish(r)); d.position.y = 0.07; d.children[1].visible = false; return { base: d, sugar: d.children, dots: 0.08 }; }
    if (u === 'prato' && r === 'churrasco') { const d = dish(r); d.position.y = 0.07; return { base: d, top: 0.55 }; }
    if (u === 'frigideira' && info.feito('virar', u)) return { base: cake(1).root, top: 0.12, dry: true };
    return {};
  }
  function cake(done) {   // pancake or omelette in the pan
    const m = lathe([[0.001, 0], [0.9, 0], [0.97, 0.06], [0.9, 0.13], [0.001, 0.13]], '#fbe3a4'); m.material = m.material.clone(); const g = group(m), pale = new THREE.Color(info.receita.id === 'omelete' ? '#ffdf6e' : '#fbe6b4'), gold = new THREE.Color('#d9953c');
    g.position.y = 0.06; const color = k => m.material.color.lerpColors(pale, gold, clamp(k) * 0.8); color(done || 0); return { root: g, color };
  }
  let fire = null;
  function place(box, x) { main = box;   // on the counter, or on the stove when this pot is on the fire
    const u = box.v.id, hot = onFire(u); box.v.root.position.set(x || 0, 0, 0);
    if (hot || a === 'ligar' || a === 'desligar' || a === 'virar') { fire = stove(); fire.wide = u === 'panela' ? 1.03 : u === 'frigideira' ? 1.22 : 0.9; fire.root.position.x = x || 0; scene.add(fire.root); box.v.root.position.set(x || 0, u === 'grelha' ? 0.4 : fire.top, fire.z); setFire(hot ? 1 : 0); }
    return box;
  }
  function setFire(k) { fire.on = k; fire.flames.visible = k > 0.02 && main.v.id !== 'grelha'; fire.flames.scale.set(fire.wide, Math.max(0.01, k), fire.wide); steam.on = k; if (k) steam.at.set(fire.root.position.x, fire.top + 0.7, fire.z); fire.knob.rotation.y = k * -1.6; }

  const T = {
    cair(id, rect, depois) {
      const v = main.v, r = host.getBoundingClientRect(), kind = C().jeito(id), top = v.root.position.clone(); top.y += v.rim + 1.15; const ms = 620 * R;
      if (calm) { later(ms, depois); return; }
      const from = new V3(((rect.left + rect.width / 2 - r.left) / r.width) * 2 - 1, -(((rect.top + rect.height / 2 - r.top) / r.height) * 2 - 1), 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.position.distanceTo(top) * 0.8).add(cam.position);
      const s = picture('render/' + id + '.webp', 0.6), hue = C().cor(id); scene.add(s); touch(2); arms = 1;
      tween(420, f => { s.position.lerpVectors(from, top, ease(f)); s.position.y += Math.sin(f * Math.PI) * 0.5; s.scale.setScalar(mix(0.5, 1, f)); }, () => {
        const pours = kind === 'po' || kind === 'liquido' || kind === 'granulado';
        tween(620, f => { s.material.rotation = pours ? Math.sin(Math.min(1, f * 2) * Math.PI / 2) * 1.9 : 0; if (pours && f < 0.8 && Math.random() < 0.8) spit(top.x + (kind === 'po' ? 0 : -0.1), top.y - 0.3, top.z, kind === 'granulado' ? SPARK : hue, kind === 'liquido' ? 4 : 5, { up: -1.5, wide: kind === 'liquido' ? 0.08 : 0.5, area: 0.16, life: 0.5, size: kind === 'liquido' ? 1.5 : 0.8, floor: v.root.position.y + 0.1 }); if (f > 0.7) s.scale.setScalar(Math.max(0.01, (1 - f) / 0.3)); else if (!pours) s.scale.setScalar(1 - f * 0.9); }, () => { s.material.rotation = 0; scene.remove(s); arms = 0.25; });
      });
      later(ms, depois);
    },
    conteudo(list, level, color) { main.put(list, level, color, !calm); },
    girar(pr, ang) {
      touch(0.6); T.pr = pr;
      if (wash) { wash.pr = pr; wash.ang = ang; if (Math.random() < 0.3) spit(Math.cos(ang) * 0.6, 0.75, Math.sin(ang) * 0.4, ['#ffffff', '#c8f0ff'], 2, { up: 1.4, g: 3 }); return; }
      const v = main.v; main.turn = ang; const r = v.R * (v.id === 'copo' ? 0.4 : 0.52); spoon.position.set(v.root.position.x + Math.cos(ang) * r, v.root.position.y + (v.shallow ? 0.12 : 0.3), v.root.position.z + Math.sin(ang) * r); spoon.rotation.set(-0.35 + Math.sin(ang) * -0.12, 0, -0.35 - Math.cos(ang) * 0.12);
      if (info.massa) main.bits.forEach(b => b.mesh.scale.setScalar(Math.max(0.01, 1 - pr * 1.05)));
      if (Math.random() < 0.12) spit(spoon.position.x, v.root.position.y + v.rim * 0.8, spoon.position.z, '#' + main.liq.color.getHexString(), 1, { up: 2, wide: 0.5 });
    },
    limpar() { if (!wash) return; wash.pr = 0; wash.clean = true; spit(0, 0.9, 0, SPARK, 26, { up: 3.2, wide: 2, g: 5, size: 1.2 }); cheer = 1; },
    alimento(id) {
      if (food) { const old = food; tween(260, f => { old.root.position.x = f * 5; old.root.scale.setScalar(Math.max(0.01, 1 - f)); }, () => scene.remove(old.root)); }
      food = loaf(id, info.cortes + 1); st.soltas = 0; const g = food.root; food.bite = food.color; scene.add(g); g.position.set(0, 0.2 + food.r, 0.15); tween(280, f => { g.position.y = 0.2 + food.r + (1 - f) * 1.6; g.scale.setScalar(0.6 + 0.4 * f); });
      arms = 0.6; blade.x = 1.7; blade.follow = false; blocks = null; reframe();
    },
    faca(fx) { blade.x = (clamp(fx) - 0.5) * 3.6; blade.follow = true; touch(0.5); },
    cortar(n) {
      const f0 = food, k = f0.slices.length, edge = f0.slices[k - n], x = edge.userData.home.x - f0.len / k / 2, step = 0.17; st.soltas = n; blade.follow = false; blade.x = x; touch(1.2);
      const from = f0.slices.map(s => s.position.x), rot = f0.slices.map(s => s.rotation.z);
      blade.chop = 1; later(70 * R, () => { spit(x, 0.25 + f0.r, 0.15, f0.bite, 8, { up: 2.4, wide: 1.3, area: 0.3 }); });
      tween(230, f => { const e = ease(f); f0.slices.forEach((s, i) => { const loose = i - (k - n) + 1; const shift = loose > 0 ? step * loose : 0; s.position.x = mix(from[i], s.userData.home.x + shift - n * step * 0.4, e); s.rotation.z = mix(rot[i], loose > 0 ? -0.34 : 0, e); s.position.y = loose > 0 ? -0.04 * e : 0; }); });
    },
    ligar(on) {
      touch(2); if (a === 'bater') { machine.on = on; arms = on ? 0.9 : 0.25; return; }
      const from = fire.on; tween(420, f => setFire(mix(from, on ? 1 : 0, f))); if (on) spit(fire.root.position.x, 0.5, fire.z + 0.8, ['#ff9a2b', '#ffd166'], 14, { up: 2.4, wide: 1.4 });
    },
    progresso(pr) {
      T.pr = pr;
      if (machine) { touch(0.4); if (info.massa !== false) main.bits.forEach(b => b.mesh.scale.setScalar(Math.max(0.01, 1 - pr * 1.05))); if (machine.kind === 'espremedor') { main.liq.set(0.62 * pr, C().cor('laranja')); st.nivel = 0.62 * pr; } }
      if (pan) pan.color(pr * 1.1);
      if (wait) wait.progress(pr);
    },
    despejar(op) {
      const v = source.v, start = v.root.position.clone(), n1 = op.n1, tint = new THREE.Color(op.cor), c0 = new THREE.Color(op.n0 > 0 ? main.liq.color : op.cor), c1 = new THREE.Color(op.corAlvo), thick = op.grosso ? 0.13 : 0.075; let ended = false; arms = 1; touch(op.dur / 1000 + 1);
      const stream = solid(new THREE.CylinderGeometry(1, 0.8, 1, 10), '#ffffff'); stream.material = new THREE.MeshLambertMaterial({ color: tint }); stream.visible = false; scene.add(stream);
      const step = f => {
        source.tilt = pourPose(v, main.v, calm ? (f < 1 ? 0.6 : 1) : f, start); const k = clamp((f - POUR[0]) / (POUR[1] - POUR[0])), on = f > POUR[0] && f < POUR[1] + 0.03;
        main.liq.set(mix(op.n0, n1, ease(k)) * (main.v.shallow ? 0.7 : 1), '#' + c0.clone().lerp(c1, k).getHexString()); source.bits.forEach(b => b.mesh.scale.setScalar(Math.max(0.01, 1 - k * 1.2))); if (k >= 1) source.liq.set(0);
        const lip = v.root.localToWorld(v.lip.clone()), bottom = main.v.root.position.y + main.liq.y() ; stream.visible = on; if (on) { const top = lip.y + 0.02, w = thick * (k > 0.85 ? (1 - k) / 0.15 + 0.15 : 1) * (1 + Math.sin(f * 90) * 0.12); stream.scale.set(w, Math.max(0.05, top - bottom), w); stream.position.set(lip.x + 0.02, (top + bottom) / 2, lip.z); if (Math.random() < 0.5) spit(lip.x, bottom + 0.04, lip.z, op.cor, 2, { up: 1.5, wide: 0.7, floor: bottom }); }
      };
      if (calm) step(0.6); else jobs.push({ t: 0, dur: op.dur / 1000, step });
      const end = setTimeout(() => { ended = true; if (closed) return; step(1); stream.visible = false; arms = 0.25; op.aoFim(); }, op.dur);
      return () => { if (!ended) clearTimeout(end); };
    },
    virar(ms) {
      touch(2); spatula.visible = true; const g = pan.root, y = g.position.y, up = calm ? 0 : 1.7; tween(ms * 0.85 / R, f => { g.position.y = y + Math.sin(f * Math.PI) * up; g.rotation.x = f * Math.PI; if (f >= 1) { g.position.y = y + 0.12; } spatula.position.y = 0.75 + Math.sin(Math.min(1, f * 2.4) * Math.PI) * 0.5; }, () => { spit(0, 1, fire.z, SPARK, 14, { up: 2.6, wide: 1.6 }); }); later(ms * 0.4, () => { cheer = 1; });
    },
    guardar() { touch(6); if (wait) wait.start(); },
    tirar() { touch(3); if (wait) wait.end(); },
    apertar(n) { touch(1.5); dough.press(n); },
    servir(ms) { touch(3); const c = serve.lid; tween(ms * 0.8 / R, f => { c.position.y = serve.y + ease(f) * 2.2; c.position.x = ease(f) * 1.3; c.rotation.z = -f * 0.7; if (f >= 1) c.visible = false; }); steam.on = DRINKS[info.receita.id] || info.receita.id === 'salada-frutas' ? 0 : 1; steam.at.set(0, 0.9, 0); spit(0, 1.1, 0, SPARK, 30, { up: 4, wide: 2.4, g: 6, size: 1.3 }); cheer = 1; },
    festa() { cheer = 1; spit(chef.position.x, 1.9, -1.9, SPARK, 14, { up: 2.6, wide: 1.8, g: 5 }); },
    fechar() { if (closed) return; closed = true; timers.forEach(clearTimeout); hide(view); scene.remove(kitchen.room, chef); dispose(scene); grains.dispose(); if (open === T) open = null; window.removeEventListener('resize', reframe); },
    estado: st,
    // for the tests: how much of the cook's head (face, hair and hat) is in sight, and where on the screen
    rosto: () => seen(chef.userData.head, chef),
    // for the tests: where the two ends of the wall are on the picture (-1 = left edge, 1 = right edge), at the counter and at the top
    parede: () => { const v = new V3(), out = []; for (const x of [-WALL_W / 2, WALL_W / 2]) for (const y of [0, 2, 4]) out.push(v.set(x, y, -4.7).project(cam).x); for (const x of [-COUNTER_W / 2, COUNTER_W / 2]) for (const z of [COUNTER_BACK, 0, 2.1]) out.push(v.set(x, 0, z).project(cam).x); return out; },
    // for the tests: where the middle of the body of a modelled cook is, and the back edge of the top of the counter
    corpo: () => { chef.updateMatrixWorld(true); const v = new V3(); return { modelo: !!chef.userData.model, bancada: COUNTER_BACK, ossos: (chef.userData.bones || []).filter(b => ['Hips', 'Spine01', 'Head'].includes(b.name)).map(b => [b.name, b.getWorldPosition(v).z]) }; },
    // where the head is on the scene, in points of the page ([left, top, right, bottom]); cheap, for the hint hand of the page
    cabeca() { const w = host.clientWidth || 300, h = host.clientHeight || 300; chef.updateMatrixWorld(true); cam.updateMatrixWorld(); head.setFromObject(chef.userData.head); const f = flat(head); return [(f[0] + 1) / 2 * w, (1 - f[3]) / 2 * h, (f[2] + 1) / 2 * w, (1 - f[1]) / 2 * h]; }
  };

  // ---------- each step builds its own table ----------
  let main = null, source = null, wash = null, food = null, machine = null, pan = null, wait = null, dough = null, serve = null, spoon = null, spatula = null;
  const blade = { x: 1.7, chop: 0, follow: false }, data = { lista: info.lista, nivel: info.nivel, cor: info.cor };
  const vesselOf = u => { const s = stock(u); return filled(u, s, baseFor(u)); };
  if (a === 'lavar') {
    const sink = bake(group(soft(3.6, 0.5, 2.5, '#eef4f8', 0, 0, 0, 0.1))); sink.children[0].scale.y = 1; scene.add(sink);
    const water = solid(new THREE.CylinderGeometry(1, 1, 0.03, 34), '#8fd6f5'); water.scale.set(1.45, 1, 0.98); water.position.y = 0.51; const edge = ring3(1, '#c9d8e2'); edge.scale.set(1.5, 1.02, 1); edge.position.y = 0.52; scene.add(water, edge);
    scene.add(bake(group(cyl(0.11, 0.14, 1.5, '#aebccb', 0, 0.45, -1.02, 14), at(turn(cyl(0.1, 0.1, 0.9, '#aebccb', 0, 0, 0, 14), Math.PI / 2, 0, 0), 0, 1.9, -1.02), cyl(0.12, 0.1, 0.22, '#aebccb', 0, 1.7, -0.14, 14), ball(0.14, '#e84a5f', -0.42, 0.68, -1.02), ball(0.14, '#4a9be8', 0.42, 0.68, -1.02))));
    const flow = cyl(0.075, 0.09, 1.2, '#bdeaff', 0, 0.5, -0.14, 10, { transparent: true, opacity: 0.75 }); scene.add(flow);
    const items = []; const ids = p.ing.length > 1 ? p.ing.concat(p.ing.slice(0, 2)) : [p.ing[0], p.ing[0], p.ing[0]]; ids.forEach((id, i) => { const w = whole(id), q = i / ids.length * 6.283 + 0.5; w.userData.q = q; w.position.set(Math.cos(q) * 0.8, 0.78, Math.sin(q) * 0.5); scene.add(w); items.push(w); });
    const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff' }), 26); foam.frustumCulled = false; scene.add(foam); wash = { pr: 0, ang: 0 }; arms = 0.9;
    each.push((dt, t) => { items.forEach((w, i) => { const q = w.userData.q + wash.ang * 0.5; w.position.set(Math.cos(q) * 0.82, 0.8 + Math.sin(t * 3 + i) * 0.02, Math.sin(q) * 0.5 + 0.1); w.rotation.y = wash.ang * 1.4 + i; w.rotation.x = Math.sin(wash.ang * 2 + i) * 0.25; }); flow.scale.x = flow.scale.z = 1 + Math.sin(t * 22) * 0.08; const n = Math.round(wash.pr * 26); for (let i = 0; i < 26; i++) { const q = i * 2.4 + wash.ang * 0.35, r = 0.27 * Math.sqrt(i), k = i < n ? 0.7 + (i % 4) * 0.18 + Math.sin(t * 5 + i) * 0.06 : 0; M.makeScale(k, k, k).setPosition(Math.cos(q) * r, 0.98 + (i % 3) * 0.1 - r * 0.22, Math.sin(q) * r * 0.6 + 0.2); foam.setMatrixAt(i, M); } foam.instanceMatrix.needsUpdate = true; if (!calm && Math.random() < 0.4) spit(0, 0.6, -0.14, '#d6f3ff', 1, { up: 1.4, wide: 0.8 }); });
    box3 = { w: 1.8, h: 1.7, z0: -1, z1: 1.3 };
  } else if (a === 'mexer') {
    main = place(filled(p.em, { lista: info.lista, nivel: Math.max(p.em === 'frigideira' ? 0.5 : 0.5, info.nivel), cor: info.cor }, { wet: !info.lista.length || info.massa || p.em !== 'tigela' }));
    spoon = bake(group(cyl(0.055, 0.07, 1.7, '#c98a4b', 0, 0.12, 0, 10), (() => { const b = ball(0.2, '#d9a066', 0, 0.02, 0); b.scale.set(1, 1.25, 0.5); return b; })())); scene.add(spoon); main.turn = 0.01; arms = 0.9; const m0 = main; T.girar(0, 0.6); m0.turn = 0.6;
    box3 = { w: 1.4, h: Math.max(1.7, main.v.root.position.y + main.v.rim + 0.9), z0: -0.9, z1: fire ? 1.5 : 1.2 };
  } else if (a === 'cortar') {
    scene.add(bake(group(soft(4.3, 0.2, 2.3, '#d9a566', 0, 0, 0.15, 0.09), soft(3.9, 0.02, 1.95, '#e8bb80', 0, 0.19, 0.15, 0.01), ...[-0.6, 0, 0.6].map(z => box(3.7, 0.012, 0.03, '#cf9a58', 0, 0.2, z + 0.15)))));
    const knife = bake(group(soft(0.05, 0.5, 1.5, '#e4ebf2', 0, 0, 0.1, 0.02), soft(0.07, 0.1, 1.5, '#b9c5d1', 0, 0.44, 0.1, 0.02), soft(0.16, 0.24, 0.8, '#e84a5f', 0, 0.3, 1.2, 0.06))); scene.add(knife); knife.rotation.y = 0.12;
    each.push(dt => { blade.chop = Math.max(0, blade.chop - dt / (0.2 * R)); const high = 0.75 + (food ? food.r * 2 : 0.8), down = Math.sin(blade.chop * Math.PI); knife.position.x += (blade.x - knife.position.x) * (blade.chop > 0 ? 1 : Math.min(1, dt * 14)); knife.position.y = mix(high, 0.2, calm ? (blade.chop > 0 ? 1 : 0) : down); knife.position.z = 0.05; knife.rotation.x = (1 - down) * -0.22; });
    box3 = { w: 2.15, h: 1.5, z0: -0.9, z1: 1.35 };
  } else if (a === 'por') {
    main = place(vesselOf(p.u)); if (p.u === 'liquidificador') jarBase(main); (p.ing || []).forEach(id => picture('render/' + id + '.webp', 1));
    box3 = { w: Math.max(1.5, main.v.shallow ? 1.65 : 1.35), h: main.v.root.position.y + main.v.rim + 1.1, z0: -0.9, z1: fire ? 1.5 : 1.15 };
  } else if (a === 'bater') {
    machine = { on: false, kind: p.u, k: 0 };
    if (p.u === 'liquidificador') { main = filled('liquidificador', { lista: info.lista, nivel: Math.max(0.5, info.nivel), cor: info.cor }, { wet: true }); jarBase(main); const lid = bake(group(cyl(0.72, 0.7, 0.16, '#e84a5f', 0, 0, 0, 26), cyl(0.2, 0.24, 0.16, '#ffffff', 0, 0.15, 0, 16))); lid.position.y = 1.5; main.v.root.add(lid); box3 = { w: 1.5, h: 3, z0: -0.8, z1: 1.1 }; chefAside(); }
    else if (p.u === 'espremedor') {
      main = filled('espremedor', { lista: [], nivel: 0, cor: '#ff9f1a' }, { wet: true }); const j = group(cyl(0.62, 0.7, 0.1, '#ffffff', 0, 0.62, 0, 26), cone(0.36, 0.5, '#fff3d0', 0, 0.68, 0, 14)); for (let i = 0; i < 8; i++) { const r = cyl(0.03, 0.06, 0.5, '#ffe2a0', 0, 0, 0, 6), h = group(r); r.rotation.x = 0.62; r.position.set(0, 0.88, -0.2); h.rotation.y = i * Math.PI / 4; j.add(h); } main.v.root.add(bake(j));
      const half = loaf('laranja', 2), o = half.slices[0]; o.position.set(0, 0, 0); const up = group(o); up.rotation.z = -Math.PI / 2; up.scale.setScalar(0.62); const top = group(up); half.root.remove(o); top.position.y = 1.16; main.v.root.add(top); machine.top = top; main.v.root.scale.setScalar(1.3); box3 = { w: 1.6, h: 2.5, z0: -0.9, z1: 1.2 }; chefAside();
    } else {
      main = filled('tigela', { lista: info.lista, nivel: Math.max(0.45, info.nivel), cor: info.cor }, { wet: true });
      scene.add(bake(group(soft(2.3, 0.16, 1.7, '#ff8fb8', -0.35, -0.12, 0, 0.08), soft(0.62, 2.1, 0.8, '#ff8fb8', -1.55, 0, 0, 0.2), soft(2.4, 0.66, 0.86, '#ff8fb8', -0.6, 1.72, 0, 0.26), soft(0.5, 0.16, 0.88, '#ffffff', -0.2, 1.98, 0, 0.05)))); main.v.root.position.y = 0.06;
      const whisk = new THREE.Group(); for (const s of [-1, 1]) { const w = group(cyl(0.035, 0.035, 0.8, '#c4ced9', 0, 0.35, 0, 8)); for (let i = 0; i < 3; i++) { const l = torus(0.2, 0.022, Math.PI * 2, '#dfe6ee', 0, 0.14, 0); l.scale.y = 1.35; l.rotation.y = i * Math.PI / 3; w.add(l); } w.position.set(s * 0.24, 0.62, 0); whisk.add(bake(w)); } scene.add(whisk); machine.whisk = whisk; box3 = { w: 1.9, h: 2.6, z0: -0.9, z1: 1.2 }; chefAside(1.7);
    }
    each.push((dt, t) => {
      machine.k += ((machine.on ? 1 : 0) - machine.k) * Math.min(1, dt * 8); if (machine.k < 0.01) return; main.turn = (main.turn || 0) + dt * 16 * machine.k; const q = calm ? 0 : Math.sin(t * 70) * 0.018 * machine.k;
      if (machine.kind !== 'batedeira') main.v.root.position.x = q; else main.v.root.rotation.y += dt * 1.5 * machine.k;
      if (machine.top) { machine.top.rotation.y += dt * 7 * machine.k; machine.top.position.y = 1.16 - 0.16 * machine.k; if (Math.random() < 0.5) spit(0, 1.1, 0.3, '#ffb21a', 2, { up: 1.6, wide: 1.4 }); }
      if (machine.whisk) machine.whisk.children.forEach((w, i) => { w.rotation.y += dt * 18 * (i ? 1 : -1) * machine.k; });
      if (machine.kind === 'liquidificador' && !calm) main.liq.set(main.liq.level, '#' + main.liq.color.getHexString());
    });
  } else if (a === 'ligar' || a === 'desligar') {
    const u = p.em || 'panela'; main = place(u === 'grelha' ? filled('grelha') : vesselOf(u)); if (u === 'grelha') grillFood(); setFire(a === 'ligar' ? 0 : 1); if (u === 'panela' && !stock(u).lista.length) main.liq.set(0.55, info.receita.id === 'gelatina' ? '#bfe9ff' : stock(u).cor);
    box3 = { w: 1.75, h: fire.top + main.v.rim + 0.7, z0: -0.9, z1: 1.6 };
  } else if (a === 'despejar') {
    main = place(filled(p.u, data, { wet: true }), 0.8); if (!info.lista.length) main.liq.set(0, info.corFonte); const s = { lista: info.fonte, nivel: info.nivelFonte, cor: info.corFonte }; source = filled(p.de, s, { wet: true }); source.v.root.position.set(-1.3, 0, 0.1); chefAside(-1.2); arms = 0.7;
    if (p.de === 'espremedor' || p.u === 'copo') { /* small ones stand closer */ source.v.root.position.x = p.de === 'tigela' ? -1.15 : -0.95; main.v.root.position.x = 0.7; if (fire) fire.root.position.x = 0.7; }
    box3 = { w: 2.05, h: main.v.root.position.y + main.v.rim + 1.75, z0: -0.9, z1: fire ? 1.5 : 1.2 };
  } else if (a === 'virar') {
    main = place(filled(p.em, null)); setFire(1); pan = cake(0); main.v.root.add(pan.root); const s = stock(p.em), left = s.lista.slice(s.lista.mexido || 0).filter(id => C().jeito(id) === 'pedaco'); left.forEach((id, i) => { const c = pieces(main.v, id, i, 'pedaco', { y: 0.1 }); c.scale.set(0.9, 0.6, 0.9); c.position.y = 0.1; pan.root.add(c); });
    spatula = bake(group(soft(0.6, 0.04, 0.6, '#dfe6ee', 0, 0, 0, 0.02), turn(cyl(0.05, 0.05, 1.3, '#e84a5f', 0, 0, 0, 10), 0, 0, 1.1))); spatula.position.set(-1.1, 0.75, 0.3); scene.add(spatula); each.push(() => { if (Math.random() < 0.15) spit(0, 0.85, fire.z, '#fff2c0', 1, { up: 1.6, area: 1.4, size: 0.6 }); }); box3 = { w: 1.8, h: 2, z0: -0.9, z1: 1.6 };
  } else if (a === 'assar') { wait = oven(); chefAside(-1.75); } else if (a === 'gelar') { wait = fridge(); chefAside(-1.75); } else if (a === 'esperar') { wait = resting(); } else if (a === 'maos') { dough = shaping(); arms = 1; } else if (a === 'servir') { serve = serving(); }

  function ring3(r, color) { const o = torus(r, 0.05, Math.PI * 2, color, 0, 0, 0); o.rotation.x = Math.PI / 2; return group(o); }
  function turn(o, x, y, z) { o.rotation.set(x, y, z); return group(o); }
  function chefAside() { /* the place of the cook is found in reframe(), from what is on the counter */ }
  function jarBase(b) { b.v.root.position.y = 0.72; scene.add(bake(group(cyl(0.52, 0.72, 0.72, '#e84a5f', 0, 0, 0, 26), cyl(0.2, 0.2, 0.08, '#ffffff', 0, 0, 0, 16), turn(cyl(0.13, 0.13, 0.12, '#ffffff', 0, 0, 0, 16), 0, 0, 0)))); const k = turn(cyl(0.14, 0.16, 0.14, '#ffffff', 0, 0, 0, 18), 1.4, 0, 0); k.position.set(0, 0.32, 0.62); scene.add(k); }
  function grillFood() { const skins = []; for (let i = 0; i < 3; i++) { const s = bake(group(skewer(['carne', 'tomate', 'carne', 'tomate', 'carne']))); s.position.set(0, 0.84, -0.5 + i * 0.5); main.v.root.add(s); s.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); skins.push(o.material); } }); }
    const raw = new THREE.Color('#ffffff'), done = new THREE.Color('#a8764a'); main.brown = k => skins.forEach(m => m.color.lerpColors(raw, done, k)); if (info.feito('esperar', 'relogio')) main.brown(1); }
  // the food as it is before the oven or the fridge
  function goingIn() {
    const r = info.receita.id, ing = (p.ing || [])[0]; if (ing) { const s = picture('render/' + ing + '.webp', 1.3); s.position.y = 0.65; return group(s); }
    const u = DRINKS[r] ? 'copo' : r === 'salada-frutas' ? 'tigela' : r === 'brigadeiro' ? 'panela' : null; if (!u) return null; const s = stock(u), b = filled(u, { lista: s.lista, nivel: Math.max(0.5, s.nivel), cor: s.cor }, u === 'tigela' ? {} : { wet: true }); return b.v.root;
  }
  function slide(o, to, ms, done) { const from = o.position.clone(); tween(ms, f => { o.position.lerpVectors(from, to, ease(f)); o.position.y += Math.sin(f * Math.PI) * 0.18; }, done); }
  function oven() {
    const g = bake(group(soft(3.1, 0.3, 2, '#e9edf2', 0, 0, 0, 0.08), soft(3.1, 0.55, 2, '#e9edf2', 0, 1.95, 0, 0.1), soft(0.3, 1.9, 2, '#e9edf2', -1.4, 0.2, 0, 0.08), soft(0.3, 1.9, 2, '#e9edf2', 1.4, 0.2, 0, 0.08), ...[-0.9, -0.3, 0.3].map(x => ball(0.12, '#e84a5f', x, 2.22, 1.0)), box(0.6, 0.2, 0.04, '#39404d', 0.95, 2.12, 1.0))); g.position.z = -0.75; scene.add(g);
    const back = solid(new THREE.BoxGeometry(2.6, 1.7, 0.1), '#5a4038'); back.material = new THREE.MeshBasicMaterial({ color: '#4a342e' }); back.position.set(0, 1.1, -1.6); scene.add(back); const cold = new THREE.Color('#4a342e'), hot = new THREE.Color('#ff9a3d');
    const door = new THREE.Group(); door.add(bake(group(soft(2.7, 0.22, 0.12, '#cfd7e0', 0, 0, 0, 0.04), soft(2.7, 0.3, 0.12, '#cfd7e0', 0, 1.36, 0, 0.04), soft(0.24, 1.6, 0.12, '#cfd7e0', -1.23, 0, 0, 0.04), soft(0.24, 1.6, 0.12, '#cfd7e0', 1.23, 0, 0, 0.04), soft(1.9, 0.1, 0.12, '#8b94a3', 0, 1.46, 0.14, 0.04))), (() => { const w = solid(new THREE.PlaneGeometry(2.3, 1.2), '#ffcf8a', { transparent: true, opacity: 0.22, depthWrite: false }); w.position.y = 0.78; return w; })()); door.position.set(0, 0.28, 0.3); door.rotation.x = 1.5; scene.add(door);
    const tray = new THREE.Group(), d = dish(info.receita.id); if (d.userData.topping) d.userData.topping.visible = false; d.position.y = 0.09; tray.add(bake(group(soft(2.3, 0.08, 1.5, '#8b94a3', 0, 0, 0, 0.03))), d); tray.position.set(0, 0.42, 0.95); scene.add(tray); const inside = new V3(0, 0.55, -0.75), out = new V3(0, 0.42, 0.95); let lit = 0;
    each.push((dt, t) => { back.material.color.lerpColors(cold, hot, lit * (0.85 + Math.sin(t * 5) * 0.15)); }); box3 = { w: 1.75, h: 2.5, z0: -1.2, z1: 1.6 };
    return { start() { slide(tray, inside, 420, () => tween(300, f => { door.rotation.x = 1.5 * (1 - ease(f)); lit = f; })); }, progress(k) { touch(0.5); d.userData.brown(k); if (!calm) d.scale.y = 0.8 + 0.2 * k + Math.sin(k * 30) * 0.008; }, end() { tween(300, f => { door.rotation.x = 1.5 * ease(f); lit = 1 - f * 0.7; }, () => slide(tray, out, 380, () => { steam.on = 1; steam.at.set(0, 1.1, 0.95); spit(0, 1, 1, SPARK, 20, { up: 3, wide: 1.8 }); cheer = 1; })); } };
  }
  function fridge() {
    const g = bake(group(soft(2.4, 0.2, 1.7, '#dff1fb', 0, 0, 0, 0.06), soft(2.4, 0.2, 1.7, '#dff1fb', 0, 2.7, 0, 0.06), soft(0.2, 2.8, 1.7, '#dff1fb', -1.1, 0.05, 0, 0.06), soft(0.2, 2.8, 1.7, '#dff1fb', 1.1, 0.05, 0, 0.06), glow(box(2.1, 2.6, 0.1, '#f2fbff', 0, 0.15, -0.75)), box(2, 0.05, 1.3, '#a9d8ef', 0, 1.75, -0.05), ball(0.2, '#e84a5f', -0.6, 2.0, -0.2), ball(0.2, '#7bc950', -0.15, 2.0, -0.2), cyl(0.17, 0.2, 0.6, '#ffffff', 0.5, 1.8, -0.2, 14), cyl(0.09, 0.09, 0.12, '#4a9be8', 0.5, 2.4, -0.2, 12))); g.position.z = -0.75; scene.add(g);
    const door = new THREE.Group(); door.add(bake(group(soft(2.4, 2.85, 0.2, '#eaf7ff', 1.2, 0.02, 0, 0.08), soft(0.1, 0.9, 0.12, '#8b94a3', 2.16, 1.2, 0.16, 0.04), ball(0.12, '#ff8fb8', 0.8, 2.1, 0.12), ball(0.12, '#ffd166', 1.15, 1.8, 0.12), soft(0.6, 0.46, 0.03, '#ffffff', 1.3, 1.95, 0.1, 0.01)))); door.position.set(-1.2, 0, 0.2); door.rotation.y = -1.9; scene.add(door);
    const it = goingIn() || new THREE.Group(); scene.add(it); const out = new V3(0.35, 0, 1.2), inside = new V3(0.1, 0.2, -0.7); it.position.copy(out); box3 = { w: 1.75, h: 2.95, z0: -1, z1: 1.5 };
    const cold = n => spit(0.1, 0.9, 0.3, ['#ffffff', '#c8ecff'], n, { up: 0.9, wide: 1.4, g: -0.3, life: 1.1, area: 1.4 });
    return { start() { cold(12); slide(it, inside, 420, () => tween(320, f => { door.rotation.y = -1.9 * (1 - ease(f)); })); }, progress() { touch(0.5); if (Math.random() < 0.5) cold(2); }, end() { tween(320, f => { door.rotation.y = -1.9 * ease(f); }, () => { cold(16); slide(it, out, 380, () => { cheer = 1; }); }); } };
  }
  function resting() {   // dough growing in the bowl, or the pan (or the grill) on the fire, beside the clock
    const hot = ['panela', 'grelha', 'frigideira'].filter(onFire)[0]; let grow = null;
    if (hot) { main = place(hot === 'grelha' ? filled('grelha') : vesselOf(hot), -0.55); if (hot === 'grelha') grillFood(); if (main.liq && main.liq.level < 0.3) main.liq.set(0.55, info.receita.id === 'gelatina' ? '#bfe9ff' : stock(hot).cor); }
    else { main = filled('tigela'); main.v.root.position.x = -0.6; grow = ball(0.8, '#f6e3bd', 0, 0.45, 0); grow.scale.set(1, 0.6, 1); main.v.root.add(grow); }
    const c = alarmClock(); c.root.position.set(1.45, 1.05, 0.35); c.root.rotation.y = -0.3; scene.add(c.root); let ring = 0; box3 = { w: 2.15, h: 2, z0: -0.9, z1: hot ? 1.5 : 1.2 };
    each.push((dt, t) => { if (ring > 0) { ring -= dt; c.root.rotation.z = calm ? 0 : Math.sin(t * 50) * 0.12; } else c.root.rotation.z = 0; if (hot && main.liq && Math.random() < 0.3) spit(main.v.root.position.x, main.v.root.position.y + main.liq.y(), fire.z, '#ffffff', 1, { up: 1.3, area: 1.2, wide: 0.2, life: 0.35 }); });
    return { start() {}, progress(k) { touch(0.5); c.big.rotation.z = -k * Math.PI * 6; c.small.rotation.z = -k * Math.PI / 2; if (main.brown) main.brown(k); if (grow) { grow.scale.set(1 + 0.22 * k, 0.6 + 0.6 * k, 1 + 0.22 * k); grow.position.y = 0.45 + 0.22 * k; } }, end() { ring = 0.7; cheer = 1; } };
  }
  function shaping() {
    const r = info.receita.id, color = r === 'brigadeiro' ? '#5a3219' : r === 'cookies' ? '#e2b478' : r === 'pao-queijo' ? '#f8dc8c' : '#f6e3bd', n = info.toques; let squash = 0;
    each.push(dt => { squash = Math.max(0, squash - dt * 4 / R); });
    if (r === 'sanduiche') { const s = dish(r); s.scale.setScalar(1.25); scene.add(s); s.position.y = 0.12; scene.add(vessel('prato').root); let k = 0; each.push(() => { const f = Math.sin(squash * Math.PI) * 0.16; s.scale.set(1.25 + f, 1.25 * (1.18 - k * 0.18) - f, 1.25 + f); }); box3 = { w: 1.6, h: 1.8, z0: -0.9, z1: 1.2 }; return { press(i) { squash = 1; k = i / n; } }; }
    const lump = ball(0.8, color, 0, 0, 0), floor = cyl(1.9, 1.9, 0.04, '#fffaf0', 0, 0, 0, 34); floor.scale.set(1, 1, 0.72); floor.castShadow = false; scene.add(floor, lump);
    if (r === 'pizza') {   // knead, and the second time open it into a disc
      const flat = info.feito('esperar', 'relogio'); let k = 0, now = 0; each.push(dt => { now += (k - now) * Math.min(1, dt * 10 / R); const f = Math.sin(squash * Math.PI) * 0.22, w = flat ? 1 + now * 0.85 : 1; lump.scale.set(w + f, (flat ? 0.8 - now * 0.66 : 0.8) - f * (flat ? 0.2 : 1), w + f * 0.6); lump.position.y = lump.scale.y * 0.8; lump.rotation.y = now * 2; }); box3 = { w: 1.9, h: 1.4, z0: -0.9, z1: 1.3 };
      return { press(i) { squash = 1; k = i / n; spit(0, 0.5, 0, '#fffaf0', 12, { up: 1.8, wide: 2, area: 1.2 }); } };
    }
    lump.position.x = -1; floor.position.x = -1; floor.scale.set(0.62, 1, 0.55); const tray = bake(group(soft(2.1, 0.1, 1.9, '#9aa5b3', 1.05, 0, 0.1, 0.04))); scene.add(tray); let size = 1; box3 = { w: 2.15, h: 1.5, z0: -0.9, z1: 1.35 };
    each.push(() => { const f = Math.sin(squash * Math.PI) * 0.2; lump.scale.set(size + f, size * 0.82 - f, size + f); lump.position.y = lump.scale.y * 0.8; });
    return { press(i) { squash = 1; size = 1 - i / n * 0.72; const b = ball(0.3, color, 0, 0, 0), to = new V3(0.5 + ((i - 1) % 2) * 1.05, r === 'cookies' ? 0.2 : 0.38, -0.45 + Math.floor((i - 1) / 2) * 0.58), from = new V3(-0.7, 0.9, 0.2); if (i === n) to.x = 1.02; scene.add(b); tween(420, f => { b.position.lerpVectors(from, to, ease(f)); b.position.y += Math.sin(f * Math.PI) * 0.7; b.rotation.x = f * 6; const s = 0.6 + 0.4 * f; b.scale.set(s, r === 'cookies' ? s * mix(1, 0.42, clamp(f * 3 - 2)) : s, s); }); spit(-1, 1, 0, '#fff6e6', 5, { up: 1.5 }); } };
  }
  function serving() {
    const r = info.receita.id, drink = DRINKS[r], g = new THREE.Group(); scene.add(g);
    if (drink) { const s = stock('copo'), b = filled('copo', { lista: s.lista, nivel: 0.86, cor: s.lista.length ? s.cor : info.receita.cor }, { wet: true }); b.v.root.scale.setScalar(1.25); if (r !== 'gelatina') { const straw = cyl(0.05, 0.05, 1.5, '#ff6b81', 0.14, 0.2, 0, 10); straw.rotation.z = -0.2; b.v.root.add(straw); } g.add(vessel('prato').root); b.v.root.position.y = 0.08; }
    else if (r === 'salada-frutas') { const s = stock('tigela'), b = filled('tigela', { lista: s.lista, nivel: 0.4, cor: s.cor }, {}); b.v.root.position.y = 0.08; g.add(vessel('prato').root); }
    else { const pl = vessel('prato'), d = dish(r); { const b = new THREE.Box3().setFromObject(d), wide = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z); d.scale.setScalar(Math.min(0.95, 1.13 / wide, 1.05 / b.max.y)); } d.userData.brown(info.feito('assar', 'forno') ? 1 : 0.15); pl.root.scale.setScalar(1.15); d.position.y = 0.1; g.add(pl.root, d); }
    const tall = drink ? 1.95 : 1.35, lid = new THREE.Group(), dome = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * Math.PI / 2; dome.push([Math.pow(Math.max(0, Math.cos(q)), drink ? 0.75 : 0.55) * 1.36 + 0.001, Math.pow(Math.sin(q), 0.8) * tall]); } lid.add(lathe(dome, '#cfd9e4', { side: THREE.DoubleSide }), bake(group((() => { const t = torus(1.36, 0.05, Math.PI * 2, '#f4f8fc', 0, 0.02, 0); t.rotation.x = Math.PI / 2; return t; })(), ball(0.15, '#ffd166', 0, tall + 0.1, 0)))); lid.position.y = 0.16; scene.add(lid);
    box3 = { w: 1.7, h: tall + 0.4, z0: -1, z1: 1.3 }; return { lid, y: 0.16 };
  }

  // ---------- camera: the table and the whole head of the cook, with nothing in front of it (spec mao-na-massa-nada-tapa-nada.md, R1 to R4) ----------
  // What could stand between the camera and the head: every thing on the counter as it is now, and the places the things of
  // this step move to (the jar that pours, the lid that goes up, the knife, the door of the fridge). Boxes of the world.
  let blocks = null;
  function blockers() {
    const list = [], skip = new Set([kitchen.room, chef, grains].concat(steam.list)), b = new THREE.Box3(); scene.updateMatrixWorld(true);
    scene.children.forEach(o => { if (skip.has(o) || o.isLight || o.isSprite) return; b.setFromObject(o); if (!b.isEmpty()) list.push(b.clone()); });
    const span = (x0, y0, z0, x1, y1, z1) => list.push(new THREE.Box3(new V3(x0, y0, z0), new V3(x1, y1, z1)));
    const above = (v, up, wide) => { const q = v.root.position, r = v.R + (wide || 0); span(q.x - r, q.y, q.z - r, q.x + r, q.y + up, q.z + r); };
    if (a === 'cortar') span(-2, 0.2, -0.7, 2, 1.35 + (food ? food.r : 0.45) * 2, 1.65);
    else if (a === 'lavar') span(-1.4, 0.4, -0.7, 1.4, 1.5, 1.1);
    else if (a === 'por') above(main.v, main.v.rim + 1.5);
    else if (a === 'mexer') above(main.v, 2.2, 0.5);
    else if (a === 'virar') above(main.v, 2.5, 0.25);
    else if (a === 'maos' && info.receita.id !== 'pizza' && info.receita.id !== 'sanduiche') span(-1.3, 0, -0.85, 2.15, 1.95, 1.05);
    else if (a === 'assar') span(-1.4, 0.28, 0.15, 1.4, 2.1, 0.5);
    else if (a === 'gelar') span(-2.05, 0, 0.1, 1.25, 2.95, 2.65);
    else if (a === 'servir') { const l = new THREE.Box3().setFromObject(serve.lid).expandByScalar(0.3); for (const f of [0.25, 0.5, 0.75, 1]) list.push(l.clone().translate(new V3(1.3 * f, 2.2 * f, 0))); }
    else if (a === 'despejar') { const v = source.v, start = v.root.position.clone(), z = v.root.rotation.z; for (const f of [0.24, 0.38, 0.5, 0.62, 0.74, 0.84, 0.92]) { pourPose(v, main.v, f, start); v.root.updateMatrixWorld(true); list.push(new THREE.Box3().setFromObject(v.root)); } v.root.position.copy(start); v.root.rotation.z = z; v.root.updateMatrixWorld(true); }
    return list;
  }
  const head = new THREE.Box3(), corner = new V3();
  const corners = b => { const l = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) l.push(new V3(x, y, z)); return l; };
  const flat = b => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; corners(b).forEach(q => { corner.copy(q).project(cam); x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y); }); return [x0, y0, x1, y1]; };
  function reframe() {
    if (closed) return; const w = host.clientWidth || 300, h = host.clientHeight || 300, base = [], b = box3, taken = info.ocupado(), low = clamp(taken.baixo / h), el = w > h * 1.5 ? 0.5 : 0.62;
    for (const x of [-b.w, b.w]) for (const z of [b.z0, b.z1]) for (const y of [0, b.h]) base.push(new V3(x, z === b.z1 ? Math.min(y, 0.5) : y, z));
    // the instruction of the page sits at the top of the scene: the hat stays below it
    const room = { left: 0.03 + Math.min(0.1, (taken.esq || 0) / w), right: Math.min(0.4, 0.03 + taken.lado / w), top: Math.min(0.3, Math.max(46, (taken.cima || 0) + 10) / h), bottom: Math.min(0.5, low + 0.02) };
    if (!blocks) blocks = blockers();
    // the cook at x, the camera at this height: true when no box is in front of the head
    const stand = (x, up) => {
      chef.position.x = x; chef.position.y = FLOOR; chef.position.z = back; chef.rotation.y = Math.max(-0.45, Math.min(0.45, -x * 0.16)); chef.updateMatrixWorld(true); head.setFromObject(chef.userData.head); head.max.y += calm ? 0.06 : 0.3;
      frame(cam, base.concat(corners(head)), 0, up, room); cam.updateMatrixWorld(); const f = flat(head);
      const hit = q => Math.min(f[2], q[2]) - Math.max(f[0], q[0]) > -0.02 && Math.min(f[3], q[3]) - Math.max(f[1], q[1]) > -0.02;
      // things of the page that float over the scene (points of the scene, y down) must not be over the head either
      if ((taken.sobre || []).some(q => hit([q[0] / w * 2 - 1, 1 - q[3] / h * 2, q[2] / w * 2 - 1, 1 - q[1] / h * 2]))) return false;
      return !blocks.some(k => hit(flat(k)));
    };
    // first behind the counter, with the camera a little higher if that is enough; then beside the things, on the nearer side
    const place = () => { for (const up of [el, el + 0.1, el + 0.2]) if (stand(0, up)) return; for (let d = 0.8; d <= 6; d += 0.2) for (const side of [-1, 1]) if (stand(side * d, el)) return; };
    // the head of a modelled cook is smaller than the head of the toy one: where the picture leaves it under a fifth of the
    // smaller side of the scene, he grows around the height of his head (never shrinks), and the place is found again
    chef.scale.setScalar(SIZE0); chef.position.y = FLOOR = FLOOR0; chef.updateMatrixWorld(true); head.setFromObject(chef.userData.head); const eye = (head.min.y + head.max.y) / 2;
    // a modelled cook stands behind the counter: the middle of his body (hips, chest, head) stays clear of the back edge of its
    // top, or he looks like a bust resting on it. The cook built in code stays where he always was.
    const mid = new V3(), behind = () => {
      if (!chef.userData.model) return; chef.position.set(0, FLOOR, -2.35); chef.rotation.y = 0; chef.updateMatrixWorld(true); let z = -9;
      chef.userData.bones.forEach(b => { if (b.name === 'Hips' || b.name === 'Spine01' || b.name === 'Head') z = Math.max(z, b.getWorldPosition(mid).z); });
      back = COUNTER_BACK - BEHIND - (z + 2.35);
    };
    // the box of a head with a skeleton is looser than the head itself: how much is counted once, on the picture
    let share = 1;
    for (let g = 1; ; g += 0.06) {
      chef.scale.setScalar(SIZE0 * g); FLOOR = eye - g * (eye - FLOOR0); behind(); place(); if (!chef.userData.model || open !== T) break;
      head.setFromObject(chef.userData.head); const f = flat(head), boxed = (f[3] - f[1]) / 2 * h;
      if (g === 1) { const real = seen(chef.userData.head, chef); if (!real || !real.box || real.cut) break; share = (real.box[3] - real.box[1]) / boxed; }
      if (g >= 1.5 || boxed * share >= Math.min(w, h) * HEAD_SHARE) break;
    }
  }
  function update(dt, t) {
    clock = t; st.quadros++;
    for (let i = jobs.length - 1; i >= 0; i--) { const j = jobs[i]; j.t += dt; const f = Math.min(1, j.t / j.dur); j.step(f); if (f >= 1) { jobs.splice(jobs.indexOf(j), 1); if (j.done) j.done(); } }
    each.forEach(f => f(dt, t));
    let changed = false; pool.forEach((d, i) => { if (d.life <= 0) return; changed = true; d.life -= dt; if (d.life <= 0) { grains.setMatrixAt(i, hidden); return; } d.v.y -= d.g * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < d.floor) { d.p.y = d.floor; d.v.multiplyScalar(0); } const s = d.s * Math.min(1, d.life / d.full * 2.5); M.makeScale(s, s, s).setPosition(d.p); grains.setMatrixAt(i, M); }); if (changed) grains.instanceMatrix.needsUpdate = true;
    steam.list.forEach((s, i) => { s.visible = steam.on > 0.1 && !calm; if (!s.visible) return; const f = (t * 0.45 + i / 6) % 1; s.position.set(steam.at.x + Math.sin(t + i * 2) * 0.12 + (i % 3 - 1) * 0.35, steam.at.y + f * 1.3, steam.at.z); s.scale.setScalar(Math.sin(f * Math.PI) * 0.75 + 0.01); });
    if (fire && fire.on > 0.02) { fire.flames.scale.y = fire.on * (calm ? 1 : 0.85 + Math.sin(t * 17) * 0.12); fire.flames.rotation.y = calm ? 0 : Math.sin(t * 9) * 0.05; }
    const u = chef.userData; cheer = Math.max(0, cheer - dt / 1.1); armsNow += (arms - armsNow) * Math.min(1, dt * 7); const j = calm ? 0 : Math.abs(Math.sin(cheer * Math.PI * 2)) * 0.22 * (cheer > 0 ? 1 : 0);
    chef.position.y = FLOOR + j; u.arms.forEach((m, i) => { m.rotation.x = cheer > 0 ? -2.7 : -1.2 * armsNow + Math.sin(t * 2.2 + i) * 0.05; m.rotation.z = (i ? 1 : -1) * (cheer > 0 ? 0.4 : 0.22); }); u.head.rotation.z = Math.sin(t * 1.3) * 0.04; u.head.rotation.x = -0.34;
  }
  view = { host, scene, camera: cam, shadows: 'live', update, resize: reframe, busy: () => jobs.length > 0 || clock < busyUntil || !!(machine && machine.k > 0.02) };
  open = T; show(view); reframe(); window.addEventListener('resize', reframe); return T;
}

// for the tests: where the stream leaves the lip, and how far from the middle of the mouth it falls
function medirDespejo(de, para) {
  const s = vessel(de), t = vessel(para), start = new V3(-1.3, 0, 0.1), out = []; t.root.position.x = 0.8;
  for (let f = POUR[0]; f <= POUR[1]; f += 0.04) { pourPose(s, t, f, start); s.root.updateMatrixWorld(true); const l = s.root.localToWorld(s.lip.clone()); out.push({ fora: Math.hypot(l.x - t.root.position.x, l.z - t.root.position.z), boca: t.R, alto: l.y - t.rim }); }
  return out;
}
const pedacosDe = list => list.slice(list.mexido || 0).filter(id => C().jeito(id) === 'pedaco').length;
window.addEventListener('cozinha-look', () => { kitchen = null; });   // new clothes
window.Steps3D = { suportado: supported, abrir, estado: () => open && Object.assign({}, open.estado), rosto: () => open && open.rosto(), cabeca: () => open && open.cabeca(), corpo: () => open && open.corpo(), parede: () => open && open.parede(), medirDespejo, pedacosDe };
