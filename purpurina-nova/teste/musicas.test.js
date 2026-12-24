// The new pop songs of the Purpurina Nova Era. Spec: docs/specs/purpurina-musicas-pop.md
// Run from the repository root: node --test purpurina-nova/teste/musicas.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '../..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const HIT = 'musicas/brilha-mais-alto.mp3', isNew = u => /purpurina-nova\/musicas\//.test(u);
const nothing = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : nothing), apply: () => nothing, set: () => true });
class Ctx { constructor() { this.currentTime = 0; this.sampleRate = 44100; this.state = 'running'; this.destination = nothing; return new Proxy(this, { get: (t, k) => (k in t ? t[k] : () => nothing) }); } resume() { return Promise.resolve(); } createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; } }
const rand = seed => { let s = (seed * 48271 + 12345) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// opens the game once; store = what the device keeps between openings
async function open(store, seed) {
  const srcs = [], root = 'http://x/kids/purpurina-nova/';
  class Audio { constructor() { this.s = ''; } get src() { return this.s; } set src(v) { this.s = String(v); srcs.push(new URL(v, root).href); } play() { return Promise.resolve(); } pause() {} addEventListener() {} setAttribute() {} getAttribute() { return null; } removeAttribute() {} }
  const w = { console, URL, Promise, Float32Array, JSON, location: { href: root, search: '' }, navigator: { onLine: true }, document: { addEventListener() {}, removeEventListener() {}, hidden: false },
    Audio, AudioContext: Ctx, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 1, clearInterval() {}, fetch: () => Promise.reject(new Error('no')), localStorage: store };
  w.self = w; w.window = w; vm.createContext(w); w.R = rand(seed); vm.runInContext('Math.random = R', w);
  vm.runInContext(read('trilha.js'), w); w.Trilha.offline.guardar = () => Promise.resolve(0); vm.runInContext(read('purpurina-nova/som.js'), w);
  w.PurpurinaSom.iniciar(); w.PurpurinaSom.musica(true); await new Promise(setImmediate);
  return { S: w.PurpurinaSom, srcs, fav: w.Trilha.offline.FAVORITAS.purpurina };
}
const device = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; };

test('CA-1: the first time ever starts with the hit', async () => { for (let s = 1; s <= 20; s++) assert.ok((await open(device(), s)).srcs[0].endsWith('/purpurina-nova/' + HIT), 'draw ' + s); });
test('CA-2: from the second time on, always a new song, not always the same', async () => {
  const store = device(), first = new Set(); await open(store, 1);
  for (let s = 2; s <= 61; s++) { const u = (await open(store, s)).srcs[0]; assert.ok(isNew(u), u); first.add(u); }
  assert.ok(first.size >= 6, 'only ' + first.size + ' different ones');
});
test('CA-3: a whole round: each song once, the new ones before the old ones, the offline favorite last', async () => {
  const store = device();
  for (let s = 1; s <= 8; s++) {
    const { S, srcs, fav } = await open(store, s), n = S.GRAVADAS.length; for (let i = 1; i < n; i++) S.proxima();
    assert.equal(new Set(srcs).size, n); assert.equal(srcs[n - 1], fav);
    const k = srcs.filter(isNew).length; assert.ok(srcs.slice(0, k).every(isNew), 'an old one came in between');
  }
});
test('CA-4: ten or more new songs, whole, light and as loud as the others', () => {
  const news = require('../som.js').PurpurinaSom.GRAVADAS.filter(g => /^musicas\//.test(g.url)), cat = JSON.parse(read('musicas/catalogo.json')).songs;
  assert.ok(news.length >= 10, 'only ' + news.length); assert.equal(news[0].url, HIT);
  for (const g of news) {
    const c = cat.find(s => s.file === 'purpurina-nova/' + g.url); assert.ok(c, g.url + ' is not in the catalog');
    assert.equal(c.title, g.nome); assert.ok(c.durationS >= 60 && c.durationS <= 180, g.url + ' ' + c.durationS + ' s'); assert.ok(c.loudnessLufs > -17 && c.loudnessLufs < -13, g.url + ' ' + c.loudnessLufs);
    assert.ok(fs.statSync(path.join(root, 'purpurina-nova', g.url)).size <= 2.5 * 1048576, g.url + ' is heavy');
    assert.ok(read('purpurina-nova/CREDITOS.md').includes(g.nome), g.nome + ' has no credit');
  }
});
test('CA-5: some of the new ones are for the runway', () => { assert.ok(require('../som.js').PurpurinaSom.GRAVADAS.filter(g => g.desfile && /^musicas\//.test(g.url)).length >= 3); });
test('CA-6: a device that keeps nothing still plays', async () => { const no = () => { throw new Error('blocked'); }; assert.ok(isNew((await open({ getItem: no, setItem: no, removeItem: no }, 3)).srcs[0])); });
// runs a sw.js with pretend drawers and returns the ones it opened for each song
async function songsKept(game, drawers) {
  const jobs = [], base = 'http://x/kids/' + game + '/', w = { URL, Promise, console, Request: class { constructor(u) { this.url = u; } }, registration: { scope: base }, importScripts() {}, fetch: u => Promise.resolve({ status: 200, clone() { return this; }, u: String(u.url || u) }),
    caches: { open: n => { const d = drawers[n] = drawers[n] || new Set(); return Promise.resolve({ keys: () => Promise.resolve([...d].map(url => ({ url }))), match: u => Promise.resolve(d.has(u) ? { u } : undefined), put: (u, r) => { d.add(u); return Promise.resolve(); }, delete: k => { d.delete(k.url || k); return Promise.resolve(true); } }); } } };
  let op; w.BolinhoSW = o => { op = o; return ''; }; w.self = w; w.addEventListener = () => {}; vm.createContext(w); vm.runInContext(read(game + '/sw.js'), w); await op.depois(); await new Promise(setImmediate); await new Promise(setImmediate); return op;
}
test('CA-7: updating the other Purpurinas does not take the new songs off the device', async () => {
  const drawers = {}, op = await songsKept('purpurina-nova', drawers), mine = 'http://x/kids/purpurina-nova/' + HIT; await op.rota({}, new URL(mine));
  const has = () => Object.values(drawers).some(d => d.has(mine)); assert.ok(has(), 'the hit is not kept');
  for (const g of ['purpurina-80s', 'purpurina']) { await songsKept(g, drawers); assert.ok(has(), g + ' took it away'); }
  for (const n of Object.keys(drawers)) if ([...drawers[n]].some(isNew)) assert.ok(op.manter.includes(n), n + ' would be cleaned by the game itself');
});
test('CA-8: a song switched off in the shelf library stays out of the game', async () => {
  const store = device(); store.setItem('bolinho:musicas-desligadas', JSON.stringify({ 'purpurina-nova': ['https://solverone.com.br/kids/purpurina-nova/' + HIT, 'http://x/kids/purpurina-nova/' + HIT] }));
  const { S, srcs } = await open(store, 4); for (let i = 1; i < S.GRAVADAS.length - 1; i++) S.proxima(); assert.ok(srcs.length > 20 && !srcs.some(u => u.endsWith(HIT)), 'it still plays');
});
