/* The 3D videos of the DJs on the shelf (owner, 26/Dec/2026; spec docs/specs/clipe-dj-videos.md, RN-9 to RN-11).
   clipe.js, a shared piece, plays the videos over its own drawing. On a weak connection the video took long and only the old drawing
   was seen. Here: until the video arrives, a picture of the same 3D scene stands in its place (clipes/<scene>.webp, its first frame).
   The shelf sw.js keeps each video on the device, so from the second time on it starts at once. */
(function () {
  'use strict';
  var d = document, css = d.createElement('style');
  css.textContent = '.com-foto.clp video,.com-foto.bib-tela video{opacity:1;background:#0b0a1f}.clp.com-foto .clp-cena{visibility:hidden}';
  d.head.appendChild(css);
  d.addEventListener('loadstart', function (e) {   // media events do not bubble, but they can be captured on the way down
    var v = e.target, box = v.closest && v.closest('.clp,.bib-tela'), src = v.getAttribute && v.getAttribute('src');
    if (!box || !/\/clipes\/dj-\w+\.mp4$/.test(src || '')) return;
    v.poster = src.replace('.mp4', '.webp'); box.classList.add('com-foto');
    if (v.djPhoto) return;
    v.djPhoto = true;
    v.addEventListener('emptied', function () { if (!v.getAttribute('src')) box.classList.remove('com-foto'); });   // clipe.js gave the video up
  }, true);
  // a phone that refused to start the video by itself accepts it on the next tap
  d.addEventListener('click', function () {
    var v = d.querySelector('.clp.aberto video'); if (v && v.paused && v.getAttribute('src')) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  });
})();
