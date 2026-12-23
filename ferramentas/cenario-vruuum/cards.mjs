// The little pictures of the world cards: the game itself draws one moment of the race in each world, already with the 3D scenery.
// Run after bake.mjs: node cards.mjs. Writes vruuum/scenery/cards.webp (320x200 each, 4 per row, in the order of VruuumPista.MUNDOS).
import { open } from './serve.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const GAME = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'vruuum'), { page, close } = await open();
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8'), all = [...html.matchAll(/<script src="([\w-]+\.js)"/g)].map(m => m[1]);
await page.evaluate(() => { const b = document.createElement('base'); b.href = '/vruuum/'; document.head.prepend(b); });
for (const f of all.slice(0, all.indexOf('desenho.js') + 1)) await page.addScriptTag({ path: path.join(GAME, f) });
const url = await page.evaluate(async () => {
  const P = VruuumPista, D = VruuumDesenho, W = 320, H = 200, k = document.createElement('canvas'), n = P.MUNDOS.length; k.width = W * 4; k.height = H * Math.ceil(n / 4); const c = k.getContext('2d'), jog = [{ cor: '#ff4fa3', piloto: '🐱', veic: 'classico', foto: null, personagem: null, corpo: 'menina' }];
  for (let i = -1; i < n; i++) {   // -1: a rehearsal, so that the driver's face has time to arrive
    const w = P.MUNDOS[Math.max(0, i)]; await VruuumScenery.load(w);
    const e = VruuumMotor.novaCorrida('crianca', 7, 1, [], [w]), j = e.jogadores[0], q = document.createElement('canvas'); q.width = W * 2; q.height = H * 2;
    j.mod = { vel: 1, curva: 1 }; e.fase = 'corrida'; e.t = 5; j.z = 70 * P.SEG; j.vel = e.pista.cfg.velMax * 0.8; D.preparar(e, jog, 'pt', 'colorido'); D.definirEstilo('colorido');
    D.desenhar(q.getContext('2d'), q.width, q.height, e, { toque: false, jogadores: jog, margem: {}, semPlacar: true }); if (i < 0) { await new Promise(r => setTimeout(r, 600)); continue; } c.imageSmoothingQuality = 'high'; c.drawImage(q, i % 4 * W, Math.floor(i / 4) * H, W, H);
  }
  return k.toDataURL('image/webp', 0.82);
});
fs.writeFileSync(path.join(GAME, 'scenery', 'cards.webp'), Buffer.from(url.split(',')[1], 'base64')); await close();
