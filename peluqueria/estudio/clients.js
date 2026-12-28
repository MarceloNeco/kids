/* Haircut module of the Peluqueria — the lists (specs docs/specs/estudio-fatia-1.md to estudio-fatia-4.md). A new client or a new tool is one entry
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
   sounds: what the screen itself plays: hair that falls, undo, the hair that has just become tidy, Done. */
window.StudioData = {
  clients: [
    { id: 'girl', label: ['Menina de cabelo liso e comprido', 'Girl with long straight hair', 'Niña de pelo liso y largo'], kind: 'straight',
      body: 'client-girl-short', blink: 'client-girl-blink', oh: 'face-girl-oh', smile: 'face-girl-smile',
      front: 'long-front', back: 'long-back', under: 'girl-hairline', guide: [350, 600], messy: 'long-messy', comb: [520, 100] },
    { id: 'boy', label: ['Menino de cabelo crespo', 'Boy with coily hair', 'Niño de pelo afro'], kind: 'coily',
      body: 'client-boy', blink: 'client-boy-blink', oh: 'face-boy-oh', smile: 'face-boy-smile',
      front: 'coily-front', cx: 520, cy: 330, guide: [480, 120], messy: 'coily-messy', comb: [500, 120] }
  ],
  tools: [
    { id: 'comb', label: ['Pente', 'Comb', 'Peine'], when: 'messy', view: [190, 16, 850, 880], rub: 'comb-brush' },
    { id: 'scissors', label: ['Tesoura', 'Scissors', 'Tijeras'], sound: 'scissors', gap: 160 },
    { id: 'clipper', label: ['Máquina de cortar', 'Hair clipper', 'Maquinilla de cortar el pelo'], hum: 'clipper' },
    { id: 'tonic', label: ['Tônico que faz o cabelo crescer', 'Tonic that makes the hair grow back', 'Tónico que hace crecer el pelo'], sound: 'grow-tonic', gap: 500 },
    { id: 'spray', label: ['Borrifador de água', 'Water spray', 'Pulverizador de agua'], when: 'both', sound: 'water-spray', gap: 250 },
    { id: 'dryer', label: ['Secador de cabelo', 'Hair dryer', 'Secador de pelo'], when: 'both', hum: 'dryer' }
  ],
  sounds: { fall: 'hair-fall', undo: 'undo', tidy: 'celebration', done: 'finished-tune' }
};
