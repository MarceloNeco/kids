// Nothing covers anything, the family at the table (spec docs/specs/mao-na-massa-nada-tapa-nada.md, CA-6 and CA-7).
// node --test cozinha/teste/sight-table.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar } = require('./navegador.js');
const { clean, open3d } = require('./passo3d-abrir.js');

test.before(iniciar);
test.after(fechar);
const ALL = ['eu', 'mamae', 'papai', 'vovo-a', 'vovo-o', 'bebe', 'irmao', 'irma'];
async function dinner(pg, who, rec) {
  await pg.evaluate(([who, rec]) => { const j = Cozinha.jogo(); j.familia = who; j.rec = CozinhaDados.receita[rec]; Cozinha.terminar(); }, [who, rec]);
  await pg.waitForFunction(() => window.Dinner3D && Dinner3D.estado() && Dinner3D.estado().quadros > 2);
}
const cross = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;

for (const [w, h] of [[962, 601], [601, 962], [390, 844], [844, 390]]) test('à mesa em ' + w + '×' + h + ': rostos inteiros, comida que não cobre ninguém e nomes fora do prato', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: w, height: h }, 'pizza', 'medio'), bad = [];
  // a tall dish, a flat one and a drink, from one person to six
  for (const rec of ['bolo-cenoura', 'pizza', 'vitamina']) for (const n of rec === 'bolo-cenoura' ? [1, 2, 3, 4, 5, 6] : [1, 4]) {
    const who = ALL.slice(0, n); await dinner(pg, who, rec);
    const m = await pg.evaluate(() => { const v = Dinner3D.vista(), host = document.querySelector('#prontoMesa').getBoundingClientRect(); v.nomes = [...document.querySelectorAll('#prontoMesa .lugar-mesa .nome')].map(e => { const r = e.getBoundingClientRect(); return [r.left - host.left, r.top - host.top, r.right - host.left, r.bottom - host.top]; }); return v; });
    const say = rec + ' ' + n + ': ';
    m.pessoas.forEach(p => {
      if (p.part < 0.98) bad.push(say + 'só ' + Math.round(p.part * 100) + '% da cabeça de ' + p.id + ' aparece');
      if (p.cut) bad.push(say + 'cabeça de ' + p.id + ' cortada');
      if (p.comida > 0.06) bad.push(say + 'a comida dos outros cobre ' + Math.round(p.comida * 100) + '% de ' + p.id);
      // the own helping on its way to the mouth is natural: it is measured while it rests on the table
      if (p.mao < 0.05 && p.sua > 0.06) bad.push(say + 'a porção de ' + p.id + ', parada na mesa, cobre ' + Math.round(p.sua * 100) + '% dela');
    });
    m.nomes.forEach((r, i) => { if (m.prato && cross(r, m.prato)) bad.push(say + 'o nome de ' + who[i] + ' está em cima do prato do meio'); m.pessoas.forEach(p => { if (p.box && cross(r, p.box)) bad.push(say + 'o nome de ' + who[i] + ' está em cima da cabeça de ' + p.id); }); });
  }
  assert.deepEqual(bad, [], bad.length + ' falhas'); assert.deepEqual(clean(erros), []); await ctx.close();
});
