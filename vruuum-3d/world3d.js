/* Vruuum! 2.0: the world of the race in real 3D. Spec: docs/specs/vruuum-3d.md.
   The race (rules, menus, score, sparks) is the one of ../vruuum; this file only takes the place of the drawing of the world: desenho.js
   calls view() for each player and goes on painting the score and the effects on its own transparent canvas, in front.
   Order inside a view: ground and road, sky (only where nothing was drawn), shadows, vehicles, pictures facing the camera, glass. */
import * as THREE from '/motor-pixel/1.0/libs/three.module.js';
import { Vehicle, Builder, measure as sizeOf } from './vehicle3d.js';
import { Batch, Sheet, pages, setup } from './batch3d.js';
import { Track, Table, Relief } from './track3d.js';

const D = window.VruuumDesenho, S3 = window.VruuumScenery, P = window.VruuumPista, MOD = window.VruuumModelos, CAV = window.VruuumCavalo, CARS = window.VruuumVeiculos;
const SEG = P.SEG, WIDE = P.LARGURA, PI = Math.PI, N = D.nucleo, PROF = N.PROF, JOG = N.JOG_Z, EYE = N.ALTURA_CAM, FLY = N.ALT_VOO, WHITE = [255, 255, 255];
const core = Object.create(N); core.NIGHT = {}; Object.keys(S3.NIGHT).forEach(k => { core.NIGHT[k] = N.hexRgb(S3.NIGHT[k]); });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = N.mixRgb, rgb = N.hexRgb, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const NEAR = 60, FAR = 90000, A = (FAR + NEAR) / (FAR - NEAR), B = -2 * FAR * NEAR / (FAR - NEAR), hexCache = {}, hex = h => hexCache[h] || (hexCache[h] = rgb(h));

const M3 = window.VruuumMundo3D = { on: false, flat: false, capture: false };   // flat: no 3D for good, the drawing of Vruuum! takes over
let gl = null, scene, dummy, track, sky, front, small, race, live, at = {}, built = null, cars = new Map(), frame = 0, tick = { frames: 0, calls: 0, triangles: 0 }, count = { calls: 0, triangles: 0 }, step = 0, slow = 0;

/* ---------- pictures ---------- */
// what is already in the graphics chip does not stay in the memory of the phone too (docs/specs/vruuum-memoria.md)
const once = t => { t.onUpdate = () => { t.onUpdate = null; const i = t.image; if (i && i.close) i.close(); else if (i && i.getContext) i.width = i.height = 1; }; return t; };
function grain() {   // asphalt: dark and light grit and the marks of the wheels
  const k = document.createElement('canvas'); k.width = 512; k.height = 256; const c = k.getContext('2d');
  for (let i = 0; i < 5200; i++) { const a = S3.hash(i), b = S3.hash(i * 3 + 7), z = 0.6 + S3.hash(i * 5 + 1) * 1.7; c.fillStyle = i % 5 < 2 ? 'rgba(255,255,255,' + (0.05 + b * 0.09) + ')' : 'rgba(8,8,20,' + (0.08 + b * 0.14) + ')'; for (const o of [0, 256]) c.fillRect(a * 512, (S3.hash(i * 7 + 2) * 256 + o) % 256, z, z * 1.8); }
  [0.17, 0.33, 0.5, 0.67, 0.83].forEach(x => { const g = c.createLinearGradient((x - 0.06) * 512, 0, (x + 0.06) * 512, 0); g.addColorStop(0, 'rgba(10,8,24,0)'); g.addColorStop(0.5, 'rgba(10,8,24,.13)'); g.addColorStop(1, 'rgba(10,8,24,0)'); c.fillStyle = g; c.fillRect((x - 0.06) * 512, 0, 0.12 * 512, 256); });
  const t = setup(new THREE.CanvasTexture(k), true); t.premultiplyAlpha = false; return t;
}
function smallSheet() {   // the little drawings that are always the same: stars, cones, traffic
  small = new Sheet(2048, 2048); const o = N.base; pages.uBase.value = small.tex; at.base = {};
  Object.keys(o).filter(k => o[k] && o[k].free).sort((a, b) => o[b].ph - o[a].ph).forEach(k => { const s = o[k], q = /^(estrela|cone|turbo|rampa|onibus|carro|lancha|aviao|seta|boia|lama|oleo|redemoinho|passaro|nuvem|anel|corrente|balao)/.test(k) ? 1 : 0.62; at.base[k] = { t: small.put(0, s.img.width * q, s.img.height * q, (c, w, h) => c.drawImage(s.img, 0, 0, w, h)), w: s.w, h: s.h, foot: s.foot || 0 }; s.free(); }); once(small.tex);
}
function raceSheet() {   // the ones of this race: arches with the names, lights, clouds
  if (!race) { race = new Sheet(2048, 2048); pages.uRace.value = race.tex; } race.clear(); const pic = (i, w, h) => race.put(1, w || i.width, h || i.height, (c, x, y) => c.drawImage(i, 0, 0, x, y));
  at.arch = s => at.arches.get(s); at.arches = new Map(); [N.largada, N.chegada].concat(N.portais).forEach(s => { if (s) { at.arches.set(s, { t: pic(s.img), w: s.w, h: s.h, foot: s.foot || 0 }); s.free(); } });
  at.stars = pic(N.base.estrelasCeu, 1024, 300); at.clouds = pic(S3.clouds(), 1024, Math.round(1024 * S3.clouds().height / S3.clouds().width)); at.cloudRatio = S3.clouds().width / S3.clouds().height; at.sun = pic(S3.sun());
  at.glow = race.put(1, 128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 63); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  at.disc = race.put(1, 128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 63); g.addColorStop(0, '#fff'); g.addColorStop(0.72, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const w = race.put(1, 12, 12, c => { c.fillStyle = '#fff'; c.fillRect(-4, -4, 20, 20); }); at.white = [1, (w[1] + w[3]) / 2, (w[2] + w[4]) / 2, (w[1] + w[3]) / 2, (w[2] + w[4]) / 2];
  at.names = new Map();
}
// little squares painted again while they move: the driver's head, the surprise box, the things thrown
class Live {
  constructor() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 640; this.tex = new THREE.CanvasTexture(cv); this.one = document.createElement('canvas'); this.one.width = this.one.height = 128; this.c = this.one.getContext('2d'); this.small = new THREE.CanvasTexture(this.one);
    for (const t of [this.tex, this.small]) { setup(t); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } this.slots = new Map(); this.at = new THREE.Vector2(); pages.uLive.value = this.tex;
  }
  clear() { this.slots.clear(); }
  get(key, mark, draw, low) {   // mark: paint again only when it changes; low: without the top (ears would go through the roof)
    let s = this.slots.get(key); if (!s) { const n = this.slots.size; if (n >= 25) return null; const x = n % 5 * 128, y = Math.floor(n / 5) * 128; s = { x, y, mark: null, t: [4, (x + 1) / 640, (y + 1) / 640, (x + 127) / 640, (y + 127) / 640] }; this.slots.set(key, s); }
    if (s.mark !== mark) { s.mark = mark; const c = this.c; c.clearRect(0, 0, 128, 128); c.save(); if (low) { c.beginPath(); c.arc(64, 74, 31.5, 0, PI * 2); c.rect(0, 80, 128, 48); c.clip(); } draw(c); c.restore(); gl.copyTextureToTexture(this.small, this.tex, null, this.at.set(s.x, s.y)); } return s.t;   // only this square goes to the graphics chip
  }
}

/* ---------- worlds in memory ---------- */
const breath = () => new Promise(ok => setTimeout(ok, 24));   // lets the game draw between one big picture and the next
let turn = Promise.resolve();
const alone = job => { const p = turn.then(job); turn = p.then(breath, breath); return p; };
// the picture is unpacked away from the game, never at the moment it goes to the graphics chip (on a phone the screen froze for up to 1 s)
let thin = false;   // the phone already took the 3D back once: pictures half as wide, a quarter of the memory
function picture(url) {
  if (!window.createImageBitmap) return S3.image(url);
  return fetch(url).then(r => { if (!r.ok) throw new Error('scenery image missing: ' + url); return r.blob(); }).then(b => createImageBitmap(b, Object.assign({ premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }, thin && !/-ground/.test(url) ? { resizeWidth: 1024, resizeQuality: 'high' } : {}))).catch(() => S3.image(url));
}
const worlds = {}, base = () => (window.VruuumEdicao ? window.VruuumEdicao.base : '') + 'scenery/';
function load(w) {
  if (worlds[w]) return worlds[w].promise; const r = worlds[w] = { ready: false };
  r.promise = Promise.all(['day', 'night', 'ground'].map(p => picture(base() + w + '-' + p + '.webp'))).then(([day, night, ground]) => {
    if (worlds[w] !== r) return; const cut = (y, h) => { const k = document.createElement('canvas'); k.width = 512; k.height = h; k.getContext('2d').drawImage(ground, 0, y, 512, h, 0, 0, 512, h); return k; };
    const g = cut(0, 512); r.flat = S3.average(g, 0, 512); r.size = [day.width, day.height].map(v => v * 2048 / day.width); const T = i => setup(new THREE.Texture(i)), R = i => setup(new THREE.CanvasTexture(i), true);
    r.day = T(day); r.night = T(night); r.ground = R(g); r.brick = R(S3.bricks(w)); r.wall = S3.data[w].cliff ? R(cut(512, 256)) : null; r.all = [r.day, r.night, r.ground, r.brick, r.wall].filter(Boolean);
    let q = Promise.resolve(); if (gl) r.all.forEach(t => { once(t); q = alone(() => { if (worlds[w] === r) gl.initTexture(t); }); });
    return q.then(() => { if (worlds[w] !== r) return; if (gl) track.dress(w, r); r.ready = true; });
  }); r.promise.catch(() => { r.failed = true; }); return r.promise;
}
function keep(list) {
  Object.keys(worlds).forEach(w => { if (list.indexOf(w) < 0 && worlds[w].ready) { worlds[w].all.forEach(t => t.dispose()); track.dress(w, null); delete worlds[w]; } });
  list.forEach(w => { load(w).catch(() => {}); });
}
const got = w => worlds[w] && worlds[w].ready ? worlds[w] : null; M3.ready = w => !!got(w);

/* ---------- start ---------- */
function start() {
  const cv = document.getElementById('mundo3d'); if (!cv || !window.WebGL2RenderingContext) return;
  if (!window.VruuumForce3D) {   // 3D drawn by the processor is too slow to play: the race keeps the drawing of Vruuum!
    const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!probe) return;
    const info = probe.getExtension('WEBGL_debug_renderer_info'), name = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER)), lose = probe.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext(); if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return;
  }
  try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; return; }
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.setPixelRatio(1); gl.setScissorTest(true);
  scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false; dummy = new THREE.Camera(); track = new Track(scene, core); track.u.uGrain.value = grain(); sky = new Batch(scene, 10, true); front = new Batch(scene, 40, true); live = new Live();
  // a phone short of memory takes the 3D away: the race goes on with the simple drawing and, when it is given back, everything is made
  // again, lighter. Not back in 6 s, or taken 3 times: the drawing of Vruuum! for good
  let lost = 0, wait = 0; const giveUp = () => { if (!M3.on) M3.flat = true; };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (M3.on) lost++; M3.on = false; clearTimeout(wait); if (lost > 2) giveUp(); else wait = setTimeout(giveUp, 6000); });
  cv.addEventListener('webglcontextrestored', () => { clearTimeout(wait); if (M3.flat) return; thin = true; Object.keys(worlds).forEach(w => { track.dress(w, null); delete worlds[w]; }); small = race = built = null; gl.setScissorTest(true); M3.on = true; });
  M3.on = true;
}
function prepare(e) {
  built = e.pista; skids.clear(); cars.forEach(v => { scene.remove(v.group); v.dispose(); }); cars.clear(); if (!small) smallSheet(); raceSheet(); live.clear(); track.prepare(e.pista); grid = e.fase === 'contagem' ? spread(e) : null;
}
// at the start everybody stands close together: here the ones in the same lane get room for the whole vehicle, and in the first seconds of the race they slide to their real places
let grid = null;
function spread(e) {
  const long = (vv, h) => { if (!vv) return 500; const m = MOD.MODELOS[vv.modelo || vv.id]; return vv.cavalo ? 520 : m ? m.comp * h / m.alt : 500; }, all = e.jogadores.map((p, k) => ({ z: p.z, x: p.x, len: long(N.VEIC[p.n], (N.carrosJog[p.n] || {}).h || 1000), me: true, air: !!N.VOA[p.n] })).concat(e.rivais.map((r, k) => ({ z: r.z, x: r.x, k, len: N.RIV[k] ? long(N.RIV[k].veic, N.RIV[k].spr.h) : 500, air: !!(N.RIV[k] && N.RIV[k].voa) }))), out = e.rivais.map(() => 0), z0 = e.jogadores[0].z;
  P.FAIXAS.forEach(lane => [true, false].forEach(air => { const row = all.filter(a => a.air === air && Math.abs(a.x - lane) < 0.5), go = (list, s) => { let edge = null; list.forEach(a => { const z = a.me || edge == null ? a.z : s > 0 ? Math.max(a.z, edge + a.len / 2 + 220) : Math.min(a.z, edge - a.len / 2 - 220); if (!a.me) out[a.k] = z - a.z; edge = z + s * a.len / 2; }); }; go(row.filter(a => a.me || a.z >= z0).sort((a, b) => a.z - b.z || (a.me ? -1 : 1)), 1); go(row.filter(a => a.me || a.z < z0).sort((a, b) => b.z - a.z), -1); }));
  return out;
}

/* ---------- vehicles ---------- */
const CAM_HORSE = { alt: 3.25, y: 0, z: 0 };
function run(vv, id, colour, phase, o) {   // hands the pieces of the vehicle over to a Builder
  return g3 => { g3.setAspect = MOD.aspecto; if (vv.cavalo) { CAV.montar(0, 0, 100, 100, colour, phase, { yaw: 0 }, o.corpo, o.t, vv.bicho, g3); g3.blob(0, 0); } else MOD.montar(id, 0, 0, 100, 100, colour, phase, 0, 0, { t: o.t, voo: o.voo, giroCabeca: o.giro, barco: o.boat, corpo: o.corpo, kit: o.kit, ri: o.ri || 0, g3 }); };
}
function vehicle(key, vv, big) {
  const id = vv.modelo || vv.id, k = key + ':' + id; let v = cars.get(k); if (!v) { v = new Vehicle(id, big); v.vv = vv; v.cam = vv.cavalo ? CAM_HORSE : { alt: MOD.MODELOS[id].alt, y: MOD.MODELOS[id].y, z: MOD.MODELOS[id].z || 0 }; v.flying = vv.grupo === 'ar'; scene.add(v.group); v.seen = -99; cars.set(k, v); } return v;
}
const CLOSED = ['classico', 'gt', 'super', 'policia', 'monstrao', 'furgao', 'escolar', 'van', 'guincho', 'pelucias'];   // with a roof: ears and hats stay under it
const headState = (seed, period, t) => window.VruuumCabeca.estado(t, seed, period);
function head(key, vv, info, seed, period, t, near) {   // the living head, from behind, that turns now and then to smile
  if (vv.semPiloto) return null; const s = headState(seed, period, t), still = !s.giro && !(info.personagem && info.personagem.rabo);
  if (stand) { const g = Math.round(stand.face * 12) / 12, b = vv.bare || (vv.bare = Object.assign(Object.create(vv), { aberto: true })); return live.get('h' + key, g + ':' + (info.personagem && info.personagem.rabo ? Math.floor(t * 12) : 0), c => window.VruuumCabeca.desenhar(c, b, 0, 0, 128, 128, info, t, seed, period, { x: 64, y: 74, r: 30, giro: g }), CLOSED.indexOf(vv.id) >= 0); }   // podium
  const open = vv.bare || (vv.bare = Object.assign(Object.create(vv), { aberto: true })); return live.get('h' + key, still ? 'back' : Math.floor(t * (near ? 15 : 7)), c => window.VruuumCabeca.desenhar(c, open, 0, 0, 128, 128, info, t, seed, period, { x: 64, y: 74, r: 30 }), CLOSED.indexOf(vv.id) >= 0);
}

/* ---------- one view ---------- */
const V = {}, p0 = [0, 0, 0], u0 = [0, 0, 0], w0 = [0, 0, 0], q0 = [0, 0, 0];
const toCam = (p, out) => { out[0] = dot(p, V.d); out[1] = dot(p, V.u); out[2] = dot(p, V.f); return out; };
const sx = q => V.cx + q[0] / q[2] * PROF * V.K, sy = q => V.cy - q[1] / q[2] * PROF * V.KY;
const fog = z => Math.pow(clamp((z / SEG - V.fog0) / V.fog1, 0, 1), 1.35) * V.mist;
function put(s, x, y, esc, z, night, alpha, tint, tall) {   // a picture standing on the point (x, y) of the screen
  if (!s || !s.t) return; const w = s.w * esc, h = s.h * (tall || esc); if (w < 1.5) return; front.rect(x - w / 2, y - h * (1 - s.foot), w, h, z, s.t, tint || WHITE, alpha == null ? 1 : alpha, 0, night || 0, fog(z));
}
const glow = (x, y, r, c, a, z) => { if (r > 0.8 && a > 0.01) front.rect(x - r, y - r, r * 2, r * 2, z, at.glow, c, Math.min(1, a), 1); };
function flat(x, y, w, h, c, a, z, add) { front.rect(x, y, w, h, z, at.white, c, a, add || 0, 0, add ? 0 : fog(z)); }

function setView(v, g, o, d, u, f) {
  Object.assign(V, { w: v.w, h: v.h, K: g.K, KY: g.KY, cx: g.cx, cy: g.cy, d, u, f }); const a = 2 * PROF * g.K / v.w, b = 2 * PROF * g.KY / v.h, x = 2 * o.shakeX / v.w, y = 1 - 2 * (g.cy + o.shakeY) / v.h;
  track.u.uPV.value.set(a * d[0] + x * f[0], a * d[1] + x * f[1], a * d[2] + x * f[2], 0, b * u[0] + y * f[0], b * u[1] + y * f[1], b * u[2] + y * f[2], 0, A * f[0], A * f[1], A * f[2], B, f[0], f[1], f[2], 0);
}
M3.view = function (c, v, e, ji, o) {
  if (built !== e.pista || at.start !== N.largada) { prepare(e); at.start = N.largada; }
  const direct = c.canvas.id === 'tela' && !M3.capture, q = step > 1 ? 0.7 : 1, W = Math.max(1, Math.round(o.W * q)), H = Math.max(1, Math.round(o.H * q)); if (V.W !== W || V.H !== H) { gl.setSize(W, H, false); V.W = W; V.H = H; }
  if (ji === 0 || !o.two) { frame++; tick.frames++; count.calls = count.triangles = 0; wanted(e); }
  const j = e.jogadores[ji], pista = e.pista, segs = pista.segs, vs = N.VS[ji], g = o.g, now = Date.now() / 1000, T = track.table, jS = P.achar(pista, j.z), f1 = (j.z % SEG) / SEG, jY = jS.p1.y + (jS.p2.y - jS.p1.y) * f1, camX = j.x * WIDE;
  const reach = Math.round((o.two ? 130 : 240) * (step > 2 ? 0.62 : 1)); V.fog0 = reach * 0.36; V.fog1 = reach * 0.62; V.free = !!(o.loop || o.orbit); V.mist = V.free ? 0.55 : 0.88; V.th = 0; let from, to;
  if (o.loop) {
    const l = o.loop, at2 = N.noLooping(l, j.z, j.x), fr = at2.f == null ? [0, 0, 1] : [0, Math.sin(at2.f), Math.cos(at2.f)], up = at2.up, y0 = segs[l.ini].p1.y, pos = at2.p.map((p, k) => p - fr[k] * JOG + up[k] * EYE);
    setView(v, g, o, [1, 0, 0], up, fr); from = l.ini - 120; to = l.fim + 200; T.fill(pista, from, to, l.ini, 0, [pos[0], pos[1] + y0, pos[2] + l.ini * SEG], false);
  } else if (o.orbit) {
    const th = o.orbit.th, far = JOG * (1 + o.orbit.zoom * 1.3), i = Math.floor(j.z / SEG); V.th = th; setView(v, g, o, [Math.cos(th), 0, Math.sin(th)], [0, 1, 0], [-Math.sin(th), 0, Math.cos(th)]);
    from = i - 170; to = i + 210; T.fill(pista, from, to, i, -(jS.curva * f1), [camX + Math.sin(th) * far, jY + EYE * (1 + o.orbit.zoom * 0.25) + FLY * o.fly, j.z - Math.cos(th) * far], o.flying);
  } else {
    const camZ = Math.max(0, j.z - JOG), i = Math.floor(camZ / SEG); let ahead = reach; if (!o.flying) pista.loops.forEach(l => { if (l.fim > i && l.ini < i + ahead) ahead += Math.min(P.LOOP_N, l.fim - i); });
    setView(v, g, o, [1, 0, 0], [0, 1, 0], [0, 0, 1]); from = i - 2; to = Math.min(i + ahead, i + 500); T.fill(pista, from, to, i, -(segs[i].curva * (camZ % SEG) / SEG), [camX, jY + EYE + FLY * o.fly, camZ], o.flying);
  }
  const night = N.noiteEm(jS.i), m = jS.mundo, name = pista.mundos[m], old = m > 0 ? pista.mundos[m - 1] : name, f = m > 0 ? Math.min(1, (jS.i - Math.round(pista.chegada / 4 * m)) / 90) : 1, pal = k => mix(mix(hex(N.TEMAS[old].ceu[k]), hex(N.TEMAS[name].ceu[k]), f), mix(hex(N.NEON[old].ceu[k]), hex(N.NEON[name].ceu[k]), f), night);
  Object.assign(V, { e, j, ji, o, pista, night, name, old, blend: f, top: pal(0), foot: pal(1), now, from, to, dark: Math.max(night, N.TEMAS[name].noite ? 1 : 0), lit: jS.tunel ? 1 : night, tall: 1 - 0.85 * o.fly });
  [m, f < 1 && m > 0 ? m - 1 : m + 1].forEach(k => { const r = pista.mundos[k] && got(pista.mundos[k]); if (r) { pages[k % 2 ? 'uDayB' : 'uDayA'].value = r.day; pages[k % 2 ? 'uNightB' : 'uNightA'].value = r.night; } });
  V.far = got(name) ? mix(got(name).flat, got(name).flat.map((x, k) => x * core.NIGHT[name][k] / 255), night) : N.corPedaco(pista, jS).num.grama[0];
  const u = track.u, car = N.INFO[j.n] && N.INFO[j.n].cor || '#2bf4ff', s255 = (t, c3, k) => t.value.set(c3[0] / 255 * k, c3[1] / 255 * k, c3[2] / 255 * k), hw = N.carrosJog[j.n].w / WIDE / 2;
  u.uFrom.value = T.from; u.uTo.value = T.to; u.uTall.value = V.tall; u.uTime.value = now % 1000; u.uFog.value.set(V.fog0, V.fog1, V.mist); s255(u.uHaze, V.foot, 1); s255(pages.uHaze, V.foot, 1); s255(u.uSky, mix(V.top, V.foot, 0.5), 1); u.uNeon.value = N.ESTILO === 'colorido' ? 0 : 1;
  const lamp = o.orbit ? 0 : V.lit; u.uGlow.value.set(1, 0.94, 0.78, lamp * 0.34); u.uTrail.value.set(j.x, hw * 0.8, j.z / SEG, o.flying ? 0 : clamp(j.turbo, 0, 1) * 0.8); const cc = hex(car); u.uUnder.value.set(cc[0] / 255, cc[1] / 255, cc[2] / 255, o.flying ? 0 : lamp * (0.42 + Math.sin(now * 4) * 0.08));
  if (j.livre > 0) u.uUnder.value.set(0.35, 1, 0.55, Math.min(1, j.livre * 2) * (0.6 + Math.sin(now * 9) * 0.15));   // just after a crash nothing hits again: the light under the car says so
  const veil = mix([240, 247, 255], [14, 11, 46], night); u.uVeil.value.set(veil[0] / 255, veil[1] / 255, veil[2] / 255, 0.5 * o.fly);
  track.material('templo').uniforms.uWet.value = M3.wet ? 1 : 0; track.show(from, to, o.flying);
  sky.start(v.w, v.h, A, B, o.shakeX, o.shakeY); front.start(v.w, v.h, A, B, o.shakeX, o.shakeY); V.over = [];
  paintSky(vs); clip(); scenery(); weather(!!jS.tunel, camX, jY + FLY * o.fly); vehicles(); sky.finish(); front.finish();
  const x = Math.round(v.x * q), y = Math.round((o.H - v.y - v.h) * q), w = Math.round(v.w * q), h = Math.round(v.h * q); gl.setViewport(x, y, w, h); gl.setScissor(x, y, w, h); gl.clear(true, true, true); gl.render(scene, dummy);
  count.calls += gl.info.render.calls; count.triangles += gl.info.render.triangles; tick.calls = count.calls; tick.triangles = count.triangles;
  if (!direct) c.drawImage(gl.domElement, x, H - y - h, w, h, -o.shakeX, -o.shakeY, v.w, v.h);
  V.over.forEach(fn => fn(c));
};
function wanted(e) {   // the world of each player and the neighbour: the one before while the background still blends, then the next
  const ms = e.pista.mundos, list = []; e.jogadores.forEach(j => { const s = P.achar(e.pista, j.z), m = s.mundo, n = m > 0 && s.i - Math.round(e.pista.chegada / 4 * m) < 95 ? ms[m - 1] : ms[m + 1]; [ms[m], n].forEach(w => { if (w && list.indexOf(w) < 0) list.push(w); }); }); keep(list.slice(0, 3));
}
const pageOf = w => 2 + V.pista.mundos.indexOf(w) % 2;
function paintSky(vs) {
  const { w, h, K, night, dark, o } = V, u = V.u, f = V.f; let yh = V.cy, up = true, show = 1;
  if (o.loop) { up = u[1] > 0; show = up ? clamp((u[1] - 0.3) * 2, 0, 1) : 0; yh = Math.abs(u[1]) < 1e-3 ? (f[1] > 0 ? 1e5 : -1e5) * (up ? 1 : -1) : clamp(V.cy + f[1] * PROF * V.KY / u[1], -1e5, 1e5); }
  const foot = V.foot, top = V.top, Z = 1e9, far = V.far, near = mix(far, foot, 0.35);
  if (up) { const y0 = Math.min(0, yh - h * 0.3); sky.rect(-20, y0 - 20, w + 40, yh - y0 + 21, Z, at.white, top, 1, 0, 0, 0, foot); if (yh < h) { sky.rect(-20, yh, w + 40, h * 0.35, Z, at.white, o.orbit ? mix(far, foot, 0.5) : foot, 1, 0, 0, 0, near); sky.rect(-20, yh + h * 0.35, w + 40, h * 1.6, Z, at.white, near, 1, 0, 0, 0, far); } }
  else { sky.rect(-20, yh, w + 40, Math.max(h, h - yh) + 20, Z, at.white, foot, 1, 0, 0, 0, top); sky.rect(-20, Math.min(yh, 0) - 40, w + 40, Math.max(0, yh) + 40, Z, at.white, far, 1, 0, 0, 0, near); }
  // going down a looping the horizon is above the screen: no sky to paint. A strip of no height never advances, and the page froze for good
  if (!show || yh < 2) return; const strip = (t, ratio, y, tall, off, a, c) => { const tw = tall * ratio; if (!(tw > 1)) return; for (let x = -((off % 1 + 1) % 1) * tw; x < w; x += tw) sky.rect(x, y - tall, tw + 0.5, tall, Z, t, c || WHITE, a); }, turn = V.th / (PI * 2);
  if (dark > 0) strip(at.stars, 1024 / 300, yh, Math.max(yh, 40), vs.nuvemX * 0.5 + turn * 2, dark * show);
  if (o.orbit == null && !o.loop) {
    if (N.TEMAS[V.name].sol && dark < 1) sky.rect(w * 0.78 - K * 0.42, yh * 0.35 - K * 0.42, K * 0.84, K * 0.84, Z, at.sun, WHITE, 1 - dark);
    if (night > 0) { sky.rect(w * 0.8 - K * 0.32, yh * 0.3 - K * 0.32, K * 0.64, K * 0.64, Z, at.glow, [191, 212, 255], 0.4 * night, 1); sky.rect(w * 0.8 - K * 0.06, yh * 0.3 - K * 0.06, K * 0.12, K * 0.12, Z, at.disc, [238, 243, 255], night); }
  }
  if (dark < 1) strip(at.clouds, at.cloudRatio, yh * 0.86, yh * 0.62, vs.nuvemX * 0.6 + turn, 0.75 * (1 - dark) * show);
  const back = (nm, a) => { const s = got(nm); if (!s) return; const L = S3.data[nm].layers, un = Math.min(K * 0.15, V.cy / 7.2), pg = pageOf(nm); ['far', 'mid', 'near'].forEach(n => { const b = L[n], k = un * 40 / b[2], tw = b[2] * k, th = b[3] * k, x0 = -((((vs.giro + V.th * 0.6) * S3.SPEED[n] * un * 10 + tw * 0.13) % tw + tw) % tw); if (!(tw > 1)) return; for (let x = x0; x < w; x += tw) sky.rect(x, yh + 2 - th, tw + 0.5, th, Z, [pg, (b[0] + 0.5) / s.size[0], (b[1] + 0.5) / s.size[1], (b[0] + b[2] - 0.5) / s.size[0], (b[1] + b[3] - 0.5) / s.size[1]], WHITE, a, 0, night); }); };
  if (V.blend < 1) back(V.old, show); back(V.name, V.blend * show);
}
// highest point of the road drawn so far, per stretch: what is below it is behind a hill (only for what is painted on the other canvas)
let hide = new Float32Array(520);
function clip() { let y = V.h; for (let i = V.from; i < V.to; i++) { const k = i - V.from; hide[k] = y; if (V.free) continue; const s = V.pista.segs[clamp(i, 0, V.pista.segs.length - 1)]; if (s.loop && !V.o.flying) continue; track.table.point(i * SEG, 0, 0, p0); if (p0[2] > NEAR) y = Math.min(y, V.cy - p0[1] / p0[2] * PROF * V.KY); } }

function prop(kind, w, i) {   // the photo of the studio model, or the old little drawing while it has not arrived
  const s = got(w), data = s && S3.data[w].props, n = data && (data[kind + '~2'] && S3.hash(i) < 0.5 ? kind + '~2' : kind), d = data && data[n];
  return d ? { t: [pageOf(w), (d[0] + 0.5) / s.size[0], (d[1] + 0.5) / s.size[1], (d[0] + d[2] - 0.5) / s.size[0], (d[1] + d[3] - 0.5) / s.size[1]], w: d[4], h: d[5], foot: d[6], photo: true } : at.base[kind];
}
const DIM = n => { const v = 255 * (1 - 0.6 * n); return [v, v, v]; };
function scenery() {
  const { pista, e, ji, o, K, KY, now } = V, segs = pista.segs, T = track.table, R = track.relief, fly = o.flying, last = segs.length - 1, L = o.loop, small3 = step > 1;
  const a0 = Math.max(0, V.from), a1 = Math.min(last, V.to - 1), N3 = i => N.NEON[pista.mundos[segs[i].mundo]].borda; let prev = null;
  for (let i = a1; i >= a0; i--) {
    const s = segs[i]; if (s.loop && !fly) { prev = null; continue; } T.point(i * SEG, 0, 0, p0); const bx = p0[0], by = p0[1], bz = p0[2]; toCam(p0, q0); const z = q0[2];
    if (z < 90 || z > V.fog0 * SEG + V.fog1 * SEG + 4000) { prev = null; continue; } const n = N.noiteEm(i), w = pista.mundos[s.mundo], esc = PROF / z * K, escY = PROF / z * KY, X = sx(q0), Y = sy(q0), far = z > 720, wide = esc * WIDE, YA = Y - escY * FLY, dn = z / SEG;
    if (V.free) { if (X < -V.w || X > V.w * 2) { prev = null; continue; } }
    const spot = (x, y) => { T.point(i * SEG, x, y + (fly || Math.abs(x) > 1.35 ? R.height(i, x, V.tall) : 0), p0); return toCam(p0, q0); };
    if (s.tunel && fly && i % 3 === 0) ring(i, X, YA, esc, escY, z, mix([255, 209, 102], hex(N3(i)[Math.floor(i / 3) % 2]), n));
    if (s.entrada && !fly) { const b = prop('tunnel_' + w, w, i); if (b) put(b, X, Y, esc, z, n, 1, null, escY); }
    if (n > 0.02 && !s.tunel && far) { if (i % 8 === 0 && !V.free) posts(i, X, Y, esc, escY, z, N3(i), n); if (i % 48 === 24) gate(i, X, fly ? YA : Y, esc, escY, z, N3(i), n, fly); }
    if (far && dn < 62 && !s.tunel && !s.agua && !fly && !small3 && got(w)) for (let k = 0; k < 2; k++) {   // grass, flowers and pebbles
      const a = S3.hash(i * 3 + k), b = S3.hash(i * 5 + k + 40); if (a > 0.72) continue; const x = ((i + k) % 2 ? 1 : -1) * (s.parede ? 1.2 + b * 0.4 : k ? 1.2 + b * 0.35 : 1.5 + b * b * 3), q = spot(x, 0); put(prop(w + (a < 0.4 ? 0 : a < 0.58 ? 1 : 2), w, i), sx(q), sy(q), PROF / q[2] * K * (0.8 + b * 0.5), q[2], n);
    }
    if (far) for (let k = 0; k < s.enfeites.length; k++) {
      const en = s.enfeites[k]; if (s.parede && !fly && Math.abs(en.x) > 1.6) continue;
      if (en.tipo === 'setaD' || en.tipo === 'setaE') { if (!fly) { const q = spot(en.x, 450); put(at.base[en.tipo + (Math.floor(now * 9) % 4)], sx(q), sy(q), PROF / q[2] * K, q[2]); } continue; }
      if (en.tipo === 'portal' || en.tipo === 'chegada' || en.tipo === 'largada') { arch(at.arch(en.tipo === 'portal' ? N.portais[en.mundo] : N[en.tipo]), i, fly ? FLY - 1900 : 0); continue; }
      const b = prop(en.tipo, w, i + k); if (!b) continue; const q = spot(en.x, 0); if (L) { const xo = i < L.ini ? L.desvio : 0, zo = i < L.ini ? 1 : -1, zl = (i < L.ini ? i - L.ini : i - L.fim) * SEG, xl = (i < L.ini ? 0 : L.desvio) + en.x * WIDE; if (zl * zo > -7000 && xl > Math.min(xo, L.desvio - xo) - WIDE * 1.3 - b.w * 0.3 && xl < Math.max(xo, L.desvio - xo) + WIDE * 1.3 + b.w * 0.3) continue; }
      lean(b, q, n, b.photo ? null : DIM(n));
    }
    if (fly && far && i % 6 === 0) { const h = N.hash(i), side = h < 0.5 ? -1 : 1, x = X + esc * side * (2.2 + N.hash(i + 7) * 1.6) * WIDE, y = YA + escY * (N.hash(i + 3) - 0.35) * 2600, dk = Math.max(n, N.TEMAS[w].noite ? 1 : 0); if (dk < 0.98) put(at.base.nuvemFofa, x, y, esc, z, 0, 1 - dk); if (dk > 0.02) put(at.base.nuvemNoite, x, y, esc, z, 0, dk); }
    for (let k = 0; k < s.coisas.length; k++) {
      const co = s.coisas[k]; if (co.pego[ji]) continue; const sea = !fly && s.agua, kind = co.tipo, day = fly ? N.sprCeu(kind) : sea ? N.sprAgua(kind) : kind, dark = kind === 'estrela' ? 'estrelaNeon' : fly || sea ? day : N.ITEM_NEON[kind] || kind;
      const alt = co.alt + (kind === 'estrela' ? Math.sin(e.t * 5 + i) * 80 : 0), x = X + esc * co.x * WIDE, y = fly ? YA - escY * (alt - (kind === 'turbo' ? 150 : 0)) : Y - escY * alt;
      if (kind === 'caixa') { const r = esc * 330, t = live.get('box', Math.floor(now * 14), c => N.caixaSurpresa(c, 64, 64 + 42 * 1.3 + Math.sin(e.t * 3) * 42 * 0.15, 42 / 330, e.t, 0, 0)), yy = (fly ? y : Y) - r * 1.3 - Math.sin(e.t * 3 + i) * r * 0.15, b = r * 64 / 42; if (t && r > 1) front.rect(x - b, yy - b, b * 2, b * 2, z, t, WHITE, 1, 0, 0, fog(z)); continue; }
      if (kind === 'estrela') { const p = 0.5 + 0.5 * Math.sin(e.t * 4 + i); glow(x, y - esc * 260, esc * 520, [255, 209, 102], (0.25 + 0.25 * p) * (1 - fog(z)), z); }
      if (!fly && (day === 'lama' || day === 'redemoinho')) { lie(i, co.x, 550, 620, at.base[day], 1 - (day === dark ? 0 : n)); if (day !== dark) lie(i, co.x, 550, 620, at.base[dark], n); continue; }
      if (day === dark || n < 0.98) put(at.base[day], x, y, esc, z, 0, day === dark ? 1 : 1 - n); if (day !== dark && n > 0.02) put(at.base[dark], x, y, esc, z, 0, n);
    }
    if (fly) { const cur = [X, YA, wide, z]; if (prev) airRoad(i, s, cur, prev); prev = cur; }
  }
  e.carros.forEach(car => {   // traffic
    const i = Math.floor(car.z / SEG); if (i < a0 || i > a1 || segs[i].loop) return; T.point(car.z, car.x, 0, p0); toCam(p0, q0); const z = q0[2]; if (z < 300) return; const s = segs[i], esc = PROF / z * K, X = sx(q0), Y = sy(q0), n = s.tunel ? 1 : N.noiteEm(i);
    if (fly) { const y = Y - PROF / z * KY * (FLY + 200), dw = 1300 * esc, on = Math.sin(now * 6.2 + i) > 0.3 ? 0.9 : 0.25; put(at.base[N.sprCeu(car.tipo)], X, y, esc, z - 30); glow(X - dw * 0.47, y - dw * 0.18, dw * 0.12, [255, 59, 59], on * n, z - 40); glow(X + dw * 0.47, y - dw * 0.18, dw * 0.12, [76, 217, 100], on * n, z - 40); return; }
    const b = at.base[s.agua ? N.sprAgua(car.tipo) : car.tipo]; if (!b) return; const w = b.w * esc; front.rect(X - w * 0.5, Y - w * 0.09, w, w * 0.18, z, at.disc, s.agua ? WHITE : [0, 0, 0], s.agua ? 0.7 : 0.34, 0, 0, fog(z)); put(b, X, Y, esc, z - 60, 0, 1, s.agua ? null : DIM(N.noiteEm(i) * 0.5));
    if (n > 0.02 && !s.agua) { const bus = car.tipo === 'onibus', h = b.h * esc, dx = w * (bus ? 0.36 : 0.34), y = Y - h * (bus ? 0.38 : 0.43); [-1, 1].forEach(k => glow(X + k * dx, y, w * 0.28, [255, 42, 42], 0.8 * n * (1 - fog(z)), z - 70)); }
  });
  (e.tiros || []).forEach((t, k) => { T.point(t.z, t.x, fly ? FLY : 0, p0); toCam(p0, q0); if (q0[2] < 200) return; const r = PROF / q0[2] * K * 320, a = live.get('shot' + k % 3, Math.floor(now * 30), c => (t.tipo === 'abobora' ? N.aboboraVoando : N.bolaGosma)(c, 64, 64 + 60, 36 / 320, e.t)), b = r * 64 / 36; if (a) front.rect(sx(q0) - b, sy(q0) - b * 1.95, b * 2, b * 2, q0[2] - 60, a, WHITE, 1); });
}
// a prop of the roadside: stands up straight; inside a loop the whole screen turns with it
function lean(b, q, n, tint) {
  if (q[2] < 400) return; const esc = PROF / q[2] * V.K, x = sx(q), y = sy(q); if (!V.o.loop) { put(b, x, y, esc, q[2], n, 1, tint); return; }
  if (b.w * esc < 2) return; const up = V.u[1] * 1, sgn = up >= 0 ? 1 : -1, k = Math.max(0.12, Math.abs(up)), w = b.w * esc, h = b.h * esc * k * sgn, y0 = y - h * (1 - b.foot); front.quad(x - w / 2 * sgn, y0, x + w / 2 * sgn, y0, x + w / 2 * sgn, y0 + h, x - w / 2 * sgn, y0 + h, q[2], b.t, tint || WHITE, 1, 0, n, fog(q[2]));
}
function lie(i, x, half, long, b, a) {   // mud, oil: flat on the road
  if (!b || a < 0.02) return; const T = track.table, c = []; for (const [dx, dz] of [[-half, long], [half, long], [half, -long], [-half, -long]]) { T.point(i * SEG + dz, x + dx / WIDE, 4, p0); const q = toCam(p0, [0, 0, 0]); if (q[2] < 90) return; c.push(q); }
  front.quad(sx(c[0]), sy(c[0]), sx(c[1]), sy(c[1]), sx(c[2]), sy(c[2]), sx(c[3]), sy(c[3]), c[3][2] * 0.97, b.t, WHITE, a, 0, 0, fog(c[0][2]));
}
function arch(s, i, h) {   // stands across the road, whatever the side it is seen from; in slices, so the letters keep their shape
  if (!s) return; const T = track.table, U = 6, col = []; for (let k = 0; k <= U; k++) { const x = (k / U - 0.5) * s.w / WIDE, y = h - s.h * s.foot; col.push([toCam(T.point(i * SEG, x, y, p0), [0, 0, 0]), toCam(T.point(i * SEG, x, y + s.h, p0), [0, 0, 0])]); }
  for (let k = 0; k < U; k++) { const [a, b] = col[k], [c, d] = col[k + 1]; if (Math.min(a[2], b[2], c[2], d[2]) < 90) continue; const t = s.t, u = t[1] + (t[3] - t[1]) * k / U, v = t[1] + (t[3] - t[1]) * (k + 1) / U; front.quad(sx(b), sy(b), sx(d), sy(d), sx(c), sy(c), sx(a), sy(a), (a[2] + c[2]) / 2, [t[0], u, t[2], v, t[4]], WHITE, 1, 0, 0, fog(a[2])); }
}
function posts(i, X, Y, esc, escY, z, neon, n) {   // neon posts on both sides
  [-1, 1].forEach((l, k) => { const x = X + esc * l * 1.28 * WIDE, top = Y - escY * 2600; if (x < -50 || x > V.w + 50) return; const c = hex(neon[(i / 8 + k) % 2]), p = (0.55 + 0.45 * Math.sin(V.now * 3 + i * 0.7 + k)) * n * (1 - fog(z)), D2 = [27, 24, 48];
    flat(x - Math.max(0.6, esc * 20), top, Math.max(1.2, esc * 40), Y - top, D2, n, z); flat(l > 0 ? x - esc * 420 : x, top, esc * 420, Math.max(1, escY * 50), D2, n, z); flat(x - Math.max(0.5, esc * 14), top + escY * 150, Math.max(1, esc * 28), escY * 1500, c, p, z - 8, 1);
    glow(x, top + escY * 800, esc * 1100, c, 0.35 * p, z - 8); glow(x - l * esc * 400, top + escY * 40, esc * 380, [255, 242, 204], 0.5 * p, z - 8); });
}
function bars(x1, x2, top, foot, lw, c, a, z, closed) { flat(x1 - lw / 2, top, lw, foot - top, c, a, z, 1); flat(x2 - lw / 2, top, lw, foot - top, c, a, z, 1); flat(x1 + lw / 2, top - lw / 2, x2 - x1 - lw, lw, c, a, z, 1); if (closed) flat(x1 + lw / 2, foot - lw / 2, x2 - x1 - lw, lw, c, a, z, 1); }
function gate(i, X, Y, esc, escY, z, neon, n, fly) {   // neon gate over the road (in the air, a ring of light)
  const half = esc * WIDE * 1.4, x1 = X - half, x2 = X + half, top = Y - escY * (fly ? 3000 : 3400), foot = fly ? Y + escY * 1000 : Y, k = i / 48 | 0, c = hex(neon[k % 2]), other = hex(neon[(k + 1) % 2]), p = (0.6 + 0.4 * Math.sin(V.now * 4 + i)) * n * (1 - fog(z)), lw = Math.max(1.2, esc * 70), D2 = [23, 20, 44];
  if (!fly) { flat(x1 - lw, top, lw * 2, foot - top, D2, n, z); flat(x2 - lw, top, lw * 2, foot - top, D2, n, z); flat(x1, top, x2 - x1, Math.max(2, escY * 260), D2, n, z); }
  bars(x1, x2, top, foot, lw * 5, c, 0.2 * p, z - 8, fly); bars(x1, x2, top, foot, lw, c, 0.95 * p, z - 9, fly); for (let q = 0; q < 9; q++) { const on = (q + Math.floor(V.now * 8)) % 3 === 0; glow(x1 + (x2 - x1) * (q + 0.5) / 9, top + escY * 130, esc * 160, on ? other : c, (on ? 0.9 : 0.3) * p, z - 10); }
}
function ring(i, X, Y, esc, escY, z, c) { const half = esc * WIDE * 1.32, lw = Math.max(1.2, esc * 60), on = ((i - V.now * 26) % 18 + 18) % 18 < 3, a = 1 - fog(z); bars(X - half, X + half, Y - escY * 2400, Y + escY * 900, lw * 4, c, (on ? 0.35 : 0.14) * a, z, true); bars(X - half, X + half, Y - escY * 2400, Y + escY * 900, lw, c, (on ? 1 : 0.55) * a, z, true); }
function airRoad(i, s, a, b) {   // the path of light of who flies: a near row, b far row [x, y, half width, distance]
  if (b[1] > V.h + 40) return; const c = s.xadrez ? (i % 2 ? [17, 17, 17] : WHITE) : [191, 233, 255], k = 1 - fog(a[3]), A2 = (s.xadrez ? 0.8 : s.listra ? 0.22 : 0.12) * k * V.o.fly, z = b[3];
  front.quad(b[0] - b[2], b[1], b[0] + b[2], b[1], a[0] + a[2], a[1], a[0] - a[2], a[1], z, at.white, c, A2);
  [-1, 1].forEach(l => { const xa = a[0] + l * a[2], xb = b[0] + l * b[2]; for (const [w, al] of [[0.05, 0.16], [0.014, 0.8]]) front.quad(xb - b[2] * w, b[1], xb + b[2] * w, b[1], xa + a[2] * w, a[1], xa - a[2] * w, a[1], z, at.white, [62, 232, 255], al * k * V.o.fly, 1); if (i % 4 === 0) glow(xa, a[1], Math.max(3, a[2] * 0.11), i % 8 ? [255, 209, 102] : [255, 79, 163], 0.95 * k * V.o.fly, z - 5); });
}

/* ---------- weather ----------
   Each world has something in the air. The pieces stay in a box in front of the camera and pass by as it goes; they are pictures of the
   same batch as the roadside, so they cost no drawing call. n: how many, at most; fall and side: units per second; r: size; up: only light. */
const AIR = {
  praia: { kind: 'spray', n: 60, fall: 60, side: 900, r: 17, a: 0.8, c: [WHITE, [205, 240, 255]] }, floresta: { kind: 'leaves', n: 60, fall: 420, side: 320, r: 46, a: 0.95, leaf: true, c: [[255, 159, 28], [226, 88, 34], [140, 190, 60], [255, 209, 102]] },
  doces: { kind: 'sprinkles', n: 62, fall: 520, side: 60, r: 30, a: 0.95, leaf: true, thin: 0.3, c: [[255, 79, 163], [76, 201, 240], [255, 209, 102], [160, 108, 213], WHITE] }, neve: { kind: 'snow', n: 86, fall: 620, side: 220, r: 24, a: 0.9, c: [WHITE, [226, 240, 255]] },
  neon: { kind: 'sparks', n: 56, fall: -260, side: 60, r: 42, a: 0.8, up: 1, c: [[43, 244, 255], [255, 79, 163], [216, 255, 61]] }, canion: { kind: 'dust', n: 46, fall: 20, side: 1500, r: 210, a: 0.42, soft: true, c: [[236, 190, 138], [250, 220, 175]] },
  templo: { kind: 'rain', n: 84, fall: 5200, side: 300, r: 7, a: 0.75, long: 420, c: [[205, 228, 255]] }, lava: { kind: 'embers', n: 64, fall: -620, side: 160, r: 40, a: 0.95, up: 1, c: [[255, 120, 30], [255, 190, 60], [255, 70, 30]] },
  flutuante: { kind: 'fireflies', n: 52, fall: 0, side: 0, r: 62, a: 0.85, up: 1, sway: 380, c: [[190, 255, 140], [120, 240, 255], [255, 240, 150]] }, lanche: { kind: 'popcorn', n: 54, fall: 560, side: 40, r: 34, a: 1, corn: true, c: [[255, 248, 225], [255, 236, 170]] },
  blocos: { kind: 'cubes', n: 54, fall: -160, side: 90, r: 30, a: 0.85, cube: true, c: [[124, 214, 92], [240, 240, 255], [255, 209, 102], [120, 190, 255]] }
}, calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null, wrap = (v, m) => ((v % m) + m) % m;
let air = { kind: '', n: 0 };
function weather(inside, camX, camY) {
  const s = AIR[V.name]; air = { kind: s ? s.kind : '', n: 0 }; if (!s || inside || calm && calm.matches) return; const DEEP = 5200, SIDE = 7600, TALL = 3900, t = V.now % 5000, n = Math.round(s.n * 1.65 * (V.o.two ? 0.5 : 1) * [1, 0.6, 0.38, 0.3][step]);
  for (let k = 0; k < n && air.n < 90; k++) {
    const h = S3.hash(k * 7 + 1), z = 320 + wrap(S3.hash(k * 3 + 11) * DEEP * 5 - V.j.z, DEEP), sw = s.sway || (s.leaf || s.up ? 130 : 40), x = wrap(S3.hash(k * 5 + 3) * SIDE + s.side * t * (0.7 + h * 0.6) + Math.sin(t * (0.8 + h) + k) * sw - camX, SIDE) - SIDE / 2, y = wrap(h * TALL * 7 - s.fall * t * (0.75 + S3.hash(k + 50) * 0.5) + Math.cos(t * 0.9 + k * 2) * sw * 0.6 - camY, TALL) - EYE * 0.96;
    q0[0] = x; q0[1] = y; q0[2] = z; const X = sx(q0), Y = sy(q0), e = PROF / z * V.K, c = s.c[k % s.c.length], r = Math.min(Math.max(s.r * 2.1 * (0.7 + h * 0.6) * e, 0.8), V.h * (s.soft ? 0.12 : 0.026)), a = s.a * Math.min(1, (z - 320) / 500, (DEEP + 320 - z) / 1400) * V.blend; if (X < -r || X > V.w + r || Y < -r || Y > V.h + r || a < 0.02) continue; air.n++;
    if (s.long) { const l = Math.min(s.long * e, V.h * 0.12), w = Math.max(0.6, r * 0.5); front.quad(X - w + l * 0.08, Y - l, X + w + l * 0.08, Y - l, X + w, Y, X - w, Y, z, at.white, c, a * 0.3, 0, 0, 0, c, a); }
    else if (s.leaf || s.cube) { const g = t * (1 + h * 2) + k, C = Math.cos(g) * r, N2 = Math.sin(g) * r, w = s.cube ? 1 : (s.thin || 0.5 * Math.abs(Math.sin(t * 2.3 + k)) + 0.16), U = -N2 * w, W = C * w; front.quad(X - C - U, Y - N2 - W, X + C - U, Y + N2 - W, X + C + U, Y + N2 + W, X - C + U, Y - N2 + W, z, s.cube ? at.white : at.disc, c, a); }
    else if (s.corn) for (let p = 0; p < 3; p++) front.rect(X - r * 0.7 + Math.cos(p * 2.1 + k) * r * 0.5, Y - r * 0.7 + Math.sin(p * 2.1 + k) * r * 0.5, r * 1.4, r * 1.4, z - p, at.disc, p ? c : [255, 214, 120], a);
    else { const p = s.up ? 0.55 + 0.45 * Math.sin(t * 5 * (0.5 + h) + k) : 1; front.rect(X - r, Y - r, r * 2, r * 2, z, s.up || s.soft ? at.glow : at.disc, c, a * p, s.up || 0); }
  }
}
M3.weather = () => air;

/* ---------- trails ----------
   What the wheels throw up is what each ground is made of. The grains are worked out from the time of the race alone (nothing is kept) and go in
   the batch of the roadside, so they cost no drawing call. n: how many for my car; r: size; rise: how high; fall: how fast they come down. */
const GROUND = {
  praia: { kind: 'sand', n: 24, r: 78, a: 0.85, rise: 300, fall: 260, c: [[240, 214, 150], [225, 192, 122]] }, floresta: { kind: 'leaves', n: 14, r: 44, a: 0.95, rise: 520, fall: 330, chip: true, c: [[226, 122, 34], [150, 180, 60], [255, 190, 60]] }, doces: { kind: 'sugar', n: 20, r: 40, a: 0.9, rise: 420, fall: 330, c: [[255, 170, 214], WHITE, [150, 226, 250]] },
  neve: { kind: 'snow', n: 26, r: 74, a: 0.75, rise: 340, fall: 250, c: [WHITE, [226, 238, 255]] }, neon: { kind: 'light', n: 16, r: 46, a: 0.9, rise: 260, fall: 140, up: 1, c: [[43, 244, 255], [255, 79, 163]] }, canion: { kind: 'dust', n: 20, r: 120, a: 0.42, rise: 300, fall: 90, c: [[222, 160, 104], [240, 196, 146]] },
  templo: { kind: 'water', n: 26, r: 34, a: 0.7, rise: 460, fall: 420, c: [[214, 236, 255], WHITE] }, lava: { kind: 'embers', n: 16, r: 34, a: 0.95, rise: 420, fall: 160, up: 1, c: [[255, 120, 30], [255, 196, 70]] }, flutuante: { kind: 'pollen', n: 16, r: 46, a: 0.85, rise: 380, fall: 80, up: 1, c: [[170, 255, 150], [150, 240, 255]] },
  lanche: { kind: 'crumbs', n: 16, r: 36, a: 1, rise: 480, fall: 420, chip: true, c: [[255, 226, 150], [232, 170, 84]] }, blocos: { kind: 'cubes', n: 16, r: 27, a: 0.95, rise: 460, fall: 420, chip: true, square: true, c: [[124, 200, 92], [150, 108, 74]] }
}, WATER = { kind: 'foam', n: 24, r: 70, a: 0.75, rise: 320, fall: 260, c: [WHITE, [210, 240, 255]] }, TWO = ['moto', 'motopolicia', 'palhaco'], NO_WHEELS = ['cavalo', 'dino', 'galinha', 'urso', 'ovo', 'pulapula', 'bolha'];
let dirt = { grains: 0, marks: 0, kind: '', colour: '', box: null };
function trail(p, spr, own) {
  const { e, pista, K } = V, i = Math.floor(p.z / SEG), s = pista.segs[clamp(i, 0, pista.segs.length - 1)]; if (p.pulo > 0 || s.loop || s.tunel || !(p.vel > 900) || i < V.from + 3 || i > V.to - 2 || calm && calm.matches) return;
  const G = s.agua ? WATER : GROUND[pista.mundos[s.mundo]], fast = clamp(p.vel / pista.cfg.velMax, 0, 1.3), n = Math.round((own ? G.n : 8) * fast * (p.derrapa > 0 ? 1.5 : 1) * (V.o.two ? 0.6 : 1) * [1, 0.55, 0.3, 0][step]), half = spr.w * 0.34 / WIDE, chase = own && !V.free, long = chase ? 150 : 1100; if (own) { dirt.kind = G.kind; dirt.colour = String(G.c[0]); }
  for (let k = 0; k < n && dirt.grains < 90; k++) {
    const life = e.t * 2.6 + k / n + S3.hash(k * 3 + 2), age = life % 1, id = Math.floor(life) * 31 + k, a = S3.hash(id), b = S3.hash(id + 97), side = k % 2 ? 1 : -1, h = Math.max(8, 20 + (chase ? 1.9 : 1) * (G.rise * (0.4 + a) * age - G.fall * 1.1 * age * age)); track.table.point(p.z - spr.h * 0.12 - age * long * (0.55 + b * 0.45), p.x + side * (half + (chase ? 0.02 + age * (0.1 + b * 0.34) : (b - 0.25) * age * 0.16)), h, p0); toCam(p0, q0); const z = q0[2]; if (z < 240) continue;
    const u = PROF / z * K, r = Math.min(G.r * (chase ? 1.25 : 1) * (0.6 + a * 0.5 + (G.chip ? 0 : age * 0.9)) * u, V.h * 0.06), X = sx(q0), Y = sy(q0), f = G.a * Math.min(1, age * 7) * (1 - age * age) * Math.min(1, fast + 0.2) * (1 - fog(z)), c = G.c[id % G.c.length]; if (r < 0.7 || f < 0.03 || X < -r || X > V.w + r || Y - r > V.h) continue;
    dirt.grains++; if (own) { const B = dirt.box = dirt.box || { x0: X, x1: X, y0: Y - r, y1: Y }; B.x0 = Math.min(B.x0, X - r); B.x1 = Math.max(B.x1, X + r); B.y0 = Math.min(B.y0, Y - r); B.y1 = Math.max(B.y1, Y + r); }
    if (G.chip) { const g = life * 5 + k, C = Math.cos(g) * r, N2 = Math.sin(g) * r, w = G.square ? 1 : 0.5, U2 = -N2 * w, W = C * w; front.quad(X - C - U2, Y - N2 - W, X + C - U2, Y + N2 - W, X + C + U2, Y + N2 + W, X - C + U2, Y - N2 + W, z, G.square ? at.white : at.disc, c, f); }
    else front.rect(X - r, Y - r, r * 2, r * 2, z, at.glow, c, f, G.up || 0);
  }
}
/* ---------- tyre marks ----------
   Where somebody skids or changes lanes fast, dark lines stay on the road. Each vehicle keeps its last 64 points, on: joined to the one before. */
const skids = new Map();
function mark(key, p, spr, vv) {
  let m = skids.get(key); if (!m) skids.set(key, m = { list: [], z: p.z, x: p.x }); const dz = p.z - m.z, dx = p.x - m.x; m.half = TWO.indexOf(vv.id) >= 0 ? 0 : spr.w * 0.34 / WIDE; if (dz < -1000) m.list = [];
  if (dz >= 190 || dz < 0) { const s = P.achar(V.pista, p.z), on = dz > 0 && dz < 1500 && !(p.pulo > 0) && !s.loop && !s.agua && (p.derrapa > 0 || Math.abs(dx) * WIDE / dz > 0.3); if (on) { const l = m.list, last = l[l.length - 1]; l.push({ z: p.z, x: p.x, on: !!last && p.z - last.z < dz + 50 }); if (l.length > 64) l.shift(); } m.z = p.z; m.x = p.x; }
}
function marks() {
  const T = track.table, a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0], at2 = (z, x, o) => { T.point(z, x, 7, p0); return toCam(p0, o)[2] > 90; }; skids.forEach(m => { for (let k = m.list.length - 1; k > 0 && dirt.marks < 160; k--) {
    const q = m.list[k], r = m.list[k - 1]; if (!q.on || r.z / SEG < V.from + 1 || q.z / SEG > V.to - 2) continue; for (const l of m.half ? [-m.half, m.half] : [0]) { if (!at2(q.z, q.x + l - 0.028, a) || !at2(q.z, q.x + l + 0.028, b) || !at2(r.z, r.x + l + 0.028, c) || !at2(r.z, r.x + l - 0.028, d)) continue; const f = 0.55 * (1 - fog(a[2])); if (f < 0.04) continue; dirt.marks++; front.quad(sx(a), sy(a), sx(b), sy(b), sx(c), sy(c), sx(d), sy(d), Math.min(a[2], b[2], c[2], d[2]) * 0.985, at.white, [14, 11, 22], f); }
  } });
}
M3.wet = true; M3.trails = () => dirt; M3.marks = () => { const l = []; skids.forEach(m => m.list.forEach(q => l.push({ z: q.z, x: q.x }))); return l; };

/* ---------- podium ----------
   The stadium is painted by desenho.js on the canvas `c`; it comes in as the picture behind, the vehicles are drawn in front and the whole
   goes back to `c`. list: { vv, info, x, y (top of the block), r (half the room), h (height free) } in pixels. */
let stage = null, standing = [], stoodFor = null;
M3.podium = function (c, W, H, e, list) {
  if (built !== e.pista) prepare(e); const now = Date.now() / 1000;
  if (!stage) { stage = { scene: new THREE.Scene(), cv: c.canvas, tex: setup(new THREE.CanvasTexture(c.canvas)) }; stage.scene.matrixWorldAutoUpdate = false; stage.tex.generateMipmaps = false; stage.tex.minFilter = THREE.LinearFilter; stage.back = new Batch(stage.scene, 10, true); stage.front = new Batch(stage.scene, 40, true); }
  if (stage.cv !== c.canvas || stage.w !== W || stage.h !== H) { stage.tex.dispose(); stage.tex.image = stage.cv = c.canvas; stage.w = W; stage.h = H; }
  if (stoodFor !== e) { standing.forEach(s => { stage.scene.remove(s.v.group); s.v.dispose(); }); standing = []; stoodFor = e; live.clear(); }
  const keep = [front, V.now, V.w, V.h, V.fog0, V.fog1, pages.uDayA.value]; front = stage.front; V.now = now; V.fog0 = V.fog1 = 1e6; V.w = VIEW.w = W; V.h = VIEW.h = H;
  stage.tex.needsUpdate = true; pages.uDayA.value = stage.tex; stage.back.start(W, H, A, B, 0, 0); front.start(W, H, A, B, 0, 0); stage.back.rect(0, 0, W, H, 1e9, [2, 0, 0, 1, 1], WHITE, 1);
  list.forEach((p, k) => {
    let s = standing[k]; if (!s) { const vv = p.vv.dracula ? Object.assign(Object.create(p.vv), { modelo: 'dracula' }) : p.vv, id = vv.modelo || vv.id; s = standing[k] = { id: p.vv.id, vv, v: new Vehicle(id, true), cam: vv.cavalo ? CAM_HORSE : { alt: MOD.MODELOS[id].alt, y: MOD.MODELOS[id].y, z: MOD.MODELOS[id].z || 0 }, n: 0 }; s.v.build.boxes = true; stage.scene.add(s.v.group); }
    const { v, vv, cam } = s, turn = now * 0.7 + k * 0.5, yaw = PI + wrap(turn - 0.62 * Math.sin(turn) + PI, PI * 2) - PI, elev = 0.24;   // slower when it faces us
    if (s.n % (step ? 4 : 2) === 0) v.pose(run(vv, v.model, p.info.cor, vv.cavalo || p.legs ? now * 0.5 % 1 : now * 0.5, { t: now, voo: 0, giro: 0, boat: false, corpo: p.info.corpo, kit: p.info.kit, ri: 0 }), s.n < 2); s.n++;
    if (!s.box) { const m = sizeOf(v.build, 1); let R = 0; v.build.heads.forEach(([q, r]) => { m.max[1] = Math.max(m.max[1], q[1] + r * 1.55); });   // the head is a picture: count it, ears too
      for (const x of [m.min[0], m.max[0]]) for (const z of [m.min[2], m.max[2]]) R = Math.max(R, Math.hypot(x, z - cam.z)); s.box = m; s.R = R; v.build.boxes = false; }
    const m = s.box, tall = (m.max[1] - Math.min(0, m.min[1])) * Math.cos(elev) + s.R * Math.sin(elev) * 1.15, u = Math.min(p.r / (s.R * 1.08), p.h / (tall * 1.06)), h = u * cam.alt; s.yaw = turn;
    v.place({ x: p.x, y: p.y + h * 0.07 + Math.min(0, m.min[1]) * u, w: h, h, zt: 2000, deep: 90, yaw, elev, roll: 0, squash: 1, lift: p.jump || 0, view: VIEW }, cam);
    const U = v.u; U.uSky.value.set(0.86, 0.84, 1); U.uGround.value.set(0.5, 0.42, 0.62); U.uHaze.value.set(0, 0, 0); U.uFog.value = 0; U.uLight.value.set(1.06, 0.9); U.uRim.value.set(0.35, 0.28, 0.6); v.shadow.visible = v.body.visible;
    const face = yaw + clamp(PI - yaw, -1.25, 1.25);   // the driver looks at us as far as a neck goes
    s.face = face > PI ? face - 2 * PI : face; stand = s; dress(v, 's' + k, vv, p.info, k * 2, 7, 2000, true); stand = null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const x of [m.min[0], m.max[0]]) for (const y of [m.min[1], m.max[1]]) for (const z of [m.min[2], m.max[2]]) { const q = v.spot([x, y, z]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } Object.assign(s, { x0, x1, y0, y1 }); p.top = y0;
  });
  stage.back.finish(); front.finish(); if (V.W !== W || V.H !== H) { gl.setSize(W, H, false); V.W = W; V.H = H; } gl.setViewport(0, 0, W, H); gl.setScissor(0, 0, W, H); gl.clear(true, true, true); gl.render(stage.scene, dummy); c.drawImage(gl.domElement, 0, 0, W, H, 0, 0, W, H);
  [front, V.now, V.w, V.h, V.fog0, V.fog1, pages.uDayA.value] = keep;
};
let stand = null;
M3.stand = () => M3.on ? standing.map(s => ({ id: s.id, x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1, yaw: s.yaw })) : [];

/* ---------- vehicles in the view ---------- */
const VIEW = { w: 0, h: 0, A, B };
function light(v, z, glowing) {
  const u = v.u, d = 1 - V.lit, n = V.lit, sk = mix(mix(V.top, WHITE, 0.45), mix(V.top, [120, 130, 210], 0.5), n), gr = mix(mix(V.far, WHITE, 0.15), mix(V.far, [70, 60, 120], 0.5), n); u.uSky.value.set(sk[0] / 255, sk[1] / 255, sk[2] / 255); u.uGround.value.set(gr[0] / 255, gr[1] / 255, gr[2] / 255); u.uHaze.value.set(V.foot[0] / 255, V.foot[1] / 255, V.foot[2] / 255);
  u.uFog.value = fog(z); u.uLight.value.set(0.5 + 0.56 * d, 0.45 + 0.4 * d); const c = hex(N.NEON[V.name].borda[0]), k = 0.5 * n / 255; u.uRim.value.set(c[0] * k, c[1] * k, c[2] * k); v.shadow.visible = v.body.visible && step < 1 && !glowing;
}
let faint = 1;   // below 1: the ghost, only its body and its head
function dress(v, key, vv, info, seed, period, z, near) {   // lights, smoke and the head
  const fade = 1 - fog(z), B2 = v.build; if (faint === 1) for (const [p, r, c, f] of B2.glows) { const s = v.spot(p); glow(s[0], s[1], r * s[2] * 0.9, c, f * fade * 0.62, s[3] - 40); }
  if (faint === 1) for (const [p, r, c, a] of B2.puffs) { const s = v.spot(p), q = r * s[2]; if (q > 0.8) front.rect(s[0] - q, s[1] - q, q * 2, q * 2, s[3] - 20, at.disc, c, a, 0, 0, fog(z)); }
  B2.heads.forEach(([p, r], k) => { const s = v.spot(p), q = r * s[2] / 30 * 64; if (q < 2.5 || !near && q < 4) return; const t = head(key, vv, info, seed, period, V.now, near); if (!t) return; const c = Math.cos(v.at.p.roll || 0), n = Math.sin(v.at.p.roll || 0), P2 = (x, y) => [s[0] + (x * c - y * n) * q, s[1] + (x * n + y * c) * q], y = -74 / 64, a = P2(-1, y), b = P2(1, y), d = P2(1, y + 2), e = P2(-1, y + 2); front.quad(a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1], s[3] - (CLOSED.indexOf(vv.id) < 0 ? 0.4 : 0) * r * v.at.p.deep, t, WHITE, faint, 0, 0, fog(z)); });
}
function vehicles() {
  const { e, j, ji, o, K, now, pista } = V, segs = pista.segs; VIEW.w = V.w; VIEW.h = V.h; cars.forEach(v => { v.group.visible = false; }); dirt = { grains: 0, marks: 0, kind: '', colour: '', box: null };
  const wheels = vv => vv && vv.grupo !== 'ar' && NO_WHEELS.indexOf(vv.id) < 0, up = p => N.VOA[p.n] || p.voando; e.jogadores.forEach(p => { const vv = N.VEIC[p.n]; if (!vv || up(p)) return; if (wheels(vv)) mark('p' + p.n, p, N.carrosJog[p.n], vv); if (!o.flying) trail(p, N.carrosJog[p.n], p === j); });
  e.rivais.forEach((p, k) => { const d = N.RIV[k]; if (!d || !d.veic || d.voa) return; if (wheels(d.veic)) mark('r' + k, p, d.spr, d.veic); if (!o.flying && Math.abs(p.z - j.z) < 7000) trail(p, d.spr, false); }); if (!o.flying) marks();
  e.rivais.forEach((rv, k) => { const rd = N.RIV[k]; if (rd && rd.veic) other(rv, 'r' + k, rd, rd.veic, rd.spr, rd.info, rd.voa, rd.spr.quadros ? N.faseSkate(rd, rv, e, rd.veic) : now * 0.5, 10 + k * 2.1, 6, 0, k); });
  const g = e.fantasma, G = N.FAN; if (g && G && G.veic && g.alfa > 0.02) { faint = g.alfa; other({ z: g.z, x: g.x, pulo: g.jump > 0 ? 1 : 0, ri: 0 }, 'g', G, G.veic, G.spr, G.info, G.voa, G.spr.quadros ? now * 1.2 % 1 : now * 0.5, 5, 6, g.sky * FLY + g.jump, -1); faint = 1; }
  e.jogadores.forEach(p => {
    const vv = N.VEIC[p.n]; if (!vv) return; const own = p === j, vs = N.VS[p.n]; if (!own || o.orbit) {
      const lift = p.pulo > 0 ? Math.sin(PI * (1 - p.pulo / (p.puloMax || window.VruuumMotor.PULO))) * 1400 * (p.puloMax || 1.1) / 1.1 : 0, ph = N.carrosJog[p.n].quadros ? (vs.fPe == null || vs.fPe < 0 && !vv.cavalo ? (now * 0.8) % 1 : vs.fPe) : now * 0.5; other(p, 'p' + p.n, vs, vv, N.carrosJog[p.n], N.INFO[p.n], N.VOA[p.n], ph, p.n * 3.3, 7, lift, -1); return;
    }
    mine(p, vs, vv);
  });
}
function which(vv, obj, on) {   // the bat that turns into the Count: one model or the other, with a purple puff in between
  if (!vv.dracula) return vv; const dt = obj.tMorf ? Math.min(0.1, V.now - obj.tMorf) : 0; obj.tMorf = V.now; obj.morf = (obj.morf || 0) + ((on ? 1 : 0) - (obj.morf || 0)) * Math.min(1, dt * 7); obj.alt = obj.alt || [Object.assign(Object.create(vv), { modelo: 'morcego' }), Object.assign(Object.create(vv), { modelo: 'dracula' })]; return obj.alt[obj.morf > 0.5 ? 1 : 0];
}
function puffs(obj, x, y, w, h, z) { const m = obj.morf || 0; if (m < 0.08 || m > 0.92) return; const f = Math.sin(m * PI); for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2 + V.now, r = w * 0.2 * (0.6 + f); front.rect(x + Math.cos(a) * w * 0.3 * f - r, y - h * 0.5 + Math.sin(a) * h * 0.25 * f - r, r * 2, r * 2, z, at.disc, k % 2 ? [120, 90, 160] : [200, 190, 220], 0.75 * f); } }
function mine(p, vs, vv0) {   // whose view it is: always at the same place of the screen
  const { e, o, K, now, pista } = V, spr = N.carrosJog[p.n], esc = K / EYE, w = spr.w * esc, h = spr.h * esc, info = N.INFO[p.n], sg = P.achar(pista, p.z), fly = o.flying, boat = !fly && !!sg.agua && !p.loop, vv = which(vv0, vs, p.dracula), v = vehicle('p' + p.n, vv, true);
  let lift = p.pulo > 0 ? Math.sin(PI * (1 - p.pulo / (p.puloMax || window.VruuumMotor.PULO))) * K * 0.42 * (p.puloMax || 1.1) / 1.1 : 0; if (p.fora && p.vel > 100) lift += Math.random() * K * 0.012; if (fly) lift += Math.sin(now * 2.2) * K * 0.012; if (boat) lift += (0.5 + 0.5 * Math.sin(now * 5)) * K * 0.008;
  const skid = p.derrapa > 0 && !fly, bend = fly ? 0.3 : ['moto', 'motopolicia', 'palhaco', 'skate', 'patins'].indexOf(vv.id) >= 0 ? 0.22 : vv.cavalo ? 0.04 : 0.07, spin = p.rodando > 0 ? Math.cos(p.rodando * 9) : 1;
  const rise = Math.atan((sg.p2.y - sg.p1.y) / SEG) * 1.4 + (p.pulo > 0 ? Math.sin(PI * 2 * (1 - p.pulo / (p.puloMax || 1))) * 0.25 : 0); vs.incl = (vs.incl || 0) + (rise - (vs.incl || 0)) * 0.15;
  const phase = spr.quadros ? (vs.fPe == null ? 0.8 : vs.fPe) : now * 0.5, st = headState(p.n * 3.3, 7, now); if (v.seen < 0 || frame - v.seen >= (step ? 3 : 2)) { v.pose(run(vv, v.model, info.cor, phase, { t: now, voo: p.pulo > 0 ? 1 : 0, giro: st.giro, boat, corpo: info.corpo, kit: info.kit, ri: p.ri }), v.seen < 0 || frame - v.told > 5); if (v.seen < 0 || frame - v.told > 5) v.told = frame; v.seen = frame; }
  const elev = vv.cavalo ? 0.22 : 0.3 - (vs.incl || 0) * 0.6, yaw = clamp(vs.lado + (skid ? p.ladoDerrapa * 0.5 : 0), -1.2, 1.2) * 0.62, deep = clamp(h / K * EYE / v.cam.alt * Math.sin(Math.max(0.12, elev)) * JOG / EYE * K / V.KY, 20, 400), y = V.cy + V.KY;
  v.place({ x: V.cx + o.shakeX, y: y + o.shakeY, w, h, zt: JOG - 40, deep, yaw, elev, roll: vs.lado * bend + (skid ? p.ladoDerrapa * 0.14 : 0) + (p.rodando > 0 ? Math.sin(p.rodando * 22) * 0.25 : 0), squash: Math.max(0.25, Math.abs(spin)) * (spin < 0 ? -1 : 1), lift, view: VIEW }, v.cam); v.group.visible = true; light(v, JOG, fly || boat);
  shift(v, o); dress(v, 'p' + p.n, vv, info, p.n * 3.3, 7, JOG, true); if (vv0.dracula) puffs(vs, V.cx, y - lift, w, h, 300);
}
const shift = (v, o) => { v.at.px -= o.shakeX; v.at.py -= o.shakeY; v.at.p.x -= o.shakeX; v.at.p.y -= o.shakeY; };   // the batch adds the shake by itself
function other(p, key, obj, vv0, spr, info, flies, phase, seed, period, lift, k) {   // rivals and the other player: where they really are
  const { pista, o, K, now, e, j } = V, T = track.table, pz = p.z + (grid && k >= 0 ? grid[k] * (e.fase === 'contagem' ? 1 : soft(1 - e.t / 5)) : 0), i = Math.floor(pz / SEG); if (i < V.from + 1 || i > V.to - 2 || (!V.free && pz < j.z - JOG * 0.6)) return; const s = pista.segs[clamp(i, 0, pista.segs.length - 1)], ringed = !!s.loop && !o.flying; if (ringed && flies) return;
  const high = lift + (flies ? FLY + Math.sin(now * 2.2 + seed) * 28 : 0), P3 = T.point(pz, p.x, high, [0, 0, 0], u0), q = toCam(P3, [0, 0, 0]), z = q[2]; if (z < 260 || z > (V.fog0 + V.fog1) * SEG) return; const esc = PROF / z * K, w = spr.w * esc, h = spr.h * esc, x = sx(q), y = sy(q); if (w < 3 || x + w < -20 || x - w > V.w + 20 || y - h * 1.6 > V.h || y < -h) return;
  T.way(i, w0); let up = u0.slice(), dw = dot(up, w0); up = unit([up[0] - w0[0] * dw, up[1] - w0[1] * dw, up[2] - w0[2] * dw]); const right = cross(up, w0), lx = -dot(P3, right), ly = -dot(P3, up), lz = -dot(P3, w0), hd = Math.hypot(lx, lz), e0 = Math.atan2(Math.min(EYE, Math.max(0, ly)), hd), cap = vv0.cavalo ? 0.22 : 0.3;
  let elev = clamp(Math.atan2(ly, hd) - e0 + Math.min(e0, cap), -1.3, 1.5), yaw = Math.atan2(lx, -lz); if (!V.free) yaw = clamp(yaw, -0.6, 0.6); if (k >= 0) { obj.lado = (obj.lado || 0) + (clamp((p.faixa - p.x) * 4, -1, 1) - (obj.lado || 0)) * 0.08; } yaw += clamp(obj.lado || 0, -1, 1) * 0.4 * (V.o.orbit ? 0 : 1);
  const p2 = toCam([P3[0] + up[0] * 600, P3[1] + up[1] * 600, P3[2] + up[2] * 600], q0); let roll = ringed || V.o.loop ? Math.atan2(sx(p2) - x, -(sy(p2) - y)) : 0; roll += (obj.lado || 0) * (flies ? 0.3 : 0.06);
  const boat = !flies && !!s.agua, vv = which(vv0, obj, p.dracula), v = vehicle(key, vv, k < 0), every = (z < 2600 ? 3 : z < 7000 ? 5 : z < 16000 ? 11 : 24) + (step ? 2 : 0); if (v.seen < frame && frame - v.seen >= every || v.seen < 0) { v.pose(run(vv, v.model, info.cor, phase, { t: now, voo: p.pulo > 0 ? 1 : 0, giro: headState(seed, period, now).giro, boat, corpo: info.corpo, kit: info.kit, ri: p.ri }), z < 7000 || v.seen < 0); v.seen = frame - (k & 1); }
  const dk = spr.h / v.cam.alt, deep = clamp(dk * Math.abs(Math.sin(elev)) * z / Math.max(300, Math.abs(ly)) * K / V.KY, dk * 0.12, dk);
  v.place({ x: x + o.shakeX, y: y + o.shakeY, w, h, zt: z - 40 - z * 0.012, deep, yaw, elev, roll, squash: 1, lift: 0, view: VIEW }, v.cam); v.group.visible = true; light(v, z, flies || boat || high > 60); shift(v, o); dress(v, key, vv, info, seed, period, z, z < 5000 || V.o.orbit); const fade = 1 - fog(z); if (faint < 1) { v.fade(faint); return; }
  if (vv0.dracula) puffs(obj, x, y, w, h, z - 300); if (boat) { front.rect(x - w * 0.6, y - w * 0.07, w * 1.2, w * 0.16, z - 60, at.disc, WHITE, 0.7 * fade); }
  if (M3.wet && !flies && !s.tunel && !boat && pista.mundos[s.mundo] === 'templo') [-1, 1].forEach(l => front.rect(x + l * w * 0.32 - w * 0.1, y - w * 0.03, w * 0.2, w * 0.55, z - 30, at.glow, [255, 60, 50], (0.28 + 0.35 * V.lit) * fade, 1));   // its lights in the wet road
  if (V.lit > 0.02 && !flies) [-1, 1].forEach(l => glow(x + l * w * 0.36, y - h * 0.4, w * 0.25, [255, 42, 42], 0.55 * V.lit * fade, z - 90));
  if (p.turbo > 0 && !flies) [-1, 1].forEach(l => { const t = Math.min(1, p.turbo), fl = 0.8 + 0.2 * Math.sin(now * 40 + l); glow(x + l * w * 0.3, y - h * 0.12, w * 0.24 * fl, [255, 140, 26], t, z - 120); glow(x + l * w * 0.3, y - h * 0.12, w * 0.1 * fl, [255, 246, 200], t, z - 121); });
  if (p.gosma > 0) { const t = live.get('goo' + key, p.gosmaCor || 'g', c => N.gosmaEm(c, 0, 0, 128, 128, 1, p.gosmaCor)); if (t) front.rect(x - w / 2, y - h, w, h, z - 200, t, WHITE, Math.min(1, p.gosma)); }
  if (p.nome && w > 6) { let t = at.names.get(p.nome); if (!t) { t = race.put(1, 320, 72, c => N.etiquetaNome(c, 160, 64, p.nome, 200)); at.names.set(p.nome, t || at.white); } const nw = clamp(w * 1.7, 90, 300); if (t) front.rect(x - nw / 2, y - h * 1.02 - nw * 0.225, nw, nw * 0.225, z - 220, t, WHITE, 1); }
  if (p.raio > 0 && y <= hide[clamp(i - V.from, 0, 519)] + 2) V.over.push(c => N.relampago(c, x + w * 0.3, 0, x, y - h * 0.55, Math.max(2, w * 0.05), Math.floor(e.t * 20) + k));
}

/* ---------- slow devices, tests ---------- */
M3.pace = ms => {
  if (!ms || ms > 1500) return; ms = Math.min(ms, 250);   // longer: the game was hidden
  slow = ms > (step < 3 ? 38 : 60) ? slow + ms : Math.max(0, slow - ms * 2);
  if (step < 3) { if (slow > 2600) { step++; slow = 0; } } else if (slow > 4000 && !window.VruuumForce3D) { M3.on = false; M3.flat = true; }   // 1: no shadows, 2: less sharp, 3: shorter view; never back. Still too slow: the drawing of Vruuum!
};
M3.level = () => step; M3.again = () => { built = null; };   // again: the track changed (tests)
 M3.stats = () => Object.assign({}, tick); M3.load = load;
M3.measure = (id, f, kit) => { const vv = CARS.achar(id), v = new Vehicle(vv.modelo || id, true), al = vv.cavalo ? CAM_HORSE.alt : MOD.MODELOS[vv.modelo || id].alt; v.build.boxes = true; v.pose(run(vv, vv.modelo || id, '#ff4fa3', f == null ? 0.3 : f, { t: 0.4 + (f || 0), voo: 0, giro: 0, corpo: 'menina', kit }), true); const r = sizeOf(v.build, vv.h / al / 1000); r.calls = [v.body, v.glass, v.shadow].filter(m => m.visible).length; r.triangles = (v.build.solid.i + v.build.glass.i) / 3; v.dispose(); return r; };
M3.path = pista => { const T = new Table(); let from = null; return { at: (i, f) => { f = f || 0; if (from !== f) { from = f; T.fill(pista, f, f + 340, f, 0, [0, 0, 0], false); } const p = [0, 0, 0], u = [0, 0, 0], t = [0, 0, 0]; T.point(i * SEG, 0, 0, p, u); T.way(i, t); return { p: p.map(v => v / 1000), t, u }; } }; };
start(); if (!M3.on) M3.flat = true;
