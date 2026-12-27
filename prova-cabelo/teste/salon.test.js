// Third hair proof, the page in Chromium (spec docs/specs/estudio-prova-salao.md, CA-1 to CA-23).
// Run: node --test prova-cabelo/teste/salon.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400). The girl: long straight hair from y 111 (top) to 748 (behind her
// shoulders), her head from y 123; the left lock is at x 290 to 400 beside the face. The boy: coily hair from y 101 to 386,
// x 319 to 719, his head from y 134; on his forehead the hair comes down to y 252. The middle of both heads is at 520, 330.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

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
  base = 'http://localhost:' + server.address().port + '/prova-cabelo/salon.html';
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
  await pg.waitForFunction(() => window.__salon && window.__salon.ready, null, { timeout: 15000 });
  if (opts.boy) { await pg.click('#swap'); assert.equal(await pg.evaluate(() => window.__salon.who()), 'boy'); }
  pg.errors = errors; pg.outside = outside;
  return pg;
}
const P = (pg, f, a) => pg.evaluate(f, a);
const at = (pg, x, y) => P(pg, ([ux, uy]) => window.__salon.at(ux, uy), [x, y]);
const count = (pg, box) => P(pg, b => window.__salon.count.apply(null, b || []), box);
const alpha = (pg, x, y) => P(pg, ([ux, uy]) => window.__salon.alpha(ux, uy), [x, y]);
const settled = pg => pg.waitForFunction(() => !window.__salon.busy(), null, { timeout: 5000 });
const face = pg => P(pg, () => window.__salon.face());
const ink = pg => P(pg, () => { let t = 0; for (const c of document.querySelectorAll('#client canvas.hair')) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) t += d[i]; } return t; });
// the two hair pictures as they are on the screen, kept in the page under a name; and how far they are from a kept one
const keep = (pg, name) => P(pg, n => { window.__kept = window.__kept || {}; window.__kept[n] = [].map.call(document.querySelectorAll('#client canvas.hair'), c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data); }, name);
const differ = (pg, name) => P(pg, n => { let worst = 0, many = 0; [].forEach.call(document.querySelectorAll('#client canvas.hair'), (c, k) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = window.__kept[n][k]; for (let i = 0; i < d.length; i++) { const e = Math.abs(d[i] - o[i]); if (e > worst) worst = e; if (e > 12) many++; } }); return { worst, many }; }, name);
// the mouse goes through the points, in a straight line from each one to the next
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up();
}
const around = (r, from, to, n = 8) => { const out = []; for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * Math.PI / 180; out.push([520 + r * Math.sin(a), 330 - r * Math.cos(a)]); } return out; };   // points around the head, `r` from its middle; 0 degrees is the top
const LEFT_BELOW = [240, 500, 500, 700], LEFT_ABOVE = [240, 100, 500, 420], RIGHT = [540, 100, 800, 720];
const LOCK = [[240, 460], [470, 460]], TOP = [[360, 175], [680, 175]];
const NEAR_HEAD = [440, 170, 600, 240], RIM = [470, 95, 570, 112];

test('CA-1: head and shoulders whole, nothing scrolls, nothing stretched, the layers sit on each other, the five buttons fit', { timeout: 90000 }, async () => {
  for (const vp of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1024, height: 600 }]) for (const boy of [false, true]) {
    const pg = await open({ viewport: vp, boy }), tag = vp.width + 'x' + vp.height + (boy ? ' boy' : ' girl');
    const r = await P(pg, () => {
      const box = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
      return { scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight, innerWidth, innerHeight],
        layers: ['#client canvas.back', '#client img.body:not([hidden])', '#client img.blink:not([hidden])', '#client img.oh:not([hidden])', '#client canvas.front', '#client canvas.fx.over', '#client canvas.fx.behind'].map(box),
        natural: [document.querySelector('#client img.body:not([hidden])').naturalWidth, document.querySelector('#client img.body:not([hidden])').naturalHeight],
        top: window.__salon.at(520, 100), shoulderL: window.__salon.at(240, 760), shoulderR: window.__salon.at(800, 760),
        buttons: ['#scissors', '#tonic', '#undo', '#again', '#swap'].map(box) };
    });
    assert.ok(r.scroll[0] <= r.scroll[2] && r.scroll[1] <= r.scroll[3], tag + ': the page scrolls ' + r.scroll);
    assert.deepEqual(r.natural, [1040, 1400], tag + ': the client picture');
    for (const l of r.layers) {
      assert.ok(Math.abs(l[2] / l[3] / (1040 / 1400) - 1) < 0.01, tag + ': a layer is stretched ' + l);
      for (let k = 0; k < 4; k++) assert.ok(Math.abs(l[k] - r.layers[0][k]) <= 1, tag + ': the layers are not on each other ' + JSON.stringify(r.layers));
    }
    for (const p of [r.top, r.shoulderL, r.shoulderR]) assert.ok(p.x >= 0 && p.x <= vp.width && p.y >= 0 && p.y <= vp.height, tag + ': head or shoulders out of the screen ' + JSON.stringify(p));
    r.buttons.forEach((b, i) => {
      assert.ok(b[2] >= 44 && b[3] >= 44, tag + ': a button is smaller than 44 points ' + b);
      assert.ok(b[0] >= 0 && b[1] >= 0 && b[0] + b[2] <= vp.width + 0.5 && b[1] + b[3] <= vp.height + 0.5, tag + ': a button is out of the screen ' + b);
      for (let j = 0; j < i; j++) { const o = r.buttons[j]; assert.ok(b[0] >= o[0] + o[2] - 0.5 || o[0] >= b[0] + b[2] - 0.5 || b[1] >= o[1] + o[3] - 0.5 || o[1] >= b[1] + b[3] - 0.5, tag + ': two buttons cover each other'); }
      assert.ok(b[1] >= r.shoulderL.y - 2, tag + ': a button covers the head');
    });
    await pg.context().close();
  }
});

test('CA-2: the girl starts with long hair on both sides; the boy with full coily hair around his head; the hair is the painting', { timeout: 30000 }, async () => {
  const pg = await open();
  assert.equal(await P(pg, () => window.__salon.who()), 'girl');
  assert.ok(await count(pg, [240, 580, 430, 640]) > 20 && await count(pg, [610, 580, 800, 640]) > 20, 'no long hair below the chin');
  assert.ok(await count(pg, [380, 110, 660, 220]) > 800, 'no hair on top of her head');
  assert.ok(await alpha(pg, 430, 230) > 200 && await alpha(pg, 330, 600) > 200, 'the long hair is not painted');
  await pg.click('#swap');
  assert.equal(await P(pg, () => window.__salon.who()), 'boy');
  assert.ok(await count(pg, RIM) > 40 && await count(pg, NEAR_HEAD) > 500, 'no coily hair on top');
  assert.ok(await count(pg, [300, 200, 340, 340]) > 100 && await count(pg, [700, 200, 740, 340]) > 100, 'no coily hair at the sides');
  assert.equal(await count(pg, [240, 420, 800, 760]), 0, 'the boy has long hair');
  assert.ok(await alpha(pg, 520, 160) > 200, 'the coily hair is not painted');
  await pg.context().close();
});

test('CA-3: a swipe across the left lock cuts it there; what was below falls and is gone in 2 s; the rest stays; she is not startled', { timeout: 30000 }, async () => {
  const pg = await open();
  const before = { below: await count(pg, LEFT_BELOW), above: await count(pg, LEFT_ABOVE), right: await count(pg, RIGHT) };
  assert.ok(before.below > 60 && before.above > 150 && before.right > 250, JSON.stringify(before));
  await swipe(pg, LOCK);
  const lifted = Date.now();
  assert.ok(await P(pg, () => window.__salon.stats().dropped) > 0, 'nothing fell');
  assert.equal(await face(pg), 'calm', 'a cut of the ends startled her');
  await settled(pg);
  assert.ok(Date.now() - lifted <= 2000, 'the fall takes more than 2 s');
  for (let x = 300; x <= 380; x += 20) assert.equal(await alpha(pg, x, 494), 0, 'hair left just below the cut line at x ' + x);
  assert.equal(await count(pg, LEFT_BELOW), 0, 'hair still marked below the cut');
  assert.equal(await count(pg, LEFT_ABOVE), before.above, 'the hair above the cut changed');
  assert.equal(await count(pg, RIGHT), before.right, 'the other side changed');
  assert.ok(await alpha(pg, 330, 400) > 200, 'the lock above the cut is not painted');
  await pg.context().close();
});

test('CA-4: a swipe over the shirt or over the face changes nothing and drops nothing, girl and boy', { timeout: 30000 }, async () => {
  for (const boy of [false, true]) {
    const pg = await open({ boy });
    const cells = await count(pg), paint = await ink(pg), state = await P(pg, () => JSON.stringify(window.__salon.state()));
    await swipe(pg, [[300, 1000], [700, 1000]]);
    await swipe(pg, [[455, 410], [585, 410]]);
    await settled(pg);
    assert.equal(await count(pg), cells);
    assert.equal(await ink(pg), paint, 'the picture of the hair changed');
    assert.equal(await P(pg, () => window.__salon.stats().dropped), 0);
    assert.equal(await P(pg, () => JSON.stringify(window.__salon.state())), state, 'what is kept of the hair changed');
    assert.equal(await P(pg, () => document.querySelector('#undo').disabled), true, 'a swipe that cut nothing can be undone');
    await pg.context().close();
  }
});

test('CA-5: a swipe across the top of her head cuts there: the short hair shows below, she is startled, and calm again within 3 s', { timeout: 30000 }, async () => {
  const pg = await open();
  const before = await count(pg, [380, 200, 660, 300]);
  assert.ok(before > 400, 'hair below the place of the cut: ' + before);
  assert.equal(await face(pg), 'calm');
  assert.equal(await P(pg, () => getComputedStyle(document.querySelector('#client img.oh:not([hidden])')).opacity), '0', 'the startled face shows before any cut');
  await swipe(pg, TOP);
  const lifted = Date.now();
  assert.equal(await face(pg), 'oh', 'she is not startled');
  await pg.waitForFunction(() => getComputedStyle(document.querySelector('#client img.oh:not([hidden])')).opacity === '1', null, { timeout: 1500 });
  await settled(pg);
  assert.ok(await count(pg, [380, 200, 660, 300]) < before * 0.2, 'the hair of the top is still there: ' + before + ' -> ' + await count(pg, [380, 200, 660, 300]));
  for (const p of [[430, 230], [610, 230], [400, 280]]) assert.ok(await alpha(pg, p[0], p[1]) < 40, 'long hair still painted over the short hair at ' + p);
  assert.ok(await P(pg, () => { const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; const x = c.getContext('2d'); x.drawImage(document.querySelector('#client img.body:not([hidden])'), 0, 0, 1040, 1400); return x.getImageData(430, 230, 1, 1).data[3]; }) > 200, 'no short hair below');
  await pg.waitForFunction(() => window.__salon.face() === 'calm', null, { timeout: 3000 });
  assert.ok(Date.now() - lifted >= 800, 'the startled face left too soon to be seen');
  await pg.waitForFunction(() => getComputedStyle(document.querySelector('#client img.oh:not([hidden])')).opacity === '0', null, { timeout: 1500 });
  await pg.context().close();
});

test('CA-6: with the whole top of her head cut no long hair is left, hanging or lying on her shoulders', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), paint = await ink(pg);
  for (const y of [130, 170, 210, 250, 290]) await swipe(pg, [[320, y], [720, y]]);   // from ear to ear: the hair of the temples holds the sides
  await settled(pg);
  assert.ok(await count(pg) <= cells * 0.01, 'long hair left: ' + await count(pg) + ' of ' + cells);
  assert.ok(await ink(pg) <= paint * 0.01, 'faint hair left on the screen: ' + await ink(pg) + ' of ' + paint);
  assert.equal(await count(pg, [240, 420, 800, 760]), 0, 'hair hanging below the ears');
  await pg.context().close();
});

test('CA-7: a swipe around the outside of the coily hair makes it smaller; the hair next to the head stays; he is not startled', { timeout: 30000 }, async () => {
  const pg = await open({ boy: true });
  const before = { rim: await count(pg, RIM), near: await count(pg, NEAR_HEAD), all: await count(pg) };
  await swipe(pg, around(215, -60, 60));
  assert.equal(await face(pg), 'calm', 'a trim of the outside startled him');
  await settled(pg);
  assert.equal(await count(pg, RIM), 0, 'the outside of the top was not cut');
  assert.equal(await count(pg, NEAR_HEAD), before.near, 'the hair next to the head changed');
  const all = await count(pg);
  assert.ok(all < before.all * 0.97 && all > before.all * 0.6, 'the coily hair should be smaller, not gone: ' + before.all + ' -> ' + all);
  assert.ok(await alpha(pg, 520, 180) > 200, 'the coily hair next to the head is not painted');
  await pg.context().close();
});

test('CA-8: coily hair grows outwards: a swipe across the top, far from the head, leaves the hair right below it', { timeout: 30000 }, async () => {
  const pg = await open({ boy: true });
  const near = await count(pg, NEAR_HEAD), low = await count(pg, [440, 150, 600, 250]);
  await swipe(pg, [[440, 122], [600, 122]]);
  await settled(pg);
  assert.equal(await count(pg, RIM), 0, 'the top was not cut');
  assert.equal(await count(pg, NEAR_HEAD), near, 'the hair below the swipe fell, as if the strands hung down');
  assert.ok(await count(pg, [440, 150, 600, 250]) >= low * 0.97, 'the hair below the swipe fell');
  for (const x of [470, 520, 570]) assert.ok(await alpha(pg, x, 200) > 200, 'no hair painted below the swipe at x ' + x);
  await pg.context().close();
});

test('CA-9: a swipe down the right side of the coily hair makes only that side smaller', { timeout: 30000 }, async () => {
  const pg = await open({ boy: true });
  const left = await count(pg, [300, 200, 340, 340]), top = await count(pg, [440, 95, 600, 200]), right = await count(pg, [700, 200, 740, 340]);
  assert.ok(right > 100);
  await swipe(pg, [[690, 160], [690, 330]]);
  await settled(pg);
  assert.equal(await count(pg, [700, 200, 740, 340]), 0, 'the right side was not cut');
  assert.equal(await count(pg, [300, 200, 340, 340]), left, 'the left side changed');
  assert.equal(await count(pg, [440, 95, 600, 200]), top, 'the top changed');
  await pg.context().close();
});

test('CA-10: a swipe close to his head, on top, shows the short hair and startles him', { timeout: 30000 }, async () => {
  const pg = await open({ boy: true });
  await swipe(pg, [[440, 200], [600, 200]]);
  assert.equal(await face(pg), 'oh', 'he is not startled');
  await settled(pg);
  for (const x of [480, 520, 560]) assert.ok(await alpha(pg, x, 160) < 40, 'coily hair still painted over the short hair at x ' + x);
  assert.ok(await count(pg, [300, 200, 340, 340]) > 100, 'the sides fell too');
  await pg.waitForFunction(() => window.__salon.face() === 'calm', null, { timeout: 3000 });
  await pg.context().close();
});

test('CA-11: undo three times after three cuts brings the hair back as it was, and the button goes out', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), paint = await ink(pg);
  assert.equal(await P(pg, () => document.querySelector('#undo').disabled), true, 'undo is lit with nothing to undo');
  await keep(pg, 'start');
  await swipe(pg, LOCK); await swipe(pg, [[580, 520], [800, 520]]); await swipe(pg, TOP); await settled(pg);
  assert.ok(await count(pg) < cells * 0.5);
  assert.equal(await P(pg, () => window.__salon.undoable()), 3);
  for (let i = 0; i < 3; i++) { assert.equal(await P(pg, () => document.querySelector('#undo').disabled), false); const n = await count(pg); await pg.click('#undo'); assert.ok(await count(pg) > n, 'undo ' + (i + 1) + ' brought nothing back'); }
  assert.equal(await count(pg), cells);
  assert.equal(await ink(pg), paint, 'the picture is not the one of the start');
  assert.deepEqual(await differ(pg, 'start'), { worst: 0, many: 0 });
  assert.equal(await P(pg, () => document.querySelector('#undo').disabled), true, 'undo is still lit');
  await pg.context().close();
});

test('CA-12: only the last ten gestures can be undone', { timeout: 60000 }, async () => {
  const pg = await open();
  const cells = await count(pg); let first = 0;   // the cuts go from the shoulder up: below it her body covers the hair
  for (let i = 0; i < 11; i++) { const n = await count(pg); await swipe(pg, [[250, 630 - i * 13], [350, 630 - i * 13]], 6); assert.ok(await count(pg) < n, 'cut ' + (i + 1) + ' cut nothing'); if (!i) first = await count(pg); }
  await settled(pg);
  assert.equal(await P(pg, () => window.__salon.undoable()), 10);
  let clicks = 0;
  while (!(await P(pg, () => document.querySelector('#undo').disabled)) && clicks < 20) { await pg.click('#undo'); clicks++; }
  assert.equal(clicks, 10);
  assert.equal(await count(pg), first, 'the first cut should stay: ' + cells + ' at the start');
  await pg.context().close();
});

test('CA-13: the tonic makes the hair grow back where it is rubbed, little by little; it never cuts and does nothing where there was no hair', { timeout: 60000 }, async () => {
  const pg = await open();
  const below = await count(pg, LEFT_BELOW), cells = await count(pg), paint = await ink(pg);
  await swipe(pg, LOCK); await settled(pg);
  assert.equal(await count(pg, LEFT_BELOW), 0);
  await pg.click('#tonic');
  const state = await P(pg, () => JSON.stringify(window.__salon.state()));
  await swipe(pg, [[300, 1000], [700, 1000]]);
  assert.equal(await P(pg, () => JSON.stringify(window.__salon.state())), state, 'the tonic did something on the shirt');
  let last = await count(pg); const grown = [];
  await swipe(pg, [[330, 450], [330, 480]], 4);
  grown.push(await count(pg));
  assert.ok(grown[0] > last, 'the tonic made nothing grow');
  assert.ok(await count(pg, LEFT_BELOW) < below * 0.6, 'the hair came back at once, not little by little: ' + await count(pg, LEFT_BELOW) + ' of ' + below);
  assert.ok(await alpha(pg, 330, 620) < 40, 'the strand under the finger came back whole at the first rub');
  for (let k = 0; k < 3; k++) for (const x of [280, 330, 380, 430, 470]) { last = await count(pg); await swipe(pg, [[x, 440], [x, 720]], 20); assert.ok(await count(pg) >= last, 'the tonic took hair away'); }
  assert.ok(await count(pg, LEFT_BELOW) >= below * 0.95, 'the lock did not grow back: ' + await count(pg, LEFT_BELOW) + ' of ' + below);
  assert.ok(await count(pg) <= cells, 'more hair than at the start');
  assert.ok(await ink(pg) >= paint * 0.97 && await ink(pg) <= paint, 'the picture of the hair is not back: ' + await ink(pg) + ' of ' + paint);
  assert.equal(await P(pg, () => window.__salon.stats().dropped > 0 && window.__salon.busy()), false, 'something fell with the tonic');
  assert.equal(await face(pg), 'calm');
  await pg.context().close();
});

test('CA-14: each client keeps the own hair when the other one comes', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, LOCK); await settled(pg);
  const girl = await count(pg), paint = await ink(pg);
  await pg.click('#swap');
  assert.equal(await P(pg, () => window.__salon.who()), 'boy');
  assert.equal(await P(pg, () => document.querySelector('#client img.body:not([hidden])').getAttribute('data-who')), 'boy');
  assert.equal(await P(pg, () => document.querySelectorAll('#client img:not([hidden])').length), 3, 'pictures of both clients are on the stage');
  assert.equal(await P(pg, () => document.querySelector('#undo').disabled), true, 'the cut of the girl can be undone on the boy');
  const boy = await count(pg);
  assert.ok(await count(pg, NEAR_HEAD) > 500 && await count(pg, LEFT_BELOW) === 0, 'the boy does not have his own hair');
  await swipe(pg, [[440, 122], [600, 122]]); await settled(pg);
  assert.ok(await count(pg) < boy);
  await pg.click('#swap');
  assert.equal(await P(pg, () => window.__salon.who()), 'girl');
  assert.equal(await count(pg), girl, 'her cut is not the one she had');
  assert.equal(await ink(pg), paint);
  assert.equal(await P(pg, () => window.__salon.undoable()), 1);
  await pg.click('#swap');
  assert.ok(await count(pg) < boy, 'his cut is gone');
  await pg.context().close();
});

test('CA-15: the hair is drawn again from what is kept of it, and what is kept is small', { timeout: 30000 }, async () => {
  for (const boy of [false, true]) {
    const pg = await open({ boy });
    if (boy) { await swipe(pg, around(205, -70, 20)); await swipe(pg, [[690, 160], [690, 330]]); }
    else { await swipe(pg, LOCK); await swipe(pg, [[560, 150], [700, 260]]); await swipe(pg, [[620, 600], [800, 560]]); }
    await settled(pg);
    const cells = await count(pg), state = await P(pg, () => JSON.stringify(window.__salon.state()));
    assert.ok(state.length < 4000, 'what is kept of the hair has ' + state.length + ' letters');
    await keep(pg, 'cut');
    await pg.click('#again');
    assert.ok(await count(pg) > cells);
    await P(pg, s => window.__salon.restore(JSON.parse(s)), state);
    assert.equal(await count(pg), cells);
    const d = await differ(pg, 'cut');
    assert.ok(d.worst <= 12 && d.many === 0, (boy ? 'boy' : 'girl') + ': the hair drawn again is not the same: ' + JSON.stringify(d));
    assert.equal(await P(pg, () => JSON.stringify(window.__salon.state())), state);
    await pg.context().close();
  }
});

test('CA-16: Again brings the whole hair back, and undo brings the cut back', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), paint = await ink(pg);
  await swipe(pg, LOCK); await swipe(pg, TOP); await settled(pg);
  const cut = await count(pg);
  await pg.click('#again');
  assert.equal(await count(pg), cells);
  assert.equal(await ink(pg), paint, 'the picture is not the one of the start');
  await pg.click('#undo');
  assert.equal(await count(pg), cut, 'undo did not bring the cut back');
  await pg.context().close();
});

test('CA-17: the end that stays is a hair end: it fades little by little and the ends are not all at the same height', { timeout: 30000 }, async () => {
  let pg = await open();
  await swipe(pg, LOCK); await settled(pg);
  let ends = await P(pg, () => { const out = []; for (let x = 305; x <= 385; x += 5) { let full = 0, none = 0; for (let y = 400; y < 500; y++) { const a = window.__salon.alpha(x, y); if (a > 200) full = y; if (a < 30 && !none && y > 430) none = y; } out.push([full, none]); } return out; });
  for (const e of ends) assert.ok(e[1] > e[0] && e[1] - e[0] >= 5, 'a hair end is a hard line: ' + JSON.stringify(ends));
  let tops = ends.map(e => e[1]);
  assert.ok(Math.max(...tops) - Math.min(...tops) >= 4, 'all the ends are at the same height: ' + tops);
  assert.ok(Math.max(...tops) - Math.min(...tops) <= 40, 'the ends are too far from each other: ' + tops);
  for (let i = 1; i < tops.length; i++) assert.ok(Math.abs(tops[i] - tops[i - 1]) <= 14, 'a step between two strands: ' + tops);
  await pg.context().close();
  pg = await open({ boy: true });
  await swipe(pg, [[440, 122], [600, 122]]); await settled(pg);
  ends = await P(pg, () => { const out = []; for (let x = 480; x <= 560; x += 10) { let full = 0, none = 0; for (let y = 180; y > 90; y--) { const a = window.__salon.alpha(x, y); if (a > 200) full = y; if (a < 30 && !none) none = y; } out.push([none, full]); } return out; });
  for (const e of ends) assert.ok(e[1] > e[0] && e[1] - e[0] >= 5, 'the cut of the coily hair is a hard line: ' + JSON.stringify(ends));
  tops = ends.map(e => e[1]);
  assert.ok(Math.max(...tops) - Math.min(...tops) >= 3, 'the cut of the coily hair is a ruler line: ' + tops);
  await pg.context().close();
});

test('CA-18: the finger cuts like the mouse, and the hint leaves at the first touch', { timeout: 30000 }, async () => {
  const pg = await open({ touch: true });
  assert.equal(await P(pg, () => document.querySelector('#hint').hidden), false, 'no hint at the start');
  assert.ok((await pg.locator('#hint').textContent()).trim().length > 10);
  const below = await count(pg, LEFT_BELOW), a = await at(pg, 240, 460), b = await at(pg, 470, 460), cdp = await pg.context().newCDPSession(pg);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y }] });
  for (let i = 1; i <= 12; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + (b.x - a.x) * i / 12, y: a.y + (b.y - a.y) * i / 12 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await settled(pg);
  assert.ok(below > 60 && await count(pg, LEFT_BELOW) === 0, 'the finger did not cut the lock');
  assert.equal(await P(pg, () => document.querySelector('#hint').hidden), true, 'the hint stayed');
  assert.deepEqual(await P(pg, () => [scrollX, scrollY, Math.round((window.visualViewport ? window.visualViewport.scale : 1) * 100)]), [0, 0, 100], 'the page moved or zoomed');
  await pg.context().close();
});

test('CA-19: standing still nothing is painted, before and after a cut', { timeout: 30000 }, async () => {
  const pg = await open();
  const paints = () => P(pg, () => window.__salon.stats().paints);
  let n = await paints(); await pg.waitForTimeout(700);
  assert.equal(await paints(), n, 'painting while nothing happens');
  await swipe(pg, TOP); await settled(pg);
  assert.ok(await paints() > n, 'a cut painted nothing');
  await pg.waitForFunction(() => window.__salon.face() === 'calm', null, { timeout: 3000 });
  await pg.waitForTimeout(200); n = await paints(); await pg.waitForTimeout(700);
  assert.equal(await paints(), n, 'painting after the hair fell');
  await pg.context().close();
});

test('CA-20: on a device that cannot open WebP both clients and their hair are there', { timeout: 30000 }, async () => {
  const pg = await open({ before: p => p.route('**/*.webp', r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })) });
  for (const who of ['girl', 'boy']) {
    assert.equal(await P(pg, () => window.__salon.who()), who);
    for (const k of ['body', 'blink', 'oh']) assert.ok(await P(pg, s => document.querySelector(s).naturalWidth, '#client img.' + k + ':not([hidden])') > 0, who + ': no picture ' + k);
    assert.ok(await count(pg) > 1500, who + ': no hair');
    await pg.click('#swap');
  }
  await pg.context().close();
});

test('CA-21: the work of a swipe from side to side is at most 8 ms a move on average, and no move takes more than 25 ms', { timeout: 60000 }, async () => {
  for (const boy of [false, true]) for (const tool of ['scissors', 'tonic']) {
    const pg = await open({ boy });
    if (tool === 'tonic') { await swipe(pg, [[170, boy ? 200 : 300], [870, boy ? 200 : 300]], 40); await settled(pg); await pg.click('#tonic'); }
    const s0 = await P(pg, () => window.__salon.stats());
    await swipe(pg, [[170, boy ? 220 : 470], [870, boy ? 220 : 470]], 40);
    await settled(pg);
    const s = await P(pg, () => window.__salon.stats()), moves = s.moves - s0.moves, tag = (boy ? 'boy, ' : 'girl, ') + tool + ': ';
    assert.ok(moves >= 20, tag + 'moves seen: ' + moves);
    assert.ok((s.work - s0.work) / moves <= 8, tag + ((s.work - s0.work) / moves).toFixed(1) + ' ms a move (limit 8)');
    assert.ok(s.worst <= 25, tag + 'the slowest move took ' + s.worst + ' ms (limit 25)');
    await pg.context().close();
  }
});

test('CA-22: three languages; no error, no security policy violation, nothing asked outside the site', { timeout: 60000 }, async () => {
  const names = {}, hint = {};
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await open({ query: '&idioma=' + lang });
    names[lang] = await P(pg, () => ['#scissors', '#tonic', '#undo', '#again', '#swap'].map(s => document.querySelector(s).getAttribute('aria-label')));
    hint[lang] = (await pg.locator('#hint').textContent()).trim();
    await swipe(pg, LOCK); await swipe(pg, TOP); await settled(pg); await pg.click('#undo'); await pg.click('#tonic'); await swipe(pg, LOCK); await pg.click('#again'); await pg.click('#swap');
    await swipe(pg, [[440, 200], [600, 200]]); await settled(pg);
    assert.deepEqual(pg.errors, [], lang + ': errors');
    assert.deepEqual(await P(pg, () => window.__csp), [], lang + ': security policy');
    assert.deepEqual(pg.outside, [], lang + ': asked outside the site');
    await pg.context().close();
  }
  assert.deepEqual(names.pt, ['Tesoura', 'Tônico para crescer', 'Desfazer', 'De novo', 'Outro cliente']);
  assert.deepEqual(names.en, ['Scissors', 'Grow-back tonic', 'Undo', 'Again', 'Another client']);
  assert.deepEqual(names.es, ['Tijeras', 'Tónico para crecer', 'Deshacer', 'Otra vez', 'Otro cliente']);
  assert.equal(new Set(Object.values(hint)).size, 3, 'the hint is the same in two languages: ' + JSON.stringify(hint));
});

test('CA-23: scissors and tonic: the one touched is marked, the other is not; with the tonic a swipe does not cut', { timeout: 30000 }, async () => {
  const pg = await open();
  const pressed = () => P(pg, () => ['#scissors', '#tonic'].map(s => document.querySelector(s).getAttribute('aria-pressed')));
  assert.deepEqual(await pressed(), ['true', 'false'], 'the scissors are not in the hand at the start');
  assert.equal(await P(pg, () => window.__salon.tool()), 'scissors');
  await pg.click('#tonic');
  assert.deepEqual(await pressed(), ['false', 'true']);
  assert.equal(await P(pg, () => window.__salon.tool()), 'tonic');
  const cells = await count(pg);
  await swipe(pg, LOCK); await settled(pg);
  assert.equal(await count(pg), cells, 'the tonic cut');
  await pg.click('#scissors');
  assert.deepEqual(await pressed(), ['true', 'false']);
  await swipe(pg, LOCK); await settled(pg);
  assert.ok(await count(pg) < cells, 'the scissors did not cut');
  await pg.context().close();
});

test('CA-25: before any cut the short hair of the girl does not show beside or through her long hair: her forehead is the one of the approved proof', { timeout: 30000 }, async () => {
  const pg = await open();
  const far = await P(pg, async () => {
    const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const sheet = () => { const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; return c.getContext('2d'); };
    const now = sheet(), ref = sheet(), box = [380, 200, 280, 98];
    now.drawImage(document.querySelector('#client img.body:not([hidden])'), 0, 0, 1040, 1400);
    now.drawImage(document.querySelector('#client canvas.hair.front'), 0, 0);
    ref.drawImage(await pic('client-girl.webp'), 0, 0, 1040, 1400);          // the second proof: her head with the hair tied, under the same long hair
    ref.drawImage(await pic('long-front.webp'), 0, 0, 1040, 1400);
    const a = now.getImageData(...box).data, b = ref.getImageData(...box).data;
    let n = 0;
    for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 45) n++;
    return n;
  });
  assert.ok(far < 150, 'the forehead is not the one of the approved proof: ' + far + ' points are far from it');
  await pg.context().close();
});

// the six tests below came from the independent review of the slice: each defect it reproduced, as a test
const SIDE = [240, 300, 360, 640];
test('CA-26: the tonic also brings back the hair that fell because nothing held it any more, and not at the first touch', { timeout: 90000 }, async () => {
  const pg = await open();
  const side = await count(pg, SIDE);
  for (const y of [130, 170, 210, 250, 290]) await swipe(pg, [[370, y], [670, y]]);
  await settled(pg);
  assert.ok(side > 500 && await count(pg, SIDE) === 0, 'the side lock should have fallen with the top: ' + await count(pg, SIDE) + ' of ' + side);
  await pg.click('#tonic');
  await swipe(pg, [[300, 400], [300, 400]], 1);
  assert.ok(await count(pg, SIDE) < side * 0.5, 'the side lock came back at the first touch');   // it comes back when the hair that held it has grown enough
  let last = await count(pg);
  for (let k = 0; k < 14 && await count(pg, SIDE) < side * 0.95; k++) { await swipe(pg, [[260, 320], [350, 420], [260, 520], [350, 620]], 10); assert.ok(await count(pg) >= last, 'the tonic took hair away'); last = await count(pg); }
  assert.ok(await count(pg, SIDE) >= side * 0.95, 'rubbing where the side lock was did not bring it back: ' + await count(pg, SIDE) + ' of ' + side);
  await pg.context().close();
});

test('CA-27: touches that cut nothing do not keep the startled face', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, TOP);
  assert.equal(await face(pg), 'oh');
  const shirt = await at(pg, 520, 1000), t0 = Date.now();
  while (Date.now() - t0 < 3000) { await pg.mouse.click(shirt.x, shirt.y); await pg.waitForTimeout(500); }
  assert.equal(await face(pg), 'calm', 'taps on the shirt kept her startled');
  await pg.context().close();
});

test('CA-28: turning the screen in the middle of a gesture ends the gesture: nothing is cut where the finger never was', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg), p = await at(pg, 860, 300);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down();
  await pg.setViewportSize({ width: 844, height: 390 });
  await pg.waitForTimeout(200);
  await pg.mouse.move(p.x + 1, p.y); await pg.mouse.move(p.x + 2, p.y); await pg.mouse.up();
  await settled(pg);
  assert.equal(await count(pg), cells, 'hair was cut by turning the screen');
  assert.equal(await P(pg, () => window.__salon.undoable()), 0);
  await pg.context().close();
});

test('CA-29: a button touched in the middle of a gesture ends the gesture, and undo still brings everything back', { timeout: 60000 }, async () => {
  for (const id of ['#again', '#swap']) {
    const pg = await open();
    const cells = await count(pg), a = await at(pg, 240, 460), m = await at(pg, 350, 460), b = await at(pg, 470, 460);
    await keep(pg, 'whole');
    await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(m.x, m.y, { steps: 8 });
    await P(pg, s => document.querySelector(s).click(), id);
    const other = await count(pg);
    await pg.mouse.move(b.x, b.y, { steps: 8 }); await pg.mouse.up();
    assert.equal(await count(pg), other, id + ': the rest of the gesture went on cutting');
    if (id === '#swap') await pg.click('#swap');
    assert.equal(await P(pg, () => window.__salon.who()), 'girl');
    for (let k = 0; k < 12 && await P(pg, () => window.__salon.undoable()) > 0; k++) await pg.click('#undo');
    await settled(pg);
    assert.equal(await count(pg), cells, id + ': undo did not bring the whole hair back');
    assert.equal((await differ(pg, 'whole')).worst, 0, id + ': the picture is not the one of the start');
    await pg.context().close();
  }
});

test('CA-30: a gesture is one finger: another pointer passing over the hair meanwhile cuts nothing', { timeout: 30000 }, async () => {
  const pg = await open({ touch: true });
  const a = await at(pg, 300, 460), from = await at(pg, 360, 175), to = await at(pg, 680, 175), cdp = await pg.context().newCDPSession(pg);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y }] });
  await settled(pg);
  const cells = await count(pg);
  await pg.mouse.move(from.x, from.y); await pg.mouse.move(to.x, to.y, { steps: 12 });
  assert.equal(await count(pg), cells, 'the mouse passing by cut hair while the finger was down');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await pg.context().close();
});

test('CA-31: undo takes a rub of the tonic back too', { timeout: 30000 }, async () => {
  const pg = await open();
  const cells = await count(pg);
  await swipe(pg, LOCK); await settled(pg);
  const cut = await count(pg); await keep(pg, 'cut');
  await pg.click('#tonic');
  await swipe(pg, [[330, 440], [330, 640]], 12);
  assert.ok(await count(pg) > cut, 'the tonic made nothing grow');
  await pg.click('#undo');
  assert.equal(await count(pg), cut);
  assert.equal((await differ(pg, 'cut')).worst, 0, 'the picture is not the one before the tonic');
  await pg.click('#undo');
  assert.equal(await count(pg), cells);
  await pg.context().close();
});

// found by looking at the fall up close, after the review: what falls must be hair that was seen
test('CA-32: the hair that falls in front of her is hair: no paint of the colour of her skin (an ear, a cheek) falls with it', { timeout: 30000 }, async () => {
  const pg = await open();
  const a = await at(pg, 380, 160), b = await at(pg, 660, 160);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y); await pg.mouse.up();   // one stroke: the whole hair falls
  const r = await P(pg, () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const W = 1040, H = 1400, fall = document.querySelector('#client canvas.fx.over').getContext('2d').getImageData(0, 0, W, H).data;
    let any = 0, skin = 0;
    for (let i = 0; i < W * H * 4; i += 4) {
      if (fall[i + 3] < 100) continue;
      any++;
      if (fall[i] > 205 && fall[i + 1] > 150 && fall[i] - fall[i + 2] > 45) skin++;   // light and peach: her skin, not her hair
    }
    done({ any, skin, busy: window.__salon.busy() });
  }))));
  assert.ok(r.busy && r.any > 20000, 'the test did not see the hair falling: ' + JSON.stringify(r));
  assert.ok(r.skin < 300, 'paint of the colour of her skin is falling with the hair: ' + r.skin + ' points of ' + r.any);
  await pg.context().close();
});

test('CA-33: what falls from her forehead is her long hair, not the hairline that lies under it', { timeout: 30000 }, async () => {
  const pg = await open();
  const a = await at(pg, 400, 160), b = await at(pg, 640, 160);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y); await pg.mouse.up();   // one stroke, one piece
  const r = await P(pg, () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const W = 1040, H = 1400, read = (src, then) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); then(x.getImageData(0, 0, W, H).data); }; img.src = src; };
    const fall = document.querySelector('#client canvas.fx.over').getContext('2d').getImageData(0, 0, W, H).data, busy = window.__salon.busy();
    read('girl-hairline.webp', line => read('long-front.webp', long => {
      let alone = 0, falling = 0;                          // where the hairline has paint and her long hair has almost none around
      for (let y = 190; y < 340; y++) for (let x = 380; x < 660; x++) {
        if (line[(y * W + x) * 4 + 3] < 100) continue;
        let most = 0;
        for (let dy = -6; dy <= 6; dy += 2) for (let dx = -6; dx <= 6; dx += 2) { const v = long[((y + dy) * W + x + dx) * 4 + 3]; if (v > most) most = v; }
        if (most >= 80) continue;
        alone++; if (fall[(y * W + x) * 4 + 3] > 100) falling++;
      }
      done({ alone, falling, busy });
    }));
  }))));
  assert.ok(r.busy && r.alone > 200, 'the test looked after the fall was over, or did not find the hairline: ' + JSON.stringify(r));
  assert.ok(r.falling < 40, 'the hairline is falling over her face: ' + r.falling + ' of its ' + r.alone + ' points that her long hair does not cover');
  await pg.context().close();
});

test('CA-34: the hairline painting has no eyebrows: over her eyebrows it has no paint', { timeout: 30000 }, async () => {
  const pg = await open();
  const r = await P(pg, () => new Promise(done => {
    const W = 1040, H = 1400, read = (src, then) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); then(x.getImageData(0, 0, W, H).data); }; img.src = src; };
    read('girl-hairline.webp', line => read('client-girl-short.webp', body => {
      const light = (x, y) => { const i = (y * W + x) * 4; return (body[i] + body[i + 1] + body[i + 2]) / 3; };
      let skin = 0, n = 0, brows = 0, over = 0, all = 0;
      for (let y = 250; y < 285; y++) for (let x = 470; x < 570; x++) { skin += light(x, y); n++; }   // the middle of her forehead
      skin /= n;
      for (let i = 3; i < W * H * 4; i += 4) if (line[i] > 60) all++;
      for (let y = 288; y < 345; y++) for (let x = 395; x < 645; x++) if (skin - light(x, y) > 45) { brows++; if (line[(y * W + x) * 4 + 3] > 60) over++; }   // dark, between her temples: her eyebrows
      done({ all, brows, over });
    }));
  }));
  assert.ok(r.all > 3000 && r.brows > 1500, 'the test did not find the hairline or the eyebrows: ' + JSON.stringify(r));
  assert.ok(r.over < 40, 'the hairline painting has paint over her eyebrows: ' + r.over + ' points of ' + r.brows);
  await pg.context().close();
});
