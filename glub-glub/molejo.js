/* GLUB GLUB — molejo (0.1.10; docs/specs/glub-glub-molejo.md): entorta um desenho por uma malha, sem cortar nada.
   Uma tela WebGL escondida, reaproveitada por todos: cada chamada desenha as camadas (imagens) numa "folha" e copia a
   folha para o canvas do jogo com um drawImage. Quem chama diz onde cada ponto da folha vai parar (mover(x, y)).
   GlubMolejo.desenhar(c, folha, camadas, mover, destino) -> true se desenhou; false (sem WebGL ou erro): quem chama
   desenha do jeito antigo.
     folha   = { x, y, w, h }: retângulo, em pixels do desenho base, que a folha cobre (com margem para a dobra)
     camadas = [{ im, x, y, w, h, alfa }]: onde cada imagem fica, sem dobra, em pixels do desenho base
     mover   = function (x, y) -> [x', y']: para onde vai cada ponto (pixels do desenho base)
     destino = { x, y, k }: onde o ponto (0, 0) do desenho base cai no canvas e quantos px de canvas vale 1 px do desenho */
(function (raiz) {
  'use strict';
  var N = 20, gl = null, cv = null, prog = null, bufP, bufUV, bufI, nI = 0, loc = {}, falhou = false, geracao = 0;
  var P = new Float32Array((N + 1) * (N + 1) * 2), UV = new Float32Array((N + 1) * (N + 1) * 2);

  var VS = 'attribute vec2 p; attribute vec2 uv; uniform vec2 tam; varying vec2 v;' +
    'void main() { v = uv; gl_Position = vec4(p.x / tam.x * 2.0 - 1.0, 1.0 - p.y / tam.y * 2.0, 0.0, 1.0); }';
  var FS = 'precision mediump float; varying vec2 v; uniform sampler2D tex; uniform float alfa;' +
    'void main() { gl_FragColor = texture2D(tex, v) * alfa; }';

  function shader(tipo, src) {
    var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('molejo: shader');
    return s;
  }
  function iniciar() {
    if (gl || falhou) return !!gl;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 8;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
      if (!gl) throw new Error('molejo: sem WebGL');
      prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('molejo: programa');
      gl.useProgram(prog);
      loc = { p: gl.getAttribLocation(prog, 'p'), uv: gl.getAttribLocation(prog, 'uv'), tam: gl.getUniformLocation(prog, 'tam'),
        alfa: gl.getUniformLocation(prog, 'alfa'), tex: gl.getUniformLocation(prog, 'tex') };
      var idx = [];
      for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
        var a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) { UV[(j * (N + 1) + i) * 2] = i / N; UV[(j * (N + 1) + i) * 2 + 1] = j / N; }
      nI = idx.length;
      bufI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      bufUV = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufUV); gl.bufferData(gl.ARRAY_BUFFER, UV, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc.uv); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
      bufP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, P, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.uniform1i(loc.tex, 0);
      geracao++;
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; }, false);
      cv.addEventListener('webglcontextrestored', function () { prog = null; iniciar(); }, false);
      return true;
    } catch (e) { gl = null; falhou = true; return false; }
  }
  function textura(im) {
    if (im.__molejo && im.__molejo.g === geracao) return im.__molejo.t;
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    im.__molejo = { g: geracao, t: t };
    return t;
  }

  // a imagem não vai mais ser usada: solta a textura dela
  function soltar(im) { if (gl && im.__molejo && im.__molejo.g === geracao) gl.deleteTexture(im.__molejo.t); im.__molejo = null; }

  function desenhar(c, folha, camadas, mover, destino) {
    if (!iniciar() || !gl || gl.isContextLost()) return false;
    try {
      var fw = Math.ceil(folha.w), fh = Math.ceil(folha.h);
      if (cv.width < fw || cv.height < fh) { cv.width = Math.max(cv.width, fw); cv.height = Math.max(cv.height, fh); }
      gl.viewport(0, cv.height - fh, fw, fh);   // a folha fica no canto de cima, à esquerda
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(loc.tam, fw, fh);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufP);
      for (var n = 0; n < camadas.length; n++) {
        var L = camadas[n];
        if (!L.im || L.alfa <= 0) continue;
        for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) {
          var q = mover(L.x + L.w * i / N, L.y + L.h * j / N), o = (j * (N + 1) + i) * 2;
          P[o] = q[0] - folha.x; P[o + 1] = q[1] - folha.y;
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, P);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textura(L.im));
        gl.uniform1f(loc.alfa, Math.min(1, L.alfa));
        gl.drawElements(gl.TRIANGLES, nI, gl.UNSIGNED_SHORT, 0);
      }
      c.drawImage(cv, 0, 0, fw, fh, destino.x + folha.x * destino.k, destino.y + folha.y * destino.k, fw * destino.k, fh * destino.k);
      return true;
    } catch (e) { falhou = true; gl = null; return false; }
  }

  raiz.GlubMolejo = { desenhar: desenhar, soltar: soltar, pronto: iniciar, ativo: function () { return !!gl && !falhou; } };
})(typeof window !== 'undefined' ? window : this);
