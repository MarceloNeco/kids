// Meu Pequeno Amiguinho 3D: the recorded voices, the ones of ../meu-amiguinho/vozes. Spec: docs/specs/amiguinho-vozes.md (CA-3, CA-6).
// From the root: node --test meu-amiguinho-3d/teste/voice.test.js
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), { chromium } = require('playwright'), { start } = require('./server.js');
let srv, browser; before(async () => { srv = await start(); browser = await chromium.launch(); }); after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const spy = () => { window.__started = []; const P = AudioBufferSourceNode.prototype, play = P.start; P.start = function () { window.__started.push(this); return play.apply(this, arguments); }; window.__spoken = 0; if (window.speechSynthesis) speechSynthesis.speak = function () { window.__spoken++; };
  window.__which = async (lang) => {   // the name of the last recording played: compares the sound with each one
    const last = window.__started[window.__started.length - 1].buffer, sum = (b) => { let s = 0; const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 7) s += Math.abs(d[i]); return b.length + ':' + s.toFixed(3); };
    const c = new OfflineAudioContext(1, 1, last.sampleRate), list = (await (await fetch('../meu-amiguinho/vozes/' + 'lista.json')).json()).arquivos, packs = {}, found = [];
    for (const w of ['fina', 'grossa', 'devagar']) packs[w] = await (await fetch('../meu-amiguinho/vozes/' + lang + '-' + w + '.bin')).arrayBuffer();
    for (const n in list) if (n.startsWith(lang + '/')) if (sum(await c.decodeAudioData(packs[n.slice(5).split('-')[0]].slice(list[n][0], list[n][0] + list[n][1]))) === sum(last)) found.push(n);
    return found.join();
  };
};
const voiceStep = async p => { await p.waitForFunction(() => window.AmiguinhoDebug && AmiguinhoDebug.pronto, null, { timeout: 30000 }); await p.click('#btCriar'); for (let i = 0; i < 5; i++) await p.click('#btProximo'); };
const plays = async (p, sel) => { const n = await p.evaluate(() => window.__started.length); await p.click(sel); await p.waitForFunction(k => window.__started.length > k, n, { timeout: 5000 }); assert.equal(await p.evaluate(() => window.__spoken), 0); };
test('CA-3 the 3D game plays the recording of the chosen girl or boy and way of speaking', { timeout: 120000 }, async () => {
  const c = await browser.newContext({ serviceWorkers: 'block', locale: 'pt-BR' }), p = await c.newPage(); await c.addInitScript(spy);
  await p.goto(srv.url + '?teste'); await voiceStep(p);
  for (const [sel, name] of [['[data-pronta="beijo"]', 'm/fina'], ['[data-genero="f"]', 'f/fina'], ['[data-voz="grossa"]', 'f/grossa']]) { await plays(p, '#painel ' + sel); assert.equal(await p.evaluate(() => window.__which('pt')), 'pt/' + name + '-beijo'); }
  await c.close();
});
test('CA-6 without internet the recordings still play', { timeout: 180000 }, async () => {
  const c = await browser.newContext(), p = await c.newPage(); await c.addInitScript(spy); await p.goto(srv.url); await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller || caches.keys().then(k => k.some(n => /^amiguinho-td-/.test(n))), null, { timeout: 60000 }); await c.setOffline(true); await p.goto(srv.url + '?teste');
  await voiceStep(p); await plays(p, '#painel [data-pronta="noite"]'); await plays(p, '#painel [data-voz="devagar"]'); await c.close();
});
