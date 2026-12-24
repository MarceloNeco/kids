/* Painted runway of Purpurina Nova Era (spec: docs/specs/purpurina-personagem-pintada.md, slice 1).
   The outfits and hairs are paintings on one same pose; painted-rig.js bends them over a skeleton that walks.
   This file: the list of outfits and hairs, the timing of the show, the stage and the buttons. app.js only calls
   PaintedShow.start(...) when the screen opens and .stop() when it closes. */
(function (root) {
  'use strict';
  const R = root.PaintedRig || (typeof globalThis !== 'undefined' && globalThis.PaintedRig);
  // cloth = skirt (where it starts and ends, how much it follows the legs, how much it swings); arms = extra opening in
  // degrees; sole = where the shoe touches the floor in the painting; name = [pt, en, es]
  const OUTFITS = [
    { id: 'princess', name: ['Vestido de princesa', 'Princess gown', 'Vestido de princesa'], sole: 1191, arms: 15, wide: 330, cloth: { waist: 486, hem: 1040, follow: 0.3, swing: 26 } },
    { id: 'party', name: ['Vestido de festa', 'Party dress', 'Vestido de fiesta'], sole: 1194, arms: 9, wide: 240, cloth: { waist: 470, hem: 835, follow: 0.4, swing: 17 } },
    { id: 'ballet', name: ['Balé', 'Ballet', 'Ballet'], sole: 1182, arms: 10, cloth: { waist: 510, hem: 705, follow: 0.3, swing: 9 } },
    { id: 'fairy', name: ['Fada', 'Fairy', 'Hada'], sole: 1215, arms: 10, wide: 240, cloth: { waist: 490, hem: 835, follow: 0.4, swing: 17 } },
    { id: 'pleats', name: ['Saia de pregas', 'Pleated skirt', 'Falda plisada'], sole: 1199, arms: 3, cloth: { waist: 580, hem: 756, follow: 0.55, swing: 9 } },
    { id: 'denim', name: ['Saia jeans', 'Denim skirt', 'Falda vaquera'], sole: 1195, arms: 5, cloth: { waist: 490, hem: 800, follow: 0.55, swing: 8 } },
    { id: 'jacket', name: ['Jaqueta lilás', 'Lilac jacket', 'Cazadora lila'], sole: 1221, arms: 2 },
    { id: 'tee', name: ['Camiseta', 'T-shirt', 'Camiseta'], sole: 1221, arms: 0 },
    { id: 'jeans', name: ['Jeans e babado', 'Jeans and ruffles', 'Vaqueros y volantes'], sole: 1221, arms: 1 },
    { id: 'hoodie', name: ['Moletom', 'Hoodie', 'Sudadera'], sole: 1197, arms: 3 },
    { id: 'dungarees', name: ['Jardineira', 'Dungarees', 'Peto vaquero'], sole: 1225, arms: 1 },
    { id: 'pajamas', name: ['Pijama', 'Pajamas', 'Pijama'], sole: 1200, arms: 2 }
  ];
  const HAIRS = [
    { id: 'loose', name: ['Cabelo solto', 'Loose hair', 'Pelo suelto'], back: true }, { id: 'bun', name: ['Coque', 'Bun', 'Moño'] }, { id: 'curly', name: ['Cachinhos', 'Curls', 'Rizos'] },
    { id: 'pigtails', name: ['Maria-chiquinha', 'Pigtails', 'Coletas'] }, { id: 'bob', name: ['Chanel', 'Bob', 'Melena corta'] }, { id: 'braids', name: ['Tranças', 'Braids', 'Trenzas'] }
  ];
  const by = (list, id) => list.find(x => x.id === id);

  // ---------- timing: walks from the back at constant speed, slows down into the pose, hand on the hip, waves ----------
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); };
  const CYCLE = 1.22, LAPS = 7.32, BRAKE = 1.3, STRAIGHT = LAPS - BRAKE / 2, STRIDE = 2 * R.STEP / R.STANCE, ARRIVE = (STRAIGHT + BRAKE) * CYCLE, END = ARRIVE + 6.4;
  const phase = s => { const c = s / CYCLE; if (c < STRAIGHT) return c; const u = Math.min(1, (c - STRAIGHT) / BRAKE); return STRAIGHT + BRAKE * (u - u * u / 2); };
  const pulse = (s, a, b) => ease((s - a) / 0.75) * (1 - ease((s - b) / 0.75));
  function poseAt(s, arms, clock) { return R.pose(phase(s), 1 - ease((s - (ARRIVE - 1.15)) / 1.15), clock == null ? s : clock, { arms: arms || 0, hip: pulse(s, ARRIVE - 0.2, ARRIVE + 4.6), wave: pulse(s, ARRIVE + 1.5, ARRIVE + 3.9) }); }
  // a blink every few seconds, never at the same interval: closes in 70 ms, opens in 110 ms
  const blink = q => { let b = 0; for (const [every, at] of [[4.1, 1.7], [7.3, 5.2]]) { const u = (q % every) - at; b = Math.max(b, u < 0 || u > 0.23 ? 0 : u < 0.07 ? ease(u / 0.07) : 1 - ease((u - 0.12) / 0.11)); } return Math.min(1, b); };

  // ---------- pictures ----------
  const cache = {};
  function picture(name) { return cache[name] || (cache[name] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[name]; no(new Error('painted/' + name)); }; i.src = 'painted/' + name + '.webp'; })); }
  function pictures(outfit, hair) {
    const o = by(OUTFITS, outfit), h = by(HAIRS, hair), names = { top: 'top-' + outfit, legs: 'legs-' + outfit, head: 'head-' + hair, eyes: 'eyes-' + hair }; if (o.cloth) names.skirt = 'skirt-' + outfit; if (h.back) names.hair = 'back-' + hair;
    const keys = Object.keys(names);
    return Promise.all(keys.map(k => picture(names[k]))).then(l => {
      const L = { cloth: o.cloth }; keys.forEach((k, i) => { L[k] = l[i]; });
      const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const g = c.getContext('2d'); g.drawImage(L.top, 0, 0); g.drawImage(L.head, 0, 0); L.top = c;   // the head goes over the outfit
      return L;
    });
  }

  let rig = null;   // one drawing engine for the page: browsers allow only a few
  const HORIZON = 634, FLOOR = 1192, FAR = 2300, SIZE = 0.86;
  const api = { OUTFITS, HAIRS, ARRIVE, END, poseAt, blink, current: null, start };

  // o = { girl, floor: canvases; light, outfits, hairs, notice: elements; lang: 0 | 1 | 2; calm; onArrive; onPick }
  function start(o) {
    if (api.current) api.current.stop();
    let girl = o.girl, flat = null, retry = 0, alive = true, frozen = false, picked = false, last = 0, clock = 0, s = 0, arrived = false, dim = 1, wanted = null, busy = false, look = null, arrivedNext = false,
      dark = null;   // what to do when the stage is dark
    const me = { ready: false, outfit: 'princess', hair: 'loose', stop, freeze }; api.current = me;
    const g = o.floor.getContext('2d');
    let calm = !!o.calm;
    // a canvas keeps its first kind of drawing for ever: a new kind, or a lost video memory, needs a new canvas
    function fresh() { const n = girl.cloneNode(false); girl.removeEventListener('webglcontextlost', lost); girl.parentNode.replaceChild(n, girl); girl = n; rig = null; }
    function standing() { calm = true; fresh(); flat = girl.getContext('2d'); dim = 0; o.light.style.opacity = 0; const f = dark; dark = null; if (f) f(); }   // less motion asked, or no WebGL
    function engine() {
      if (rig && rig.lost()) fresh();
      if (!rig) try { rig = R.create(girl); } catch (e) { standing(); return; }
      girl.addEventListener('webglcontextlost', lost);
    }
    // the phone took the video memory back (another app, screen off): a new canvas with the same clothes
    function lost() { if (!alive || flat) return; setTimeout(() => { if (!alive) return; fresh(); engine(); size(); if (look) { wear(look); if (calm) frame(); } }, 300); }

    function buttons(box, list, kind, first) {
      box.innerHTML = '';
      list.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'painted-bt'; b.dataset.id = x.id; b.setAttribute('aria-label', x.name[o.lang]); b.title = x.name[o.lang]; b.style.backgroundPosition = ((first + i) / 17 * 100) + '% 50%';
        b.addEventListener('click', () => { picked = true; const w = wanted || { outfit: me.outfit, hair: me.hair }; wanted = { outfit: w.outfit, hair: w.hair }; wanted[kind] = x.id; mark(); if (o.onPick) o.onPick(); dress(); }); box.appendChild(b); });
    }
    function mark() { const w = wanted || me; [[o.outfits, w.outfit], [o.hairs, w.hair]].forEach(([box, id]) => { Array.prototype.forEach.call(box.children, b => b.setAttribute('aria-pressed', String(b.dataset.id === id))); }); }
    function notice(on) { o.notice.hidden = !on; }
    function wear(L) { if (!flat) try { rig.load(L); } catch (e) { standing(); } }
    function apply(L, w) { me.outfit = w.outfit; me.hair = w.hair; look = L; wear(L); }
    // changes clothes with the light low; the last choice wins
    function dress() {
      if (busy || !wanted || !alive) return;
      const w = wanted; busy = true;
      pictures(w.outfit, w.hair).then(L => { if (!alive) return; if (wanted !== w) { busy = false; dress(); return; }
        const change = () => { if (!alive) return; if (wanted === w) { apply(L, w); wanted = null; } busy = false; mark(); notice(false); if (calm) frame(); if (!me.ready) { me.ready = true; } if (wanted) dress(); };
        if (calm || !me.ready) change(); else { dark = change; } }).catch(() => { busy = false; if (!alive) return;
        if (wanted !== w) { dress(); return; }                                                  // a newer choice was waiting
        notice(true); if (me.ready) { wanted = null; mark(); } else { clearTimeout(retry); retry = setTimeout(dress, 3000); } });   // nothing on the stage yet: keeps trying
    }
    function frame() {
      const d = by(OUTFITS, me.outfit), away = calm ? 0 : (LAPS - phase(s)) * STRIDE, P = calm ? R.pose(0, 0, 0, { arms: d.arms }) : poseAt(s, d.arms, clock);
      const e = FAR / (FAR + away) * SIZE, floor = HORIZON + (FLOOR - HORIZON) * FAR / (FAR + away), v = { x: 360 - 360 * e, y: floor - d.sole * e, s: e };
      g.setTransform(o.floor.width / 720, 0, 0, o.floor.height / 1280, 0, 0); g.clearRect(0, 0, 720, 1280);
      // lines of light across the runway: they show that the feet do not slide
      g.fillStyle = 'rgba(190,150,215,.32)';
      for (let k = 0; k < 14; k++) { const y = q => HORIZON + (FLOOR - HORIZON) * FAR / (FAR + q), a = Math.min(1330, y(k * 330)), b = y(k * 330 + 16), l = q => (q - HORIZON) * 0.455; if (b < 822) continue; g.beginPath(); g.moveTo(364 - l(a), a); g.lineTo(364 + l(a), a); g.lineTo(364 + l(b), b); g.lineTo(364 - l(b), b); g.fill(); }
      const shade = (x, z, rx, ry, a) => { const p = R.project([x, d.sole - 7, z]); g.save(); g.translate(v.x + p[0] * e, v.y + p[1] * e); g.scale(rx * e * p[2], ry * e * p[2]); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(70,35,95,' + a + ')'); q.addColorStop(1, 'rgba(70,35,95,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
      shade(P.hips[0], -10, d.wide || 190, 62, 0.34);
      if (flat) { flat.setTransform(girl.width / 720 * SIZE, 0, 0, girl.height / 1280 * SIZE, v.x * girl.width / 720, v.y * girl.height / 1280); flat.clearRect(-200, -900, 1200, 3200); ['hair', 'legs', 'skirt', 'top'].forEach(k => { if (look[k]) flat.drawImage(look[k], 0, 0); }); return; }
      for (const k of ['L', 'R']) { const up = Math.max(0, 1088 - P['an' + k][1]); shade(P['an' + k][0], P['an' + k][2], 62 + up * 0.3, 19, 0.6 * Math.max(0.15, 1 - up / 75)); }
      P.blink = calm ? 0 : blink(clock); rig.draw(P, v);
    }
    function next() { const i = OUTFITS.findIndex(x => x.id === me.outfit); return OUTFITS[(i + 1) % OUTFITS.length].id; }
    function run(now) {
      if (!alive || frozen || calm) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (me.ready) {
        const over = s >= END; clock += dt; if (!over) s += dt;
        if (!arrived && s >= ARRIVE) { arrived = true; if (o.onArrive) o.onArrive(); if (!picked) pictures(next(), me.hair).catch(() => {}); }   // the next outfit is already on its way
        const low = dark || over; dim = low ? Math.min(1, dim + dt / 0.35) : Math.max(0, dim - dt / 0.5);
        if (dim === 1 && dark) { const f = dark; dark = null; f(); }
        else if (dim === 1 && over && !busy) { if (!picked && !arrivedNext) { arrivedNext = true; wanted = { outfit: next(), hair: me.hair }; dress(); } else { arrivedNext = false; s = 0; arrived = false; } }
        frame(); o.light.style.opacity = dim.toFixed(2);
      }
      requestAnimationFrame(run);
    }
    function size() { const w = Math.round(Math.min(720, Math.max(270, girl.clientWidth * (root.devicePixelRatio || 1)))); for (const c of [girl, o.floor]) if (c.width !== w) { c.width = w; c.height = Math.round(w * 16 / 9); } if (me.ready) frame(); }
    function stop() { alive = false; if (api.current === me) api.current = null; clearTimeout(retry); root.removeEventListener('resize', size); girl.removeEventListener('webglcontextlost', lost); }
    // one still picture of the show (used by the tests)
    function freeze(at, outfit, hair) { frozen = true; return pictures(outfit, hair).then(L => { apply(L, { outfit, hair }); s = at; clock = 0; o.light.style.opacity = 0; frame(); }); }

    buttons(o.outfits, OUTFITS, 'outfit', 0); buttons(o.hairs, HAIRS, 'hair', OUTFITS.length); notice(false);
    if (calm) standing(); else { o.light.style.opacity = 1; engine(); }
    size();
    root.addEventListener('resize', size);
    wanted = { outfit: me.outfit, hair: me.hair }; dress(); if (!calm) requestAnimationFrame(run);
    return me;
  }
  root.PaintedShow = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
