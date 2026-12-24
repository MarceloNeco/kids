// Dança na Sala: gameplay on the TV side (streak, flash challenges, stars). Spec: docs/specs/danca-jogo.md.
// Run from the repository root: node --test teste/danca-jogo.test.js
const test = require('node:test');
const assert = require('node:assert');
const { tvPage } = require('./danca-util.js');

const start = async (pg, ids) => {   // players in, a requested song playing, countdown over
  await pg.evaluate((k) => { k.forEach((id) => DancaDebug.teste.tile(id, 'P' + id)); DancaDebug.teste.comando({ t: 'cmd', acao: 'carregar', video: 'a1' }); window.__state(1, 'a1'); }, ids);
  await pg.clock.runFor(2200);
};
const gain = (pg, id, e) => pg.evaluate(([k, v]) => { const a = DancaDebug.pontos[k].pontos; DancaDebug.teste.energia(k, v); return Math.round((DancaDebug.pontos[k].pontos - a) * 10) / 10; }, [id, e]);
const badge = (pg, id) => pg.evaluate((k) => { const m = DancaDebug.tiles[k].querySelector('.mult'); return m && getComputedStyle(m).display !== 'none' ? m.textContent : ''; }, id);
const banner = (pg) => pg.evaluate(() => { const e = document.getElementById('tvDesafio'); return e && e.classList.contains('ativa') ? e.textContent : null; });
const bonus = (pg, id) => pg.evaluate((k) => DancaDebug.pontos[k].bonus || 0, id);
// feeds energy to players every 400 ms for a while
const feed = async (pg, energies, ms) => { for (let t = 0; t < ms; t += 400) { await pg.evaluate((en) => Object.keys(en).forEach((k) => DancaDebug.teste.energia(k, en[k])), energies); await pg.clock.runFor(400); } };
const noPause = async (pg) => assert.equal(await pg.evaluate(() => window.__yt.pauses), 0, 'the game must not pause YouTube');

test('CA-1 and CA-2: streak multiplier x2 at 5 s, x3 at 10 s, never more; drops after 1.5 s of low energy', async () => {
  const errors = await tvPage(async (pg) => {
    await start(pg, ['a']);
    assert.equal(await gain(pg, 'a', 80), 8); assert.equal(await badge(pg, 'a'), '');
    await pg.clock.runFor(5100);
    assert.equal(await gain(pg, 'a', 80), 16); assert.equal(await badge(pg, 'a'), 'x2');
    await pg.clock.runFor(5000);
    assert.equal(await gain(pg, 'a', 80), 24); assert.equal(await badge(pg, 'a'), 'x3');
    await pg.clock.runFor(6000);
    assert.equal(await gain(pg, 'a', 80), 24, 'x3 is the most');
    assert.equal(await gain(pg, 'a', 50), 15, 'between 35 and 60 the streak holds');
    await gain(pg, 'a', 10); await pg.clock.runFor(1000);
    assert.equal(await badge(pg, 'a'), 'x3', 'one second of rest does not break it');
    await gain(pg, 'a', 10); await pg.clock.runFor(700); await gain(pg, 'a', 10);
    assert.equal(await badge(pg, 'a'), '', 'more than 1.5 s of low energy breaks the streak');
    assert.equal(await gain(pg, 'a', 80), 8);
    await noPause(pg);
  });
  assert.deepEqual(errors, []);
});

for (const [kind, word, winner, loser] of [['congela', 'CONGELA!', 'a', 'b'], ['rapido', 'MAIS RÁPIDO!', 'b', 'a']]) {
  test('CA-3/CA-4: flash challenge ' + word + ': 4 s banner, 500 bonus only for who did it', async () => {
    const errors = await tvPage(async (pg) => {
      await pg.evaluate((k) => { Math.random = () => (k === 'congela' ? 0.1 : 0.9); }, kind);
      await start(pg, ['a', 'b']);
      await feed(pg, { a: 5, b: 90 }, 24000);
      assert.equal(await banner(pg), null, 'no challenge before 25 s');
      await feed(pg, { a: 5, b: 90 }, 1600);
      assert.equal(await banner(pg), word);
      await feed(pg, { a: 5, b: 90 }, 4400);
      assert.equal(await banner(pg), null, 'the banner goes away after 4 s');
      assert.equal(await bonus(pg, winner), 500); assert.equal(await bonus(pg, loser), 0);
      assert.ok(await pg.evaluate((k) => DancaDebug.pontos[k].pontos >= 500, winner));
      await noPause(pg);
    });
    assert.deepEqual(errors, []);
  });
}

test('CA-5: no challenge while the song is paused', async () => {
  const errors = await tvPage(async (pg) => {
    await start(pg, ['a']);
    await pg.evaluate(() => window.__state(2));
    for (let i = 0; i < 12; i++) { await pg.clock.runFor(5000); assert.equal(await banner(pg), null); }
  });
  assert.deepEqual(errors, []);
});

test('CA-6: stars on the podium by the average energy of the song', async () => {
  const errors = await tvPage(async (pg) => {
    await start(pg, ['a', 'b', 'c']);
    await feed(pg, { a: 80, b: 45, c: 5 }, 8000);
    await pg.evaluate(() => window.__state(0));
    const lines = await pg.evaluate(() => Array.from(document.querySelectorAll('#tvRanking .linha')).map((l) => ({ name: (l.textContent.match(/P[abc]/) || [''])[0], stars: (l.querySelector('.estrelas') || { textContent: '' }).textContent.split('⭐').length - 1 })));
    assert.deepEqual(lines, [{ name: 'Pa', stars: 3 }, { name: 'Pb', stars: 2 }, { name: 'Pc', stars: 0 }]);
    await noPause(pg);
  });
  assert.deepEqual(errors, []);
});
