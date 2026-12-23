// A cidade em 3D de verdade (v0.12.0, cidade3d.js com o three.js): monta com os 10 lugares, os nomes ficam em cima de
// cada prédio, tocar num lugar faz o cozinheirinho andar até lá e depois entra; ⟳ gira e 🗺️ mostra a cidade inteira; o three.js vem
// do motor-pixel, guardado uma vez só no aparelho (sem internet). node --test cozinha/teste/*.test.js (da raiz do repositório kids)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');

test.before(iniciar);
test.after(fechar);

test('three.js vem do motor-pixel (uma cópia só no aparelho), e a cidade no sw.js', () => {
  const pasta = path.resolve(__dirname, '..');
  assert.ok(!fs.existsSync(path.join(pasta, 'libs')), 'o jogo não guarda mais cópia própria do three.js');
  const sw = fs.readFileSync(path.join(pasta, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'cidade3d.js'"), 'cidade3d.js');
  assert.match(sw, /motor: MOTOR_PIXEL_3D/, 'sw.js guarda o three.js na gaveta do motor');
  assert.match(fs.readFileSync(path.join(pasta, 'stage3d.js'), 'utf8'), /from '\/motor-pixel\/1\.0\/libs\/three\.module\.js'/, 'stage3d.js importa o three.js do motor');
  // v0.13.0: um palco só; as outras cenas nunca abrem uma tela WebGL própria
  for (const f of ['cidade3d.js', 'cozinha3d.js', 'lavar3d.js', 'places3d.js', 'characters3d.js', 'nature3d.js']) { const js = fs.readFileSync(path.join(pasta, f), 'utf8'); assert.match(js, /from '\.\/stage3d\.js'/, f + ' usa o palco'); assert.doesNotMatch(js, /WebGLRenderer|motor-pixel\/1/, f + ' com tela própria'); assert.ok(sw.includes("'" + f + "'"), f + ' no sw.js'); }
});

for (const vp of [{ width: 390, height: 844 }, { width: 915, height: 412 }]) {
  test('cidade 3D ' + vp.width + '×' + vp.height + ': 10 lugares com nome em cima, o cozinheirinho anda até o tocado e entra; girar', { timeout: 60000 }, async () => {
    const { ctx, pg, erros } = await abrir(vp, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
    await pg.goto(pg.url() + '&vila3d&devagar');
    await pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' });
    await comecar(pg, 'medio', 'pao-queijo');
    await pg.waitForFunction(() => window.Cidade3D && document.querySelector('#vila.vila3d canvas'), null, { timeout: 15000 });
    assert.equal(await pg.locator('#vila .rotulos .lugar').count(), 10);
    // cada nome fica dentro da cidade (posto em cima do seu prédio)
    await pg.waitForTimeout(400);
    const dentro = await pg.evaluate(() => { const v = document.querySelector('#vila').getBoundingClientRect(); return [...document.querySelectorAll('#vila .rotulos .lugar:not(.escondido)')].every(b => { const r = b.getBoundingClientRect(); return r.left > v.left - 40 && r.right < v.right + 40 && r.top > v.top - 30 && r.bottom < v.bottom + 10; }); });
    assert.ok(dentro, 'nomes dentro da cidade');
    // girar
    const az0 = await pg.evaluate(() => Cidade3D.estado().az);
    await pg.click('[data-girar="1"]', { force: true }); await pg.waitForTimeout(700);
    assert.notEqual(await pg.evaluate(() => Cidade3D.estado().az), az0, 'a cidade girou');
    for (let i = 0; i < 3; i++) await pg.click('[data-girar="1"]', { force: true });   // volta de frente (de lado, os nomes que se tocam se escondem)
    if (await pg.evaluate(() => Cidade3D.estado().vista) !== 'tudo') await pg.click('[data-vista]', { force: true });
    await pg.waitForTimeout(1400);
    // tocar no mercado: anda (ainda na vila) e depois entra
    await pg.click('[data-lugar="mercado"]', { force: true });
    await pg.waitForTimeout(250);
    assert.equal(await pg.evaluate(() => Cidade3D.estado().andando), true, 'andando pela rua');
    assert.equal(await pg.locator('#mapa.ativa').count(), 1);
    await pg.waitForSelector('#lugar.ativa', { timeout: 8000 });
    assert.match(await pg.textContent('#lugarTitulo'), /Mercadinho/);
    assert.deepEqual(erros.filter(e => !/GL Driver|GPU stall|WebGL/.test(e)), [], 'erros no console');
    await ctx.close();
  });
}

test('v0.13.0: 🗺️ mostra os 10 lugares sem encavalar; de perto, o próximo lugar fica à vista na beirada; o dedo arrasta; a rua anda e a moeda soma uma vez só', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
  await pg.goto(pg.url() + '&vila3d&devagar');
  await pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' });
  await comecar(pg, 'medio', 'panqueca');
  await pg.waitForFunction(() => window.Cidade3D && document.querySelector('#vila.vila3d canvas'), null, { timeout: 15000 });
  if (await pg.evaluate(() => Cidade3D.estado().vista) !== 'tudo') await pg.click('[data-vista]', { force: true });
  await pg.waitForTimeout(1500);
  assert.match(await pg.textContent('#vila .rotulos [data-lugar="mercado"] .nome'), /^Mercado$/);
  const bate = await pg.evaluate(() => { const r = [...document.querySelectorAll('#vila .rotulos .lugar:not(.escondido) .nome')].map(b => b.getBoundingClientRect());
    return r.some((a, i) => r.some((c, j) => j > i && a.left < c.right - 2 && a.right > c.left + 2 && a.top < c.bottom - 2 && a.bottom > c.top + 2)); });
  assert.equal(bate, false, 'nomes encavalados');
  assert.equal(await pg.locator('#vila .rotulos .lugar:not(.escondido)').count(), 10, 'os 10 lugares à vista');
  // de perto: o próximo lugar da missão nunca some
  await pg.click('[data-vista]', { force: true }); await pg.waitForTimeout(1500);
  assert.equal(await pg.evaluate(() => Cidade3D.estado().vista), 'perto');
  const alvo = await pg.evaluate(() => { const b = document.querySelector('#vila .rotulos .lugar.proximo') || document.querySelector('#vila .rotulos .lugar.na-borda'), v = document.querySelector('#vila').getBoundingClientRect(), r = b && b.querySelector('.nome').getBoundingClientRect(); return b && { some: b.classList.contains('escondido'), dentro: r.left >= v.left - 1 && r.right <= v.right + 1 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1 }; });
  assert.deepEqual(alvo, { some: false, dentro: true }, 'próximo lugar à vista');
  // tocar na rua faz andar, e a moeda no caminho soma 1
  const antes = await pg.evaluate(() => ({ m: Cozinha.jogo().moedas, n: Cidade3D.estado().moedas.length, chef: Cidade3D.estado().chef }));
  assert.equal(antes.n, 6);
  for (let i = 0; i < 3; i++) {   // com a cidade inteira à vista, toca na rua em cima da moeda mais perto
    if (await pg.evaluate(() => Cidade3D.estado().vista) !== 'tudo') await pg.click('[data-vista]', { force: true }); await pg.waitForTimeout(1500);
    const p = await pg.evaluate(() => { const e = Cidade3D.estado(), v = document.querySelector('#vila').getBoundingClientRect(); const c = e.moedas.slice().sort((a, b) => Math.hypot(a.x - e.chef.x, a.z - e.chef.z) - Math.hypot(b.x - e.chef.x, b.z - e.chef.z))[0]; const q = Cidade3D.naTela(c.x, c.z); return { x: Math.max(v.left + 60, Math.min(v.right - 90, q.x)), y: Math.max(v.top + 60, Math.min(v.bottom - 60, q.y)) }; });
    await pg.evaluate(q => { const cv = document.querySelector('#vila canvas'); for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: q.x, clientY: q.y, pointerId: 7, isPrimary: true, button: 0 })); }, p);
    await pg.waitForFunction(() => !Cidade3D.estado().andando, null, { timeout: 9000 }); await pg.waitForTimeout(500);
    if (await pg.evaluate(() => Cozinha.jogo().rua.some(Boolean))) break;
  }
  const depois = await pg.evaluate(() => ({ m: Cozinha.jogo().moedas, pegas: Cozinha.jogo().rua.filter(Boolean).length, n: Cidade3D.estado().moedas.length, chef: Cidade3D.estado().chef }));
  assert.ok(Math.hypot(depois.chef.x - antes.chef.x, depois.chef.z - antes.chef.z) > 1, 'andou pela rua');
  assert.ok(depois.pegas >= 1, 'pegou moeda'); assert.equal(depois.m, antes.m + depois.pegas); assert.equal(depois.n, 6 - depois.pegas, 'a moeda pega não volta');
  // arrastar move a cidade, sem girar
  const e1 = await pg.evaluate(() => Cidade3D.estado()), c = await pg.locator('#vila canvas').boundingBox();
  await pg.mouse.move(c.x + c.width / 2, c.y + c.height * 0.8); await pg.mouse.down(); await pg.mouse.move(c.x + c.width / 2 + 90, c.y + c.height * 0.8 + 70, { steps: 6 }); await pg.mouse.up();
  const e2 = await pg.evaluate(() => Cidade3D.estado());
  assert.ok(Math.hypot(e2.pan.x - e1.pan.x, e2.pan.y - e1.pan.y) > 0.5, 'arrastou'); assert.ok(Math.abs(e2.az - e1.az) < 0.01, 'não girou');
  const linhas = await pg.evaluate(() => new Set([...document.querySelectorAll('#cestaMapa .item')].map(i => Math.round(i.getBoundingClientRect().top))).size);
  assert.equal(linhas, 1, 'cesta numa fileira');
  assert.match(await pg.textContent('#cestaMapa .item[data-ing="ovo"] .ces-n'), /ovo/i);
  assert.deepEqual(erros.filter(e => !/GL Driver|GPU stall|WebGL/.test(e)), [], 'erros no console');
  await ctx.close();
});

test('v0.12.2: a cidade não fica branca — perguntar se tem 3D não abre tela 3D nova e, se o aparelho apagar a cidade, ela volta (ou vira a vila desenhada)', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: 915, height: 412 }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
  await pg.goto(pg.url() + '&vila3d');
  await pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' });
  await comecar(pg, 'medio', 'panqueca');
  await pg.waitForFunction(() => window.Cidade3D && document.querySelector('#vila.vila3d canvas'), null, { timeout: 15000 });
  const perdida = () => pg.evaluate(() => { const c = document.querySelector('#vila.vila3d canvas'); const gl = c && (c.getContext('webgl2') || c.getContext('webgl')); return !gl || gl.isContextLost(); });
  // o jogo pergunta "tem 3D?" muitas vezes (a cada volta para a cidade): isso não pode gastar as telas 3D do aparelho
  await pg.evaluate(() => { for (let i = 0; i < 40; i++) { Cidade3D.suportado(); window.Lavar3D && Lavar3D.suportado(); window.Cozinha3D && Cozinha3D.suportado(); } });
  await pg.waitForTimeout(300);
  assert.equal(await perdida(), false, 'a cidade continua desenhada');
  // o aparelho apagou a cidade e devolveu: ela é montada de novo
  await pg.evaluate(() => { const c = document.querySelector('#vila.vila3d canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); window.__ext = gl.getExtension('WEBGL_lose_context'); window.__ext.loseContext(); });
  await pg.waitForTimeout(200);
  await pg.evaluate(() => window.__ext.restoreContext());
  await pg.waitForFunction(() => { const c = document.querySelector('#vila.vila3d canvas'); const gl = c && (c.getContext('webgl2') || c.getContext('webgl')); return gl && !gl.isContextLost(); }, null, { timeout: 8000 });
  await pg.waitForTimeout(500);
  // apagou e não devolveu: vira a vila desenhada (sem tela branca)
  await pg.evaluate(() => { const c = document.querySelector('#vila.vila3d canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); gl.getExtension('WEBGL_lose_context').loseContext(); });
  await pg.waitForFunction(() => !document.querySelector('#vila').classList.contains('vila3d') && document.querySelectorAll('#vila .lugar .cena').length === 10, null, { timeout: 8000 });
  await pg.click('[data-lugar="mercado"]');
  await pg.waitForSelector('#lugar.ativa', { timeout: 8000 });
  assert.deepEqual(erros.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e)), [], 'erros no console');
  await ctx.close();
});

// v0.12.3 (dono: "o espaço eram os ingredientes"): a cesta mostra todos os ingredientes de uma vez, sem arrastar, divide
// a largura entre eles, não fica embaixo da bolinha 🎵 e, no tablet, os ingredientes ficam grandes e enchem a barra.
for (const vp of [{ width: 360, height: 760 }, { width: 390, height: 844 }, { width: 915, height: 412 }, { width: 1280, height: 800 }]) {
  test('v0.12.3: cesta ' + vp.width + '×' + vp.height + ' com os 7 ingredientes à vista, sem arrastar e sem bater na 🎵 nem na cidade', { timeout: 60000 }, async () => {
    const { ctx, pg, erros } = await abrir(vp, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
    await pg.goto(pg.url() + '&vila3d');
    await comecar(pg, 'medio', 'pizza');
    await pg.waitForFunction(() => document.querySelector('#vila.vila3d canvas'), null, { timeout: 15000 });
    await pg.waitForTimeout(300);
    const m = await pg.evaluate(() => {
      const c = document.querySelector('#cestaMapa'), cr = c.getBoundingClientRect(), its = [...c.querySelectorAll('.item')].map(i => i.getBoundingClientRect());
      const v = document.querySelector('#vila').getBoundingClientRect();
      return { n: its.length, cabe: c.scrollWidth <= c.clientWidth + 1, dentro: its.every(r => r.left >= cr.left - 1 && r.right <= cr.right + 1), larg: Math.min(...its.map(r => r.width)), alto: Math.min(...its.map(r => r.height)),
        ocupa: (Math.max(...its.map(r => r.right)) - Math.min(...its.map(r => r.left))) / cr.width, direita: cr.right, w: innerWidth, vilaFim: v.bottom, cestaTopo: cr.top };
    });
    assert.equal(m.n, 7, 'ingredientes na cesta: ' + m.n);
    assert.ok(m.cabe && m.dentro, 'todos à vista, sem arrastar: ' + JSON.stringify(m));
    assert.ok(m.direita <= m.w - 58, 'a cesta para antes da bolinha 🎵: ' + m.direita);
    assert.ok(m.vilaFim <= m.cestaTopo + 1, 'a cesta não cobre a cidade: ' + JSON.stringify(m));
    if (vp.width >= 1000) { assert.ok(m.larg >= 80 && m.alto >= 64, 'no tablet os ingredientes ficam grandes: ' + JSON.stringify(m)); assert.ok(m.ocupa >= 0.55, 'e enchem a barra: ' + m.ocupa); }
    assert.deepEqual(erros.filter(e => !/GL Driver|GPU stall|WebGL/.test(e)), [], 'erros no console');
    await ctx.close();
  });
}
