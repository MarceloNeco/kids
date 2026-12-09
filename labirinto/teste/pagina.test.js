// Teste da página no Chromium (Playwright), em tamanho de celular e de computador:
// node --test labirinto/teste/*.test.js (rodar da raiz do repositório kids). Servidor estático pequeno aqui dentro.
// Com ?teste o jogo expõe window.LabirintoDebug; ?semente=N fixa o labirinto e ?missao=1 liga a missão.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const G = require('../gerador.js');
const R = require('../regras.js');

const raiz = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  // interruptor "ingles" do RootifyONE ligado (../idioma.js): o teste troca o idioma, como antes
  if (p === '/solverone-dados/recursos/kids.json') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"recursos":{"ingles":{"ligado":true}}}'); return; }
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
const IGNORAR = /solverone-dados|favicon/i;   // interruptores do RootifyONE não existem neste servidor de teste
const FONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const PC = { viewport: { width: 1280, height: 800 } };
let browser, base;

test.before(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port + '/labirinto/';
  browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); server.close(); });

async function abrir(ctxOp, busca, idioma) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR' }, ctxOp));
  // o idioma escolhido na estante (../idioma.js guarda em localStorage "bolinho:idioma")
  if (idioma) await ctx.addInitScript((c) => { try { localStorage.setItem('bolinho:idioma', c); } catch (e) {} }, idioma);
  const pg = await ctx.newPage(), erros = [];
  pg.on('console', m => { if (m.type() === 'error') { const u = (m.location() && m.location().url) || ''; if (!IGNORAR.test(u + m.text())) erros.push(m.text() + ' @' + u); } });
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  await pg.goto(base + '?teste' + (busca || ''));
  await pg.waitForFunction(() => window.LabirintoDebug && LabirintoDebug.pronto);
  // o menu é rearrumado quando a letra do jogo termina de chegar (app.js, document.fonts.ready): espera isso e dois quadros
  await pg.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))));
  pg.erros = erros; pg.ctx = ctx;
  return pg;
}
const est = pg => pg.evaluate(() => LabirintoDebug.estado());
async function jogar(pg, forma, nivel, modo) {
  // no celular as escolhas vêm em etapas (1 Formato · 2 Nível e jeito de brincar); no computador, tudo junto
  await pg.click(`[data-forma="${forma}"]`);
  if (await pg.isVisible('#btProximo')) await pg.click('#btProximo');
  await pg.click(`[data-nivel="${nivel}"]`); await pg.click(`[data-modo="${modo}"]`);
  await pg.click('#btJogar');
  await pg.waitForFunction(() => { const e = LabirintoDebug.estado(); return e.tela === 'jogo' && !e.intro && !e.glide; }, null, { timeout: 8000 });
}
const centro = (pg, c) => pg.evaluate(c => LabirintoDebug.centro(c), c);
const tela = (pg, p) => pg.evaluate(p => LabirintoDebug.tela(p[0], p[1]), p);
// semente com missão em que o item NÃO está no caminho direto da entrada à saída (para testar a porta trancada)
function sementeDesviada(forma, nivel, retrato) {
  for (let s = 1; s < 500; s++) {
    const L = G.criar({ forma, nivel, semente: s, retrato, missao: true });
    if (L.item >= 0 && !R.caminho(L, L.inicio, L.saida).includes(L.item)) return s;
  }
  throw new Error('sem semente');
}
// semente em que a casa da entrada tem uma parede fechada com uma vizinha (para o risco rápido bater nela)
function sementeComParede(forma, nivel) {
  for (let s = 21; s < 500; s++) {
    const L = G.criar({ forma, nivel, semente: s, retrato: true, missao: true });
    if (L.item >= 0 && L.viz[L.inicio].some(v => v.c >= 0 && !L.arestas[v.e].aberta)) return s;
  }
  throw new Error('sem semente');
}
// leva o cachorrinho de "de" até "para" só com toques em linha reta: pega o caminho certo e, de cada casa, toca na casa
// mais longe dele que o cachorrinho ENXERGA (reta sem parede). Devolve quantos toques precisou.
async function andarReto(pg, de, para, toque) {
  const cam = await pg.evaluate(([a, b]) => LabirintoDebug.caminho(a, b), [de, para]);
  let i = 0, toques = 0;
  while (i < cam.length - 1) {
    let j = cam.length - 1;
    for (; j > i; j--) { const r = await pg.evaluate(([a, b]) => LabirintoDebug.reta(a, b), [cam[i], cam[j]]); if (r && r.chegou) break; }
    assert.ok(j > i, 'a próxima casa do caminho sempre está em linha reta');
    const p = await centro(pg, cam[j]);
    if (toque) await pg.touchscreen.tap(p[0], p[1]); else await pg.mouse.click(p[0], p[1]);
    await pg.waitForFunction(c => { const e = LabirintoDebug.estado(); return e.venceu || (e.casaCao === c && !e.andando && !e.fila); }, cam[j], { timeout: 10000 });
    i = j; toques++;
  }
  return toques;
}
// semente (celular em pé) em que a saída NÃO está em linha reta da entrada e o item não fica no caminho direto
function sementeSemVista(forma, nivel) {
  for (let s = 1; s < 500; s++) {
    const L = G.criar({ forma, nivel, semente: s, retrato: true, missao: true });
    if (L.item >= 0 && !R.caminho(L, L.inicio, L.saida).includes(L.item) && !R.reta(L, L.inicio, L.saida)) return s;
  }
  throw new Error('sem semente');
}
// desenha com o mouse pelo caminho certo: centro → meio da passagem → centro da próxima casa
async function desenharCaminho(pg, de, para) {
  const cam = await pg.evaluate(([a, b]) => LabirintoDebug.caminho(a, b), [de, para]);
  for (let k = 1; k < cam.length; k++) {
    const meio = await pg.evaluate(([a, b]) => LabirintoDebug.passagem(a, b), [cam[k - 1], cam[k]]);
    let p = await tela(pg, meio); await pg.mouse.move(p[0], p[1], { steps: 3 });
    p = await centro(pg, cam[k]); await pg.mouse.move(p[0], p[1], { steps: 3 });
  }
}

test('celular: menu abre sem erro, textos em português, trilha de música e versão', async () => {
  const pg = await abrir(FONE);
  assert.match(await pg.textContent('#btJogar'), /Jogar/);
  assert.match(await pg.textContent('#versao'), /0\.4\.1 · 09\/Dez\/2026/);
  assert.ok(await pg.isVisible('.trilha'), 'tocador da trilha');
  assert.equal(await pg.evaluate(() => document.querySelectorAll('[data-recurso="labirinto"]').length), 2);
  assert.equal(await pg.$('#btLingua'), null, 'sem botão de idioma no jogo: o idioma vem da estante');
  // trocaram o idioma na estante (outra aba): o jogo troca na hora
  await pg.evaluate(() => BolinhoIdioma.escolher('en'));
  assert.match(await pg.textContent('#btJogar'), /Play/);
  const semRolagem = await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  assert.ok(semRolagem, 'menu sem rolagem para o lado a 390 px');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

// dono, 20/Nov/2026: "o jogar tem que estar sempre lá (...) e não uma opção infinita que você tem que ficar rolando"
async function semRolarComJogar(pg, onde) {
  const r = await pg.evaluate(() => {
    const j = document.getElementById('btJogar').getBoundingClientRect(), d = document.documentElement;
    return { sh: d.scrollHeight, ih: innerHeight, mh: document.getElementById('menu').scrollHeight, top: j.top, bottom: j.bottom, w: j.width };
  });
  assert.ok(r.sh <= r.ih + 2 && r.mh <= r.ih + 2, onde + ': a página do menu não rola (' + r.sh + '/' + r.mh + ' > ' + r.ih + ')');
  assert.ok(r.w > 0 && r.top >= 0 && r.bottom <= r.ih, onde + ': ▶ Jogar inteiro na tela (' + Math.round(r.top) + '–' + Math.round(r.bottom) + ')');
}
for (const [W, H] of [[360, 740], [390, 844]]) {
  test(`celular ${W}×${H}: menu em etapas, sem rolar, ▶ Jogar à vista em cada etapa; Voltar do celular volta uma etapa`, async () => {
    for (const lingua of ['pt', 'en', 'es']) {
      const pg = await abrir({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, '', lingua);
      let e = await est(pg);
      assert.equal(e.etapas, true, 'no celular em pé, em etapas'); assert.equal(e.etapa, 1);
      // numa máquina lenta a etapa 1 pode ainda estar se arrumando (letra do jogo chegando): espera assentar, depois confere
      await pg.waitForFunction(() => { const v = q => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }; return v('[data-forma="redondo"]') && !v('[data-nivel="medio"]'); }, null, { timeout: 3000 }).catch(() => {});
      assert.ok(await pg.isVisible('[data-forma="redondo"]') && !(await pg.isVisible('[data-nivel="medio"]')), 'etapa 1: só o formato');
      assert.match(await pg.textContent('#indEtapa'), /1 (de|of) 2/);
      assert.match(await pg.textContent('#resumo'), lingua === 'en' ? /Square · Easy · 🐶/ : lingua === 'es' ? /Cuadrado · Fácil · 🐶/ : /Quadrado · Fácil · 🐶/);
      await semRolarComJogar(pg, lingua + ' etapa 1');
      await pg.tap('[data-forma="colmeia"]');
      await pg.tap('#btProximo');
      e = await est(pg);
      assert.equal(e.etapa, 2);
      assert.ok(await pg.isVisible('[data-nivel="dificil"]') && await pg.isVisible('[data-modo="desenhar"]') && !(await pg.isVisible('[data-forma="redondo"]')), 'etapa 2: nível e jeito de brincar');
      assert.match(await pg.textContent('#indEtapa'), /2 (de|of) 2/);
      await semRolarComJogar(pg, lingua + ' etapa 2');
      if (lingua !== 'pt') { await pg.ctx.close(); continue; }
      await pg.tap('[data-nivel="medio"]');
      assert.match(await pg.textContent('#resumo'), /Colmeia · Médio/);
      // Voltar do celular na etapa 2: volta para a 1 (não sai do jogo); o ◀ Voltar da tela faz o mesmo
      await pg.goBack();
      await pg.waitForFunction(() => LabirintoDebug.estado().etapa === 1);
      assert.equal((await est(pg)).tela, 'menu');
      await pg.tap('#btProximo'); await pg.tap('#btVoltarEtapa');
      await pg.waitForFunction(() => LabirintoDebug.estado().etapa === 1);
      // jogar da etapa 1, com a escolha guardada; o Voltar do jogo volta para o menu
      await pg.tap('#btJogar');
      await pg.waitForFunction(() => LabirintoDebug.estado().tela === 'jogo');
      e = await est(pg);
      assert.equal(e.forma, 'colmeia'); assert.equal(e.nivel, 'medio');
      await pg.goBack();
      await pg.waitForFunction(() => LabirintoDebug.estado().tela === 'menu');
      await semRolarComJogar(pg, 'de volta ao menu');
      assert.deepEqual(pg.erros, []);
      await pg.ctx.close();
    }
  });
}

test('celular deitado e computador: ▶ Jogar à vista sem rolar; no computador tudo junto e o teclado volta a etapa', async () => {
  const deitado = await abrir({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  assert.equal((await est(deitado)).etapas, true);
  await semRolarComJogar(deitado, 'deitado etapa 1');
  await deitado.focus('#btProximo'); await deitado.keyboard.press('Enter');
  await deitado.waitForFunction(() => LabirintoDebug.estado().etapa === 2);
  assert.equal(await deitado.evaluate(() => document.activeElement.getAttribute('data-nivel')), 'facil', 'o foco foi para a escolha da etapa 2');
  await semRolarComJogar(deitado, 'deitado etapa 2');
  // teclado / controle remoto: Esc (ou o Voltar do controle) volta para a etapa 1 e o foco fica numa escolha
  await deitado.keyboard.press('Escape');
  await deitado.waitForFunction(() => LabirintoDebug.estado().etapa === 1);
  assert.equal(await deitado.evaluate(() => document.activeElement.getAttribute('data-forma')), 'quadrado', 'o foco voltou para a escolha da etapa 1');
  assert.deepEqual(deitado.erros, []);
  await deitado.ctx.close();
  const pc = await abrir(PC);
  assert.equal((await est(pc)).etapas, false, 'no computador cabe tudo junto');
  assert.ok(await pc.isVisible('[data-forma="redondo"]') && await pc.isVisible('[data-nivel="medio"]') && await pc.isVisible('[data-modo="desenhar"]'));
  assert.ok(!(await pc.isVisible('#btProximo')), 'sem Próximo quando está tudo junto');
  await semRolarComJogar(pc, 'computador');
  assert.deepEqual(pc.erros, []);
  await pc.ctx.close();
});

test('celular: abre no idioma da estante (inglês e espanhol), com o nome do jogo e a data em cada idioma', async () => {
  for (const [cod, jogar, nome, lang, data] of [['en', /^▶ Play!$/, 'Maze', 'en', /Version 0\.4\.1 · Dec\/09\/2026/], ['es', /^▶ ¡Jugar!$/, 'Laberinto', 'es', /Versión 0\.4\.1 · 09\/dic\/2026/]]) {
    const pg = await abrir(FONE, '', cod);
    assert.match(await pg.textContent('#btJogar'), jogar);
    assert.match(await pg.evaluate(() => document.documentElement.lang), new RegExp('^' + lang));   // en ou en-US (o idioma.js usa en-US)
    assert.equal(await pg.textContent('#menu .logo'), nome);
    assert.equal(await pg.getAttribute('#menu .logo', 'aria-label'), nome);
    assert.match(await pg.textContent('#versao'), data);
    assert.equal(await pg.getAttribute('#btNovo', 'aria-label'), cod === 'en' ? 'Another maze' : 'Otro laberinto');
    assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), cod + ': menu sem rolagem para o lado');
    assert.deepEqual(pg.erros, []);
    await pg.ctx.close();
  }
});

test('celular, cachorrinho no quadrado: tocar na saída de longe não leva; só toques em linha reta; trancada, item, vitória e recorde', async () => {
  const s = sementeSemVista('quadrado', 'facil');
  const pg = await abrir(FONE, '&missao=1&semente=' + s);
  await jogar(pg, 'quadrado', 'facil', 'andar');
  await pg.evaluate(() => LabirintoDebug.velocidade(6));
  let e = await est(pg);
  assert.ok(e.item >= 0, 'tem missão');
  // tocar na SAÍDA logo de cara: ela não está em linha reta, então ele não sai do lugar, faz "hmm?" e as casas que vê brilham
  let p = await centro(pg, e.saida); await pg.touchscreen.tap(p[0], p[1]);
  await pg.waitForTimeout(700);
  let a = await est(pg);
  assert.equal(a.casaCao, e.inicio, 'não andou sozinho até a saída');
  assert.equal(a.andando, false);
  assert.equal(a.hmm, true, 'fez "hmm?"');
  assert.ok(a.brilhando > 0 && a.brilhando === (await pg.evaluate(c => LabirintoDebug.visiveis(c).length, e.inicio)), 'as casas que ele vê brilham');
  assert.match(await pg.textContent('#dica'), /não vê/);
  await pg.waitForTimeout(1300);
  assert.equal((await est(pg)).brilhando, 0, 'o brilho some depois de ~1 s');
  // até a saída por retas: a porta está trancada
  assert.ok(await andarReto(pg, e.inicio, e.saida, true) >= 2, 'precisou de mais de um toque');
  e = await est(pg);
  assert.equal(e.pegouItem, false); assert.equal(e.venceu, false, 'não vence com a porta trancada');
  assert.match(await pg.textContent('#dica'), /trancada/);
  await andarReto(pg, e.saida, e.item, true);
  await pg.waitForFunction(() => LabirintoDebug.estado().pegouItem, null, { timeout: 8000 });
  assert.match(await pg.textContent('#missao'), /saída abriu/);
  await pg.waitForTimeout(900);
  await andarReto(pg, e.item, e.saida, true);
  await pg.waitForFunction(() => LabirintoDebug.estado().fim, null, { timeout: 10000 });
  assert.ok(await pg.isVisible('#fim'));
  assert.equal(await pg.locator('#fimEstrelas span').count(), 3);
  const rec = await pg.evaluate(() => JSON.parse(localStorage.getItem('bolinho:labirinto:recordes')));
  assert.ok(rec['quadrado-facil'] && rec['quadrado-facil'].e >= 1, 'recorde guardado');
  await pg.click('#btDeNovo');
  await pg.waitForFunction(() => { const e = LabirintoDebug.estado(); return !e.fim && !e.venceu && e.tela === 'jogo'; });
  await pg.goBack();   // Voltar do celular: sai do labirinto para o menu
  await pg.waitForFunction(() => LabirintoDebug.estado().tela === 'menu');
  assert.match(await pg.textContent('[data-rec="facil"]'), /★/);
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

for (const forma of ['redondo', 'colmeia']) {
  test(`celular, cachorrinho no ${forma}: toque atrás da parede para na parede; vence só com toques em linha reta`, async () => {
    // semente em que, da entrada, há uma casa em linha reta mas atrás de uma parede (com pelo menos uma casa livre antes)
    let semente = 0, alvo = -1, para = -1;
    for (let s = 1; s < 800 && !semente; s++) {
      const L = G.criar({ forma, nivel: 'facil', semente: s, retrato: true, missao: false });
      for (let c = 0; c < L.celulas.length; c++) {
        const r = R.reta(L, L.inicio, c);
        if (r && !r.chegou && r.caminho.length >= 2 && !r.caminho.includes(L.saida)) { semente = s; alvo = c; para = r.caminho[r.caminho.length - 1]; break; }
      }
    }
    assert.ok(semente, 'achou semente');
    const pg = await abrir(FONE, '&missao=0&semente=' + semente);
    await jogar(pg, forma, 'facil', 'andar');
    await pg.evaluate(() => LabirintoDebug.velocidade(6));
    const e = await est(pg);
    let p = await centro(pg, alvo); await pg.touchscreen.tap(p[0], p[1]);
    await pg.waitForFunction(c => { const e = LabirintoDebug.estado(); return e.casaCao === c && !e.andando; }, para, { timeout: 8000 });
    await pg.waitForTimeout(500);
    assert.equal((await est(pg)).casaCao, para, 'parou na última casa antes da parede');
    // volta para a entrada e vence com retas
    await andarReto(pg, para, e.inicio, true);
    await andarReto(pg, e.inicio, e.saida, true);
    await pg.waitForFunction(() => LabirintoDebug.estado().fim, null, { timeout: 10000 });
    assert.deepEqual(pg.erros, []);
    await pg.ctx.close();
  });
}

test('celular: arrastar o dedo pelo caminho (dobrando esquinas) leva o cachorrinho; ele só vira onde o dedo virou', async () => {
  const pg = await abrir(FONE, '&missao=0&semente=' + sementeSemVista('quadrado', 'facil'));
  await jogar(pg, 'quadrado', 'facil', 'andar');
  await pg.evaluate(() => LabirintoDebug.velocidade(3));
  const e = await est(pg), cam = await pg.evaluate(([a, b]) => LabirintoDebug.caminho(a, b), [e.inicio, e.saida]);
  await pg.evaluate(() => { const v = window.__casas = []; (function f() { const c = LabirintoDebug.estado().casaCao; if (v[v.length - 1] !== c) v.push(c); requestAnimationFrame(f); })(); });
  let p = await centro(pg, cam[0]); await pg.mouse.move(p[0], p[1]); await pg.mouse.down();
  for (let k = 1; k < cam.length; k++) { p = await centro(pg, cam[k]); await pg.mouse.move(p[0], p[1], { steps: 3 }); }
  await pg.waitForFunction(() => LabirintoDebug.estado().venceu, null, { timeout: 15000 });
  await pg.mouse.up();
  assert.deepEqual(await pg.evaluate(() => window.__casas), cam, 'andou casa a casa pelo caminho do dedo');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('celular: o cachorrinho anda devagar, uns 3 a 4 casas por segundo, sempre no mesmo ritmo', async (t) => {
  let semente = 0, alvo = -1, casas = 0;
  for (let s = 1; s < 800 && !semente; s++) {
    const L = G.criar({ forma: 'quadrado', nivel: 'facil', semente: s, retrato: true, missao: false });
    for (const c of R.visiveis(L, L.inicio)) { const n = R.reta(L, L.inicio, c).caminho.length - 1; if (n >= 4 && !R.reta(L, L.inicio, c).caminho.includes(L.saida)) { semente = s; alvo = c; casas = n; break; } }
  }
  assert.ok(semente);
  const pg = await abrir(FONE, '&missao=0&semente=' + semente);
  await jogar(pg, 'quadrado', 'facil', 'andar');
  await pg.evaluate(alvo => {   // cronômetro quadro a quadro: do primeiro passo até chegar
    const m = window.__med = { marcas: [] };
    let ultima = LabirintoDebug.estado().casaCao;
    (function f() {
      const e = LabirintoDebug.estado(), t = performance.now();
      if (m.t0 == null && e.andando) m.t0 = t;
      if (e.casaCao !== ultima) { ultima = e.casaCao; m.marcas.push(t); }
      if (m.t0 != null && !e.andando && e.casaCao === alvo) { m.t1 = t; return; }
      requestAnimationFrame(f);
    })();
  }, alvo);
  const p = await centro(pg, alvo); await pg.touchscreen.tap(p[0], p[1]);
  await pg.waitForFunction(() => window.__med.t1 != null, null, { timeout: 8000 });
  const m = await pg.evaluate(() => window.__med);
  const porSeg = casas / ((m.t1 - m.t0) / 1000);
  t.diagnostic('casas por segundo: ' + porSeg.toFixed(2) + ' (' + casas + ' casas)');
  assert.ok(porSeg >= 3 && porSeg <= 4, 'casas por segundo: ' + porSeg.toFixed(2));
  assert.equal(m.marcas.length, casas, 'passou por todas as casas da reta');
  const passos = m.marcas.slice(1).map((t, k) => t - m.marcas[k]);
  for (const d of passos) assert.ok(Math.abs(d - 1000 / 3.5) < 70, 'ritmo igual entre as casas: ' + passos.map(Math.round));
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

for (const forma of ['quadrado', 'redondo', 'colmeia']) {
  test(`celular, desenhar no ${forma}: risco rápido para na parede, desfazer, e o caminho certo vence`, async () => {
    const pg = await abrir(FONE, '&missao=1&semente=' + sementeComParede(forma, 'facil'));
    await jogar(pg, forma, 'facil', 'desenhar');
    const e = await est(pg), parede = await pg.evaluate(() => LabirintoDebug.parede());
    assert.ok(parede, 'tem parede ao lado da entrada');
    const outra = parede.a === e.inicio ? parede.b : parede.a;
    // risco rápido (um movimento só) da entrada para a casa do outro lado da parede
    let p = await tela(pg, e.ponta); await pg.mouse.move(p[0], p[1]); await pg.mouse.down();
    const q = await centro(pg, outra); await pg.mouse.move(q[0], q[1], { steps: 1 });
    let s = await est(pg);
    assert.equal(s.bloqueado, true, 'a linha parou');
    assert.equal(s.casaPonta, e.inicio, 'a ponta ficou do lado de cá da parede');
    assert.equal(await pg.evaluate(() => LabirintoDebug.furou()), false, 'não furou a parede');
    // o dedo continua longe, cruzando outras paredes: a linha não anda
    const n = s.risco;
    await pg.mouse.move(q[0] + 60, q[1] + 90, { steps: 1 }); await pg.mouse.move(q[0] - 40, q[1] + 140, { steps: 2 });
    s = await est(pg);
    assert.equal(s.risco, n, 'linha bloqueada não segue o dedo');
    await pg.mouse.up();
    await pg.click('#btDesfazer');
    s = await est(pg);
    assert.equal(s.risco, 1, 'desfazer apagou o traço');
    // começar longe da ponta não desenha
    await pg.mouse.move(q[0], q[1]); await pg.mouse.down(); await pg.mouse.move(q[0] + 5, q[1] + 5, { steps: 2 }); await pg.mouse.up();
    assert.equal((await est(pg)).risco, 1, 'longe da ponta não risca');
    // agora o caminho certo: entrada → item → saída
    p = await tela(pg, (await est(pg)).ponta); await pg.mouse.move(p[0], p[1]); await pg.mouse.down();
    await desenharCaminho(pg, e.inicio, e.item);
    s = await est(pg);
    assert.equal(s.pegouItem, true, 'pegou o item desenhando');
    assert.equal(s.bloqueado, false, 'caminho certo não bate em parede');
    await desenharCaminho(pg, e.item, e.saida);
    await pg.mouse.up();
    s = await est(pg);
    assert.equal(s.venceu, true, 'chegou na saída');
    assert.equal(await pg.evaluate(() => LabirintoDebug.furou()), false, 'a linha inteira nunca furou parede');
    await pg.waitForFunction(() => LabirintoDebug.estado().fim, null, { timeout: 6000 });
    assert.deepEqual(pg.erros, []);
    await pg.ctx.close();
  });
}

test('computador, colmeia média: cliques em linha reta levam o cachorrinho; difícil no celular começa com zoom', async () => {
  const pg = await abrir(PC, '&missao=1&semente=5');
  await jogar(pg, 'colmeia', 'medio', 'andar');
  await pg.evaluate(() => LabirintoDebug.velocidade(8));
  const e = await est(pg);
  await andarReto(pg, e.inicio, e.item, false);
  await pg.waitForFunction(() => LabirintoDebug.estado().pegouItem, null, { timeout: 10000 });
  await pg.waitForTimeout(900);
  await andarReto(pg, e.item, e.saida, false);
  await pg.waitForFunction(() => LabirintoDebug.estado().fim, null, { timeout: 10000 });
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();

  const fone = await abrir(FONE, '&semente=9');
  await jogar(fone, 'redondo', 'dificil', 'andar');
  const f = await est(fone);
  assert.ok(f.z > f.zFit * 1.2, 'difícil no celular: câmera perto do cachorrinho');
  await fone.click('#btTudo');
  assert.ok(Math.abs((await est(fone)).z - f.zFit) < 0.01, '⤢ mostra o labirinto inteiro');
  assert.deepEqual(fone.erros, []);
  await fone.ctx.close();
});

test('computador, movimento reduzido: setas do teclado jogam o quadrado inteiro', async () => {
  const pg = await abrir(Object.assign({ reducedMotion: 'reduce' }, PC), '&missao=1&semente=3');
  await jogar(pg, 'quadrado', 'facil', 'andar');
  await pg.evaluate(() => LabirintoDebug.velocidade(8));
  const e = await est(pg);
  const cam = await pg.evaluate(([a, b, c]) => LabirintoDebug.caminho(a, b).concat(LabirintoDebug.caminho(b, c).slice(1)), [e.inicio, e.item, e.saida]);
  const cel = await pg.evaluate(() => LabirintoDebug.estado());
  assert.ok(cel);
  for (let k = 1; k < cam.length; k++) {
    const a = await centro(pg, cam[k - 1]), b = await centro(pg, cam[k]);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const tecla = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp');
    await pg.keyboard.press(tecla);
    await pg.waitForFunction(c => LabirintoDebug.estado().casaCao === c || LabirintoDebug.estado().venceu, cam[k], { timeout: 5000 });
  }
  await pg.waitForFunction(() => LabirintoDebug.estado().fim, null, { timeout: 5000 });
  // parede: seta para um lado fechado não anda
  await pg.click('#btDeNovo');
  await pg.waitForFunction(() => { const e = LabirintoDebug.estado(); return !e.intro && !e.glide && !e.fim; });
  const e2 = await est(pg), parede = await pg.evaluate(() => LabirintoDebug.parede());
  if (parede) {
    const outra = parede.a === e2.inicio ? parede.b : parede.a;
    const a = await centro(pg, e2.inicio), b = await centro(pg, outra), dx = b[0] - a[0], dy = b[1] - a[1];
    await pg.keyboard.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'));
    await pg.waitForTimeout(400);
    assert.equal((await est(pg)).casaCao, e2.inicio, 'não atravessou a parede pela seta');
  }
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});
