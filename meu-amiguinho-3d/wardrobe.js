/* Meu Pequeno Amiguinho 3D: which pieces make each outfit. A piece: { n: picture, c: colours, tex: what is printed on the cloth, only: places, o: opacity }.
   The pieces are modelled once (ferramentas/amiguinho-3d/wear.js) and shared by many outfits. */
(function (root) {
  'use strict';
  var U = root.AmiguinhoArte.util, dark = U.escuro, light = U.claro, JEANS = '#5d86b8', JEANS_L = '#9dbfe0', WHITE = '#fbfaf7', RED = '#d92f3a', FUR = '#fbf6ee';
  function p(n, c, o) { return Object.assign({ n: 'wear/' + n, c: typeof c === 'string' ? { base: c } : c || {} }, o); }
  function tex(o) { var s = []; ['est', 'text', 'emb', 'sym', 'num', 'pad', 'patch'].forEach(function (k) { if (o[k]) s.push(k + ':' + o[k]); }); return s.join('|'); }
  // o: est print · sl sleeves · in tucked · trim colour of the neck and cuffs · sleeve colour · text, emb, sym, num, pad: on the chest
  function top(c, o) {
    o = o || {}; var sl = o.sl === undefined ? 'short' : o.sl, body = o.body || 'trunk', t = { base: c, accent: o.trim }, s = { base: o.sleeve || c, accent: o.trim };
    return [p(body + (o.tuck ? '-in' : ''), t, { tex: tex(o), chest: 1 })].concat(sl ? [p('s-' + sl, s, { tex: o.sleeve ? '' : tex({ est: o.est }) })] : []);
  }
  function low(n, c, est, more) { return [p(n, Object.assign({ base: c }, more), { tex: tex({ est: est }) })]; }
  function hero(c, c2, sym) { var cp = dark(c2 === '#ffffff' ? '#ffd447' : c2, 0.05); return top(c, { sl: 'long', trim: c2, sym: sym + ':' + c2.slice(1) }).concat(low('pants', c), [p('belt', c2), p('gloves', c2), p('cape', cp), p('mask', dark(c, 0.12)), { n: 'acc/galocha', c: { base: c2, accent: dark(c2, 0.2) }, spare: 'pes' }]); }
  var OUT = {
    pijama: function (c, e) { return low('pants', c, e).concat(top(c, { sl: 'long', est: e, trim: WHITE }), p('collar-doll'), p('buttons')); },
    macacao: function (c, e) { return low('footies', c, e).concat(top(c, { sl: 'long', est: e }), p('zip'), p('hood', { base: c, accent: light(c, 0.5) }, { tex: tex({ est: e }) })); },
    vestido: function (c, e) { return low('skirt', c, e, { light: WHITE }).concat(top(c, { sl: 'puff', est: e, tuck: 1, trim: WHITE }), p('collar-doll')); },
    'vestido-unicornio': function () { return low('tutu', '#f7a8cc', 'glitter', { light: '#ffd6e8', accent: '#cdb0f4', mark: '#f7a8cc' }).concat(top('#c7a8ee', { sl: null, body: 'cami', tuck: 1, emb: 'unicornio' })); },
    'vestido-nuvens': function () { return [p('cloud-skirt', { base: '#f9b4d0', light: '#fde49a', accent: '#a8d8f8', mark: '#cdb6ec' })].concat(top('#d9c8f5', { est: 'estrelas', tuck: 1 })); },
    tule: function () { return low('tutu', '#f9a8c8', '', { light: '#fde08a', accent: '#a8d8f8', mark: '#c9b2f0' }).concat(top('#fde3ef', { sl: null, body: 'cami', tuck: 1, est: 'glitter' })); },
    'jardineira-saia': function (c) { return low('skirt-frill', JEANS, '', { light: JEANS_L }).concat(top(c, { sl: 'puff', tuck: 1 }), p('waist-denim', JEANS), p('bib', JEANS)); },
    jardineira: function (c) { return low('jeans', JEANS).concat(top(c, { tuck: 1 }), p('waist-denim', JEANS), p('bib', JEANS)); },
    'jardineira-curta': function (c) { return low('shorts-denim', JEANS).concat(top(c, { tuck: 1 }), p('waist-denim', JEANS), p('bib', JEANS)); },
    camiseta: function (c) { return top(c, { text: 'amigos' }); }, 'camiseta-lisa': function (c) { return top(c); }, play: function (c) { return top(c, { text: 'PLAY' }); },
    moletom: function (c, e) { return top(c, { body: 'knit', sl: 'knit', est: e === 'controle' ? '' : e, pad: e === 'controle' ? 1 : 0 }).concat(p('hood-down', c)); },
    'corta-vento': function (c) { return top(c, { sl: 'long', trim: WHITE, est: 'faixa' }).concat(p('zip')); },
    'jaqueta-prata': function () { return top('#f4f1ec').concat(p('jacket-shiny', '#cfd5e0')); }, 'jaqueta-couro': function () { return top('#ece6de').concat(p('jacket-leather', '#3a3540')); },
    social: function () { return top('#a9cdf0', { sl: 'long' }).concat(p('collar-shirt', '#a9cdf0'), p('tie-bow', '#d8434f')); }, polo: function (c) { return top(c, { trim: WHITE }).concat(p('collar-shirt', { base: c })); },
    futebol: function (c) { return low('shorts', WHITE, '', { accent: c }).concat(top(c, { num: '10', trim: WHITE })); },
    tutu: function (c) { return low('tutu', light(c, 0.25)).concat(top(c, { sl: null, body: 'cami', tuck: 1 })); },
    skatista: function (c) { return top(c, { text: 'UAU', pad: 1 }).concat(p('vest-denim', JEANS_L)); },
    'vestido-doces': function (c) { return low('skirt-frill', light(c, 0.2), 'doces').concat(top(c, { sl: 'puff', est: 'doces', tuck: 1, trim: WHITE }), p('collar-doll')); },
    neve: function (c) { return low('quilt-pants', c).concat(p('quilt', c), p('zip'), p('hood-fur', c)); },
    dino: function (c) { return low('footies', c).concat(top(c, { sl: 'long' }), p('belly', light(c, 0.55)), p('hood-dino', { base: c, accent: '#ff9a4d' })); },
    noel: function () { return top(RED, { sl: 'long' }).concat(p('trim', FUR), p('belt', '#33283a'), p('hood-fur', RED)); },
    abobora: function () { return [p('pumpkin', '#ff9430'), p('hood-pumpkin', '#ff9430')]; },
    pinguim: function () { return top('#fbfaf7', { sl: 'long', sleeve: '#33323f' }).concat(p('cape', '#33323f'), p('hood-penguin', '#33323f')); },
    'heroi-raio': function () { return hero('#2ec4b6', '#ffd447', 'raio'); }, 'heroi-estrela': function () { return hero('#8a5cd6', '#ffd447', 'estrela'); }, 'heroi-coracao': function () { return hero('#ff7a59', '#ffffff', 'coracao'); },
    'heroi-gota': function () { return hero('#4fb3f0', '#e8f7ff', 'gota'); }, 'heroi-folha': function () { return hero('#5fbf5a', '#fff09a', 'folha'); }, 'heroi-lua': function () { return hero('#4a4f92', '#f2e6ff', 'lua'); },
    duende: function () { return low('pants', '#f4f1ea', 'faixas-elfo').concat(top('#2fa37a', { sl: 'long', trim: '#f4e6c8' }), p('buttons'), p('belt', '#6a4222'), { n: 'acc/gorro-elfo', c: { base: '#2fa37a' }, spare: 'cabeca' }, { n: 'acc/bota-elfo', c: { base: '#2fa37a' }, spare: 'pes' }); },
    'boneco-neve': function () { return top('#f7f7fa', { sl: 'long' }).concat(p('buttons', '#33303a'), p('cape', '#f7f7fa'), { n: 'acc/cachecol-trico', c: { base: '#d8434f' }, spare: 'pescoco' }, p('hood-snow', '#f7f7fa')); },
    'vestido-brilho': function (c) { return low('tutu', light(c, 0.12), 'glitter').concat(top(c, { sl: null, body: 'cami', tuck: 1, est: 'glitter' })); },
    'vestido-listrado': function () { return low('skirt', '#f9c4d8', 'faixas-arco', { light: WHITE }).concat(top('#f9c4d8', { est: 'faixas-arco', tuck: 1, trim: WHITE })); },
    'vestido-carinhas': function (c) { return low('skirt', c, 'carinhas').concat(top(c, { sl: null, body: 'cami', tuck: 1, est: 'carinhas' })); },
    'vestido-amarrado': function (c) { return low('skirt-frill', c).concat(top(c, { sl: null, body: 'cami', tuck: 1 })); },
    'macacao-cachorrinho': function () { return low('footies', '#a3b6c9', 'cachorrinhos').concat(top('#a3b6c9', { sl: 'long', est: 'cachorrinhos', trim: '#2f3f6e' }), p('zip'), p('pom-tail')); },
    macacaozinho: function (c) { return low('shorts', c, 'bichinhos').concat(top(c, { est: 'bichinhos' }), p('collar-doll')); },
    'macacao-dinos': function () { return low('footies', '#8fae6a', 'dinos').concat(top('#8fae6a', { sl: 'long', est: 'dinos' }), p('zip')); },
    'pijama-espacial': function () { return low('footies', '#3a4c84', 'espaco').concat(top('#3a4c84', { sl: 'long', est: 'espaco' }), p('buttons')); },
    camisola: function (c) { return [p('nightgown', c, { tex: 'emb:coracao-bichinhos', chest: 1 })]; },
    'macacao-noel': function () { return low('pants', RED).concat(top(RED, { sl: 'long' }), p('trim', FUR), p('belt', '#33283a'), p('hood-fur', RED)); },
    'tunica-magia': function () { return top(WHITE, { sl: 'long', sleeve: '#3a3546' }).concat(p('collar-shirt', WHITE), p('tie', { base: '#f2c14e', light: '#33303a' }), p('robe', '#3a3546', { tex: 'emb:escudo' }), p('s-wide', '#3a3546')); },
    marinheiro: function () { return low('bermuda', '#2f3f6e').concat(top(WHITE, { trim: '#2f3f6e' }), p('collar-sailor', { base: '#2f3f6e', accent: '#d8434f' })); },
    sapo: function () { return low('footies', '#6cc04a').concat(top('#6cc04a', { sl: 'long' }), p('belly', '#d8f0b0'), p('hood-frog', '#6cc04a')); },
    'camiseta-coracao-dourado': function (c) { return top(c, { emb: 'coracao-dourado' }); }, 'camiseta-coracao': function (c) { return top(c, { emb: 'coracao-rosa' }); }, 'camiseta-turma': function () { return top(WHITE, { emb: 'turma' }); },
    'camiseta-surfe': function () { return top('#5fa8e0', { est: 'praia' }); }, 'camiseta-quadros': function () { return top('#3a4c84', { emb: 'quadros', trim: '#ffd447' }); }, 'raglan-coruja': function () { return top(WHITE, { emb: 'coruja', sleeve: '#d8434f', trim: '#d8434f' }); },
    'raglan-natal': function () { return top(WHITE, { sl: 'long', est: 'natal', sleeve: RED, trim: RED }); }, 'listrada-noel': function () { return top(WHITE, { est: 'listras-pb', emb: 'noel' }); }, gamer: function () { return top(WHITE, { text: 'GAMER', pad: 1 }); },
    'camiseta-capivaras': function () { return top('#7cc48a', { est: 'capivaras' }); }, 'camiseta-jeans': function () { return top(JEANS_L, { emb: 'ursinho' }); }, 'regata-bff': function (c) { return top(c, { sl: null, body: 'tank', text: '#BFF' }); },
    'blusa-tule': function (c) { return top(c, { sl: 'puff', est: 'glitter', trim: WHITE }); }, 'blusa-babado': function (c) { return top(c, { sl: 'frill' }); }, 'camiseta-laco': function () { return top(WHITE, { est: 'bichinhos' }).concat(p('tie-bow', '#f58cc0')); },
    'moletom-listras': function (c) { return top(c, { body: 'knit', sl: 'knit', est: 'faixas' }).concat(p('hood-down', c)); }, 'colete-capuz': function (c) { return top('#bfe0f6').concat(p('vest-knit', c)); },
    'jaqueta-estrelas': function () { return top('#fbfaf7').concat(p('jacket-varsity', '#7a4ec8', { tex: 'est:estrelas', only: 'top' }), p('jacket-varsity', '#f4efe6', { only: 'sleeve' })); }, 'jaqueta-jeans': function () { return top('#fbfaf7', { emb: 'capivara' }).concat(p('jacket-denim', JEANS)); },
    'casaco-pelucia': function (c) { return [p('fleece', c), p('fleece-hood', c)]; }
  };
  var LOW = {
    'tutu-arco': function () { return low('tutu', '#8fc3ef', 'glitter', { light: '#f7a8cc', accent: '#f2d27a', mark: '#b8a0ee' }); }, 'tutu-glitter': function (c) { return low('tutu', c, 'glitter'); }, 'tutu-jeans': function (c) { return [p('tutu-fluffy', c), p('waist-denim', JEANS)]; },
    'tutu-pompons': function (c) { return low('tutu', c).concat(p('pompoms')); }, 'saia-babado': function (c) { return low('skirt-frill', c); }, 'saia-jeans': function (c) { return [p('skirt', { base: c, light: light(c, 0.35) }, { tex: 'emb:gatinho' }), p('waist-denim', c)]; }, 'saia-folk': function (c) { return low('skirt-long', c, 'bordado'); },
    'short-jeans': function (c) { return low('shorts-denim', c); }, 'short-rasgado': function (c) { return low('shorts-ragged', c); }, 'short-moletom': function (c) { return low('shorts', c).concat(p('cord')); }, 'short-cordao': function (c) { return low('shorts', c).concat(p('cord')); }, 'short-sapinhos': function () { return low('shorts', '#6fa8dc', 'sapinhos').concat(p('cord')); },
    'short-malha': function (c) { return low('shorts', c); }, 'short-esportivo': function (c) { return low('shorts', c, '', { accent: WHITE }); }, bermuda: function (c) { return low('bermuda', c); }, sunga: function (c) { return low('briefs', c, '', { accent: U.claro(c, 0) === c && parseInt(c.slice(1, 3), 16) > 150 ? '#3a3546' : WHITE }); },
    calca: function (c) { return low('pants', c); }, 'calca-jeans': function (c) { return low('jeans', c); }, 'calca-elfo': function () { return low('pants', '#3f9a5a', 'faixas-elfo'); }, 'calca-camuflada': function (c) { return low('pants', c, 'camuflado').concat(p('pocket', { base: c }, { tex: 'est:camuflado' })); }, 'calca-pijama': function () { return low('pants', '#86acd8', 'cachorrinhos'); }
  };
  root.BuddyWear = {
    outfit: OUT, bottom: LOW,
    // the pieces of this buddy's clothes, in order. c: colour picked for the outfit (or the usual one), b: for the bottom
    of: function (a, D, c, b) {
      var R = D.roupa[a.roupa], skirt = a.baixo && D.baixo[a.baixo] && D.baixo[a.baixo].saia && R && R.grupo !== 'inteira', l = [], up = R && OUT[a.roupa] ? OUT[a.roupa](c, R.estampa ? a.estampa : (R.padrao || {}).estampa) : [];
      if (a.baixo && LOW[a.baixo] && !(R && R.grupo === 'inteira')) l = LOW[a.baixo](b);
      if (skirt) up.forEach(function (q) { if (/^wear\/(trunk|knit|cami)$/.test(q.n)) q.n += '-in'; });
      l = l.concat(up).filter(function (q) { return !(q.spare && a.acess && a.acess[q.spare]) && !(/^wear\/hood-?/.test(q.n) && q.n !== 'wear/hood-down' && a.acess && a.acess.cabeca); });
      if (a.patch && a.patch !== 'nenhum') { var t = up.filter(function (q) { return q.chest; })[0]; if (t) t.tex = (t.tex ? t.tex + '|' : '') + 'patch:' + a.patch; }
      return l;
    }
  };
})(window);
