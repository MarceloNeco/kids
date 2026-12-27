// Hair proof, the page in Chromium (spec docs/specs/estudio-prova-do-cabelo.md, CA-8 to CA-15).
// Run: node --test prova-cabelo/teste/page.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
let server, browser, base;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/prova-cabelo/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, hasTouch: !!opts.touch, locale: 'pt-BR' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  await pg.goto(base + '?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__proof && window.__proof.ready, null, { timeout: 15000 });
  pg.errors = errors; pg.outside = outside;
  return pg;
}
const P = (pg, f, a) => pg.evaluate(f, a);
const still = pg => pg.waitForFunction(() => !window.__proof.moving(), null, { timeout: 30000 });
const at = (pg, x, y) => P(pg, ([ux, uy]) => window.__proof.at(ux, uy), [x, y]);   // stage units -> page pixels
async function drag(pg, from, to, steps = 12) {
  const a = await at(pg, from[0], from[1]), b = await at(pg, to[0], to[1]);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps }); await pg.mouse.up();
}
function inside(box, vp) { return box && box.x >= 0 && box.y >= 0 && box.x + box.width <= vp.width + 0.5 && box.y + box.height <= vp.height + 0.5 && box.width >= 40 && box.height >= 40; }

test('CA-8: nothing scrolls; the drawer shows the four tools and Undo whole; the hair is painted', { timeout: 120000 }, async () => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1024, height: 600 }, { width: 1280, height: 800 }]) {
    const pg = await open({ viewport }); const tag = viewport.width + 'x' + viewport.height;
    const size = await P(pg, () => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth }));
    assert.ok(size.h <= viewport.height && size.w <= viewport.width, tag + ': the page scrolls ' + JSON.stringify(size));
    for (const sel of ['[data-tool="comb"]', '[data-tool="scissors"]', '[data-tool="water"]', '[data-tool="tonic"]', '#undo']) {
      assert.ok(inside(await pg.locator(sel).boundingBox(), viewport), tag + ': ' + sel + ' is not whole on the screen');
    }
    const stage = await pg.locator('#stage').boundingBox();
    assert.ok(stage.height >= viewport.height * 0.5, tag + ': the stage is only ' + Math.round(stage.height) + ' px tall');
    const painted = await P(pg, () => { let n = 0; for (const c of document.querySelectorAll('#stage canvas.hair')) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) n++; } return n; });
    assert.ok(painted > 200, tag + ': hair not painted (' + painted + ')');
    // the person is one piece: the neck goes up into the head and down into the shirt (owner, 27 Dec 2026)
    const body = await P(pg, () => { const b = s => document.querySelector('#head .face .' + s).getBoundingClientRect(); return { neck: b('neck'), skin: b('skin'), shirt: b('shirt') }; });
    assert.ok(body.neck.top < body.skin.bottom - body.skin.height * 0.1, tag + ': the head is apart from the neck');
    assert.ok(body.neck.bottom > body.shirt.top + 2, tag + ': the neck is apart from the shirt');
    assert.ok(Math.abs((body.neck.left + body.neck.right) - (body.skin.left + body.skin.right)) < 2, tag + ': neck and head are not on the same axis');
    await pg.context().close();
  }
});

test('CA-9: picking a tool hides the drawer and grows the stage; stowing brings the drawer back', { timeout: 60000 }, async () => {
  const pg = await open();
  const before = await pg.locator('#head').boundingBox();
  assert.equal(await pg.locator('#stow').isVisible(), false);
  await pg.click('[data-tool="scissors"]');
  await pg.waitForFunction(() => window.__proof.settled());
  assert.equal(await pg.locator('#drawer').isVisible(), false, 'the drawer is still there');
  assert.equal(await pg.locator('#stow').isVisible(), true);
  assert.equal(await pg.locator('#undo').isVisible(), true, 'Undo must stay at hand');
  const grown = await pg.locator('#head').boundingBox();
  assert.ok(grown.width > before.width * 1.15, 'the head did not grow: ' + before.width + ' -> ' + grown.width);
  assert.equal(await P(pg, () => window.__proof.tool()), 'scissors');
  await pg.click('#stow');
  await pg.waitForFunction(() => window.__proof.settled());
  assert.equal(await pg.locator('#drawer').isVisible(), true);
  assert.equal(await pg.locator('#stow').isVisible(), false);
  const back = await pg.locator('#head').boundingBox();
  assert.ok(Math.abs(back.width - before.width) < 1, 'the head did not come back to its size');
  assert.equal(await P(pg, () => window.__proof.tool()), null);
  await pg.context().close();
});

test('CA-10: scissors cut with the mouse and with direct touch only; Undo gives the hair back', { timeout: 60000 }, async () => {
  // mouse
  let pg = await open();
  const total = await P(pg, () => window.__proof.total());
  await pg.click('[data-tool="scissors"]'); await pg.waitForFunction(() => window.__proof.settled());
  await drag(pg, [120, 700], [880, 700]);
  const cut = await P(pg, () => window.__proof.total());
  assert.ok(cut < total * 0.97, 'the mouse did not cut: ' + total + ' -> ' + cut);
  await pg.click('#undo');
  assert.equal(await P(pg, () => window.__proof.total()), total, 'Undo did not give the hair back');
  // without a tool in hand, dragging over the hair cuts nothing
  await pg.click('#stow'); await pg.waitForFunction(() => window.__proof.settled());
  await drag(pg, [120, 700], [880, 700]);
  assert.equal(await P(pg, () => window.__proof.total()), total, 'cut without a tool in hand');
  await pg.context().close();
  // direct touch events only (old tablets): no pointer event is sent
  pg = await open({ touch: true });
  await pg.tap('[data-tool="scissors"]'); await pg.waitForFunction(() => window.__proof.settled());
  const a = await at(pg, 120, 700), b = await at(pg, 880, 700);
  await P(pg, ([a, b]) => {
    const el = document.getElementById('stage');
    const fire = (type, x, y) => { const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
    fire('touchstart', a.x, a.y);
    for (let i = 1; i <= 10; i++) fire('touchmove', a.x + (b.x - a.x) * i / 10, a.y + (b.y - a.y) * i / 10);
    fire('touchend', b.x, b.y);
  }, [a, b]);
  const touched = await P(pg, () => window.__proof.total());
  assert.ok(touched < total * 0.97, 'direct touch did not cut: ' + total + ' -> ' + touched);
  await pg.context().close();
});

test('CA-11: standing still, nothing is painted again', { timeout: 60000 }, async () => {
  const pg = await open(); await still(pg);
  const a = await P(pg, () => window.__proof.stats());
  await pg.waitForTimeout(1000);
  const b = await P(pg, () => window.__proof.stats());
  assert.equal(b.renders, a.renders, 'painted while standing still');
  assert.ok(b.frames > a.frames + 20, 'the page clock stopped: ' + a.frames + ' -> ' + b.frames);
  await pg.context().close();
});

test('CA-12: combing one side paints fewer strands than the whole; the page neither scrolls nor zooms', { timeout: 60000 }, async () => {
  const pg = await open(); await still(pg);
  await pg.click('[data-tool="comb"]'); await pg.waitForFunction(() => window.__proof.settled()); await still(pg);
  const a = await P(pg, () => window.__proof.stats());
  const aim = await P(pg, () => window.__proof.turned());
  await drag(pg, [760, 620], [900, 700], 8);
  await still(pg);
  const b = await P(pg, () => window.__proof.stats());
  assert.ok(await P(pg, () => window.__proof.turned()) > aim, 'the comb turned no strand');
  assert.ok(b.renders > a.renders, 'nothing was painted');
  const each = (b.drawn - a.drawn) / (b.renders - a.renders);
  assert.ok(each < b.strands * 0.7, 'painted ' + Math.round(each) + ' strands a frame, of ' + b.strands);
  const view = await P(pg, () => ({ x: window.scrollX, y: window.scrollY, scale: window.visualViewport ? window.visualViewport.scale : 1 }));
  assert.deepEqual(view, { x: 0, y: 0, scale: 1 });
  assert.equal(await P(pg, () => getComputedStyle(document.getElementById('stage')).touchAction), 'none');
  await pg.context().close();
});

test('CA-13 and CA-15: the owner panel changes the hair and Measure leaves a line; the work of the program fits the budget', { timeout: 180000 }, async () => {
  const pg = await open();
  await pg.click('#gear');
  for (const type of ['liso', 'crespo']) {
    await pg.click('[data-type="' + type + '"]'); await pg.click('[data-count="160"]');
    await pg.click('#measure');
    await pg.waitForFunction(() => !window.__proof.measuring(), null, { timeout: 60000 });
    const r = await P(pg, () => window.__proof.results().slice(-1)[0]);
    assert.equal(r.type, type); assert.equal(r.count, 160);
    assert.ok(r.fps > 0 && r.worst > 0 && r.frames > 20, JSON.stringify(r));
    assert.ok(r.work <= 8, type + ': ' + r.work.toFixed(1) + ' ms of work a frame (limit 8)');
    assert.ok(r.changed > 0, 'the script moved no hair');
  }
  await pg.click('[data-count="320"]');
  assert.equal(await P(pg, () => window.__proof.stats().strands), 320);
  assert.equal(await P(pg, () => window.__proof.stats().type), 'crespo');
  await pg.click('#measure');
  await pg.waitForFunction(() => !window.__proof.measuring(), null, { timeout: 60000 });
  const lines = await pg.locator('#results li').allTextContents();
  assert.equal(lines.length, 3);
  assert.match(lines[2], /320/);
  assert.match(lines[2], /\d+ ?ms/);
  await pg.click('#light');
  assert.equal(await P(pg, () => window.__proof.stats().dpr), 1);
  await pg.context().close();
});

test('CA-14: three languages; no error, no security policy violation, nothing asked outside the site', { timeout: 60000 }, async () => {
  const names = {};
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await open({ query: '&idioma=' + lang });
    names[lang] = (await pg.locator('[data-tool="scissors"]').textContent()).trim();
    assert.equal(await P(pg, () => document.documentElement.lang.slice(0, 2)), lang);
    await pg.click('[data-tool="water"]'); await pg.waitForFunction(() => window.__proof.settled());
    await drag(pg, [300, 400], [700, 420]);
    await pg.click('#stow');
    assert.deepEqual(pg.errors, [], lang + ': errors');
    assert.deepEqual(await P(pg, () => window.__csp), [], lang + ': security policy');
    assert.deepEqual(pg.outside, [], lang + ': asked outside the site');
    await pg.context().close();
  }
  assert.match(names.pt, /Tesoura/); assert.match(names.en, /Scissors/); assert.match(names.es, /Tijeras/);
});
