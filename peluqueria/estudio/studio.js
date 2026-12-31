/* Haircut module of the Peluqueria — the screens (specs docs/specs/estudio-fatia-1.md to estudio-fatia-5.md): choose the
   client, the salon, the reveal. A client arrives messy: the drawer shows only the tools for messy hair until it is tidy. The hair itself is hair.js; the clients and the tools are the lists of clients.js. Here: which screen is up, the
   drawer that goes away while a tool is in the hand, the camera (the client gets bigger with a tool in the hand), the tool
   drawn at the finger, the little hand that shows the first cut, the smile at the end, and the sounds: which sound goes
   with what is said by the lists, and they are played by the sound piece of the audio engine (motor-audio-efeitos.js, a
   copy), which also remembers on the device that the sound was turned off. Without the piece or the sounds, the play is
   the same in silence. The basin (spec docs/specs/estudio-fatia-7.md) is one more screen, 'wash': wash.js does the washing;
   here are its button in the drawer, its two tools and the way back to the chair. The head seen from another side (spec
   docs/specs/estudio-fatia-16.md): the views are a list of clients.js, asked for once the salon is ready; here is the
   button that turns the head, with the tools and after them, once the hair is tidy. The reveal from several sides (spec
   docs/specs/estudio-fatia-19.md): after Done the client is shown from the front, from each side and from the front again;
   each side that leaves is pinned as a small photo (#snaps), and a tap on a photo shows that side. */
(function () {
  'use strict';
  var d = document, $ = function (id) { return d.getElementById(id); };
  var I = window.BolinhoIdioma, D = window.StudioData, hair = window.StudioHair, basin = window.StudioWash, WASH = D.wash || { tools: [] };
  var GAME = 'peluqueria';
  if (window.SolverRecursos && !window.SolverRecursos.ligado(GAME, true)) { location.replace('../index.html'); return; }   // switched off: the game's own page says so

  // what must be whole on the screen, in points of the painting: with a tool in the hand, the hair from close; without, the client from further away
  var NEAR = { x0: 200, y0: 60, x1: 840, y1: 880 }, FAR = { x0: 40, y0: 20, x1: 1000, y1: 1180 };
  var TALL = 1400;                                         // the height of a painting, in its own points (a view may be shorter: tall, in its line)
  // the views, and whether their paintings have come or were given up. A view may copy another one (like) and say only what is its own
  var VIEWS = (D.views || []).map(function (v) {
    var base = v.like && D.views.filter(function (w) { return w.id === v.like; })[0], o = {}, k;
    if (!base) return v;
    for (k in base) o[k] = base[k]; for (k in v) o[k] = v[k];
    return o;
  }), settled = false;
  var HOLD = D.reveal ? D.reveal.hold : 0, tour = { list: [], at: 0, timer: 0, waits: 0 };   // the reveal: how long a side stays, and the walk through the sides
  var CARD = [150, 70, 740, 790];                          // the piece of the painting a card shows: from here, this wide and this tall (studio.css)
  var LOOKS = D.looks, skin = LOOKS.skins.filter(function (o) { return o.asPainted; })[0], shade = null;   // how the client is: the skin and the colour of hair chosen (null: the hair of each painting)
  var TIP = 24;                                            // where the finger is inside the picture of the tool, from its corner
  var stage = $('stage'), snaps = $('snaps'), box = $('client'), bar = $('bar'), hand = $('hand'), guide = $('guide'), cards = $('cards'), tools = $('tools'), palette = $('palette'), before = $('before').firstChild, suds = $('suds');
  var screen = 'load', tool = null, taken = {}, taught = {}, last = '', finger = -1, snip = 0;   // taken, taught: once for messy hair, once for tidy hair
  var mode = '';                                           // how the hair was when the drawer was last made: messy, tidy or plaited (with braids)
  var named = [];                                          // what has a name in the three languages: [element, names]
  var TEST = /[?&]teste\b/.test(location.search);
  var A = window.MotorAudioEfeitos, sounds = A && A.pode() ? A.criar({ app: GAME, base: 'sons/' }) : null, SND = D.sounds || {};
  var FALL = 350, RUB = 250;                               // hair that falls sounds at most this often; a sound of rubbing stops this long after the last hair changed (ms)
  var mute = $('sound'), voice = null, loaded = false, heard = [], lastAt = {}, going = {}, rubbing = 0, rubbed = '';

  function t(names) { return I ? I.t(names[0], names[1], names[2]) : names[0]; }
  function translate() {
    var lang = I ? I.atual() : 'pt';
    d.documentElement.lang = lang === 'en' ? 'en' : lang === 'es' ? 'es' : 'pt-BR';
    named.forEach(function (n) { n[0].setAttribute('aria-label', t(n[1])); });
  }
  function icon(id) {                                     // the picture of a button: a copy of one of the page, pointing at another drawing
    var svg = $('draw').querySelector('svg').cloneNode(true);
    svg.querySelector('use').setAttribute('href', '#i-' + id);
    return svg;
  }
  // a painting on the page, in WebP; a device that cannot open WebP gets the PNG copy
  function picture(file) {
    var img = new Image(), png = false;
    img.alt = ''; img.draggable = false;
    img.onerror = function () { if (!png) { png = true; img.src = file + '.png'; } };
    img.src = file + '.webp';
    return img;
  }

  // ---------- the music ----------
  // The songs of the game, by the player all the games share (../../trilha.js). The sound button silences sounds and music
  // together, so without it there is no music; the music also rests while the page is out of sight and during the tune of
  // the finished hair.
  var M = window.Trilha, songs = D.songs || [], TUNE = 5000, on = false, tapped = false, tuning = 0;
  function still() { return sounds.mudo() || d.hidden || !!tuning; }
  // without internet only the favourite kept on the device plays (a blob), not the other songs the device may have
  function lost() { return navigator.onLine === false && !/^blob:/.test(M._audio.src); }
  function check() { if (still() || lost()) M.parar(); }
  function begin() {
    M.iniciar({ jogo: GAME, volume: 0.3, musicas: songs });
    // the player goes on to another song by itself when one ends or fails, without knowing of our button: it is stopped
    // before the song has anything to sound
    M._audio.addEventListener('loadstart', check); M._audio.addEventListener('play', check);
  }
  function tune() {
    if (!M || !sounds || !songs.length || screen === 'load') return;
    if (on) { if (!M._audio) return; if (still() || lost()) M.parar(); else M.continuar(); return; }
    if (still() || !tapped && !M.podeTocarJa()) return;    // before the first tap, only where the browser already lets it sound
    on = true;
    if (navigator.onLine !== false) begin();
    else M.offline.guardar([GAME]).then(function (n) { if (n && !still()) begin(); else on = false; });   // without internet it only says whether the favourite is on the device
  }
  function alone(yes) { clearTimeout(tuning); tuning = yes ? setTimeout(function () { tuning = 0; tune(); }, TUNE) : 0; tune(); }
  d.addEventListener('visibilitychange', tune);
  d.addEventListener('click', function () { tapped = true; if (!on) tune(); });   // after the button that was tapped did its work: the tap that silences starts nothing

  // ---------- the sounds ----------
  function play(id, gap) {                                 // one sound, not more often than its gap
    var now = Date.now();
    if (!sounds || !id || now - (lastAt[id] || 0) < (gap || 0) || !sounds.tocar(id)) return;
    lastAt[id] = now; if (TEST) heard.push(id);
  }
  function loop(id, yes) {                                 // a sound that goes on: on, or off
    if (!sounds || !id || !!going[id] === yes) return;
    if (yes) { going[id] = true; if (sounds.ligar(id) && TEST) heard.push('+' + id); }
    else { delete going[id]; sounds.desligar(id); if (TEST) heard.push('-' + id); }
  }
  function quiet() { clearTimeout(rubbing); rubbed = ''; Object.keys(going).forEach(function (id) { loop(id, false); }); }   // nothing goes on sounding by itself
  function hush() { Object.keys(going).forEach(function (id) { if (id !== rubbed) loop(id, false); }); }   // the finger lifts while the hair goes on by itself (a lock of braid that grows): what hums stops, and the sound of rubbing ends by itself, RUB after the last hair changed
  function did(what) {                                     // the hair says what happened to it
    var o = tool && item(tool);
    if (what !== 'work') { play(SND[what], what === 'fall' ? FALL : 0); return; }
    if (!o) return;
    play(o.sound, o.gap);
    if (o.rub) { if (rubbed !== o.rub) { loop(rubbed, false); rubbed = o.rub; } loop(rubbed, true); clearTimeout(rubbing); rubbing = setTimeout(function () { loop(rubbed, false); rubbed = ''; }, RUB); }
  }
  function speaker() {                                     // the sound button says what a tap on it does
    var off = sounds.mudo();
    mute.querySelector('use').setAttribute('href', off ? '#i-mute' : '#i-sound');
    voice[1] = mute.getAttribute(off ? 'data-on' : 'data-label').split('|');
    mute.setAttribute('aria-label', t(voice[1]));
  }

  // ---------- the camera ----------
  function layout() {
    var c = hair.who() && client(hair.who()), tall = c && c.tall || TALL;
    var o = tool && item(tool), v = o && o.view || c && c.close, f = screen !== 'salon' || !tool ? FAR : v ? { x0: v[0], y0: v[1], x1: v[2], y1: v[3] } : NEAR, nav = d.querySelector('.bolinho-nav'), r = nav && !nav.hidden ? nav.getBoundingClientRect() : null;   // a view may say what it shows from close
    var top = r && r.height ? r.bottom + 4 : 0, sw = stage.clientWidth, sh = stage.clientHeight - bar.offsetHeight - top;
    if (f.y1 > tall) f = { x0: f.x0, y0: f.y0, x1: f.x1, y1: tall };   // nothing to show below the end of the painting
    var fw = f.x1 - f.x0, fh = f.y1 - f.y0, s = Math.min(sw / fw, sh / fh);
    var x = sw / 2 - (f.x0 + fw / 2) * s, y = top + (sh - fh * s) / 2 - f.y0 * s;
    // the painting never ends in the air: it goes down until its end is at the bottom of the screen. On a short screen its chest goes behind the buttons; the hair ends well above them
    y = Math.max(y, stage.clientHeight - tall * s);
    box.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
    if (basin && screen === 'wash') basin.layout(sw, stage.clientHeight - bar.offsetHeight);   // the basin has the room above its buttons
    var own = tool && item(tool).hand;
    c = c && (own ? c[own] : hair.messy() ? c.comb : c.guide);   // where the little hand is: the place of a tool that has its own, the first pass of the comb, or the first cut
    if (c) { guide.style.left = (x + c[0] * s) + 'px'; guide.style.top = (y + c[1] * s) + 'px'; }
  }
  function client(id) { return D.clients.concat(VIEWS).filter(function (c) { return c.id === id; })[0]; }   // the line of a client, or of a view
  function item(id) { return D.tools.filter(function (o) { return o.id === id; })[0]; }
  function phase() { return hair.messy() ? 'messy' : hair.plaited() ? 'plaited' : 'tidy'; }
  // is this tool in the drawer with the hair as it is? A tool may ask for a painting of the client (needs); with braids
  // in the hair only the tools that say so (plaited) are there
  function fits(o, now) {
    var w = o.when || 'tidy';
    if (o.needs && !hair.got(o.needs)) return false;
    return now === 'plaited' ? !!o.plaited : w === now || w === 'both';
  }
  // what the little hand teaches with the tool in the hand: the first tool of the turn (messy hair, then tidy hair), or
  // a tool that has its own place on the client (hand); nothing with any other tool
  function lesson() {
    var o = tool && item(tool), now = phase();
    return !o ? null : o.hand ? o.hand : now !== 'plaited' && tool === lead(now) ? now : null;
  }
  function lead(now) { return D.tools.filter(function (o) { return fits(o, now); })[0].id; }
  // the little hand has taught: the comb took some mess away, or the scissors cut (the finger may still be down). A touch beside the hair teaches nothing
  function learnt() {
    var what = lesson();
    if (!what || taught[what] || !(what === 'messy' ? hair.combed() || hair.mess() < 1 : what === 'tidy' ? hair.undoable() || hair.cutting() : hair.cutting())) return;
    taught[what] = true; guide.hidden = true;
  }

  // ---------- the screens ----------
  function show() {
    d.body.setAttribute('data-screen', screen);
    var now = phase(), first = true, what = lesson();
    mode = now;
    d.body.classList.toggle('holding', !!tool);
    d.body.classList.toggle('messy', now === 'messy');
    d.body.classList.toggle('painting', !!(tool && item(tool).palette));   // the colours of the dye take the place of the drawer
    guide.hidden = !(screen === 'salon' && what && !taught[what]);   // only with the first tool of the turn (the comb, then the scissors) or a tool with its own place
    [].forEach.call(tools.querySelectorAll('.tool'), function (b, i) {   // the drawer: the tools for the hair as it is; the first one pulses until one is taken
      var mine = fits(D.tools[i], now);
      b.hidden = !mine; b.classList.toggle('nudge', mine && first && !taken[now] && now !== 'plaited');   // with braids in the hair nothing is asked for
      if (mine) first = false;
    });
    $('undo').disabled = !hair.undoable();
    $('basin').hidden = !(screen === 'salon' && now === 'messy' && !tool && basin && basin.has(hair.who()));   // the basin: for a client who has just arrived
    $('turn').hidden = !(screen === 'salon' && now !== 'messy' && !tool && hair.side());   // the head turns once the hair is tidy, with braids too, for a client who has a view
    lather();
    if (window.BolinhoNav) window.BolinhoNav.atualizar();   // the house is in sight outside the choice: the camera leaves room for it
    layout();
  }
  function go(to) {
    if (screen === 'wash' && to !== 'wash') { hair.wet(Math.max(hair.wet(), basin.leave())); quiet(); }   // away from the basin: the hair is as wet as it was made
    if (to === 'pick' && stale) dressed();
    if (screen === 'reveal' && to !== 'reveal') { halt(); hair.toward(''); unpin(); }   // away from the reveal: the client is seen from the front again, and the photos of the sides go
    screen = to; if (to !== 'salon') hold(null); else show();
    alone(to === 'reveal');
  }
  // the basin: its buttons say which tool is in the hand and which one is offered; the way back pulses once the hair is clean
  function lather() {
    var w = basin && screen === 'wash' ? basin.state() : null;
    [].forEach.call(suds.children, function (b) {
      var id = b.getAttribute('data-suds');
      b.setAttribute('aria-pressed', w && w.tool === id ? 'true' : 'false'); b.classList.toggle('nudge', !!w && w.offered === id);
    });
    $('chair').classList.toggle('nudge', !!w && w.step === 'clean');
  }
  function sud(id) { return WASH.tools.filter(function (o) { return o.id === id; })[0]; }
  function hold(id) {                                      // a tool in the hand, or none (null): the drawer is back
    tool = id; hair.tool(id, id ? item(id) : null);
    if (id) taken[phase()] = true;
    drop(); show();
  }
  function sit(id) { var as = colours(client(id)); last = id; hair.dress(id, as[0], as[1]); hair.show(id); hair.fresh(); hair.shot(before); go('salon'); }   // a client sits down, with the hair whole; the portrait of the arrival is for the reveal
  // ---------- the reveal from several sides (spec docs/specs/estudio-fatia-19.md) ----------
  // The client is shown from the front, then from each of its sides, one at a time, and from the front again, where it
  // stays. A side that leaves the screen is pinned as a small photo beside the photo of the arrival; a tap on a photo
  // stops the walk and shows that side. A mirrored side (flip) is built now, the first time it is wanted
  function facing() { return hair.of() ? hair.who() : last; }   // who is on the screen: the client, or one of its views
  function mark() { var now = facing(); [].forEach.call(snaps.children, function (b) { b.classList.toggle('on', b.getAttribute('data-side') === now); }); }
  function pin() {                                         // the photo of who is on the screen
    var id = facing(), b, pic;
    if (snaps.querySelector('[data-side="' + id + '"]')) return;
    b = d.createElement('button'); b.type = 'button'; b.className = 'snap'; b.setAttribute('data-side', id); b.setAttribute('aria-label', t(client(id).label));
    pic = d.createElement('canvas'); pic.width = 156; pic.height = 210; hair.shot(pic);
    b.appendChild(pic); snaps.appendChild(b);
  }
  // four photos or more are smaller: the sides of the walk that can be shown, or that are still being built for it
  function sized() { snaps.classList.toggle('many', tour.list.filter(function (id, n) { return n < tour.list.length - 1 && (able(id) || tour.waits > 0 && client(id).flip); }).length > 3); }
  function unpin() { while (snaps.firstChild) snaps.removeChild(snaps.firstChild); tour.list = []; tour.at = 0; sized(); }
  function halt() { clearTimeout(tour.timer); tour.timer = 0; tour.waits = 0; }
  function turned(id) { hair.toward(id === last ? '' : id); hair.smile(true); }
  function able(id) { return id === last || hair.sides().indexOf(id) >= 0; }
  function advance() {                                     // the side on the screen is pinned, and the next one comes
    var next = tour.list[tour.at + 1];
    tour.timer = 0;
    if (screen !== 'reveal') return;
    sized();
    if (!able(next)) {                                     // not built yet: a little patience; never built, or no braids on that side: left out
      if (tour.waits-- > 0 && client(next).flip) { tour.timer = setTimeout(advance, 150); return; }
      tour.list.splice(tour.at + 1, 1); sized();
      if (tour.list.length < 3) { unpin(); return; }       // no side to show: the reveal is from the front only
      advance(); return;
    }
    pin(); tour.at++; turned(next);
    if (tour.at < tour.list.length - 1) tour.timer = setTimeout(advance, HOLD);
    mark();
  }
  function stroll() {                                      // the walk starts: from the front, on the screen now
    var sides = VIEWS.filter(function (v) { return v.of === last; }), far = sides.filter(function (v) { return v.flip && !hair.has(v.id); });
    halt(); unpin();
    if (!sides.length || !HOLD) return;
    tour.list = [last].concat(sides.map(function (v) { return v.id; }), [last]);
    tour.waits = far.length ? 12 : 0;
    sized();
    if (far.length) setTimeout(function () { if (screen === 'reveal') hair.views(far, function () { tour.waits = Math.min(tour.waits, 1); if (screen === 'reveal' && !tour.timer && tour.list.length) fill(facing()); }); else tour.waits = 0; }, 120);   // built after the walk was stopped by a tap: its photo comes now   // after the first picture of the reveal is on the screen
    tour.timer = setTimeout(advance, HOLD);
  }
  function fill(id) {                                      // the photos that are missing and can be made are pinned, and the side id is the one on the screen
    tour.list.forEach(function (k, n) { if (n < tour.list.length - 1 && able(k) && !snaps.querySelector('[data-side="' + k + '"]')) { turned(k); pin(); } });
    turned(id); mark();
  }
  function chosen(id) {                                    // a tap on a photo: the walk stops, the photos that were missing are pinned, and that side stays
    if (!able(id)) return;
    halt(); tour.at = tour.list.length - 1; sized();
    fill(id);
  }
  function draw() {                                        // any client, but not the one who has just left the chair
    var all = D.clients.filter(function (c) { return hair.has(c.id); }), list = all.filter(function (c) { return c.id !== last; });
    if (!list.length) list = all;
    if (!list.length) return;
    skin = any(LOOKS.skins); shade = any(LOOKS.shades); dressed(true);   // and any skin, with any colour of hair
    sit(any(list).id);
  }

  // ---------- how the client is: the skin and the colour of the hair ----------
  function any(list) { return list[Math.floor(Math.random() * list.length)]; }
  function colours(c) { return [skin.asPainted ? null : skin.dot, shade && shade.id !== c.natural ? shade.dot : null]; }   // null: as painted
  function lay(id) { var as = colours(client(id)); return basin.show(id, as[0], as[1]); }   // the client at the basin, in the same colours
  var stale = false;                                       // the dice chose other colours, and the cards, out of sight, do not show them yet
  function dressed(late) {                                 // the dots say what is chosen, and the cards show it (late: only when they are in sight again)
    [].forEach.call(d.querySelectorAll('.dot'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-skin') === skin.id || (shade && b.getAttribute('data-shade') === shade.id) ? 'true' : 'false'); });
    stale = !!late; if (late) return;
    [].forEach.call(cards.children, function (b) {
      var id = b.getAttribute('data-client'), pic = b.firstChild, as = colours(client(id));
      if (!hair.has(id)) return;
      pic.classList.toggle('dressed', !!(as[0] || as[1]));
      if (as[0] || as[1]) hair.card(id, as[0], as[1], pic.lastChild, CARD[0], CARD[1], CARD[2]);
    });
  }
  function dots(list, into, name, pick) {
    list.forEach(function (o) {
      var b = d.createElement('button');
      b.type = 'button'; b.className = 'dot'; b.setAttribute('data-' + name, o.id); b.setAttribute('aria-pressed', 'false'); b.style.color = o.dot; b.appendChild(icon(name));
      into.appendChild(b); named.push([b, o.label]);
      b.addEventListener('click', function () { if (screen === 'pick') { pick(o); dressed(); } });
    });
  }

  // ---------- the tool at the finger ----------
  function follow(e) { hand.style.transform = 'translate(' + (e.clientX - TIP) + 'px,' + (e.clientY - TIP) + 'px)'; }
  function drop() { finger = -1; clearTimeout(snip); hand.hidden = true; hand.classList.remove('snip'); if (hair.growing()) hush(); else quiet(); }
  stage.addEventListener('pointerdown', function (e) {
    if (screen !== 'salon' || !tool || !e.isPrimary || finger >= 0) return;
    finger = e.pointerId; loop(item(tool).hum, true);
    hand.setAttribute('data-tool', tool); follow(e); hand.hidden = false;
  });
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerId !== finger) return;
    follow(e); hand.classList.add('snip');                 // it works while it moves
    clearTimeout(snip); snip = setTimeout(function () { hand.classList.remove('snip'); }, 260);
    learnt();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { stage.addEventListener(n, function (e) { if (e.pointerId === finger) { learnt(); drop(); } }); });

  // ---------- the buttons ----------
  [].forEach.call(d.querySelectorAll('[data-label]'), function (el) { named.push([el, el.getAttribute('data-label').split('|')]); if (el === mute) voice = named[named.length - 1]; });
  D.clients.forEach(function (c) {
    var b = d.createElement('button'), pic = d.createElement('span'), look = d.createElement('canvas');
    b.type = 'button'; b.className = 'client-card'; b.setAttribute('data-client', c.id); pic.className = 'pic';
    ['back', 'body', 'under', 'front', 'messy'].forEach(function (key) { if (c[key]) pic.appendChild(picture(c[key])); });   // as the client arrives
    look.width = 480; look.height = Math.round(480 * CARD[3] / CARD[2]); pic.appendChild(look);   // and in the colours chosen
    b.appendChild(pic); cards.appendChild(b); named.push([b, c.label]);
    b.addEventListener('click', function () { if (screen === 'pick') sit(c.id); });
  });
  cards.classList.toggle('many', D.clients.length > 2);
  dots(LOOKS.skins, $('skins'), 'skin', function (o) { skin = o; });
  dots(LOOKS.shades, $('shades'), 'shade', function (o) { shade = shade === o ? null : o; });   // again on the same one: each client with the hair of its painting
  D.tools.forEach(function (o) {
    var b = d.createElement('button');
    b.type = 'button'; b.className = 'tool'; b.setAttribute('data-tool', o.id); b.appendChild(icon(o.id));
    tools.appendChild(b); named.push([b, o.label]);
    b.addEventListener('click', function () { if (screen === 'salon') hold(o.id); });
  });
  tools.appendChild($('turn'));                            // the button that turns the head goes with the tools, after them: on a narrow screen it takes its place in their rows
  // the colours of the dye and the button that takes it off: the one chosen is marked, and the brush at the finger has its colour
  function choose(id) {
    var c = (D.dyes || []).filter(function (o) { return o.id === id; })[0];
    hair.dye(id);
    [].forEach.call(palette.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-dye') === id ? 'true' : 'false'); });
    if (c) hand.style.setProperty('--dye', c.color); else hand.style.removeProperty('--dye');
  }
  (D.dyes || []).concat([{ id: 'none', label: D.undye }]).forEach(function (c) {
    var b = d.createElement('button');
    b.type = 'button'; b.className = 'swatch'; b.setAttribute('data-dye', c.id);
    if (c.color) b.style.backgroundColor = c.color; else b.appendChild(icon('nodye'));
    palette.appendChild(b); named.push([b, c.label]);
    b.addEventListener('click', function () { if (screen === 'salon') choose(c.id); });
  });
  WASH.tools.forEach(function (o) {
    var b = d.createElement('button');
    b.type = 'button'; b.className = 'suds'; b.setAttribute('data-suds', o.id); b.setAttribute('aria-pressed', 'false'); b.appendChild(icon(o.id));
    suds.appendChild(b); named.push([b, o.label]);
    b.addEventListener('click', function () { if (screen === 'wash') basin.tool(o.id); });
  });
  $('basin').addEventListener('click', function () { if (screen === 'salon' && !tool && basin && lay(hair.who())) go('wash'); });
  $('chair').addEventListener('click', function () { if (screen === 'wash') go('salon'); });
  $('turn').addEventListener('click', function () { if (screen === 'salon' && !tool && hair.side()) { hair.turn(); show(); } });
  $('draw').addEventListener('click', function () { if (screen === 'pick') draw(); });
  $('putaway').addEventListener('click', function () { hold(null); });
  $('undo').addEventListener('click', function () { if (screen === 'salon') hair.undo(); });
  $('done').addEventListener('click', function () { if (screen !== 'salon') return; if (hair.of()) hair.turn(); hair.smile(true); go('reveal'); play(SND.done); stroll(); });   // the reveal starts from the front
  snaps.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.snap') : null; if (b && screen === 'reveal') chosen(b.getAttribute('data-side')); });
  mute.addEventListener('click', function () { sounds.mudo(!sounds.mudo()); speaker(); tune(); });
  if (sounds) speaker();
  $('more').addEventListener('click', function () { if (screen !== 'reveal') return; hair.smile(false); go('salon'); });
  $('next').addEventListener('click', function () { if (screen === 'reveal') go('pick'); });
  $('retry').addEventListener('click', function () { location.reload(); });
  // back to the entry of the Peluqueria. A plain link would leave the module under the entry, and there the phone's Back
  // would open it again: who came from the entry goes back to it through the history (over the guard entry of the
  // navigation bar, when there is one); who opened the module by its address gets the entry in its place
  $('entry').addEventListener('click', function (e) {
    var from = (d.referrer || '').split(/[?#]/)[0], home = this.href.split(/[?#]/)[0], guard = history.state && history.state.bolinhoGuarda;
    e.preventDefault();
    if (history.length > 1 && (from === home || from === home.replace(/index\.html$/, ''))) history.go(guard ? -2 : -1);
    else location.replace(this.href);
  });
  window.addEventListener('resize', function () { drop(); layout(); });
  d.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  translate();
  if (I) I.aoMudar(translate);
  if (window.BolinhoNav) window.BolinhoNav.iniciar({ jogo: GAME, cuidarDoVoltar: true,
    noInicio: function () { return screen === 'pick' || screen === 'load'; },
    irParaInicio: function () { if (screen !== 'load') go('pick'); } });

  hair.start(stage, D.clients, {
    ready: function () {
      var n = 0;                                           // a client whose paintings did not come is not offered
      [].forEach.call(cards.children, function (b) { b.hidden = !hair.has(b.getAttribute('data-client')); if (!b.hidden) n++; });
      if (!n) { d.body.classList.add('failed'); return; }  // nobody to show: the wheel gives way to the button to try again
      dressed(); go('pick'); if (window.__studio) window.__studio.ready = true;
      mute.hidden = !sounds;                               // a device without audio has no sound button
      if (sounds) sounds.carregar().then(function () { loaded = true; }); else loaded = true;   // after the paintings: no screen waits for the sounds
      if (basin) basin.start(stage, $('sink'), D.clients, WASH.tools, {   // and the paintings of the basin after them: its button waits for them
        loaded: function () { if (screen === 'salon') show(); },
        change: lather,
        work: function (id) { var o = sud(id); if (o) play(o.sound, o.gap); },
        clean: function () { play(WASH.clean); }
      });
      // and the other sides of the clients, each one by itself: the button that turns the head waits for the side only
      (function (rest) {
        var left = rest.length;
        settled = !left;
        rest.forEach(function (v) { hair.views([v], function () { settled = !--left; if (screen === 'salon') show(); }); });
      })(VIEWS.filter(function (v) { return !v.flip; }));
    },
    change: function () {
      var now = phase();
      $('undo').disabled = !hair.undoable(); learnt();
      if (screen !== 'salon' || now === mode) return;      // braids came or went: the drawer is another one, and a tool that is not in it goes back
      if (tool && !fits(item(tool), now)) hold(null); else show();
    },
    did: did,
    wet: function (v) { box.classList.toggle('wet', v > 0); box.style.setProperty('--wet', v.toFixed(3)); },   // only the hair gets darker (studio.css)
    tidy: function (glad) { hold(null); if (glad) play(SND.tidy); }   // the comb goes back and the drawer shows the tools for tidy hair; the comb's work is celebrated
  }, D.dyes);
  if (D.dyes && D.dyes.length) choose(D.dyes[0].id);

  // for the tests (peluqueria/teste/estudio-pagina.test.js): the address has ?teste
  if (/[?&]teste\b/.test(location.search)) window.__studio = {
    ready: false,
    screen: function () { return screen; },
    go: go,
    clients: function () { return D.clients.map(function (c) { return c.id; }); },
    views: function () { return { settled: settled, ids: VIEWS.filter(function (v) { return hair.has(v.id); }).map(function (v) { return v.id; }) }; },
    // the reveal: who is on the screen, the sides of the walk, whether it still walks, and the photos pinned
    tour: function () { return { at: facing(), list: tour.list.slice(), walking: !!tour.timer, pinned: [].map.call(snaps.children, function (b) { return b.getAttribute('data-side'); }), on: [].filter.call(snaps.children, function (b) { return b.classList.contains('on'); }).map(function (b) { return b.getAttribute('data-side'); }) }; },
    toward: hair.toward, sides: hair.sides,
    who: hair.who, tool: function () { return tool; }, face: hair.face, undoable: hair.undoable, busy: hair.busy,
    wash: function (x, y) { return basin.state(x, y); }, sink: function (x, y) { return basin.at(x, y); },
    plait: hair.plait,
    at: hair.at, count: hair.count, alpha: hair.alpha, stats: hair.stats, messy: hair.messy, mess: hair.mess, asks: hair.asks, knots: hair.knots, tidy: hair.tidy, wet: hair.wet, dye: hair.dye, dyed: hair.dyed,
    // what sounded since the page opened (a sound that goes on: '+name' when it starts, '-name' when it stops), what is on, and what the piece says
    sound: function () { return { loaded: loaded, heard: heard.slice(), on: Object.keys(going), muted: !!sounds && sounds.mudo(), info: sounds ? sounds.diagnostico() : null }; }
  };
})();
