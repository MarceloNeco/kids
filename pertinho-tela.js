/* Shared piece of the kids shelf: the "📶 Jogar pertinho" screens, the same in every game that links two phones without
   internet (Batalha Naval and Quem é?). It runs the swap of the two QR codes on the game's screens:
     1. who creates → shows the offer QR → taps "read the answer" → reads the other phone's QR → linked
     2. who joins   → reads the offer QR → shows the answer QR → linked
   The link and the short code live in ../pertinho.js; drawing and reading the QR in ../qr.js. Each game keeps its own
   words, its sounds, what happens once linked (the match is the same as over the internet) and how to come back to a
   match whose link dropped. Spec: docs/specs/pertinho-tela.md.

   var tela = BolinhoPertinhoTela.iniciar(op)
     tela.criar(nivel, religar)   who creates (religar: the game's match that dropped, to link it again without losing it)
     tela.entrar(religar)         who joins
     tela.lerCodigo(texto) → true when the code was taken (the camera and the "paste the code" box call it)
     tela.atual()                 the try on screen ({ papel, nivel, religar, etapa, codigo, qr, … }) or null
     tela.cancelar()              stop and go back (op.aoCancelar, or the 'perto' screen)
     tela.largar()                stop without changing the screen
     tela.telaAcesa(liga)         keep the screen on while playing nearby (a dark screen drops the direct link)
   op.t(pt, en, es)               the game's translator
   op.textos                      the game's words: key → [pt, en, es] or function (s) → text; keys in TEXTOS below
   op.mostrar(id)                 show a screen; op.janela({ titulo, texto, botoes: [{ t, fn }] }) opens a warning
   op.prefixo                     letters before the code ('' = none); op.outro: RegExp of another game's code
   op.preparar() → Promise        optional, before drawing or reading a QR (load the QR libraries)
   op.aoLer()                     a good code was read (sound, vibration)
   op.aoComecar(s)                a new try starts; the game may keep its own fields in s
   op.aoLigar(s, cx)              linked; cx = { enviar, ouvir, fechar } from ../pertinho.js
   op.aoCancelar(s) → true        when the game took care of the screen itself
   op.espera = { abrir, dica }    ms to give up after reading the answer; ms before the "not linked yet" hint
   Element ids, the same in every game: pertoCodigo pertoCodTitulo pertoCodDica pertoCodStatus pertoCodTexto pertoQR
   btPertoLerResposta btPertoDeNovo pertoLer pertoLerTitulo pertoLerDica pertoLerStatus pertoVideo pertoColar
   pertoColarCaixa btPertoUsar btPertoCancelar1 btPertoCancelar2. */
(function (raiz) {
  'use strict';
  // words that are the same in every game (a game may still give its own under the same key)
  var TEXTOS = {
    preparando: ['⏳ Preparando o código…', '⏳ Getting the code ready…', '⏳ Preparando el código…'],
    preparandoCamera: ['⏳ Preparando o código… (se pedir a câmera, toque em Permitir)', '⏳ Getting the code ready… (if it asks for the camera, tap Allow)', '⏳ Preparando el código… (si pide la cámara, toca Permitir)'],
    semQR: ['😕 Não consegui desenhar o QR. Use o código em texto aqui embaixo.', "😕 Couldn't draw the QR. Use the text code below.", '😕 No he podido dibujar el QR. Usa el código en texto de aquí abajo.'],
    entrarTitulo: ['2️⃣ Leia o código de quem criou', '2️⃣ Scan the creator’s code', '2️⃣ Lee el código de quien ha creado la partida'],
    abrindoCamera: ['📷 Abrindo a câmera…', '📷 Opening the camera…', '📷 Abriendo la cámara…'],
    procurando: ['🔎 Procurando o código…', '🔎 Looking for the code…', '🔎 Buscando el código…'],
    semCamera: ['📷 Não achei a câmera. Cole o código em texto aqui embaixo.', "📷 Couldn't find a camera. Paste the text code below.", '📷 No he encontrado la cámara. Pega el código en texto aquí abajo.'],
    lidoOferta: ['✅ Código lido! Preparando a resposta…', '✅ Code scanned! Getting the answer ready…', '✅ ¡Código leído! Preparando la respuesta…'],
    erroLixo: ['O código lido não funcionou. Tentem de novo do começo.', "The scanned code didn't work. Try again from the start.", 'El código leído no ha funcionado. Volved a intentarlo desde el principio.'],
    voltar: ['Voltar', 'Back', 'Volver']
    // the game gives: criarTitulo, criarDica, criarStatus, lerRespostaTitulo, lerRespostaDica, entrarDica, cameraNegada,
    // lidoResposta, respostaTitulo, respostaDica, respostaStatus, aindaNao, avisoVersao, avisoResposta, avisoOferta,
    // avisoLixo, avisoOutro (only with op.outro), erroSemRedeTitulo, erroSemRede, erroTitulo, erroOutro, tentar,
    // falhouTitulo, falhouTexto
  };

  function iniciar(op) {
    var P = raiz.BNPertinho, Q = raiz.BNQR, doc = raiz.document;
    var prefixo = op.prefixo || '', espera = op.espera || {};
    var perto = null, trava = null;
    function $(id) { return doc.getElementById(id); }
    function tx(chave, s) {
      var v = op.textos[chave] || TEXTOS[chave];
      return typeof v === 'function' ? v(s) : op.t(v[0], v[1], v[2]);
    }
    function depois(fn) { return op.preparar ? op.preparar().then(fn) : fn(); }

    function telaAcesa(liga) {
      if (!liga) { if (trava) { try { trava.release(); } catch (e) { /* ok */ } } trava = null; return; }
      if (trava || doc.hidden || !raiz.navigator.wakeLock) return;
      raiz.navigator.wakeLock.request('screen').then(function (w) { trava = w; w.addEventListener('release', function () { if (trava === w) trava = null; }); }).catch(function () { /* no lock */ });
    }

    function limpar(s) {
      if (!s) return;
      clearTimeout(s.tempo); clearTimeout(s.dica);
      if (s.leitor) { s.leitor.parar(); s.leitor = null; }
      if (s.ses && !s.conectou) s.ses.fechar();
    }
    function largar() { var s = perto; perto = null; limpar(s); }
    // cancel (or the Back button): close everything and go back where it was
    function cancelar() {
      var s = perto; perto = null; limpar(s);
      if (s && op.aoCancelar && op.aoCancelar(s)) return;
      op.mostrar('perto');
    }
    function deNovo(s) { if (s.papel === 'criar') criar(s.nivel, s.religar); else entrar(s.religar); }
    function tentarDeNovo(s) { return function () { deNovo(s); }; }
    function voltarDaqui(s) { return function () { perto = s; cancelar(); }; }

    function telaCodigo(titulo, dica) {
      $('pertoCodTitulo').textContent = titulo; $('pertoCodDica').textContent = dica;
      $('pertoCodStatus').textContent = tx('preparando');
      $('pertoCodTexto').textContent = ''; $('btPertoLerResposta').hidden = true; $('btPertoDeNovo').hidden = true;
      var cv = $('pertoQR'); cv.width = cv.height = 1; cv.hidden = true;
      op.mostrar('pertoCodigo');
    }
    function mostrarQR(s, codigo, status) {
      s.codigo = prefixo + codigo; $('pertoCodTexto').textContent = s.codigo; $('pertoCodStatus').textContent = status;
      return Promise.resolve(depois(function () { return Q.desenhar($('pertoQR'), s.codigo); })).then(function (info) { if (perto !== s) return; s.qr = info; $('pertoQR').hidden = false; },
        function () { if (perto === s) $('pertoCodStatus').textContent = tx('semQR'); });
    }

    function criar(nivel, religar) {
      limpar(perto);
      var s = perto = { papel: 'criar', nivel: nivel, religar: religar || null, etapa: 'oferta' };
      if (op.aoComecar) op.aoComecar(s);
      telaCodigo(tx('criarTitulo', s), tx('criarDica', s));
      $('pertoCodStatus').textContent = tx('preparandoCamera');
      P.criar({ camera: true }).then(function (ses) {
        if (perto !== s) { ses.fechar(); return; }
        s.ses = ses;
        ses.aberta.then(function (cx) { ligou(s, cx); }, function () { falhou(s); });
        mostrarQR(s, ses.codigo, tx('criarStatus', s));
        $('btPertoLerResposta').hidden = false;
      }, function (e) { erro(s, e); });
    }
    function entrar(religar) {
      limpar(perto);
      var s = perto = { papel: 'entrar', religar: religar || null, etapa: 'lerOferta' };
      if (op.aoComecar) op.aoComecar(s);
      abrirLeitor(s, tx('entrarTitulo', s), tx('entrarDica', s));
    }
    function abrirLeitor(s, titulo, dica) {
      $('pertoLerTitulo').textContent = titulo; $('pertoLerDica').textContent = dica;
      $('pertoLerStatus').textContent = tx('abrindoCamera');
      $('pertoColar').value = ''; $('pertoVideo').hidden = false;
      op.mostrar('pertoLer');
      Promise.resolve(depois(function () { return Q.ler($('pertoVideo'), lerCodigo); })).then(function (leitor) {
        if (perto !== s) { leitor.parar(); return; }
        s.leitor = leitor; if (!s.avisou && (s.etapa === 'lerOferta' || s.etapa === 'lerResposta')) $('pertoLerStatus').textContent = tx('procurando');
      }, function (e) {
        if (perto !== s) return;
        $('pertoLerStatus').textContent = e && e.codigo === 'negado' ? tx('cameraNegada') : tx('semCamera');
        $('pertoColarCaixa').open = true;
      });
    }

    // a code read by the camera (or pasted): the same path for both phones
    function lerCodigo(texto) {
      var s = perto; if (!s || (s.etapa !== 'lerOferta' && s.etapa !== 'lerResposta')) return false;
      var codigo = texto, r;
      if (prefixo) {
        codigo = String(texto || '').replace(/\s+/g, '').toUpperCase();
        if (codigo.slice(0, prefixo.length) !== prefixo) { aviso(op.outro && op.outro.test(codigo) ? 'outro' : 'lixo'); return false; }
        codigo = codigo.slice(prefixo.length);
      }
      try { r = P.deCodigo(codigo); } catch (e) { aviso(e.codigo); return false; }
      var quero = s.etapa === 'lerOferta' ? 'offer' : 'answer';
      if (r.type !== quero) { aviso(quero === 'offer' ? 'resposta' : 'oferta'); return false; }
      if (op.aoLer) op.aoLer();
      if (s.etapa === 'lerResposta') {
        s.etapa = 'conectando';
        if (s.leitor) { s.leitor.parar(); s.leitor = null; }
        $('pertoVideo').hidden = true;
        $('pertoLerStatus').textContent = tx('lidoResposta', s);
        s.ses.aceitar(codigo).then(function () {
          if (perto !== s) return;
          s.tempo = setTimeout(function () { if (perto === s && !s.conectou) falhou(s); }, espera.abrir);
        }, function () { if (perto === s) { s.etapa = 'lerResposta'; aviso('lixo'); } });
        return true;
      }
      s.etapa = 'resposta';
      $('pertoLerStatus').textContent = tx('lidoOferta', s);
      // the camera stays on while the phone gathers its addresses (so it shows its real address on the network)
      P.entrar(codigo, { camera: !s.leitor }).then(function (ses) {
        if (s.leitor) { s.leitor.parar(); s.leitor = null; }
        if (perto !== s) { ses.fechar(); return; }
        s.ses = ses;
        ses.aberta.then(function (cx) { ligou(s, cx); }, function () { falhou(s); });
        telaCodigo(tx('respostaTitulo', s), tx('respostaDica', s));
        mostrarQR(s, ses.codigo, tx('respostaStatus', s));
        s.dica = setTimeout(function () {
          if (perto !== s || s.conectou) return;
          $('pertoCodStatus').textContent = tx('aindaNao', s);
          $('btPertoDeNovo').hidden = false;
        }, espera.dica);
      }, function (e) { if (s.leitor) { s.leitor.parar(); s.leitor = null; } erro(s, e); });
      return true;
    }
    function aviso(cod) {
      if (perto) perto.avisou = true;          // the camera finishing to open does not wipe this warning
      var chave = { versao: 'avisoVersao', resposta: 'avisoResposta', oferta: 'avisoOferta', outro: 'avisoOutro' }[cod];
      $('pertoLerStatus').textContent = tx(chave && (op.textos[chave] || TEXTOS[chave]) ? chave : 'avisoLixo', perto);
    }
    function erro(s, e) {
      if (perto !== s) return;
      perto = null; limpar(s);
      var semRede = e && e.codigo === 'semrede';
      op.janela({ titulo: semRede ? tx('erroSemRedeTitulo', s) : tx('erroTitulo', s),
        texto: semRede ? tx('erroSemRede', s) : e && e.codigo === 'lixo' ? tx('erroLixo', s) : tx('erroOutro', s),
        botoes: [{ t: tx('tentar', s), fn: tentarDeNovo(s) }, { t: tx('voltar', s), fn: voltarDaqui(s) }] });
    }
    // did not link in time (or failed): say what it usually is and let them try again
    function falhou(s) {
      if (perto !== s || s.conectou) return;
      perto = null; limpar(s);
      op.janela({ titulo: tx('falhouTitulo', s), texto: tx('falhouTexto', s),
        botoes: [{ t: tx('tentar', s), fn: tentarDeNovo(s) }, { t: tx('voltar', s), fn: voltarDaqui(s) }] });
    }
    function ligou(s, cx) {
      if (perto !== s) { cx.fechar(); return; }
      s.conectou = true; perto = null; limpar(s);
      op.aoLigar(s, cx);
    }

    $('btPertoCancelar1').addEventListener('click', cancelar);
    $('btPertoCancelar2').addEventListener('click', cancelar);
    $('btPertoDeNovo').addEventListener('click', function () { if (perto) deNovo(perto); });
    $('btPertoLerResposta').addEventListener('click', function () {
      var s = perto; if (!s || s.papel !== 'criar' || !s.ses) return;
      s.etapa = 'lerResposta';
      abrirLeitor(s, tx('lerRespostaTitulo', s), tx('lerRespostaDica', s));
    });
    $('btPertoUsar').addEventListener('click', function () { lerCodigo($('pertoColar').value); });

    return { criar: criar, entrar: entrar, lerCodigo: lerCodigo, atual: function () { return perto; },
      cancelar: cancelar, largar: largar, telaAcesa: telaAcesa };
  }

  raiz.BolinhoPertinhoTela = { iniciar: iniciar };
})(typeof window !== 'undefined' ? window : this);
