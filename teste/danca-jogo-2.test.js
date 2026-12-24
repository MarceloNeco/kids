// Dança na Sala: shared rules for TV and phone-only, sounds, phone status, podium, comfort. Spec: docs/specs/danca-jogo-2.md.
// Run from the repository root: node --test teste/danca-jogo-2.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { tvPage, root } = require('./danca-util.js');

const start = async (pg, ids) => {
  await pg.evaluate((k) => { k.forEach((id) => DancaDebug.teste.tile(id, 'P' + id)); DancaDebug.teste.comando({ t: 'cmd', acao: 'carregar', video: 'a1' }); window.__state(1, 'a1'); }, ids);
  await pg.clock.runFor(2200);
};
const feed = async (pg, energies, ms) => { for (let t = 0; t < ms; t += 400) { await pg.evaluate((en) => Object.keys(en).forEach((k) => DancaDebug.teste.energia(k, en[k])), energies); await pg.clock.runFor(400); } };
const banner = (pg) => pg.evaluate(() => { const e = document.getElementById('tvDesafio'); return e.classList.contains('ativa') ? e.textContent : null; });

test('CA-1 and CA-2: one set of rules for the TV and for phone-only', async () => {
  const errors = await tvPage(async (pg) => {
    const r = await pg.evaluate(() => {
      const J = DancaDebug.teste.jogo, j = J.novo('Lara'), t0 = 1000000, out = {};
      J.pontuar(j, 80, t0, 0.3); out.first = +j.pontos.toFixed(2);
      J.pontuar(j, 80, t0 + 5100, 0.3); out.second = +(j.pontos - out.first).toFixed(2); out.mult = j.mult;
      const st = { desafio: null, proxDesafio: t0 }, players = { eu: j };
      Math.random = () => 0.9;
      out.begin = J.passo(st, t0 + 10, true, players);
      st.desafio.soma.eu = [900, 10];
      out.mid = J.passo(st, t0 + 2000, true, players);
      out.end = J.passo(st, t0 + 4100, true, players);
      out.bonus = j.bonus; out.next = st.proxDesafio - (t0 + 4100);
      return out;
    });
    assert.equal(r.first, 2.4); assert.equal(r.second, 4.8); assert.equal(r.mult, 2);
    assert.deepEqual(r.begin, { inicio: 'rapido' }); assert.equal(r.mid, null);
    assert.deepEqual(r.end, { fim: 'rapido', ganhou: ['eu'] }); assert.equal(r.bonus, 500); assert.equal(r.next, 30000);
  });
  assert.deepEqual(errors, []);
  const src = fs.readFileSync(path.join(root, 'danca-na-sala/app.js'), 'utf8');
  assert.match(src, /jogoPontuar\(solo\.j,/, 'phone-only must score with the shared rule');
  assert.match(src, /jogoDesafioPasso\(solo,/, 'phone-only must run the shared challenge step');
  assert.match(src, /jogoPontuar\(j, e, agora, 1\)/, 'the TV must score with the shared rule');
  assert.match(src, /solo\.semDesafios = !desafiosLigados\(\)/, 'phone-only must honour the saved challenge switch');
});

test('CA-3: game sounds are asked for in order: countdown, go, challenge, prize, podium', async () => {
  const errors = await tvPage(async (pg) => {
    await pg.evaluate(() => { Math.random = () => 0.9; });
    await start(pg, ['a']);
    assert.deepEqual(await pg.evaluate(() => DancaDebug.sons), ['conta', 'conta', 'conta', 'vai']);
    await feed(pg, { a: 90 }, 30400);
    await pg.evaluate(() => window.__state(0));
    assert.deepEqual(await pg.evaluate(() => DancaDebug.sons.slice(4)), ['desafio', 'premio', 'podio']);
    assert.equal(await pg.evaluate(() => window.__yt.pauses), 0);
  });
  assert.deepEqual(errors, []);
});

test('CA-4: the state message carries multiplier and challenge, and the phone shows them', async () => {
  const errors = await tvPage(async (pg) => {
    await pg.evaluate(() => { Math.random = () => 0.1; });
    await start(pg, ['a']);
    await feed(pg, { a: 90 }, 26000);
    const m = await pg.evaluate(() => DancaDebug.teste.estado());
    assert.equal(m.pontos.a.mult, 3); assert.equal(m.desafio, 'congela');
    const shown = await pg.evaluate((msg) => { msg.pontos.a.mult = 2; DancaDebug.teste.mostrarEstado(msg);
      return { row: document.querySelector('#placar div').textContent, banner: document.getElementById('celDesafio').textContent, on: document.getElementById('celDesafio').classList.contains('ativa') }; }, m);
    assert.match(shown.row, /x2/); assert.equal(shown.banner, 'CONGELA!'); assert.equal(shown.on, true);
    const off = await pg.evaluate((msg) => { msg.desafio = ''; DancaDebug.teste.mostrarEstado(msg); return document.getElementById('celDesafio').classList.contains('ativa'); }, m);
    assert.equal(off, false);
  });
  assert.deepEqual(errors, []);
});

test('CA-5 and CA-6: podium counts up, champion highlighted, house record kept on the device', async () => {
  const errors = await tvPage(async (pg) => {
    await start(pg, ['a', 'b']);
    await feed(pg, { a: 90, b: 40 }, 6000);
    await pg.evaluate(() => window.__state(0));
    const read = () => pg.evaluate(() => ({ nums: Array.from(document.querySelectorAll('#tvRanking .linha b')).map((b) => +b.textContent), first: document.querySelector('#tvRanking .linha').classList.contains('campea'),
      rec: (document.querySelector('#tvRanking .recorde') || { textContent: '' }).textContent, final: Object.keys(DancaDebug.pontos).map((k) => Math.round(DancaDebug.pontos[k].pontos)).sort((x, y) => y - x) }));
    let p = await read();
    assert.deepEqual(p.nums, [0, 0], 'points start at 0'); assert.equal(p.first, true);
    await pg.clock.runFor(600); p = await read();
    assert.ok(p.nums[0] > 0 && p.nums[0] < p.final[0], 'counting up: ' + p.nums[0]);
    await pg.clock.runFor(1000); p = await read();
    assert.deepEqual(p.nums, p.final);
    assert.match(p.rec, /Novo recorde da casa/);
    const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('danca:recorde')));
    assert.equal(saved.p, p.final[0]); assert.equal(saved.nome, 'Pa');
    // a second, weaker song: the record is shown, not beaten
    await pg.evaluate(() => { DancaDebug.teste.comando({ t: 'cmd', acao: 'carregar', video: 'b2' }); window.__state(1, 'b2'); });
    await pg.clock.runFor(2200); await feed(pg, { a: 30, b: 20 }, 2000);
    await pg.evaluate(() => window.__state(0)); await pg.clock.runFor(1700);
    const q = await read();
    assert.ok(!/Novo/.test(q.rec), q.rec); assert.match(q.rec, new RegExp('Recorde da casa: ' + saved.p));
    assert.equal(await pg.evaluate(() => JSON.parse(localStorage.getItem('danca:recorde')).p), saved.p);
  });
  assert.deepEqual(errors, []);
});

test('CA-7: challenges can be turned off and on from the phone', async () => {
  const errors = await tvPage(async (pg) => {
    await pg.evaluate(() => DancaDebug.teste.comando({ t: 'cmd', acao: 'desafios', on: false }));
    await start(pg, ['a']);
    for (let i = 0; i < 12; i++) { await feed(pg, { a: 90 }, 5200); assert.equal(await banner(pg), null); }
    await pg.evaluate(() => DancaDebug.teste.comando({ t: 'cmd', acao: 'desafios', on: true }));
    await feed(pg, { a: 90 }, 1200);
    assert.ok(await banner(pg), 'the challenge is back');
    assert.ok(await pg.evaluate(() => !!document.getElementById('btDesafios')), 'the phone has the button');
  });
  assert.deepEqual(errors, []);
});

test('CA-8: reduce motion: no decorative animation on the waiting screen', async () => {
  const errors = await tvPage(async (pg) => {
    const names = await pg.evaluate(() => Array.from(document.querySelectorAll('#tvDanca svg, #tvDanca .corpo, #tvDanca .bracoE')).map((e) => getComputedStyle(e).animationName));
    assert.ok(names.length >= 9); assert.deepEqual(names.filter((n) => n !== 'none'), []);
  }, { reducedMotion: 'reduce' });
  assert.deepEqual(errors, []);
});
