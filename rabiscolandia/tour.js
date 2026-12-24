/* Rabiscolândia — o PASSO A PASSO (tour) com o Rabisquinho 🖍️.
   Pedido do dono (02/Nov/2026): "um wizard para ensinar todas as funções com balões que vão nas opções, animados,
   que dá para ler, e com voz que lê o balãozinho".
   Como funciona: a tela escurece, o botão explicado fica iluminado (com um anel pulsando) e um balão de fala sai
   dele, pulando, com o Rabisquinho. O balão é lido em voz alta pela voz do próprio aparelho (Web Speech, sem
   internet e sem chave). Tocar em qualquer lugar ou em ▶ avança; ◀ volta; ✕ sai; 🔊 liga/desliga a voz.
   Teclado e controle da TV: → ou Enter avança, ← volta, Esc sai.
   Três passeios: 'livre' (desenhar), 'colorir' (livro de colorir) e 'numeros' (pintar por números).
   DesenhoTour.comecar(qual, { t, voz, aoMudarVoz, aoTerminar, antes })  ·  DesenhoTour.PASSOS (para o teste) */
(function (raiz) {
  'use strict';
  var EU = '🖍️';
  // alvo: seletor CSS (ou lista de seletores: o balão aponta para o conjunto). Sem alvo: balão no meio da tela.
  var COMUM_INICIO = [
    { pt: 'Oi! Eu sou o Rabisquinho! Vou te mostrar como brincar aqui. Toque na tela para continuar.', en: 'Hi! I\'m Scribbly! I\'ll show you how to play. Tap the screen to keep going.', es: '¡Hola! ¡Soy Rabisquinho! Te voy a enseñar a jugar aquí. Toca la pantalla para seguir.' }
  ];
  var PASSOS = {
    livre: COMUM_INICIO.concat([
      { alvo: '#tela', pt: 'Esta é a sua folha. Desenhe com o dedo! Com dois dedos você chega perto ou se afasta.', en: 'This is your page. Draw with your finger! Use two fingers to zoom in or out.', es: 'Esta es tu hoja. ¡Dibuja con el dedo! Con dos dedos te acercas o te alejas.' },
      { alvo: '.ferramenta[data-f="pinceis"]', pt: 'Aqui fica o pincel. Toque de novo nele para ver todos, até os pincéis mágicos que se mexem sozinhos!', en: 'This is your brush. Tap it again to see them all, even magic brushes that move by themselves!', es: 'Aquí está el pincel. ¡Tócalo otra vez para verlos todos, hasta los pinceles mágicos que se mueven solos!' },
      { alvo: '.grossura', pt: 'Estes traços escolhem a grossura: do fininho ao bem grosso. É só tocar no que você quiser.', en: 'These lines choose the thickness: from very thin to very thick. Just tap the one you want.', es: 'Estos trazos eligen el grosor: del más finito al más grueso. Solo toca el que quieras.' },
      { alvo: '#cores .cor', pt: 'Toque numa bolinha para trocar a cor. O arco-íris no fim tem todas as cores do mundo!', en: 'Tap a dot to change the color. The rainbow at the end has every color in the world!', es: 'Toca una bolita para cambiar el color. ¡El arcoíris del final tiene todos los colores del mundo!' },
      { alvo: '.ferramenta[data-f="balde"]', pt: 'O balde de tinta pinta um pedaço inteiro de uma vez.', en: 'The paint bucket fills a whole area at once.', es: 'El cubo de pintura pinta una parte entera de una vez.' },
      { alvo: '.ferramenta[data-f="borracha"]', pt: 'A borracha apaga os traços, os adesivos e os desenhos que se mexem.', en: 'The eraser erases lines, stickers and moving drawings.', es: 'La goma borra los trazos, las pegatinas y los dibujos que se mueven.' },
      { alvo: '.ferramenta[data-f="adesivo"]', pt: 'Adesivos! Muitos deles se mexem. Escolha um e toque na folha para colar.', en: 'Stickers! Many of them move. Pick one and tap the page to stick it.', es: '¡Pegatinas! Muchas se mueven. Elige una y toca la hoja para pegarla.' },
      { alvo: '.ferramenta[data-f="mover"]', pt: 'Com a mãozinha você arrasta um adesivo para outro lugar.', en: 'With the little hand you drag a sticker somewhere else.', es: 'Con la manita arrastras una pegatina a otro lugar.' },
      { alvo: '.ferramenta[data-f="fundo"]', pt: 'Aqui você troca o fundo: praia, espaço, fundo do mar, ou até uma foto sua.', en: 'Here you change the background: beach, space, under the sea, or even your own photo.', es: 'Aquí cambias el fondo: playa, espacio, fondo del mar, o hasta una foto tuya.' },
      { alvo: '#btVida', pt: 'E este é o mais legal: Dar vida! Toque nele e o seu desenho começa a se mexer. Dá para escolher como cada parte se mexe e, no celular, gravar um vídeo!', en: 'And this is the coolest one: Bring to life! Tap it and your drawing starts to move. You can choose how each part moves and, on a phone, record a video!', es: 'Y este es el más divertido: ¡Dar vida! Tócalo y tu dibujo empieza a moverse. Puedes elegir cómo se mueve cada parte y, en el móvil, ¡grabar un vídeo!' },
      { alvo: '#btEspelho', pt: 'O Espelho é mágico: você desenha de um lado e o outro lado se desenha sozinho. Faça uma borboleta!', en: 'The Mirror is magic: you draw on one side and the other side draws itself. Try a butterfly!', es: 'El Espejo es mágico: dibujas a un lado y el otro lado se dibuja solo. ¡Haz una mariposa!' },
      { alvo: '#btDesfazer, #btRefazer', pt: 'Errou? Desfazer tira a última coisa que você fez. Refazer traz ela de volta!', en: 'Made a mistake? Undo takes away the last thing you did. Redo brings it back!', es: '¿Te has equivocado? Deshacer quita lo último que hiciste. ¡Rehacer lo trae de vuelta!' },
      { alvo: '#btMao', pt: 'Aqui você desenha com a mão na frente da câmera: mão aberta mira, mão fechada desenha!', en: 'Here you draw with your hand in front of the camera: open hand aims, closed hand draws!', es: 'Aquí dibujas con la mano delante de la cámara: ¡mano abierta apunta, mano cerrada dibuja!' },
      { alvo: '#btMusica2', pt: 'Aqui você escolhe as músicas, ou desliga a música.', en: 'Here you choose the songs, or turn the music off.', es: 'Aquí eliges las canciones, o apagas la música.' },
      { alvo: '#btFoto', pt: 'Tire uma foto do seu desenho para guardar ou mandar para alguém.', en: 'Take a photo of your drawing to keep it or send it to someone.', es: 'Hazle una foto a tu dibujo para guardarlo o mandárselo a alguien.' },
      { alvo: '#btLimpar', pt: 'Este começa tudo de novo. Não se preocupa: dá para desfazer.', en: 'This one starts over. Don\'t worry: you can undo it.', es: 'Este empieza todo de nuevo. No te preocupes: se puede deshacer.' },
      { alvo: '.bolinho-nav .bn-casa', pt: 'A casinha volta para o começo. Seu desenho fica guardado em Meus desenhos.', en: 'The little house goes back to the start. Your drawing is saved in My drawings.', es: 'La casita vuelve al inicio. Tu dibujo queda guardado en Mis dibujos.' },
      { alvo: '#btTour', pt: 'Pronto! Se quiser me ver de novo, toque no ponto de interrogação. Agora é com você!', en: 'All done! To see me again, tap the question mark. Now it\'s your turn!', es: '¡Listo! Si quieres verme otra vez, toca el signo de interrogación. ¡Ahora te toca a ti!' }
    ]),
    colorir: COMUM_INICIO.concat([
      { alvo: '#tela', pt: 'Este é um desenho para colorir. Pinte com o dedo, do jeito que quiser!', en: 'This is a picture to color. Paint it with your finger, any way you like!', es: 'Este es un dibujo para colorear. ¡Píntalo con el dedo, como tú quieras!' },
      { alvo: '.ferramenta[data-f="balde"]', pt: 'O balde pinta um pedaço inteiro sem passar da linha. Escolha a cor e toque dentro do desenho.', en: 'The bucket paints a whole part without going over the line. Pick a color and tap inside the picture.', es: 'El cubo pinta una parte entera sin salirse de la línea. Elige el color y toca dentro del dibujo.' },
      { alvo: '#cores .cor', pt: 'As primeiras cores são as do desenho. Mas você pode usar qualquer uma!', en: 'The first colors are the picture colors. But you can use any color!', es: 'Los primeros colores son los del dibujo. ¡Pero puedes usar el que quieras!' },
      { alvo: '#btColinha', pt: 'O olhinho mostra a colinha: como o desenho pode ficar.', en: 'The little eyes show the cheat sheet: how the picture could look.', es: 'Los ojitos muestran el modelo: cómo puede quedar el dibujo.' },
      { alvo: '#btVariacao', pt: 'A paleta troca as cores da colinha: noite, doce, outono e mais.', en: 'The palette changes the cheat sheet colors: night, candy, autumn and more.', es: 'La paleta cambia los colores del modelo: noche, dulce, otoño y más.' },
      { alvo: '.ferramenta[data-f="pinceis"]', pt: 'Você também pode usar os pincéis, até os mágicos que se mexem!', en: 'You can also use the brushes, even the magic ones that move!', es: '¡También puedes usar los pinceles, hasta los mágicos que se mueven!' },
      { alvo: '#btLinha', pt: 'Com este botão ligado, a tinta fica só na parte onde você começou, sem sair da linha. Quer passar da linha? Toque nele!', en: 'With this button on, the paint stays in the part where you began, inside the lines. Want to cross the lines? Tap it!', es: 'Con este botón encendido, la pintura se queda en la parte donde empezaste, sin salirse de la línea. ¿Quieres salirte? ¡Tócalo!' },
      { alvo: '#btVida', pt: 'E este é o mais legal: Dar vida! Toque nele e o seu desenho começa a se mexer. Dá para escolher como cada parte se mexe e, no celular, gravar um vídeo!', en: 'And this is the coolest one: Bring to life! Tap it and your drawing starts to move. You can choose how each part moves and, on a phone, record a video!', es: 'Y este es el más divertido: ¡Dar vida! Tócalo y tu dibujo empieza a moverse. Puedes elegir cómo se mueve cada parte y, en el móvil, ¡grabar un vídeo!' },
      { alvo: '#btTour', pt: 'Pronto! Para me ver de novo, toque no ponto de interrogação. Boa pintura!', en: 'All done! To see me again, tap the question mark. Happy painting!', es: '¡Listo! Para verme otra vez, toca el signo de interrogación. ¡A pintar!' }
    ]),
    numeros: COMUM_INICIO.concat([
      { alvo: '#paleta', pt: 'Cada cor tem um número. Escolha uma cor nesta faixa de bolinhas.', en: 'Each color has a number. Pick a color in this row of dots.', es: 'Cada color tiene un número. Elige un color en esta fila de bolitas.' },
      { alvo: '#tela', pt: 'Depois toque nas partes que têm o mesmo número. As partes cinzas são da cor escolhida.', en: 'Then tap the parts with the same number. The gray parts are for the chosen color.', es: 'Después toca las partes que tienen el mismo número. Las partes grises son del color elegido.' },
      { alvo: '#tela', pt: 'Os números são pequenos? Use dois dedos para chegar pertinho. Um dedo arrasta o desenho.', en: 'Numbers too small? Use two fingers to zoom in. One finger moves the picture.', es: '¿Los números son pequeños? Usa dos dedos para acercarte. Un dedo mueve el dibujo.' },
      { alvo: '#btDica', pt: 'A varinha mágica mostra uma parte que ainda falta pintar.', en: 'The magic wand shows a part still left to paint.', es: 'La varita mágica muestra una parte que todavía falta pintar.' },
      { alvo: '#btColinha', pt: 'O olhinho mostra como vai ficar no final.', en: 'The little eyes show how it will look at the end.', es: 'Los ojitos muestran cómo va a quedar al final.' },
      { alvo: '#btTour', pt: 'Quando terminar tudo, tem festa de fogos! Para me ver de novo, toque no ponto de interrogação.', en: 'When you finish everything, there are fireworks! To see me again, tap the question mark.', es: '¡Cuando termines todo, hay fiesta de fuegos artificiales! Para verme otra vez, toca el signo de interrogación.' }
    ])
  };

  // ---------- voz: a do próprio aparelho, no idioma escolhido na estante (português, inglês ou espanhol) ----------
  var vozes = [];
  function carregarVozes() { try { vozes = raiz.speechSynthesis ? raiz.speechSynthesis.getVoices() : []; } catch (e) { vozes = []; } }
  if (raiz.speechSynthesis) { carregarVozes(); try { raiz.speechSynthesis.addEventListener('voiceschanged', carregarVozes); } catch (e) { /* navegador velho */ } setTimeout(carregarVozes, 900); }
  function escolherVoz(lingua) {
    var norm = function (l) { return (l || '').replace('_', '-').toLowerCase(); };
    var quer = lingua === 'en' || lingua === 'es' ? lingua : 'pt', exata = { pt: 'pt-br', en: 'en-us', es: 'es-es' }[quer];
    var lista = vozes.filter(function (v) { return norm(v.lang).indexOf(quer) === 0 || (quer === 'pt' && norm(v.lang).indexOf('por') === 0); });
    var natural = /natural|online|neural|enhanced|premium|wavenet|google/i;
    lista.sort(function (a, b) { return (norm(b.lang) === exata) - (norm(a.lang) === exata) || natural.test(b.name) - natural.test(a.name); });
    return lista[0] || null;
  }
  function semEmoji(txt) { return txt.replace(/[←-⯿☀-➿️‍]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, ''); }
  function falar(txt, lingua) {
    var s = raiz.speechSynthesis; if (!s || !raiz.SpeechSynthesisUtterance) return;
    try { s.cancel(); } catch (e) { /* ok */ }
    setTimeout(function () {   // o Chrome perde a fala colada no cancel(): espera um pouquinho
      try {
        var u = new SpeechSynthesisUtterance(semEmoji(txt));
        u.lang = raiz.BolinhoIdioma ? raiz.BolinhoIdioma.voz() : ({ en: 'en-US', es: 'es-ES' }[lingua] || 'pt-BR');
        var v = escolherVoz(lingua); if (v) u.voice = v;
        u.rate = 1; u.pitch = 1.15;   // um pouquinho mais agudo: voz de personagem simpático
        s.speak(u);
      } catch (e) { /* sem voz: o balão continua escrito */ }
    }, 70);
  }
  function calar() { try { if (raiz.speechSynthesis) raiz.speechSynthesis.cancel(); } catch (e) { /* ok */ } }

  // ---------- o passeio ----------
  var atual = null;   // { lista, i, op, camada, luz, balao }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function visivel(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !e.closest('[hidden]'); }
  function alvosDe(p) {
    if (!p.alvo) return [];
    var todos = Array.prototype.slice.call(document.querySelectorAll(p.alvo)).filter(visivel);
    return p.alvo === '#cores .cor' ? todos.slice(0, 1) : todos;
  }
  function caixaDe(lista) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    lista.forEach(function (e) { var r = e.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function comecar(qual, op) {
    var lista = (PASSOS[qual] || []).slice();
    if (!lista.length) return;
    terminar(true);
    var camada = el('div', 'tour'), luz = el('div', 'tour-luz'), balao = el('div', 'tour-balao');
    camada.setAttribute('role', 'dialog'); camada.setAttribute('aria-modal', 'true'); camada.setAttribute('aria-live', 'polite');
    camada.appendChild(luz); camada.appendChild(balao); document.body.appendChild(camada);
    atual = { lista: lista, i: 0, op: op || {}, camada: camada, luz: luz, balao: balao };
    camada.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tour-botoes')) return; ir(1); });
    document.addEventListener('keydown', teclas, true);
    window.addEventListener('resize', reposicionar);
    mostrar();
  }
  function teclas(e) {
    if (!atual) return;
    if (e.key === 'Escape' || e.keyCode === 461) { e.preventDefault(); e.stopPropagation(); terminar(); }
    else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ir(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); ir(-1); }
  }
  function ir(d) {
    if (!atual) return;
    var n = atual.i + d;
    if (n < 0) return;
    if (n >= atual.lista.length) { terminar(); return; }
    atual.i = n; mostrar();
  }
  function texto(p) { var t = atual.op.t; return t ? t(p.pt, p.en, p.es) : p.pt; }
  function mostrar() {
    var p = atual.lista[atual.i], t = atual.op.t || function (a) { return a; };
    if (atual.op.antes) { try { atual.op.antes(p); } catch (e) { /* ok */ } }
    var alvos = alvosDe(p);
    // o botão pode estar escondido numa faixa que rola: traz para a vista antes de apontar
    if (alvos[0] && alvos[0].scrollIntoView && p.alvo !== '#tela') { try { alvos[0].scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { alvos[0].scrollIntoView(); } }
    var b = atual.balao; b.innerHTML = '';
    var cab = el('div', 'tour-cab'); cab.appendChild(el('span', 'tour-eu', EU)); cab.appendChild(el('b', '', 'Rabisquinho')); b.appendChild(cab);
    var fala = el('p', 'tour-fala', texto(p)); b.appendChild(fala);
    var botoes = el('div', 'tour-botoes');
    var voz = el('button', 'tour-bt', atual.op.voz === false ? '🔇' : '🔊'); voz.type = 'button'; voz.setAttribute('aria-label', t('Ligar ou desligar a voz', 'Voice on or off', 'Encender o apagar la voz'));
    voz.addEventListener('click', function () { atual.op.voz = atual.op.voz === false; voz.textContent = atual.op.voz === false ? '🔇' : '🔊'; if (atual.op.aoMudarVoz) atual.op.aoMudarVoz(atual.op.voz !== false); if (atual.op.voz === false) calar(); else falar(texto(p), atual.op.lingua); });
    var ant = el('button', 'tour-bt', '◀'); ant.type = 'button'; ant.disabled = atual.i === 0; ant.setAttribute('aria-label', t('Voltar', 'Back', 'Atrás')); ant.addEventListener('click', function () { ir(-1); });
    var pos = el('span', 'tour-pos', (atual.i + 1) + ' / ' + atual.lista.length);
    var ult = atual.i === atual.lista.length - 1;
    var prx = el('button', 'tour-bt forte', ult ? t('Vamos lá! ✨', 'Let\'s go! ✨', '¡Vamos! ✨') : '▶'); prx.type = 'button'; prx.setAttribute('aria-label', ult ? t('Terminar', 'Finish', 'Terminar') : t('Próximo', 'Next', 'Siguiente')); prx.addEventListener('click', function () { ir(1); });
    var sair = el('button', 'tour-bt', '✕'); sair.type = 'button'; sair.setAttribute('aria-label', t('Sair do passo a passo', 'Leave the tour', 'Salir del paso a paso')); sair.addEventListener('click', function () { terminar(); });
    botoes.appendChild(voz); botoes.appendChild(ant); botoes.appendChild(pos); botoes.appendChild(prx); botoes.appendChild(sair);
    b.appendChild(botoes);
    b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula');   // reinicia a animação de "pulo"
    setTimeout(function () { reposicionar(); try { prx.focus({ preventScroll: true }); } catch (e) { /* ok */ } }, 30);
    if (atual.op.voz !== false) falar(texto(p), atual.op.lingua);
  }
  function reposicionar() {
    if (!atual) return;
    var p = atual.lista[atual.i], alvos = alvosDe(p), luz = atual.luz, b = atual.balao, W = innerWidth, H = innerHeight, M = 10;
    var bw = Math.min(330, W - 2 * M), bh;
    b.style.width = bw + 'px';
    bh = b.offsetHeight;
    if (!alvos.length) {
      luz.hidden = true; atual.camada.classList.add('sem-alvo'); b.className = b.className.replace(/ seta-\w+/g, '');
      b.style.left = Math.round((W - bw) / 2) + 'px'; b.style.top = Math.round((H - bh) / 2) + 'px';
      return;
    }
    var r = caixaDe(alvos), pad = p.alvo === '#tela' ? -12 : 6;
    luz.hidden = false; atual.camada.classList.remove('sem-alvo');
    luz.style.left = (r.x - pad) + 'px'; luz.style.top = (r.y - pad) + 'px'; luz.style.width = (r.w + 2 * pad) + 'px'; luz.style.height = (r.h + 2 * pad) + 'px';
    // o balão vai para o lado com mais espaço (de preferência em cima ou embaixo do botão)
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2, x, y, lado;
    var cima = r.y - M - 14, baixo = H - (r.y + r.h) - M - 14, esq = r.x - M - 14, dir = W - (r.x + r.w) - M - 14;
    if (p.alvo === '#tela') { lado = 'meio'; x = (W - bw) / 2; y = r.y + Math.max(20, (r.h - bh) / 2); }
    else if (baixo >= bh || cima >= bh) {
      lado = cima >= bh && (cima >= baixo || baixo < bh) ? 'cima' : 'baixo';
      x = Math.max(M, Math.min(W - bw - M, cx - bw / 2));
      y = lado === 'cima' ? r.y - bh - 18 : r.y + r.h + 18;
    } else {
      lado = esq >= dir ? 'esq' : 'dir';
      x = lado === 'esq' ? Math.max(M, r.x - bw - 18) : Math.min(W - bw - M, r.x + r.w + 18);
      y = Math.max(M, Math.min(H - bh - M, cy - bh / 2));
    }
    b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(Math.max(M, Math.min(H - bh - M, y))) + 'px';
    b.className = b.className.replace(/ seta-\w+/g, '') + ' seta-' + lado;
    // a setinha do balão aponta para o centro do botão
    b.style.setProperty('--seta-x', Math.round(Math.max(18, Math.min(bw - 18, cx - x))) + 'px');
    b.style.setProperty('--seta-y', Math.round(Math.max(18, Math.min(bh - 18, cy - parseFloat(b.style.top)))) + 'px');
  }
  function terminar(silencioso) {
    if (!atual) return;
    calar();
    document.removeEventListener('keydown', teclas, true);
    window.removeEventListener('resize', reposicionar);
    var a = atual; atual = null;
    if (a.camada.parentNode) a.camada.parentNode.removeChild(a.camada);
    if (!silencioso && a.op.aoTerminar) { try { a.op.aoTerminar(); } catch (e) { /* ok */ } }
  }

  var API = { comecar: comecar, terminar: terminar, aberto: function () { return !!atual; }, PASSOS: PASSOS, falar: falar };
  raiz.DesenhoTour = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
