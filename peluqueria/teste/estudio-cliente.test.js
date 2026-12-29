// Haircut module of the Peluqueria, fourteenth slice: choosing how the client is (skin and hair), or drawing one (spec
// docs/specs/estudio-fatia-14.md, CA-70 to CA-80). Run: node --test peluqueria/teste/estudio-cliente.test.js (from the root
// of the kids repository). Places are in points of the painting (1040 x 1400), those of the basin in points of its sheet
// (768 x 1024). The colours are read from the layers of the client, one over the other, as the page shows them.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
let server, browser, game;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  game = 'http://localhost:' + server.address().port + '/peluqueria/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

const P = (pg, f, a) => pg.evaluate(f, a);
const S = (pg, name, ...args) => P(pg, ([n, a]) => window.__studio[n].apply(null, a), [name, args]);
const at = (pg, x, y) => S(pg, 'at', x, y);
const plait = (pg, ...where) => S(pg, 'plait', ...where);
// the camera has stopped: the client is where it will stay (it comes close with a tool in the hand)
const camera = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const take = async (pg, id) => { await pg.click('.tool[data-tool="' + id + '"]'); await camera(pg); };
const away = async pg => { await pg.click('#putaway'); await camera(pg); };
const still = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 8000 });
const label = (pg, sel) => P(pg, s => document.querySelector(s).getAttribute('aria-label'), sel);
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.block) await pg.route(opts.block, r => r.abort());   // a painting that never arrives
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.block && opts.block.test(u))) errors.push(m.text() + ' ' + u); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });
  return pg;
}
async function sit(pg, who) {
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
}
// a client in the chair with the hair already combed (messy: true = as it arrives)
async function chair(who, opts = {}) {
  const pg = await open(opts);
  await sit(pg, who);
  if (!opts.messy) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
  return pg;
}


const press = async (pg, q) => { const p = await at(pg, q[0], q[1]); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); };
async function stroke(pg, a, b) {
  const p = await at(pg, a[0], a[1]), q = await at(pg, b[0], b[1]);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(q.x, q.y, { steps: 14 }); await pg.mouse.up(); await still(pg);
}
const ROWS = [130, 215, 300, 385, 470, 555, 640, 725, 810, 880];
async function braidAll(pg) {
  for (const y of ROWS) { await stroke(pg, [300, y], [750, y]); if ((await plait(pg)).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 }); await still(pg);
}
const skinDot = id => '.dot[data-skin="' + id + '"]', hairDot = id => '.dot[data-shade="' + id + '"]';
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lists = pg => P(pg, () => ({ skins: window.StudioData.looks.skins, shades: window.StudioData.looks.shades, natural: window.StudioData.clients.reduce((o, c) => { o[c.id] = c.natural; return o; }, {}) }));
// which skin of the list a piece of the neck has: the closest one, each skin in the shade the paintings have there (was:
// the colour of that place in the paintings, whose skin is [220, 149, 112] on the whole)
const shaded = (c, was) => c.map((v, k) => v * was[k] / [220, 149, 112][k]);
const skinOf = (list, c, was = [198, 123, 84]) => list.slice().sort((a, b) => far(shaded(rgb(a.dot), was), c) - far(shaded(rgb(b.dot), was), c))[0].id;
// which colour of hair: black is dark; of the others, what tells them apart in light and in shade is how much green there is for the red
const shadeOf = (list, c) => Math.max(...c) < 72 ? 'black' : list.filter(o => o.id !== 'black').sort((a, b) => Math.abs(rgb(a.dot)[1] / rgb(a.dot)[0] - c[1] / c[0]) - Math.abs(rgb(b.dot)[1] / rgb(b.dot)[0] - c[1] / c[0]))[0].id;
// what is seen of the client in the chair, basin: false; or at the basin: the layers over one another, in a box: the mean
// colour of the solid points, how many there are, and how many pass each question of ask (names of the list below)
const seen = (pg, box, ask) => P(pg, ([box, ask]) => {
  const wash = document.body.getAttribute('data-screen') === 'wash', W = wash ? 768 : 1040, H = wash ? 1100 : 1400;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  for (const e of document.querySelectorAll(wash ? '#sink img, #sink canvas' : '#client canvas, #figure > *')) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.classList.contains('blink') || !(+s.opacity)) continue;
    x.globalAlpha = +s.opacity; x.filter = s.filter; x.drawImage(e, 0, 0, W, wash && e.tagName === 'IMG' ? 1024 : wash && e.height === 1024 ? 1024 : H);
  }
  const p = x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data, r = { n: 0, c: [0, 0, 0], ask: 0, where: [] };
  const Q = {
    painted: (a, b, d) => a > 165 && a - d > 62 && a - b > 40 && b > d,   // light and orange: the skin of the paintings
    shaded: (a, b, d) => a > 120 && a - d > 45 && a - b > 28 && b > d,   // the same skin, in the shade too
    black: (a, b, d) => a < 60 && b < 60 && d < 60,
    red: (a, b, d) => a > 125 && a - d > 85 && b < 110,
    grey: (a, b, d) => a < 130 && a - d < 30   // black hair, or a rim of it: the other colours of hair are never grey
  };
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 250) continue;
    r.n++; for (let k = 0; k < 3; k++) r.c[k] += p[i + k];
    if (ask && Q[ask](p[i], p[i + 1], p[i + 2])) { r.ask++; if (r.where.length < 6) r.where.push([box[0] + i / 4 % (box[2] - box[0]), box[1] + Math.floor(i / 4 / (box[2] - box[0]))]); }
  }
  r.c = r.c.map(v => Math.round(v / Math.max(1, r.n)));
  return r;
}, [box, ask]);
// the picture of a card, in a box of the painting: its mean colour (the picture that is in sight: the paintings, or the one made in other colours)
const card = (pg, who, box) => P(pg, ([who, box]) => {
  const pic = document.querySelector('.client-card[data-client="' + who + '"] .pic'), c = document.createElement('canvas'), x = c.getContext('2d'), k = 0.5; c.width = 520; c.height = 700;
  for (const e of pic.children) {
    if (getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden') continue;
    if (e.tagName === 'IMG') x.drawImage(e, 0, 0, 520, 700); else x.drawImage(e, 150 * k, 70 * k, 740 * k, 790 * k);
  }
  const p = x.getImageData(box[0] * k, box[1] * k, (box[2] - box[0]) * k, (box[3] - box[1]) * k).data, m = [0, 0, 0]; let n = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 250) { n++; for (let j = 0; j < 3; j++) m[j] += p[i + j]; }
  return m.map(v => Math.round(v / Math.max(1, n)));
}, [who, box]);
const NECK = [500, 560, 540, 600];
const HAIR = { girl: [410, 130, 470, 180], boy: [440, 110, 600, 190] };
const pressed = pg => P(pg, () => [].map.call(document.querySelectorAll('.dot[aria-pressed="true"]'), b => b.getAttribute('data-skin') || b.getAttribute('data-shade')));
async function choose(pg, skin, shade) {
  if (skin && !(await pressed(pg)).includes(skin)) await pg.click(skinDot(skin));
  if (shade && !(await pressed(pg)).includes(shade)) await pg.click(hairDot(shade));
}
async function chairAs(who, skin, shade, opts = {}) {
  const pg = await open(opts); await choose(pg, skin, shade); await sit(pg, who);
  if (!opts.messy) { await S(pg, 'tidy'); await pg.waitForFunction(() => !window.__studio.messy()); await pg.waitForFunction(() => +getComputedStyle(document.querySelector('#client canvas.messy')).opacity === 0); }
  return pg;
}

test('CA-70: six skins and four colours of hair, each with a name in the three languages, and every client says the colour of its painting', async () => {
  const pg = await open(), L = await lists(pg);
  assert.equal(L.skins.length, 6); assert.equal(L.shades.length, 4);
  for (const o of L.skins.concat(L.shades)) {
    assert.match(o.dot, /^#[0-9a-f]{6}$/); assert.equal(o.label.length, 3, o.id);
    assert.equal(new Set(o.label.map(s => s.trim())).size, 3, o.id + ': a name is missing or is the same in two languages');
  }
  for (const who in L.natural) assert.ok(L.shades.some(o => o.id === L.natural[who]), who + ': the colour of the painting is not in the list');
  clean(pg); await pg.context().close();
  for (const [k, l] of ['pt', 'en', 'es'].entries()) {
    const q = await open(lang(l));
    const names = await P(q, () => [].map.call(document.querySelectorAll('.dot'), b => b.getAttribute('aria-label')));
    assert.deepEqual(names, L.skins.concat(L.shades).map(o => o.label[k]), l);
    for (const g of ['#skins', '#shades']) assert.ok((await label(q, g) || '').trim(), l + ': ' + g + ' has no name');
    await q.context().close();
  }
});

test('CA-71: a tap on a skin and on a colour of hair dresses both cards; a second tap on the hair gives each one the hair of its painting', async () => {
  const pg = await open(), L = await lists(pg), who = ['girl', 'boy'];
  assert.deepEqual(await pressed(pg), ['gold'], 'the skin of the paintings is not the one marked at the start');
  const first = {}; for (const w of who) first[w] = [await card(pg, w, NECK), await card(pg, w, HAIR[w])];
  for (const s of L.skins) {
    if (!(await pressed(pg)).includes(s.id)) await pg.click(skinDot(s.id));
    assert.deepEqual(await pressed(pg), [s.id]);
    for (const w of who) { const c = await card(pg, w, NECK); assert.equal(skinOf(L.skins, c, first[w][0]), s.id, w + ' with skin ' + s.id + ' has a neck of ' + c); }
  }
  for (const h of L.shades) {
    await pg.click(hairDot(h.id));
    assert.deepEqual(await pressed(pg), [L.skins[5].id, h.id]);
    for (const w of who) { const c = await card(pg, w, HAIR[w]); assert.equal(shadeOf(L.shades, c), h.id, w + ' with hair ' + h.id + ' has hair of ' + c); }
  }
  await pg.click(hairDot(L.shades[3].id)); await pg.click(skinDot('gold'));
  assert.deepEqual(await pressed(pg), ['gold']);
  for (const w of who) assert.deepEqual([await card(pg, w, NECK), await card(pg, w, HAIR[w])], first[w], w + ' is not as painted again');
  clean(pg); await pg.context().close();
});

test('CA-72: cards, dice and dots are whole, apart, big enough and clear of what is at the top, without scrolling, on seven screens', async () => {
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [320, 480], [844, 390], [568, 320], [1280, 800]]) {
    const pg = await open({ viewport: { width: w, height: h } }), where = w + '×' + h;
    const r = await P(pg, () => {
      const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, id: e.id || e.getAttribute('data-client') || e.getAttribute('data-skin') || e.getAttribute('data-shade') || 'nav' }; };
      const all = s => [].filter.call(document.querySelectorAll(s), e => e.getBoundingClientRect().width > 0).map(box);
      return { list: all('.client-card, #draw, .dot'), top: all('.bolinho-nav button, #sound, #entry'), scroll: document.documentElement.scrollHeight - innerHeight };
    });
    assert.equal(r.list.length, 13, where);
    for (const b of r.list) {
      assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ': ' + b.id + ' is cut by the screen: ' + JSON.stringify(b));
      assert.ok(b.x1 - b.x0 >= 40 && b.y1 - b.y0 >= 40, where + ': ' + b.id + ' is too small to touch');
      for (const o of r.list.concat(r.top)) if (o !== b) assert.ok(b.x1 <= o.x0 + 0.5 || o.x1 <= b.x0 + 0.5 || b.y1 <= o.y0 + 0.5 || o.y1 <= b.y0 + 0.5, where + ': ' + b.id + ' is over ' + o.id);
    }
    assert.ok(r.scroll <= 1, where + ': it scrolls');
    await pg.context().close();
  }
});

test('CA-73: in the chair the face and the hair, messy and tidy, have the colours chosen, for both clients, and there is as much hair as ever', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await open(), L = await lists(pg);
    await sit(pg, who); await S(pg, 'tidy'); const whole = await S(pg, 'count');
    for (let k = 0; k < 6; k++) {
      const s = L.skins[k], h = L.shades[k % 4];
      await S(pg, 'go', 'pick'); await choose(pg, s.id, h.id); await sit(pg, who);
      const as = who + ', ' + s.id + ' and ' + h.id;
      for (const how of ['messy', 'tidy']) {
        if (how === 'tidy') { await S(pg, 'tidy'); await pg.waitForFunction(() => +getComputedStyle(document.querySelector('#client canvas.messy')).opacity === 0); }
        const f = await seen(pg, NECK), c = await seen(pg, HAIR[who]);
        assert.equal(skinOf(L.skins, f.c), s.id, as + ', ' + how + ': a neck of ' + f.c);
        assert.equal(shadeOf(L.shades, c.c), h.id, as + ', ' + how + ': hair of ' + c.c);
      }
      assert.equal(await S(pg, 'count'), whole, as + ': the hair is not as much as ever');
    }
    clean(pg); await pg.context().close();
  }
});

const ALL = [200, 0, 840, 900];                            // the head, the neck and the hair
const none = async (pg, ask, box, most, what) => { const r = await seen(pg, box, ask); assert.ok(r.n > 20000, what + ': nothing in sight'); assert.ok(r.ask <= most, what + ': ' + r.ask + ' points of ' + r.n + ' of the colour it had, as at ' + JSON.stringify(r.where)); };
test('CA-74: nothing of the old skin is left with the darkest one, whatever the client does; nor of the black hair of the boy when it is blonde', async () => {
  const girl = await chairAs('girl', 'deep', 'black', { messy: true });
  await none(girl, 'painted', ALL, 40, 'girl, messy');
  await S(girl, 'tidy'); await girl.waitForFunction(() => +getComputedStyle(document.querySelector('#client canvas.messy')).opacity === 0);
  await none(girl, 'painted', ALL, 40, 'girl, tidy');
  await P(girl, () => document.getElementById('client').classList.add('oh')); await girl.waitForFunction(() => +getComputedStyle(document.querySelector('#figure .oh')).opacity === 1);
  await none(girl, 'painted', ALL, 40, 'girl, startled'); await P(girl, () => document.getElementById('client').classList.remove('oh'));
  await take(girl, 'braid'); await braidAll(girl); await away(girl); await girl.waitForTimeout(1600);
  await none(girl, 'painted', [200, 0, 840, 490], 40, 'girl, braids');   // the golden rings are lower
  clean(girl); await girl.context().close();
  for (const [skin, shade, ask, most] of [['deep', 'black', 'painted', 40], ['fair', 'blonde', 'black', 0]]) {
    const boy = await chairAs('boy', skin, shade), top = ask === 'black' ? [300, 60, 740, 290] : ALL;   // brows, eyes and nose have black of their own
    await none(boy, ask, top, most, 'boy, tidy, ' + shade);
    await boy.click('#done'); await boy.waitForFunction(() => +getComputedStyle(document.querySelector('#figure .smile')).opacity === 1);
    await none(boy, ask, top, most, 'boy, smiling, ' + shade);
    await boy.click('#more'); await take(boy, 'clipper');
    for (let y = 70; y <= 420; y += 30) await stroke(boy, [230, y], [810, y]);
    await boy.waitForTimeout(1900);
    await none(boy, ask, top, most, 'boy, shaved, ' + shade);
    clean(boy); await boy.context().close();
  }
});

test('CA-75: what falls has the colour chosen, and taking the dye off gives that colour back', async () => {
  const pg = await chairAs('girl', 'light', 'blonde'), L = await lists(pg), before = (await seen(pg, HAIR.girl)).c;
  assert.equal(shadeOf(L.shades, before), 'blonde');
  await take(pg, 'dye'); await S(pg, 'dye', 'blue');
  for (let y = 80; y <= 230; y += 40) await stroke(pg, [340, y], [560, y]);
  const blue = (await seen(pg, HAIR.girl)).c; assert.ok(blue[2] > blue[0] + 40, 'the dye did not take on blonde hair: ' + blue);
  await S(pg, 'dye', 'none'); for (let y = 60; y <= 260; y += 40) await stroke(pg, [320, y], [600, y]);
  assert.ok(far((await seen(pg, HAIR.girl)).c, before) <= 3, 'without the dye the hair is not blonde: ' + (await seen(pg, HAIR.girl)).c);
  await away(pg); await take(pg, 'scissors');
  // the first piece that falls, read in the page as soon as it is there
  await P(pg, () => { window.__fell = null; const look = () => { const c = [0, 0, 0]; let n = 0; for (const f of document.querySelectorAll('#client canvas.fx')) { const p = f.getContext('2d').getImageData(0, 0, 1040, 1400).data; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { n++; for (let k = 0; k < 3; k++) c[k] += p[i + k]; } } if (n > 500) window.__fell = c.map(v => Math.round(v / n)); else requestAnimationFrame(look); }; look(); });
  for (let k = 0; k < 3; k++) await stroke(pg, [300, 560], [430, 560]);
  await pg.waitForFunction(() => window.__fell, null, { timeout: 5000 });
  const fell = await P(pg, () => window.__fell); assert.equal(shadeOf(L.shades, fell), 'blonde', 'what fell is ' + fell);
  // the hair above the forehead, black over fair skin: it falls black, and takes no skin with it
  const fair = await chairAs('girl', 'fair', 'black'); await take(fair, 'scissors');
  await P(fair, () => { window.__fell = { n: 0, c: [0, 0, 0], skin: 0 }; const look = () => { for (const f of document.querySelectorAll('#client canvas.fx')) { const p = f.getContext('2d').getImageData(0, 0, 1040, 1400).data, r = { n: 0, c: [0, 0, 0], skin: 0 }; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { r.n++; for (let k = 0; k < 3; k++) r.c[k] += p[i + k]; if (p[i] > 170 && p[i] - p[i + 2] > 15) r.skin++; } r.c = r.c.map(v => Math.round(v / (r.n || 1))); r.skin = Math.max(r.skin, window.__fell.skin); if (r.n >= window.__fell.n) window.__fell = r; else window.__fell.skin = r.skin; } requestAnimationFrame(look); }; look(); });
  for (let y = 190; y <= 270; y += 20) await stroke(fair, [380, y], [660, y]);
  await fair.waitForTimeout(800); const top = await P(fair, () => window.__fell);
  assert.ok(top.n > 2000, 'nothing fell from above the forehead: ' + top.n); assert.equal(shadeOf(L.shades, top.c), 'black', 'what fell from above the forehead is ' + top.c);
  assert.ok(top.skin <= 20, top.skin + ' points of skin fell with the hair of the forehead');
  clean(fair); await fair.context().close();
  clean(pg); await pg.context().close();
});

// The braid on its canvas, inside a box: how many points; how many of the golden rings (what the line of the client calls
// spare) and how many of those are not as in the painting; of the others, how many have a colour one can name, how many of
// those are within 12 degrees of a hue, and how many are not as in the painting of the braid
const colours = (pg, hue, box) => P(pg, async ([hue, box]) => {
  const c = window.StudioData.clients.filter(c => c.id === 'girl')[0], k = document.querySelector('#client canvas.plait'), W = k.width, H = k.height;
  const read = async f => { const s = document.createElement('canvas'), x = s.getContext('2d'), img = new Image(); s.width = W; s.height = H; if (f) { img.src = f + '.webp'; if (await img.decode().then(() => true, () => false)) x.drawImage(img, 0, 0, W, H); } return x.getImageData(0, 0, W, H).data; };
  const got = k.getContext('2d').getImageData(0, 0, W, H).data, want = await read(c.braid), keep = await read(c.spare);
  const r = { n: 0, rings: 0, offRings: 0, vivid: 0, hue: 0, off: 0, light: 0 };
  for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
    const i = (y * W + x) * 4; if (got[i + 3] < 250 || want[i + 3] < 250) continue;
    const far = Math.abs(got[i] - want[i]) + Math.abs(got[i + 1] - want[i + 1]) + Math.abs(got[i + 2] - want[i + 2]) > 30;
    r.n++; r.light += (got[i] + got[i + 1] + got[i + 2]) / 3;
    if (keep[i + 3] > 250) { r.rings++; if (far) r.offRings++; continue; }
    if (keep[i + 3] > 0) continue;
    if (far) r.off++;
    const a = got[i], b = got[i + 1], d = got[i + 2], mx = Math.max(a, b, d), mn = Math.min(a, b, d);
    if (mx - mn < 24) continue;
    const h = (mx === a ? (b - d) / (mx - mn) : mx === b ? 2 + (d - a) / (mx - mn) : 4 + (a - b) / (mx - mn)) * 60;
    r.vivid++; if (hue !== null && Math.abs(((h - hue) % 360 + 540) % 360 - 180) <= 12) r.hue++;
  }
  r.light = Math.round(r.light / r.n);
  return r;
}, [hue, box || [0, 0, 1040, 1400]]);
test('CA-76: the braid of black hair is black, and its rings are golden', async () => {
  const pg = await chairAs('girl', 'dark', 'black'); await take(pg, 'braid'); await braidAll(pg);
  const r = await colours(pg, null);
  assert.ok(r.rings > 500 && r.offRings <= r.rings * 0.02, 'the rings are not as painted: ' + JSON.stringify(r));
  const L = await lists(pg), c = (await seen(pg, HAIR.girl)).c; assert.equal(shadeOf(L.shades, c), 'black', 'a braid of ' + c);
  clean(pg); await pg.context().close();
});

const BASIN = { girl: { skin: [360, 235, 410, 262], hair: [230, 760, 300, 860], dry: [[260, 440, 500, 520], [330, 60, 440, 110]] }, boy: { skin: [360, 235, 410, 262], hair: [300, 680, 460, 760], dry: [[260, 470, 500, 560], [330, 60, 440, 110]] } };
const EDGE = { girl: [[300, 205, 470, 262], [285, 548, 490, 600]], boy: [[300, 205, 470, 262], [250, 596, 520, 640]] };   // the neck in the cape, the forehead below the towel
test('CA-77: at the basin the skin and the hair are the chosen ones, dry and wet; the towel and the cape are as they were', async () => {
  for (const who of ['girl', 'boy']) {
    const B = BASIN[who], pg = await open(), L = await lists(pg);
    const wash = async () => { await sit(pg, who); await pg.waitForFunction(() => { const b = document.getElementById('basin'); return !b.hidden && b.getBoundingClientRect().width > 0; }, null, { timeout: 15000 }); await pg.click('#basin'); await pg.waitForFunction(() => window.__studio.screen() === 'wash'); };
    await wash(); const neck = (await seen(pg, B.skin)).c, was = []; for (const b of B.dry) was.push((await seen(pg, b)).c);
    for (const [s, h] of [['deep', 'black'], ['fair', 'blonde'], ['dark', 'red']]) {
      await pg.click('#chair'); await S(pg, 'go', 'pick'); await choose(pg, s, h); await wash();
      const f = (await seen(pg, B.skin)).c, c = (await seen(pg, B.hair)).c, as = who + ', ' + s + ' and ' + h;
      assert.equal(skinOf(L.skins, f, neck), s, as + ': skin of ' + f); assert.equal(shadeOf(L.shades, c), h, as + ': hair of ' + c);
      for (const [k, b] of B.dry.entries()) assert.ok(far((await seen(pg, b)).c, was[k]) <= 2, as + ': the towel or the cape changed: ' + (await seen(pg, b)).c + ', it was ' + was[k]);
      if (s === 'deep') for (const b of EDGE[who]) { const e = await seen(pg, b, 'shaded'); assert.ok(e.n > 5000 && e.ask <= 40, as + ': ' + e.ask + ' points of the old skin, as at ' + JSON.stringify(e.where)); }
      if (who === 'boy' && s === 'fair') { const e = await seen(pg, [120, 600, 650, 770], 'grey'); assert.ok(e.n > 50000 && e.ask <= 60, as + ': a rim of ' + e.ask + ' points of the black hair, as at ' + JSON.stringify(e.where)); }
      // the shower over the hair: darker, and still of the same family of colour
      const a = await S(pg, 'sink', 260, 800); await pg.mouse.move(a.x, a.y); await pg.mouse.down();
      for (let k = 0; k < 14; k++) { const q = await S(pg, 'sink', 200 + (k % 5) * 45, 830 + (k % 4) * 35); await pg.mouse.move(q.x, q.y, { steps: 4 }); }
      await pg.mouse.up(); await pg.waitForTimeout(900);
      const w = (await seen(pg, B.hair)).c; if (h !== 'black') assert.ok(w[0] < c[0] - 15 && w[0] > w[2], as + ': wet hair of ' + w + ', dry it was ' + c);
    }
    clean(pg); await pg.context().close();
  }
});

test('CA-78: the dice draws the client, the skin and the hair, the dots say which, and the next client starts with them', async () => {
  const pg = await open(), L = await lists(pg), got = { who: new Set(), skin: new Set(), shade: new Set() };
  for (let k = 0; k < 14; k++) {
    await pg.click('#draw'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await S(pg, 'tidy');
    const who = await S(pg, 'who'), on = await pressed(pg);
    assert.equal(on.length, 2, 'the dots do not say what came out: ' + on);
    await pg.waitForFunction(() => +getComputedStyle(document.querySelector('#client canvas.messy')).opacity === 0);
    assert.equal(skinOf(L.skins, (await seen(pg, NECK)).c), on[0]); assert.equal(shadeOf(L.shades, (await seen(pg, HAIR[who])).c), on[1]);
    got.who.add(who); got.skin.add(on[0]); got.shade.add(on[1]);
    await S(pg, 'go', 'pick'); assert.deepEqual(await pressed(pg), on, 'the choice did not stay for the next client');
    assert.equal(skinOf(L.skins, await card(pg, 'girl', NECK)), on[0], 'the card does not show the choice');
  }
  assert.ok(got.who.size > 1 && got.skin.size > 2 && got.shade.size > 1, 'the dice always gives the same: ' + JSON.stringify([...got.skin, ...got.shade]));
  clean(pg); await pg.context().close();
});

test('CA-79: a client who had other colours, with the ones of the painting again, is the same point by point; and so is the portrait of the arrival in the colours chosen', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await open(), L = await lists(pg);
    const print = () => P(pg, async () => {
      const out = []; for (const e of document.querySelectorAll('#figure > *, #client canvas.hair, #client canvas.messy')) {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1040; c.height = 1400; x.drawImage(e, 0, 0, 1040, 1400);
        const h = await crypto.subtle.digest('SHA-256', x.getImageData(0, 0, 1040, 1400).data); out.push(e.className + ' ' + Array.from(new Uint8Array(h)).slice(0, 8).join());
      }
      return out;
    });
    await sit(pg, who); const first = await print();
    await S(pg, 'go', 'pick'); await choose(pg, 'deep', 'red'); await sit(pg, who);
    assert.notDeepEqual(await print(), first, who + ': nothing changed');
    const face = await P(pg, () => { const c = document.querySelector('#before canvas'), p = c.getContext('2d').getImageData(Math.round(c.width * 0.5) - 3, Math.round(c.height * 0.6), 6, 6).data, m = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) m[k] += p[i + k] / 36; return m; });
    assert.equal(skinOf(L.skins, face), 'deep', who + ': the portrait of the arrival has a neck of ' + face);
    await S(pg, 'go', 'pick'); await pg.click(hairDot('red')); await choose(pg, 'gold'); await sit(pg, who);
    assert.deepEqual(await print(), first, who + ': not as painted again');
    clean(pg); await pg.context().close();
  }
});

test('CA-80: a tap on a dot takes less than 400 ms and sitting down less than 700 ms', async () => {
  const pg = await open(), time = (sel) => P(pg, s => { const t = performance.now(); document.querySelector(s).click(); return performance.now() - t; }, sel);
  for (const [s, h] of [['deep', 'blonde'], ['fair', 'black']]) for (const who of ['girl', 'boy']) {
    const a = await time(skinDot(s)), b = await time(hairDot(h)), c = await time('.client-card[data-client="' + who + '"]');
    assert.ok(a < 400 && b < 400, 'a tap on a dot took ' + a.toFixed(0) + ' and ' + b.toFixed(0) + ' ms'); assert.ok(c < 700, who + ' took ' + c.toFixed(0) + ' ms to sit down');
    await S(pg, 'go', 'pick'); await pg.click(hairDot(h));
  }
  clean(pg); await pg.context().close();
});

// how softly the hair ends in a picture of the client: on each line of a box, from the face outwards, how many points there are
// between the last one that is still skin (a quarter of the way to the colour of the hair) and the first that is already hair (three quarters); the middle one of all the lines
const soft = (pg, who, key, as, boxes) => P(pg, async ([who, key, as, boxes]) => {
  const c = window.StudioData.clients.filter(c => c.id === who)[0], L = window.StudioData.looks, img = new Image(), dot = (l, id) => l.filter(o => o.id === id)[0].dot; img.src = c[key] + '.webp'; await img.decode();
  const s = document.createElement('canvas'), x = s.getContext('2d'); s.width = 1040; s.height = 1400;
  x.drawImage(as ? window.StudioLooks.dress(img, key, c, dot(L.skins, as[0]), dot(L.shades, as[1]), 1040, 1400) : img, 0, 0, 1040, 1400);
  const at = b => x.getImageData(b[0], b[1], b[2] - b[0], b[3] - b[1]).data, mean = b => { const p = at(b), m = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) m[k] += p[i + k] * 4 / p.length; return m; };
  const skin = mean(boxes.skin), hair = mean(boxes.hair), d = hair.map((v, k) => v - skin[k]), n2 = d.reduce((a, v) => a + v * v, 0), out = [];
  for (const [x0, x1, y0, y1] of boxes.edge) {
    const p = at([Math.min(x0, x1), y0, Math.max(x0, x1), y1]), w = Math.abs(x1 - x0);
    for (let y = 0; y < y1 - y0; y++) { let last = -1, n = -1; for (let k = 0; k < w && n < 0; k++) { const i = (y * w + (x1 > x0 ? k : w - 1 - k)) * 4, t = [0, 1, 2].reduce((a, c) => a + (p[i + c] - skin[c]) * d[c], 0) / n2; if (t < 0.25) last = k; else if (t > 0.75) n = k - last; } if (last >= 0 && n > 0) out.push(n); }
  }
  return { lines: out.length, wide: out.sort((a, b) => a - b)[out.length >> 1] };
}, [who, key, as, boxes]);
test('CA-81: the hair ends softly around the face in any colours, as in the painting: no line cut around it', async () => {
  const pg = await open();
  const B = { girl: { skin: [480, 270, 560, 310], hair: [470, 175, 570, 200], edge: [[450, 350, 235, 330], [590, 690, 235, 330]] }, boy: { skin: [470, 300, 570, 330], hair: [470, 190, 570, 230], edge: [[430, 350, 290, 390], [610, 690, 290, 390]] }, brow: { skin: [470, 300, 570, 330], hair: [470, 190, 570, 230], edge: [[450, 350, 262, 290], [590, 690, 262, 290]] } };
  for (const [who, least] of [['girl', 5], ['boy', 2]]) {
    const own = await soft(pg, who, 'body', null, B[who]); assert.ok(own.lines > 100 && own.wide >= least, who + ', as painted: ' + JSON.stringify(own));
    for (const as of [['deep', 'blonde'], ['fair', 'blonde'], ['dark', 'red'], ['deep', 'red'], ['fair', 'black']]) {
      if (who === 'boy' && as[1] === 'black') continue;    // the hair of his painting
      const r = await soft(pg, who, 'body', as, B[who]); assert.ok(r.lines > 100 && r.wide >= least, who + ', ' + as.join(' and ') + ': the hair ends in ' + r.wide + ' points, at least ' + least);
    }
  }
  for (const [as, least] of [[['fair', 'blonde'], 6], [['dark', 'red'], 18]]) { const r = await soft(pg, 'boy', 'body', as, B.brow); assert.ok(r.lines > 50 && r.wide >= least, 'boy, corner of the forehead, ' + as.join(' and ') + ': ' + JSON.stringify(r)); }
  clean(pg); await pg.context().close();
});

test('CA-82: the braid of dyed hair has no line of the old colour of the hair around the face', async () => {
  const pg = await chairAs('girl', 'deep', 'red'); await take(pg, 'dye'); await S(pg, 'dye', 'blue');
  for (let y = 60; y <= 900; y += 45) await stroke(pg, [270, y], [780, y]);
  await away(pg); await take(pg, 'braid'); await braidAll(pg); await away(pg);
  const r = await seen(pg, [380, 210, 670, 480], 'red'); assert.ok(r.n > 50000 && r.ask <= 60, r.ask + ' points of the red hair, as at ' + JSON.stringify(r.where));
  clean(pg); await pg.context().close();
});

test('CA-83: on a device four times slower the client in other colours sits in less than 1.4 s, also from the dice; the smile and the braid wanted at once come in the colours too', async () => {
  const pg = await open(); await choose(pg, 'deep', 'blonde');
  const slow = await pg.context().newCDPSession(pg); await slow.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const time = sel => P(pg, sel => { const t = performance.now(); document.querySelector(sel).click(); return performance.now() - t; }, sel);
  const sat = [];
  for (const sel of ['.client-card[data-client="girl"]', '#draw']) {   // the better of two: another program of the computer may be in the way of one
    const two = []; for (let k = 0; k < 2; k++) { two.push(await time(sel)); await pg.waitForTimeout(2500); await S(pg, 'go', 'pick'); if (sel[0] === '.') await P(pg, () => document.querySelector('.client-card[data-client="boy"]').click()); await pg.waitForTimeout(2500); await S(pg, 'go', 'pick'); }
    sat.push(Math.min(...two));
  }
  assert.ok(Math.max(...sat) < 1400, 'sat down in ' + sat.map(Math.round) + ' ms');
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await S(pg, 'go', 'pick'); await pg.waitForTimeout(600); await choose(pg, 'fair', 'red');
  for (const [what, first] of [['the smile', "window.__studio.tidy(); document.getElementById('done').click()"], ['the braid', "window.__studio.tidy(); document.querySelector('.tool[data-tool=braid]').click()"]]) {
    const have = await P(pg, first => { document.querySelector('.client-card[data-client="girl"]').click(); (0, eval)(first); return [].map.call(document.querySelectorAll('#figure > *'), e => e.className + ' ' + e.tagName); }, first);
    assert.deepEqual(have, ['body CANVAS', 'blink CANVAS', 'oh CANVAS', 'smile CANVAS'], what + ' wanted at once: ' + have);
    await pg.waitForTimeout(600); await S(pg, 'go', 'pick'); await pg.click('.client-card[data-client="boy"]'); await S(pg, 'go', 'pick');
  }
  clean(pg); await pg.context().close();
});
