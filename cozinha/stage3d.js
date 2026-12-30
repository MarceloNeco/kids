/* Mão na Massa — the one 3D stage every scene of the game shares (spec docs/specs/mao-na-massa-3d.md, rules R1, R3, R4).
   Why it exists: each scene used to create its own WebGL screen and draw hundreds of separate little pieces per frame.
   - One renderer (one WebGL context) for town, places, hand washing and kitchen: show(view) moves the canvas to the view's host.
   - bake(group): everything that never moves becomes one mesh with the colors in its vertices.
   - Shadows of still things are drawn once; things that move carry a soft round shadow.
   - Sharpness goes down by itself when the device cannot keep up; the loop stops when nothing is on screen.
   A view is { host, scene, camera, update(dt, t), resize(w, h), after(), shadows: 'static' | 'live', busy() }. */
import * as THREE from '/motor-pixel/1.0/libs/three.module.js';
export { THREE };

// ---------- can this device draw 3D? (asked once: every probe opens a hidden WebGL screen) ----------
let has3D = null, lostForGood = false;
export function supported() {
  if (lostForGood) return false;
  if (has3D === null) {
    try {
      const c = document.createElement('canvas'), gl = c.getContext('webgl2');
      has3D = !!gl; const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    } catch (e) { has3D = false; }
  }
  return has3D;
}

// ---------- pieces: plain colored meshes, with shared geometries and materials ----------
const GEO = {}, MATS = {};
function geo(key, make) { return GEO[key] || (GEO[key] = make()); }
export function paint(color, opts) {
  const k = color + JSON.stringify(opts || {});
  return MATS[k] || (MATS[k] = new THREE.MeshLambertMaterial(Object.assign({ color }, opts || {})));
}
function piece(g, color, x, y, z, opts) {
  const m = new THREE.Mesh(g, paint(color, opts)); m.castShadow = m.receiveShadow = true;
  m.position.set(x || 0, y || 0, z || 0);
  if (!opts || !opts.transparent) m.userData.color = color;   // bake() may merge it
  return m;
}
// a glowing piece ignores light and shadow (windows, lamps, eyes' shine)
export function glow(m) { m.userData.glow = true; m.castShadow = false; m.material = MATS['glow' + m.userData.color] || (MATS['glow' + m.userData.color] = new THREE.MeshBasicMaterial({ color: m.userData.color })); return m; }
const r3 = n => Math.round(n * 1000) / 1000;
export function box(w, h, d, color, x, y, z, opts) { return piece(geo('b' + [w, h, d].map(r3), () => new THREE.BoxGeometry(w, h, d)), color, x, (y || 0) + h / 2, z, opts); }
// box with soft corners, like a wooden toy
export function soft(w, h, d, color, x, y, z, radius, opts) {
  const r = Math.min(radius || 0.12, w / 2, h / 2, d / 2), key = 's' + [w, h, d, r].map(r3);
  return piece(geo(key, () => {
    const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), half = [w / 2, h / 2, d / 2];
    const at = (value, k) => [-half[k], -half[k] + r, half[k] - r, half[k]][Math.round((value / half[k] + 1) * 1.5)];
    for (let i = 0; i < p.count; i++) {
      v.set(at(p.getX(i), 0), at(p.getY(i), 1), at(p.getZ(i), 2));
      c.set(Math.max(-half[0] + r, Math.min(half[0] - r, v.x)), Math.max(-half[1] + r, Math.min(half[1] - r, v.y)), Math.max(-half[2] + r, Math.min(half[2] - r, v.z)));
      const dir = v.clone().sub(c); if (dir.lengthSq() < 1e-9) dir.set(n.getX(i), n.getY(i), n.getZ(i)); dir.normalize();
      p.setXYZ(i, c.x + dir.x * r, c.y + dir.y * r, c.z + dir.z * r); n.setXYZ(i, dir.x, dir.y, dir.z);
    }
    return g;
  }), color, x, (y || 0) + h / 2, z, opts);
}
export function cyl(r1, r2, h, color, x, y, z, seg, opts) { return piece(geo('c' + [r1, r2, h, seg || 14].map(r3), () => new THREE.CylinderGeometry(r1, r2, h, seg || 14)), color, x, (y || 0) + h / 2, z, opts); }
export function ball(r, color, x, y, z, opts) { return piece(geo('o' + r3(r), () => new THREE.SphereGeometry(r, r > 0.25 ? 18 : 12, r > 0.25 ? 14 : 8)), color, x, y, z, opts); }
export function cone(r, h, color, x, y, z, seg) { return piece(geo('k' + [r, h, seg || 10].map(r3), () => new THREE.ConeGeometry(r, h, seg || 10)), color, x, (y || 0) + h / 2, z); }
export function leaf(r, color, x, y, z) { return piece(geo('l' + r3(r), () => { const g = new THREE.IcosahedronGeometry(r, 1); return g; }), color, x, y, z); }   // faceted clump of leaves
export function capsule(r, len, color, x, y, z) { return piece(geo('p' + [r, len].map(r3), () => new THREE.CapsuleGeometry(r, len, 5, 14)), color, x, y, z); }
export function torus(r, t, arc, color, x, y, z) { return piece(geo('t' + [r, t, arc].map(r3), () => new THREE.TorusGeometry(r, t, 8, 22, arc)), color, x, y, z); }
export function roof(w, h, d, color, x, y, z) {
  return piece(geo('r' + [w, h, d].map(r3), () => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2 - 0.05, 0.18); s.lineTo(0, h); s.lineTo(-w / 2 + 0.05, 0.18); s.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
  }), color, x, y, z);
}
export function group(...parts) { const g = new THREE.Group(); parts.forEach(p => p && g.add(p)); return g; }
export function at(o, x, y, z, ry) { o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; }

// ---------- textures drawn on a small canvas ----------
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function sign(text, back, ink, w, h) {
  const t = canvasTexture(256, Math.round(256 * h / w), (x, cw, ch) => {
    x.fillStyle = back; x.fillRect(0, 0, cw, ch); x.strokeStyle = ink; x.lineWidth = 6; x.strokeRect(3, 3, cw - 6, ch - 6);
    x.fillStyle = ink; let size = ch * 0.6; do { x.font = '700 ' + size + 'px Fredoka, system-ui, sans-serif'; size -= 2; } while (x.measureText(text).width > cw - 28 && size > 10);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cw / 2, ch / 2 + 2);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
let roundShadow = null;
// soft round shadow for something that moves
export function footShadow(r) {
  if (!roundShadow) {
    const t = canvasTexture(64, 64, x => { const g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(20,40,20,.42)'); g.addColorStop(1, 'rgba(20,40,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    roundShadow = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
  }
  const m = new THREE.Mesh(geo('shadow', () => new THREE.PlaneGeometry(2, 2)), roundShadow);
  m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.scale.setScalar(r); m.renderOrder = 1; return m;
}
const PICTURES = {};
// a picture (an ingredient) that always faces the camera
export function picture(url, size) {
  if (!PICTURES[url]) { const t = new THREE.TextureLoader().load(url, () => wake()); t.colorSpace = THREE.SRGBColorSpace; PICTURES[url] = new THREE.SpriteMaterial({ map: t, alphaTest: 0.35 }); }
  const s = new THREE.Sprite(PICTURES[url]); s.scale.setScalar(size); return s;
}

// ---------- bake: merge everything still into one mesh (plus one for what glows) ----------
const BAKED = new THREE.MeshLambertMaterial({ vertexColors: true }), BAKED_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
export function bake(root, opts) {
  opts = opts || {}; const keep = new Set(opts.keep || []), lists = { plain: [], glow: [] };
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  (function walk(o) {
    if (o !== root && keep.has(o)) return;
    if (o.isMesh && o.userData.color) lists[o.userData.glow ? 'glow' : 'plain'].push(o);
    o.children.slice().forEach(walk);
  })(root);
  Object.keys(lists).forEach(kind => {
    const list = lists[kind]; if (!list.length) return;
    let nv = 0, ni = 0; list.forEach(m => { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
    const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color(); let ov = 0, oi = 0;
    list.forEach(m => {
      const g = m.geometry, p = g.attributes.position, n = g.attributes.normal; M.multiplyMatrices(inverse, m.matrixWorld); N.getNormalMatrix(M); c.set(m.userData.color);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(M); v.toArray(pos, (ov + i) * 3);
        const dim = kind === 'plain' && opts.ground ? 0.8 + 0.2 * Math.min(1, Math.max(0, v.y / 1.1)) : 1;   // a little darker near the floor
        v.fromBufferAttribute(n, i).applyMatrix3(N).normalize().toArray(nor, (ov + i) * 3);
        col[(ov + i) * 3] = c.r * dim; col[(ov + i) * 3 + 1] = c.g * dim; col[(ov + i) * 3 + 2] = c.b * dim;
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi++] = g.index.getX(i) + ov; else for (let i = 0; i < p.count; i++) idx[oi++] = ov + i;
      ov += p.count;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const mesh = new THREE.Mesh(g, kind === 'glow' ? BAKED_GLOW : BAKED); mesh.castShadow = kind === 'plain' && opts.cast !== false; mesh.receiveShadow = kind === 'plain'; mesh.userData.baked = true;
    list.forEach(m => { const kids = m.children.slice(); if (kids.length === 0) m.removeFromParent(); });
    root.add(mesh);
  });
  (function clean(o) { o.children.slice().forEach(clean); if (o !== root && !keep.has(o) && o.isGroup && !o.children.length) o.removeFromParent(); })(root);
  return root;
}
// free what belongs only to this scene (shared pieces stay for the next one)
export function dispose(scene) {
  const shared = new Set(Object.values(GEO));
  scene.traverse(o => {
    if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
    if (!o.isMesh) return;
    if (!shared.has(o.geometry)) o.geometry.dispose();
    [].concat(o.material).forEach(m => { if (m.map && m !== roundShadow) { m.map.dispose(); m.dispose(); } });
  });
}

// ---------- light: sun from the side, little ambient ----------
export function light(scene, size, opts) {
  opts = opts || {};
  scene.add(new THREE.HemisphereLight(opts.sky || '#eaf6ff', opts.floor || '#8db870', 1.75));
  const sun = new THREE.DirectionalLight(opts.sun || '#fff0d0', 2.5); sun.position.set(-size * 0.8, size * 1.35, size * 0.75); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.1, far: size * 4 });
  scene.add(sun); return sun;
}
// put the perspective camera where every point fits the screen, leaving room (0..1 of half the screen) on each side
export function frame(cam, points, az, el, room) {
  room = Object.assign({ left: 0.04, right: 0.04, top: 0.04, bottom: 0.04 }, room || {});
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), target = new THREE.Vector3(), v = new THREE.Vector3();
  points.forEach(p => target.add(p)); target.divideScalar(points.length);
  let dist = 20; const tan = Math.tan(cam.fov * Math.PI / 360);
  for (let i = 0; i < 14; i++) {
    cam.position.copy(target).addScaledVector(dir, dist); cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    points.forEach(p => { v.copy(p).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
    const cx = (x0 + x1) / 2 - (room.left - room.right), cy = (y0 + y1) / 2 - (room.bottom - room.top);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    target.addScaledVector(right, cx * dist * tan * cam.aspect).addScaledVector(up, cy * dist * tan);
    dist *= Math.max((x1 - x0) / (2 - 2 * (room.left + room.right)), (y1 - y0) / (2 - 2 * (room.top + room.bottom)));
  }
  return { target: target.clone(), dist, dir };
}

// ---------- the renderer and the only drawing loop ----------
let renderer = null, view = null, raf = 0, last = 0, clock = 0, slow = 0, sharp = 2, skip = false, lostTimer = 0;
export const stats = { calls: 0, triangles: 0, contexts: 0, fixedSharpness: false };
function makeRenderer() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); stats.contexts++;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;   // the level surface of what is inside a tilted pot (vessels3d.js)
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  const c = renderer.domElement;
  // the device erased the 3D (memory): it usually gives it back; if not, the game goes on with the drawn screens (R3)
  c.addEventListener('webglcontextlost', e => {
    e.preventDefault(); cancelAnimationFrame(raf); raf = 0; clearTimeout(lostTimer);
    lostTimer = setTimeout(() => { lostForGood = true; view = null; window.dispatchEvent(new Event('stage3d-lost')); }, 2500);
  });
  c.addEventListener('webglcontextrestored', () => { clearTimeout(lostTimer); renderer.shadowMap.needsUpdate = true; wake(); });
}
function measure() {
  const w = view.host.clientWidth || 300, h = view.host.clientHeight || 220;
  if (w === view.w && h === view.h && sharp === view.sharp) return;
  view.w = w; view.h = h; view.sharp = sharp;
  renderer.setPixelRatio(Math.max(0.75, Math.min(window.devicePixelRatio || 1, sharp, Math.sqrt(2400000 / (w * h)))));   // at most ~2.4 million points
  renderer.setSize(w, h, false);
  if (view.camera.isPerspectiveCamera) { view.camera.aspect = w / h; view.camera.updateProjectionMatrix(); }
  if (view.resize) view.resize(w, h);
}
export function show(next) {
  if (!renderer) makeRenderer();
  if (view && view !== next && view.hidden) view.hidden();
  view = next; view.w = view.h = 0; skip = false;
  if (renderer.domElement.parentNode !== view.host) view.host.insertBefore(renderer.domElement, view.host.firstChild);
  measure(); renderer.shadowMap.needsUpdate = true; wake();
}
export function hide(old) { if (view === old) { view = null; cancelAnimationFrame(raf); raf = 0; if (renderer) renderer.domElement.remove(); } }
export function wake() { if (view && !raf && !renderer.getContext().isContextLost()) { last = performance.now(); raf = requestAnimationFrame(tick); } }
export function isShown(v) { return view === v; }
export function shadowsChanged() { if (renderer) renderer.shadowMap.needsUpdate = true; }
export function canvas() { return renderer && renderer.domElement; }
function tick(now) {
  raf = 0; if (!view) return;
  if (!view.host.isConnected || view.host.offsetParent === null || document.hidden) return;   // nothing on screen: stop (show/wake starts again)
  raf = requestAnimationFrame(tick);
  // nobody walking and no finger on the screen: half the frames are enough (cooler device, longer battery)
  if (view.busy && !view.busy()) { skip = !skip; if (skip) return; }
  const real = Math.min(0.25, (now - last) / 1000); last = now; clock += real;
  if (!stats.fixedSharpness) {
    if (real > 0.045) slow++; else slow = Math.max(0, slow - 0.5);
    if (slow > 24 && sharp > 0.8) { sharp = sharp > 1.5 ? 1.5 : sharp > 1 ? 1 : 0.8; slow = 0; }
  }
  measure();
  view.update(real, clock);
  if (view.shadows === 'live') renderer.shadowMap.needsUpdate = true;
  renderer.render(view.scene, view.camera);
  stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; stats.sharp = sharp;
  if (view.after) view.after();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
// draw one picture right now (tests of the characters)
export function still(scene, camera, w, h) {
  if (!renderer) makeRenderer();
  const old = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL(); renderer.setPixelRatio(old); if (view) view.w = 0; return url;
}

// for the tests: how much of one object the screen really shows. It is drawn alone, then with everything else in front of it,
// and the points are counted: { part: 0 to 1 that is in sight, points: its size alone, box: [left, top, right, bottom] in points
// of the host, cut: it touches the edge of the picture }. What is made of glass counts as something in front.
// skip: an object, or a list of them, that does not count as something in front (the rest of the body of whoever owns the head).
// no mist on them: in the mist of the town a far black thing turned light and was counted as the object
const WHITE = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), BLACK = new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.DoubleSide, fog: false });
export function seen(object, skip) {
  if (!view || !renderer || !object) return null;
  measure(); const k = Math.min(1, 512 / Math.max(view.w, view.h)), w = Math.max(8, Math.round(view.w * k)), h = Math.max(8, Math.round(view.h * k));
  const scene = view.scene, target = new THREE.WebGLRenderTarget(w, h), mine = new Set(), kept = [], data = new Uint8Array(w * h * 4);
  object.traverse(o => mine.add(o)); const out = new Set(); [].concat(skip || []).forEach(x => x.traverse(o => { if (!mine.has(o)) out.add(o); })); scene.updateMatrixWorld(true);
  scene.traverse(o => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) kept.push([o, o.material, o.visible]); });
  const back = scene.background, color = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha(); scene.background = null; renderer.setClearColor('#000000', 1);
  const count = () => { renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, view.camera); renderer.readRenderTargetPixels(target, 0, 0, w, h, data); renderer.setRenderTarget(null); let n = 0, x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4] > 127) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { n, x0, x1, y0, y1 }; };
  kept.forEach(([o]) => { if (!o.isMesh || o.userData.fleeting) o.visible = false; else if (mine.has(o)) o.material = WHITE; else { o.material = BLACK; o.visible = false; } });
  const alone = count();
  kept.forEach(([o, , was]) => { if (o.isMesh && !o.userData.fleeting && !mine.has(o) && !out.has(o)) o.visible = was; });
  const among = count();
  kept.forEach(([o, m, was]) => { o.material = m; o.visible = was; }); scene.background = back; renderer.setClearColor(color, alpha); target.dispose(); renderer.shadowMap.needsUpdate = true;
  if (!alone.n) return { part: 0, points: 0, box: null, cut: true };
  // the picture is read from the bottom up
  return { part: among.n / alone.n, points: Math.round(alone.n / k / k), box: [alone.x0 / k, (h - 1 - alone.y1) / k, (alone.x1 + 1) / k, (h - alone.y0) / k], cut: alone.x0 === 0 || alone.y0 === 0 || alone.x1 === w - 1 || alone.y1 === h - 1 };
}

window.Stage3D = { supported, stats, wake, canvas, still, seen, THREE };
