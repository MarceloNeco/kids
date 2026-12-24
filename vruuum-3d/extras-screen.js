/* Vruuum! 2.0: what the cup, the album and the mission show on the page (rules: extras.js; spec: docs/specs/vruuum-jogabilidade.md). It puts its buttons
   in the menu and in the end screen before ../vruuum/app.js wakes up, so the texts and the clicks of that file reach them as if they were always there. */
(function () {
  'use strict';
  var X = window.VruuumExtras, d = document, $ = function (id) { return d.getElementById(id); }, PLACES = ['🥇', '🥈', '🥉'], box = null, back = null;
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) { if (text.join) e.setAttribute('data-t', text.join('|')); else e.textContent = text; } return e; }
  function button(id, cls, text) { var b = el('button', cls, text); b.type = 'button'; if (id) b.id = id; return b; }
  function album() { try { return X.clean(JSON.parse(localStorage.getItem('vruuum.album'))); } catch (e) { return {}; } }
  function save(a) { try { localStorage.setItem('vruuum.album', JSON.stringify(a)); } catch (e) { /* no room or private mode: the race goes on */ } }
  function names(s) { var T = window.VruuumDesenho.nucleo.TEMAS; return s.world ? T[s.id].nome.slice(0, 3) : s.name; }
  function how(s) { return s.world ? ['corra neste mundo', 'race in this world', 'corre en este mundo'] : s.how; }
  function sticker(s, has) {
    var f = el('div', 'fig' + (has ? ' tem' : '')); f.appendChild(el('span', 'pic', s.pic)); f.appendChild(el('b', '', names(s))); f.appendChild(el('small', '', has ? ['✓ é sua', '✓ yours', '✓ es tuya'] : how(s))); return f;
  }

  // ---------- before app.js: the buttons and the empty album ----------
  var bt = button('btAlbum', 'mini', '📒'); bt.setAttribute('aria-label', 'Álbum de figurinhas'); bt.setAttribute('data-aria', 'Álbum de figurinhas|Sticker album|Álbum de cromos'); $('btAjuda').parentNode.appendChild(bt);
  var cupBt = button('', 'opcao', ['🏆 Copa', '🏆 Cup', '🏆 Copa']); cupBt.setAttribute('data-rivais', 'copa'); var row = d.querySelector('[data-rivais="com"]').parentNode; row.appendChild(cupBt);
  var ghostBt = button('', 'opcao', ['👻 Fantasma', '👻 Ghost', '👻 Fantasma']); ghostBt.setAttribute('data-rivais', 'fantasma'); row.appendChild(ghostBt); var again = button('btFantasma', 'medio', ''); again.hidden = true; var foot = el('div', 'fim-botoes'); $('fim').insertBefore(foot, $('btDeNovo')); foot.appendChild($('btDeNovo')); foot.appendChild(again); var film = button('btReplay', 'medio replay-bt', ['🎬 Ver de novo', '🎬 Watch again', '🎬 Ver otra vez']); film.hidden = true; var frame = el('div', 'quadro-podio'); $('podio').parentNode.insertBefore(frame, $('podio')); frame.appendChild($('podio')); frame.appendChild(film);
  var extras = el('div', 'extras'); extras.id = 'extras'; $('fim').insertBefore(extras, $('resultado')); var end = button('btAlbumFim', 'medio', ['📒 Álbum', '📒 Album', '📒 Álbum']); $('fim').insertBefore(end, $('btMenu'));
  box = el('div', 'album'); box.id = 'album'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'albumTitulo'); d.body.appendChild(box);
  var tip = el('p', '', ['👻 Fantasma: corra contra a sua melhor corrida, na mesma pista. 🔧 Na etapa do veículo, monte o carro: rodas, adesivo e aerofólio. 🏆 Copa: 3 corridas contra os mesmos rivais; quem chega na frente ganha mais pontos. 🚦 Aperte ⬆ bem no verde para a LARGADA TURBO. 💨 Fique um pouco atrás de outro carro e ganhe um empurrão. ✨ A faixa dourada ao lado da estrada é um atalho. 📒 Cada façanha dá uma figurinha para o álbum.',
    '👻 Ghost: race against your own best race, on the same track. 🔧 In the vehicle step, build your car: wheels, sticker and spoiler. 🏆 Cup: 3 races against the same rivals; the earlier you arrive, the more points. 🚦 Press ⬆ right on green for a TURBO START. 💨 Stay a little behind another car and get a push. ✨ The golden strip beside the road is a shortcut. 📒 Every feat gives a sticker for the album.',
    '👻 Fantasma: corre contra tu mejor carrera, en la misma pista. 🔧 En el paso del vehículo, monta el coche: ruedas, pegatina y alerón. 🏆 Copa: 3 carreras contra los mismos rivales; cuanto antes llegas, más puntos. 🚦 Pulsa ⬆ justo en verde para la SALIDA TURBO. 💨 Quédate un poco detrás de otro coche y consigue un empujón. ✨ La franja dorada al lado de la carretera es un atajo. 📒 Cada hazaña da un cromo para el álbum.']); $('ajuda').insertBefore(tip, $('ajuda').firstChild);
  var AGAIN = $('btDeNovo').getAttribute('data-t');

  function show(translate) {
    var a = album(), n = Object.keys(a).length, h = el('h2'); back = d.activeElement; box.textContent = ''; h.id = 'albumTitulo'; h.appendChild(el('span', '', ['📒 Álbum', '📒 Album', '📒 Álbum'])); h.appendChild(el('span', 'conta', ' ' + n + ' / ' + X.STICKERS.length)); box.appendChild(h);
    var x = button('albumFechar', 'mini', '✕'); x.setAttribute('data-aria', 'Fechar|Close|Cerrar'); x.setAttribute('aria-label', 'Fechar'); x.addEventListener('click', hide); box.appendChild(x);
    var g = el('div', 'figs'); g.tabIndex = 0; X.STICKERS.forEach(function (s) { g.appendChild(sticker(s, a[s.id])); }); box.appendChild(g); box.hidden = false; translate(); x.focus();
  }
  function hide() { if (box.hidden) return false; box.hidden = true; if (back && back.focus) back.focus(); return true; }

  // the end screen. o: { ghost: { own, txt } or null, race, cup, table: [{ key, points }], names: { key: text }, me: [keys], won: [ids] }
  function finish(o) {
    extras.textContent = ''; $('fim').classList.toggle('com-copa', !!o.cup); var m = o.race.mission, k = o.lang;
    var p = el('p', 'missao' + (m.done ? ' feita' : '')); p.textContent = (m.done ? '✅ ' : '🎯 ') + ['Missão: ', 'Mission: ', 'Misión: '][k] + m.txt[k] + (m.done ? ' (+500)' : ' (' + m.have + '/' + m.n + ')'); extras.appendChild(p);
    again.hidden = !o.ghost; if (o.ghost) again.setAttribute('data-t', o.ghost.own ? '🎲 Pista nova|🎲 New track|🎲 Pista nueva' : '👻 Correr contra mim|👻 Race against me|👻 Correr contra mí');
    if (o.ghost && o.ghost.txt) extras.insertBefore(el('p', 'missao feita', o.ghost.txt), p);
    if (o.won.length) {
      var w = el('div', 'novas'); w.appendChild(el('p', 'rotulo', o.won.length > 1 ? ['📒 Figurinhas novas!', '📒 New stickers!', '📒 ¡Cromos nuevos!'] : ['📒 Figurinha nova!', '📒 New sticker!', '📒 ¡Cromo nuevo!']));
      var l = el('div', 'fila'); o.won.forEach(function (id) { var s = X.STICKERS.filter(function (q) { return q.id === id; })[0], f = el('div', 'nova'); f.appendChild(el('span', 'pic', s.pic)); f.appendChild(el('b', '', names(s))); l.appendChild(f); }); w.appendChild(l); extras.appendChild(w);
    }
    if (o.cup) {
      var c = el('div', 'copa'), over = o.cup.over; c.appendChild(el('h3', '', '🏆 ' + (over ? ['Campeão da copa: ', 'Cup champion: ', 'Campeón de la copa: '][k] + o.names[o.table[0].key] + '!' : ['Copa: corrida ', 'Cup: race ', 'Copa: carrera '][k] + o.cup.race + [' de ', ' of ', ' de '][k] + X.RACES)));
      var ol = el('ol', 'classificacao'); o.table.forEach(function (r, i) { var li = el('li', o.me.indexOf(r.key) >= 0 ? 'eu' : ''); li.appendChild(el('span', '', PLACES[i] || (i + 1) + 'º')); li.appendChild(el('span', '', o.names[r.key])); li.appendChild(el('b', 'pts', String(r.points))); ol.appendChild(li); }); c.appendChild(ol); extras.appendChild(c);
    }
    $('btDeNovo').setAttribute('data-t', !o.cup ? AGAIN : o.cup.over ? '🏆 Nova copa|🏆 New cup|🏆 Nueva copa' : '▶ Próxima corrida|▶ Next race|▶ Siguiente carrera');
  }
  X.screen = { box: box, ghost: again, film: film, album: album, save: save, show: show, hide: hide, open: function () { return !box.hidden; }, finish: finish };
})();
