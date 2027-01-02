// The screen of the host phone, in a browser with a made-up app behind it (spec docs/specs/modo-servidor.md, RN-8, RN-11, CA-6).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '../..'), host = path.join(__dirname, '../app/src/main/assets/host'), jsQR = require(path.join(root, 'libs/jsQR.js'));
const NET = { on: 1, step: 'on', name: 'AndroidShare_4821', password: 'sítio;1234', address: 'http://192.168.43.1:8080/', battery: 80 };
let browser, blank; test.before(async () => { browser = await chromium.launch(); blank = await browser.newPage(); }); test.after(async () => { if (browser) await browser.close(); });
async function open(lang, state) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, locale: lang }), pg = await ctx.newPage(); pg.errors = []; pg.on('pageerror', (e) => pg.errors.push(e.message));
  await pg.addInitScript((s) => { window.state = s; window.calls = []; window.Host = { state: () => JSON.stringify(window.state), start: () => window.calls.push('start'), stop: () => window.calls.push('stop'), play: () => window.calls.push('play') }; }, state);
  await ctx.route('http://host/**', (r) => { const n = new URL(r.request().url()).pathname.slice(1) || 'index.html', f = n === 'qrcode.js' ? path.join(root, 'libs/qrcode.js') : path.join(host, n); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: n.endsWith('.js') ? 'text/javascript' : n.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }) : r.fulfill({ status: 404 }); });
  await pg.goto('http://host/index.html'); await pg.waitForFunction((s) => document.body.getAttribute('data-step') === s, state.step); return pg;
}
// what is on the screen, read as a camera would
async function codes(pg) {
  const out = []; for (const q of await pg.locator('canvas.qr:visible').all()) { const b64 = (await q.screenshot()).toString('base64');
    // the picture is opened in an empty page: the page of the app takes nothing from outside (its CSP)
    const px = await blank.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: [...g.getImageData(0, 0, i.width, i.height).data] }; }, b64);
    const got = jsQR(new Uint8ClampedArray(px.d), px.w, px.h); out.push(got ? Buffer.from(got.binaryData).toString('utf8') : null); } return out;
}
const STATES = { off: { step: 'off' }, starting: { step: 'starting' }, on: NET, outside: { step: 'on', name: '', password: '', address: 'http://192.168.0.7:8080/', battery: 80 }, error: { step: 'error', error: 'no-network' }, denied: { step: 'error', error: 'permission', detail: 'java.lang.SecurityException: Location mode is not enabled. | Android 11 | samsung SM-A125M | wlan0=192.168.0.7 rmnet_data0=10.20.30.40' } };
const WORDS = { 'pt-BR': /Ligar|Ligando|Wi-Fi/, 'en-US': /Turn on|Turning on|Wi-Fi/, 'es-ES': /Encender|Encendiendo|wifi/i };

for (const lang of Object.keys(WORDS)) test('CA-6 ' + lang + ': every state fits a small phone, has at most two buttons, and the codes on the screen are read', async () => {
  for (const [name, state] of Object.entries(STATES)) {
    const pg = await open(lang, state);
    const m = await pg.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, text: document.body.innerText, buttons: [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.getBoundingClientRect().height),
      cut: [...document.querySelectorAll('button, p, h1, h2, b')].filter((e) => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1) && getComputedStyle(e).display !== 'inline').map((e) => e.innerText) }));
    assert.ok(m.wide <= 0, name + ' is wider than the screen'); assert.deepStrictEqual(m.cut, [], name); assert.ok(m.buttons.length <= 2, name + ': ' + m.buttons.length + ' buttons'); assert.ok(m.buttons.every((h) => h >= 48), name + ': small button');
    assert.match(m.text, WORDS[lang], name + ': ' + m.text); assert.ok(!/undefined|null/.test(m.text), name);
    const got = await codes(pg);
    if (name === 'on') { assert.deepStrictEqual(got, ['WIFI:T:WPA;S:AndroidShare_4821;P:sítio\\;1234;;', NET.address]); assert.ok(m.text.includes(NET.name) && m.text.includes(NET.password), 'the name and the password can be typed too'); }
    else if (name === 'outside') assert.deepStrictEqual(got, ['http://192.168.0.7:8080/']); else assert.deepStrictEqual(got, []);
    if (name === 'on') assert.match(m.text, /sem internet|no internet|sin internet/i, 'what to do when the phone of a guest complains that there is no internet');
    if (state.detail) assert.ok(m.text.includes(state.detail), 'the cause is on the screen');
    if (state.address) assert.ok(m.text.includes(state.address.replace(/^http:\/\/|\/$/g, '')), 'the address can be typed too');
    assert.deepStrictEqual(pg.errors, []); await pg.context().close();
  }
});

test('CA-6 the buttons call the app, the screen follows it, and a low battery is said', async () => {
  const pg = await open('pt-BR', { step: 'off' }); await pg.click('#start'); assert.deepStrictEqual(await pg.evaluate(() => window.calls), ['start']);
  await pg.evaluate((s) => { window.state = s; }, NET); await pg.waitForFunction(() => document.body.getAttribute('data-step') === 'on');
  assert.ok(!(await pg.isVisible('#battery'))); await pg.evaluate(() => { window.state = Object.assign({}, window.state, { battery: 20 }); }); await pg.waitForTimeout(1200); assert.ok(!(await pg.isVisible('#battery')), 'from 20 on nothing is said'); await pg.evaluate(() => { window.state = Object.assign({}, window.state, { battery: 19 }); }); await pg.waitForSelector('#battery:visible', { timeout: 3000 }); assert.match(await pg.innerText('#battery'), /19/);
  await pg.click('#play'); await pg.click('#stop'); assert.deepStrictEqual(await pg.evaluate(() => window.calls), ['start', 'play', 'stop']); await pg.context().close();
});
