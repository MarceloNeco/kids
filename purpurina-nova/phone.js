/* Purpurina Nova Era: the phone, an accessory (spec: docs/specs/purpurina-celular.md).
   The lists (models, colours, cases, stickers, wallpapers, rings) and the drawing, all made by code but the stickers (painted/phone-stickers.webp).
   No brand, no logo, no ring of a real phone: only shapes of our own. No screen of the game here: that is phone-screen.js.
   Measures in millimetres. Every phone is drawn open, in the box 0, 0, w, h of its model; what folds or slides is moved from there.
   s = the phone part of a look { phone, phoneColor, phoneCase, caseColor, stickers, wall, ring, caseName, nameAt, nameColor }.
   PurpurinaPhone.draw(ctx, s, { turn: 0 = front to 1 = back, open: 0 to 1, t: seconds, app, typed, down, face, ringing, art }) draws it; spots(s, o) = what can be touched there. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), by = (l, id) => l.find(x => x.id === id);
  // ---------- the lists ----------
  // screen and keys: [x, y, w, h]; fold: 'up' (two halves, the hinge in the middle), 'side' (like a book), 'slide'. pad = where the stickers go, on the back
  const MODELS = [
    { id: 'smooth', name: ['Tela inteira redondinho', 'All-screen, round', 'Todo pantalla redondeado'], w: 74, h: 152, r: 15, screen: [3, 3, 68, 146, 12.5], hole: 'pill', cams: 'duo' },
    { id: 'straight', name: ['Tela inteira retinho', 'All-screen, straight', 'Todo pantalla recto'], w: 77, h: 160, r: 6, screen: [2.4, 2.6, 72.2, 154.8, 4.5], hole: 'dot', cams: 'trio' },
    { id: 'maxi', name: ['Telona gigante', 'Giant screen', 'Pantalla gigante'], w: 102, h: 168, r: 11, screen: [4, 5, 94, 158, 7], hole: 'dot', cams: 'quad' },
    { id: 'mini', name: ['Pequeno com botão', 'Small with a button', 'Pequeño con botón'], w: 60, h: 122, r: 11, screen: [4, 17, 52, 85, 1.5], home: true, cams: 'one' },
    { id: 'fold', name: ['Abre como livro', 'Opens like a book', 'Se abre como un libro'], w: 144, h: 152, r: 9, fold: 'side', screen: [3, 3, 138, 146, 6], hole: 'dot', cams: 'trio' },
    { id: 'flip', name: ['Dobra no meio', 'Folds in half', 'Se dobla por la mitad'], w: 74, h: 162, r: 12, fold: 'up', screen: [3, 3, 68, 156, 9.5], hole: 'dot', cams: 'cover' },
    { id: 'shell', name: ['Flip com antena', 'Flip phone with antenna', 'De tapa con antena'], w: 58, h: 172, r: 14, fold: 'up', screen: [9, 22, 40, 50, 2.5], keys: [7, 93, 44, 69], antenna: [48, 24, 5], cams: 'clock', color: true },
    { id: 'slide', name: ['Desliza e tem teclas', 'Slides open, with keys', 'Se desliza y tiene teclas'], w: 56, h: 154, r: 11, fold: 'slide', rise: 46, screen: [5, 11, 46, 72, 2.5], keys: [4, 111, 48, 40], cams: 'one', color: true },
    { id: 'classic', name: ['Clássico de teclas', 'Classic with keys', 'Clásico de teclas'], w: 56, h: 128, r: 20, screen: [9, 17, 38, 37, 2.5], keys: [6, 60, 44, 60], cams: 'one', color: true },
    { id: 'brick', name: ['Tijolão com antena', 'Brick with antenna', 'Ladrillo con antena'], w: 64, h: 152, r: 9, screen: [11, 24, 42, 25, 2], keys: [8, 58, 48, 76], antenna: [46, 48, 8], cams: 'none', mono: true }
  ];
  const COLORS = [
    { id: 'pink', color: '#f58bbd', name: ['Rosa', 'Pink', 'Rosa'] }, { id: 'lilac', color: '#b796ee', name: ['Lilás', 'Lilac', 'Lila'] }, { id: 'sky', color: '#7cc0f2', name: ['Azul', 'Blue', 'Azul'] }, { id: 'mint', color: '#7fd9bd', name: ['Verde', 'Green', 'Verde'] },
    { id: 'yellow', color: '#fbd45f', name: ['Amarelo', 'Yellow', 'Amarillo'] }, { id: 'red', color: '#e8485f', name: ['Vermelho', 'Red', 'Rojo'] }, { id: 'white', color: '#f4f1f4', name: ['Branco', 'White', 'Blanco'] }, { id: 'black', color: '#3b3a47', name: ['Preto', 'Black', 'Negro'] },
    { id: 'gold', color: '#e3c08a', name: ['Dourado', 'Gold', 'Dorado'] }, { id: 'silver', color: '#c3c8d4', name: ['Prateado', 'Silver', 'Plateado'] }
  ];
  // the phone she takes out of her pocket for a selfie when her look has none (spec RN-34): light green, no case. Its colour is not in the list of Extras
  const POCKET = { phone: 'smooth', phoneColor: 'pocket', tint: '#b9ead0', phoneCase: 'none', caseColor: 'mint', wall: 'hearts', ring: 'purpurina', stickers: '', caseName: '', nameAt: '', nameColor: 'white' }, tint = s => s.tint || by(COLORS, s.phoneColor).color;
  const CASES = [
    { id: 'clear', name: ['Transparente com brilho', 'Clear with sparkles', 'Transparente con brillo'] }, { id: 'plain', name: ['Lisa', 'Plain', 'Lisa'] }, { id: 'glitter', name: ['Purpurina', 'Glitter', 'Purpurina'] }, { id: 'hearts', name: ['Corações', 'Hearts', 'Corazones'] },
    { id: 'bunny', name: ['Orelhas de coelho', 'Bunny ears', 'Orejas de conejo'] }, { id: 'cat', name: ['Orelhas de gatinho', 'Cat ears', 'Orejas de gatito'] }, { id: 'stripes', name: ['Listras', 'Stripes', 'Rayas'] }, { id: 'stars', name: ['Estrelas', 'Stars', 'Estrellas'] },
    { id: 'rainbow', name: ['Arco-íris', 'Rainbow', 'Arcoíris'] }, { id: 'dino', name: ['Dinossauro', 'Dinosaur', 'Dinosaurio'] }
  ];
  // the letter of each one is its place in the list (a, b, c...): never change the order, only add at the end
  const STICKERS = [['heart', 'Coração', 'Heart', 'Corazón'], ['star', 'Estrela', 'Star', 'Estrella'], ['rainbow', 'Arco-íris', 'Rainbow', 'Arcoíris'], ['unicorn', 'Unicórnio', 'Unicorn', 'Unicornio'], ['kitten', 'Gatinho', 'Kitten', 'Gatito'], ['puppy', 'Cachorrinho', 'Puppy', 'Perrito'], ['panda', 'Panda', 'Panda', 'Panda'], ['dino', 'Dinossauro', 'Dinosaur', 'Dinosaurio'],
    ['strawberry', 'Morango', 'Strawberry', 'Fresa'], ['cupcake', 'Bolinho', 'Cupcake', 'Magdalena'], ['icecream', 'Sorvete', 'Ice cream', 'Helado'], ['avocado', 'Abacate', 'Avocado', 'Aguacate'], ['butterfly', 'Borboleta', 'Butterfly', 'Mariposa'], ['ball', 'Bola', 'Ball', 'Balón'], ['rocket', 'Foguete', 'Rocket', 'Cohete'], ['bolt', 'Raio', 'Lightning bolt', 'Rayo']].map(([id, ...name]) => ({ id, name }));
  const WALLS = [
    { id: 'bolt', name: ['Raios', 'Lightning', 'Rayos'] }, { id: 'aurora', name: ['Luzes coloridas', 'Colorful lights', 'Luces de colores'] }, { id: 'lava', name: ['Bolhas de lava', 'Lava blobs', 'Burbujas de lava'] }, { id: 'galaxy', name: ['Galáxia', 'Galaxy', 'Galaxia'] },
    { id: 'hearts', name: ['Chuva de corações', 'Floating hearts', 'Lluvia de corazones'] }, { id: 'sky', name: ['Céu de arco-íris', 'Rainbow sky', 'Cielo de arcoíris'] }, { id: 'sea', name: ['Fundo do mar', 'Under the sea', 'Fondo del mar'] }, { id: 'pets', name: ['Bichinhos', 'Little animals', 'Animalitos'] },
    { id: 'disco', name: ['Discoteca', 'Disco', 'Discoteca'] }, { id: 'space', name: ['Foguetes', 'Rockets', 'Cohetes'] }
  ];
  // the sound of each one is in som.js
  const RINGS = [
    { id: 'purpurina', icon: '✨', name: ['Purpurina, a música', 'Purpurina, the song', 'Purpurina, la canción'] }, { id: 'confetti', icon: '🎉', name: ['Confetti Sky', 'Confetti Sky', 'Confetti Sky'] }, { id: 'party', icon: '💃', name: ['Baladinha', 'Dance party', 'Minidisco'] }, { id: 'box', icon: '🎠', name: ['Caixinha de música', 'Music box', 'Caja de música'] },
    { id: 'bell', icon: '☎️', name: ['Trim-trim antigo', 'Old ring-ring', 'Rin-rin antiguo'] }, { id: 'game', icon: '👾', name: ['Joguinho', 'Video game', 'Videojuego'] }, { id: 'marimba', icon: '🎹', name: ['Marimba', 'Marimba', 'Marimba'] }, { id: 'frog', icon: '🐸', name: ['Sapinho', 'Little frog', 'Ranita'] },
    { id: 'birds', icon: '🐦', name: ['Passarinhos', 'Little birds', 'Pajaritos'] }, { id: 'robot', icon: '🤖', name: ['Robô', 'Robot', 'Robot'] }
  ];
  const MOST = 8, CODE = /^(?:[a-p][0-9a-z]{2}){0,8}$/;
  // stickers = up to 8 of [letter, x, y], each place from 0 to 35 in base 36: a short text that fits in the look and in the message to the TV
  const read = v => Array.isArray(v) ? v : (CODE.test(v || '') ? (v || '').match(/.../g) || [] : []).map(q => ({ n: q.charCodeAt(0) - 97, x: parseInt(q[1], 36) / 35, y: parseInt(q[2], 36) / 35 }));
  const write = l => l.slice(0, MOST).map(q => String.fromCharCode(97 + q.n) + [q.x, q.y].map(v => Math.round(clamp(v, 0, 1) * 35).toString(36)).join('')).join('');

  // ---------- the name on the back of the case (spec RN-20 to RN-25) ----------
  // caseName = up to 12 letters, cleaned wherever it comes from. nameAt = four letters: where its middle is on the part of the back where things go (x and y, each from 0 to 35 in base 36)
  // and how tilted it is (two letters: half degrees, clockwise). The letter is Dancing Script (fontes/, with its license); until it comes, the letter of the game.
  // A new phone has it a little above the middle: in her hand the fingers cover the lower half of the back
  const NAME = { most: 12, at: 'hfji', size: 21, font: 'Dancing Script', ball: 11 }, AT = /^[0-9a-z]{4}$/;
  const nameOf = (v, typing) => { if (typeof v !== 'string') return ''; const t = [...v.normalize('NFKC').replace(/[^\p{L}\p{N} .!'-]/gu, '').replace(/ +/g, ' ').replace(/^ /, '')].slice(0, NAME.most).join(''); return typing ? t : t.trim(); };   // typing: the field while she writes, where a space at the end is the beginning of the next word
  const spot = v => { const q = typeof v === 'string' && AT.test(v) && parseInt(v.slice(2), 36) < 720 ? v : NAME.at; return { x: parseInt(q[0], 36) / 35, y: parseInt(q[1], 36) / 35, a: parseInt(q.slice(2), 36) / 2 }; };
  const code = q => [q.x, q.y].map(v => Math.round(clamp(v, 0, 1) * 35).toString(36)).join('') + ('0' + (Math.round(((q.a % 360) + 360) % 360 * 2) % 720).toString(36)).slice(-2);
  const lettering = size => '700 ' + size + 'px "' + NAME.font + '", Fredoka, cursive';
  let ruler = null, asked = null;
  const wide = (text, size) => { if (!ruler && typeof document !== 'undefined') ruler = document.createElement('canvas').getContext('2d'); if (!ruler) return text.length * size * 0.45; ruler.font = lettering(size); return ruler.measureText(text).width; };
  // the letter is asked for once, when a name is going to be drawn; true = it came. Without internet and not kept yet: the letter of the game, and it is asked again the next time
  const font = () => asked || (asked = typeof document === 'undefined' || !document.fonts ? Promise.resolve(false) : Promise.race([document.fonts.load(lettering(20)).then(l => l.length > 0, () => false), new Promise(done => setTimeout(done, 2500, false))]).then(ok => { if (!ok) asked = null; return ok; }));   // an answer that does not come does not hold her: after a while the phone is drawn with the letter of the game, and the right one enters when it arrives
  // the highest its middle goes (0 = the top of the part where things go): below the outer screen of the ones that fold and below the lenses of the giant one, where nothing of it would be seen
  const ceiling = m => { const [, y, , h] = sheet(m); return Math.max(0, ((m.cams === 'cover' ? 68 : m.cams === 'clock' ? 56 : m.cams === 'quad' ? 45 : 0) - y) / h); };
  // the name as it lies on the back, in millimetres: its middle, its size (the whole name always fits across the back), its width and its tilt
  function label(s) { const text = nameOf(s.caseName), m = by(MODELS, s.phone); if (!text || !m) return null; const [x, y, w, h] = sheet(m), q = spot(s.nameAt), full = wide(text, NAME.size), size = NAME.size * Math.min(1, w * 0.96 / full); return { text, size, w: full * size / NAME.size, x: x + q.x * w, y: y + Math.max(q.y, ceiling(m)) * h, a: q.a * Math.PI / 180 }; }

  // ---------- brushes ----------
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const tone = (c, k) => { const v = rgb(c).map(x => Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))); return `rgb(${v})`; };
  const light = c => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
  function box(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const fill = (g, c) => { g.fillStyle = c; g.fill(); }, disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); fill(g, c); };
  const grad = (g, x, y, x2, y2, l) => { const q = g.createLinearGradient(x, y, x2, y2); l.forEach(([k, c]) => q.addColorStop(k, c)); return q; }, glow = (g, x, y, r, l) => { const q = g.createRadialGradient(x, y, 0, x, y, r); l.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
  function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); g.closePath(); }
  function star(g, x, y, s, n, inner, turn) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2 + (turn || 0), r = i % 2 ? s * (inner || 0.45) : s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
  const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };   // always the same number for the same n

  // ---------- wallpapers that move: (g, w, h, t, art) ----------
  const sticker = (g, art, n, x, y, s, a) => { if (!art) return; const k = art.naturalWidth || art.width; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(art, n % 4 * k / 4, Math.floor(n / 4) * k / 4, k / 4, k / 4, -s / 2, -s / 2, s, s); g.restore(); };
  // a bolt: a line broken again and again, always different but never jumping: it is born, shines and fades
  function bolt(g, x0, y0, x1, y1, seed, wide, a) {
    const pts = [[x0, y0]], n = 12; for (let i = 1; i < n; i++) { const u = i / n, off = (rnd(seed + i) - 0.5) * wide * Math.sin(Math.PI * u) ** 0.5; pts.push([mix(x0, x1, u) + off, mix(y0, y1, u) + (rnd(seed + i + 50) - 0.5) * 5]); } pts.push([x1, y1]);
    for (const [w, c] of [[9, `rgba(120,90,255,${0.16 * a})`], [4.5, `rgba(120,170,255,${0.35 * a})`], [1.9, `rgba(190,235,255,${0.9 * a})`], [0.8, `rgba(255,255,255,${a})`]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
    for (const i of [4, 7]) { const [x, y] = pts[i], d = rnd(seed + i) > 0.5 ? 1 : -1; g.lineWidth = 1; g.strokeStyle = `rgba(200,225,255,${0.7 * a})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 8, y + 7); g.lineTo(x + d * 11, y + 16); g.stroke(); }
  }
  const PAINT = {
    bolt(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, w * 0.4, h, [[0, '#1b1150'], [0.55, '#3b1d86'], [1, '#0d2a6b']]); g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
      for (let i = 0; i < 4; i++) { const x = w * (0.5 + 0.45 * Math.sin(t * 0.31 + i * 1.9)), y = h * (0.5 + 0.42 * Math.cos(t * 0.23 + i * 2.3)), c = ['150,80,255', '60,140,255', '255,90,220', '60,220,255'][i]; g.fillStyle = glow(g, x, y, h * 0.42, [[0, `rgba(${c},.55)`], [1, `rgba(${c},0)`]]); g.fillRect(0, 0, w, h); }
      for (let i = 0; i < 3; i++) { const q = t / 1.7 + i / 3, n = Math.floor(q), u = q - n, a = Math.min(1, u * 9) * (1 - u) ** 1.6; bolt(g, w * (0.15 + 0.7 * rnd(n * 7 + i)), -4, w * (0.1 + 0.8 * rnd(n * 13 + i)), h * (0.75 + 0.3 * rnd(n * 3 + i)), n * 31 + i * 101, w * 0.5, a); }
    },
    aurora(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#ff8fc7'], [0.5, '#a77bf3'], [1, '#5ec8f2']]); g.fillRect(0, 0, w, h); const C = ['255,214,120', '255,120,190', '120,235,220', '130,150,255', '255,170,120'];
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 16; i++) { const x = w * i / 16; g.lineTo(x, h * (0.14 + 0.17 * k) + h * 0.075 * Math.sin(i * 0.42 + t * (0.7 + k * 0.13) + k * 1.7) + h * 0.05 * Math.sin(i * 0.23 - t * 0.5 + k)); } g.lineTo(w, h); g.closePath(); g.fillStyle = grad(g, 0, h * 0.1 * k, w, h, [[0, `rgba(${C[k]},.75)`], [1, `rgba(${C[(k + 2) % 5]},.35)`]]); g.fill(); }
    },
    lava(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#ff5fa8'], [1, '#6a2bd1']]); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const r = w * (0.13 + 0.13 * rnd(i)), u = t * (0.05 + 0.05 * rnd(i + 9)) + rnd(i + 4), y = h * (0.5 + 0.62 * Math.sin(u * TAU)), x = w * (0.12 + 0.76 * rnd(i + 2)) + 5 * Math.sin(t * 0.6 + i), sy = 1 + 0.22 * Math.cos(u * TAU); g.save(); g.translate(x, y); g.scale(1 / Math.sqrt(sy), sy); disc(g, 0, 0, r, glow(g, -r * 0.3, -r * 0.35, r * 1.5, [[0, '#ffe9a6'], [0.45, '#ffb14d'], [1, '#ff6b6b']])); g.restore(); }
    },
    galaxy(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, w, h, [[0, '#130b3a'], [0.5, '#37136b'], [1, '#0b1d4f']]); g.fillRect(0, 0, w, h); const x = w / 2, y = h * 0.45;
      g.fillStyle = glow(g, x, y, h * 0.4, [[0, 'rgba(255,190,240,.75)'], [0.35, 'rgba(180,90,255,.35)'], [1, 'rgba(80,60,200,0)']]); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) { const k = i / 110, a = k * 15 + (i % 3) * TAU / 3 + t * (0.5 - 0.32 * k), r = k * h * 0.55, px = x + Math.cos(a) * r * 0.75, py = y + Math.sin(a) * r, z = 0.45 + 1.1 * rnd(i) * (0.6 + 0.4 * Math.sin(t * 3 + i)); disc(g, px, py, z, ['#fff', '#ffd9f4', '#bfe3ff', '#ffe9a6'][i % 4]); }
    },
    hearts(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#ffd9ec'], [1, '#ff9cc9']]); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { const s = 3 + 6 * rnd(i), u = ((t * (0.05 + 0.05 * rnd(i + 3)) + rnd(i + 7)) % 1 + 1) % 1, y = h + 12 - u * (h + 24), x = w * (0.06 + 0.88 * rnd(i + 5)) + 4 * Math.sin(t + i); heart(g, x, y, s); fill(g, ['#ff4f98', '#ff7ab6', '#ffffff', '#e8407f', '#c86bff'][i % 5]); disc(g, x - s * 0.42, y - s * 0.32, s * 0.16, 'rgba(255,255,255,.7)'); }
    },
    sky(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#7fd0ff'], [0.7, '#cfeeff'], [1, '#ffe3f3']]); g.fillRect(0, 0, w, h); g.lineWidth = w * 0.052;
      ['#ff6b7f', '#ffa54d', '#ffe066', '#7be08c', '#6db8ff', '#b58bff'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(w / 2, h * 0.62, w * 0.5 - i * w * 0.05, Math.PI, Math.PI * (1 + Math.min(1, 0.02 + (t % 9) / 1.6))); g.stroke(); });
      for (let i = 0; i < 6; i++) { const z = w * (0.1 + 0.05 * rnd(i)), x = ((t * (2 + 2 * rnd(i + 2)) + w * 1.6 * rnd(i + 1)) % (w * 1.6)) - w * 0.3, y = h * (0.12 + 0.15 * i) + 2 * Math.sin(t + i); g.fillStyle = 'rgba(255,255,255,.93)'; g.beginPath(); for (const [dx, dy, r] of [[-1, 0.1, 0.62], [0, -0.3, 0.86], [1, 0.1, 0.66], [0.45, 0.25, 0.6], [-0.45, 0.25, 0.6]]) { g.moveTo(x + dx * z + r * z, y + dy * z); g.arc(x + dx * z, y + dy * z, r * z, 0, TAU); } g.fill(); }
    },
    sea(g, w, h, t) {
      g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#6fe0ee'], [0.6, '#2f8fd6'], [1, '#1d4fa3']]); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { const x = w * (0.1 + 0.27 * i) + 5 * Math.sin(t * 0.5 + i); g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 7, 0); g.lineTo(x + 24, h); g.lineTo(x + 6, h); g.fill(); }
      for (let i = 0; i < 6; i++) { const x = w * (0.06 + 0.18 * i); g.strokeStyle = i % 2 ? '#2fae7c' : '#57c98d'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + 6 * Math.sin(t + i), h - 12, x + 5 * Math.sin(t * 1.2 + i), h - 20 - 10 * rnd(i)); g.stroke(); }
      for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, z = 4.2 + 3 * rnd(i), span = w + 40, u = (t * (5 + 5 * rnd(i + 3)) + span * rnd(i + 8)) % span - 20, x = d > 0 ? u : w - u, y = h * (0.13 + 0.12 * i) + 3 * Math.sin(t * 1.5 + i), tail = 0.35 * Math.sin(t * 9 + i), c = ['#ffb03a', '#ff6fa6', '#ffe14d', '#b78bff', '#ff7a5c', '#7dffb8'][i];
        g.save(); g.translate(x, y); g.scale(d, 1); g.fillStyle = c; g.beginPath(); g.moveTo(-z * 0.9, 0); g.lineTo(-z * 1.8, -z * (0.65 + tail)); g.lineTo(-z * 1.8, z * (0.65 - tail)); g.closePath(); g.fill(); g.beginPath(); g.ellipse(0, 0, z * 1.15, z * 0.75, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-z * 0.15, -z * 0.66, z * 0.3, z * 1.32); disc(g, z * 0.6, -z * 0.14, z * 0.22, '#fff'); disc(g, z * 0.66, -z * 0.14, z * 0.12, '#22335c'); g.restore(); }
      for (let i = 0; i < 12; i++) { const u = ((t * (0.08 + 0.06 * rnd(i)) + rnd(i + 2)) % 1 + 1) % 1; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.6; g.beginPath(); g.arc(w * rnd(i + 5) + 2 * Math.sin(t * 2 + i), h * (1 - u), 1 + 1.8 * rnd(i + 1), 0, TAU); g.stroke(); }
    },
    pets(g, w, h, t, art) {
      g.fillStyle = grad(g, 0, 0, w, h, [[0, '#fff0bf'], [1, '#ffc6de']]); g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) disc(g, w * ((i % 4) + 0.5 * (Math.floor(i / 4) % 2) + 0.25) / 4, h * (Math.floor(i / 4) + 0.5) / 6, 2.2, 'rgba(255,255,255,.6)');
      [4, 5, 6, 3, 7, 12].forEach((n, i) => { const z = w * 0.36, q = Math.abs(Math.sin(t * 1.7 + i * 1.1)); sticker(g, art, n, w * (i % 2 ? 0.74 : 0.27), h * (0.22 + 0.13 * i) - 7 * q, z, 0.12 * Math.sin(t * 1.7 + i)); });
    },
    disco(g, w, h, t) {
      g.fillStyle = '#1a0b3c'; g.fillRect(0, 0, w, h); const n = 5, z = w / n, C = ['#ff4fa3', '#ffd23f', '#3ee6c4', '#5b8cff', '#b25bff'];
      for (let y = 0; y * z < h; y++) for (let x = 0; x < n; x++) { const v = 0.5 + 0.5 * Math.sin(t * 3 + x * 1.3 + y * 0.9 + 2 * Math.sin(t * 0.7 + y)); g.globalAlpha = 0.25 + 0.75 * v * v; box(g, x * z + 0.8, y * z + 0.8, z - 1.6, z - 1.6, 2.2); fill(g, C[(x * 2 + y * 3 + Math.floor(t * 0.8)) % 5]); } g.globalAlpha = 1;
      const r = w * 0.2, cx = w / 2, cy = h * 0.4; g.strokeStyle = '#d9d4ff'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, cy); g.stroke(); disc(g, cx, cy, r, glow(g, cx - r * 0.3, cy - r * 0.3, r * 1.5, [[0, '#ffffff'], [0.5, '#b8b4e8'], [1, '#5a4d9c']])); g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); g.strokeStyle = 'rgba(60,40,120,.45)'; g.lineWidth = 0.5; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx - r, cy + i * r / 4.5); g.lineTo(cx + r, cy + i * r / 4.5); g.stroke(); g.beginPath(); g.ellipse(cx, cy, r * Math.abs(Math.sin(i * 0.35 + (t * 0.5) % 0.35)), r, 0, 0, TAU); g.stroke(); } g.restore();
    },
    space(g, w, h, t, art) {
      g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#0d1b52'], [1, '#4a2a9c']]); g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const y = (h * rnd(i + 1) + t * (6 + 10 * rnd(i))) % h; disc(g, w * rnd(i + 60), y, 0.4 + 0.7 * rnd(i + 2), 'rgba(255,255,255,.85)'); }
      disc(g, w * 0.22, h * 0.2, w * 0.13, glow(g, w * 0.18, h * 0.18, w * 0.2, [[0, '#ffe0a3'], [1, '#e8785a']])); g.strokeStyle = '#ffd98a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(w * 0.22, h * 0.2, w * 0.21, w * 0.05, -0.3, 0, TAU); g.stroke();
      [[0.62, 0.5, 0.5], [0.26, 0.78, 0.32], [0.8, 0.82, 0.26]].forEach(([x, y, z], i) => sticker(g, art, 14, w * x + 3 * Math.sin(t * 1.3 + i), h * y + 5 * Math.sin(t * 0.9 + i * 2), w * z, 0.06 * Math.sin(t * 2 + i))); sticker(g, art, 1, w * 0.78, h * 0.27, w * 0.22, 0.3 * Math.sin(t));
    }
  };
  // the old screen of one colour: the same wallpaper in big square dots
  let dots = null;
  function mono(g, w, h, t, id, art) {
    const k = 1.05, nx = Math.round(w / k), ny = Math.round(h / k); dots = dots || document.createElement('canvas'); dots.width = nx; dots.height = ny; const c = dots.getContext('2d', { willReadFrequently: true }); c.scale(nx / w, ny / h); c.save(); PAINT[id](c, w, h, t * 0.8, art); c.restore();
    const d = c.getImageData(0, 0, nx, ny), p = d.data, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; let mean = 0; for (let i = 0; i < p.length; i += 4) mean += 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; mean /= nx * ny;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = (y * nx + x) * 4, v = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2], on = v < mean - 26 + (B[(y % 4) * 4 + x % 4] - 7.5) * 5; const q = on ? [38, 66, 30] : [176, 208, 108]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; p[i + 3] = 255; }
    c.putImageData(d, 0, 0); const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(dots, 0, 0, w, h); g.imageSmoothingEnabled = s;
  }

  // ---------- what can be touched ----------
  const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  function pad(x, y, w, h, more) {   // 3 x 4 keys, with a row more (call, end) above or below
    const rows = 5, kw = w / 3, kh = h / rows, at = (c, r, n) => [x + c * kw, y + r * kh, kw * (n || 1), kh], l = DIGITS.map((id, i) => ({ id, box: at(i % 3, Math.floor(i / 3) + (more === 'top' ? 1 : 0)) })), r = more === 'top' ? 0 : 4;
    return l.concat({ id: 'call', box: at(0, r) }, { id: 'nav', box: at(1, r) }, { id: 'end', box: at(2, r) });
  }
  const APPS = ['dial', 'music', 'camera'];
  // the places of the front that answer to a touch, in the box of the open phone. Closed or from the back: only the phone itself
  function spots(s, o) {
    const m = by(MODELS, s.phone); if (!m || (o.turn || 0) > 0.5) return []; const shut = m.fold && (o.open == null ? 1 : o.open) < 0.6, l = [];
    if (m.keys) return shut ? [] : pad(...m.keys, 'top'); if (m.fold && shut) return [];
    const [x, y, w, h] = m.screen, app = o.app || 'home', u = Math.min(w, 80), cx = x + w / 2;
    if (app === 'home') APPS.forEach((id, i) => l.push({ id, box: [cx + (i - 1) * u * 0.31 - u * 0.14, y + h - u * 0.36, u * 0.28, u * 0.28] }));
    else { if (app === 'dial') l.push(...pad(cx - u * 0.44, y + h * 0.27, u * 0.88, Math.min(h * 0.62, u * 1.25), 'bottom').filter(k => k.id !== 'nav')); if (app === 'camera') l.push({ id: 'shot', box: [cx - 9, y + h - 32, 18, 18] }); if (app === 'music') l.push({ id: 'play', box: [cx - 11, y + h * 0.66, 22, 22] }); if (!m.home) l.push({ id: 'home', box: [cx - u * 0.3, y + h - 10, u * 0.6, 10] }); }
    if (m.home) l.push({ id: 'home', box: [m.w / 2 - 7, m.h - 17.5, 14, 14] });
    return l;
  }
  // ---------- pieces ----------
  const FONT = "Fredoka, system-ui, sans-serif", text = (g, v, x, y, size, c, w) => { g.font = (w || 600) + ' ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(v, x, y); };
  function handset(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; g.lineWidth = s * 0.42; g.beginPath(); g.arc(0, s * 0.55, s * 0.95, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); for (const d of [-1, 1]) { box(g, d * s * 0.78 - s * 0.3, -s * 0.22, s * 0.6, s * 0.72, s * 0.18); g.fillStyle = g.strokeStyle; g.fill(); } g.restore(); }
  const clock = (g, x, y, z) => { g.lineJoin = 'round'; g.lineWidth = z * 0.16; g.strokeStyle = 'rgba(60,20,90,.3)'; text(g, now(), x, y, z, '#fff', 700); g.strokeText(now(), x, y); g.fillText(now(), x, y); };
  const now = () => { const d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  function key(g, k, m, c, on, dark) {
    const [x, y, w, h] = k.box, p = m ? 0.9 : 1.3, r = m === 'round' ? 99 : Math.min(w, h) * 0.34, bx = [x + p, y + p * 0.8, w - 2 * p, h - 1.6 * p]; const face = k.id === 'call' ? '#35c26b' : k.id === 'end' ? '#ec4a5b' : k.id === 'nav' ? tone(c, -0.12) : dark ? '#4a4957' : '#ffffff';
    box(g, bx[0], bx[1] + (on ? 0.2 : 0.9), bx[2], bx[3], r); fill(g, 'rgba(30,15,45,.38)'); box(g, bx[0], bx[1] + (on ? 0.7 : 0), bx[2], bx[3], r); g.fillStyle = on ? '#ffe36b' : grad(g, 0, bx[1], 0, bx[1] + bx[3], [[0, face], [1, face[0] === '#' ? tone(face, -0.14) : face]]); g.fill();
    const X = x + w / 2, Y = y + h / 2 + (on ? 0.7 : 0), z = Math.min(w, h * 1.25); if (k.id === 'call' || k.id === 'end') { g.strokeStyle = on ? '#5a3a00' : '#fff'; handset(g, X, Y - (k.id === 'end' ? z * 0.06 : 0), z * 0.24, k.id === 'call' ? -2.35 : 0); } else if (k.id === 'nav') { disc(g, X, Y, z * 0.2, 'rgba(255,255,255,.75)'); } else text(g, k.id === '*' ? '✱' : k.id, X, Y + z * 0.03, z * 0.52, on ? '#5a3a00' : dark ? '#fff' : '#3d2352');
  }
  // what is on the main screen
  function shown(g, s, m, o, x, y, w, h) {
    const t = o.t || 0, art = o.art, app = o.app || 'home', typed = o.typed || '', cx = x + w / 2;
    const wall = () => { g.save(); g.translate(x, y); if (m.mono) mono(g, w, h, t, s.wall, art); else PAINT[s.wall](g, w, h, t, art); g.restore(); };
    if (o.dark) { g.fillStyle = '#14101f'; g.fillRect(x, y, w, h); return; }
    if (m.keys) {   // the small screen of the phones with keys
      wall(); const ink = m.mono ? '#1f3818' : '#fff'; if (!m.mono) { g.fillStyle = 'rgba(30,10,60,.34)'; g.fillRect(x, y, w, h * 0.17); g.fillRect(x, y + h * 0.7, w, h * 0.3); } else { g.fillStyle = 'rgba(176,208,108,.9)'; g.fillRect(x, y, w, h * 0.24); g.fillRect(x, y + h * 0.64, w, h * 0.36); }
      const top = y + h * (m.mono ? 0.13 : 0.09), z = Math.min(w * 0.12, h * 0.17); text(g, now(), x + w - z * 1.6, top, z, ink); for (let i = 0; i < 4; i++) { g.fillStyle = ink; g.fillRect(x + 1.5 + i * 1.7, top + z * 0.4 - (i + 1) * z * 0.2, 1.1, (i + 1) * z * 0.2); }
      const msg = o.calling ? (Math.floor(t * 3) % 2 ? '( ♥ )' : '((♥))') : typed || '♥ ♥ ♥'; text(g, msg, cx, y + h * 0.84, typed.length > 8 && !o.calling ? w * 0.13 : w * 0.18, ink); return;
    }
    if (app === 'camera' && o.face) { const f = o.face, k = Math.max(w / f.width, h / f.height); g.drawImage(f, x + w / 2 - f.width * k / 2, y, f.width * k, f.height * k); } else wall();
    if (app === 'home') { const z = Math.min(w, 80); clock(g, cx, y + h * 0.2, z * 0.25); }
    if (app === 'dial') { g.fillStyle = 'rgba(35,15,60,.5)'; g.fillRect(x, y, w, h); const v = o.calling ? (Math.floor(t * 3) % 2 ? '( ♥ )' : '((♥))') : typed; if (v) text(g, v, cx, y + h * 0.17, Math.min(w, 80) * (v.length > 8 ? 0.13 : 0.19), '#fff'); }
    if (app === 'music') { const z = Math.min(w, 80), r = z * 0.3, cy = y + h * 0.42; g.save(); g.translate(cx, cy); g.rotate(o.ringing ? t * 2 : 0); disc(g, 0, 0, r, '#2c1a45'); for (const q of [0.85, 0.7, 0.55]) { g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 0.5; g.beginPath(); g.arc(0, 0, r * q, 0, TAU); g.stroke(); } disc(g, 0, 0, r * 0.4, '#ff7ab6'); heart(g, 0, 0, r * 0.2); fill(g, '#fff'); g.restore();
      if (o.name) { box(g, x + 3, y + h * 0.13, w - 6, z * 0.17, 4); fill(g, 'rgba(255,255,255,.88)'); text(g, o.name, cx, y + h * 0.13 + z * 0.088, Math.min(z * 0.088, (w - 9) / (0.56 * o.name.length)), '#3d2352'); } }
    for (const k of spots(s, { ...o, turn: 0, open: 1 })) {
      const [a, b, c, d] = k.box, on = o.down === k.id, X = a + c / 2, Y = b + d / 2; if (app === 'dial' && k.id !== 'home') { key(g, k, '', '#c9b6ea', on); continue; }
      if (APPS.includes(k.id)) { const q = c * (on ? 0.44 : 0.48); box(g, X - q, Y - q, 2 * q, 2 * q, q * 0.52); g.fillStyle = grad(g, 0, Y - q, 0, Y + q, { dial: [[0, '#6fe693'], [1, '#22b35a']], music: [[0, '#ff8cc6'], [1, '#e2408f']], camera: [[0, '#8fc4ff'], [1, '#4b7ff0']] }[k.id]); g.fill(); g.strokeStyle = g.fillStyle = '#fff';
        if (k.id === 'dial') handset(g, X, Y, q * 0.48, -2.35); if (k.id === 'music') { g.lineWidth = q * 0.17; g.beginPath(); g.moveTo(X - q * 0.25, Y + q * 0.35); g.lineTo(X - q * 0.25, Y - q * 0.42); g.lineTo(X + q * 0.42, Y - q * 0.55); g.lineTo(X + q * 0.42, Y + q * 0.2); g.stroke(); disc(g, X - q * 0.42, Y + q * 0.38, q * 0.2, '#fff'); disc(g, X + q * 0.25, Y + q * 0.24, q * 0.2, '#fff'); }
        if (k.id === 'camera') { box(g, X - q * 0.6, Y - q * 0.38, q * 1.2, q * 0.9, q * 0.2); fill(g, '#fff'); box(g, X - q * 0.25, Y - q * 0.58, q * 0.5, q * 0.3, q * 0.1); fill(g, '#fff'); disc(g, X, Y + q * 0.07, q * 0.3, '#4b7ff0'); disc(g, X, Y + q * 0.07, q * 0.15, '#fff'); } }
      if (k.id === 'shot') { disc(g, X, Y, 9, 'rgba(255,255,255,.95)'); disc(g, X, Y, on ? 5.6 : 7.4, '#ff5fa3'); }
      if (k.id === 'play') { disc(g, X, Y, 11, '#fff'); g.fillStyle = '#e2408f'; if (o.ringing) { g.fillRect(X - 4, Y - 4.5, 3, 9); g.fillRect(X + 1, Y - 4.5, 3, 9); } else { g.beginPath(); g.moveTo(X - 3, Y - 5.5); g.lineTo(X + 6, Y); g.lineTo(X - 3, Y + 5.5); g.fill(); } }
      if (k.id === 'home' && !m.home) { box(g, cx - 11, y + h - 4.4, 22, 1.7, 1); fill(g, 'rgba(255,255,255,.95)'); }
    }
    if (o.flash) { g.fillStyle = `rgba(255,255,255,${o.flash})`; g.fillRect(x, y, w, h); }
  }
  const RIM = 2.6;
  // the outline of the case, with what goes beyond it (ears, spikes): the same from the front and from the back
  function outline(g, s, m) {
    const c = by(COLORS, s.caseColor).color, y0 = m.fold === 'slide' ? m.rise : 0; if (s.phoneCase === 'none') return; const x1 = m.w, half = m.fold === 'side' ? m.w / 2 : 0;
    const ear = (x, d) => {
      if (s.phoneCase === 'bunny') { g.save(); g.translate(x + d * m.w * 0.2 / (half ? 2 : 1), y0); g.rotate(d * 0.16); box(g, -7, -34, 14, 44, 7); g.fillStyle = grad(g, -7, 0, 7, 0, [[0, tone(c, 0.25)], [0.5, tone(c, 0.05)], [1, tone(c, -0.12)]]); g.fill(); box(g, -3.6, -29, 7.2, 30, 3.6); fill(g, tone(c, 0.62)); g.restore(); }
      if (s.phoneCase === 'cat') { const X = x + d * m.w * 0.27 / (half ? 2 : 1); g.beginPath(); g.moveTo(X - 11, y0 + 5); g.quadraticCurveTo(X + d * 3 - 5, y0 - 15, X + d * 4, y0 - 17); g.quadraticCurveTo(X + d * 4 + 6, y0 - 12, X + 11, y0 + 5); g.closePath(); g.fillStyle = grad(g, 0, y0 - 17, 0, y0 + 5, [[0, tone(c, 0.2)], [1, tone(c, -0.05)]]); g.fill(); g.beginPath(); g.moveTo(X - 5.5, y0 + 3); g.lineTo(X + d * 3.4, y0 - 11); g.lineTo(X + 6, y0 + 3); g.closePath(); fill(g, tone(c, 0.6)); }
    };
    const mid = half ? half / 2 : m.w / 2; ear(mid, -1); ear(mid, 1);
    if (s.phoneCase === 'dino') for (let i = 0; i < 6; i++) { const y = y0 + (m.h - y0) * (0.12 + 0.15 * i); g.beginPath(); g.moveTo(-1, y - 8); g.quadraticCurveTo(-13, y - 3, -12, y + 1); g.quadraticCurveTo(-8, y + 6, -1, y + 8); fill(g, tone(c, i % 2 ? -0.22 : -0.12)); }
    const clear = s.phoneCase === 'clear'; box(g, -RIM, y0 - RIM, x1 + 2 * RIM, m.h - y0 + 2 * RIM, m.r + RIM); g.fillStyle = clear ? 'rgba(255,255,255,.42)' : s.phoneCase === 'rainbow' ? grad(g, 0, y0, 0, m.h, [[0, '#ff7f9c'], [0.25, '#ffc15c'], [0.5, '#8fe08b'], [0.75, '#74bdf7'], [1, '#b893f5']]) : grad(g, -RIM, 0, x1 + RIM, 0, [[0, tone(c, 0.18)], [0.12, tone(c, 0)], [0.88, tone(c, -0.06)], [1, tone(c, -0.24)]]); g.fill();
    if (clear) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.7; g.stroke(); }
  }
  function body(g, m, c, y0, h) { box(g, 0, y0, m.w, h, m.r); g.fillStyle = grad(g, 0, 0, m.w, 0, [[0, tone(c, 0.5)], [0.05, tone(c, -0.1)], [0.5, tone(c, 0.1)], [0.95, tone(c, -0.12)], [1, tone(c, -0.35)]]); g.fill(); }
  function antenna(g, m, c, y0) { if (!m.antenna) return; const [x, l, w] = m.antenna, d = light(c) < 90 ? tone(c, 0.12) : tone(c, -0.3); box(g, x, y0 - l, w, l + 8, w / 2); g.fillStyle = grad(g, x, 0, x + w, 0, [[0, tone(c, 0.2)], [0.4, d], [1, tone(c, -0.5)]]); g.fill(); box(g, x - 1, y0 - 4, w + 2, 8, 2); fill(g, tone(c, -0.25)); }
  // the glass over a screen: a soft light from the corner
  function glass(g, x, y, w, h) { g.fillStyle = grad(g, x, y, x + w, y + h, [[0, 'rgba(255,255,255,.26)'], [0.24, 'rgba(255,255,255,.07)'], [0.25, 'rgba(255,255,255,0)']]); g.fillRect(x, y, w, h); }
  // from the front, open
  function front(g, s, m, o) {
    const c = tint(s), [x, y, w, h, r] = m.screen, old = !!m.keys, slide = m.fold === 'slide', up = slide ? m.rise * (1 - o.q) : 0; if (m.id !== 'shell') antenna(g, m, c, slide ? m.rise : 0); outline(g, s, m);
    if (slide) { body(g, m, c, m.rise, m.h - m.rise); box(g, 2.4, m.rise + 2, m.w - 4.8, m.h - m.rise - 4.4, m.r - 2); fill(g, tone(c, -0.3)); pad(...m.keys, 'top').forEach(k => key(g, k, 'key', c, o.down === k.id)); g.save(); g.translate(0, up); box(g, 0, 1.6, m.w, m.h - m.rise, m.r); fill(g, 'rgba(20,5,35,.35)'); }
    body(g, m, c, 0, slide ? m.h - m.rise : m.h); const H = slide ? m.h - m.rise : m.h;
    if (old) {
      box(g, 1.6, 1.6, m.w - 3.2, H - 3.2, m.r - 1.6); g.fillStyle = grad(g, 0, 0, 0, H, [[0, tone(c, 0.38)], [0.5, tone(c, 0.12)], [1, tone(c, -0.08)]]); g.fill(); box(g, x - 3.4, y - 3.4, w + 6.8, h + 6.8, r + 3); fill(g, '#2b2338');
      for (let i = -3; i <= 3; i++) disc(g, m.w / 2 + i * 2.6, m.mono ? 12 : y / 2 - 0.6, 0.75, 'rgba(40,20,55,.6)'); if (slide) { box(g, m.w / 2 - 8, H - 17, 16, 9, 4.5); fill(g, tone(c, -0.16)); box(g, m.w / 2 - 6.6, H - 15.8, 13.2, 6.6, 3.3); fill(g, tone(c, 0.35)); }
    } else { box(g, 1.2, 1.2, m.w - 2.4, H - 2.4, m.r - 1.2); fill(g, '#17131f'); }
    g.save(); box(g, x, y, w, h, r); g.clip(); shown(g, s, m, o, x, y, w, h); if (!m.mono) glass(g, x, y, w, h); g.restore();
    if (m.hole === 'pill') { box(g, m.w / 2 - 9.5, y + 3.4, 19, 5.6, 2.8); fill(g, '#0d0a13'); disc(g, m.w / 2 + 6, y + 6.2, 1.5, '#2a2f55'); } if (m.hole === 'dot') { const X = m.fold === 'side' ? m.w * 0.75 : m.w / 2; disc(g, X, y + 6, 2.3, '#0d0a13'); disc(g, X, y + 6, 1, '#2a2f55'); }
    if (m.home) { box(g, m.w / 2 - 6, 9, 12, 1.6, 0.8); fill(g, '#3a3448'); const on = o.down === 'home'; disc(g, m.w / 2, m.h - 10.5, 6, on ? '#ffe36b' : '#2b2637'); g.strokeStyle = tone(c, 0.2); g.lineWidth = 0.9; g.beginPath(); g.arc(m.w / 2, m.h - 10.5, 6, 0, TAU); g.stroke(); }
    if (slide) g.restore(); else if (m.keys) pad(...m.keys, 'top').forEach(k => key(g, k, 'key', c, o.down === k.id, m.mono));
    if (m.fold === 'up') { if (m.keys) { box(g, 3, m.h / 2 - 3.2, m.w - 6, 6.4, 3.2); g.fillStyle = grad(g, 0, m.h / 2 - 3, 0, m.h / 2 + 3, [[0, tone(c, 0.3)], [1, tone(c, -0.35)]]); g.fill(); } else { g.fillStyle = grad(g, 0, m.h / 2 - 5, 0, m.h / 2 + 5, [[0, 'rgba(255,255,255,0)'], [0.45, 'rgba(20,5,40,.16)'], [0.55, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(x, m.h / 2 - 5, w, 10); } }
    if (m.fold === 'side') { g.fillStyle = grad(g, m.w / 2 - 5, 0, m.w / 2 + 5, 0, [[0, 'rgba(255,255,255,0)'], [0.45, 'rgba(20,5,40,.16)'], [0.55, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(m.w / 2 - 5, y, 10, h); }
  }
  // ---------- the back: the case, the stickers and the lenses ----------
  const lens = (g, x, y, r) => { disc(g, x, y, r, '#d9dbe6'); disc(g, x, y, r * 0.86, '#15121f'); disc(g, x, y, r * 0.55, glow(g, x - r * 0.2, y - r * 0.2, r * 0.7, [[0, '#5b6fc9'], [1, '#161a3a']])); disc(g, x - r * 0.28, y - r * 0.3, r * 0.16, 'rgba(255,255,255,.9)'); };
  // where the lenses are: [plate x, y, w, h, r], [[x, y, r]...], light. Nothing is stuck over them
  const LENSES = {
    duo: { plate: [6, 6, 33, 33, 10], l: [[15.5, 15.5, 7], [29.5, 29.5, 7]], flash: [30, 14.5] }, trio: { plate: [6.5, 7, 17, 48, 8.5], l: [[15, 15.6, 6.4], [15, 31, 6.4], [15, 46.4, 6.4]], flash: [28.5, 14] }, quad: { plate: [28, 8, 46, 27, 13], l: [[39, 21.5, 7.4], [56, 21.5, 7.4]], flash: [67.6, 21.5] },
    one: { plate: [22, 7, 16, 13, 6], l: [[30, 13.5, 4.6]], flash: null }, none: null
  };
  function lenses(g, m, c, y0) {
    if (m.cams === 'cover' || m.cams === 'clock' || m.cams === 'none') return; const q = LENSES[m.cams], dx = m.cams === 'one' ? m.w / 2 - 30 : 0; g.save(); g.translate(dx, y0); const [x, y, w, h, r] = q.plate; box(g, x, y + 0.8, w, h, r); fill(g, 'rgba(30,10,45,.28)'); box(g, x, y, w, h, r); g.fillStyle = grad(g, x, y, x + w, y + h, [[0, tone(c, 0.45)], [1, tone(c, -0.12)]]); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.5; g.stroke(); q.l.forEach(l => lens(g, ...l)); if (q.flash) { disc(g, ...q.flash, 2.2, '#fff7d6'); disc(g, ...q.flash, 1.1, '#ffe08a'); } g.restore();
  }
  // the design of the case, inside x, y, w, h
  function design(g, s, x, y, w, h) {
    const id = s.phoneCase, c = by(COLORS, s.caseColor).color, soft = light(c) > 200 ? tone(c, -0.14) : tone(c, 0.42), grid = (dx, dy, f) => { let n = 0; for (let j = 0; j * dy < h + dy; j++) for (let i = 0; i * dx < w + dx; i++) f(x + i * dx + (j % 2 ? dx / 2 : 0), y + j * dy, n++); };
    if (id === 'hearts') grid(17, 15, (X, Y, n) => { heart(g, X, Y, 4.2); fill(g, n % 3 ? soft : light(c) > 200 ? '#ff6fae' : '#ffffff'); }); if (id === 'stars') grid(18, 16, (X, Y, n) => { star(g, X, Y, n % 2 ? 5.2 : 3.4, 5, 0.48, n); fill(g, n % 3 ? soft : '#ffe27a'); });
    if (id === 'stripes') { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-0.6); for (let i = -14; i < 14; i++) { g.fillStyle = i % 2 ? soft : tone(c, 0.78); if (i % 2) g.fillRect(-150, i * 8, 300, 8); } g.restore(); }
    if (id === 'glitter') { for (let i = 0; i < 420; i++) { const z = 0.4 + 1.2 * rnd(i + 3) ** 2; g.fillStyle = ['rgba(255,255,255,.95)', tone(c, 0.7), tone(c, -0.3), '#ffe9a6', '#ffc4ec'][i % 5]; g.save(); g.translate(x + w * rnd(i), y + h * rnd(i + 900)); g.rotate(rnd(i + 7) * 3); g.fillRect(-z, -z, 2 * z, 2 * z); g.restore(); } for (let i = 0; i < 14; i++) { star(g, x + w * rnd(i + 40), y + h * rnd(i + 71), 2.6 + 2 * rnd(i), 4, 0.16); fill(g, '#fff'); } }
    if (id === 'rainbow') { ['#ff7f9c', '#ffab5e', '#ffe06b', '#8fe08b', '#74bdf7', '#b893f5'].forEach((k, i) => { g.fillStyle = k; g.fillRect(x, y + h * i / 6, w, h / 6 + 0.4); }); }
    if (id === 'dino') { grid(19, 20, (X, Y, n) => { g.beginPath(); g.ellipse(X + 3, Y, 5 + 3 * rnd(n), 4 + 2 * rnd(n + 2), n, 0, TAU); fill(g, tone(c, -0.14)); }); }
    if (id === 'bunny' || id === 'cat') { const X = x + w / 2, Y = y + h * 0.74, dark = light(c) < 90 ? '#fff' : '#4a2b5e'; for (const d of [-1, 1]) { disc(g, X + d * 11, Y - 4, 2.7, dark); disc(g, X + d * 11 - 0.8, Y - 5, 0.8, light(c) < 90 ? c : '#fff'); g.save(); g.translate(X + d * 17, Y + 3); g.scale(1, 0.6); disc(g, 0, 0, 4.6, 'rgba(255,120,165,.5)'); g.restore(); } g.beginPath(); g.moveTo(X - 2, Y - 0.6); g.lineTo(X + 2, Y - 0.6); g.lineTo(X, Y + 1.8); g.closePath(); fill(g, '#ff6f9f'); g.strokeStyle = dark; g.lineWidth = 1; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.arc(X + d * 2.6, Y + 2, 2.6, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); if (id === 'cat') for (const k of [-1, 1]) { g.beginPath(); g.moveTo(X + d * 21, Y + k * 1.6 + 1); g.lineTo(X + d * 29, Y + k * 3.6); g.stroke(); } } }
    if (id === 'clear') { for (let i = 0; i < 60; i++) { star(g, x + w * rnd(i + 5), y + h * (0.35 + 0.65 * rnd(i + 300) ** 0.6), 0.8 + 1.8 * rnd(i), 4, 0.3, rnd(i)); fill(g, ['rgba(255,255,255,.95)', '#ffd6f0', '#fff0a8', '#cfeaff'][i % 4]); } }
  }
  // the part of the back where stickers go: [x, y, w, h]
  function sheet(m) { const y0 = m.fold === 'slide' ? m.rise : 0, w = m.fold === 'side' ? m.w / 2 : m.w; return [9, y0 + 9, w - 18, m.h - y0 - 18]; }
  const SIZE = 27;   // a sticker, in millimetres
  function back(g, s, m, o) {
    const c = tint(s), y0 = m.fold === 'slide' ? m.rise : 0, H = m.h - y0; g.save();   // seen from behind the antenna is on the other side
    if (m.antenna && m.id !== 'shell') { g.save(); g.translate(m.w, 0); g.scale(-1, 1); antenna(g, m, c, y0); g.restore(); }
    if (y0) { const up = m.rise * (1 - o.q); box(g, 0, up, m.w, H, m.r); g.fillStyle = grad(g, 0, 0, m.w, 0, [[0, tone(c, 0.2)], [0.5, tone(c, -0.12)], [1, tone(c, -0.4)]]); g.fill(); }
    outline(g, s, m); body(g, m, c, y0, H); box(g, 1.3, y0 + 1.3, m.w - 2.6, H - 2.6, m.r - 1.3); g.fillStyle = grad(g, 0, y0, m.w, m.h, [[0, tone(c, 0.42)], [0.4, tone(c, 0.12)], [1, tone(c, -0.1)]]); g.fill();
    const on = s.phoneCase !== 'none', k = on ? RIM : -1.3; box(g, -k, y0 - k, m.w + 2 * k, H + 2 * k, m.r + k); g.save(); g.clip();
    if (on && s.phoneCase !== 'clear') { const q = by(COLORS, s.caseColor).color; g.fillStyle = grad(g, 0, y0, m.w, m.h, [[0, tone(q, 0.28)], [0.45, tone(q, 0.04)], [1, tone(q, -0.12)]]); g.fillRect(-9, y0 - 9, m.w + 18, H + 18); } if (on) design(g, s, -k, y0 - k, (m.fold === 'side' ? m.w / 2 : m.w) + 2 * k, H + 2 * k); if (on && m.fold === 'side') design(g, { ...s, phoneCase: /bunny|cat/.test(s.phoneCase) ? 'none' : s.phoneCase }, m.w / 2, y0 - k, m.w / 2 + k, H + 2 * k);
    g.fillStyle = grad(g, 0, y0, m.w, y0 + H * 0.8, [[0, 'rgba(255,255,255,.34)'], [0.3, 'rgba(255,255,255,.05)'], [0.32, 'rgba(255,255,255,0)']]); g.fillRect(-9, y0 - 9, m.w + 18, H + 18); g.restore();
    if (on) { box(g, -k + 0.5, y0 - k + 0.5, m.w + 2 * k - 1, H + 2 * k - 1, m.r + k); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.9; g.stroke(); }
    const [x, y, w, h] = sheet(m); read(s.stickers).forEach((q, i) => { const lift = o.held === i ? 1.18 : 1; sticker(g, o.art, q.n, x + q.x * w, y + q.y * h, SIZE * lift, (rnd(i * 5 + q.n) - 0.5) * 0.5); });
    // her name, over the stickers and under the lenses; nothing of it is drawn out of the case (of the one that opens like a book: out of the cover where things go)
    const n = label(s); if (n) { const e = Math.max(k, 0), ink = by(COLORS, s.nameColor) ? by(COLORS, s.nameColor).color : '#f4f1f4'; g.save(); box(g, -e, y0 - e, m.fold === 'side' ? m.w / 2 + e : m.w + 2 * e, H + 2 * e, m.r + e); g.clip(); g.translate(n.x, n.y); g.rotate(n.a); g.font = lettering(n.size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = n.size * 0.16; g.strokeStyle = light(ink) < 140 ? 'rgba(255,255,255,.82)' : 'rgba(70,20,90,.55)'; g.strokeText(n.text, 0, 0); g.fillStyle = ink; g.fillText(n.text, 0, 0); g.restore(); }
    // the outer screens of the ones that fold
    const small = (x, y, w, h, r) => { box(g, x - 1.6, y - 1.6, w + 3.2, h + 3.2, r + 1.4); fill(g, '#17131f'); g.save(); box(g, x, y, w, h, r); g.clip(); if (o.dark) { g.fillStyle = '#14101f'; g.fillRect(x, y, w, h); } else { g.save(); g.translate(x, y); PAINT[s.wall](g, w, h, o.t || 0, o.art); g.restore(); clock(g, x + w / 2, y + h * (h > 90 ? 0.2 : 0.55), Math.min(w * 0.27, 17)); } glass(g, x, y, w, h); g.restore(); };
    if (m.cams === 'cover') { small(6, 6, 62, 40, 6); lens(g, 15, 56, 6); lens(g, 31, 56, 6); disc(g, 43, 56, 1.9, '#fff7d6'); } if (m.cams === 'clock') { small(14, 14, 30, 20, 5); lens(g, 29, 44, 4.4); } if (m.fold === 'side') small(m.w / 2 + 3, 3, m.w / 2 - 6, m.h - 6, 6);
    lenses(g, m, on && s.phoneCase !== 'clear' ? by(COLORS, s.caseColor).color : c, y0);
    // in the Name tab: a dotted frame around it, and the little ball that tilts it
    if (n && o.naming) { const [bx, by] = Array.isArray(o.naming) ? o.naming : [n.w / 2 + NAME.ball, 0]; g.save(); g.translate(n.x, n.y); g.rotate(n.a); g.setLineDash([1.6, 1.6]); g.lineWidth = 0.5; g.strokeStyle = 'rgba(255,255,255,.95)'; g.strokeRect(-n.w / 2 - 4, -n.size * 0.58, n.w + 8, n.size * 1.16); g.setLineDash([]); g.translate(bx, by); disc(g, 0, 0, 5.2, '#fff'); g.strokeStyle = '#d6387f'; g.beginPath(); g.arc(0, 0, 5.2, 0, TAU); g.lineWidth = 0.9; g.stroke(); g.beginPath(); g.arc(0, 0, 2.6, -0.5, 4.3); g.lineWidth = 0.8; g.stroke(); g.beginPath(); g.moveTo(3.4, -2.6); g.lineTo(2.3, -0.2); g.lineTo(0.6, -2.2); g.closePath(); g.fillStyle = '#d6387f'; g.fill(); g.restore(); }
    if (m.fold === 'up' && o.q > 0.5) { g.fillStyle = grad(g, 0, m.h / 2 - 2.4, 0, m.h / 2 + 2.4, [[0, 'rgba(30,10,45,.05)'], [0.5, 'rgba(30,10,45,.4)'], [1, 'rgba(255,255,255,.3)']]); g.fillRect(-RIM, m.h / 2 - 2.4, m.w + 2 * RIM, 4.8); } if (m.fold === 'side' && o.q > 0.5) { g.fillStyle = grad(g, m.w / 2 - 2.4, 0, m.w / 2 + 2.4, 0, [[0, 'rgba(30,10,45,.05)'], [0.5, 'rgba(30,10,45,.4)'], [1, 'rgba(255,255,255,.3)']]); g.fillRect(m.w / 2 - 2.4, 0, 4.8, m.h); }
    g.restore();
  }
  // ---------- the whole phone, folded as much as asked ----------
  const FAR = 60;   // room around the box for ears, spikes and antenna
  // what is seen: [x, y, w, h] in the box of the open phone. Goes from closed to open little by little
  function bounds(s, open, turn) {
    const m = by(MODELS, s.phone), q = open == null ? 1 : open, b = (turn || 0) > 0.5; let x = 0, y = 0, w = m.w, h = m.h; if (m.fold === 'up') { y = m.h / 2 * (1 - q); h = m.h - y; } if (m.fold === 'side') { w = m.w / 2 * (1 + q); x = b ? 0 : m.w - w; } if (m.fold === 'slide') { y = m.rise * (1 - q); h = m.h - y; } return [x, y, w, h];
  }
  const above = s => { const m = by(MODELS, s.phone); return Math.max(m.antenna ? m.antenna[1] : 0, s.phoneCase === 'bunny' ? 34 : s.phoneCase === 'cat' ? 17 : 3); };   // how much goes over the top
  function draw(g, s, o) {
    const m = by(MODELS, s.phone); if (!m) return; const turn = o.turn || 0, q = o.open == null ? 1 : clamp(o.open, 0, 1), e = { ...o, q }, behind = turn > 0.5, k = Math.max(0.02, Math.abs(Math.cos(Math.PI * turn))), [x, , w] = bounds(s, q, turn), cx = x + w / 2, face = behind ? back : front;
    g.save(); g.translate(cx, 0); g.scale(k, 1); g.translate(-cx, 0);
    const part = (rect, f) => { g.save(); g.beginPath(); g.rect(...rect); g.clip(); f(); g.restore(); }, whole = f => f(g, s, m, e), a = Math.cos(Math.PI * q);
    if (m.id === 'shell') { const c = tint(s); g.save(); if (behind) { g.translate(m.w, 0); g.scale(-1, 1); } antenna(g, m, c, m.h / 2 * (1 + Math.min(0, a))); g.restore(); }
    // folded, the two halves have the four corners round (what goes over the top, ears and antenna, stays)
    const round = (x, y, w, h, top) => { if (q >= 0.5) return; box(g, x, y, w, h, m.r + RIM); if (top) g.rect(-FAR, -FAR, m.w + 2 * FAR, y + FAR + 0.01); g.clip(); }, e2 = s.phoneCase === 'none' ? 0 : RIM;
    if (m.fold === 'up' && q < 1) {
      const mid = m.h / 2, top = [-FAR, -FAR, m.w + 2 * FAR, mid + FAR], low = [-FAR, mid, m.w + 2 * FAR, mid + FAR], up = f => { g.save(); g.translate(0, mid); g.scale(1, Math.max(0.01, -a)); g.translate(0, -mid); part(top, () => whole(f)); g.restore(); };
      if (behind) { if (a < 0) up(back); g.save(); round(-e2, mid - e2, m.w + 2 * e2, mid + 2 * e2); part(low, () => whole(back)); g.restore(); } else { g.save(); round(-e2, mid, m.w + 2 * e2, mid + e2); part(low, () => whole(front)); g.restore(); if (a < 0) up(front); else { g.save(); g.translate(0, mid); g.scale(1, Math.max(0.01, a)); round(-e2, 0, m.w + 2 * e2, mid + e2, true); part([-FAR, -FAR, m.w + 2 * FAR, mid + FAR], () => whole(back)); g.restore(); } }
    } else if (m.fold === 'side' && q < 1) {
      const mid = m.w / 2, L = [-FAR, -FAR, mid + FAR, m.h + 2 * FAR], Q = [mid, -FAR, mid + FAR, m.h + 2 * FAR], lid = (f, rect, v) => { g.save(); g.translate(mid, 0); g.scale(Math.max(0.01, v), 1); g.translate(-mid, 0); part(rect, () => whole(f)); g.restore(); };
      if (behind) { if (a < 0) lid(back, Q, -a); part(L, () => whole(back)); } else { part(Q, () => whole(front)); if (a < 0) lid(front, L, -a); else lid(back, Q, a); }
    } else whole(face);
    if (k < 1) { g.globalAlpha = 0.35 * (1 - k); g.fillStyle = '#1c0f2c'; g.globalCompositeOperation = 'source-atop'; g.fillRect(-FAR, -FAR, m.w + 2 * FAR, m.h + 2 * FAR); }
    g.restore();
  }
  const api = { MODELS, COLORS, POCKET, CASES, STICKERS, WALLS, RINGS, MOST, SIZE, NAME, nameOf, spot, code, label, font, ceiling, read, write, draw, spots, sheet, bounds, above, sticker, open: m => m.fold === 'side' ? 0 : 1, wall: (id, g, w, h, t, art) => PAINT[id](g, w, h, t, art), design };
  root.PurpurinaPhone = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
