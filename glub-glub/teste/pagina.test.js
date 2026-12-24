// Teste da página no Chromium (Playwright): node --test glub-glub/teste/pagina.test.js (rodar da raiz do repositório kids).
// Com ?teste o jogo expõe window.GlubDebug: estado(), pescar(j), subir(j, s), avancar(segundos).
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const raiz = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
const IGNORAR = /solverone-dados|favicon|\.mp3/i;   // interruptores do RootifyONE e músicas não importam aqui
const FONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const DEITADO = { viewport: { width: 915, height: 412 }, hasTouch: true, isMobile: true };
let browser, base;

test.before(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port + '/glub-glub/';
  browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); server.close(); });

async function abrir(ctxOp, busca) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR' }, ctxOp));
  const pg = await ctx.newPage(), erros = [];
  pg.on('console', m => { if (m.type() === 'error') { const u = (m.location() && m.location().url) || ''; if (!IGNORAR.test(u + m.text())) erros.push(m.text() + ' @' + u); } });
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  await pg.goto(base + '?teste' + (busca || ''));
  await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  pg.erros = erros; pg.ctx = ctx;
  return pg;
}
const est = pg => pg.evaluate(() => GlubDebug.estado());
async function jogarSozinho(pg) { await pg.click('#btSozinho'); await pg.click('#btJogar'); await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo'); }
async function jogarDois(pg) { await pg.click('#btDois'); await pg.click('#btJogar'); await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo'); }
const caixa = (pg, sel) => pg.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, vis: getComputedStyle(e).display !== 'none' && r.width > 0 }; });
const cruza = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('sozinho no celular em pé: 🎣 faz o anzol descer, sem erro no console', async () => {
  const pg = await abrir(FONE);
  await jogarSozinho(pg);
  assert.equal((await est(pg)).fases[0], 'balanca');
  await pg.tap('#pescar0');
  await pg.waitForTimeout(150);
  assert.notEqual((await est(pg)).fases[0], 'balanca');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('celular em pé: "dois" pede para deitar o celular', async () => {
  const pg = await abrir(FONE);
  await pg.click('#btDois');
  assert.equal(await pg.isDisabled('#btJogar'), true);
  assert.equal(await pg.isVisible('#avisoDeitar'), true);
  await pg.ctx.close();
});

test('dois no mesmo aparelho (deitado): o 🎣 de um não mexe no anzol do outro', async () => {
  const pg = await abrir(DEITADO);
  await jogarDois(pg);
  await pg.tap('#pescar1');
  await pg.waitForTimeout(150);
  let e = await est(pg);
  assert.equal(e.fases[0], 'balanca'); assert.notEqual(e.fases[1], 'balanca');
  await pg.tap('#pescar0');
  await pg.waitForTimeout(100);
  e = await est(pg);
  assert.notEqual(e.fases[0], 'balanca');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('fim da partida: placar dos dois, total do time e jogar de novo', async () => {
  const pg = await abrir(DEITADO);
  await jogarDois(pg);
  await pg.evaluate(() => GlubDebug.avancar(64));
  await pg.waitForSelector('#fim:not([hidden])');
  const t = await pg.textContent('#fim');
  assert.match(t, /Juca/); assert.match(t, /Lili/); assert.match(t, /Juntos vocês pescaram \d+/);
  await pg.click('#btDeNovo');
  await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo' && GlubDebug.estado().tempo > 59);
  await pg.ctx.close();
});

test('girar o celular no meio da partida: nada some e os anzóis continuam', async () => {
  const pg = await abrir(FONE);
  await jogarSozinho(pg);
  const antes = await est(pg);
  await pg.setViewportSize({ width: 844, height: 390 });
  await pg.waitForTimeout(300);
  const depois = await est(pg);
  assert.equal(depois.tela, 'jogo');
  assert.equal(depois.bichos, antes.bichos);
  assert.ok(depois.aspecto > 1);
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('sair do app (aba escondida) pausa o relógio', async () => {
  const pg = await abrir(FONE);
  await jogarSozinho(pg);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  const t1 = (await est(pg)).tempo;
  await pg.waitForTimeout(1500);
  const t2 = (await est(pg)).tempo;
  assert.ok(Math.abs(t2 - t1) < 0.05, `relógio andou: ${t1} → ${t2}`);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(600);
  assert.ok((await est(pg)).tempo < t2, 'voltou a andar');
  await pg.ctx.close();
});

test('botões 🎣 e ⬆️ grandes e fora da barra 🏠/🚪, em pé e deitado', async () => {
  for (const [op, dois] of [[FONE, false], [DEITADO, true]]) {
    const pg = await abrir(op);
    if (dois) await jogarDois(pg); else await jogarSozinho(pg);
    const nav = await pg.$('.bolinho-nav') ? await caixa(pg, '.bolinho-nav') : null;
    for (const id of dois ? ['#pescar0', '#subir0', '#pescar1', '#subir1'] : ['#pescar0', '#subir0']) {
      const b = await caixa(pg, id);
      assert.ok(b.vis, id + ' à vista');
      assert.ok(b.w >= 56 && b.h >= 56, id + ' pequeno: ' + b.w + '×' + b.h);
      if (nav) assert.ok(!cruza(b, nav), id + ' embaixo da barra 🏠/🚪');
      assert.ok(b.y + b.h <= op.viewport.height + 1 && b.x + b.w <= op.viewport.width + 1, id + ' fora da tela');
    }
    await pg.ctx.close();
  }
});

test('álbum: bicho pescado vira figurinha e continua depois de recarregar', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinho(pg);
  await pg.evaluate(() => GlubDebug.pescarUm('pacu'));
  await pg.waitForFunction(() => (GlubDebug.estado().album.pacu || 0) >= 1, null, { timeout: 8000 });
  await pg.reload(); await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  assert.ok((await est(pg)).album.pacu >= 1);
  await pg.click('#btAlbum');
  assert.equal(await pg.isVisible('[data-figurinha="pacu"].tem'), true);
  await pg.ctx.close();
});

test('nível de cada jogador no modo dois: cada um escolhe o seu', async () => {
  const pg = await abrir(DEITADO);
  await pg.click('#btDois');
  await pg.click('[data-nivel-j="0"][data-nivel="facil"]');
  await pg.click('[data-nivel-j="1"][data-nivel="dificil"]');
  await pg.click('#btJogar');
  await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo');
  assert.deepEqual((await est(pg)).niveis, ['facil', 'dificil']);
  await pg.ctx.close();
});

test('celular simples: as tiras dos bichos não são refeitas a cada imagem que termina de carregar', async () => {
  const pg = await abrir(DEITADO);
  await pg.waitForTimeout(3500);   // todas as imagens chegam nesse tempo
  const e = await pg.evaluate(() => GlubArte.estatisticas());
  assert.ok(e.feitas <= e.guardadas + 40, `refez demais: ${e.feitas} tiras feitas para ${e.guardadas} guardadas`);
  await pg.ctx.close();
});

test('tela de fim: só depois da folga e nunca por cima de uma partida nova', async () => {
  const pg = await abrir(DEITADO);
  await jogarDois(pg);
  await pg.evaluate(() => GlubDebug.avancar(60.2));   // acabou o tempo, mas a folga de 1,5 s ainda corre
  assert.equal(await pg.isVisible('#fim'), false, 'fim apareceu antes da folga');
  await pg.evaluate(() => GlubDebug.irMenu());
  await pg.click('#btDois'); await pg.click('#btJogar');
  await pg.waitForTimeout(2500);
  assert.equal(await pg.isVisible('#fim'), false, 'o fim da partida velha abriu por cima da nova');
  await pg.ctx.close();
});

test('tablet em pé em dois: placares e baldes à vista, fora dos botões', async () => {
  const pg = await abrir({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  await jogarDois(pg);
  for (const p of ['#placar0', '#placar1']) for (const b of ['#pescar0', '#subir0', '#pescar1', '#subir1'])
    assert.ok(!cruza(await caixa(pg, p), await caixa(pg, b)), p + ' embaixo de ' + b);
  await pg.ctx.close();
});

test('faixa "Limpa o Rio!" inteira na tela do celular em pé', async () => {
  const pg = await abrir(FONE);
  await jogarSozinho(pg);
  await pg.evaluate(() => GlubDebug.avancar(28.5));
  await pg.waitForSelector('#faixa:not([hidden])');
  const f = await caixa(pg, '#faixa');
  assert.ok(f.x >= 0 && f.x + f.w <= 390, 'faixa cortada: ' + JSON.stringify(f));
  await pg.ctx.close();
});

// três idiomas (dono, 14/Nov/2026): a escolha é feita só na estante (localStorage "bolinho:idioma", ../idioma.js)
async function abrirEm(idioma, ctxOp) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR' }, ctxOp));
  await ctx.addInitScript(c => { try { localStorage.setItem('bolinho:idioma', c); } catch (e) {} }, idioma);
  const pg = await ctx.newPage(), erros = [];
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  await pg.goto(base + '?teste');
  await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  pg.erros = erros; pg.ctx = ctx;
  return pg;
}
const cabe = (pg) => pg.evaluate(() => Array.prototype.filter.call(document.querySelectorAll('.tela.ativa button, .tela.ativa .rotulo, .tela.ativa h2, .faixa:not([hidden])'), function (el) {
  const r = el.getBoundingClientRect(); if (!r.width) return false;
  return r.left < -1 || r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2;
}).map(el => el.id || el.textContent));

test('espanhol escolhido na estante: menu, faixas, fim e álbum em espanhol, sem botão de idioma', async () => {
  const pg = await abrirEm('es', DEITADO);
  assert.match(await pg.evaluate(() => document.documentElement.lang), /^es/);
  assert.equal(await pg.$('#btLingua'), null, 'o jogo não tem botão de idioma próprio');
  assert.equal((await pg.textContent('#btJogar')).trim(), '▶ ¡A pescar!');
  assert.equal(await pg.getAttribute('#btEfeitos', 'aria-label'), 'Sonidos');
  assert.match(await pg.getAttribute('#btHora', 'aria-label'), /^Momento del día: /);
  assert.match(await pg.textContent('#versao'), /Versión [\d.]+ · \d\d\/[a-z]{3}\/\d{4}/);
  await pg.click('#btDois'); await pg.click('#btJogar');
  await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo');
  assert.equal(await pg.getAttribute('#pescar0', 'aria-label'), 'Pescar');
  assert.equal(await pg.getAttribute('#subir0', 'aria-label'), 'Recoger el sedal');
  await pg.evaluate(() => GlubDebug.avancar(64));
  await pg.waitForSelector('#fim:not([hidden])');
  assert.match(await pg.textContent('#fim'), /¡Juntos habéis pescado \d+ puntos!/);
  await pg.click('#btFimMenu');
  await pg.waitForFunction(() => GlubDebug.estado().tela === 'menu');
  await pg.click('#btAlbum');
  assert.match(await pg.textContent('#album'), /Álbum de cromos/);
  assert.match(await pg.textContent('#albumConta'), /^\d+ de \d+ cromos$/);
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('idioma trocado na estante (outra aba): o jogo troca na hora', async () => {
  const pg = await abrirEm('pt', FONE);
  assert.equal((await pg.textContent('#btJogar')).trim(), '▶ Pescar!');
  await pg.evaluate(() => BolinhoIdioma.escolher('en'));
  assert.equal((await pg.textContent('#btJogar')).trim(), "▶ Let's fish!");
  assert.match(await pg.evaluate(() => document.documentElement.lang), /^en/);
  await pg.evaluate(() => BolinhoIdioma.escolher('es'));
  assert.equal((await pg.textContent('#btJogar')).trim(), '▶ ¡A pescar!');
  assert.equal(await pg.getAttribute('#btAjuda', 'aria-label'), 'Cómo se juega');
  await pg.ctx.close();
});

test('nos três idiomas nada sai da tela no celular, em pé e deitado (começo, jogo e "Limpa o Rio!")', async () => {
  for (const idioma of ['pt', 'en', 'es']) for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const pg = await abrirEm(idioma, { viewport: vp, hasTouch: true, isMobile: true });
    await pg.click('#btAjuda');
    assert.deepEqual(await cabe(pg), [], idioma + ' ' + vp.width + '×' + vp.height + ': começo');
    await jogarSozinho(pg);
    await pg.evaluate(() => GlubDebug.avancar(28.5));
    await pg.waitForSelector('#faixa:not([hidden])');
    assert.deepEqual(await cabe(pg), [], idioma + ' ' + vp.width + '×' + vp.height + ': jogo');
    await pg.ctx.close();
  }
});

test('menu do começo: cada grupo numa linha só (celular em pé) e o lago à vista atrás', async () => {
  for (const largura of [360, 390]) {
    const pg = await abrir({ viewport: { width: largura, height: 800 }, hasTouch: true, isMobile: true });
    for (const grupo of [['#btSozinho', '#btDois'], ['[data-quem="juca"]', '[data-quem="lili"]'], ['[data-nivel-j="0"][data-nivel="facil"]', '[data-nivel-j="0"][data-nivel="medio"]', '[data-nivel-j="0"][data-nivel="dificil"]']]) {
      const ys = [];
      for (const s of grupo) { const b = await caixa(pg, s); assert.ok(b.x >= 0 && b.x + b.w <= largura, s + ' fora da tela'); ys.push(Math.round(b.y)); }
      assert.ok(Math.max(...ys) - Math.min(...ys) <= 2, largura + 'px: ' + grupo.join(' ') + ' em linhas diferentes: ' + ys);
    }
    const nav = await caixa(pg, '.bolinho-nav'), logo = await caixa(pg, '.logo span:first-child');   // as letras (a caixa do título começa na borda)
    assert.ok(!cruza(nav, logo), 'o nome GLUB GLUB está embaixo do botão Saída');
    const painel = await caixa(pg, '.painel');
    assert.ok(painel.h <= 800 * 0.62, 'a caixa do menu cobre o lago: ' + painel.h + 'px');
    await pg.ctx.close();
  }
});

test('rodadas especiais: cada uma começa com a sua faixa, os seus bichos e o 🎣 funcionando, sem erro', async () => {
  const ESPERA = { limpa: 'lixo', socorro: 'banhista', filhotes: 'mae', estrelas: 'estrela', gigante: 'chefe' };
  for (const rodada of Object.keys(ESPERA)) {
    const pg = await abrir(FONE, '&rodada=' + rodada);
    await jogarSozinho(pg);
    assert.equal((await est(pg)).rodada, rodada);
    await pg.evaluate(() => GlubDebug.irRodada());
    await pg.evaluate(() => GlubDebug.avancar(3.5));
    const e = await est(pg);
    assert.ok(e.bonus, rodada + ': rodada em andamento');
    assert.ok(e.tipos.includes(ESPERA[rodada]), rodada + ': ' + e.tipos);
    // o 🎣 funciona quando o anzol sai para pescar; olhar só a fase depois falhava às vezes: na chuva de estrelas uma estrela
    // pode cair bem em cima do anzol, que pega e volta antes da conferência
    await pg.evaluate(() => { const R = GlubRegras, o = R.pescar; window.__saiu = null; R.pescar = function (E, j) { const r = o.apply(this, arguments); window.__saiu = r ? E.j[j].anzol.fase : 'recusou'; return r; }; });
    await pg.tap('#pescar0');
    const saiu = await pg.evaluate(() => window.__saiu);
    assert.ok(['desce', 'joga'].includes(saiu), rodada + ': o 🎣 não pescou (' + saiu + ')');
    const f = await caixa(pg, '#faixa');
    if (f.vis) assert.ok(f.x >= 0 && f.x + f.w <= 390, rodada + ': faixa cortada');
    await pg.waitForTimeout(600);
    assert.deepEqual(pg.erros, [], rodada);
    await pg.ctx.close();
  }
});

test('piranhas na tela: cortam a linha do jogador, e a vara volta a pescar depois', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinho(pg);
  const r = await pg.evaluate(() => GlubDebug.cortar(0));
  assert.equal(r, 'cortada');
  await pg.waitForTimeout(300);
  assert.deepEqual(pg.erros, []);
  await pg.evaluate(() => GlubDebug.avancar(2.2));
  assert.equal((await est(pg)).fases[0], 'balanca');
  await pg.ctx.close();
});

// ---------- 0.1.8: sozinho sem concorrente e gente viva (dono, 23/Dez/2026) ----------
async function jogarSozinhoCom(pg, quem) { await pg.click('#btSozinho'); await pg.click('[data-quem="' + quem + '"]'); await pg.click('#btJogar'); await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo'); }

test('sozinho com a Lili: o Juca não pesca nem pontua, o placar dele some, e o 🎣 mexe o anzol da Lili', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoCom(pg, 'lili');
  let e = await est(pg);
  assert.deepEqual(e.fora, [true, false]);
  assert.equal(await pg.$eval('#placar0', el => getComputedStyle(el).visibility), 'hidden');
  assert.equal(await pg.$eval('#placar1', el => getComputedStyle(el).visibility), 'visible');
  await pg.evaluate(() => GlubDebug.avancar(25));
  e = await est(pg);
  assert.equal(e.fases[0], 'balanca'); assert.equal(e.pontos[0], 0);
  await pg.tap('#pescar0');
  await pg.waitForTimeout(120);
  assert.notEqual((await est(pg)).fases[1], 'balanca', 'o botão de quem joga mexe o anzol da Lili');
  assert.equal((await est(pg)).fases[0], 'balanca', 'e não o do Juca');
  assert.equal((await est(pg)).vista[0], null, 'quem só olha não tem linha');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('sozinho: a tela de fim mostra só quem jogou, sem "venceu" nem total do time', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoCom(pg, 'juca');
  await pg.evaluate(() => GlubDebug.avancar(66));
  await pg.waitForFunction(() => GlubDebug.estado().fim, null, { timeout: 8000 });
  assert.equal(await pg.$$eval('#fimPlacar .lado', l => l.length), 1);
  assert.equal(await pg.$eval('#fimPlacar .lado span', el => el.textContent), 'Juca');
  assert.equal(await pg.$eval('#fimTime', el => el.hidden), true);
  assert.equal(await pg.$eval('#fimTitulo', el => el.textContent), 'Quase! Vamos de novo? 🎣');   // 0 ponto (0.2.0, RN-6)
  await pg.ctx.close();
});

test('gente viva: quem só olha troca de pose sozinho, quem joga comemora quando pega, e as 10 poses carregam', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoCom(pg, 'juca');
  await pg.waitForFunction(() => GlubArte.estatisticas().imagens >= 52, null, { timeout: 8000 });
  await pg.waitForFunction(() => { const v = GlubDebug.estado().vida.lili; return v && v.pose !== 'base'; }, null, { timeout: 15000 });
  const pose = (await est(pg)).vida.lili.pose;
  assert.ok(['acena', 'coca', 'boceja', 'dorme'].includes(pose), 'pose de quem olha: ' + pose);
  await pg.evaluate(() => GlubDebug.pescarUm('baleia'));
  await pg.waitForFunction(() => { const v = GlubDebug.estado().vida.juca; return v && v.pose === 'comemora'; }, null, { timeout: 15000 });
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('a linha sai da ponta da vara desenhada, que fica perto da ponta das regras (em pé e deitado)', async () => {
  for (const op of [DEITADO, FONE]) {
    const pg = await abrir(op);
    await pg.click('#btSozinho'); await pg.click('[data-quem="juca"]'); await pg.click('#btJogar');
    await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo' && GlubDebug.estado().vista[0]);
    for (let i = 0; i < 5; i++) {
      const d = await pg.evaluate(() => { const v = GlubDebug.estado().vista[0], E = GlubDebug.lago(), p = GlubRegras.ponta(E, 0); return Math.hypot(v.x - p.x, v.y - p.y); });
      assert.ok(d < 30, 'ponta desenhada longe da ponta das regras: ' + d.toFixed(1));
      await pg.waitForTimeout(300);
    }
    await pg.ctx.close();
  }
});

// ---------- 0.1.10: molejo (docs/specs/glub-glub-molejo.md) ----------
async function jogarSozinhoJuca(pg) {
  await pg.click('#btSozinho'); await pg.click('[data-quem="juca"]'); await pg.click('#btJogar');
  await pg.waitForFunction(() => GlubDebug.estado().tela === 'jogo' && GlubDebug.estado().vista[0]);
  await pg.waitForFunction(() => GlubArte.estatisticas().imagens >= 52, null, { timeout: 8000 });
}
// junta um valor a cada quadro durante ms milissegundos
const aCadaQuadro = (pg, fn, ms) => pg.evaluate(([src, ms]) => new Promise(ok => {
  const f = new Function('return (' + src + ')()'), r = [], t0 = performance.now();
  (function q(t) { r.push({ t: t - t0, v: f() }); if (t - t0 < ms) requestAnimationFrame(q); else ok(r); })(t0);
}), [fn.toString(), ms]);

test('molejo CA-1 e CA-2: ligado no jogo e a cabeça do Juca anda pelo menos 10 pontos em 4 s', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoJuca(pg);
  assert.equal(await pg.evaluate(() => GlubArte.molejo().ativo), true, 'molejo (WebGL) ligado');
  const r = await aCadaQuadro(pg, () => GlubArte.molejo().cabeca[0], 4000);
  const xs = r.map(o => o.v.x), ys = r.map(o => o.v.y);
  const anda = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  assert.ok(anda >= 10, 'a cabeça andou só ' + anda.toFixed(1) + ' pontos');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('molejo CA-3: a troca de pose é lenta e macia e a cabeça nunca dá pulo', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoJuca(pg);
  await pg.evaluate(() => GlubArte.reagir('juca', 'comemora'));
  const r = await aCadaQuadro(pg, () => ({ m: GlubArte.vida('juca').m, pose: GlubArte.vida('juca').pose, c: GlubArte.molejo().cabeca[0] }), 1500);
  const naTroca = r.filter(o => o.v.pose === 'comemora');
  const t10 = (naTroca.find(o => o.v.m >= 0.1) || {}).t, t90 = (naTroca.find(o => o.v.m >= 0.9) || {}).t;
  assert.ok(t10 !== undefined && t90 !== undefined, 'a troca aconteceu');
  assert.ok(t90 - t10 >= 450, 'troca rápida demais: ' + (t90 - t10).toFixed(0) + ' ms');
  let max = 0;
  for (let i = 1; i < r.length; i++) { const dt = (r[i].t - r[i - 1].t) / 1000; if (dt > 0.005) max = Math.max(max, Math.hypot(r[i].v.c.x - r[i - 1].v.c.x, r[i].v.c.y - r[i - 1].v.c.y) / dt); }
  assert.ok(max <= 90, 'a cabeça pulou: ' + max.toFixed(0) + ' pontos por segundo');
  await pg.ctx.close();
});

test('molejo CA-4: quem só olha vira o olhar para os dois lados', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoJuca(pg);
  const r = await aCadaQuadro(pg, () => GlubArte.molejo().olhar.lili, 10000);
  const vs = r.map(o => o.v);
  assert.ok(Math.min(...vs) < -0.3 && Math.max(...vs) > 0.3, 'olhar da Lili entre ' + Math.min(...vs).toFixed(2) + ' e ' + Math.max(...vs).toFixed(2));
  await pg.ctx.close();
});

test('molejo CA-5: sem WebGL o desenho volta ao jeito antigo, sem erro', async () => {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR' }, DEITADO));
  await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return /webgl/.test(t) ? null : g.call(this, t, o); }; });
  const pg = await ctx.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  pg.on('console', m => { if (m.type() === 'error' && !IGNORAR.test(m.text() + ((m.location() && m.location().url) || ''))) erros.push(m.text()); });
  await pg.goto(base + '?teste'); await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  await jogarSozinhoJuca(pg);
  await pg.waitForTimeout(500);
  assert.equal(await pg.evaluate(() => GlubArte.molejo().ativo), false);
  assert.ok((await est(pg)).vista[0], 'a linha ainda sai da vara');
  assert.deepEqual(erros, []);
  await ctx.close();
});

// ---------- 0.1.8: dupla online, cada um no seu celular (duas abas com ?teste: o canal é o do navegador) ----------
async function abrirNa(ctx, busca) {
  const pg = await ctx.newPage(), erros = [];
  pg.on('console', m => { if (m.type() === 'error') { const u = (m.location() && m.location().url) || ''; if (!IGNORAR.test(u + m.text())) erros.push(m.text() + ' @' + u); } });
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  await pg.goto(base + '?teste' + (busca || ''));
  await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  pg.erros = erros;
  return pg;
}
async function salaDeDois() {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR' }, DEITADO));
  const anf = await abrirNa(ctx), conv = await abrirNa(ctx);
  await anf.click('#btOnline'); await anf.click('#btJogar');
  await anf.click('#btCriarSala');
  const codigo = await anf.$eval('#salaCodigo', el => el.textContent);
  assert.match(codigo, /^[A-HJ-NP-Z]{6}$/);
  await conv.click('#btOnline'); await conv.click('#btJogar');
  await conv.fill('#codigoSala', codigo.toLowerCase()); await conv.click('#btEntrarSala');
  await anf.waitForFunction(() => !document.getElementById('btComecarSala').disabled, null, { timeout: 8000 });
  await conv.waitForFunction(() => /Esperando/.test(document.getElementById('salaStatus').textContent));
  await anf.click('#btComecarSala');
  await anf.waitForFunction(() => GlubDebug.estado().tela === 'jogo');
  await conv.waitForFunction(() => GlubDebug.estado().tela === 'jogo' && GlubDebug.estado().fases.length === 2, null, { timeout: 8000 });
  return { ctx, anf, conv, codigo };
}

test('online em duas abas: o convidado entra pelo código, o 🎣 dele mexe o anzol da Lili nas duas, e uma terceira aba ouve "cheia"', async () => {
  const { ctx, anf, conv, codigo } = await salaDeDois();
  assert.deepEqual((await est(anf)).fora, [false, false]);
  assert.equal(await conv.$eval('#controles1', el => el.hidden), true, 'o convidado só tem um par de botões');
  await conv.waitForTimeout(400);
  await conv.tap('#pescar0');
  await anf.waitForFunction(() => GlubDebug.estado().fases[1] !== 'balanca', null, { timeout: 4000 });
  assert.equal((await est(anf)).fases[0], 'balanca', 'o anzol do Juca continua balançando');
  await conv.waitForFunction(() => GlubDebug.estado().fases[1] !== 'balanca', null, { timeout: 4000 });
  const terceira = await abrirNa(ctx);
  await terceira.click('#btOnline'); await terceira.click('#btJogar');
  await terceira.fill('#codigoSala', codigo); await terceira.click('#btEntrarSala');
  await terceira.waitForFunction(() => /cheia/i.test(document.getElementById('salaStatus').textContent), null, { timeout: 8000 });
  assert.deepEqual(anf.erros, []); assert.deepEqual(conv.erros, []);
  await ctx.close();
});

test('online: fim nas duas com os dois placares, "Pescar de novo" do convidado recomeça as duas; quem sai avisa o outro', async () => {
  const { ctx, anf, conv } = await salaDeDois();
  await anf.evaluate(() => GlubDebug.avancar(66));
  await anf.waitForFunction(() => GlubDebug.estado().fim, null, { timeout: 8000 });
  await conv.waitForFunction(() => GlubDebug.estado().fim, null, { timeout: 8000 });
  assert.equal(await conv.$$eval('#fimPlacar .lado', l => l.length), 2);
  await conv.click('#btDeNovo');
  await anf.waitForFunction(() => !GlubDebug.estado().fim && GlubDebug.estado().tempo > 50, null, { timeout: 8000 });
  await conv.waitForFunction(() => !GlubDebug.estado().fim && GlubDebug.estado().tempo > 50, null, { timeout: 8000 });
  await conv.evaluate(() => GlubDebug.irMenu());
  await anf.waitForFunction(() => GlubDebug.estado().tela === 'menu', null, { timeout: 8000 });
  assert.match(await anf.$eval('#avisoSala', el => el.hidden ? '' : el.textContent), /saiu|caiu/);
  assert.deepEqual(anf.erros, []); assert.deepEqual(conv.erros, []);
  await ctx.close();
});

// ---------- 0.2.0: a pescaria ganha peso (docs/specs/glub-glub-fisgada.md) ----------
const PE_PEQUENO = { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true };
// acaba a partida de quem joga com tantos pontos e espera a tela de fim
async function acabarCom(pg, pontos) {
  await pg.evaluate(p => { const E = GlubDebug.lago(), j = E.j.findIndex(J => !J.fora); E.bonusFeito = true; E.bonus = null; E.j[j].pontos = p; E.j[j].anzol.fase = 'balanca'; E.tempo = 0.1; }, pontos);
  await pg.waitForFunction(() => GlubDebug.estado().fim, null, { timeout: 8000 });
}
const acesas = pg => pg.$$eval('#fimPlacar .estrela.acesa', l => l.length);

test('0.2.0 CA-1: a vara dobra mais com a baleia que com o lambari, e saem bolhas', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinhoJuca(pg);
  const media = async id => {
    await pg.waitForFunction(() => GlubDebug.estado().fases[0] === 'balanca' && GlubArte.fisgada(0).forca < 0.03, null, { timeout: 8000 });
    if (id) { await pg.evaluate(i => { GlubDebug.lago().tempo = 60; GlubDebug.lago().bonusFeito = true; GlubDebug.pescarUm(i); }, id); await pg.waitForFunction(() => GlubDebug.estado().fases[0] === 'sobe', null, { timeout: 5000 }); }
    const r = await aCadaQuadro(pg, () => ({ y: GlubDebug.estado().vista[0].y, b: GlubArte.fisgada(0).bolhas, f: GlubDebug.estado().fases[0] }), id === 'lambari' ? 450 : 1000);
    const u = id ? r.filter(o => o.v.f === 'sobe') : r;
    return { y: u.reduce((x, o) => x + o.v.y, 0) / u.length, b: Math.max(...u.map(o => o.v.b)) };
  };
  const livre = await media(null), lambari = await media('lambari'), baleia = await media('baleia');
  assert.ok(baleia.y - livre.y >= 14, 'com a baleia a ponta desceu só ' + (baleia.y - livre.y).toFixed(1));
  assert.ok(baleia.y - lambari.y >= 6, 'baleia e lambari dobram quase igual: ' + (baleia.y - lambari.y).toFixed(1));
  assert.ok(baleia.b >= 5, 'bolhas: ' + baleia.b);
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.2.0 CA-2: vibra na fisgada, mais com a baleia; com os sons desligados não vibra', async () => {
  const pg = await abrir(FONE);
  await pg.evaluate(() => { window.VIBROU = []; Object.defineProperty(navigator, 'vibrate', { configurable: true, value: v => { VIBROU.push(v); return true; } }); });
  await jogarSozinho(pg);
  const fisga = async id => {
    await pg.waitForFunction(() => { const E = GlubDebug.lago(); return E.j.find(J => !J.fora).anzol.fase === 'balanca'; }, null, { timeout: 8000 });
    await pg.evaluate(i => { VIBROU.length = 0; GlubDebug.lago().tempo = 60; GlubDebug.pescarUm(i); }, id);
    await pg.waitForFunction(() => { const E = GlubDebug.lago(); return E.j.find(J => !J.fora).anzol.presos.length; }, null, { timeout: 5000 });
    await pg.waitForTimeout(120);
    return pg.evaluate(() => VIBROU.slice());
  };
  const l = await fisga('lambari'), b = await fisga('baleia');
  assert.equal(l.length, 1); assert.equal(b.length, 1);
  assert.ok(l[0] >= 15 && b[0] <= 80 && b[0] > l[0] * 2, `lambari ${l[0]} ms, baleia ${b[0]} ms`);
  await pg.evaluate(() => document.getElementById('btEfeitos').click());
  assert.deepEqual(await fisga('baleia'), []);
  await pg.ctx.close();
});

test('0.2.0 CA-4: no fácil a linha pontilhada mostra por onde o anzol desce; no médio não aparece', async () => {
  const pg = await abrir(FONE);
  await pg.click('[data-nivel-j="0"][data-nivel="facil"]');
  await jogarSozinho(pg);
  await pg.waitForFunction(() => GlubArte.mira(0));
  const r = await pg.evaluate(() => {
    const E = GlubDebug.lago(), a = E.j[0].anzol; E.bichos = []; E.repor = false; E.proxPiranha = Infinity; E.bolhas = [];
    const ang = a.ang; GlubArte.quadro(document.getElementById('lago').getContext('2d'), E, 1);
    const m = GlubArte.mira(0); GlubRegras.pescar(E, 0, ang);
    let f = null; for (let i = 0; i < 400 && a.fase === 'desce'; i++) { f = { x: a.x, y: a.y }; GlubRegras.passo(E, 1 / 60); }
    return { m, f };
  });
  assert.ok(Math.hypot(r.m.x - r.f.x, r.m.y - r.f.y) < 25, 'a mira aponta para ' + JSON.stringify(r));
  await pg.evaluate(() => GlubDebug.irMenu());
  await pg.click('[data-nivel-j="0"][data-nivel="medio"]');
  await jogarSozinho(pg);
  await pg.waitForTimeout(300);
  assert.equal(await pg.evaluate(() => GlubArte.mira(0)), null);
  await pg.ctx.close();
});

test('0.2.0 CA-6 e CA-7: fim com 0 ponto sem estrela; recorde guardado, festa só quando bate', async () => {
  const pg = await abrirCom(FONE, { album: { lambari: 1 } });   // com figurinha: a mãozinha da primeira partida não segura o relógio
  await jogarSozinho(pg);
  await acabarCom(pg, 0);
  assert.equal(await acesas(pg), 0);
  assert.doesNotMatch(await pg.textContent('#fimTitulo'), /Muito bem/);
  await pg.click('#btDeNovo'); await acabarCom(pg, 150);
  assert.equal(await acesas(pg), 2);
  assert.match(await pg.textContent('#fimRecorde'), /150/);
  assert.equal(await pg.$$eval('#fimFesta i', l => l.length), 0, 'o primeiro recorde não tem festa');
  await pg.click('#btDeNovo'); await acabarCom(pg, 120);
  assert.match(await pg.textContent('#fimRecorde'), /150/);
  assert.equal(await pg.$$eval('#fimFesta i', l => l.length), 0);
  await pg.click('#btDeNovo'); await acabarCom(pg, 260);
  assert.equal(await acesas(pg), 3);
  assert.match(await pg.textContent('#fimTitulo'), /Novo recorde/);
  assert.ok(await pg.$$eval('#fimFesta i', l => l.length) >= 20, 'confete');
  assert.equal(await pg.evaluate(() => JSON.parse(localStorage.getItem('bolinho:glub-glub:recordes')).facil), 260);
  await pg.click('#btDeNovo');
  assert.equal(await pg.$$eval('#fimFesta i', l => l.length), 0, 'o confete some na partida nova');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.2.0 CA-8: o fim mostra o maior bicho da partida', async () => {
  const pg = await abrir(DEITADO);
  await jogarSozinho(pg);
  for (const id of ['tubarao', 'lambari']) {
    await pg.evaluate(i => { GlubDebug.lago().bonusFeito = true; GlubDebug.pescarUm(i); GlubDebug.avancar(6); }, id);
  }
  await acabarCom(pg, 30);
  assert.match(await pg.textContent('#fimMaior'), /Tubarão/);
  assert.doesNotMatch(await pg.textContent('#fimMaior'), /Lambari/);
  await pg.ctx.close();
});

test('0.2.0 CA-9: nos últimos 10 s o relógio pulsa e faz um tique por segundo', async () => {
  const pg = await abrirCom(FONE, { album: { lambari: 1 } });   // com figurinha: a mãozinha da primeira partida não segura o relógio
  await jogarSozinho(pg);
  await pg.evaluate(() => { window.TIQUES = 0; const f = GlubSom.tique; GlubSom.tique = function () { TIQUES++; return f && f.apply(this, arguments); }; });
  await pg.waitForTimeout(300);
  assert.equal(await pg.evaluate(() => TIQUES), 0);
  await pg.evaluate(() => { const E = GlubDebug.lago(); E.bonusFeito = true; E.tempo = 4.5; setInterval(() => { E.j[0].pontos++; }, 150); });   // o placar mudando não repete o tique
  await pg.waitForTimeout(200);
  assert.match(await pg.$eval('#relogio', el => getComputedStyle(el).animationName), /pulsa/);
  await pg.waitForFunction(() => GlubDebug.lago().acabou, null, { timeout: 12000 });
  const n = await pg.evaluate(() => TIQUES);
  assert.equal(n, 5, 'tiques: ' + n);
  await pg.ctx.close();
});

test('0.2.0 CA-10: no começo o tocador não encosta nos botões e os números dos bichos não aparecem', async () => {
  for (const op of [FONE, PE_PEQUENO, DEITADO]) {
    const pg = await abrir(op);
    await pg.waitForFunction(() => !document.documentElement.classList.contains('bc-carregando'));
    await pg.waitForTimeout(300);
    assert.equal(await pg.evaluate(() => GlubArte.estatisticas().numeros), 0, 'números desenhados no começo');
    const m = await caixa(pg, '.trilha');
    for (const b of await pg.$$eval('#menu button', l => l.filter(e => e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return { id: e.id || e.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; })))
      assert.ok(!cruza(m, b), `${op.viewport.width}×${op.viewport.height}: tocador em cima de ${b.id}`);
    const cor = await pg.$eval('.painel', el => +(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)[3] || 1));
    assert.ok(cor >= 0.8, 'painel transparente demais: ' + cor);
    await jogarSozinho(pg); await pg.waitForTimeout(300);
    assert.ok(await pg.evaluate(() => GlubArte.estatisticas().numeros) > 3, 'na partida os números aparecem');
    await pg.ctx.close();
  }
});

test('0.2.0 CA-11: fim com tudo preenchido cabe na tela pequena, em pé e deitado', async () => {
  for (const op of [PE_PEQUENO, { viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true }]) {
    const pg = await abrir(op);
    await pg.evaluate(() => localStorage.setItem('bolinho:glub-glub:recordes', JSON.stringify({ facil: 5 })));
    await pg.reload(); await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
    await jogarSozinho(pg);
    for (const id of ['tubarao', 'lambari', 'pacu', 'bau']) await pg.evaluate(i => { GlubDebug.lago().bonusFeito = true; GlubDebug.lago().tempo = 60; GlubDebug.pescarUm(i); GlubDebug.avancar(6); }, id);
    await acabarCom(pg, 260);
    await pg.waitForTimeout(400);
    const b = await caixa(pg, '#btDeNovo');
    assert.ok(b.y >= 0 && b.y + b.h <= op.viewport.height, `botão fora da tela: ${JSON.stringify(b)}`);
    await pg.ctx.close();
  }
});

// ---------- 0.3.0: motivos para voltar (docs/specs/glub-glub-missoes.md) ----------
const guardar = (pg, o) => pg.evaluate(v => { for (const k in v) localStorage.setItem('bolinho:glub-glub:' + k, JSON.stringify(v[k])); }, o);
async function abrirCom(op, dados, busca) { const pg = await abrir(op, busca); await guardar(pg, dados); await pg.reload(); await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto); return pg; }
const lido = (pg, k) => pg.evaluate(x => JSON.parse(localStorage.getItem('bolinho:glub-glub:' + x) || 'null'), k);
const PAGINA1 = ['lambari', 'piaba', 'palhaco', 'agua-viva', 'cirurgiao', 'tilapia', 'baiacu'];

test('0.3.0 CA-1 e CA-2: a mãozinha mostra a hora de pescar e de puxar, o relógio espera, e ela não volta', async () => {
  const pg = await abrir(FONE);
  await jogarSozinho(pg);
  const lugar = async sel => { const m = await caixa(pg, '#maozinha'), b = await caixa(pg, sel); return m.vis && cruza(m, b); };
  await pg.evaluate(() => { const E = GlubDebug.lago(); E.proxPiranha = E.proxRaro = E.proxBolha = Infinity; E.bichos = []; E.fila = []; E.repor = false; });   // só o lambari do teste: um peixe passando depressa também acende a mão
  await pg.waitForTimeout(700);
  assert.equal((await caixa(pg, '#maozinha')).vis, false, 'sem bicho na mira não tem mão');
  for (let i = 0; i < 2; i++) {
    await pg.evaluate(() => { const E = GlubDebug.lago(); E.bichos = []; const p = GlubRegras.repouso(E, 0, 0); GlubRegras.colocar(E, 'lambari', p.x, p.y + 330, { vel: 0 }); });
    await pg.waitForFunction(() => document.getElementById('maozinha').getAttribute('data-em') === 'pescar', null, { timeout: 8000 });
    assert.ok(await lugar('#pescar0'), 'a mão fica em cima do 🎣');
    await pg.evaluate(() => GlubDebug.pescar(0));
    await pg.waitForFunction(() => document.getElementById('maozinha').getAttribute('data-em') === 'subir', null, { timeout: 8000 });
    assert.ok(await lugar('#subir0'), 'a mão fica em cima do ⬆️');
    await pg.waitForFunction(() => GlubDebug.estado().fases[0] === 'balanca', null, { timeout: 8000 });
  }
  await pg.waitForFunction(() => !document.getElementById('maozinha').getAttribute('data-em'), null, { timeout: 3000 });
  assert.ok((await est(pg)).tempo > 58.5, 'o relógio esperou: ' + (await est(pg)).tempo);
  await pg.evaluate(() => GlubDebug.irMenu()); await jogarSozinho(pg);
  await pg.evaluate(() => { const E = GlubDebug.lago(); E.bichos = []; const p = GlubRegras.repouso(E, 0, 0); GlubRegras.colocar(E, 'lambari', p.x, p.y + 330, { vel: 0 }); });
  await pg.waitForTimeout(2500);
  assert.equal((await caixa(pg, '#maozinha')).vis, false);
  assert.ok((await est(pg)).tempo < 58.5, 'sem a mão, o relógio anda');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.3.0 CA-2: sem ninguém tocar, o relógio volta a andar em até 26 s', async () => {
  const pg = await abrir(FONE);
  await jogarSozinho(pg);
  // pelo tempo do próprio jogo (E.t): com o computador cheio ele anda mais devagar que o relógio da parede
  const r = await pg.evaluate(() => new Promise(ok => { const E = GlubDebug.lago(), t0 = performance.now(), q = {}; (function f() {
    if (E.t < 24 && E.tempo < 59) q.cedo = E.t; if (E.tempo < 59.9 || performance.now() - t0 > 60000) { q.t = E.t; q.tempo = E.tempo; ok(q); } else requestAnimationFrame(f); })(); }));
  assert.ok(!r.cedo && r.t > 24 && r.t < 26 && r.tempo < 59.9, JSON.stringify(r));
  await pg.ctx.close();
});

test('0.3.0 CA-3: quem já tem figurinha não vê a mãozinha', async () => {
  const pg = await abrirCom(FONE, { album: { lambari: 2 } });
  await jogarSozinho(pg);
  await pg.evaluate(() => { const E = GlubDebug.lago(); E.bichos = []; const p = GlubRegras.repouso(E, 0, 0); GlubRegras.colocar(E, 'lambari', p.x, p.y + 330, { vel: 0 }); });
  const r = await aCadaQuadro(pg, () => document.getElementById('maozinha').getAttribute('data-em'), 2500);
  assert.ok(r.every(o => !o.v)); assert.ok((await est(pg)).tempo < 59);
  await pg.ctx.close();
});

test('0.3.0 CA-6: missão do dia soma o bicho certo, guarda no aparelho e recomeça no outro dia', async () => {
  const pg = await abrirCom(FONE, { album: { lambari: 1 } });
  const m = await pg.evaluate(() => GlubRegras.missao(GlubDebug.hoje()));
  assert.match(await pg.$eval('#missao', e => e.textContent), new RegExp('0/' + m.n));
  await jogarSozinho(pg);
  const errado = m.id === 'lambari' ? 'piaba' : 'lambari';
  for (const id of [errado, m.id]) await pg.evaluate(i => { GlubDebug.lago().tempo = 60; GlubDebug.lago().bonusFeito = true; GlubDebug.pescarUm(i); GlubDebug.avancar(9); }, id);
  assert.equal((await lido(pg, 'missao')).n, 1);
  await pg.evaluate(() => GlubDebug.irMenu());
  assert.match(await pg.$eval('#missao', e => e.textContent), new RegExp('1/' + m.n));
  await jogarSozinho(pg);
  for (let i = 1; i < m.n + 1; i++) await pg.evaluate(i2 => { GlubDebug.lago().tempo = 60; GlubDebug.lago().bonusFeito = true; GlubDebug.pescarUm(i2); GlubDebug.avancar(9); }, m.id);
  const g = await lido(pg, 'missao'); assert.equal(g.n, m.n); assert.equal(g.feitas, 1, 'conta uma vez só');
  await guardar(pg, { missao: Object.assign(g, { dia: '2026-01-01' }) }); await pg.reload(); await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  assert.match(await pg.$eval('#missao', e => e.textContent), new RegExp('0/' + m.n));
  assert.equal(await pg.evaluate(() => GlubDebug.estado().missoes), 1, 'as missões cumpridas continuam contadas');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.3.0 CA-7 e CA-8: página completa dá o prêmio no fim e já veste; trancado não veste; tocar de novo tira', async () => {
  const album = {}; PAGINA1.slice(0, 6).forEach(id => { album[id] = 1; });
  const pg = await abrirCom(FONE, { album });
  await pg.click('#btAlbum');
  assert.equal(await pg.$$eval('.pagina', l => l.length), 6);
  await pg.click('[data-premio="chapeu-azul"]');
  assert.deepEqual(await pg.evaluate(() => GlubDebug.estado().roupa.juca), [0, 0], 'trancado não veste');
  assert.match(await pg.$eval('#premioDica', e => e.textContent), /6 de 7|Baiacu/);
  await pg.evaluate(() => GlubDebug.irMenu()); await pg.click('#btSozinho'); await pg.click('[data-quem="juca"]'); await jogarSozinho(pg);
  await pg.evaluate(() => { GlubDebug.lago().bonusFeito = true; GlubDebug.pescarUm('baiacu'); GlubDebug.avancar(9); });
  await acabarCom(pg, 30);
  assert.equal(await pg.isVisible('#fimPremio'), true);
  assert.match(await pg.$eval('#fimPremio', e => e.textContent), /Chapéu azul/);
  assert.deepEqual(await pg.evaluate(() => GlubDebug.estado().roupa.juca), [1, 0]);
  await pg.evaluate(() => GlubDebug.irMenu()); await pg.click('#btAlbum');
  await pg.click('[data-veste="juca"]'); await pg.click('[data-premio="chapeu-azul"]');
  assert.deepEqual(await pg.evaluate(() => GlubDebug.estado().roupa.juca), [0, 0], 'tocar de novo volta ao original');
  await pg.click('[data-veste="lili"]'); await pg.click('[data-premio="chapeu-azul"]');
  const r = await pg.evaluate(() => GlubDebug.estado().roupa); assert.deepEqual([r.juca, r.lili], [[0, 0], [1, 0]]);
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.3.0 CA-9: o prêmio só muda a palha do chapéu e a vara, nas 6 poses dos dois', async () => {
  const pg = await abrir(DEITADO);
  await pg.waitForFunction(() => GlubArte.estatisticas().imagens >= 52, null, { timeout: 10000 });
  const r = await pg.evaluate(async () => {
    const saida = [], ler = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    // retângulos (fração do desenho) de rosto, corpo e pernas, longe da palha e da vara
    const fora = { juca: [[0.40, 0.33, 0.62, 0.47], [0.36, 0.66, 0.55, 0.95]], lili: [[0.50, 0.25, 0.68, 0.40], [0.42, 0.62, 0.80, 0.95]] };
    for (const q of ['juca', 'lili']) for (const p of ['base', 'acena', 'boceja', 'coca', 'comemora', 'dorme']) {
      const im = GlubArte.pose(q, p, [0, 0]), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, a = ler(im, w, h);
      for (const roupa of [[1, 0], [0, 1], [3, 3]]) {
        await GlubArte.prontas(q, roupa);
        const b = ler(GlubArte.pose(q, p, roupa), w, h), o = { q, p, roupa: roupa.join(), rosto: 0, copa: [0, 0], vara: 0, n: 0 };
        const mudou = i => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, u = x / w, v = y / h; if (a[i + 3] < 200) continue;
          if (mudou(i)) o.n++;
          if (p === 'base' && fora[q].some(z => u > z[0] && u < z[2] && v > z[1] && v < z[3]) && mudou(i)) o.rosto++;
          if (v < 0.13) { const mx = Math.max(a[i], a[i + 1], a[i + 2]), mn = Math.min(a[i], a[i + 1], a[i + 2]), s = (mx - mn) / mx, hue = mx === a[i] ? 60 * (a[i + 1] - a[i + 2]) / (mx - mn || 1) : 99;
            if (hue > 28 && hue < 42 && s > 0.25 && s < 0.6 && a[i] > 120 && !(q === 'juca' && u > 0.8) && !(q === 'lili' && u < 0.2)) { o.copa[1]++; if (mudou(i)) o.copa[0]++; } }
        }
        saida.push(o);
      }
    }
    return saida;
  });
  for (const o of r) {
    const nome = o.q + ' ' + o.p + ' ' + o.roupa;
    assert.equal(o.rosto, 0, nome + ': mexeu no rosto ou na roupa');
    if (o.roupa[0] !== '0') { assert.ok(o.copa[1] > 300, nome + ': amostra da copa ' + o.copa[1]); assert.ok(o.copa[0] / o.copa[1] >= 0.9, nome + ': só ' + (100 * o.copa[0] / o.copa[1]).toFixed(0) + ' % da copa'); }
    else { assert.equal(o.copa[0], 0, nome + ': a vara nova mexeu no chapéu'); assert.ok(o.n > 1500, nome + ': vara com ' + o.n + ' pontos'); }
  }
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.3.0 CA-10: na sala, cada um aparece nos dois celulares com o que escolheu no seu', async () => {
  const tudo = {}; await (async () => { const R = require('../regras.js'); R.PAGINAS.forEach(p => p.ids.forEach(id => { tudo[id] = 1; })); })();
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR' }, DEITADO)), a = await ctx.newPage(), b = await ctx.newPage();
  for (const p of [a, b]) { await p.goto(base + '?teste'); await p.waitForFunction(() => window.GlubDebug && GlubDebug.pronto); }
  await a.evaluate(x => { localStorage.setItem('bolinho:glub-glub:album', JSON.stringify(x)); }, tudo);
  await a.evaluate(() => localStorage.setItem('bolinho:glub-glub:pref', JSON.stringify({ quem: 'juca', roupa: { juca: [1, 2], lili: [0, 0] } }))); await a.reload();
  await b.evaluate(() => localStorage.setItem('bolinho:glub-glub:pref', JSON.stringify({ quem: 'juca', roupa: { juca: [0, 0], lili: [2, 1] } }))); await b.reload();
  for (const p of [a, b]) await p.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  await a.click('#btOnline'); await a.click('#btJogar'); await a.click('#btCriarSala');
  const codigo = await a.$eval('#salaCodigo', e => e.textContent);
  await b.click('#btOnline'); await b.click('#btJogar'); await b.fill('#codigoSala', codigo); await b.click('#btEntrarSala');
  await a.waitForFunction(() => !document.getElementById('btComecarSala').disabled, null, { timeout: 10000 });
  await a.click('#btComecarSala');
  for (const p of [a, b]) {
    await p.waitForFunction(() => GlubDebug.estado().tela === 'jogo', null, { timeout: 10000 });
    assert.deepEqual(await p.evaluate(() => GlubDebug.lago().j.map(J => J.roupa)), [[1, 2], [2, 1]]);
  }
  await ctx.close();
});

test('0.3.0 CA-11: a missão no começo não encosta em botão nem no tocador', async () => {
  for (const [w, h] of [[360, 640], [390, 844], [667, 375], [844, 390]]) {
    const pg = await abrir({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const m = await caixa(pg, '#missao'); assert.ok(m.vis && m.x >= 0 && m.y >= 0 && m.x + m.w <= w && m.y + m.h <= h, w + '×' + h + ' ' + JSON.stringify(m));
    const outros = await pg.$$eval('#menu button, .trilha, .tela-inteira-bt, .bolinho-nav', l => l.map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, n: e.id || e.className }; }).filter(r => r.w && r.h));
    for (const o of outros) assert.ok(!cruza(m, o), w + '×' + h + ': encosta em ' + o.n);
    await pg.ctx.close();
  }
});

// ---------- 0.4.0: lago vivo (docs/specs/glub-glub-lago-vivo.md) ----------
const PEIXES = ['lambari', 'piaba', 'palhaco', 'cirurgiao', 'tilapia', 'baiacu', 'traira', 'pacu', 'bagre', 'tubarao', 'martelo', 'tubarao-baleia', 'abissal', 'lanterna', 'pirarucu', 'piranha'];
const OUTROS = ['agua-viva', 'cavalo-marinho', 'tartaruga', 'polvo', 'lagosta', 'caranguejo', 'morsa', 'orca', 'baleia', 'sereia', 'lula-gigante', 'agua-viva-gigante', 'peixe-dragao', 'gigante'];

test('0.4.0 CA-1 e CA-2: cada bicho nada do seu jeito, macio, sem cortar nada', async () => {
  const pg = await abrir(DEITADO);
  await pg.waitForFunction(() => GlubArte.estatisticas().imagens >= 52, null, { timeout: 10000 });
  const r = await pg.evaluate(ids => ids.map(id => {
    const comp = 200, t = GlubArte.tira(id, comp), x = t.cv.getContext('2d'), fr = [];
    for (let q = 0; q < t.n; q++) {   // para cada quadro: até onde o desenho vai, em 12 fatias deitadas (esquerda e direita) e 12 em pé (cima e baixo)
      const d = x.getImageData(t.w * q, 0, t.w, t.h).data, L = 200, esq = Array(12).fill(null), dir = Array(12).fill(null), cima = Array(12).fill(null), baixo = Array(12).fill(null); let borda = 0;
      for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) { if (d[(j * t.w + i) * 4 + 3] < L) continue;
        if (!i || !j || i === t.w - 1 || j === t.h - 1) borda++;
        const f = Math.floor(j * 12 / t.h), g = Math.floor(i * 12 / t.w);
        if (esq[f] === null || i < esq[f]) esq[f] = i; if (dir[f] === null || i > dir[f]) dir[f] = i; if (cima[g] === null || j < cima[g]) cima[g] = j; if (baixo[g] === null || j > baixo[g]) baixo[g] = j; }
      const mn = l => Math.min(...l.filter(v => v !== null)), mm = l => Math.max(...l.filter(v => v !== null));
      fr.push({ borda, rabo: mn(esq), boca: mm(dir), topo: mn(cima), pe: mm(baixo) });
    }
    const serie = k => { const v = fr.map(o => o[k]), total = Math.max(...v) - Math.min(...v); let passo = 0; v.forEach((a, i) => { passo = Math.max(passo, Math.abs(a - v[(i + 1) % v.length])); }); return { total: 100 * total / comp, px: total, passo }; };
    return { id, n: t.n, borda: fr.reduce((s, o) => s + o.borda, 0), rabo: serie('rabo'), boca: serie('boca'), topo: serie('topo'), pe: serie('pe') };
  }), PEIXES.concat(OUTROS));
  for (const o of r) {
    const tx = o.id + ' ' + JSON.stringify(o);
    assert.equal(o.n, 24, tx); assert.equal(o.borda, 0, 'cortado: ' + tx);
    if (PEIXES.includes(o.id)) { assert.ok(o.rabo.total >= 5, 'rabo parado: ' + tx); assert.ok(o.boca.total <= 2.5, 'cabeça mexe demais: ' + tx); }
    assert.ok(Math.max(o.rabo.total, o.boca.total, o.topo.total, o.pe.total) >= 2.5, 'parado: ' + tx);
    for (const k of ['rabo', 'boca', 'topo', 'pe']) assert.ok(o[k].passo <= o[k].px * 0.2 + 1.01, 'pulo em ' + k + ': ' + tx);
  }
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

const MARCAR = id => { const E = GlubDebug.lago(); E.bichos = []; E.fila = []; E.repor = false; E.proxPiranha = E.proxRaro = E.proxBolha = Infinity; const o = GlubRegras.colocar(E, id, E.W * 0.5, 600, { vel: 0.02 }); window.MEU = o; return o.dir; };
test('0.4.0 CA-3: o bicho vira aos poucos', async () => {
  const pg = await abrirCom(FONE, { album: { lambari: 1 } });
  await jogarSozinho(pg); await pg.evaluate(MARCAR, 'pacu'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { MEU.dir = -MEU.dir; });
  const r = await aCadaQuadro(pg, () => GlubArte.virada(MEU), 700), meio = r.filter(o => Math.abs(o.v) < 0.97);
  assert.ok(Math.abs(r[0].v) > 0.5 || meio.length, 'começa de lado');
  assert.ok(new Set(meio.map(o => o.v.toFixed(2))).size >= 4, 'posições no meio: ' + meio.length);
  assert.ok(Math.abs(r[r.length - 1].v) === 1 && Math.sign(r[r.length - 1].v) === await pg.evaluate(() => MEU.dir), 'terminou virado');
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.4.0 CA-6: o anzol entrando faz onda, o bicho pesado saindo faz uma maior, e ela some', async () => {
  const pg = await abrirCom(FONE, { album: { lambari: 1 } });
  await jogarSozinho(pg);
  const onda = async (id, espera) => {
    await pg.evaluate(MARCAR, id);
    await pg.waitForFunction(() => GlubDebug.estado().fases[0] === 'balanca' && !GlubArte.estatisticas().ondas, null, { timeout: 8000 });
    await pg.evaluate(() => { const E = GlubDebug.lago(), p = GlubRegras.ponta(E, 0), a = E.j[0].anzol; MEU.y = 600; a.tb = 0; GlubDebug.pescar(0); const f = (600 - p.y) / Math.cos(a.dirAng); MEU.x = p.x + Math.sin(a.dirAng) * f; MEU.v = 0; window.AUGE = { entra: 0, sai: 0 }; });
    await pg.evaluate(() => new Promise(ok => { const t0 = performance.now(); (function f() { const E = GlubDebug.lago(), a = E.j[0].anzol, p = GlubRegras.ponta(E, 0); let m = 0; for (let x = p.x - 200; x < p.x + 200; x += 8) m = Math.max(m, Math.abs(GlubArte.superficie(x)));
      if (a.fase === 'desce') AUGE.entra = Math.max(AUGE.entra, m); else if (a.fase === 'balanca') { AUGE.sai = Math.max(AUGE.sai, m); AUGE.fim = AUGE.fim || performance.now(); }
      if ((AUGE.fim && performance.now() - AUGE.fim > 2000) || performance.now() - t0 > 12000) { AUGE.resto = GlubArte.estatisticas().ondas; ok(); } else requestAnimationFrame(f); })(); }));
    return pg.evaluate(() => AUGE);
  };
  const leve = await onda('lambari'), pesado = await onda('baleia');
  assert.ok(leve.entra > 1.5, JSON.stringify(leve)); assert.ok(leve.sai > 1.5, JSON.stringify(leve));
  assert.ok(pesado.sai > leve.sai * 1.4, JSON.stringify([leve, pesado]));
  assert.equal(leve.resto, 0, 'a onda sumiu'); assert.equal(pesado.resto, 0);
  assert.deepEqual(pg.erros, []);
  await pg.ctx.close();
});

test('0.4.0 CA-7: com "reduzir movimento", sem onda e virada direta', async () => {
  const pg = await abrir(Object.assign({ reducedMotion: 'reduce' }, FONE)); await guardar(pg, { album: { lambari: 1 } }); await pg.reload(); await pg.waitForFunction(() => window.GlubDebug && GlubDebug.pronto);
  await jogarSozinho(pg); await pg.evaluate(MARCAR, 'pacu'); await pg.waitForTimeout(200);
  await pg.evaluate(() => { MEU.dir = -MEU.dir; GlubDebug.pescar(0); });
  const r = await aCadaQuadro(pg, () => ({ v: GlubArte.virada(MEU), o: GlubArte.estatisticas().ondas }), 900);
  assert.ok(r.slice(1).every(q => Math.abs(q.v.v) === 1)); assert.ok(r.every(q => q.v.o === 0));
  await pg.ctx.close();
});

test('0.4.1 CA-10: o aviso da sequência aparece inteiro na água, sem passar atrás do botão de música nem em cima de ninguém', async () => {
  for (const tela of [FONE, DEITADO]) for (const quem of ['juca', 'lili']) {
    const pg = await abrirCom(tela, { album: { lambari: 1 }, pref: { modo: 'sozinho', quem } });
    await jogarSozinho(pg);
    const r = await pg.evaluate(j => {
      const E = GlubDebug.lago(); E.j[j].seq = 6; E.fila = []; E.repor = false; E.proxPiranha = E.proxRaro = E.proxBolha = Infinity;
      GlubDebug.pescarUm('lambari');
      for (let k = 0; k < 80 && !GlubDebug.efeitos().some(e => (e.texto || '').length > 4); k++) GlubDebug.avancar(0.1);
      const e = GlubDebug.efeitos().find(e => (e.texto || '').length > 4), b = document.querySelector('.trilha').getBoundingClientRect(), s = innerHeight / 1000;
      return { e, sup: E.sup, W: E.W, botao: { esq: b.left / s, dir: b.right / s, cima: b.top / s, baixo: b.bottom / s } };
    }, quem === 'juca' ? 0 : 1);
    const tx = tela.width + ' ' + quem + ' ' + JSON.stringify(r);
    assert.ok(r.e, 'sem aviso: ' + tx);
    assert.ok(r.e.x - r.e.larg / 2 >= 0 && r.e.x + r.e.larg / 2 <= r.W, 'cortado do lado: ' + tx);
    assert.ok(r.e.y - r.e.sobe - r.e.alt >= r.sup - 5, 'fora da água: ' + tx);
    assert.ok(r.e.y - r.e.sobe - r.e.alt >= r.botao.baixo || r.e.x + r.e.larg / 2 < r.botao.esq || r.e.x - r.e.larg / 2 > r.botao.dir, 'atrás do botão: ' + tx);
    assert.deepEqual(pg.erros, []);
    await pg.ctx.close();
  }
});
