/* The audience of the runway: who sits where, what each one is doing at a moment, and the drawing. Spec: docs/specs/purpurina-personagem-pintada.md, section 27.
   Each child is one file, painted/crowd-<head>.webp: the child as it sits and, beside it, the patches of the other states (written by the script that cuts them, never by hand).
   PaintedCrowd.seats(U) -> [{ id, x, y, s, flip }], from the back to the front, in the 1280-high stage U wide
   PaintedCrowd.doing(seat, t, her) -> { shut, turned, hands, flash }; t = seconds of the show, her = { y: the row of her feet, still: she has stopped in front }
   PaintedCrowd.load(picture) -> a promise of the pictures; PaintedCrowd.draw(ctx, U, t, her, pictures, calm), calm = nothing moves; PaintedCrowd.free() when the runway closes */
(function (root) {
  'use strict';
  // w, h: the child; sole: the row of the soles; each state: where its patch is in the file (x, y, w, h) and where it goes on the child (x, y)
  const CROWD = {
    afro: {w: 257, h: 449, sole: 444, hands: [259, 0, 106, 100, 120, 167], shut: [259, 102, 79, 36, 85, 78], turned: [259, 140, 226, 229, 0, 0]},
    bob: {w: 246, h: 450, sole: 446, hands: [248, 0, 246, 300, 0, 0], shut: [248, 302, 114, 56, 73, 75], turned: [248, 360, 200, 201, 3, 1]},
    braids: {w: 239, h: 450, sole: 445, hands: [241, 0, 163, 103, 58, 162], shut: [241, 105, 79, 51, 89, 60], turned: [241, 158, 207, 230, 14, 0]},
    bun: {w: 289, h: 449, sole: 444, hands: [291, 0, 251, 247, 13, 0], shut: [291, 249, 169, 162, 0, 0], turned: [291, 413, 172, 229, 0, 0]},
    buzz: {w: 266, h: 449, sole: 444, hands: [268, 0, 88, 95, 133, 148], shut: [268, 97, 81, 40, 72, 62], turned: [268, 139, 221, 229, 0, 0]},
    curls: {w: 269, h: 450, sole: 445, hands: [271, 0, 248, 300, 0, 1], shut: [271, 302, 92, 60, 87, 67], turned: [271, 364, 170, 200, 13, 0]},
    curly: {w: 248, h: 449, sole: 444, hands: [250, 0, 69, 84, 167, 172], shut: [250, 86, 71, 47, 111, 71], turned: [250, 135, 237, 229, 0, 0]},
    loose: {w: 248, h: 449, sole: 445, hands: [250, 0, 127, 111, 111, 136], shut: [250, 113, 81, 46, 98, 53], turned: [250, 161, 238, 229, 0, 0]},
    pigtails: {w: 265, h: 449, sole: 444, hands: [267, 0, 130, 113, 113, 149], shut: [267, 115, 87, 52, 109, 59], turned: [267, 169, 254, 229, 0, 0]},
    quiff: {w: 321, h: 451, sole: 444, hands: [323, 0, 256, 302, 0, 0], shut: [323, 304, 77, 39, 114, 77], turned: [323, 345, 180, 230, 44, 0]},
    short: {w: 241, h: 449, sole: 444, hands: [243, 0, 132, 92, 93, 180], shut: [243, 94, 89, 42, 82, 86], turned: [243, 138, 225, 229, 0, 0]},
    spiky: {w: 267, h: 453, sole: 448, hands: [269, 0, 248, 303, 0, 0], shut: [269, 305, 86, 52, 81, 76], turned: [269, 359, 221, 225, 7, 6]}
  };
  // what each one does with the hands: clap, photo (the phone goes up in front of the face), wave, cheer (the two arms up)
  const KIND = { bob: 'photo', curls: 'photo', spiky: 'photo', bun: 'wave', quiff: 'cheer' }, PHONE = [205, 120];   // the phone when it is up, on the child
  const H = 1280, HORIZON = 634, FLOOR = 1192, TALL = 410;   // TALL: how tall a seated child is where she stops (she is about 960 there)
  // the edge of the runway in the picture of the hall (1328 x 1328): half of its width at a row
  const PICTURE = 1328, CROP = 0.8, half = p => 164 + 0.51 * Math.max(0, p - 925);
  const edge = (U, y) => { const z = Math.max(U, H) / PICTURE, top = (PICTURE - H / z) * CROP; return half(top + y / z) * z; };
  const depth = y => (y - HORIZON) / (FLOOR - HORIZON);
  // the nearer rows are a little lower than the perspective asks for, as in a theatre: the faces behind show over the heads in front
  const tall = y => TALL * Math.pow(depth(y), 0.62);
  // places from the back to the front: the row, and how much further out than the edge of the runway (in heights of a child). Who sits against the runway touches it with the toes; the others sit
  // behind, so that their faces show between two heads. A phone held upright has its own places: there is little floor beside the runway, so they sit closer together
  const WIDE = [[886, 0], [958, 0], [1042, 0], [1140, 0], [1002, 0.72], [1096, 0.72], [922, 0.72], [922, 1.44]], NARROW = [[884, 0], [900, 0.12], [995, 0], [1130, 0]];
  const LEFT = ['braids', 'quiff', 'loose', 'afro', 'bob', 'short'], RIGHT = ['curls', 'pigtails', 'buzz', 'curly', 'bun', 'spiky'];
  function seats(U) {
    const out = [];
    for (const [side, ids] of [[-1, LEFT], [1, RIGHT]]) {
      let n = 0;
      for (const [y, out_] of U < 780 ? NARROW : WIDE) {
        if (n >= ids.length) break; const s = tall(y) / 445, w = CROWD[ids[n]].w * s, toe = edge(U, y) + 6 + out_ * tall(y); if (toe + w * 0.5 > U / 2) continue;   // less than half of the child would be seen
        out.push({ id: ids[n], x: U / 2 + side * (toe + w / 2), y, s, flip: side > 0, n: out.length }); n++;
      }
    }
    return out.sort((a, b) => a.y - b.y);
  }
  // ---------- what each one is doing ----------
  const noise = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const LOOK = 0.16;   // the eyes close while the head turns: it changes behind a blink
  function doing(seat, t, her) {
    const k = seat.n + 1, kind = KIND[seat.id] || 'clap', late = noise(k) * 0.5, o = { shut: false, turned: false, hands: false, flash: 0 };
    // she is nearer to us than this one: the head follows her, towards us; now and then a look back, at the friends
    const near = q => her.y(q - late) > seat.y + 24, free = q => { const c = 5.5 + 2.5 * noise(k + 40), u = (q + 9 * noise(k + 7)) % c; return u < 1.3; }, face = q => near(q) && !free(q);
    o.turned = face(t); o.shut = face(t + LOOK / 2) !== face(t - LOOK / 2);
    if (!o.turned && !o.shut) { const c = 3.1 + 2.2 * noise(k + 20), u = (t + 5 * noise(k + 30)) % c; o.shut = u < 0.13; }
    const excited = her.still(t - late);
    if (kind === 'clap') { const c = 3.6 + 2 * noise(k + 50), u = (t + 6 * noise(k + 60)) % c, speed = 3.3 + 0.9 * noise(k + 70); if (excited || u < c * 0.72) o.hands = (t * speed + noise(k)) % 1 < 0.45; }
    if (kind === 'wave') { const u = (t + 2) % 5; o.hands = (excited || u < 3.4) && (t * 1.7) % 1 < 0.5; }
    if (kind === 'cheer') o.hands = excited ? (t * 0.62 + 0.2) % 1 < 0.5 : (t + 3 * noise(k)) % 6.4 < 1.1;
    if (kind === 'photo') { const c = 4.6 + 1.6 * noise(k + 80), u = (t + 5 * noise(k + 90)) % c; o.hands = u < 2.2; const f = u - 1.1; if (o.hands && f >= 0 && f < 0.22) o.flash = 1 - f / 0.22; }
    if (kind !== 'clap' && o.hands) o.shut = o.turned = false;   // in these the other painting of the hands has the face too
    return o;
  }
  const load = picture => Promise.all(Object.keys(CROWD).map(id => picture('painted/crowd-' + id).then(img => [id, img], () => null))).then(l => Object.fromEntries(l.filter(Boolean)));
  function draw(ctx, U, t, her, pictures, calm) {
    for (const q of seats(U)) {
      const img = pictures[q.id], c = CROWD[q.id]; if (!img) continue; const d = calm ? { turned: her.y(t) > q.y + 24 } : doing(q, t, her);
      ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.flip ? -q.s : q.s, q.s);
      ctx.save(); ctx.scale(1, 0.16); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.15 * c.w / 2); g.addColorStop(0, 'rgba(45,20,75,.42)'); g.addColorStop(1, 'rgba(45,20,75,0)'); ctx.fillStyle = g; ctx.fillRect(-c.w, -c.w, 2 * c.w, 2 * c.w); ctx.restore();
      ctx.translate(-c.w / 2, -c.sole); const state = child(img, c, q.id, d); ctx.drawImage(state, 0, 0);
      if (d.flash) { const r = 46 * (0.6 + d.flash), f = ctx.createRadialGradient(PHONE[0], PHONE[1], 0, PHONE[0], PHONE[1], r); f.addColorStop(0, `rgba(255,255,255,${0.9 * d.flash})`); f.addColorStop(0.3, `rgba(255,255,255,${0.35 * d.flash})`); f.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = f; ctx.fillRect(PHONE[0] - r, PHONE[1] - r, 2 * r, 2 * r); }
      ctx.restore();
    }
  }
  // a child in a state: made once (the patch takes the place of what is under it, so nothing of the other state shows around it) and kept; only the KEEP last ones used, and none once the runway is closed
  const made = new Map(), KEEP = 36;
  function child(img, c, id, d) {
    const key = id + (d.turned ? 't' : '') + (d.shut ? 's' : '') + (d.hands ? 'h' : ''); let o = made.get(key); if (o) { made.delete(key); made.set(key, o); return o; }
    while (made.size >= KEEP) drop(made.keys().next().value);
    o = document.createElement('canvas'); o.width = c.w; o.height = c.h; const x = o.getContext('2d'); x.drawImage(img, 0, 0, c.w, c.h, 0, 0, c.w, c.h);
    for (const s of ['turned', 'shut', 'hands']) if (d[s] && !(s === 'shut' && d.turned)) { const [X, Y, w, h, a, b] = c[s]; x.clearRect(a, b, w, h); x.drawImage(img, X, Y, w, h, a, b, w, h); }
    made.set(key, o); return o;
  }
  function drop(key) { made.get(key).width = 0; made.delete(key); }   // width 0: the memory goes at once
  const free = () => { for (const key of [...made.keys()]) drop(key); };
  const api = { CROWD, KIND, seats, doing, load, draw, edge, child, free, kept: () => made.size };
  root.PaintedCrowd = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
