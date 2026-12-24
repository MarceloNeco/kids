// Meu Pequeno Amiguinho 3D: the buddy never disappears while it changes. The screen is filmed, on a slow device, and every frame is measured. Spec: docs/specs/amiguinho-3d.md (CA-9, CA-10).
// From the root: node --test meu-amiguinho-3d/teste/flicker.test.js
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser; before(async () => { srv = await start(); browser = await chromium.launch(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
// (green stage, so that light fur is measured too; the eyes are left out: they were what stayed on the screen in the owner's video)
const VIEW = { width: 1024, height: 600 }, wait = ms => new Promise(r => setTimeout(r, ms));
async function open() {
  const c = await browser.newContext({ viewport: VIEW }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  await p.goto(srv.url + '?teste'); await p.waitForFunction(() => window.AmiguinhoDebug); await p.addStyleTag({ content: '.fala, .ma-olho { display: none !important; } #palco { background: #0a5 !important; }' });
  await p.click('#btCriar'); await p.click('[data-base="ovelha"]'); await p.evaluate(() => AmiguinhoArte.settled()); await wait(600); return p;
}
// films what happens during act() and gives back, for each frame, how much of the buddy is on the stage (1 = as at rest)
async function film(p, act, rate = 4) {
  const box = await p.evaluate(() => { const r = document.getElementById('pelucia').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); });
  await p.addStyleTag({ content: 'body.bare #pelucia { visibility: hidden; }' }); await p.evaluate(() => document.body.classList.add('bare')); const bare = (await p.screenshot()).toString('base64'); await p.evaluate(() => document.body.classList.remove('bare')); const rest = (await p.screenshot()).toString('base64');
  const cdp = await p.context().newCDPSession(p), frames = []; cdp.on('Page.screencastFrame', f => { frames.push(f.data); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate }); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 512, maxHeight: 300, everyNthFrame: 1 });
  await act(); await wait(1200); await cdp.send('Page.stopScreencast'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  if (process.env.FRAMES) frames.forEach((f, i) => require('fs').writeFileSync(process.env.FRAMES + '/' + String(i).padStart(4, '0') + '.jpg', Buffer.from(f, 'base64')));
  const q = await browser.newPage(), out = await q.evaluate(async ([bare, rest, frames, b, W]) => {
    const px = async d => { const i = new Image(); i.src = 'data:image/' + (d.slice(0, 4) === '/9j/' ? 'jpeg' : 'png') + ';base64,' + d; await i.decode(); const k = i.naturalWidth / W, c = document.createElement('canvas'); c.width = 160; c.height = 200; const x = c.getContext('2d'); x.drawImage(i, b[0] * k, b[1] * k, b[2] * k, b[3] * k, 0, 0, 160, 200); return x.getImageData(0, 0, 160, 200).data; };
    const B = await px(bare), ink = d => { let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - B[i]) + Math.abs(d[i + 1] - B[i + 1]) + Math.abs(d[i + 2] - B[i + 2]) > 90) n++; return n; }, full = ink(await px(rest)), all = []; for (const f of frames) all.push(ink(await px(f)) / full); return all;
  }, [bare, rest, frames, box, VIEW.width]); await q.close(); return out;
}
async function drag(p, sel, steps = 40) { const r = await p.locator(sel).boundingBox(), y = r.y + r.height / 2; await p.mouse.move(r.x + r.width / 2, y); await p.mouse.down(); for (let i = 0; i <= steps; i++) { await p.mouse.move(r.x + r.width * (0.5 + 0.45 * Math.sin(i / steps * Math.PI * 2)), y); await wait(50); } await p.mouse.up(); }
const whole = (list, name, min = 0.8) => { assert.ok(list.length >= 5, name + ': only ' + list.length + ' frames filmed'); const low = Math.min(...list); assert.ok(low >= min, name + ': the buddy went down to ' + Math.round(low * 100) + '% in ' + list.filter(v => v < min).length + ' of ' + list.length + ' frames'); };
test('CA-9 dragging the lighter/darker bar never makes the buddy disappear, and the colour follows the finger', { timeout: 180000 }, async () => {
  const p = await open(); await p.click('#btProximo'); await p.click('[data-pelo="rosa"]'); await p.evaluate(() => AmiguinhoArte.settled()); await wait(500);
  await p.evaluate(() => { window.seen = {}; (function look() { const e = [...document.querySelectorAll('#pelucia image')].find(e => /torso/.test(e.getAttribute('data-k'))); if (e && e.getAttribute('href')) seen[e.getAttribute('data-k').split('~')[3]] = 1; requestAnimationFrame(look); })(); });
  whole(await film(p, () => drag(p, 'input[data-tom="pelo"]')), 'fur bar'); const n = await p.evaluate(() => Object.keys(seen).length); assert.ok(n >= 6, 'only ' + n + ' shades were shown during the drag');
  await p.evaluate(() => AmiguinhoArte.settled()); const end = await p.evaluate(() => { const k = [...document.querySelectorAll('#pelucia image')].map(e => e.getAttribute('data-k')).find(k => /torso/.test(k)).split('~'), c = AmiguinhoArte.furOf(AmiguinhoDebug.amigo()).base; return { size: k[2], shown: k[3].split(';')[0], want: c.slice(1) }; });
  assert.equal(end.size, '', 'the last picture is the sharp one'); assert.equal(end.shown, end.want); assert.deepEqual(p.errors, []); await p.context().close();
});
test('CA-9 every choice of the workshop: the buddy stays until the next one is whole', { timeout: 300000 }, async () => {
  const p = await open(), tap = async (...l) => { for (const s of l) { await p.locator(s).first().click(); await wait(450); } };
  whole(await film(p, () => tap('[data-base="panda"]', '[data-base="leao"]', '[data-base="ovelha"]')), 'animals', 0.6);
  await p.click('#btProximo'); await wait(500); whole(await film(p, () => tap('[data-pelo="azul"]', '[data-pelo="lilas"]', '[data-olhos="verde"]', '[data-bochecha="sardas"]', '[data-pelo="rosa"]')), 'fur, eyes and cheeks');
  await p.evaluate(() => AmiguinhoDebug.encher(70)); whole(await film(p, () => tap('#btProximo', '#btProximo')), 'steps', 0.2);
  await wait(500); whole(await film(p, () => tap('[data-roupa="vestido"]', '[data-cor-roupa]', '[data-cor-roupa]:nth-child(4)')), 'clothes'); whole(await film(p, () => drag(p, 'input[data-tom="roupa"]', 25)), 'clothes bar');
  await p.click('#btProximo'); await wait(500); whole(await film(p, () => tap('#painel [data-acess]', '[data-cor-acess]:nth-child(3)')), 'accessories'); assert.deepEqual(p.errors, []); await p.context().close();
});
test('CA-10 a small picture that is already on the shelf does not blink when something is picked', { timeout: 120000 }, async () => {
  const p = await open(); await p.click('#btProximo'); await p.click('#btProximo'); await p.click('#btProximo'); await p.click('[data-roupa="vestido"]'); await p.evaluate(() => AmiguinhoArte.settled()); await wait(900);
  await p.evaluate(() => { window.gone = 0; window.looks = 0; const list = () => [...document.querySelectorAll('#painel .cabides svg')].filter(s => { const r = s.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; }), old = new Set(list().map(s => s.querySelector('image')).filter(Boolean)); (function look() { looks++; list().forEach(s => { const i = s.querySelector('image'); if (i && !old.has(i)) gone++; }); requestAnimationFrame(look); })(); });
  await p.locator('[data-cor-roupa]').nth(3).click(); await wait(500); await p.locator('[data-roupa]').nth(3).click(); await wait(800); const r = await p.evaluate(() => [gone, looks]); assert.ok(r[1] > 20); assert.equal(r[0], 0, 'pictures of the shelf were made again'); await p.context().close();
});
test('CA-10 a buddy is never shown in pieces: first the whole picture, then it appears', { timeout: 120000 }, async () => {
  const p = await open(); await p.evaluate(() => { window.bits = []; (function look() { document.querySelectorAll('svg.ma-svg').forEach(s => { const l = [...s.querySelectorAll('image[data-k]')], r = s.getBoundingClientRect(); if (!l.length || !r.width || r.right < 0) return; let o = 1, e = l[0]; while (e && e !== document.body) { const c = getComputedStyle(e); o *= +c.opacity; if (c.visibility === 'hidden') o = 0; e = e.parentElement; } const n = l.filter(i => !i.getAttribute('href')).length; if (o > 0.05 && n) bits.push(n + ' of ' + l.length); }); requestAnimationFrame(look); })(); });
  for (const s of ['[data-base="unicornio"]', '#btProximo', '[data-pelo="menta"]', '#btProximo', '#btProximo', '[data-roupa="macacao"]', '#btProximo', '#painel [data-acess]']) { await p.locator(s).first().click(); await wait(350); } await p.evaluate(() => AmiguinhoArte.settled());
  assert.deepEqual([...new Set(await p.evaluate(() => bits))], []); await p.context().close();
});
