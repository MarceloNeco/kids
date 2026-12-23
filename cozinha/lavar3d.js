/* Mão na Massa — lavar as mãos em 3D (v0.12.0, pedido do dono de 14/Nov/2026: "mostrar uma criança subindo na pia,
   passando sabão"). Cena no palco 3D único do jogo (stage3d.js): pia com torneira, sabonete líquido, toalha e um banquinho; a
   criança anda até o banquinho e sobe, abre a torneira, molha as mãos, aperta o sabonete, esfrega (a espuma cresce),
   enxágua, fecha a torneira e seca na toalha. Cada etapa é um botão grande (e tocar na cena também avança); a esfregação
   é fazendo círculos com o dedo na cena, como antes. API: window.Lavar3D.montar(caixa, op) → função que para.
   op = { textos: { [etapa]: [instrução, botão] }, aoFim(), calmo, rapido }. */
import { THREE, supported, soft, cyl, ball, bake, light, show, hide, dispose } from './stage3d.js';
import { cook } from './characters3d.js';

// opaque pieces are merged into one drawing (bake); only what is see-through or shiny keeps its own material
function own(m, cor, op) { if (op) { m.material = new THREE.MeshLambertMaterial({ color: cor, transparent: !!op.transparent, opacity: op.opacity || 1 }); m.userData.color = null; m.castShadow = false; } return m; }
function caixa(w, h, d, cor, x, y, z) { return soft(w, h, d, cor, x || 0, (y || 0) - h / 2, z || 0, Math.min(w, h, d) * 0.22); }
function cil(r1, r2, h, cor, x, y, z, op) { return own(cyl(r1, r2, h, cor, x || 0, (y || 0) - h / 2, z || 0, 20), cor, op); }
function bola(r, cor, x, y, z, op) { return own(ball(r, cor, x || 0, y || 0, z || 0), cor, op); }

function montar(caixaEl, op) {
  op = op || {};
  const TX = op.textos || {};
  caixaEl.innerHTML = '<div class="lavar3d"><p class="lv-instr" aria-live="polite"></p><button type="button" class="grande verde lv-bt"></button><div class="lv-barra" hidden><span></span></div>' +
    '<div class="lv-cena"></div><p class="limpinho" hidden></p></div>';
  const host = caixaEl.querySelector('.lv-cena'), instr = caixaEl.querySelector('.lv-instr'), bt = caixaEl.querySelector('.lv-bt'),
    barra = caixaEl.querySelector('.lv-barra'), barraIn = barra.querySelector('span'), limpo = caixaEl.querySelector('.limpinho');
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  function enquadrar() { const d = cam.aspect >= 1.2 ? 1.12 : 1.3 / Math.max(0.6, cam.aspect); cam.position.set(4.6 * d, 2.9 + 0.5 * d, 3.4 * d); cam.lookAt(0.15, 1.6, 0); }
  light(cena, 6, { floor: '#e6d8c4', sky: '#ffffff' });
  const still = new THREE.Group(); cena.add(still);
  // banheiro: chão de madeira, parede com azulejos, espelho
  still.add(caixa(14, 0.2, 9, '#e3b27c', 0, -0.1, 2)); for (let i = -9; i < 10; i++) still.add(caixa(0.03, 0.01, 9, '#c99660', i * 0.7, 0.004, 2));
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#bfe6f5'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#ffffff'; x.lineWidth = 6;
  for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 3); tex.colorSpace = THREE.SRGBColorSpace;
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshLambertMaterial({ map: tex })); parede.position.set(0, 3, -1.2); parede.receiveShadow = true; cena.add(parede);
  still.add(caixa(1.8, 1.3, 0.06, '#e6f6ff', -0.1, 3.45, -1.15)); still.add(caixa(1.95, 1.45, 0.04, '#ffffff', -0.1, 3.45, -1.17));
  // gabinete e pia
  still.add(caixa(2.4, 1.7, 1.1, '#ffffff', -0.1, 0.85, -0.6));
  still.add(caixa(2.6, 0.12, 1.25, '#f4f1ea', -0.1, 1.76, -0.55));
  const cuba = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.25, 32, 1, true), new THREE.MeshLambertMaterial({ color: '#c3d3df', side: THREE.DoubleSide })); cuba.position.set(-0.1, 1.72, -0.5); cena.add(cuba);
  // torneira (o registro gira) e a água
  still.add(cil(0.07, 0.07, 0.45, '#c9d2dc', -0.1, 2.05, -0.98));
  const bico = cil(0.06, 0.06, 0.45, '#c9d2dc', -0.1, 2.27, -0.78); bico.rotation.x = Math.PI / 2; still.add(bico);
  const registro = new THREE.Group(); registro.add(caixa(0.32, 0.06, 0.06, '#e84a3c')); registro.position.set(0.32, 2.05, -0.98); cena.add(registro);
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 12, 1, true), new THREE.MeshLambertMaterial({ color: '#7fcfff', transparent: true, opacity: 0.7 }));
  agua.position.set(-0.1, 1.98, -0.56); agua.visible = false; cena.add(agua);
  // sabonete líquido e toalha
  const sab = new THREE.Group(); sab.add(cil(0.14, 0.16, 0.36, '#ff8fb1', 0, 0, 0)); const bomba = cil(0.04, 0.04, 0.14, '#ffffff', 0, 0.25, 0); sab.add(bomba); sab.add(caixa(0.16, 0.04, 0.06, '#ffffff', 0.06, 0.32, 0));
  sab.position.set(0.85, 2.0, -0.85); cena.add(sab);
  const toalha = caixa(0.75, 1.0, 0.08, '#ffd23f'); toalha.position.set(1.55, 2.3, -1.1); cena.add(toalha);
  still.add(caixa(0.9, 0.06, 0.12, '#c9d2dc', 1.55, 2.85, -1.1));
  // banquinho
  const banco = new THREE.Group(); banco.add(caixa(1.0, 0.12, 0.7, '#2bb673', 0, 0.62, 0));
  for (const [bx, bz] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) banco.add(caixa(0.1, 0.6, 0.1, '#1b8653', bx, 0.3, bz));
  banco.position.set(-0.1, 0, 0.55); still.add(banco);
  bake(still);
  // a criança, a espuma (bolhas) e as gotinhas
  const kid = cook({ basket: false }), K = kid.userData; kid.scale.setScalar(1.25); kid.position.set(-1.35, 0, 0.85); kid.rotation.y = Math.PI / 2; cena.add(kid);
  const espuma = new THREE.Group(); cena.add(espuma);
  const bolhas = []; for (let i = 0; i < 26; i++) { const b = bola(0.05 + Math.random() * 0.06, '#ffffff', 0, 0, 0, { transparent: true, opacity: 0.9 }); b.visible = false; b.userData = { a: Math.random() * 6.28, r: 0.05 + Math.random() * 0.18, y: Math.random() * 0.25 }; espuma.add(b); bolhas.push(b); }
  const gotas = []; for (let i = 0; i < 10; i++) { const d = bola(0.035, '#7fcfff', 0, -10, 0, { transparent: true, opacity: 0.8 }); d.castShadow = false; gotas.push(d); cena.add(d); }

  // etapas. andar/subir/molhar/enxaguar/secar animam sozinhas depois do toque; esfregar é com círculos do dedo
  const ETAPAS = ['subir', 'abrir', 'molhar', 'sabao', 'esfregar', 'enxaguar', 'fechar', 'secar'];
  let et = 0, anim = null, esfregado = 0, fim = false, t = 0;
  const D = op.calmo || op.rapido ? 0.01 : 1;
  const POS_PIA = new THREE.Vector3(-0.1, 0.72, 0.55);
  function mostrar() {
    if (fim) return;
    const e = ETAPAS[et], tx = TX[e] || [e, e];
    instr.textContent = tx[0]; bt.textContent = tx[1]; bt.hidden = e === 'esfregar'; bt.disabled = false;
    barra.hidden = e !== 'esfregar';
    caixaEl.querySelector('.lavar3d').dataset.etapa = e;
  }
  function animar(dur, passo, depois) { anim = { t: 0, dur: Math.max(0.01, dur * D), passo, depois }; bt.disabled = true; }
  function avancar() {
    if (anim || fim) return;
    const e = ETAPAS[et];
    if (e === 'subir') {
      const p0 = kid.position.clone();
      animar(2.2, f => {
        const fa = Math.min(1, f / 0.62), fb = Math.max(0, (f - 0.62) / 0.38), alvo = POS_PIA.clone();
        if (f < 0.62) { kid.position.lerpVectors(p0, new THREE.Vector3(alvo.x, 0, alvo.z + 0.05), fa); kid.rotation.y = fa < 0.8 ? Math.atan2(alvo.x - p0.x, alvo.z - p0.z) : Math.PI / 2 + (fa - 0.8) / 0.2 * Math.PI / 2; caminhar(fa * 9); }
        else { kid.position.set(alvo.x, alvo.y * Math.sin(fb * Math.PI / 2) + Math.sin(fb * Math.PI) * 0.25, alvo.z); kid.rotation.y = Math.PI; dobrar(Math.sin(fb * Math.PI) * 0.9); }
      }, () => { kid.rotation.y = Math.PI; dobrar(0); proxima(); });
    } else if (e === 'abrir') {
      animar(0.7, f => { registro.rotation.y = f * Math.PI / 2; bracoAte(1, new THREE.Vector3(0.32, 2.05, -0.98), f); }, () => { agua.visible = true; bracoAte(1, null, 0); proxima(); });
    } else if (e === 'molhar') {
      animar(1.6, f => { maosNaAgua(Math.min(1, f * 2)); }, proxima);
    } else if (e === 'sabao') {
      animar(1.2, f => { bomba.position.y = 0.25 - Math.sin(f * Math.PI) * 0.08; bracoAte(1, new THREE.Vector3(0.85, 2.2, -0.85), Math.sin(f * Math.PI)); if (f > 0.5) espumaQtd(0.15); }, () => { bracoAte(1, null, 0); maosNaAgua(1); proxima(); });
    } else if (e === 'enxaguar') {
      animar(1.8, f => { maosNaAgua(1); espumaQtd(1 - f); }, () => { espumaQtd(0); proxima(); });
    } else if (e === 'fechar') {
      animar(0.7, f => { registro.rotation.y = (1 - f) * Math.PI / 2; bracoAte(1, new THREE.Vector3(0.32, 2.05, -0.98), Math.sin(f * Math.PI)); if (f > 0.5) agua.visible = false; }, () => { agua.visible = false; maosNaAgua(0); proxima(); });
    } else if (e === 'secar') {
      animar(1.6, f => { bracoAte(0, new THREE.Vector3(1.4, 2.2, -0.9), Math.sin(Math.min(1, f * 1.4) * Math.PI / 2)); bracoAte(1, new THREE.Vector3(1.6, 2.1, -0.9), Math.sin(Math.min(1, f * 1.4) * Math.PI / 2)); toalha.rotation.z = Math.sin(f * 20) * 0.08; }, () => { bracoAte(0, null, 0); bracoAte(1, null, 0); toalha.rotation.z = 0; terminar(); });
    }
  }
  function proxima() { anim = null; et++; mostrar(); }
  function terminar() {
    fim = true; anim = null; bt.hidden = true; barra.hidden = true; instr.textContent = '';
    limpo.textContent = (TX.fim && TX.fim[0]) || '✨'; limpo.hidden = false;
    caixaEl.querySelector('.lavar3d').classList.add('limpo');
    const c = K.head; c.rotation.z = 0.2;
    setTimeout(() => op.aoFim && op.aoFim(), op.rapido ? 50 : 900);
  }
  // braço i (0 esquerdo, 1 direito) vai até o ponto p (no mundo), com peso f (0 = solto)
  function bracoAte(i, p, f) { const b = K.arms[i]; if (!p || !f) { b.rotation.x = 0; return; } b.rotation.x = -1.3 * f; }
  function maosNaAgua(f) { K.arms.forEach((b, i) => { b.rotation.x = -1.15 * f; b.rotation.z = (i ? 1 : -1) * (0.15 - 0.45 * f); }); kid.rotation.x = 0; }
  function caminhar(k) { K.legs[0].rotation.x = Math.sin(k) * 0.6; K.legs[1].rotation.x = -Math.sin(k) * 0.6; K.arms[0].rotation.x = -Math.sin(k) * 0.5; K.arms[1].rotation.x = Math.sin(k) * 0.5; }
  function dobrar(f) { K.legs.forEach((p, i) => { p.rotation.x = -f * (i ? 1 : 0.5); }); }
  function espumaQtd(f) { const n = Math.round(f * bolhas.length); bolhas.forEach((b, i) => { b.visible = i < n; }); espuma.userData.f = f; }
  // esfregar: círculos com o dedo na cena (ou o botão escondido de teclado)
  let ang0 = null, acc = 0;
  host.addEventListener('pointerdown', e => {
    if (ETAPAS[et] !== 'esfregar') { avancar(); return; }
    const r = host.getBoundingClientRect(); ang0 = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); try { host.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  });
  host.addEventListener('pointermove', e => {
    if (ang0 == null || ETAPAS[et] !== 'esfregar') return;
    const r = host.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
    let d = a - ang0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ang0 = a; somar(Math.abs(d));
  });
  host.addEventListener('pointerup', () => { ang0 = null; });
  function somar(d) {
    if (ETAPAS[et] !== 'esfregar' || fim) return;
    acc += d; esfregado = Math.min(1, acc / (Math.PI * 2 * (op.voltas || 3)));
    barraIn.style.width = (esfregado * 100) + '%'; espumaQtd(0.2 + esfregado * 0.8);
    kid.userData.esfregando = performance.now();
    if (esfregado >= 1) proxima();
  }
  bt.addEventListener('click', avancar);
  // quadro a quadro
  function quadro(dt, agora) {
    t = agora;
    if (anim) { anim.t += dt; const f = Math.min(1, anim.t / anim.dur); anim.passo(f); if (f >= 1) { const d = anim.depois; anim = null; d && d(); } }
    // esfregando: as mãos vão e voltam uma na outra
    const esf = kid.userData.esfregando && performance.now() - kid.userData.esfregando < 250;
    if (ETAPAS[et] === 'esfregar' || esf) K.arms.forEach((b, i) => { b.rotation.x = -1.15 + Math.sin(t * 14 + i * Math.PI) * (esf ? 0.18 : 0.04); b.rotation.z = (i ? 1 : -1) * -0.3 + Math.cos(t * 14 + i) * (esf ? 0.12 : 0); });
    // bolhas em volta das mãos (na frente da criança, em cima da pia)
    const cx = kid.position.x, cz = kid.position.z - 0.85, cy = 1.95;
    bolhas.forEach(b => { if (!b.visible) return; const u = b.userData; b.position.set(cx + Math.cos(u.a + t * 1.5) * u.r * 1.6, cy + u.y + Math.sin(t * 3 + u.a) * 0.02, cz + Math.sin(u.a + t * 1.5) * u.r); });
    // água: gotinhas caindo da torneira
    gotas.forEach((d, i) => { if (!agua.visible) { d.position.y = -10; return; } const f = ((t * 1.6 + i / gotas.length) % 1); d.position.set(-0.1 + Math.sin(i) * 0.03, 2.2 - f * 0.55, -0.56); });
    if (agua.visible) agua.scale.x = agua.scale.z = 1 + Math.sin(t * 20) * 0.08;
  }
  const vista = { host, scene: cena, camera: cam, shadows: 'live', resize: enquadrar, update: quadro };
  show(vista);
  mostrar();
  // para o teclado e os testes: esfregar um pouquinho
  caixaEl.lv = { somar, avancar, etapa: () => ETAPAS[et], fim: () => fim };
  return function parar() { hide(vista); dispose(cena); };
}

window.Lavar3D = { suportado: supported, montar };
