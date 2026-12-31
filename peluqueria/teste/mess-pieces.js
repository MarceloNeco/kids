// The pieces of mess on the screen that touch no tidy hair (docs/specs/estudio-fatia-2.md, CA-26, CA-29, CA-32): the
// ones with 40 points of clear paint (above 60 of 255) or more, the biggest first. Used by the tests of the comb.
//
// What makes one piece is paint that touches. Paint counts as a joint when it is above `link` (40: two thirds of the
// clear line. The comb has a soft rim and a place asks for more than one pass, so what it leaves fades little by little:
// with the joint at the clear line itself, a smudge at 61 of 255 beside paint at 58 was "a loose piece", once in some
// seventy draws of knots; 20: also the faint paint the eye still sees between two clear parts), or when it is paint that
// is clear in the painting of the mess and has not been combed away: since a place asks for more than one pass
// (docs/specs/estudio-fatia-18.md), a wisp and its way back to the hair get fainter together, and a clear wisp at a
// third of its paint hangs by a joint at a third of its own, which a fixed line would take for air. A joint that was
// combed away (less than `KEPT` of its paint is left: below that no mess is clear) is no joint.
'use strict';
const KEPT = 60 / 255;
module.exports.loose = (pg, link = 40) => pg.evaluate(async ([link, kept]) => {
  const W = 1040, H = 1400, q = s => document.querySelector(s), al = cv => cv.getContext('2d').getImageData(0, 0, W, H).data;
  const who = window.__studio.who(), line = window.StudioData.clients.filter(c => c.id === who)[0];
  if (!line || !line.messy) throw new Error('no messy painting for ' + who);
  const pic = new Image(); pic.src = line.messy + '.webp'; await pic.decode();
  const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H; sheet.getContext('2d').drawImage(pic, 0, 0, W, H); const o = al(sheet);
  const m = al(q('#client canvas.messy')), f = al(q('#client canvas.hair.front')), b = al(q('#client canvas.hair.back'));
  const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(q('#figure img'), 0, 0, W, H); const body = al(t);
  const N = W * H, mess = new Uint8Array(N), hair = new Uint8Array(N), seen = new Uint8Array(N), stack = new Int32Array(N), big = [];
  for (let i = 0; i < N; i++) {
    const now = m[i * 4 + 3], was = o[i * 4 + 3];
    if (now > link || (was > 60 && now > 0 && now >= was * kept)) mess[i] = now > 60 ? 2 : 1;
    if (f[i * 4 + 3] > 128 || (b[i * 4 + 3] > 128 && body[i * 4 + 3] < 128)) hair[i] = 1;
  }
  for (let i = 0; i < N; i++) {
    if (!mess[i] || seen[i]) continue;
    let n = 0, top = 0, held = false, at = [i % W, Math.floor(i / W)]; stack[top++] = i; seen[i] = 1;
    while (top) {
      const j = stack[--top], x = j % W, y = (j - x) / W; if (mess[j] === 2) n++; if (hair[j]) held = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy, k = yy * W + xx; if (xx >= 0 && yy >= 0 && xx < W && yy < H && mess[k] && !seen[k]) { seen[k] = 1; stack[top++] = k; } }
    }
    if (!held && n >= 40) big.push({ n, at });
  }
  return big.sort((a, b) => b.n - a.n);
}, [link, KEPT]);
