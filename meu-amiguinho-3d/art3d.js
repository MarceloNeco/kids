/* Meu Pequeno Amiguinho 3D — the pictures of the buddy. Takes the place of the drawing of ../meu-amiguinho/arte.js for everything that shows a
   buddy (AmiguinhoArte: svg, pedacos, geo, encher, cabide, cabideBaixo, miniAcess…); boxes, certificate and showcase stay from there.
   A.svg only says which picture goes where (<image data-k="picture~colours">); when it enters the page, the picture is taken from the packs
   (pack-*.bin, map in layers.js), painted once with the colours picked (tint.js) and kept. Nothing is 3D at play time: light on an old tablet.
   Frame: 300 × 396 units (from y = -24), floor at 346. */
(function (root) {
  'use strict';
  var A = root.AmiguinhoArte, D = root.AmiguinhoDados, L = root.BuddyLayers.layers, T = root.BuddyTint, W = root.BuddyWear, FLOOR = 346;
  function n2(v) { return Math.round(v * 100) / 100; }
  function has(name) { return Object.prototype.hasOwnProperty.call(L, name); }
  function tone(h, v) { return v ? A.comTom(h, v) : h; }
  function lighter(h, k) { return T.hex(T.mix(T.rgb(h), [255, 253, 250], k)); }
  function darker(h, k) { var c = T.rgb(h); return T.hex([c[0] * (1 - k), c[1] * (1 - k * 1.06), c[2] * (1 - k * 1.02)]); }
  // 'c' = the colour picked; 'c+0.4' lighter; 'c-0.3' darker; '#hex' fixed
  function rule(r, c) {
    if (!r) return null; if (r.charAt(0) === '#') return r; var v = parseFloat(r.slice(1)) || 0;
    function one(h) { return v > 0 ? lighter(h, v) : v < 0 ? darker(h, -v) : h; }
    return typeof c === 'string' ? one(c) : c.map(one);
  }

  /* ---------- pictures: packs, paint, cache ---------- */
  var packs = {}, ready = {}, order = [], waiting = {}, MAX = 220, here = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  function packOf(name) { return /^(body|head|marks|extra|eye|stitch)\//.test(name) ? 'plush' : /^wear\//.test(name) ? 'wear' : 'extras'; }
  function pack(p) { return packs[p] || (packs[p] = fetch(here + 'pack-' + p + '.bin').then(function (r) { if (!r.ok) throw new Error(p); return r.arrayBuffer(); }).catch(function (e) { delete packs[p]; throw e; })); }
  function bytes(name, kind) { var at = L[name][kind]; return pack(packOf(name)).then(function (b) { return new Blob([new Uint8Array(b, at[0], at[1])], { type: 'image/webp' }); }); }
  function picture(blob) { return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(blob); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error('picture')); }; i.src = u; }); }
  // the last grey pictures stay open: the same body in another colour does not open them again
  var open = {}, opened = [];
  function grey(name, kind) {
    var k = name + '~' + kind, i = opened.indexOf(k); if (i >= 0) opened.splice(i, 1); opened.push(k); if (opened.length > 40) delete open[opened.shift()];
    return open[k] || (open[k] = bytes(name, kind).then(picture).catch(function (e) { delete open[k]; throw e; }));
  }
  // is a picture still on the page (or in the holder, waiting its turn)? What nobody waits for any more is not painted
  function wanted(key) { return !!document.querySelector('image[data-k="' + key + '"]'); }
  // one picture at a time, letting the screen breathe; the buddy itself goes first (0), then the small pictures of the shelves (1), then the portraits nobody is waiting for (2)
  var line = [[], [], []], busy = false;
  function next() {
    if (busy) return; var t = line[0].shift() || line[1].shift() || line[2].shift(); if (!t) return; busy = true;
    setTimeout(function () { (t.rank < 2 && !wanted(t.key) ? Promise.reject(new Error('stale')) : t.f()).then(function (v) { busy = false; t.ok(v); next(); }, function (e) { busy = false; t.no(e); next(); }); }, 0);
  }
  function turn(key, rank, f) { return new Promise(function (ok, no) { line[rank].push({ key: key, rank: rank, f: f, ok: ok, no: no }); next(); }); }
  function sooner(key, rank) { for (var r = rank + 1; r < 3; r++) for (var i = 0; i < line[r].length; i++) if (line[r][i].key === key) { var t = line[r].splice(i, 1)[0]; t.rank = rank; line[rank].push(t); return; } }
  // what is printed on the cloth: the same prints, words and patches of the current game, bent around the body
  var LANG = root.BolinhoIdioma ? root.BolinhoIdioma.atual() : 'pt', ROUND = [[/skirt|tutu|robe|gown/, 96], [/trunk|knit|cami|tank|vest|jacket[a-z-]*\/top|quilt/, 66], [/footies|pants|shorts|bermuda/, 84]];
  var font = null;                                         // a picture cannot use the font of the page: it goes inside
  function letters() { return font || (font = fetch(here + '../fontes/fredoka.woff2').then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok('<style>@font-face{font-family:Fredoka;src:url(' + f.result + ');font-weight:300 700}</style>'); }; f.readAsDataURL(b); }); }).catch(function () { font = null; return ''; })); }
  function print(spec, base, b, w, h, name) { return (/text|num|letra/.test(spec) ? letters() : Promise.resolve('')).then(function (f) { return cloth(spec, base, b, w, h, name, f); }); }
  function cloth(spec, base, b, w, h, name, style) {
    var P = A.print, c = new P.Ctx('tx'), s = '', x = 150, y = 254, o = {}, R = 0, i; ROUND.forEach(function (r) { if (!R && r[0].test(name)) R = r[1]; });
    spec.split('|').forEach(function (q) { var i = q.indexOf(':'); o[q.slice(0, i)] = q.slice(i + 1); });
    var vx = R ? 150 - R * 1.5708 : b[0], vw = R ? R * 3.1416 : b[2], all = '<rect x="' + (vx - 2) + '" y="' + (b[1] - 2) + '" width="' + (vw + 4) + '" height="' + (b[3] + 4) + '" fill="'; s = all + base + '"/>';
    if (o.est === 'faixas') { for (i = 0; i < 6; i++) s += '<rect x="-50" y="' + (222 + i * 22) + '" width="400" height="10" fill="#fbf8f2"/>'; } else if (o.est === 'faixa') s += '<rect x="-50" y="244" width="400" height="16" fill="#fbf8f2"/>'; else if (o.est) { var u = c.estampa(o.est, base); if (u) s += all + u + '"/>'; }
    if (o.text) s += P.words({ t: { y0: y - 46 } }, { cor: base, texto: o.text, controle: o.pad }, { lang: LANG }); if (o.pad) s += P.pad(150, y + (o.text ? 17 : 2), o.text ? 0.8 : 1.15);
    if (o.num) s += '<text x="150" y="' + (y + 14) + '" text-anchor="middle" font-family="Fredoka, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="38" fill="#fffaf4">' + o.num + '</text>';
    if (o.sym) { var m = o.sym.split(':'); s += '<circle cx="150" cy="' + (y - 4) + '" r="19" fill="' + A.util.escuro(base, 0.25) + '"/>' + P.symbol(m[0], 150, y - 4, 13, '#' + m[1]); }
    if (o.emb === 'unicornio') s += P.unicorn(c, 150, y - 4); else if (o.emb === 'capivara') s += P.patch(c, 'capivara', 150, y, 17); else if (o.emb === 'gatinho') s += '<g transform="translate(178 290) scale(1.1)"><circle r="8" fill="#f2c48c"/><path d="M-7,-3 l0,-9 l6,4z M7,-3 l0,-9 l-6,4z" fill="#f2c48c"/><circle cx="-3" cy="-1" r="1.2" fill="#2a2230"/><circle cx="3" cy="-1" r="1.2" fill="#2a2230"/><path d="M-2,3 q2,2 4,0" stroke="#8a4a3a" fill="none"/></g>'; else if (o.emb === 'escudo') s += P.emblem(c, 'escudo', 166, 246); else if (o.emb) s += P.emblem(c, o.emb, 150, y);
    if (o.patch) { var mid = !(o.text || o.emb || o.sym || o.num || o.pad); s += P.patch(c, o.patch, mid ? 150 : 180, mid ? y - 2 : 234, mid ? 16 : 10); }
    var k = w / b[2], sw = Math.ceil(vw * k), svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + sw + '" height="' + h + '" viewBox="' + [vx, b[1], vw, b[3]].join(' ') + '" preserveAspectRatio="none"><defs>' + style + c.defs.join('') + '</defs>' + s + '</svg>';
    return new Promise(function (ok, no) {
      var im = new Image(); im.onerror = function () { no(new Error('print')); }; im.onload = function () {
        var t = document.createElement('canvas'); t.width = w; t.height = h; var g = t.getContext('2d', { willReadFrequently: true }); if (!R) g.drawImage(im, 0, 0, w, h);
        else for (var q = 0; q < w; q += 2) { var v = Math.max(-1, Math.min(1, (b[0] + (q + 1) / k - 150) / R)), a0 = Math.asin(v), dw = Math.max(1, 2 / Math.max(0.25, Math.cos(a0))); g.drawImage(im, Math.max(0, Math.min(sw - dw, (a0 * R + vw / 2) * k - dw / 2)), 0, dw, h, q, 0, 2, h); }
        ok(t);
      }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  // small: '' sharp, 's' for the shelves, 'q' quick, only while a finger drags a bar
  // key: picture~kind~small~colours (base;light;accent;mark, gradients with '-')~mask~top,height~print
  function make(key, rank) {
    var k = key.split('~'), name = k[0], small = k[2] === 's' ? 0.36 : k[2] === 'q' ? 0.5 : 1;
    if (k[1] === 'c') return bytes(name, 'c');
    var c = k[3].split(';').map(function (v) { v = v.split('-').map(function (h) { return '#' + h; }); return v.length > 1 ? v : v[0]; }), mask = k[4] && L[k[4]].m ? k[4] : null;
    return turn(key, rank, function () {
      return Promise.all([grey(name, 's'), mask ? grey(mask, 'm') : null]).then(function (p) {
        var w = Math.ceil(p[0].naturalWidth * small), h = Math.ceil(p[0].naturalHeight * small);
        return (k[6] ? print(k[6], typeof c[0] === 'string' ? c[0] : c[0][0], L[name].b, w, h, name) : Promise.resolve(null)).then(function (tex) { var out = T.paint(p[0], p[1], { base: c[0], light: c[1], accent: c[2], mark: c[3] }, k[5].split(',').map(Number), tex, small); return new Promise(function (ok, no) { out.toBlob(function (b) { if (b) ok(b); else no(new Error('paint')); }, 'image/webp', 0.92); }); });
      });
    });
  }
  function get(key, rank) {
    if (ready[key]) return Promise.resolve(ready[key]); if (rank === undefined) rank = key.split('~')[2] === 's' ? 1 : 0;
    if (waiting[key]) { sooner(key, rank); return waiting[key]; }
    return (waiting[key] = make(key, rank).then(function (b) {
      delete waiting[key]; ready[key] = { url: URL.createObjectURL(b), blob: b }; order.push(key);
      if (order.length > MAX) { var used = {}; document.querySelectorAll('image[data-k]').forEach(function (e) { used[e.getAttribute('data-k')] = 1; }); order = order.filter(function (o, i) { if (i > order.length - MAX * 0.7 || used[o]) return true; URL.revokeObjectURL(ready[o].url); delete ready[o]; return false; }); }
      return ready[key];
    }, function (e) { delete waiting[key]; throw e; }));
  }
  function fill(img) {
    var k = img.getAttribute('data-k'); if (!k || img.getAttribute('href')) return;
    if (!img.maSeen) { img.maSeen = 1; img.addEventListener('load', function () { img.maOk = 1; whole(img); }); }
    if (ready[k]) { img.setAttribute('href', ready[k].url); return; }
    get(k).then(function (r) { document.querySelectorAll('image[data-k]:not([href])').forEach(function (e) { if (e.getAttribute('data-k') === k) { if (!e.maSeen) { e.maSeen = 1; e.addEventListener('load', function () { e.maOk = 1; whole(e); }); } e.setAttribute('href', r.url); } }); }).catch(function () { setTimeout(function () { if (img.isConnected) fill(img); }, 2500); });
  }
  // a drawing only appears when all its pictures arrived (extra.css hides .ma-all without .ma-ok): never in pieces
  function pictures(el) { return [].slice.call(el.querySelectorAll('image[data-k]')); }
  function whole(e) { var g = e.closest('.ma-all') || e.ownerSVGElement; if (g && !g.classList.contains('ma-ok') && pictures(g).every(function (i) { return i.maOk; })) { g.classList.add('ma-ok'); var h = g.closest('.ma-wait'); if (h) h.classList.remove('ma-wait'); } }

  /* ---------- changing what is on the screen without a blink ---------- */
  // The drawing on the screen stays until the next one is complete, in a holder outside the screen; then they change places at once.
  // While one is being painted only the latest request waits: dragging a bar shows as many shades as the device can paint, and no line builds up.
  var holder = null;
  function drawing(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function hold(svg) { if (!holder) { holder = document.createElement('div'); holder.id = 'maHolder'; holder.setAttribute('aria-hidden', 'true'); holder.style.cssText = 'position:fixed;left:-3000px;top:0;width:300px;height:396px;overflow:hidden;pointer-events:none'; document.body.appendChild(holder); } holder.appendChild(svg); }
  function keysOf(el) { return pictures(el).map(function (i) { return i.getAttribute('data-k'); }); }
  function arrive(svg, rank) {                               // all pictures painted, loaded and decoded
    return Promise.all(pictures(svg).map(function (i) {
      if (i.maOk) return null;
      return get(i.getAttribute('data-k'), rank).then(function (r) { var d = new Image(); d.src = r.url; return (d.decode ? d.decode().catch(function () {}) : Promise.resolve()).then(function () { return new Promise(function (ok) { i.addEventListener('load', function () { i.maOk = 1; ok(); }); i.addEventListener('error', ok); i.setAttribute('href', r.url); }); }); });
    }));
  }
  // host: the box; old: the drawing to be replaced (without one, the new drawing goes in at once and appears when complete); done(svg) after the change
  A.swap = function (host, old, html, done) {
    var svg = drawing(html), job = host.maJob || (host.maJob = { busy: null, next: null });
    if (!old) { host.textContent = ''; host.classList.add('ma-wait'); host.appendChild(svg); host.maJob = null; if (done) done(svg); return; }
    job.next = { svg: svg, done: done }; host.maFill = null; if (!job.busy) turnOver(host, job);
  };
  function turnOver(host, job) {
    var n = job.next, old = host.querySelector('svg'); job.next = null; if (!n || host.maJob !== job) return;
    // the same pictures (another step, another size): they just move to the new drawing
    var have = {}, now = pictures(old); now.forEach(function (i) { if (i.maOk) have[i.getAttribute('data-k')] = i; });
    if (keysOf(n.svg).every(function (k) { return have[k]; })) { pictures(n.svg).forEach(function (i) { var k = i.getAttribute('data-k'); if (have[k] && have[k] !== 1) { i.parentNode.replaceChild(have[k], i); have[k] = 1; } }); return change(host, job, old, n); }
    job.busy = n; hold(n.svg);
    arrive(n.svg, n.svg.innerHTML.indexOf('~t~s~') > 0 ? 1 : 0).then(function () { job.busy = null; if (host.maJob !== job) { n.svg.remove(); return; } change(host, job, host.querySelector('svg'), n); },
      function () { job.busy = null; n.svg.remove(); if (host.maJob !== job) return; if (!job.next) job.next = n; setTimeout(function () { if (!job.busy) turnOver(host, job); }, job.next === n ? 2500 : 0); });
  }
  function change(host, job, old, n) {
    var g = n.svg.querySelector('.ma-all') || n.svg; g.classList.add('ma-ok', 'ma-now');
    host.classList.remove('ma-wait'); if (old) old.replaceWith(n.svg); else host.appendChild(n.svg);
    if (host.maFill) A.encher(host, host.maFill[0], host.maFill[1]);
    if (n.done) n.done(n.svg); if (job.next) turnOver(host, job);
  }
  // a panel that is written again keeps the small pictures it already had; one that changed stays until the new one is complete
  var kept = null;
  function nameOf(b) { var d = b.dataset; return ['base', 'roupa', 'baixo', 'acess'].map(function (k) { return d[k] ? k + ':' + d[k] : ''; }).join(''); }
  function shown(p) { return [].filter.call(p.querySelectorAll('button'), function (b) { return nameOf(b) && b.querySelector('svg image[data-k]'); }); }
  A.keep = function (p) { kept = {}; shown(p).forEach(function (b) { var s = b.querySelector('svg'); if ((s.querySelector('.ma-all') || s).classList.contains('ma-ok')) kept[nameOf(b)] = s; }); };
  A.reuse = function (p) {
    var k = kept; kept = null; if (!k) return;
    shown(p).forEach(function (b) { var s = b.querySelector('svg'), o = k[nameOf(b)]; if (!o) return; s.replaceWith(o); if (keysOf(s).join() !== keysOf(o).join() || s.getAttribute('viewBox') !== o.getAttribute('viewBox')) A.swap(b, o, s.outerHTML); });
  };
  // the small pictures of a shelf are painted when they come near the screen
  var near = root.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (e) { if (!e.isIntersecting) return; near.unobserve(e.target); e.target.querySelectorAll('image[data-k]').forEach(fill); }); }, { rootMargin: '120px' }) : null;
  function fillAll(el) {
    if (el.nodeType !== 1 || holder && holder.contains(el)) return; if (el.tagName === 'image') { fill(el); return; }
    el.querySelectorAll('image[data-k]').forEach(function (i) { var svg = i.ownerSVGElement; if (near && svg && !i.getAttribute('href') && i.getAttribute('data-k').split('~')[2] === 's') near.observe(svg); else fill(i); });
  }
  new MutationObserver(function (l) { l.forEach(function (m) { m.addedNodes.forEach(fillAll); }); }).observe(document.documentElement, { childList: true, subtree: true });
  // everything on the screen is painted (tests, and the certificate)
  A.settled = function () { if (holder && holder.firstChild) return new Promise(function (ok) { setTimeout(ok, 30); }).then(A.settled); var im = [].slice.call(document.querySelectorAll('image[data-k]')); return Promise.all(im.map(function (e) { return get(e.getAttribute('data-k')); })).then(function () { return new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(ok); }); }); }); };
  // a drawing that leaves the page (certificate, portrait for the other games) carries its pictures inside
  A.embed = function (svg) {
    var keys = {}; svg.replace(/data-k="([^"]+)"/g, function (m, k) { keys[k] = 1; });
    return Promise.all(Object.keys(keys).map(function (k) { return get(k, 2).then(function (r) { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { keys[k] = f.result; ok(); }; f.onerror = no; f.readAsDataURL(r.blob); }); }); })).then(function () { return svg.replace(/data-k="([^"]+)"/g, function (m, k) { return 'href="' + keys[k] + '"'; }); });
  };

  /* ---------- one picture of the buddy ---------- */
  function img(key, box, extra) { return '<image data-k="' + key + '" x="' + box[0] + '" y="' + box[1] + '" width="' + box[2] + '" height="' + box[3] + '"' + (extra || '') + ' preserveAspectRatio="none"/>'; }
  function flat(c) { return (typeof c === 'string' ? [c] : c).map(function (h) { return h.slice(1); }).join('-'); }
  function pic(name, colors, op, mask, tex) {
    if (!has(name) || op && op.vista === 'cabeca' && (L[name].b || L[name].d)[1] > 246) return ''; var l = L[name], out = '', r = l.r || {}, small = op && op.small ? 's' : op && op.quick ? 'q' : '';
    if (l.s) {
      var c = colors || {}, base = rule(r.b, c.base) || c.base || '#f4efe8', list = [base, c.light || rule(r.l, base) || '#ffffff', c.accent || rule(r.a, base) || '#f7a8b8', c.mark || rule(r.k, base) || '#33303a'];
      var grad = list.some(function (v) { return typeof v !== 'string'; }), m = mask && has(mask) ? mask : l.m ? name : '';
      if (m && !L[m].m) m = '';
      out += img(name + '~t~' + small + '~' + list.map(flat).join(';') + '~' + m + '~' + (grad ? n2((l.b[1] - 60) / 296) + ',' + n2(l.b[3] / 296) : '0,1') + (tex ? '~' + tex : ''), l.b);
    }
    if (l.c) out += img(name + '~c', l.d);
    return out;
  }
  function group(s, cls, px, py, more) { return s ? '<g' + (cls ? ' class="' + cls + '"' : '') + (px !== undefined ? ' data-px="' + px + '" data-py="' + py + '"' : '') + (more || '') + '>' + s + '</g>' : ''; }

  /* ---------- colours of each animal ---------- */
  var LOOK = root.BuddyLooks;
  function furOf(a) {
    var f = D.pelo[a.pelo] || D.PELOS[0], v = a.tom && a.tom.pelo || 0, k = LOOK[a.base] || {}, c = f.grad ? f.grad.map(function (h) { return tone(h, v); }) : tone(f.cor, v);
    var own = !v && a.pelo === (D.base[a.base] || {}).pelo && k.own;        // the colour each animal is born with is the one of the plush shop
    if (own) c = own;
    var mid = typeof c === 'string' ? c : c[c.length >> 1], q = T.rgb(mid), dark = (q[0] + q[1] + q[2]) / 765 < 0.34;
    return { base: c, light: rule(k.light || (dark ? 'c+0.45' : 'c+0.66'), c), accent: rule(k.accent || '#f3b3b6', c), mark: rule(dark && k.markDark || k.mark || 'c-0.42', mid), shine: !!f.brilho };
  }
  A.furOf = furOf;

  /* ---------- the buddy ---------- */
  var SHOULDER = 224, NECK = 208;
  A.geo = function (base) {
    return { base: base, corpo: 'pe', chao: FLOOR, cab: { x: 150, y: 148, rx: 72, ry: 64 }, t: { y0: 206, y1: 322, wt: 42, wb: 58 }, b: { x: 150, y: 268, rx: 60, ry: 56 }, olhoY: 148, pescoco: [150, 214], peito: [150, 250],
      mao: [[74, 274], [226, 274]], omb: [[110, SHOULDER], [190, SHOULDER]], pe: [[112, 338], [188, 338]], pes: [[112, 338], [188, 338]], pulso: [78, 262], pernas: [] };
  };
  // stuffing (0 to 120, 70 = as made): the whole buddy grows from small to its size (whole: the same on both sides, so the face
  // keeps its shape), and the body gets thin or chubby on top of that; the head follows the body (owner, 24/Dez/2026 and 01/Jan/2027)
  var SMALL = 0.34, GROWN = 45, THIN = 0.17, CHUBBY = 0.17;   // how much smaller when empty; the filling at which it has its size; how much thinner and fatter the body gets
  function plump(f) {
    var u = Math.max(0, Math.min(120, f === undefined || f === null ? 70 : f)), k = u < 70 ? (70 - u) / 70 : (u - 70) / 50, v = Math.min(1, u / GROWN);
    return { g: Math.round((1 - SMALL * (1 - v * v * (3 - 2 * v))) * 1e4) / 1e4, sx: n2((u < 70 ? 1 - THIN * k : 1 + CHUBBY * k) * 100) / 100, sy: Math.round((u < 70 ? 1 - 0.075 * k : 1 + 0.022 * k) * 1e4) / 1e4 };
  }
  function stuffing(f) {
    var e = plump(f), sx = e.sx, sy = e.sy;
    return { whole: 'translate(150 ' + FLOOR + ') scale(' + e.g + ') translate(-150 -' + FLOOR + ')', corpo: 'translate(150 ' + FLOOR + ') scale(' + sx + ' ' + sy + ') translate(-150 -' + FLOOR + ')', cabeca: 'translate(0 ' + n2((FLOOR - NECK) * (1 - sy)) + ')', rabo: 'translate(' + n2((sx - 1) * 41) + ' 0)', costas: 'translate(' + n2(150 - 150 * Math.min(1, sx)) + ' ' + n2(FLOOR * (1 - sy)) + ') scale(' + n2(Math.min(1, sx) * 100) / 100 + ' ' + sy + ')' };   // rabo: the tail keeps its size and goes along with the back; costas: wings and backpacks do not get wider
  }
  // where a point of the body (as made, on the floor) is in the picture once the buddy is filled and lifted
  A.stuffed = function (a, x, y) { var e = plump(a.fofura); return [150 + (x - 150) * e.sx * e.g, FLOOR + ((y - FLOOR) * e.sy - A.levantar(a)) * e.g]; };
  A.encher = function (box, a, f) { box.maFill = [a, f]; var s = stuffing(f); [].forEach.call(box.querySelectorAll('.ma-enche'), function (g) { g.setAttribute('transform', s[g.getAttribute('data-enche')]); }); };
  // on a skateboard or skates the buddy goes up, so the wheels are on the floor
  A.levantar = function (a) { var l = 0, X = a.acess || {}, k; for (k in X) l = Math.max(l, root.BuddyExtras.lift[X[k]] || 0); if (!l) wearing(a).forEach(function (w) { ['feet', 'bottom'].forEach(function (p) { var q = L[w.n + '/' + p], b = q && (q.b || q.d); if (b) l = Math.max(l, Math.ceil(b[1] + b[3] - 367)); }); }); return l; };   // soles are thicker than bare feet

  var BLUSH = { rosa: '#f2718f', pessego: '#f58a5c', coracao: '#ef5f86' };
  function cheeks(a, id) {
    var s = '', b = a.bochecha; if (!b || b === 'nenhuma') return '';
    [-1, 1].forEach(function (k) {
      var x = 150 + k * 47, y = 172;
      if (b === 'sardas') [[-7, -2], [0, 3], [7, -2]].forEach(function (q) { s += '<circle cx="' + (x - k * 2 + q[0]) + '" cy="' + (y - 2 + q[1]) + '" r="1.9" fill="#8a4a2a" opacity=".55"/>'; });
      else if (b === 'coracao') s += '<path d="' + A.util.coracaoD(x, y, 7) + '" fill="#ef5f86" opacity=".62"/>';
      else s += '<ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="9.5" fill="url(#' + id + '-bl)"/>';
    });
    return s;
  }
  function colorOf(it, id, v) { var c = it && it.cores !== undefined && D.CORES[id] ? D.CORES[id].hex : (D.CORES[(it && it.padrao || {}).cor] || {}).hex; return tone(c || '#f59ac0', it && it.cores ? v : 0); }
  function wearing(a) {                                    // the pieces on, each with its colours
    var tm = a.tom || {}, l = W.of(a, D, colorOf(D.roupa[a.roupa], a.corRoupa, tm.roupa), colorOf(D.baixo[a.baixo], a.corBaixo, tm.baixo)), X = a.acess || {};
    Object.keys(X).forEach(function (cx) { var id = X[cx], it = D.acess[id], c; if (!it) return; c = D.CORES[a.corAcess && a.corAcess[id] || it.cor]; l = l.concat(root.BuddyExtras ? root.BuddyExtras.of(id, tone(c ? c.hex : '#f59ac0', tm.acess && tm.acess[id]), a) : []); });
    return l;
  }
  function draw(a, op) {
    op = op || {}; var id = op.id || 'ma', base = a.base, look = LOOK[base], anim = op.anim, defs = '', bare = op.onlyClothes;
    if (!look) return { defs: '', body: '' };
    var c = furOf(a), coat = 'body/' + (look.coat || 'short') + '/', marks = 'marks/' + base + '/', on1 = wearing(a), H = 'head/' + base + '/', st = stuffing(a.fofura);
    function on(place) { return on1.map(function (w) { if (w.only && place.indexOf(w.only) !== 0) return ''; var s = pic(w.n + '/' + place, w.c, op, null, w.tex); return s ? (w.o ? '<g opacity="' + w.o + '">' + s + '</g>' : s) + (w.svg || '') : ''; }).join(''); }
    function fur(part) { return bare ? '' : pic(coat + part, c, op, marks + part); }
    function arm(k, side) { return group(fur('arm-' + side) + on('sleeve-' + side) + on('hand-' + side), 'ma-braco', k < 0 ? 110 : 190, SHOULDER); }
    var ground = on('ground'), behind = on('back'), tail = bare ? '' : group(pic('extra/' + base + '/tail', c, op), 'ma-rabo', 176, 300), body = on('floor') + fur('legs') + fur('torso') + on('bottom') + on('feet') + on('top') + on('strap') + arm(-1, 'l') + arm(1, 'r') + on('neck') + on('lap') + on('front');
    var eyes = '', style = a.estiloOlho === 'bordado' ? 'stitch/' : 'eye/';
    if (!bare && !look.screen) ['l', 'r'].forEach(function (s) { eyes += group(pic(style + (a.olhos || 'preto') + '/' + s, null, op) + (a.estiloOlho === 'cilios' ? pic('eye/lash/' + s, null, op) : ''), 'ma-olho'); });
    var head = bare ? '' : pic(H + 'mane', c, op); head = on('head-back') + head + (bare ? '' : pic(H + 'head', c, op) + cheeks(a, id) + eyes + pic(H + 'face', c, op) + pic(H + 'front', c, op)) + on('lens') + on('glasses') + on('hat') + on('bow');
    if (!bare && BLUSH[a.bochecha]) defs += '<radialGradient id="' + id + '-bl"><stop offset="0" stop-color="' + BLUSH[a.bochecha] + '" stop-opacity=".62"/><stop offset=".55" stop-color="' + BLUSH[a.bochecha] + '" stop-opacity=".34"/><stop offset="1" stop-color="' + BLUSH[a.bochecha] + '" stop-opacity="0"/></radialGradient>';
    if (!bare && !op.small) defs += '<radialGradient id="' + id + '-sh"><stop offset="0" stop-color="#3a1830" stop-opacity=".34"/><stop offset=".6" stop-color="#3a1830" stop-opacity=".16"/><stop offset="1" stop-color="#3a1830" stop-opacity="0"/></radialGradient>';
    function wrap(s, part) { return s ? '<g class="ma-enche" data-enche="' + part + '" transform="' + st[part] + '">' + s + '</g>' : ''; }
    var sh = (bare || op.small ? '' : '<ellipse cx="150" cy="' + (FLOOR + 8) + '" rx="104" ry="15" fill="url(#' + id + '-sh)"/>'), s = group(group(wrap(ground, 'corpo') + wrap(behind, 'costas') + wrap(tail, 'rabo') + wrap(body, 'corpo'), anim ? 'ma-corpo' : '', 150, FLOOR) + wrap(group(head, anim ? 'ma-cabeca' : '', 150, NECK), 'cabeca'), anim ? 'ma-respira' : '', 150, FLOOR), up = bare ? 0 : A.levantar(a); if (up) s = '<g transform="translate(0 -' + up + ')">' + s + '</g>';
    // the size follows the filling only where the buddy is alive on a stage (vivo.js, or a caller that says `sized`): a portrait shows it at its size
    return { defs: defs, body: group(anim || op.sized ? '<g class="ma-enche" data-enche="whole" transform="' + st.whole + '">' + sh + s + '</g>' : sh + s, 'ma-all' + (anim ? ' ma-viva' : '')) };
  }
  function svg(d, vb, op) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(' ') + '"' + (op.largura ? ' width="' + op.largura + '" height="' + op.altura + '"' : '') + ' class="ma-svg"' + (op.rotulo ? ' role="img" aria-label="' + A.util.esc(op.rotulo) + '"' : ' aria-hidden="true"') + '><defs>' + d.defs + '</defs>' + d.body + '</svg>'; }
  A.caixaVista = function (a, view) { return view === 'cabeca' ? [36, 18, 228, 228] : [0, -24, 300, 396]; };
  A.svg = function (a, op) { op = op || {}; if (op.vista === 'cabeca') op = Object.assign({ small: 1 }, op); return svg(draw(a, op), op.viewBox || A.caixaVista(a, op.vista), op); };
  A.pedacos = function (a, op) { var d = draw(a, op); return { defs: d.defs, corpo: d.body }; };

  /* ---------- small pictures: a piece on the shelf ---------- */
  function boxOf(list) { var b = null; Object.keys(L).forEach(function (n) { if (!list.some(function (w) { return n.indexOf(w.n + '/') === 0 && !(w.only && n.slice(w.n.length + 1).indexOf(w.only) !== 0); })) return; [L[n].b, L[n].d].forEach(function (q) { if (!q) return; b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0] + q[2]), Math.max(b[3], q[1] + q[3])] : [q[0], q[1], q[0] + q[2], q[1] + q[3]]; }); }); return b; }
  function square(b, pad) { var s = Math.max(b[2] - b[0], b[3] - b[1]) + pad * 2; return [n2((b[0] + b[2]) / 2 - s / 2), n2((b[1] + b[3]) / 2 - s / 2), n2(s), n2(s)]; }
  function piece(b, op) { return svg(draw(b, { id: op && op.id, onlyClothes: 1, small: 1 }), square(boxOf(wearing(b)) || [0, -24, 300, 372], 8), {}); }
  A.cabide = function (a, id, op) { if (id === 'nenhuma') return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="26" fill="none" stroke="#cdb8c8" stroke-width="7"/><path d="M32,68 L68,32" stroke="#cdb8c8" stroke-width="7"/></svg>'; return piece(Object.assign({}, a, { base: 'urso', roupa: id, baixo: null, acess: {}, fofura: 70, patch: 'nenhum' }), op); };
  A.cabideBaixo = function (a, id, op) { return piece(Object.assign({}, a, { base: 'urso', roupa: 'nenhuma', baixo: id, acess: {}, fofura: 70 }), op); };
  A.miniAcess = function (a, id, op) { var b = Object.assign({}, a, { roupa: 'nenhuma', baixo: null, acess: {}, fofura: 70 }); b.acess[D.acess[id].caixa] = id; return piece(b, op); };
  // is everything this outfit, bottom or accessory needs already modelled?
  A.made = function (l) { return l.length > 0 && l.every(function (w) { return A.has(w.n); }); };
  A.has = function (name) { return Object.keys(L).some(function (n) { return n.indexOf(name + '/') === 0; }); };

  // the packs start to arrive with the page
  root.BuddyLayers.packs.forEach(function (p) { pack(p).catch(function () {}); });
})(window);
