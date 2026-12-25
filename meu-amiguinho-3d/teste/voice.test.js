// Meu Pequeno Amiguinho 3D: the recorded voices, the ones of ../meu-amiguinho/vozes. Spec: docs/specs/amiguinho-vozes.md (CA-3, CA-6).
// From the root: node --test meu-amiguinho-3d/teste/voice.test.js
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser; before(async () => { srv = await start(); browser = await chromium.launch(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const spy = () => { window.__started = 0; const P = AudioBufferSourceNode.prototype, play = P.start; P.start = function () { window.__started++; return play.apply(this, arguments); }; window.__spoken = 0; if (window.speechSynthesis) speechSynthesis.speak = function () { window.__spoken++; }; };
const voiceStep = async p => { await p.waitForFunction(() => window.AmiguinhoDebug && AmiguinhoDebug.pronto, null, { timeout: 30000 }); await p.click('#btCriar'); for (let i = 0; i < 5; i++) await p.click('#btProximo'); };
const plays = async (p, sel) => { const n = await p.evaluate(() => window.__started); await p.click(sel); await p.waitForFunction(k => window.__started > k, n, { timeout: 5000 }); assert.equal(await p.evaluate(() => window.__spoken), 0); };
test('CA-3 the 3D game plays the recording of the chosen girl or boy and way of speaking', { timeout: 120000 }, async () => {
  const c = await browser.newContext({ serviceWorkers: 'block', locale: 'pt-BR' }), p = await c.newPage(), asked = []; await c.addInitScript(spy); p.on('request', r => { if (/\.mp3$/.test(r.url()) && /vozes/.test(r.url())) asked.push(r.url().split('/kids/')[1]); });
  await p.goto(srv.url + '?teste'); await voiceStep(p); await plays(p, '#painel [data-pronta="beijo"]'); await plays(p, '#painel [data-genero="f"]'); await plays(p, '#painel [data-voz="grossa"]');
  assert.deepEqual(asked, ['m/fina', 'f/fina', 'f/grossa'].map(x => 'meu-amiguinho/vozes/pt/' + x + '-beijo.mp3')); await c.close();
});
test('CA-6 without internet the recordings still play', { timeout: 180000 }, async () => {
  const c = await browser.newContext(), p = await c.newPage(); await c.addInitScript(spy); await p.goto(srv.url); await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller || caches.keys().then(k => k.some(n => /^amiguinho-td-/.test(n))), null, { timeout: 60000 }); await c.setOffline(true); await p.goto(srv.url + '?teste');
  await voiceStep(p); await plays(p, '#painel [data-pronta="noite"]'); await plays(p, '#painel [data-voz="devagar"]'); await c.close();
});
