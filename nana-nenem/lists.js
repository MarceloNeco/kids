/* Baby care: the lists of the game (docs/specs/bebe-fatia-1.md; board docs/quadro-de-projeto/cuidar-do-bebe, page 1). A new
   baby, care or object is one more line here; a line never leaves, it gets `off: true`, so an old baby still opens.
   A new line raises `format`: an older copy of the game must not open a baby it does not know whole.
   A care: `ages` where it exists; `steps` = [gesture, object, seconds]; `asked` = he asks for it by day; `then` = what comes
   right after it; `fills` = counts as a feed and is only taken when asked; `clears` = the feeds count again from zero;
   `night` = what puts him to sleep; `mark` = the photo of the first time. */
(function (root) {
  'use strict';
  root.BabyLists = {
    format: 2,
    babies: [{ id: 'cap', skins: 3 }],
    blankets: [{ id: 'cream', dye: [1, 1, 1] }, { id: 'peach', dye: [1, .84, .75] }, { id: 'sky', dye: [.74, .88, 1] }, { id: 'mint', dye: [.77, .95, .84] }],
    // nights = nights slept at this age until the candle comes; the last age has none
    ages: [{ id: 'newborn', order: 1, nights: 3 }, { id: 'seven', order: 2, nights: 0 }],
    gestures: [{ id: 'hold' }, { id: 'pat' }, { id: 'rub' }, { id: 'drag' }, { id: 'pull' }, { id: 'swing' }],
    objects: [{ id: 'lap' }, { id: 'cloth' }, { id: 'shoulder' }, { id: 'diaper' }, { id: 'wipe' }, { id: 'arms' }, { id: 'crib' }],
    marks: [{ id: 'arrival' }, { id: 'first-feed' }, { id: 'first-night' }, { id: 'grew' }],
    cares: [
      { id: 'feed', ages: ['newborn', 'seven'], asked: true, fills: true, then: 'lap', mark: 'first-feed',
        steps: [{ gesture: 'drag', object: 'lap', seconds: 2 }, { gesture: 'pull', object: 'cloth', seconds: 2 }, { gesture: 'rub', object: 'lap', seconds: 4 }] },
      { id: 'lap', ages: ['newborn', 'seven'], asked: true, steps: [{ gesture: 'drag', object: 'shoulder', seconds: 2 }, { gesture: 'pat', object: 'shoulder', seconds: 3 }] },
      { id: 'diaper', ages: ['newborn', 'seven'], asked: true, clears: true,
        steps: [{ gesture: 'pull', object: 'diaper', seconds: 2 }, { gesture: 'rub', object: 'wipe', seconds: 3 }, { gesture: 'drag', object: 'diaper', seconds: 2 }, { gesture: 'hold', object: 'diaper', seconds: 2 }] },
      { id: 'rock', ages: ['newborn', 'seven'], night: true, mark: 'first-night', steps: [{ gesture: 'swing', object: 'arms', seconds: 5 }, { gesture: 'drag', object: 'crib', seconds: 2 }] }
    ],
    // asks = requests in a day; feeds = feeds before a diaper; done = from here a step ends by itself; name = longest name; cribs = babies kept at most
    day: { asks: 5, feeds: 2, first: 'feed', arrival: 'arrival', grew: 'grew', done: .9, name: 20, cribs: 3 },
    // seconds waiting, or mistakes made, for each kind of help
    help: [{ id: 'body', after: 0, mistakes: 0 }, { id: 'balloon', after: 7, mistakes: Infinity }, { id: 'shine', after: 11, mistakes: 2 }, { id: 'hand', after: 15, mistakes: 3 }]
  };
})(typeof window !== 'undefined' ? window : module.exports);
