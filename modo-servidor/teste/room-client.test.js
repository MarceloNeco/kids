// The guest's side of the rooms (modo-servidor/room.js), with a line and a clock of our own (spec docs/specs/modo-servidor.md, RN-13, RN-16, CA-12). No browser.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const CODE = fs.readFileSync(path.join(__dirname, '../room.js'), 'utf8');
function world(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const w = { lines: [], posts: [], on: {}, heard: [], fell: 0 };
  class Line { constructor(url) { this.url = url; this.events = {}; w.lines.push(this); } addEventListener(k, f) { this.events[k] = f; } close() { this.closed = true; } open() { this.onopen({}); } say(m) { this.onmessage({ data: JSON.stringify(m) }); } beat() { if (this.events.beat) this.events.beat({}); } }
  const box = { console, JSON, Promise, Error, encodeURIComponent, AbortController, Date, setTimeout: (...a) => setTimeout(...a), clearTimeout: (x) => clearTimeout(x), setInterval: (...a) => setInterval(...a), clearInterval: (x) => clearInterval(x), EventSource: Line,
    fetch: (url, o) => new Promise((ok, no) => { const p = { body: o.body, keepalive: !!o.keepalive, ok }; if (o.signal) o.signal.addEventListener('abort', () => { p.aborted = true; no(new Error('aborted')); }); w.posts.push(p); }),
    addEventListener: (k, f) => { w.on[k] = f; }, BolinhoRede: { LOCAL: false, idNovo: () => 'abcdefgh', abrir: () => 'the one of the site' }, document: { createElement: () => ({}), head: { appendChild() {} } } };
  box.window = box; vm.runInNewContext(CODE, box); w.R = box.BolinhoRede;
  w.enter = (o) => w.R.abrir(Object.assign({ canal: 'x-ABCDEF', validar: (m) => (m.bad ? null : { n: m.n }), aoReceber: (m) => w.heard.push(m), aoCair: () => { w.fell++; } }, o));
  w.live = () => w.lines.filter((l) => !l.closed); return w;
}
const turn = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

test('CA-12 every message goes through the rule of the game first', async (t) => {
  const w = world(t), p = w.enter(); w.lines[0].open(); await p; w.lines[0].say({ n: 1, x: 2 }); w.lines[0].say({ bad: 1 }); w.lines[0].onmessage({ data: 'not json' }); assert.strictEqual(JSON.stringify(w.heard), '[{"n":1}]');
});
test('CA-12 a line that never opens gives up at the time the game asked', async (t) => {
  const w = world(t); let e; w.enter({ limite: 3000 }).catch((x) => { e = x; }); t.mock.timers.tick(2900); await turn(); assert.ok(!e); t.mock.timers.tick(200); await turn(); assert.ok(e); assert.strictEqual(w.live().length, 0);
});
test('CA-12 a short cut comes back by itself; a long one is told to the game once', async (t) => {
  const w = world(t), p = w.enter(); w.lines[0].open(); await p; w.lines[0].onerror({}); t.mock.timers.tick(5000); w.lines[0].open(); t.mock.timers.tick(10000); assert.strictEqual(w.fell, 0);
  w.live()[0].onerror({}); t.mock.timers.tick(5000); w.live()[0].onerror({}); t.mock.timers.tick(4000); assert.strictEqual(w.fell, 1); t.mock.timers.tick(60000); assert.strictEqual(w.fell, 1); assert.strictEqual(w.live().length, 0);
});
test('CA-12 a line that went silent without closing is opened again, and told when it does not open', async (t) => {
  const w = world(t), p = w.enter(); w.lines[0].open(); await p; for (let i = 0; i < 6; i++) { t.mock.timers.tick(10000); w.lines[0].beat(); } assert.strictEqual(w.lines.length, 1, 'the beat of the server keeps it');
  t.mock.timers.tick(31000); assert.strictEqual(w.lines.length, 2); assert.ok(w.lines[0].closed); w.lines[1].open(); w.lines[1].say({ n: 5 }); assert.strictEqual(w.heard.length, 1); assert.strictEqual(w.fell, 0);
  t.mock.timers.tick(31000); assert.strictEqual(w.lines.length, 3); assert.strictEqual(w.fell, 0); t.mock.timers.tick(9000); assert.strictEqual(w.fell, 1); assert.strictEqual(w.live().length, 0);
});
test('CA-12 one request at a time, in order; one that hangs is let go and the next ones leave', async (t) => {
  const w = world(t), p = w.enter(); w.lines[0].open(); const r = await p; r.mandar({ n: 1 }); r.mandar({ n: 2 }); r.mandar({ n: 3 }); assert.strictEqual(w.posts.length, 1); w.posts[0].ok(); await turn(); assert.strictEqual(w.posts[1].body, '{"n":2}\n{"n":3}');
  r.mandar({ n: 4 }); w.lines[0].beat(); t.mock.timers.tick(11000); await turn(); assert.ok(w.posts[1].aborted); assert.strictEqual(w.posts[2].body, '{"n":4}');
});
test('CA-12 what was said before closing still leaves; after closing nothing does', async (t) => {
  const w = world(t), p = w.enter(); w.lines[0].open(); const r = await p; r.mandar({ n: 1 }); r.mandar({ t: 'tchau' }); r.fechar(); r.mandar({ n: 9 }); w.posts[0].ok(); await turn(); w.posts[1].ok(); await turn(); assert.deepStrictEqual(w.posts.map((x) => x.body), ['{"n":1}', '{"t":"tchau"}']);
  assert.ok(w.lines[0].closed); t.mock.timers.tick(60000); assert.strictEqual(w.fell, 0); assert.strictEqual(w.lines.length, 1);
});
test('CA-12 while the page closes nothing waits in the queue, and the small messages outlive the page', async (t) => {
  const w = world(t), p = w.enter(); w.lines[0].open(); const r = await p; r.mandar({ n: 1 }); w.on.pagehide({}); r.mandar({ t: 'tchau' }); assert.strictEqual(w.posts.length, 2); assert.ok(w.posts[1].keepalive); assert.match(w.posts[1].body, /tchau/);
});
