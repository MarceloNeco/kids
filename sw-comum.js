/*
  Service worker comum dos jogos do Bolinho de Chuva (dono, 15/Nov/2026: "o jogo tem que se manter íntegro; só substitui
  pelo novo se tiver todas as peças; não baixou tudo, descarta; deu pau no meio, tem que ter recovery").
  Cada jogo, no próprio sw.js:
      var VERSAO = '1.2.3';                 // igual a APP_VERSION do app.js e à 1ª entrada do versoes.json
      var ARQUIVOS = ['./', 'index.html', …, '../idioma.js', …];   // tudo o que o jogo precisa para abrir sem internet
      importScripts('../sw-comum.js');
      var CACHE = BolinhoSW({ prefixo: 'meujogo-', versao: VERSAO, arquivos: ARQUIVOS });
  Opções extras (só os jogos que precisam): motor (arquivos de um motor da plataforma, ex.: o Three.js do motor-pixel:
  ['/motor-pixel/1.0/libs/three.module.js', …]; ficam UMA vez no aparelho, na gaveta compartilhada do motor
  "motor-pixel-<versão>", a mesma que o motor e os outros apps usam, e contam para a versão do jogo estar inteira),
  manter (gavetas que nunca são apagadas, ex.: músicas), depois (função que
  roda em segundo plano depois de ativar, ex.: guardar músicas), pular(url) (true = o service worker não mexe, ex.: MP3
  tocado aos pedaços) e rota(evento, url) (devolve a resposta de um tipo de arquivo especial, ou nada).

  Como funciona:
  1. Versão nova = gaveta nova (prefixo + v + VERSAO + peças comuns). A instalação baixa TODOS os ARQUIVOS da internet
     (sem cache do navegador, 4 de cada vez, cada um com até 3 tentativas). Só quando o último chega, grava a marca
     "completa". Faltou um, deu erro ou a internet caiu: apaga a gaveta nova e a instalação falha — o jogo continua na
     versão anterior, inteira, e tenta de novo na próxima vez que abrir. Nunca existem duas versões misturadas.
     Andamento e falha vão pelo canal "bolinho-sw" (BroadcastChannel: { escopo, versao, fase: 'baixando' | 'falhou',
     feitos, total, motivo: 'rede' | 'espaco' }): a tela de carregando e o Guardar todos mostram e esperam enquanto anda.
  2. Só ativa uma gaveta completa; aí apaga as gavetas antigas do jogo (nunca as de outros jogos nem as de "manter").
  3. Recuperação: gaveta sem a marca nunca é usada pela metade. Sobra de uma instalação que o aparelho interrompeu (o
     tablet fechou o navegador, dormiu, desligou): a instalação seguinte CONTINUA de onde parou (cada arquivo só entra na
     gaveta depois de chegar inteiro), em vez de começar do zero — no tablet com internet fraca, começar do zero toda
     vez fazia a versão nova nunca chegar (dono, 22/Nov/2026). E a gaveta ativa sem marca é completada sozinha na
     primeira abertura com internet.
  6. Pedido à internet pendurado (Wi-Fi do tablet acordando) segurava a versão nova "esperando" para sempre: o navegador
     só troca de versão quando a velha não tem pedido em andamento. Então todo pedido que o service worker faz à
     internet tem prazo para a resposta começar a chegar (versoes.json 8 s, o resto 20 s; baixar a versão nova 30 s).
  4. Abrir o jogo: tudo vem da gaveta do próprio jogo (rápido, até no tablet velho, e igual com ou sem internet). Nunca
     procura nas gavetas dos outros jogos (pegava peça comum antiga — pendência 46). Arquivo que não está na lista vem
     da internet e fica guardado na gaveta da versão. versoes.json pedido "sem cache" (o aviso de versão nova) vem
     da internet; pedido normal, da gaveta (é a versão que está rodando).
  5. Versão nova no site: o navegador confere o sw.js do jogo (e este arquivo) a cada abertura; mudou, baixa tudo em
     segundo plano (passo 1). A tela de "carregando" (carregando.js) espera essa conferência e, se houver versão nova,
     espera baixar e já abre nela; no meio de uma partida, o atualizar.js oferece "Atualizar".
  PECAS = impressão digital das peças comuns da raiz que os jogos guardam (../idioma.js, ../navegacao.js…). Mudou uma
  delas, rode  node ferramentas/pecas-comuns.js  (o vigia teste/sw-jogos.test.js avisa): todos os jogos baixam de novo.
  Escrito em JavaScript antigo (sem =>) de propósito: o tablet Fire mais velho também roda.
*/
// Three.js do motor de imagem (motor-pixel 1.0, r187): os jogos 3D usam  motor: MOTOR_PIXEL_3D  no BolinhoSW
var MOTOR_PIXEL_3D = ['/motor-pixel/1.0/libs/three.module.js', '/motor-pixel/1.0/libs/three.core.js'];
var PECAS = '4251856b21';
function BolinhoSW(op) {
  'use strict';
  var P = op.prefixo, CACHE = P + 'v' + op.versao + '-' + PECAS, MANTER = op.manter || [];
  var MARCA = new URL('__bolinho-completo__', self.registration.scope).href;
  var ARQ = op.arquivos;
  var MOTOR = op.motor || [], PASTA_MOTOR = '/motor-pixel/', PREFIXO_MOTOR = 'motor-pixel-';

  function completo(nome) {
    return caches.has(nome).then(function (tem) {
      return tem && caches.open(nome).then(function (c) { return c.match(MARCA); }).then(function (r) { return !!r; });
    });
  }
  // andamento da versão nova para as páginas (carregando.js, jogos.js), pelo canal "bolinho-sw"
  var canal = null;
  try { canal = new BroadcastChannel('bolinho-sw'); } catch (e) { /* navegador sem o canal: as páginas esperam pelo relógio */ }
  function contar(fase, feitos, total, motivo) {
    if (canal) try { canal.postMessage({ escopo: self.registration.scope, versao: String(op.versao), fase: fase, feitos: feitos, total: total, motivo: motivo || '' }); } catch (e) {}
  }
  // pedido à internet com prazo para a resposta COMEÇAR a chegar (depois disso, arquivo grande demora o que precisar)
  function buscar(req, ms) {
    if (typeof AbortController !== 'function') return fetch(req);
    var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, ms);
    return fetch(req, { signal: ctl.signal }).then(function (r) { clearTimeout(tm); return r; }, function (e) { clearTimeout(tm); throw e; });
  }
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  // baixa um arquivo da internet (sem o cache do navegador), com até 3 tentativas; só aceita resposta 200
  function baixar(a, tentativa) {
    tentativa = tentativa || 0;
    var req = new Request(a, { cache: 'reload' });
    return buscar(req, 30000).then(function (r) {
      if (r.status !== 200) throw new Error(a + ': ' + r.status);
      // resposta que veio de redirecionamento não serve para abrir página: guarda uma cópia limpa
      return r.redirected ? r.blob().then(function (b) { return new Response(b, { status: 200, headers: r.headers }); }) : r;
    }).catch(function (e) {
      if (tentativa < 2) return espera(1000 * (tentativa + 1)).then(function () { return baixar(a, tentativa + 1); });
      throw e;
    });
  }
  function encher(c, lista, aoGuardar) {
    var fila = lista.slice(), erro = null;
    function proximo() {
      if (erro || !fila.length) return Promise.resolve();
      var a = fila.shift();
      return baixar(a).then(function (r) { return c.put(a, r); }).then(function () { if (aoGuardar) aoGuardar(); }).then(proximo, function (e) { erro = e; });
    }
    return Promise.all([proximo(), proximo(), proximo(), proximo()]).then(function () { if (erro) throw erro; });
  }
  // o que ainda não está na gaveta (Cache.put só grava o arquivo que chegou inteiro)
  function faltando(c) {
    return Promise.all(ARQ.map(function (a) { return c.match(a).then(function (r) { return r ? null : a; }); }))
      .then(function (f) { return f.filter(Boolean); });
  }
  // motor da plataforma (motor-pixel): a gaveta compartilhada tem o nome da versão do manifesto do motor
  function gavetaMotor() {
    return buscar(new Request(PASTA_MOTOR + '1.0/manifesto.json', { cache: 'reload' }), 20000)
      .then(function (r) { if (r.status !== 200) throw new Error('manifesto do motor: ' + r.status); return r.json(); })
      .then(function (m) { return PREFIXO_MOTOR + m.versao; });
  }
  // procura o arquivo em qualquer gaveta do motor (a mais nova primeiro)
  function doMotor(req) {
    return caches.keys().then(function (ks) {
      var ms = ks.filter(function (k) { return k.indexOf(PREFIXO_MOTOR) === 0; }).sort().reverse();
      function tentar(i) {
        if (i >= ms.length) return null;
        return caches.open(ms[i]).then(function (c) { return c.match(req, { ignoreSearch: true }); }).then(function (r) { return r || tentar(i + 1); });
      }
      return tentar(0);
    });
  }
  // os arquivos do motor que ainda não estão em nenhuma gaveta do motor
  function faltandoMotor() {
    return Promise.all(MOTOR.map(function (a) { return doMotor(a).then(function (r) { return r ? null : a; }); }))
      .then(function (f) { return f.filter(Boolean); });
  }
  function encherMotor(lista, aoGuardar) {
    if (!lista.length) return Promise.resolve();
    return gavetaMotor().then(function (nome) { return caches.open(nome); }).then(function (c) { return encher(c, lista, aoGuardar); });
  }
  function instalar() {
    return completo(CACHE).then(function (ok) {
      if (ok) return faltandoMotor().then(function (m) { return encherMotor(m); }).catch(function () {});   // a mesma versão já está inteira no aparelho (o motor que faltar, curar() completa depois)
      // sobra de uma instalação que o aparelho interrompeu: continua de onde parou (só baixa o que falta)
      return caches.open(CACHE).then(function (c) {
        return Promise.all([faltando(c), faltandoMotor()]).then(function (l) {
          var lista = l[0], doMotorFalta = l[1];
          var total = ARQ.length + MOTOR.length, feitos = total - lista.length - doMotorFalta.length;
          function andou() { feitos++; contar('baixando', feitos, total); }
          contar('baixando', feitos, total);
          // o jogo só fica inteiro com as peças do motor também guardadas (na gaveta compartilhada)
          return encher(c, lista, andou).then(function () { return encherMotor(doMotorFalta, andou); });
        }).then(function () { return c.put(MARCA, new Response(String(op.versao))); });
      }).catch(function (e) {
        // não baixou tudo: descarta a gaveta nova; a versão anterior continua valendo (e as páginas avisam)
        contar('falhou', 0, ARQ.length + MOTOR.length, e && e.name === 'QuotaExceededError' ? 'espaco' : 'rede');
        return caches.delete(CACHE).then(function () { throw e; });
      });
    });
  }
  // gaveta ativa sem a marca (não deveria acontecer): completa o que falta, com internet
  var curando = null;
  function curar() {
    if (curando) return curando;
    curando = completo(CACHE).then(function (ok) {
      if (ok) return;
      return caches.open(CACHE).then(function (c) {
        return faltando(c).then(function (faltam) {
          return encher(c, faltam).then(function () { return c.put(MARCA, new Response(String(op.versao))); });
        });
      });
    }).then(function () {
      // peça do motor que sumiu da gaveta compartilhada (ex.: o motor trocou de versão): volta com internet
      return faltandoMotor().then(function (m) { return encherMotor(m); });
    }).then(function () { curando = null; }, function () { curando = null; });   // confere de novo na próxima abertura
    return curando;
  }

  self.addEventListener('install', function (e) {
    e.waitUntil(instalar().then(function () { return self.skipWaiting(); }));
  });
  self.addEventListener('activate', function (e) {
    e.waitUntil(completo(CACHE).then(function (ok) {
      return caches.keys().then(function (ks) {
        // só apaga as antigas com a nova inteira no lugar
        return Promise.all(ks.filter(function (k) { return ok && k.indexOf(P) === 0 && k !== CACHE && MANTER.indexOf(k) < 0; })
          .map(function (k) { return caches.delete(k); }));
      });
    }).then(function () { return self.clients.claim(); }).then(function () { if (op.depois) op.depois(); }));
  });

  function daGaveta(req, nav) {
    return caches.open(CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: nav }).then(function (r) { return r || (nav ? c.match('./') : null); });
    });
  }
  function guardar(req, resp) {
    if (resp && resp.status === 200) { var c2 = resp.clone(); caches.open(CACHE).then(function (c) { return c.put(req, c2); }).catch(function () {}); }
    return resp;
  }
  self.addEventListener('fetch', function (e) {
    var req = e.request; if (req.method !== 'GET') return;
    var url = new URL(req.url);
    if (url.origin !== location.origin) return;
    if (op.pular && op.pular(url)) return;
    var especial = op.rota && op.rota(e, url);
    if (especial) { e.respondWith(especial); return; }
    // peças do motor: da gaveta compartilhada do motor; o que faltar vem da internet e fica guardado lá
    if (MOTOR.length && url.pathname.indexOf(PASTA_MOTOR) === 0) {
      e.respondWith(doMotor(req).then(function (r) {
        return r || buscar(req, 20000).then(function (resp) {
          if (resp && resp.status === 200) { var c3 = resp.clone(); gavetaMotor().then(function (n) { return caches.open(n); }).then(function (c) { return c.put(req, c3); }).catch(function () {}); }
          return resp;
        });
      }));
      return;
    }
    var nav = req.mode === 'navigate';
    if (nav) e.waitUntil(curar());
    // conferir se tem versão nova: da internet; sem internet, a da gaveta
    if (/\/versoes\.json$/.test(url.pathname) && (req.cache === 'no-store' || req.cache === 'reload' || req.cache === 'no-cache')) {
      e.respondWith(buscar(req, 8000).catch(function () { return daGaveta(req, false).then(function (r) { return r || Response.error(); }); }));
      return;
    }
    var guardavel = !/[?&]code=/.test(url.search);   // volta do login (Bagunçolândia): nunca guarda
    e.respondWith(daGaveta(req, nav).then(function (r) {
      return r || (nav ? fetch(req) : buscar(req, 20000)).then(function (resp) { return guardavel ? guardar(req, resp) : resp; });
    }));
  });
  return CACHE;
}
