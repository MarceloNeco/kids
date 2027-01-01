/* Haircut module of the Peluqueria — the hair (specs docs/specs/estudio-fatia-1.md to estudio-fatia-5.md). The rules and the numbers are the ones
   the hair proofs settled (prova-cabelo/salon.js; specs docs/specs/estudio-prova-salao.md and estudio-prova-camadas.md).
   No hair is drawn by code. Each client is a painting with very short hair; over it, the painting of the full hair. What is
   kept of a hair is, for each strand, where each of its three layers was cut. The screen is always made from those
   numbers: the full hair painting, seen through a mask that is whole up to each cut and fades at the end.
   Straight hair: a strand is a column, it hangs from top to bottom, and hair that is no longer joined to the hair on the head
   falls too. Coily hair: a strand grows outwards from the head, in every direction, so a cut makes the hair smaller.
   The scissors cut one layer at each pass of the finger, the clipper cuts the three at once, the tonic makes the strands it rubs grow back, undo takes the last
   gesture back.
   A client may arrive messy: one more painting, the messy hair, over the full hair. The comb takes it away little by
   little where it passes (for each cell: how many passes it got and how many it asks for; a knot asks for more; spec
   docs/specs/estudio-fatia-18.md) and the tidy hair is what was under it; nothing is
   cut and nothing falls. A piece of the mess hangs from the mess over the tidy hair: it is never seen more than
   the mess on its way back to the head, so it goes with it, little by little, and no wisp is left loose in the air. While the hair is messy the scissors and the tonic do nothing; once it is tidy, the comb does nothing.
   The dye is one more number for each cell: no colour, or one of the colours of the list. The finger writes it, undo takes
   a pass of it back, and the hair is painted with it: on the screen and when it falls.
   A client may have a braid: one more painting, the hair braided. The finger with the braid makes it seen where it
   passes (one number for each cell: how braided the hair is there) and the loose hair is not seen in the same place;
   with most of it made the rest makes itself. The comb takes it away where it passes. While there is braid, nothing
   else cuts, grows or dyes the hair.
   A client may be seen from another side (spec docs/specs/estudio-fatia-16.md): a view is one more line (the list views
   of clients.js), with its own paintings and its own strands, built like a client once its paintings have come. Its line
   says whose view it is (of) and which hair of that client it shows (fits): the columns and the heights that match. When
   the head turns, the cuts of the strands that changed since the last turn, the dye when it changed, and how wet the hair
   is go from the one in the chair to the other. A view may have its braids (spec docs/specs/estudio-fatia-17.md): the head
   turns with braids in the hair too, and the other one gets as much braid as this one has (even), in the same colour.
   A client may have more than one view (spec docs/specs/estudio-fatia-19.md): each keeps its own last turn (other). The
   wheel of the salon goes to the first one; the reveal asks for each by name (sides, toward), and from a view to another
   the hair passes through the client, unseen. A view may be mirrored (flip: its columns run the other way, the screen
   draws it the other way round, and it is built when it is first wanted and given back when a client sits down), or
   of the reveal alone (only: 'reveal': the wheel of the salon never goes to it; spec docs/specs/estudio-fatia-20.md), and its
   smile may be a whole body with another face (whole), which takes the place of the body while it shows.
   This file knows no client and no button: the clients come as a list (clients.js) and the screen
   (studio.js) says which tool is in the hand. */
(function () {
  'use strict';
  var d = document;
  var W = 1040, H = 1400, CELL = 4, GW = W / CELL, GH = H / CELL, N = GW * GH;
  var SHOT = [197, 60, 646, 870];                          // the piece of the painting the portrait of the arrival shows: head and shoulders
  var R = 30;                                              // half the width of the finger, in points of the painting
  var BAND = 10;                                           // the finger cuts a strand that has hair this close to it, along the strand
  var TIP = 12;                                            // the end that stays fades over this length
  var REACH = 6;                                           // a cut pulls the ends of this many strands on each side: a round corner, not a square one
  var UNCUT = 32000, BIG = 1e9;
  var L = 3;                                               // each strand is three layers, one behind the other; one pass of the finger cuts one of them
  var THICK = [0, 0.5, 0.8, 1], NEAR = 40, HOLD = 24;      // THICK: how full the hair looks with 0 to 3 layers; NEAR: a pass this close to an earlier cut is a pass at the same place; HOLD: the finger has left a strand when it is this far beyond its own edge from it
  var TRIES = 3, AGAIN = 1500;                             // a painting that did not come is asked this many times, this far apart (ms)
  var GROW = 16;                                           // how much the tonic makes a strand grow each time the finger passes
  var KEEP = 10;                                           // gestures that can be undone
  var SCARE = 60;                                          // cells of hair cut from the top of the head in one gesture that startle the client
  var OH = 1600;                                           // how long the startled face stays, in ms
  var FALL = 900;                                          // how long a cut piece takes to fall and fade, in ms
  var LOW = 320;                                           // the line of the eyebrows: the hair that holds the rest is above it
  var SKIN = 40;                                           // coily hair: how far along a strand the outline of the head is
  var COMB = 70, SOFT = 28;                                // half the width of the comb, and the soft rim of what it tidies, in points of the painting
  var TIDY = 0.8;                                          // this much of the mess combed: the rest tidies by itself
  var STEADY = 12;                                         // the comb counts its way once it is this far from where it was, in points of the painting: a finger that rests and trembles combs nothing
  var QUIET = 64;                                          // less than this much of its mess left (of 255): a place is combed
  var GLAD = 1300;                                         // how long the smile of a tidy hair stays, in ms
  var WET = 0.04;                                          // how much one move of the spray wets the hair (all wet is 1)
  var DRY = 1500;                                          // the dryer takes all wet hair to dry in this long, in ms
  var DAMP = 0.5, WIDE = 1.5;                              // from this wet on, the comb tidies a band this many times wider
  var FADE = 450;                                          // how long the rest of the mess takes to go away, in ms
  var HEM = 24;                                            // the soft rim of what the comb unbraids, in points of the painting
  var MELT = 72;                                           // the soft line above which the braid stays when less of it comes from the other view, in points of the painting
  var LOCK = 34, RIM = 16;                                 // a lock of braid: half its width, and its soft rim, in points of the painting
  var SWIFT = 900;                                         // a lock grows from the root to the finger this fast, in points a second
  var HELP = 800;                                          // the rest of the braid makes itself, from the root to the tips, in this long, in ms
  var GAP = 4, AROUND = 3;                                 // a way that pays to pass from one braid to another: how much darker than the braid around it (the cells up to AROUND away) a cell is counts GAP times, up to the whole price
  var EDGE = 12, NIGH = 6, SLANT = 3;                      // the soft edge of the rest that makes itself, how close to the hair a finger is on it, and how far aside a braid that falls leans in one row, in cells
  var WOVEN = 0.7, LOOSE = 0.03;                           // this much of the braid made: the rest makes itself; this little of it left under the comb: the rest goes
  var TILE = 64;                                           // the dye is put on the hair in squares of this many cells
  var DYE = 44, LIFT = 0.35;                               // half the width of the finger with the dye, in points of the painting; how much light of its colour a dye gives the hair (dark hair would stay dark)
  var LATE = ['blink', 'oh', 'smile', 'spare', 'scalp', 'braid'], due = 0;   // what can be coloured after the client has sat down
  var FACE = ['body', 'blink', 'oh', 'smile'];             // the pictures of a client that are on the page, from the back to the front
  var stage, box, figure, bc, fc, kc, xc, xb, mx, pl, on = {}, clients = {}, ready = false, fading = 0;
  var mark = new Uint8Array(N), queue = new Int32Array(N), gone = new Uint8Array(N), runAt = new Int32Array(GW + 1), run0 = new Int16Array(N), run1 = new Int16Array(N), runOf = new Int16Array(N), flag = new Uint8Array(512), todo = [], changed = [];
  var seenAt = new Int32Array(512), sample = 0;
  var shape = d.createElement('canvas');
  var down = false, finger = -1, px = 0, py = 0, pieces = [], running = false, last = 0, drying = false, aim = false, blown = 0;
  var step = 0, armed = [];                                // the count of places the finger was at, and the strands under a pass
  var cur = null, name = '', tool = null, gear = null, restX = 0, restY = 0, gesture = null, face = 'calm', timer = 0;   // gear: the line of the tool in the hand (clients.js)
  var dyes = [], ink = 0, tub = null, tinted = null, owner = null, spot = [0, 0, 0, 0], noted = new Int32Array(N), stamp = 0;   // the colours of dye (clients.js), the one the finger paints (its place in the list, from 1; 0 takes the dye off), the small sheet where dyed hair is made, the hair with the dye on it and whose it is, the cells a pass changed, and the gesture that last wrote each cell down for the undo
  var stats = { paints: 0, dropped: 0, moves: 0, work: 0, worst: 0, grown: 0, growth: 0, rooted: 0, woven: 0 };
  var locks = [], sweep = -1, front = 0, ticking = false, clock = 0, closing = false, prior = -1;   // the locks of braid that grow, the rest that makes itself (where it is in the list, how far it went), and a gesture that waits for them to end
  var gentle = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);   // less motion asked on the device: a lock is whole at once

  // a picture, in WebP; a device that cannot open WebP gets the PNG copy
  // a painting: the WebP, or its PNG copy; one that did not come is asked again, and done(null) says it never came
  function load(file, into, done) {
    var img = into || new Image(), png = false, n = 0;
    function ask() { img.src = file + (png ? '.png' : '.webp'); }
    img.onload = function () { done(img); };
    img.onerror = function () {
      if (!png) { png = true; ask(); return; }
      if (++n >= TRIES) { done(null); return; }
      png = false; setTimeout(ask, AGAIN);
    };
    ask();
  }
  function sheet(pic) { var c = d.createElement('canvas'); c.width = W; c.height = H; if (pic) c.getContext('2d').drawImage(pic, 0, 0, W, H); return c; }
  function small(c, light) {                               // how solid the picture is in each cell: halved twice, each cell gets the mean of its 16 points (light, when given: how light each cell is, too)
    var w = W, h = H, half, data, out = new Uint8Array(N), i;
    while (w > GW) { half = d.createElement('canvas'); half.width = w / 2; half.height = h / 2; half.getContext('2d').drawImage(c, 0, 0, w, h, 0, 0, w / 2, h / 2); c = half; w /= 2; h /= 2; }
    data = c.getContext('2d').getImageData(0, 0, GW, GH).data;
    for (i = 0; i < N; i++) { out[i] = data[i * 4 + 3]; if (light) light[i] = 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2]; }
    return out;
  }

  // everything a client needs, made once from the paintings: where the hair is seen, which strand each cell belongs to and
  // how far along the strand it is, the cells of each strand, the hair that sits on the head
  // the messy hair of a client: its painting, and how much of it is still seen in each cell (255: all of it)
  function tangle(c) {
    var seen, i;
    c.mess = sheet(c.pics.messy); seen = small(c.mess);
    c.hairy = new Uint8Array(N); c.total = 0;
    for (i = 0; i < N; i++) if (seen[i] > 60) { c.hairy[i] = 1; c.total++; }
    c.veil = d.createElement('canvas'); c.veil.width = GW; c.veil.height = GH; c.vc = c.veil.getContext('2d');
    c.wild = c.vc.createImageData(GW, GH);
    c.passed = new Float32Array(N); c.asked = null; c.swept = 0;       // the passes of the comb each cell got, and how many it asks for (knot, when the comb comes)
    c.left = 0; c.tangled = false;
  }
  // each cell hangs from a cell beside it, on its way back to the mess that is over the tidy hair: c.from. That mess hangs
  // from nothing (the first c.rooted cells of c.order). The way back follows the paint of the mess, from a cell to the one
  // at its side; it goes through the air, or by a corner, only where the paint ends, one step at a time: a wisp must never
  // hang by a way that nobody sees. A cell comes after the one it hangs from.
  function hang(c, seen) {
    var from = c.from = new Int32Array(N), order = c.order = new Int32Array(N), n = 0, h = 0, a = 0, m, i;
    function spread(i, paint) {
      var gx = i % GW, gy = (i - gx) / GW, k, x, y, j;
      for (k = 0; k < 9; k++) {
        x = gx + k % 3 - 1; y = gy + Math.floor(k / 3) - 1; j = y * GW + x;   // an odd k is a cell at the side
        if (x < 0 || y < 0 || x >= GW || y >= GH || from[j] !== -2 || (paint && (seen[j] <= 60 || !(k & 1)))) continue;
        from[j] = i; order[n++] = j;
      }
    }
    c.paint = seen;
    for (i = 0; i < N; i++) { from[i] = -2; if (seen[i] > 60 && c.start[i]) { from[i] = -1; order[n++] = i; } }
    c.rooted = n;
    for (;;) {
      for (; h < n; h++) spread(order[h], true);          // over the paint, as far as it goes
      if (a === n) break;
      for (m = n; a < m; a++) spread(order[a], false);    // then one step through the air, from the cells not tried yet
    }
    c.hung = n;
  }
  // What falls is hair: the full hair alone (the hairline under it goes without falling), without the paint that is skin,
  // which would fall as an ear or an eye. The line of the client gives its outline (`plain`); without one, the points of
  // the colour of the skin go
  function loosen(c, front) {
    var x = again(c.loose, front), a = x.getImageData(0, 0, W, H), i;
    for (i = 0; i < c.holes.length; i++) a.data[c.holes[i]] = 0;
    c.tone = mean(a.data);
    if (!c.plain) { x.putImageData(a, 0, 0); return; }
    x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); outline(x, c.plain); x.fill(); x.restore();
  }
  function again(s, under, over) { var x = s.getContext('2d'); x.clearRect(0, 0, W, H); if (under) x.drawImage(under, 0, 0, W, H); if (over) x.drawImage(over, 0, 0, W, H); return x; }
  function build(c) {
    if (c.pics.messy) tangle(c);
    var body = sheet(c.pics.body), all = sheet(null), x = all.getContext('2d'), a, ink, solid, i, j, k, gx, gy, s, o, dx, dy, r, n, edge, S;
    c.keep = [c.pics.back ? sheet(c.pics.back) : null, sheet(c.pics.under || c.pics.front)];
    if (c.pics.under) c.keep[1].getContext('2d').drawImage(c.pics.front, 0, 0, W, H);   // her hairline goes under the long hair, as part of it
    c.holes = []; c.loose = sheet(c.pics.front); a = c.loose.getContext('2d'); ink = a.getImageData(0, 0, W, H); solid = ink.data;
    for (i = 0; i < solid.length; i += 4) if (solid[i + 3] && solid[i] > 195 && solid[i + 1] > 140 && solid[i] - solid[i + 2] > 40) c.holes.push(i + 3);
    loosen(c, c.pics.front);
    c.look = ''; c.worn = c.pics; c.late = [];   // as painted
    if (c.keep[0]) {                                       // hair behind the client is seen where the body does not cover it
      x.drawImage(c.keep[0], 0, 0); x.globalCompositeOperation = 'destination-out';
      [[0, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(function (p) { x.drawImage(body, p[0], p[1]); });   // two points wider: the soft rim of the outline is not hair
      x.globalCompositeOperation = 'source-over';
    }
    x.drawImage(c.keep[1], 0, 0);
    a = small(all); c.start = new Uint8Array(N);
    for (i = 0; i < N; i++) c.start[i] = a[i] > 40 ? 1 : 0;   // a faint rim is not hair
    x.clearRect(0, 0, W, H); if (c.keep[0]) x.drawImage(c.keep[0], 0, 0); x.drawImage(c.keep[1], 0, 0);
    a = small(all); ink = new Uint8Array(N);              // every cell with any paint of hair, seen or not, and two cells around it
    for (i = 0; i < N; i++) {
      if (!a[i]) continue; gx = i % GW; gy = (i - gx) / GW;
      for (j = -2; j <= 2; j++) for (k = -2; k <= 2; k++) if (gx + k >= 0 && gx + k < GW && gy + j >= 0 && gy + j < GH) ink[i + j * GW + k] = 1;
    }
    a = small(body); solid = new Uint8Array(N);
    for (i = 0; i < N; i++) solid[i] = a[i] > 200 ? 1 : 0;
    c.zone = new Uint8Array(N);                            // hair on the head: over the body, four cells inside its outline, above the eyebrows
    for (gy = 4; (gy + 0.5) * CELL < LOW; gy++) for (gx = 4; gx < GW - 4; gx++) {
      i = gy * GW + gx;
      if (c.start[i] && solid[i] && solid[i - 4] && solid[i + 4] && solid[i - 4 * GW] && solid[i + 4 * GW]) c.zone[i] = 1;
    }
    S = c.S = c.kind === 'coily' ? 256 : GW;
    c.slope = CELL; c.strandOf = new Int16Array(N); c.orderOf = new Float32Array(N); c.jit = new Float32Array(S * L);
    if (c.kind === 'coily') {
      edge = new Float32Array(S); c.edge = new Float32Array(S);
      for (s = 0; s < S; s++) {                            // how far from the middle of the head its outline is, along each strand
        a = s / S * 2 * Math.PI - Math.PI;
        for (r = 10; r < 420; r += 2) {
          gx = Math.floor((c.cx + Math.sin(a) * r) / CELL); gy = Math.floor((c.cy - Math.cos(a) * r) / CELL);
          if (gx < 0 || gx >= GW || gy < 0 || gy >= GH || !solid[gy * GW + gx]) break;
          edge[s] = r;
        }
      }
      for (s = 0; s < S; s++) { for (j = -3, o = 0; j <= 3; j++) o += edge[(s + j + S) % S]; c.edge[s] = o / 7; }
      for (i = 0; i < N; i++) {
        gx = i % GW; gy = (i - gx) / GW; dx = (gx + 0.5) * CELL - c.cx; dy = (gy + 0.5) * CELL - c.cy;
        s = Math.round((Math.atan2(dx, -dy) + Math.PI) / (2 * Math.PI) * S) % S;
        c.strandOf[i] = s; c.orderOf[i] = Math.max(1, Math.sqrt(dx * dx + dy * dy) - c.edge[s] + SKIN);
      }
      for (s = 0; s < S * L; s++) { k = Math.floor(s / L); c.jit[s] = 5 + 4 * Math.sin(k * 0.9) + 2 * Math.sin(k * 2.3 + 1) + (L > 1 ? 9 * Math.sin(s * 1.7 + (s % L) * 2.1) : 0); }
    } else {
      for (i = 0; i < N; i++) { gx = i % GW; c.strandOf[i] = gx; c.orderOf[i] = ((i - gx) / GW + 0.5) * CELL; }
      for (s = 0; s < S * L; s++) { k = Math.floor(s / L); c.jit[s] = 7 + 5 * Math.sin(k * 0.37) + 2 * Math.sin(k * 1.3 + 1) + 1.5 * Math.sin(k * 2.9 + 2); }   // each strand ends a little higher or lower
    }
    c.off = new Int32Array(S + 1); c.near = new Float32Array(S); c.far = new Float32Array(S);
    for (i = 0, n = 0; i < N; i++) if (ink[i]) { c.off[c.strandOf[i] + 1]++; n++; }
    for (s = 0; s < S; s++) { c.off[s + 1] += c.off[s]; c.near[s] = BIG; c.far[s] = 0; }
    c.list = new Int32Array(n); a = new Int32Array(S);
    for (i = 0; i < N; i++) if (ink[i]) {
      s = c.strandOf[i]; c.list[c.off[s] + a[s]++] = i; o = c.orderOf[i];
      if (o < c.near[s]) c.near[s] = o; if (o > c.far[s]) c.far[s] = o;
    }
    c.cut = new Int16Array(S * L); c.cut.fill(UNCUT);     // layer l of strand s is at s * L + l; layer 0 is the one in front
    c.turn = new Int8Array(S); c.turn.fill(-1); c.over = new Int32Array(S); c.wisp = new Float32Array(S);   // the layer this pass cuts in each strand, when the finger was last over it, and how full its wisp looks
    for (s = 0; s < S; s++) c.wisp[s] = 0.5 * Math.sin(s * 0.83 + 1) + 0.3 * Math.sin(s * 2.17) + 0.2 * Math.sin(s * 0.31 + 2);
    c.raw = new Uint8Array(N); c.raw.fill(255); c.m = new Uint8Array(N); c.m.fill(255);
    c.mask = d.createElement('canvas'); c.mask.width = GW; c.mask.height = GH; c.mc = c.mask.getContext('2d');
    c.img = c.mc.createImageData(GW, GH); for (i = 0; i < N; i++) c.img.data[i * 4 + 3] = 255;
    if (c.mess) hang(c, small(c.mess));
    c.solid = new Uint8Array(c.start); c.grid = new Uint8Array(c.start); c.sig = new Int32Array(S); c.undo = []; c.wet = 0;
    c.tint = new Uint8Array(N); c.dyed = 0; c.can = new Uint8Array(N);   // the dye: the colour of each cell (0: none), how many cells have one, and the cells that can take dye
    c.hue = d.createElement('canvas'); c.hue.width = GW; c.hue.height = GH; c.hc = c.hue.getContext('2d');   // and its two small sheets: a point for each cell, in the colour of its dye and as solid as its lift
    c.lit = d.createElement('canvas'); c.lit.width = GW; c.lit.height = GH; c.lc = c.lit.getContext('2d');
    for (i = 0; i < N; i++) if (c.start[i]) for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) c.can[i + j * GW + k] = 1;   // hair in sight and its rim (hair never touches the edge of the painting)
    if (c.plain) shut(c);
    bare(c);
    knit(c, ink);
    if (c.kind === 'straight') { for (s = 0, a = []; s < S; s++) a.push(s); apply(c, a, false); }   // bits that hang from nothing are not shown
    // for the turns of the head: where each layer of each strand ended and the dye of each cell at the last one, and whether the view was ever in the chair; asNew: the same with the hair whole
    c.kept = new Int16Array(c.S * L); c.inked = new Uint8Array(N); c.used = false; reckon(c, c.kept); c.asNew = new Int16Array(c.kept);
    // and, for a view, the same of its client as this view last saw it: a client may have more than one view, each with its own last turn
    if (c.of) c.other = { kept: new Int16Array(clients[c.of].asNew), inked: new Uint8Array(N), told: 0 };
  }

  // the braid of a client whose line has its painting (braid): the painting on a sheet of the stage, the cells where it
  // has paint (strip), the cells that can be braided (twine: where there is hair or braid, and two cells around), and how
  // braided each cell is, 0 to 255 (plait), which is also a small sheet (knot) the braid on the screen is made through.
  // The loose hair stays under a braid that is being made: how much of it is gone from each cell, never more than the
  // cell is braided, is a second small sheet (sheds, shorn), which the hair on the screen is made through. A client
  // without the painting has no braid
  function knit(c, ink) {
    var a, i, j, k, gx, gy, light;
    c.weave = null; c.done = c.tied = c.some = c.shed = c.strips = c.told = 0;   // told: how much of the braid was made at the last turn of the head
    if (!c.pics.braid) return;
    c.weave = sheet(c.pics.braid); light = c.pays ? new Float32Array(N) : null; a = small(c.weave, light);
    c.strip = new Uint8Array(N); c.twine = new Uint8Array(ink);
    for (i = 0; i < N; i++) {
      if (!a[i]) continue; gx = i % GW; gy = (i - gx) / GW;
      if (a[i] > 40) { c.strip[i] = 1; c.strips++; }
      for (j = -2; j <= 2; j++) for (k = -2; k <= 2; k++) if (gx + k >= 0 && gx + k < GW && gy + j >= 0 && gy + j < GH) c.twine[i + j * GW + k] = 1;
    }
    c.knot = d.createElement('canvas'); c.knot.width = GW; c.knot.height = GH; c.kx = c.knot.getContext('2d');
    c.plaits = c.kx.createImageData(GW, GH);
    c.shorn = d.createElement('canvas'); c.shorn.width = GW; c.shorn.height = GH; c.sx = c.shorn.getContext('2d');
    c.sheds = c.sx.createImageData(GW, GH);
    c.toll = light ? tolls(c, light) : null;
    rooted(c);
  }
  // Where the line of the client says so (pays), a way through the braids pays to pass from one braid to another, so that
  // a lock follows the braid it was born in and does not cut across the braids: a cell of the painting of the braid that
  // is darker than the braid around it (the dark line between two braids) costs up to 1 + pays; any other cell costs 1
  function tolls(c, light) {
    var toll = new Float32Array(N), w = GW + 1, sum = new Float64Array(w * (GH + 1)), many = new Int32Array(w * (GH + 1)), gx, gy, i, x0, y0, x1, y1, n, mean;
    for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {   // how light the braid is, and how many cells of it there are, above and to the left of each cell
      i = gy * GW + gx; n = (gy + 1) * w + gx + 1;
      sum[n] = sum[n - 1] + sum[n - w] - sum[n - w - 1] + (c.strip[i] ? light[i] : 0); many[n] = many[n - 1] + many[n - w] - many[n - w - 1] + c.strip[i];
    }
    for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {
      i = gy * GW + gx; toll[i] = 1; if (!c.strip[i]) continue;
      x0 = Math.max(0, gx - AROUND); y0 = Math.max(0, gy - AROUND); x1 = Math.min(GW, gx + AROUND + 1); y1 = Math.min(GH, gy + AROUND + 1);
      n = many[y1 * w + x1] - many[y0 * w + x1] - many[y1 * w + x0] + many[y0 * w + x0];
      mean = (sum[y1 * w + x1] - sum[y0 * w + x1] - sum[y1 * w + x0] + sum[y0 * w + x0]) / n;
      toll[i] = 1 + c.pays * Math.max(0, Math.min(1, GAP * (mean - light[i]) / Math.max(mean, 1)));
    }
    return toll;
  }
  // where the braid grows from and which way: how far each cell that can be braided is from the root by its way, in
  // cells (span), the cell before it on that way (stem), and the cells in order from the root (rank; tip: the furthest).
  // The root is said by the line of the client (roots, points of the painting); without it, the top of the hair.
  // The way is the shortest one through the hair. When the line says where the hair falls from (hangs, a height of the
  // painting), the way follows the braids: above that height it is the shortest one through the paint of the braid;
  // from there down the hair falls (fall); what is left, the rim of the braids and the hair between them, comes from
  // the braid beside it
  function rooted(c) {
    var t = performance.now(), span = c.span = new Float32Array(N), stem = c.stem = new Int32Array(N), rank = [], seeds = [], box = [GW, GH, -1, -1];
    var low = c.hangs ? Math.min(GH, Math.floor(c.hangs / CELL)) : GH, head = c.twine, rest, near, i, q, gx, gy;
    for (i = 0; i < N; i++) {
      span[i] = BIG; stem[i] = -1; if (!c.twine[i]) continue;
      gx = i % GW; gy = (i - gx) / GW; if (gx < box[0]) box[0] = gx; if (gy < box[1]) box[1] = gy; if (gx > box[2]) box[2] = gx; if (gy > box[3]) box[3] = gy;
    }
    if (c.hangs) { head = new Uint8Array(N); for (i = 0; i < low * GW; i++) head[i] = c.strip[i]; }
    if (c.roots) for (i = 0; i < c.roots.length; i++) { q = onHair(c, c.roots[i][0], c.roots[i][1], 2 * NIGH); if (q >= 0) seeds.push(q); }
    if (!seeds.length) for (i = 0; i < N && !seeds.length; i++) if (head[i]) seeds.push(i);
    for (i = 0; i < seeds.length; i++) span[seeds[i]] = 0;
    ways(c, head, box, c.toll ? new Float32Array(span) : span);   // with a price to pass from a braid to another, the price of a way is not its length
    if (c.hangs) {
      fall(c, low);
      for (rest = new Uint8Array(N), near = new Float32Array(N), i = 0; i < N; i++) { rest[i] = c.twine[i] && span[i] >= BIG ? 1 : 0; near[i] = span[i] < BIG ? 0 : BIG; }
      ways(c, rest, box, near);
    }
    for (i = 0; i < N; i++) if (c.twine[i] && span[i] < BIG) rank.push(i);
    rank.sort(function (m, n) { return span[m] - span[n]; });
    c.rank = rank; c.tip = rank.length ? span[rank[rank.length - 1]] : 0;
    stats.rooted = performance.now() - t;
  }
  // the shortest ways go on into the cells of `may`, from the cells beside them that have a way already. `far` says
  // how far each cell is from where these ways start: from the root (then it is span itself, or the price of the way where
  // ways have a price: tolls) or, for the hair beside
  // the braids, from the braid, so that such a cell takes the way of the braid nearest to it and never a long way
  // through the loose hair
  function ways(c, may, box, far) {
    var span = c.span, stem = c.stem, moved = true, i, j, k, q, gx, gy, v, best, from, pass, a, b;
    if (c.toll) { priced(c, may, far); return; }
    while (moved) for (moved = false, pass = 0; pass < 2; pass++) for (a = box[1]; a <= box[3]; a++) for (b = box[0]; b <= box[2]; b++) {
      gy = pass ? box[3] + box[1] - a : a; gx = pass ? box[2] + box[0] - b : b; i = gy * GW + gx; if (!may[i]) continue;
      for (best = far[i], from = -1, j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) {
        if (gx + k < 0 || gx + k >= GW || gy + j < 0 || gy + j >= GH || (!j && !k)) continue;
        q = i + j * GW + k;
        v = far[q] + (j && k ? 1.4142 : 1); if (v < best - 0.001) { best = v; from = q; }
      }
      if (from >= 0) { span[i] = span[from] + best - far[from]; far[i] = best; stem[i] = from; moved = true; }
    }
  }
  // the same where ways have a price (tolls): `far` is the price of the way to each cell, span its length. The cheapest
  // cell that has a way gives its neighbours theirs, one after the other (a heap keeps the cheapest on top): the ways
  // wind along the braids, and going over the cells row by row until nothing moves would take many rounds
  function priced(c, may, far) {
    var span = c.span, stem = c.stem, toll = c.toll, cell = [], cost = [], n = 0, i, j, k, q, gx, gy, v, step, at, up, down, key, id;
    function push(key, id) {
      for (at = n++; at > 0; at = up) { up = (at - 1) >> 1; if (cost[up] <= key) break; cost[at] = cost[up]; cell[at] = cell[up]; }
      cost[at] = key; cell[at] = id;
    }
    for (i = 0; i < N; i++) if (far[i] < BIG) push(far[i], i);
    while (n) {
      i = cell[0]; v = cost[0]; key = cost[--n]; id = cell[n];
      for (at = 0; (down = 2 * at + 1) < n; at = down) { if (down + 1 < n && cost[down + 1] < cost[down]) down++; if (cost[down] >= key) break; cost[at] = cost[down]; cell[at] = cell[down]; }
      if (n) { cost[at] = key; cell[at] = id; }
      if (v > far[i]) continue;                            // a cheaper way came to it meanwhile
      gx = i % GW; gy = (i - gx) / GW;
      for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) {
        if (gx + k < 0 || gx + k >= GW || gy + j < 0 || gy + j >= GH || (!j && !k)) continue;
        q = i + j * GW + k; if (!may[q]) continue;
        step = j && k ? 1.4142 : 1; v = far[i] + step * (toll[i] + toll[q]) / 2;
        if (v < far[q] - 0.001) { far[q] = v; span[q] = span[i] + step; stem[q] = i; push(v, q); }
      }
    }
  }
  // the hair that falls, from the row `low` down: a cell of braid comes from the one right above it; with none there,
  // from the nearest one of the row above, up to SLANT cells aside (a braid that leans); and with none, from the
  // nearest braided cell of the head: there the braid comes from behind the ear or the face, and that takes no time
  function fall(c, low) {
    var span = c.span, stem = c.stem, heads = [], gx, gy, i, k, q, up, best, r, hx, hy;
    for (i = 0; i < low * GW; i++) if (span[i] < BIG) heads.push(i);
    if (!heads.length) return;
    for (gy = low; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {
      i = gy * GW + gx; if (!c.strip[i]) continue;
      up = span[i - GW] < BIG ? i - GW : -1;
      for (k = 1; up < 0 && k <= SLANT; k++) up = gx - k >= 0 && span[i - GW - k] < BIG ? i - GW - k : gx + k < GW && span[i - GW + k] < BIG ? i - GW + k : -1;
      if (up < 0) for (best = Infinity, k = 0; k < heads.length; k++) { q = heads[k]; hx = q % GW - gx; hy = (q - q % GW) / GW - gy; r = hx * hx + hy * hy; if (r < best) { best = r; up = q; } }
      span[i] = span[up] + 1; stem[i] = up;
    }
  }
  // the cell that can be braided at (x, y), or the nearest one up to `far` cells away; -1 when there is none
  function onHair(c, x, y, far) {
    var gx = Math.floor(x / CELL), gy = Math.floor(y / CELL), at = -1, best = (far + 1) * (far + 1), j, k, r;
    if (gx >= 0 && gy >= 0 && gx < GW && gy < GH && c.twine[gy * GW + gx]) return gy * GW + gx;
    for (j = -far; j <= far; j++) for (k = -far; k <= far; k++) {
      if (gx + k < 0 || gx + k >= GW || gy + j < 0 || gy + j >= GH || !c.twine[(gy + j) * GW + gx + k]) continue;
      r = j * j + k * k; if (r < best) { best = r; at = (gy + j) * GW + gx + k; }
    }
    return at;
  }

  // straight hair: which stretches of hair are still joined to the hair on the head. A stretch is a run of hair down a strand
  // (a strand can have a gap, where the face or the neck is in front of it). It is held when it has hair on the head; a
  // stretch beside a joined one is joined when the two are side by side over five cells (20 points) or more: less than that
  // holds nothing. Leaves the stretches of each strand (run0 to run1, from runAt) and which of them are joined (mark)
  function joined(c) {
    var g = c.solid, z = c.zone, n = 0, m = 0, gx, gy, i, on, q, k, a, b;
    for (gx = 0; gx < GW; gx++) {
      runAt[gx] = m;
      for (gy = 0; gy < GH; gy++) {
        if (!g[gy * GW + gx]) continue;
        for (a = gy, on = 0; gy < GH && g[gy * GW + gx]; gy++) if (z[gy * GW + gx]) on++;
        run0[m] = a; run1[m] = gy - 1; runOf[m] = gx; mark[m] = on >= 2 ? 1 : 0; if (mark[m]) queue[n++] = m; m++;
      }
    }
    runAt[GW] = m;
    while (n) {
      q = queue[--n]; gx = runOf[q];
      for (i = -1; i <= 1; i += 2) {
        if (gx + i < 0 || gx + i >= GW) continue;
        for (k = runAt[gx + i]; k < runAt[gx + i + 1]; k++) {
          if (mark[k]) continue;
          a = run0[k] > run0[q] ? run0[k] : run0[q]; b = run1[k] < run1[q] ? run1[k] : run1[q];
          if (b - a >= 4) { mark[k] = 1; queue[n++] = k; }
        }
      }
    }
  }
  // is the cell at row gy of strand gx on joined hair, or on the rim of two cells around it?
  function held(gx, gy) {
    var x, k;
    for (x = gx < 2 ? 0 : gx - 2; x <= gx + 2 && x < GW; x++) for (k = runAt[x]; k < runAt[x + 1]; k++) if (mark[k] && gy >= run0[k] - 2 && gy <= run1[k] + 2) return true;
    return false;
  }

  // the strands in `list` changed: the mask of those strands and of their neighbours is made again from the cuts; in straight
  // hair, what is no longer joined to the head leaves the mask too (it is worked out again each time, the cuts stay as they
  // are); the two hair pictures are painted again where the mask changed and, with `fall`, what left the screen becomes a
  // piece that falls
  function level(c, s) { return c.cut[s] >= UNCUT ? BIG : c.cut[s] - c.jit[s]; }
  function least(c, s) { var v = c.cut[s * L], l; for (l = 1; l < L; l++) if (c.cut[s * L + l] < v) v = c.cut[s * L + l]; return v; }   // the shortest layer of a strand
  function apply(c, list, fall) {
    var S = c.S, ring = c.kind === 'coily', data = c.img.data, x0 = GW, y0 = GH, x1 = -1, y1 = -1, fx0 = GW, fy0 = GH, fx1 = -1, fy1 = -1, fell = 0, scare = 0, i, j, s, t, e, v, k, cell, old, gx, gy, l, sum, ends = [], thin = L > 1 && !ring;
    todo.length = 0;
    for (i = 0; i < list.length; i++) for (j = -REACH; j <= REACH; j++) {
      t = list[i] + j; if (ring) t = (t + S) % S; else if (t < 0 || t >= S) continue;
      if (!flag[t]) { flag[t] = 1; todo.push(t); }
    }
    for (i = 0; i < todo.length; i++) {
      s = todo[i];
      for (l = 0; l < L; l++) {
        e = BIG;
        for (j = -REACH; j <= REACH; j++) {                // no end is much longer than the ends beside it, layer by layer
          t = s + j; if (ring) t = (t + S) % S; else if (t < 0 || t >= S) continue;
          v = level(c, t * L + l) + (j < 0 ? -j : j) * c.slope; if (v < e) e = v;
        }
        ends[l] = e;
      }
      if (L > 1 && ring) {                                 // coily hair in layers gets shorter: its end is the mean of the ends of its layers
        for (l = 0, sum = 0, e = 0; l < L; l++) { if (ends[l] >= BIG) { sum++; e += c.far[s]; } else e += Math.min(ends[l], c.far[s]); }
        ends[0] = sum === L ? BIG : e / L;
      }
      for (k = c.off[s]; k < c.off[s + 1]; k++) {
        cell = c.list[k];
        for (l = 0, sum = 0; l < (ring ? 1 : L); l++) { e = ends[l]; if (e >= BIG) v = 255; else { v = (e - c.orderOf[cell]) / TIP; v = v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255); } sum += v; }
        if (L > 1 && !ring) {                               // straight hair in layers gets thinner: the fewer layers, the more it lets through, in wisps
          v = sum >= 128 ? 1 : 0; sum /= 255; l = Math.min(L - 1, Math.floor(sum)); e = THICK[l] + (THICK[l + 1] - THICK[l]) * (sum - l);
          e += c.wisp[s] * 1.3 * e * (1 - e); if (c.start[cell]) c.solid[cell] = v;   // it is hair, joined or not, while one layer is left
          v = Math.round(255 * (e < 0 ? 0 : e > 1 ? 1 : e));
        } else if (c.start[cell]) c.solid[cell] = v >= 128 ? 1 : 0;
        c.raw[cell] = v;
      }
    }
    if (!ring) {
      joined(c);
      for (s = 0; s < S; s++) {                            // where the joined hair of a strand changed, the strands beside it are looked at again
        for (k = runAt[s], v = 0; k < runAt[s + 1]; k++) if (mark[k]) v = (v * 31 + run0[k] * 512 + run1[k] + 1) | 0;
        if (v === c.sig[s]) continue;
        c.sig[s] = v;
        for (t = s < 2 ? 0 : s - 2; t <= s + 2 && t < S; t++) if (!flag[t]) { flag[t] = 1; todo.push(t); }
      }
    }
    for (i = 0; i < todo.length; i++) {
      s = todo[i]; flag[s] = 0;
      for (k = c.off[s]; k < c.off[s + 1]; k++) {
        cell = c.list[k]; v = c.raw[cell]; old = c.m[cell];
        gx = cell % GW; gy = (cell - gx) / GW;
        if (v && !ring && !held(gx, gy)) v = 0;
        if (v === old) continue;
        c.m[cell] = v; data[cell * 4 + 3] = v;
        if (gx < x0) x0 = gx; if (gx > x1) x1 = gx; if (gy < y0) y0 = gy; if (gy > y1) y1 = gy;
        if (v < old) { gone[cell] = thin ? Math.min(255, (old - v) * 3) : old - v; if (gx < fx0) fx0 = gx; if (gx > fx1) fx1 = gx; if (gy < fy0) fy0 = gy; if (gy > fy1) fy1 = gy; }
        if (!c.start[cell]) continue;
        if (thin) {                                         // thin hair is still hair: it is gone when its last layer is
          e = v && c.solid[cell] ? 1 : 0;
          if (c.grid[cell] && !e) { c.grid[cell] = 0; fell++; if (c.zone[cell]) scare++; } else if (!c.grid[cell] && e) c.grid[cell] = 1;
        }
        else if (old >= 128 && v < 128) { c.grid[cell] = 0; fell++; if (c.zone[cell]) scare++; }
        else if (old < 128 && v >= 128) c.grid[cell] = 1;
      }
    }
    if (x1 < 0) return;
    if (fall && (fell || (thin && fx1 >= 0))) { drop(c, fx0, fy0, fx1, fy1); if (on.did) on.did('fall'); }   // a layer that is cut drops a little hair too
    for (gy = fy0; gy <= fy1; gy++) for (gx = fx0; gx <= fx1; gx++) gone[gy * GW + gx] = 0;
    paint(c, x0, y0, x1, y1);
    if (!fall) return;
    stats.dropped += fell;
    if (gesture) { gesture.scare += scare; if (gesture.scare >= SCARE && !gesture.scared) { gesture.scared = true; startle(); } }
  }
  // the two hair pictures, painted again from the paintings as they came and the mask, in the cells from (x0, y0) to (x1, y1)
  function paint(c, x0, y0, x1, y1, dyeing) {                // dyeing: only the colour of the hair changed, not its cut
    var rx = Math.max(0, x0 * CELL - 8), ry = Math.max(0, y0 * CELL - 8), rw = Math.min(W, (x1 + 1) * CELL + 8) - rx, rh = Math.min(H, (y1 + 1) * CELL + 8) - ry;
    var sx = Math.max(0, x0 - 3), sy = Math.max(0, y0 - 3), sw = Math.min(GW, x1 + 4) - sx, sh = Math.min(GH, y1 + 4) - sy;
    if (!dyeing) c.mc.putImageData(c.img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    [[bc, pic(c, 0)], [fc, pic(c, 1)], [kc, c.skin]].forEach(function (on) {
      var h = on[0]; if (!on[1] || (dyeing && h === kc)) return;
      h.save(); h.beginPath(); h.rect(rx, ry, rw, rh); h.clip();
      h.clearRect(rx, ry, rw, rh); h.drawImage(on[1], rx, ry, rw, rh, rx, ry, rw, rh);
      h.globalCompositeOperation = 'destination-in';
      h.drawImage(c.mask, sx, sy, sw, sh, sx * CELL, sy * CELL, sw * CELL, sh * CELL);
      if (c.shed) { h.globalCompositeOperation = 'destination-out'; h.drawImage(c.shorn, sx, sy, sw, sh, sx * CELL, sy * CELL, sw * CELL, sh * CELL); }   // the loose hair that went into a braid
      h.restore();
    });
    stats.paints++;
  }
  function paintAll(c) {
    c.mc.putImageData(c.img, 0, 0);
    [[bc, pic(c, 0)], [fc, pic(c, 1)], [kc, c.skin]].forEach(function (on) {
      var h = on[0];
      h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, W, H); if (!on[1]) return;
      h.drawImage(on[1], 0, 0);
      h.globalCompositeOperation = 'destination-in'; h.drawImage(c.mask, 0, 0, GW, GH, 0, 0, W, H);
      if (c.shed) { h.globalCompositeOperation = 'destination-out'; h.drawImage(c.shorn, 0, 0, GW, GH, 0, 0, W, H); }
      h.globalCompositeOperation = 'source-over';
    });
    stats.paints++;
  }
  // what left the screen becomes a piece that falls: the hair in front of the client on the canvas over it, the hair behind
  // on the canvas behind, so that it passes behind the body
  function drop(c, x0, y0, x1, y1) {
    var gw, gh, sc, img, x, y;
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(GW - 1, x1 + 1); y1 = Math.min(GH - 1, y1 + 1);
    gw = x1 - x0 + 1; gh = y1 - y0 + 1;
    shape.width = gw; shape.height = gh; sc = shape.getContext('2d'); img = sc.createImageData(gw, gh);
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) img.data[((y - y0) * gw + x - x0) * 4 + 3] = gone[y * GW + x];
    sc.putImageData(img, 0, 0);
    pieces.push({ b: c.keep[0] ? part(pic(c, 0), x0, y0, gw, gh) : null, f: part(pic(c, 2), x0, y0, gw, gh), x: x0 * CELL, y: y0 * CELL, t: 0, turn: ((x0 + gw / 2) * CELL < W / 2 ? -1 : 1) * 0.25 * Math.min(1, gw * CELL / 240) });   // a thin strip falls straight, a whole lock turns a little; it falls with the dye it had
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  }
  function part(from, x0, y0, gw, gh) {
    var c = d.createElement('canvas'), pc;
    c.width = gw * CELL; c.height = gh * CELL; pc = c.getContext('2d');
    pc.drawImage(from, -x0 * CELL, -y0 * CELL);
    pc.globalCompositeOperation = 'destination-in'; pc.drawImage(shape, 0, 0, gw * CELL, gh * CELL);
    return c;
  }
  function frame(now) {
    var dt = last ? Math.min(now - last, 50) : 16, i, p, k;
    last = now;
    xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H);
    for (i = pieces.length - 1; i >= 0; i--) {
      p = pieces[i]; p.t += dt;
      if (p.t >= FALL) { pieces.splice(i, 1); continue; }
      k = p.t / FALL;
      [[xb, p.b], [xc, p.f]].forEach(function (on) {
        if (!on[1]) return;
        on[0].save();
        on[0].globalAlpha = 1 - k * k;
        on[0].translate(p.x + on[1].width / 2, p.y + on[1].height / 2 + 520 * k * k);
        on[0].rotate(p.turn * k);
        on[0].drawImage(on[1], -on[1].width / 2, -on[1].height / 2);
        on[0].restore();
      });
    }
    stats.paints++;
    if (pieces.length) requestAnimationFrame(frame); else running = false;
  }
  function still() { if (pieces.length) { pieces.length = 0; xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H); stats.paints++; } }

  // how far along its strand the place (x, y) is
  function along(c, x, y) {
    if (c.kind !== 'coily') return y;
    var dx = x - c.cx, dy = y - c.cy;
    return Math.max(1, Math.sqrt(dx * dx + dy * dy) - c.edge[Math.round((Math.atan2(dx, -dy) + Math.PI) / (2 * Math.PI) * c.S) % c.S] + SKIN);
  }
  function note(c, s) { if (gesture && !(s in gesture.old)) gesture.old[s] = c.cut[s]; }
  // the scissors at (x, y): in every strand with hair under the finger this pass cuts one layer, the one most in
  // front that still has hair there. The pass of a strand lasts while the finger is over it; it ends when the finger leaves
  // the strand (by more than HOLD) or lifts, so going back and forth counts as passes and a finger that stays cuts no more
  function pass(c, x, y, all) {
    var o = along(c, x, y), lvl = Math.max(1, Math.round(o)), far = R + HOLD, ax = Math.max(0, Math.floor((x - far) / CELL)), bx = Math.min(GW - 1, Math.floor((x + far) / CELL));
    var ay = Math.max(0, Math.floor((y - far) / CELL)), by = Math.min(GH - 1, Math.floor((y + far) / CELL)), gx, gy, i, dx, dy, s, l, v;
    step++;
    for (gy = ay; gy <= by; gy++) for (gx = ax; gx <= bx; gx++) {
      i = gy * GW + gx;
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; v = dx * dx + dy * dy; if (v > far * far) continue;
      s = c.strandOf[i]; c.over[s] = step;                 // the finger is still at this strand, so a finger that rocks on one place does not start a new pass
      if (v > R * R) continue;
      if (!c.start[i] || !c.m[i]) continue;   // hair that is seen
      if (Math.abs(c.orderOf[i] - o) > BAND) continue;
      if (all) {                                           // the clipper: every layer of the strand at once
        for (l = 0, v = 0; l < L; l++) if (c.cut[s * L + l] > lvl) { note(c, s * L + l); c.cut[s * L + l] = lvl; v = 1; }
        if (v) changed.push(s);
        continue;
      }
      if (c.turn[s] < 0) {
        for (l = 0; l < L && c.cut[s * L + l] <= lvl + NEAR; l++) {}
        if (l === L) for (l = 0; l < L && c.cut[s * L + l] <= lvl; l++) {}   // every layer was cut about here: trim the front one that is still longer
        if (l === L) continue;
        c.turn[s] = l; armed.push(s);
      }
      v = s * L + c.turn[s]; if (c.cut[v] <= lvl) continue;
      note(c, v); c.cut[v] = lvl; changed.push(s);
    }
    for (i = armed.length - 1; i >= 0; i--) if (step - c.over[armed[i]] > 3) { c.turn[armed[i]] = -1; armed.splice(i, 1); }   // the finger left the strand
  }
  function rest(c) { while (armed.length) c.turn[armed.pop()] = -1; }   // no pass is going on
  // the tonic at (x, y): every cut strand that had hair under the finger grows a little, until it is whole again
  function grow(c, x, y) {
    var ax = Math.max(0, Math.floor((x - R) / CELL)), bx = Math.min(GW - 1, Math.floor((x + R) / CELL));
    var ay = Math.max(0, Math.floor((y - R) / CELL)), by = Math.min(GH - 1, Math.floor((y + R) / CELL)), gx, gy, i, dx, dy, s;
    var lone = -1, lo = c.S, hi = -1, a, b;
    sample++;
    for (gy = ay; gy <= by; gy++) for (gx = ax; gx <= bx; gx++) {
      i = gy * GW + gx; if (!c.start[i]) continue;
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; if (dx * dx + dy * dy > R * R) continue;
      s = c.strandOf[i];
      if (least(c, s) < UNCUT) more(c, s);
      if (!c.m[i] && least(c, s) - 16 > c.orderOf[i]) { if (c.orderOf[i] > lone) lone = c.orderOf[i]; if (s < lo) lo = s; if (s > hi) hi = s; }   // gone, and not by a cut of its own strand
    }
    if (lone < 0) return;
    // hair that fell because nothing held it, or that a cut next to it took along: the nearest strands cut above the finger grow
    for (a = lo; a >= 0 && least(c, a) >= lone; a--) {}
    for (b = hi; b < c.S && least(c, b) >= lone; b++) {}
    if (a >= 0 && (b >= c.S || lo - a <= b - hi)) for (i = 0; i <= 2 * REACH && a - i >= 0; i++) { if (least(c, a - i) < lone) more(c, a - i); }
    if (b < c.S && (a < 0 || b - hi <= lo - a)) for (i = 0; i <= 2 * REACH && b + i < c.S; i++) { if (least(c, b + i) < lone) more(c, b + i); }
  }
  function more(c, s) {
    var v, l, t;
    if (seenAt[s] === sample) return;
    seenAt[s] = sample;
    for (l = 0; l < L; l++) {                               // every cut layer of the strand grows
      t = s * L + l; if (c.cut[t] >= UNCUT) continue;
      note(c, t); v = Math.max(c.cut[t], c.near[s]) + GROW;
      c.cut[t] = v >= c.far[s] + 30 ? UNCUT : Math.round(v);
    }
    changed.push(s);
  }
  // ---------- the messy hair and the comb ----------
  // the mess on the screen: its painting seen through what is left of it; only the box of cells given, or all of it
  function veil(c, x0, y0, x1, y1) {
    var all = x0 === undefined, rx, ry, rw, rh, sx, sy, sw, sh;
    if (all) { x0 = 0; y0 = 0; x1 = GW - 1; y1 = GH - 1; }
    rx = Math.max(0, x0 * CELL - 8); ry = Math.max(0, y0 * CELL - 8); rw = Math.min(W, (x1 + 1) * CELL + 8) - rx; rh = Math.min(H, (y1 + 1) * CELL + 8) - ry;
    sx = Math.max(0, x0 - 3); sy = Math.max(0, y0 - 3); sw = Math.min(GW, x1 + 4) - sx; sh = Math.min(GH, y1 + 4) - sy;
    if (all) c.vc.putImageData(c.wild, 0, 0); else c.vc.putImageData(c.wild, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    mx.save(); mx.beginPath(); mx.rect(rx, ry, rw, rh); mx.clip();
    mx.clearRect(rx, ry, rw, rh); mx.drawImage(c.mess, rx, ry, rw, rh, rx, ry, rw, rh);
    mx.globalCompositeOperation = 'destination-in';
    mx.drawImage(c.veil, sx, sy, sw, sh, sx * CELL, sy * CELL, sw * CELL, sh * CELL);
    mx.restore();
    stats.paints++;
  }
  function plain() { clearTimeout(fading); mx.clearRect(0, 0, W, H); }
  // the hair of the client in the chair is messy again, all of it (a client who sits down), or tidy at once (quiet: no smile)
  function ruffle(c) {
    var data, i;
    clearTimeout(fading);
    if (!c.mess) { box.classList.add('tidy'); plain(); return; }
    data = c.wild.data;
    for (i = 0; i < N; i++) { data[i * 4 + 3] = 255; c.passed[i] = 0; } c.swept = 0;
    c.asked = null;                                        // the knots are somewhere else each time
    c.left = c.total; c.tangled = true;
    box.classList.remove('tidy'); veil(c);
  }
  function settle(c, glad) {
    var data, i;
    if (!c.tangled) return;
    stop();
    data = c.wild.data;
    for (i = 0; i < N; i++) data[i * 4 + 3] = 0;
    c.left = 0; c.tangled = false;
    box.classList.add('tidy');                             // the rest of the mess fades away (studio.css), then leaves the canvas
    if (glad) { clearTimeout(fading); fading = setTimeout(plain, FADE); clearTimeout(timer); look('smile'); timer = setTimeout(calm, GLAD); }
    else plain();
    if (on.tidy) on.tidy(glad);
    buttons();
  }
  // where the knots are, drawn when the comb comes to a messy client: most of the mess asks for `asks` passes of the comb,
  // and patches of it (`knotted` of the mess, soft waves with phases drawn now) ask for `knots` (the line of the comb)
  function knot(c) {
    var g = gear || {}, few = g.asks || 1, many = g.knots || few, share = many !== few ? g.knotted || 0 : 0, f = new Float32Array(N), p = [], v, cut = Infinity, i, gx, gy, n = 0;
    c.asked = new Uint8Array(N);
    if (share > 0) {
      for (i = 0; i < 4; i++) p.push(Math.random() * 6.2832);
      v = new Float32Array(c.total);
      for (i = 0; i < N; i++) {
        gx = i % GW; gy = (i - gx) / GW;
        f[i] = Math.sin(gx * 0.085 + p[0]) * Math.cos(gy * 0.07 + p[1]) + 0.6 * Math.sin((gx + gy) * 0.06 + p[2]) + 0.6 * Math.cos((gx - gy) * 0.05 + p[3]);
        if (c.hairy[i]) v[n++] = f[i];
      }
      v.sort(); cut = v[Math.min(n - 1, Math.floor(n * (1 - share)))];
    }
    for (i = 0; i < N; i++) c.asked[i] = f[i] >= cut ? many : few;
  }
  // the comb at (x, y), after a step of its way: under it the mess goes away little by little, by the way the comb makes
  // over each place (`gain`: the step, in passes; less on the soft rim). A comb that stands still takes nothing
  function comb(c, x, y, hit, gain) {
    var R = c.wet >= DAMP ? COMB * WIDE : COMB;             // wet hair is easier to comb
    var data = c.wild.data, gx0 = Math.max(0, Math.floor((x - R) / CELL)), gx1 = Math.min(GW - 1, Math.floor((x + R) / CELL)), gy0 = Math.max(0, Math.floor((y - R) / CELL)), gy1 = Math.min(GH - 1, Math.floor((y + R) / CELL));
    var gx, gy, dx, dy, r, v, i, old;
    if (!gain) return;
    i = Math.floor(y / CELL) * GW + Math.floor(x / CELL);
    if (x >= 0 && y >= 0 && x < W && y < H && c.hairy[i] && data[i * 4 + 3]) hit[5]++;   // the middle of the comb is over mess
    for (gy = gy0; gy <= gy1; gy++) for (gx = gx0; gx <= gx1; gx++) {
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; r = Math.sqrt(dx * dx + dy * dy);
      if (r >= R) continue;
      i = gy * GW + gx; old = data[i * 4 + 3];
      if (!old) continue;
      c.passed[i] += gain * (r <= R - SOFT ? 1 : (R - r) / SOFT);
      v = Math.round(255 * (1 - c.passed[i] / c.asked[i]));
      if (v < 0) v = 0;
      if (v >= old) continue;
      data[i * 4 + 3] = v;
      if (c.hairy[i]) { hit[4] = 1; if (old >= QUIET && v < QUIET) c.left--; }   // mess that is seen went away, not only air
      if (gx < hit[0]) hit[0] = gx; if (gy < hit[1]) hit[1] = gy; if (gx > hit[2]) hit[2] = gx; if (gy > hit[3]) hit[3] = gy;
    }
  }
  // A wisp goes with the mess it hangs from (spec docs/specs/estudio-fatia-18.md, RN-74): no cell of the mess is seen
  // more than the cell on its way back to the head, so a piece whose way back is being combed gets fainter with it, little
  // by little, and is gone when it is: no hair is left loose in the air, and none vanishes at once. What goes this way
  // counts as combed. `hit` grows to hold what changed (its fifth number: some mess that is seen did; the sixth is of comb: its steps with the middle over mess)
  function pull(c, hit) {
    var data = c.wild.data, from = c.from, order = c.order, k, i, a, v, gx, gy, old;
    for (k = c.rooted; k < c.hung; k++) {
      i = order[k]; old = a = data[i * 4 + 3]; v = data[from[i] * 4 + 3];
      if (a <= v) continue;
      data[i * 4 + 3] = v;
      a = c.asked[i] * (1 - v / 255); if (a > c.passed[i]) c.passed[i] = a;   // it has the passes it shows: the comb that passes over it goes on from there
      if (c.hairy[i]) { hit[4] = 1; if (data[i * 4 + 3] < QUIET && old >= QUIET) c.left--; }
      gx = i % GW; gy = (i - gx) / GW;
      if (gx < hit[0]) hit[0] = gx; if (gy < hit[1]) hit[1] = gy; if (gx > hit[2]) hit[2] = gx; if (gy > hit[3]) hit[3] = gy;
    }
  }
  function tidy(c, x0, y0, x1, y1) {
    var far = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = Math.max(1, Math.ceil(far / 16)), hit = [GW, GH, -1, -1, 0, 0], i;
    var gain = far / n / ((c.wet >= DAMP ? COMB * WIDE : COMB) * 2 - SOFT);   // a pass: the comb goes across a place, through its middle
    if (!c.asked) knot(c);
    for (i = 1; i <= n; i++) comb(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, hit, gain);
    if (hit[2] < 0) return;
    pull(c, hit);
    veil(c, hit[0], hit[1], hit[2], hit[3]);
    if (!hit[4]) return;                                   // only air under the comb
    c.swept += far * hit[5] / n;                           // how far the comb has gone with its middle over the mess of this client
    if (on.did) on.did('work');                            // some mess went away
    if (c.left <= c.total * (1 - TIDY)) settle(c, true);
  }

  // the finger passes from (x0, y0) to (x1, y1), in points of the painting, with the tool in the hand
  function stroke(x0, y0, x1, y1) {
    var c = cur, all = tool === 'clipper', cuts = all || tool === 'scissors', n = Math.max(1, Math.ceil(Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 8)), i, k;
    if (tool === 'comb') {
      if (c.tied && !c.tangled) twist(c, x0, y0, x1, y1);
      else if (c.tangled && (x1 - restX) * (x1 - restX) + (y1 - restY) * (y1 - restY) >= STEADY * STEADY) { tidy(c, restX, restY, x1, y1); restX = x1; restY = y1; }
      return;
    }   // the comb tidies the mess, and takes braids away
    if (tool === 'spray') { if (c.wet < 1 && hairAt(c, x1, y1)) { soak(c, c.wet + WET); if (on.did) on.did('work'); } return; }
    if (tool === 'dryer') { aim = hairAt(c, x1, y1); if (aim && c.wet > 0 && !drying) { drying = true; blown = 0; requestAnimationFrame(blow); } return; }
    if (c.tangled) return;                                 // messy hair is combed first
    if (tool === 'braid') { if (c.weave) for (i = 1; i <= n; i++) lock(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); return; }
    if (c.tied) return;                                    // braided hair is not cut, grown or dyed
    if (tool === 'dye') {
      spot[0] = GW; spot[1] = GH; spot[2] = spot[3] = -1;
      for (i = 1; i <= n; i++) daub(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n);
      if (spot[2] < 0) return;
      shades(c, spot[0], spot[1], spot[2], spot[3]); brush(c, spot[0], spot[1], spot[2], spot[3]);
      if (gesture) { k = gesture.box; if (spot[0] < k[0]) k[0] = spot[0]; if (spot[1] < k[1]) k[1] = spot[1]; if (spot[2] > k[2]) k[2] = spot[2]; if (spot[3] > k[3]) k[3] = spot[3]; }
      if (on.did) on.did('work');
      return;
    }
    changed.length = 0;
    for (i = 1; i <= n; i++) (cuts ? pass : grow)(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, all);
    if (!changed.length) return;
    apply(c, changed, cuts);
    if (on.did) on.did('work');                            // the tool changed the hair
  }

  // ---------- the braid ----------
  // one cell is as braided as v now, and w of its loose hair is gone: noted for the undo (what it was before this
  // gesture, the two in one number), and counted
  function knotted(c, i, v, w) {
    var data = c.plaits.data, gone = c.sheds.data, old = data[i * 4 + 3], bare = gone[i * 4 + 3];
    if (gesture && noted[i] !== stamp) { noted[i] = stamp; gesture.knots.push(i); gesture.tied.push(old + 256 * bare); }
    data[i * 4 + 3] = v; gone[i * 4 + 3] = w;
    if ((bare > 0) !== (w > 0)) c.shed += w > 0 ? 1 : -1;
    if ((old > 0) !== (v > 0)) c.some += v > 0 ? 1 : -1;
    if ((old >= 128) !== (v >= 128)) { c.tied += v >= 128 ? 1 : -1; if (c.strip[i]) c.done += v >= 128 ? 1 : -1; }
  }
  // a lock of braid that grows (to: 255) or the comb over braids (to: 0) at (x, y): a round around it, with a soft rim;
  // what was braided stays braided, what was loosened stays loose. A lock leaves the loose hair under it; where the comb
  // unbraids, the loose hair is back
  function tie(c, x, y, to, R, rim, hit) {
    var data = c.plaits.data, gone = c.sheds.data, gx0 = Math.max(0, Math.floor((x - R) / CELL)), gx1 = Math.min(GW - 1, Math.floor((x + R) / CELL)), gy0 = Math.max(0, Math.floor((y - R) / CELL)), gy1 = Math.min(GH - 1, Math.floor((y + R) / CELL));
    var gx, gy, dx, dy, r, v, i, old;
    for (gy = gy0; gy <= gy1; gy++) for (gx = gx0; gx <= gx1; gx++) {
      i = gy * GW + gx; if (!c.twine[i]) continue;
      dx = (gx + 0.5) * CELL - x; dy = (gy + 0.5) * CELL - y; r = Math.sqrt(dx * dx + dy * dy);
      if (r >= R) continue;
      v = r <= R - rim ? 255 : Math.round(255 * (R - r) / rim); old = data[i * 4 + 3];
      if (to) { if (v <= old) continue; } else { v = 255 - v; if (v >= old) continue; }
      knotted(c, i, v, to ? gone[i * 4 + 3] : Math.min(gone[i * 4 + 3], v));
      if (gx < hit[0]) hit[0] = gx; if (gy < hit[1]) hit[1] = gy; if (gx > hit[2]) hit[2] = gx; if (gy > hit[3]) hit[3] = gy;
    }
  }
  function frayed(c) { var data = c.plaits.data, gone = c.sheds.data, i; for (i = 0; i < N; i++) if (c.twine[i] && (data[i * 4 + 3] !== 255 || gone[i * 4 + 3] !== 255)) return true; return false; }   // is some of it not braided, or some loose hair still there?
  function whole(c, to) { var data = c.plaits.data, gone = c.sheds.data, i; for (i = 0; i < N; i++) if (c.twine[i] && (data[i * 4 + 3] !== to || gone[i * 4 + 3] !== to)) knotted(c, i, to, to); }   // all of it braided and no loose hair, or all of it loose
  // the braid on the screen: its painting as it is (the dye of the hair does not pass to the braid), seen through what is
  // braided; only the box of cells given, or all of it. The small sheets of what is braided and of the loose hair that is
  // gone are written here
  function weave(c, x0, y0, x1, y1) {
    var all = x0 === undefined, tx, ty, ex, ey, px, py, pw, ph, l, u, sw, sh;
    if (all) { pl.clearRect(0, 0, W, H); if (!c.weave) return; x0 = 0; y0 = 0; x1 = GW - 1; y1 = GH - 1; c.kx.putImageData(c.plaits, 0, 0); c.sx.putImageData(c.sheds, 0, 0); if (!c.some) return; }
    else { x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(GW - 1, x1 + 1); y1 = Math.min(GH - 1, y1 + 1); c.kx.putImageData(c.plaits, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); c.sx.putImageData(c.sheds, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); }
    for (ty = y0; ty <= y1; ty += TILE) for (tx = x0; tx <= x1; tx += TILE) {
      ex = Math.min(x1, tx + TILE - 1); ey = Math.min(y1, ty + TILE - 1);
      px = tx * CELL; py = ty * CELL; pw = (ex - tx + 1) * CELL; ph = (ey - ty + 1) * CELL;
      l = tx > 0 ? 1 : 0; u = ty > 0 ? 1 : 0; sw = ex - tx + 1 + l + (ex < GW - 1 ? 1 : 0); sh = ey - ty + 1 + u + (ey < GH - 1 ? 1 : 0);
      pl.save(); pl.beginPath(); pl.rect(px, py, pw, ph); pl.clip();
      pl.clearRect(px, py, pw, ph); pl.drawImage(c.woven || c.weave, px, py, pw, ph, px, py, pw, ph);
      pl.globalCompositeOperation = 'destination-in'; pl.drawImage(c.knot, tx - l, ty - u, sw, sh, px - l * CELL, py - u * CELL, sw * CELL, sh * CELL);
      pl.restore();
    }
    stats.paints++;
  }
  // The braid of dyed hair has one colour from the root to the tips: the one most of the hair in sight has, which may be no
  // dye at all (c.shade, as in c.tint). Its painting is made in that colour once, before the first lock (c.woven), over the
  // very short hair of the body (scalp), which shows between the braids; what takes no dye (spare: golden rings, a fold of
  // the ear) is put back over it as it came
  function colour(c) {
    var n = [0], i, k = 0;
    if (!c.weave || c.some) return;                        // while there is braid in the hair its colour stays: it is the same from every side
    dyes.forEach(function () { n.push(0); });
    if (c.dyed) for (i = 0; i < N; i++) if (c.grid[i]) n[c.tint[i]]++;
    for (i = 1; i < n.length; i++) if (n[i] > n[k]) k = i;
    tinge(c, k);
  }
  function tinge(c, k) {                                   // the braid in the colour of the dye k (0: as painted)
    var s, x, o;
    if (!c.weave || k === (c.shade || 0)) return;
    c.shade = k; c.woven = null;
    if (!k) return;
    o = dyes[k - 1]; s = sheet(c.worn.scalp); s.getContext('2d').drawImage(c.weave, 0, 0);   // what is to be dyed
    c.woven = sheet(null); x = c.woven.getContext('2d');
    x.fillStyle = c.tone; x.fillRect(0, 0, W, H); x.drawImage(s, 0, 0);
    x.fillStyle = 'rgb(' + o.rgb.join() + ')';
    x.globalCompositeOperation = 'screen'; x.globalAlpha = o.lift / 255; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.globalCompositeOperation = 'color'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(s, 0, 0);
    x.globalCompositeOperation = 'source-over'; if (c.worn.spare) x.drawImage(c.worn.spare, 0, 0, W, H);
    stats.woven++;
  }
  // the comb passes over braids: they go where it passes; with LOOSE of the braid left the rest goes
  function twist(c, x0, y0, x1, y1) {
    var n = Math.max(1, Math.ceil(Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 16)), hit = [GW, GH, -1, -1], i;
    for (i = 1; i <= n; i++) tie(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 0, COMB, HEM, hit);
    if (hit[2] < 0) return;
    if (c.done <= c.strips * LOOSE) { whole(c, 0); weave(c); paintAll(c); }
    else { weave(c, hit[0], hit[1], hit[2], hit[3]); paint(c, hit[0], hit[1], hit[2], hit[3]); }
    if (on.did) on.did('work');
    buttons();
  }
  // the finger with the braid at (x, y): a lock of braid starts to grow from the root to there, by the way through the
  // hair (the cells of that way, from the root; it starts where that way is braided already, so a finger that goes down
  // a lock is followed and the lock does not start again)
  function lock(c, x, y) {
    var i = onHair(c, x, y, NIGH), way = [], at = 0, data = c.plaits.data, q;
    if (i < 0 || i === prior || c.span[i] >= BIG || sweep >= 0) return;
    prior = i;
    if (c.done === c.strips) {                             // the braid is complete: loose hair the comb brought back beside it goes again, the way the rest makes itself
      if (!frayed(c)) return;
      sweep = 0; front = 0;
      if (on.did) on.did('work');
      if (gentle) grown(c, Infinity);
      else if (!ticking) { ticking = true; clock = performance.now(); requestAnimationFrame(lengthen); }
      return;
    }
    for (q = i; q >= 0; q = c.stem[q]) way.push(q);
    way.reverse();
    while (at < way.length && data[way[at] * 4 + 3] === 255) at++;
    if (at >= way.length) return;                          // all of that way is braided already
    locks.push({ way: way, at: at, len: c.span[way[at]] * CELL });
    if (on.did) on.did('work');
    if (gentle) grown(c, Infinity);
    else if (!ticking) { ticking = true; clock = performance.now(); requestAnimationFrame(lengthen); }
  }
  // the locks grow for `ms` more (Infinity: to their ends), over the loose hair. With WOVEN of the braid made the locks
  // stop and the rest makes itself, in order from the root to the tips and with a soft edge: there the loose hair goes;
  // then the client smiles
  function grown(c, ms) {
    var data = c.plaits.data, gone = c.sheds.data, was = c.done, hit = [GW, GH, -1, -1], any = false, live = false, k, o, i, gx, gy, v;
    for (k = locks.length - 1; k >= 0 && sweep < 0; k--) {
      live = true; o = locks[k]; o.len += SWIFT * ms / 1000; hit[0] = GW; hit[1] = GH; hit[2] = hit[3] = -1;
      while (o.at < o.way.length && c.span[o.way[o.at]] * CELL <= o.len) { i = o.way[o.at++]; gx = i % GW; tie(c, (gx + 0.5) * CELL, ((i - gx) / GW + 0.5) * CELL, 255, LOCK, RIM, hit); }
      if (o.at >= o.way.length) locks.splice(k, 1);
      if (hit[2] >= 0) { any = true; weave(c, hit[0], hit[1], hit[2], hit[3]); paint(c, hit[0], hit[1], hit[2], hit[3]); }
    }
    if (sweep < 0 && c.done >= c.strips * WOVEN && c.done < c.strips) { locks.length = 0; sweep = 0; front = 0; }
    if (sweep >= 0) {
      front += (c.tip + EDGE) * ms / HELP; hit[0] = GW; hit[1] = GH; hit[2] = hit[3] = -1;
      for (k = sweep; k < c.rank.length && c.span[c.rank[k]] <= front; k++) {
        i = c.rank[k]; v = Math.min(255, Math.round(255 * (front - c.span[i]) / EDGE));
        if (v <= data[i * 4 + 3] && v <= gone[i * 4 + 3]) continue;
        knotted(c, i, Math.max(v, data[i * 4 + 3]), Math.max(v, gone[i * 4 + 3])); gx = i % GW; gy = (i - gx) / GW;
        if (gx < hit[0]) hit[0] = gx; if (gy < hit[1]) hit[1] = gy; if (gx > hit[2]) hit[2] = gx; if (gy > hit[3]) hit[3] = gy;
      }
      while (sweep < c.rank.length && data[c.rank[sweep] * 4 + 3] === 255 && gone[c.rank[sweep] * 4 + 3] === 255) sweep++;
      if (sweep >= c.rank.length) { sweep = -1; whole(c, 255); weave(c); paintAll(c); any = true; }
      else if (hit[2] >= 0) { any = true; weave(c, hit[0], hit[1], hit[2], hit[3]); paint(c, hit[0], hit[1], hit[2], hit[3]); }
    }
    if ((any || live) && on.did) on.did('work');           // it sounds while it grows, also where a lock passes through braid already made
    if (c.done === c.strips && was < c.strips) { clearTimeout(timer); look('smile'); timer = setTimeout(calm, GLAD); if (on.did) on.did('tidy'); }   // the braid is complete
    if (any) buttons();
  }
  function lengthen(now) {                                 // the locks grow with time, the finger on the hair or not
    var t = performance.now();
    if (locks.length || sweep >= 0) { grown(cur, Math.max(0, Math.min(50, now - clock))); stats.growth += performance.now() - t; stats.grown++; }
    clock = now;
    if (locks.length || sweep >= 0) { requestAnimationFrame(lengthen); return; }
    ticking = false;
    if (closing) { closing = false; end(); }               // the gesture that made them ends with them
  }
  // no braid at all, at once and with nothing noted: a client who sits down. True when there was some
  function unbind(c) {
    var had = slack(c);
    if (c.weave) weave(c);
    return had;
  }
  function slack(c) {                                      // the same, without the screen: also for one that is not in the chair
    var had = !!c.some, i;
    if (!c.weave) return false;
    if (had) for (i = 0; i < N; i++) c.plaits.data[i * 4 + 3] = c.sheds.data[i * 4 + 3] = 0;
    c.done = c.tied = c.some = c.shed = c.told = 0;
    return had;
  }

  // water: how wet the hair of a client is, 0 to 1. The spray adds, the dryer takes away with time; the screen is told
  function hairAt(c, x, y) {                               // is there hair in sight under the finger?
    var gx = Math.floor(x / CELL), gy = Math.floor(y / CELL), i = gy * GW + gx;
    if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return false;
    if (c.tied) return (!!c.strip[i] && c.plaits.data[i * 4 + 3] >= 128) || (!!c.solid[i] && c.sheds.data[i * 4 + 3] < 128);   // braids, or hair still loose
    return !!c.solid[i] || (c.tangled && !!c.hairy[i] && c.wild.data[i * 4 + 3] >= 128);
  }
  function soak(c, v) {
    c.wet = v > 0.999 ? 1 : v < 0.001 ? 0 : v;
    if (c === cur && on.wet) on.wet(c.wet);
  }
  // The painting of the hair in front has paint of the colour of the skin here and there (her forehead under the hairline,
  // an ear between the strands). Water darkens hair, not skin: that paint is painted again, as it is, on a canvas over the
  // hair, which the screen shows only while the hair is wet. Colour alone does not tell it from hair (her light strands
  // are as light as her skin), so the place does: inside the outline of the skin of the face and ears that the line of
  // the client gives (`face`), the paint of the hair that is light and close to the colour the body has at the same point,
  // with a soft edge. Found once, when the client is built; a client without `face` has none.
  // The paint inside the outline of what takes no dye (`plain`) is skin too, whatever its colour: it stays as it is with
  // wet hair, as it stays with dyed hair, or the rim of the face and the ears of dyed hair would go dark with the water
  var INSET = 1;                                           // the outline of what takes no dye fades in over 2 points of the painting for each step, inwards: no hard line on the wet forehead
  function bare(c) {
    var s, x, a, p, b, m, i, n = 0, q, x0 = W, y0 = H, x1 = 0, y1 = 0, w, h;
    c.skin = null;
    if (!c.face) return;
    function around(at) { x0 = Math.min(x0, at[0]); y0 = Math.min(y0, at[1]); x1 = Math.max(x1, at[0]); y1 = Math.max(y1, at[1]); }
    c.face.forEach(around); if (c.plain) c.plain.forEach(around);
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); w = Math.min(W, Math.ceil(x1)) - x0; h = Math.min(H, Math.ceil(y1)) - y0;
    s = sheet(null); x = s.getContext('2d');
    x.beginPath(); outline(x, c.face); x.fill();
    m = x.getImageData(x0, y0, w, h).data;                 // red: inside the outline of the face
    if (c.plain) { x.clearRect(0, 0, W, H); x.beginPath(); outline(x, c.plain); x.fill(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1 / INSET; for (i = 1; i <= INSET; i++) { x.lineWidth = 4 * i; x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; q = x.getImageData(x0, y0, w, h).data; for (i = 0; i < m.length; i += 4) m[i + 1] = q[i + 3]; }   // green: inside the outline of what takes no dye
    x.clearRect(0, 0, W, H);
    p = c.keep[1].getContext('2d').getImageData(x0, y0, w, h).data;
    b = sheet(c.pics.body).getContext('2d').getImageData(x0, y0, w, h).data;
    a = new Uint8Array(p.length / 4);
    for (i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      q = m[i + 3] > 127 && b[i + 3] > 200 ? Math.min((p[i] - 130) / 30, (90 - Math.abs(p[i] - b[i]) - Math.abs(p[i + 1] - b[i + 1]) - Math.abs(p[i + 2] - b[i + 2])) / 40) : 0;
      q = Math.max(q, c.plain ? m[i + 1] / 255 : 0);
      a[i / 4] = q <= 0 ? 0 : q >= 1 ? 255 : Math.round(255 * q);
      if (a[i / 4]) n++;
    }
    if (!n) return;
    // where a piece of the face has paint (the startled face, the smile, the shut eyes), or the whole body changes with the
    // smile, the body under the hair is not always the calm one: there the sheet has the paint alone
    q = new Uint8Array(a.length);
    if (c.whole) q.fill(1);
    else FACE.forEach(function (key) {
      var o;
      if (key === 'body' || !c.pics[key]) return;
      o = sheet(c.pics[key]); b = o.getContext('2d').getImageData(x0, y0, w, h).data; bin(o);
      for (i = 0; i < q.length; i++) if (b[i * 4 + 3] > 8) q[i] = 1;
    });
    c.skin = s; c.thin = { x: x0, y: y0, w: w, h: h, a: a, over: q }; flesh(c, c.pics.body);
  }
  // the sheet of the paint of skin, made from the hair in front as it is now and the body under it: where the body is
  // solid, each point is what the dry client shows there (the paint over the body), as solid as the point is skin (c.thin.a);
  // elsewhere, and where a piece of the face may be under the hair (c.thin.over), the paint alone. Paint laid over its own darkened self would let the dark show at its soft edges
  function flesh(c, body) {
    var t = c.thin, x = c.skin.getContext('2d'), a = c.keep[1].getContext('2d').getImageData(t.x, t.y, t.w, t.h), p = a.data, under = sheet(body), b = under.getContext('2d').getImageData(t.x, t.y, t.w, t.h).data, i, o, k;
    bin(under);
    for (i = 0; i < t.a.length; i++) {
      o = i * 4;
      if (!t.a[i] || !p[o + 3]) { p[o + 3] = 0; continue; }
      if (b[o + 3] > 200 && !t.over[i]) { k = p[o + 3] / 255; p[o] = p[o] * k + b[o] * (1 - k); p[o + 1] = p[o + 1] * k + b[o + 1] * (1 - k); p[o + 2] = p[o + 2] * k + b[o + 2] * (1 - k); p[o + 3] = Math.round(t.a[i] * Math.min(1, k * 4)); }   // the faintest paint is hardly there: neither is its skin
      else p[o + 3] = Math.round(p[o + 3] * t.a[i] / 255);
    }
    x.clearRect(0, 0, W, H); x.putImageData(a, t.x, t.y);
  }
  // the client in other colours (spec docs/specs/estudio-fatia-14.md): a skin and a colour of hair, or null for as
  // painted. What is made from the paintings is made again on the same sheets, in the colours: the places, the strands
  // and how solid each point is come from the paintings and stay. The pictures of the face are kept for one client only,
  // the last one dressed: the others are dressed again when they sit down
  function dress(c, skin, hair) {
    var look = (skin || '') + (hair || ''), id, x, a, i, t = c.thin;
    c.as = [skin, hair];
    if (c.look === look) return;
    for (id in clients) if (clients[id].look && !kin(clients[id], c)) { x = clients[id]; for (i in x.worn) bin(x.worn[i]); x.look = '?'; x.worn = x.pics; x.late = []; }   // a client and its views stay dressed together
    c.look = look; c.worn = {}; c.late = look ? LATE.slice() : [];
    c.wear = function (key) {
      c.worn[key] = !c.pics[key] ? null : look ? window.StudioLooks.dress(c.pics[key], c.whole && key === 'smile' ? 'whole' : key, c, skin, hair, W, H) : c.pics[key];   // a smile that is the whole body with another face is coloured as a body
      if (key === 'braid' && c.weave) { again(c.weave, c.worn.braid, look ? c.worn.spare : null); c.shade = 0; c.woven = null; }
      if (cur === c && FACE.indexOf(key) > 0) wearing(c, key);
    };
    ['body', 'front', 'back', 'under', 'messy'].concat(look ? [] : LATE).forEach(c.wear);
    if (c.keep[0]) again(c.keep[0], c.worn.back);
    again(c.keep[1], c.worn.under, c.worn.front);
    loosen(c, c.worn.front);
    if (c.mess) again(c.mess, c.worn.messy);
    if (c.skin) flesh(c, c.worn.body);
    ['front', 'back', 'under', 'messy'].forEach(function (key) { bin(c.worn[key]); delete c.worn[key]; });   // they are on the sheets now
    if (owner === c) owner = null;                         // the sheets with dye on them were of the other colours
    clearTimeout(due); if (look) due = setTimeout(function () { later(c); }, 60);
  }
  function bin(e) { if (e && e.getContext) e.width = e.height = 0; }   // a sheet that is not needed any more gives its memory back at once
  // the pictures nobody sees when the client sits down, one at a time, so that sitting down is quick; all of them (hurry)
  // when one is wanted before that
  function later(c) { if (c.late.length) { c.wear(c.late.shift()); due = setTimeout(function () { later(c); }, 60); } }
  function hurry(c) { if (c) while (c.late.length) c.wear(c.late.shift()); }
  function wearing(c, key) { var e = c.worn[key]; if (e) { e.className = key; figure.appendChild(e); } }   // a face piece that never came is left out
  function blow(now) {                                     // the dryer dries while the finger is on the hair, moving or not
    var dt = blown ? Math.min(now - blown, 50) : 16;
    blown = now;
    if (!down || tool !== 'dryer' || !aim || !cur || cur.wet <= 0) { drying = false; return; }
    soak(cur, cur.wet - dt / DRY);
    requestAnimationFrame(blow);
  }

  // a gesture: from the finger down to the finger up, or one tap on Again. Undo takes the last one back, up to KEEP of them
  // the mean colour of a painting, from its solid points (one in sixteen is enough)
  function mean(p) {
    var r = 0, g = 0, b = 0, n = 0, i;
    for (i = 0; i < p.length; i += 64) if (p[i + 3] > 200) { r += p[i]; g += p[i + 1]; b += p[i + 2]; n++; }
    return n ? 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')' : '#000';
  }
  function outline(x, at) { at.forEach(function (p, k) { if (k) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); }
  // The painting of the hair of a client may hold paint that is skin, not hair (her ears, the rim of her face): the line
  // of the client gives its outline (`plain`), and the dye does not go inside it. The cells well inside it cannot be dyed
  // at all; those on its line can, and the dye is cut there point by point (mix). c.fbox: the box around the outline
  function shut(c) {
    var s = d.createElement('canvas'), x, p, i, b = [W, H, 0, 0];
    s.width = GW; s.height = GH; x = s.getContext('2d'); x.scale(1 / CELL, 1 / CELL); x.beginPath(); outline(x, c.plain); x.fill();
    p = x.getImageData(0, 0, GW, GH).data;
    for (i = GW + 1; i < N - GW - 1; i++) if (p[i * 4 + 3] > 127 && p[i * 4 - 1] > 127 && p[i * 4 + 7] > 127 && p[(i - GW) * 4 + 3] > 127 && p[(i + GW) * 4 + 3] > 127) c.can[i] = 0;
    c.plain.forEach(function (at) { b[0] = Math.min(b[0], at[0]); b[1] = Math.min(b[1], at[1]); b[2] = Math.max(b[2], at[0]); b[3] = Math.max(b[3], at[1]); });
    c.fbox = b;
  }
  // ---------- the dye ----------
  // Each cell of the hair has no dye or one of the colours (c.tint). The finger writes there, in a round under it, only
  // in cells with hair in sight now, and in the cells of the rim beside them (the edge of the hair is soft): where the
  // hair was cut there is nothing to dye. spot is left around the cells that changed
  function beside(c, i) { var j, k; for (j = -GW; j <= GW; j += GW) for (k = -1; k <= 1; k++) if (c.grid[i + j + k]) return true; return false; }
  function daub(c, x, y) {
    var r = DYE / CELL, cx = x / CELL, cy = y / CELL, gx0 = Math.max(0, Math.floor(cx - r)), gx1 = Math.min(GW - 1, Math.ceil(cx + r)), gy0 = Math.max(0, Math.floor(cy - r)), gy1 = Math.min(GH - 1, Math.ceil(cy + r)), gx, gy, i;
    for (gy = gy0; gy <= gy1; gy++) for (gx = gx0; gx <= gx1; gx++) {
      i = gy * GW + gx;
      if (!c.can[i] || c.tint[i] === ink || (gx + 0.5 - cx) * (gx + 0.5 - cx) + (gy + 0.5 - cy) * (gy + 0.5 - cy) > r * r) continue;
      if (!c.grid[i] && (c.start[i] || !beside(c, i))) continue;   // grid, not solid: a lock that fell because nothing held it is not in sight
      if (gesture && noted[i] !== stamp) { noted[i] = stamp; gesture.cells.push(i); gesture.was.push(c.tint[i]); }   // what the cell had before this gesture
      c.dyed += (ink ? 1 : 0) - (c.tint[i] ? 1 : 0); c.tint[i] = ink;
      if (gx < spot[0]) spot[0] = gx; if (gy < spot[1]) spot[1] = gy; if (gx > spot[2]) spot[2] = gx; if (gy > spot[3]) spot[3] = gy;
    }
  }
  // the two small sheets of the dye of a client, one point for each cell: its colour (clear where there is no dye), and
  // the same colour as solid as the light it gives the hair (its lift). Written again from c.tint in the cells
  // from (x0, y0) to (x1, y1)
  function shades(c, x0, y0, x1, y1) {
    var gw = x1 - x0 + 1, gh = y1 - y0 + 1, img = c.hc.createImageData(gw, gh), lit = c.lc.createImageData(gw, gh), p = img.data, q = lit.data, gx, gy, k, o;
    for (gy = 0; gy < gh; gy++) for (gx = 0; gx < gw; gx++) {
      k = c.tint[(y0 + gy) * GW + x0 + gx]; if (!k) continue;
      o = (gy * gw + gx) * 4; k = dyes[k - 1]; p[o] = k.rgb[0]; p[o + 1] = k.rgb[1]; p[o + 2] = k.rgb[2]; p[o + 3] = 255; q[o] = k.rgb[0]; q[o + 1] = k.rgb[1]; q[o + 2] = k.rgb[2]; q[o + 3] = k.lift;
    }
    c.hc.putImageData(img, x0, y0); c.lc.putImageData(lit, x0, y0);
  }
  // The hair of the client who has dye is kept with the dye already on it, on three sheets (tinted: the hair behind,
  // the hair in front, the hair that falls), so that cutting dyed hair costs what cutting any hair costs. They belong
  // to one client at a time (owner): only the client in the chair has dye. While the finger dyes they are behind the
  // screen (brush); they catch up when it lifts (end), before anything reads them
  function source(c, i) { return i === 0 ? c.keep[0] : i === 1 ? c.keep[1] : c.loose; }
  function pic(c, i) { var from = source(c, i); return from && owner === c ? tinted[i].canvas : from; }
  function prime(c) {
    var i, from;
    if (!c || owner === c) return;
    if (!tinted) for (tinted = [], i = 0; i < 3; i++) tinted.push(sheet(null).getContext('2d'));
    for (i = 0; i < 3; i++) { from = source(c, i); tinted[i].clearRect(0, 0, W, H); if (from) tinted[i].drawImage(from, 0, 0); }
    owner = c;
    for (i = 0; i < 2; i++) if (source(c, i)) mix(c, source(c, i), i ? c.plain : null, 0, 0, 0, 0, true);   // a corner without hair, done once with no dye: the first touch of the finger finds the way already walked
    spot[2] = -1; daub(c, 0, 0); brush(c, 0, 0, 0, 0);
  }
  // the sheets from first to last made again in the cells from (x0, y0) to (x1, y1) and one more all round (the edge of
  // a colour is soft), in squares of TILE cells. Done when the finger lifts, not under it: a big sheet that is written
  // and then read is copied whole each time
  function stain(c, x0, y0, x1, y1, first, last) {
    var i, tx, ty, ex, ey, px, py, pw, ph, h, from;
    prime(c);
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(GW - 1, x1 + 1); y1 = Math.min(GH - 1, y1 + 1);
    for (i = first; i <= last; i++) {
      from = source(c, i); if (!from) continue;
      h = tinted[i];
      for (ty = y0; ty <= y1; ty += TILE) for (tx = x0; tx <= x1; tx += TILE) {
        ex = Math.min(x1, tx + TILE - 1); ey = Math.min(y1, ty + TILE - 1);
        px = tx * CELL; py = ty * CELL; pw = (ex - tx + 1) * CELL; ph = (ey - ty + 1) * CELL;
        h.save(); h.beginPath(); h.rect(px, py, pw, ph); h.clip();
        h.clearRect(px, py, pw, ph); h.drawImage(from, px, py, pw, ph, px, py, pw, ph);
        if (mix(c, from, i ? c.plain : null, tx, ty, ex, ey)) { h.globalCompositeOperation = 'source-atop'; h.drawImage(tub.canvas, 0, 0, pw, ph, px, py, pw, ph); }
        h.restore();
      }
    }
  }
  // under the finger: the hair on the screen made again in the same cells, straight from the paintings and the dye,
  // as paint() would make it from the sheets
  function brush(c, x0, y0, x1, y1) {
    var i, tx, ty, ex, ey, px, py, pw, ph, h, from, l, u, sw, sh;
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(GW - 1, x1 + 1); y1 = Math.min(GH - 1, y1 + 1);
    for (i = 0; i < 2; i++) {
      from = source(c, i); if (!from) continue;
      h = i ? fc : bc;
      for (ty = y0; ty <= y1; ty += TILE) for (tx = x0; tx <= x1; tx += TILE) {
        ex = Math.min(x1, tx + TILE - 1); ey = Math.min(y1, ty + TILE - 1);
        px = tx * CELL; py = ty * CELL; pw = (ex - tx + 1) * CELL; ph = (ey - ty + 1) * CELL;
        l = tx > 0 ? 1 : 0; u = ty > 0 ? 1 : 0; sw = ex - tx + 1 + l + (ex < GW - 1 ? 1 : 0); sh = ey - ty + 1 + u + (ey < GH - 1 ? 1 : 0);
        h.save(); h.beginPath(); h.rect(px, py, pw, ph); h.clip();
        h.clearRect(px, py, pw, ph); h.drawImage(from, px, py, pw, ph, px, py, pw, ph);
        if (mix(c, from, i ? c.plain : null, tx, ty, ex, ey)) { h.globalCompositeOperation = 'source-atop'; h.drawImage(tub.canvas, 0, 0, pw, ph, px, py, pw, ph); }
        h.globalCompositeOperation = 'destination-in'; h.drawImage(c.mask, tx - l, ty - u, sw, sh, px - l * CELL, py - u * CELL, sw * CELL, sh * CELL);
        if (c.shed) { h.globalCompositeOperation = 'destination-out'; h.drawImage(c.shorn, tx - l, ty - u, sw, sh, px - l * CELL, py - u * CELL, sw * CELL, sh * CELL); }
        h.restore();
      }
    }
    stats.paints++;
  }
  // The dyed hair of the painting from, in a square of cells, made on the small sheet (a big one would be copied whole
  // at every use); false when there is no dye in the square. The painting over the mean colour of the hair, so that it
  // is solid, then the dye over it twice, from its small sheets made big and soft: first a little light of the colour
  // (as much as the colour asks), which lets dark hair take it, then its tone over the light and dark of the strands.
  // The result is cut to the cells with dye, and nothing of it is left inside the outline of the face and ears (out).
  // Who uses the square puts it over the painting as it came, only where there is paint and as solid as that paint
  // is: the soft edges of the hair stay as soft as they were (hair made more solid there shows as a dark stripe where
  // the hair in front ends), and hair without dye is the painting, point by point
  function mix(c, from, out, x0, y0, x1, y1, dry) {           // dry: done even with no dye there
    var t = tub, gx, gy, any = !!dry, gw = x1 - x0 + 1, gh = y1 - y0 + 1, px = x0 * CELL, py = y0 * CELL, pw = gw * CELL, ph = gh * CELL;
    var l = x0 > 0 ? 1 : 0, u = y0 > 0 ? 1 : 0, sw = gw + l + (x1 < GW - 1 ? 1 : 0), sh = gh + u + (y1 < GH - 1 ? 1 : 0);   // a cell more all round, where there is one: the soft edge of the colour is the same from one square to the next
    for (gy = y0; gy <= y1 && !any; gy++) for (gx = x0; gx <= x1; gx++) if (c.tint[gy * GW + gx]) { any = true; break; }
    if (!any) return false;
    t.save(); t.beginPath(); t.rect(0, 0, pw, ph); t.clip();
    t.fillStyle = c.tone; t.fillRect(0, 0, pw, ph); t.drawImage(from, px, py, pw, ph, 0, 0, pw, ph);
    t.globalCompositeOperation = 'screen'; t.drawImage(c.lit, x0 - l, y0 - u, sw, sh, -l * CELL, -u * CELL, sw * CELL, sh * CELL);
    t.globalCompositeOperation = 'color'; t.drawImage(c.hue, x0 - l, y0 - u, sw, sh, -l * CELL, -u * CELL, sw * CELL, sh * CELL);
    t.globalCompositeOperation = 'destination-in'; t.drawImage(c.hue, x0 - l, y0 - u, sw, sh, -l * CELL, -u * CELL, sw * CELL, sh * CELL);
    if (out && px < c.fbox[2] && px + pw > c.fbox[0] && py < c.fbox[3] && py + ph > c.fbox[1]) {
      t.globalCompositeOperation = 'destination-out'; t.translate(-px, -py); t.beginPath(); outline(t, out); t.fill();
    }
    t.restore();
    return true;
  }

  function begin() { stamp++; prior = -1; gesture = { old: {}, cells: [], was: [], knots: [], tied: [], box: [GW, GH, -1, -1], scare: 0, scared: false, hue: cur ? cur.shade || 0 : 0 }; }   // hue: the colour the braid has when the gesture begins
  function end() {
    var g = gesture, c = cur, s, i, any = false, knots = false, made = false;
    // a gesture of braid or of comb over braids is one when a cell with something to see changed: paint of the braid that
    // became braided or loose, or loose hair in sight that went or came back; soft rims alone, or cells with nothing in
    // them, leave nothing behind
    if (g && g.knots.length) {
      for (s = 0; s < g.knots.length && !made; s++) { i = g.knots[s]; made = (c.strip[i] && (c.plaits.data[i * 4 + 3] >= 128) !== ((g.tied[s] & 255) >= 128)) || (c.grid[i] && (c.sheds.data[i * 4 + 3] >= 128) !== ((g.tied[s] >> 8) >= 128)); }
      if (!made) { for (s = 0; s < g.knots.length; s++) knotted(c, g.knots[s], g.tied[s] & 255, g.tied[s] >> 8); weave(c); paintAll(c); }
    }
    gesture = null; rest(c); if (!g) return;
    for (s = 0; s < g.knots.length && !knots; s++) knots = c.plaits.data[g.knots[s] * 4 + 3] + 256 * c.sheds.data[g.knots[s] * 4 + 3] !== g.tied[s];
    if (knots) any = true; else g.knots = g.tied = [];
    for (s in g.old) { if (c.cut[s] !== g.old[s]) any = true; else delete g.old[s]; }
    if (g.cells.length) { any = true; stain(c, g.box[0], g.box[1], g.box[2], g.box[3], 0, 2); }   // the finger lifted: the sheets of the dyed hair get the dye of the gesture
    if (any) { c.undo.push({ cut: g.old, cells: g.cells, was: g.was, knots: g.knots, tied: g.tied, hue: g.hue }); if (c.undo.length > KEEP) c.undo.shift(); }
    buttons();
  }
  // the finger lifts: the gesture ends here (the startled face stays a moment after it), or with the locks of braid it
  // started, when some still grow
  function lift() { var was = gesture && gesture.scared; if (!down) return; down = false; if (locks.length || sweep >= 0) { closing = true; return; } end(); if (was) startle(); }
  // the gesture ends now: locks that still grow are whole at once
  function stop() { lift(); if (!closing) return; closing = false; grown(cur, Infinity); end(); }
  // the gesture ends now with its locks where they are: the undo takes it back anyway, and a braid that it would complete is not celebrated
  function quit() { lift(); if (!closing) return; closing = false; locks.length = 0; sweep = -1; end(); }
  function undo() {
    var c, old, list = [], s, gx, gy, i;
    quit(); c = cur; old = c.undo.pop();
    if (!old) return;
    for (s in old.cut) { c.cut[s] = old.cut[s]; list.push(Math.floor(s / L)); }
    still(); apply(c, list, false);
    spot[0] = GW; spot[1] = GH; spot[2] = spot[3] = -1;
    for (i = 0; i < old.cells.length; i++) {                // the dye of the gesture goes back to what it was
      s = old.cells[i]; c.dyed += (old.was[i] ? 1 : 0) - (c.tint[s] ? 1 : 0); c.tint[s] = old.was[i];
      gx = s % GW; gy = (s - gx) / GW;
      if (gx < spot[0]) spot[0] = gx; if (gy < spot[1]) spot[1] = gy; if (gx > spot[2]) spot[2] = gx; if (gy > spot[3]) spot[3] = gy;
    }
    if (spot[2] >= 0) { shades(c, spot[0], spot[1], spot[2], spot[3]); stain(c, spot[0], spot[1], spot[2], spot[3], 0, 2); paint(c, spot[0], spot[1], spot[2], spot[3], true); }
    if (old.knots.length) {                                // the braid of the gesture goes back to what it was, in the colour it had
      for (i = 0; i < old.knots.length; i++) knotted(c, old.knots[i], old.tied[i] & 255, old.tied[i] >> 8);
      if (c.some) tinge(c, old.hue || 0); else colour(c);
      weave(c); paintAll(c);
    } else if (tool === 'braid') colour(c);                // the dye may be another now
    buttons();
    if (on.did) on.did('undo');
  }
  function fresh() {                                       // the hair whole again, with nothing to undo: a client who sits down
    var c = cur, list = [], s, was, had, id;
    stop(); calm(); had = unbind(c);
    for (id in clients) if (clients[id].flip) scrap(clients[id]);   // a mirrored view was built for a reveal: it goes
    for (id in clients) if (clients[id].of === c.id && renew(clients[id])) had = true;   // its views too: what they left on the sheets of the screen is painted over
    for (s = 0; s < c.S * L; s++) c.cut[s] = UNCUT;
    was = c.dyed;
    for (s = 0; s < N; s++) c.tint[s] = 0;
    c.dyed = 0; c.hc.clearRect(0, 0, GW, GH); c.lc.clearRect(0, 0, GW, GH);   // and with the colour it came with
    if (was && owner === c) owner = null;                  // the sheets with the dye on them are of no use any more
    for (s = 0; s < c.S; s++) list.push(s);
    c.undo.length = 0; still(); apply(c, list, false); if (was || had) paintAll(c);   // hair that was whole is not painted again by the cut: the dye would stay on the screen
    reckon(c, c.kept); c.inked.fill(0);
    ruffle(c); soak(c, 0); buttons();
  }
  // the face: calm, startled for a moment (a cut on top of the head), or smiling (the reveal). A smile is not startled
  function look(f) { if (f !== 'calm') hurry(cur); face = f; box.classList.toggle('oh', f === 'oh'); box.classList.toggle('smile', f === 'smile'); box.classList.toggle('whole', f === 'smile' && !!(cur && cur.whole && cur.worn.smile)); if (on.face) on.face(f); }
  function startle() { if (face === 'smile') return; clearTimeout(timer); look('oh'); timer = setTimeout(calm, OH); }
  function calm() { clearTimeout(timer); look('calm'); }
  function buttons() { if (on.change) on.change(); }
  // ---------- the head seen from another side ----------
  function kin(a, b) { return a !== b && (a.of === b.id || b.of === a.id || (!!a.of && a.of === b.of)); }   // a client and its views, and the views of one client
  // who the head turns to: the view of the client in the chair, or the client of the view in the chair; null when there is none
  function mate() {
    var id, to = null;
    if (!cur) return null;
    if (cur.of) to = clients[cur.of] || null;
    else for (id in clients) if (!to && clients[id].of === cur.id && clients[id].kept && !clients[id].flip && clients[id].only !== 'reveal') to = clients[id];   // built: its paintings have come (a mirrored view, and one that says so, are of the reveal only)
    return to && cur.some && !to.weave ? null : to;        // with braids in the hair the head turns only to a side that has its braids
  }
  // a number of one list of knots, where it is in another list of as many knots (straight between two knots, and beyond the last ones)
  function bend(v, a, b) {
    var k = 1;
    while (k < a.length - 1 && v > a[k]) k++;
    return b[k - 1] + (v - a[k - 1]) * (b[k] - b[k - 1]) / (a[k] - a[k - 1]);
  }
  // Where each layer of each strand ends now, into `into` (as many numbers as c.cut). Straight hair: where the screen
  // shows its end, which is its own cut or the cut of a strand beside it (a cut pulls the ends of the strands around
  // it: apply), written as a cut of this strand would be
  function reckon(c, into) {
    var s, l, j, t, v, e;
    for (s = 0; s < c.S; s++) for (l = 0; l < L; l++) {
      if (c.kind === 'coily') { into[s * L + l] = c.cut[s * L + l]; continue; }
      for (j = -REACH, e = BIG; j <= REACH; j++) { t = s + j; if (t < 0 || t >= c.S) continue; v = level(c, t * L + l) + (j < 0 ? -j : j) * c.slope; if (v < e) e = v; }
      into[s * L + l] = e >= BIG ? UNCUT : Math.max(1, Math.min(UNCUT - 1, Math.round(e + c.jit[s * L + l])));
    }
    return into;
  }
  // what was done to the hair of `from` since the last turn goes to `to`, one of them a view of the other. The hair:
  // every strand of `to` in the columns that match, when a strand of `from` it stands for changed, ends, layer by
  // layer, at the first height where `from` has no hair of that layer any more; hair that falls in `from` because
  // nothing holds it falls here for the same reason, as soon as the strands beside it end. A strand that stands for
  // nothing that changed stays as it was left here, so that turning and turning back changes nothing. The dye: each cell of `to` whose place
  // in `from` has a cell that changed takes the colour that weighs most among the cells around that place, the nearer
  // the heavier (the edge of a colour that comes is as smooth as one made here, not in steps of the cells of `from`); a place with no hair there takes the nearest cell of its strand
  // that can hold dye. And the water
  function carry(from, to) {
    var v = from.of ? from : to, f = v.fits, down = to === v, xa = down ? f.across : f.of, xb = down ? f.of : f.across, ya = down ? f.ofRise : f.rise, yb = down ? f.rise : f.ofRise, F = from.of ? from : v.other, T = to.of ? to : v.other;   // xa: the columns of `to`, xb: those of `from`; ya: the heights of `from`, yb: those of `to`
    var t0 = Math.floor(Math.min(xa[0], xa[1]) / CELL), t1 = Math.min(GW - 1, Math.floor(Math.max(xa[0], xa[1]) / CELL)), s0 = Math.floor(Math.min(xb[0], xb[1]) / CELL), s1 = Math.min(GW - 1, Math.floor(Math.max(xb[0], xb[1]) / CELL)), k = (xb[1] - xb[0]) / (xa[1] - xa[0]);   // the columns of a mirrored view run the other way: k is below zero
    var now = reckon(from, new Int16Array(from.S * L)), list = [], w = new Float32Array(16), at = new Int32Array(16), first = [0, 0, 0], t, s, a, b, l, e, any, gy, i, j, n, fx, fy, x0, y0, q, hit, best, dyed = false;
    for (t = t0; t <= t1; t++) {
      a = Math.floor((xb[0] + (t * CELL - xa[0]) * k) / CELL); b = Math.floor((xb[0] + ((t + 1) * CELL - 1 - xa[0]) * k) / CELL);
      if (b < a) { e = a; a = b; b = e; }
      if (a < s0) a = s0; if (b > s1) b = s1; if (b < a) b = a;
      for (l = 0; l < L; l++) first[l] = UNCUT;
      // down the strand, row by row: at the height that matches, in each column of `from` it stands for (where that
      // column has no hair by nature, the nearest one that has), is the layer still there? The first row where it is
      // not is where the layer ends here
      for (q = to.off[t], hit = false; q < to.off[t + 1]; q++) {
        i = to.list[q]; if (!to.start[i]) continue;
        gy = (i - t) / GW; fy = bend((gy + 0.5) * CELL, yb, ya); y0 = Math.max(0, Math.min(GH - 1, Math.floor(fy / CELL))) * GW;
        for (s = a; s <= b; s++) {
          for (n = 0, j = -1; n <= s1 - s0 && j < 0; n++) { if (s + n <= s1 && from.start[y0 + s + n]) j = s + n; else if (s - n >= s0 && from.start[y0 + s - n]) j = s - n; }
          if (j < 0) continue;
          for (l = 0; l < L; l++) { e = now[j * L + l]; if (e !== F.kept[j * L + l]) hit = true; if (first[l] >= UNCUT && fy >= e) first[l] = Math.round((gy + 0.5) * CELL); }
        }
      }
      if (!hit) continue;                                  // nothing it stands for changed: it stays as it was left here
      for (l = 0, any = false; l < L; l++) if (to.cut[t * L + l] !== first[l]) { to.cut[t * L + l] = first[l]; any = true; }
      if (any) list.push(t);
    }
    F.kept.set(now);
    apply(to, list, false);
    reckon(to, T.kept);
    for (i = 0; i < N && !dyed; i++) if (from.tint[i] !== F.inked[i]) { gy = i % GW; dyed = gy >= s0 && gy <= s1; }   // the dye changed in the columns that match
    if (dyed) {
      for (t = t0; t <= t1; t++) {
        fx = (xb[0] + ((t + 0.5) * CELL - xa[0]) * k) / CELL - 0.5; x0 = Math.floor(fx); fx -= x0;
        for (gy = 0; gy < GH; gy++) {
          i = gy * GW + t; if (!to.can[i]) continue;
          fy = bend((gy + 0.5) * CELL, yb, ya) / CELL - 0.5; y0 = Math.floor(fy); fy -= y0;
          for (q = 0, n = 0, hit = false; q < 16; q++) {   // the cells around the place, each with its weight: the nearer the heavier, to nothing at two cells away
            a = x0 - 1 + (q & 3); b = y0 - 1 + (q >> 2);
            e = (1 - Math.abs(a - x0 - fx) / 2) * (1 - Math.abs(b - y0 - fy) / 2);
            if (e <= 0 || a < s0 || a > s1 || b < 0 || b >= GH) continue;
            j = b * GW + a; if (!from.can[j]) continue;
            at[n] = j; w[n++] = e;
            if (from.tint[j] !== F.inked[j]) hit = true;
          }
          if (!n) {                                         // no hair there: the nearest cell of that strand, up or down
            s = Math.max(s0, Math.min(s1, Math.round(x0 + fx))); b = Math.max(0, Math.min(GH - 1, Math.round(y0 + fy)));
            for (a = 0; a < GH && !n; a++) {
              j = (b - a) * GW + s; if (b - a >= 0 && from.can[j]) { at[0] = j; w[0] = 1; n = 1; break; }
              j = (b + a) * GW + s; if (b + a < GH && from.can[j]) { at[0] = j; w[0] = 1; n = 1; }
            }
            hit = n > 0 && from.tint[at[0]] !== F.inked[at[0]];
          }
          if (!hit) continue;
          for (q = 0, best = -1, e = 0; q < n; q++) {      // the colour that weighs most
            for (a = 0, b = 0; a < n; a++) if (from.tint[at[a]] === from.tint[at[q]]) b += w[a];
            if (b > best) { best = b; e = from.tint[at[q]]; }
          }
          to.tint[i] = e;
        }
      }
      for (i = 0, n = 0; i < N; i++) if (to.tint[i]) n++;
      to.dyed = n; shades(to, 0, 0, GW - 1, GH - 1); list.push(-1);
    }
    F.inked.set(from.tint); T.inked.set(to.tint);
    to.wet = from.wet;
    if (list.length) to.undo.length = 0;                   // what came from the other view is not undone here
  }
  // The braid goes with the head (spec docs/specs/estudio-fatia-17.md): when how much of it is made in `from` changed
  // since the last turn, `to` gets as much, as a share of its own braid. What is missing is made in order from the roots
  // to the tips, with the soft edge of the rest that makes itself, over the braid `to` had; what is too much goes from
  // the tips to the roots, and under it the loose hair is back (the loose hair beside the braids stays away while there is
  // braid: bits of it far from the head would hang in the air). Which lock was made does not pass: how much does. True
  // when something came
  function even(from, to) {
    var data, gone, rank, span, want, soft, lo, hi, mid, n, i, k, q, v, old, pair = from.of ? from : to, F = from.of ? from : pair.other, T = to.of ? to : pair.other;   // the last turn of these two
    if (!from.weave || !to.weave || from.done === F.told) return false;
    F.told = from.done; want = Math.round(from.done / from.strips * to.strips);
    if (from.done === from.strips || want >= to.strips) whole(to, 255);
    else if (want <= 0) whole(to, 0);
    else if (to.only === 'reveal') {                       // a view nobody braids in: the braid from the top down to one straight soft line, the loose hair whole under it
      whole(to, 0); data = to.plaits.data; soft = MELT / CELL;
      for (lo = 0, hi = GH + soft, k = 0; k < 24; k++) {
        mid = (lo + hi) / 2;
        for (n = 0, q = 0; q < N; q++) if (to.strip[q] && Math.round(255 * (mid - Math.floor(q / GW)) / soft) >= 128) n++;
        if (n < want) lo = mid; else hi = mid;
      }
      for (q = 0; q < N; q++) {
        if (!to.twine[q]) continue;
        v = Math.max(0, Math.min(255, Math.round(255 * (hi - Math.floor(q / GW)) / soft)));
        if (v) knotted(to, q, v, 0);
      }
    }
    else if (want > to.done) {                             // more: from the roots along the ways, over the braid this view had
      data = to.plaits.data; rank = to.rank; span = to.span;
      for (lo = 0, hi = to.tip + EDGE + 1, k = 0; k < 24; k++) {   // how far from the roots the braid goes: the nearest that gives as much
        mid = (lo + hi) / 2;
        for (n = 0, i = 0; i < rank.length; i++) {
          q = rank[i]; if (!to.strip[q]) continue;
          v = Math.max(0, Math.min(255, Math.round(255 * (mid - span[q]) / EDGE))); old = data[q * 4 + 3];
          if ((old > v ? old : v) >= 128) n++;
        }
        if (n < want) lo = mid; else hi = mid;
      }
      for (i = 0; i < rank.length; i++) {
        q = rank[i]; v = Math.max(0, Math.min(255, Math.round(255 * (hi - span[q]) / EDGE))); old = data[q * 4 + 3];
        if (v > old) knotted(to, q, v, to.sheds.data[q * 4 + 3]);
      }
    } else if (want < to.done) {                           // less: the braid stays above one straight soft line, and the loose hair is all back, as while a braid is being made
      data = to.plaits.data; gone = to.sheds.data; soft = MELT / CELL;
      for (lo = 0, hi = GH + soft, k = 0; k < 24; k++) {   // the height of the line: the highest that leaves as much
        mid = (lo + hi) / 2;
        for (n = 0, q = 0; q < N; q++) {
          if (!to.strip[q]) continue;
          v = Math.max(0, Math.min(255, Math.round(255 * (mid - Math.floor(q / GW)) / soft))); old = data[q * 4 + 3];
          if ((old < v ? old : v) >= 128) n++;
        }
        if (n < want) lo = mid; else hi = mid;
      }
      for (q = 0; q < N; q++) {
        if (!to.twine[q]) continue;
        v = Math.max(0, Math.min(255, Math.round(255 * (hi - Math.floor(q / GW)) / soft))); old = data[q * 4 + 3];
        if (v < old || gone[q * 4 + 3]) knotted(to, q, Math.min(old, v), 0);
      }
    }
    T.told = to.done; to.undo.length = 0;                  // what came from the other view is not undone here
    return true;
  }
  // a view whole again, with the colour it came with and nothing to undo; false when it was never in the chair
  function renew(c) {
    var list = [], s;
    if (!c.used) return false;
    for (s = 0; s < c.S * L; s++) c.cut[s] = UNCUT;
    for (s = 0; s < N; s++) c.tint[s] = 0;
    c.dyed = 0; c.hc.clearRect(0, 0, GW, GH); c.lc.clearRect(0, 0, GW, GH); c.undo.length = 0; c.wet = 0;
    for (s = 0; s < c.S; s++) list.push(s);
    apply(c, list, false); reckon(c, c.kept); c.inked.fill(0); c.used = false; slack(c);
    c.other.kept.set(clients[c.of].asNew); c.other.inked.fill(0); c.other.told = 0;
    if (owner === c) owner = null;
    return true;
  }
  // the head turns: the other one of the two is in the chair, in the same colours, with what was done to the hair
  // what was done here goes to `to`, a view of `from` or the client `from` is a view of: colours, cut, dye, water, braid
  function lend(from, to) {
    var main = from.of ? to : from;
    if (main.as) dress(to, main.as[0], main.as[1]);
    carry(from, to);
    even(from, to);                                        // and the braid,
    if (to.some && from.some) { hurry(to); tinge(to, from.shade || 0); }   // in the colour it has here, also when it is as much braid as before
    if (to.of) to.used = true;                             // a view that was in the chair is made whole again when a client sits down
    owner = null;                                          // the sheets with dye on them were of the other one
  }
  // the head turns to `to`: the client, or one of its views. From a view to another view the hair passes through the
  // client, which is not shown
  function turnTo(to) {
    var from = cur, main;
    if (!to || !from || to === from || !kin(from, to)) return;
    stop();
    if (from.of && to.of) { main = clients[from.of]; if (!main) return; lend(from, main); from = main; }
    lend(from, to);
    if (to.dyed) stain(to, 0, 0, GW - 1, GH - 1, 0, 2);
    show(to.id);
  }
  function swap() { turnTo(mate()); }
  // a view that is built when it is wanted (a mirrored one) gives its sheets back when a client sits down
  function scrap(c) {
    var k, v, i;
    for (k in c.worn) if (c.worn !== c.pics) bin(c.worn[k]);
    for (k in c) { v = c[k]; if (v && v.getContext) bin(v); else if (v && v.length && typeof v !== 'string' && !v.BYTES_PER_ELEMENT) for (i = 0; i < v.length; i++) if (v[i] && v[i].getContext) bin(v[i]); }
    if (owner === c) owner = null;
    delete clients[c.id];
  }
  function show(who) {
    var c = clients[who]; if (!c) return;
    stop(); name = who; cur = c;
    while (figure.firstChild) figure.removeChild(figure.firstChild);
    FACE.forEach(function (key) { wearing(c, key); });
    box.classList.toggle('flip', !!c.flip);                // a mirrored view is drawn the other way round
    calm(); pieces.length = 0; xc.clearRect(0, 0, W, H); xb.clearRect(0, 0, W, H);
    weave(cur); paintAll(cur);
    clearTimeout(fading); box.classList.toggle('tidy', !c.tangled);   // the mess of this client, as it was left
    if (c.tangled) veil(c); else plain();
    if (on.wet) on.wet(c.wet);
    buttons();
  }

  // where the finger is, in points of the painting: read from the page, so it is right while the camera moves too
  function unit(e) { var r = box.getBoundingClientRect(), s = r.width / W; return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }; }
  function timed(f) { var t = performance.now(); f(); t = performance.now() - t; stats.work += t; stats.moves++; if (t > stats.worst) stats.worst = t; }
  function listen() {
    stage.addEventListener('pointerdown', function (e) {
      if (!ready || !tool || !e.isPrimary || down) return;   // the bare finger changes nothing
      var p = unit(e);
      stop();                                              // locks of the gesture before still grow: they end, and so does it
      down = true; finger = e.pointerId; px = restX = p.x; py = restY = p.y;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      begin();
      timed(function () { stroke(px, py, px, py); });
      e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!down || e.pointerId !== finger) return;
      var p = unit(e);
      timed(function () { stroke(px, py, p.x, p.y); });
      px = p.x; py = p.y;
    });
    ['pointerup', 'pointercancel'].forEach(function (n) {
      stage.addEventListener(n, function (e) { if (down && e.pointerId === finger) lift(); });
    });
    window.addEventListener('resize', stop);               // the points of the finger are no longer the same
  }

  function point(c, x, y) { return c.getImageData(Math.round(x), Math.round(y), 1, 1).data[3]; }
  // the paintings of the clients of a list are asked for; when all have come or were given up, each client is built.
  // A face piece that never came is left out, and so are the messy hair (the client arrives tidy) and the braid (the
  // client has none) or what is painted with it; without its body or its hair the client cannot be shown. A line may
  // have no face piece but the body
  function gather(list, then) {
    var waiting = 1;
    function want(c, key, into) {
      waiting++;
      load(c[key], into, function (img) { if (img) c.pics[key] = img; else if (['messy', 'braid', 'spare', 'scalp'].indexOf(key) < 0 && FACE.indexOf(key) < 1) c.gone = true; arrived(); });
    }
    function arrived() { if (--waiting) return; list.forEach(function (c) { if (c.gone) delete clients[c.id]; else build(c); }); then(); }
    list.forEach(function (c) {
      clients[c.id] = c; c.pics = {}; c.gone = false;
      FACE.forEach(function (key) { var img; if (!c[key]) return; img = new Image(); img.className = key; img.alt = ''; img.draggable = false; want(c, key, img); });
      want(c, 'front'); if (c.back) want(c, 'back'); if (c.under) want(c, 'under'); if (c.messy) want(c, 'messy'); ['braid', 'spare', 'scalp'].forEach(function (key) { if (c[key]) want(c, key); });
    });
    arrived();
  }
  window.StudioHair = {
    // stageEl: where the finger is read; inside it, #client with the two hair canvases, the two canvases of what falls and
    // #figure, where the pictures of the client go, and the canvas of the messy hair. list: the clients (clients.js).
    // callbacks: ready(), change(), face(name), tidy(glad) (the messy hair has just become tidy; glad: the comb did it),
    // colours: the dyes (clients.js): { id, color, lift }.
    // did(what): 'work' the tool in the hand changed the hair, 'fall' hair fell, 'undo' a gesture was taken back; wet(v): how wet the hair in the chair is now
    start: function (stageEl, list, callbacks, colours) {
      function done() {
        tub = d.createElement('canvas'); tub.width = tub.height = TILE * CELL; tub = tub.getContext('2d');   // made now: the first pass of dye waits for nothing
        tub.fillRect(0, 0, 1, 1); tub.clearRect(0, 0, 1, 1);
        ['screen', 'color', 'source-over'].forEach(function (op) { bc.globalCompositeOperation = op; bc.drawImage(tub.canvas, 0, 0); });   // an empty sheet changes nothing: the browser gets its ways of mixing ready
        ready = true; if (on.ready) on.ready();
      }
      dyes = (colours || []).map(function (o) { return { id: o.id, rgb: [parseInt(o.color.slice(1, 3), 16), parseInt(o.color.slice(3, 5), 16), parseInt(o.color.slice(5, 7), 16)], lift: Math.round((o.lift || LIFT) * 255) }; });
      stage = stageEl; box = stage.querySelector('#client'); figure = box.querySelector('#figure'); on = callbacks || {};
      bc = box.querySelector('canvas.back').getContext('2d'); fc = box.querySelector('canvas.front').getContext('2d');
      xc = box.querySelector('canvas.fx.over').getContext('2d'); xb = box.querySelector('canvas.fx.behind').getContext('2d');
      mx = box.querySelector('canvas.messy').getContext('2d'); kc = box.querySelector('canvas.skin').getContext('2d'); pl = box.querySelector('canvas.plait').getContext('2d');
      listen();
      gather(list, done);
    },
    // the views (clients.js), asked for after the salon is ready: then() when their paintings have come or were given up
    // Building one paints on the sheets of the screen: who is in the chair is painted again in that same turn, before the
    // screen is drawn. The views of one call wait for the paintings of each other: the screen asks for each one by itself
    views: function (list, then) { gather(list, function () { if (cur) paintAll(cur); then(); }); },
    side: function () { var to = ready && cur && mate(); return to ? to.id : ''; },   // who the head can turn to now ('': nobody)
    of: function () { return cur && cur.of || ''; },       // whose view is in the chair ('': the client itself is)
    turn: swap,
    // the reveal (spec docs/specs/estudio-fatia-19.md): the views of the client in the chair that can be shown now, in
    // the order of the list; and the head turned to one of them, or to the client itself ('')
    sides: function () {
      var main = cur ? (cur.of ? clients[cur.of] : cur) : null, out = [], id;
      if (ready && main) for (id in clients) if (clients[id].of === main.id && clients[id].kept && (clients[id].weave || !(cur.some || main.some))) out.push(id);
      return out;
    },
    toward: function (id) { var main = cur ? (cur.of ? clients[cur.of] : cur) : null; if (main) turnTo(id ? clients[id] : main); },
    show: show,
    dress: function (id, skin, hair) { if (clients[id]) dress(clients[id], skin, hair); },   // before show(): the colours of a client, '#rrggbb' or null for as painted
    // a client as it arrives, in some colours, on a canvas: the piece of the painting from (x, y), the canvas as wide as w points of it
    card: function (id, skin, hair, into, x, y, w) {
      var c = clients[id], k = into.width / w, sw = Math.round(W * k / 4) * 4, sh = Math.round(H * k / 4) * 4, t = into.getContext('2d');
      t.clearRect(0, 0, into.width, into.height);
      ['back', 'body', 'under', 'front', 'messy'].forEach(function (key) { var e; if (c.pics[key]) { e = window.StudioLooks.dress(c.pics[key], key, c, skin, hair, sw, sh); t.drawImage(e, -x * k, -y * k); bin(e); } });
    },
    fresh: fresh,
    undo: undo,
    tool: function (t, line) { if (t !== undefined && t !== tool) { stop(); tool = t; gear = line || null; if (tool === 'dye') prime(cur); if (tool === 'braid' && cur) { hurry(cur); colour(cur); } if (tool === 'comb' && cur && cur.tangled && !cur.asked) knot(cur); } return tool; },   // 'comb', 'scissors', 'clipper', 'tonic', 'spray', 'dryer', 'braid', 'dye' or null: nothing in the hand
    messy: function () { return !!(cur && cur.tangled); },
    combed: function () { return !!(cur && cur.tangled && cur.swept >= COMB * 2 - SOFT); },   // the comb has made a whole pass over the mess of the client in the chair
    mess: function () { return cur && cur.tangled && cur.total ? cur.left / cur.total : 0; },   // how much of the mess is still to comb, 0 to 1
    // for the tests: how many passes of the comb the mess asks for at a point of the painting (0: no mess there, or no comb yet), and how much of the mess asks for what
    asks: function (x, y) { var i = Math.floor(y / CELL) * GW + Math.floor(x / CELL); return cur && cur.tangled && cur.asked && cur.hairy[i] ? cur.asked[i] : 0; },
    knots: function () { var o = { few: 0, many: 0, other: 0, mark: 0 }, g = gear || {}, few = g.asks || 1, many = g.knots || few, i, a; if (!cur || !cur.tangled || !cur.asked) return o; for (i = 0; i < N; i++) if (cur.hairy[i]) { a = cur.asked[i]; if (a === few) o.few++; else if (a === many) { o.many++; o.mark = (o.mark * 31 + i) % 1000000007; } else o.other++; } return o; },
    tidy: function () { if (cur) settle(cur, false); },    // tidy at once, without the smile
    smile: function (yes) { stop(); if (yes) { clearTimeout(timer); look('smile'); } else calm(); },
    has: function (id) { return !!clients[id] && !clients[id].gone && !!clients[id].kept; },   // the paintings of this client came, and it is built
    got: function (key) { var main = cur && cur.of ? clients[cur.of] : null; return !!(cur && cur.pics[key] && (!cur.of || (main && main.pics[key]))); },   // the one in the chair has this painting, and so has the client it is a view of (Done shows the client)
    plaited: function () { return !!(cur && cur.tied); },   // there is braid in the hair
    // how much of the braid is made (done, 0 to 1), whether there is any (on) and whether it is complete (full); with a point of the painting, how solid the braid on the screen is there
    plait: function (x, y) { var c = cur; return x !== undefined ? point(pl, x, y) : { done: c && c.strips ? c.done / c.strips : 0, on: !!(c && c.tied), full: !!(c && c.strips && c.done === c.strips) }; },
    who: function () { return name; },
    shot: function (into) {                                // the one in the chair as it is now, small, on a canvas of the page: hair behind, body (with the face it has), hair in front, the mess; a mirrored view, mirrored
      var x = into.getContext('2d'), w = into.width, h = into.height, B = cur && cur.snap || SHOT, b = cur && (box.classList.contains('whole') ? cur.worn.smile : cur.worn.body), k, damp;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
      if (!cur) return;
      if (cur.flip) x.setTransform(-1, 0, 0, 1, w, 0);
      damp = getComputedStyle(fc.canvas).filter; if (!damp || x.filter === undefined) damp = 'none';   // wet hair is darker on the screen by its style: the photo takes the same
      x.filter = damp; x.drawImage(bc.canvas, B[0], B[1], B[2], B[3], 0, 0, w, h); x.filter = 'none';
      [b, face === 'smile' && b !== cur.worn.smile ? cur.worn.smile : null].forEach(function (b) { if (b && (b.naturalWidth || b.width)) { k = (b.naturalWidth || b.width) / W; x.drawImage(b, B[0] * k, B[1] * k, B[2] * k, B[3] * k, 0, 0, w, h); } });   // the smile, when it is a piece over the face
      x.filter = damp; x.drawImage(fc.canvas, B[0], B[1], B[2], B[3], 0, 0, w, h);
      if (damp !== 'none') { x.filter = 'none'; x.drawImage(kc.canvas, B[0], B[1], B[2], B[3], 0, 0, w, h); x.filter = damp; }   // the paint of the hair that is skin, as on the screen
      x.drawImage(pl.canvas, B[0], B[1], B[2], B[3], 0, 0, w, h); x.drawImage(mx.canvas, B[0], B[1], B[2], B[3], 0, 0, w, h);
      x.filter = 'none'; x.setTransform(1, 0, 0, 1, 0, 0);
    },
    face: function () { return face; },
    undoable: function () { return cur ? cur.undo.length : 0; },
    cutting: function () {                                 // the gesture under the finger has already changed the hair
      var g = gesture, s;
      if (!g || !cur) return false;
      for (s in g.old) if (cur.cut[s] !== g.old[s]) return true;
      return g.knots.length > 0;
    },
    busy: function () { return running || drying || locks.length > 0 || sweep >= 0; },
    growing: function () { return locks.length > 0 || sweep >= 0; },   // a gesture that goes on by itself after the finger lifts: a lock of braid, or the rest of the braid
    wet: function (v) { if (cur && v !== undefined) soak(cur, v); return cur ? cur.wet : 0; },   // how wet the hair in the chair is, 0 to 1; with a number, it becomes that wet (the basin)
    // the colour the finger with the dye paints: its id in the list, or 'none' (the finger takes the dye off)
    dye: function (id) { var i; if (id !== undefined) { stop(); for (ink = 0, i = 0; i < dyes.length; i++) if (dyes[i].id === id) ink = i + 1; } return ink ? dyes[ink - 1].id : 'none'; },
    dyed: function (x0, y0, x1, y1) {                      // cells of hair in sight that hold dye, whose middle is in the box (no box: all)
      var n = 0, gx, gy, cx, cy, i;
      for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {
        i = gy * GW + gx; if (!cur.tint[i] || !cur.grid[i]) continue;
        cx = (gx + 0.5) * CELL; cy = (gy + 0.5) * CELL;
        if (x0 === undefined || (cx >= x0 && cx < x1 && cy >= y0 && cy < y1)) n++;
      }
      return n;
    },
    at: function (x, y) { var r = box.getBoundingClientRect(), s = r.width / W; return { x: r.left + x * s, y: r.top + y * s }; },   // a point of the painting, on the screen
    count: function (x0, y0, x1, y1) {                     // cells of full hair whose middle is in the box (no box: all)
      var g = cur.grid, n = 0, gx, gy, cx, cy;
      for (gy = 0; gy < GH; gy++) for (gx = 0; gx < GW; gx++) {
        if (!g[gy * GW + gx]) continue;
        cx = (gx + 0.5) * CELL; cy = (gy + 0.5) * CELL;
        if (x0 === undefined || (cx >= x0 && cx < x1 && cy >= y0 && cy < y1)) n++;
      }
      return n;
    },
    alpha: function (x, y) { return Math.max(point(bc, x, y), point(fc, x, y)); },
    stats: function () { return { paints: stats.paints, dropped: stats.dropped, moves: stats.moves, work: stats.work, worst: stats.worst, grown: stats.grown, growth: stats.growth, rooted: stats.rooted, woven: stats.woven }; }
  };
})();
