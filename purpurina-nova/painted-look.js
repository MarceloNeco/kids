/* Purpurina Nova Era: everything she (or he) can wear (spec: docs/specs/purpurina-personagem-pintada.md, sections 10 to 12).
   A look = { who: girl or boy, age, top, bottom, hair, scene, skin, hairColor, topColor, bottomColor } plus the accessories { head, glasses, ears, neck, back,
   bag } and the make-up { lips, shadow, cheeks, paint } (section 11; 'none' = without), always ids of the lists below. This file knows
   the pieces, turns looks of the old doll into painted ones, draws surprises and scores the challenges. No screen here.
   name = [pt, en, es]. Pictures: painted/<kind>-<id>.webp; thumbnails: painted/thumbs.webp (order of the lists). */
(function (root) {
  'use strict';
  // who and how old (section 12): the same clothes for both; each one has the own hair. The age is only the proportions of the body
  const WHO = [{ id: 'girl', name: ['Menina', 'Girl', 'Niña'] }, { id: 'boy', name: ['Menino', 'Boy', 'Niño'] }];
  const AGES = [{ id: 'little', name: ['Até 5 anos', 'Up to 5 years', 'Hasta 5 años'] }, { id: 'kid', name: ['6 a 10 anos', '6 to 10 years', 'De 6 a 10 años'] }, { id: 'teen', name: ['11 a 15 anos', '11 to 15 years', 'De 11 a 15 años'] }, { id: 'grown', name: ['16 anos ou mais', '16 years or more', '16 años o más'] }];
  // boy = he may wear it; who: 'boy' = only he does; without boy, only she does (section 17: his clothes on him, her clothes on her)
  // arms = extra opening of the arms in degrees (wide sleeves and skirts); tone = colour of the painting itself, for the challenges
  const TOPS = [
    { id: 'plain', boy: 1, name: ['Camiseta branca', 'White T-shirt', 'Camiseta blanca'], arms: 0, tone: 'white' },
    { id: 'ruffles', name: ['Blusa de babado', 'Ruffle blouse', 'Blusa de volantes'], arms: 1, tone: 'white' },
    { id: 'sun', boy: 1, name: ['Camiseta de sol', 'Sunny T-shirt', 'Camiseta de sol'], arms: 0, tone: 'green' },
    { id: 'ballet', name: ['Blusa de lacinho', 'Bow T-shirt', 'Camiseta de lacito'], arms: 0, tone: 'pink' },
    { id: 'hoodie', name: ['Moletom', 'Hoodie', 'Sudadera'], arms: 3, tone: 'red' },
    { id: 'jacket', name: ['Jaqueta', 'Jacket', 'Cazadora'], arms: 2, tone: 'purple' },
    { id: 'stars', boy: 1, name: ['Pijama de lua', 'Moon pajama top', 'Pijama de luna'], arms: 2, tone: 'blue' },
    { id: 'glitter', name: ['Blusa de brilho', 'Sparkly top', 'Blusa de brillo'], arms: 3, tone: 'purple' },
    { id: 'fairy', name: ['Blusa de fada', 'Fairy top', 'Blusa de hada'], arms: 3, tone: 'blue' },
    { id: 'satin', name: ['Blusa de princesa', 'Princess top', 'Blusa de princesa'], arms: 2, tone: 'pink' },
    { id: 'dungarees', boy: 1, name: ['Jardineira', 'Dungarees', 'Peto vaquero'], arms: 1, tone: 'blue' },
    { id: 'football', boy: 1, who: 'boy', name: ['Camisa de futebol', 'Soccer jersey', 'Camiseta de fútbol'], arms: 1, tone: 'yellow' },
    { id: 'suit', boy: 1, who: 'boy', name: ['Paletó com gravata-borboleta', 'Suit jacket with bow tie', 'Chaqueta de traje con pajarita'], arms: 2, tone: 'blue' },
    { id: 'hero', boy: 1, who: 'boy', name: ['Roupa de super-herói', 'Superhero top', 'Traje de superhéroe'], arms: 1, tone: 'red' },
    { id: 'dino', boy: 1, who: 'boy', name: ['Blusa de dinossauro', 'Dinosaur sweatshirt', 'Sudadera de dinosaurio'], arms: 2, tone: 'green' },
    { id: 'plaid', boy: 1, who: 'boy', name: ['Camisa xadrez', 'Plaid shirt', 'Camisa de cuadros'], arms: 2, tone: 'red' },
    { id: 'astro', boy: 1, who: 'boy', name: ['Jaqueta de astronauta', 'Astronaut jacket', 'Chaqueta de astronauta'], arms: 3, tone: 'white' }
  ];
  // sole = where the shoe touches the floor; cloth = skirt (start, end, how much it follows the legs, how much it swings);
  // wide = its shadow; cut = where the blouse goes inside the skirt
  const BOTTOMS = [
    { id: 'jeans', name: ['Jeans claro', 'Light jeans', 'Vaqueros claros'], arms: 0, sole: 1221, tone: 'blue' },
    { id: 'leggings', name: ['Legging', 'Leggings', 'Leggings'], arms: 0, sole: 1221, tone: 'gray' },
    { id: 'joggers', boy: 1, name: ['Calça de moletom', 'Joggers', 'Pantalón de chándal'], arms: 0, sole: 1197, tone: 'green' },
    { id: 'stars', boy: 1, name: ['Calça de pijama', 'Pajama pants', 'Pantalón de pijama'], arms: 0, sole: 1200, tone: 'blue' },
    { id: 'dark', boy: 1, name: ['Jeans escuro', 'Dark jeans', 'Vaqueros oscuros'], arms: 0, sole: 1225, tone: 'blue' },
    { id: 'pleats', name: ['Saia de pregas', 'Pleated skirt', 'Falda plisada'], arms: 1, sole: 1199, tone: 'yellow', cloth: { waist: 580, hem: 756, follow: 0.55, swing: 9 } },
    { id: 'denim', name: ['Saia jeans', 'Denim skirt', 'Falda vaquera'], arms: 2, sole: 1195, tone: 'blue', cut: 493, cloth: { waist: 490, hem: 800, follow: 0.55, swing: 8 } },
    { id: 'tutu', name: ['Tutu de balé', 'Ballet tutu', 'Tutú de ballet'], arms: 4, sole: 1182, tone: 'pink', cut: 494, cloth: { waist: 510, hem: 705, follow: 0.3, swing: 9 } },
    { id: 'tulle', name: ['Saia de festa', 'Party skirt', 'Falda de fiesta'], arms: 3, sole: 1194, tone: 'purple', wide: 240, cut: 462, cloth: { waist: 470, hem: 835, follow: 0.4, swing: 17 } },
    { id: 'petals', name: ['Saia de pétalas', 'Petal skirt', 'Falda de pétalos'], arms: 3, sole: 1215, tone: 'blue', wide: 240, cut: 482, cloth: { waist: 490, hem: 835, follow: 0.4, swing: 17 } },
    { id: 'gown', name: ['Saia de princesa', 'Princess skirt', 'Falda de princesa'], arms: 5, sole: 1191, tone: 'pink', wide: 330, cut: 487, cloth: { waist: 486, hem: 1040, follow: 0.3, swing: 26 } },
    { id: 'football', boy: 1, who: 'boy', name: ['Calção e chuteira', 'Soccer shorts and boots', 'Pantalón corto y botas de fútbol'], arms: 2, sole: 1211, tone: 'blue' },
    { id: 'suit', boy: 1, who: 'boy', name: ['Calça social', 'Suit pants', 'Pantalón de traje'], arms: 0, sole: 1206, tone: 'blue' },
    { id: 'hero', boy: 1, who: 'boy', name: ['Calça e botas de super-herói', 'Superhero pants and boots', 'Pantalón y botas de superhéroe'], arms: 0, sole: 1190, tone: 'blue' },
    { id: 'cargo', boy: 1, who: 'boy', name: ['Bermuda cargo', 'Cargo shorts', 'Bermudas cargo'], arms: 1, sole: 1188, tone: 'yellow' },
    { id: 'shorts', boy: 1, who: 'boy', name: ['Bermuda jeans', 'Denim shorts', 'Bermudas vaqueras'], arms: 1, sole: 1199, tone: 'blue' },
    { id: 'astro', boy: 1, who: 'boy', name: ['Calça de astronauta', 'Astronaut pants', 'Pantalón de astronauta'], arms: 1, sole: 1182, tone: 'white' }
  ];
  // who = whose hair it is: the head is painted with it
  const HAIRS = [
    { id: 'loose', name: ['Cabelo solto', 'Loose hair', 'Pelo suelto'], back: true }, { id: 'bun', name: ['Coque', 'Bun', 'Moño'] }, { id: 'curly', name: ['Cachinhos', 'Curls', 'Rizos'] },
    { id: 'pigtails', tails: true, name: ['Maria-chiquinha', 'Pigtails', 'Coletas'] }, { id: 'bob', name: ['Chanel', 'Bob', 'Melena corta'] }, { id: 'braids', loops: true, name: ['Tranças', 'Braids', 'Trenzas'] },
    { id: 'short', who: 'boy', name: ['Cabelo curto', 'Short hair', 'Pelo corto'] }, { id: 'curls', who: 'boy', name: ['Cachos curtos', 'Short curls', 'Rizos cortos'] }, { id: 'buzz', who: 'boy', name: ['Raspado', 'Buzz cut', 'Rapado'] },
    { id: 'spiky', who: 'boy', name: ['Espetado', 'Spiky hair', 'Pelo de punta'] }, { id: 'quiff', who: 'boy', name: ['Topete', 'Quiff', 'Tupé'] }, { id: 'afro', who: 'boy', name: ['Black power', 'Afro', 'Pelo afro'] }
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
  // accessories: painted/acc-<kind>-<id>.webp. at = where it goes on the painting (720 x 1280): middle, top, width, and height / width.
  // Hats, glasses and earrings follow the size of the head (182 wide) and of the eyes (35 from the middle): test CC-11
  const GEAR = {
    head: [
      { id: 'bow', name: ['Laço', 'Hair bow', 'Lazo'], at: [360, 23.3, 112, 0.792] }, { id: 'tiara', name: ['Tiara de princesa', 'Princess tiara', 'Tiara de princesa'], at: [360, 26.3, 144, 0.637] }, { id: 'flowers', name: ['Coroa de flores', 'Flower crown', 'Corona de flores'], at: [360, 38.8, 186, 0.544] },
      { id: 'cat', name: ['Orelhas de gatinho', 'Cat ears', 'Orejas de gatito'], at: [360, 21.5, 182, 0.618], most: 1.12, rest: 0.45 }, { id: 'straw', name: ['Chapéu de palha', 'Straw hat', 'Sombrero de paja'], at: [360, -7.6, 306, 0.515] }, { id: 'beret', name: ['Boina', 'Beret', 'Boina'], at: [354, 12.6, 216, 0.636] },
      { id: 'beanie', name: ['Gorro', 'Beanie', 'Gorro'], at: [360, -24.1, 196, 0.97] }, { id: 'unicorn', name: ['Tiara de unicórnio', 'Unicorn headband', 'Diadema de unicornio'], at: [360, -11.9, 186, 0.795] }, { id: 'stars', name: ['Tiara de estrelas', 'Star headband', 'Diadema de estrellas'], at: [360, -5.2, 188, 0.719] },
      { id: 'beanieBlue', boy: 1, who: 'boy', name: ['Gorro azul', 'Blue beanie', 'Gorro azul'], at: [360, -24.1, 196, 0.97] }, { id: 'strawBlue', boy: 1, who: 'boy', name: ['Chapéu com fita azul', 'Hat with a blue ribbon', 'Sombrero con cinta azul'], at: [360, -7.6, 306, 0.515] }],
    glasses: [
      { id: 'heart', name: ['Óculos de coração', 'Heart glasses', 'Gafas de corazón'], at: [359, 157.2, 152, 0.409] }, { id: 'round', boy: 1, name: ['Óculos redondos', 'Round glasses', 'Gafas redondas'], at: [359, 158.3, 152, 0.417] }, { id: 'star', boy: 1, name: ['Óculos de estrela', 'Star glasses', 'Gafas de estrella'], at: [359, 146.2, 162, 0.4825] },
      { id: 'cateye', name: ['Óculos gatinho', 'Cat-eye glasses', 'Gafas de gato'], at: [359, 153.7, 158, 0.374] }, { id: 'sun', name: ['Óculos de sol', 'Sunglasses', 'Gafas de sol'], at: [359, 155.5, 152, 0.445] }, { id: 'red', boy: 1, name: ['Óculos vermelhos', 'Red glasses', 'Gafas rojas'], at: [359, 157.1, 152, 0.376] }],
    ears: [
      { id: 'pearl', name: ['Brinco de pérola', 'Pearl earrings', 'Pendientes de perla'], at: [272, 215, 16, 1.987] }, { id: 'heart', name: ['Brinco de coração', 'Heart earrings', 'Pendientes de corazón'], at: [272, 215, 19, 1.667] },
      { id: 'star', name: ['Brinco de estrela', 'Star earrings', 'Pendientes de estrella'], at: [272, 215, 20, 1.7] }, { id: 'hoop', name: ['Brinco de argola', 'Hoop earrings', 'Pendientes de aro'], at: [272, 215, 26, 1.378] }],
    neck: [
      { id: 'pearls', name: ['Colar de pérolas', 'Pearl necklace', 'Collar de perlas'], at: [360, 296, 84, 0.845] }, { id: 'heart', name: ['Colar de coração', 'Heart necklace', 'Collar de corazón'], at: [360, 297, 80, 1.006] },
      { id: 'beads', name: ['Colar de bolinhas', 'Bead necklace', 'Collar de bolitas'], at: [360, 296, 88, 0.841] }, { id: 'star', name: ['Colar de estrela', 'Star necklace', 'Collar de estrella'], at: [360, 297, 80, 0.975] }],
    // flap = the wings open and close; swing = the cloth goes with the walk
    back: [
      { id: 'butterfly', name: ['Asas de borboleta', 'Butterfly wings', 'Alas de mariposa'], at: [360, 236, 560, 0.878], flap: 0.16 }, { id: 'angel', name: ['Asas de anjo', 'Angel wings', 'Alas de ángel'], at: [360, 250, 600, 0.854], flap: 0.12 },
      { id: 'fairy', name: ['Asas de fada', 'Fairy wings', 'Alas de hada'], at: [360, 226, 560, 0.953], flap: 0.16 }, { id: 'cape', boy: 1, who: 'boy', name: ['Capa vermelha', 'Red cape', 'Capa roja'], at: [360, 316, 330, 1.45], swing: 16 }],
    // rings = where the strap is tied: left, right and height, as parts of the picture
    bag: [
      { id: 'bunny', name: ['Bolsa de coelho', 'Bunny bag', 'Bolso de conejo'], at: [452, 600, 118, 1.165], rings: [0.1, 0.91, 0.36] }, { id: 'heart', name: ['Bolsa de coração', 'Heart bag', 'Bolso de corazón'], at: [452, 622, 118, 0.898], rings: [0.09, 0.92, 0.06] },
      { id: 'strawberry', name: ['Bolsa de morango', 'Strawberry bag', 'Bolso de fresa'], at: [452, 606, 112, 1.0625], rings: [0.12, 0.9, 0.17] }, { id: 'sparkle', name: ['Bolsa de brilho', 'Sparkly bag', 'Bolso de brillo'], at: [452, 622, 124, 0.819], rings: [0.09, 0.9, 0.065] }]
  };
  // the size bar (section 16): smallest, biggest and what stays in place (0 = top of the piece, 1 = bottom). The position goes from -4 to 4; 0 = the right size.
  // A piece may have its own (most, rest): the cat ears would float over the hair
  const SIZE = { head: [0.9, 1.25, 1], glasses: [0.88, 1.15, 0.5], ears: [0.7, 1.5, 0], neck: [0.85, 1.15, 0], back: [0.75, 1.08, 0.3], bag: [0.75, 1.25, 0] }, STEPS = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(id => ({ id }));
  // where a piece goes in the size chosen
  function place(kind, e) {
    const x = by(GEAR[kind], e[kind]), at = x.at, n = e[kind + 'Size'] || 0; if (!n) return at;
    const least = SIZE[kind][0], most = x.most || SIZE[kind][1], rest = x.rest || SIZE[kind][2], f = 1 + (n < 0 ? 1 - least : most - 1) * n / 4; return [at[0], at[1] + at[2] * at[3] * (1 - f) * rest, at[2] * f, at[3]];
  }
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
    { id: 'sleep', name: ['Pijama', 'Pajamas', 'Pijama'], top: 'stars', bottom: 'stars', hair: 'braids' }, { id: 'sparkle', name: ['Brilho e jeans', 'Sparkle and jeans', 'Brillo y vaqueros'], top: 'glitter', bottom: 'jeans', hair: 'bob', gear: { head: 'stars', glasses: 'star' } },
    { id: 'football', boy: 1, who: 'boy', name: ['Futebol', 'Soccer', 'Fútbol'], top: 'football', bottom: 'football', hair: 'curls' }, { id: 'suit', boy: 1, who: 'boy', name: ['Festa elegante', 'Dressed up', 'Fiesta elegante'], top: 'suit', bottom: 'suit', hair: 'quiff' },
    { id: 'hero', boy: 1, who: 'boy', name: ['Super-herói', 'Superhero', 'Superhéroe'], top: 'hero', bottom: 'hero', hair: 'short', gear: { back: 'cape' } }, { id: 'dino', boy: 1, who: 'boy', name: ['Dinossauro', 'Dinosaur', 'Dinosaurio'], top: 'dino', bottom: 'cargo', hair: 'spiky' },
    { id: 'weekend', boy: 1, who: 'boy', name: ['Fim de semana', 'Weekend', 'Fin de semana'], top: 'plaid', bottom: 'shorts', hair: 'afro' }, { id: 'astro', boy: 1, who: 'boy', name: ['Astronauta', 'Astronaut', 'Astronauta'], top: 'astro', bottom: 'astro', hair: 'buzz' }
  ];
  const by = (list, id) => list.find(x => x.id === id);
  const suits = (x, e) => e.who === 'boy' ? !!x.boy : x.who !== 'boy';
  // what the studio offers of one kind (top, bottom, hair, set, head, glasses...) to who is on the stage
  function shown(kind, e) {
    if (kind === 'hair') return HAIRS.filter(h => (h.who || 'girl') === e.who); return (kind === 'set' ? SETS : LISTS[kind]).filter(x => suits(x, e));
  }

  // ---------- challenges: each tip is a rule about the look ----------
  const has = (key, ...ids) => e => ids.includes(e[key]);
  const tone = (e, k) => e[k + 'Color'] === 'own' ? by(k === 'top' ? TOPS : BOTTOMS, e[k]).tone : e[k + 'Color'];
  const wears = (...tones) => e => tones.includes(tone(e, 'top')) || tones.includes(tone(e, 'bottom'));
  const any = key => e => e[key] !== 'none';
  const skirt = e => !!by(BOTTOMS, e.bottom).cloth;
  const tip = (pt, en, es, ok) => ({ name: [pt, en, es], ok });
  const SHORTS = ['shorts', 'cargo', 'football'], shorts = has('bottom', ...SHORTS);
  // boy = what changes for a boy: the tips, and the name when it only suits her
  const CHALLENGES = [
    { id: 'praia', icon: '🏖️', scene: 'praia', name: ['Festa na praia', 'Beach party', 'Fiesta en la playa'], tips: [
      tip('Blusa fresquinha: de sol ou de babado', 'A cool top: sunny or with ruffles', 'Blusa fresquita: de sol o de volantes', has('top', 'sun', 'ruffles')),
      tip('Saia curta: jeans ou de pregas', 'A short skirt: denim or pleated', 'Falda corta: vaquera o plisada', has('bottom', 'denim', 'pleats')),
      tip('Uma peça amarela', 'Something yellow', 'Algo amarillo', wears('yellow'))],
      boy: { tips: [
        tip('Camiseta fresquinha: de futebol, de sol ou branca', 'A cool top: soccer, sunny or white', 'Camiseta fresquita: de fútbol, de sol o blanca', has('top', 'football', 'sun', 'plain')),
        tip('Bermuda ou calção', 'Any shorts', 'Bermudas o pantalón corto', shorts),
        tip('Uma peça amarela', 'Something yellow', 'Algo amarillo', wears('yellow'))] } },
    { id: 'baile', icon: '👑', scene: 'castelo', name: ['Baile de princesa', 'Princess ball', 'Baile de princesas'], tips: [
      tip('Saia de princesa', 'The princess skirt', 'Falda de princesa', has('bottom', 'gown')),
      tip('Blusa de princesa, de fada ou de brilho', 'A princess, fairy or sparkly top', 'Blusa de princesa, de hada o de brillo', has('top', 'satin', 'fairy', 'glitter')),
      tip('Cabelo arrumado: coque ou tranças', 'Hair up: a bun or braids', 'Pelo recogido: moño o trenzas', has('hair', 'bun', 'braids'))],
      boy: { name: ['Baile no castelo', 'Castle ball', 'Baile en el castillo'], icon: '🏰', tips: [
        tip('Paletó com gravata-borboleta', 'The suit jacket with a bow tie', 'Chaqueta de traje con pajarita', has('top', 'suit')),
        tip('Calça social', 'Suit pants', 'Pantalón de traje', has('bottom', 'suit')),
        tip('Cabelo arrumado: curto ou topete', 'Neat hair: short or a quiff', 'Pelo arreglado: corto o con tupé', has('hair', 'short', 'quiff'))] } },
    { id: 'show', icon: '🎤', scene: 'palco', name: ['Show de pop star', 'Pop star concert', 'Concierto de estrella del pop'], tips: [
      tip('Blusa de brilho ou jaqueta', 'A sparkly top or a jacket', 'Blusa de brillo o cazadora', has('top', 'glitter', 'jacket')),
      tip('Saia de festa ou legging', 'A party skirt or leggings', 'Falda de fiesta o leggings', has('bottom', 'tulle', 'leggings')),
      tip('Cabelo rosa, roxo ou azul', 'Pink, purple or blue hair', 'Pelo rosa, morado o azul', has('hairColor', 'pink', 'purple', 'blue'))],
      boy: { tips: [
        tip('Camisa xadrez ou roupa de super-herói', 'A plaid shirt or the superhero top', 'Camisa de cuadros o traje de superhéroe', has('top', 'plaid', 'hero')),
        tip('Calça jeans escura', 'Dark jeans', 'Vaqueros oscuros', has('bottom', 'dark')),
        tip('Cabelo loiro, ruivo ou azul', 'Blonde, red or blue hair', 'Pelo rubio, pelirrojo o azul', has('hairColor', 'blonde', 'red', 'blue'))] } },
    { id: 'piquenique', icon: '🌸', scene: 'jardim', name: ['Piquenique no jardim', 'Garden picnic', 'Pícnic en el jardín'], tips: [
      tip('Uma saia, a que você quiser', 'A skirt, any skirt you like', 'Una falda, la que quieras', skirt),
      tip('Blusa de babado ou de lacinho', 'A ruffle or bow top', 'Blusa de volantes o de lacito', has('top', 'ruffles', 'ballet')),
      tip('Maria-chiquinha ou tranças', 'Pigtails or braids', 'Coletas o trenzas', has('hair', 'pigtails', 'braids'))],
      boy: { tips: [
        tip('Bermuda ou calção', 'Any shorts', 'Bermudas o pantalón corto', shorts),
        tip('Camisa xadrez ou jardineira', 'A plaid shirt or dungarees', 'Camisa de cuadros o peto', has('top', 'plaid', 'dungarees')),
        tip('Cachos, black power ou cabelo espetado', 'Curls, an afro or spiky hair', 'Rizos, pelo afro o de punta', has('hair', 'curls', 'afro', 'spiky'))] } },
    { id: 'pijama', icon: '🌙', scene: 'quarto', name: ['Festa do pijama', 'Sleepover', 'Fiesta de pijamas'], tips: [
      tip('Blusa de pijama', 'The pajama top', 'La camiseta de pijama', has('top', 'stars')),
      tip('Calça de pijama com pantufa de coelho', 'Pajama pants with bunny slippers', 'Pantalón de pijama con zapatillas de conejo', has('bottom', 'stars')),
      tip('Cabelo preso para dormir', 'Hair tied up for bed', 'Pelo recogido para dormir', has('hair', 'bun', 'braids', 'pigtails'))],
      boy: { tips: [
        tip('Blusa de pijama', 'The pajama top', 'La camiseta de pijama', has('top', 'stars')),
        tip('Calça de pijama com pantufa de coelho', 'Pajama pants with bunny slippers', 'Pantalón de pijama con zapatillas de conejo', has('bottom', 'stars')),
        tip('Cabelo de quem acordou: espetado ou cachos', 'Bed hair: spiky or curls', 'Pelo de recién levantado: de punta o rizos', has('hair', 'spiky', 'curls'))] } },
    { id: 'neve', icon: '❄️', scene: 'neve', name: ['Dia de neve', 'Snow day', 'Día de nieve'], tips: [
      tip('Moletom ou jaqueta', 'A hoodie or a jacket', 'Sudadera o cazadora', has('top', 'hoodie', 'jacket')),
      tip('Calça para não passar frio', 'Pants, to stay warm', 'Pantalón, para no pasar frío', e => !skirt(e)),
      tip('Uma peça azul, da cor do inverno', 'Something blue, like winter', 'Algo azul, como el invierno', wears('blue'))],
      boy: { tips: [
        tip('Blusa quentinha: de dinossauro ou de astronauta', 'A warm top: dinosaur or astronaut', 'Algo calentito: de dinosaurio o de astronauta', has('top', 'dino', 'astro')),
        tip('Calça comprida para não passar frio', 'Long pants, to stay warm', 'Pantalón largo, para no pasar frío', e => !skirt(e) && !shorts(e)),
        tip('Uma peça azul, da cor do inverno', 'Something blue, like winter', 'Algo azul, como el invierno', wears('blue'))] } },
    { id: 'aniversario', icon: '🎂', scene: 'festa', name: ['Festa de aniversário', 'Birthday party', 'Fiesta de cumpleaños'], tips: [
      tip('Saia rodada: de festa, tutu ou de princesa', 'A full skirt: party, tutu or princess', 'Falda con vuelo: de fiesta, tutú o de princesa', has('bottom', 'tulle', 'tutu', 'gown')),
      tip('Cachinhos ou maria-chiquinha', 'Curls or pigtails', 'Rizos o coletas', has('hair', 'curly', 'pigtails')),
      tip('Uma peça rosa', 'Something pink', 'Algo rosa', wears('pink'))],
      boy: { tips: [
        tip('Blusa de dinossauro ou de super-herói', 'The dinosaur or the superhero top', 'Sudadera de dinosaurio o traje de superhéroe', has('top', 'dino', 'hero')),
        tip('Bermuda ou calção, para brincar', 'Any shorts, ready to play', 'Bermudas o pantalón corto, para jugar', shorts),
        tip('Cabelo espetado ou topete', 'Spiky hair or a quiff', 'Pelo de punta o con tupé', has('hair', 'spiky', 'quiff'))] } },
    { id: 'sereia', icon: '🧜‍♀️', scene: 'mar', name: ['Sereia no fundo do mar', 'Mermaid under the sea', 'Sirena en el fondo del mar'], tips: [
      tip('Saia de pétalas, que parece escama', 'The petal skirt: it looks like scales', 'Falda de pétalos: parecen escamas', has('bottom', 'petals')),
      tip('Blusa de fada ou de brilho', 'A fairy or sparkly top', 'Blusa de hada o de brillo', has('top', 'fairy', 'glitter')),
      tip('Cabelo azul, roxo ou rosa', 'Blue, purple or pink hair', 'Pelo azul, morado o rosa', has('hairColor', 'blue', 'purple', 'pink'))],
      boy: { name: ['Aventura no fundo do mar', 'Adventure under the sea', 'Aventura en el fondo del mar'], icon: '🐠', tips: [
        tip('Jaqueta de astronauta, boa para mergulhar', 'The astronaut jacket, good for diving', 'Chaqueta de astronauta, buena para bucear', has('top', 'astro')),
        tip('Calça de astronauta', 'The astronaut pants', 'Pantalón de astronauta', has('bottom', 'astro')),
        tip('Cabelo azul, da cor do mar', 'Blue hair, like the sea', 'Pelo azul, como el mar', has('hairColor', 'blue'))] } },
    { id: 'joias', icon: '💎', scene: 'castelo', name: ['Noite das joias', 'Jewelry night', 'Noche de joyas'], tips: [
      tip('Um brinco bem bonito', 'Pretty earrings', 'Unos pendientes bonitos', any('ears')),
      tip('Um colar', 'A necklace', 'Un collar', any('neck')),
      tip('A tiara de princesa', 'The princess tiara', 'La tiara de princesa', has('head', 'tiara'))],
      boy: { name: ['Noite dos super-heróis', 'Superhero night', 'Noche de superhéroes'], icon: '🦸', tips: [
        tip('Roupa de super-herói', 'The superhero top', 'Traje de superhéroe', has('top', 'hero')),
        tip('Calça e botas de super-herói', 'The superhero pants and boots', 'Pantalón y botas de superhéroe', has('bottom', 'hero')),
        tip('A capa vermelha', 'The red cape', 'La capa roja', has('back', 'cape'))] } }
  ];
  const forWho = (c, e) => e.who === 'boy' && c.boy ? { ...c, ...c.boy } : c;
  const score = (e, c) => forWho(c, e).tips.map(t => t.ok(e));
  // a challenge starts from simple clothes, in its own place, with the same girl or boy (age, skin and hair)
  function start(c, e) { const n = { ...clean(e), ...BARE, ...CLEAN, top: 'plain', bottom: e && e.who === 'boy' ? 'dark' : 'leggings', topColor: 'own', bottomColor: 'own', scene: c.scene }; if (score(n, c).filter(Boolean).length === 3) n.hair = 'bob'; return n; }

  // ---------- looks of the old doll: the closest painted piece ----------
  const list = s => Object.fromEntries(s.split(' ').map(p => p.split(':')));
  const OLD = {
    dress: { princesa: ['satin', 'gown'], gala: ['satin', 'gown'], sereia: ['fairy', 'petals'], rodado: ['glitter', 'tulle'], festa: ['glitter', 'tulle'], tomara: ['glitter', 'tulle'], verao: ['sun', 'denim'], camisola: ['stars', 'stars'], jardineira: ['dungarees', 'dark'], macacao: ['dungarees', 'dark'], casaco: ['jacket', 'leggings'], fada: ['fairy', 'petals'] },
    top: list('camiseta:plain regata:sun babados:ruffles sueter:hoodie jaqueta:jacket pijama:stars moletom:hoodie camisa:plain ombro:ruffles laco:ballet colete:jacket disco:glitter jaquetaGola:jacket'),
    skirt: list('curta:pleats tutu:tutu longa:gown pregas:pleats balone:tulle camadas:petals jeans:denim'),
    trousers: list('jeans:jeans shorts:jeans legging:leggings pantalona:dark pijama:stars bermuda:dark jogger:joggers rasgada:jeans'),
    hair: list('longo:loose ondulado:loose cacheado:curly rabo:bun chiquinhas:pigtails coque:bun chanel:bob trancas:braids franja:bob afro:curly puffs:pigtails lateral:loose trancaLado:braids meio:loose pixie:bob sereia:loose coqueDuplo:pigtails box:braids cortina:loose lob:bob rabinhoAlto:bun coroaTranca:braids coqueBaguncado:bun cachosCurtos:curly ondasLongas:loose franjinha:bob chiquinhasBaixas:pigtails dreads:braids ondasLado:loose cacheadoLongo:curly lisoPontas:loose lisoRepartido:loose chanelPontas:bob pontasFora:bob cachinhos:curly encaracolado:curly rabinhoCachos:curly curtinho:bob topete:bob cachosSoltos:curly armado:curly armadoLongo:curly'),
    age: list('pequena:little crianca:kid adolescente:teen adulta:grown'),
    boyHair: list('cacheado:curls cachinhos:curls encaracolado:curls cachosCurtos:curls cachosSoltos:curls cacheadoLongo:curls rabinhoCachos:curls afro:afro puffs:afro armado:afro armadoLongo:afro dreads:afro box:afro topete:quiff pixie:spiky curtinho:short'),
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
    const boy = o.personagem === 'menino', e = { who: boy ? 'boy' : 'girl', age: old('age', o.idade), scene: o.cenario, skin: old('skin', o.pele), hair: old(boy ? 'boyHair' : 'hair', o.cabelo), hairColor: old('hairColor', o.cabeloCor) }, dress = old('dress', o.vestido);
    Object.assign(e, { head: old('head', o.cabeca) || old('bow', o.laco), glasses: old('glasses', o.oculos), ears: old('ears', o.brincos), neck: old('neck', o.colar), bag: old('bag', o.bolsa), paint: old('paint', o.adesivo) });
    for (const [key, was] of [['lips', 'batom'], ['shadow', 'sombra'], ['cheeks', 'blush']]) if (o[was] && o[was] !== 'nenhum') e[key] = old('makeup', o[was + 'Cor']) || 'pink';
    if (dress) { [e.top, e.bottom] = dress; e.topColor = e.bottomColor = old('color', o.vestidoCor); return e; }
    e.top = old('top', o.blusa); if (e.top) e.topColor = old('color', o.blusaCor);
    const s = old('skirt', o.saia), t = old('trousers', o.calca); e.bottom = s || t; if (e.bottom) e.bottomColor = old('color', s ? o.saiaCor : o.calcaCor);
    return e;
  }

  const Phone = root.PurpurinaPhone || (typeof require === 'function' ? require('./phone.js') : null), PHONE = { phone: Phone.MODELS, phoneColor: Phone.COLORS, phoneCase: Phone.CASES, caseColor: Phone.COLORS, wall: Phone.WALLS, ring: Phone.RINGS, nameColor: Phone.COLORS }, NEW_PHONE = { phoneColor: 'pink', phoneCase: 'none', caseColor: 'lilac', wall: 'bolt', ring: 'purpurina', stickers: '', caseName: '', nameAt: Phone.NAME.at, nameColor: 'white' }, TEXTS = ['stickers', 'caseName', 'nameAt'];   // TEXTS: what the phone keeps that is not one of a list
  const LISTS = { who: WHO, age: AGES, top: TOPS, bottom: BOTTOMS, hair: HAIRS, scene: SCENES, skin: SKINS, hairColor: HAIR_COLORS, topColor: COLORS, bottomColor: COLORS, ...GEAR, ...Object.fromEntries(Object.keys(GEAR).map(k => [k + 'Size', STEPS])), lips: MAKEUP, shadow: MAKEUP, cheeks: MAKEUP, paint: PAINTS, ...PHONE }, KEYS = Object.keys(LISTS);
  const none = keys => Object.fromEntries(keys.map(k => [k, 'none'])), RIGHT = Object.fromEntries(Object.keys(GEAR).map(k => [k + 'Size', 0])), BARE = { ...none(Object.keys(GEAR)), ...RIGHT }, CLEAN = none(['lips', 'shadow', 'cheeks', 'paint']);   // every piece in the right size; without accessories; without make-up
  const PLAIN = { girl: { top: 'ruffles', bottom: 'jeans', hair: 'loose' }, boy: { top: 'plaid', bottom: 'shorts', hair: 'short' } };
  const OWN = { girl: { top: 'ruffles', bottom: 'jeans' }, boy: { top: 'football', bottom: 'football' } };   // instead of clothes of the other one
  const phoneOf = e => Object.fromEntries(Object.keys(PHONE).concat(TEXTS).map(k => [k, e[k]]));   // only the phone of a look
  // starting over keeps who it is, the age and how the phone looks (out of the hand)
  const fresh = e => ({ who: e && e.who || 'girl', age: e && e.age || 'kid', ...PLAIN[e && e.who || 'girl'], scene: 'camarim', skin: 's3', hairColor: 'own', topColor: 'own', bottomColor: 'own', ...BARE, ...CLEAN, ...NEW_PHONE, ...(e && e.who === 'boy' ? { phoneColor: 'sky', caseColor: 'mint' } : {}), ...(e && e.wall ? phoneOf(e) : {}), phone: 'none' });
  // anything that comes from the device or from another phone goes through here
  function clean(e) {
    if (!e || typeof e !== 'object') return fresh();
    const from = e.top === undefined && (e.cabelo !== undefined || e.vestido !== undefined || e.blusa !== undefined) ? convert(e) : e;
    const n = fresh({ who: from.who === 'boy' ? 'boy' : 'girl' }), hair = n.hair; for (const k of KEYS) if (by(LISTS[k], from[k])) n[k] = from[k];
    if (!shown('hair', n).some(h => h.id === n.hair)) n.hair = hair; if (n.who === 'boy') Object.assign(n, { lips: 'none', shadow: 'none', cheeks: 'none' });   // each one the own hair; no make-up on him, only face paint
    for (const k of ['top', 'bottom']) if (!suits(by(LISTS[k], n[k]), n)) { n[k] = OWN[n.who][k]; n[k + 'Color'] = 'own'; }
    for (const k in GEAR) { if (n[k] !== 'none' && !suits(by(GEAR[k], n[k]), n)) n[k] = 'none'; if (n[k] === 'none') n[k + 'Size'] = 0; } n.stickers = typeof from.stickers === 'string' ? Phone.write(Phone.read(from.stickers)) : ''; n.caseName = Phone.nameOf(from.caseName); n.nameAt = Phone.code(Phone.spot(from.nameAt)); return n;
  }
  const same = (a, b) => KEYS.every(k => a[k] === b[k]) && TEXTS.every(k => a[k] === b[k]);
  // a set brings its own accessories; the make-up is hers, and so is the hair when the set was combed for the other one
  const wear = (e, set) => ({ ...e, top: set.top, bottom: set.bottom, hair: (by(HAIRS, set.hair).who || 'girl') === (e.who || 'girl') ? set.hair : e.hair, topColor: 'own', bottomColor: 'own', ...BARE, ...set.gear });
  // girl or boy: clothes that suit both stay
  const turn = (e, who) => clean({ ...e, who });
  const toggle = (e, key, id) => ({ [key]: e[key] === id ? 'none' : id, ...(GEAR[key] ? { [key + 'Size']: 0 } : {}) });
  // 🎲 new clothes and hair in another place; who it is, the age and the skin stay. Now and then a new colour, an accessory or make-up
  function random(e, rnd) {
    const r = rnd || Math.random, boy = e.who === 'boy', one = (l, not) => { const c = l.filter(x => x.id !== not); return c[Math.floor(r() * c.length) % c.length].id; };
    const often = { head: 0.4, glasses: 0.2, ears: 0.3, neck: 0.3, back: 0.2, bag: 0.25, lips: 0.3, shadow: 0.2, cheeks: 0.3, paint: 0.15 }, extra = {}; for (const k in often) { const l = GEAR[k] ? GEAR[k].filter(x => suits(x, e)) : boy && k !== 'paint' ? [] : LISTS[k]; extra[k] = l.length && r() < often[k] ? one(l) : 'none'; }
    const hues = l => boy ? l.filter(x => x.id !== 'pink' && x.id !== 'purple') : l, his = l => l.filter(x => suits(x, e));
    return { ...e, ...RIGHT, ...extra, top: one(his(TOPS), e.top), bottom: one(his(BOTTOMS), e.bottom), hair: one(shown('hair', e)), scene: one(SCENES, e.scene), hairColor: r() < 0.35 ? one(hues(HAIR_COLORS)) : 'own', topColor: r() < 0.35 ? one(hues(COLORS)) : 'own', bottomColor: r() < 0.35 ? one(hues(COLORS)) : 'own' };
  }
  const SHEET = { set: 0, top: 18, bottom: 35, hair: 52, scene: 64, who: 77, girl: 79, boy: 83, lines: 11 };   // place of each kind in thumbs.webp (8 per line); girl and boy = their four ages
  const api = { WHO, AGES, TOPS, BOTTOMS, HAIRS, SCENES, SKINS, HAIR_COLORS, COLORS, GEAR, MAKEUP, PAINTS, SETS, CHALLENGES, OLD, SHEET, by, suits, shown, fresh, clean, same, wear, turn, toggle, random, phoneOf, place, start, forWho, score };
  root.PaintedLook = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
