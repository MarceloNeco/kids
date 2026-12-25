/*
  Notice of a new version, only for the shelf (spec docs/specs/aviso-versao-estante.md; owner, 25/Dec/2026). The games have
  their own (atualizar.js, shared by all of them: a change there makes every game download again).
  The app may stay open for days in the list of recent apps. When the site has a newer shelf than the one on the screen, a
  notice offers it. It never reloads by itself.
  The version on the screen is the data-versao of versao.js in index.html; the one on the site is VERSAO in sw.js.
*/
(function () {
  var mark = document.querySelector('script[data-versao]');
  var current = mark ? +mark.getAttribute('data-versao') : 0;
  if (!current || !window.fetch || location.protocol === 'file:') return;
  var offered = current, box = null;

  // z-index under Bolinho FM, the lyrics and the clip screen: with one of them open, the notice waits behind
  var css = '.bc-nova{position:fixed;left:.5rem;right:.5rem;top:calc(env(safe-area-inset-top,0px) + .6rem);z-index:19;box-sizing:border-box;width:-webkit-fit-content;width:fit-content;max-width:36rem;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;padding:.5rem .6rem .5rem 1rem;border-radius:22px;background:#1a1446;color:#f3f0ff;border:1.5px solid #c6ff3d;box-shadow:0 10px 30px rgba(0,0,0,.6);font:700 1rem/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:bc-nova-in .3s ease-out}' +
    '@keyframes bc-nova-in{from{transform:translateY(-150%)}to{transform:none}}' +
    '.bc-nova p{margin:.25rem .6rem .25rem 0}' +
    '.bc-nova button{min-height:44px;margin:.15rem;padding:.4rem 1.1rem;border:0;border-radius:999px;font:inherit;font-weight:800;cursor:pointer}' +
    '.bc-nova-sim{background:#c6ff3d;color:#1a1446}.bc-nova-nao{background:transparent;color:#d8d2f5}' +
    '.bc-nova button:focus-visible{outline:3px solid #ffd166;outline-offset:2px}' +
    '@media (max-width:36rem){.bc-nova{text-align:center;padding:.6rem}.bc-nova p{width:100%;margin:.1rem 0 .3rem}}' +
    '@media (prefers-reduced-motion:reduce){.bc-nova{animation:none}}';

  function words(pt, en, es) { return '<span class="pt">' + pt + '</span><span class="en">' + en + '</span><span class="es">' + es + '</span>'; }
  function close() { if (box) box.parentNode.removeChild(box); box = null; }
  function show() {
    if (box) return;
    if (css) { var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style); css = ''; }
    box = document.createElement('div'); box.className = 'bc-nova'; box.setAttribute('role', 'status');
    box.innerHTML = '<p>✨ ' + words('Versão nova do Bolinho de Chuva', 'New version of Rainy Day Donuts', 'Versión nueva de Buñuelos de Lluvia') + '</p>' +
      '<button type="button" class="bc-nova-sim">' + words('Atualizar', 'Update', 'Actualizar') + '</button>' +
      '<button type="button" class="bc-nova-nao">' + words('Depois', 'Later', 'Después') + '</button>';
    document.body.appendChild(box);
    box.querySelector('.bc-nova-sim').addEventListener('click', function () {
      this.disabled = true; this.innerHTML = words('Atualizando…', 'Updating…', 'Actualizando…');
      update();
    });
    box.querySelector('.bc-nova-nao').addEventListener('click', close);
  }

  // asks the service worker for the new copy; resolves when it is the one in charge
  function fetchCopy() {
    if (!navigator.serviceWorker) return Promise.resolve();
    return navigator.serviceWorker.getRegistration().then(function (reg) {
      return reg && reg.update().then(function () {
        var next = reg.installing || reg.waiting;
        if (!next) return;
        return new Promise(function (ok) {
          next.addEventListener('statechange', function () { if (next.state === 'activated' || next.state === 'redundant') ok(); });
        });
      });
    });
  }
  function update() {
    var done = false;
    function reload() { if (!done) { done = true; location.reload(); } }
    setTimeout(reload, 20000);   // slow internet: opens what is there
    fetchCopy().then(reload, reload);
  }

  function check() {
    if (navigator.onLine === false) return;
    fetch('sw.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (text) {
      var found = /var VERSAO = (\d+);/.exec(text);
      if (!found || +found[1] <= offered) return;
      offered = +found[1];
      fetchCopy().catch(function () {});   // already on its way while the person decides
      show();
    }).catch(function () {});
  }
  setTimeout(check, 5000);
  setInterval(check, 30 * 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  window.addEventListener('online', check);
})();
