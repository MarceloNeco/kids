/* Purpurina Nova Era: everything she can wear (spec: docs/specs/purpurina-personagem-pintada.md, section 10).
   A look = { top, bottom, hair, scene, skin, hairColor, topColor, bottomColor } plus the accessories { head, glasses, ears, neck, back,
   bag } and the make-up { lips, shadow, cheeks, paint } (section 11; 'none' = without), always ids of the lists below. This file knows
   the pieces, turns looks of the old doll into painted ones, draws surprises and scores the challenges. No screen here.
   name = [pt, en, es]. Pictures: painted/<kind>-<id>.webp; thumbnails: painted/thumbs.webp (order of the lists). */
(function (root) {
  'use strict';
  // arms = extra opening of the arms in degrees (wide sleeves and skirts); tone = colour of the painting itself, for the challenges
  const TOPS = [
    { id: 'plain', name: ['Camiseta branca', 'White T-shirt', 'Camiseta blanca'], arms: 0, tone: 'white' },
    { id: 'ruffles', name: ['Blusa de babado', 'Ruffle blouse', 'Blusa de volantes'], arms: 1, tone: 'white' },
    { id: 'sun', name: ['Camiseta de sol', 'Sunny T-shirt', 'Camiseta de sol'], arms: 0, tone: 'green' },
    { id: 'ballet', name: ['Blusa de lacinho', 'Bow T-shirt', 'Camiseta de lacito'], arms: 0, tone: 'pink' },
    { id: 'hoodie', name: ['Moletom', 'Hoodie', 'Sudadera'], arms: 3, tone: 'red' },
    { id: 'jacket', name: ['Jaqueta', 'Jacket', 'Cazadora'], arms: 2, tone: 'purple' },
    { id: 'stars', name: ['Pijama de lua', 'Moon pajama top', 'Pijama de luna'], arms: 2, tone: 'blue' },
    { id: 'glitter', name: ['Blusa de brilho', 'Sparkly top', 'Blusa de brillo'], arms: 3, tone: 'purple' },
    { id: 'fairy', name: ['Blusa de fada', 'Fairy top', 'Blusa de hada'], arms: 3, tone: 'blue' },
    { id: 'satin', name: ['Blusa de princesa', 'Princess top', 'Blusa de princesa'], arms: 2, tone: 'pink' },
    { id: 'dungarees', name: ['Jardineira', 'Dungarees', 'Peto vaquero'], arms: 1, tone: 'blue' }
  ];
  // sole = where the shoe touches the floor; cloth = skirt (start, end, how much it follows the legs, how much it swings);
  // wide = its shadow; cut = where the blouse goes inside the skirt
  const BOTTOMS = [
    { id: 'jeans', name: ['Jeans claro', 'Light jeans', 'Vaqueros claros'], arms: 0, sole: 1221, tone: 'blue' },
    { id: 'leggings', name: ['Legging', 'Leggings', 'Leggings'], arms: 0, sole: 1221, tone: 'gray' },
    { id: 'joggers', name: ['Calça de moletom', 'Joggers', 'Pantalón de chándal'], arms: 0, sole: 1197, tone: 'green' },
    { id: 'stars', name: ['Calça de pijama', 'Pajama pants', 'Pantalón de pijama'], arms: 0, sole: 1200, tone: 'blue' },
    { id: 'dark', name: ['Jeans escuro', 'Dark jeans', 'Vaqueros oscuros'], arms: 0, sole: 1225, tone: 'blue' },
    { id: 'pleats', name: ['Saia de pregas', 'Pleated skirt', 'Falda plisada'], arms: 3, sole: 1199, tone: 'yellow', cloth: { waist: 580, hem: 756, follow: 0.55, swing: 9 } },
    { id: 'denim', name: ['Saia jeans', 'Denim skirt', 'Falda vaquera'], arms: 5, sole: 1195, tone: 'blue', cut: 493, cloth: { waist: 490, hem: 800, follow: 0.55, swing: 8 } },
    { id: 'tutu', name: ['Tutu de balé', 'Ballet tutu', 'Tutú de ballet'], arms: 10, sole: 1182, tone: 'pink', cut: 494, cloth: { waist: 510, hem: 705, follow: 0.3, swing: 9 } },
    { id: 'tulle', name: ['Saia de festa', 'Party skirt', 'Falda de fiesta'], arms: 9, sole: 1194, tone: 'purple', wide: 240, cut: 462, cloth: { waist: 470, hem: 835, follow: 0.4, swing: 17 } },
    { id: 'petals', name: ['Saia de pétalas', 'Petal skirt', 'Falda de pétalos'], arms: 10, sole: 1215, tone: 'blue', wide: 240, cut: 482, cloth: { waist: 490, hem: 835, follow: 0.4, swing: 17 } },
    { id: 'gown', name: ['Saia de princesa', 'Princess skirt', 'Falda de princesa'], arms: 15, sole: 1191, tone: 'pink', wide: 330, cut: 487, cloth: { waist: 486, hem: 1040, follow: 0.3, swing: 26 } }
  ];
  const HAIRS = [
    { id: 'loose', name: ['Cabelo solto', 'Loose hair', 'Pelo suelto'], back: true }, { id: 'bun', name: ['Coque', 'Bun', 'Moño'] }, { id: 'curly', name: ['Cachinhos', 'Curls', 'Rizos'] },
    { id: 'pigtails', name: ['Maria-chiquinha', 'Pigtails', 'Coletas'] }, { id: 'bob', name: ['Chanel', 'Bob', 'Melena corta'] }, { id: 'braids', name: ['Tranças', 'Braids', 'Trenzas'] }
  ];
  const SCENES = [
    { id: 'camarim', name: ['Camarim', 'Dressing room', 'Camerino'] }, { id: 'provador', name: ['Provador', 'Fitting room', 'Probador'] }, { id: 'manicure', name: ['Salão de unhas', 'Nail salon', 'Salón de uñas'] },
    { id: 'maquiagem', name: ['Penteadeira', 'Vanity table', 'Tocador'] }, { id: 'passarela', name: ['Passarela', 'Runway', 'Pasarela'] }, { id: 'quarto', name: ['Quarto', 'Bedroom', 'Habitación'] },
    { id: 'praia', name: ['Praia', 'Beach', 'Playa'] }, { id: 'castelo', name: ['Castelo', 'Castle', 'Castillo'] }, { id: 'palco', name: ['Palco', 'Stage', 'Escenario'] },
    { id: 'jardim', name: ['Jardim', 'Garden', 'Jardín'] }, { id: 'neve', name: ['Neve', 'Snow', 'Nieve'] }, { id: 'festa', name: ['Festa', 'Party', 'Fiesta'] }, { id: 'mar', name: ['Fundo do mar', 'Under the sea', 'Fondo del mar'] }
  ];
  // color null = as it was painted
  const SKINS = [
    { id: 's1', color: '#f5cdb4', name: ['Pele bem clara', 'Very light skin', 'Piel muy clara'] }, { id: 's2', color: '#eab892', name: ['Pele clara', 'Light skin', 'Piel clara'] }, { id: 's3', color: null, dot: '#dc9570', name: ['Pele dourada', 'Golden skin', 'Piel dorada'] },
    { id: 's4', color: '#b87a52', name: ['Pele morena', 'Tan skin', 'Piel morena'] }, { id: 's5', color: '#8d5638', name: ['Pele marrom', 'Brown skin', 'Piel marrón'] }, { id: 's6', color: '#5f3825', name: ['Pele negra', 'Deep brown skin', 'Piel negra'] }
  ];
  const HAIR_COLORS = [
    { id: 'own', color: null, name: ['Cor natural', 'Natural color', 'Color natural'] }, { id: 'black', color: '#2a2430', name: ['Cabelo preto', 'Black hair', 'Pelo negro'] }, { id: 'red', color: '#b5482f', name: ['Cabelo ruivo', 'Red hair', 'Pelo pelirrojo'] },
    { id: 'blonde', color: '#e8c27a', name: ['Cabelo loiro', 'Blonde hair', 'Pelo rubio'] }, { id: 'pink', color: '#e87fb4', name: ['Cabelo rosa', 'Pink hair', 'Pelo rosa'] }, { id: 'purple', color: '#8b5fc7', name: ['Cabelo roxo', 'Purple hair', 'Pelo morado'] }, { id: 'blue', color: '#5b8fe0', name: ['Cabelo azul', 'Blue hair', 'Pelo azul'] }
  ];
  const COLORS = [
    { id: 'own', color: null, name: ['Cor original', 'Original color', 'Color original'] }, { id: 'pink', color: '#f29ac0', name: ['Rosa', 'Pink', 'Rosa'] }, { id: 'red', color: '#e94f6b', name: ['Vermelho', 'Red', 'Rojo'] }, { id: 'yellow', color: '#f7c948', name: ['Amarelo', 'Yellow', 'Amarillo'] },
    { id: 'green', color: '#58b67a', name: ['Verde', 'Green', 'Verde'] }, { id: 'blue', color: '#4f9fe0', name: ['Azul', 'Blue', 'Azul'] }, { id: 'purple', color: '#8d6bd1', name: ['Roxo', 'Purple', 'Morado'] }, { id: 'white', color: '#f5f1f2', name: ['Branco', 'White', 'Blanco'] }, { id: 'black', color: '#3a3a4a', name: ['Preto', 'Black', 'Negro'] }
  ];
  // accessories: painted/acc-<kind>-<id>.webp. at = where it goes on the painting (720 x 1280): middle, top, width, and height / width
  const GEAR = {
    head: [
      { id: 'bow', name: ['Laço', 'Hair bow', 'Lazo'], at: [360, 14, 140, 0.792] }, { id: 'tiara', name: ['Tiara de princesa', 'Princess tiara', 'Tiara de princesa'], at: [360, 20, 168, 0.637] }, { id: 'flowers', name: ['Coroa de flores', 'Flower crown', 'Corona de flores'], at: [360, 36, 206, 0.544] },
      { id: 'cat', name: ['Orelhas de gatinho', 'Cat ears', 'Orejas de gatito'], at: [360, 16, 204, 0.618] }, { id: 'straw', name: ['Chapéu de palha', 'Straw hat', 'Sombrero de paja'], at: [360, -34, 374, 0.515] }, { id: 'beret', name: ['Boina', 'Beret', 'Boina'], at: [352, 8, 252, 0.636] },
      { id: 'beanie', name: ['Gorro', 'Beanie', 'Gorro'], at: [360, -82, 220, 1.15] }, { id: 'unicorn', name: ['Tiara de unicórnio', 'Unicorn headband', 'Diadema de unicornio'], at: [360, -30, 220, 0.795] }, { id: 'stars', name: ['Tiara de estrelas', 'Star headband', 'Diadema de estrellas'], at: [360, -24, 224, 0.719] }],
    glasses: [
      { id: 'heart', name: ['Óculos de coração', 'Heart glasses', 'Gafas de corazón'], at: [360, 149, 192, 0.409] }, { id: 'round', name: ['Óculos redondos', 'Round glasses', 'Gafas redondas'], at: [360, 150, 192, 0.417] }, { id: 'star', name: ['Óculos de estrela', 'Star glasses', 'Gafas de estrella'], at: [360, 137, 200, 0.4825] },
      { id: 'cateye', name: ['Óculos gatinho', 'Cat-eye glasses', 'Gafas de gato'], at: [360, 147, 194, 0.374] }, { id: 'sun', name: ['Óculos de sol', 'Sunglasses', 'Gafas de sol'], at: [360, 147, 190, 0.445] }, { id: 'red', name: ['Óculos vermelhos', 'Red glasses', 'Gafas rojas'], at: [360, 150, 190, 0.376] }],
    ears: [
      { id: 'pearl', name: ['Brinco de pérola', 'Pearl earrings', 'Pendientes de perla'], at: [272, 214, 20, 1.987] }, { id: 'heart', name: ['Brinco de coração', 'Heart earrings', 'Pendientes de corazón'], at: [272, 214, 24, 1.667] },
      { id: 'star', name: ['Brinco de estrela', 'Star earrings', 'Pendientes de estrella'], at: [272, 214, 25, 1.7] }, { id: 'hoop', name: ['Brinco de argola', 'Hoop earrings', 'Pendientes de aro'], at: [272, 214, 32, 1.378] }],
    neck: [
      { id: 'pearls', name: ['Colar de pérolas', 'Pearl necklace', 'Collar de perlas'], at: [360, 296, 84, 0.845] }, { id: 'heart', name: ['Colar de coração', 'Heart necklace', 'Collar de corazón'], at: [360, 297, 80, 1.006] },
      { id: 'beads', name: ['Colar de bolinhas', 'Bead necklace', 'Collar de bolitas'], at: [360, 296, 88, 0.841] }, { id: 'star', name: ['Colar de estrela', 'Star necklace', 'Collar de estrella'], at: [360, 297, 80, 0.975] }],
    // flap = the wings open and close; swing = the cloth goes with the walk
    back: [
      { id: 'butterfly', name: ['Asas de borboleta', 'Butterfly wings', 'Alas de mariposa'], at: [360, 236, 560, 0.878], flap: 0.16 }, { id: 'angel', name: ['Asas de anjo', 'Angel wings', 'Alas de ángel'], at: [360, 250, 600, 0.854], flap: 0.12 },
      { id: 'fairy', name: ['Asas de fada', 'Fairy wings', 'Alas de hada'], at: [360, 226, 560, 0.953], flap: 0.16 }, { id: 'cape', name: ['Capa vermelha', 'Red cape', 'Capa roja'], at: [360, 318, 600, 0.901], swing: 16 }],
    // rings = where the strap is tied: left, right and height, as parts of the picture
    bag: [
      { id: 'bunny', name: ['Bolsa de coelho', 'Bunny bag', 'Bolso de conejo'], at: [452, 600, 118, 1.165], rings: [0.1, 0.91, 0.36] }, { id: 'heart', name: ['Bolsa de coração', 'Heart bag', 'Bolso de corazón'], at: [452, 622, 118, 0.898], rings: [0.09, 0.92, 0.06] },
      { id: 'strawberry', name: ['Bolsa de morango', 'Strawberry bag', 'Bolso de fresa'], at: [452, 606, 112, 1.0625], rings: [0.12, 0.9, 0.17] }, { id: 'sparkle', name: ['Bolsa de brilho', 'Sparkly bag', 'Bolso de brillo'], at: [452, 622, 124, 0.819], rings: [0.09, 0.9, 0.065] }]
  };
  // the same colours for lipstick, eye shadow and blush
  const MAKEUP = [
    { id: 'pink', color: '#ee6fa5', name: ['Rosa', 'Pink', 'Rosa'] }, { id: 'red', color: '#d8324a', name: ['Vermelho', 'Red', 'Rojo'] }, { id: 'peach', color: '#f57f45', name: ['Pêssego', 'Peach', 'Melocotón'] },
    { id: 'purple', color: '#9a62cf', name: ['Roxo', 'Purple', 'Morado'] }, { id: 'blue', color: '#4f95e6', name: ['Azul', 'Blue', 'Azul'] }, { id: 'gold', color: '#dfa940', name: ['Dourado', 'Gold', 'Dorado'] }
  ];
  // face paint: at = one place, or two (the second one is mirrored)
  const PAINTS = [
    { id: 'butterfly', name: ['Borboleta no rosto', 'Butterfly on the face', 'Mariposa en la cara'], ats: [[402, 207, 38, 0.808]] }, { id: 'rainbow', name: ['Arco-íris no rosto', 'Rainbow on the face', 'Arcoíris en la cara'], ats: [[402, 211, 40, 0.592]] },
    { id: 'flowers', name: ['Flores no rosto', 'Flowers on the face', 'Flores en la cara'], ats: [[403, 206, 40, 0.9]] }, { id: 'stars', name: ['Estrelas no rosto', 'Stars on the face', 'Estrellas en la cara'], ats: [[402, 206, 44, 0.767]] },
    { id: 'hearts', name: ['Corações no rosto', 'Hearts on the face', 'Corazones en la cara'], ats: [[403, 204, 29, 1.375]] }, { id: 'gems', name: ['Pedrinhas no rosto', 'Gems on the face', 'Brillantes en la cara'], ats: [[403, 205, 40, 0.9]] }
  ];
  const SETS = [
    { id: 'princess', name: ['Princesa', 'Princess', 'Princesa'], top: 'satin', bottom: 'gown', hair: 'loose', gear: { head: 'tiara', neck: 'pearls', ears: 'pearl' } }, { id: 'party', name: ['Festa', 'Party', 'Fiesta'], top: 'glitter', bottom: 'tulle', hair: 'curly', gear: { ears: 'star', bag: 'sparkle' } },
    { id: 'fairy', name: ['Fada', 'Fairy', 'Hada'], top: 'fairy', bottom: 'petals', hair: 'braids', gear: { head: 'flowers', back: 'fairy' } }, { id: 'ballet', name: ['Bailarina', 'Ballerina', 'Bailarina'], top: 'ballet', bottom: 'tutu', hair: 'bun', gear: { head: 'bow', ears: 'pearl' } },
    { id: 'sunny', name: ['Dia de sol', 'Sunny day', 'Día de sol'], top: 'sun', bottom: 'denim', hair: 'pigtails', gear: { head: 'straw', glasses: 'heart' } }, { id: 'school', name: ['Saia amarela', 'Yellow skirt', 'Falda amarilla'], top: 'plain', bottom: 'pleats', hair: 'bob', gear: { glasses: 'round', bag: 'strawberry' } },
    { id: 'city', name: ['Passeio', 'City walk', 'Paseo'], top: 'jacket', bottom: 'leggings', hair: 'curly', gear: { head: 'beret', bag: 'heart' } }, { id: 'romantic', name: ['Romântica', 'Romantic', 'Romántica'], top: 'ruffles', bottom: 'jeans', hair: 'loose', gear: { neck: 'heart', ears: 'heart' } },
    { id: 'cozy', name: ['Quentinha', 'Cozy', 'Calentita'], top: 'hoodie', bottom: 'joggers', hair: 'bun', gear: { head: 'beanie' } }, { id: 'farm', name: ['Jardineira jeans', 'Denim dungarees', 'Peto vaquero'], top: 'dungarees', bottom: 'dark', hair: 'pigtails', gear: { neck: 'beads' } },
    { id: 'sleep', name: ['Pijama', 'Pajamas', 'Pijama'], top: 'stars', bottom: 'stars', hair: 'braids' }, { id: 'sparkle', name: ['Brilho e jeans', 'Sparkle and jeans', 'Brillo y vaqueros'], top: 'glitter', bottom: 'jeans', hair: 'bob', gear: { head: 'stars', glasses: 'star' } }
  ];
  const by = (list, id) => list.find(x => x.id === id);

  // ---------- challenges: each tip is a rule about the look ----------
  const has = (key, ...ids) => e => ids.includes(e[key]);
  const tone = (e, k) => e[k + 'Color'] === 'own' ? by(k === 'top' ? TOPS : BOTTOMS, e[k]).tone : e[k + 'Color'];
  const wears = (...tones) => e => tones.includes(tone(e, 'top')) || tones.includes(tone(e, 'bottom'));
  const any = key => e => e[key] !== 'none';
  const skirt = e => !!by(BOTTOMS, e.bottom).cloth;
  const tip = (pt, en, es, ok) => ({ name: [pt, en, es], ok });
  const CHALLENGES = [
    { id: 'praia', icon: '🏖️', scene: 'praia', name: ['Festa na praia', 'Beach party', 'Fiesta en la playa'], tips: [
      tip('Blusa fresquinha: de sol ou de babado', 'A cool top: sunny or with ruffles', 'Blusa fresquita: de sol o de volantes', has('top', 'sun', 'ruffles')),
      tip('Saia curta: jeans ou de pregas', 'A short skirt: denim or pleated', 'Falda corta: vaquera o plisada', has('bottom', 'denim', 'pleats')),
      tip('Uma peça amarela', 'Something yellow', 'Algo amarillo', wears('yellow'))] },
    { id: 'baile', icon: '👑', scene: 'castelo', name: ['Baile de princesa', 'Princess ball', 'Baile de princesas'], tips: [
      tip('Saia de princesa', 'The princess skirt', 'Falda de princesa', has('bottom', 'gown')),
      tip('Blusa de princesa, de fada ou de brilho', 'A princess, fairy or sparkly top', 'Blusa de princesa, de hada o de brillo', has('top', 'satin', 'fairy', 'glitter')),
      tip('Cabelo arrumado: coque ou tranças', 'Hair up: a bun or braids', 'Pelo recogido: moño o trenzas', has('hair', 'bun', 'braids'))] },
    { id: 'show', icon: '🎤', scene: 'palco', name: ['Show de pop star', 'Pop star concert', 'Concierto de estrella del pop'], tips: [
      tip('Blusa de brilho ou jaqueta', 'A sparkly top or a jacket', 'Blusa de brillo o cazadora', has('top', 'glitter', 'jacket')),
      tip('Saia de festa ou legging', 'A party skirt or leggings', 'Falda de fiesta o leggings', has('bottom', 'tulle', 'leggings')),
      tip('Cabelo rosa, roxo ou azul', 'Pink, purple or blue hair', 'Pelo rosa, morado o azul', has('hairColor', 'pink', 'purple', 'blue'))] },
    { id: 'piquenique', icon: '🌸', scene: 'jardim', name: ['Piquenique no jardim', 'Garden picnic', 'Pícnic en el jardín'], tips: [
      tip('Uma saia, a que você quiser', 'A skirt, any skirt you like', 'Una falda, la que quieras', skirt),
      tip('Blusa de babado ou de lacinho', 'A ruffle or bow top', 'Blusa de volantes o de lacito', has('top', 'ruffles', 'ballet')),
      tip('Maria-chiquinha ou tranças', 'Pigtails or braids', 'Coletas o trenzas', has('hair', 'pigtails', 'braids'))] },
    { id: 'pijama', icon: '🌙', scene: 'quarto', name: ['Festa do pijama', 'Sleepover', 'Fiesta de pijamas'], tips: [
      tip('Blusa de pijama', 'The pajama top', 'La camiseta de pijama', has('top', 'stars')),
      tip('Calça de pijama com pantufa de coelho', 'Pajama pants with bunny slippers', 'Pantalón de pijama con zapatillas de conejo', has('bottom', 'stars')),
      tip('Cabelo preso para dormir', 'Hair tied up for bed', 'Pelo recogido para dormir', has('hair', 'bun', 'braids', 'pigtails'))] },
    { id: 'neve', icon: '❄️', scene: 'neve', name: ['Dia de neve', 'Snow day', 'Día de nieve'], tips: [
      tip('Moletom ou jaqueta', 'A hoodie or a jacket', 'Sudadera o cazadora', has('top', 'hoodie', 'jacket')),
      tip('Calça para não passar frio', 'Pants, to stay warm', 'Pantalón, para no pasar frío', e => !skirt(e)),
      tip('Uma peça azul, da cor do inverno', 'Something blue, like winter', 'Algo azul, como el invierno', wears('blue'))] },
    { id: 'aniversario', icon: '🎂', scene: 'festa', name: ['Festa de aniversário', 'Birthday party', 'Fiesta de cumpleaños'], tips: [
      tip('Saia rodada: de festa, tutu ou de princesa', 'A full skirt: party, tutu or princess', 'Falda con vuelo: de fiesta, tutú o de princesa', has('bottom', 'tulle', 'tutu', 'gown')),
      tip('Cachinhos ou maria-chiquinha', 'Curls or pigtails', 'Rizos o coletas', has('hair', 'curly', 'pigtails')),
      tip('Uma peça rosa', 'Something pink', 'Algo rosa', wears('pink'))] },
    { id: 'sereia', icon: '🧜‍♀️', scene: 'mar', name: ['Sereia no fundo do mar', 'Mermaid under the sea', 'Sirena en el fondo del mar'], tips: [
      tip('Saia de pétalas, que parece escama', 'The petal skirt: it looks like scales', 'Falda de pétalos: parecen escamas', has('bottom', 'petals')),
      tip('Blusa de fada ou de brilho', 'A fairy or sparkly top', 'Blusa de hada o de brillo', has('top', 'fairy', 'glitter')),
      tip('Cabelo azul, roxo ou rosa', 'Blue, purple or pink hair', 'Pelo azul, morado o rosa', has('hairColor', 'blue', 'purple', 'pink'))] },
    { id: 'joias', icon: '💎', scene: 'castelo', name: ['Noite das joias', 'Jewelry night', 'Noche de joyas'], tips: [
      tip('Um brinco bem bonito', 'Pretty earrings', 'Unos pendientes bonitos', any('ears')),
      tip('Um colar', 'A necklace', 'Un collar', any('neck')),
      tip('A tiara de princesa', 'The princess tiara', 'La tiara de princesa', has('head', 'tiara'))] }
  ];
  const score = (e, c) => c.tips.map(t => t.ok(e));
  // a challenge starts from simple clothes, in its own place, with the same girl (skin and hair)
  function start(c, e) { const n = { ...clean(e), ...BARE, ...CLEAN, top: 'plain', bottom: 'leggings', topColor: 'own', bottomColor: 'own', scene: c.scene }; if (score(n, c).filter(Boolean).length === 3) n.hair = 'bob'; return n; }

  // ---------- looks of the old doll: the closest painted piece ----------
  const list = s => Object.fromEntries(s.split(' ').map(p => p.split(':')));
  const OLD = {
    dress: { princesa: ['satin', 'gown'], gala: ['satin', 'gown'], sereia: ['fairy', 'petals'], rodado: ['glitter', 'tulle'], festa: ['glitter', 'tulle'], tomara: ['glitter', 'tulle'], verao: ['sun', 'denim'], camisola: ['stars', 'stars'], jardineira: ['dungarees', 'dark'], macacao: ['dungarees', 'dark'], casaco: ['jacket', 'leggings'], fada: ['fairy', 'petals'] },
    top: list('camiseta:plain regata:sun babados:ruffles sueter:hoodie jaqueta:jacket pijama:stars moletom:hoodie camisa:plain ombro:ruffles laco:ballet colete:jacket disco:glitter jaquetaGola:jacket'),
    skirt: list('curta:pleats tutu:tutu longa:gown pregas:pleats balone:tulle camadas:petals jeans:denim'),
    trousers: list('jeans:jeans shorts:jeans legging:leggings pantalona:dark pijama:stars bermuda:dark jogger:joggers rasgada:jeans'),
    hair: list('longo:loose ondulado:loose cacheado:curly rabo:bun chiquinhas:pigtails coque:bun chanel:bob trancas:braids franja:bob afro:curly puffs:pigtails lateral:loose trancaLado:braids meio:loose pixie:bob sereia:loose coqueDuplo:pigtails box:braids cortina:loose lob:bob rabinhoAlto:bun coroaTranca:braids coqueBaguncado:bun cachosCurtos:curly ondasLongas:loose franjinha:bob chiquinhasBaixas:pigtails dreads:braids ondasLado:loose cacheadoLongo:curly lisoPontas:loose lisoRepartido:loose chanelPontas:bob pontasFora:bob cachinhos:curly encaracolado:curly rabinhoCachos:curly curtinho:bob topete:bob cachosSoltos:curly armado:curly armadoLongo:curly'),
    skin: list('p1:s1 p2:s1 p3:s2 p4:s3 p5:s4 p6:s4 p7:s5 p8:s6 p9:s1 p10:s2 p11:s4 p12:s6'),
    hairColor: list('preto:black escuro:own castanho:own ruivo:red loiroEscuro:blonde loiro:blonde platinado:blonde rosa:pink lilas:purple azul:blue menta:blue'),
    color: list('chiclete:pink rosaclaro:pink vermelho:red coral:red amarelo:yellow menta:green verde:green ceu:blue azul:blue lilas:purple roxo:purple branco:white preto:black dourado:yellow prata:white rose:pink nude:white marrom:black vinho:red turquesa:blue laranja:yellow'),
    head: list('tiara:tiara coroa:tiara flores:flowers chapeu:straw gorro:beanie orelhas:cat diadema:tiara faixa:bow unicornio:unicorn estrelas:stars'),
    bow: list('alto:bow lado:bow dois:bow estrela:stars presilhas:bow perolas:tiara borboletas:flowers florGrande:flowers lacao:bow'),
    glasses: list('sol:sun coracao:heart estrela:star redondo:round retangular:red quadrado:red gatinho:cateye oval:round redondoGrande:round aviador:sun meioAro:red fininho:round'),
    ears: list('bolinha:pearl argola:hoop estrela:star coracao:heart gota:pearl perola:pearl diamante:pearl lua:star borboleta:heart flor:heart pingente:pearl cereja:heart cascata:hoop argolaPerola:hoop lacinho:heart franja:hoop morango:heart'),
    neck: list('perolas:pearls coracao:heart gargantilha:pearls estrela:star flores:beads diamantes:pearls medalhao:heart micangas:beads lua:star concha:pearls laco:heart duplo:pearls borboleta:heart corrente:heart'),
    bag: list('mao:sparkle ombro:sparkle coracao:heart cesta:strawberry praia:strawberry guardaChuva:sparkle'),
    paint: list('coracao:hearts estrela:stars lua:stars borboleta:butterfly arco:rainbow flor:flowers floco:gems concha:gems'),
    makeup: list('rosa:pink pessego:peach coral:peach lilas:purple vermelho:red azul:blue verde:blue dourado:gold marrom:gold roxo:purple prata:blue rosaclaro:pink chiclete:pink nude:peach cereja:red')
  };
  const old = (table, id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(OLD[table], id) ? OLD[table][id] : undefined;
  function convert(o) {
    const e = { scene: o.cenario, skin: old('skin', o.pele), hair: old('hair', o.cabelo), hairColor: old('hairColor', o.cabeloCor) }, dress = old('dress', o.vestido);
    Object.assign(e, { head: old('head', o.cabeca) || old('bow', o.laco), glasses: old('glasses', o.oculos), ears: old('ears', o.brincos), neck: old('neck', o.colar), bag: old('bag', o.bolsa), paint: old('paint', o.adesivo) });
    for (const [key, was] of [['lips', 'batom'], ['shadow', 'sombra'], ['cheeks', 'blush']]) if (o[was] && o[was] !== 'nenhum') e[key] = old('makeup', o[was + 'Cor']) || 'pink';
    if (dress) { [e.top, e.bottom] = dress; e.topColor = e.bottomColor = old('color', o.vestidoCor); return e; }
    e.top = old('top', o.blusa); if (e.top) e.topColor = old('color', o.blusaCor);
    const s = old('skirt', o.saia), t = old('trousers', o.calca); e.bottom = s || t; if (e.bottom) e.bottomColor = old('color', s ? o.saiaCor : o.calcaCor);
    return e;
  }

  const LISTS = { top: TOPS, bottom: BOTTOMS, hair: HAIRS, scene: SCENES, skin: SKINS, hairColor: HAIR_COLORS, topColor: COLORS, bottomColor: COLORS, ...GEAR, lips: MAKEUP, shadow: MAKEUP, cheeks: MAKEUP, paint: PAINTS }, KEYS = Object.keys(LISTS);
  const none = keys => Object.fromEntries(keys.map(k => [k, 'none'])), BARE = none(Object.keys(GEAR)), CLEAN = none(['lips', 'shadow', 'cheeks', 'paint']);   // without accessories; without make-up
  const fresh = () => ({ top: 'ruffles', bottom: 'jeans', hair: 'loose', scene: 'camarim', skin: 's3', hairColor: 'own', topColor: 'own', bottomColor: 'own', ...BARE, ...CLEAN });
  // anything that comes from the device or from another phone goes through here
  function clean(e) {
    const n = fresh(); if (!e || typeof e !== 'object') return n;
    const from = e.top === undefined && (e.cabelo !== undefined || e.vestido !== undefined || e.blusa !== undefined) ? convert(e) : e;
    for (const k of KEYS) if (by(LISTS[k], from[k])) n[k] = from[k];
    return n;
  }
  const same = (a, b) => KEYS.every(k => a[k] === b[k]);
  // a set brings its own accessories; the make-up is hers
  const wear = (e, set) => ({ ...e, top: set.top, bottom: set.bottom, hair: set.hair, topColor: 'own', bottomColor: 'own', ...BARE, ...set.gear });
  const toggle = (e, key, id) => ({ [key]: e[key] === id ? 'none' : id });
  // 🎲 new clothes and hair in another place; the girl keeps her skin. Now and then a new colour, an accessory or make-up
  function random(e, rnd) {
    const r = rnd || Math.random, one = (l, not) => { const c = l.filter(x => x.id !== not); return c[Math.floor(r() * c.length) % c.length].id; };
    const often = { head: 0.4, glasses: 0.2, ears: 0.3, neck: 0.3, back: 0.2, bag: 0.25, lips: 0.3, shadow: 0.2, cheeks: 0.3, paint: 0.15 }, extra = {}; for (const k in often) extra[k] = r() < often[k] ? one(LISTS[k]) : 'none';
    return { ...e, ...extra, top: one(TOPS, e.top), bottom: one(BOTTOMS, e.bottom), hair: one(HAIRS), scene: one(SCENES, e.scene), hairColor: r() < 0.35 ? one(HAIR_COLORS) : 'own', topColor: r() < 0.35 ? one(COLORS) : 'own', bottomColor: r() < 0.35 ? one(COLORS) : 'own' };
  }
  const SHEET = { set: 0, top: 12, bottom: 23, hair: 34, scene: 40 };   // place of each kind in thumbs.webp (8 per line, 7 lines)
  const api = { TOPS, BOTTOMS, HAIRS, SCENES, SKINS, HAIR_COLORS, COLORS, GEAR, MAKEUP, PAINTS, SETS, CHALLENGES, OLD, SHEET, by, fresh, clean, same, wear, toggle, random, start, score };
  root.PaintedLook = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
