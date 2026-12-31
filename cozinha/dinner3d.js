/* Mão na Massa — the family eating what the child cooked, in 3D (spec docs/specs/mao-na-massa-mesa-3d.md).
   Dinner3D.abrir(host, info) lays the table: info = { pessoas: [ids], receita, calmo, ritmo, aoPedir(id), aoPosicionar(list) }.
   It returns { servir(id), foto(w, h), fechar }. The names and the touch areas are ordinary buttons of the page (app.js), placed by
   aoPosicionar. Nothing is won or lost here: whoever finishes asks for more, and a tap serves. */
import { THREE, supported, box, soft, cyl, ball, cone, torus, group, glow, bake, dispose, light, frame, show, hide, still, seen } from './stage3d.js';
import { relative } from './family3d.js';
import { posing } from './characters3d.js';
import { dish, lathe, DRINKS } from './food3d.js';
import { vessel, Liquid } from './vessels3d.js';

const V3 = THREE.Vector3, ease = f => f * f * (3 - 2 * f), clamp = f => Math.max(0, Math.min(1, f)), DOWN = new V3(0, -1, 0);
const TOP = 1, REACH = 0.78, ASIDE = 0.44, BITES = 6, SIZE = { mamae: 1.02, papai: 1.08, 'vovo-a': 1, 'vovo-o': 1.02, eu: 0.9, irmao: 0.9, irma: 0.88, bebe: 0.76 };
let open = null, room = null;

function dining() {
  const g = new THREE.Group();
  g.add(box(30, 0.2, 22, '#d9a066', 0, -0.2, 2)); for (let i = -9; i <= 9; i++) g.add(box(0.03, 0.02, 22, '#c08a52', i * 1.1, 0, 2));
  g.add(cyl(4.3, 4.3, 0.03, '#ff9f7a', 0, 0.005, 1.4, 48), cyl(3.9, 3.9, 0.03, '#ffe3c4', 0, 0.02, 1.4, 48));
  g.add(box(30, 9, 0.2, '#ffe2b8', 0, 0, -2.7), box(30, 1.25, 0.1, '#6cbab0', 0, 0, -2.56), box(30, 0.1, 0.16, '#ffffff', 0, 1.25, -2.54));
  for (let i = -8; i <= 8; i++) g.add(box(0.05, 1.25, 0.04, '#5aa9a0', i * 0.95, 0, -2.5));
  // window with the garden, pictures and shelf
  for (const s of [-1, 1]) {
    g.add(soft(1.9, 1.8, 0.14, '#ffffff', s * 2.75, 1.75, -2.55, 0.05), glow(box(1.62, 1.52, 0.04, '#aee3ff', s * 2.75, 1.89, -2.48)), glow(box(1.62, 0.42, 0.05, '#8fd07a', s * 2.75, 1.89, -2.475)), box(0.07, 1.52, 0.08, '#ffffff', s * 2.75, 1.89, -2.45), box(1.62, 0.07, 0.08, '#ffffff', s * 2.75, 2.65, -2.45));
    for (const k of [-1, 1]) g.add(soft(0.36, 2.0, 0.16, '#ff8fb8', s * 2.75 + k * 0.98, 1.65, -2.42, 0.07)); g.add(soft(2.4, 0.14, 0.2, '#e86a98', s * 2.75, 3.58, -2.42, 0.05));
  }
  // little flags across the wall
  const F = ['#e84a3c', '#ffc93c', '#2bb673', '#3aa0e8', '#ff5e9c', '#8e6bff'];
  for (let i = 0; i < 25; i++) { const x = -6 + i * 0.5, y = 4.15 - Math.cos((x % 3) / 3 * Math.PI) * 0.05 - Math.abs(Math.sin(x * 0.52)) * 0.3, c = cone(0.2, 0.36, F[i % 6], 0, 0, 0, 3), h = group(c); c.rotation.x = Math.PI; c.scale.z = 0.2; h.position.set(x, y, -2.4); g.add(h); }
  return bake(g, { cast: false });
}

// where each one sits: one or two at the head (the child always there), the others on both sides
function seats(ids) {
  const n = ids.length, back = n % 2 ? 1 : 2, rows = (n - back) / 2, W = rows === 2 || back === 2 ? 3.3 : 3, D = rows === 2 ? 4 : rows === 1 ? 2.5 : 2.4, list = [];
  ids.forEach((id, i) => {
    if (i < back) list.push({ id, x: back === 1 ? 0 : (i ? 0.68 : -0.68), z: -0.32, yaw: 0, head: 0 });
    else { const k = i - back, s = k % 2 ? 1 : -1, row = Math.floor(k / 2); list.push({ id, x: s * (W / 2 + 0.3 + row * 0.12), z: rows === 1 ? 1.1 : 0.92 + row * 1.85, yaw: -s * 1.2, head: s * 0.72, near: rows === 2 && row === 1 }); }
  });
  return { list, W, D };
}
function chair(p, baby) {
  const c = baby ? '#ffffff' : '#c98a4b', g = group(soft(0.86, 0.1, 0.8, c, 0, 0.5, 0, 0.04), soft(0.86, baby ? 1.0 : 0.86, 0.1, c, 0, 0.74, -0.42, 0.05), soft(0.6, 0.12, 0.12, baby ? '#ff8fb8' : '#e0a868', 0, 1.3, -0.4, 0.04));
  for (const x of [-0.36, 0.36]) for (const z of [-0.36, 0.34]) g.add(cyl(0.05, 0.05, z < 0 ? 0.9 : 0.52, c, x, 0, z, 8));
  g.position.set(p.x, 0, p.z); g.rotation.y = p.yaw; return g;
}
const fork = a => { a.add(cyl(0.022, 0.022, 0.26, '#b9c6d6', 0, -0.66, 0, 8), soft(0.12, 0.05, 0.035, '#b9c6d6', 0, -0.69, 0, 0.01)); for (const x of [-0.045, 0, 0.045]) a.add(box(0.018, 0.12, 0.02, '#b9c6d6', x, -0.79, 0)); };
const FORK = 0.78, HAND = 0.44;
// a modelled person is already of its own size (the father taller than the baby): one measure for all of them at the table
const MODELLED = 0.9;

function abrir(host, info) {
  if (open) open.fechar();
  const rec = info.receita, drink = !!DRINKS[rec.id] && rec.id !== 'gelatina', calm = info.calmo, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80), S = seats(info.pessoas), st = { quadros: 0, fotos: 0 };
  scene.background = new THREE.Color('#ffe2b8');
  const sun = light(scene, 5, { floor: '#e8c9a0' }); sun.shadow.mapSize.set(1024, 1024); sun.target.position.set(0, 0, 1); scene.add(sun.target);
  if (!room) room = dining(); scene.add(room);
  let closed = false, view = null;

  // ----- the table -----
  const still0 = new THREE.Group(), mid = S.D > 3 ? 2.12 : 1.56, cz = S.D / 2;
  still0.add(soft(S.W, 0.1, S.D, '#ffffff', 0, TOP - 0.1, cz, 0.05), soft(S.W + 0.06, 0.34, S.D + 0.06, '#ff7a6b', 0, TOP - 0.42, cz, 0.05), soft(0.86, 0.02, S.D + 0.02, '#ffd9a0', 0, TOP - 0.012, cz, 0.005));
  for (const x of [-1, 1]) for (const z of [0.25, S.D - 0.25]) still0.add(cyl(0.1, 0.08, TOP - 0.3, '#a8692f', x * (S.W / 2 - 0.25), 0, z, 12));
  const flat = (r, y, c) => cyl(r, r * 0.86, 0.035, c, 0, y, 0, 26), plate = () => { const e = torus(0.31, 0.018, Math.PI * 2, '#7fc6ee', 0, TOP + 0.04, 0); e.rotation.x = Math.PI / 2; return group(flat(0.32, TOP + 0.004, '#f4f8fc'), e); };
  const people = S.list.map((p, i) => {
    const arms = drink ? null : fork, c = relative(p.id, { hold: arms }), u = c.userData, k = u.model ? MODELLED : SIZE[p.id] || 1, fwd = new V3(Math.sin(p.yaw), 0, Math.cos(p.yaw));
    c.scale.setScalar(k); c.position.set(p.x, TOP + 0.34 - u.arms[0].position.y * k, p.z); c.rotation.y = p.yaw; u.head.rotation.y = p.head; u.shadow.visible = false;
    u.legs.forEach(l => { if (p.yaw) l.rotation.x = -1.5; else l.visible = false; }); scene.add(c);
    still0.add(chair(p, p.id === 'bebe'));
    const at = new V3(p.x, TOP + 0.05, p.z).addScaledVector(fwd, REACH); if (drink && !p.yaw) { at.x += (p.x < -0.01 ? -1 : 1) * ASIDE; at.z += 0.2; }   // a glass in front of who faces the camera would hide the chest
    const pl = plate(); pl.position.set(at.x, 0, at.z); still0.add(pl);
    const mouth = ball(0.075, '#8f2636', 0, p.id === 'bebe' ? -0.14 : -0.13, 0.4); mouth.scale.set(1, 0.2, 0.5); mouth.castShadow = false; u.head.add(mouth);
    // a modelled face has its own mouth, painted: the mouth of the table opens over it, of its size
    if (u.mouth) { mouth.position.copy(u.mouth); mouth.position.z -= 0.035; mouth.scale.set(u.r / 0.42, 0.2, 0.5); }
    return { id: p.id, c, u, k, at, mouth, yaw: p.yaw, near: !!p.near, turn: p.head, left: 1, bites: 0, t: -0.4 - i * 0.37, asks: false, coming: 0, cheer: 0, food: null };
  });
  if (S.D > 3 && S.list[1].yaw === 0) still0.add(cyl(0.12, 0.09, 0.26, '#8fd8ff', 0, TOP, 0.62, 14), ...[0, 1, 2, 3, 4].map(i => ball(0.1, ['#ff5e9c', '#ffd34d', '#ffffff', '#ff8a3d', '#8e6bff'][i], Math.cos(i * 1.26) * 0.12, TOP + 0.36 + (i % 2) * 0.07, 0.62 + Math.sin(i * 1.26) * 0.12)));
  bake(still0); scene.add(still0);

  // ----- the food: the big dish in the middle and one helping each -----
  const fit = (o, wide, tall) => { const b = new THREE.Box3().setFromObject(o), w = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z); o.scale.setScalar(Math.min(wide / w, tall / b.max.y)); return o; };
  const liquids = [];
  function glass(level) { const v = vessel('copo'), l = new Liquid(v); l.set(level, rec.cor); const g = group(v.root); g.userData.set = n => l.set(n * level, rec.cor); liquids.push(l); return g; }
  const main = new THREE.Group(); main.position.set(0, TOP, mid); scene.add(main);
  let make;   // one helping, standing on y = 0
  if (DRINKS[rec.id]) { const jug = glass(0.86); jug.scale.setScalar(S.list.length % 2 ? 0.5 : 0.7); jug.position.y = 0.05; main.add(jug); make = () => { const g = glass(0.86); g.scale.setScalar(drink ? 0.33 : 0.34); return g; }; }
  else {
    const base = dish(rec.id); base.userData.brown(rec.passos.some(p => p.a === 'assar') ? 1 : 0.15); fit(base, 0.62, 0.72); base.position.y = 0.06; main.add(base);
    if (rec.id === 'salada-frutas') { const b = vessel('tigela'); b.root.scale.setScalar(base.scale.x * 1.05); b.root.position.y = 0.05; main.add(b.root); }
    make = () => { const g = base.clone(); g.scale.multiplyScalar(0.4); g.position.set(0, 0, 0); if (rec.id === 'salada-frutas') g.position.y = -0.58 * g.scale.x; return group(g); };
  }
  const tray = bake(group(cyl(0.78, 0.7, 0.05, '#ffffff', 0, 0, 0, 36), (() => { const r = torus(0.78, 0.028, Math.PI * 2, '#ffc93c', 0, 0.05, 0); r.rotation.x = Math.PI / 2; return r; })())); main.add(tray);
  people.forEach(p => { p.food = make(); p.food.traverse(o => { o.castShadow = false; }); p.food.position.copy(p.at); scene.add(p.food); });

  // ----- moving -----
  const tmp = new V3(), dir = new V3();
  function mouthAt(p, out) { return p.u.head.localToWorld(p.u.mouth ? out.copy(p.u.mouth) : out.set(0, -0.13, 0.44)); }
  // point the right arm to a place of the scene; the arm grows a little to get there, as in cartoons
  function aim(p, where, long) { const a = p.u.arms[1]; dir.copy(where); p.c.worldToLocal(dir); dir.sub(a.position); const d = dir.length(); a.quaternion.setFromUnitVectors(DOWN, dir.normalize()); a.scale.set(1, d / (long + (p.u.more || 0)), 1); }
  function tip(p) { return p.u.arms[1].localToWorld(new V3(0, -FORK - 0.07 - (p.u.more || 0), 0)); }
  const dig = p => new V3(p.at.x - Math.sin(p.yaw) * 0.08, p.at.y + 0.08, p.at.z - Math.cos(p.yaw) * 0.08);
  function place(p, q) {   // q: moment of the bite (0 to 1)
    const up = q < 0.18 ? 0 : q < 0.42 ? ease((q - 0.18) / 0.24) : q < 0.58 ? 1 : q < 0.84 ? 1 - ease((q - 0.58) / 0.26) : 0; p.up = up;
    p.u.head.rotation.x = 0.06 - 0.12 * up; p.c.updateMatrixWorld(true);
    const m = mouthAt(p, tmp).clone();
    if (drink) {
      const rest = p.at, to = m.clone().add(new V3(Math.sin(p.yaw) * 0.12, -0.4, Math.cos(p.yaw) * 0.12)); p.food.position.lerpVectors(rest, to, up); p.food.rotation.set(-Math.cos(p.yaw) * 0.5 * up, 0, Math.sin(p.yaw) * 0.5 * up);
      const hold = p.food.position.clone(); hold.y += 0.2; const side = new V3(Math.cos(p.yaw), 0, -Math.sin(p.yaw)); hold.addScaledVector(side, 0.16); aim(p, hold, HAND);
    } else { const w = dig(p).lerp(m, up); w.y += Math.sin(up * Math.PI) * 0.06; aim(p, w, FORK + 0.07); }
    p.u.arms[0].rotation.set(-0.95, 0, 0.12); p.u.arms[0].scale.y = 1;
    p.mouth.scale.y = up > 0.75 ? 1 : q > 0.58 ? 0.25 + Math.abs(Math.sin(q * 34)) * 0.4 : 0.2;
  }
  // how many people have their eyelids down at this moment (for the tests)
  function shut() { return people.filter(p => p.u.face && p.u.face.lids.visible).length; }
  function happy(p, t) {   // both arms up
    p.u.arms.forEach((a, i) => { a.scale.y = 1; a.rotation.set(-0.25, 0, (i ? 1 : -1) * (2.55 + Math.sin(t * 9 + i) * 0.16)); }); p.u.head.rotation.x = -0.12; p.mouth.scale.y = 0.95;
    if (drink) { p.food.position.copy(p.at); p.food.rotation.set(0, 0, 0); }
  }
  function fill(p) {
    const n = p.left; p.food.visible = drink || rec.id === 'gelatina' || n > 0.02;
    if (p.food.userData.set) p.food.userData.set(n); else p.food.scale.setScalar(n > 0.02 ? 0.42 + 0.58 * n : 0.001);
  }
  const plates = p => p.food.position.copy(p.at);
  function update(dt, t) {
    st.quadros++; liquids.forEach(l => l.update(0)); const step = dt / info.ritmo;
    people.forEach((p, i) => {
      if (calm && !p.coming) { if (st.quadros < 3 || p.dirty) { place(p, 0); p.mouth.scale.y = 0.5; p.dirty = false; } return; }
      if (p.coming) {   // the helping flies from the big dish to the plate
        p.coming = Math.max(0, p.coming - step / 0.75); const f = ease(1 - p.coming); p.left = 1; if (p.food.userData.set) p.left = Math.max(p.had || 0, f); fill(p);
        if (!drink && rec.id !== 'gelatina') { p.food.position.lerpVectors(tmp.set(0, TOP + 0.4, mid), p.at, f); p.food.position.y += Math.sin(f * Math.PI) * 0.75; }
        if (!calm) happy(p, t); if (!p.coming) { plates(p); p.t = -0.25; p.bites = 0; p.cheer = 0.5; p.left = 1; fill(p); p.dirty = true; } return;
      }
      if (p.cheer > 0) { p.cheer -= step; happy(p, t); return; }
      if (p.asks) { place(p, 0); p.u.arms[0].rotation.set(0, 0, -2.6 + Math.sin(t * 7 + i) * 0.3); p.u.head.rotation.x = -0.1; p.u.head.rotation.z = Math.sin(t * 3 + i) * 0.08; p.mouth.scale.y = 0.7; return; }
      const before = p.t; p.t += step / 2.5; p.u.head.rotation.z = Math.sin(t * 1.4 + i) * 0.03; const q = p.t - Math.floor(p.t);
      if (p.t < 0) { place(p, 0); return; }
      place(p, q);
      if (Math.floor(before + 0.82) < Math.floor(p.t + 0.82) && p.bites < BITES) { p.bites++; p.left = 1 - p.bites / BITES; if (!drink) fill(p); }
      if (drink && q > 0.4) fill(p);
      if (p.bites >= BITES && q > 0.86) { fill(p); p.asks = true; if (info.aoPedir) info.aoPedir(p.id, true); }
    });
  }

  // ----- camera, names and touch areas -----
  const NAME = 24;   // points of the screen a name over a head takes
  const put = (v, c, w, h) => { tmp.copy(v).project(c); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h]; };
  function shoot(c, bar) {
    const pts = []; people.forEach(p => { const h = p.u.head.getWorldPosition(new V3()), up = crown(p); for (const s of [-1, 1]) pts.push(new V3(h.x + s * 0.5 * p.k, h.y + up, h.z)); });
    for (const x of [-1, 1]) pts.push(new V3(x * S.W / 2, TOP - 0.3, S.D)); frame(c, pts, 0, S.D > 3 ? 0.66 : 0.54, { left: 0.025, right: 0.025, top: bar || 0.03, bottom: 0.03 });
  }
  function faceOf(p, c, w, h) { const o = p.u.head.getWorldPosition(new V3()), m = put(o, c, w, h), r = (p.u.r ? p.u.r * 1.2 : 0.44) * p.k * h / (2 * Math.tan(c.fov * Math.PI / 360) * c.position.distanceTo(o)); return [m[0] - r, m[1] - r, m[0] + r, m[1] + r]; }
  // the name of each one goes over the head, where there is only the wall behind. Who sits in the row nearest the camera, at a long
  // table, has people behind: that name goes on the table, in front of the plate (spec mao-na-massa-nada-tapa-nada.md, R7)
  // how far the hair or the hat goes above the middle of the head, measured once on the head itself
  const crown = p => { if (!p.crown) { p.c.updateMatrixWorld(true); p.crown = new THREE.Box3().setFromObject(p.u.head).max.y - p.u.head.getWorldPosition(new V3()).y; } return p.crown; };
  // over the head: above the top of the head and, for a modelled face, above the round of the face that the page is told about
  const nameAt = p => p.near ? new V3(p.at.x - Math.sin(p.yaw) * 0.06, TOP, p.at.z + 0.34) : p.u.head.getWorldPosition(new V3()).add(tmp.set(0, Math.max(crown(p), p.u.r ? p.u.r * 1.2 * p.k : 0) + 0.05, 0));
  function reframe() {
    if (closed) return; const w = host.clientWidth || 300, h = host.clientHeight || 300; scene.updateMatrixWorld(true); shoot(cam, Math.min(0.22, (42 + NAME) / h)); cam.updateMatrixWorld();
    if (info.aoPosicionar) info.aoPosicionar(people.map(p => ({ id: p.id, rosto: faceOf(p, cam, w, h), nome: put(nameAt(p), cam, w, h), acima: !p.near, prato: put(p.at, cam, w, h) })));
  }
  const T = {
    servir(id) { const p = people.find(x => x.id === id); if (!p || p.coming) return false; p.asks = false; p.had = p.left; p.coming = 1; if (drink) plates(p); if (info.aoPedir) info.aoPedir(id, false); return true; },
    // everybody with their arms up: the picture that goes to the photo
    foto(w, h) { const c = new THREE.PerspectiveCamera(30, w / h, 0.1, 80); people.forEach(p => { happy(p, 0); if (p.asks || p.left < 1) { p.had = p.left; p.left = 1; plates(p); fill(p); p.left = p.had; } }); scene.updateMatrixWorld(true); shoot(c); st.fotos++; posing(true); const url = still(scene, c, w, h); st.shut = shut(); posing(false); people.forEach(p => { fill(p); p.dirty = true; }); return url; },
    estado() { const w = host.clientWidth, h = host.clientHeight; return { quadros: st.quadros, fotos: st.fotos, piscam: shut(), fotoPiscam: st.shut || 0, pessoas: people.map(p => ({ id: p.id, porcao: p.left, pede: p.asks, rosto: faceOf(p, cam, w, h) })) }; },
    // for the tests: how much of each one's head is in sight, how much of each one the food covers (the big dish and the helpings),
    // and where the big dish is on the screen
    // how each one is seen: the head (seen), how much of the body the big dish and the helpings of the others cover (comida), how much
    // the own helping covers (sua) and how far the hand is on its way to the mouth (mao: 0 = the helping rests on the table)
    vista() { const food = [main].concat(people.map(p => p.food)); return { pessoas: people.map(p => { const all = seen(p.c, food).part; return Object.assign({ id: p.id, comida: all - seen(p.c, [p.food]).part, sua: all - seen(p.c, food.filter(f => f !== p.food)).part, mao: p.up || 0, lugar: put(p.at, cam, host.clientWidth || 300, host.clientHeight || 300) }, seen(p.u.head, p.c)); }), prato: seen(main).box }; },
    // how far the fork is from the mouth and from the plate at both ends of the way
    medirGarfo() { return people.map(p => { place(p, 0.5); p.c.updateMatrixWorld(true); const m = tip(p).distanceTo(mouthAt(p, new V3())); place(p, 0); p.c.updateMatrixWorld(true); return { id: p.id, boca: m, prato: tip(p).distanceTo(p.at) }; }); },
    fechar() { if (closed) return; closed = true; hide(view); scene.remove(room); dispose(scene); if (open === T) open = null; }
  };
  people.forEach(p => { place(p, 0); fill(p); });
  view = { host, scene, camera: cam, update, resize: reframe, busy: () => !calm }; open = T; show(view); reframe(); return T;
}
window.addEventListener('stage3d-lost', () => { room = null; });
window.Dinner3D = { suportado: supported, abrir, foto: (w, h) => open && open.foto(w, h), estado: () => open && open.estado(), vista: () => open && open.vista(), medirGarfo: () => open.medirGarfo() };
