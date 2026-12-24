/* Mão na Massa — the preview of the rewards: the cook, the car and the house as they are now (spec docs/specs/mao-na-massa-premios.md, R6).
   abrir(host, { calmo }) → { mudar(group), fechar }. It reads window.CozinhaLook, like the rest of the game. */
import { THREE, supported, group, soft, cyl, at, bake, light, frame, show, hide, dispose } from './stage3d.js';
import { cook, look, buggy, idle, cheer } from './characters3d.js';
import { PLACE, homeDecor } from './cidade3d.js';

let N = null;
function build() {
  const n = N, wide = n.host.clientWidth > n.host.clientHeight * 1.25; if (n.scene) dispose(n.scene);
  const scene = n.scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe9fb'); n.wide = wide;
  const ground = bake(group(cyl(60, 60, 0.1, '#9be078', 0, -0.12, 0, 40), soft(13, 0.1, 3.4, '#e6dcc8', 0, -0.04, 4.6, 0.04))); scene.add(ground);
  const house = PLACE.casa().g, home = group(house), d = homeDecor(look().home); bake(house, {}); home.add(d.g); home.position.set(wide ? 1.4 : 0.4, 0, -1.6); scene.add(home); n.decor = d.move;
  n.car = buggy(look().car); at(n.car, wide ? 3.6 : 1.75, 0.02, wide ? 4.7 : 4.9, -0.45); scene.add(n.car);
  n.chef = cook({ basket: false }); n.chef.scale.setScalar(1.75); at(n.chef, wide ? -1.9 : -1.45, 0, 5.4, 0.15); scene.add(n.chef);
  light(scene, 11); const front = new THREE.DirectionalLight('#fff6e8', 1.1); front.position.set(1, 3, 12); scene.add(front); n.pts = [[-3.4, 0, 5.6], [wide ? 5.2 : 3.2, 0, 5.6], [-3.4, 3.4, 5.4], [wide ? 5 : 3.2, wide ? 4.9 : 5.6, -1.6]].map(p => new THREE.Vector3(...p));
}
function aim() { const f = frame(N.camera, N.pts, 0.04, 0.2, { left: 0.02, right: 0.02, top: 0.04, bottom: 0.03 }); N.camera.position.copy(f.target).addScaledVector(f.dir, f.dist); N.camera.lookAt(f.target); N.camera.updateMatrixWorld(); }
function update(dt, t) {
  const n = N; if (!n) return; if (n.calm) { idle(n.chef, 0); if (n.decor) n.decor(1); return; }
  n.joy = Math.max(0, n.joy - dt / 1.2); if (n.joy) cheer(n.chef, 1 - n.joy); else idle(n.chef, t); n.chef.rotation.y = 0.15 + (n.joy ? Math.sin(n.joy * Math.PI) * 0.4 : Math.sin(t * 0.7) * 0.25);
  n.hop = Math.max(0, n.hop - dt * 1.6); n.car.position.y = 0.02 + Math.abs(Math.sin(n.hop * Math.PI * 2)) * 0.35; if (n.decor) n.decor(t);
}
function abrir(host, op) {
  N = { host, calm: op.calmo, joy: 0, hop: 0, camera: new THREE.PerspectiveCamera(30, 1, 0.5, 200) }; build();
  const v = N.view = { host, scene: N.scene, camera: N.camera, shadows: 'live', update, busy: () => !!(N && (N.joy || N.hop)), resize() { if (!N) return; if ((host.clientWidth > host.clientHeight * 1.25) !== N.wide) { build(); v.scene = N.scene; } aim(); } }; show(v); aim();
  return { mudar(what) { if (!N) return; build(); v.scene = N.scene; aim(); if (what === 'car') N.hop = 1; else N.joy = 1; }, fechar() { if (N && N.view === v) { hide(v); dispose(N.scene); N = null; } } };
}
window.addEventListener('stage3d-lost', () => { N = null; });
window.Wardrobe3D = { suportado: supported, abrir };
