/* Purpurina Nova Era: the screen of the phone (spec: docs/specs/purpurina-celular.md, RN-5 to RN-8).
   The phone fills the screen; below it (or beside it) are the models, the cases, the stickers, the wallpapers and the rings. Everything on the phone answers to the finger.
   What it looks like and what can be touched comes from phone.js; the sounds, from som.js; the look and the history of the screens stay in app.js.
   PurpurinaPhoneScreen.open({ look(), change(part), done(), t, N, note(text), from: [x, y, w, h] or null, art: promise, face(): promise, calm, tv }), close(), relang(), state(), frame(ms). */
(function (root) {
  'use strict';
  const T = root.PurpurinaPhone, $ = id => document.getElementById(id), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), soft = x => x * x * (3 - 2 * x), by = (l, id) => l.find(x => x.id === id);
  const NONE = { model: ['Sem celular', 'No phone', 'Sin móvil'], case: ['Sem capinha', 'No case', 'Sin funda'] };
  const TABS = [
    { id: 'model', icon: '📱', name: ['Modelo', 'Model', 'Modelo'], key: 'phone', list: T.MODELS, color: 'phoneColor', back: 0 }, { id: 'case', icon: '🐰', name: ['Capinha', 'Case', 'Funda'], key: 'phoneCase', list: T.CASES, color: 'caseColor', back: 1 }, { id: 'name', icon: '✍️', name: ['Nome', 'Name', 'Nombre'], color: 'nameColor', back: 1 },
    { id: 'stickers', icon: '🦄', name: ['Adesivos', 'Stickers', 'Pegatinas'], list: T.STICKERS, back: 1 }, { id: 'wall', icon: '⚡', name: ['Fundo', 'Wallpaper', 'Fondo'], key: 'wall', list: T.WALLS, back: 0 }, { id: 'ring', icon: '🎵', name: ['Toque', 'Ringtone', 'Tono'], key: 'ring', list: T.RINGS, back: 0 }
  ];
  // the names of what can be touched on the phone
  const KEYS = { call: ['Ligar', 'Call', 'Llamar'], end: ['Desligar', 'Hang up', 'Colgar'], nav: ['Tocar a música', 'Play the tune', 'Reproducir el tono'], dial: ['Telefone', 'Dial', 'Teléfono'], music: ['Música', 'Music', 'Música'], camera: ['Câmera', 'Camera', 'Cámara'], home: ['Tela de início do celular', 'Phone home screen', 'Pantalla de inicio del móvil'], shot: ['Tirar foto', 'Take a photo', 'Hacer una foto'], play: ['Tocar ou parar', 'Play or stop', 'Reproducir o parar'], nameMove: ['Mudar o nome de lugar', 'Move the name', 'Cambiar el nombre de sitio'], nameTilt: ['Inclinar o nome', 'Tilt the name', 'Inclinar el nombre'] };
  // the Name tab (RN-20 to RN-22): what the field and the bin say, the hint under them, and the five places the keyboard takes the name to
  const WRITE = ['Escreva o nome', 'Write the name', 'Escribe el nombre'], WIPE = ['Apagar o nome', 'Erase the name', 'Borrar el nombre'], HOW = ['Arraste o nome para mudar de lugar. Gire a bolinha ↻ para inclinar.', 'Drag the name to move it. Turn the little ball ↻ to tilt it.', 'Arrastra el nombre para cambiarlo de sitio. Gira la bolita ↻ para inclinarlo.'], FIRST = ['Escreva um nome: ele aparece atrás do celular.', 'Write a name: it shows on the back of the phone.', 'Escribe un nombre: aparece detrás del móvil.'], PLACES = [[0.5, 0.43], [0.5, 0.62], [0.5, 0.86], [0.31, 0.71], [0.69, 0.3]];
  let O = null, Som = null, art = null, face = null, tab = 'model', playing = false, app = 'home', typed = '', calling = false, ringing = false, down = null, flash = 0;
  // turn: 0 front, 1 back; fold: 0 closed, 1 open; to = where they are going. now = [x, y, scale] of the phone on the screen, that glides to where it should be
  let turn = 0, turnTo = 0, fold = 1, foldTo = 1, now = null, goal = null, last = 0, clock = 0, run = 0, view = { w: 0, h: 0, d: 1 }, hold = null, keys = '', grab = null, end = 0;   // grab: the name under the finger ({ kind: 'move' or 'tilt', at: where it is going }); end: at which of its four ends the little ball is
  const e = () => O.look(), model = () => by(T.MODELS, e().phone) || T.MODELS[0], me = () => { const l = e(); return l.phone === 'none' ? { ...l, phone: T.MODELS[0].id } : l; }, N = x => O.N(x), say = n => O.t(...n);

  // ---------- where the phone goes: as big as fits, never under the 🏠 🚪 bar ----------
  function shape() { const s = me(), m = model(), up = T.above(s), [x, y, w, h] = T.bounds(s, soft(fold), soft(turn)), side = s.phoneCase === 'dino' ? 13 : 3; return { x: x - side, y: y - up, w: w + 2 * side, h: h + up + 3, m }; }
  function area() {
    const r = $('phoneArea').getBoundingClientRect(), bar = document.querySelector('.bolinho-nav'), n = bar && !bar.hidden && document.documentElement.classList.contains('bn-nav') ? bar.getBoundingClientRect() : null, full = [r.left, r.top, r.width, r.height]; if (!n || n.bottom <= r.top || n.right <= r.left) return [full];
    return [[n.right + 4, r.top, r.right - n.right - 4, r.height], [r.left, n.bottom + 4, r.width, r.bottom - n.bottom - 4]];   // beside the bar or below it
  }
  function place() { const b = shape(); let best = null; for (const a of area()) { const k = Math.min((a[2] - 8) / b.w, (a[3] - 8) / b.h); if (!best || k > best.k) best = { a, k }; } const { a, k } = best; return { area: a, k, x: a[0] + (a[2] - b.w * k) / 2 - b.x * k, y: a[1] + (a[3] - b.h * k) / 2 - b.y * k }; }
  const boxOf = (p, b) => [p.x + b.x * p.k, p.y + b.y * p.k, b.w * p.k, b.h * p.k];

  // ---------- each frame ----------
  function towards(v, to, d) { return v < to ? Math.min(to, v + d) : Math.max(to, v - d); }
  function still() { return turn === turnTo && fold === foldTo && !!goal && Math.abs(now.x - goal.x) + Math.abs(now.y - goal.y) + 150 * Math.abs(now.k - goal.k) < 1; }
  function frame(ms) {
    if (!O) return; const d = clamp((ms - last) / 1000 || 0, 0, 0.1); last = ms; clock += O.calm ? 0 : d; turn = O.calm ? turnTo : towards(turn, turnTo, d / 0.5); fold = O.calm ? foldTo : towards(fold, foldTo, d / 0.5); flash = Math.max(0, flash - d * 2.5);
    goal = place(); if (!now || O.calm) now = { ...goal }; const u = 1 - Math.exp(-d * 11); for (const q of ['x', 'y', 'k']) now[q] += (goal[q] - now[q]) * u; if (still()) now = { ...goal };
    const c = $('phoneStage'), w = innerWidth, h = innerHeight, dpr = Math.min(root.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (w * h))); if (view.w !== w || view.h !== h || view.d !== dpr) { view = { w, h, d: dpr }; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d'), k = now.k * dpr, s = me(), b = shape(), shake = ringing && !O.calm ? Math.sin(ms / 26) * 0.012 : 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    // a soft shadow under it
    const [X, Y, W, H] = boxOf(now, b).map(v => v * dpr), cx = X + W / 2, cy = Y + H; g.save(); g.translate(cx, cy - H * 0.02); g.scale(1, 0.09); const q = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.62); q.addColorStop(0, 'rgba(70,25,95,.34)'); q.addColorStop(1, 'rgba(70,25,95,0)'); g.fillStyle = q; g.fillRect(-W, -W, 2 * W, 2 * W); g.restore();
    g.translate(cx, Y + H / 2); g.rotate(shake); g.translate(-cx, -(Y + H / 2)); g.translate(now.x * dpr, now.y * dpr); g.scale(k, k);
    T.draw(g, hold ? { ...s, stickers: hold.list } : grab ? { ...s, nameAt: grab.at } : s, { turn: soft(turn), open: soft(fold), t: clock + 1.2, app: model().keys ? 'home' : app, typed, down, face, ringing, calling, name: N(by(T.RINGS, s.ring)), flash, art, held: hold ? hold.i : null, naming: naming() ? (w => w ? w.local : true)(written()) : null });
    touchables();
  }
  function loop(ms) { if (!O) return; run = root.requestAnimationFrame(loop); if (document.hidden) { last = ms; return; } if (still() && !hold && !grab && ms - last < 30) return; frame(ms); }   // at rest 30 pictures a second are enough

  // ---------- what can be touched: a see-through button over each key, so the finger, the mouse, the keyboard and the remote do the same ----------
  function touchables() {
    const box = $('phoneKeys'), n = still() && !grab ? written() : null, l = n ? [{ id: 'nameMove', box: [n.x - Math.min(n.w, 30) / 2, n.y - n.size / 2, Math.min(n.w, 30), n.size] }, { id: 'nameTilt', box: [n.bx - 6, n.by - 6, 12, 12] }] : still() ? T.spots(me(), { turn, open: fold, app }) : [], id = O.t('p', 'e', 's') + l.map(x => x.id).join(); if (id !== keys) {
      keys = id; const on = box.contains(document.activeElement) ? document.activeElement.dataset.id : null; box.innerHTML = ''; for (const x of l) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = x.id; b.className = 'phone-key'; b.setAttribute('aria-label', KEYS[x.id] ? say(KEYS[x.id]) : x.id); if (x.id.startsWith('name')) b.style.pointerEvents = 'none'; b.addEventListener('pointerdown', () => { b.dataset.done = '1'; press(x.id); }); b.addEventListener('click', () => { if (b.dataset.done) delete b.dataset.done; else press(x.id); }); box.appendChild(b); }
      if (on) { const b = [...box.children].find(x => x.dataset.id === on) || box.firstChild; if (b) b.focus(); } }
    l.forEach((x, i) => { const st = box.children[i].style, [a, b, c, d] = x.box, big = Math.max(0, 40 / now.k - d) / 2 * (x.id === 'home' ? 1 : 0), put = [now.x + a * now.k, now.y + (b - big) * now.k, c * now.k, (d + big) * now.k].map(v => v.toFixed(1) + 'px'); if (st.left !== put[0] || st.top !== put[1] || st.width !== put[2] || st.height !== put[3]) { st.left = put[0]; st.top = put[1]; st.width = put[2]; st.height = put[3]; } });
  }
  let up = 0; function press(id) {
    down = id; clearTimeout(up); up = setTimeout(() => { down = null; }, 150);
    if (id === 'nameMove' || id === 'nameTilt') { const q = T.spot(e().nameAt); if (id === 'nameTilt') q.a += 15; else { let near = 0; PLACES.forEach((p, i) => { if (Math.hypot(p[0] - q.x, p[1] - q.y) < Math.hypot(PLACES[near][0] - q.x, PLACES[near][1] - q.y)) near = i; }); [q.x, q.y] = PLACES[(near + 1) % PLACES.length]; } Som.tocar('aba'); O.change({ nameAt: T.code(q) }); return; }   // with the keyboard: the next place, or 15 degrees more
    if (id.length === 1) { quiet(); Som.key(id, !!model().keys); typed = (typed + id).slice(-11); return; }
    if (id === 'call') { const go = () => { calling = false; }; Som.call(go); calling = true; ringing = false; return; }
    if (id === 'play' || id === 'nav') { if (ringing) quiet(); else sing(); return; }
    if (id === 'shot') { flash = 1; Som.tocar('foto'); return; }
    quiet(); Som.key(id); if (id === 'end') { typed = ''; return; } app = id; if (id === 'camera' && !face) O.face().then(c => { face = c; }, () => { /* without the picture: the wallpaper */ });
  }
  function quiet() { Som.unring(); calling = ringing = false; }
  function sing() { quiet(); Som.ring(e().ring, () => { ringing = false; }); ringing = true; }

  // ---------- the stickers under the finger; a swipe on the phone turns it over ----------
  const spotOf = (x, y) => [(x - now.x) / now.k, (y - now.y) / now.k], sheet = () => T.sheet(model()), backs = () => turn === 1 && (fold === 1 || model().fold !== 'up');
  const onScreen = q => { const [x, y, w, h] = sheet(); return [now.x + (x + q.x * w) * now.k, now.y + (y + q.y * h) * now.k]; };
  // the name on the back, while its tab is open: where it is on the screen, and its little ball (bx, by, in millimetres; ball, on the screen)
  // Its ball is at the end of the name, or at the other end, or over or under its middle: the first of them that is within reach (CA-60: never out of the screen nor under the options). It stays where it is while it has room
  const naming = () => !!O && tab === 'name' && !playing, ENDS = [0, Math.PI, -Math.PI / 2, Math.PI / 2];
  function written() {
    if (!naming() || !backs()) return null; const s = grab ? { ...me(), nameAt: grab.at } : me(), n = T.label(s); if (!n) return null; const [ax, ay, aw, ah] = (goal || place()).area;
    const all = ENDS.map((turn, i) => { const r = (i < 2 ? n.w / 2 : n.size * 0.58) + T.NAME.ball, local = [Math.cos(turn) * r, Math.sin(turn) * r], bx = n.x + Math.cos(n.a + turn) * r, by = n.y + Math.sin(n.a + turn) * r, ball = [now.x + bx * now.k, now.y + by * now.k]; return { turn, local, bx, by, ball, room: Math.min(ball[0] - ax, ax + aw - ball[0], ball[1] - ay, ay + ah - ball[1]) }; });
    if (!grab && all[end].room < 14) { const free = all.findIndex(q => q.room >= 30); end = free >= 0 ? free : all.indexOf(all.reduce((a, b) => b.room > a.room ? b : a)); }   // it only leaves an end that is almost out, and goes to one with room to spare: it does not hop about
    return { ...n, ...all[end], at: [now.x + n.x * now.k, now.y + n.y * now.k] };
  }
  let swipe = null; function start(ev) {
    if (!still()) return; const x = ev.clientX, y = ev.clientY, l = T.read(e().stickers); let i = -1; const n = written();
    if (n) { const dx = x - n.at[0], dy = y - n.at[1], along = (dx * Math.cos(n.a) + dy * Math.sin(n.a)) / now.k, across = (dy * Math.cos(n.a) - dx * Math.sin(n.a)) / now.k, kind = Math.hypot(x - n.ball[0], y - n.ball[1]) < Math.max(22, 8 * now.k) ? 'tilt' : Math.abs(along) < n.w / 2 + 5 && Math.abs(across) < Math.max(n.size * 0.7, 22 / now.k) ? 'move' : ''; if (kind) { $('phoneStage').setPointerCapture(ev.pointerId); grab = { kind, at: e().nameAt, dx, dy }; Som.tocar('aba'); return; } }
    if (backs() && tab !== 'name') l.forEach((q, j) => { const [a, b] = onScreen(q); if (Math.hypot(a - x, b - y) < Math.max(22, T.SIZE * 0.55 * now.k)) i = j; }); $('phoneStage').setPointerCapture(ev.pointerId);
    if (i < 0) { swipe = [x, y]; return; } const q = l.splice(i, 1)[0], [a, b] = onScreen(q); l.push(q); hold = { list: l, i: l.length - 1, dx: a - x, dy: b - y, moved: false }; Som.tocar('aba');   // the one that is held goes to the top
  }
  function drag(ev) {
    if (grab) { const q = T.spot(grab.at), [sx, sy, sw, sh] = sheet(); if (grab.kind === 'move') { const [a, b] = spotOf(ev.clientX - grab.dx, ev.clientY - grab.dy); q.x = (a - sx) / sw; q.y = Math.max(T.ceiling(model()), (b - sy) / sh); } else { const w = written(); if (!w) return; q.a = (Math.atan2(ev.clientY - w.at[1], ev.clientX - w.at[0]) - w.turn) * 180 / Math.PI; } grab.at = T.code(q); return; }
    if (!hold) return; const [x, y, w, h] = sheet(), [a, b] = spotOf(ev.clientX + hold.dx, ev.clientY + hold.dy), q = hold.list[hold.i]; q.x = (a - x) / w; q.y = (b - y) / h; hold.moved = true; }
  function drop(ev) {
    if (grab) { const at = grab.at; grab = null; if (at !== e().nameAt) O.change({ nameAt: at }); return; }
    if (swipe) { const dx = ev.clientX - swipe[0]; if (ev.type === 'pointerup' && Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(ev.clientY - swipe[1])) over(); swipe = null; return; } if (!hold) return;
    const q = hold.list[hold.i], [x, y, w, h] = sheet(), a = x + q.x * w, b = y + q.y * h, m = model(), W = m.fold === 'side' ? m.w / 2 : m.w, out = a < -4 || a > W + 4 || b < y - 13 || b > m.h + 4, l = hold.list; if (out) { l.splice(hold.i, 1); Som.tocar('desfazer'); } hold = null; O.change({ stickers: T.write(l) }); mark();
  }
  // a new one goes to the emptiest place
  function stick(n) {
    const l = T.read(e().stickers); if (l.length >= T.MOST) { O.note(O.t('Já tem 8 adesivos. Tire um para colar outro.', 'There are already 8 stickers. Take one off to add another.', 'Ya hay 8 pegatinas. Quita una para poner otra.')); return; } const [, , w, h] = sheet(); let best = null;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const q = { n, x: 0.12 + 0.19 * i, y: 0.96 - 0.1 * j }, far = Math.min(60, ...l.map(p => Math.hypot((p.x - q.x) * w, (p.y - q.y) * h))) - (q.y < 0.4 ? 26 : 0) - 8 * Math.abs(q.x - 0.5) - 6 * Math.abs(q.y - 0.72); if (!best || far > best.far) best = { far, q }; }
    l.push(best.q); Som.tocar('brilho'); O.change({ stickers: T.write(l) }); mark();
  }

  // ---------- the buttons ----------
  function button(cls, id, name) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.id = id; b.setAttribute('aria-label', name); b.title = name; return b; }
  // a small picture of the phone, whole and centred
  function picture(s, side, size, sheet) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = size || 150; const m = by(T.MODELS, s.phone), open = side ? m.fold === 'side' ? 0 : 1 : T.open(m), up = T.above(s), [x, y, w, h] = T.bounds(s, open, side), k = c.width * 0.9 / (h + up + 4); g.translate(c.width / 2 - (x + w / 2) * k, c.height * 0.05 + (up - y + 1) * k); g.scale(k, k); T.draw(g, s, { turn: side, open, t: 1.2, art: sheet || art }); return c;
  }
  function drawTabs() { const box = $('phoneTabs'); box.innerHTML = ''; for (const o of TABS) { const b = button('grupo-bt', o.id, N(o)), i = document.createElement('span'), n = document.createElement('span'); b.setAttribute('role', 'tab'); i.className = 'i'; i.textContent = o.icon; n.className = 't'; n.textContent = N(o); b.appendChild(i); b.appendChild(n); b.addEventListener('click', () => { Som.tocar('aba'); show(o.id); }); box.appendChild(b); } }
  function drawOptions() {
    const o = by(TABS, tab), box = $('phoneOptions'), dots = $('phoneColors'), at = box.contains(document.activeElement) ? document.activeElement.dataset.id : null, was = box.dataset.tab === tab ? [box.scrollLeft, box.scrollTop] : [0, 0]; box.innerHTML = dots.innerHTML = ''; box.dataset.tab = tab; box.className = 'options phone ' + tab;
    if (tab === 'name') {   // a field to write in, and a bin beside it; the colours above are the colour of the name
      const row = document.createElement('div'), field = document.createElement('input'), bin = button('mini', 'btNameTrash', say(WIPE)), tip = document.createElement('p'), wrote = ev => { const raw = field.value, v = T.nameOf(raw, true); if (v !== raw && !(ev && ev.isComposing)) { const at = Math.min(v.length, T.nameOf(raw.slice(0, field.selectionStart == null ? raw.length : field.selectionStart), true).length); field.value = v; field.setSelectionRange(at, at); } O.change({ caseName: T.nameOf(v) }); mark(); };   // a word that the keyboard is still building is left alone in the field, and already shows on the phone; the place of writing stays where it was
      row.className = 'name-row'; field.id = 'phoneName'; field.type = 'text'; field.autocomplete = 'off'; field.spellcheck = false; field.enterKeyHint = 'done'; field.setAttribute('autocapitalize', 'words'); field.placeholder = say(WRITE); field.setAttribute('aria-label', say(WRITE)); field.value = e().caseName; bin.id = 'btNameTrash'; bin.textContent = '🗑'; tip.id = 'phoneNameTip'; tip.className = 'name-tip';
      field.addEventListener('input', wrote); field.addEventListener('compositionend', () => wrote()); field.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); (bin.hidden ? $('btPhoneDone') : bin).focus(); } });   // Enter: done writing. The focus goes to a button, so the keyboard of a phone closes and the arrows of a remote go on
      bin.addEventListener('click', () => { Som.tocar('desfazer'); field.value = ''; O.change({ caseName: '' }); mark(); field.focus(); }); row.appendChild(field); row.appendChild(bin); box.appendChild(row); box.appendChild(tip);
    } else for (const x of (NONE[tab] ? [{ id: 'none', name: NONE[tab] }] : []).concat(o.list)) {
      const b = button('op-bt', x.id, N(x)), p = document.createElement('span'), s = me(); p.className = 'item'; let c = null;
      if (x.id === 'none' && tab === 'model') p.innerHTML = '<b>🚫</b>'; else if (tab === 'ring') { const i = document.createElement('b'); i.textContent = x.icon; p.appendChild(i); } else if (tab === 'model') c = picture({ ...s, phone: x.id }, 0); else if (tab === 'case') c = picture({ ...s, phoneCase: x.id, stickers: '', caseName: '' }, 1);
      else { c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d'); if (tab === 'stickers') T.sticker(g, art, T.STICKERS.indexOf(x), 60, 60, 112); else T.wall(x.id, g, 120, 120, 1.2, art); if (tab === 'wall') p.className = 'item whole'; }
      if (c) p.appendChild(c); b.appendChild(p); b.addEventListener('click', () => choose(x)); box.appendChild(b);
    }
    if (o.color) for (const x of T.COLORS) { const b = button('cor-bt', x.id, N(x)); b.style.background = x.color; b.addEventListener('click', () => { Som.tocar('pincel'); O.change({ [o.color]: x.id }); drawOptions(); const q = [...dots.children].find(z => z.dataset.id === x.id); if (q) q.focus(); }); dots.appendChild(b); }
    box.scrollLeft = was[0]; box.scrollTop = was[1]; if (at) { const b = [...box.children].find(x => x.dataset.id === at); if (b) b.focus(); } mark();
  }
  function mark() {
    const o = by(TABS, tab), s = e(), m = model(), set = (id, icon, name, show) => { const b = $(id); b.textContent = icon; b.setAttribute('aria-label', say(name)); b.title = say(name); b.hidden = show === false; };
    for (const b of $('phoneTabs').children) b.setAttribute('aria-selected', String(b.dataset.id === tab)); if (o.key) for (const b of $('phoneOptions').children) b.setAttribute('aria-pressed', String(s[o.key] === b.dataset.id)); if (o.color) for (const b of $('phoneColors').children) b.setAttribute('aria-pressed', String(s[o.color] === b.dataset.id));
    if (tab === 'name' && $('btNameTrash')) { $('btNameTrash').hidden = !s.caseName; $('phoneNameTip').textContent = say(s.caseName ? HOW : FIRST); }
    $('phoneColors').hidden = !o.color || tab === 'case' && s.phoneCase === 'none'; $('phonePanel').hidden = playing; $('celular').classList.toggle('playing', playing);
    set('btPhoneTurn', '🔄', ['Virar', 'Turn over', 'Girar']); set('btPhoneOpen', foldTo ? '📕' : '📖', foldTo ? ['Fechar', 'Close', 'Cerrar'] : ['Abrir', 'Open', 'Abrir'], !!m.fold); set('btPhonePlay', playing ? '🎨' : '👆', playing ? ['Enfeitar', 'Decorate', 'Decorar'] : ['Brincar', 'Play', 'Jugar']); set('btPhoneDone', '✔', ['Pronto', 'Done', 'Listo']); set('btPhoneTrash', '🗑', ['Tirar o adesivo', 'Take the sticker off', 'Quitar la pegatina'], !playing && tab === 'stickers' && !!s.stickers);
  }
  function sideOf(back) { turnTo = back ? 1 : 0; }
  function over() { Som.tocar('aba'); sideOf(!turnTo); quiet(); }
  // an open tab shows the side that it changes
  function show(id) { tab = id; const m = model(); quiet(); app = 'home'; sideOf(by(TABS, id).back); if ((id === 'stickers' || id === 'name') && m.fold === 'up') foldTo = 1; if (id === 'name') T.font(); drawOptions(); $('phoneOptions').scrollLeft = $('phoneOptions').scrollTop = 0; }
  function choose(x) {
    if (tab === 'stickers') { sideOf(1); if (model().fold === 'up') foldTo = 1; stick(T.STICKERS.indexOf(x)); return; }
    if (tab === 'model' && x.id === 'none') { Som.tocar('desfazer'); O.change({ phone: 'none' }); O.done(); return; }
    const o = by(TABS, tab); sideOf(o.back); if (tab === 'ring') { const same = e().ring === x.id && ringing; O.change({ ring: x.id }); if (same) quiet(); else { app = 'music'; sing(); } mark(); return; }
    Som.tocar(tab === 'wall' ? 'brilho' : 'roupa'); O.change({ [o.key]: x.id }); if (tab === 'model') { quiet(); typed = ''; app = 'home'; foldTo = fold = T.open(model()); } mark();
  }
  function on(id, fn) { $(id).addEventListener('click', () => { if (O) fn(); }); }
  on('btPhoneTurn', over); on('btPhoneOpen', () => { Som.tocar('clique'); quiet(); foldTo = foldTo ? 0 : 1; mark(); }); on('btPhoneDone', () => { Som.tocar('coracao'); O.done(); });
  on('btPhonePlay', () => { Som.tocar('aba'); playing = !playing; if (playing) { sideOf(0); foldTo = 1; } mark(); }); on('btPhoneTrash', () => { const l = T.read(e().stickers); l.pop(); Som.tocar('desfazer'); O.change({ stickers: T.write(l) }); mark(); if ($('btPhoneTrash').hidden) $('phoneOptions').firstChild.focus(); });
  const stage = $('phoneStage'); stage.addEventListener('pointerdown', ev => { if (O) start(ev); }); stage.addEventListener('pointermove', drag); stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
  document.addEventListener('keydown', ev => { if (!O || !/^[0-9*#]$/.test(ev.key || '') || ev.ctrlKey || ev.altKey || ev.metaKey || ev.target && ev.target.id === 'phoneName') return; if (turnTo || !foldTo && model().fold) return; if (!model().keys) app = 'dial'; press(ev.key); });   // the numbers of the remote or of the keyboard

  function open(o) {
    O = o; Som = root.PurpurinaSom; tab = 'model'; playing = false; app = 'home'; typed = ''; calling = ringing = false; hold = swipe = down = grab = null; end = 0; face = null; keys = ''; turn = turnTo = 0; fold = foldTo = T.open(model()); last = root.performance.now(); now = null; $('phoneKeys').innerHTML = '';
    drawTabs(); drawOptions(); goal = place(); if (o.from && !o.calm) { const b = shape(), k = o.from[3] * 0.9 / b.h; now = { k, x: o.from[0] + o.from[2] / 2 - (b.x + b.w / 2) * k, y: o.from[1] + o.from[3] / 2 - (b.y + b.h / 2) * k }; }   // it grows from the place where it was touched
    frame(last); run = root.requestAnimationFrame(loop); o.art.then(a => { art = a; if (O === o) drawOptions(); }, () => { /* no internet: the stickers do not show, the rest works */ });
  }
  function close() { if (!O) return; quiet(); root.cancelAnimationFrame(run); O = null; $('phoneKeys').innerHTML = ''; keys = ''; }
  root.PurpurinaPhoneScreen = {
    open, close, picture, frame, relang: () => { if (O) { drawTabs(); drawOptions(); } },
    state: () => O ? { open: true, still: (goal = place(), still()), turn, fold, tab, playing, app, typed, calling, ringing, face: !!face, box: boxOf(now, shape()), area: goal.area, stickers: T.read(e().stickers).map(onScreen), name: (n => n ? { at: n.at, ball: n.ball, end } : null)(written()) } : { open: false, ringing: false }
  };
})(window);
