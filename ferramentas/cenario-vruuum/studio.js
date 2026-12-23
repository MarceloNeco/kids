// Vruuum! scenery studio: lights, camera and the baking of each model into an image with a transparent background.
import { THREE, col } from './kit.js';

const SS = 2;   // drawn at twice the size and reduced: soft edges
let R;
export function renderer() {
  if (R) return R;
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setClearColor(0, 0);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; return R;
}
// look: { sun, sunK, sky, floor, ambK, rim, rimK, exposure }
export function stage(size, look, dir = [0.75, 1.05, 0.95]) {
  const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(look.sky, look.floor, look.ambK));
  const k = new THREE.DirectionalLight(look.sun, look.sunK); k.position.set(...dir).multiplyScalar(size * 2); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 5; k.shadow.bias = -0.0006; k.shadow.normalBias = 0.02 * size / 3;
  Object.assign(k.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.1, far: size * 6 }); k.shadow.camera.updateProjectionMatrix(); s.add(k);
  const rim = new THREE.DirectionalLight(look.rim, look.rimK); rim.position.set(-1, 0.6, -0.9); s.add(rim);
  if (look.side) { const q = new THREE.DirectionalLight(look.side, look.sideK || 1); q.position.set(-1, 0.1, 0.5); s.add(q); }
  return s;
}
function shot(scene, cam, w, h, exposure) {
  const r = renderer(); r.setSize(w * SS, h * SS, false); r.toneMappingExposure = exposure || 1; r.render(scene, cam);
  const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(r.domElement, 0, 0, w, h); return k;
}
const TILT = 0.12;
// model standing on the ground, w x h units; foot: part of the image below the point where it touches the ground
export function bakeProp(model, w, h, px, look, o = {}) {
  const s = stage(Math.max(w, h) * 0.75, look), foot = o.foot ?? 0.07, pw = px, ph = Math.round(px * h / w); s.add(model);
  if (o.shadow !== 0) {   // soft contact shadow, stretched away from the sun
    const k = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(10,14,30,.62)'); g.addColorStop(0.55, 'rgba(10,14,30,.32)'); g.addColorStop(1, 'rgba(10,14,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    const q = o.shadow || w * 0.42, m = new THREE.Mesh(new THREE.PlaneGeometry(q * 2.2, q * 1.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(-q * 0.14, 0.004, -q * 0.05); s.add(m);
  }
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h * (1 - foot), -h * foot, 0.1, 200), d = 40; cam.position.set(0, Math.sin(TILT) * d, Math.cos(TILT) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  return shot(s, cam, pw, ph, look.exposure);
}
// strip W units wide that repeats sideways: the model is placed three times
export function bakeStrip(make, W, H, px, py, look, o = {}) {
  const s = stage(W * 0.62, look, o.dir); const one = make(); [-1, 0, 1].forEach(k => { const g = one.clone(); g.position.x = k * W; s.add(g); });
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H, 0, 0.1, 400), d = 100, t = o.tilt ?? 0.1; cam.position.set(0, Math.sin(t) * d, Math.cos(t) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const k = shot(s, cam, px, py, look.exposure);
  if (o.haze) { const c = k.getContext('2d'), g = c.createLinearGradient(0, 0, 0, py), q = col(o.haze[0]), f = a => 'rgba(' + [q.r, q.g, q.b].map(v => Math.round(Math.pow(v, 1 / 2.2) * 255)).join(',') + ',' + a + ')'; g.addColorStop(0, f(o.haze[1])); g.addColorStop(1, f(o.haze[2])); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, px, py); }
  return k;
}
