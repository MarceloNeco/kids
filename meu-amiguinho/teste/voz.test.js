// Voz de menininha ou de menininho (dono, 22/Nov/2026: a filha fez uma ursinha menina e a voz saiu de homem).
// No Chromium (Playwright), com um speechSynthesis de mentira que tem uma voz feminina e uma masculina por idioma:
// menininha = voz feminina e tom agudo; menininho = voz masculina com tom de criança; o padrão vem do bichinho; a escolha
// fica guardada (rascunho e coleção); com uma voz só no aparelho, o tom diferencia.
// Desde 25/Dez/2026 as frases prontas são gravações (docs/specs/amiguinho-vozes.md). Os testes da voz do aparelho usam o
// servidor SEM as gravações (/kids/): a gravação não chega e a voz do aparelho fala no lugar (CA-4). Os das gravações usam
// o endereço que as entrega (/com-vozes/kids/).
// Rodar da raiz do repositório kids: node --test meu-amiguinho/teste/voz.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const D = require('../dados.js');
const R = require('../regras.js');

const raiz = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); const recorded = p.startsWith('/com-vozes/'); if (recorded) p = p.slice(10); if (!p.startsWith('/kids/')) { res.writeHead(404); res.end(); return; }
  p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || /\.mp3$/.test(f) || (/\.bin$/.test(f) && !recorded) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
let browser, base;
test.before(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port + '/kids/meu-amiguinho/';
  browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); server.close(); });

// speechSynthesis de mentira: guarda cada fala (texto, voz, tom) em window.__falas
function vozesDeMentira(lista) {
  const vozes = lista.map((v) => Object.assign({ localService: true, default: false, voiceURI: v.name }, v));
  window.__falas = [];
  class Fala { constructor(t) { this.text = t; this.voice = null; this.pitch = 1; this.rate = 1; this.volume = 1; this.lang = ''; } }
  window.SpeechSynthesisUtterance = Fala;
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => vozes, cancel: () => {}, speaking: false, addEventListener: () => {},
    speak: (u) => { window.__falas.push({ texto: u.text, voz: u.voice && u.voice.name, tom: u.pitch, lang: u.lang }); setTimeout(() => u.onend && u.onend(), 10); }
  } });
}
const DUAS = [{ name: 'Microsoft Daniel - Portuguese (Brazil)', lang: 'pt-BR' }, { name: 'Microsoft Francisca Online - Portuguese (Brazil)', lang: 'pt-BR' },
  { name: 'Google US English Male', lang: 'en-US' }, { name: 'Samantha', lang: 'en-US' }, { name: 'Jorge', lang: 'es-ES' }, { name: 'Mónica', lang: 'es-ES' }];

async function abrir(lang, vozes, recorded) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript((l) => { localStorage.setItem('bolinho:idioma', l); }, lang);
  await ctx.addInitScript(vozesDeMentira, vozes);
  await ctx.addInitScript(() => {   // toda gravação que começa e que para
    window.__started = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function () { window.__started.push(this); return start.apply(this, arguments); }; P.stop = function () { this.stopped = true; return stop.apply(this, arguments); };

    window.__which = async (lang) => {   // o nome da última gravação tocada: compara o som com o de cada uma
      const last = window.__started[window.__started.length - 1].buffer, sum = (b) => { let s = 0; const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 7) s += Math.abs(d[i]); return b.length + ':' + s.toFixed(3); };
      const c = new OfflineAudioContext(1, 1, last.sampleRate), list = (await (await fetch('vozes/' + 'lista.json')).json()).arquivos, packs = {}, found = [];
      for (const w of ['fina', 'grossa', 'devagar']) packs[w] = await (await fetch('vozes/' + lang + '-' + w + '.bin')).arrayBuffer();
      for (const n in list) if (n.startsWith(lang + '/')) if (sum(await c.decodeAudioData(packs[n.slice(5).split('-')[0]].slice(list[n][0], list[n][0] + list[n][1]))) === sum(last)) found.push(n);
      return found.join();
    };
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(), erros = [];
  pg.on('pageerror', (e) => erros.push('pageerror: ' + e.message));
  await pg.goto((recorded ? base.replace('/kids/', '/com-vozes/kids/') : base) + '?teste');
  await pg.waitForFunction(() => window.AmiguinhoDebug && AmiguinhoDebug.pronto, null, { timeout: 20000 });
  pg.erros = erros; pg.ctx = ctx;
  return pg;
}
// toca num botão e espera a fala nova da voz do aparelho
async function toca(pg, sel) { const n = await pg.evaluate(() => window.__falas.length); await pg.click(sel); await pg.waitForFunction((k) => window.__falas.length > k, n, { timeout: 5000 }); }
const ultima = (pg) => pg.evaluate(() => window.__falas[window.__falas.length - 1]);
async function etapaVoz(pg, bicho) {
  await pg.click('#btCriar'); await pg.waitForTimeout(150);
  if (bicho) await pg.click('#painel [data-base="' + bicho + '"]');
  for (let i = 0; i < 5; i++) { await pg.click('#btProximo'); await pg.waitForTimeout(80); }
}

test('regras: o padrão vem do bichinho (g da turma); a escolha vale e fica guardada; amiguinho antigo sem o campo usa o bichinho', () => {
  for (const b of D.BASES) assert.equal(R.genero(R.novo(b.id)), b.g === 'm' ? 'm' : 'f', b.id);
  const a = R.novo('urso'); a.genero = 'f';
  assert.equal(R.genero(a), 'f');
  assert.equal(R.validar(JSON.parse(JSON.stringify(a))).genero, 'f', 'guardado e lido de volta');
  assert.equal(R.genero(R.validar({ base: 'coelha' })), 'f');
  assert.equal(R.genero(R.validar({ base: 'urso', genero: 'x' })), 'm', 'valor estranho = o do bichinho');
});

for (const [lang, fem, masc, rotF, rotM] of [['pt', /Francisca/, /Daniel/, '♀ Menininha', '♂ Menininho'], ['en', /Samantha/, /Male/, '♀ Little girl', '♂ Little boy'], ['es', /Mónica/, /Jorge/, '♀ Niña', '♂ Niño']]) {
  test('voz ' + lang + ': ursinho começa menininho (voz masculina, tom de criança); ♀ troca para voz feminina aguda; ♂ volta', async () => {
    const pg = await abrir(lang, DUAS);
    try {
      await etapaVoz(pg);   // o urso é "m" na turma
      assert.equal(await pg.textContent('#painel [data-genero="f"]'), rotF);
      assert.equal(await pg.textContent('#painel [data-genero="m"]'), rotM);
      assert.equal(await pg.getAttribute('#painel [data-genero="m"]', 'aria-checked'), 'true', 'padrão do bichinho');
      await toca(pg, '#painel [data-pronta="abraco"]');
      let f = await ultima(pg); assert.match(f.voz, masc); assert.ok(f.tom >= 1 && f.tom <= 1.15, 'tom de menininho: ' + f.tom);
      await toca(pg, '#painel [data-genero="f"]');
      assert.equal((await pg.evaluate(() => AmiguinhoDebug.estado())).amigo.genero, 'f');
      assert.equal(await pg.getAttribute('#painel [data-genero="f"]', 'aria-checked'), 'true');
      f = await ultima(pg); assert.match(f.voz, fem); assert.ok(f.tom >= 1.3 && f.tom <= 1.5, 'tom de menininha: ' + f.tom);
      // "devagarinho" e "de urso" também seguem a menininha
      await toca(pg, '#painel [data-voz="devagar"]');
      f = await ultima(pg); assert.match(f.voz, fem); assert.ok(f.tom >= 1.2 && f.tom <= 1.5);
      await toca(pg, '#painel [data-voz="grossa"]');
      const urso = await ultima(pg); assert.match(urso.voz, fem, 'fala de urso de menininha');
      await toca(pg, '#painel [data-genero="m"]');
      const ursoM = await ultima(pg); assert.match(ursoM.voz, masc); assert.ok(ursoM.tom < urso.tom, 'fala de urso de menininho mais grossa');
      assert.deepEqual(pg.erros, []);
    } finally { await pg.ctx.close(); }
  });
}

test('coelhinha começa menininha; a escolha fica no rascunho e na coleção (e a frase escrita segue a voz)', async () => {
  const pg = await abrir('pt', DUAS);
  try {
    await etapaVoz(pg, 'coelha');
    assert.equal(await pg.getAttribute('#painel [data-genero="f"]', 'aria-checked'), 'true');
    await toca(pg, '#painel [data-genero="m"]');
    await pg.fill('#txtFrase', 'Oi, tudo bem?');
    await toca(pg, '#painel [data-ouvir]');
    const f = await ultima(pg); assert.equal(f.texto, 'Oi, tudo bem?'); assert.match(f.voz, /Daniel/);
    // recarrega: o rascunho lembra
    await pg.reload(); await pg.waitForFunction(() => window.AmiguinhoDebug && AmiguinhoDebug.pronto);
    await pg.click('#btContinuar'); await pg.waitForTimeout(150);
    assert.equal((await pg.evaluate(() => AmiguinhoDebug.estado())).amigo.genero, 'm');
    assert.equal(await pg.getAttribute('#painel [data-genero="m"]', 'aria-checked'), 'true');
    // Pronto: na coleção, o ❤ fala com a voz de menininho
    await pg.click('#btPronto');
    await pg.waitForFunction(() => AmiguinhoDebug.estado().tela === 'amigo', null, { timeout: 8000 });
    await toca(pg, '#btCoracao');
    assert.match((await ultima(pg)).voz, /Daniel/);
    const guardado = await pg.evaluate(() => JSON.parse(localStorage.getItem('bolinho:meu-amiguinho:colecao'))[0].genero);
    assert.equal(guardado, 'm');
    assert.deepEqual(pg.erros, []);
  } finally { await pg.ctx.close(); }
});

test('aparelho com uma voz só: o tom diferencia (menininha mais aguda)', async () => {
  const pg = await abrir('pt', [{ name: 'Google português do Brasil', lang: 'pt-BR' }]);
  try {
    await etapaVoz(pg);
    await toca(pg, '#painel [data-genero="m"]');
    const m = await ultima(pg);
    await toca(pg, '#painel [data-genero="f"]');
    const f = await ultima(pg);
    assert.equal(m.voz, f.voz);
    assert.ok(f.tom - m.tom >= 0.3, 'menininha ' + f.tom + ' × menininho ' + m.tom);
    assert.deepEqual(pg.erros, []);
  } finally { await pg.ctx.close(); }
});

/* ---------- gravações (docs/specs/amiguinho-vozes.md) ---------- */
for (const lang of ['pt', 'en', 'es']) test('CA-3 gravações ' + lang + ': cada gênero e cada jeito de falar toca o arquivo certo, e a voz do aparelho fica quieta; CA-7 frase escrita usa a do aparelho', async () => {
  const pg = await abrir(lang, DUAS, true);
  const plays = async (sel, file) => { const n = await pg.evaluate(() => window.__started.length); await pg.click(sel); await pg.waitForFunction((k) => window.__started.length > k, n, { timeout: 5000 }); assert.equal(await pg.evaluate((l) => window.__which(l), lang), lang + '/' + file); };
  try {
    await etapaVoz(pg);
    await plays('#painel [data-pronta="abraco"]', 'm/fina-abraco');
    await plays('#painel [data-voz="grossa"]', 'm/grossa-abraco');
    await plays('#painel [data-genero="f"]', 'f/grossa-abraco');
    await plays('#painel [data-voz="devagar"]', 'f/devagar-abraco');
    await plays('#painel [data-pronta="noite"]', 'f/devagar-noite');
    assert.equal(await pg.evaluate(() => window.__falas.length), 0, 'a voz do aparelho ficou quieta');
    await pg.waitForFunction(() => document.getElementById('fala').hidden, null, { timeout: 8000 });   // acabou de falar: o balão some
    await pg.fill('#txtFrase', 'Oi, tudo bem?'); await toca(pg, '#painel [data-ouvir]');
    const f = await ultima(pg); assert.equal(f.texto, 'Oi, tudo bem?'); assert.ok(f.tom <= 1.5);
    assert.deepEqual(pg.erros, []);
  } finally { await pg.ctx.close(); }
});
test('CA-5 gravações: com toques seguidos, só a última fala continua', async () => {
  const pg = await abrir('pt', DUAS, true);
  try {
    await etapaVoz(pg);
    for (const p of ['amigo', 'noite', 'teamo', 'amigo', 'noite']) await pg.click('#painel [data-pronta="' + p + '"]');
    await pg.waitForFunction(() => window.__started.length > 0, null, { timeout: 5000 }); await pg.waitForTimeout(400);
    assert.equal(await pg.evaluate(() => window.__started.filter((s) => !s.stopped).length), 1);
    assert.equal(await pg.isHidden('#fala'), false, 'o balão da última fala continua');
    assert.equal(await pg.evaluate(() => window.__falas.length), 0);
    assert.deepEqual(pg.erros, []);
  } finally { await pg.ctx.close(); }
});
test('CA-2 gravações: sem silêncio comprido nas pontas e com volume parecido', async () => {
  const pg = await abrir('pt', DUAS, true);
  try {
    const r = await pg.evaluate(async () => {
      const c = new OfflineAudioContext(1, 1, 44100), list = (await (await fetch('vozes/lista.json')).json()).arquivos, packs = {};
      for (const l of ['pt', 'en', 'es']) for (const w of ['fina', 'grossa', 'devagar']) packs[l + w] = await (await fetch('vozes/' + l + '-' + w + '.bin')).arrayBuffer();
      return Promise.all(Object.keys(list).map(async (f) => {
        const d = (await c.decodeAudioData(packs[f.slice(0, 2) + f.slice(5).split('-')[0]].slice(list[f][0], list[f][0] + list[f][1]))).getChannelData(0), h = 441, e = [];
        for (let i = 0; i + h <= d.length; i += h) { let s = 0; for (let k = i; k < i + h; k++) s += d[k] * d[k]; e.push(Math.sqrt(s / h)); }
        const loud = e.filter((x) => x > 0.02), on = e.findIndex((x) => x > 0.01), off = e.length - 1 - e.slice().reverse().findIndex((x) => x > 0.01);
        let peak = 0; for (const x of d) peak = Math.max(peak, Math.abs(x));
        return { f, start: on / 100, end: (e.length - 1 - off) / 100, db: 10 * Math.log10(loud.reduce((a, x) => a + x * x, 0) / loud.length), peak };
      }));
    });
    assert.equal(r.length, 108);
    for (const x of r) { assert.ok(x.start <= 0.2, x.f + ' demora ' + x.start); assert.ok(x.end <= 0.3, x.f + ' sobra ' + x.end); assert.ok(x.peak > 0.2 && x.peak <= 1, x.f + ' pico ' + x.peak); }
    const db = r.map((x) => x.db).sort((a, b) => a - b); assert.ok(db[db.length - 1] - db[0] <= 6, 'volumes de ' + db[0].toFixed(1) + ' a ' + db[db.length - 1].toFixed(1) + ' dB');
  } finally { await pg.ctx.close(); }
});
