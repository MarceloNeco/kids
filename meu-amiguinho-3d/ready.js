/* Meu Pequeno Amiguinho 3D: shows only what is already made in 3D. The buddies are the same collection of ../meu-amiguinho (nothing is copied, nothing is
   lost): the lists of the screens get shorter, the dictionaries stay whole, so a buddy made there is read and saved untouched. */
(function () {
  'use strict';
  var D = window.AmiguinhoDados, A = window.AmiguinhoArte, R = window.AmiguinhoRegras, LOOKS = window.BuddyLooks, W = window.BuddyWear, X = window.BuddyExtras;
  function keep(list, ok) { for (var i = list.length - 1; i >= 0; i--) if (!ok(list[i])) list.splice(i, 1); }
  function animal(b) { return !!LOOKS[b.id] && A.has('head/' + b.id); }
  keep(D.BASES, animal);
  // everybody is born standing here; a buddy made on four legs keeps that in the collection (it only is drawn standing)
  D.BASES.forEach(function (b) { b.corpos = ['pe'].concat(b.corpos.filter(function (c) { return c !== 'pe'; })); });
  keep(D.ROUPAS, function (r) { return r.id === 'nenhuma' || (W.outfit[r.id] && A.made(W.outfit[r.id]('#f59ac0', 'lisa'))); });
  keep(D.BAIXOS, function (r) { return W.bottom[r.id] && A.made(W.bottom[r.id]('#f59ac0')); });
  keep(D.ACESS, function (r) { return X && A.made(X.of(r.id, '#f59ac0', { acess: {} })); });
  keep(D.CAIXAS, function (c) { return D.ACESS.some(function (r) { return r.caixa === c.id; }); });
  var open = R.Colecao;
  R.Colecao = function (store) { var c = open(store), all = c.listar; c.listar = function () { return all.call(c).filter(function (a) { return animal(D.base[a.base]); }); }; return c; };
})();
