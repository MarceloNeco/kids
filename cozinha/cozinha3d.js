/* Mão na Massa — a cozinha em 3D (v0.13.0, "3D em tudo"): enquanto a criança escolhe o utensílio, a cozinha de casa
   aparece em 3D (no palco 3D único do jogo, stage3d.js): piso xadrez, bancada com pia e fogão (forno embaixo), geladeira, armários, janela,
   ilha no meio e a mesa da família. O cozinheirinho anda até a estação do passo (pia, fogão, geladeira, bancada, mesa) e
   ela acende. Um só desenho fica vivo entre os passos: o app pede anexar(caixa) a cada tela e o canvas muda de lugar.
   API: window.Cozinha3D = { suportado(), anexar(el, estacao), ir(estacao, aoChegar), soltar() }. */
import { THREE, supported, box, soft, cyl, ball, bake, light, frame, show, hide, isShown } from './stage3d.js';
import { cook, walk, idle } from './characters3d.js';

function own(m, cor, op) { if (op) { m.material = new THREE.MeshLambertMaterial({ color: cor, transparent: true, opacity: op }); m.userData.color = null; m.castShadow = false; } return m; }
function caixa(w, h, d, cor, x, y, z) { return soft(w, h, d, cor, x, y, z, Math.min(0.12, Math.min(w, h, d) * 0.25)); }
function cil(r1, r2, h, cor, x, y, z, op) { return own(cyl(r1, r2, h, cor, x, y, z, 20), cor, op); }
const bola = ball;

// onde o cozinheirinho fica em cada estação (x, z) e para onde olha
const EST = { porta: [-1.9, 2.2, 0.35], maquinas: [-3.3, -1.5, Math.PI * 0.85], pia: [-1.9, -1.5, Math.PI * 0.85], fogao: [0.5, -1.5, Math.PI * 0.85], geladeira: [2.5, -1.3, Math.PI * 0.75], bancada: [-0.9, 1.35, Math.PI * 0.85], mesa: [0.9, 2.7, Math.PI / 2] };
// what the cook walks around: the island and the family table (x0, x1, z0, z1, with room for the body)
const SOLID = [[-1.5, 1.5, -0.95, 0.95], [1.5, 3.7, 1.7, 4.3]], CORNER = [[-1.9, -1.3], [-1.9, 1.3], [1.75, -1.3], [1.75, 1.3], [1.2, 1.35]];
// what can be touched: where it is (x0, x1, y0, y1, z0, z1), where the cook stands and which tools live there
const ZONES = {
  maquinas: { at: [-3.45, -2, 0.1, 2.3, -3.5, -2.2], stand: 'maquinas', tools: ['liquidificador', 'batedeira', 'espremedor'] },
  pia: { at: [-1.75, -0.25, 0.1, 2, -3.5, -2.2], stand: 'pia', tools: ['pia'] },
  fogao: { at: [0.65, 1.95, 1.02, 2.55, -3.5, -2.2], stand: 'fogao', tools: ['fogao', 'frigideira', 'panela', 'espatula', 'grelha'] },
  forno: { at: [0.6, 2.05, -0.6, 1, -3.4, -2.2], stand: 'fogao', tools: ['forno', 'forma'] },
  geladeira: { at: [2.75, 4.05, 0, 3.2, -3.4, -2.2], stand: 'geladeira', tools: ['geladeira'] },
  bancada: { at: [-1.2, 1.2, 0, 1.45, -0.65, 0.65], stand: 'bancada', tools: ['tabua', 'tigela', 'colher', 'espeto', 'relogio', 'maos'] },
  mesa: { at: [1.6, 3.6, 0.05, 1.3, 2.2, 4.1], stand: 'mesa', tools: ['prato', 'copo'] }
};
function blocked(a, b) { for (let i = 0; i <= 40; i++) { const x = a[0] + (b[0] - a[0]) * i / 40, z = a[1] + (b[1] - a[1]) * i / 40; if (SOLID.some(s => x > s[0] && x < s[1] && z > s[2] && z < s[3])) return true; } return false; }
function around(a, b) {   // the shortest way through at most two corners
  if (!blocked(a, b)) return [a, b];
  const len = l => l.reduce((s, p, i) => i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0), ways = [];
  CORNER.forEach(c => { ways.push([a, c, b]); CORNER.forEach(d => { if (d !== c) ways.push([a, c, d, b]); }); });
  return ways.filter(w => w.every((p, i) => !i || !blocked(w[i - 1], p))).sort((m, n) => len(m) - len(n))[0] || [a, b];
}
let R = null;

function montar() {
  const palco = new THREE.Scene(), cena = new THREE.Group(); palco.add(cena); light(palco, 8, { floor: '#e6d8c4', sky: '#ffffff' });
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 80);
  // checkered floor and wall go on to both sides: the scene fills any screen
  cena.add(box(44, 0.3, 22, '#f1e6d2', 0, -0.3, 7)); for (let i = -14; i < 16; i++) for (let j = 0; j < 16; j++) if ((i + j) % 2) cena.add(box(1, 0.02, 1, '#a9dccf', i + 0.5, -0.012, j - 3));
  cena.add(box(44, 9, 0.2, '#bfe6ef', 0, 0, -3.6)); cena.add(box(44, 0.35, 0.1, '#ffffff', 0, 0, -3.46));
  for (const x of [-0.2, -9.5, 10]) { cena.add(caixa(2, 1.5, 0.05, '#ffffff', x, 1.55, -3.48)); const v = box(1.76, 1.26, 0.05, '#8fd6fb', x, 1.67, -3.44); cena.add(v, box(0.07, 1.26, 0.06, '#ffffff', x, 1.67, -3.42)); }
  // pantry on the left, plates rack on the right: something to see on wide screens
  const loja = (x, cores) => { cena.add(caixa(2.4, 3.2, 0.8, '#c98a4b', x, 0, -3)); for (let r = 0; r < 3; r++) { cena.add(box(2.1, 0.8, 0.1, '#8a5a2b', x, 0.25 + r, -2.62)); for (let k = 0; k < 4; k++) cena.add(cil(0.17, 0.17, 0.5, cores[(k + r) % cores.length], x - 0.75 + k * 0.5, 0.25 + r, -2.5)); } };
  loja(-5.6, ['#ff7a4d', '#ffd23f', '#7bc950', '#ff9ec2']); loja(6.3, ['#8ec5ff', '#ffffff', '#ffb3cb', '#c9f0a8']);
  // bancada do fundo: armários, tampo, pia e fogão (com forno), armários de cima
  cena.add(caixa(5.4, 1.1, 1.1, '#ffd76a', -0.5, 0, -2.9)); cena.add(caixa(5.6, 0.12, 1.25, '#f4f1ea', -0.5, 1.1, -2.9));
  const pia = new THREE.Group(); pia.add(caixa(1.1, 0.06, 0.7, '#a9b6c4', 0, 1.2, 0)); pia.add(cil(0.05, 0.05, 0.5, '#c9d2dc', 0, 1.2, -0.42));
  const agua = cil(0.03, 0.04, 0.4, '#7fcfff', 0, 1.25, -0.2, 0.7); agua.visible = false; pia.add(agua); pia.position.set(-1.2, 0, -2.9); cena.add(pia);
  const fogao = new THREE.Group(); fogao.add(caixa(1.2, 0.05, 0.9, '#2d2d3a', 0, 1.2, 0));
  const chamas = []; for (const [fx, fz] of [[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]]) { fogao.add(cil(0.15, 0.15, 0.02, '#555', fx, 1.25, fz)); const ch = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 10), new THREE.MeshBasicMaterial({ color: '#3aa0ff', transparent: true, opacity: 0.85 })); ch.position.set(fx, 1.4, fz); ch.visible = false; fogao.add(ch); chamas.push(ch); }
  fogao.add(caixa(1.1, 0.75, 0.04, '#2d2d3a', 0, 0.2, 0.56)); const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.02), new THREE.MeshBasicMaterial({ color: '#5a4038' })); vidro.position.set(0, 0.555, 0.6); fogao.add(vidro);
  fogao.position.set(1.3, 0, -2.9); cena.add(fogao);
  for (const x of [-2.55, 1.6]) { cena.add(caixa(1.9, 0.95, 0.6, '#ffffff', x, 2.35, -3.25)); cena.add(box(0.04, 0.8, 0.02, '#d8d2c4', x, 2.42, -2.94)); }
  // the machines, at the left end of the counter: blender, mixer and juicer
  const maq = new THREE.Group(); maq.add(cil(0.2, 0.24, 0.26, '#e84a3c', -0.3, 0, 0), cil(0.22, 0.15, 0.55, '#d9f1fb', -0.3, 0.26, 0), cil(0.2, 0.2, 0.08, '#e84a3c', -0.3, 0.8, 0));
  maq.add(caixa(0.34, 0.1, 0.5, '#ffb3cb', 0.16, 0, 0), caixa(0.16, 0.5, 0.16, '#ffb3cb', 0.16, 0.08, -0.16), caixa(0.2, 0.18, 0.5, '#ffb3cb', 0.16, 0.5, 0), cil(0.19, 0.12, 0.2, '#f4f7fa', 0.16, 0.1, 0.1)); maq.position.set(-2.72, 1.22, -2.9); cena.add(maq);
  // geladeira
  const gel = new THREE.Group(); gel.add(caixa(1.2, 3.2, 1.1, '#8fc9ff', 0, 0, 0)); gel.add(caixa(1.18, 0.04, 0.02, '#5a8fc9', 0, 1.9, 0.56));
  gel.add(caixa(0.06, 0.6, 0.06, '#ffffff', -0.4, 2.3, 0.58)); gel.add(caixa(0.06, 0.6, 0.06, '#ffffff', -0.4, 1.0, 0.58)); gel.position.set(3.4, 0, -2.85); cena.add(gel);
  // ilha no meio com tábua, tigela e frutas
  const ilha = new THREE.Group(); ilha.add(caixa(2.2, 1.0, 1.1, '#e84a3c', 0, 0, 0)); ilha.add(caixa(2.4, 0.1, 1.3, '#fff6e0', 0, 1.0, 0));
  ilha.add(caixa(0.8, 0.06, 0.5, '#d9a066', -0.4, 1.1, 0)); const tig = cil(0.32, 0.2, 0.25, '#bfe9ff', 0.6, 1.1, 0); ilha.add(tig);
  ilha.add(bola(0.12, '#ff9f1a', 0.1, 1.22, 0.3)); ilha.add(bola(0.12, '#e8342e', 0.3, 1.22, 0.35));
  ilha.position.set(0, 0, 0); cena.add(ilha);
  // mesa da família com cadeiras e pratos
  const mesa = new THREE.Group(); mesa.add(caixa(1.8, 0.1, 1.2, '#c98a4b', 0, 0.8, 0)); for (const [mx, mz] of [[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]]) mesa.add(caixa(0.1, 0.8, 0.1, '#8a5a2b', mx, 0, mz));
  for (const [px, pz] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]]) mesa.add(cil(0.22, 0.18, 0.04, '#ffffff', px, 0.9, pz));
  for (const [cx, cz] of [[0, -1.0], [0, 1.0]]) mesa.add(caixa(0.6, 0.08, 0.6, '#2bb673', cx, 0.45, cz));
  mesa.position.set(2.6, 0, 3.2); cena.add(mesa);
  // vaso de planta
  cena.add(cil(0.34, 0.26, 0.55, '#c96a3a', -3.6, 0, 0.6)); for (const [x, y, z, r] of [[-3.6, 1.05, 0.6, 0.5], [-3.9, 0.85, 0.8, 0.34], [-3.3, 0.9, 0.75, 0.32]]) cena.add(bola(r, '#4caf50', x, y, z));
  const ch = cook({ basket: false }); ch.scale.setScalar(1.25); bake(cena); palco.add(ch);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.55, 16), new THREE.MeshLambertMaterial({ color: '#ff5e3a' })), head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), tip.material), pin = new THREE.Group(); tip.rotation.x = Math.PI; head.position.y = 0.4; pin.add(tip, head); pin.visible = false; palco.add(pin);
  R = { pin, pinAt: null, tap: null, ch, agua, chamas, vidro, pos: 'porta', anda: null, luz: 'porta', vista: { host: null, scene: palco, camera: cam, shadows: 'live', resize: tamanho, update: quadro } };
  porEm('porta');
}
function porEm(id) { const e = EST[id] || EST.porta; R.ch.position.set(e[0], 0, e[1]); R.ch.rotation.y = e[2]; R.pos = id; acender(id); }
function acender(id) { R.agua.visible = id === 'pia'; R.chamas.forEach(c => { c.visible = id === 'fogao'; }); R.luz = id; }
const KEY = []; for (const x of [-3.7, 4.2]) KEY.push(new THREE.Vector3(x, 0, -3), new THREE.Vector3(x, 3, -3), new THREE.Vector3(x * 0.92, 0, 3.4), new THREE.Vector3(x * 0.92, 1, 3.4));
function tamanho() {   // the whole kitchen fits, seen from the front; what is left of the screen is more wall and floor
  const c = R.vista.camera, tall = R.vista.w < R.vista.h * 1.15, f = frame(c, KEY, 0.12, tall ? 0.62 : 0.5, { left: 0.01, right: 0.01, top: 0.03, bottom: tall ? 0.09 : 0.02 });
  c.position.copy(f.target).addScaledVector(f.dir, f.dist); c.lookAt(f.target); c.updateMatrixWorld();
}
// the station under a point of the screen (the nearest one that the finger meets)
function zoneAt(x, y) {
  const b = R.vista.host.getBoundingClientRect(), ray = new THREE.Raycaster(), hit = new THREE.Vector3(); ray.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), R.vista.camera); let best = null, far = 1e9;
  Object.keys(ZONES).forEach(id => { const q = ZONES[id].at; if (!ray.ray.intersectBox(new THREE.Box3(new THREE.Vector3(q[0], q[2], q[4]), new THREE.Vector3(q[1], q[3], q[5])), hit)) return; const d = hit.distanceTo(ray.ray.origin); if (d < far) { far = d; best = id; } });
  return best;
}
function onScreen(id) {   // the middle of the front of a station, and its size on the screen
  const q = ZONES[id].at, b = R.vista.host.getBoundingClientRect(), v = new THREE.Vector3(), P = (x, y) => { v.set(x, y, q[5]).project(R.vista.camera); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; };
  const m = P((q[0] + q[1]) / 2, (q[2] + q[3]) / 2), l = P(q[0], (q[2] + q[3]) / 2), r = P(q[1], (q[2] + q[3]) / 2), u = P((q[0] + q[1]) / 2, q[3]), d = P((q[0] + q[1]) / 2, q[2]); return { x: m[0], y: m[1], w: r[0] - l[0], h: d[1] - u[1] };
}
function zoneOf(tool) { return Object.keys(ZONES).find(id => ZONES[id].tools.indexOf(tool) >= 0); }
function anexar(el, estacao, op) {
  if (!R) montar();
  R.pinAt = op && op.alfinete ? zoneOf(op.alfinete) : null; R.calm = !!(op && op.calmo);
  if (op && op.aoTocar) el.addEventListener('click', e => { const id = zoneAt(e.clientX, e.clientY); if (id) op.aoTocar(id); });
  R.vista.host = el; if (estacao && estacao !== R.pos && !R.anda) porEm(estacao); show(R.vista);
}
function ir(id, aoChegar) {
  if (!R) { aoChegar && aoChegar(); return; }
  const e = EST[id] || EST.porta, way = around([R.ch.position.x, R.ch.position.z], e), seg = []; let tot = 0;
  for (let i = 1; i < way.length; i++) { const l = Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); seg.push(l); tot += l; }
  if (tot < 0.05) { porEm(id); aoChegar && aoChegar(); return; }
  R.anda = { way, seg, d: 0, tot, vel: Math.max(3, tot / 1.05), id, aoChegar };
}
function quadro(dt, t) {
  const ch = R.ch;
  if (R.anda) {
    const A = R.anda; A.d = Math.min(A.tot, A.d + dt * A.vel); let d = A.d, i = 0; while (i < A.seg.length - 1 && d > A.seg[i]) d -= A.seg[i++];
    const a = A.way[i], b = A.way[i + 1], k = Math.min(1, d / (A.seg[i] || 1)), f = A.d / A.tot; ch.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k);
    let turn = Math.atan2(b[0] - a[0], b[1] - a[1]) - ch.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); ch.rotation.y += turn * Math.min(1, dt * 14); walk(ch, t);
    if (f >= 1) { R.anda = null; porEm(A.id); const cb = A.aoChegar; cb && setTimeout(cb, 120); }
  } else { idle(ch, t); if (R.luz !== 'porta') ch.userData.arms.forEach((b, i) => { b.rotation.x = -0.9 + Math.sin(t * 5 + i) * 0.15; }); }
  R.pin.visible = !!R.pinAt && !R.anda; if (R.pinAt) { const q = ZONES[R.pinAt].at; R.pin.position.set((q[0] + q[1]) / 2, q[3] + 0.5 + (R.calm ? 0 : Math.abs(Math.sin(t * 3)) * 0.4), q[5] - 0.3); }
  R.chamas.forEach((c, i) => { c.scale.y = 1 + Math.sin(t * 18 + i) * 0.2; });
  R.vidro.material.color.set(R.luz === 'fogao' ? '#ffb347' : '#5a4038');
}
function soltar() { if (R && isShown(R.vista)) hide(R.vista); }
window.addEventListener('stage3d-lost', () => { R = null; });
window.addEventListener('cozinha-look', () => { soltar(); R = null; });   // new clothes: the kitchen is built again next time

window.Cozinha3D = { suportado: supported, anexar, ir, soltar, bate: (a, b) => { const w = around(EST[a], EST[b]); return w.some((p, i) => i && blocked(w[i - 1], p)); }, lugares: ZONES, lugarDe: zoneOf, naTela: onScreen, lugarEm: zoneAt, estado: () => R && { pos: R.pos, andando: !!R.anda, alfinete: R.pinAt } };
