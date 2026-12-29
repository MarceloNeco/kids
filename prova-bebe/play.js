/* Living baby proof: the page (docs/specs/bebe-prova-viva.md): what the baby feels, the finger, the bottle and the sun. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, T = window.BabyIdiom || (window.BolinhoIdioma ? window.BolinhoIdioma.t : function (pt) { return pt; });
  var canvas = $('#baby'), sun = $('#sun'), sky = $('#sky'), held = $('#held'), bottle = $('#bottle'), balloon = $('#balloon');
  var MAP = window.BabyArt.MAP, warp = window.BabyArt.warp, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // seconds, except where said; distances in screen points
  var SUCK = 3.3, DONE = .1, SNAP = 40, LOOSE = 78, NEAR = 135, FULL = 25, LAUGH = 1, ROOT = 4, ASK = 7, SHINE = 11;
  var art = null, view = { k: 1, x: 0, y: 0 }, dpr = 1, size = null, last = 0, now = 0, frozen = false;
  var pose = { breath: 0, turn: 0, nod: 0, tilt: 0, hands: [[0, 0], [0, 0]], feet: [[0, 0], [0, 0]], gaze: [0, 0], face: { open: 0, smile: 0, blink: 0, laugh: 0, yawn: 0 } };
  var me = { milk: 1, fullTill: 0, hungrySince: 0, laughTill: 0, smileTill: 0, yawnTill: 0, yawned: false, asleep: false, feeding: false, blinkAt: 1.6, blinks: 0, breathing: 0 };
  var finger = null, taken = null, day = { at: 0, from: 0, drag: null, slack: 0 }, idle = { look: [0, 0], next: 2, kick: 0, foot: 0, hand: 0, amount: 0 };

  document.querySelectorAll('[data-name]').forEach(function (e) { e.setAttribute('aria-label', T.apply(null, e.dataset.name.split('|'))); });

  // --- pictures: WebP, or the PNG copy where WebP does not open ---
  function picture(name) {
    return new Promise(function (ok, bad) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { if (/webp$/.test(i.src)) i.src = name + '.png'; else bad(new Error(name)); }; i.src = name + '.webp'; });
  }
  var names = ['baby', 'faces', 'iris', 'tint', 'bottle', 'bottle-empty', 'mat'];
  Promise.all(names.map(picture)).then(function (list) {
    var im = {}; names.forEach(function (n, i) { im[n] = list[i]; });
    $('#mat').src = im.mat.src; document.querySelectorAll('[data-pic]').forEach(function (e) { e.src = im[e.dataset.pic].src; });
    art = window.BabyArt.create(canvas, im); canvas = art.canvas; layout(); requestAnimationFrame(frame);
  }).catch(function () { setTimeout(function () { location.reload(); }, 4000); });

  // --- places ---
  function layout() {
    var W = window.innerWidth, H = window.innerHeight, wide = W > H, left = wide ? 70 : 10, right = wide ? W - 202 : W - 10, top = wide ? 10 : 76, bottom = wide ? H - 10 : H - 128;
    var s = Math.min((right - left) / 770, (bottom - top) / 1400), w = 770 * s, h = 1400 * s, x = (left + right - w) / 2, y = top + (bottom - top - h) / 2, pad = 34 * s;
    size = { x: x, y: y, w: w, h: h, s: s }; dpr = Math.min(dpr === 1 || !art ? 2 : dpr, window.devicePixelRatio || 1); sharp(pad);
    var m = Math.max(h * 1.13 / 1028, W / 1080, H / 1920), mx = x + w / 2 - 543 * m, my = y + h / 2 - 941 * m, mat = $('#mat').style;
    mat.width = 1080 * m + 'px'; mat.height = 1920 * m + 'px'; mat.transform = 'translate(' + Math.min(0, Math.max(W - 1080 * m, mx)) + 'px,' + Math.min(0, Math.max(H - 1920 * m, my)) + 'px)';
    var shade = $('#shade').style; shade.width = w * 1.06 + 'px'; shade.height = h * .98 + 'px'; shade.transform = 'translate(' + (x - w * .01) + 'px,' + (y + h * .04) + 'px)';
    held.style.height = h * .34 + 'px'; held.style.width = h * .34 * 262 / 520 + 'px';
    var b = place(MAP.cap[0] + 250, 60); balloon.style.transform = 'translate(' + Math.min(W - 98, b.x) + 'px,' + Math.max(wide ? 8 : 70, b.y - 62) + 'px)';
    setSun();
  }
  function sharp(pad) {
    canvas.width = Math.round((size.w + pad * 2) * dpr); canvas.height = Math.round((size.h + pad * 2) * dpr); canvas.style.width = size.w + pad * 2 + 'px'; canvas.style.height = size.h + pad * 2 + 'px';
    canvas.style.transform = 'translate(' + (size.x - pad) + 'px,' + (size.y - pad) + 'px)'; view = { k: size.s * dpr, x: pad * dpr, y: pad * dpr, pad: pad };
  }
  function place(x, y) { var p = warp(pose, x, y); return { x: size.x + p[0] * size.s, y: size.y + p[1] * size.s }; }
  function rest(p) { return { x: size.x + p[0] * size.s, y: size.y + p[1] * size.s }; }
  var gap = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
  window.addEventListener('resize', function () { if (art) layout(); });

  // --- the finger on the baby: looking, tapping, rubbing ---
  $('#stage').addEventListener('pointerdown', function (e) {
    if (finger || taken) return; finger = { id: e.pointerId, x: e.clientX, y: e.clientY, from: now, moves: [], far: 0 }; try { $('#stage').setPointerCapture(e.pointerId); } catch (err) {}
  });
  $('#stage').addEventListener('pointermove', function (e) {
    if (!finger || e.pointerId !== finger.id) return; var dx = e.clientX - finger.x, dy = e.clientY - finger.y, d = Math.hypot(dx, dy); if (d < 1) return; finger.x = e.clientX; finger.y = e.clientY;
    finger.far += d; var on = e.clientX > size.x && e.clientX < size.x + size.w && e.clientY > size.y && e.clientY < size.y + size.h; if (!on) { finger.moves = []; return; }
    finger.moves.push([now, d, finger.x, finger.y]); while (finger.moves.length && now - finger.moves[0][0] > .9) finger.moves.shift();
    // rubbing = a long way that goes nowhere: back and forth or in circles, fast or slow; a straight line goes somewhere
    var way = finger.moves.reduce(function (a, m) { return a + m[1]; }, 0), first = finger.moves[0], gone = Math.hypot(finger.x - first[2], finger.y - first[3]);
    if (!me.asleep && (way > 90 && way > gone * 1.5 || now < me.laughTill && way > 12)) { me.laughTill = now + LAUGH; me.yawnTill = 0; }
  });
  function lift(e) {
    if (!finger || e.pointerId !== finger.id) return;
    if (finger.far < 12 && !me.asleep) { var p = { x: finger.x, y: finger.y }, low = p.y > size.y + size.h * .62; idle.kick = 1; idle.foot = low ? (p.x < rest([364, 0]).x ? 0 : 1) : -1; idle.hand = p.x < size.x + size.w / 2 ? 0 : 1; idle.amount = 1; if (gap(p, place(MAP.nose[0], MAP.nose[1])) < 34) me.blinkAt = now; }
    finger = null;
  }
  $('#stage').addEventListener('pointerup', lift); $('#stage').addEventListener('pointercancel', lift);

  // --- the bottle ---
  bottle.addEventListener('pointerdown', function (e) {
    if (taken) return; finger = null; e.preventDefault(); try { bottle.setPointerCapture(e.pointerId); } catch (err) {}
    taken = { id: e.pointerId, x: e.clientX, y: e.clientY, at: null, held: true }; held.hidden = false; bottle.classList.add('out'); carry();
  });
  bottle.addEventListener('pointermove', function (e) { if (taken && e.pointerId === taken.id) { taken.x = e.clientX; taken.y = e.clientY; carry(); } });
  function drop(e) { if (!taken || e.pointerId !== taken.id) return; taken.held = false; if (!(me.feeding && me.milk <= DONE)) putBack(); }
  bottle.addEventListener('pointerup', drop); bottle.addEventListener('pointercancel', drop);
  function putBack() { taken = null; me.feeding = false; held.hidden = true; bottle.classList.remove('out'); }
  function hungry() { return !me.asleep && now >= me.fullTill && now >= me.yawnTill; }
  function teat() { var h = size.h * .34; return { x: taken.x - Math.sin(.16) * h * .62, y: taken.y - h * .66 }; }       // the finger holds the glass; the teat is above it
  function carry() {
    if (!taken) return; var t = teat(), m = place(MAP.mouth[0], MAP.mouth[1]);
    if (hungry() && gap(t, m) < (me.feeding ? LOOSE : SNAP)) { if (!me.feeding) { me.feeding = true; me.hungrySince = now; } } else if (taken.held) me.feeding = false;
    taken.at = me.feeding ? { x: m.x, y: m.y - 5 * size.s } : t;
    held.style.transform = 'translate(' + (taken.at.x - held.offsetWidth / 2) + 'px,' + taken.at.y + 'px) rotate(' + (me.feeding ? -.1 + Math.sin(now * 11) * .012 : .16) + 'rad)';
  }

  // --- the sun and the moon ---
  function setSun() {
    var far = sky.clientWidth - 52; sun.style.transform = 'translateX(' + far * day.at + 'px)'; sun.classList.toggle('moon', day.at > .6); sun.setAttribute('aria-valuenow', Math.round(day.at * 100));
    $('#night').style.opacity = (Math.min(1, day.at) * .6).toFixed(3);
  }
  sun.addEventListener('pointerdown', function (e) { e.preventDefault(); try { sun.setPointerCapture(e.pointerId); } catch (err) {} day.drag = { id: e.pointerId, x: e.clientX, at: day.at }; });
  sun.addEventListener('pointermove', function (e) { if (!day.drag || e.pointerId !== day.drag.id) return; day.at = Math.min(1, Math.max(0, day.drag.at + (e.clientX - day.drag.x) / (sky.clientWidth - 52))); setSun(); });
  function letGo(e) { if (!day.drag || e.pointerId !== day.drag.id) return; day.drag = null; day.from = day.from ? (day.at <= .1 ? 0 : 1) : (day.at >= .9 ? 1 : 0); }
  sun.addEventListener('pointerup', letGo); sun.addEventListener('pointercancel', letGo);
  sun.addEventListener('keydown', function (e) { var to = { End: 1, ArrowRight: 1, ArrowUp: 1, Home: 0, ArrowLeft: 0, ArrowDown: 0 }[e.key]; if (to === undefined) return; e.preventDefault(); day.from = to; });
  function goToSleep() { me.asleep = true; me.laughTill = me.smileTill = 0; if (taken) putBack(); }
  function wake() { me.asleep = false; me.milk = 1; me.fullTill = 0; me.hungrySince = now; me.yawnTill = now + 1.1; me.yawned = false; idle.kick = 1; idle.foot = 0; idle.hand = 0; idle.amount = 1.4; }

  // --- colours and the speed ---
  $('#clothes').addEventListener('click', function () { art.look.cloth = (art.look.cloth + 1) % window.BabyArt.CLOTHES; this.className = 'c' + art.look.cloth; });
  $('#skin').addEventListener('click', function () { art.look.skin = (art.look.skin + 1) % window.BabyArt.SKINS; });
  $('#gear').addEventListener('click', function () { $('#speed').hidden = !$('#speed').hidden; });
  var pace = { n: 0, sum: 0, worst: 0, fps: 0 };
  function measure(gapMs) {
    if (gapMs > 400) return; pace.n++; pace.sum += gapMs; pace.worst = Math.max(pace.worst, gapMs); if (pace.sum < 1500) return;
    pace.fps = Math.round(pace.n * 1000 / pace.sum); $('#speed').textContent = pace.fps + ' fps\n' + Math.round(pace.worst) + ' ms';
    if (pace.fps < 38 && dpr > 1.25 && !frozen) { dpr = 1.25; sharp(view.pad); } pace.n = pace.sum = pace.worst = 0;
  }

  // --- one moment of the baby ---
  function to(v, goal, dt, speed) { return v + (goal - v) * (1 - Math.exp(-dt * speed)); }
  function mood() {
    if (me.asleep) return 'sleep'; if (now < me.yawnTill) return 'yawn'; if (now < me.laughTill) return 'laugh'; if (me.feeding) return 'open';
    if (taken && hungry() && gap(teat(), rest(MAP.mouth)) < NEAR) return 'open'; if (now < me.smileTill) return 'smile';
    var wait = now - me.hungrySince; if (hungry() && !taken && !finger && wait > ROOT && (wait - ROOT) % 3.4 < .8) return 'open'; return 'awake';
  }
  function step(dt) {
    // the day
    if (!day.drag && day.at !== day.from) { day.at = to(day.at, day.from, dt, 9); if (Math.abs(day.at - day.from) < .01) day.at = day.from; setSun(); }
    if (!me.asleep && !me.feeding && !me.yawned && (day.at > .55 || day.from === 1)) { me.yawned = true; me.yawnTill = now + 1.5; me.laughTill = 0; }
    if (day.at < .3 && !me.asleep) me.yawned = false; if (!me.asleep && !me.feeding && day.at === 1 && day.from === 1 && now >= me.yawnTill) goToSleep(); if (me.asleep && day.at <= .1) { day.from = 0; wake(); }
    // the milk
    if (me.feeding) { me.milk = Math.max(0, me.milk - dt / SUCK); if (me.milk <= 0) { me.fullTill = now + FULL; me.smileTill = now + 2.2; me.milk = 1; me.hungrySince = me.fullTill; putBack(); } }
    if (!hungry()) me.hungrySince = Math.max(me.hungrySince, now); if (taken) carry(); $('#milk').style.clipPath = 'inset(' + (50 + (1 - me.milk) * 46) + '% 0 0 0)'; if (me.milk === 1) $('#milk').style.clipPath = 'none';
    var wait = now - me.hungrySince, ask = hungry() && !taken && !day.drag && day.at < .3; balloon.hidden = !(ask && wait > ASK); bottle.classList.toggle('glow', ask && wait > SHINE);
    // the face
    var f = mood(), F = pose.face, q = 15; me.face = f;
    F.open = to(F.open, f === 'open' ? 1 : 0, dt, q); F.laugh = to(F.laugh, f === 'laugh' ? 1 : 0, dt, q); F.yawn = to(F.yawn, f === 'yawn' ? 1 : 0, dt, 9); F.smile = to(F.smile, f === 'smile' || f === 'sleep' ? 1 : 0, dt, 10);
    var lid = 0; if (f === 'sleep') lid = 1; else if (!frozen) { var b = now - me.blinkAt; if (b > .3) { me.blinks++; me.blinkAt = now + 1.8 + Math.random() * 3.2; } else if (b > 0) lid = b < .07 ? b / .07 : b < .13 ? 1 : 1 - (b - .13) / .17; }
    F.blink = f === 'sleep' ? to(F.blink, 1, dt, 5) : lid > 0 ? lid : to(F.blink, 0, dt, 12);
    // where it looks
    var e = rest([376, 400]), see = taken ? { x: taken.at.x, y: taken.at.y + size.h * .08 } : finger ? finger : null, g;
    if (see) { var dx = see.x - e.x, dy = see.y - e.y, reach = size.w * .42; g = [Math.max(-1, Math.min(1, dx / reach)), Math.max(-1, Math.min(1, dy / reach))]; }
    else { if (now > idle.next && !calm) { idle.next = now + 1.4 + Math.random() * 2.6; idle.look = Math.random() < .45 ? [0, 0] : [Math.random() * 1.5 - .75, Math.random() - .5]; } g = idle.look; }
    // the head: a little towards what it sees; away from the bottle when full; from side to side when hungry
    var turn = g[0] * .3, nod = g[1] * .25, tilt = 0, near = taken && gap(teat(), rest(MAP.mouth)) < NEAR;
    if (near && !me.asleep && !hungry()) { turn = teat().x < rest(MAP.mouth).x - 4 ? 1 : -1; nod = -.2; tilt = turn * .05; g = [turn * .95, -.25]; }
    else if (f === 'laugh') { tilt = Math.sin(now * 13) * .022; nod = -.25 + Math.sin(now * 13) * .2; } else if (f === 'yawn') nod = -.45;
    else if (hungry() && !see && !calm && wait > ROOT) { turn = Math.sin((wait - ROOT) * 1.85) * .55; } else if (f === 'sleep') { turn = .12; tilt = .03; }
    if (frozen) g = [0, 0]; pose.gaze[0] = to(pose.gaze[0], g[0], dt, 13); pose.gaze[1] = to(pose.gaze[1], g[1], dt, 13);
    if (me.feeding) { turn = 0; nod = Math.sin(now * 11) * .16; } if (frozen) turn = nod = tilt = 0;
    pose.turn = to(pose.turn, turn, dt, 7); pose.nod = to(pose.nod, nod, dt, f === 'laugh' || me.feeding ? 22 : 7); pose.tilt = to(pose.tilt, tilt, dt, f === 'laugh' ? 22 : 6);
    // the body
    me.breathing += dt * (f === 'sleep' ? 1.7 : f === 'laugh' ? 9 : 2.7); pose.breath = frozen ? 0 : Math.sin(me.breathing) * (f === 'sleep' ? 1.25 : calm ? .8 : 1);
    if (!calm && !me.asleep && idle.kick <= 0 && Math.random() < dt * .32) { idle.kick = 1; idle.foot = Math.random() < .5 ? 0 : 1; idle.hand = Math.random() < .5 ? 0 : 1; idle.amount = .35 + Math.random() * .4; }
    idle.kick = Math.max(0, idle.kick - dt * 1.5); var k = frozen ? 0 : Math.sin((1 - idle.kick) * Math.PI) * idle.amount, wave = f === 'laugh' && !frozen ? 1 : 0;
    var reach2 = taken && hungry() && !me.feeding && f === 'open' ? 1 : 0;   // the arms go up and out to what it wants
    for (var i = 0; i < 2; i++) {
      var side = i ? 1 : -1, foot = (idle.foot === i ? k : 0) + wave * (.4 + .5 * Math.sin(now * 12 + i * 2.6)), hand = (idle.hand === i ? k * .7 : 0) + wave * (.4 + .4 * Math.sin(now * 14 + i * 2)) + reach2 * .9;
      if (calm) { foot *= .3; hand *= .3; } pose.feet[i][0] = to(pose.feet[i][0], side * 12 * foot, dt, 16); pose.feet[i][1] = to(pose.feet[i][1], (i ? 14 : 20) * foot, dt, 16);
      pose.hands[i][0] = to(pose.hands[i][0], side * 15 * hand, dt, 14); pose.hands[i][1] = to(pose.hands[i][1], -16 * hand, dt, 14);
    }
  }
  function frame(t) {
    var ms = last ? t - last : 16; last = t; measure(ms); var dt = Math.min(.05, ms / 1000); now += Math.min(.25, ms / 1000); step(dt); art.draw(pose, view); requestAnimationFrame(frame);
  }

  // --- for the tests ---
  window.__baby = {
    state: function () { return { ready: !!art && now > .2, face: me.face, gaze: pose.gaze.slice(), turn: pose.turn, milk: me.milk, full: now < me.fullTill, feeding: me.feeding, asleep: me.asleep, sun: day.at, balloon: !balloon.hidden, glow: bottle.classList.contains('glow'), blinks: me.blinks, fps: pace.fps }; },
    at: function (n) { if (n === 'teat') { if (taken) return { x: taken.at.x, y: taken.at.y }; var b = bottle.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + 8 }; } return place(MAP[n][0], MAP[n][1]); },
    pointer: function () { return taken ? { x: taken.x, y: taken.y } : null; }, box: function () { return { left: size.x, top: size.y, right: size.x + size.w, bottom: size.y + size.h }; }, still: function () { frozen = true; },
    pixels: function (x, y, w, h) { if (frozen) for (var i = 0; i < 60; i++) step(.05); art.draw(pose, view); var c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); var g = c.getContext('2d'); g.drawImage(canvas, (x - size.x + view.pad) * dpr, (y - size.y + view.pad) * dpr, w * dpr, h * dpr, 0, 0, c.width, c.height); return Array.from(g.getImageData(0, 0, c.width, c.height).data).filter(function (v, i) { return i % 4 !== 3; }); }
  };
})();
