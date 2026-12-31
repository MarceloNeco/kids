/* Nana Neném: the page (docs/specs/bebe-fatia-1.md to bebe-fatia-5.md): screens, the drawer, the finger, what is on the stage. The
   rules of the day are in day.js, keeping in keep.js; what he does by himself in alive.js. LOOK says how each care is shown.
   Version: APP_VERSION here = VERSAO in sw.js = the first entry of versoes.json. */
(function () {
  'use strict';
  var APP_VERSION = '0.4.1', APP_DATA = '31/Dez/2026', TESTE = /[?&]teste\b/.test(location.search);
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !TESTE) navigator.serviceWorker.register('sw.js').catch(function () { /* no offline mode */ });
  // the switch of the game in RootifyONE: off, nothing of it opens
  if (window.SolverRecursos && !window.SolverRecursos.ligado('nana-nenem', true)) { document.querySelector('#stage').hidden = true; document.querySelector('#wait').hidden = true; var off = document.querySelector('#desligado'); off.hidden = false; off.querySelector('h2').textContent = (window.BolinhoIdioma ? window.BolinhoIdioma.t : function (a) { return a; }).apply(null, off.querySelector('h2').dataset.t.split('|')); return; }
  var $ = function (s) { return document.querySelector(s); }, T = window.BolinhoIdioma ? window.BolinhoIdioma.t : function (pt) { return pt; }, say = function (s) { return T.apply(null, s.split('|')); };
  var L = window.BabyLists, D = window.BabyDay, A = window.BabyArt, S = window.BabyScene, MAP = A.MAP, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // each step: `to` = the place it leads to (back again if let go before the end; `stays` = stops where it was let go);
  // `thing` = what is in the drawer (none = a hand); `other` = another thing for the same step, and its place; `goal` = where it goes
  var LOOK = {
    feed: { icon: 'bottle', name: 'Mamar|Milk|Leche', steps: [{ to: 'lap', thing: 'bottle', goal: 'baby', name: 'Colo da mamãe|To mommy|Con mamá' }, { to: 'nurse', thing: 'cloth', goal: 'mouth', name: 'Paninho|Cloth|Pañito', other: { thing: 'bottle', to: 'suckle', name: 'Mamadeira|Bottle|Biberón' } }, { goal: 'head', name: 'Carinho|Stroke|Caricia' }] },
    lap: { icon: 'burp', rest: 'lap', name: 'Arrotar|Burp|Eructar', steps: [{ to: 'shoulder', thing: 'burp', goal: 'baby', name: 'No ombro|On the shoulder|Al hombro' }, { goal: 'back', name: 'Tapinhas nas costas|Pat his back|Palmaditas' }] },
    diaper: { icon: 'diaper', place: 'changer', name: 'Trocar a fralda|Change the diaper|Cambiar el pañal', steps: [{ thing: 'used', lying: true, goal: 'basket', name: 'Tirar a fralda|Take the diaper off|Quitar el pañal' }, { thing: 'wipe', goal: 'cover', name: 'Lencinho|Wipe|Toallita' }, { thing: 'diaper', goal: 'cover', name: 'Fralda limpa|Clean diaper|Pañal limpio' }, { goal: 'cover', name: 'Segurar|Hold|Sujetar' }] },
    rock: { icon: 'sleep', rest: 'arms', name: 'Ninar|Rock to sleep|Acunar', steps: [{ goal: 'arms', name: 'Balançar|Rock|Mecer' }, { to: 'crib', thing: 'crib', goal: 'baby', name: 'Berço|Crib|Cuna' }] }
  };
  // places: the picture behind, who is there, and points of the painting of mother (900 x 1277) or of him (770 x 1400)
  var PLACE = { mat: { back: 'mat', who: 'baby' }, changer: { back: 'changer', who: 'baby' }, lap: { back: 'room', who: 'mother', face: 'low' }, nurse: { back: 'room', who: 'mother', face: 'low' }, suckle: { back: 'room', who: 'mother', face: 'low' }, arms: { back: 'room', who: 'mother', face: 'low' }, shoulder: { back: 'room', who: 'mother', face: 'high' }, crib: { back: 'crib', who: 'bare' } };
  // One line for each age (spec bebe-fatia-5.md): its paintings and where things are in them. `load` = the pictures of the age, asked for only
  // when a baby of that age is there; `pics` = which picture is each painting of the stage. In the paintings of mother (900 x 1277): `face` low
  // and high = his face in her lap and on her shoulder; `point` = where the finger works; `eyes`, `up` = where the small pieces of his eyes go;
  // `burp` = where the little cloud leaves from; `dozes` = his eyes close while he drinks from the bottle (a piece laid over that painting);
  // `suck`, `pat`, `hic` = what moves when he sucks, is patted, burps; `chest` (hers), `high`, `low` (his, on her shoulder and in her lap) = what
  // breathes; `nest` = what comes closer when she holds him closer; `held` = his middle in her lap; `tilt` = how his head leans in each painting,
  // in degrees; `part` = his part of a painting of her, which goes towards where he is in the other one (its middle, how wide, how much of the
  // way). `crop` = the round pictures of the drawer. `floor` = the picture behind him when he is by himself; `lies` = who he is on the changer:
  // his living drawing (`baby`) or a whole painting of him lying (`flat`); `middle` = the middle of his living drawing; `shade` = the shadow
  // under him lying, `seat` = the one under him sitting (`at`: the row of the floor under him, `wide`: how wide the rug must be, at least).
  // `bare`, `flat` = the whole paintings of him asleep and lying awake: size, what breathes, his middle; `fill` = how much of the mattress he
  // takes. On the changer, in points of his drawing or of the painting of him lying: `cover` = his hips, `cloth` = the cloth over them (left,
  // top, width), `used` = where the diaper taken off lies (upright, lying down). `round` = the square of each painting in his round picture.
  // The numbers of `seven` come from make.py (repository frentes, passagens/materiais/cuidar-do-bebe/fatia-5).
  var AGES = {
    newborn: {
      load: ['baby', 'faces', 'iris', 'tint', 'bare', 'bare-skin', 'lap', 'lap-skin', 'nurse', 'nurse-skin', 'suckle', 'suckle-skin', 'shoulder', 'shoulder-skin', 'arms', 'arms-skin', 'patches', 'patches-skin'],
      pics: { lap: 'lap', nurse: 'nurse', suckle: 'suckle', shoulder: 'shoulder', arms: 'arms', patches: 'patches', bare: 'bare' },
      face: { low: [94, 559, 247, 247], high: [165, 410, 212, 200], baby: [190, 290, 390, 330], bare: [190, 290, 390, 330] },
      point: { mouth: [266, 742], head: [209, 668], arms: [330, 830], back: [267, 808] }, eyes: [116.3, 587.2, 209, 186], up: [197.7, 436, 209, 186], burp: [328, 565], dozes: true,
      suck: [266, 742, 70], pat: [300, 830, 130], hic: [300, 640, 200], chest: [560, 820, 260], high: [270, 800, 140], low: [360, 880, 130], nest: [266, 742, 230], held: [260, 740],
      tilt: { lap: -28, nurse: -28, suckle: -28, arms: -24, shoulder: 10 }, part: { low: [217, 682, 190, 1], high: [240, 600, 150, .55] }, crop: { burp: ['shoulder', 110, 330, 440, 440], sleep: ['arms', 0, 470, 430, 430] },
      floor: 'mat', lies: 'baby', middle: [385, 540], shade: [-8, 56, 816, 1372], seat: null, bare: { size: [770, 1400], chest: [385, 880, 260], head: [385, 400, 260], at: [385, 500], fill: .72 },
      cover: [385, 985], cloth: [-45, 690, 860], used: [[610, 1290], [800, 960]], round: { baby: [75, 10, 620], bare: [75, 10, 620] }
    },
    seven: {
      load: ['baby7', 'faces7', 'faces7-skin', 'iris', 'tint7', 'bare7', 'bare7-skin', 'lying7', 'lying7-skin', 'lap7', 'lap7-skin', 'nurse7', 'nurse7-skin', 'suckle7', 'suckle7-skin', 'shoulder7', 'shoulder7-skin', 'arms7', 'arms7-skin', 'patches7', 'patches7-skin'],
      pics: { lap: 'lap7', nurse: 'nurse7', suckle: 'suckle7', shoulder: 'shoulder7', arms: 'arms7', patches: 'patches7', bare: 'bare7', lying: 'lying7' },
      face: { low: [90.9, 569.7, 266, 266], high: [168.5, 431.2, 232.8, 221.7], baby: [197.2, 288.2, 407.1, 348.9], bare: [165, 154.3, 444.9, 387.5], flat: [296, 167.4, 430.8, 375.2] },
      point: { mouth: [283.7, 770.3], head: [179.6, 636.2], arms: [401.2, 846.8], back: [218.3, 758.1] }, eyes: [140.8, 625.1, 205, 172], up: [229.4, 481, 205, 172], burp: [343.6, 601.8], dozes: false,
      suck: [283.7, 770.3, 70], pat: [251, 780, 130], hic: [316, 677, 200], chest: [534.2, 785.8, 260], high: [246.1, 758.1, 140], low: [412.3, 846.8, 130], nest: [283.7, 770.3, 230], held: [283.7, 770.3],
      tilt: { lap: -35, nurse: -35, suckle: -30, arms: -35, shoulder: -14 }, part: { low: [215.6, 697.2, 190, 1], high: [273.8, 536.5, 150, .55] }, crop: { burp: ['shoulder', 124, 362, 440, 440], sleep: ['arms', 9, 488, 430, 430] },
      floor: 'room', lies: 'flat', middle: [400, 640], shade: null, seat: { at: 1150, wide: 850, shade: [60, 1040, 680, 300] }, bare: { size: [802, 1400], chest: [387.5, 836, 260], head: [387.5, 297.8, 260], at: [387.5, 560], fill: .84 },
      flat: { size: [1018, 1400], chest: [511.4, 834.4, 260], head: [511.4, 306.4, 260], at: [511.4, 700] },
      cover: [511.4, 1098.5], cloth: [201, 880, 620], used: [[885, 1300], [960, 1000]], round: { baby: [90, 60, 620], bare: [77, 38, 620] }
    }
  };
  // the age on the stage: always this same object (`worn` says which); it changes in `wear`
  var G = Object.assign({}, AGES.newborn), worn = 'newborn';
  var CROP = { crib: ['crib', 100, 300, 900, 900] }, BACKS = ['mat', 'changer', 'room', 'crib'];
  var FAST = 420, STILL = .35, TIP_TIME = calm ? .45 : 1.25, TURN = .75, FOLD_FAST = 1.6, CUT = [1440, 290, 690];   // seconds; FAST in screen points a second; TURN = the part of a fold in which the tip turns; FOLD_FAST = how much of a fold the finger can make in a second (a faster finger gets there first and the tip lands by itself); CUT = where the blanket folds, on the sheet of the bundle (850 x 1480): under his feet, how far from his middle beside him, and his shoulders (above them the sides stay open, or a tip would pass over his face)
  var im = {}, art = null, scene = null, alive = window.BabyAlive.create(calm), keep = null, dressed = '', masks = {}, tones = {};
  var b = null, screen = 'wait', run = null, tips = null, W = 0, H = 0, wide = false, size = null, view = null, dpr = 1, now = 0, last = 0;
  var grab = null, finger = null, stuck = null, moves = [], movedAt = -9, startled = 0, settled = 'mat', fade = null, waited = 0, mistakes = 0, refused = 0, ending = 0, burp = 0, eyes = 0, swing = 0, beat = 0, joy = 9, held = null, byKeys = false;
  var sun = { at: 0, drag: null }, stage = $('#stage'), tray = $('#tray');
  var SVG = { tick: '<svg viewBox="0 0 40 40"><path d="M7 21l9 9 17-19"/></svg>', basket: '<svg class="basket" viewBox="0 0 100 82"><path d="M10 30h80l-9 46H19z"/><ellipse cx="50" cy="30" rx="42" ry="11" fill="#b98754"/><path d="M15 48h70M18 62h64M34 40l4 35M66 40l-4 35M50 41v35" fill="none"/></svg>' };
  function hand(extra) { return '<svg class="line" viewBox="0 0 64 64"><g transform="translate(8 6) scale(.95)"><path d="M18 30V9a4.500 4.500 0 0 1 9 0v16l12 3c4 1 5 4 4.500 7l-2 12c-.6 4-3 6-7 6H24c-3 0-5-1-7-4L7 35c-2-4 3-7 6-4z"/></g>' + extra + '</svg>'; }
  var HANDS = { rub: hand('<path d="M44 12c8 1 8 8 0 9M52 8c12 3 12 15 0 18" fill="none"/>'), pat: hand('<path d="M46 8l5-5M50 16h8M4 14l6 3" fill="none"/>'), hold: hand('<circle cx="30" cy="14" r="11" fill="none"/>'), swing: hand('<path d="M4 58c16 6 40 6 56 0M4 58l7-3M4 58l4 5M60 58l-7-3M60 58l-4 5" fill="none"/>'), fold: hand('<path d="M44 30l12-12M56 28V18H46" fill="none"/>') };
  var smooth = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, to = function (v, goal, dt, speed) { return v + (goal - v) * (1 - Math.exp(-dt * speed)); }, gap = function (p, q) { return Math.hypot(p.x - q.x, p.y - q.y); };
  function names(root) { root.querySelectorAll('[data-name]').forEach(function (e) { e.setAttribute('aria-label', say(e.dataset.name)); }); }
  names(document);

  // --- pictures: WebP, or the PNG copy where WebP does not open ---
  function picture(name) { return new Promise(function (ok, bad) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { if (/webp$/.test(i.src)) i.src = name + '.png'; else bad(new Error(name)); }; i.src = name + '.webp'; }); }
  var PICTURES = ['mat', 'wrap', 'blanket', 'cloth', 'used', 'wipe', 'diaper', 'bottle', 'crib', 'changer', 'changer-skin', 'room'], got = {};
  // the pictures of an age, asked for once, the first time a baby of that age is there (spec bebe-fatia-5.md, RN-93)
  function need(age) {
    var a = AGES[age]; if (!a) return Promise.reject(new Error(age)); if (got[age]) return got[age];
    return got[age] = Promise.all(a.load.map(function (n) { return im[n] || picture(n).then(function (i) { im[n] = i; }); })).catch(function (e) { got[age] = null; throw e; });
  }
  Promise.all([window.BabyKeep.open(), Promise.all(PICTURES.map(picture)), need(L.ages[0].id)]).then(function (r) {
    keep = r[0]; PICTURES.forEach(function (n, i) { im[n] = r[1][i]; }); ['mat', 'room', 'crib'].forEach(function (n) { $('#' + n).src = im[n].src; });
    art = A.create($('#baby'), im); scene = S.create($('#scene')); paint($('#cover'), im.cloth); sheet($('#changer'), im.changer);
    if (window.BolinhoNav) window.BolinhoNav.iniciar({ jogo: 'nana-nenem', noInicio: function () { return screen === 'start' || screen === 'wait'; }, irParaInicio: goStart, cuidarDoVoltar: true });
    return goStart();
  }).then(function () { $('#wait').hidden = true; requestAnimationFrame(frame); }).catch(function () { setTimeout(function () { location.reload(); }, 5000); });
  function sheet(c, i) { c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); }
  function paint(c, i) { sheet(c, i); c.style.width = i.width + 'px'; c.style.height = i.height + 'px'; }

  // --- his colors ---
  function blanketOf(x) { return (L.blankets[x.blanket] || L.blankets[0]).dye; }
  function toneOf(x) { return A.SKINS[x.skin] || A.SKINS[0]; }
  function dress() { art.look.skin = A.SKINS[b.skin] ? b.skin : 0; paint($('#blanket'), S.dye(im.blanket, null, blanketOf(b))); paint($('#wrap'), S.dye(im.wrap, null, blanketOf(b))); paint($('#wrap2'), $('#wrap'));
    cutAt = ''; if (size) cut();
  }
  // the three tips, cut from the open blanket: from below, from the left, from the right; and what is left of each side above his shoulders, which only fades away
  var cutAt = '';
  function cut() {
    var a = size.rows[0], z = size.rows[1]; if (cutAt === a + ':' + z || !$('#blanket').width) return; cutAt = a + ':' + z;
    [[0, z, 820, 789 - z], [0, a, 410, z - a], [410, a, 410, z - a], [0, 0, 410, a], [410, 0, 410, a]].forEach(function (q, k) { var c = $('#flap' + k); c.width = q[2]; c.height = q[3]; c.style.width = q[2] + 'px'; c.style.height = q[3] + 'px'; c.getContext('2d').drawImage($('#blanket'), q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); });
  }
  // the paintings with skin change only when they are needed: it takes a moment
  function dyeAll() {
    if (!b || dressed === worn + ':' + b.skin) return; dressed = worn + ':' + b.skin; var tone = toneOf(b);
    Object.keys(G.pics).forEach(function (n) { var src = G.pics[n]; tones[n] = S.dye(im[src], im[src + '-skin'], tone); scene.set(n, tones[n]); }); sheet($('#changer'), S.dye(im.changer, im['changer-skin'], tone));
  }
  // his age on the stage: the tables, who is where, and the paintings of his living drawing (they must have come: `need`)
  function wear(age) {
    if (!AGES[age] || worn === age) return; worn = age; Object.keys(G).forEach(function (k) { delete G[k]; }); Object.assign(G, AGES[age]);
    PLACE.mat.back = G.floor; PLACE.changer.who = G.lies; art.age(age); dressed = ''; solid($('#cover'), 1); $('#cover').hidden = true;
  }
  // a small picture of a thing, or a round one of a scene
  function icon(name, side) {
    var c = S.sheet(side * 2, side * 2), x = c.getContext('2d'), r = G.crop[name] || CROP[name], i, src; c.style.width = c.style.height = side + 'px';
    if (!r) { i = im[name]; var k = side * 2 / Math.max(i.width, i.height); x.drawImage(i, side - i.width * k / 2, side - i.height * k / 2, i.width * k, i.height * k); return c; }
    x.beginPath(); x.arc(side, side, side, 0, 7); x.clip(); x.fillStyle = name === 'burp' ? '#ffe2c6' : '#c9cdec'; x.fillRect(0, 0, side * 2, side * 2); src = G.pics[r[0]] || r[0]; i = im[src]; if (im[src + '-skin'] && b) i = S.dye(i, im[src + '-skin'], toneOf(b)); x.drawImage(i, r[1], r[2], r[3], r[4], 0, 0, side * 2, side * 2); return c;
  }
  function portrait(x, side) {
    // each one as he is: the paintings of his own age (they must have come)
    var c = S.sheet(side * 2, side * 2), g = c.getContext('2d'), a = AGES[x.age] || AGES.newborn, M = A.MAPS[x.age] || A.MAPS.newborn, n = x.asleep ? a.pics.bare : M.pics[0], r = a.round[x.asleep ? 'bare' : 'baby'], d = blanketOf(x); c.style.width = c.style.height = side + 'px';
    var mask = x.asleep ? im[n + '-skin'] : masks[n] || (masks[n] = S.skinOf(im[M.pics[3]]));
    g.beginPath(); g.arc(side, side, side, 0, 7); g.clip(); g.fillStyle = 'rgb(' + d.map(function (v) { return Math.round(v * 236); }).join() + ')'; g.fillRect(0, 0, side * 2, side * 2);
    g.drawImage(S.dye(im[n], mask, toneOf(x)), r[0], r[1], r[2], r[2], 0, side * .08, side * 2, side * 2); return c;
  }

  // --- where things are ---
  function room() { return screen === 'colors' || screen === 'arrive' ? [136, 238] : screen === 'name' ? [228, 328] : [128, 202]; }   // height of the drawer, or its width on a phone lying down
  function layout() {
    W = window.innerWidth; H = window.innerHeight; wide = W > H; var r = room(), left = wide ? 70 : 10, right = wide ? W - r[1] : W - 10, top = wide ? 10 : 76, bottom = wide ? H - 10 : H - r[0];
    var s = Math.min((right - left) / 770, (bottom - top) / 1400), fit = screen === 'arrive' ? Math.min(.8, Math.max(.7, (H - 8 - (top + bottom) / 2) / (1180 * s))) : screen === 'colors' ? .8 : 1; size = { cx: (left + right) / 2, cy: (top + bottom) / 2, base: s, fit: fit, now: fit, h: bottom - top };        // on arrival the open blanket goes well below his feet, or its tip could not reach his tummy; lying down there is less room: he is a little smaller and the tip stretches on its way (`reach`)
    dpr = Math.min(art && dpr !== 1 ? dpr : 2, window.devicePixelRatio || 1); sharp(); spread();
    var m = wide ? H * 1.2 / 1277 : Math.min((H - 62) / 1277, W * 1.12 / 900), x = size.cx - 450 * m; if (x < 0) x *= .4; view = { s: m, x: x, y: Math.max(wide ? 8 : 62, H - 1277 * m) };
    behind('mat', 543, 941, 1400 * s * fit * 1.13 / 1028); behind('changer', 541, 888, 1400 * s * .8 * 1.12 / 1093); if (G.seat) behind('room', 540, 1470, G.seat.wide * s / 720, size.cy + (G.seat.at - 700) * s); else behind('room', 540, 1100, 0);        // sitting, the rug of the room is under him
    var c = behind('crib', 539, 933, 0), h = Math.min(size.h, 973 * c * G.bare.fill); size.crib = { s: h / 1400, x: size.cx - G.bare.size[0] / 2 * h / 1400, y: size.cy - h / 2 };
    // lying on the changer: upright he is as big as the one who is changed in his living drawing; on a lying screen the whole painting fits the height (his hips and the cloth stay in sight)
    var fs = Math.min(s * (wide ? 1 : .8), size.h / 1400); size.flat = G.flat ? { s: fs, x: size.cx - G.flat.size[0] / 2 * fs, y: size.cy - 700 * fs } : null;
    place($('#balloon'), balloonAt()); setSun(); if (!$('#who').hidden) whole($('#who'), 20, 12);
  }
  // a picture behind covers the screen with its middle where he lies (or its point at the row `at` of the screen)
  function behind(n, ax, ay, m, at) { var x = size.cx, y = at === undefined ? size.cy : at; m = Math.max(m, x / ax, (W - x) / (1080 - ax), y / ay, (H - y) / (1920 - ay)); var e = $('#' + n).style; e.width = '1080px'; e.height = '1920px'; home[n] = 'translate(' + (x - ax * m) + 'px,' + (y - ay * m) + 'px) scale(' + m + ')'; span[n] = [x - ax * m, x - ax * m + 1080 * m]; put(n, ''); return m; }
  // where a piece lies (`home`; `span`: its left and right edges on the screen), and what a change of scene adds to it for a while
  // (`extra`: written before it, so it acts on the screen)
  var home = {}, added = {}, span = {};
  function put(n, extra) { var t = extra ? extra + ' ' + home[n] : home[n]; if (added[n] === t) return; added[n] = t; $('#' + n).style.transform = t; }
  function sharp() {
    var pad = 34 * size.base, c = art.canvas; size.pad = pad; c.width = Math.round((770 * size.base + pad * 2) * dpr); c.height = Math.round((1400 * size.base + pad * 2) * dpr); c.style.width = 770 * size.base + pad * 2 + 'px'; c.style.height = 1400 * size.base + pad * 2 + 'px';
    var q = Math.min(dpr, 1.6), d = scene.canvas; d.width = Math.round(W * q); d.height = Math.round(H * q); d.style.width = W + 'px'; d.style.height = H + 'px'; size.q = q;
  }
  function spread() {      // everything that follows him when he gets bigger or smaller
    var s = size.s = size.base * size.now, x = size.x = size.cx - 385 * s, y = size.y = size.cy - 700 * (size.now > 1 ? size.base : s), k = size.now;        // closer than the screen: his feet go out below, never his head
    if (art) { home.baby = 'translate(' + (x - (size.pad || 0) * k) + 'px,' + (y - (size.pad || 0) * k) + 'px) scale(' + k + ')'; put('baby', ''); }
    [['#shade', G.shade], ['#seat', G.seat && G.seat.shade]].forEach(function (q) { var r = q[1], sh = $(q[0]).style; if (!r) return; sh.width = r[2] * s + 'px'; sh.height = r[3] * s + 'px'; sh.transform = 'translate(' + (x + r[0] * s) + 'px,' + (y + r[1] * s) + 'px)'; });
    var open = screen === 'arrive', d = size.sheet = Math.min(1820 * s, open && !wide ? W + 30 : 9999), low = Math.min(1920, 740 + (H - 8 - size.cy) / s), t = size.tall = open ? (low + 80) * s : d * .96, up = size.up = open ? size.cy - 820 * s : size.cy - t / 2 + 20 * s;
    size.rows = [Math.round((CUT[2] + 80) / (low + 80) * 789), Math.round((CUT[0] + 80) / (low + 80) * 789)]; size.reach = Math.max(1, 480 / (low - CUT[0])); if (open) cut(); home.blanket = 'translate(' + (size.cx - d / 2) + 'px,' + up + 'px) scale(' + d / 820 + ',' + t / 789 + ')'; put('blanket', '');        // rows: of the picture of the blanket, at his shoulders and under his feet
    $('#fold').style.transform = 'translate(' + (x - 40 * s) + 'px,' + (y - 40 * s) + 'px) scale(' + s + ')';
  }
  function body(p) { var q = A.warp(alive.pose, p[0], p[1]); return { x: size.x + q[0] * size.s, y: size.y + q[1] * size.s }; }
  function ofMother(p) { return { x: view.x + p[0] * view.s, y: view.y + p[1] * view.s }; }
  function middle(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function where() { if (run) return run.place; if (!b || screen === 'arrive' || screen === 'colors' || screen === 'name') return 'mat'; if (b.asleep) return 'crib'; var l = LOOK[b.want]; return l && l.rest || 'mat'; }
  // whose frame: of mother, of him asleep, of him lying awake, of his living drawing
  function frameOf(w) { return w === 'mother' ? view : w === 'bare' ? size.crib : w === 'flat' ? size.flat : size; }
  // where he is changed: a point of his living drawing, which moves with him, or of the painting of him lying
  function onPad(p) { var o = size.flat; return G.lies === 'flat' ? { x: o.x + p[0] * o.s, y: o.y + p[1] * o.s } : body(p); }
  function babyAt() { var p = where(), w = PLACE[p].who, o = frameOf(w), q; if (w === 'baby') return body(G.middle); if (w === 'mother') return ofMother(PLACE[p].face === 'high' ? G.point.back : G.held); q = G[w].at; return { x: o.x + q[0] * o.s, y: o.y + q[1] * o.s }; }
  function goalAt() { if (tips) return body([385, 800]); var g = run && step().goal; if (!g || g === 'baby') return babyAt(); if (g === 'basket') return middle(tray); if (g === 'cover') return onPad(G.cover); return ofMother(G.point[g]); }
  function balloonAt() { var p = PLACE[where()].who === 'mother' ? ofMother([wide ? -110 : 0, 430]) : body([MAP.cap[0] + 250, 60]); return { x: Math.min(W - 98, Math.max(8, p.x)), y: Math.max(wide ? 58 : p.x < 72 ? 162 : 66, p.y - 74) }; }        // upright, at the left it stays below the help button and the mark of "not keeping"
  function faceBox() {
    if (screen === 'start' || screen === 'wait') return null; var p = where(), w = PLACE[p].who, f = G.face[w === 'mother' ? PLACE[p].face : w], o = frameOf(w); return { left: o.x + f[0] * o.s, top: o.y + f[1] * o.s, right: o.x + (f[0] + f[2]) * o.s, bottom: o.y + (f[1] + f[3]) * o.s };
  }
  function place(e, p) { e.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; }
  window.addEventListener('resize', function () { if (art) { layout(); if (screen !== 'name') fill(); } });

  // --- keeping him: one write at a time, always the newest ---
  var line = Promise.resolve();
  function store() {
    line = line.then(function () {
      if (!b) return; var sent = b; return keep.save(sent, L.day.cribs).then(function (r) {
        $('#nokeep').hidden = keep.kept; if (!b || b.id !== sent.id) return; if (r.ok) { b = Object.assign({}, b, { rev: r.baby.rev }); return; }
        if (r.baby) { b = r.baby; run = null; show(b.asleep ? 'night' : 'room'); } else { b = null; goStart(); }          // another window went further: go on from there
      });
    }).catch(function () {}); return line;
  }

  // --- screens ---
  function show(name) {
    // in the party he changes only once the screen is dark
    screen = name; run = tips = grab = finger = null; letFall(); ending = waited = mistakes = 0; $('#help').hidden = false; $('#start').hidden = name !== 'start'; if (b && name !== 'party') wear(b.age); $('#sky').hidden = name !== 'room' && name !== 'night'; $('#who').hidden = !(name === 'night' && b.name); if (b) $('#who').textContent = b.name || '';
    if (b) { dress(); if (name !== 'arrive' && name !== 'colors') dyeAll(); } if (name === 'arrive') tips = { n: 0, at: 0, alone: false }; layout(); if (name !== 'room') { settled = where(); fade = null; } fill();
  }
  var starts = 0;
  function goStart() {
    if (keep === null) return Promise.resolve(); run = null; var places = 0, late = [], turn = ++starts; return line.then(function () { return keep.list(); }).then(function (l) { places = l.length; return Promise.all(l.slice(0, 8).map(function (x) { return keep.load(x.id); })); }).then(function (all) {
      // one he cannot open has no card, and keeps his place; nor one whose paintings did not come
      return Promise.all(all.map(function (r) { return r.baby; }).filter(Boolean).slice(0, L.day.cribs).map(function (x) { return need(x.age).then(function () { return x; }, function () { late.push(x.age); return null; }); }));
    }).then(function (all) {
      b = null; $('#nokeep').hidden = keep.kept; show('start'); homeAt = now; if (window.BolinhoNav && window.BolinhoNav.atualizar) window.BolinhoNav.atualizar(); var s = $('#start'); s.textContent = ''; all = all.filter(Boolean);
      all.forEach(function (x) { var e = button('baby-card card', x.name || say('Bebê|Baby|Bebé'), function () { soon(function () { enter(x.id); }); }), n = document.createElement('span'); e.dataset.id = x.id; e.appendChild(portrait(x, 106)); n.textContent = x.name || ''; e.appendChild(n); s.appendChild(e); whole(n, 17, 10); });
      if (places < L.day.cribs) { var n = button(all.length ? 'card' : 'card only', say('Um bebê novo|A new baby|Un bebé nuevo'), function () { soon(bundle); }); n.id = 'new'; var c = portrait({ blanket: 0, skin: 0 }, all.length ? 92 : 168); c.style.opacity = .92; n.appendChild(c); var t = document.createElement('span'); t.textContent = '✨'; t.style.fontSize = all.length ? '24px' : '34px'; n.appendChild(t); s.appendChild(n); }
      // the paintings of somebody's age did not come: they are asked for again, and the nursery is made again when they come
      late.forEach(function (age) { (function again() { setTimeout(function () { if (turn !== starts || screen !== 'start') return; need(age).then(function () { if (turn === starts && screen === 'start') goStart(); }, again); }, 2500); })(); });
      if (late.length || places >= L.day.cribs && all.length < places) { var again = button('', say('Carregar o jogo de novo|Load the game again|Cargar el juego otra vez'), function () { location.reload(); }); again.id = 'renew'; again.textContent = '↻'; s.appendChild(again); }        // one of them was made by a newer game: the way out
      var g = button('', say('Medir a velocidade|Measure the speed|Medir la velocidad'), function () { $('#speed').hidden = !$('#speed').hidden; }); g.id = 'gear'; g.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/></svg>'; s.appendChild(g);
    });
  }
  // a name is always whole: smaller letters, on two lines at most while the letters can still be read
  function whole(e, big, small) { var s = big; e.style.fontSize = s + 'px'; while (s > small && e.scrollHeight > Math.ceil(s * 2.3) + 10) { s--; e.style.fontSize = s + 'px'; } }
  function button(cls, name, does) { var e = document.createElement('button'); e.type = 'button'; e.className = cls; e.setAttribute('aria-label', name); if (does) e.addEventListener('click', does); return e; }
  // the browser takes a moment to go back to the first screen in its history; a tap in that moment waits for it
  var opening = false, homeAt = -9, refocus = false;
  function soon(does) { if (now - homeAt > .5) { does(); return; } if (opening) return; opening = true; setTimeout(function () { opening = false; if (screen === 'start') does(); }, 550); }
  function enter(id) { if (opening) return; opening = true; keep.load(id).then(function (r) { return r.baby ? need(r.baby.age).then(function () { return r; }) : r; }).then(function (r) { opening = false; if (!r.baby) { goStart(); return; } b = r.baby; if (!b.asleep) { sun.at = night() ? 1 : 0; } else sun.at = 1; settled = where(); show(b.asleep ? 'night' : 'room'); store(); }, function () { opening = false; goStart(); }); }
  function bundle() { b = D.born({ id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), who: L.babies[0].id, at: Date.now() }); sun.at = 0; show('arrive'); }
  // --- growing up (spec bebe-fatia-5.md): the candle on the night screen, the choice, and a short party while he changes. PARTY = how
  // long it lasts, WAKE = when the morning comes, both in seconds; `party.at` = seconds since it began ---
  var PARTY = 3.2, WAKE = 2.4, party = null;
  // the paintings of the next age may be late: the candle says it is waiting and asks again by itself
  function candle() {
    var next = D.older(b), e = $('#candle'), who = b.id; if (!next || !e || e.getAttribute('aria-busy') === 'true') return; e.setAttribute('aria-busy', 'true');
    (function ask() { need(next).then(function () { e.removeAttribute('aria-busy'); if (screen === 'night' && b && b.id === who && D.ripe(b)) show('grow'); }, function () { setTimeout(function () { if (screen === 'night' && b && b.id === who && e.isConnected) ask(); }, 2500); }); })();
  }
  // he is kept bigger at once: closing the game in the middle of the party does not undo it
  function bigger() {
    if (!b || !D.ripe(b)) return; b = D.grow(b); store(); party = { at: 0, woke: false }; var p = $('#party'), i, l; p.textContent = '';
    if (!calm) for (i = 0; i < 16; i++) { l = document.createElement('i'); l.style.left = 6 + i * 37 % 89 + '%'; l.style.top = 8 + i * 53 % 78 + '%'; l.style.animationDelay = -(i * .37 % 1.1) + 's'; p.appendChild(l); }
    p.style.opacity = 0; p.hidden = false; show('party');
  }
  function feast(dt) {
    if (!party) return; var p = $('#party'), t = party.at += dt, dark = t < .5 ? .92 * smooth(t / .5) : t < 1 ? .92 : t < 1.5 ? .92 - .34 * smooth((t - 1) / .5) : t < WAKE ? .58 : .58 * (1 - smooth((t - WAKE) / (PARTY - WAKE)));
    if (screen === 'party' && b) { if (t >= .6 && worn !== b.age) { wear(b.age); dress(); dyeAll(); layout(); } if (t >= WAKE) { party.woke = true; morning(); } }
    else if (!party.woke) t = PARTY;        // he left in the middle, by the way home: it ends there
    if (t >= PARTY) { party = null; p.hidden = true; p.textContent = ''; return; } p.style.opacity = dark.toFixed(3);
  }
  function morning() { b = D.wake(b); store(); alive.yawn(); if (!b.name && b.nights) { show('name'); fade = { from: 'crib', to: 'mat', at: 0 }; settled = 'crib'; } else { fade = { from: 'crib', to: 'mat', at: 0 }; settled = 'crib'; show('room'); } }

  // --- the drawer: what is in it depends only on the screen, the request and the step ---
  function step() { return LOOK[run.care].steps[run.step]; }
  function rule() { return D.line(L.cares, run.care).steps[run.step]; }
  function inDrawer() {
    if (!b || !b.want) return []; var c = D.line(L.cares, b.want); if (c.night || L.cares.some(function (x) { return x.then === c.id; }) && LOOK[c.id].rest === where()) return [c.id];
    var day = L.cares.filter(function (x) { return x.asked && !x.off; }).map(function (x) { return x.id; }), n = b.nights ? 3 : Math.min(3, 1 + Math.ceil(b.today / 2)), list = [b.want];        // first day: one more at each visit to the mat; the burp comes with its feed and is no new visit
    day.forEach(function (id) { if (list.length < n && list.indexOf(id) < 0) list.push(id); });
    return day.filter(function (id) { return list.indexOf(id) >= 0; });
  }
  function thing(id, name, what, big) { var e = button('big', name); e.id = id; e.dataset.thing = id; if (typeof what === 'string' && what[0] === '<') e.innerHTML = what; else e.appendChild(icon(what, big || 66)); e.addEventListener('click', function (ev) { if (ev.detail === 0) { byKeys = true; touched(e); } }); return e; }
  function fill() {
    var had = tray.contains(document.activeElement) || $('#under').contains(document.activeElement); tray.textContent = ''; $('#under').textContent = ''; $('#balloon').textContent = ''; tray.className = screen === 'colors' || screen === 'name' || screen === 'grow' ? screen : ''; tray.hidden = screen === 'start' || screen === 'arrive' || screen === 'wait' || screen === 'party';
    if (G.lies === 'baby') $('#cover').hidden = !(run && LOOK[run.care].place === 'changer');        // lying as a whole painting, the cloth comes and goes with the painting (`pictures`)
    if (screen === 'arrive') { var t = thing('go', say('Dobrar a manta|Fold the blanket|Doblar la manta'), HANDS.fold); t.className = 'tip glow'; $('#under').appendChild(t); place(t, corner(tips.n)); }
    if (screen === 'colors') colors(); if (screen === 'name') ask();
    if (screen === 'night') {
      // the candle: only when the nights of his age are slept; the paintings of the next age begin to come
      var list = [['bye', '👋', 'Tchau|Bye|Adiós', goStart], ['more', '☀️', 'Mais um dia|One more day|Un día más', morning]]; if (D.ripe(b)) { list.splice(1, 0, ['candle', '🎂', 'Velinha: ele pode crescer|Candle: he can grow up|Velita: ya puede crecer', candle]); need(D.older(b)).catch(function () {}); }
      list.forEach(function (x) { var e = button('big', say(x[2]), x[3]); e.id = x[0]; e.textContent = x[1]; tray.appendChild(e); });
    }
    if (screen === 'grow') [['stay', b, 96, 'Ficar assim|Stay like this|Quedarse así', function () { show('night'); }], ['bigger', D.grow(b), 118, 'Crescer|Grow up|Hacerse mayor', bigger]].forEach(function (x) {
      var e = button('', say(x[3]), x[4]); e.id = x[0]; e.appendChild(portrait(Object.assign({}, x[1], { asleep: false }), x[2])); tray.appendChild(e);
    });
    if (screen === 'room' && !run) { inDrawer().forEach(function (id) { var e = thing('care-' + id, say(LOOK[id].name), LOOK[id].icon); e.dataset.thing = 'care'; e.dataset.care = id; tray.appendChild(e); }); if (b.want) $('#balloon').appendChild(icon(LOOK[b.want].icon, 60)); }
    if (screen === 'room' && run) {
      if (run.step === 0 && LOOK[run.care].place) run.fell = 0;
      var s = step(), pad = frameOf(G.lies).s, g = thing('go', say(s.name), s.thing || HANDS[rule().gesture], s.lying ? Math.round(300 * pad) : 0); g.dataset.thing = 'go';
      if (s.lying) { g.className = 'lying'; g.style.width = g.style.height = Math.round(300 * pad) + 'px'; $('#under').appendChild(g); tray.insertAdjacentHTML('beforeend', SVG.basket); } else tray.appendChild(g);
      if (s.other) { var o = thing('other', say(s.other.name), s.other.thing); tray.appendChild(o); }
    }
    if (run && size) settle(0);
    if (byKeys && (had || refocus)) { var f = tray.querySelector('button') || $('#under button'); if (f) { f.focus(); refocus = false; } }
  }
  function colors() {
    var pick = function (field, i) { return function () { var n = {}; n[field] = i; b = Object.assign({}, b, n); dress(); mark(); store(); }; };
    var mark = function () { tray.querySelectorAll('.blanket').forEach(function (e, i) { e.classList.toggle('chosen', i === b.blanket); }); tray.querySelectorAll('.skin').forEach(function (e, i) { e.classList.toggle('chosen', i === b.skin); }); };
    var dots = function (cls, name, i, rgb) { var e = button(cls, say(name) + ' ' + (i + 1), pick(cls, i)), d = document.createElement('i'); d.style.background = 'rgb(' + rgb.join() + ')'; e.appendChild(d); tray.appendChild(e); };
    L.blankets.forEach(function (x, i) { dots('blanket', 'Cor da manta|Blanket color|Color de la manta', i, x.dye.map(function (v, j) { return Math.round(v * [250, 240, 224][j]); })); });
    var dice = button('', say('Sortear|Surprise me|Al azar'), function () { b = Object.assign({}, b, { blanket: Math.floor(Math.random() * L.blankets.length), skin: Math.floor(Math.random() * D.line(L.babies, b.who).skins) }); dress(); mark(); store(); }); dice.id = 'dice'; dice.textContent = '🎲';
    if (!wide) tray.appendChild(dice); for (var i = 0; i < D.line(L.babies, b.who).skins; i++) dots('skin', 'Tom de pele|Skin tone|Tono de piel', i, A.SKINS[i].map(function (v, j) { return Math.round(v * [245, 199, 162][j]); })); if (wide) tray.appendChild(dice);
    var ok = button('ok', say('Pronto|Done|Listo'), function () { store(); show('room'); }); ok.id = 'ok'; ok.innerHTML = SVG.tick; tray.appendChild(ok); mark();
  }
  function ask() {
    var nicks = say('Pipoca,Estrelinha,Amora,Feijãozinho,Lua,Mel|Peanut,Starry,Berry,Button,Moon,Honey|Garbancito,Estrellita,Mora,Pulguita,Luna,Miel').split(','), field = document.createElement('input'), since = now, done = function () { if (now - since < .7 && !field.value) return; b = D.name(b, field.value); if (b.name) store(); show('room'); };
    field.id = 'name'; field.type = 'text'; field.maxLength = L.day.name; field.autocomplete = 'off'; field.spellcheck = false; field.setAttribute('aria-label', say('O nome do bebê|The name of the baby|El nombre del bebé')); field.placeholder = '…'; field.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); done(); } });
    nicks.forEach(function (n) { var e = button('nick', n, function () { field.value = n; }); e.textContent = n; tray.appendChild(e); }); tray.appendChild(field);
    var luck = button('', say('Sortear um apelido|Any nickname|Un apodo al azar'), function () { field.value = nicks[Math.floor(Math.random() * nicks.length)]; }), later = button('', say('Depois|Later|Después'), function () { if (now - since > .7) show('room'); }), ok = button('ok', say('Este é o nome|This is the name|Este es el nombre'), done);
    luck.id = 'luck'; luck.textContent = '🎲'; later.id = 'later'; later.textContent = '➡️'; ok.id = 'nameok'; ok.innerHTML = SVG.tick; [luck, later, ok].forEach(function (e) { tray.appendChild(e); });
  }

  // --- doing a care ---
  function begin(id) { var l = LOOK[id]; run = Object.assign(D.begin(id), { place: l.place || where(), variant: false }); waited = mistakes = 0; fill(); }
  function change(r) { run = Object.assign({}, run, r); }
  function refuse() { refused = now + 1.3; mistakes++; waited = 0; }
  function alone() { if (!run || ending) return; change(D.tap(run)); }
  // a tap, or Enter, on something of the drawer or of the stage
  function touched(e) {
    if (locked()) return; waited = 0;
    if (tips) { if (!tips.alone) tips.eased = tips.at === 0; tips.alone = true; return; }        // a tap from the start goes softly; one that takes over a tip in the air goes on as it was
    if (e.dataset.thing === 'care') { var id = e.dataset.care; if (!D.accepts(b, id)) { refuse(); return; } begin(id); if (rule().gesture === 'drag') alone(); return; }
    if (!run || late(e)) return; if (step().other) choose(e.id === 'other'); alone();
  }
  // the cloth or the bottle: once the step goes by itself the other one waits; a second finger never gets here; on the way back the other one is taken at once
  function late(e) { return !!run && !!step().other && run.alone && run.variant !== (e.id === 'other'); }
  function choose(other) { if (run.variant === other) return; change({ variant: other, at: 0 }); }
  function leads() { var s = step(); return run.variant ? s.other.to : s.to; }
  function locked() { return !!ending || !!(tips && tips.rest > 0); }        // a change of scene does not lose a tap
  function busy() { return locked() || !!fade; }
  // where a thing, or the hand, counts (spec bebe-soltar-vale.md, RN-96, RN-99, RN-103 to RN-106): on all of him, or around him in her
  // arms, never inside the drawer; the used diaper, on the basket; the rocking, in a wide round about her arms. "All of him" is a
  // round shape inside the box of his drawing: its corners are empty mat or changer, where a forgotten finger must count for nothing
  // the round shape of him, k times as wide and as tall (1 = himself), never inside the drawer
  function round(p, k) {
    var r = tray.getBoundingClientRect(), who = PLACE[where()].who, o = frameOf(who), box = who === 'baby' ? [770, 1400] : who === 'mother' ? null : G[who].size, dx = box && (p.x - o.x - box[0] / 2 * o.s) / (box[0] / 2 * o.s + 8), dy = box && (p.y - o.y - box[1] / 2 * o.s) / (box[1] / 2 * o.s + 8);
    return !(p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom) && (box ? dx * dx + dy * dy < k * k : gap(p, babyAt()) < (240 * view.s + 30) * k);
  }
  function near(p) {
    if (tips) return p && gap(p, goalAt()) < 90; if (!p) return false; var g = goalAt(), who = PLACE[where()].who, goal = run && step().goal;
    // the box of his drawing in the place he is in: sitting or wrapped, lying on the changer, or none in her arms
    var o = frameOf(who), him = round(p, 1);
    if (!goal || goal === 'baby') return him; if (goal === 'basket') return gap(p, g) < Math.max(80, 190 * o.s); if (goal === 'arms') return gap(p, g) < Math.max(80, 520 * view.s);
    return him || gap(p, g) < Math.max(80, 190 * o.s);
  }
  function doing(dt) {
    var g = rule().gesture, p = grab && grab.moved ? grab : finger;
    if (g === 'swing') { if (!p) return false; while (moves.length > 1 && now - moves[0][0] > .3) moves.shift(); var way = 0, i; for (i = 1; i < moves.length; i++) way += Math.abs(moves[i][1] - moves[i - 1][1]); if (moves.length > 2 && way / .3 > FAST) startled = now + 1.2; return near(p) && now - movedAt < STILL; }
    if (!p || !near(p)) return false; if (g === 'drag' || g === 'pull') return !!grab; return g !== 'rub' || now - movedAt < STILL;
  }
  function work(dt) {
    if (ending) { ending -= dt; if (ending <= 0) over(); return; }
    if (fade) return;
    var was = run.step, s = step(), before = run, r = D.tick(run, dt, doing(dt)); if (now < startled && rule().gesture === 'swing') r = before;
    if (r !== before) { waited = 0; if (!before.alone) asked = 0; if (r.step !== was || r.done) { stepDone(s, r); return; } run = r; return; }        // a step moved by his carer's finger ends the help that was asked for; one that goes by itself leaves it waiting
    if (s.to && !run.alone && run.at > 0) { change({ at: Math.max(0, run.at - dt * (kindOf(run.place, leads()) === 'carry' ? .85 : 2)) }); }
    if (!run.step && !grab && !run.alone && run.at === 0 && s.to) { run = null; fill(); }
  }
  function stepDone(s, r) {
    var place = leads() || run.place; settled = place; run = Object.assign({}, r, { place: place, variant: false }); grab = null; letFall(); startled = 0;
    if (!r.done) { fill(); return; } ending = run.care === 'lap' ? 1.5 : .9; joy = 0; b = D.finish(b, run.care, Math.random); store(); alive.smile(2.4);
  }
  function over() { var slept = b.asleep; run = null; ending = 0; if (slept) { show('night'); return; } waited = 0; fill(); place($('#balloon'), balloonAt()); }
  function unfold(dt) {
    if (tips.rest > 0) { tips.rest -= dt; if (tips.rest <= 0) { if (tips.n < 3) fill(); else if (!tips.kept) { tips.kept = true; var mine = b = D.wrap(b); store().then(function () { if (b && b.id === mine.id && screen === 'arrive') show('colors'); }); } } return; }        // the colors only once he is kept: with three kept already (another window) there is no fourth
    if (tips.alone) tips.at += dt / TIP_TIME; else if (grab && grab.moved) { var c = corner(tips.n), g = goalAt(), to = Math.max(0, 1 - gap(grab, g) / gap({ x: c.x + 32, y: c.y + 32 }, g)), step = dt * FOLD_FAST; tips.at += Math.max(-step, Math.min(step, to - tips.at)); if (to >= L.day.done) tips.alone = true; } else if (!grab && tips.at > 0) tips.at = Math.max(0, tips.at - dt * 2.5);        // with the finger it goes and comes; let go, it lies down again
    if (tips.at >= L.day.done) { tips.at = 0; tips.n++; tips.alone = tips.eased = false; tips.rest = .3; grab = null; letFall(); refocus = byKeys && $('#under').contains(document.activeElement); $('#under').textContent = ''; }
  }
  function corner(n) { var d = size.sheet / 2; return { x: Math.min(W - 70, Math.max(6, [size.cx, size.cx - d + 34, size.cx + d - 34][n] - 32)), y: Math.min(H - 70, size.up + (n ? size.tall / 2 : size.tall - 26) - 32) }; }

  // --- the finger: one at a time; the stage follows it even when the drawer changes under it ---
  function follow(e) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
  function pick(e) {
    var t = e.target.closest && e.target.closest('[data-thing]'); if (!t || grab) return; byKeys = false; e.preventDefault(); if (locked() || late(t)) return; finger = null; follow(e); var care = t.dataset.care;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, from: now, e: t, care: care, moved: false }; moves = []; if (run && step().other) choose(t.id === 'other');
  }
  // a finger or a palm forgotten on the screen counts for nothing: small hands hold the tablet like that
  function resting() { return !!finger && now - Math.max(movedAt, finger.from) > 2 && !(run && near(finger)); }
  document.addEventListener('pointerdown', pick);
  stage.addEventListener('pointerdown', function (e) { if (grab || finger && !resting() || e.target.closest('[data-thing]')) return; byKeys = false; waited = 0; finger = { id: e.pointerId, x: e.clientX, y: e.clientY, from: now, far: 0 }; moves = [[now, e.clientX]]; movedAt = -9; alive.still(); follow(e); });
  function lift(name) {        // the thing under the finger
    var w = PLACE[where()].who, c = icon(name, Math.round(w === 'mother' ? 260 * view.s : 330 * frameOf(w).s)); held = $('#held'); held.textContent = ''; held.appendChild(c); held.hidden = false; held.half = c.width / 4;
  }
  function letFall() { held = stuck = null; $('#held').hidden = true; document.querySelectorAll('.out').forEach(function (e) { e.classList.remove('out'); }); }
  stage.addEventListener('pointermove', function (e) {
    var p = grab && grab.id === e.pointerId ? grab : finger && finger.id === e.pointerId ? finger : null; if (!p) return; var d = Math.hypot(e.clientX - p.x, e.clientY - p.y); if (d < 1) return; p.x = e.clientX; p.y = e.clientY; movedAt = now; moves.push([now, p.x]);
    if (p === grab && !grab.moved && Math.hypot(p.x - p.sx, p.y - p.sy) > 10) { grab.moved = true; waited = 0; if (!tips) { var n = grab.care ? LOOK[grab.care].icon : run && (run.variant ? step().other.thing : step().thing); if (n) { lift(n); grab.e.classList.add('out'); } } }
    if (p === finger) { finger.far += d; if (finger.x > size.x && finger.x < size.x + 770 * size.s && finger.y > size.y && finger.y < size.y + 1400 * size.s) alive.rub(finger.x, finger.y, d); else alive.still(); }
    if (p === grab && run && rule().gesture === 'rub') alive.rub(p.x, p.y, d);
  });
  function drop(e) {
    var tap; if (grab && grab.id === e.pointerId) {
      if (e.type !== 'pointercancel') reach(); var g = grab; if (!g) return; grab = null; tap = !g.moved;        // a quick finger lets go before the moment in which the care would begin: it begins here
      // a thing let go on its target: the step goes on by itself, and the thing stays where it was let go (spec bebe-soltar-vale.md,
      // RN-95, RN-100). Not what is done with the hand, nor the rocking: let go, those stop (RN-105)
      if (!tap && e.type !== 'pointercancel' && run && !run.alone && !locked() && held && rule().gesture !== 'swing' && near(g)) { stuck = { x: g.x, y: g.y }; alone(); return; }
      letFall(); if (tap && e.type !== 'pointercancel') touched(g.e); else if (g.no) refuse(); return;
    }
    if (!finger || finger.id !== e.pointerId) return; var f = finger; finger = null; if (f.far >= 12 || e.type === 'pointercancel') return;
    if (run) { if (now - f.from < .4 && near(f) && !locked()) alone(); return; } if (PLACE[where()].who !== 'baby') return;
    var low = f.y > size.y + MAP.low * size.s; alive.kick(low ? (f.x < size.x + MAP.side * size.s ? 0 : 1) : -1, f.x < size.cx ? 0 : 1, 1); if (gap(f, body(MAP.nose)) < 34) alive.blink();
  }
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop); window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
  $('#balloon').addEventListener('click', function () { var e = b && $('#care-' + b.want); if (e) touched(e); });
  // a thing of the drawer that reaches him starts its care, or he turns away
  function reach() { if (!grab || !grab.moved || !grab.care || run || !near(grab)) return; if (D.accepts(b, grab.care)) { var g = grab, n = held; begin(g.care); if (!step().to) { grab = null; letFall(); } else { grab = g; held = n; $('#held').hidden = false; } } else grab.no = true; }

  // --- the sun and the moon ---
  var sky = $('#sky'), ball = $('#sun');
  function night() { return !!b && (b.asleep || b.dusk || !!b.want && !!D.line(L.cares, b.want).night); }
  function free() { return screen === 'room' && !run && !!b; }
  function setSun() { var far = sky.clientWidth - 52; ball.style.transform = 'translateX(' + far * sun.at + 'px)'; ball.classList.toggle('moon', sun.at > .6); ball.setAttribute('aria-valuenow', Math.round(sun.at * 100)); ball.setAttribute('aria-disabled', String(!free())); sky.classList.toggle('off', !free()); $('#night').style.opacity = (sun.at * (b && b.asleep ? .3 : .38)).toFixed(3); }
  function turnDay(dark) { var was = b; b = dark ? D.sunset(b) : D.sunrise(b); if (b === was) return; if (dark) alive.yawn(); waited = 0; store(); fill(); place($('#balloon'), balloonAt()); }
  ball.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!free() || sun.drag) return; try { ball.setPointerCapture(e.pointerId); } catch (err) {} sun.drag = { id: e.pointerId, x: e.clientX, at: sun.at }; });
  ball.addEventListener('pointermove', function (e) { if (sun.drag && e.pointerId === sun.drag.id) { sun.at = Math.min(1, Math.max(0, sun.drag.at + (e.clientX - sun.drag.x) / (sky.clientWidth - 52))); setSun(); } });
  function setDown(e) { if (!sun.drag || e.pointerId !== sun.drag.id) return; sun.drag = null; if (!free()) return; if (!night() && sun.at >= .9) turnDay(true); else if (night() && sun.at <= .1) turnDay(false); }
  ball.addEventListener('pointerup', setDown); ball.addEventListener('pointercancel', setDown);
  ball.addEventListener('keydown', function (e) { var dark = { End: true, ArrowRight: true, ArrowUp: true, Home: false, ArrowLeft: false, ArrowDown: false }[e.key]; if (dark === undefined || !free()) return; e.preventDefault(); if (dark !== night()) turnDay(dark); });

  // --- music (spec bebe-fatia-2.md, RN-46 to RN-50): recorded songs of open licence through the shared ../trilha.js. `g` is when a song
  // plays: by day, or the lullabies, when the sun has turned into the moon. The favourite, kept on the device, is a lullaby.
  var RB = '../rabiscolandia/musicas/', BG = '../baguncolandia/musicas/', MUSIC = [
    { a: 'musicas/brahms-lullaby.mp3', t: 'Lullaby (Brahms)', au: 'Gregor Quendel', lic: 'CC BY 4.0', g: 'night' },
    { a: 'musicas/schumann-distant-lands.mp3', t: 'A Tale of Distant Lands (Schumann)', au: 'Gregor Quendel', lic: 'CC BY 4.0', g: 'night' },
    { a: 'musicas/clair-de-lune.mp3', t: 'Clair de Lune (Debussy)', au: 'Gregor Quendel', lic: 'CC BY 4.0', g: 'night' },
    { a: 'musicas/ave-maria.mp3', t: 'Ave Maria (Bach / Gounod)', au: 'Gregor Quendel', lic: 'CC BY 4.0', g: 'night' },
    { a: 'musicas/merfolk-music-box.mp3', t: 'Merfolk Music Box', au: 'Komiku', lic: 'CC0', g: 'night' },
    { a: 'musicas/tender-lover-poupi.mp3', t: 'Tender Lover Poupi', au: 'Komiku', lic: 'CC0', g: 'night' },
    { a: 'musicas/music-box-cute-tune.mp3', t: 'Music Box: Cute Tune', au: 'Aureolus_Omicron', lic: 'CC0', g: 'night' },
    { a: 'musicas/meadow-thoughts.mp3', t: 'Meadow Thoughts', au: 'Écrivain', lic: 'CC0', g: 'night' },
    { a: RB + 'gymnopedie-1.mp3', t: 'Gymnopédie No. 1 (Erik Satie)', au: 'Kevin MacLeod', lic: 'CC BY 4.0', g: 'day' },
    { a: 'musicas/music-box-happy-polka.mp3', t: 'Music Box: Happy Polka', au: 'Aureolus_Omicron', lic: 'CC0', g: 'day' },
    { a: 'musicas/childrens-game-music-home.mp3', t: "Children's Game Music: Home", au: 'heartade', lic: 'CC0', g: 'day' },
    { a: 'musicas/pure-morning.mp3', t: 'Pure Morning', au: 'haruta', lic: 'CC0', g: 'day' },
    { a: 'musicas/sunflower-valley.mp3', t: 'Sunflower Valley', au: 'isaiah658', lic: 'CC0', g: 'day' },
    { a: 'musicas/cozy-puzzle-in-game-2.mp3', t: 'Cozy Puzzle In-Game 2', au: 'MintoDog', lic: 'CC0', g: 'day' },
    { a: RB + 'carefree.mp3', t: 'Carefree', au: 'Kevin MacLeod', lic: 'CC BY 4.0', g: 'day' },
    { a: BG + 'ukulele-song.mp3', t: 'Ukulele Song', au: 'Rafael Krux', lic: 'CC0', g: 'day' }
  ], mood = 'day', hush = 1, loud = null;
  if (window.Trilha && (!TESTE || /[?&]musica\b/.test(location.search))) window.Trilha.iniciar({ jogo: 'nana-nenem', creditos: 'CREDITOS.md', volume: .4, so: mood, musicas: MUSIC });
  // the songs follow the sky: the one playing fades out, one of the other kind comes in
  function tune(dt) {
    var want = night() ? 'night' : 'day', P = window.Trilha, v; if (!P || !P.so) return;
    if (want !== mood) { hush = Math.max(0, hush - dt / .7); if (hush === 0) { mood = want; P.so(mood); } } else if (hush < 1) hush = Math.min(1, hush + dt / .9);
    v = hush < 1 ? hush : null; if (v !== loud) { loud = v; P.volume(v); }
  }

  // --- one moment ---
  var pace = { n: 0, sum: 0, worst: 0, fps: 0 };
  function measure(ms) {
    if (ms > 400) return; pace.n++; pace.sum += ms; pace.worst = Math.max(pace.worst, ms); if (pace.sum < 1500) return;
    pace.fps = Math.round(pace.n * 1000 / pace.sum); $('#speed').textContent = pace.fps + ' fps\n' + Math.round(pace.worst) + ' ms'; if (pace.fps < 38 && dpr > 1.25 && !alive.frozen && screen !== 'start') { dpr = 1.25; sharp(); spread(); } pace.n = pace.sum = pace.worst = 0;
  }
  // which two places are on the screen, and how much of the second
  function mixing(dt) {
    var here = where(), ease = function (a, z, v) { return kindOf(a, z) === 'carry' ? Math.max(0, Math.min(1, v)) : smooth(v); }; if (!fade && run && !ending && leads() && run.at > 0) return [run.place, leads(), ease(run.place, leads(), run.at)];
    // a change that has begun goes to its end before the next one begins (the step of a care waits for it: `work`); asked back to where
    // he came from, it goes back by the same way, from where he is
    if (!fade && here !== settled) fade = { from: settled, to: here, at: 0 }; if (!fade) return [settled, settled, 1]; if (fade.to !== here && fade.from === here) fade = { from: fade.to, to: here, at: 1 - fade.at };
    fade.at += dt / TIME[kindOf(fade.from, fade.to) || 'fade']; if (fade.at < 1) return [fade.from, fade.to, ease(fade.from, fade.to, fade.at)]; settled = fade.to; fade = null; return [settled, settled, 1];
  }
  var mix = [null, null, 1], alphas = {}, drawn = '';
  // --- changes of scene with movement (spec bebe-fatia-3.md) ---
  // TIME: seconds of a change that goes by itself. MEET: the part of the
  // way to her arms at which he reaches them, at the lower edge of the screen (she comes from below; from there on she lifts him).
  // LIFT: how much bigger he is when he is lifted. NEST: how far she holds him closer, in points of the painting. RISE: how high he is
  // lifted on the way to the changer, in screen heights. His part of a painting of her goes towards where he is in the
  // other one (`part` of AGES: its middle, how wide, and how much of the way it goes). On her shoulder his head is beside her face: a small part, lower, that
  // goes only half the way, or her face would be pulled with him.
  // (the tilt and the part are of each age: `tilt` and `part` of AGES)
  var COMING = 1.5;                    // how far around him the milk that comes is seen: one and a half times himself
  var TIME = { carry: 1.2, pan: .95, morph: .8, nestle: .45, fade: .45 }, MEET = .5, LIFT = .12, NEST = 14, RISE = .04;
  function kindOf(a, b) { if (a === b) return null; if (calm) return 'fade'; var p = PLACE[a], q = PLACE[b]; if (p.who !== q.who) return 'carry'; if (p.who === 'mother') return p.face === q.face ? 'nestle' : 'morph'; return p.back === q.back ? 'fade' : 'pan'; }
  var mid = function (f) { return [f[0] + f[2] / 2, f[1] + f[3] / 2]; }, lerp = function (a, b, k) { return a + (b - a) * k; };
  // his face in a place, at rest: the centre, the width, the tilt in degrees
  // where his face is in a place; in her arms it sways with her painting, about the same point (`sway` of `mother`)
  function faceAt(place) {
    var P = PLACE[place], mom = P.who === 'mother', f = G.face[mom ? P.face : P.who], o = frameOf(P.who), c = mid(f), dx = c[0] - 450, dy = c[1] - 1330, cs = Math.cos(swing), sn = Math.sin(swing);
    if (mom) c = [450 + dx * cs - dy * sn, 1330 + dx * sn + dy * cs]; return { x: o.x + c[0] * o.s, y: o.y + c[1] * o.s, w: f[2] * o.s, a: G.tilt[place] || 0, alpha: 1 };
  }
  // mother with him, t of the way into her arms: she comes from below the screen, stops with him at its lower edge, then lifts him
  function inArms(place, t) {
    var f = faceAt(place), far = H - view.y + 20, meet = H + .4 * f.w - f.y; f.drop = t <= MEET ? far - (far - meet) * smooth(t / MEET) : meet * (1 - smooth((t - MEET) / (.95 - MEET))); f.meet = f.y + meet; f.y += f.drop; return f;
  }
  // him on that way, between his own place and her arms: lifted and bigger at first, then with her size and her tilt; in her arms he is hers
  function onWay(rest, arms, t) {
    var g = smooth(t / (MEET * .88)), k = smooth((t / MEET - .3) / .7), up = 1 + LIFT * Math.sin(Math.PI * g);
    return { x: lerp(rest.x, arms.x, g), y: t <= MEET ? lerp(rest.y, arms.meet, g) : arms.y, w: lerp(rest.w, arms.w, k) * up, a: arms.a * g, alpha: t <= MEET ? 1 : 1 - smooth((t - MEET) / .1), g: g };        // he goes straight to where she will be, and is there a little before her
  }
  // his drawing of the mat with his face somewhere else: there, so many times wider, tilted
  function carried(rest, f) { return 'translate(' + f.x.toFixed(2) + 'px,' + f.y.toFixed(2) + 'px) rotate(' + f.a.toFixed(2) + 'deg) scale(' + (f.w / rest.w).toFixed(4) + ') translate(' + (-rest.x).toFixed(2) + 'px,' + (-rest.y).toFixed(2) + 'px)'; }
  // a whole painting of him lying: asleep without his cap (`bare`, in the crib) or awake on the changer (`flat`); where it lies, or with his
  // face somewhere else. Awake he breathes faster and his legs stir a little
  var flatNow = 0;
  function lain(who, alpha, f) {
    var c = frameOf(who), B = G[who], F = G.face[who], k = f ? f.w / (F[2] * c.s) : 1, m = mid(F), s = c.s * k, x = f ? f.x - m[0] * s : c.x, y = f ? f.y - m[1] * s : c.y, up = who === 'flat', pace = up ? 2.3 : 1.5;
    if (up) flatNow = Math.max(flatNow, alpha);
    return { view: [s * size.q, x * size.q, y * size.q], face: F, alpha: alpha, swell: [B.chest.concat(.028 * Math.sin(beat * pace)), B.head.concat(.004 * Math.sin(beat * pace))], push: up && !f ? [G.cover[0], G.cover[1] + 170, 170, Math.sin(beat * 1.7) * (calm ? 2 : 7), 0] : [0, 0, 90, 0, 0],
      sway: [m[0], m[1], f ? f.a * Math.PI / 180 : 0], layers: [[up ? 'lying' : 'bare', 1, [0, 0, B.size[0], B.size[1]], [0, 0, 1, 1]]] };
  }
  var told = { kind: null, from: null, to: null, t: 1, baby: null, held: null, bare: null, lift: null }, raise = 0, above = false;
  function solid(e, a) { var id = e.id; a = Math.round(a * 1000) / 1000; if (alphas[id] === a) return; alphas[id] = a; e.style.opacity = a; e.style.visibility = a ? 'visible' : 'hidden'; }
  function mother(place, alpha, more, drop, carry) {
    var layers = [], all = [0, 0, 900, 1277], uv = [0, 0, 1, 1], cell = function (i) { return [i / 4, 0, .25, 1]; }, lid = place === 'nurse' ? 0 : alive.pose.face.blink, push = [0, 0, 90, 0, 0], q = calm ? .4 : 1, busyBody = run && (run.alone || now - movedAt < STILL && (finger || grab)), high = place === 'shoulder';
    layers.push([place, 1, all, uv]); if (more) layers.push([more[0], more[1], all, uv]);
    if (place === 'arms') layers.push(['patches', 1 - eyes, G.eyes, cell(0)], ['patches', lid * (1 - eyes), G.eyes, cell(1)]); else if (high) layers.push(['patches', burp ? 0 : lid, G.up, cell(2)], ['patches', burp, G.up, cell(3)]);
    else if (place !== 'nurse' && (place !== 'suckle' || G.dozes)) { var full = place === 'suckle' ? smooth((run ? run.at : 0) * 1.5 - .4) : 0; layers.push(['patches', Math.max(lid, full), G.eyes, cell(1)]); }
    if (run && !ending && place === run.place) { if ((place === 'nurse' || place === 'suckle')) push = G.suck.concat(Math.sin(beat * 9) * 2.6 * q, Math.sin(beat * 9 + 1) * 3 * q); if (high && busyBody) push = G.pat.concat(Math.max(0, Math.sin(beat * 11)) * 9 * q, 0); } if (high && burp) push = G.hic.concat(0, -12 * Math.sin(burp * 3.14) * q);
    return { view: [view.s * size.q, view.x * size.q, (view.y + (drop || 0)) * size.q], face: G.face[PLACE[place].face], carry: carry, alpha: alpha, swell: [G.chest.concat(.012 * Math.sin(beat * 1.5)), high ? G.high.concat(.016 * Math.sin(beat * 2.7)) : G.low.concat(.022 * Math.sin(beat * 2.7))], push: push, sway: [450, 1330, swing], layers: layers };
  }
  function pictures() {
    var a = mix[0], z = mix[1], w = mix[2], p = PLACE[a], q = PLACE[z], i = BACKS.indexOf(p.back), j = BACKS.indexOf(q.back), groups = [], shown = screen !== 'start', kind = shown ? kindOf(a, z) : null;
    var pan = kind === 'pan' ? (q.back === 'changer' ? w : 1 - w) : null, note = { kind: kind, from: a, to: z, t: w, baby: null, held: null, bare: null, lift: null }, extra = '', ground = 1, top = false, t, f, rest;
    BACKS.forEach(function (n, k) { if (k) solid($('#' + n), !shown ? (n === 'room' ? 1 : 0) : pan !== null && n === 'changer' ? 1 : k === j ? (j > i ? smooth(w * 1.8) : 1) : k === i ? (i > j ? 1 - smooth(w * 1.8 - .4) : 1) : 0); });
    // to the changer the screen goes sideways: the mat leaves to the left, with its blanket, and the changer comes from the right
    // (one strip: the changer begins where the mat ends; both pictures are wider than the screen, so the way is longer than the screen)
    var across = function (v) { return v ? 'translateX(' + v.toFixed(2) + 'px)' : ''; }, strip = span.mat[1] - span.changer[0]; put('mat', across(pan ? -pan * strip : 0)); put('blanket', across(pan ? -pan * strip : 0)); put('changer', across(pan !== null ? (1 - pan) * strip : 0));
    var baby = !shown ? 0 : p.who === 'baby' && q.who === 'baby' ? 1 : q.who === 'baby' ? smooth(w * 1.8 - .4) : p.who === 'baby' ? 1 - smooth(w * 1.8) : 0, floor = !shown ? 0 : pan !== null ? 1 : q.back === 'mat' ? (p.back === 'mat' ? 1 : w) : p.back === 'mat' ? 1 - w : 0;
    raise = flatNow = 0;
    if (!shown) { /* the first screen: nobody */ }
    else if (kind === 'pan') { rest = faceAt(a); var up = Math.sin(Math.PI * pan); raise = RISE * H * up; f = { x: rest.x, y: rest.y - raise, w: rest.w * (1 + LIFT * .5 * up), a: 0, alpha: 1 }; extra = carried(rest, f); ground = 1 - .7 * up; note.baby = f; }
    else if (kind === 'carry' && (p.who === 'mother' || q.who === 'mother')) {
      // into her arms, or out of them: `own` is his place without her
      var mom = p.who === 'mother' ? a : z, own = p.who === 'mother' ? z : a, arms; t = q.who === 'mother' ? w : 1 - w; arms = inArms(mom, t); rest = faceAt(own); f = onWay(rest, arms, t); note.held = arms; groups.push(mother(mom, 1, null, arms.drop));
      if (PLACE[own].who === 'baby') { baby = f.alpha; extra = carried(rest, f); ground = 1 - smooth(f.g * 3); top = true; note.baby = f; } else { groups.push(lain(PLACE[own].who, f.alpha, f)); note.bare = f; }
    }
    else if (kind === 'carry') {
      // from the crib to the mat in the morning, or back, and to the changer where he lies as a whole painting: one drawing of him over
      // the other, lifted on the way
      var bed = p.who !== 'baby' ? a : z, mat = p.who !== 'baby' ? z : a, fb = faceAt(bed); t = q.who === 'baby' ? w : 1 - w; rest = faceAt(mat);
      f = { x: lerp(fb.x, rest.x, t), y: lerp(fb.y, rest.y, t), w: lerp(fb.w, rest.w, t) * (1 + LIFT * Math.sin(Math.PI * t)), a: 0 }; note.bare = Object.assign({}, f, { alpha: 1 - smooth((t - .3) / .35) }); note.baby = Object.assign({}, f, { alpha: smooth((t - .15) / .35) });
      baby = note.baby.alpha; extra = carried(rest, f); ground = smooth((t - .5) / .5); groups.push(lain(PLACE[bed].who, note.bare.alpha, f));
    }
    else if (kind === 'morph') {
      // from her lap to her shoulder: his part of each painting goes to where it is in the other, while one turns into the other
      var ca = mid(G.face[p.face]), cb = mid(G.face[q.face]), A = G.part[p.face], B = G.part[q.face], ax = (cb[0] - ca[0]) * A[3] * w, ay = (cb[1] - ca[1]) * A[3] * w, bx = (ca[0] - cb[0]) * B[3] * (1 - w), by = (ca[1] - cb[1]) * B[3] * (1 - w), fa = faceAt(a), fz = faceAt(z);
      // the new painting is whole before the old one leaves: mother is never seen through
      groups.push(mother(a, 1 - smooth((w - .6) / .25), null, 0, [A[0], A[1], A[2], ax, ay]), mother(z, smooth((w - .25) / .35), null, 0, [B[0], B[1], B[2], bx, by]));
      note.lift = [[ax * view.s, ay * view.s], [bx * view.s, by * view.s]]; note.held = { x: lerp(fa.x, fz.x, w), y: lerp(fa.y, fz.y, w), w: lerp(fa.w, fz.w, w), a: lerp(fa.a, fz.a, w), alpha: 1 };
    }
    else if (kind === 'nestle') { var closer = -NEST * Math.sin(Math.PI * w); groups.push(mother(a, 1, [z, w], 0, G.nest.concat(0, closer))); note.lift = [[0, closer * view.s], [0, closer * view.s]]; note.held = faceAt(w < .5 ? a : z); }
    else {
      // at rest, or with less motion asked: one painting turns into the other where it is
      if (baby > 0) note.baby = Object.assign(faceAt(p.who === 'baby' ? a : z), { alpha: baby });
      if (baby < 1) {
        if (p.who === 'mother' && q.who === 'mother') { if (p.face === q.face) groups.push(mother(a, 1, a === z ? null : [z, w])); else groups.push(mother(a, Math.min(1, 2 - 2 * w)), mother(z, Math.min(1, 2 * w))); }
        else { if (p.who === 'mother') groups.push(mother(a, 1, null, smooth(w * 1.25) * (H - view.y))); if (q.who === 'mother') groups.push(mother(z, 1, null, (1 - smooth(w * 1.25 - .1)) * (H - view.y))); }
        [[p, 1 - w], [q, w]].forEach(function (x, k) { if ((x[0].who === 'bare' || x[0].who === 'flat') && !(k === 0 && p === q)) { var alpha = k && p !== q ? smooth(w * 1.5 - .5) : x[1]; groups.push(lain(x[0].who, alpha)); note.bare = Object.assign(faceAt(k ? z : a), { a: 0, alpha: alpha }); } });
        if (p.who === 'mother' || q.who === 'mother') note.held = faceAt(q.who === 'mother' && (w >= .5 || p.who !== 'mother') ? z : a);
      }
    }
    told = note; put('baby', extra); if (top !== above) { above = top; art.canvas.style.zIndex = top ? 1 : ''; }
    if (G.lies === 'flat') { var cv = $('#cover'); if (cv.hidden !== !flatNow) cv.hidden = !flatNow; solid(cv, flatNow); }        // the cloth over him comes and goes with the painting of him lying
    solid(art.canvas, baby); solid($('#shade'), G.shade ? baby * ground : 0); solid($('#seat'), G.seat ? baby * ground : 0); var fo = folding(); solid($('#blanket'), Math.min(floor, tips ? (fo.n >= 3 ? 0 : fo.n === 2 ? 1 - fo.next : 1) : screen === 'colors' ? 0 : 1)); folded(fo);
    solid(scene.canvas, groups.length ? 1 : 0); if (groups.length) scene.draw(groups); drawn = (baby ? ['baby'] : []).concat(groups.map(function (g) { return g.layers[0][0]; })).join('+'); if (baby) art.draw(alive.pose, { k: size.base * dpr, x: size.pad * dpr, y: size.pad * dpr });
  }
  // the folded blanket over him: from below, then from the left, then from the right
  // where a fold is: n done, p of the one going, the angle of its tip (0 lying, 180 landed), how much of the next drawing shows, how solid the tip is
  function folding() {
    var n = tips ? tips.n : screen === 'colors' ? 3 : 0, p = tips && n < 3 ? Math.min(1, tips.at / L.day.done) : 0, turn = Math.min(1, p / TURN);
    return { n: n, p: p, turn: turn, angle: calm ? 0 : 180 * (tips && tips.eased ? smooth(turn) : turn), next: calm ? p : smooth((p - TURN) / (1 - TURN)), flap: calm || !p ? 0 : 1 - smooth((p - .82) / .18) };
  }
  // the drawing after n folds: what of him is still seen, and what of the painting of the bundle
  function shapes(n) {
    var y = n ? 960 : 1480, a = n > 1 ? 450 : 0, r = n > 2 ? 350 : 850, px = function (v) { return Math.round(v) + 'px'; };
    var pt = function (x, y) { return Math.round(size.pad + x * size.base) + 'px ' + Math.round(size.pad + y * size.base) + 'px'; }, left = a > 135, right = n >= 3, low = n >= 3 ? 650 : Math.max(650, y + 14), lx = left ? a - 70 : -90, rx = right ? r - 10 : 860;   // what is inside the blanket is not seen beside it; his head and hands always are
    var him = n > 0 ? 'polygon(' + [pt(-90, -90), pt(860, -90), pt(860, 535), pt(right ? 668 : 860, 535), pt(right ? 668 : 860, 650), pt(rx, 650), pt(rx, low), pt(lx, low), pt(lx, 650), pt(left ? 95 : -90, 650), pt(left ? 95 : -90, 535), pt(-90, 535)].join() + ')' : 'none';
    // the three edges hang like cloth: the one from below sags in the middle, the ones from the sides lean and swell
    var hem = function (x) { return y + 46 * Math.sin(3.14 * x / 850); }, lean = function (x, v) { return x + 250 * Math.pow(1 - v, 1.4) + 34 * Math.sin(3.14 * v); }, end = Math.max(a, r), list = [[0, 1480]], v, x;
    if (a) { list.push([0, 0], [lean(a, 0), 0]); for (v = 0; v <= 1.001; v += .125) list.push([lean(a, v), 560 + (hem(a) - 560) * v]); }
    for (x = a; x < end; x += 50) list.push([x, hem(x)]); list.push([end, hem(end)]);
    if (r < 850) { for (v = 1; v >= -.001; v -= .125) list.push([lean(end, v), 560 + (hem(end) - 560) * v]); list.push([lean(end, 0), 0], [850, 0]); } list.push([850, 1480]);
    return [him, n >= 3 ? 'none' : 'polygon(' + list.map(function (q) { return px(Math.min(850, q[0])) + ' ' + px(q[1]); }).join() + ')'];
  }
  // the blanket over him. A fold is a tip of the open blanket that turns over its fold line, like a page, and lands on him; only then does the
  // painting of the bundle take its place, fading in. With less motion asked there is no turning, only the fading.
  var shaped = [-1, null, null], sight = '', EDGE = 'drop-shadow(0 0 2px rgba(110, 78, 52, .9)) drop-shadow(0 4px 7px rgba(90, 60, 40, .28))';        // the outline of a cloth: on each piece, never on one that is fading in (its shadow would show through it, grey)
  function folded(f) {
    var e = $('#fold'), on = tips || screen === 'colors'; solid(e, on ? 1 : 0); if (!on) { art.canvas.style.clipPath = 'none'; if (sight) { sight = ''; $('#blanket').style.clipPath = 'none'; } return; }        // in the room the open blanket is whole again
    if (shaped[0] !== f.n + ':' + size.base) shaped = [f.n + ':' + size.base, shapes(f.n), shapes(Math.min(3, f.n + 1))];
    var A = shaped[1], B = shaped[2], tip = $('#under .tip'), going = f.p > 0, gone = f.n + (going && (!calm || f.next > .5) ? 1 : 0);
    art.canvas.style.clipPath = (f.next > .6 ? B : A)[0]; $('#wrap').style.clipPath = A[1]; $('#wrap2').style.clipPath = B[1]; solid($('#wrap2'), going ? f.next : 0); if (tip) tip.style.opacity = going ? 0 : 1;
    // the fold lines on the picture of the blanket (820 x 789): the rows at his shoulders and under his feet, the column beside him on each side
    var hw = size.sheet / (2 * size.s), sx = 2 * hw / 820, sy = size.tall / size.s / 789, col = Math.round(Math.max(40, (hw - CUT[1]) / (2 * hw) * 820)), x0 = 425 - hw, y0 = (size.up - (size.y - 40 * size.s)) / size.s, a = size.rows[0], z = size.rows[1];
    var far = 1 - (1 - Math.min(1, 560 / (hw - CUT[1]))) * f.turn, long = 1 + (size.reach - 1) * f.turn, at = 'translate(' + x0 + 'px,' + y0 + 'px) scale(' + sx + ',' + sy + ') ';
    var open = 'inset(0 ' + (gone > 2 ? col : 0) + 'px ' + (gone > 0 ? 789 - z : 0) + 'px ' + (gone > 1 ? col : 0) + 'px)'; if (open !== sight) { sight = open; $('#blanket').style.clipPath = open; }        // a side that was folded leaves the mat whole, to the fold line
    [3, 4].forEach(function (k) { var c = $('#flap' + k), side = going && !calm && k - 2 === f.n; solid(c, side ? 1 - smooth(f.turn * 1.6) : 0); if (side) { c.style.clipPath = k === 3 ? 'inset(0 ' + (410 - col) + 'px 0 0)' : 'inset(0 0 0 ' + (410 - col) + 'px)'; c.style.transform = at + 'translate(' + (k === 3 ? 0 : 410) + 'px,0)'; } });
    for (var k = 0; k < 3; k++) {
      var c = $('#flap' + k), seen = going && k === f.n ? f.flap : 0; solid(c, seen); if (!seen) continue; var deg = f.angle.toFixed(2);
      if (k === 0) c.style.transform = at + 'translate(410px,' + z + 'px) perspective(1500px) rotateX(' + deg + 'deg) scaleY(' + long.toFixed(3) + ') translate(-410px,0)';
      else { var line = k === 1 ? col : 410 - col; c.style.clipPath = k === 1 ? 'inset(0 ' + (410 - col) + 'px 0 0)' : 'inset(0 0 0 ' + (410 - col) + 'px)'; c.style.transform = at + 'translate(' + ((k === 1 ? 0 : 410) + line) + 'px,' + a + 'px) perspective(1500px) rotateY(' + (k === 1 ? deg : -deg) + 'deg) scaleX(' + far.toFixed(3) + ') translate(' + -line + 'px,0)'; }        // seen from its upper edge: coming closer it grows downwards, never up over his chin
      c.style.filter = 'brightness(' + (1 - .09 * Math.sin(f.angle * Math.PI / 180) - (f.angle > 90 ? .04 : 0)).toFixed(3) + ') ' + EDGE;        // edge-on it takes less light, and its other side is a little darker
    }
  }
  // what lies on him or beside him is in its place from the very moment it appears, never one frame somewhere else
  function settle(dt) {
    var o = frameOf(G.lies), lying = $('#under .lying'); if (lying) { var u = run.at, a = onPad(G.used[wide ? 1 : 0]), z = 150 * o.s, t = goalAt(), k = smooth(u); lying.style.opacity = grab && grab.moved || stuck ? 0 : 1; place(lying, { x: a.x - z + (t.x - a.x) * k, y: a.y - z + (t.y - a.y) * k - raise }); }
    if (!$('#cover').hidden) { var c = G.cloth, inn = run ? Math.min(1, run.fell = (run.fell || 0) + dt * 3) : 1; $('#cover').style.transform = 'translate(' + (o.x + c[0] * o.s) + 'px,' + (o.y + (c[1] - 60 * (1 - smooth(inn))) * o.s - raise) + 'px) scale(' + c[2] / 640 * o.s + ')'; }
  }
  function extras(dt) {
    var g = run && rule().gesture, me = run && !ending && !step().thing || run && !ending && g === 'rub', goal = me ? goalAt() : null, m = $('#mark'); solid(m, me && run.at > .02 ? 1 : 0); if (me) m.style.transform = 'translate(' + (goal.x - 27) + 'px,' + (goal.y - 27 - (PLACE[run.place].who === 'mother' ? 190 * view.s : 250 * frameOf(PLACE[run.place].who).s)) + 'px) scale(' + (.3 + run.at * .9) + ')';
    joy += dt; var up = Math.min(1, joy / 1.3), at = babyAt(); solid($('#joy'), joy < 1.3 ? Math.sin(up * 3.14) : 0); if (joy < 1.3) $('#joy').style.transform = 'translate(' + (at.x + 34) + 'px,' + (at.y - 110 - up * 46) + 'px)';
    burp = ending && run.care === 'lap' ? Math.min(1, Math.max(0, Math.min((1.5 - ending) / .15, (ending - .35) / .3))) : 0; var o = ending && run.care === 'lap' ? (1.5 - ending) / 1.2 : 2, c = ofMother(G.burp); solid($('#puff'), o < 1 ? Math.sin(o * 3.14) : 0); if (o < 1) $('#puff').style.transform = 'translate(' + (c.x + 6 + o * 26) + 'px,' + (c.y - 40 - o * 44) + 'px) scale(' + (.5 + o * .7) + ')';
    var by = grab || stuck; if (held && by) { var hold = run && (stuck || doing(0) && (g === 'drag' || g === 'pull')); $('#held').style.opacity = hold ? 1 - smooth(run.at * (stuck ? 1.1 : 1.5)) : 1; $('#held').style.transform = 'translate(' + (by.x - held.half) + 'px,' + (by.y - held.half * 1.25) + 'px)'; }
    settle(dt);
  }
  // --- the help button (spec bebe-fatia-4.md): tapped, the whole help comes at once and stays ASK seconds of being seen. It only shows:
  // nothing of him changes. `asked` = seconds left; a finger on a thing or on another button, or a step that moves, ends it. ---
  var ASK = 6, asked = 0, lit = null, shown = null, lamp = false;
  $('#help').addEventListener('click', function () { asked = ASK; });
  function quiet(e) { var t = e.target.closest && e.target.closest('button, input'); if (t && t.id !== 'help') asked = 0; }
  document.addEventListener('pointerdown', quiet, true); document.addEventListener('click', quiet, true);
  // the screens whose next step is one tap: which button
  function nextTap() { return screen === 'start' ? $('#start .card') || $('#renew') : screen === 'colors' ? $('#ok') : screen === 'name' ? $($('#name').value.trim() ? '#nameok' : '#luck') : screen === 'night' ? $('#candle') || $('#more') : screen === 'grow' ? $('#bigger') : null; }
  function point(e) { if (lit === e) return; if (lit) lit.classList.remove('glow'); lit = e; if (e) e.classList.add('glow'); }
  function helping(dt) {
    var calmNow = screen === 'room' && !busy() && !grab && (!finger || resting()) && !sun.drag; if (calmNow && !(run && run.alone)) waited += dt; var h = $('#hand'), kinds = L.help.map(function (x) { return x.id; }), level = 0, from, target, g, ask = asked > 0, press = ask ? nextTap() : null;
    if (b && screen === 'room' && !run && b.want && !grab && !fade) level = ask ? kinds.length - 1 : kinds.indexOf(D.help(waited, mistakes)); $('#balloon').hidden = level < 1; var e = b && screen === 'room' && !run && $('#care-' + b.want); if (e) e.classList.toggle('glow', level > 1);
    if (run) { e = $('#go'); var can = !run.alone && !ending, wish = ask && !fade; if (e) e.classList.toggle('glow', can && (waited > .6 || wish)); level = can && !grab && (waited > 3 || wish) ? 3 : 0; }
    if (tips) { waited += grab || tips.alone ? -waited : dt; level = (waited > 2.5 || ask && !grab && !tips.alone) && !(tips.rest > 0) ? 3 : 0; }        // `rest` ends a little below zero: only above zero is it a rest
    point(press); demo = !!press || level > 2 && !!(e || $('#go')); solid(h, demo ? .95 : 0); if (lamp !== ask) { lamp = ask; $('#help').classList.toggle('on', ask); } if (!demo) { shown = null; return; } if (ask) asked = Math.max(0, asked - dt);
    var t = now % 2.4 / 2.4, k = smooth(t * 1.5), p;
    if (press) { target = middle(press); g = 'tap'; p = { x: target.x, y: target.y - Math.abs(Math.sin(now * 4)) * 10 }; shown = { gesture: g, x: p.x, y: p.y }; h.style.transform = 'translate(' + (p.x - 23) + 'px,' + (p.y - 5) + 'px)'; return; }
    e = $('#go') || e; from = middle(e); target = tips || run ? goalAt() : babyAt(); g = tips ? 'drag' : run ? rule().gesture : 'drag';
    if (g === 'drag' || g === 'pull') p = { x: from.x + (target.x - from.x) * k, y: from.y + (target.y - from.y) * k }; else p = { x: target.x + (g === 'pat' || g === 'hold' ? 0 : Math.sin(now * (g === 'swing' ? 2.1 : 5)) * 46), y: target.y + (g === 'pat' ? Math.abs(Math.sin(now * 5)) * -16 : 0) }; shown = { gesture: g, x: p.x, y: p.y }; h.style.transform = 'translate(' + (p.x - 16) + 'px,' + (p.y - 4) + 'px)';
  }
  var demo = false;
  function tick(dt) {
    now += dt; beat += dt; feast(dt); if (tips) unfold(dt); reach(); if (run) work(dt); tune(dt); if (!b) { mix = ['mat', 'mat', 1]; helping(dt); return; } mix = mixing(dt);        // the music goes on at the first screen too, by day
    if (!sun.drag) { var goal = night() ? 1 : 0; if (sun.at !== goal) { sun.at = to(sun.at, goal, dt, 5); if (Math.abs(sun.at - goal) < .01) sun.at = goal; setSun(); } }
    // his size is the one of the place he is in, and on a way between two places it goes with the way (never the one of a place he was only asked to go to)
    var zoom = function (n) { return PLACE[n].back === 'changer' && PLACE[n].who === 'baby' ? (wide ? 1.3 : .8) : 1; }, going = mix[0] && mix[0] !== mix[1], want = screen === 'arrive' || screen === 'colors' ? size.fit : going ? lerp(zoom(mix[0]), zoom(mix[1]), mix[2]) : zoom(mix[0] || where());
    if (size.now !== want) { size.now = going || Math.abs(size.now - want) < .004 ? want : to(size.now, want, dt, 9); spread(); }
    var p = grab && grab.moved ? grab : resting() ? null : finger, s = { wrapped: !!tips || screen === 'colors', hungry: !run && !p && screen === 'room' && b.want === 'feed' ? waited : 0, wet: !run && screen === 'room' && b.want === 'diaper' ? waited : 0 };
    s.see = p ? [(p.x - size.x) / size.s, (p.y - size.y) / size.s] : null; var c = grab && grab.moved && grab.care && D.line(L.cares, grab.care), mine = run && c && run.care === c.id && run.step === 0;
    // the milk that comes (spec bebe-boca-para-o-leite.md, RN-112 to RN-115): he sees it before it is on him, and his mouth stays open while it is in the hand
    if (c && c.fills && (!run || mine) && (gap(grab, body(MAP.mouth)) < Math.max(135, 420 * size.s) || round(grab, COMING))) s.offer = mine || D.accepts(b, c.id) ? 'yes' : 'no'; if (now < refused) { s.offer = 'no'; s.see = s.see || [700, 700]; } alive.step(dt, s);
    // the arms: how much they sway, and his eyes
    var rock = run && run.care === 'rock' && run.step === 0, aim = rock && !ending ? (run.alone ? Math.sin(beat * 2.1) * .035 : p ? Math.max(-.05, Math.min(.05, (p.x - goalAt().x) / W * .22)) : 0) : where() === 'arms' ? Math.sin(beat * 1.2) * .008 : 0; swing = to(swing, aim * (calm ? .4 : 1), dt, 8);
    var shut = now < startled ? 0 : rock ? smooth((run.at - .42) / .2) : run && run.care === 'rock' ? 1 : 0; eyes = to(eyes, shut, dt, now < startled ? 14 : 6);
    helping(dt);
  }
  function frame(t) {
    var ms = last ? t - last : 16; last = t; measure(ms); requestAnimationFrame(frame); var left = Math.min(.25, ms / 1000); while (left > 0) { tick(Math.min(.05, left)); left -= .05; } if (screen !== 'wait') { pictures(); extras(Math.min(.05, ms / 1000)); }
  }

  // --- for the tests ---
  window.__baby = {
    state: function () { return { ready: !!art && now > .2, face: alive.face, gaze: alive.pose.gaze.slice(), turn: alive.pose.turn, blinks: alive.blinks, fps: pace.fps }; }, at: function (n) { return body(MAP[n]); }, still: function () { alive.frozen = true; },
    box: function () { return { left: size.x, top: size.y, right: size.x + 770 * size.s, bottom: size.y + 1400 * size.s }; },
    pixels: function (x, y, w, h) { art.draw(alive.pose, { k: size.base * dpr, x: size.pad * dpr, y: size.pad * dpr }); var c = S.sheet(Math.round(w), Math.round(h)), g = c.getContext('2d'), k = size.now; g.drawImage(art.canvas, ((x - size.x) / k + size.pad) * dpr, ((y - size.y) / k + size.pad) * dpr, w / k * dpr, h / k * dpr, 0, 0, c.width, c.height); return Array.from(g.getImageData(0, 0, c.width, c.height).data).filter(function (v, i) { return i % 4 !== 3; }); }
  };
  window.__game = {
    version: APP_VERSION, date: APP_DATA,
    state: function () { return { ready: screen !== 'wait' && now > .2, screen: screen, tips: tips ? tips.n : null, busy: busy(), baby: b, want: b && b.want, tray: Array.from(tray.querySelectorAll('[data-care]')).map(function (e) { return e.dataset.care; }), care: run ? run.care : null, step: run ? run.step : null, at: run ? run.at : 0, gesture: run ? rule().gesture : null, alone: !!(run && run.alone), place: b ? where() : null, drawn: drawn, burp: burp, eyes: eyes, sun: sun.at, balloon: !$('#balloon').hidden, glow: !!document.querySelector('#tray .glow'), hand: demo, music: mood, shown: worn }; },
    fold: function () { var f = folding(); return { n: f.n, angle: f.p ? f.angle : 0, next: f.p ? f.next : 0, flap: f.flap }; },
    // what is on the stage in a change of scene (spec bebe-fatia-3.md): the kind of change, and where his face is in each drawing of him
    move: function () { return told; },
    // the help button: seconds left of the help that was asked for, whether the little hand is shown, its gesture and where its tip is
    help: function () { return { left: asked, on: demo, gesture: shown ? shown.gesture : null, x: shown ? shown.x : null, y: shown ? shown.y : null }; },
    // what the painter of the whole paintings was given in the last drawing: where his face is in each of them, on the screen
    painted: function () {
      if (!alphas[scene.canvas.id]) return [];
      return scene.given().filter(function (g) { return g.alpha > .003; }).map(function (g) {
        var c = mid(g.face), s = g.sway, v = g.view, x = c[0] - s[0], y = c[1] - s[1], cos = Math.cos(s[2]), sin = Math.sin(s[2]);
        return { name: g.layers[0][0], alpha: g.alpha, x: (v[1] + (s[0] + x * cos - y * sin) * v[0]) / size.q, y: (v[2] + (s[1] + x * sin + y * cos) * v[0]) / size.q, w: g.face[2] * v[0] / size.q, a: s[2] * 180 / Math.PI };
      });
    },
    given: function () { return scene.given(); }, paint: function (groups) { scene.draw(groups); }, canvas: function () { return scene.canvas; },
    // where his face is in each painting of his age, and the colors of a square of one of them, in his tone of skin
    geo: function () { return { face: G.face.baby, low: G.face.low, high: G.face.high, bare: G.face.bare, flat: G.face.flat }; },
    dyed: function (n, r) { var c = tones[n]; if (!c) return null; var d = c.getContext('2d').getImageData(Math.round(r[0]), Math.round(r[1]), Math.round(r[2]), Math.round(r[3])).data, v = [0, 0, 0, 0], i; for (i = 0; i < d.length; i++) v[i % 4] += d[i] / (d.length / 4); return v; },
    at: function (n) { var one = { goal: goalAt, hips: function () { return onPad(G.cover); }, baby: function () { return tips ? body([385, 800]) : babyAt(); } }[n]; if (one) return one(); var e = $({ thing: '#go', tip: '#go', other: '#other', balloon: '#balloon' }[n] || '#' + n); return e ? middle(e) : null; }, mix: function () { return mix[2]; }, face: faceBox
  };
})();

/* The "Install" button of Bolinho de Chuva: the card opens the game with ?instalar=1 and only then the bar "Instalar o aplicativo"
   is loaded (instalar.js, at the root of the kids repository). Who only wants to play downloads nothing more. */
(function () {
  if (!/[?&]instalar\b/.test(location.search) || location.protocol === 'file:') return;
  var s = document.createElement('script');
  s.src = '../instalar.js';
  s.setAttribute('data-nome', 'Nana Neném'); s.setAttribute('data-icone', 'icone-192.png');
  s.setAttribute('data-so-com', 'instalar'); s.setAttribute('data-flutuante', ''); s.setAttribute('data-sw', 'nao');
  document.body.appendChild(s);
})();
