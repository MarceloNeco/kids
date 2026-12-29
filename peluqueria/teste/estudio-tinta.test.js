// Haircut module of the Peluqueria, fifth slice: the hair dye (spec docs/specs/estudio-fatia-5.md, CA-1 to CA-14).
// Run: node --test peluqueria/teste/estudio-tinta.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400). Which colour the finger paints and how many cells of hair in
// sight hold dye are read from the test hook (__studio.dye(), __studio.dyed()). What the person sees is read from
// pictures of the screen.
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
const count = (pg, box) => P(pg, b => window.__studio.count.apply(null, b || []), box);
const settled = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 5000 });
const still = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, sel);
const sound = pg => S(pg, 'sound');
const heard = async pg => (await sound(pg)).heard;
const label = (pg, sel) => P(pg, s => document.querySelector(s).getAttribute('aria-label'), sel);

// a page of the module. opts.sounds === false: the sounds never arrive; opts.piece === false: the sound piece never arrives
async function open(opts = {}) {
  const ctx = opts.context || await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.sounds === false) await pg.route('**/estudio/sons/**', r => r.abort());
  if (opts.piece === false) await pg.route('**/motor-audio-efeitos.js', r => r.abort());
  // the platform switches (recursos.js) are asked from a folder beside the site, which the test server does not have;
  // a file this test keeps from arriving is not an error of the page
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.sounds === false && /\/estudio\/sons\//.test(u)) && !(opts.piece === false && /motor-audio-efeitos\.js/.test(u))) errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });   // the sounds came, or it is known they will not
  return pg;
}
// a client in the chair: messy as it arrives, or already tidy (tidy: true)
async function chair(who, opts = {}) {
  const pg = await open(opts);
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
  if (opts.tidy !== false) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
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
// the finger goes down and passes, and stays down
async function press(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
}
const take = async (pg, tool) => { await pg.click('.tool[data-tool="' + tool + '"]'); await still(pg); };
const away = async pg => { await pg.click('#putaway'); await still(pg); };
const tools = pg => P(pg, () => [].filter.call(document.querySelectorAll('.tool'), b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map(b => b.getAttribute('data-tool')));
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };
const LOCK = [[250, 460], [470, 460]], TOP = [[360, 175], [680, 175]];

// the mean colour of a part of the screen, [left, top, right, bottom] in points of the painting, as the person sees it
async function seen(pg, box) {
  const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]);
  const clip = { x: Math.round(a.x), y: Math.round(a.y), width: Math.max(2, Math.round(b.x - a.x)), height: Math.max(2, Math.round(b.y - a.y)) };
  const size = pg.viewportSize();
  assert.ok(clip.x >= 0 && clip.y >= 0 && clip.x + clip.width <= size.width && clip.y + clip.height <= size.height, 'the part ' + box + ' is off the screen');
  const png = (await pg.screenshot({ clip })).toString('base64');
  return P(pg, async data => {
    const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4, light = (r + g + b) / (3 * n); let v = 0;
    for (let i = 0; i < d.length; i += 4) v += Math.pow((d[i] + d[i + 1] + d[i + 2]) / 3 - light, 2);
    return { r: r / n, g: g / n, b: b / n, light, spread: Math.sqrt(v / n) };   // spread: how much the points differ in light, the drawing of the strands
  }, png);
}

const picture = async (pg, box) => { const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
// a picture of the client without any hair
async function bald(pg, box) {
  const style = await pg.addStyleTag({ content: '#client canvas { visibility: hidden !important; }' });
  const png = await picture(pg, box);
  await style.evaluate(e => e.remove());
  return png;
}
// The skin in sight: the points of the first picture that are as in the picture of the client without any hair, and of
// the colour of skin there. Of those, the share whose colour is clearly another in the second picture.
const tinted = (pg, before, after, bald) => P(pg, async ([before, after, bald]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(before), b = await px(after), z = await px(bald); let skin = 0, other = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (!(z[i] > 150 && z[i] - z[i + 2] > 35) || Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 30) continue;
    skin++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) other++;
  }
  return { skin, share: skin ? other / skin : 1 };
}, [before, after, bald]);
async function chairQuiet(who, opts = {}) {               // the eyes do not blink: two pictures of the same thing are the same
  const context = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' });
  return chair(who, Object.assign({ context }, opts));
}
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });
const DATA = pg => P(pg, () => ({ tools: window.StudioData.tools, dyes: window.StudioData.dyes }));
const dyed = (pg, box) => P(pg, b => window.__studio.dyed.apply(null, b || []), box);
const pick = (pg, id) => pg.click('.swatch[data-dye="' + id + '"]');
const pressed = pg => P(pg, () => [].filter.call(document.querySelectorAll('.swatch'), b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-dye')));
const swatches = pg => P(pg, () => [].filter.call(document.querySelectorAll('.swatch'), b => { const r = b.getBoundingClientRect(), c = getComputedStyle(b); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden'; }).map(b => ({ id: b.getAttribute('data-dye'), label: b.getAttribute('aria-label') })));
// the tone of a colour, 0 to 360, and how far two tones are from each other
const tone = c => { const r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return -1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
const rgb = hex => ({ r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) });
const apart = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const vivid = c => Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
const NEAR = 12;                                           // a tone this close to the tone of the dye is that colour
// parts of the painting of each client: pass = where the finger paints, on = hair inside that pass, far = hair away from
// it, face = the face with forehead and ears, off = a pass over the face, where there is no hair, lock = hair that the
// clipper cuts along cut, low = that hair below the cut
const PART = { girl: { pass: [[420, 195], [660, 195]], on: [440, 182, 640, 208], far: [335, 520, 385, 640], face: [330, 250, 710, 640], off: [[480, 480], [560, 480]],
    cut: [[290, 470], [410, 470]], low: [330, 540, 390, 680], paint: [[[345, 500], [345, 700]], [[375, 500], [375, 700]]] },
  boy: { pass: [[400, 130], [640, 130]], on: [420, 115, 620, 145], far: [430, 196, 610, 226], face: [330, 330, 710, 660], off: [[480, 560], [560, 560]],
    cut: [[420, 160], [620, 160]], low: [420, 110, 620, 150], paint: [[[400, 130], [640, 130]], [[400, 165], [640, 165]]] } };
const PINK = 'pink';
const SIZES = [[320, 568], [360, 640], [390, 844], [844, 390]];

test('CA-1: the dye is in the list of tools with a name in the three languages and a sound of the folder that does not go on; there are 7 colours, each with a name in the three languages and a colour', async () => {
  const pg = await chair('girl'), d = await DATA(pg);
  const dye = d.tools.filter(o => o.id === 'dye')[0];
  assert.ok(dye, 'there is no tool dye in the list');
  assert.ok(Array.isArray(dye.label) && dye.label.length === 3 && dye.label.every(s => typeof s === 'string' && s.length > 2), 'the dye has no name in the three languages');
  assert.equal(new Set(dye.label).size, 3, 'the three names of the dye are not three');
  assert.ok(!dye.when, 'the dye is not only for tidy hair: when = ' + dye.when);
  assert.equal(dye.palette, true, 'the list does not say that the dye has colours to choose');
  assert.ok(!/['"]dye['"]/.test(fs.readFileSync(path.join(root, 'peluqueria/estudio/studio.js'), 'utf8')), 'studio.js names the dye: that it has colours is said by the list');
  const sons = JSON.parse(fs.readFileSync(path.join(root, 'peluqueria/estudio/sons/sons.json'), 'utf8')).sons;
  assert.equal(dye.sound, 'cream-plop'); assert.equal(dye.gap, 350);
  assert.ok(sons[dye.sound] && !sons[dye.sound].laco, 'the sound of the dye is not a sound of the folder that plays once');
  assert.ok(await P(pg, () => !!document.getElementById('i-dye')), 'the dye has no picture for its button');
  assert.ok(Array.isArray(d.dyes), 'there is no list of colours');
  assert.equal(d.dyes.length, 7, 'the colours are not 7');
  assert.equal(new Set(d.dyes.map(c => c.id)).size, 7, 'two colours have the same id');
  for (const c of d.dyes) {
    assert.ok(/^[a-z]+$/.test(c.id) && c.id !== 'none', 'id of a colour: ' + c.id);
    assert.ok(Array.isArray(c.label) && c.label.length === 3 && c.label.every(s => typeof s === 'string' && s.length > 2), c.id + ' has no name in the three languages');
    assert.ok(/^#[0-9a-f]{6}$/.test(c.color), c.id + ' has no colour: ' + c.color);
    assert.ok(vivid(rgb(c.color)) >= 120, c.id + ' is not a vivid colour');
  }
  const tones = d.dyes.map(c => tone(rgb(c.color)));
  for (let i = 0; i < tones.length; i++) for (let j = i + 1; j < tones.length; j++) assert.ok(apart(tones[i], tones[j]) > 2 * NEAR, d.dyes[i].id + ' and ' + d.dyes[j].id + ' are too close to tell apart');
  clean(pg); await pg.context().close();
});

test('CA-2: the dye is in the drawer only with tidy hair; with it in the hand there are 8 buttons, 7 colours and take the dye off, each with its name in the language of the page, the first colour chosen; put away, they go', async () => {
  for (const [k, l] of ['pt', 'en', 'es'].entries()) {
    const pg = await chair('girl', Object.assign({ tidy: false }, lang(l))), d = await DATA(pg);
    assert.ok(!(await tools(pg)).includes('dye'), l + ': the dye is in the drawer of messy hair');
    assert.equal((await swatches(pg)).length, 0, l + ': colours in sight with messy hair');
    await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
    assert.ok((await tools(pg)).includes('dye'), l + ': the dye is not in the drawer of tidy hair');
    assert.equal((await swatches(pg)).length, 0, l + ': colours in sight before the dye is taken');
    assert.equal(await P(pg, () => document.querySelector('.tool[data-tool="dye"]').getAttribute('aria-label')), d.tools.filter(o => o.id === 'dye')[0].label[k], l + ': the name of the dye');
    await take(pg, 'dye');
    const now = await swatches(pg);
    assert.deepEqual(now.map(s => s.id), d.dyes.map(c => c.id).concat('none'), l + ': the buttons of colour');
    d.dyes.forEach((c, i) => assert.equal(now[i].label, c.label[k], l + ': the name of ' + c.id));
    assert.ok(now[7].label && now[7].label.length > 4 && !d.dyes.some(c => c.label[k] === now[7].label), l + ': the name of take the dye off: ' + now[7].label);
    assert.equal(new Set(now.map(s => s.label)).size, 8, l + ': two buttons of colour have the same name');
    assert.deepEqual(await pressed(pg), [d.dyes[0].id], l + ': the first colour is not the one chosen');
    assert.equal(await S(pg, 'dye'), d.dyes[0].id, l + ': the finger does not paint the first colour');
    await away(pg);
    assert.equal((await swatches(pg)).length, 0, l + ': colours in sight after the dye was put away');
    clean(pg); await pg.context().close();
  }
});

test('CA-3: the finger with pink dye makes pink the hair it passes over; hair away from it and the face stay as they were, point by point', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chairQuiet(who), m = PART[who], d = await DATA(pg), pink = tone(rgb(d.dyes.filter(c => c.id === PINK)[0].color));
    await take(pg, 'dye'); await pick(pg, PINK);
    assert.equal(await dyed(pg), 0, who + ': dyed hair before any dye');
    const before = { on: await seen(pg, m.on), far: await picture(pg, m.far), face: await picture(pg, m.face) };
    assert.ok(apart(tone(before.on), pink) > 2 * NEAR, who + ': the hair is pink before the dye');
    await swipe(pg, m.pass, 12);
    const on = await seen(pg, m.on);
    assert.ok(await dyed(pg, m.on) > 100, who + ': the pass left no dyed hair under it: ' + await dyed(pg, m.on));
    assert.ok(apart(tone(on), pink) <= NEAR && vivid(on) >= 60, who + ': the hair under the finger is not pink: tone ' + tone(on).toFixed(0) + ', pink is ' + pink.toFixed(0) + ', vivid ' + vivid(on).toFixed(0));
    assert.ok(await count(pg, m.far) > (m.far[2] - m.far[0]) * (m.far[3] - m.far[1]) / 16 * 0.8, who + ': the part away from the finger is not hair');
    assert.equal(await dyed(pg, m.far), 0, who + ': hair away from the finger holds dye');
    assert.ok(await picture(pg, m.far) === before.far, who + ': hair away from the finger changed on the screen');
    assert.ok(await picture(pg, m.face) === before.face, who + ': the face changed on the screen');
    clean(pg); await pg.context().close();
  }
});

test('CA-4: each of the 7 buttons of colour, tapped, is the one marked, and the hair the finger then passes over takes the tone of that colour', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl, d = await DATA(pg);
  await take(pg, 'dye');
  for (const c of d.dyes) {
    await pick(pg, c.id);
    assert.deepEqual(await pressed(pg), [c.id], c.id + ': the button tapped is not the only one marked');
    assert.equal(await S(pg, 'dye'), c.id, c.id + ': the finger does not paint this colour');
    await swipe(pg, m.pass, 12);
    const on = await seen(pg, m.on), want = tone(rgb(c.color));
    assert.ok(apart(tone(on), want) <= NEAR && vivid(on) >= 60, c.id + ': the hair is not of this colour: tone ' + tone(on).toFixed(0) + ', the dye is ' + want.toFixed(0) + ', vivid ' + vivid(on).toFixed(0));
  }
  clean(pg); await pg.context().close();
});

test('CA-4: on the black hair each of the 7 colours is the colour of its button: its tone, vivid, and at least 60 % of its light', async () => {
  const pg = await chairQuiet('boy'), m = PART.boy, d = await DATA(pg);
  await take(pg, 'dye');
  for (const c of d.dyes) {
    await pick(pg, c.id); await swipe(pg, m.pass, 12);
    const on = await seen(pg, m.on), b = rgb(c.color), full = (b.r + b.g + b.b) / 3;
    assert.ok(apart(tone(on), tone(b)) <= NEAR && vivid(on) >= 100, c.id + ': the black hair is not of this colour: tone ' + tone(on).toFixed(0) + ', the dye is ' + tone(b).toFixed(0) + ', vivid ' + vivid(on).toFixed(0));
    assert.ok(on.light >= 0.6 * full, c.id + ': on the black hair the colour is too dark to be told: light ' + on.light.toFixed(0) + ', its button has ' + full.toFixed(0));
  }
  clean(pg); await pg.context().close();
});

test('CA-5: with take the dye off chosen, the finger gives the hair back the colour it had: the screen is as before the dye and no dyed hair is left', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chairQuiet(who), m = PART[who];
    await take(pg, 'dye'); await pick(pg, PINK);
    const before = await picture(pg, m.on);
    await swipe(pg, m.pass, 12);
    assert.ok(await dyed(pg) > 100 && await picture(pg, m.on) !== before, who + ': the dye changed nothing');
    await pick(pg, 'none');
    assert.deepEqual(await pressed(pg), ['none'], who + ': take the dye off is not the one marked');
    await swipe(pg, m.pass, 12);
    assert.equal(await dyed(pg), 0, who + ': dyed hair is left');
    assert.ok(await picture(pg, m.on) === before, who + ': the hair is not on the screen as it was before the dye');
    clean(pg); await pg.context().close();
  }
});

test('CA-6: dyed pink, the light hair and the black hair are of a vivid colour and keep the light and dark of their strands; the black hair gets lighter, and yellow on it is a light yellow', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chairQuiet(who), m = PART[who];
    await take(pg, 'dye'); await pick(pg, PINK);
    const before = await seen(pg, m.on);
    await swipe(pg, m.pass, 12);
    const now = await seen(pg, m.on);
    assert.ok(vivid(now) >= 80, who + ': the dyed hair is not of a vivid colour: ' + vivid(now).toFixed(0));
    assert.ok(now.spread >= before.spread * 0.4, who + ': the dyed hair lost the drawing of its strands: ' + before.spread.toFixed(2) + ' → ' + now.spread.toFixed(2));
    if (who === 'boy') assert.ok(now.light >= before.light + 15, 'the black hair took almost no colour: light ' + before.light.toFixed(1) + ' → ' + now.light.toFixed(1));
    if (who === 'boy') {                                   // yellow asks for more light than the others: on black hair it would be olive
      await pick(pg, 'yellow'); await swipe(pg, m.pass, 12);
      const y = await seen(pg, m.on);
      assert.ok(y.light >= 100 && apart(tone(y), tone(rgb('#ffdd33'))) <= NEAR, 'yellow on the black hair is dark or not yellow: light ' + y.light.toFixed(0) + ', tone ' + tone(y).toFixed(0));
    }
    clean(pg); await pg.context().close();
  }
});

test('CA-7: the dye passed along the forehead and over the ears of the girl leaves the skin of her face and ears as it was', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl;
  await take(pg, 'dye'); await pick(pg, PINK);
  const before = await picture(pg, m.face), hairless = await bald(pg, m.face);
  for (const pass of [[[400, 225], [640, 225]], [[400, 265], [640, 265]], [[350, 330], [350, 470]], [[690, 330], [690, 470]]]) await swipe(pg, pass, 12);
  assert.ok(await dyed(pg) > 300, 'the passes dyed no hair: ' + await dyed(pg));
  const t = await tinted(pg, before, await picture(pg, m.face), hairless);
  assert.ok(t.skin > 5000, 'the picture of the face has almost no skin: ' + t.skin);
  assert.ok(t.share < 0.01, (100 * t.share).toFixed(1) + ' % of the skin of the face and ears changed colour with the dye');
  clean(pg); await pg.context().close();
});

test('CA-8: a pass of dye can be undone: no dyed hair is left and the screen is as before; after a pass of dye and then a cut, one undo brings the cut back and the dye stays', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl;
  await take(pg, 'dye'); await pick(pg, PINK);
  const before = await picture(pg, m.on);
  assert.ok(await P(pg, () => document.getElementById('undo').disabled), 'undo is on before anything was done');
  await swipe(pg, m.pass, 12);
  assert.ok(!await P(pg, () => document.getElementById('undo').disabled), 'undo is off after a pass of dye');
  assert.equal(await S(pg, 'undoable'), 1, 'a pass of dye is not one gesture to undo');
  await pg.click('#undo'); await settled(pg);
  assert.equal(await dyed(pg), 0, 'undo left dyed hair');
  assert.ok(await picture(pg, m.on) === before, 'after undo the hair is not on the screen as it was');
  await swipe(pg, m.pass, 12);
  const kept = await dyed(pg), whole = await count(pg);
  await away(pg); await take(pg, 'clipper');
  await swipe(pg, m.cut, 12);
  assert.ok(await count(pg) < whole - 200, 'the clipper cut nothing');
  await pg.click('#undo'); await settled(pg);
  assert.equal(await count(pg), whole, 'undo did not bring the cut hair back');
  assert.equal(await dyed(pg), kept, 'undo of the cut changed the dye');
  clean(pg); await pg.context().close();
});

test('CA-9: dyed hair that the clipper cuts falls with the colour of the dye, the hair behind and the hair in front', async () => {
  for (const who of ['girl', 'boy']) {                     // what falls of her hair is mostly the hair behind; his is all hair in front
    const pg = await chairQuiet(who), m = PART[who];
    await take(pg, 'dye'); await pick(pg, PINK);
    for (const pass of m.paint) await swipe(pg, pass, 14);
    assert.ok(await dyed(pg, m.low) > 300, who + ': the hair below the cut was not dyed: ' + await dyed(pg, m.low));
    await away(pg); await take(pg, 'clipper');
    await press(pg, m.cut, 12);
    const fall = await P(pg, () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
      let all = 0, pink = 0;
      document.querySelectorAll('#client canvas.fx').forEach(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; all++; if (d[i] > d[i + 1] + 50 && d[i + 2] > d[i + 1] + 20) pink++; } });
      done({ all, pink });
    }))));
    await pg.mouse.up(); await settled(pg);
    assert.ok(fall.all > 2000, who + ': no hair was falling: ' + fall.all);
    assert.ok(fall.pink > fall.all * 0.5, who + ': the hair that falls is not of the colour of the dye: ' + fall.pink + ' of ' + fall.all + ' points');
    clean(pg); await pg.context().close();
  }
});

test('CA-10: dyed hair that was cut grows back dyed with the tonic; the reveal shows the dye; a client who sits down again has no dyed hair', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl, d = await DATA(pg), pink = tone(rgb(d.dyes.filter(c => c.id === PINK)[0].color));
  await take(pg, 'dye'); await pick(pg, PINK);
  const natural = await seen(pg, m.low);
  for (const pass of m.paint) await swipe(pg, pass, 14);
  const whole = await count(pg, m.low);
  await away(pg); await take(pg, 'clipper'); await swipe(pg, m.cut, 12);
  assert.ok(await count(pg, m.low) < whole * 0.2, 'the clipper left the hair below the cut: ' + await count(pg, m.low) + ' of ' + whole);
  await away(pg); await take(pg, 'tonic');
  for (let i = 0; i < 40 && await count(pg, m.low) < whole * 0.95; i++) await swipe(pg, [[360, 470], [360, 700]], 10);
  assert.ok(await count(pg, m.low) >= whole * 0.95, 'the tonic did not grow the hair back: ' + await count(pg, m.low) + ' of ' + whole);
  let on = await seen(pg, m.low);
  assert.ok(apart(tone(on), pink) <= NEAR && vivid(on) >= 60, 'the hair did not grow back dyed: tone ' + tone(on).toFixed(0) + ', vivid ' + vivid(on).toFixed(0));
  await away(pg); await pg.click('#done');
  await pg.waitForFunction(() => window.__studio.screen() === 'reveal'); await still(pg);
  on = await seen(pg, m.low);
  assert.ok(apart(tone(on), pink) <= NEAR && vivid(on) >= 60, 'the reveal does not show the dye: tone ' + tone(on).toFixed(0) + ', vivid ' + vivid(on).toFixed(0));
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="girl"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
  assert.equal(await dyed(pg), 0, 'the client who sat down again has dyed hair');
  await take(pg, 'dye');
  on = await seen(pg, m.low);
  assert.ok(Math.abs(on.r - natural.r) + Math.abs(on.g - natural.g) + Math.abs(on.b - natural.b) < 3, 'the client who sat down again does not have the colour she came with');
  clean(pg); await pg.context().close();
});

test('CA-11: dyeing hair plays the sound of the dye, at most once every 350 ms; the dye passed where there is no hair, or where the hair was cut, plays nothing and changes nothing', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl;
  await take(pg, 'dye'); await pick(pg, PINK);
  const before = await picture(pg, m.face), n0 = (await heard(pg)).length;
  await swipe(pg, m.off, 12);
  assert.deepEqual((await heard(pg)).slice(n0), [], 'the dye sounded where there is no hair');
  assert.equal(await dyed(pg), 0, 'the dye beside the hair left dyed hair');
  assert.equal(await S(pg, 'undoable'), 0, 'a pass beside the hair is a gesture to undo');
  assert.ok(await picture(pg, m.face) === before, 'the dye beside the hair changed the screen');
  const t0 = Date.now();
  for (let i = 0; i < 3; i++) await swipe(pg, i % 2 ? m.pass.slice().reverse() : m.pass, 30);
  const ms = Date.now() - t0, got = (await heard(pg)).slice(n0);
  assert.ok(got.length >= 1 && got.every(s => s === 'cream-plop'), 'dyeing hair did not play the sound of the dye: ' + got);
  assert.ok(got.length <= Math.floor(ms / 350) + 1, got.length + ' sounds of the dye in ' + ms + ' ms');
  await away(pg); await take(pg, 'clipper'); await press(pg, m.cut, 12); await pg.mouse.up(); await settled(pg);   // where the hair was cut there is no hair to dye
  await away(pg); await take(pg, 'dye');
  const n1 = (await heard(pg)).length, steps = await S(pg, 'undoable'), had = await dyed(pg), gap = [300, 520, 420, 700], bare = await picture(pg, gap);
  await swipe(pg, [[360, 560], [360, 660]], 12);
  assert.deepEqual((await heard(pg)).slice(n1), [], 'the dye sounded where the hair was cut');
  assert.equal(await dyed(pg), had, 'the dye where the hair was cut left dyed hair');
  assert.equal(await S(pg, 'undoable'), steps, 'a pass of dye where the hair was cut is a gesture to undo');
  assert.ok(await picture(pg, gap) === bare, 'the dye where the hair was cut changed the screen');
  clean(pg); await pg.context().close();
});

test('CA-11: the dye passed where a lock fell because nothing held it any more plays nothing, changes nothing and is no gesture to undo', async () => {
  const pg = await chairQuiet('girl'), gone = [400, 560, 460, 860];
  await take(pg, 'clipper'); await press(pg, [[215, 480], [370, 480]], 12); await pg.mouse.up(); await settled(pg);
  assert.equal(await P(pg, b => window.__studio.count.apply(null, b), gone), 0, 'the lock beside the neck did not fall with the cut');
  await away(pg); await take(pg, 'dye'); await pick(pg, PINK);
  const n = (await heard(pg)).length, steps = await S(pg, 'undoable'), had = await dyed(pg), box = [380, 540, 480, 880], bare = await picture(pg, box);
  await swipe(pg, [[420, 570], [420, 800]], 12);
  assert.deepEqual((await heard(pg)).slice(n), [], 'the dye sounded where the lock had fallen');
  assert.equal(await dyed(pg), had, 'the dye where the lock had fallen left dyed hair');
  assert.equal(await S(pg, 'undoable'), steps, 'a pass of dye where the lock had fallen is a gesture to undo');
  assert.ok(await picture(pg, box) === bare, 'the dye where the lock had fallen changed the screen');
  clean(pg); await pg.context().close();
});

test('CA-12: with the dye in the hand, the brush is seen at the finger and its tip is of the colour chosen', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl, d = await DATA(pg);
  await take(pg, 'dye');
  for (const id of [d.dyes[0].id, d.dyes[5].id]) {
    await pick(pg, id);
    await press(pg, m.pass, 6);
    const got = await P(pg, () => { const h = document.getElementById('hand'), f = h.querySelector('.fig.dye'), tip = f && f.querySelector('.tip'), r = f ? f.getBoundingClientRect() : { width: 0, height: 0 };
      const others = [].filter.call(h.querySelectorAll('.fig'), e => e !== f && getComputedStyle(e).display !== 'none').length;
      return { tool: h.getAttribute('data-tool'), hidden: h.hidden, w: r.width, h: r.height, others, tip: tip ? getComputedStyle(tip).fill : '' }; });
    await pg.mouse.up(); await settled(pg);
    const c = rgb(d.dyes.filter(x => x.id === id)[0].color);
    assert.ok(got.tool === 'dye' && !got.hidden && got.w >= 40 && got.h >= 40 && !got.others, 'the brush is not seen at the finger: ' + JSON.stringify(got));
    assert.equal(got.tip.replace(/\s/g, ''), 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')', id + ': the tip of the brush is not of the colour chosen');
  }
  clean(pg); await pg.context().close();
});

test('CA-13: on a processor six times slower, with three colours on the hair, a move of the finger with the dye takes less than 8 ms of work, and the first one, which paints the whole round under the finger, less than 16; cutting dyed hair costs at most 3 ms a move more than cutting the same hair without dye', async () => {
  const lines = [[[240, 300], [420, 300]], [[240, 380], [420, 380]], [[240, 460], [420, 460]], [[240, 540], [420, 540]]];
  const cost = async (pg, f) => { const b = await S(pg, 'stats'); await f(); const a = await S(pg, 'stats'); return { moves: a.moves - b.moves, mean: (a.work - b.work) / (a.moves - b.moves) }; };
  const slow = async pg => { const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); };
  const plain = await chair('girl'); await slow(plain); await take(plain, 'scissors');
  const bare = await cost(plain, async () => { for (const l of lines) await swipe(plain, l, 20); });
  await plain.context().close();
  const pg = await chair('girl'), m = PART.girl, d = await DATA(pg); await slow(pg);
  await take(pg, 'dye');
  const first = await cost(pg, () => swipe(pg, [m.pass[0], [m.pass[0][0] + 6, m.pass[0][1] + 2]], 1));
  assert.ok(await dyed(pg) > 0, 'the first move dyed nothing');
  assert.ok(first.moves <= 3 && first.mean < 16, 'dye: ' + first.mean.toFixed(2) + ' ms of work in the first move (' + first.moves + ' moves)');
  for (const [i, id] of [d.dyes[0].id, d.dyes[3].id, d.dyes[5].id].entries()) { await pick(pg, id); for (const y of [300, 380, 460, 540]) await swipe(pg, [[240 + 60 * i, y - 30], [300 + 60 * i, y + 30]], 6); }
  await pick(pg, d.dyes[6].id);
  const dye = await cost(pg, async () => { for (let i = 0; i < 4; i++) await swipe(pg, i % 2 ? lines[i].slice().reverse() : lines[i], 20); });
  assert.ok(dye.moves >= 60, 'dye: only ' + dye.moves + ' moves were measured');
  assert.ok(dye.mean < 8, 'dye: ' + dye.mean.toFixed(2) + ' ms of work in a move');
  await pg.click('#undo'); await pg.click('#undo'); await pg.click('#undo'); await pg.click('#undo'); await settled(pg);   // the four last passes: the three colours stay
  assert.ok(await dyed(pg) > 500, 'the three colours are not on the hair');
  await away(pg); await take(pg, 'scissors');
  const cut = await cost(pg, async () => { for (const l of lines) await swipe(pg, l, 20); });
  assert.ok(cut.moves >= 60 && bare.moves >= 60, 'cut: only ' + cut.moves + ' and ' + bare.moves + ' moves were measured');
  assert.ok(cut.mean < bare.mean + 3, 'cutting dyed hair: ' + cut.mean.toFixed(2) + ' ms of work in a move; without dye, ' + bare.mean.toFixed(2));
  clean(pg); await pg.context().close();
});

test('CA-14: on the smallest upright and lying phones, in the three languages, with the dye in the hand the 8 buttons of colour, put away and undo are whole on the screen, none over another, each colour 40 points or more, and the hair is whole above them', async () => {
  for (const [w, h] of SIZES) for (const l of ['pt', 'en', 'es']) {
    const pg = await chair('girl', Object.assign({ viewport: { width: w, height: h } }, lang(l)));
    await take(pg, 'dye');
    const got = await P(pg, () => {
      const seen = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
      const list = [].filter.call(document.querySelectorAll('.swatch, #putaway, #undo'), seen).map(e => { const b = e.getBoundingClientRect(); return { id: e.id || e.getAttribute('data-dye'), dye: e.classList.contains('swatch'), x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; });
      return { list, w: innerWidth, h: innerHeight, low: window.__studio.at(520, 880).y, top: window.__studio.at(520, 60).y };
    });
    const where = w + '×' + h + ' ' + l + ': ';
    assert.equal(got.list.length, 10, where + 'buttons in sight: ' + got.list.map(b => b.id));
    for (const b of got.list) {
      assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= got.w + 0.5 && b.y1 <= got.h + 0.5, where + b.id + ' is not whole on the screen');
      if (b.dye) assert.ok(b.x1 - b.x0 >= 40 && b.y1 - b.y0 >= 40, where + b.id + ' is ' + (b.x1 - b.x0).toFixed(0) + '×' + (b.y1 - b.y0).toFixed(0));
    }
    for (let i = 0; i < got.list.length; i++) for (let j = i + 1; j < got.list.length; j++) { const a = got.list[i], b = got.list[j];
      assert.ok(a.x1 <= b.x0 + 0.5 || b.x1 <= a.x0 + 0.5 || a.y1 <= b.y0 + 0.5 || b.y1 <= a.y0 + 0.5, where + a.id + ' is over ' + b.id); }
    const roof = Math.min.apply(null, got.list.map(b => b.y0));
    assert.ok(got.low <= roof + 0.5, where + 'the end of the hair is under the buttons: ' + got.low.toFixed(0) + ' > ' + roof.toFixed(0));
    assert.ok(got.top >= 0, where + 'the top of the hair is off the screen');
    clean(pg); await pg.context().close();
  }
});

// ---------- found by eye with the code done, before the review: each one a test that fails first ----------

// of the points of two pictures of the same place, the share whose colour is clearly another
const moved = (pg, before, after) => P(pg, async ([before, after]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(before), b = await px(after); let n = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++;
  return n / (a.length / 4);
}, [before, after]);
// the light of each row of points of a picture, less the light of the row in the middle of them all
const rows = (pg, png) => P(pg, async png => {
  const img = await createImageBitmap(new Blob([Uint8Array.from(atob(png), ch => ch.charCodeAt(0))], { type: 'image/png' }));
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, out = [];
  for (let y = 0; y < c.height; y++) { let s = 0; for (let i = y * c.width * 4, e = i + c.width * 4; i < e; i += 4) s += d[i] + d[i + 1] + d[i + 2]; out.push(s / (3 * c.width)); }
  const mid = out.slice().sort((p, q) => p - q)[out.length >> 1];
  return out.map(v => v - mid);
}, png);
const EARS = [[352, 384, 384, 432], [650, 384, 682, 432]];                  // inside each ear of the girl
const RIMS = [[347, 390, 352, 420], [683, 388, 688, 418]];                  // just inside the line of each ear, on its outer side
const EDGE = { pass: [[[665, 420], [665, 600]], [[695, 420], [695, 600]]], see: [662, 462, 698, 540] };   // a lock of hers where the hair in front ends over the hair behind

test('CA-15: the dye passed over the ears of the girl leaves the ears as they were: they are in the painting of the hair, and they are not hair', async () => {
  const pg = await chairQuiet('girl');
  await take(pg, 'dye'); await pick(pg, PINK);
  const before = [];
  for (const box of EARS.concat(RIMS)) before.push(await picture(pg, box));
  for (const pass of [[[350, 340], [350, 470]], [[690, 340], [690, 470]]]) await swipe(pg, pass, 12);
  assert.ok(await dyed(pg) > 300, 'the passes dyed no hair: ' + await dyed(pg));
  for (let i = 0; i < EARS.length; i++) {
    const share = await moved(pg, before[i], await picture(pg, EARS[i]));
    assert.ok(share < 0.03, (100 * share).toFixed(0) + ' % of ear ' + (i + 1) + ' changed colour with the dye');
  }
  for (let i = 0; i < RIMS.length; i++) {                  // the dye ends at the line of the ear, point by point, not by the cell
    const share = await moved(pg, before[EARS.length + i], await picture(pg, RIMS[i]));
    assert.ok(share < 0.005, (100 * share).toFixed(1) + ' % of the rim of ear ' + (i + 1) + ' changed colour with the dye');
  }
  clean(pg); await pg.context().close();
});

test('CA-16: where the hair in front ends over the hair behind, dyed hair has no dark stripe that the hair did not have', async () => {
  const pg = await chairQuiet('girl');
  await take(pg, 'dye'); await pick(pg, PINK);
  const plain = await rows(pg, await picture(pg, EDGE.see));
  for (const pass of EDGE.pass) await swipe(pg, pass, 14);
  assert.ok(await dyed(pg, EDGE.see) > 100, 'the passes dyed no hair there: ' + await dyed(pg, EDGE.see));
  const pink = await rows(pg, await picture(pg, EDGE.see));
  let worst = 0;
  for (let y = 0; y < plain.length; y++) worst = Math.max(worst, plain[y] - pink[y]);
  assert.ok(worst < 3, 'a row of the dyed hair is ' + worst.toFixed(1) + ' darker, against the rows around it, than it was without dye');
  clean(pg); await pg.context().close();
});

// the share of the points of a picture with the brown of her hair (darker than her skin, and more red than blue)
const brown = (pg, png) => P(pg, async data => {
  const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] < 150 && d[i] > d[i + 2] + 8) n++;
  return n / (d.length / 4);
}, png);

test('CA-67: all the hair of the girl dyed blue, no brown is left between the ears and the chin nor at the temples, on both sides', async () => {
  const pg = await chairQuiet('girl'), gaps = [[372, 458, 404, 500], [628, 458, 664, 500], [394, 272, 404, 298], [625, 272, 640, 296]];
  await take(pg, 'dye'); await pick(pg, 'blue');
  for (const box of gaps) assert.ok(await brown(pg, await picture(pg, box)) > 0.3, 'no brown hair at ' + box + ' before the dye: the test looks at the wrong place');
  for (let y = 80; y <= 920; y += 60) await swipe(pg, [[300, y], [740, y]], 16);
  const left = [];
  for (const box of gaps) { const v = await brown(pg, await picture(pg, box)); if (v >= 0.03) left.push((100 * v).toFixed(0) + ' % at ' + box); }
  assert.deepEqual(left, [], 'brown with all the hair dyed');
  clean(pg); await pg.context().close();
});

// how many points of a picture were skin before (light, more red than green, more green than blue) and have another colour after
const stained = (pg, a, b) => P(pg, async pair => {
  const [m, n] = await Promise.all(pair.map(async data => {
    const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height).data;
  }));
  let skin = 0, off = 0;
  for (let i = 0; i < m.length; i += 4) if (m[i] > 165 && m[i] > m[i + 1] + 25 && m[i + 1] > m[i + 2]) { skin++; if (Math.abs(m[i] - n[i]) + Math.abs(m[i + 1] - n[i + 1]) + Math.abs(m[i + 2] - n[i + 2]) > 30) off++; }
  return { skin, off };
}, [a, b]);

test('CA-69: all the hair of the girl dyed blue, the skin of her jaw, of her chin and of her neck is as it was, on both sides', async () => {
  const pg = await chairQuiet('girl'), jaws = [[600, 440, 652, 508], [384, 440, 436, 508], [436, 490, 600, 640]], before = [];
  await take(pg, 'dye'); await pick(pg, 'blue');
  for (const box of jaws) before.push(await picture(pg, box));
  for (let y = 80; y <= 920; y += 60) await swipe(pg, [[300, y], [740, y]], 16);
  const seen = [];
  for (let i = 0; i < jaws.length; i++) seen.push(await stained(pg, before[i], await picture(pg, jaws[i])));
  for (const v of seen) assert.ok(v.skin > 300, 'there is no skin there: the test looks at the wrong place: ' + JSON.stringify(seen));
  for (const v of seen) assert.ok(v.off <= v.skin * 0.005, 'the dye is on her skin: ' + JSON.stringify(seen));
  clean(pg); await pg.context().close();
});
