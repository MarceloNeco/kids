/* Shared piece of the kids shelf: the live room ("sala") every game with two or more devices uses.
   One place for the platform address and publishable key (public by design: they open no table), the room code,
   and the three ways to carry small messages (never video):
     - conexao (from ../pertinho.js): direct data channel between two devices, no server;
     - ?teste or ?local: a BroadcastChannel inside the browser (tests open two tabs, no internet);
     - otherwise: Supabase Realtime broadcast, channel "<name>", event "m".
   Every message that arrives goes through the game's validar() first (the room is public: anyone with the code sends).
   The supabase-js library is the shared copy (libs/supabase.js beside this file), loaded only when a room opens; an old browser
   (no replaceAll: the 2021 LG TV, Chromium 79, cannot read it) gets the same library in older syntax, libs/supabase-es2019.js.
   Spec: docs/specs/sala-rede.md and docs/specs/salas-tv-antiga.md.

   BolinhoRede.abrir({ canal, validar, aoReceber, aoCair, eventos, limite, local, conexao, maxTexto })
     → Promise<{ mandar(msg), fechar() }>
       canal     channel name, e.g. 'peluqueria-ABCDEF'
       validar   (data) → clean message or null
       aoCair    optional: called once if the channel drops after it was connected
       eventos   events per second (default 20); limite: ms to give up connecting (default: wait forever)
       local     false = always the real server, even with ?teste (default: follow ?teste)
       conexao   direct channel from pertinho.js; maxTexto: largest text accepted there (default 20000)
   BolinhoRede.codigoNovo(rnd) → 6 letters without I and O · BolinhoRede.idNovo() → 8 lowercase letters/digits */
(function (raiz) {
  'use strict';
  var URL_SERVIDOR = 'https://qvdvkqydhnadhewcidia.supabase.co';
  var CHAVE = 'sb_publishable_oRJmeUwlBbOP_HoOXf0xLw_4O8v43EA';
  var LETRAS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  var LOCAL = /[?&](teste|local)\b/.test((raiz.location && raiz.location.search) || '');
  var eu = raiz.document && raiz.document.currentScript;
  var LIB = (eu && eu.src ? eu.src.replace(/[^/]*$/, '') : '../') + (''.replaceAll ? 'libs/supabase.js' : 'libs/supabase-es2019.js');
  var sb = null, carregando = null;

  function codigoNovo(rnd) { rnd = rnd || Math.random; var c = ''; for (var i = 0; i < 6; i++) c += LETRAS[Math.floor(rnd() * LETRAS.length)]; return c; }
  function idNovo() { var c = ''; while (c.length < 8) c += Math.random().toString(36).slice(2); return c.slice(0, 8); }

  function entregar(validar, aoReceber) {
    return function (dado) { var m = validar(dado); if (m) { try { aoReceber(m); } catch (e) { if (raiz.console) console.warn(e); } } };
  }

  function carregarLib() {
    if (raiz.supabase) return Promise.resolve();
    if (carregando) return carregando;
    carregando = new Promise(function (ok, falha) {
      var s = document.createElement('script'); s.src = LIB;
      s.onload = function () { ok(); }; s.onerror = function () { carregando = null; falha(new Error('supabase-js não carregou')); };
      document.head.appendChild(s);
    });
    return carregando;
  }

  function abrirDireto(o, r) {
    var fechado = false, max = o.maxTexto || 20000;
    o.conexao.ouvir(function (txt) {
      if (typeof txt !== 'string' || txt.length > max) return;
      var m; try { m = JSON.parse(txt); } catch (e) { return; }
      r(m);
    }, function () { if (!fechado && o.aoCair) { fechado = true; try { o.aoCair(); } catch (e) { /* ok */ } } });
    return Promise.resolve({ mandar: function (m) { try { o.conexao.enviar(JSON.stringify(m)); } catch (e) { /* closed */ } }, fechar: function () { fechado = true; o.conexao.fechar(); } });
  }

  function abrirLocal(o, r) {
    var bc = new BroadcastChannel(o.canal);
    bc.onmessage = function (ev) { r(ev.data); };
    return Promise.resolve({ mandar: function (m) { try { bc.postMessage(JSON.parse(JSON.stringify(m))); } catch (e) { /* closed */ } }, fechar: function () { try { bc.close(); } catch (e) { /* ok */ } } });
  }

  function abrirServidor(o, r) {
    return carregarLib().then(function () {
      if (!sb) sb = raiz.supabase.createClient(URL_SERVIDOR, CHAVE, { realtime: { params: { eventsPerSecond: o.eventos || 20 } }, auth: { persistSession: false, autoRefreshToken: false } });
      return new Promise(function (ok, falha) {
        var pronto = false, fechado = false, canal = sb.channel(o.canal, { config: { broadcast: { self: false } } }), limite = null;
        canal.on('broadcast', { event: 'm' }, function (x) { r(x.payload); });
        if (o.limite) limite = setTimeout(function () { if (!pronto) { pronto = true; try { sb.removeChannel(canal); } catch (e) { /* ok */ } falha(new Error('TIMED_OUT')); } }, o.limite);
        canal.subscribe(function (st) {
          if (st === 'SUBSCRIBED' && !pronto) {
            pronto = true; clearTimeout(limite);
            ok({ mandar: function (m) { try { canal.send({ type: 'broadcast', event: 'm', payload: m }); } catch (e) { /* no network: the game resends */ } }, fechar: function () { fechado = true; try { sb.removeChannel(canal); } catch (e) { /* ok */ } } });
          } else if ((st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') && !pronto) { pronto = true; clearTimeout(limite); falha(new Error(st)); }
          else if ((st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') && pronto && !fechado && o.aoCair) { fechado = true; try { o.aoCair(); } catch (e) { /* ok */ } }
        });
      });
    });
  }

  function abrir(o) {
    var r = entregar(o.validar, o.aoReceber);
    if (o.conexao) return abrirDireto(o, r);
    return LOCAL && o.local !== false ? abrirLocal(o, r) : abrirServidor(o, r);
  }

  var API = { abrir: abrir, codigoNovo: codigoNovo, idNovo: idNovo, LOCAL: LOCAL, LETRAS: LETRAS };
  raiz.BolinhoRede = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : this));
