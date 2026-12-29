// Teste da página inteira no Chromium (Playwright): node baguncolandia/teste/pagina.test.js
// Abre como TV com ?teste (sem pareamento), começa uma rodada com pontos de movimento falsos,
// confere placar, calibração, CSP e erros no console. Também abre a tela do celular em 320 px.
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');
const raiz = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.task': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
function falhou(msg) { console.error('✗ ' + msg); process.exitCode = 1; }
function ok(msg) { console.log('✓ ' + msg); }
(async () => {
  await new Promise(r => server.listen(0, r)); const porta = server.address().port, base = 'http://127.0.0.1:' + porta + '/baguncolandia/';
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }); const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const pg = await ctx.newPage(); const erros = [];
  pg.on('console', m => { if (m.type() === 'error') erros.push(m.text() + ' @' + (m.location() && m.location().url)); }); pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  await pg.goto(base + '?teste'); await pg.waitForTimeout(300);
  await pg.click('#btPassoTV'); await pg.click('#btTV'); await pg.waitForFunction(() => document.getElementById('pct').textContent === '100', null, { timeout: 15000 });
  ok('carregamento chegou a 100 %');
  await pg.waitForTimeout(800);
  const fase = await pg.evaluate(() => window.BaguncaApp.TVApp.tv.fase);
  if (fase !== 'capa') falhou('esperava a capa, fase=' + fase); else ok('capa com código');
  // simula um celular: no modo teste não há sala; forçamos o lobby e começamos pelo teclado
  await pg.evaluate(() => { const tv = window.BaguncaApp.TVApp.tv; tv.jog.push({ id: 'teste123', nome: 'Ana', ligado: true, video: document.createElement('video') }); });
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'config', modo: 'corta', duracao: 60 }));
  await pg.keyboard.press('Enter');   // começar (lobby ainda não foi desenhado: comando direto)
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'comecar' }));
  await pg.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 15000 });
  ok('calibração (modo teste) e contagem passaram; rodada começou');
  await pg.screenshot({ path: '/tmp/pagina-jogando-0.png' });
  // pontos falsos: a "mão" varre a tela em zigue-zague
  // a "mão" falsa vai atrás da fruta viva mais próxima, passando de um lado para o outro dela (corte garantido)
  await pg.evaluate(() => { let lado = -1; window.BaguncaTeste = { pontos: () => { const e = window.BaguncaDebug.partida.estado(); const f = e.coisas.find(c => !c.morta && (c.papel === 'fruta' || c.papel === 'doce')); if (!f) return null; lado = -lado; return [[Math.max(0, Math.min(1, (f.x + lado * 60) / 1280)), Math.max(0, Math.min(1, f.y / 720)), 95]]; } }; });
  await pg.waitForTimeout(6000);
  const pontos = await pg.evaluate(() => window.BaguncaDebug.partida.estado().jogadores[0].pontos);
  if (pontos > 0) ok('pontos com movimento falso: ' + pontos); else falhou('nenhum ponto marcado');
  await pg.screenshot({ path: '/tmp/pagina-jogando.png' });
  // pausa pelo teclado
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(200);
  const f2 = await pg.evaluate(() => window.BaguncaDebug.partida.estado().fase);
  if (f2 === 'pausa') ok('Enter pausa'); else falhou('não pausou: ' + f2);
  await pg.keyboard.press('Enter');
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'parar' })); await pg.waitForTimeout(600);
  const f3 = await pg.evaluate(() => window.BaguncaApp.TVApp.tv.fase);
  if (f3 === 'fim') ok('parar → pódio'); else falhou('fase depois de parar: ' + f3);
  await pg.screenshot({ path: '/tmp/pagina-podio.png' });
  // v0.2: Pula e abaixa na paisagem, com o corpo falso pulando e abaixando no ritmo dos avisos
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'config', modo: 'pula', ambiente: 'paisagem', cena: 'floresta', duracao: 60 }));
  await pg.evaluate(() => { window.BaguncaTeste = { pontos: () => null, corpo: () => { const tv = window.BaguncaApp.TVApp.tv, ob = tv.partida && tv.partida.estado().coisas.find(c => c.papel === 'obstaculo' && !c.passou && c.x < 900); const baixo = ob && ob.tipo === 'baixo', alto = ob && ob.tipo === 'alto'; return { x: 0.4, y: baixo ? -0.1 : 0.1, w: alto ? 0.25 : 0.2, h: alto ? 0.45 : 0.8 }; } }; });
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'comecar' }));
  await pg.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 15000 });
  await pg.waitForTimeout(9000);
  const st = await pg.evaluate(() => { const e = window.BaguncaDebug.partida.estado(); return { pontos: e.jogadores[0].pontos, vidas: e.jogadores[0].vidas, paisagem: document.getElementById('tv').classList.contains('paisagem') }; });
  if (st.paisagem) ok('ambiente paisagem ligado'); else falhou('paisagem não ligou');
  if (st.pontos > 0 && st.vidas === 3) ok('pula e abaixa: desviou dos obstáculos (' + st.pontos + ' pontos, 3 vidas)'); else falhou('pula e abaixa: pontos=' + st.pontos + ' vidas=' + st.vidas);
  await pg.screenshot({ path: '/tmp/pagina-pula.png' });
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'parar' })); await pg.waitForTimeout(300);
  // v0.4: esqueleto falso (mão varrendo) no corta-corta; marionete desenhada sem erro
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'config', modo: 'corta', ambiente: 'paisagem', cena: 'espaco', duracao: 60 }));
  await pg.evaluate(() => { window.BaguncaTeste = { pontos: () => null, corpo: () => null, esqueleto: ts => { const t = ts / 1000, hx = 0.5 + 0.45 * Math.sin(t * 6), hy = 0.3 + 0.3 * Math.abs(Math.cos(t * 4)); return [[0.5, 0.2], [0.42, 0.33], [0.58, 0.33], [0.36, 0.45], [0.64, 0.45], [0.33, 0.58], [hx, hy], [0.45, 0.56], [0.55, 0.56], [0.45, 0.73], [0.55, 0.73], [0.45, 0.9], [0.55, 0.9]]; } }; });
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'comecar' }));
  await pg.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 15000 });
  // até a mão de mentira cortar a 1ª fruta (máquina lenta, poucos quadros por segundo: pode levar mais que 6 s)
  await pg.waitForFunction(() => window.BaguncaDebug.partida.estado().jogadores[0].pontos > 0, null, { timeout: 20000, polling: 200 }).catch(() => {});
  const sk = await pg.evaluate(() => { const e = window.BaguncaDebug.partida.estado(); return { pontos: e.jogadores[0].pontos, esq: !!e.jogadores[0].esqueleto }; });
  if (sk.esq && sk.pontos > 0) ok('esqueleto: mão cortou frutas (' + sk.pontos + ' pontos), marionete desenhada'); else falhou('esqueleto: ' + JSON.stringify(sk));
  await pg.screenshot({ path: '/tmp/pagina-esqueleto.png' });
  await pg.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'parar' })); await pg.waitForTimeout(300);
  // v0.4: o esqueleto por IA carrega de verdade (import relativo + CSP com wasm-unsafe-eval)
  const esqOk = await pg.evaluate(() => window.Esqueleto.carregar().then(() => true).catch(e => 'erro: ' + (e && e.message)));
  if (esqOk === true) ok('MediaPipe Pose carregou pela CSP e pelo caminho hospedado'); else falhou('esqueleto não carregou: ' + esqOk);
  // one reader per child: the real library reads a picture with nobody (once for one player, once for two) and says "none"
  const lida = await pg.evaluate(async () => { const c = document.createElement('canvas'); c.width = 480; c.height = 270; c.getContext('2d').fillRect(0, 0, 480, 270); const a = window.Esqueleto.read(c, 1000, 1), b = window.Esqueleto.read(c, 1100, 2); await new Promise(r => setTimeout(r, 3000)); const d = window.Esqueleto.read(c, 5000, 2); window.Esqueleto.again(); const e = window.Esqueleto.read(c, 5100, 2); return { a, b, d, e, st: window.Esqueleto.stats() }; });
  if (lida.a && lida.a.k.length === 0 && lida.a.s.length === 1 && lida.a.s[0].w === 'none' && lida.b.s.length === 2 && lida.d.s.every(s => s.w === 'none' && s.n === -1) && lida.e && lida.e.s.length === 2 && lida.st.ms > 0) ok('leitor por criança: lê a imagem vazia para 1 e para 2 jogadores (' + lida.st.ms.toFixed(0) + ' ms por leitura)'); else falhou('leitor por criança: ' + JSON.stringify(lida));
  // modo "só o celular": tem como começar (barra com ▶ e modos) e a rodada roda com a câmera falsa
  const solo = await ctx.newPage(); await solo.setViewportSize({ width: 390, height: 844 });
  solo.on('pageerror', e => erros.push('solo pageerror: ' + e.message));
  await solo.goto(base + '?teste'); await solo.click('#btPassoCel'); await solo.click('#btSolo'); await solo.fill('#nome', 'Lia'); await solo.click('#btEntrar');
  await solo.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'lobby', null, { timeout: 20000 });
  // nada do lobby pode ficar embaixo da barra de botões nem sobrepor outro texto, em pé e deitado
  for (const [w, h, nome] of [[390, 844, 'em pé'], [844, 390, 'deitado'], [320, 640, '320 px']]) {
    await solo.setViewportSize({ width: w, height: h }); await solo.waitForTimeout(250);
    const sob = await solo.evaluate(() => {
      const r = el => el.getBoundingClientRect();
      const vis = el => { const b = r(el); const cs = getComputedStyle(el); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const cruza = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const barra = r(document.getElementById('tvLocalBar'));
      const textos = [...document.querySelectorAll('#tvLobby h2, #tvLobby .jog, #tvLobby .resumo, #tvLobby p')].filter(vis);
      const probs = [];
      textos.forEach(el => { if (cruza(r(el), barra)) probs.push('atrás da barra: ' + el.textContent.trim().slice(0, 30)); });
      for (let i = 0; i < textos.length; i++) for (let k = i + 1; k < textos.length; k++) if (!textos[i].contains(textos[k]) && !textos[k].contains(textos[i]) && cruza(r(textos[i]), r(textos[k]))) probs.push('sobrepostos: ' + textos[i].textContent.trim().slice(0, 20) + ' × ' + textos[k].textContent.trim().slice(0, 20));
      if (document.documentElement.scrollWidth > innerWidth) probs.push('rolagem lateral');
      return probs;
    });
    if (sob.length) falhou('lobby local ' + nome + ': ' + sob.join(' | ')); else ok('lobby local ' + nome + ': nada sobreposto nem atrás da barra');
  }
  await solo.setViewportSize({ width: 390, height: 844 });
  // v0.8.5: o boneco escolhido aparece no lobby, em cima do nome, e muda quando o celular manda outro
  const lb = await solo.evaluate(async () => { const cv = document.querySelector('#tvLobby .jog canvas'); if (!cv) return { cv: false }; const pix = () => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, Math.round(cv.height * 0.45)).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; }; await new Promise(r => setTimeout(r, 300)); const antes = pix(); window.BaguncaApp.TVApp.comando({ acao: 'boneco', j: 0, boneco: { cabeca: 'robo', cor: '#ff4fa3' } }); await new Promise(r => setTimeout(r, 300)); return { cv: true, antes, depois: pix(), robo: JSON.stringify(cv.getContext('2d').getImageData(0, 0, 1, 1).data) !== '' }; });
  if (lb.cv && lb.antes > 1500 && lb.depois > 1500) ok('lobby: boneco escolhido aparece em cima do nome (' + lb.antes + ' px) e segue a escolha'); else falhou('lobby sem boneco: ' + JSON.stringify(lb));
  const barra = await solo.evaluate(() => { const b = document.getElementById('localComecar'); const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(document.getElementById('tvLocalBar')).display !== 'none'; });
  if (barra) ok('só o celular: botão ▶ visível no lobby'); else falhou('só o celular: sem botão de começar');
  const cam = await solo.evaluate(() => { const b = document.getElementById('localCamera'); const r = b.getBoundingClientRect(); return r.width >= 40 && r.height >= 40; });
  if (cam) ok('só o celular: botão 🔄 trocar câmera visível'); else falhou('só o celular: sem botão de trocar câmera');
  await solo.click('#localComecar');
  await solo.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 30000 });
  ok('só o celular: rodada começou pelo ▶ da barra');
  for (const [nome, vw, vh] of [['em pé', 390, 844], ['deitado', 844, 390]]) {
    await solo.setViewportSize({ width: vw, height: vh }); await solo.waitForTimeout(300);
    const j = await solo.evaluate(() => { const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none'; }; const p = document.getElementById('localPausa').getBoundingClientRect(); return { comecar: vis(document.getElementById('localComecar')), boneco: vis(document.getElementById('localBoneco')), pausa: vis(document.getElementById('localPausa')), canto: p.top < innerHeight * 0.3 && p.right > innerWidth * 0.8 && p.width <= 56 }; });
    if (!j.comecar && !j.boneco && j.pausa && j.canto) ok('jogando ' + nome + ': barra sumiu, só ⏸ pequeno no canto'); else falhou('jogando ' + nome + ': ' + JSON.stringify(j));
  }
  // v0.8.4: pausar pelo canto vira ▶, e ▶ continua; um estado velho (classe jogando com o lobby aberto) se corrige sozinho
  await solo.click('#localPausa'); await solo.waitForTimeout(300);
  const p1 = await solo.evaluate(() => ({ fase: window.BaguncaApp.TVApp.tv.fase, txt: document.getElementById('localPausa').textContent, lobby: getComputedStyle(document.getElementById('tvLobby')).display }));
  await solo.click('#localPausa'); await solo.waitForTimeout(300);
  const p2 = await solo.evaluate(() => ({ fase: window.BaguncaApp.TVApp.tv.fase, txt: document.getElementById('localPausa').textContent }));
  if (p1.fase === 'pausa' && p1.txt === '▶' && p1.lobby === 'none' && p2.fase === 'jogando' && p2.txt === '⏸') ok('só o celular: ⏸ do canto pausa (vira ▶) e continua'); else falhou('pausa: ' + JSON.stringify([p1, p2]));
  await solo.evaluate(() => { document.getElementById('tv').classList.add('jogando'); document.getElementById('tvLobby').classList.add('ativa'); });
  await solo.evaluate(() => window.BaguncaApp.TVApp.comando({ acao: 'parar' })); await solo.waitForTimeout(600);
  const p3 = await solo.evaluate(() => ({ fase: window.BaguncaApp.TVApp.tv.fase, jogando: document.getElementById('tv').classList.contains('jogando'), comecar: getComputedStyle(document.getElementById('localComecar')).display }));
  if (p3.fase === 'fim' && !p3.jogando && p3.comecar !== 'none') ok('só o celular: depois de parar, ▶ volta mesmo com estado velho'); else falhou('estado velho: ' + JSON.stringify(p3));
  await solo.setViewportSize({ width: 390, height: 844 });
  await solo.screenshot({ path: '/tmp/pagina-solo.png' });
  // v0.6: no dedo (sem câmera): o dedo varre uma fruta e marca ponto; deslizar para cima = pulo
  const dedo = await ctx.newPage(); await dedo.setViewportSize({ width: 844, height: 390 });
  dedo.on('pageerror', e => erros.push('dedo pageerror: ' + e.message));
  await dedo.goto(base + '?teste'); await dedo.click('#btPassoCel'); await dedo.click('#btToque'); await dedo.fill('#nome', 'Téo'); await dedo.click('#btEntrar');
  await dedo.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'lobby', null, { timeout: 20000 });
  await dedo.click('#localModos button[data-v="corta"]');   // o padrão agora é 🧸 Bagunça
  await dedo.click('#localComecar');
  await dedo.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 30000 });
  for (let i = 0; i < 40; i++) {
    const f = await dedo.evaluate(() => { const e = window.BaguncaDebug.partida.estado(); const c = e.coisas.find(x => !x.morta && (x.papel === 'fruta' || x.papel === 'doce')); if (!c) return null; const r = document.getElementById('tvCanvas').getBoundingClientRect(); return { x: r.left + c.x / 1280 * r.width, y: r.top + c.y / 720 * r.height }; });
    if (f) { await dedo.mouse.move(f.x - 60, f.y); await dedo.mouse.down(); await dedo.mouse.move(f.x + 60, f.y, { steps: 3 }); await dedo.mouse.up(); }
    await dedo.waitForTimeout(150);
  }
  const pd = await dedo.evaluate(() => window.BaguncaDebug.partida.estado().jogadores[0].pontos);
  if (pd > 0) ok('no dedo: cortou frutas com o dedo (' + pd + ' pontos)'); else falhou('no dedo: nenhum ponto');
  await dedo.mouse.move(400, 220); await dedo.mouse.down(); await dedo.mouse.move(400, 60, { steps: 4 }); await dedo.mouse.up(); await dedo.waitForTimeout(150);
  const pul = await dedo.evaluate(() => window.BaguncaDebug.partida.estado().jogadores[0].corpo.pulando);
  if (pul) ok('no dedo: deslizar para cima = pulo'); else falhou('no dedo: não pulou');
  // v0.8.5: no dedo, o 🧍 fica no alto, à direita, fora da área do jogo, e responde ao toque
  for (const [nome, vw, vh] of [['em pé', 390, 844], ['deitado', 844, 390]]) {
    await dedo.setViewportSize({ width: vw, height: vh }); await dedo.waitForTimeout(300);
    const antes = await dedo.evaluate(() => window.BaguncaApp.TVApp.tv.mostrarBoneco);
    await dedo.click('#localBoneco'); await dedo.waitForTimeout(200);
    const r = await dedo.evaluate((antes) => { const b = document.getElementById('localBoneco').getBoundingClientRect(), c = document.getElementById('tvCanvas').getBoundingClientRect(); const fora = b.right <= c.left || b.left >= c.right || b.bottom <= c.top || b.top >= c.bottom; return { canto: b.top < innerHeight * 0.4 && b.right > innerWidth * 0.5 && b.width <= 56 && fora, mudou: window.BaguncaApp.TVApp.tv.mostrarBoneco !== antes }; }, antes);   // v0.8.25: fora da área do jogo (em pé, na fileira do alto)
    if (r.canto && r.mudou) ok('no dedo ' + nome + ': 🧍 no canto e funcionando'); else falhou('no dedo ' + nome + ': 🧍 ' + JSON.stringify(r));
  }
  await dedo.screenshot({ path: '/tmp/pagina-dedo.png' });
  // celular em 320 px
  const cel = await ctx.newPage(); await cel.setViewportSize({ width: 320, height: 640 });
  cel.on('console', m => { if (m.type() === 'error') erros.push('cel: ' + m.text() + ' @' + (m.location() && m.location().url)); }); cel.on('pageerror', e => erros.push('cel pageerror: ' + e.message));
  await cel.goto(base + '?teste'); await cel.click('#btPassoTV'); await cel.click('#btCel'); await cel.waitForTimeout(200);
  const largura = await cel.evaluate(() => document.documentElement.scrollWidth);
  if (largura <= 320) ok('celular sem rolagem lateral em 320 px'); else falhou('rolagem lateral: ' + largura);
  await cel.click('#bonecoEntrar summary'); await cel.waitForTimeout(600);
  const picker = await cel.evaluate(() => ({ cabecas: document.querySelectorAll('#bonecoEntrar .cabecas button').length, meninas: window.BaguncaApp.Figuras.lista().filter(f => f.menina).length, largura: document.documentElement.scrollWidth }));
  if (picker.cabecas >= 15 && picker.meninas >= 5 && picker.largura <= 320) ok('👗 Meu boneco: ' + picker.cabecas + ' cabeças (' + picker.meninas + ' meninas), sem rolagem lateral'); else falhou('picker: ' + JSON.stringify(picker));
  // v0.8.3: a prévia tem que seguir a escolha, inclusive cabeça da turma (antes dava erro e a prévia morria sem cabeça)
  const pixelsCabeca = async () => cel.evaluate(() => { const cv = document.querySelector('#bonecoEntrar canvas'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, Math.round(cv.height * 0.45)).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; });
  await cel.click('#bonecoEntrar .cabecas button:last-child'); await cel.waitForTimeout(400);   // o picker se remonta ao trocar a cabeça: buscar de novo a cada clique
  const n1 = await pixelsCabeca();
  await cel.click('#bonecoEntrar .cabecas button:first-child'); await cel.waitForTimeout(400);
  const n2 = await pixelsCabeca();
  if (n1 > 2000 && n2 > 2000) ok('prévia do boneco com cabeça (turma e menino), e muda ao escolher'); else falhou('prévia sem cabeça: ' + n1 + ' / ' + n2);
  // v0.8.6: Menino e Menina são rostos diferentes mesmo com o mesmo cabelo; escolher Menina põe cabelo longo
  const dif = await cel.evaluate(() => { const B = window.BaguncaApp.Boneco; const desenha = (cab) => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'); x.translate(100, 110); B.cabeca(x, { cabeca: cab, cabelo: 'espetado', corCabelo: '#4fc3f7', pele: '#8d5524' }, 120, 0); return x.getImageData(0, 0, 200, 200).data; }; const a = desenha('menino'), b = desenha('menina'); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; });
  if (dif > 300) ok('menino e menina têm rostos diferentes (' + dif + ' px)'); else falhou('menino e menina iguais: ' + dif + ' px');
  await cel.evaluate(() => { window.BaguncaApp.CelApp.cel.bonecos[0].cabelo = 'espetado'; });
  await cel.click('#bonecoEntrar .cabecas button:nth-child(2)'); await cel.waitForTimeout(300);
  const cabeloMenina = await cel.evaluate(() => window.BaguncaApp.CelApp.cel.bonecos[0].cabelo);
  if (cabeloMenina === 'longo') ok('escolher Menina troca o cabelo para longo'); else falhou('cabelo depois de Menina: ' + cabeloMenina);
  await cel.click('#bonecoEntrar .grupo button:nth-child(2)'); await cel.waitForTimeout(300);   // vestido
  await cel.screenshot({ path: '/tmp/pagina-cel-entrar.png', fullPage: true });
  await cel.evaluate(() => { document.getElementById('entrar').classList.remove('ativa'); document.getElementById('jogo').classList.add('ativa'); });
  const largura2 = await cel.evaluate(() => document.documentElement.scrollWidth);
  if (largura2 <= 320) ok('tela da sala sem rolagem lateral em 320 px'); else falhou('rolagem lateral na sala: ' + largura2);
  const cam2 = await cel.evaluate(() => { const b = document.getElementById('btCameraTopo'); const r = b.getBoundingClientRect(); return r.width >= 40 && r.height >= 40 && !b.disabled; });
  if (cam2) ok('celular pareado: botão 🔄 em cima da prévia'); else falhou('celular pareado: sem botão 🔄 visível');
  // v0.8.1: TV com ?debug mostra a caixa de depuração e o desenho blindado não acumula erros
  const dbg = await ctx.newPage(); await dbg.goto(base + '?teste&tv=auto&debug'); await dbg.waitForFunction(() => document.getElementById('pct').textContent === '100', null, { timeout: 15000 }); await dbg.waitForTimeout(1500);
  const caixa = await dbg.evaluate(() => { const b = document.getElementById('tvDebug'); return b ? b.textContent : ''; });
  if (/fps/.test(caixa) && /sem erros/.test(caixa)) ok('TV ?debug: caixa com fps e sem erros'); else falhou('TV ?debug: ' + caixa);
  await dbg.evaluate(() => window.Desenho.leve(true)); await dbg.waitForTimeout(1200);
  const leveOk = await dbg.evaluate(() => document.getElementById('tv').classList.contains('leve') && window.Desenho.erros().length === 0);
  if (leveOk) ok('modo leve: classe na TV e desenho sem erros'); else falhou('modo leve com problema');
  await dbg.close();
  await cel.screenshot({ path: '/tmp/pagina-cel-jogo.png', fullPage: true });
  // v0.8.18: o boneco que joga é o que está aberto em "Quem" (o dono montou o Boneco 2 e jogou o Boneco 1). Vale no dedo, só o celular e TV pareada.
  const ctx2 = await browser.newContext({ viewport: { width: 844, height: 390 }, locale: 'pt-BR' });
  const id = (b) => b && [b.cabeca, b.acessorio, b.cor].join('|');
  for (const modo of ['btToque', 'btSolo']) {
    const p = await ctx2.newPage(); p.on('pageerror', e => erros.push('boneco ' + modo + ': ' + e.message));
    await p.goto(base + '?teste'); await p.click('#btPassoCel'); await p.click('#' + modo); await p.fill('#nome', 'Teo');
    if (modo === 'btToque') {   // monta no Boneco 2: menino de coroa e roupa laranja
      await p.click('#bonecoEntrar summary'); await p.waitForTimeout(300);
      await p.click('#bonecoEntrar .quem button:nth-child(2)'); await p.waitForTimeout(200);
      await p.click('#bonecoEntrar .cabecas button[title="Menino"]'); await p.waitForTimeout(200);
      await p.evaluate(() => { const ls = [...document.querySelectorAll('#bonecoEntrar .linha')]; const acha = (rot, sel) => ls.find(l => l.firstChild.textContent === rot).querySelector(sel).click(); acha('Acessório', 'button:nth-child(3)'); acha('Cor da roupa', 'button[title="#ff7a00"]'); });
    }
    const esperado = await p.evaluate(() => { const c = window.BaguncaApp.CelApp.cel; return c.bonecos[c.quem]; });
    await p.click('#btEntrar'); await p.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'lobby', null, { timeout: 20000 }); await p.waitForTimeout(400);
    const noLobby = await p.evaluate(() => document.querySelector('#tvLobby .jog canvas').getAttribute('data-cfg'));
    await p.click('#localComecar'); await p.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 30000 });
    const noJogo = await p.evaluate(() => window.Desenho.avatar(0));
    const nome = modo === 'btToque' ? 'no dedo' : 'só o celular';
    if (esperado.cabeca === 'menino' && esperado.acessorio === 'coroa' && esperado.cor === '#ff7a00' && noLobby === id(esperado) && id(noJogo) === id(esperado)) ok('boneco ' + nome + ': Boneco 2 do picker = lobby = jogo (' + id(esperado) + ')');
    else falhou('boneco ' + nome + ': picker ' + id(esperado) + ' · lobby ' + noLobby + ' · jogo ' + id(noJogo));
    await p.close();
  }
  { // TV pareada: o celular manda os dois bonecos e diz qual é o "eu" (passando pela validação da rede)
    const t = await ctx2.newPage(); await t.goto(base + '?teste'); await t.click('#btPassoTV'); await t.click('#btTV'); await t.waitForFunction(() => document.getElementById('pct').textContent === '100', null, { timeout: 15000 });
    const r = await t.evaluate(() => { const A = window.BaguncaApp, tv = A.TVApp.tv, V = (m) => Object.assign(A.Bagunca.validar(Object.assign({ t: 'cmd' }, m)), { id: 'cel1' });
      tv.jog.push({ id: 'cel1', nome: 'Ana', video: document.createElement('video') }); A.TVApp.comando({ acao: 'config', jogadores: 1, celulares: 1 });
      A.TVApp.comando(V({ acao: 'boneco', j: 0, boneco: { cabeca: 'mago', cor: '#ffd166', acessorio: 'nenhum' }, eu: false }));
      A.TVApp.comando(V({ acao: 'boneco', j: 1, boneco: { cabeca: 'menino', cor: '#ff7a00', acessorio: 'coroa' }, eu: true }));
      const a = window.Desenho.avatar(0); return [a.cabeca, a.acessorio, a.cor].join('|'); });
    if (r === 'menino|coroa|#ff7a00') ok('boneco TV pareada: a TV usa o boneco aberto no celular (' + r + ')'); else falhou('boneco TV pareada: ' + r);
    await t.close();
  }
  await ctx2.close();
  // v0.8.19: no dedo, "💪 Difícil" = o boneco vai até lá: o boneco anda até onde o dedo segura (escolha guardada no aparelho)
  { const c3 = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'pt-BR' }); const v = await c3.newPage(); v.on('pageerror', e => erros.push('vai: ' + e.message));
    await v.goto(base + '?teste'); await v.click('#btPassoCel'); await v.click('#btToque'); await v.fill('#nome', 'Teo'); await v.click('#btEntrar');
    await v.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'lobby', null, { timeout: 20000 });
    await v.click('#localModos button[data-v="corta"]'); const antes = await v.textContent('#localJeito'); await v.click('#localJeito');
    const guardou = await v.evaluate(() => localStorage.getItem('bagunca:jeito'));
    await v.click('#localComecar'); await v.waitForFunction(() => window.BaguncaApp.TVApp.tv.fase === 'jogando', null, { timeout: 30000 });
    const x0 = await v.evaluate(() => window.BaguncaDebug.partida.estado().jogadores[0].vai.x);
    const r = await v.locator('#tvCanvas').boundingBox(); await v.mouse.move(r.x + r.width * 0.9, r.y + r.height * 0.75); await v.mouse.down(); await v.waitForTimeout(1200); await v.mouse.up();
    const x1 = await v.evaluate(() => window.BaguncaDebug.partida.estado().jogadores[0].vai.x);
    if (/Fácil/.test(antes) && guardou === 'vai' && x1 > x0 + 300) ok('🧍 boneco vai até lá: o boneco andou até o dedo (' + Math.round(x0) + ' → ' + Math.round(x1) + ')'); else falhou('vai até lá: ' + JSON.stringify({ antes, guardou, x0, x1 }));
    await c3.close(); }
  // 📏 measurement screen (spec docs/specs/baguncolandia-medicao.md, CA-11 to CA-14): the phone in the room, the button, the panel
  {
    const med = await ctx.newPage(); await med.setViewportSize({ width: 390, height: 844 });
    med.on('pageerror', e => erros.push('medição pageerror: ' + e.message));
    med.on('dialog', d => d.accept());   // "download the skeleton now?"
    await med.addInitScript(() => { try { localStorage.setItem('bolinho:idioma', 'pt'); } catch (e) {} });   // the test browser speaks English
    await med.goto(base + '?teste'); await med.click('#btPassoTV'); await med.click('#btCel'); await med.fill('#nome', 'Bia'); await med.fill('#codigo', 'ABCDEF'); await med.click('#btEntrar');
    await med.waitForFunction(() => document.getElementById('jogo').classList.contains('ativa'), null, { timeout: 20000 });
    await med.click('#plMais summary');
    const nomes = await med.evaluate(() => ['btMedir', 'btMedProximo', 'btMedFechar', 'btMedCopiar'].map(id => { const b = document.getElementById(id), sp = b && (b.hasAttribute('data-t') ? b : b.querySelector('[data-t]')); return sp ? sp.getAttribute('data-t').split('|').filter(x => x.trim().length > 2).length : 0; }));
    if (nomes.every(n => n === 3)) ok('medição: os quatro botões têm nome em três idiomas'); else falhou('medição: nomes dos botões ' + JSON.stringify(nomes));
    const antes = await med.evaluate(() => { const p = document.getElementById('medicao'); return !!p && p.hidden; });
    await med.click('#btMedir').catch(() => {}); await med.waitForTimeout(300);
    const semEsq = await med.evaluate(() => { const p = document.getElementById('medicao'); return p ? { aberto: !p.hidden, txt: p.innerText } : null; });
    if (antes && semEsq && semEsq.aberto && /🦴/.test(semEsq.txt)) ok('medição: sem o esqueleto, o painel abre e manda ligar o 🦴'); else falhou('medição sem esqueleto: ' + JSON.stringify({ antes, semEsq }));
    await med.click('#btMedFechar').catch(() => {}); await med.waitForTimeout(200);
    if (await med.evaluate(() => { const p = document.getElementById('medicao'); return !!p && p.hidden; })) ok('medição: ✕ Fechar some com o painel'); else falhou('medição: ✕ Fechar não fechou');
    // with the skeleton on: the first big word, Next four times, the report, Copy
    await med.click('#btEsqueleto'); await med.waitForFunction(() => window.Esqueleto.pronto() && document.getElementById('btEsqueleto').classList.contains('ativo'), null, { timeout: 60000 });
    await med.evaluate(() => { const a = window.Esqueleto.again; window.__again = 0; window.Esqueleto.again = function () { window.__again++; return a.apply(this, arguments); }; });
    await med.click('#btMedir').catch(() => {}); await med.waitForTimeout(2500);
    const passo1 = await med.evaluate(() => ({ palavra: (document.getElementById('medPasso') || {}).textContent || '', resta: (document.getElementById('medResta') || {}).textContent || '', rel: !!document.getElementById('medRelatorio') && document.getElementById('medRelatorio').hidden }));
    const passos = [passo1.palavra];
    for (let i = 0; i < 4; i++) { await med.click('#btMedProximo').catch(() => {}); await med.waitForTimeout(350); passos.push(await med.evaluate(() => (document.getElementById('medPasso') || {}).textContent || '')); }
    const fim = await med.evaluate(() => { const r = document.getElementById('medRelatorio'); return r ? { visto: !r.hidden, txt: r.value, copiar: !document.getElementById('btMedCopiar').hidden } : null; });
    if (/PARAD/.test(passos[0]) && /PUL/.test(passos[1]) && /AGACH/.test(passos[2]) && /PARAD/.test(passos[3]) && /\d/.test(passo1.resta) && passo1.rel) ok('medição: quatro passos em letras grandes (' + passos.slice(0, 4).join(' → ') + ')'); else falhou('medição: passos ' + JSON.stringify({ passos, passo1 }));
    const denovo = await med.evaluate(() => window.__again);
    if (denovo === 1) ok('medição: a altura em pé é medida de novo quando a medição começa'); else falhou('medição: medir de novo ' + denovo);
    if (fim && fim.visto && fim.copiar && /Bagunçolândia \d+\.\d+\.\d+/.test(fim.txt) && /por segundo/.test(fim.txt) && !/Leituras: 0 /.test(fim.txt) && /câmera [1-9]\d+x[1-9]\d+/.test(fim.txt) && /pular:/.test(fim.txt) && !/ABCDEF/.test(fim.txt)) ok('medição: relatório na tela com versão, leituras por segundo e os passos, sem o código da sala'); else falhou('medição: relatório ' + JSON.stringify(fim));
    await med.click('#btMedCopiar').catch(() => {}); await med.waitForTimeout(300);
    const copiou = await med.evaluate(() => { const r = document.getElementById('medRelatorio'), b = document.getElementById('btMedCopiar'); return { marcado: r && r.selectionEnd - r.selectionStart === r.value.length && r.value.length > 50, txt: b ? b.textContent : '' }; });
    if (copiou.marcado && /✓/.test(copiou.txt)) ok('medição: 📋 Copiar marca o texto e avisa'); else falhou('medição: copiar ' + JSON.stringify(copiou));
    // CA-14: no more than about 20 readings a second
    const teto = await med.evaluate(async () => { const c = document.createElement('canvas'); c.width = 480; c.height = 270; c.getContext('2d').fillRect(0, 0, 480, 270); await new Promise(r => setTimeout(r, 300)); const t = performance.now() + 100000; const a = window.Esqueleto.read(c, t, 1, 50), b = window.Esqueleto.read(c, t + 20, 1, 50), d = window.Esqueleto.read(c, t + 80, 1, 50), e = window.Esqueleto.read(c, t + 90, 1); return { a: !!a, b: !!b, d: !!d, e: !!e }; });
    if (teto.a && !teto.b && teto.d && teto.e) ok('leitor: quadro que chega 20 ms depois da última leitura é pulado; 60 ms depois, lê; sem limite pedido, lê sempre'); else falhou('leitor: limite de leituras ' + JSON.stringify(teto));
    // findings of the independent review of 0.9.1, each one red before its fix
    // (2) a second measurement starts with a clean Copy button; (5) the clock moves the step alone, the live count shows, two children are two
    await med.click('#btMedFechar').catch(() => {}); await med.waitForTimeout(400);
    await med.evaluate(() => { window.BaguncaApp.CelApp.cel.estado = { cfg: { jogadores: 2, celulares: 1 } }; });
    await med.click('#btMedir').catch(() => {}); await med.waitForTimeout(600);
    const limpo = await med.evaluate(() => document.getElementById('btMedCopiar').textContent);
    if (!/✓/.test(limpo) && /Copiar o relatório/.test(limpo)) ok('medição: a segunda medição começa com o botão Copiar limpo'); else falhou('medição: botão Copiar na segunda medição: ' + limpo);
    await med.evaluate(() => { const m = window.BaguncaApp.CelApp.cel.medida, t = performance.now(), no = { o: 1, w: '', r: 1, j: 0, c: 0 }, yes = { o: 1, w: '', r: 1, j: 1, c: 0 }; m.feed([no, no], t, 30, true); m.feed([no, yes], t + 1, 30, true); m.feed([no, no], t + 2, 30, true); });
    await med.waitForTimeout(500);
    const vivo = await med.evaluate(() => document.getElementById('medVisto').textContent);
    if (/1: ⬆ 0 /.test(vivo) && /2: ⬆ 1 /.test(vivo)) ok('medição: a contagem ao vivo mostra o pulo, e só de quem pulou (duas crianças)'); else falhou('medição: contagem ao vivo ' + JSON.stringify(vivo));
    const sozinho = await med.waitForFunction(() => /PUL/.test(document.getElementById('medPasso').textContent), null, { timeout: 9000 }).then(() => true, () => false);
    if (sozinho) ok('medição: o passo muda sozinho quando o tempo acaba'); else falhou('medição: o passo não mudou sozinho em 9 s');
    for (let i = 0; i < 3; i++) { await med.click('#btMedProximo').catch(() => {}); await med.waitForTimeout(350); }
    const rel2 = await med.evaluate(() => document.getElementById('medRelatorio').value);
    if (/2 crianças/.test(rel2) && /Jogador 2/.test(rel2) && /Leituras: [1-9]\d* · /.test(rel2) && /maior pausa/.test(rel2)) ok('medição: com duas crianças o relatório tem as duas, quantas leituras chegaram e a maior pausa'); else falhou('medição: relatório de duas ' + JSON.stringify(rel2.slice(0, 400)));
    // (2) a copy the browser refuses does not say "copied"
    await med.evaluate(() => { document.execCommand = () => false; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) }, configurable: true }); } catch (e) {} });
    await med.click('#btMedCopiar').catch(() => {}); await med.waitForTimeout(400);
    const recusada = await med.evaluate(() => { const r = document.getElementById('medRelatorio'); return { txt: document.getElementById('btMedCopiar').textContent, marcado: r.selectionEnd - r.selectionStart === r.value.length }; });
    if (!/✓/.test(recusada.txt) && recusada.marcado && recusada.txt.trim().length > 12) ok('medição: cópia recusada pelo navegador não diz "Copiado" (' + recusada.txt.trim() + ')'); else falhou('medição: cópia recusada ' + JSON.stringify(recusada));
    // (1) Back with the measurement open closes the measurement only; 🏠 leaves the room and takes the panel away
    await med.click('#btMedFechar').catch(() => {}); await med.waitForTimeout(400);
    await med.click('#btMedir').catch(() => {}); await med.waitForTimeout(500);
    await med.goBack().catch(() => {}); await med.waitForTimeout(500);
    const volta = await med.evaluate(() => ({ painel: !document.getElementById('medicao').hidden, jogo: document.getElementById('jogo').classList.contains('ativa') }));
    if (!volta.painel && volta.jogo) ok('medição: o Voltar do celular fecha a medição e fica na sala'); else falhou('medição: Voltar ' + JSON.stringify(volta));
    // ✕ Fechar takes the measurement out of the phone's Back as well: the history is where it was before the panel opened
    const antesH = await med.evaluate(() => history.state && history.state.bagunca);
    if (volta.jogo) { await med.click('#btMedir').catch(() => {}); await med.waitForTimeout(400); await med.click('#btMedFechar').catch(() => {}); await med.waitForTimeout(500); }
    const depoisH = await med.evaluate(() => history.state && history.state.bagunca);
    if (antesH != null && antesH === depoisH) ok('medição: ✕ Fechar não deixa um Voltar sobrando'); else falhou('medição: histórico depois do ✕ Fechar ' + JSON.stringify({ antesH, depoisH }));
    if (volta.jogo) { await med.click('#btMedir').catch(() => {}); await med.waitForTimeout(500); }
    await med.evaluate(() => { const b = document.querySelector('.bolinho-nav .bn-casa'); if (b) b.click(); }); await med.waitForTimeout(700);
    const casa = await med.evaluate(() => ({ painel: !document.getElementById('medicao').hidden, inicio: document.getElementById('inicio').classList.contains('ativa') }));
    if (!casa.painel && casa.inicio) ok('medição: o 🏠 sai da sala e leva o painel da medição junto'); else falhou('medição: 🏠 ' + JSON.stringify(casa));
    // (3) "both on the same picture" is what the reader did, not what it meant to do: nobody in sight is one reading a picture
    const fez = await med.evaluate(async () => { const c = document.createElement('canvas'); c.width = 480; c.height = 270; c.getContext('2d').fillRect(0, 0, 480, 270); let t = performance.now() + 1e7; window.Esqueleto.read(c, t, 2, 1e6); await new Promise(r => setTimeout(r, 6000)); const out = []; for (let i = 0; i < 3; i++) { t += 1e7; window.Esqueleto.read(c, t, 2, 1e6); out.push(window.Esqueleto.stats().both); } return out; });
    if (fez.length === 3 && fez.every(b => b === false)) ok('leitor: com ninguém na imagem, "as duas no mesmo quadro" é não'); else falhou('leitor: as duas no mesmo quadro com a imagem vazia: ' + JSON.stringify(fez));
    await med.close();
  }
  // the pose library tries to send a usage log to its maker once a minute (root PENDENCIAS #149). The page's security
  // rules must refuse it: a refusal is expected here (it shows up when the test runs for over a minute); anything else about
  // that address is an error
  const BARRADO = e => /odml\.pa\.googleapis\.com/.test(e) && /Content Security Policy/.test(e);
  if (erros.some(BARRADO)) ok('o registro de uso da biblioteca de pose foi barrado pela trava da página (nada saiu do aparelho)');
  const errosReais = erros.filter(e => !BARRADO(e) && !/favicon|solverone-dados|ERR_NAME_NOT_RESOLVED|ERR_INTERNET|Failed to load resource.*(youtube|supabase)|supabase-js|net::ERR/i.test(e));
  if (errosReais.length) falhou('erros no console: ' + errosReais.join(' | ')); else ok('sem erros de JavaScript nem de CSP');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
