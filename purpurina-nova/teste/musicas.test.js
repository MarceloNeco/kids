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
async function open(store, seed, off) {
  const srcs = [], root = 'http://x/kids/purpurina-nova/';
  class Audio { constructor() { this.s = ''; } get src() { return this.s; } set src(v) { this.s = String(v); srcs.push(new URL(v, root).href); } play() { return Promise.resolve(); } pause() {} addEventListener() {} setAttribute() {} getAttribute() { return null; } removeAttribute() {} }
  const w = { console, URL, Promise, Float32Array, JSON, location: { href: root, search: '' }, navigator: { onLine: true }, document: { addEventListener() {}, removeEventListener() {}, hidden: false },
    Audio, AudioContext: Ctx, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 1, clearInterval() {}, fetch: () => Promise.reject(new Error('no')), localStorage: store };
  w.self = w; w.window = w; vm.createContext(w); w.R = rand(seed); vm.runInContext('Math.random = R', w);
  vm.runInContext(read('trilha.js'), w); w.Trilha.offline.guardar = () => Promise.resolve(0); if (off) w.Trilha.desligada = (game, url) => off(url); vm.runInContext(read('purpurina-nova/som.js'), w);
  w.PurpurinaSom.iniciar(); w.PurpurinaSom.musica(true); await new Promise(setImmediate);
  return { w, S: w.PurpurinaSom, srcs, fav: w.Trilha.offline.FAVORITAS.purpurina };
}
const device = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; };

test('CA-1: the first time ever starts with the hit', async () => { for (let s = 1; s <= 20; s++) assert.ok((await open(device(), s)).srcs[0].endsWith('/purpurina-nova/' + HIT), 'draw ' + s); });
test('CA-2: every time the game opens it starts with the hit; the song after it is a new one, not always the same', async () => {
  for (const kind of ['todas', 'cantadas']) { const store = device(), next = new Set(); store.setItem('purpurinaNova.tipoMusica', kind); store.setItem('purpurinaNova.abriuMusica', '1');   // a device that has already played
    for (let s = 1; s <= 60; s++) { const { S, srcs } = await open(store, s); assert.ok(srcs[0].endsWith('/purpurina-nova/' + HIT), kind + ', opening ' + s + ': ' + srcs[0]); S.proxima(); assert.ok(isNew(srcs[1]) && srcs[1] !== srcs[0], srcs[1]); next.add(srcs[1]); }
    assert.ok(next.size >= 6, 'only ' + next.size + ' different ones'); }
});
test('CA-21: the hit never overrules a choice: only instrumental, or switched off in the shelf library', async () => {
  const store = device(); store.setItem('purpurinaNova.tipoMusica', 'instrumentais'); for (let s = 1; s <= 10; s++) { assert.ok(!(await open(store, s)).srcs[0].endsWith(HIT)); assert.ok(!(await open(device(), s, u => u.endsWith('brilha-mais-alto.mp3'))).srcs[0].endsWith(HIT)); }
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
test('CA-15: the opening song is called Purpurina everywhere', () => {
  assert.equal(require('../som.js').PurpurinaSom.GRAVADAS[0].nome, 'Purpurina');
  assert.equal(JSON.parse(read('musicas/catalogo.json')).songs.find(s => s.file === 'purpurina-nova/' + HIT).title, 'Purpurina');
  assert.match(read('radio.js'), /t: 'Purpurina', a: 'brilha-mais-alto'/); assert.match(read('biblioteca-musicas.js'), /"id": "brilha-mais-alto", "t": "Purpurina"/);
  for (const f of ['radio.js', 'biblioteca-musicas.js', 'letras.js', 'musicas/catalogo.json', 'purpurina-nova/som.js', 'purpurina-nova/CREDITOS.md']) assert.ok(!read(f).includes('Brilha Mais Alto'), f + ' has the old name');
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
// 0.16.0: all, only sung or only instrumental
const SUNG = () => new Set(require('../som.js').PurpurinaSom.GRAVADAS.filter(g => g.voz).map(g => new URL(g.url, 'http://x/kids/purpurina-nova/').href));
const right = { cantadas: u => SUNG().has(u), instrumentais: u => !SUNG().has(u) };
const tick = () => new Promise(setImmediate);
test('CA-9: only sung or only instrumental, a whole round, each song once', async () => {
  assert.equal(SUNG().size, 10);
  for (const [kind, ok] of Object.entries(right)) for (let s = 1; s <= 6; s++) {
    const store = device(); store.setItem('purpurinaNova.tipoMusica', kind);
    const { S, srcs, fav } = await open(store, s), n = S.GRAVADAS.filter(g => !!g.voz === (kind === 'cantadas')).length; assert.equal(S.tipo(), kind);
    for (let i = 1; i < n; i++) S.proxima();
    assert.equal(new Set(srcs).size, n); assert.ok(srcs.every(ok), kind + ': ' + srcs.find(u => !ok(u))); if (kind === 'instrumentais') assert.equal(srcs[n - 1], fav);
  }
});
test('CA-10: changing the choice changes a song of the other kind at once and keeps one that fits', async () => {
  const { S, srcs } = await open(device(), 1); assert.equal(S.tipo(), 'todas'); assert.equal(srcs.length, 1);
  S.tipo('cantadas'); await tick(); assert.equal(srcs.length, 1, 'the hit is sung: it must go on'); S.proxima(); assert.ok(right.cantadas(srcs[1])); assert.notEqual(srcs[1], srcs[0]);
  S.tipo('instrumentais'); await tick(); assert.equal(srcs.length, 3); assert.ok(right.instrumentais(srcs[2]));
  S.tipo('todas'); await tick(); assert.equal(srcs.length, 3); S.tipo('nonsense'); assert.equal(S.tipo(), 'todas');
  S.musica(false); S.tipo('cantadas'); await tick(); assert.equal(srcs.length, 3, 'music off stays off'); S.musica(true); await tick(); assert.ok(right.cantadas(srcs[3]));
});
test('CA-11: the choice stays for the next opening and on the runway', async () => {
  for (const [kind, ok] of Object.entries(right)) { const store = device(); (await open(store, 1)).S.tipo(kind); for (let s = 2; s < 12; s++) { const { S, srcs } = await open(store, s); S.desfile(); S.desfile(); assert.ok(srcs.length === 3 && srcs.every(ok), kind); } }
  const no = () => { throw new Error('blocked'); }, { S, srcs } = await open({ getItem: no, setItem: no, removeItem: no }, 3); S.tipo('instrumentais'); assert.ok(right.instrumentais(srcs[srcs.length - 1]));
});

// ---------- the list of the party (RN-13, RN-14) ----------
const PARTY = { instrumentais: ['raving-energy', 'shiny-tech', 'abertura-show-your-moves', 'voxel-revolution', 'pe-de-neon'], cantadas: ['confetti-sky', 'noite-de-estrelas', 'electric-heartbeat'] }; PARTY.todas = [...PARTY.instrumentais, ...PARTY.cantadas];
const id = u => u.split('/').pop().replace('.mp3', ''), sorted = l => [...l].sort();
test('CA-16: the party plays only its electronic list, one of each, again and again', async () => {
  for (const kind of Object.keys(PARTY)) { const orders = new Set(); for (let s = 1; s <= 12; s++) {
    const store = device(); store.setItem('purpurinaNova.tipoMusica', kind); const { S, srcs } = await open(store, s), n = PARTY[kind].length; srcs.length = 0; S.balada(); for (let i = 1; i < 2 * n; i++) S.proxima(); const l = srcs.map(id);
    assert.equal(l[0], kind === 'cantadas' ? 'confetti-sky' : 'raving-energy', kind); for (const round of [l.slice(0, n), l.slice(n)]) { assert.deepEqual(sorted(round), sorted(PARTY[kind]), kind); if (kind !== 'cantadas') assert.equal(round[n - 1], 'pe-de-neon', 'the alternative comes last'); } orders.add(l.join());
    S.anterior(); assert.ok(PARTY[kind].includes(id(srcs[srcs.length - 1])), 'back too'); } assert.ok(orders.size > 1, kind + ': the order changes'); }
  for (const g of require('../som.js').PurpurinaSom.GRAVADAS) if (PARTY.todas.includes(id(g.url))) assert.ok(g.bpm >= 122, g.nome);
});
test('CA-17: out of the party the usual list is back; in again, a song of the list goes on', async () => {
  const { S, srcs } = await open(device(), 4), last = () => id(srcs[srcs.length - 1]); S.balada(); S.proxima(); const a = last(), n = srcs.length; S.balada(false); assert.equal(srcs.length, n, 'leaving changes no song'); S.balada(); assert.equal(srcs.length, n, a + ' goes on');
  S.balada(false); const seen = new Set(); for (let i = 0; i < 20; i++) { S.proxima(); seen.add(last()); } assert.ok(seen.size > 15, 'the usual list'); while (PARTY.todas.includes(last())) S.proxima(); S.balada(); assert.ok(PARTY.todas.includes(last()) && last() !== 'pe-de-neon', 'a song of another kind gives way: ' + last());
  while (last() !== 'pe-de-neon') S.proxima(); S.balada(false); S.balada(); assert.notEqual(last(), 'pe-de-neon', 'the alternative never opens the party');
  S.tipo('cantadas'); assert.ok(PARTY.cantadas.includes(last()), 'the choice changed in the party, at once: ' + last()); for (let i = 0; i < 6; i++) { S.proxima(); assert.ok(PARTY.cantadas.includes(last()), 'the choice changed in the party: ' + last()); }
  S.desfile(); S.proxima(); S.proxima(); S.proxima(); S.proxima(); assert.ok(srcs.slice(-4).map(id).some(x => !PARTY.cantadas.includes(x)), 'the runway leaves the party');
});
test('CA-18: a song switched off in the shelf library stays out of the party', async () => {
  const { S, srcs } = await open(device(), 5, off => PARTY.instrumentais.slice(0, 2).includes(id(off))); srcs.length = 0; S.balada(); for (let i = 0; i < 9; i++) S.proxima(); assert.ok(!srcs.map(id).some(x => x === 'raving-energy' || x === 'shiny-tech')); assert.equal(id(srcs[0]), 'confetti-sky');
  const all = await open(device(), 6, off => PARTY.todas.includes(id(off))); all.S.balada(); assert.ok(all.S.bpm() >= 122, 'another fast one ' + all.S.faixaAtual());
});
test('CA-20: music turned on, or internet back, with the party already open: still its own list', async () => {
  const run = async (seed, enter) => { const r = await open(device(), seed), { S, srcs, w } = r; await enter(S, w); await tick(); srcs.length = 0; return r; }, after = (S, srcs, n) => { for (let i = 0; i < n; i++) S.proxima(); return srcs.map(id); }, all = (l, list, m) => assert.ok(l.every(x => list.includes(x)), m + ': ' + l);
  for (let s = 1; s <= 6; s++) {
    let r = await run(s, S => { S.musica(false); S.balada(); }); r.S.musica(true); await tick(); assert.equal(id(r.srcs[0]), 'raving-energy', 'music on at the party opens it'); all(after(r.S, r.srcs, 9), PARTY.todas, 'music on');
    r = await run(s, (S, w) => { w.navigator.onLine = false; S.balada(); w.navigator.onLine = true; }); all(after(r.S, r.srcs, 9), PARTY.todas, 'internet back');
    r = await run(s, S => { S.balada(); S.balada(false); S.tipo('cantadas'); S.musica(false); S.balada(); }); r.S.musica(true); await tick(); const l = after(r.S, r.srcs, 6); all(l, PARTY.cantadas, 'another kind chosen outside'); assert.ok(new Set(l).size === 3, 'not the same one for ever: ' + l);
    r = await run(s, S => { S.balada(); S.proxima(); S.musica(false); }); const was = r.S.faixaAtual(); r.S.musica(true); await tick(); assert.equal(r.S.faixaAtual(), was, 'paused and on again: the same song goes on'); }
});
