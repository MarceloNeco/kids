// Pieces, colours, challenges and old looks. Spec: docs/specs/purpurina-personagem-pintada.md, section 10.
// Run from the repository root: node --test purpurina-nova/teste/look.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const game = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
const L = require('../painted-look.js');
const KEYS = ['top', 'bottom', 'hair', 'scene', 'skin', 'hairColor', 'topColor', 'bottomColor'];
const LISTS = { top: L.TOPS, bottom: L.BOTTOMS, hair: L.HAIRS, scene: L.SCENES, skin: L.SKINS, hairColor: L.HAIR_COLORS, topColor: L.COLORS, bottomColor: L.COLORS };
const valid = e => { assert.deepEqual(Object.keys(e).sort(), KEYS.slice().sort()); for (const k of KEYS) assert.ok(LISTS[k].some(x => x.id === e[k]), k + '=' + e[k]); };
const kept = () => JSON.parse(read('sw.js').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));

test('CB-1: nothing of the old doll is left', () => {
  for (const f of ['boneca.js', 'animador.js', 'balada.js', 'pecas.js', 'visual.js', 'ia-foto.js', 'painted-show.js', 'MOTOR-MOVIMENTO.md']) assert.ok(!fs.existsSync(path.join(game, f)), f);
  for (const f of fs.readdirSync(game).filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(read(f), /PurpurinaBoneca|PurpurinaPecas|PurpurinaVisual|PurpurinaAnim|PurpurinaFundos|boneca\.js|animador\.js|ia-foto|cofre\.js|\.pp-|\bpp-|\.rig-/, f);
});

test('CB-1: pictures: all there, all used, all kept for no internet, up to 60 KB each and 1.3 MB in total', () => {
  const need = new Set(['thumbs.webp']), add = n => { need.add(n + '.webp'); if (!n.startsWith('eyes-')) need.add('mask-' + n + '.webp'); };
  for (const t of L.TOPS) add('top-' + t.id);
  for (const b of L.BOTTOMS) { add('legs-' + b.id); if (b.cloth) add('skirt-' + b.id); }
  for (const h of L.HAIRS) { add('head-' + h.id); add('eyes-' + h.id); if (h.back) add('back-' + h.id); }
  const have = fs.readdirSync(path.join(game, 'painted')); assert.deepEqual(have.slice().sort(), [...need].sort());
  const list = kept(); let total = 0;
  for (const f of have) { assert.ok(list.includes('painted/' + f), 'sw.js: ' + f); const n = fs.statSync(path.join(game, 'painted', f)).size; total += n; assert.ok(n <= (f === 'thumbs.webp' ? 220 : 60) * 1024, f + ' ' + n); }
  assert.ok(total <= 1.3 * 1024 * 1024, Math.round(total / 1024) + ' KB');
  for (const f of ['painted-look.js', 'painted-rig.js', 'painted-stage.js']) assert.ok(list.includes(f), f);
});

test('11 tops, 11 bottoms, 6 hairs, 13 scenes, 12 sets; every name in three languages', () => {
  assert.deepEqual([L.TOPS, L.BOTTOMS, L.HAIRS, L.SCENES, L.SETS, L.CHALLENGES].map(x => x.length), [11, 11, 6, 13, 12, 8]);
  for (const list of [...Object.values(LISTS), L.SETS, L.CHALLENGES, ...L.CHALLENGES.map(c => c.tips)]) { for (const x of list) { assert.equal(x.name.length, 3, x.id); for (const n of x.name) assert.ok(n && n.length <= 60, x.id); } }
  for (const list of [L.TOPS, L.BOTTOMS, L.HAIRS, L.SCENES, L.SKINS, L.COLORS, L.SETS]) for (const k of [0, 1, 2]) assert.equal(new Set(list.map(x => x.name[k])).size, list.length, 'repeated name');
  for (const s of L.SETS) valid(L.wear(L.fresh(), s));
  valid(L.fresh());
});

test('clean: garbage never gets in, good looks stay as they are', () => {
  for (const x of [null, undefined, 5, 'a', [], {}, { top: '<b>' }, { top: 'plain', bottom: 'constructor', hair: '__proto__' }]) valid(L.clean(x));
  const e = { top: 'fairy', bottom: 'jeans', hair: 'bun', scene: 'mar', skin: 's5', hairColor: 'blue', topColor: 'red', bottomColor: 'own' };
  assert.deepEqual(L.clean(e), e); assert.ok(L.same(e, L.clean(e)));
});

test('CB-8: a look of the old doll becomes the closest painted one', () => {
  const V = require('../../purpurina-80s/visual.js'), P = require('../../purpurina-80s/pecas.js'), old = o => L.clean(Object.assign(V.novo(), o));
  const e = old({ vestido: 'princesa', vestidoCor: 'azul', cabelo: 'cacheado', cabeloCor: 'loiro', pele: 'p8', cenario: 'castelo' });
  assert.deepEqual(e, { top: 'satin', bottom: 'gown', hair: 'curly', scene: 'castelo', skin: 's6', hairColor: 'blonde', topColor: 'blue', bottomColor: 'blue' });
  assert.deepEqual((({ top, bottom, topColor, bottomColor }) => [top, bottom, topColor, bottomColor])(old({ blusa: 'moletom', blusaCor: 'vermelho', calca: 'jogger', calcaCor: 'preto' })), ['hoodie', 'joggers', 'red', 'black']);
  assert.equal(old({ blusa: 'regata', saia: 'tutu', calca: 'nenhum' }).bottom, 'tutu');
  // every option of the old game is known: none falls by accident on the default
  for (const [cat, table] of [['vestido', 'dress'], ['blusa', 'top'], ['saia', 'skirt'], ['calca', 'trousers'], ['cabelo', 'hair']]) for (const o of P.categoria(cat).opcoes) if (o.id !== 'nenhum') assert.ok(L.OLD[table][o.id], cat + ' ' + o.id);
  for (const [pal, table] of [['pele', 'skin'], ['cabelo', 'hairColor'], ['roupa', 'color']]) for (const c of P.CORES[pal]) assert.ok(L.OLD[table][c.id], pal + ' ' + c.id);
  for (const o of P.categoria('cenario').opcoes) assert.equal(old({ cenario: o.id }).scene, o.id);
  for (let i = 0; i < 300; i++) valid(L.clean(V.surpresa(V.novo(), Math.random)));
});

test('surprise: always valid, always different clothes, keeps the skin', () => {
  let e = L.clean({ top: 'plain', skin: 's5' });
  for (let i = 0; i < 300; i++) { const n = L.random(e); valid(n); assert.equal(n.skin, 's5'); assert.ok(n.top !== e.top || n.bottom !== e.bottom); e = n; }
});

test('CB-12: every challenge starts below 3 stars and can reach 3 with the pieces that exist', () => {
  for (const c of L.CHALLENGES) {
    assert.equal(c.tips.length, 3); const start = L.start(c, L.fresh()); valid(start); assert.equal(start.scene, c.scene);
    assert.ok(L.score(start, c).filter(Boolean).length < 3, c.id);
    let best = 0; for (const t of L.TOPS) for (const b of L.BOTTOMS) for (const h of L.HAIRS) for (const hc of L.HAIR_COLORS) best = Math.max(best, L.score({ ...start, top: t.id, bottom: b.id, hair: h.id, hairColor: hc.id }, c).filter(Boolean).length);
    assert.equal(best, 3, c.id);
  }
});
