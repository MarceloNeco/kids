// Haircut module of the Peluqueria, slice 21: dye on wet hair (spec docs/specs/estudio-fatia-21.md, CA-203 to CA-207).
// Run: node --test peluqueria/teste/estudio-molhado-tinta.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400). What the person sees is read from pictures of the screen.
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
const settled = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 5000 });
const still = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
// a client in the chair, combed, on a page whose eyes do not blink (two pictures of the same thing are the same);
// skin: one of the skins of the choice screen
async function chair(who, skin) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('console', m => { if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(m.location().url)) errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.errors = errors;
  await pg.goto(game + 'estudio/index.html?teste');
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  if (skin) await pg.click('.dot[data-skin="' + skin + '"]');
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy());
  await pg.waitForFunction(() => +getComputedStyle(document.querySelector('#client canvas.messy')).opacity === 0);
  await still(pg);
  return pg;
}
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up();
  await settled(pg);
}
const take = async (pg, tool) => { await pg.click('.tool[data-tool="' + tool + '"]'); await still(pg); };
const away = async pg => { await pg.click('#putaway'); await still(pg); };
const picture = async (pg, box) => { const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
async function bald(pg, box) {                             // a picture of the client without any hair
  const style = await pg.addStyleTag({ content: '#client canvas { visibility: hidden !important; }' });
  const png = await picture(pg, box);
  await style.evaluate(e => e.remove());
  return png;
}
const PASS = { girl: [[320, 400], [345, 600]], boy: [[400, 190], [640, 190]] };
async function soak(pg, who) {                             // the hair all wet, by the spray
  await take(pg, 'spray');
  for (let i = 0; i < 6 && await S(pg, 'wet') < 1; i++) await swipe(pg, PASS[who], 14);
  assert.equal(await S(pg, 'wet'), 1, who + ': six passes of the spray did not wet the hair all over');
  await away(pg);
}
async function dyeAll(pg, colour) {
  await take(pg, 'dye'); await pg.click('.swatch[data-dye="' + colour + '"]');
  for (let y = 80; y <= 920; y += 60) await swipe(pg, [[300, y], [740, y]], 16);
  await away(pg);
}
// the mean colour of a picture
const mean = (pg, png) => P(pg, async data => {
  const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4; return { r: r / n, g: g / n, b: b / n, light: (r + g + b) / (3 * n) };
}, png);
const tone = c => { const r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return -1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
const apart = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
// Of the points of the dry picture that pass as skin (is: 'blue' or 'painted', below), how many are clearly another
// colour in the picture of the wet client
const changed = (pg, dry, wet, is) => P(pg, async ([dry, wet, is]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(dry), b = await px(wet), skin = is === 'blue' ? (r, g, b) => b - r < 10 && !(r > 235 && r - b < 40) : (r, g, b) => r > 165 && r - g > 48 && g > b; let n = 0, off = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (!skin(a[i], a[i + 1], a[i + 2])) continue;
    n++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) off++;
  }
  return { skin: n, off, share: n ? off / n : 1 };
}, [dry, wet, is]);
// with all the hair blue, what is not blue nor the wall is her face, her ears and her neck
const NOT_BLUE = 'blue';
// the skin of the paintings: light and orange (her light hair is less orange)
const PAINTED = 'painted';
// the face of the girl with its rim: the forehead up to the hairline, the temples, the two ears, the jaw
// Measured: the whole face, 0.3 % to 1.3 % (5 % to 12 % when the water darkened the paint of skin); an ear, up to 6 % (the
// thin rim where the hair ends; 40 % to 78 % before). Where a piece of the face may be under the hair the sheet has the
// paint alone, which lets a little of the dark through: up to 2.2 % of the face. The limits are 3 % and 10 %
const FACE = [296, 215, 744, 640], EARS = [[340, 360, 392, 455], [638, 360, 692, 455]];
const LOCK = { girl: [310, 420, 365, 600], boy: [420, 115, 620, 145] };

test('CA-203: dyed hair that gets wet is darker and keeps the tone of its dye, on the light hair and on the black hair', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chair(who);
    await dyeAll(pg, 'blue');
    const dry = await mean(pg, await picture(pg, LOCK[who]));
    await soak(pg, who);
    const wet = await mean(pg, await picture(pg, LOCK[who]));
    assert.ok(wet.light < dry.light * 0.8, who + ': the dyed hair is not darker when wet: ' + dry.light.toFixed(0) + ' dry, ' + wet.light.toFixed(0) + ' wet');
    assert.ok(apart(tone(dry), tone(wet)) < 15, who + ': the wet dyed hair has another tone: ' + tone(dry).toFixed(0) + ' dry, ' + tone(wet).toFixed(0) + ' wet');
    assert.ok(wet.b - wet.r > 60, who + ': the wet dyed hair is not blue any more: ' + JSON.stringify(wet));
    assert.deepEqual(pg.errors, []); await pg.context().close();
  }
});

test('CA-204: all the hair of the girl dyed blue and wet, the skin of her forehead, of her temples, of her ears and of her jaw is as it is with dry hair, in the skin of the paintings and in the darkest and the lightest skins', async () => {
  for (const skin of [null, 'deep', 'fair']) {
    const pg = await chair('girl', skin), name = skin || 'painted';
    await dyeAll(pg, 'blue');
    const parts = [FACE].concat(EARS), dry = [];
    for (const box of parts) dry.push(await picture(pg, box));
    await soak(pg, 'girl');
    for (let i = 0; i < parts.length; i++) {
      const v = await changed(pg, dry[i], await picture(pg, parts[i]), NOT_BLUE);
      assert.ok(v.skin > 100, name + ': there is almost no skin at ' + parts[i] + ': the test looks at the wrong place: ' + v.skin);
      assert.ok(v.share < (i ? 0.1 : 0.03), name + ': ' + (100 * v.share).toFixed(1) + ' % of the skin at ' + parts[i] + ' has another colour with the dyed hair wet (' + v.off + ' of ' + v.skin + ' points)');
    }
    assert.deepEqual(pg.errors, []); await pg.context().close();
  }
});

test('CA-205: with the hair of its painting, wet, the skin of the forehead, of the ears and of the jaw of the girl is as it is with dry hair', async () => {
  const pg = await chair('girl');
  const parts = [FACE].concat(EARS), dry = [];
  for (const box of parts) dry.push(await picture(pg, box));
  await soak(pg, 'girl');
  for (let i = 0; i < parts.length; i++) {
    const v = await changed(pg, dry[i], await picture(pg, parts[i]), PAINTED);
    assert.ok(v.skin > 100, 'there is almost no skin at ' + parts[i] + ': ' + v.skin);
    assert.ok(v.share < (i ? 0.1 : 0.03), (100 * v.share).toFixed(1) + ' % of the skin at ' + parts[i] + ' has another colour with wet hair (' + v.off + ' of ' + v.skin + ' points)');
  }
  assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-206: the hair above the forehead and beside the ears still gets darker with the water: the paint that stays as it is is only the one of the skin', async () => {
  const pg = await chair('girl'), hair = [[400, 150, 660, 200], [300, 540, 360, 640], [690, 540, 740, 640], [340, 250, 375, 330], [665, 250, 700, 330]], dry = [];   // the last two: the hair over the temples, inside the box the paint of skin may be in
  for (const box of hair) dry.push(await mean(pg, await picture(pg, box)));
  await soak(pg, 'girl');
  for (let i = 0; i < hair.length; i++) {
    const wet = await mean(pg, await picture(pg, hair[i]));
    assert.ok(wet.light < dry[i].light * 0.8, 'the hair at ' + hair[i] + ' is not darker when wet: ' + dry[i].light.toFixed(0) + ' dry, ' + wet.light.toFixed(0) + ' wet');
  }
  assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-207: the hair cut away around the ear with wet hair leaves no paint of skin in the air: what is seen there is the client without that hair', async () => {
  const pg = await chair('girl'), box = [337, 340, 400, 470];   // over her ear, where the paint of skin of the hair painting is
  await soak(pg, 'girl');
  await take(pg, 'clipper');
  for (let y = 200; y <= 540; y += 30) await swipe(pg, [[250, y], [420, y]], 12);
  await away(pg);
  const v = await P(pg, async ([seen, none]) => {
    const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const a = await px(seen), z = await px(none); let n = 0, off = 0;
    for (let i = 0; i < a.length; i += 4) { n++; if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 60) off++; }
    return { n, off };
  }, [await picture(pg, box), await bald(pg, box)]);
  assert.ok(v.n > 300 && v.off < v.n * 0.05, v.off + ' of ' + v.n + ' points over the ear are not the client without hair after the cut');
  assert.deepEqual(pg.errors, []); await pg.context().close();
});

// the startled face or the smile held still on the screen, with wet hair: how many points are clearly lighter than at the
// same moment with the look of dry hair (the paint of skin hidden, the hair not darkened). Water makes nothing lighter
async function lighter(pg, piece) {
  await pg.addStyleTag({ content: '#figure .oh, #figure .smile { transition: none !important; }' });
  await pg.evaluate(k => document.getElementById('client').classList.add(k), piece);
  const box = [330, 100, 710, 620], wet = await picture(pg, box);
  const style = await pg.addStyleTag({ content: '#client canvas.skin { visibility: hidden !important; } #client canvas.hair { filter: none !important; }' });
  const dry = await picture(pg, box);
  await style.evaluate(e => e.remove());
  await pg.evaluate(k => document.getElementById('client').classList.remove(k), piece);
  return P(pg, async ([A, B]) => {
    const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const d = await px(A), w = await px(B); let n = 0;
    for (let i = 0; i < d.length; i += 4) if (w[i] + w[i + 1] + w[i + 2] - d[i] - d[i + 1] - d[i + 2] > 60) n++;
    return n;
  }, [dry, wet]);
}

test('CA-218: with wet hair the startled face and the smile are whole: no paint of skin covers an eyebrow, an eye or the mouth, in three skins', async () => {
  for (const skin of [null, 'fair', 'deep']) {
    const pg = await chair('girl', skin);
    await soak(pg, 'girl');
    for (const piece of ['oh', 'smile']) {
      const n = await lighter(pg, piece);
      assert.ok(n <= 4, (skin || 'painted') + ', ' + piece + ': ' + n + ' points of the face are lighter with wet hair than with the look of dry hair: paint of skin covers the face piece');
    }
    assert.deepEqual(pg.errors, []); await pg.context().close();
  }
});
