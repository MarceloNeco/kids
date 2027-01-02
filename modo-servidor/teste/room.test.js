// The rooms of the host (spec docs/specs/modo-servidor.md, RN-13, CA-10): what one guest sends reaches the others of the room. The real Java server, no browser.
// GET /room/<name>?id=<who> keeps open and brings the messages (event stream); POST /room/<name>?id=<who> sends them, one per line.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { start } = require('./server-util.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'host-room-')); let s, base;
test.before(async () => { fs.mkdirSync(path.join(dir, 'kids')); fs.writeFileSync(path.join(dir, 'kids/index.html'), 'x'); s = await start(dir); base = 'http://127.0.0.1:' + s.port + '/room/'; });
test.after(() => { if (s) s.stop(); fs.rmSync(dir, { recursive: true, force: true }); });
async function join(room, id) {
  const stop = new AbortController(), r = await fetch(base + room + '?id=' + id, { signal: stop.signal }); assert.strictEqual(r.status, 200); assert.match(r.headers.get('content-type'), /event-stream/);
  const got = [], beats = { n: 0, over: false }; let t = ''; (async () => { const d = new TextDecoder(); try { for await (const b of r.body) { t += d.decode(b, { stream: true }); let i; while ((i = t.indexOf('\n\n')) >= 0) { const e = t.slice(0, i); t = t.slice(i + 2); if (e.startsWith('event: beat')) beats.n++; else if (e.startsWith('data: ')) got.push(JSON.parse(e.slice(6))); } } } catch (e) { /* left */ } beats.over = true; })();
  return { got, beats, leave: () => stop.abort(), say: (...m) => fetch(base + room + '?id=' + id, { method: 'POST', body: m.map((x) => JSON.stringify(x)).join('\n') }) };
}
const until = async (f) => { for (let i = 0; i < 100; i++) { if (f()) return; await new Promise((ok) => setTimeout(ok, 30)); } };
const rest = () => new Promise((ok) => setTimeout(ok, 250));

test('CA-10 messages reach the others of the room, whole and in order, never who sent nor another room', async () => {
  const a = await join('batalha-ABCDEF', 'aa'), b = await join('batalha-ABCDEF', 'bb'), c = await join('batalha-ABCDEF', 'cc'), d = await join('batalha-GHJKLM', 'dd');
  for (let i = 0; i < 40; i++) assert.strictEqual((await a.say({ n: i, t: 'maçã "água" \n ñ 🍩' })).status, 204); await a.say({ n: 40 }, { n: 41 });
  await until(() => b.got.length >= 42 && c.got.length >= 42); await rest();
  for (const x of [b, c]) { assert.deepStrictEqual(x.got.map((m) => m.n), Array.from({ length: 42 }, (_, i) => i)); assert.strictEqual(x.got[7].t, 'maçã "água" \n ñ 🍩'); }
  assert.deepStrictEqual(a.got, []); assert.deepStrictEqual(d.got, []); [a, b, c, d].forEach((x) => x.leave());
});

test('CA-10 who comes back with the same name takes its place, and who vanished does not hold the others', async () => {
  const a = await join('sala-X', 'aa'), b = await join('sala-X', 'bb'), b2 = await join('sala-X', 'bb'), c = await join('sala-X', 'cc'); c.leave();
  for (let i = 0; i < 30; i++) await a.say({ n: i, big: 'x'.repeat(20000) }); await until(() => b2.got.length >= 30);
  assert.strictEqual(b2.got.length, 30); assert.strictEqual(b.got.length, 0, 'the old line still gets messages'); await until(() => b.beats.over); assert.ok(b.beats.over, 'the old line stays open'); a.leave(); b.leave(); b2.leave();
});

test('CA-10 a strange room, a message without who, and one too big are refused; the site goes on', async () => {
  const say = (u, body) => fetch(base + u, { method: 'POST', body }).then((r) => r.status, () => 'closed');
  assert.strictEqual(await say('..%2f..?id=aa', '{}'), 404); assert.strictEqual(await say('sala-X', '{}'), 400); assert.strictEqual(await say('a'.repeat(200) + '?id=aa', '{}'), 404);
  assert.ok([413, 'closed'].includes(await say('sala-X?id=aa', 'x'.repeat(2e6)))); assert.strictEqual((await fetch(base + '../kids/')).status, 200); assert.strictEqual((await fetch(base + '../kids/', { method: 'POST', body: 'x' })).status, 405);
});

test('CA-12 in the silence the server beats where the page can hear it', async () => {
  const a = await join('sala-Y', 'aa'); for (let i = 0; i < 130 && !a.beats.n; i++) await new Promise((ok) => setTimeout(ok, 100)); assert.ok(a.beats.n >= 1); a.leave();
});
