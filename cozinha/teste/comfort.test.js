// Comfort (spec docs/specs/mao-na-massa-conforto.md, A1 to A6): the music ball covers nothing, the map shows the child and
// the next place together, the 3D kitchen fills its space, and a closed game can be continued.
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar, fazerPasso } = require('./navegador.js');
test.before(iniciar);
test.after(fechar);

const real = l => l.filter(e => !/GL Driver|GPU stall|WebGL/.test(e));
async function open(w, h, flags, calm) {
  const r = await abrir({ width: w, height: h }, { isMobile: true, hasTouch: true, reducedMotion: calm ? 'reduce' : 'no-preference' });
  await r.pg.goto(r.pg.url() + (flags || '')); return r;
}
// what the music covers among these selectors (only what can be seen)
const covered = (pg, sels) => pg.evaluate(list => {
  const m = document.querySelector('.trilha'), a = m.getBoundingClientRect(), hit = [];
  if (!m.classList.contains('mini')) hit.push('the music is open');
  for (const s of list) document.querySelectorAll('.tela.ativa ' + s).forEach(e => { const b = e.getBoundingClientRect(); if (b.width && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) hit.push(s + ' ' + e.textContent.trim().slice(0, 20)); });
  return hit;
}, sels);
const fill = pg => pg.evaluate(() => { const j = Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); });
async function toKitchen(pg) { await fill(pg); await pg.click('[data-lugar="casa"]', { force: true }); await pg.waitForSelector('#cozinha.ativa'); }

for (const [w, h] of [[390, 844], [360, 640], [844, 390]]) test(`music ${w}×${h}: only the ball, over no button`, { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(w, h, '&vila3d');
  await pg.click('#btEntrar'); await pg.waitForTimeout(700); assert.deepEqual(await covered(pg, ['#btCozinhar', '.nivel']), [], 'menu');
  await pg.click('[data-nivel="medio"]'); await pg.click('#btCozinhar'); await pg.waitForSelector('#receita.ativa');
  assert.deepEqual(await covered(pg, ['#btBuscar']), [], 'recipe');
  await pg.click('#btBuscar'); await pg.waitForSelector('#mapa.ativa'); assert.deepEqual(await covered(pg, ['.cesta .item']), [], 'map');
  await pg.click('.trilha .tr-abrir'); assert.equal(await pg.locator('.trilha .tr-som').isVisible(), true, 'a tap opens it'); assert.equal(await pg.locator('.trilha .tr-nome').isVisible(), false, 'no song name on a phone');
  await pg.goto(pg.url()); await pg.click('#btEntrar'); await pg.waitForSelector('#btContinuar'); await pg.waitForTimeout(700); assert.deepEqual(await covered(pg, ['#btCozinhar', '#btContinuar']), [], 'menu with a saved game');
  assert.deepEqual(real(erros), []); await ctx.close();
});

for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1280, 800]]) test(`map ${w}×${h}: the child and the next place are on the screen, from anywhere`, { timeout: 90000 }, async () => {
  const { ctx, pg, erros } = await open(w, h, '&vila3d&devagar');
  await comecar(pg, 'medio', 'bolo-cenoura');
  await pg.waitForFunction(() => window.Cidade3D && Cidade3D.estado(), null, { timeout: 15000 });
  await pg.waitForTimeout(1500);
  const first = await pg.evaluate(() => Cidade3D.medir());
  assert.ok(first.empty <= 0.35, 'empty grass ' + first.empty.toFixed(2));
  const bad = await pg.evaluate(async () => {
    const out = [], ids = CozinhaDados.LUGARES.map(l => l.id);
    for (const id of ids) { Cidade3D.porNaPorta(id, true); await new Promise(r => setTimeout(r, 120)); const m = Cidade3D.medir(); for (const k of ['chef', 'goal']) { const [x, y] = m[k]; if (x < 0.03 || x > 0.97 || y < 0.03 || y > 0.97) out.push(id + ' ' + k + ' ' + x.toFixed(2) + ',' + y.toFixed(2)); } }
    return out;
  });
  assert.deepEqual(bad, []); assert.deepEqual(real(erros), []); await ctx.close();
});

for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1280, 800]]) test(`kitchen ${w}×${h}: the 3D scene fills the space and nothing is cut`, { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(w, h, '&cozinha3d');
  await comecar(pg, 'medio', 'bolo-cenoura'); await toKitchen(pg); await pg.waitForSelector('#palco .diorama.d3 canvas', { timeout: 15000 }); await pg.waitForTimeout(300);
  const m = await pg.evaluate(() => {
    const b = s => document.querySelector(s).getBoundingClientRect(), p = b('#palco'), d = b('#palco .diorama'), q = b('.pergunta'), tools = [...document.querySelectorAll('.utensilio')].map(e => e.getBoundingClientRect());
    return { w: d.width / p.width, h: d.height / p.height, tall: d.height / innerHeight, ask: q.top >= p.top - 1 && q.bottom <= p.bottom + 1 && q.left >= p.left - 1 && q.right <= p.right + 1, tools: tools.every(r => r.top >= 0 && r.bottom <= innerHeight + 1),
      list: getComputedStyle(document.querySelector('#ficha')).display, dots: document.querySelectorAll('#passoBarra span').length, steps: Cozinha.jogo().passos.length, scroll: document.documentElement.scrollHeight - innerHeight };
  });
  assert.ok(m.w > 0.97 && m.h > 0.97, 'fills the stage: ' + JSON.stringify(m)); assert.ok(m.tall >= 0.4, 'tall enough: ' + m.tall.toFixed(2));
  assert.equal(m.ask, true, 'question whole'); assert.equal(m.tools, true, 'tools whole'); assert.equal(m.list, 'none'); assert.equal(m.dots, m.steps); assert.ok(m.scroll <= 1, 'the page does not scroll');
  assert.deepEqual(await covered(pg, ['.utensilio']), [], 'music');
  const paths = await pg.evaluate(() => { const ids = ['porta', 'pia', 'fogao', 'geladeira', 'bancada', 'mesa'], bad = []; for (const a of ids) for (const b of ids) if (a !== b && Cozinha3D.bate(a, b)) bad.push(a + '→' + b); return bad; });
  assert.deepEqual(paths, [], 'the cook walks around the furniture');
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('continue: from the village with the same basket; from the kitchen at the same step; gone when it is done', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '', true);   // calm: the finger waits for a still button
  await pg.click('#btEntrar'); assert.equal(await pg.locator('#btContinuar').isVisible(), false, 'nothing to continue yet');
  await pg.reload(); await comecar(pg, 'facil', 'vitamina');
  const id = await pg.evaluate(() => { const x = Cozinha.jogo().precisa[0]; document.querySelector('[data-lugar="mercado"]').click(); return x.id; });
  await pg.waitForSelector('#lugar.ativa'); await pg.evaluate(i => { Cozinha.jogo().cesta[i] = 1; Cozinha.ir('mapa'); }, id);
  await pg.reload(); await pg.click('#btEntrar');
  assert.match(await pg.textContent('#btContinuar'), /Continuar.*Vitamina/); await pg.click('#btContinuar'); await pg.waitForSelector('#mapa.ativa');
  assert.equal(await pg.evaluate(i => Cozinha.jogo().cesta[i], id), 1);
  await toKitchen(pg); await fazerPasso(pg); await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'utensilio'); await fazerPasso(pg); await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'utensilio');
  const before = await pg.evaluate(() => ({ done: Cozinha.jogo().cz.feitos, now: Cozinha.jogo().cz.atual, inside: JSON.stringify(Cozinha.jogo().cz.dentro) }));
  await pg.reload(); await pg.click('#btEntrar'); await pg.click('#btContinuar'); await pg.waitForSelector('#cozinha.ativa');
  assert.deepEqual(await pg.evaluate(() => ({ done: Cozinha.jogo().cz.feitos, now: Cozinha.jogo().cz.atual, inside: JSON.stringify(Cozinha.jogo().cz.dentro) })), before);
  await pg.click('#cozinha .voltar'); await pg.waitForSelector('#mapa.ativa');   // Back still goes to the village
  await pg.evaluate(() => Cozinha.terminar()); await pg.reload(); await pg.click('#btEntrar'); assert.equal(await pg.locator('#btContinuar').isVisible(), false, 'done: nothing to continue');
  await pg.evaluate(() => localStorage.setItem('bolinho:cozinha:partida', '{"v":1,"rec":"nope"}')); await pg.reload(); await pg.click('#btEntrar'); assert.equal(await pg.locator('#btContinuar').isVisible(), false, 'broken data');
  assert.deepEqual(real(erros), []); await ctx.close();
});
