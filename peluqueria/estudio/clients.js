/* Haircut module of the Peluqueria — the lists (specs docs/specs/estudio-fatia-1.md to estudio-fatia-5.md). A new client or a new tool is one entry
   here; nothing else names them. The names are in Portuguese, English and Spanish, in this order.
   A client: kind of hair ('straight' hangs from the head, 'coily' grows around it, from the middle of the head cx, cy), its
   paintings (file names without the ending; every one has a .webp and a .png copy in this folder; 1040 x 1400 points):
   body with very short hair, the same face with the eyes shut, the startled face, the smile, the full hair in front of the
   body and, when there is any, the hair behind the body and the hairline under the full hair. guide: where the little hand
   shows the first cut, in points of the painting. messy: the painting of the hair as the client arrives, over the full hair
   (a client without it arrives tidy); comb: where the little hand shows the first pass of the comb.
   A tool: when: 'messy' = it is in the drawer only while the hair is messy, 'both' = always (the others, only once it is tidy); view: what
   must be whole on the screen with it in the hand, [left, top, right, bottom] in points of the painting.
   The sound of a tool (names of sons/sons.json): sound = played when the tool changes the hair, at most once every gap
   ms; rub = goes on while the tool is changing the hair; hum = goes on while the finger is on the screen with it.
   The comb (spec docs/specs/estudio-fatia-18.md): asks = how many passes most of the mess asks for; knots = how many a
   knot asks for; knotted = how much of the mess is knots, 0 to 1 (drawn each time a client sits messy).
   palette: true = with this tool in the hand the screen shows the colours of dyes, and the finger paints the one chosen.
   A dye: its name, its colour and, when it needs more than the usual, how much light of the colour it gives the hair
   (lift, 0 to 1: yellow on dark hair would be olive). undye: the name of the button that takes the dye off.
   sounds: what the screen itself plays: hair that falls, undo, the hair that has just become tidy, Done.
   The basin (spec docs/specs/estudio-fatia-7.md): a client with basin and basinHair (the painting of the client at the basin,
   768 x 1024 points, and its hair alone on the same sheet) can have the hair washed. wash: the tools of the basin, in the
   order of the steps. water: true = it wets the hair and rinses the foam, and hits `reach` points above the finger, which
   holds its base; foam: true = the finger rubs foam into wet hair; push: how far it moves the hair aside, in points;
   sound and gap as for the other tools. clean: what the screen plays when the hair is clean.
   The water runs (spec docs/specs/estudio-fatia-9.md): drain, in the line of a client with a basin, is where the drain of
   its basin is on that sheet; flow, in the line of the water, is how strong the water still is, 0 to 1, when it goes on
   from where it hits through the hair towards the drain (without drain or without flow the water does not run).
   The braid (specs docs/specs/estudio-fatia-8.md, 10 and 11): braid, in the line of a client, is the painting of its braids
   on the sheet of the stage; plait, where the little hand shows the first touch; roots, the points its braids are born
   from (the top of the forehead); hangs, the height of the painting from which the hair falls: a lock of braid follows
   the braids of the head down to there and from there comes straight down (without it, the shortest way through the hair).
   On dyed hair the braid takes the dye (spec docs/specs/estudio-fatia-12.md): spare is the painting of what takes none (the
   golden rings, a fold of her ear) and scalp the one of the very short hair of the body, which shows between the braids.
   plaited: true = the tool stays in the drawer with braids in the hair.
   How the client is (spec docs/specs/estudio-fatia-14.md): looks has the skins and the colours of hair (shades) one can
   choose, each with its name and dot, the colour it gives and has on the screen; asPainted: the skin of the paintings.
   In the line of a client, for looks.js: natural, the shade its paintings have; light, how light the hair of the paintings
   is, 0 to 255 (the full hair, the very short hair of the body); washed, the outlines of its skin on the sheet of the
   basin; neck, below this height all of the body that is not clothes is skin; ear, above this height the spare painting
   has a fold of the ear (0: the painting shows no forehead); gap, between these heights of the basin the hair shows beside the jaw, where the painting of
   the hair alone has none; cap, where the very short hair is on the body (a body with cap needs no outline of the face; nape, with it, is the height
   from which that hair ends in skin, by the ears and on the nape); rim, the light along the edge of the face is
   skin left of the first number and right of the second, above the third.
   The head seen from another side (spec docs/specs/estudio-fatia-16.md): views has one line for each other side of a
   client, built like a client (its own paintings, on the sheet of the stage, with the eyebrows at the height they have
   from the front). of: whose view it is; close: what must be whole on the screen with a tool in the hand; fits: which
   hair of the client it shows: its own columns (across) are the columns `of` of the client, and its own heights (rise:
   top of the hair, eyebrows, chin, tips) are the heights ofRise of the client. A view has no messy hair: the head turns once the
   hair is tidy. Its smile may be a whole painting of the body with the smiling face (whole: true), which takes the place
   of the body (teeth: the outline of her teeth in it, which never take the colour of the skin); it has no other face piece. More than one view of a client (spec docs/specs/estudio-fatia-19.md): the
   salon turns the head to the first one; the reveal shows all of them, in the order of the list, each for reveal.hold
   thousandths of a second. like: the line it copies, saying only what is its own; flip: true = it is drawn mirrored
   (the same paintings show the other side of the head, so `of` runs the other way), is seen in the reveal only and is
   built the first time it is wanted; snap: what of the painting goes into its small photo of the reveal. A view may have its braids (braid, spare, plait, roots, hangs, as a
   client; spec docs/specs/estudio-fatia-17.md): the head turns with braids in the hair too, and the other side has as
   much braid. pays, in a line with braids: how much more a way pays to pass from one braid of the painting to another,
   so that a lock follows the braid it is born in (without it, a lock goes the shortest way). */
window.StudioData = {
  clients: [
    { id: 'girl', label: ['Menina de cabelo liso e comprido', 'Girl with long straight hair', 'Niña de pelo liso y largo'], kind: 'straight',
      body: 'client-girl-short', blink: 'client-girl-blink', oh: 'face-girl-oh', smile: 'face-girl-smile',
      front: 'long-front', back: 'long-back', under: 'girl-hairline', guide: [350, 600], messy: 'long-messy', comb: [520, 100],
      basin: 'basin-girl', basinHair: 'basin-girl-hair', drain: [383, 862], braid: 'braids', spare: 'braids-spare', scalp: 'girl-scalp', plait: [500, 112], hangs: 400,
      natural: 'brown', light: [118, 150], neck: 458, ear: 480, gap: [300, 450],
      washed: [[[308, 211], [329, 194], [354, 185], [385, 182], [416, 185], [441, 194], [463, 216], [455, 236], [443, 258], [443, 292], [470, 306], [487, 321], [503, 340],
        [512, 360], [525, 360], [540, 366], [553, 382], [562, 400], [567, 415], [566, 427], [558, 425], [554, 408], [540, 394], [520, 399], [470, 404], [400, 419],
        [370, 419], [320, 409], [260, 400], [235, 392], [217, 400], [213, 425], [203, 428], [201, 415], [205, 400], [215, 382], [230, 366], [245, 361], [257, 364],
        [265, 343], [284, 320], [300, 308], [327, 293], [326, 256], [320, 246], [306, 222]],
        [[290, 536], [478, 540], [465, 562], [450, 585], [438, 596], [415, 594], [392, 592], [384, 604], [376, 592], [365, 593], [345, 594], [325, 588], [310, 572], [302, 558]]],
      roots: [[438, 224], [455, 214], [470, 212], [485, 211], [502, 208], [520, 206], [537, 208], [554, 211], [570, 212], [585, 214], [602, 224]],
      // the outline of the skin of her face and ears on the painting of the body, between the short hair and the jaw (the
      // short hair comes down in front of each ear): inside it, paint of the hair that is as the body is skin, not hair
      face: [[513, 220], [561, 229], [581, 237], [595, 245], [607, 253], [618, 269], [628, 285], [634, 297], [642, 313], [650, 330], [655, 346], [655, 392],
        [657, 397], [665, 387], [672, 373], [682, 361], [692, 356], [704, 380], [702, 405], [694, 425], [681, 442], [668, 455], [645, 468], [645, 510],
        [385, 510], [390, 468], [364, 452], [353, 440], [342, 422], [334, 400], [333, 380], [343, 357], [350, 359], [361, 373], [369, 389], [376, 397],
        [378, 392], [378, 346], [381, 330], [388, 313], [395, 297], [401, 285], [411, 269], [423, 253], [435, 245], [450, 237], [471, 229]],
      // the outline of the paint of the painting of her hair that is skin (the rim of her face, and her ears, which are
      // painted a little beside the ears of the body): the dye does not go inside it
      plain: [[513, 220], [561, 229], [581, 237], [593, 245], [602, 253], [611, 266], [618, 281], [624, 297], [632, 313], [640, 328], [647, 344], [654, 356], [656, 362],
        [668, 366], [682, 372], [691, 386], [692, 402], [687, 420], [682, 430], [678, 437], [670, 446], [664, 451], [655, 455], [647, 454], [642, 452], [640, 464], [635, 475], [630, 485], [622, 495], [610, 504],
        [428, 504], [414, 495], [405, 485], [399, 475], [395, 465], [391, 455], [389, 454], [379, 455], [372, 453], [365, 446], [357, 437], [352, 430], [347, 418], [343, 404], [344, 388], [352, 377], [366, 371], [377, 366],
        [380, 348], [388, 334], [396, 319], [403, 303], [409, 284], [417, 268], [426, 254], [436, 245], [450, 237], [471, 229]] },
    { id: 'boy', label: ['Menino de cabelo crespo', 'Boy with coily hair', 'Niño de pelo afro'], kind: 'coily',
      body: 'client-boy', blink: 'client-boy-blink', oh: 'face-boy-oh', smile: 'face-boy-smile',
      front: 'coily-front', cx: 520, cy: 330, guide: [480, 120], messy: 'coily-messy', comb: [500, 120],
      basin: 'basin-boy', basinHair: 'basin-boy-hair', drain: [380, 856],
      natural: 'black', light: [30, 45], rim: [402, 636, 560],
      cap: [[[300, 90], [740, 90], [740, 362], [690, 362], [678, 372], [668, 400], [660, 420], [655, 420], [662, 330], [650, 290], [645, 275], [600, 264], [450, 264],
        [405, 274], [393, 290], [384, 330], [380, 425], [372, 400], [362, 372], [352, 362], [300, 362]]],
      washed: [[[300, 230], [320, 212], [345, 204], [385, 201], [420, 204], [450, 212], [472, 232], [462, 245], [460, 275], [466, 302], [495, 318], [515, 338], [530, 370],
        [548, 362], [570, 368], [590, 385], [605, 410], [612, 440], [608, 470], [595, 486], [583, 486], [571, 478], [571, 440], [562, 422], [545, 418], [520, 428],
        [470, 436], [400, 443], [385, 446], [330, 440], [270, 432], [240, 422], [215, 418], [203, 425], [199, 440], [198, 470], [200, 478], [185, 484], [172, 478],
        [162, 455], [160, 435], [165, 410], [180, 385], [200, 366], [222, 360], [240, 364], [250, 345], [262, 330], [285, 315], [303, 304], [312, 262], [308, 240]],
        [[254, 576], [290, 586], [340, 592], [385, 594], [430, 590], [480, 584], [515, 574], [510, 592], [495, 606], [470, 614], [440, 620], [385, 622], [330, 620],
        [295, 612], [272, 602], [260, 592]]] }
  ],
  views: [
    { id: 'girl-side', of: 'girl', label: ['Menina de lado', 'Girl seen from the side', 'Niña de lado'], kind: 'straight',
      body: 'side-girl-short', front: 'side-girl-long', smile: 'side-girl-short-smile', whole: true, teeth: [[324, 498], [345, 494], [365, 489], [385, 485], [397, 484], [398, 499], [385, 506], [365, 512], [347, 517], [328, 518]], guide: [770, 820], close: [230, 60, 910, 1070], snap: [262, 70, 646, 870],
      fits: { across: [292, 874], of: [520, 745], rise: [95, 320, 593, 1038], ofRise: [114, 320, 505, 674] },
      natural: 'brown', light: [122, 150], neck: 585, ear: 500,
      // her braids from the side (spec docs/specs/estudio-fatia-17.md): born where the hair meets the forehead and the temple, in front of the ear
      braid: 'side-girl-braids', spare: 'side-girl-braids-spare', plait: [640, 190], hangs: 470, pays: 40,
      roots: [[322, 226], [341, 211], [365, 211], [388, 218], [410, 228], [431, 240], [446, 259], [459, 280], [472, 301], [489, 318], [505, 336], [520, 355], [528, 378]],
      // the outline of the skin of her face, her ear and her neck on the painting of the body, 12 points inside it
      face: [[337, 236], [330, 244], [319, 277], [316, 315], [321, 324], [322, 340], [337, 379], [342, 408], [331, 432], [302, 458], [304, 468], [322, 485], [318, 504],
        [330, 518], [327, 523], [328, 531], [340, 545], [346, 576], [369, 580], [375, 576], [404, 571], [436, 561], [451, 567], [473, 590], [476, 598], [616, 598],
        [612, 575], [614, 567], [605, 552], [613, 543], [599, 517], [599, 508], [593, 507], [577, 491], [593, 475], [611, 464], [626, 442], [631, 412], [624, 389],
        [612, 382], [599, 381], [585, 386], [580, 391], [574, 391], [552, 405], [545, 407], [536, 399], [527, 407], [511, 391], [512, 384], [503, 372], [501, 358],
        [450, 301], [437, 279], [439, 277], [409, 248], [407, 250], [401, 244], [399, 246], [393, 240], [363, 234], [359, 230], [344, 232]] },
    // her back (spec docs/specs/estudio-fatia-20.md): the whole hair seen from behind. Her left is on the left there, so its
    // columns run against those of the front. Only the reveal shows it; no face: cap says where the very short hair is
    { id: 'girl-back', of: 'girl', only: 'reveal', label: ['Menina de costas', 'Girl seen from behind', 'Niña de espaldas'], kind: 'straight',
      body: 'back-girl-short', front: 'back-girl-long', snap: [148, 60, 743, 1000],
      fits: { across: [271, 773], of: [745, 295], rise: [113, 329, 530, 1042], ofRise: [114, 320, 505, 674] },
      natural: 'brown', light: [113, 150], ear: 0, nape: 400,
      // her braids from behind (spec docs/specs/estudio-fatia-22.md): born along the top of the head, from ear to ear, they hang from the nape
      braid: 'back-girl-braids', spare: 'back-girl-braids-spare', hangs: 590, pays: 40,
      roots: [[367, 257], [375, 228], [386, 204], [400, 181], [417, 160], [438, 143], [461, 130], [486, 122], [512, 120], [538, 120], [564, 123], [588, 133], [610, 147], [630, 164], [646, 185], [660, 207], [669, 232], [676, 258]],
      cap: [[[473, 124], [435, 141], [411, 161], [387, 187], [366, 225], [353, 271], [349, 312], [354, 370], [372, 392], [382, 410], [386, 440], [390, 470], [415, 482], [442, 513], [465, 520], [487, 516], [500, 518], [524, 526],
        [552, 518], [583, 521], [605, 509], [629, 480], [651, 470], [655, 440], [659, 410], [669, 392], [687, 370], [692, 342], [691, 287], [685, 250], [678, 229], [648, 177], [627, 156], [606, 141], [582, 129], [538, 118], [502, 118]]] },
    // her other side (spec docs/specs/estudio-fatia-19.md): the same paintings, mirrored, with the other half of her hair. Only the reveal shows it
    { id: 'girl-far', of: 'girl', like: 'girl-side', flip: true, label: ['Menina do outro lado', 'Girl seen from the other side', 'Niña del otro lado'],
      fits: { across: [292, 874], of: [520, 295], rise: [95, 320, 593, 1038], ofRise: [114, 320, 505, 674] } }
  ],
  // the reveal: how long each side of the client stays on the screen, in thousandths of a second
  reveal: { hold: 1600 },
  looks: {
    skins: [
      { id: 'fair', label: ['Pele bem clara', 'Very light skin', 'Piel muy clara'], dot: '#f5cdb4' },
      { id: 'light', label: ['Pele clara', 'Light skin', 'Piel clara'], dot: '#eab892' },
      { id: 'gold', label: ['Pele dourada', 'Golden skin', 'Piel dorada'], dot: '#dc9570', asPainted: true },
      { id: 'tan', label: ['Pele morena', 'Tan skin', 'Piel morena'], dot: '#b87a52' },
      { id: 'dark', label: ['Pele marrom', 'Brown skin', 'Piel marrón'], dot: '#8d5638' },
      { id: 'deep', label: ['Pele negra', 'Black skin', 'Piel negra'], dot: '#5f3825' }
    ],
    shades: [
      { id: 'black', label: ['Cabelo preto', 'Black hair', 'Pelo negro'], dot: '#2b2325' },
      { id: 'brown', label: ['Cabelo castanho', 'Brown hair', 'Pelo castaño'], dot: '#8a5a34' },
      { id: 'blonde', label: ['Cabelo loiro', 'Blonde hair', 'Pelo rubio'], dot: '#e2b566' },
      { id: 'red', label: ['Cabelo ruivo', 'Red hair', 'Pelo pelirrojo'], dot: '#b5532a' }
    ]
  },
  tools: [
    { id: 'comb', label: ['Pente', 'Comb', 'Peine'], when: 'messy', plaited: true, view: [190, 16, 850, 880], rub: 'comb-brush', asks: 2, knots: 3, knotted: 0.3 },
    { id: 'scissors', label: ['Tesoura', 'Scissors', 'Tijeras'], sound: 'scissors', gap: 160 },
    { id: 'clipper', label: ['Máquina de cortar', 'Hair clipper', 'Maquinilla de cortar el pelo'], hum: 'clipper' },
    { id: 'tonic', label: ['Tônico que faz o cabelo crescer', 'Tonic that makes the hair grow back', 'Tónico que hace crecer el pelo'], sound: 'grow-tonic', gap: 500 },
    { id: 'spray', label: ['Borrifador de água', 'Water spray', 'Pulverizador de agua'], when: 'both', plaited: true, sound: 'water-spray', gap: 250 },
    { id: 'dryer', label: ['Secador de cabelo', 'Hair dryer', 'Secador de pelo'], when: 'both', plaited: true, hum: 'dryer' },
    { id: 'dye', label: ['Tinta de cabelo', 'Hair dye', 'Tinte para el pelo'], sound: 'cream-plop', gap: 350, palette: true },
    { id: 'braid', label: ['Trança', 'Braid', 'Trenza'], needs: 'braid', plaited: true, hand: 'plait', view: [190, 16, 850, 890], rub: 'comb-brush' }
  ],
  dyes: [
    { id: 'pink', label: ['Tinta rosa', 'Pink dye', 'Tinte rosa'], color: '#ff4fa3' },
    { id: 'red', label: ['Tinta vermelha', 'Red dye', 'Tinte rojo'], color: '#e62020' },
    { id: 'orange', label: ['Tinta laranja', 'Orange dye', 'Tinte naranja'], color: '#ff7a1a', lift: 0.55 },
    { id: 'yellow', label: ['Tinta amarela', 'Yellow dye', 'Tinte amarillo'], color: '#ffdd33', lift: 0.6 },
    { id: 'green', label: ['Tinta verde', 'Green dye', 'Tinte verde'], color: '#2fbf6b', lift: 0.55 },
    { id: 'blue', label: ['Tinta azul', 'Blue dye', 'Tinte azul'], color: '#2f7bff' },
    { id: 'purple', label: ['Tinta roxa', 'Purple dye', 'Tinte morado'], color: '#9b4dff' }
  ],
  undye: ['Tirar a tinta', 'Take the dye off', 'Quitar el tinte'],
  // the songs of the game, the same of ../musicas/musicas.json (a test compares them), as the shared player reads them
  songs: [
    { a: '../musicas/abertura-show-your-moves.mp3', t: 'Show Your Moves', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/raving-energy-faster.mp3', t: 'Raving Energy (faster)', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/getting-it-done.mp3', t: 'Getting it Done', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/feelin-good.mp3', t: 'Feelin Good', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/disco-con-tutti.mp3', t: 'Disco con Tutti', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/funky-chunk.mp3', t: 'Funky Chunk', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/electro-cabello.mp3', t: 'Electro Cabello', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/beachfront-celebration.mp3', t: 'Beachfront Celebration', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/stringed-disco.mp3', t: 'Stringed Disco', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/digital-lemonade.mp3', t: 'Digital Lemonade', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/voxel-revolution.mp3', t: 'Voxel Revolution', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/enter-the-party.mp3', t: 'Enter the Party', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/aurea-carmina.mp3', t: 'Aurea Carmina', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/brightly-fancy.mp3', t: 'Brightly Fancy', au: 'Kevin MacLeod', lic: 'CC BY 4.0' },
    { a: '../musicas/disco-medusae.mp3', t: 'Disco Medusae', au: 'Kevin MacLeod', lic: 'CC BY 4.0' }
  ],
  sounds: { fall: 'hair-fall', undo: 'undo', tidy: 'celebration', done: 'finished-tune' },
  wash: {
    tools: [
      { id: 'shower', label: ['Chuveirinho', 'Shower head', 'Ducha'], water: true, reach: 150, push: 22, flow: 0.35, sound: 'water-spray', gap: 250 },
      { id: 'shampoo', label: ['Shampoo', 'Shampoo', 'Champú'], foam: true, push: 10, sound: 'cream-plop', gap: 400 }
    ],
    clean: 'celebration'
  }
};
