// The town seen from close: stopped at the door of each place, the cook shows (spec docs/specs/mao-na-massa-cidade-lugares.md,
// rules C1 to C4, criteria CA-4 to CA-6). node --test cozinha/teste/town-sight.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');
test.before(iniciar);
test.after(fechar);

const real = l => l.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e));
const PLACES = ['casa', 'feira', 'mercado', 'padaria', 'horta', 'pomar', 'galinheiro', 'vaca', 'rio', 'vizinha'];
const cover = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

// the cook put at each door, the way he is when he comes out of a place; the camera and the cars are given time to settle
async function round(pg, tag) {
  const bad = [], seenAt = {};
  for (const id of PLACES) {
    await pg.evaluate(i => Cidade3D.porNaPorta(i, true), id);
    await pg.waitForFunction(() => { const e = Cidade3D.estado(); return e.vista === 'perto' && !e.andando; });
    await pg.waitForTimeout(2600);
    const calls = await pg.evaluate(() => Cidade3D.estado().desenhos);
    const m = await pg.evaluate(() => {
      const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, s = Cidade3D.aVista();
      const names = [...document.querySelectorAll('#vila [data-lugar]')].filter(b => !b.classList.contains('escondido') && getComputedStyle(b).visibility !== 'hidden' && b.getBoundingClientRect().width > 0).map(b => ({ id: b.getAttribute('data-lugar'), r: r(b) }));
      const top = Math.max(...[...document.querySelectorAll('#mapa .cabeca, #mapa .missao')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.getBoundingClientRect().bottom));
      return { s, names, top, basket: document.querySelector('#cestaMapa').getBoundingClientRect().top, vista: Cidade3D.estado().vista };
    });
    const s = m.s, where = tag + ' ' + id; seenAt[id] = +s.part.toFixed(2);
    if (m.vista !== 'perto') bad.push(where + ': the view is not the close one (' + m.vista + ')');
    if (!(s.part >= 0.9)) bad.push(where + ': ' + Math.round(s.part * 100) + ' % of the cook in sight');
    if (s.part > 1.02) bad.push(where + ': the meter says ' + Math.round(s.part * 100) + ' % (more than all of him: it counts something that is not the cook)');
    if (!s.box || s.cut) bad.push(where + ': the picture cuts the cook');
    else {
      const floor = Math.min(s.scene[3], m.basket), roof = Math.max(s.scene[1], m.top);
      if (s.box[3] > floor + 1) bad.push(where + ': the cook goes ' + Math.round(s.box[3] - floor) + ' points under the basket');
      if (s.box[1] < roof - 1) bad.push(where + ': the cook goes ' + Math.round(roof - s.box[1]) + ' points under the top strip');
      if (s.box[0] < s.scene[0] + 1 || s.box[2] > s.scene[2] - 1) bad.push(where + ': the cook touches the side of the scene');
    }
    const head = (s.head[2] - s.head[0]) * (s.head[3] - s.head[1]);
    for (const n of m.names) { const c = cover(n.r, s.head) / head; if (c > 0.05) bad.push(where + ': the name of "' + n.id + '" covers ' + Math.round(c * 100) + ' % of the head of the cook'); }
    if (!(calls <= 120)) bad.push(where + ': ' + calls + ' drawings a frame');
  }
  return { bad, seenAt };
}

for (const [w, h] of [[390, 844], [844, 390], [1024, 768]]) {
  test('CA-4, CA-5, CA-6 cidade de perto ' + w + '×' + h + ': parado em cada porta, o cozinheiro aparece inteiro, sem nome na cabeça', { timeout: 300000 }, async () => {
    const r = await abrir({ width: w, height: h }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }), pg = r.pg;
    await pg.goto(pg.url() + '&vila3d&devagar');
    await comecar(pg, 'medio', 'bolo-cenoura');
    await pg.waitForFunction(() => window.Cidade3D && Cidade3D.estado(), null, { timeout: 20000 }); await pg.waitForTimeout(1500);
    // first with the basket empty (the next place is somewhere in the town), then full (the next place is home)
    const a = await round(pg, 'empty basket');
    await pg.evaluate(() => { const j = Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); Cozinha.mostrar('mapa'); });
    await pg.waitForTimeout(800);
    const b = await round(pg, 'full basket');
    if (process.env.TOWN_NUMBERS) console.log(w + '×' + h, JSON.stringify(a.seenAt), JSON.stringify(b.seenAt));
    assert.deepEqual(a.bad.concat(b.bad), []);
    assert.deepEqual(real(r.erros), []); await r.ctx.close();
  });
}

// CA-8 (found by the independent review): the cars of the street never stop inside the car of the cook. He walks for real to
// the door, the cars run at their speed, and for half a minute the distance from his car to every other car is read.
for (const [w, h, id] of [[1024, 768, 'mercado'], [390, 844, 'galinheiro'], [1024, 768, 'vizinha']]) {
  test('CA-8 ' + w + '×' + h + ' ' + id + ': os carros da rua não param em cima do carro do cozinheiro', { timeout: 200000 }, async () => {
    const r = await abrir({ width: w, height: h }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }), pg = r.pg;
    await pg.goto(pg.url() + '&vila3d&devagar');
    await comecar(pg, 'medio', 'bolo-cenoura');
    await pg.waitForFunction(() => window.Cidade3D && Cidade3D.estado(), null, { timeout: 20000 }); await pg.waitForTimeout(1000);
    await pg.evaluate(i => Cidade3D.andar(i, () => {}), id);
    await pg.waitForFunction(() => !Cidade3D.estado().andando, null, { timeout: 60000 }); await pg.waitForTimeout(1500);
    let least = 1e9, n = 0, close = 0; const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      const e = await pg.evaluate(() => Cidade3D.estado()); assert.ok(e.carros.length > 0, 'there are cars in the street');
      const d = Math.min(...e.carros.map(c => Math.hypot(c[0] - e.carro.x, c[1] - e.carro.z))); least = Math.min(least, d); n++; if (d < 2) close++;
      await pg.waitForTimeout(400);
    }
    if (process.env.TOWN_NUMBERS) console.log(w + '×' + h, id, 'least', least.toFixed(2), 'close', close + '/' + n);
    assert.ok(n > 30, 'the street was watched (' + n + ' readings)');
    assert.ok(least >= 2, 'a car of the street came to ' + least.toFixed(2) + ' of the car of the cook (' + close + ' of ' + n + ' readings under 2; a car is 2.9 long and 1.7 wide)');
    assert.deepEqual(real(r.erros), []); await r.ctx.close();
  });
}

// CA-10 (seen in the pictures of 0.22.0): he comes out of a place and appears at its door at once; a car of the street that was
// already there drove on through his parked car. Many doors, many moments of the traffic.
test('CA-10 1024×768: ao aparecer de uma vez na porta, nenhum carro da rua fica dentro do carro do cozinheiro', { timeout: 300000 }, async () => {
  const r = await abrir({ width: 1024, height: 768 }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }), pg = r.pg;
  await pg.goto(pg.url() + '&vila3d&devagar');
  await comecar(pg, 'medio', 'bolo-cenoura');
  await pg.waitForFunction(() => window.Cidade3D && Cidade3D.estado(), null, { timeout: 20000 }); await pg.waitForTimeout(1000);
  const bad = []; let n = 0;
  for (let turn = 0; turn < 4; turn++) for (const id of PLACES) {
    await pg.evaluate(i => Cidade3D.porNaPorta(i, true), id);
    // parked past its own lane, towards the kerb: a car that drives by in the other lane (0.78 from the middle of the street) passes 2 away
    const e0 = await pg.evaluate(() => Cidade3D.estado()), across = Math.abs(e0.carro.z - e0.chef.z);
    if (across + 0.78 < 2) bad.push(id + ': his car is parked ' + across.toFixed(2) + ' from the middle of the street, the other lane passes at ' + (across + 0.78).toFixed(2));
    for (let k = 0; k < 8; k++) {
      await pg.waitForTimeout(300); const e = await pg.evaluate(() => Cidade3D.estado()); n++;
      const d = Math.min(...e.carros.map(c => Math.hypot(c[0] - e.carro.x, c[1] - e.carro.z)));
      if (d < 2) { bad.push(id + ' (turn ' + turn + ', reading ' + k + '): a car of the street at ' + d.toFixed(2) + ' of the car of the cook'); break; }
    }
  }
  assert.ok(n > 200, 'the street was watched (' + n + ' readings)');
  assert.deepEqual(bad, []); assert.deepEqual(real(r.erros), []); await r.ctx.close();
});

// CA-9 (found by the independent review): the meter never says more than all of the cook. Far things in the mist of the town
// were counted as his: with the town turned, on a tall phone, it said thousands of per cent, and "at least 90 %" passed for nothing.
test('CA-9 412×915: o medidor nunca diz mais que o cozinheiro inteiro (cidade girada e cidade inteira)', { timeout: 200000 }, async () => {
  const r = await abrir({ width: 412, height: 915 }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }), pg = r.pg;
  await pg.goto(pg.url() + '&vila3d&devagar');
  await comecar(pg, 'medio', 'bolo-cenoura');
  await pg.waitForFunction(() => window.Cidade3D && Cidade3D.estado(), null, { timeout: 20000 }); await pg.waitForTimeout(1000);
  const bad = [];
  for (const turns of [1, 2, 3]) {
    await pg.evaluate(() => Cidade3D.girar(1)); await pg.waitForTimeout(1200);
    for (const id of ['casa', 'feira', 'pomar']) {
      await pg.evaluate(i => Cidade3D.porNaPorta(i, true), id); await pg.waitForTimeout(1500);
      const s = await pg.evaluate(() => Cidade3D.aVista());
      if (!(s.part >= 0) || s.part > 1.02) bad.push(turns + ' turns, ' + id + ': ' + Math.round(s.part * 100) + ' %');
    }
  }
  await pg.evaluate(() => Cidade3D.vista('tudo')); await pg.waitForTimeout(1500);
  const whole = await pg.evaluate(() => Cidade3D.aVista()); if (!(whole.part >= 0) || whole.part > 1.02) bad.push('whole town: ' + Math.round(whole.part * 100) + ' %');
  assert.deepEqual(bad, []);
  assert.deepEqual(real(r.erros), []); await r.ctx.close();
});
