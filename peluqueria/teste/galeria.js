// Proof picture: every character with one item of each place it accepts, put exactly on the right spot.
// Run from the root of the kids repository: node peluqueria/teste/galeria.js  →  /tmp/peluqueria-galeria.png
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const P = require('../jogo.js');
const pasta = path.resolve(__dirname, '..');
const C = JSON.parse(fs.readFileSync(path.join(pasta, 'personagens/personagens.json'), 'utf8'));
const I = JSON.parse(fs.readFileSync(path.join(pasta, 'itens/itens.json'), 'utf8'));
const dataUrl = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(pasta, f)).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  const frames = [];
  C.forEach((c, k) => {
    // one frame per place the character has, with an allowed item of that place (rotating by the character's index)
    Object.keys(c.lugares).forEach(place => {
      const ok = I.filter(it => it.lugar === place && P.combina(c, it));
      if (ok.length) frames.push({ c, it: ok[k % ok.length] });
    });
  });
  const html = `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(8,1fr);gap:4px">` + frames.map(q => {
    const L = q.c.lugares[q.it.lugar], w = L.tam * (q.it.escala || 1) * 100;
    const item = `<img src="${dataUrl('itens/' + q.it.arquivo)}" style="position:absolute;width:${w}%;left:${L.x * 100}%;top:${L.y * 100}%;transform:translate(-${q.it.encaixe.x * 100}%,-${q.it.encaixe.y * 100}%) rotate(${L.rot || 0}deg);transform-origin:${q.it.encaixe.x * 100}% ${q.it.encaixe.y * 100}%">`;
    return `<div style="position:relative;align-self:start;overflow:hidden"><img src="${dataUrl('personagens/' + q.c.arquivo)}" style="width:100%;display:block">${item}</div>`;
  }).join('') + '</body>';
  await p.setContent(html); await p.waitForTimeout(800);
  await p.screenshot({ path: '/tmp/peluqueria-galeria.png', fullPage: true });
  await b.close(); console.log('/tmp/peluqueria-galeria.png', frames.length, 'frames');
})();
