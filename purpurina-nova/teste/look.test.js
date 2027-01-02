// Pieces, colours, challenges and old looks. Spec: docs/specs/purpurina-personagem-pintada.md, section 10.
// Run from the repository root: node --test purpurina-nova/teste/look.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const game = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(game, f), 'utf8');
const L = require('../painted-look.js');
const GEAR = ['head', 'glasses', 'ears', 'neck', 'back', 'bag'], MAKEUP = ['lips', 'shadow', 'cheeks'], NONE = Object.fromEntries([...GEAR, ...MAKEUP, 'paint'].map(k => [k, 'none'])), SIZES = Object.fromEntries(GEAR.map(k => [k + 'Size', 0]));   // sizes: section 16
const PHONE = ['phone', 'phoneColor', 'phoneCase', 'caseColor', 'wall', 'ring', 'stickers', 'caseName', 'nameAt', 'nameColor'], only = e => Object.fromEntries(Object.keys(e).filter(k => !PHONE.includes(k)).map(k => [k, e[k]]));   // the phone: celular.test.js; the name on its case: celular-nome.test.js
const KEYS = ['who', 'age', 'top', 'bottom', 'hair', 'scene', 'skin', 'hairColor', 'topColor', 'bottomColor', ...Object.keys(NONE), ...Object.keys(SIZES)];
const LISTS = { who: L.WHO, age: L.AGES, top: L.TOPS, bottom: L.BOTTOMS, hair: L.HAIRS, scene: L.SCENES, skin: L.SKINS, hairColor: L.HAIR_COLORS, topColor: L.COLORS, bottomColor: L.COLORS, ...L.GEAR, lips: L.MAKEUP, shadow: L.MAKEUP, cheeks: L.MAKEUP, paint: L.PAINTS };
const valid = x => { assert.deepEqual(PHONE.filter(k => !(k in x)), []); const e = only(x); assert.deepEqual(Object.keys(e).sort(), KEYS.slice().sort()); for (const k of KEYS) assert.ok((k in NONE && e[k] === 'none') || (k in SIZES && Number.isInteger(e[k]) && Math.abs(e[k]) <= 4) || LISTS[k].some(x => x.id === e[k]), k + '=' + e[k]); };
const kept = () => JSON.parse(read('sw.js').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));

test('CB-1: nothing of the old doll is left', () => {
  for (const f of ['boneca.js', 'animador.js', 'balada.js', 'pecas.js', 'visual.js', 'ia-foto.js', 'painted-show.js', 'MOTOR-MOVIMENTO.md']) assert.ok(!fs.existsSync(path.join(game, f)), f);
  for (const f of fs.readdirSync(game).filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(read(f), /PurpurinaBoneca|PurpurinaPecas|PurpurinaVisual|PurpurinaAnim|PurpurinaFundos|boneca\.js|animador\.js|ia-foto|cofre\.js|\.pp-|\bpp-|\.rig-/, f);
});

test('CB-1: pictures: all there, all used, all kept for no internet, up to 60 KB each (an accessory, 25) and (the stickers, 105) 4.6 MB in total', () => {
  const need = new Set(['thumbs.webp', ...['smile', 'wink', 'grin'].flatMap(n => [n + '-girl.webp', n + '-boy.webp']), 'kiss-girl.webp', 'pout-girl.webp']), add = n => { need.add(n + '.webp'); if (!n.startsWith('eyes-')) need.add('mask-' + n + '.webp'); };
  for (const t of L.TOPS) add('top-' + t.id);
  for (const b of L.BOTTOMS) { add('legs-' + b.id); if (b.cloth) add('skirt-' + b.id); }
  add('eyes-boy'); for (const h of L.HAIRS) { add('head-' + h.id); if (h.who !== 'boy') add('eyes-' + h.id); if (h.back) add('back-' + h.id); }
  need.add('phone-stickers.webp'); need.add('makeup.webp'); need.add('hands.webp'); for (const k of GEAR) for (const x of L.GEAR[k]) need.add(`acc-${k}-${x.id}.webp`); for (const x of L.PAINTS) need.add(`acc-paint-${x.id}.webp`);
  for (const t of L.TOPS) need.add(`behind-top-${t.id}.webp`); for (const b of L.BOTTOMS) need.add(`behind-legs-${b.id}.webp`); for (const h of L.HAIRS) need.add(`behind-head-${h.id}.webp`); for (const b of ['denim', 'gown']) need.add(`behind-skirt-${b}.webp`); need.add('behind-hair-loose.webp');
  for (const h of L.HAIRS) need.add(`side-${h.id}.webp`);   // each head seen from its side (spec section 21)
  for (const k of ['head', 'glasses']) for (const x of L.GEAR[k]) need.add(`acc-${k}-${x.id}-side.webp`); need.add('side-makeup.webp');   // what she wears on the head and on the face, seen from the side (spec section 22)
  for (const h of L.HAIRS) { need.add(`quarter-${h.id}.webp`); need.add(`crowd-${h.id}.webp`); }   // each head half turned (section 25) and each child of the audience (section 27)
  const have = fs.readdirSync(path.join(game, 'painted')); assert.deepEqual(have.slice().sort(), [...need].sort());
  const list = kept(); let total = 0;
  for (const f of have) { assert.ok(list.includes('painted/' + f), 'sw.js: ' + f); const n = fs.statSync(path.join(game, 'painted', f)).size; total += n; assert.ok(n <= (f === 'thumbs.webp' ? 340 : f === 'phone-stickers.webp' ? 105 : f.startsWith('acc-') ? 25 : 60) * 1024, f + ' ' + n); }
  assert.ok(total <= 4.6 * 1024 * 1024, Math.round(total / 1024) + ' KB');
  for (const f of ['painted-look.js', 'painted-rig.js', 'painted-crowd.js', 'painted-stage.js']) assert.ok(list.includes(f), f);
});

test('17 tops, 17 bottoms, 12 hairs, 13 scenes, 18 sets, 33 accessories, 6 make-up colours, 6 face paintings; every name in three languages', () => {
  assert.deepEqual([L.TOPS, L.BOTTOMS, L.HAIRS, L.SCENES, L.SETS, L.CHALLENGES].map(x => x.length), [17, 17, 12, 13, 18, 9]);
  assert.deepEqual(GEAR.map(k => L.GEAR[k].length), [11, 6, 4, 4, 4, 4]); assert.deepEqual([L.MAKEUP.length, L.PAINTS.length], [6, 6]);
  for (const list of [...Object.values(LISTS), L.SETS, L.CHALLENGES, ...L.CHALLENGES.map(c => c.tips)]) { for (const x of list) { assert.equal(x.name.length, 3, x.id); for (const n of x.name) assert.ok(n && n.length <= 60, x.id); } }
  for (const list of [L.WHO, L.AGES, L.TOPS, L.BOTTOMS, L.HAIRS, L.SCENES, L.SKINS, L.COLORS, L.SETS]) for (const k of [0, 1, 2]) assert.equal(new Set(list.map(x => x.name[k])).size, list.length, 'repeated name');
  for (const s of L.SETS) valid(L.wear(L.fresh(), s));
  valid(L.fresh());
});

test('clean: garbage never gets in, good looks stay as they are', () => {
  for (const x of [null, undefined, 5, 'a', [], {}, { top: '<b>' }, { top: 'plain', bottom: 'constructor', hair: '__proto__' }]) valid(L.clean(x));
  const e = { who: 'girl', age: 'teen', top: 'fairy', bottom: 'jeans', hair: 'bun', scene: 'mar', skin: 's5', hairColor: 'blue', topColor: 'red', bottomColor: 'own', head: 'tiara', glasses: 'heart', ears: 'hoop', neck: 'beads', back: 'angel', bag: 'bunny', lips: 'red', shadow: 'blue', cheeks: 'pink', paint: 'stars', ...SIZES, glassesSize: 2, bagSize: -4 };
  assert.deepEqual(only(L.clean({ ...e, head: 'crown', lips: '#fff', paint: null, back: 'constructor' })), { ...e, head: 'none', lips: 'none', paint: 'none', back: 'none' });
  assert.deepEqual(only(L.clean(e)), e); assert.ok(L.same(L.clean(e), L.clean(L.clean(e))));
});

test('CB-8: a look of the old doll becomes the closest painted one', () => {
  const V = require('../../purpurina-80s/visual.js'), P = require('../../purpurina-80s/pecas.js'), old = o => L.clean(Object.assign(V.novo(), o));
  const e = old({ vestido: 'princesa', vestidoCor: 'azul', cabelo: 'cacheado', cabeloCor: 'loiro', pele: 'p8', cenario: 'castelo' });
  assert.deepEqual(only(e), { who: 'girl', age: 'grown', top: 'satin', bottom: 'gown', hair: 'curly', scene: 'castelo', skin: 's6', hairColor: 'blonde', topColor: 'blue', bottomColor: 'blue', ...NONE, ...SIZES });
  assert.deepEqual((({ top, bottom, topColor, bottomColor }) => [top, bottom, topColor, bottomColor])(old({ blusa: 'moletom', blusaCor: 'vermelho', calca: 'jogger', calcaCor: 'preto' })), ['hoodie', 'joggers', 'red', 'black']);
  assert.equal(old({ blusa: 'regata', saia: 'tutu', calca: 'nenhum' }).bottom, 'tutu');
  // every option of the old game is known: none falls by accident on the default
  for (const [cat, table] of [['vestido', 'dress'], ['blusa', 'top'], ['saia', 'skirt'], ['calca', 'trousers'], ['cabelo', 'hair']]) for (const o of P.categoria(cat).opcoes) if (o.id !== 'nenhum') assert.ok(L.OLD[table][o.id], cat + ' ' + o.id);
  for (const [pal, table] of [['pele', 'skin'], ['cabelo', 'hairColor'], ['roupa', 'color']]) for (const c of P.CORES[pal]) assert.ok(L.OLD[table][c.id], pal + ' ' + c.id);
  for (const o of P.categoria('cenario').opcoes) assert.equal(old({ cenario: o.id }).scene, o.id);
  // CC-6: the accessories and the make-up of the old doll too
  const g = old({ cabeca: 'orelhas', oculos: 'coracao', brincos: 'argola', colar: 'perolas', bolsa: 'coracao', batom: 'gloss', batomCor: 'vermelho', sombra: 'simples', sombraCor: 'azul', blush: 'redondo', blushCor: 'pessego', adesivo: 'borboleta' });
  assert.deepEqual(Object.fromEntries(Object.keys(NONE).map(k => [k, g[k]])), { head: 'cat', glasses: 'heart', ears: 'hoop', neck: 'pearls', back: 'none', bag: 'heart', lips: 'red', shadow: 'blue', cheeks: 'peach', paint: 'butterfly' });
  assert.equal(old({ laco: 'alto' }).head, 'bow'); assert.equal(old({ laco: 'alto', cabeca: 'tiara' }).head, 'tiara'); assert.equal(old({ batomCor: 'vermelho' }).lips, 'none', 'a colour without lipstick');
  for (const [cat, table] of [['cabeca', 'head'], ['laco', 'bow'], ['oculos', 'glasses'], ['brincos', 'ears'], ['colar', 'neck'], ['bolsa', 'bag'], ['adesivo', 'paint']]) for (const o of P.categoria(cat).opcoes) if (o.id !== 'nenhum') assert.ok(L.OLD[table][o.id], cat + ' ' + o.id);
  for (const pal of ['batom', 'sombra', 'blush']) for (const c of P.CORES[pal]) assert.ok(L.OLD.makeup[c.id], pal + ' ' + c.id);
  for (let i = 0; i < 300; i++) valid(L.clean(V.surpresa(V.novo(), Math.random)));
});

test('surprise: always valid, always different clothes, keeps the skin', () => {
  let e = L.clean({ top: 'plain', skin: 's5' });
  let gear = 0, bare = 0;
  for (let i = 0; i < 300; i++) { const n = L.random(e); valid(n); if (GEAR.some(k => n[k] !== 'none')) gear++; else bare++; assert.equal(n.skin, 's5'); assert.ok(n.top !== e.top || n.bottom !== e.bottom); e = n; }
  assert.ok(gear > 100 && bare > 10, 'accessories sometimes: ' + gear + ' with, ' + bare + ' without');
});

test('CB-12: every challenge starts below 3 stars and can reach 3 with the pieces that exist', () => {
  for (const c of L.CHALLENGES) {
    assert.equal(c.tips.length, 3); const start = L.start(c, L.fresh()); valid(start); assert.equal(start.scene, c.scene); assert.deepEqual(Object.fromEntries(Object.keys(NONE).map(k => [k, start[k]])), NONE);
    assert.ok(L.score(start, c).filter(Boolean).length < 3, c.id);
    let best = 0; if (c.id === 'joias') for (const h of L.shown('head', start)) for (const a of L.GEAR.ears) for (const n of L.GEAR.neck) best = Math.max(best, L.score({ ...start, head: h.id, ears: a.id, neck: n.id }, c).filter(Boolean).length);
    else for (const t of L.shown('top', start)) for (const b of L.shown('bottom', start)) for (const h of L.shown('hair', start)) for (const hc of L.HAIR_COLORS) best = Math.max(best, L.score({ ...start, top: t.id, bottom: b.id, hair: h.id, hairColor: hc.id }, c).filter(Boolean).length);
    assert.equal(best, 3, c.id);
  }
});

test('CC-5 and CC-8: a tap wears, another tap takes off; a set brings its accessories and leaves the make-up', () => {
  const e = L.fresh(); assert.deepEqual(L.toggle(e, 'head', 'bow'), { head: 'bow', headSize: 0 }); assert.deepEqual(L.toggle({ ...e, head: 'bow' }, 'head', 'bow'), { head: 'none', headSize: 0 }); assert.deepEqual(L.toggle({ ...e, head: 'bow' }, 'head', 'cat'), { head: 'cat', headSize: 0 });
  const made = { ...e, bag: 'bunny', lips: 'red', shadow: 'blue', cheeks: 'pink', paint: 'gems' }, set = id => L.wear(made, L.by(L.SETS, id));
  for (const s of L.SETS) { const w = L.wear(made, s); valid(w); assert.deepEqual([w.lips, w.shadow, w.cheeks, w.paint], ['red', 'blue', 'pink', 'gems']); assert.ok(L.same(w, L.wear(w, s))); for (const k of Object.keys(s.gear || {})) assert.ok(GEAR.includes(k), s.id + ' ' + k); }
  assert.equal(set('princess').head, 'tiara'); assert.equal(set('fairy').back, 'fairy'); assert.equal(set('princess').bag, 'none');
  assert.ok(L.SETS.filter(s => s.gear).length >= 8);
});
test('CC-7: the TV and the other phones receive the accessories and the make-up', () => {
  const S = require('../sala.js'), e = L.clean({ head: 'unicorn', glasses: 'cateye', ears: 'star', neck: 'heart', back: 'butterfly', bag: 'strawberry', headSize: -4, bagSize: 3, lips: 'purple', shadow: 'gold', cheeks: 'peach', paint: 'rainbow' });
  assert.deepEqual(L.clean(S.validar({ t: 'visual', id: 'a1', e }).e), e);
});
test('the card on the shelf tells what the game has today: boy, accessories and make-up, in the three languages', () => {
  const s = fs.readFileSync(path.join(__dirname, '..', '..', 'catalogo.js'), 'utf8'), card = s.slice(s.indexOf("{ id: 'purpurina-nova'")).split("\n    { id: 'rabiscolandia'")[0], text = k => card.match(new RegExp('\\n\\s+' + k + ': ([\'"])(.*?)\\1,\\n'))[2];
  for (const [k, words] of [['texto', ['menin[oa]', 'acessórios', 'maquiagem']], ['en', ['boy', 'accessories', 'make-?up']], ['es', ['niño', 'accesorios', 'maquillaje']]]) { for (const w of words) assert.match(text(k), new RegExp(w), k); assert.doesNotMatch(text(k), /com maquiagem, é|with makeup, is|con maquillaje, es/, k); }
});
