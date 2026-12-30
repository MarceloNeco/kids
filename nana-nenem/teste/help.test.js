// Nana Neném: the help button (docs/specs/bebe-fatia-4.md, RN-65 to RN-71, CA-96 to CA-111).
// Run from the repository root: node --test nana-nenem/teste/help.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./stage');
const { open, ready, state, until, wait, at, tap, saved, tabTo, withBaby, SECOND, arrive } = S;
test.before(S.start); test.after(S.stop);

const SCREENS = [[320, 568], [390, 844], [844, 390], [568, 320], [1024, 600]];
const view = s => ({ width: s[0], height: s[1] });
const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const help = pg => pg.evaluate(() => window.__game.help());
// the help that was asked for is on the screen (the one that comes by itself has no seconds left)
const asked = (pg, ms = 500) => until(pg, () => { const h = window.__game.help && window.__game.help(); return !!h && h.on && h.left > 0; }, null, ms);
const gone = (pg, ms = 500) => until(pg, () => { const h = window.__game.help(); return !h.on && h.left === 0; }, null, ms);
// a real tap on the button; "at once" is counted in drawings of the page, from the click to the first one with the hand: a slow
// laboratory stretches a drawing, and that is not the help being late (at 6 drawings a second, three are the half second of the spec)
const ask = async pg => {
  await pg.evaluate(() => {
    if (window.__timed) return; window.__timed = true;
    document.querySelector('#help').addEventListener('click', () => { let n = 0; window.__took = -1; (function f() { const h = window.__game.help(); if (h.on && h.left > 0) window.__took = n; else { n++; requestAnimationFrame(f); } })(); });
  });
  await pg.evaluate(() => { window.__took = -1; }); await pg.click('#help'); await until(pg, () => window.__took >= 0, null, 3000);
  const n = await pg.evaluate(() => window.__took); assert.ok(n <= 3, 'the help took ' + n + ' drawings'); await asked(pg, 1500);
};
// where the tip of the little hand goes while it is shown, for some time
const trail = (pg, ms) => pg.evaluate(ms => new Promise(ok => { const out = [], t = performance.now(); (function f() { const h = window.__game.help(); if (h.on) out.push({ x: h.x, y: h.y }); if (performance.now() - t < ms) requestAnimationFrame(f); else ok(out); })(); }), ms);
const nearest = (points, p) => Math.min.apply(null, points.map(q => gap(p, q)));
// the boxes of what is in sight, by selector
const boxes = (pg, sels) => pg.evaluate(sels => {
  const r = {}; sels.forEach(s => { r[s] = Array.from(document.querySelectorAll(s)).filter(e => !e.closest('[hidden]') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }); }); return r;
}, sels);
const over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > .5 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > .5;
const inside = (p, b) => p.x >= b[0] && p.x <= b[2] && p.y >= b[1] && p.y <= b[3];
// at rest for five drawings in a row: in the very moment a care begins the change of scene has not begun yet, and the page still says "at rest"
const rest = (pg, step) => pg.evaluate(k => new Promise((ok, bad) => { let n = 0; const t = performance.now(); (function f() {
  const s = window.__game.state(); n = !s.busy && !s.alone && window.__game.mix() === 1 && (k === null || s.step === k) ? n + 1 : 0;
  if (n >= 5) ok(); else if (performance.now() - t > 15000) bad(new Error('never at rest: ' + JSON.stringify([s.busy, s.alone, s.step, window.__game.mix()]))); else requestAnimationFrame(f);
})(); }), step === undefined ? null : step);
const ASLEEP = Object.assign({}, SECOND, { asleep: true, want: null });
const NAMELESS = { day: 2, nights: 1, plant: 2, asleep: true, want: null };
const toName = async opts => { const pg = await withBaby(NAMELESS, opts); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); await rest(pg); return pg; };
const toArrive = async opts => { const pg = await open(opts); await pg.click('#new'); await until(pg, () => { const s = window.__game.state(); return s.screen === 'arrive' && s.tips === 0 && !s.busy; }); return pg; };
// every screen of the game, by name
const SCREEN = {
  start: opts => withBaby([SECOND, SECOND], Object.assign({ stay: true }, opts)),
  arrive: toArrive,
  colors: async opts => { const pg = await open(opts); await arrive(pg); return pg; },
  name: toName,
  room: opts => withBaby(SECOND, Object.assign({ music: true }, opts)),
  night: opts => withBaby(ASLEEP, opts)
};
// what the button must stay clear of
const THINGS = ['.bolinho-nav', '.tela-inteira-bt', '.trilha', '#sky', '#tray', '#balloon', '#who', '#nokeep', '#start button', '#under button', '#name'];

test('CA-96: the help button is on every screen, in the same place, clear of everything else; a drawing with a name', { timeout: 240000 }, async () => {
  for (const size of SCREENS) {
    let place = null;
    for (const name of Object.keys(SCREEN)) {
      const pg = await SCREEN[name]({ viewport: view(size) }), what = name + ' ' + size.join('x');
      assert.equal(await pg.locator('#help').count(), 1, what + ': there is a help button'); await pg.click('#help'); await wait(350);
      await pg.evaluate(() => { document.querySelector('#nokeep').hidden = false; });
      const b = await boxes(pg, ['#help'].concat(THINGS)), h = b['#help'][0]; assert.ok(h, what + ': the help button is in sight');
      assert.ok(h[0] >= 0 && h[1] >= 0 && h[2] <= size[0] && h[3] <= size[1], what + ': whole on the screen ' + h);
      assert.ok(h[2] - h[0] >= 48 && h[3] - h[1] >= 48, what + ': at least 48 points ' + h);
      THINGS.forEach(s => b[s].forEach(o => assert.ok(!over(h, o), what + ': the help button touches ' + s + ' ' + JSON.stringify([h, o]))));
      if (size[0] < size[1]) assert.ok(h[0] < 20 && h[1] > 56 && h[1] < 72, what + ': upright, right under the home and exit buttons ' + h); else assert.ok(h[0] < 20 && h[3] > size[1] - 20, what + ': lying down, in the lower left corner ' + h);
      const face = await pg.evaluate(() => window.__game.face()); if (face) assert.ok(!over(h, [face.left, face.top, face.right, face.bottom]), what + ': over his face');
      if (place) assert.deepEqual(h.map(Math.round), place, what + ': always in the same place'); else place = h.map(Math.round);
      await pg.context().close();
    }
  }
  for (const [locale, word] of [['pt-BR', /Ajuda/], ['en-US', /Help/], ['es-ES', /Ayuda/]]) {
    const pg = await open({ locale }); assert.match(await pg.getAttribute('#help', 'aria-label'), word);
    assert.equal((await pg.locator('#help').innerText()).trim(), '', 'no letter in the button'); assert.ok(await pg.locator('#help svg path').count() >= 1, 'a drawing'); assert.equal(await pg.locator('#help svg text').count(), 0);
    await pg.context().close();
  }
});

test('CA-97: wherever he is, the help button is never over his face', { timeout: 240000 }, async () => {
  // how he gets to each place
  const PLACES = {
    mat: async opts => withBaby(SECOND, opts),
    lap: async opts => withBaby(Object.assign({}, SECOND, { want: 'lap' }), opts),
    shoulder: async opts => { const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' }), opts); await rest(pg); await tap(pg, await at(pg, 'care-lap')); await until(pg, () => window.__game.state().step === 1, null, 9000); return pg; },
    arms: async opts => withBaby(Object.assign({}, SECOND, { want: 'rock', today: 5 }), opts),
    changer: async opts => { const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' }), opts); await rest(pg); await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper'); await rest(pg); return pg; },
    crib: async opts => withBaby(ASLEEP, opts)
  };
  for (const size of SCREENS) for (const name of Object.keys(PLACES)) {
    const pg = await PLACES[name]({ viewport: view(size) }), what = name + ' ' + size.join('x'); await rest(pg); assert.equal((await state(pg)).place, name, what);
    const h = (await boxes(pg, ['#help']))['#help'][0], f = await pg.evaluate(() => window.__game.face()); assert.ok(h, what + ': the help button is in sight');
    assert.ok(!over(h, [f.left, f.top, f.right, f.bottom]), what + ': over his face ' + JSON.stringify([h, f])); await pg.context().close();
  }
});

test('CA-98, CA-110: asked in the room, the whole help comes at once and nothing of him changes', { timeout: 60000 }, async () => {
  const pg = await withBaby(SECOND); await rest(pg); const before = await saved(pg), was = await state(pg); assert.equal(was.want, 'feed'); assert.equal(was.hand, false);
  await ask(pg); let s = await state(pg); assert.ok(s.balloon, 'the balloon'); assert.ok(s.glow, 'the care glows'); assert.ok(s.hand, 'the little hand');
  assert.ok(await pg.evaluate(() => document.querySelector('#help').classList.contains('on')), 'the button is lit');
  // how far he turns his face while the help is shown: turning away is what he does when something is refused
  const turning = pg.evaluate(() => new Promise(ok => { let most = 0; const t = performance.now(); (function f() { most = Math.max(most, Math.abs(window.__baby.state().turn)); if (performance.now() - t < 1500) requestAnimationFrame(f); else ok(most); })(); }));
  const way = await trail(pg, 2600), care = await at(pg, 'care-feed'), him = await at(pg, 'baby'), turned = await turning;
  assert.ok(nearest(way, care) < 40, 'the hand starts at the care in the drawer: ' + nearest(way, care)); assert.ok(nearest(way, him) < 60, 'and goes to him: ' + nearest(way, him));
  s = await state(pg); assert.equal(s.care, null, 'no care began'); assert.deepEqual(s.baby, was.baby); assert.ok(turned < .5, 'he does not turn away: ' + turned);
  await gone(pg, 9000); await ask(pg); await gone(pg, 9000); await ask(pg); await wait(300); assert.deepEqual(await saved(pg), before, 'nothing kept changed');
  await pg.context().close();
});

test('CA-99: it stays six seconds, and the help that comes by itself keeps its own count meanwhile', { timeout: 60000 }, async () => {
  const pg = await withBaby(SECOND); await rest(pg); await wait(6000); assert.equal((await state(pg)).glow, false, 'six seconds of waiting: no glow by itself yet');
  await ask(pg); const t = Date.now();
  await wait(5000 - (Date.now() - t)); let h = await help(pg); assert.ok(h.on && h.left > 0, 'still there at 5 s');
  await wait(7500 - (Date.now() - t)); h = await help(pg); assert.equal(h.left, 0, 'over at 7.5 s');
  assert.equal(await pg.evaluate(() => document.querySelector('#help').classList.contains('on')), false, 'the button is no longer lit');
  // he has been waiting more than eleven seconds by now: the balloon and the glow are his own, as if the button had not been touched
  const s = await state(pg); assert.ok(s.balloon && s.glow, 'the balloon and the glow that come by themselves were not put back: ' + JSON.stringify([s.balloon, s.glow, s.hand]));
  await until(pg, () => window.__game.state().hand && window.__game.help().left === 0, null, 9000); await pg.context().close();
});

test('CA-100: in the middle of a care the hand makes the gesture of the step, where it is made', { timeout: 90000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await rest(pg); await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper');
  for (const [n, gesture] of [[0, 'pull'], [1, 'rub'], [2, 'drag'], [3, 'hold']]) {
    await rest(pg, n);
    await ask(pg); const h = await help(pg); assert.equal(h.gesture, gesture, 'step ' + n); assert.ok(await pg.evaluate(() => document.querySelector('#go').classList.contains('glow')), 'the thing glows, step ' + n);
    const way = await trail(pg, 2600), goal = await at(pg, 'goal'), thing = await at(pg, 'thing');
    assert.ok(nearest(way, goal) < 60, gesture + ': the hand is where the gesture is made: ' + nearest(way, goal));
    if (gesture === 'pull' || gesture === 'drag') assert.ok(nearest(way, thing) < 40, gesture + ': it starts at the thing: ' + nearest(way, thing));
    else way.forEach(p => assert.ok(gap(p, goal) < 60, gesture + ': it stays there: ' + gap(p, goal)));
    await tap(pg, await at(pg, 'thing'));
  }
  await pg.context().close();
});

test('CA-101: on arrival the hand takes the tip of the blanket to his tummy at once', { timeout: 60000 }, async () => {
  const pg = await toArrive(); await ask(pg); const way = await trail(pg, 2600), tip = await at(pg, 'tip'), goal = await at(pg, 'goal');
  assert.ok(nearest(way, tip) < 40, 'from the tip: ' + nearest(way, tip)); assert.ok(nearest(way, goal) < 40, 'to his tummy: ' + nearest(way, goal)); assert.equal((await state(pg)).tips, 0, 'no tip was folded');
  await pg.context().close();
});

test('CA-102: on the screens with one next button the hand taps it, and presses nothing', { timeout: 120000 }, async () => {
  const points = async (pg, sel, screen) => {
    await ask(pg); const way = await trail(pg, 1500), b = (await boxes(pg, [sel]))[sel][0]; assert.ok(b, sel + ' is in sight');
    way.forEach(p => assert.ok(inside(p, b), screen + ': the tip of the hand is inside ' + sel + ' ' + JSON.stringify([p, b])));
    assert.ok(await pg.evaluate(q => document.querySelector(q).classList.contains('glow'), sel), sel + ' glows'); assert.equal((await state(pg)).screen, screen, 'the screen did not change');
  };
  let pg = await SCREEN.start(); await points(pg, '#start .card', 'start'); await pg.context().close();
  pg = await SCREEN.colors(); await points(pg, '#ok', 'colors'); await pg.context().close();
  pg = await toName(); await points(pg, '#luck', 'name'); await pg.click('.nick >> nth=1'); await gone(pg); assert.equal(await pg.evaluate(() => document.querySelector('#luck').classList.contains('glow')), false, 'the dice no longer glows');
  await points(pg, '#nameok', 'name'); await pg.context().close();
  pg = await SCREEN.night(); await points(pg, '#more', 'night'); assert.equal((await state(pg)).baby.asleep, true); await pg.context().close();
});

test('CA-103, CA-104: a finger on the care ends the help; a tap on him does not', { timeout: 60000 }, async () => {
  const pg = await withBaby(SECOND); await rest(pg); await ask(pg);
  await tap(pg, await at(pg, 'baby')); await wait(400); let h = await help(pg); assert.ok(h.on && h.left > 0, 'a tap on him leaves the help');
  const care = await at(pg, 'care-feed'); await pg.mouse.move(care.x, care.y); await pg.mouse.down(); await gone(pg); assert.equal((await state(pg)).hand, false); await pg.mouse.up();
  await pg.context().close();
});

test('CA-105, CA-115: another button ends the help, by finger or by keyboard', { timeout: 60000 }, async () => {
  const pg = await SCREEN.colors(); await ask(pg); await pg.click('.blanket >> nth=1'); await gone(pg); assert.equal(await pg.evaluate(() => document.querySelector('#ok').classList.contains('glow')), false);
  assert.equal((await state(pg)).screen, 'colors');
  await ask(pg); await tabTo(pg, '.skin'); await pg.keyboard.press('Enter'); await gone(pg); assert.equal((await state(pg)).screen, 'colors'); await pg.context().close();
});

test('CA-106: asked during a change of scene, the help waits and then stays its whole time', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await rest(pg);
  await pg.evaluate(() => { window.__seen = []; (function f() { const s = window.__game.state(), h = window.__game.help ? window.__game.help() : {}; window.__seen.push([s.busy, !!h.on, h.left || 0]); requestAnimationFrame(f); })(); });
  await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().busy); await pg.click('#help');
  await until(pg, () => !window.__game.state().busy, null, 9000); await asked(pg); await wait(4000); const h = await help(pg); assert.ok(h.on && h.left > 0, 'still there four seconds after he arrived');
  const seen = await pg.evaluate(() => window.__seen), waiting = seen.filter(x => x[0] && x[2] > 0); assert.ok(waiting.length > 10, 'it was asked on the way: ' + waiting.length);
  waiting.forEach(x => { assert.equal(x[1], false, 'no hand on the way'); assert.equal(x[2], waiting[0][2], 'its time does not run on the way'); });
  await pg.context().close();
});

test('CA-107: the help goes away as soon as the step moves', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await rest(pg); await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper');
  await rest(pg, 0); await tap(pg, await at(pg, 'thing')); await rest(pg, 1); await ask(pg);
  const goal = await at(pg, 'goal'); await pg.mouse.move(goal.x, goal.y); await pg.mouse.down(); for (let i = 0; i < 8; i++) { await pg.mouse.move(goal.x + (i % 2 ? 30 : -30), goal.y); await wait(60); }
  const s = await state(pg), h = await help(pg); await pg.mouse.up(); assert.equal(s.step, 1, 'still rubbing'); assert.ok(s.at > 0, 'the step moved'); assert.equal(h.left, 0, 'the help is over'); assert.equal(h.on, false);
  await pg.context().close();
});

test('CA-108: asked again, its six seconds start again', { timeout: 60000 }, async () => {
  const pg = await withBaby(SECOND); await rest(pg); await ask(pg); const t = Date.now(); await wait(4000 - (Date.now() - t)); await pg.click('#help');
  await wait(8000 - (Date.now() - t)); const h = await help(pg); assert.ok(h.on && h.left > 0, 'still there at 8 s'); await pg.context().close();
});

test('CA-109: with the keyboard, Tab reaches the button and Enter asks', { timeout: 60000 }, async () => {
  const pg = await withBaby(SECOND); await rest(pg); await tabTo(pg, '#help'); await pg.keyboard.press('Enter'); await asked(pg);
  assert.ok(await pg.evaluate(() => document.activeElement === document.querySelector('#help')), 'the focus stays'); assert.equal((await state(pg)).care, null); await pg.context().close();
});

test('CA-111: no help button on the waiting screen', { timeout: 60000 }, async () => {
  const pg = await open({ before: p => p.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const e = document.querySelector('#help'); window.__first = e ? e.hidden : 'none'; }); }) });
  assert.equal(await pg.evaluate(() => window.__first), true, 'hidden while the game waits'); assert.equal(await pg.evaluate(() => document.querySelector('#help').hidden), false, 'in sight once it is ready');
  await pg.context().close();
});

// --- after the independent review (spec, "Revisão independente") ---

test('CA-112: on arrival the help comes at each of the three tips, and by itself too', { timeout: 120000 }, async () => {
  const tipAt = (pg, n) => until(pg, k => { const s = window.__game.state(); return s.screen === 'arrive' && s.tips === k && !s.busy; }, n, 9000);
  for (const size of [[390, 844], [844, 390]]) {
    const pg = await toArrive({ viewport: view(size) });
    for (let n = 0; n < 3; n++) {
      await tipAt(pg, n); await ask(pg); const way = await trail(pg, 2600), tip = await at(pg, 'tip'), goal = await at(pg, 'goal'), what = size.join('x') + ' tip ' + (n + 1);
      assert.ok(nearest(way, tip) < 40, what + ': from the tip: ' + nearest(way, tip)); assert.ok(nearest(way, goal) < 40, what + ': to his tummy: ' + nearest(way, goal));
      assert.ok((await help(pg)).left < 4.5, what + ': its time runs'); await tap(pg, tip);
    }
    await pg.context().close();
  }
  const pg = await toArrive(); await tap(pg, await at(pg, 'tip')); await tipAt(pg, 1); await until(pg, () => window.__game.state().hand, null, 7000); assert.equal((await help(pg)).left, 0, 'the hand by itself, at the second tip');
  await pg.context().close();
});

test('CA-113: asked while a step goes by itself, the help waits for the next step', { timeout: 90000 }, async () => {
  const waits = async (pg, gesture, what) => {
    await until(pg, () => window.__game.state().alone, null, 5000); await pg.click('#help'); await wait(150); const h = await help(pg); assert.ok(h.left > 0, what + ': the request is kept'); assert.equal(h.on, false, what + ': no hand while it goes by itself');
    await rest(pg, 1); await asked(pg, 3000); assert.equal((await help(pg)).gesture, gesture, what);
  };
  let pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await rest(pg); await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper'); await rest(pg, 0);
  await tap(pg, await at(pg, 'thing')); await waits(pg, 'rub', 'the diaper being taken off'); await pg.context().close();
  pg = await withBaby(SECOND); await rest(pg); await tap(pg, await at(pg, 'care-feed')); await waits(pg, 'pull', 'carried to her lap'); await pg.context().close();
});

test('CA-114: on the first screen nothing is under the help button nor under the mark of not keeping, down to a small phone', { timeout: 120000 }, async () => {
  for (const size of [[320, 568], [360, 520], [320, 480], [568, 320]]) for (const babies of [0, 3]) {
    const opts = { viewport: view(size) }, pg = babies ? await withBaby([SECOND, SECOND, SECOND], Object.assign({ stay: true }, opts)) : await open(opts), what = size.join('x') + ', ' + babies + ' babies';
    await pg.evaluate(() => { document.querySelector('#nokeep').hidden = false; }); const b = await boxes(pg, ['#help', '#nokeep', '#start button', '#start .card', '.bolinho-nav']), h = b['#help'][0], m = b['#nokeep'][0];
    assert.ok(h && m, what + ': both in sight'); assert.ok(b['#start .card'].length >= (babies || 1), what + ': the cards'); assert.ok(!over(h, m), what + ': the mark under the button ' + JSON.stringify([h, m]));
    assert.ok(m[0] >= 0 && m[1] >= 0 && m[2] <= size[0] && m[3] <= size[1], what + ': the mark is whole on the screen ' + m);
    b['#start button'].concat(b['.bolinho-nav']).forEach(o => { assert.ok(!over(h, o), what + ': the help button touches ' + JSON.stringify([h, o])); assert.ok(!over(m, o), what + ': the mark touches ' + JSON.stringify([m, o])); });
    b['#start .card'].forEach(o => assert.ok(o[0] >= 0 && o[1] >= 56 && o[2] <= size[0] && o[3] <= size[1], what + ': a card is cut ' + o));
    await pg.context().close();
  }
});
