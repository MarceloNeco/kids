// Shared live-room piece sala-rede.js (spec docs/specs/sala-rede.md).
// Run from the repository root: node --test teste/sala-rede.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// game → its room file (loaded right after ../sala-rede.js)
const GAMES = { baguncolandia: 'sala.js', peluqueria: 'sala.js', 'purpurina-80s': 'sala.js', 'purpurina-nova': 'sala.js', rabiscolandia: 'sala.js', vruuum: 'duelo.js', 'batalha-naval': 'rede.js', 'quem-e': 'rede.js', 'glub-glub': 'rede.js' };
// still with its own copy: old Purpurina (library + redirect)
const OWN_COPY = ['purpurina/sala.js', 'slide/canal.js', 'slide/index.html'];   // Slide came from the lab with its own channel (no library) and names the rooms host in its page protection: until it moves to sala-rede.js (docs/specs/slide-no-kids.md, RN-11)

// loads sala-rede.js in a sandbox with a fake Supabase that records what the piece asks for
function load(search) {
  const log = { clients: [], channels: [], sent: [], removed: 0 };
  const fake = {
    createClient(url, key, op) { log.clients.push({ url, key, op }); return {
      channel(name, op2) { const ch = { name, op: op2, handlers: [], on(t, f, h) { this.handlers.push(h); return this; },
        subscribe(cb) { this.cb = cb; return this; }, send(m) { log.sent.push(m); } }; log.channels.push(ch); return ch; },
      removeChannel() { log.removed++; }
    }; }
  };
  const ctx = { Math, JSON, Promise, console, setTimeout, clearTimeout, supabase: fake, location: { search: search || '' } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('sala-rede.js'), ctx);
  return { R: ctx.BolinhoRede, log };
}

test('CA-1: the room address and key live only in sala-rede.js (and the copies still waiting)', () => {
  const bad = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = dir ? dir + '/' + e.name : e.name;
      if (e.isDirectory()) { if (!['.git', 'node_modules', 'motor-pixel', 'docs', 'libs', 'teste'].includes(e.name)) walk(rel); continue; }
      if (!/\.(js|html)$/.test(e.name) || rel === 'sala-rede.js' || OWN_COPY.includes(rel)) continue;
      if (/qvdvkqydhnadhewcidia|sb_publishable_|createClient\(/.test(read(rel))) bad.push(rel);
    }
  })('');
  assert.deepEqual(bad, [], 'own room address, key or client in: ' + bad.join(', '));
});

test('CA-2: each game loads sala-rede.js before its room file and keeps it on the device', () => {
  for (const [g, f] of Object.entries(GAMES)) {
    const html = read(g + '/index.html');
    const a = html.indexOf('<script src="../sala-rede.js"></script>'), b = html.indexOf('<script src="' + f + '"></script>');
    assert.ok(a > 0 && b > a, g + ': ../sala-rede.js must come right before ' + f);
    assert.match(read(g + '/sw.js'), /'\.\.\/sala-rede\.js'/, g + '/sw.js must keep ../sala-rede.js');
  }
  // Dança na Sala is online only (no sw.js of its own); its room lives in app.js
  const html = read('danca-na-sala/index.html');
  assert.ok(html.includes('<script src="../sala-rede.js"></script>\n<script src="app.js"></script>'), 'danca-na-sala: ../sala-rede.js right before app.js');
});

test('CA-3: room code has 6 letters without I and O; player id has 8 lowercase letters or digits', () => {
  const { R } = load();
  for (let k = 0; k < 200; k++) { assert.match(R.codigoNovo(), /^[A-HJ-NP-Z]{6}$/); assert.match(R.idNovo(), /^[a-z0-9]{8}$/); }
  assert.equal(R.codigoNovo(() => 0), 'AAAAAA');
});

test('CA-4: abrir uses the platform address, the channel name, validates what arrives and sends on event "m"', async () => {
  const { R, log } = load();
  const got = [];
  const p = R.abrir({ canal: 'peluqueria-ABCDEF', validar: (m) => (m && m.t === 'oi' ? { t: 'oi' } : null), aoReceber: (m) => got.push(m), eventos: 30 });
  await new Promise((r) => setImmediate(r));
  const ch = log.channels[0];
  assert.equal(ch.name, 'peluqueria-ABCDEF');
  assert.match(log.clients[0].url, /^https:\/\/[a-z0-9]+\.supabase\.co$/);
  assert.match(log.clients[0].key, /^sb_publishable_/);
  assert.equal(log.clients[0].op.realtime.params.eventsPerSecond, 30);
  ch.cb('SUBSCRIBED');
  const sala = await p;
  ch.handlers[0]({ payload: { t: 'oi', extra: '<b>' } });
  ch.handlers[0]({ payload: { t: 'mal' } });
  assert.deepEqual(got.map((m) => JSON.stringify(m)), ['{"t":"oi"}'], 'only the validated message arrives, cleaned');
  sala.mandar({ t: 'oi' });
  assert.deepEqual(JSON.parse(JSON.stringify(log.sent)), [{ type: 'broadcast', event: 'm', payload: { t: 'oi' } }]);
  sala.fechar();
  assert.equal(log.removed, 1);
});

test('CA-5: gives up after "limite" ms, and calls aoCair once when the channel drops after connecting', async () => {
  let { R, log } = load();
  await assert.rejects(R.abrir({ canal: 'x', validar: (m) => m, aoReceber() {}, limite: 30 }), /TIMED_OUT/);
  ({ R, log } = load());
  let cair = 0;
  const p = R.abrir({ canal: 'y', validar: (m) => m, aoReceber() {}, aoCair: () => cair++, limite: 1000 });
  await new Promise((r) => setImmediate(r));
  log.channels[0].cb('SUBSCRIBED'); await p;
  log.channels[0].cb('CLOSED'); log.channels[0].cb('CHANNEL_ERROR');
  assert.equal(cair, 1);
});

test('CA-6: with ?teste the room is a BroadcastChannel, unless the game asks for the real server (local: false)', async () => {
  const { R, log } = load('?teste');
  assert.equal(R.LOCAL, true);
  const p = R.abrir({ canal: 'bagunca-ABCDEF', validar: (m) => m, aoReceber() {}, local: false });
  await new Promise((r) => setImmediate(r));
  assert.equal(log.channels.length, 1, 'local: false must use the server even with ?teste');
  log.channels[0].cb('SUBSCRIBED'); (await p).fechar();
});

test('CA-7: direct channel (pertinho) parses JSON, drops text over maxTexto and validates', async () => {
  const { R } = load();
  let ouvir, caiu = 0; const enviados = [], got = [];
  const conexao = { ouvir(f, c) { ouvir = f; this.c = c; }, enviar: (t) => enviados.push(t), fechar() {} };
  const sala = await R.abrir({ conexao, maxTexto: 50, validar: (m) => (m.ok ? m : null), aoReceber: (m) => got.push(m), aoCair: () => caiu++ });
  ouvir('{"ok":1}'); ouvir('{"ok":0}'); ouvir('não é json'); ouvir(JSON.stringify({ ok: 1, x: 'a'.repeat(60) }));
  assert.equal(got.length, 1);
  sala.mandar({ a: 1 }); assert.deepEqual(enviados, ['{"a":1}']);
  conexao.c(); conexao.c(); assert.equal(caiu, 1);
});

test('CA-9: every game that opens a live room is allowed to reach the room server (page protection, connect-src)', () => {
  // the rooms of the other tests use a BroadcastChannel (?teste), which the protection never blocks: Vruuum! stayed closed
  // to the real server without any test noticing (23/Dec/2026)
  const games = fs.readdirSync(root).filter(d => fs.existsSync(path.join(root, d, 'index.html')) && /sala-rede\.js/.test(fs.readFileSync(path.join(root, d, 'index.html'), 'utf8')));
  assert.ok(games.length >= 8, 'games found: ' + games);
  for (const g of games) {
    const html = fs.readFileSync(path.join(root, g, 'index.html'), 'utf8'), csp = /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html);
    if (!csp) continue;
    const connect = /connect-src ([^;]*)/.exec(csp[1])[1];
    for (const host of ['https://*.supabase.co', 'wss://*.supabase.co']) assert.ok(connect.split(' ').includes(host), g + ': connect-src without ' + host);
  }
});
