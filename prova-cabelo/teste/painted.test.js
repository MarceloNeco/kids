// Painted hair proof, the page in Chromium (spec docs/specs/estudio-prova-cabelo-pintado.md, CA-1 to CA-10).
// Run: node --test prova-cabelo/teste/painted.test.js (from the root of the kids repository)
// Places are in points of the painting (1040 x 1400): the left lock is at x 285 to 398 from the eyes to the mouth (y 340 to 480);
// below the chin the hair seen is the hair behind her (x 300 to 457, y 500 to 680). The scissors cut from y 320 down.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
let server, browser, base;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/prova-cabelo/painted.html';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, hasTouch: !!opts.touch, locale: 'pt-BR' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  await pg.goto(base + '?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__painted && window.__painted.ready, null, { timeout: 15000 });
  pg.errors = errors; pg.outside = outside;
  return pg;
}
const P = (pg, f, a) => pg.evaluate(f, a);
const at = (pg, x, y) => P(pg, ([ux, uy]) => window.__painted.at(ux, uy), [x, y]);
const count = (pg, box) => P(pg, b => window.__painted.count.apply(null, b || []), box);
const settled = pg => pg.waitForFunction(() => !window.__painted.busy(), null, { timeout: 5000 });
const ink = pg => P(pg, () => { let t = 0; for (const c of document.querySelectorAll('#girl canvas.hair')) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) t += d[i]; } return t; });
async function swipe(pg, from, to, steps = 14) {
  const a = await at(pg, from[0], from[1]), b = await at(pg, to[0], to[1]);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps }); await pg.mouse.up();
}
const LEFT_BELOW = [240, 500, 500, 700], LEFT_ABOVE = [240, 100, 500, 440], RIGHT = [540, 100, 800, 720];

test('CA-1: head and shoulders whole, nothing scrolls, the painting is not stretched, the layers sit on each other', { timeout: 60000 }, async () => {
  for (const vp of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1024, height: 600 }]) {
    const pg = await open({ viewport: vp }), tag = vp.width + 'x' + vp.height;
    const r = await P(pg, () => {
      const box = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
      return { scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight, innerWidth, innerHeight],
        layers: ['#girl canvas.back', '#girl img.client', '#girl img.blink', '#girl canvas.front', '#girl canvas.fx'].map(box),
        natural: [document.querySelector('#girl img.client').naturalWidth, document.querySelector('#girl img.client').naturalHeight],
        top: window.__painted.at(520, 100), shoulderL: window.__painted.at(240, 760), shoulderR: window.__painted.at(800, 760), again: box('#again') };
    });
    assert.ok(r.scroll[0] <= r.scroll[2] && r.scroll[1] <= r.scroll[3], tag + ': the page scrolls ' + r.scroll);
    assert.deepEqual(r.natural, [1040, 1400], tag + ': the client picture');
    for (const l of r.layers) {
      assert.ok(Math.abs(l[2] / l[3] / (1040 / 1400) - 1) < 0.01, tag + ': a layer is stretched ' + l);
      for (let k = 0; k < 4; k++) assert.ok(Math.abs(l[k] - r.layers[0][k]) <= 1, tag + ': the layers are not on each other ' + JSON.stringify(r.layers));
    }
    for (const p of [r.top, r.shoulderL, r.shoulderR]) assert.ok(p.x >= 0 && p.x <= vp.width && p.y >= 0 && p.y <= vp.height, tag + ': head or shoulders out of the screen ' + JSON.stringify(p));
    assert.ok(r.again[0] >= 0 && r.again[1] >= 0 && r.again[0] + r.again[2] <= vp.width && r.again[1] + r.again[3] <= vp.height && r.again[2] >= 44 && r.again[3] >= 44, tag + ': the Again button ' + r.again);
    await pg.context().close();
  }
});

test('CA-2: the hair starts long on both sides, below the chin', { timeout: 30000 }, async () => {
  const pg = await open();
  assert.ok(await count(pg) > 1500, 'hair in all: ' + await count(pg));
  for (const box of [[240, 580, 430, 640], [610, 580, 800, 640]]) {
    assert.ok(await count(pg, box) > 20, 'no long hair in ' + box);
    const alpha = await P(pg, b => { let best = 0; for (let x = b[0]; x < b[2]; x += 8) for (let y = b[1]; y < b[3]; y += 8) best = Math.max(best, window.__painted.alpha(x, y)); return best; }, box);
    assert.ok(alpha > 200, 'the picture has no hair in ' + box + ' (alpha ' + alpha + ')');
  }
  assert.equal(await P(pg, () => window.__painted.alpha(520, 380)), 0, 'long hair painted over the face');
  await pg.context().close();
});

test('CA-3: a swipe across the left lock cuts it there; what was below falls and is gone; the rest stays', { timeout: 30000 }, async () => {
  const pg = await open();
  const before = { below: await count(pg, LEFT_BELOW), above: await count(pg, LEFT_ABOVE), right: await count(pg, RIGHT) };
  assert.ok(before.below > 60 && before.above > 150 && before.right > 250, JSON.stringify(before));
  const cells = await P(pg, b => { const out = []; for (let x = b[0]; x < b[2]; x += 8) for (let y = b[1]; y < b[3]; y += 8) if (window.__painted.count(x, y, x + 8, y + 8) && window.__painted.alpha(x + 4, y + 4) > 200) out.push([x + 4, y + 4]); return out; }, LEFT_BELOW);
  assert.ok(cells.length > 40, 'visible hair below the cut: ' + cells.length);
  await swipe(pg, [240, 470], [430, 470]);
  const lifted = Date.now();
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'nothing fell');
  await settled(pg);
  const fell = Date.now() - lifted;   // review, B3: the time on the clock, not the number the page says
  assert.ok(fell <= 2000, 'the fall takes more than 2 s: ' + fell + ' ms after the finger lifted');
  assert.ok(await P(pg, () => window.__painted.stats().fallMs) <= 2000, 'the fall takes more than 2 s');
  for (let x = 300; x <= 380; x += 20) assert.equal(await P(pg, x => window.__painted.alpha(x, 494), x), 0, 'hair left just below the cut line at x ' + x);
  assert.equal(await count(pg, LEFT_BELOW), 0, 'hair still marked below the cut');
  const left = await P(pg, list => list.filter(p => window.__painted.alpha(p[0], p[1]) > 0).length, cells);
  assert.equal(left, 0, left + ' of ' + cells.length + ' places below the cut still show hair');
  const above = await count(pg, LEFT_ABOVE);
  assert.ok(above >= before.above * 0.98 && above <= before.above, 'above the cut: ' + before.above + ' -> ' + above);
  assert.equal(await count(pg, RIGHT), before.right, 'the other side changed');
  await pg.context().close();
});

// what is still seen of the long hair below a height: the two hair pictures with her body taken out, as the eye sees them
const shown = (pg, box) => P(pg, b => {
  const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; const x = c.getContext('2d');
  x.drawImage(document.querySelector('#girl canvas.back'), 0, 0); x.globalCompositeOperation = 'destination-out';
  x.drawImage(document.querySelector('#girl img.client'), 0, 0, 1040, 1400); x.globalCompositeOperation = 'source-over';
  x.drawImage(document.querySelector('#girl canvas.front'), 0, 0);
  const d = x.getImageData(b[0], b[1], b[2] - b[0], b[3] - b[1]).data; let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++;
  return n;
}, box);

test('CA-12 (review A2): a lock that looks cut does not stay hanging by a thread or by hair already rubbed out', { timeout: 60000 }, async () => {
  // a) the swipe stops a little before the outer rim of the lock: only a faint thread is left there
  let pg = await open();
  assert.ok(await shown(pg, LEFT_BELOW) > 8000, 'long hair seen below, at the start');
  await swipe(pg, [440, 470], [316, 470]); await settled(pg);
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'a) nothing fell');
  assert.ok(await shown(pg, [240, 500, 430, 700]) < 150, 'a) the lock still hangs: ' + await shown(pg, [240, 500, 430, 700]) + ' points seen below the cut');
  await pg.context().close();
  // c) the swipe leaves a strand of solid hair about 8 points wide at the outer rim: too thin to hold the lock (RN-11)
  pg = await open();
  const rim = await P(pg, () => { for (let x = 240; x < 420; x++) if (window.__painted.alpha(x, 470) > 200) return x; return -1; });
  assert.ok(rim > 250 && rim < 330, 'outer rim of the left lock at the height of the mouth: ' + rim);
  await swipe(pg, [440, 470], [rim + 8 + 30, 470]); await settled(pg);   // 30: half the width of the finger
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'c) nothing fell');
  assert.ok(await shown(pg, [240, 520, 430, 700]) < 150, 'c) the lock hangs by a strand of 8 points: ' + await shown(pg, [240, 520, 430, 700]) + ' points seen below');
  await pg.context().close();
  // b) five short swipes found by the reviewer: a big piece was left joined to the head only by hair already rubbed out
  pg = await open();
  for (const s of [[[403, 396], [309, 380]], [[477, 534], [477, 539]], [[476, 529], [564, 583]], [[496, 613], [602, 631]], [[459, 531], [360, 506]]]) await swipe(pg, s[0], s[1], 6);
  await settled(pg);
  const left = await shown(pg, [240, 440, 470, 700]);
  assert.ok(left < 400, 'b) a piece of ' + left + ' points still hangs on the left, below the cuts');
  await pg.context().close();
});

test('CA-13 (review A1; owner, 27/Dec): above the line of the eyebrows the scissors do not cut: no seam, nothing falls, nothing changes', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), paint = await ink(pg);
  for (const y of [150, 180, 210]) await swipe(pg, [465, y], [575, y]);   // inside the top of the head
  await swipe(pg, [240, 180], [800, 180]);                                // from side to side, beyond the head too
  await swipe(pg, [250, 290], [430, 290]);                                // across the hair beside the forehead
  await settled(pg);
  assert.equal(await count(pg), cells, 'cells of hair changed');
  assert.equal(await ink(pg), paint, 'the picture of the hair changed: a seam above the eyebrows');
  assert.equal(await P(pg, () => window.__painted.stats().dropped), 0);
  await swipe(pg, [250, 350], [430, 350]); await settled(pg);             // just below the line the scissors cut
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'below the line nothing was cut');
  assert.ok(await P(pg, () => window.__painted.alpha(340, 300)) > 200, 'the hair above the line went too');
  await pg.context().close();
});

test('CA-14 (owner, 27/Dec): the finger is not an eraser: a short swipe in the middle of a lock leaves no hole; the strands it crossed fall from there down', { timeout: 30000 }, async () => {
  const pg = await open();
  assert.ok(await shown(pg, [322, 462, 374, 660]) > 6000, 'long hair below, at the start: ' + await shown(pg, [322, 462, 374, 660]));
  await swipe(pg, [345, 430], [352, 430], 4); await settled(pg);
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'nothing fell');
  const below = await shown(pg, [322, 462, 374, 660]);
  assert.ok(below < 80, 'a hole in the hair: ' + below + ' points of hair still seen below the cut, in the strands the finger crossed');
  for (const x of [330, 348, 366]) assert.ok(await P(pg, x => window.__painted.alpha(x, 380), x) > 200, 'the hair above the cut went too, at x ' + x);
  await pg.context().close();
  // in the wide hair beside the neck (x 304 to 459) the hair on both sides of the cut stays and is wide enough to hold:
  // only the cut itself can take away what is below the finger
  const wide = await open();
  assert.ok(await shown(wide, [356, 590, 406, 640]) > 1200, 'wide hair below, at the start: ' + await shown(wide, [356, 590, 406, 640]));
  await swipe(wide, [378, 560], [384, 560], 4); await settled(wide);
  const under = await shown(wide, [356, 590, 406, 640]);
  assert.ok(under < 40, 'a hole in the wide hair: ' + under + ' points of hair still seen below it, in the strands the finger crossed');
  for (const x of [320, 440]) assert.ok(await P(wide, x => window.__painted.alpha(x, 590), x) > 200, 'the hair beside the cut went too, at x ' + x);
  await wide.context().close();
});

test('CA-19 (builder, 27/Dec): a slow cut leaves no step above the cut: the hair ends near the line of the finger, also where the cut stops', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, [330, 520], [350, 524], 8); await settled(pg);   // the cut row is y 528; the last strand cut is x 376 to 379
  const ends = await P(pg, () => [364, 368, 372, 378].map(x => { for (let y = 440; y <= 540; y++) if (window.__painted.alpha(x, y) < 128) return [x, y]; return [x, 999]; }));
  for (const e of ends) assert.ok(e[1] >= 495, 'a step above the cut: at x ' + e[0] + ' the hair ends at y ' + e[1] + ', more than 33 points above the cut');
  assert.ok(ends[3][1] >= 512, 'a wall where the cut stops: at x 378 the hair ends at y ' + ends[3][1] + ', and right beside it the hair is whole');
  await pg.context().close();
});

test('CA-20 (builder, 27/Dec): no thin line of hair is left hanging at the outer side of a cut', { timeout: 30000 }, async () => {
  const pg = await open();
  const a = await at(pg, 800, 400), b = await at(pg, 700, 410), c = await at(pg, 620, 430);   // the right side, slanted, from outside the hair
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps: 8 }); await pg.mouse.move(c.x, c.y, { steps: 8 }); await pg.mouse.up();
  await settled(pg);
  const thin = await P(pg, () => {   // points with hair that have no hair six points to the left and six to the right, outside the last strand
    const A = window.__painted.alpha, out = [];
    for (let y = 380; y <= 440; y += 3) for (let x = 720; x <= 800; x++) if (A(x, y) > 8 && A(x - 6, y) < 4 && A(x + 6, y) < 4) out.push(x + ',' + y);
    return out;
  });
  assert.ok(thin.length <= 2, 'a thin line of hair hangs at the side of the cut: ' + thin.length + ' points, the first at ' + thin[0]);
  await pg.context().close();
});

test('CA-21 (review, B2): a second cut beside the first does not turn the soft side of the first into a hard edge', { timeout: 30000 }, async () => {
  const pg = await open();
  const side = () => P(pg, () => {   // rows right below the first cut: how many points of transition its left side has
    const out = [];
    for (let y = 512; y <= 521; y++) { let soft = 0; for (let x = 330; x <= 362; x++) { const v = window.__painted.alpha(x, y); if (v > 25 && v < 230) soft++; } out.push(soft); }
    return out;
  });
  await swipe(pg, [378, 500], [384, 500], 4); await settled(pg);
  const first = await side();
  assert.ok(Math.min(...first) >= 5, 'the case proves nothing: the side of the first cut is not soft: ' + first.join(' '));
  await swipe(pg, [318, 560], [322, 560], 4); await settled(pg);
  const then = await side();
  // the round corner of the second cut passes through these rows and fades them once more, so they do not keep the 5 points
  // of a single cut: at least 3 in each row and 30 in the ten rows (the defect left 2 or less in each, 19 in all)
  assert.ok(Math.min(...then) >= 3 && then.reduce((a, b) => a + b, 0) >= 30, 'after a second cut the side of the first is a hard edge: points of transition in each row ' + then.join(' ') + ' (at least 3 in each, 30 in all)');
  await pg.context().close();
});

test('CA-22 (review, B4): a cut right below the line of the eyebrows changes nothing above that line', { timeout: 30000 }, async () => {
  const pg = await open();
  const above = () => P(pg, () => { const out = []; for (let y = 250; y < 320; y += 3) for (let x = 150; x <= 890; x += 4) out.push(window.__painted.alpha(x, y)); return out; });
  for (const y of [322, 335]) {
    const before = await above();
    await swipe(pg, [200, y], [840, y], 20); await settled(pg);
    const after = await above();
    let changed = 0; for (let i = 0; i < before.length; i++) if (Math.abs(before[i] - after[i]) > 8) changed++;
    assert.equal(changed, 0, 'a cut at y ' + y + ' changed ' + changed + ' places of hair above the line of the eyebrows (y 320)');
  }
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'the case proves nothing: nothing fell');
  await pg.context().close();
});

test('CA-18 (builder, 27/Dec): the side of a short cut is hair too: it fades little by little, it is not a straight wall', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, [378, 560], [384, 560], 4); await settled(pg);
  const sides = await P(pg, () => {
    const out = [];
    for (const y of [585, 595, 605]) for (const [a, b] of [[318, 376], [392, 444]]) {
      let soft = 0;
      for (let x = a; x <= b; x++) { const v = window.__painted.alpha(x, y); if (v > 25 && v < 230) soft++; }
      out.push([y, a, soft]);
    }
    return out;
  });
  for (const e of sides) assert.ok(e[2] >= 5, 'at y ' + e[0] + ', from x ' + e[1] + ', the side of the cut is a hard edge: ' + e[2] + ' points of transition (at least 5)');
  await pg.context().close();
});

test('CA-15 (owner, 27/Dec): the end that stays is a hair end: it fades little by little and is not a straight line', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, [240, 430], [430, 430]); await settled(pg);
  const ends = await P(pg, () => {
    const out = [];
    for (let x = 316; x <= 376; x += 4) {
      let soft = 0, end = -1;
      for (let y = 380; y <= 480; y++) { const a = window.__painted.alpha(x, y); if (a > 25 && a < 230) soft++; if (end < 0 && a < 128) end = y; }
      out.push([x, soft, end]);
    }
    return out;
  });
  for (const e of ends) {
    assert.ok(e[2] >= 395 && e[2] <= 465, 'at x ' + e[0] + ' the hair ends at y ' + e[2] + ', far from the finger (430)');
    assert.ok(e[1] >= 5, 'at x ' + e[0] + ' the end is a hard edge: ' + e[1] + ' points of transition (at least 5)');
  }
  const ys = ends.filter(e => e[0] >= 324 && e[0] <= 368).map(e => e[2]);   // the middle of the lock, away from its round corners
  assert.ok(Math.max(...ys) - Math.min(...ys) >= 3, 'the ends are a straight line: all at y ' + Math.min(...ys) + ' to ' + Math.max(...ys));
  let turns = 0, way = 0;   // a round corner alone makes an arch, which goes up and comes down once; strands that end higher and lower go up and down
  for (let i = 1; i < ys.length; i++) { const d = Math.sign(ys[i] - ys[i - 1]); if (d && way && d !== way) turns++; if (d) way = d; }
  assert.ok(turns >= 2, 'the ends are a smooth line, not strands that end higher and lower: ' + ys.join(' '));
  await pg.context().close();
});

// the colours of a screenshot (PNG, 8 bits, not interlaced), one byte for each channel of each point
function pixels(png) {
  let p = 8, w = 0, bpp = 4; const parts = [];
  while (p < png.length) {
    const n = png.readUInt32BE(p), type = png.toString('latin1', p + 4, p + 8), body = png.subarray(p + 8, p + 8 + n);
    if (type === 'IHDR') { w = body.readUInt32BE(0); assert.equal(body[8], 8); assert.equal(body[12], 0); bpp = body[9] === 6 ? 4 : 3; }
    if (type === 'IDAT') parts.push(body);
    p += 12 + n;
  }
  const raw = zlib.inflateSync(Buffer.concat(parts)), row = w * bpp, out = Buffer.alloc(raw.length / (row + 1) * row);
  for (let y = 0, i = 0; i < raw.length; y++, i += row + 1) {
    const f = raw[i];
    for (let x = 0; x < row; x++) {
      const a = x >= bpp ? out[y * row + x - bpp] : 0, b = y ? out[(y - 1) * row + x] : 0, c = x >= bpp && y ? out[(y - 1) * row + x - bpp] : 0;
      let v = raw[i + 1 + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * row + x] = v & 255;
    }
  }
  return out;
}
// how the picture changed: the biggest change of colour, of 255, and how many values changed by more than 3. The browser
// draws the still page again, sharper, a moment after it stops moving: that alone changes three or so values by 4
const apart = (a, b) => { let m = 0, n = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > m) m = d; if (d > 3) n++; } return { most: m, many: n }; };

test('CA-16 (owner, 27/Dec): the hair behind her falls behind her: the shirt does not change while it falls', { timeout: 30000 }, async () => {
  const pg = await open();
  const a = await at(pg, 340, 772), b = await at(pg, 430, 808);   // below where her long hair ends behind her (y 760): the shirt is not quite solid, and hair taken from behind it changes it by a shade nobody sees
  const clip = { x: Math.ceil(a.x), y: Math.ceil(a.y), width: Math.floor(b.x - a.x) - 1, height: Math.floor(b.y - a.y) - 1 };   // her shirt, right below that hair
  const before = pixels(await pg.screenshot({ clip }));
  await swipe(pg, [290, 560], [470, 560], 6);
  assert.ok(await P(pg, () => window.__painted.stats().dropped) > 0, 'nothing fell');
  let seen = 0;
  for (let i = 0; i < 12 && await P(pg, () => window.__painted.busy()); i++) {
    const now = pixels(await pg.screenshot({ clip }));
    if (!await P(pg, () => window.__painted.busy())) break;   // the fall ended while the picture was taken: this look is not of the fall
    seen++;
    const change = apart(before, now);   // her shirt is not quite solid: hair passing behind it changes a colour by up to 5 of 255
    assert.ok(change.most <= 8, 'the hair passes over her shirt while it falls (look ' + seen + '): a colour changed by ' + change.most + ' of 255, ' + change.many + ' values by more than 3');   // behind the shirt: 5 at most; in front of it: about 200
  }
  assert.ok(seen >= 3, 'the fall was looked at only ' + seen + ' times: the case proves nothing');
  await settled(pg);
  await pg.context().close();
});

test('CA-17 (owner, 27/Dec): nothing is left behind: both sides cut at the height of the mouth, no long hair is seen from there down', { timeout: 30000 }, async () => {
  const pg = await open();
  assert.ok(await shown(pg, [150, 500, 890, 1100]) > 20000, 'long hair below, at the start');
  await swipe(pg, [240, 440], [430, 440]); await swipe(pg, [610, 440], [800, 440]); await settled(pg);
  const left = await shown(pg, [150, 500, 890, 1100]);
  assert.ok(left < 60, left + ' points of long hair still seen below the cut');
  await pg.context().close();
});

test('CA-4: a swipe over the shirt or over the face changes nothing and drops nothing', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), paint = await ink(pg);
  await swipe(pg, [300, 1000], [700, 1000]);
  await swipe(pg, [455, 410], [585, 410]);
  await settled(pg);
  assert.equal(await count(pg), cells);
  assert.equal(await ink(pg), paint, 'the picture of the hair changed');
  assert.equal(await P(pg, () => window.__painted.stats().dropped), 0);
  await pg.context().close();
});

test('CA-5: Again brings the long hair back as it was', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), paint = await ink(pg);
  await swipe(pg, [240, 470], [430, 470]); await swipe(pg, [600, 300], [820, 330]); await settled(pg);
  assert.ok(await count(pg) < cells * 0.9 && await ink(pg) < paint * 0.95, 'the cuts did not change the hair');
  await pg.click('#again');
  assert.equal(await count(pg), cells);
  assert.equal(await ink(pg), paint, 'the picture is not the one of the start');
  await pg.context().close();
});

test('CA-6: the finger cuts like the mouse, and the hint leaves at the first touch', { timeout: 30000 }, async () => {
  const pg = await open({ touch: true });
  assert.equal(await P(pg, () => document.querySelector('#hint').hidden), false, 'no hint at the start');
  assert.ok((await pg.locator('#hint').textContent()).trim().length > 10);
  const below = await count(pg, LEFT_BELOW), a = await at(pg, 240, 470), b = await at(pg, 430, 470), cdp = await pg.context().newCDPSession(pg);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y }] });
  for (let i = 1; i <= 12; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + (b.x - a.x) * i / 12, y: a.y + (b.y - a.y) * i / 12 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await settled(pg);
  assert.ok(below > 60 && await count(pg, LEFT_BELOW) === 0, 'the finger did not cut the lock');
  assert.equal(await P(pg, () => document.querySelector('#hint').hidden), true, 'the hint stayed');
  assert.deepEqual(await P(pg, () => [scrollX, scrollY, Math.round((window.visualViewport ? window.visualViewport.scale : 1) * 100)]), [0, 0, 100], 'the page moved or zoomed');
  await pg.context().close();
});

test('CA-7: standing still nothing is painted, before and after a cut', { timeout: 30000 }, async () => {
  const pg = await open();
  const paints = () => P(pg, () => window.__painted.stats().paints);
  let n = await paints(); await pg.waitForTimeout(700);
  assert.equal(await paints(), n, 'painting while nothing happens');
  await swipe(pg, [240, 470], [430, 470]); await settled(pg);
  assert.ok(await paints() > n, 'a cut painted nothing');
  await pg.waitForTimeout(200); n = await paints(); await pg.waitForTimeout(700);
  assert.equal(await paints(), n, 'painting after the hair fell');
  await pg.context().close();
});

test('CA-8: on a device that cannot open WebP the girl and the long hair are there', { timeout: 30000 }, async () => {
  const pg = await open({ before: p => p.route('**/*.webp', r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })) });
  assert.ok(await P(pg, () => document.querySelector('#girl img.client').naturalWidth) > 0, 'no girl');
  assert.ok(await count(pg) > 1500, 'no long hair');
  assert.ok(await count(pg, [240, 580, 430, 640]) > 20);
  await pg.context().close();
});

test('CA-9: the work of a swipe from side to side is at most 8 ms a move on average, and no move takes more than 25 ms', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, [170, 470], [870, 470], 40);   // from side to side of what a phone shows of the painting
  await settled(pg);
  const s = await P(pg, () => window.__painted.stats());
  assert.ok(s.moves >= 20, 'moves seen: ' + s.moves);
  assert.ok(s.work / s.moves <= 8, (s.work / s.moves).toFixed(1) + ' ms a move (limit 8)');
  assert.ok(s.worst <= 25, 'review M1: the slowest move took ' + s.worst + ' ms (limit 25): the lock that falls must not stall the finger');
  await pg.context().close();
});

test('CA-10: three languages; no error, no security policy violation, nothing asked outside the site', { timeout: 60000 }, async () => {
  const again = {}, hint = {};
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await open({ query: '&idioma=' + lang });
    again[lang] = (await pg.locator('#again').textContent()).trim(); hint[lang] = (await pg.locator('#hint').textContent()).trim();
    await swipe(pg, [240, 470], [430, 470]); await settled(pg); await pg.click('#again');
    assert.deepEqual(pg.errors, [], lang + ': errors');
    assert.deepEqual(await P(pg, () => window.__csp), [], lang + ': security policy');
    assert.deepEqual(pg.outside, [], lang + ': asked outside the site');
    await pg.context().close();
  }
  assert.deepEqual(again, { pt: 'De novo', en: 'Again', es: 'Otra vez' });
  assert.equal(new Set(Object.values(hint)).size, 3, 'the hint is the same in two languages: ' + JSON.stringify(hint));
});
