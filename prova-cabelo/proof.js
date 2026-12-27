/* Hair proof — the page (spec docs/specs/estudio-prova-do-cabelo.md). Throwaway test page of the haircut module.
   The child picks a tool in the drawer; with a tool in hand the drawer goes away and the hair grows on the screen;
   the round button puts the tool away and brings the drawer back (owner, 27 Dec 2026). The gear opens the owner's
   panel: hair type, number of strands, light drawing and the speed meter. */
(function () {
  'use strict';
  var H = window.HairProof, d = document, $ = function (id) { return d.getElementById(id); };
  var T = function (pt, en, es) { return window.BolinhoIdioma ? window.BolinhoIdioma.t(pt, en, es) : pt; };
  var TEST = /[?&]teste\b/.test(location.search);
  var stage = $('stage'), head = $('head'), bar = $('bar'), drawer = $('drawer'), stow = $('stow'), tip = $('tip'), panel = $('panel');
  var draw = window.HairDraw.create(head.querySelector('.back'), head.querySelector('.front'), head.querySelector('.fx'));
  var FOCUS = { x0: 120, y0: 190, x1: 880, y1: 1060 }, PIVOT = { x: 500, y: 800 }, TILT = 0.035, MAX_K = 0.9, LIGHT = 0.6;   // LIGHT: the drawing at 60% of its points, for a slow device
  var type = 'liso', count = 160, light = false, hair = null, tool = null;
  var view = { s: 1, x: 0, y: 0, r: 0 }, goal = { s: 1, x: 0, y: 0, r: 0 }, base = { s: 1, x: 0, y: 0 }, zoom = { s: 1, x: 0, y: 0 };
  var top = 1, barH = 0, k = 0, dpr = 1;
  var down = false, touchId = null, px = 0, py = 0, tx = 0, ty = 0;
  var frames = 0, last = 0, painted = 0, falling = false, meterT = 0, meterN = 0, measure = null, results = [];

  d.querySelectorAll('[data-t]').forEach(function (el) { var p = el.getAttribute('data-t').split('|'); el.textContent = T(p[0], p[1], p[2]); });
  d.querySelectorAll('[data-ta]').forEach(function (el) { var p = el.getAttribute('data-ta').split('|'); el.setAttribute('aria-label', T(p[0], p[1], p[2])); });

  // ---- where the head is on the screen: s = pixels for one stage unit, x and y = where unit (0, 0) is, r = tilt ----
  function layout() {
    var sw = stage.clientWidth, sh = stage.clientHeight;
    if (!drawer.hidden) barH = bar.offsetHeight;
    var free = sh - barH;
    base.s = Math.min(sw / H.W, free / H.H); base.x = (sw - H.W * base.s) / 2; base.y = Math.max(0, (free - H.H * base.s) / 2);
    // with a tool in hand: the hair fills the screen, leaving room for the two round buttons (below, or at the sides)
    var fw = FOCUS.x1 - FOCUS.x0, fh = FOCUS.y1 - FOCUS.y0, under = Math.min(sw / fw, (sh - 100) / fh), beside = Math.min((sw - 200) / fw, sh / fh);
    var room = under >= beside ? sh - 100 : sh;
    zoom.s = Math.max(under, beside, base.s);
    zoom.x = (sw - fw * zoom.s) / 2 - FOCUS.x0 * zoom.s; zoom.y = (room - fh * zoom.s) / 2 - FOCUS.y0 * zoom.s;
    top = zoom.s;
    head.style.width = (H.W * top) + 'px'; head.style.height = (H.H * top) + 'px';
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var want = Math.min(top * dpr, MAX_K) * (light ? LIGHT : 1);
    if (want !== k) { k = want; if (hair) draw.set(hair, k); }
    aim(); view.s = goal.s; view.x = goal.x; view.y = goal.y; place();
  }
  function aim() { var g = tool ? zoom : base; goal.s = g.s; goal.x = g.x; goal.y = g.y; }
  function place() {
    var f = view.s / top, c = Math.cos(view.r), s = Math.sin(view.r);
    var e = view.x + view.s * (PIVOT.x - c * PIVOT.x + s * PIVOT.y), g = view.y + view.s * (PIVOT.y - s * PIVOT.x - c * PIVOT.y);
    head.style.transform = 'matrix(' + (f * c) + ',' + (f * s) + ',' + (-f * s) + ',' + (f * c) + ',' + e + ',' + g + ')';
  }
  function toPage(ux, uy) {   // stage units -> page pixels
    var c = Math.cos(view.r), s = Math.sin(view.r), dx = ux - PIVOT.x, dy = uy - PIVOT.y;
    return { x: view.x + view.s * (PIVOT.x + c * dx - s * dy), y: view.y + view.s * (PIVOT.y + s * dx + c * dy) };
  }
  function toUnit(x, y) {     // page pixels -> stage units
    var c = Math.cos(view.r), s = Math.sin(view.r), dx = (x - view.x) / view.s - PIVOT.x, dy = (y - view.y) / view.s - PIVOT.y;
    return { x: PIVOT.x + c * dx + s * dy, y: PIVOT.y - s * dx + c * dy };
  }
  function settled() { return Math.abs(view.s - goal.s) < 1e-4 && Math.abs(view.x - goal.x) < 0.01 && Math.abs(view.y - goal.y) < 0.01; }
  function glide(dt) {
    goal.r = down ? Math.max(-1, Math.min(1, (px - PIVOT.x) / 400)) * TILT : 0;
    if (settled() && Math.abs(view.r - goal.r) < 1e-4) return;
    var a = 1 - Math.exp(-dt * 12), b = 1 - Math.exp(-dt * 5);
    view.s += (goal.s - view.s) * a; view.x += (goal.x - view.x) * a; view.y += (goal.y - view.y) * a; view.r += (goal.r - view.r) * b;
    if (Math.abs(view.s - goal.s) < 2e-4 && Math.abs(view.x - goal.x) < 0.2 && Math.abs(view.y - goal.y) < 0.2) { view.s = goal.s; view.x = goal.x; view.y = goal.y; }
    if (Math.abs(view.r - goal.r) < 2e-4) view.r = goal.r;
    place();
  }

  // ---- hair and tools ----
  // the client of each hair: one painting cut from the Purpurina Nova Era ones (owner, 27 Dec 2026), placed so that its skull is H.HEAD.
  // box = left, top, width in stage units (the height follows the painting, never stretched); eyes, crown and chin in stage units.
  var CLIENTS = {
    liso: { id: 'girl', box: [-28.4, 223.7, 1063], eyes: [[409, 615], [598, 615]], crown: [500, 328], chin: [500, 749] },
    crespo: { id: 'boy', box: [-72.6, 187, 1145.2], eyes: [[428, 600], [573, 600]], crown: [500, 328], chin: [500, 757] }
  };
  function client() {
    var c = CLIENTS[type];
    [['.client', ''], ['.blink', '-blink']].forEach(function (p) {
      var img = head.querySelector(p[0]), src = 'client-' + c.id + p[1] + '.webp';
      img.onerror = function () { if (/\.webp$/.test(img.getAttribute('src'))) img.setAttribute('src', img.getAttribute('src').replace(/\.webp$/, '.png')); };   // a device that cannot open WebP gets the PNG copy
      if ((img.getAttribute('src') || '').replace(/\.png$/, '.webp') !== src) img.setAttribute('src', src);
      img.style.left = (c.box[0] / H.W * 100) + '%'; img.style.top = (c.box[1] / H.H * 100) + '%'; img.style.width = (c.box[2] / H.W * 100) + '%'; img.style.height = 'auto';
    });
  }
  function rebuild() { release(); hair = H.create({ type: type, count: count, seed: 5 }); client(); draw.set(hair, k); marks(); }
  function marks() {
    d.querySelectorAll('[data-type]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-type') === type); });
    d.querySelectorAll('[data-count]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-count') === count); });
    $('light').classList.toggle('on', light);
  }
  function pick(name) {
    release(); tool = name;
    d.body.classList.toggle('using', !!tool);
    drawer.hidden = !!tool; stow.hidden = !tool;
    if (tool) { $('stowIcon').setAttribute('href', '#i-' + tool); $('tipIcon').setAttribute('href', '#i-' + tool); }
    aim();
  }
  function press(x, y) {
    if (!tool || measure) return false;
    var u = toUnit(x, y); down = true; px = tx = u.x; py = ty = u.y;
    H.begin(hair);
    if (tool === 'water') H.apply(hair, 'water', px, py, px, py, 0);
    tip.hidden = false; tip.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    return true;
  }
  function drag(x, y) {
    if (!down) return;
    var u = toUnit(x, y);
    if (tool !== 'tonic') H.apply(hair, tool, px, py, u.x, u.y, 0);
    px = u.x; py = u.y;
    tip.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  function release() { if (!down) return; down = false; touchId = null; H.end(hair); tip.hidden = true; }

  // the finger: direct touch first (old tablets only tell the touch), pointer for mouse and pen, mouse as the last resort
  function finger(e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === touchId) return e.changedTouches[i]; return null; }
  stage.addEventListener('touchstart', function (e) {
    e.preventDefault();
    if (touchId !== null) return;
    var t = e.changedTouches[0]; if (press(t.clientX, t.clientY)) touchId = t.identifier;
  }, { passive: false });
  stage.addEventListener('touchmove', function (e) { e.preventDefault(); var t = finger(e); if (t) drag(t.clientX, t.clientY); }, { passive: false });
  function lift(e) { if (finger(e)) release(); }
  stage.addEventListener('touchend', lift); stage.addEventListener('touchcancel', lift);
  if (window.PointerEvent) {
    stage.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.button > 0) return; if (press(e.clientX, e.clientY)) { try { stage.setPointerCapture(e.pointerId); } catch (x) {} } });
    stage.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch' && touchId === null) drag(e.clientX, e.clientY); });
    stage.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch' && touchId === null) release(); });
    stage.addEventListener('pointercancel', function (e) { if (e.pointerType !== 'touch' && touchId === null) release(); });
  } else {
    stage.addEventListener('mousedown', function (e) { if (e.button === 0) press(e.clientX, e.clientY); });
    window.addEventListener('mousemove', function (e) { if (touchId === null) drag(e.clientX, e.clientY); });
    window.addEventListener('mouseup', function () { if (touchId === null) release(); });
  }
  d.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  d.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---- buttons ----
  d.querySelectorAll('[data-tool]').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-tool')); }); });
  stow.addEventListener('click', function () { pick(null); });
  $('undo').addEventListener('click', function () { if (!measure) { release(); H.undo(hair); } });
  $('gear').addEventListener('click', function () { panel.hidden = !panel.hidden; });
  d.querySelectorAll('[data-type]').forEach(function (b) { b.addEventListener('click', function () { if (!measure) { type = b.getAttribute('data-type'); rebuild(); } }); });
  d.querySelectorAll('[data-count]').forEach(function (b) { b.addEventListener('click', function () { if (!measure) { count = +b.getAttribute('data-count'); rebuild(); } }); });
  $('light').addEventListener('click', function () { if (!measure) { light = !light; layout(); marks(); } });
  $('measure').addEventListener('click', startMeasure);
  window.addEventListener('resize', layout);

  // ---- the meter: a fixed script of gestures; one line of result per run ----
  function ring(a, grow) { return { x: H.HEAD.cx + (H.HEAD.rx + grow) * Math.cos(a), y: H.HEAD.cy + (H.HEAD.ry + grow) * Math.sin(a) }; }
  function arc(from, to, grow) { return function (f) { return ring(from + (to - from) * f, grow); }; }
  function line(ax, ay, bx, by) { return function (f) { return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f }; }; }
  var SCRIPT = [
    ['comb', arc(-Math.PI / 2, Math.PI / 2.5, 50)], ['comb', line(500, 280, 500, 900)],
    ['comb', arc(-Math.PI / 2, -Math.PI * 1.4, 50)], ['water', arc(-Math.PI, Math.PI, 40)],
    ['comb', arc(Math.PI / 2.5, -Math.PI / 2, 60)], ['scissors', line(120, 250, 880, 800)],
    ['comb', arc(-Math.PI * 1.4, -Math.PI / 2, 60)], ['scissors', line(880, 250, 120, 800)],
    ['tonic', arc(-Math.PI, Math.PI, 30)], ['undo', null], ['comb', line(250, 330, 750, 330)], ['water', arc(Math.PI, -Math.PI, 70)]
  ];
  function startMeasure() {
    if (measure) return;
    release(); rebuild();
    measure = { t: 0, len: TEST ? 2.4 : 18, i: -1, at: null, n: 0, sum: 0, worst: 0, slow: 0, work: 0, changed: 0 };
    $('measure').disabled = true;
  }
  function runMeasure(dt, raw, work, n) {
    var m = measure;
    if (m.n > 0 || m.t > 0) { m.n++; m.sum += raw; if (raw > m.worst) m.worst = raw; if (raw > 25) m.slow++; m.work += work; m.changed += n; }
    m.t += dt;
    var pos = m.t / m.len * SCRIPT.length, i = Math.floor(pos);
    if (i !== m.i) {
      if (m.i >= 0) H.end(hair);
      if (i >= SCRIPT.length) return endMeasure();
      m.i = i; m.at = null;
      if (SCRIPT[i][0] === 'undo') H.undo(hair); else H.begin(hair);
    }
    var step = SCRIPT[i]; if (!step[1]) return;
    var p = step[1](pos - i), t0 = performance.now();
    if (m.at) H.apply(hair, step[0], m.at.x, m.at.y, p.x, p.y, dt); else if (step[0] === 'water') H.apply(hair, 'water', p.x, p.y, p.x, p.y, 0);
    if (m.n > 0) m.work += performance.now() - t0;   // the work of the tool counts in the work of the frame
    m.at = p;
  }
  function endMeasure() {
    var m = measure; measure = null; $('measure').disabled = false;
    var r = { type: type, count: count, frames: m.n, fps: m.n ? 1000 / (m.sum / m.n) : 0, worst: m.worst, slow: m.n ? m.slow / m.n * 100 : 0, work: m.n ? m.work / m.n : 0,
      changed: m.changed, w: window.innerWidth, h: window.innerHeight, dpr: dpr };
    results.push(r);
    var li = d.createElement('li');
    li.textContent = (type === 'crespo' ? T('Crespo', 'Coily', 'Afro') : T('Liso', 'Straight', 'Liso')) + ' ' + count + ' · ' + Math.round(r.fps) + ' ' + T('quadros/s', 'frames/s', 'cuadros/s') +
      ' · ' + T('pior', 'worst', 'peor') + ' ' + Math.round(r.worst) + ' ms · ' + T('lentos', 'slow', 'lentos') + ' ' + Math.round(r.slow) + '% · ' + T('conta', 'work', 'cuenta') + ' ' + r.work.toFixed(1) + ' ms · ' +
      r.w + '×' + r.h + ' ×' + r.dpr + (light ? ' ' + T('leve', 'light', 'ligero') : '');
    $('results').appendChild(li);
    panel.hidden = false;
  }

  // ---- every frame ----
  function frame(now) {
    requestAnimationFrame(frame);
    var raw = last ? now - last : 16.7, dt = Math.min(0.1, raw / 1000); last = now; frames++;
    var t0 = performance.now();
    if (down && tool === 'tonic') { H.apply(hair, 'tonic', tx, ty, px, py, dt); tx = px; ty = py; }
    H.step(hair, dt);
    painted = draw.render();
    falling = draw.fall(dt);
    var work = performance.now() - t0;
    glide(dt);
    if (measure) runMeasure(dt, raw, work, painted);
    if (!panel.hidden) {
      meterT += raw; meterN++;
      if (meterT >= 500) { $('meter').textContent = Math.round(1000 * meterN / meterT) + ' ' + T('quadros/s', 'frames/s', 'cuadros/s') + ' · ' + hair.n + ' ' + T('mechas', 'strands', 'mechones'); meterT = 0; meterN = 0; }
    }
  }

  layout(); rebuild(); draw.render();
  requestAnimationFrame(frame);

  // for the tests and for looking from the console
  window.__proof = {
    ready: true, at: toPage, settled: settled, tool: function () { return tool; }, total: function () { return H.total(hair); }, turned: function () { return H.turned(hair); },
    moving: function () { return H.moving(hair) || falling || hair.changed.length > 0; }, measuring: function () { return !!measure; }, results: function () { return results; },
    roots: function () { var r = []; for (var i = 0; i < hair.n; i++) r.push([hair.rootX[i], hair.rootY[i]]); return r; },
    head: function () { return H.HEAD; },
    client: function () { var c = CLIENTS[type]; return { id: c.id, eyes: c.eyes, crown: c.crown, chin: c.chin }; },
    stats: function () { return { renders: draw.stats.renders, drawn: draw.stats.drawn, frames: frames, strands: hair.n, type: hair.type, dpr: dpr, k: k }; }
  };
})();
