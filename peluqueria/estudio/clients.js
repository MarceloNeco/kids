/* Haircut module of the Peluqueria — the lists (spec docs/specs/estudio-fatia-1.md). A new client or a new tool is one entry
   here; nothing else names them. The names are in Portuguese, English and Spanish, in this order.
   A client: kind of hair ('straight' hangs from the head, 'coily' grows around it, from the middle of the head cx, cy), its
   paintings (file names without the ending; every one has a .webp and a .png copy in this folder; 1040 x 1400 points):
   body with very short hair, the same face with the eyes shut, the startled face, the smile, the full hair in front of the
   body and, when there is any, the hair behind the body and the hairline under the full hair. guide: where the little hand
   shows the first cut, in points of the painting. */
window.StudioData = {
  clients: [
    { id: 'girl', label: ['Menina de cabelo liso e comprido', 'Girl with long straight hair', 'Niña de pelo liso y largo'], kind: 'straight',
      body: 'client-girl-short', blink: 'client-girl-blink', oh: 'face-girl-oh', smile: 'face-girl-smile',
      front: 'long-front', back: 'long-back', under: 'girl-hairline', guide: [330, 480] },
    { id: 'boy', label: ['Menino de cabelo crespo', 'Boy with coily hair', 'Niño de pelo afro'], kind: 'coily',
      body: 'client-boy', blink: 'client-boy-blink', oh: 'face-boy-oh', smile: 'face-boy-smile',
      front: 'coily-front', cx: 520, cy: 330, guide: [480, 120] }
  ],
  tools: [
    { id: 'scissors', label: ['Tesoura', 'Scissors', 'Tijeras'] },
    { id: 'tonic', label: ['Tônico que faz o cabelo crescer', 'Tonic that makes the hair grow back', 'Tónico que hace crecer el pelo'] }
  ]
};
