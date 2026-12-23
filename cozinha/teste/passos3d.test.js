// The recipe steps in 3D (spec docs/specs/mao-na-massa-passos-3d.md). node --test cozinha/teste/passos3d.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar, fazerPasso, cozinhar, circulos, deslizar } = require('./navegador.js');
const D = require('../dados.js');

test.before(iniciar);
test.after(fechar);
const clean = l => l.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e));

async function open3d(size, rec, level, motion) {
  const r = await abrir(size, { isMobile: true, hasTouch: true, reducedMotion: motion || 'reduce' });
  r.pg.setDefaultTimeout(10000);
  await r.pg.goto(r.pg.url() + '&passo3d');
  await r.pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' });
  await kitchen(r.pg, rec, level); return r;
}
async function kitchen(pg, rec, level) {
  await comecar(pg, level, rec);
  await pg.evaluate(() => { const j = window.Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); });
  await pg.click('[data-lugar="casa"]', { force: true }); await pg.waitForSelector('#cozinha.ativa');
}
const state = pg => pg.evaluate(() => Steps3D.estado());
const step = pg => pg.evaluate(() => { const j = Cozinha.jogo(); return j.passos.find(p => p.id === j.cz.atual); });
// play until the wanted step is open (tool already picked)
async function until(pg, want) {
  for (let i = 0; i < 40; i++) {
    await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'utensilio');
    const p = await step(pg);
    if (want(p)) { await pg.click('[data-u="' + p.u + '"]'); await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao'); await pg.waitForFunction(() => window.Steps3D && Steps3D.estado() && Steps3D.estado().quadros > 1); return p; }
    await fazerPasso(pg);
  }
  throw new Error('step not found');
}

// A1, A2: every recipe from the first step to the last, on the hard-enough level that has every step
const thirds = [0, 1, 2].map(k => D.RECEITAS.filter((r, i) => i % 3 === k));
thirds.forEach((list, k) => test('as receitas inteiras em 3D (' + list.map(r => r.id).join(', ') + ')', { timeout: 150000 }, async () => {
  for (const rec of list) {
    const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, rec.id, 'medio');
    await pg.evaluate(() => { window.__seen = []; const old = Cozinha.jogo; let last = ''; setInterval(() => { const s = window.Steps3D && Steps3D.estado(), j = old(); if (s && j.cz && j.cz.fase === 'acao' && last !== j.cz.atual && s.quadros > 0) { last = j.cz.atual; __seen.push([last, s.acao, Stage3D.stats.calls]); } }, 8); });
    await cozinhar(pg);
    const seen = await pg.evaluate(() => __seen), steps = await pg.evaluate(() => Cozinha.jogo().passos.map(p => [p.id, p.a, (p.ing || []).length]));
    for (const [id, a, n] of steps) { if (a === 'lavar' && !n) continue; const s = seen.find(x => x[0] === id); assert.ok(s, rec.id + ': o passo ' + id + ' não abriu em 3D'); assert.equal(s[1], a); assert.ok(s[2] <= 90, rec.id + ' ' + id + ': ' + s[2] + ' desenhos'); }
    assert.equal(await pg.evaluate(() => Stage3D.stats.contexts), 1, 'uma tela WebGL só');
    assert.deepEqual(clean(erros), [], rec.id); await ctx.close();
  }
}));

test('cortar: o alimento vira fatias, uma a cada corte', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, 'bolo-cenoura', 'facil', 'no-preference');
  await until(pg, p => p.a === 'cortar');
  assert.equal((await state(pg)).soltas, 0, 'começa inteiro');
  await deslizar(pg, '#palco .tabua-alvo'); await pg.waitForTimeout(250); assert.equal((await state(pg)).soltas, 1);
  await deslizar(pg, '#palco .tabua-alvo'); await pg.waitForTimeout(250); assert.equal((await state(pg)).soltas, 2);
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('despejar: o jorro cai dentro do recipiente em todas as combinações', { timeout: 90000 }, async () => {
  const pairs = {}; D.RECEITAS.forEach(r => r.passos.forEach(p => { if (p.a === 'despejar') pairs[p.de + '>' + p.u] = r.id; }));
  assert.ok(Object.keys(pairs).length >= 8);
  const { ctx, pg } = await open3d({ width: 390, height: 844 }, 'bolo-cenoura', 'medio', 'no-preference');
  for (const k of Object.keys(pairs)) {
    const [from, to] = k.split('>'), m = await pg.evaluate(([a, b]) => Steps3D.medirDespejo(a, b), [from, to]);
    assert.ok(m.length > 5, k);
    for (const s of m) assert.ok(s.fora <= s.boca * 0.8 && s.alto > 0, k + ': cai fora ' + JSON.stringify(s));
  }
  await ctx.close();
});

test('o que foi posto continua na tigela: a massa engole os pedaços, a salada não', { timeout: 90000 }, async () => {
  for (const [rec, stays] of [['cookies', false], ['salada-frutas', true]]) {
    const { ctx, pg } = await open3d({ width: 390, height: 844 }, rec, 'medio');
    const p = await until(pg, x => x.a === 'mexer'), s = await state(pg);
    assert.ok(s.nivel > 0.1 && s.pedacos > 0, rec + ': nada na tigela ' + JSON.stringify(s));
    await circulos(pg, '#palco .alvo-giro', 3.4); await pg.waitForFunction(id => Cozinha.jogo().cz.feitos.includes(id), p.id);
    const left = await pg.evaluate(o => Steps3D.pedacosDe(Cozinha.jogo().cz.dentro[o]), p.em);
    assert.equal(left > 0, stays, rec + ': sobraram ' + left); await ctx.close();
  }
});

for (const [w, h, part] of [[390, 844, 0.55], [844, 390, 0.4], [1280, 800, 0.4]]) test('cena grande e botão do passo à mão em ' + w + '×' + h, { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: w, height: h }, 'panqueca', 'medio');
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    await pg.waitForFunction(() => ['utensilio', 'fim'].includes(Cozinha.jogo().cz.fase) || Cozinha.atual() === 'pronto'); if (await pg.evaluate(() => Cozinha.atual() === 'pronto')) break;
    const p = await step(pg);
    if (!seen.has(p.a) && !(p.a === 'lavar' && !p.ing.length)) {
      seen.add(p.a); await until(pg, x => x.id === p.id);
      const m = await pg.evaluate(() => {
        const s = document.querySelector('#palco .cena3d').getBoundingClientRect(), bad = [];
        document.querySelectorAll('#palco button:not([hidden]), #palco [role=button], #palco .alvo-giro').forEach(b => { const r = b.getBoundingClientRect(); if (!r.width) return; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (r.top < 0 || r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || !(b === e || b.contains(e))) bad.push(b.className + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); });
        const music = document.querySelector('#trilha-bt, .trilha-bt, [data-trilha]'); return { h: s.height / innerHeight, bad, music: !!music };
      });
      assert.ok(m.h >= part, p.a + ': cena com ' + Math.round(m.h * 100) + '% da altura'); assert.deepEqual(m.bad, [], p.a);
      // finish it from the open state
      await pg.evaluate(() => { const j = Cozinha.jogo(); j.cz.fase = 'utensilio'; Cozinha.redesenhar(); });
    }
    await fazerPasso(pg);
  }
  assert.ok(seen.size >= 8, [...seen].join()); assert.deepEqual(clean(erros), []); await ctx.close();
});

test('o aparelho apagou o 3D no meio do passo: volta desenhado e dá para terminar', { timeout: 60000 }, async () => {
  const { ctx, pg } = await open3d({ width: 390, height: 844 }, 'suco-laranja', 'facil');
  const p = await until(pg, x => x.a === 'cortar');
  await pg.evaluate(() => { const c = Stage3D.canvas(); const gl = c.getContext('webgl2'); gl.getExtension('WEBGL_lose_context').loseContext(); });
  await pg.waitForFunction(() => !document.querySelector('#palco .cena3d') && document.querySelector('#palco .tabua-alvo'), null, { timeout: 9000 });
  for (let i = 0; i < 12 && await pg.evaluate(() => Cozinha.jogo().cz.fase === 'acao'); i++) { await deslizar(pg, '#palco .tabua-alvo'); await pg.waitForTimeout(80); }
  await pg.waitForFunction(id => Cozinha.jogo().cz.feitos.includes(id), p.id); await ctx.close();
});
