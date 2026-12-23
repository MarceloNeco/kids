// Helpers of the tests of the recipe steps in 3D (not a test): open the game in the kitchen, with the basket full.
const { abrir, comecar } = require('./navegador.js');

const clean = l => l.filter(e => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(e));

async function open3d(size, rec, level, motion, dots, flags) {
  const r = await abrir(size, { isMobile: true, hasTouch: true, reducedMotion: motion || 'reduce', deviceScaleFactor: dots || 1 });
  r.pg.setDefaultTimeout(10000);
  await r.pg.goto(r.pg.url() + '&passo3d' + (flags || ''));
  await r.pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' });
  await kitchen(r.pg, rec, level); return r;
}
async function kitchen(pg, rec, level) {
  await comecar(pg, level, rec);
  await pg.evaluate(() => { const j = window.Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); });
  await pg.evaluate(() => document.querySelector('[data-lugar="casa"]').click()); await pg.waitForSelector('#cozinha.ativa');
}
module.exports = { clean, open3d };
