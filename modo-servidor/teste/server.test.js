// The server of the host app (spec docs/specs/modo-servidor.md, RN-5, CA-2), the real Java one. No browser.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), net = require('net');
const { start } = require('./server-util.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'host-www-')), www = path.join(dir, 'www');
const big = Buffer.alloc(3e6); for (let i = 0; i < big.length; i++) big[i] = (i * 31 + (i >> 8)) & 255;
let s, base;
test.before(async () => {
  fs.mkdirSync(path.join(www, 'kids/jogo'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'secret.txt'), 'not for guests');
  fs.writeFileSync(path.join(www, 'kids/index.html'), '<title>shelf</title>'); fs.writeFileSync(path.join(www, 'kids/jogo/index.html'), '<title>game</title>');
  fs.writeFileSync(path.join(www, 'kids/jogo/a.mp3'), big); fs.writeFileSync(path.join(www, 'kids/jogo/a.js'), 'var a = 1;'); fs.writeFileSync(path.join(www, 'kids/jogo/vazio.js'), '');
  s = await start(www); base = 'http://127.0.0.1:' + s.port;
});
test.after(() => { if (s) s.stop(); fs.rmSync(dir, { recursive: true, force: true }); });
// the raw request, as typed (fetch tidies the address before it leaves)
const raw = (text) => new Promise((ok, no) => { const c = net.connect(s.port, '127.0.0.1', () => c.write(text)); let t = ''; c.setTimeout(8000, () => { c.destroy(); no(new Error('no answer')); }); c.on('data', (d) => { t += d.toString('latin1'); }); c.on('close', () => ok(t)); c.on('error', () => ok(t)); });
const ask = (p, method) => raw((method || 'GET') + ' ' + p + ' HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n');

test('CA-2 a file, a folder with its page, the address alone, and the kind of each file', async () => {
  let r = await fetch(base + '/kids/jogo/a.js'); assert.strictEqual(r.status, 200); assert.strictEqual(await r.text(), 'var a = 1;'); assert.match(r.headers.get('content-type'), /javascript/);
  r = await fetch(base + '/kids/jogo/'); assert.match(await r.text(), /game/); assert.match(r.headers.get('content-type'), /text\/html; charset=utf-8/i);
  r = await fetch(base + '/kids/jogo?sala=ABC', { redirect: 'manual' }); assert.strictEqual(r.status, 302); assert.strictEqual(r.headers.get('location'), '/kids/jogo/?sala=ABC');
  r = await fetch(base + '/'); assert.match(r.url, /\/kids\/$/); assert.match(await r.text(), /shelf/);
  r = await fetch(base + '/kids/jogo/vazio.js'); assert.strictEqual(r.status, 200); assert.strictEqual(await r.text(), '');
  r = await fetch(base + '/kids/jogo/a.js', { method: 'HEAD' }); assert.strictEqual(r.headers.get('content-length'), '10');
});

test('CA-2 what is not in the package is 404, also by tricks with the address', async () => {
  for (const p of ['/kids/nada.js', '/../secret.txt', '/kids/../../secret.txt', '/kids/%2e%2e/%2e%2e/secret.txt', '/kids/..%2f..%2fsecret.txt', '//secret.txt', '/kids/jogo/a.js%00', '/kids\\..\\..\\secret.txt', '/%zz', '/kids/jogo/a.js/']) {
    const t = await ask(p); assert.match(t, /^HTTP\/1\.1 40[04] /, p + ' → ' + t.slice(0, 40)); assert.ok(!/not for guests/.test(t), p);
  }
});

test('CA-2 only reading: other methods are refused, and a strange or endless request does not stop the server', async () => {
  for (const m of ['POST', 'PUT', 'DELETE', 'OPTIONS']) assert.match(await ask('/kids/', m), /^HTTP\/1\.1 405 /, m);
  await raw('hello\r\n\r\n'); await raw('GET /' + 'a'.repeat(40000) + ' HTTP/1.1\r\n\r\n');
  assert.strictEqual((await fetch(base + '/kids/')).status, 200);
});

test('CA-2 a piece of a file (the browser asks for songs in pieces)', async () => {
  const piece = async (h) => { const r = await fetch(base + '/kids/jogo/a.mp3', { headers: { Range: h } }); return { s: r.status, r: r.headers.get('content-range'), b: Buffer.from(await r.arrayBuffer()) }; };
  let p = await piece('bytes=1000-1999'); assert.strictEqual(p.s, 206); assert.strictEqual(p.r, 'bytes 1000-1999/3000000'); assert.ok(p.b.equals(big.subarray(1000, 2000)));
  p = await piece('bytes=2999990-'); assert.strictEqual(p.s, 206); assert.ok(p.b.equals(big.subarray(2999990)));
  p = await piece('bytes=-5'); assert.strictEqual(p.s, 206); assert.ok(p.b.equals(big.subarray(2999995)));
  p = await piece('bytes=5000000-'); assert.strictEqual(p.s, 416);
});

test('CA-2 eight guests at the same time get the whole file', async () => {
  const all = await Promise.all(Array.from({ length: 8 }, () => fetch(base + '/kids/jogo/a.mp3').then((r) => r.arrayBuffer())));
  for (const b of all) assert.ok(Buffer.from(b).equals(big));
});
