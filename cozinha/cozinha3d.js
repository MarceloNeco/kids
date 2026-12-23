/* Mão na Massa — a cozinha em 3D (v0.13.0, "3D em tudo"): enquanto a criança escolhe o utensílio, a cozinha de casa
   aparece em 3D (no palco 3D único do jogo, stage3d.js): piso xadrez, bancada com pia e fogão (forno embaixo), geladeira, armários, janela,
   ilha no meio e a mesa da família. O cozinheirinho anda até a estação do passo (pia, fogão, geladeira, bancada, mesa) e
   ela acende. Um só desenho fica vivo entre os passos: o app pede anexar(caixa) a cada tela e o canvas muda de lugar.
   API: window.Cozinha3D = { suportado(), anexar(el, estacao), ir(estacao, aoChegar), soltar() }. */
import { THREE, supported, box, soft, cyl, ball, bake, light, show, hide, isShown } from './stage3d.js';
import { cook, walk, idle } from './characters3d.js';

function own(m, cor, op) { if (op) { m.material = new THREE.MeshLambertMaterial({ color: cor, transparent: true, opacity: op }); m.userData.color = null; m.castShadow = false; } return m; }
function caixa(w, h, d, cor, x, y, z) { return soft(w, h, d, cor, x, y, z, Math.min(0.12, Math.min(w, h, d) * 0.25)); }
function cil(r1, r2, h, cor, x, y, z, op) { return own(cyl(r1, r2, h, cor, x, y, z, 20), cor, op); }
const bola = ball;

// onde o cozinheirinho fica em cada estação (x, z) e para onde olha
const EST = { porta: [3.2, 3.2, Math.PI * 0.75], pia: [-1.2, -1.3, Math.PI], fogao: [1.3, -1.3, Math.PI], geladeira: [3.1, -1.0, Math.PI * 0.8], bancada: [0, 0.9, Math.PI], mesa: [2.6, 2.2, -Math.PI / 2] };
let R = null;

function montar() {
  const palco = new THREE.Scene(), cena = new THREE.Group(); palco.add(cena); light(palco, 8, { floor: '#e6d8c4', sky: '#ffffff' });
  const cam = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.1, 100);
  // piso xadrez
  cena.add(caixa(9, 0.3, 8, '#e8dcc6', 0.5, -0.31, 0.5)); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) cena.add(box(1, 0.02, 1, '#9fd6c9', i - 3.5, -0.012, j - 3));
  // paredes do fundo e da esquerda
  cena.add(caixa(9, 4.2, 0.2, '#c4ecf5', 0.5, 0, -3.6)); cena.add(caixa(0.2, 4.2, 8, '#9fd8e8', -4.1, 0, 0.5));
  cena.add(caixa(1.6, 1.3, 0.05, '#bfe9ff', -0.2, 2.2, -3.48)); cena.add(caixa(1.7, 0.08, 0.15, '#ffffff', -0.2, 2.15, -3.45));
  // bancada do fundo: armários, tampo, pia e fogão (com forno), armários de cima
  cena.add(caixa(5.4, 1.1, 1.1, '#ffd76a', -0.5, 0, -2.9)); cena.add(caixa(5.6, 0.12, 1.25, '#f4f1ea', -0.5, 1.1, -2.9));
  const pia = new THREE.Group(); pia.add(caixa(1.1, 0.06, 0.7, '#a9b6c4', 0, 1.2, 0)); pia.add(cil(0.05, 0.05, 0.5, '#c9d2dc', 0, 1.2, -0.42));
  const agua = cil(0.03, 0.04, 0.4, '#7fcfff', 0, 1.25, -0.2, 0.7); agua.visible = false; pia.add(agua); pia.position.set(-1.2, 0, -2.9); cena.add(pia);
  const fogao = new THREE.Group(); fogao.add(caixa(1.2, 0.05, 0.9, '#2d2d3a', 0, 1.2, 0));
  const chamas = []; for (const [fx, fz] of [[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]]) { fogao.add(cil(0.15, 0.15, 0.02, '#555', fx, 1.25, fz)); const ch = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 10), new THREE.MeshBasicMaterial({ color: '#3aa0ff', transparent: true, opacity: 0.85 })); ch.position.set(fx, 1.4, fz); ch.visible = false; fogao.add(ch); chamas.push(ch); }
  fogao.add(caixa(1.1, 0.75, 0.04, '#2d2d3a', 0, 0.2, 0.56)); const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.02), new THREE.MeshBasicMaterial({ color: '#5a4038' })); vidro.position.set(0, 0.555, 0.6); fogao.add(vidro);
  fogao.position.set(1.3, 0, -2.9); cena.add(fogao);
  cena.add(caixa(5.4, 0.9, 0.6, '#ffffff', -0.5, 2.6, -3.25));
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
  cena.add(cil(0.25, 0.2, 0.45, '#c96a3a', -3.5, 0, 3.3)); cena.add(bola(0.45, '#4caf50', -3.5, 0.85, 3.3));
  const ch = cook({ basket: false }); ch.scale.setScalar(1.25); bake(cena); palco.add(ch);
  R = { ch, agua, chamas, vidro, pos: 'porta', anda: null, luz: 'porta', vista: { host: null, scene: palco, camera: cam, shadows: 'live', resize: tamanho, update: quadro } };
  porEm('porta');
}
function porEm(id) { const e = EST[id] || EST.porta; R.ch.position.set(e[0], 0, e[1]); R.ch.rotation.y = e[2]; R.pos = id; acender(id); }
function acender(id) { R.agua.visible = id === 'pia'; R.chamas.forEach(c => { c.visible = id === 'fogao'; }); R.luz = id; }
function tamanho(w, h) {
  const c = R.vista.camera, asp = w / h, meio = 4.4; c.position.set(9, 10, 11); c.lookAt(0.3, 0.6, 0.2);
  let hw = meio, hh = meio; if (asp > 1) hw = hh * asp; else hh = hw / asp;
  c.left = -hw; c.right = hw; c.top = hh * 0.95; c.bottom = -hh * 1.05; c.updateProjectionMatrix();
}
function anexar(el, estacao) {
  if (!R) montar();
  R.vista.host = el; if (estacao && estacao !== R.pos && !R.anda) porEm(estacao); show(R.vista);
}
function ir(id, aoChegar) {
  if (!R) { aoChegar && aoChegar(); return; }
  const a = R.ch.position.clone(), e = EST[id] || EST.porta, b = new THREE.Vector3(e[0], 0, e[1]);
  const dist = a.distanceTo(b);
  if (dist < 0.05) { porEm(id); aoChegar && aoChegar(); return; }
  R.anda = { a, b, d: 0, tot: dist, vel: Math.max(3, dist / 0.9), id, aoChegar, rot: e[2] };
}
function quadro(dt, t) {
  const ch = R.ch;
  if (R.anda) {
    const A = R.anda; A.d = Math.min(A.tot, A.d + dt * A.vel); const f = A.d / A.tot;
    ch.position.lerpVectors(A.a, A.b, f); ch.rotation.y = Math.atan2(A.b.x - A.a.x, A.b.z - A.a.z); walk(ch, t);
    if (f >= 1) { R.anda = null; porEm(A.id); const cb = A.aoChegar; cb && setTimeout(cb, 120); }
  } else { idle(ch, t); if (R.luz !== 'porta') ch.userData.arms.forEach((b, i) => { b.rotation.x = -0.9 + Math.sin(t * 5 + i) * 0.15; }); }
  R.chamas.forEach((c, i) => { c.scale.y = 1 + Math.sin(t * 18 + i) * 0.2; });
  R.vidro.material.color.set(R.luz === 'fogao' ? '#ffb347' : '#5a4038');
}
function soltar() { if (R && isShown(R.vista)) hide(R.vista); }
window.addEventListener('stage3d-lost', () => { R = null; });

window.Cozinha3D = { suportado: supported, anexar, ir, soltar, estado: () => R && { pos: R.pos, andando: !!R.anda } };
