// Dança na Sala: look and animation of the TV side. Spec: docs/specs/danca-aparencia.md.
// Run from the repository root: node --test teste/danca-aparencia.test.js
const test = require('node:test');
const assert = require('node:assert');
const { tvPage } = require('./danca-util.js');

const count = (pg) => pg.evaluate(() => { const e = document.getElementById('tvConta'); return e && e.classList.contains('ativa') ? e.textContent : null; });
const points = (pg, id) => pg.evaluate((k) => Math.round(DancaDebug.pontos[k].pontos), id);

test('CA-1: dancing figures on the waiting screen: drawn, animated, no faces, nothing from outside', async () => {
  const errors = await tvPage(async (pg) => {
    const f = await pg.evaluate(() => {
      const box = document.getElementById('tvDanca'); if (!box) return null;
      const svgs = Array.from(box.querySelectorAll('svg'));
      return { inCover: !!box.closest('#tvCapa'), n: svgs.length, images: box.querySelectorAll('image, img, text, foreignObject').length,
        heads: svgs.map((s) => s.querySelectorAll('circle, ellipse').length), visible: box.getBoundingClientRect().height > 100,
        animated: svgs.every((s) => Array.from(s.querySelectorAll('*')).concat(s).some((e) => getComputedStyle(e).animationName !== 'none')) };
    });
    assert.ok(f, 'no #tvDanca on the waiting screen');
    assert.equal(f.inCover, true); assert.ok(f.n >= 3, 'at least 3 figures, got ' + f.n);
    assert.equal(f.images, 0, 'no image, photo or text inside the figures');
    assert.deepEqual(f.heads, f.heads.map(() => 1), 'one round shape per figure: a head with no eyes or mouth');
    assert.equal(f.visible, true); assert.equal(f.animated, true, 'every figure moves');
  });
  assert.deepEqual(errors, []);
});

test('CA-2 and CA-3: 3, 2, 1, DANÇA! when a requested song starts; points wait for it; YouTube is never paused', async () => {
  const errors = await tvPage(async (pg) => {
    await pg.evaluate(() => { DancaDebug.teste.tile('a', 'Lara'); DancaDebug.teste.comando({ t: 'cmd', acao: 'carregar', video: 'a1' }); });
    assert.equal(await count(pg), null, 'no countdown before the song plays');
    await pg.evaluate(() => window.__state(1, 'a1'));
    assert.equal(await count(pg), '3');
    await pg.evaluate(() => DancaDebug.teste.energia('a', 80));
    assert.equal(await points(pg, 'a'), 0, 'no points during the countdown');
    await pg.clock.runFor(800); assert.equal(await count(pg), '2');
    await pg.clock.runFor(700); assert.equal(await count(pg), '1');
    await pg.evaluate(() => DancaDebug.teste.energia('a', 80));
    assert.equal(await points(pg, 'a'), 0);
    await pg.clock.runFor(700); assert.equal(await count(pg), 'DANÇA!');
    await pg.evaluate(() => DancaDebug.teste.energia('a', 80));
    assert.ok(await points(pg, 'a') > 0, 'points count from DANÇA! on');
    await pg.clock.runFor(1500); assert.equal(await count(pg), null, 'countdown gone');
    assert.equal(await pg.evaluate(() => window.__yt.pauses), 0, 'the countdown must not pause YouTube');
  });
  assert.deepEqual(errors, []);
});

test('CA-4: no countdown between two playlist songs (the podium is the transition)', async () => {
  const errors = await tvPage(async (pg) => {
    await pg.evaluate(() => { DancaDebug.teste.comando({ t: 'cmd', acao: 'carregar', video: 'a1' }); window.__state(1, 'a1'); });
    await pg.clock.runFor(5000);
    await pg.evaluate(() => window.__state(0));
    await pg.clock.runFor(1500);
    await pg.evaluate(() => window.__state(1, 'b2'));
    assert.equal(await count(pg), null);
  });
  assert.deepEqual(errors, []);
});

test('CA-5 and CA-6: a player card comes in animated; podium lines come in one after the other', async () => {
  const errors = await tvPage(async (pg) => {
    await pg.evaluate(() => { DancaDebug.teste.tile('a', 'Lara'); DancaDebug.teste.tile('b', 'Bia'); });
    assert.equal(await pg.evaluate(() => getComputedStyle(DancaDebug.tiles.a).animationName), 'entra');
    await pg.evaluate(() => { DancaDebug.teste.comando({ t: 'cmd', acao: 'carregar', video: 'a1' }); window.__state(1, 'a1'); });
    await pg.clock.runFor(4000);
    await pg.evaluate(() => { for (let i = 0; i < 10; i++) { DancaDebug.teste.energia('a', 90); DancaDebug.teste.energia('b', 40); } window.__state(0); });
    const lines = await pg.evaluate(() => Array.from(document.querySelectorAll('#tvRanking .linha')).map((l) => ({ text: l.textContent, anim: getComputedStyle(l).animationName, delay: parseFloat(getComputedStyle(l).animationDelay) })));
    assert.equal(lines.length, 2);
    assert.match(lines[0].text, /Lara/); assert.match(lines[1].text, /Bia/);
    assert.deepEqual(lines.map((l) => l.anim), ['podio', 'podio']);
    assert.ok(lines[1].delay > lines[0].delay, 'the second line comes in after the first');
  });
  assert.deepEqual(errors, []);
});
