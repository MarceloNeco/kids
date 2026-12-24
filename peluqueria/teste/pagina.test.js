// Teste da página inteira no Chromium (Playwright): node peluqueria/teste/pagina.test.js (da raiz do repositório kids)
// Com ?teste o relógio é do teste (PeluqueriaDebug.passo(ms)) e a semente é fixa.
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');
const raiz = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  // interruptor "ingles" do RootifyONE ligado (../idioma.js): o teste troca o idioma, como antes
  if (p === '/solverone-dados/recursos/kids.json') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"recursos":{"ingles":{"ligado":true}}}'); return; }
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
let falhas = 0;
function PeluqueriaSomOk(p) { return p && typeof p.faixa === 'number' && p.arquivo !== 'raving-energy-faster.mp3'; }
function falhou(msg) { console.error('✗ ' + msg); falhas++; process.exitCode = 1; }
function ok(msg) { console.log('✓ ' + msg); }
function confere(cond, msg, extra) { if (cond) ok(msg); else falhou(msg + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
const IGNORAR = /favicon|solverone-dados|ERR_NAME_NOT_RESOLVED|ERR_INTERNET|net::ERR/i;

async function abrir(browser, url, opcoes = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', hasTouch: false }, opcoes.ctx || {}));
  const pg = await ctx.newPage(); const erros = [];
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  if (opcoes.antes) await pg.addInitScript(opcoes.antes);
  if (opcoes.preparar) await opcoes.preparar(pg);   // e.g. network routes that must exist before the page opens
  if (opcoes.rotas) for (const [padrao, corpo] of opcoes.rotas) await pg.route(padrao, r => r.fulfill({ status: 200, contentType: 'application/json', body: corpo }));
  pg.on('console', m => { if (m.type() === 'error') erros.push(m.text() + ' @' + (m.location() && m.location().url)); });
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  await pg.goto(url);
  if (opcoes.semDebug) await pg.waitForFunction(() => !document.getElementById('btJogar').disabled, null, { timeout: 15000 });
  else await pg.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto, null, { timeout: 15000 });
  await pg.waitForFunction(() => !document.documentElement.classList.contains('bc-carregando'), null, { timeout: 15000 });   // a tela "Carregando…" (../carregando.js) saiu
  if (!opcoes.semEntrar && await pg.isVisible('#btEntrar')) await pg.click('#btEntrar');   // tela de entrada (toque para começar)
  pg.erros = () => erros.filter(e => !IGNORAR.test(e));
  return pg;
}
const D = (pg, f, a) => pg.evaluate(f, a);
const est = pg => D(pg, () => { const e = PeluqueriaDebug.estado(); return { i: e.i, fase: e.fase, pontos: e.pontos, res: e.resultados.map(r => r.categoria), pausado: PeluqueriaDebug.pausado }; });
const passo = (pg, ms) => D(pg, m => PeluqueriaDebug.passo(m), ms);
const ateAlvo = pg => D(pg, () => PeluqueriaDebug.passo(PeluqueriaDebug.tempoAteAlvo()));
const tocar = (pg) => pg.mouse.click(195, 600);
async function comecar(pg, nivel) {
  await pg.click('#bt' + nivel);
  await pg.click('#btJogar');
  await passo(pg, 2200);   // contagem 3-2-1
}

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port + '/peluqueria/';
  const browser = await chromium.launch();

  /* ---------- página normal ---------- */
  const pg = await abrir(browser, base + '?teste');
  ok('abriu e carregou os catálogos');
  await pg.screenshot({ path: '/tmp/peluqueria-inicio.png' });
  await comecar(pg, 'Normal');
  let e = await est(pg);
  confere(e.fase === 'caindo' && await pg.isVisible('#rodada'), 'Normal → Jogar → contagem → caindo', e);
  await passo(pg, 600); await pg.screenshot({ path: '/tmp/peluqueria-queda.png' });
  await tocar(pg);
  e = await est(pg);
  confere(e.res.length === 1, 'toque para o item na Normal', e);
  await passo(pg, 2100);

  // nova rodada na Criança para os acertos exatos
  await D(pg, () => PeluqueriaDebug.novaRodada('crianca'));
  await ateAlvo(pg); await tocar(pg);
  e = await est(pg);
  const aviso = await pg.textContent('#aviso');
  confere(e.res[0] === 'PERFEITO' && /PERFEITO/.test(aviso), 'Criança na hora certa → PERFEITO', { e, aviso });
  await passo(pg, 300); await pg.screenshot({ path: '/tmp/peluqueria-perfeito.png' });
  confere(+(await pg.textContent('#pontos')) === 100, 'placar mostra 100');

  // toque duplo não pula queda
  const i0 = (await est(pg)).i;
  await tocar(pg); await pg.waitForTimeout(100); await tocar(pg);
  confere((await est(pg)).i === i0, 'toque duplo não pula queda');
  await passo(pg, 2100);
  confere((await est(pg)).i === i0 + 1, 'segue sozinho depois de 2 s');

  // Espaço para, Enter segue
  await passo(pg, 300);
  await pg.keyboard.press('Space');
  e = await est(pg);
  confere(e.fase === 'parado' && e.res.length === 2, 'Espaço para o item', e);
  await passo(pg, 500); await pg.keyboard.press('Enter');
  confere((await est(pg)).i === i0 + 2, 'Enter segue');

  // pausa
  await pg.click('#btPausa');
  confere(await pg.isVisible('#btSeguir') && (await est(pg)).pausado, '⏸ pausa e mostra ▶');
  await tocar(pg);
  confere((await est(pg)).fase === 'caindo', 'toque com o jogo pausado não para o item');
  await pg.click('#btSeguir');
  confere(!(await est(pg)).pausado && !(await pg.isVisible('#btSeguir')), '▶ continua');

  // visibilidade escondida pausa
  await D(pg, () => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await passo(pg, 60000);
  e = await est(pg);
  confere(e.pausado && e.fase === 'caindo' && e.i === i0 + 2, 'app escondido pausa e não conta LONGE', e);
  await D(pg, () => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); });
  await pg.click('#btSeguir');

  // girar o celular no meio da queda
  await ateAlvo(pg);
  await pg.setViewportSize({ width: 844, height: 390 }); await pg.waitForTimeout(100);
  await pg.mouse.click(420, 300);
  e = await est(pg);
  confere(e.res[e.res.length - 1] === 'PERFEITO', 'girou no meio da queda e ainda deu PERFEITO', e);
  await passo(pg, 300); await pg.screenshot({ path: '/tmp/peluqueria-deitado.png' });
  await pg.setViewportSize({ width: 390, height: 844 });
  await passo(pg, 2100);

  // termina a rodada
  for (let k = 0; k < 12 && (await est(pg)).fase !== 'fim'; k++) { await ateAlvo(pg); await tocar(pg); await passo(pg, 2100); }
  confere(await pg.isVisible('#fim') && /★/.test(await pg.textContent('#estrelas')) && await pg.isVisible('#btDeNovo'), 'fim com estrelas e Jogar de novo');
  confere(await pg.isVisible('#novoRecorde'), 'primeira rodada é recorde');
  await pg.screenshot({ path: '/tmp/peluqueria-fim.png' });
  await pg.click('#btInicio');

  // idioma: só o escolhido na estante (../idioma.js), sem botão próprio; troca na hora quando a estante muda
  confere(await D(pg, () => !document.getElementById('btLingua')), 'sem botão de idioma próprio');
  confere((await pg.textContent('#btJogar')) === 'Jogar', 'abre em português');
  await D(pg, () => BolinhoIdioma.escolher('en'));
  confere((await pg.textContent('#btJogar')) === 'Play' && (await D(pg, () => document.documentElement.lang)).indexOf('en') === 0, 'estante em EN troca os textos');
  await D(pg, () => BolinhoIdioma.escolher('pt'));
  for (const [cod, jogar, som, fala, lang] of [['en', 'Play', 'Sound', 'Three, two, one, go!', 'en'], ['es', 'Jugar', 'Sonido', '¡Tres, dos, uno, ya!', 'es']]) {
    const pi = await abrir(browser, base + '?teste', { ctx: { locale: 'pt-BR' }, antes: 'localStorage.setItem("bolinho:idioma", "' + cod + '")' });
    const r = await D(pi, () => ({ jogar: document.getElementById('btJogar').textContent, som: document.getElementById('btSom').getAttribute('aria-label'), lang: document.documentElement.lang,
      pref: localStorage.getItem('peluqueria-pref') || '' }));
    await D(pi, () => PeluqueriaDebug.novaRodada('crianca'));
    const voz = await D(pi, () => PeluqueriaVoz.ultimo);
    confere(r.jogar === jogar && r.som === som && r.lang.indexOf(lang) === 0 && !/lingua/.test(r.pref) && voz === fala, 'estante em ' + cod.toUpperCase() + ': textos, rótulos e voz no idioma', [r, voz]);
    await pi.context().close();
  }

  confere(pg.erros().length === 0, 'sem erros no console', pg.erros());
  confere((await D(pg, () => window.__csp)).length === 0, 'sem violação de CSP', await D(pg, () => window.__csp));

  /* ---------- som e voz ---------- */
  const ps = await abrir(browser, base + '?teste');
  await D(ps, () => PeluqueriaDebug.novaRodada('crianca'));
  await ateAlvo(ps); await tocar(ps);
  const reg = await D(ps, () => window.PeluqueriaSom && PeluqueriaSom.registro);
  confere(Array.isArray(reg) && reg.includes('PERFEITO') && reg.includes('conta'), 'som registra contagem e PERFEITO', reg);
  confere(reg.includes('uhul') && await D(ps, () => PeluqueriaVoz.ultimo !== 'UHUL!'), 'PERFEITO toca a torcida "u-huuu!" (e não a voz robótica)', reg);
  const gritos = await ps.waitForFunction(() => PeluqueriaSom._gritos() === 2, null, { timeout: 10000 }).then(() => true, () => false);
  confere(gritos, 'o "u-huuu!" gravado (2 arquivos) carrega e decodifica', await D(ps, () => PeluqueriaSom._gritos()));
  await ps.click('#btPausa'); await ps.click('#btSeguir');
  confere(ps.erros().length === 0, 'som: sem erros', ps.erros());

  /* botão de pausa desenhado (Amazon Fire não tem o símbolo ⏸): sem emoji, com as duas barras visíveis */
  const pb = await D(ps, () => { const b = document.querySelector('#btPausa .barras'), r = b && b.getBoundingClientRect(), c = b && getComputedStyle(b); return { txt: document.getElementById('btPausa').textContent.trim(), w: r && r.width, h: r && r.height, cor: c && c.borderLeftColor, lb: c && c.borderLeftWidth }; });
  confere(pb.txt === '' && pb.w >= 14 && pb.h >= 14 && pb.lb === '6px' && pb.cor === 'rgb(255, 255, 255)', 'botão ⏸ desenhado no CSS, sem depender do símbolo', pb);

  /* iPad/iPhone antigo (iOS < 13): sem pointer events, só toque. Tocar na tela tem de parar o item. */
  const ipad = await abrir(browser, base + '?teste', { ctx: { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }, antes: () => {
    const orig = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (tipo, fn, op) { if (/^pointer/.test(tipo)) return; return orig.call(this, tipo, fn, op); };
    delete window.PointerEvent; window.PointerEvent = undefined;
  } });
  await D(ipad, () => PeluqueriaDebug.novaRodada('crianca'));
  await ateAlvo(ipad); await ipad.touchscreen.tap(410, 700);
  const ip = await est(ipad);
  confere(ip.fase === 'parado' && ip.res.length === 1, 'iPad antigo (sem pointer events): tocar na tela para o item', ip);
  // ⏸ pausa sem parar o item; tocar em cima do placar (fora do enfeite) também para o item
  await D(ipad, () => PeluqueriaDebug.novaRodada('crianca'));
  await ateAlvo(ipad);
  const bp = await ipad.locator('#btPausa').boundingBox(); await ipad.touchscreen.tap(bp.x + bp.width / 2, bp.y + bp.height / 2);
  const ip2 = await est(ipad);
  confere(ip2.pausado && ip2.fase === 'caindo', 'tocar no ⏸ pausa e não conta como parar', ip2);
  const bs = await ipad.locator('#btSeguir').boundingBox(); await ipad.touchscreen.tap(bs.x + bs.width / 2, bs.y + bs.height / 2);
  const pl = await ipad.locator('.placar').boundingBox(); await ipad.touchscreen.tap(pl.x + 20, pl.y + pl.height / 2);   // o placar fica ao lado do 🏠 e da 🚪 (canto de cima)
  const ip3 = await est(ipad);
  confere(!ip3.pausado && ip3.fase === 'parado', 'tocar em qualquer lugar (até em cima do placar) para o item', ip3);
  confere(ipad.erros().length === 0, 'iPad antigo: sem erros', ipad.erros());

  const mudo = await abrir(browser, base + '?teste', { antes: () => { delete window.speechSynthesis; delete window.AudioContext; delete window.webkitAudioContext; window.speechSynthesis = undefined; window.AudioContext = undefined; window.webkitAudioContext = undefined; } });
  await D(mudo, () => PeluqueriaDebug.novaRodada('crianca'));
  await ateAlvo(mudo); await tocar(mudo); await passo(mudo, 2100);
  await ateAlvo(mudo); await tocar(mudo);
  confere(/PERFEITO/.test(await mudo.textContent('#aviso')) && mudo.erros().length === 0, 'sem voz e sem WebAudio: joga com legenda e sem erro', mudo.erros());

  /* ---------- marcar.html ---------- */
  {
    const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
    const pmk = await ctxM.newPage(); const errosM = [];
    await pmk.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective)); });
    pmk.on('console', m => { if (m.type() === 'error') errosM.push(m.text()); }); pmk.on('pageerror', e => errosM.push(e.message));
    await pmk.goto(base + 'marcar.html');
    const png = Buffer.from(await pmk.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 600; const g = c.getContext('2d'); g.fillStyle = '#c6ff3d'; g.fillRect(0, 0, 800, 600); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
    await pmk.setInputFiles('#foto', { name: 'Minha Foto Ção.png', mimeType: 'image/png', buffer: png });
    await pmk.waitForFunction(() => document.getElementById('imagem').naturalWidth === 800);
    await pmk.click('[data-lugar="olhos"]');
    const bx = await pmk.locator('#imagem').boundingBox();
    await pmk.mouse.move(bx.x + bx.width * 0.3, bx.y + bx.height * 0.3); await pmk.mouse.down();
    await pmk.mouse.move(bx.x + bx.width * 0.5, bx.y + bx.height * 0.4, { steps: 4 });
    await pmk.mouse.move(bx.x + bx.width * 0.7, bx.y + bx.height * 0.5, { steps: 4 }); await pmk.mouse.up();
    const linha = JSON.parse(await pmk.textContent('#linha'));
    const L = linha.lugares && linha.lugares.olhos;
    confere(linha.largura === 800 && linha.altura === 600 && L && Math.abs(L.x - 0.5) < 0.02 && Math.abs(L.y - 0.4) < 0.02 && Math.abs(L.tam - 0.4) < 0.02, 'marcar: quadrado vira o lugar dos olhos', linha);
    confere(linha.id === 'minha-foto-cao' && linha.arquivo === 'minha-foto-cao.png', 'marcar: nome do arquivo vira id e arquivo simples', [linha.id, linha.arquivo]);
    confere(await pmk.evaluate(l => !!Peluqueria.validarCenario(l), linha), 'marcar: linha passa na validação do jogo', linha);
    await pmk.click('#modoItem');
    const bx2 = await pmk.locator('#imagem').boundingBox();   // o controle de giro some e a foto sobe
    await pmk.mouse.click(bx2.x + bx2.width * 0.25, bx2.y + bx2.height * 0.75);
    const item = JSON.parse(await pmk.textContent('#linha'));
    confere(Math.abs(item.encaixe.x - 0.25) < 0.02 && Math.abs(item.encaixe.y - 0.75) < 0.02 && await pmk.evaluate(l => !!Peluqueria.validarItem(l), item), 'marcar: modo item marca o encaixe', item);
    confere(errosM.length === 0 && (await pmk.evaluate(() => window.__csp)).length === 0, 'marcar: sem erros nem CSP', errosM);
    await pmk.screenshot({ path: '/tmp/peluqueria-marcar.png' });
  }

  /* ---------- TV (0.4.0): código, celular como controle, corpo, dois jogadores ---------- */
  {
    const ctxTV = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'pt-BR' });
    const tv = await ctxTV.newPage(); const errosTV = [];
    tv.on('console', m => { const t = m.text() + ' @' + (m.location() && m.location().url); if (m.type() === 'error' && !IGNORAR.test(t)) errosTV.push(t); }); tv.on('pageerror', e => errosTV.push(e.message));
    await tv.goto(base + '?tv=auto&teste'); await tv.waitForFunction(() => window.PeluqueriaTVDebug && PeluqueriaTVDebug.pronto);
    const codigo = (await tv.textContent('#codigo')).trim();
    confere(/^[A-HJ-NP-Z]{6}$/.test(codigo) && await tv.isVisible('#tvLobby') && await D(tv, () => document.documentElement.classList.contains('tv')), 'TV mostra o código de 6 letras', codigo);
    // TV sozinha com o controle remoto: OK começa e OK para
    await tv.keyboard.press('Enter'); await D(tv, () => PeluqueriaTVDebug.passo(2200));
    confere(await tv.isVisible('#tvJogo') && await D(tv, () => PeluqueriaTVDebug.jogadores()) === 1, 'TV sem celular: OK começa a rodada de 1 jogador');
    await D(tv, () => PeluqueriaTVDebug.passo(PeluqueriaTVDebug.tempoAteAlvo(0))); await tv.keyboard.press('Enter');
    confere(await D(tv, () => PeluqueriaTVDebug.ultimo(0)) === 'PERFEITO', 'TV: OK do controle para o item na hora certa');
    confere(await D(tv, () => PeluqueriaTVDebug.leve === true), 'TV: modo leve ligado');
    await D(tv, () => PeluqueriaTVDebug.passo(2100)); await D(tv, () => PeluqueriaTVDebug.passo(PeluqueriaTVDebug.tempoAteAlvo(0)));
    await tv.mouse.click(300, 300);
    confere(await D(tv, () => PeluqueriaTVDebug.resultados(0)) === 2, 'TV: tocar/clicar na tela (TV de toque, ponteiro do controle) também para o item');
    await tv.keyboard.press('Escape');
    confere(await tv.isVisible('#tvLobby'), 'TV: Voltar/Esc leva ao lobby');

    // celular entra com o código
    const cel = await ctxTV.newPage(); const errosCel = [];
    cel.on('console', m => { const t = m.text() + ' @' + (m.location() && m.location().url); if (m.type() === 'error' && !IGNORAR.test(t)) errosCel.push(t); }); cel.on('pageerror', e => errosCel.push(e.message));
    await cel.setViewportSize({ width: 390, height: 844 });
    await cel.goto(base + '?teste'); await cel.waitForFunction(() => window.PeluqueriaDebug && PeluqueriaDebug.pronto); await cel.click('#btEntrar');
    await cel.click('#btControle');
    await cel.fill('#ctCodigo', codigo.toLowerCase()); await cel.fill('#ctNome', 'Ana'); await cel.click('#ctEntrar');
    await tv.waitForFunction(() => /Ana/.test(document.getElementById('tvJogadores').textContent), null, { timeout: 5000 });
    ok('celular entrou e a TV mostra o nome');
    await cel.waitForFunction(() => document.getElementById('ctPainel') && !document.getElementById('ctPainel').hidden, null, { timeout: 5000 });
    await cel.screenshot({ path: '/tmp/peluqueria-controle.png' });
    await cel.click('#ctCrianca'); await cel.waitForTimeout(150);
    confere(await D(tv, () => PeluqueriaTVDebug.nivel()) === 'crianca', 'celular escolhe o nível na TV');
    await cel.click('#ctComecar'); await tv.waitForTimeout(150); await D(tv, () => PeluqueriaTVDebug.passo(2200));
    confere(await tv.isVisible('#tvJogo'), 'celular começa a rodada');
    await D(tv, () => PeluqueriaTVDebug.passo(PeluqueriaTVDebug.tempoAteAlvo(0)));
    await cel.click('#controle h2'); await tv.waitForTimeout(250);
    confere(await D(tv, () => PeluqueriaTVDebug.ultimo(0)) === 'PERFEITO', 'tocar em qualquer lugar da tela do celular-controle para o item na TV');
    await D(tv, () => PeluqueriaTVDebug.passo(2100));
    // corpo: gesto brusco simulado (esqueleto falso) para o item
    await D(tv, () => PeluqueriaTVDebug.passo(500));
    await D(cel, () => PeluqueriaControleDebug.tremer(1500));
    await tv.waitForTimeout(200);
    confere(await D(tv, () => PeluqueriaTVDebug.resultados(0)) === 1, 'tremidinha no celular não para o item');
    // o relógio do jogo no teste fica parado: o gesto vem logo depois de chegar na hora certa
    await D(tv, () => PeluqueriaTVDebug.passo(PeluqueriaTVDebug.tempoAteAlvo(0)));
    await D(cel, () => PeluqueriaControleDebug.levantarBraco());
    await tv.waitForTimeout(250);
    confere(await D(tv, () => PeluqueriaTVDebug.resultados(0)) === 2 && await D(tv, () => PeluqueriaTVDebug.ultimo(0)) === 'PERFEITO', 'levantar o braço de repente para o item', await D(tv, () => [PeluqueriaTVDebug.resultados(0), PeluqueriaTVDebug.ultimo(0), PeluqueriaTVDebug.atraso()]));
    // mensagem estranha no canal é ignorada
    await D(tv, (c) => new BroadcastChannel('peluqueria-' + c).postMessage({ t: 'cmd', acao: 'apagar', id: 'x' }), codigo);
    // segundo celular durante a rodada não entra; no lobby entra e a tela divide
    const cel2 = await ctxTV.newPage(); await cel2.setViewportSize({ width: 390, height: 844 });
    await cel2.goto(base + '?teste'); await cel2.waitForFunction(() => window.PeluqueriaDebug && PeluqueriaDebug.pronto); await cel2.click('#btEntrar');
    await cel2.click('#btControle'); await cel2.fill('#ctCodigo', codigo); await cel2.fill('#ctNome', 'Bia'); await cel2.click('#ctEntrar');
    await tv.waitForTimeout(400);
    confere(!/Bia/.test(await tv.textContent('#tvJogadores')), 'durante a rodada ninguém novo entra');
    await tv.keyboard.press('Escape'); await tv.waitForTimeout(100);
    await D(cel2, () => PeluqueriaControleDebug.reentrar());
    await tv.waitForFunction(() => /Bia/.test(document.getElementById('tvJogadores').textContent), null, { timeout: 5000 });
    ok('no lobby, o segundo celular entra');
    await cel.click('#ctComecar'); await tv.waitForTimeout(150); await D(tv, () => PeluqueriaTVDebug.passo(2200));
    confere(await D(tv, () => PeluqueriaTVDebug.jogadores()) === 2 && await tv.isVisible('#tvPalco1'), 'dois jogadores: tela dividida');
    await D(tv, () => PeluqueriaTVDebug.passo(PeluqueriaTVDebug.tempoAteAlvo(0)));
    await cel.click('#ctParar'); await tv.waitForTimeout(200);
    await D(tv, () => PeluqueriaTVDebug.passo(400));
    await cel2.click('#ctParar'); await tv.waitForTimeout(200);
    confere(await D(tv, () => [PeluqueriaTVDebug.ultimo(0), PeluqueriaTVDebug.resultados(1)]).then(r => r[0] === 'PERFEITO' && r[1] === 1), 'cada celular para o seu item');
    await D(tv, () => PeluqueriaTVDebug.passo(300)); await tv.screenshot({ path: '/tmp/peluqueria-tv-dois.png' });
    await D(tv, () => { for (let k = 0; k < 12 && PeluqueriaTVDebug.fase() !== 'fim'; k++) PeluqueriaTVDebug.passo(9000); });
    confere(await tv.isVisible('#tvFim') && /Ana/.test(await tv.textContent('#tvPodio')), 'fim com pódio');
    await tv.screenshot({ path: '/tmp/peluqueria-tv-fim.png' });
    await cel.waitForTimeout(300);
    confere(/Ana|venceu|empate/i.test(await cel.textContent('#ctStatus')), 'celular mostra o resultado', await cel.textContent('#ctStatus'));
    // revisão 0.4.0: senha do celular, vaga fantasma, TV cheia, TV sumiu, sair da TV
    await cel.click('#ctComecar'); await tv.waitForTimeout(150); await D(tv, () => PeluqueriaTVDebug.passo(2200));
    const idAna = await D(cel, () => sessionStorage.getItem('peluqueria-id'));
    const r0 = await D(tv, () => PeluqueriaTVDebug.resultados(0));
    await D(tv, ([c, id]) => new BroadcastChannel('peluqueria-' + c).postMessage({ t: 'cmd', id, k: 'senhaerrada1234', acao: 'parar' }), [codigo, idAna]);
    await tv.waitForTimeout(200);
    confere(await D(tv, () => PeluqueriaTVDebug.resultados(0)) === r0 && await tv.isVisible('#tvJogo'), 'sem a senha do celular, ninguém se passa pelo jogador');
    await tv.keyboard.press('Escape'); await tv.waitForTimeout(100);
    const cel3 = await ctxTV.newPage(); await cel3.setViewportSize({ width: 390, height: 844 });
    await cel3.goto(base + '?teste'); await cel3.waitForFunction(() => window.PeluqueriaDebug && PeluqueriaDebug.pronto); await cel3.click('#btEntrar');
    await cel3.click('#btControle'); await cel3.fill('#ctCodigo', codigo); await cel3.fill('#ctNome', 'Caio'); await cel3.click('#ctEntrar');
    await cel3.waitForTimeout(3500);
    confere(/2 jogadores/.test(await cel3.textContent('#ctStatus')), 'terceiro celular vê "TV com 2 jogadores" (não "Conectado")', await cel3.textContent('#ctStatus'));
    await cel2.close();   // Bia fechou a aba: o aviso de saída (ou, se ele se perder, a falta de sinal) libera a vaga, e o Caio, que esperava, entra
    await tv.waitForFunction(() => !/Bia/.test(document.getElementById('tvJogadores').textContent) && /Caio/.test(document.getElementById('tvJogadores').textContent), null, { timeout: 8000 }).catch(() => {});
    confere(!/Bia/.test(await tv.textContent('#tvJogadores')), 'quem fecha a aba libera a vaga');
    confere(/Caio/.test(await tv.textContent('#tvJogadores')), 'o celular que esperava entra na vaga livre');
    await cel3.close(); await tv.waitForFunction(() => !/Caio/.test(document.getElementById('tvJogadores').textContent), null, { timeout: 5000 });   // espera a TV liberar a vaga
    await D(tv, (c) => new BroadcastChannel('peluqueria-' + c).postMessage({ t: 'join', id: 'fantasma1', k: 'fantasmasenha12', nome: 'Fantasma' }), codigo);
    await tv.waitForTimeout(300);
    confere(/Fantasma/.test(await tv.textContent('#tvJogadores')), 'celular novo entra');
    await tv.waitForFunction(() => !/Fantasma/.test(document.getElementById('tvJogadores').textContent), null, { timeout: 6000 }).catch(() => {});
    confere(!/Fantasma/.test(await tv.textContent('#tvJogadores')), 'celular que some (sem sinal) sai do lobby');
    confere(/Ana/.test(await tv.textContent('#tvJogadores')), 'quem está ativo (mandando sinal) fica');
    await tv.click('.bolinho-nav .bn-casa');
    confere(await tv.isVisible('#inicio'), '🏠 no lobby da TV volta ao início');
    await tv.close();
    await cel.waitForFunction(() => /não encontrada|not found/i.test(document.getElementById('ctStatus').textContent), null, { timeout: 6000 }).catch(() => {});
    confere(/não encontrada|not found/i.test(await cel.textContent('#ctStatus')), 'celular percebe quando a TV some', await cel.textContent('#ctStatus'));
    confere(errosTV.length === 0 && errosCel.length === 0, 'TV e celular sem erros', errosTV.concat(errosCel));
    await ctxTV.close();
  }

  const pdb = await abrir(browser, base + '?debug&teste');
  await passo(pdb, 500);
  confere(new RegExp('v' + require('fs').readFileSync(require('path').join(__dirname, '..', 'app.js'), 'utf8').match(/APP_VERSION = '([\d.]+)'/)[1].replace(/\./g, '\\.')).test(await pdb.textContent('#debug')) && await pdb.isVisible('#debug'), '?debug mostra a versão');
  confere(await D(pdb, () => PeluqueriaDebug.leve === false), 'celular: modo leve desligado');

  /* ---------- revisão final ---------- */
  // 1) segurar Enter/OK: as repetições do teclado não seguem nem param a próxima queda
  {
    const pr = await abrir(browser, base + '?teste');
    await D(pr, () => PeluqueriaDebug.novaRodada('crianca'));
    await ateAlvo(pr); await pr.keyboard.press('Enter'); await passo(pr, 500);
    await D(pr, () => { for (let k = 0; k < 3; k++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true })); });
    const er = await est(pr);
    confere(er.res.length === 1 && er.res[0] === 'PERFEITO' && er.i === 0, 'segurar OK não vira LONGE na próxima queda', er);
  }
  // 2) um erro no desenho não congela o laço de verdade (sem ?teste)
  {
    const pq = await abrir(browser, base, { antes: () => {
      let real;
      Object.defineProperty(window, 'PeluqueriaDesenho', { configurable: true, get: () => real, set: v => {
        real = { criar: (c, o) => { const d = v.criar(c, o), p = d.pintar; let vez = 0; d.pintar = function () { if (++vez === 3) throw new Error('erro de teste'); return p.apply(this, arguments); }; return d; } };
      } });
    }, semDebug: true });
    await pq.click('#btJogar');
    await pq.waitForTimeout(3500);
    const t = await D(pq, () => PeluqueriaApp.estado() && PeluqueriaApp.estado().t);
    confere(t > 0.5, 'erro no desenho não congela a rodada', t);
  }
  // 3) o cenário e o item não são redesenhados a partir do SVG a cada quadro
  {
    const pc = await abrir(browser, base + '?teste');
    await D(pc, () => PeluqueriaDebug.novaRodada('normal'));
    const n = await D(pc, () => {
      const e = PeluqueriaDebug.estado(), q = e.quedas[e.i], proto = CanvasRenderingContext2D.prototype, orig = proto.drawImage; let svg = 0;
      proto.drawImage = function (im) { if (im === q.cenario.img || im === q.item.img) svg++; return orig.apply(this, arguments); };
      PeluqueriaDebug.passo(1000); proto.drawImage = orig; return svg;
    });
    confere(n <= 4, 'SVG do cenário e do item desenhados poucas vezes (cache por queda)', n);
  }
  // sair da página pausa a música na hora; voltar continua; ▶ religa o áudio suspenso (iPhone)
  {
    const pa = await abrir(browser, base + '?teste');
    await pa.waitForTimeout(800);
    confere(await D(pa, () => PeluqueriaSom.tocando()), 'abertura tocando (arquivo MP3 de verdade)');
    const t0 = await D(pa, () => PeluqueriaSom._elemento().currentTime);
    await pa.waitForTimeout(1200);
    confere((await D(pa, () => PeluqueriaSom._elemento().currentTime)) > t0 + 0.5, 'a música anda (está mesmo tocando)');
    await D(pa, () => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await pa.waitForTimeout(300);
    const t1 = await D(pa, () => PeluqueriaSom._elemento().currentTime);
    await pa.waitForTimeout(800);
    confere(!(await D(pa, () => PeluqueriaSom.tocando())) && (await D(pa, () => PeluqueriaSom._elemento().currentTime)) === t1, 'saiu da página: a música para na hora (nada continua tocando)');
    await D(pa, () => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await pa.waitForTimeout(400);
    confere(await D(pa, () => PeluqueriaSom.tocando()) && (await D(pa, () => PeluqueriaSom._elemento().currentTime)) >= t1, 'voltou: continua de onde parou');
    await pa.click('#btJogar'); await passo(pa, 2200);
    await pa.click('#btPausa'); await D(pa, () => PeluqueriaSom._ctx().suspend());
    await pa.click('#btSeguir'); await pa.waitForTimeout(300);
    confere(await D(pa, () => PeluqueriaSom._ctx().state) === 'running', '▶ religa o áudio suspenso');
    confere(pa.erros().length === 0, 'música: sem erros', pa.erros());
  }
  // música que não carrega: pula para a próxima, sem erro
  {
    const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
    const pmp = await ctxA.newPage(); const errosM = [];
    pmp.on('pageerror', e => errosM.push(e.message));
    await pmp.route('**/musicas/raving-energy-faster.mp3', r => r.fulfill({ status: 404, body: '' }));
    await pmp.goto(base + '?teste'); await pmp.waitForFunction(() => window.PeluqueriaDebug && PeluqueriaDebug.pronto); await pmp.click('#btEntrar');
    await D(pmp, () => PeluqueriaSom._forcarProxima('raving-energy-faster.mp3'));
    await pmp.click('#btJogar'); await pmp.waitForTimeout(1500);
    const pos = await D(pmp, () => PeluqueriaSom.posicao());
    confere(PeluqueriaSomOk(pos) && errosM.length === 0, 'música que não carrega é pulada sem erro', pos);
  }
  // abertura especial na tela de início; uma música diferente a cada rodada; música segue no fim
  {
    const pi = await abrir(browser, base + '?teste', { semEntrar: true });
    confere(await pi.isVisible('#entrada') && !(await pi.isVisible('#inicio')), 'abre na tela de entrada (toque para começar)');
    confere(await D(pi, () => PeluqueriaSom.fonte()) === '', 'sem som antes do primeiro toque');
    await pi.click('#btEntrar');
    confere(await D(pi, () => PeluqueriaSom.fonte()) === 'jogo' && (await D(pi, () => PeluqueriaSom.posicao().faixa)) === 'abertura', 'o toque na entrada já toca a música de abertura');
    confere(await pi.isVisible('#inicio') && await D(pi, () => document.activeElement.id) === 'btJogar', 'e mostra o menu com as luzes');
    await pi.click('#btMaluco');
    confere((await D(pi, () => PeluqueriaSom.lista().length)) >= 10, 'pelo menos 10 músicas de rodada carregadas (além da abertura)');
    confere(/Kevin MacLeod/.test(await pi.textContent('#tocando')) && /Show Your Moves/.test(await pi.textContent('#tocando')), 'menu mostra a música e o autor (crédito da licença)');
    const rodada = async () => {
      await pi.click('#btJogar'); await pi.waitForTimeout(100);
      const f = await D(pi, () => PeluqueriaSom.posicao().faixa);
      await D(pi, () => { PeluqueriaDebug.passo(2200); for (let k = 0; k < 10; k++) { PeluqueriaDebug.passo(PeluqueriaDebug.tempoAteAlvo()); document.getElementById('palco').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); PeluqueriaDebug.passo(2100); } });
      return f;
    };
    const f1 = await rodada();
    confere(typeof f1 === 'number', 'a rodada troca a abertura por uma música do jogo', f1);
    confere(await pi.isVisible('#fim') && await D(pi, () => PeluqueriaSom.fonte()) === 'jogo', 'música segue tocando na tela de fim');
    await pi.click('#btDeNovo'); await pi.waitForTimeout(100);
    const f2 = await D(pi, () => PeluqueriaSom.posicao().faixa);
    confere(typeof f2 === 'number' && f2 !== f1, '"Jogar de novo" toca outra música', [f1, f2]);
    await passo(pi, 2200); await pi.click('.bolinho-nav .bn-casa');
    confere((await D(pi, () => PeluqueriaSom.posicao().faixa)) === 'abertura', 'de volta ao menu, toca a abertura');
    confere(pi.erros().length === 0, 'música: sem erros', pi.erros());
  }
  // abertura com movimento e luz: holofotes, brilhos, itens flutuando e o nome pulsando na batida
  {
    const pv = await abrir(browser, base + '?teste');
    const feixes = await D(pv, () => [...document.querySelectorAll('#inicio .feixe')].map(e => getComputedStyle(e).animationName));
    confere(feixes.length >= 2 && feixes.every(n => n && n !== 'none'), 'holofotes girando na abertura', feixes);
    confere(await D(pv, () => document.querySelectorAll('#inicio .flutuantes img').length) >= 6, 'itens flutuando na abertura');
    await D(pv, () => { window.__batidas = 0; new MutationObserver(() => { if (document.querySelector('#inicio .logo').classList.contains('bate')) window.__batidas++; }).observe(document.querySelector('#inicio .logo'), { attributes: true }); });
    await pv.click('#btNormal'); await pv.waitForTimeout(2500);
    confere(await D(pv, () => window.__batidas) >= 3, 'nome do jogo pulsa na batida da música', await D(pv, () => window.__batidas));
    await pv.screenshot({ path: '/tmp/peluqueria-abertura.png' });
    const ctxR = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', reducedMotion: 'reduce' });
    const pr2 = await ctxR.newPage(); await pr2.goto(base + '?teste'); await pr2.waitForFunction(() => window.PeluqueriaDebug && PeluqueriaDebug.pronto);
    const parado = await pr2.evaluate(() => [...document.querySelectorAll('#inicio .feixe, #inicio .flutuantes img')].every(e => getComputedStyle(e).animationName === 'none'));
    confere(parado, 'com "reduzir movimento" no aparelho, a abertura fica parada');
  }
  {
    const ptk = await abrir(browser, base + '?tv=auto&teste', { ctx: { viewport: { width: 1280, height: 720 } } });
    await ptk.keyboard.press('ArrowRight');
    confere(await D(ptk, () => PeluqueriaSom.fonte()) === 'jogo', 'TV: primeira tecla do controle liga a música');
  }

  // 🏠 na rodada e botão Voltar do celular levam ao menu (pedido do dono, 0.2.0)
  {
    const ph = await abrir(browser, base + '?teste');
    await ph.click('#btNormal'); await ph.click('#btJogar'); await passo(ph, 2200);
    await ph.waitForSelector('.bolinho-nav .bn-casa', { state: 'visible', timeout: 2000 }).catch(() => {});   // a barra comum confere a tela a cada 1/4 s
    confere(await ph.isVisible('.bolinho-nav .bn-casa'), '🏠 visível durante a rodada');
    await ph.click('.bolinho-nav .bn-casa');
    confere(await ph.isVisible('#inicio') && !(await ph.isVisible('#rodada')), '🏠 volta ao menu');
    confere(await D(ph, () => PeluqueriaSom.fonte()) === 'jogo', 'música segue no menu depois do 🏠');
    await ph.click('#btJogar'); await passo(ph, 2200);
    await ph.goBack(); await ph.waitForTimeout(300);
    confere(/peluqueria/.test(ph.url()) && await ph.isVisible('#inicio'), 'Voltar do celular na rodada vai ao menu (não sai do jogo)', ph.url());
    await ph.click('#btJogar'); await passo(ph, 2200);
    await D(ph, () => { for (let k = 0; k < 10; k++) { PeluqueriaDebug.passo(PeluqueriaDebug.tempoAteAlvo()); document.getElementById('palco').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); PeluqueriaDebug.passo(2100); } });
    confere(await ph.isVisible('#fim'), 'chegou ao fim');
    await ph.goBack(); await ph.waitForTimeout(300);
    confere(/peluqueria/.test(ph.url()) && await ph.isVisible('#inicio'), 'Voltar na tela de fim vai ao menu', ph.url());
    await ph.click('#btJogar'); await passo(ph, 2200); await ph.click('.bolinho-nav .bn-casa');
    await ph.click('#btJogar'); await passo(ph, 2200);
    await ph.goBack(); await ph.waitForTimeout(300);
    confere(/peluqueria/.test(ph.url()) && await ph.isVisible('#inicio'), 'depois de 🏠 e jogar de novo, Voltar ainda vai ao menu', ph.url());
    confere(ph.erros().length === 0, '🏠/Voltar: sem erros', ph.erros());
  }

  /* ---------- visual novo (ficha docs/specs/peluqueria-visual-novo.md) ---------- */
  // helper: a canvas of our own with the game's renderer, to measure one thing at a time (no item, no outline unless asked)
  const palco = (pgX, w, h, leve) => D(pgX, ({ w, h, leve }) => {
    const velho = document.getElementById('palcoTeste'); if (velho) velho.remove();
    const cv = document.createElement('canvas'); cv.id = 'palcoTeste'; cv.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:' + h + 'px;z-index:99';
    document.body.appendChild(cv);
    window.__d = PeluqueriaDesenho.criar(cv, { leve }); window.__d.redimensionar();
    window.__queda = (c, it, f) => ({ nivel: 'crianca', i: 0, t: 0, fase: 'caindo', quedas: [{ cenario: c, item: it, lugar: it.lugar, fundo: f }] });
    window.__quadro = (estado, dt, extra) => { window.__d.pintar(estado, Object.assign({ pos: null, resultado: null, rotulo: '', uhul: '', pausado: false, dt, semContorno: true }, extra || {})); return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; };
    return { w: cv.width, h: cv.height };
  }, { w, h, leve });

  // CA-5: the four buttons, in three languages, each changing what is drawn, with Play in sight on a small phone
  {
    const NOMES = { pt: ['Quem aparece?', 'Bichos em desenho', 'Bichos de verdade', 'Pessoas', 'Tudo'], en: ['Who shows up?', 'Cartoon animals', 'Real animals', 'People', 'Everything'], es: ['¿Quién aparece?', 'Animales en dibujo', 'Animales de verdad', 'Personas', 'Todo'] };
    const ler = pgX => D(pgX, () => ({
      titulo: (document.querySelector('.quem-titulo') || {}).textContent, grupo: (document.querySelector('.quem') || { getAttribute() {} }).getAttribute('aria-label'),
      bts: [...document.querySelectorAll('[data-modalidade]')].map(b => { const r = b.getBoundingClientRect(); return { m: b.getAttribute('data-modalidade'), t: b.textContent.trim(), ligado: b.getAttribute('aria-pressed'), figura: [...b.querySelectorAll('img')].some(i => i.complete && i.naturalWidth > 0), dentro: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, alto: r.height }; }),
      jogar: (() => { const r = document.getElementById('btJogar').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })(),
      rola: document.documentElement.scrollHeight > innerHeight + 1, largo: document.documentElement.scrollWidth > innerWidth
    }));
    const pq = await abrir(browser, base + '?teste', { ctx: { viewport: { width: 360, height: 640 } } });
    await pq.waitForFunction(() => [...document.querySelectorAll('[data-modalidade] img')].every(i => i.complete), null, { timeout: 5000 }).catch(() => {});
    const t = await ler(pq);
    confere(JSON.stringify(t.bts.map(b => b.m)) === '["desenho","real","pessoas","tudo"]', 'CA-5: quatro botões de quem aparece', t.bts.map(b => b.m));
    confere(t.titulo === NOMES.pt[0] && t.grupo === NOMES.pt[0] && JSON.stringify(t.bts.map(b => b.t)) === JSON.stringify(NOMES.pt.slice(1)), 'CA-5: nomes em português', [t.titulo, t.grupo, t.bts.map(b => b.t)]);
    confere(t.bts.length === 4 && t.bts.every(b => b.figura && b.dentro && b.alto >= 44), 'CA-5: cada botão tem figura, cabe na tela de 360×640 e tem pelo menos 44 px', t.bts);
    confere(t.jogar && !t.rola && !t.largo, 'CA-5: Jogar à vista em 360×640, sem rolar', { jogar: t.jogar, rola: t.rola, largo: t.largo });
    confere(JSON.stringify(t.bts.map(b => b.ligado)) === '["false","false","false","true"]', 'CA-5: começa em Tudo', t.bts.map(b => b.ligado));
    const tipos = () => D(pq, () => PeluqueriaDebug.estado().quedas.map(q => q.cenario.tipo !== 'bicho' ? 'pessoas' : q.cenario.estilo));
    for (const m of ['desenho', 'real', 'pessoas', 'tudo']) {
      await pq.click('[data-modalidade="' + m + '"]');
      const ligado = await D(pq, () => [...document.querySelectorAll('[data-modalidade]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-modalidade')));
      await pq.click('#btJogar'); await passo(pq, 2200);
      const v = await tipos(), ok1 = m === 'tudo' ? new Set(v).size >= 2 : v.length === 10 && v.every(x => x === m);
      confere(JSON.stringify(ligado) === JSON.stringify([m]) && ok1, 'CA-5: botão "' + m + '" muda o que é sorteado', [ligado, v]);
      await pq.click('.bolinho-nav .bn-casa');
    }
    await pq.click('[data-modalidade="pessoas"]');
    await pq.reload(); await pq.waitForFunction(() => window.PeluqueriaDebug && PeluqueriaDebug.pronto);
    confere(await D(pq, () => document.querySelector('[data-modalidade="pessoas"]').getAttribute('aria-pressed')) === 'true', 'CA-5: a escolha fica guardada no aparelho');
    confere(pq.erros().length === 0, 'CA-5: sem erros no console', pq.erros());
    await pq.context().close();
    for (const cod of ['en', 'es']) {
      const pi = await abrir(browser, base + '?teste', { ctx: { viewport: { width: 360, height: 640 } }, antes: 'localStorage.setItem("bolinho:idioma", "' + cod + '")' });
      const ti = await ler(pi);
      confere(ti.titulo === NOMES[cod][0] && ti.grupo === NOMES[cod][0] && JSON.stringify(ti.bts.map(b => b.t)) === JSON.stringify(NOMES[cod].slice(1)) && ti.jogar && !ti.rola && !ti.largo && ti.bts.every(b => b.dentro), 'CA-5: nomes e tela em ' + cod.toUpperCase(), [ti.titulo, ti.bts.map(b => b.t), ti.jogar, ti.rola, ti.largo]);
      await pi.context().close();
    }
  }

  // CA-6: the glowing outline shows the right place from the start of the fall
  {
    const pc = await abrir(browser, base + '?teste');
    const cena = () => D(pc, () => { const e = PeluqueriaDebug.estado(), q = e.quedas[e.i], L = q.cenario.lugares[q.lugar], s = PeluqueriaDebug.cena(); return { ct: s.contorno, alvo: { x: s.caixa.x + L.x * s.caixa.w, y: s.caixa.y + L.y * s.caixa.h }, res: e.resultados.length }; });
    const noLugar = c => c.ct && c.ct.alfa >= 0.3 && c.alvo.x > c.ct.x && c.alvo.x < c.ct.x + c.ct.w && c.alvo.y > c.ct.y && c.alvo.y < c.ct.y + c.ct.h;
    for (const nivel of ['crianca', 'normal']) {
      await D(pc, n => PeluqueriaDebug.novaRodada(n, 'tudo'), nivel); await passo(pc, 100);
      const c0 = await cena();
      confere(c0.res === 0 && noLugar(c0), 'CA-6 ' + nivel + ': contorno no lugar certo desde o começo, antes de qualquer toque', c0);
      if (nivel === 'crianca') {
        const dif = await D(pc, () => {
          const cv = document.getElementById('palco'), g = cv.getContext('2d'), k = cv.width / cv.clientWidth, ct = PeluqueriaDebug.cena().contorno;
          const com = g.getImageData(0, 0, cv.width, cv.height).data.slice();
          PeluqueriaDebug.semContorno(true); PeluqueriaDebug.repintar();
          const sem = g.getImageData(0, 0, cv.width, cv.height).data;
          PeluqueriaDebug.semContorno(false); PeluqueriaDebug.repintar();
          const de = g.getImageData(0, 0, cv.width, cv.height).data;
          let dentro = 0, fora = 0, volta = 0;
          for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
            const i = (y * cv.width + x) * 4;
            if (com[i] !== de[i] || com[i + 1] !== de[i + 1] || com[i + 2] !== de[i + 2]) volta++;
            if (com[i] === sem[i] && com[i + 1] === sem[i + 1] && com[i + 2] === sem[i + 2]) continue;
            if (x / k >= ct.x && x / k <= ct.x + ct.w && y / k >= ct.y && y / k <= ct.y + ct.h) dentro++; else fora++;
          }
          return { dentro, fora, volta };
        });
        confere(dif.dentro > 300 && dif.fora === 0 && dif.volta === 0, 'CA-6: o contorno é desenhado de verdade, e só em volta do lugar certo', dif);
      }
      await passo(pc, 1500);
      const c1 = await cena();
      confere(c1.res === 0 && noLugar(c1), 'CA-6 ' + nivel + ': o contorno fica até o toque', c1);
    }
    await D(pc, () => PeluqueriaDebug.novaRodada('maluco', 'tudo')); await passo(pc, 500);
    const m1 = await cena(); await passo(pc, 1000); const m2 = await cena();
    confere(noLugar(m1) && m2.res === 0 && (!m2.ct || m2.ct.alfa === 0), 'CA-6 Maluco: contorno no primeiro segundo, depois some', [m1, m2]);
    await tocar(pc); await passo(pc, 100);
    const m3 = await cena();
    confere(m3.res === 1 && noLugar(m3), 'depois do toque o lugar certo aparece de novo, também no Maluco', m3);
    confere(pc.erros().length === 0, 'CA-6: sem erros no console', pc.erros());
    await pc.context().close();
  }

  // CA-7, CA-8 and CA-12: blink, background and words, measured on a canvas of our own
  {
    const pn = await abrir(browser, base + '?teste'), pr3 = await abrir(browser, base + '?teste', { ctx: { viewport: { width: 390, height: 844 }, locale: 'pt-BR', reducedMotion: 'reduce' } });
    // CA-7: 10 s of game with the background still: the character blinks and nothing outside the eyes changes
    await palco(pr3, 390, 844, false);
    const pisca = await D(pr3, () => {
      const cat = PeluqueriaApp.catalogo(), c = cat.cenarios.find(x => x.id === 'gato-desenho'), it = cat.itens.find(x => x.id === 'gravata'), f = cat.fundos.find(x => x.id === 'parque');
      const cv = document.getElementById('palcoTeste'), W = cv.width, H = cv.height, estado = window.__queda(c, it, f);
      const base = window.__quadro(estado, 0).slice(), cx = window.__d.caixaImagem(c), z = c.olhos;
      const x0 = cx.x + z.x * cx.w - 2, x1 = cx.x + (z.x + z.l) * cx.w + 2, y0 = cx.y + z.y * cx.h - 2, y1 = cx.y + (z.y + z.a) * cx.h + 2;
      let quadros = 0, fora = 0, maior = 0;
      for (let n = 0; n < 200; n++) {
        const a = window.__quadro(estado, 0.05); let dentro = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const k = (y * W + x) * 4; if (a[k] === base[k] && a[k + 1] === base[k + 1] && a[k + 2] === base[k + 2]) continue;
          if (x >= x0 && x <= x1 && y >= y0 && y <= y1) dentro++; else fora++;
        }
        if (dentro) quadros++; maior = Math.max(maior, dentro);
      }
      return { quadros, fora, maior, piscadas: window.__d.info().piscadas, temImagem: !!c.imgPisca };
    });
    confere(pisca.temImagem && pisca.piscadas >= 1 && pisca.quadros >= 1 && pisca.maior > 300 && pisca.fora === 0, 'CA-7: em 10 s o personagem pisca e nada fora dos olhos muda', pisca);

    // CA-8: the background covers the whole screen and moves; still with reduced motion and in light mode (TV)
    const fundo = (pgX, w, h, leve) => palco(pgX, w, h, leve).then(() => D(pgX, () => {
      const cat = PeluqueriaApp.catalogo(), c = cat.cenarios.find(x => x.id === 'gato-desenho'), it = cat.itens.find(x => x.id === 'gravata'), f = cat.fundos.find(x => x.id === 'parque');
      const cv = document.getElementById('palcoTeste'), W = cv.width, H = cv.height, estado = window.__queda(c, it, f);
      const a = window.__quadro(estado, 0).slice(); for (let n = 0; n < 40; n++) window.__quadro(estado, 0.05); const b = window.__quadro(estado, 0);
      const cx = window.__d.caixaImagem(c); let area = 0, mudou = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!(y < cx.y - 4 || x < cx.x - 4 || x > cx.x + cx.w + 4)) continue;   // only where there is nothing but background
        area++; const k = (y * W + x) * 4; if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) mudou++;
      }
      const borda = pontos => { const cores = new Set(); let opaco = true; for (const [x, y] of pontos) { const k = (y * W + x) * 4; if (b[k + 3] !== 255) opaco = false; cores.add(b[k] + ',' + b[k + 1] + ',' + b[k + 2]); } return { opaco, cores: cores.size }; };
      const linha = y => Array.from({ length: W }, (_, x) => [x, y]), coluna = x => Array.from({ length: H }, (_, y) => [x, y]);
      return { area, mudou, bordas: [borda(linha(0)), borda(linha(H - 1)), borda(coluna(0)), borda(coluna(W - 1))], fundo: window.__d.info().fundo };
    }));
    for (const [nome, pgX, w, h, leve, mexe] of [['celular 390×844', pn, 390, 844, false, true], ['TV 1280×720 (modo leve)', pn, 1280, 720, true, false], ['TV dividida 640×720 (modo leve)', pn, 640, 720, true, false], ['celular com "reduzir movimento"', pr3, 390, 844, false, false]]) {
      const r = await fundo(pgX, w, h, leve);
      confere(r.fundo === 'parque' && r.area > 1000 && r.bordas.every(b => b.opaco && b.cores >= 8), 'CA-8 ' + nome + ': o fundo cobre a tela toda, sem faixa lisa', r);
      confere(mexe ? r.mudou > r.area * 0.02 : r.mudou === 0, 'CA-8 ' + nome + (mexe ? ': o fundo se mexe' : ': o fundo fica parado'), { area: r.area, mudou: r.mudou });
    }

    // Christmas pack (docs/specs/peluqueria-natal.md, CA-6): the snow of a background shows as light flakes that go down;
    // none in light mode (TV) or with reduced motion. Measured on a plain dark picture, so that only the flakes differ from it.
    const neve = (pgX, w, h, leve) => palco(pgX, w, h, leve).then(() => D(pgX, () => {
      const cat = PeluqueriaApp.catalogo(), c = cat.cenarios.find(x => x.id === 'gato-desenho'), it = cat.itens.find(x => x.id === 'gravata');
      const liso = document.createElement('canvas'); liso.width = 72; liso.height = 128;
      const g = liso.getContext('2d'); g.fillStyle = 'rgb(20,33,61)'; g.fillRect(0, 0, 72, 128);
      const f = { id: 'neve', arquivo: 'neve.jpg', estilo: 'desenho', enfeite: ['snow'], img: liso, src: 'teste-neve' };
      const cv = document.getElementById('palcoTeste'), W = cv.width, H = cv.height, estado = window.__queda(c, it, f), cx = window.__d.caixaImagem(c);
      const topo = Math.floor(cx.y - 4);   // rows above the character: nothing but background and its pieces
      const mascara = d => { const m = new Uint8Array(W * topo); let claro = 0, escuro = 0;
        for (let y = 0; y < topo; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, r = d[k], gg = d[k + 1], b = d[k + 2];
          if (r === 20 && gg === 33 && b === 61) continue;
          if (r < 20 || gg < 33 || b < 61) escuro++; else { m[y * W + x] = 1; claro++; } }
        return { m, claro, escuro }; };
      const a = mascara(window.__quadro(estado, 0)); window.__quadro(estado, 0.05); const b = mascara(window.__quadro(estado, 0.05));
      let melhor = 0, maior = -1;   // how many rows down the flakes of the first frame have to go to sit on those of the second
      for (let s = -12; s <= 12; s++) { let n = 0;
        for (let y = Math.max(0, s); y < Math.min(topo, topo + s); y++) for (let x = 0; x < W; x++) if (b.m[y * W + x] && a.m[(y - s) * W + x]) n++;
        if (n > maior) { maior = n; melhor = s; } }
      return { topo, claro: a.claro, escuro: a.escuro + b.escuro, desce: melhor, juntos: maior };
    }));
    const n1 = await neve(pn, 390, 844, false);
    confere(n1.topo > 200 && n1.claro >= 60 && n1.escuro === 0, 'Natal CA-6: num fundo com neve aparecem flocos claros por cima do fundo', n1);
    confere(n1.desce >= 2 && n1.juntos > 0, 'Natal CA-6: os flocos descem', n1);
    for (const [nome, pgX, w, h, leve] of [['TV 1280×720 (modo leve)', pn, 1280, 720, true], ['celular com "reduzir movimento"', pr3, 390, 844, false]]) {
      const r = await neve(pgX, w, h, leve);
      confere(r.topo > 100 && r.claro === 0 && r.escuro === 0, 'Natal CA-6 ' + nome + ': não há floco', r);
    }

    // CA-12: the words of the result never sit on the face, for every character, on the phone and on the TV
    const palavras = [];
    for (const [w, h, leve] of [[390, 844, false], [640, 720, true], [1280, 720, true]]) {
      await palco(pn, w, h, leve);
      palavras.push(...await D(pn, ({ w, h }) => {
        const cat = PeluqueriaApp.catalogo(), ruins = [];
        for (const c of cat.cenarios) {
          const it = cat.itens.find(i => Peluqueria.combina(c, i)), f = cat.fundos.find(x => x.estilo === c.estilo), L = c.lugares[it.lugar];
          const estado = Object.assign(window.__queda(c, it, f), { fase: 'parado' });
          window.__quadro(estado, 0.016, { pos: { x: L.x, y: L.y, rot: L.rot || 0 }, resultado: { categoria: 'PERFEITO', pontos: 100, mult: 1 }, rotulo: 'PERFEITO!', uhul: 'UHUL!', semContorno: false });
          const s = window.__d.info(), topo = s.caixa.y + c.olhos.y * s.caixa.h, baixo = s.caixa.y + c.lugares.boca.y * s.caixa.h;
          if (!s.rotulo || !s.uhul) ruins.push(c.id + ' ' + w + '×' + h + ': sem palavra');
          else if (s.rotulo.base > topo || s.rotulo.topo < 0) ruins.push(c.id + ' ' + w + '×' + h + ': resultado em ' + Math.round(s.rotulo.topo) + '–' + Math.round(s.rotulo.base) + ', olhos em ' + Math.round(topo));
          else if (s.uhul.topo < baixo || s.uhul.base > h) ruins.push(c.id + ' ' + w + '×' + h + ': UHUL em ' + Math.round(s.uhul.topo) + '–' + Math.round(s.uhul.base) + ', boca em ' + Math.round(baixo));
        }
        return ruins.concat(cat.cenarios.length === 22 ? [] : ['personagens: ' + cat.cenarios.length]);
      }, { w, h }));
    }
    confere(palavras.length === 0, 'CA-12: a palavra do resultado e o UHUL não ficam em cima do rosto (22 personagens, celular e TV)', palavras);
    confere(pn.erros().length === 0 && pr3.erros().length === 0, 'visual novo: sem erros no console', pn.erros().concat(pr3.erros()));
    await pn.context().close(); await pr3.context().close();
  }

  /* ---------- found by the independent review (23/Dez/2026) ---------- */
  // CA-15: a device that cannot open WebP (iPad or iPhone before iOS 14) plays with the PNG copies; if no picture opens, Play says why
  {
    const lixo = r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' });
    const velho = await abrir(browser, base + '?teste', { preparar: pgX => pgX.route('**/*.webp', lixo) });
    const caras = await D(velho, () => [...document.querySelectorAll('.quem-bt img')].map(i => i.complete && i.naturalWidth > 0 && /\.png$/.test(i.currentSrc || i.src)));
    confere(caras.length >= 4 && caras.every(Boolean), 'CA-15: sem WebP, as figuras dos quatro botões abrem em PNG', caras);
    const cat = await D(velho, () => { const c = PeluqueriaApp.catalogo(); return { p: c.cenarios.length, i: c.itens.length, pisca: c.cenarios.filter(x => x.imgPisca).length }; });
    confere(cat.p === 22 && cat.i === 35 && cat.pisca === 22, 'CA-15: sem WebP, os 22 personagens (com a piscada) e os 35 itens abrem em PNG', cat);
    await comecar(velho, 'Crianca');
    const ev = await D(velho, () => { const e = PeluqueriaDebug.estado(); const q = e && e.quedas && e.quedas[e.i]; return { fase: e && e.fase, imagem: !!(q && q.cenario.img.naturalWidth > 0 && q.item.img.naturalWidth > 0) }; });
    confere(ev.fase === 'caindo' && ev.imagem, 'CA-15: sem WebP, tocar em Jogar começa a rodada com as imagens abertas', ev);
    await velho.context().close();
    const nada = await abrir(browser, base + '?teste', { preparar: async pgX => { await pgX.route('**/*.webp', lixo); await pgX.route('**/personagens/*.png', lixo); await pgX.route('**/itens/*.png', lixo); } });
    await nada.click('#btJogar');
    const av = await D(nada, () => { const el = document.getElementById('semImagens'); return { visivel: !!el && !el.hidden && el.getBoundingClientRect().height > 0, texto: el ? el.textContent.trim() : '' }; });
    confere(av.visivel && av.texto.length > 10, 'CA-15: se nenhuma imagem abre, o Jogar explica o motivo em vez de não fazer nada', av);
    await nada.context().close();
  }

  // CA-16 (spec section 6): after the first frames of a drop, a frame only copies ready-made drawings (no gradient, no blurred shadow)
  {
    const p16 = await abrir(browser, base + '?teste', { antes: () => {
      window.__caro = { grad: 0, sombra: 0 };
      const C2 = CanvasRenderingContext2D.prototype, g0 = C2.createRadialGradient, d = Object.getOwnPropertyDescriptor(C2, 'shadowBlur');
      C2.createRadialGradient = function () { window.__caro.grad++; return g0.apply(this, arguments); };
      Object.defineProperty(C2, 'shadowBlur', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v > 0) window.__caro.sombra++; d.set.call(this, v); } });
    } });
    await palco(p16, 390, 844, false);
    const r16 = await D(p16, () => {
      const cat = PeluqueriaApp.catalogo(), out = {};
      // the last two: the Christmas backgrounds, with falling snow (docs/specs/peluqueria-natal.md, CA-6)
      for (const [cid, fid] of [['cao-real'], ['gato-desenho'], ['gato-desenho', 'natal'], ['cao-real', 'real-natal']]) {
        const c = cat.cenarios.find(x => x.id === cid), it = cat.itens.find(i => Peluqueria.combina(c, i));
        const f = fid ? cat.fundos.find(x => x.id === fid) : cat.fundos.find(x => x.estilo === c.estilo && (c.estilo !== 'real' || x.enfeite.indexOf('bokeh') >= 0));
        const estado = window.__queda(c, it, f), pos = n => ({ x: 0.5, y: 0.1 + n * 0.01, rot: 0 });
        for (let n = 0; n < 2; n++) window.__quadro(estado, 0.05, { pos: pos(n), semContorno: false });
        window.__caro.grad = 0; window.__caro.sombra = 0;
        for (let n = 2; n < 22; n++) window.__quadro(estado, 0.05, { pos: pos(n), semContorno: false });
        out[cid + (fid ? ' em ' + fid : '')] = { fundo: f && f.id, neve: !!f && f.enfeite.indexOf('snow') >= 0, grad: window.__caro.grad, sombra: window.__caro.sombra };
      }
      return out;
    });
    confere(Object.values(r16).every(v => v.fundo && v.grad === 0 && v.sombra === 0), 'CA-16: depois dos primeiros quadros da queda, cada quadro só copia desenhos prontos (nenhum degradê, nenhuma sombra borrada)', r16);
    confere(Object.values(r16).filter(v => v.neve).length === 2 && Object.values(r16).filter(v => v.neve).every(v => v.grad === 0 && v.sombra === 0), 'Natal CA-6: nos dois fundos com neve, nenhum degradê e nenhuma sombra borrada por quadro', r16);
    await p16.context().close();
  }

  // CA-17, phone lying down: Play whole in sight on the start screen, the four buttons still big enough
  for (const [w, h] of [[844, 390], [640, 360]]) {
    const dt = await abrir(browser, base + '?teste', { ctx: { viewport: { width: w, height: h } } });
    const v = await D(dt, () => { const r = document.getElementById('btJogar').getBoundingClientRect(); return { topo: Math.round(r.top), base: Math.round(r.bottom), alt: innerHeight, rolou: scrollY, bts: [...document.querySelectorAll('[data-modalidade]')].map(b => { const q = b.getBoundingClientRect(); return q.height >= 44 && q.top >= 0 && q.bottom <= innerHeight; }) }; });
    confere(v.topo >= 0 && v.base <= v.alt && v.rolou === 0 && v.bts.length === 4 && v.bts.every(Boolean), 'CA-17: celular deitado ' + w + '×' + h + ': Jogar inteiro à vista e os quatro botões com pelo menos 44 px', v);
    await dt.context().close();
  }

  /* ---------- 320 px ---------- */
  const p320 = await abrir(browser, base + '?teste', { ctx: { viewport: { width: 320, height: 640 } } });
  confere(await D(p320, () => document.documentElement.scrollWidth <= 320), '320 px sem rolagem lateral (início)');
  await p320.screenshot({ path: '/tmp/peluqueria-320.png' });

  /* ---------- meus/ inválido ---------- */
  const pm = await abrir(browser, base + '?teste', { rotas: [['**/meus/cenarios.json', '{{{']] });
  confere(!(await pm.isVisible('#btMinhas')) && pm.erros().length === 0, 'meus/ inválido: abre sem erro e sem "Minhas imagens"', pm.erros());

  /* ---------- meus/ com uma imagem ---------- */
  const pm2 = await abrir(browser, base + '?teste', { rotas: [['**/meus/cenarios.json', JSON.stringify([{ id: 'teste', nome: 'Teste', arquivo: '../personagens/gato-real.webp', largura: 1000, altura: 1000, lugares: { cabeca: { x: 0.5, y: 0.2, tam: 0.4 } } }, { id: 'teste2', nome: 'Teste', arquivo: 'nao-existe.png', largura: 1000, altura: 1000, lugares: { cabeca: { x: 0.5, y: 0.2, tam: 0.4 } } }])]] });
  confere(!(await pm2.isVisible('#btMinhas')), 'meus/ só com entradas ruins não liga "Minhas imagens"');

  /* ---------- meus/ com uma imagem boa ---------- */
  const gato = fs.readFileSync(path.join(raiz, 'peluqueria/fundos/real-sala.jpg'));   // any JPEG of the game stands in for the owner's photo
  const ctx3 = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
  const p3 = await ctx3.newPage();
  await p3.route('**/meus/cenarios.json', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ id: 'foto', nome: 'Foto', arquivo: 'foto.jpg', largura: 960, altura: 803, lugares: { cabeca: { x: 0.5, y: 0.17, tam: 0.4 } } }]) }));
  await p3.route('**/meus/foto.jpg', r => r.fulfill({ status: 200, contentType: 'image/jpeg', body: gato }));
  await p3.goto(base + '?teste'); await p3.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto); await p3.click('#btEntrar');
  confere(await p3.isVisible('#btMinhas'), 'meus/ com imagem boa mostra "Minhas imagens"');
  await p3.click('#btMinhas');
  confere((await p3.getAttribute('#btMinhas', 'aria-pressed')) === 'true', '"Minhas imagens" liga');
  // the owner's photo is a whole rectangular picture: it is shown entire inside the screen, over a real-style background
  const minha = await D(p3, () => {
    const cat = PeluqueriaApp.catalogo(), c = cat.cenarios.find(x => x.meu), it = cat.itens.find(i => Peluqueria.combina(c, i)), f = cat.fundos.find(x => x.estilo === 'real');
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:844px;z-index:99'; document.body.appendChild(cv);
    const d = PeluqueriaDesenho.criar(cv, {}); d.redimensionar();
    d.pintar({ nivel: 'crianca', i: 0, t: 0.5, fase: 'caindo', quedas: [{ cenario: c, item: it, lugar: it.lugar, fundo: f }] }, { pos: { x: 0.5, y: 0.1, rot: 0 }, resultado: null, rotulo: '', uhul: '', pausado: false, dt: 0.016 });
    return { achou: !!c, item: it && it.estilo, caixa: d.info().caixa, piscadas: d.info().piscadas };
  });
  confere(minha.achou && minha.item === 'real' && minha.caixa.x >= 0 && minha.caixa.x + minha.caixa.w <= 390.5 && minha.caixa.y >= 0 && minha.caixa.y + minha.caixa.h <= 844.5, 'foto do dono aparece inteira na tela e recebe item de verdade', minha);

  await browser.close(); server.close();
  console.log(falhas ? falhas + ' falha(s)' : 'tudo certo');
})().catch(e => { console.error(e); process.exit(1); });
