/* Baby care: the drawing of the living baby (docs/specs/bebe-prova-viva.md). One painting bent by a mesh in the graphics chip; the
   expressions are painted pieces laid over the same face; only the iris moves on its own. Places are in points of the painting
   (770 x 1400). Numbers of MAP come from make.py (repository frentes, passagens/materiais/cuidar-do-bebe/prova-viva). */
(function (root) {
  'use strict';
  var MAP = { size: [770, 1400], cell: [427, 441], cellAt: [165.4, 224.6],
    cells: { blink: [0, 0], smile: [1, 0], laugh: [2, 0], open: [0, 1], yawn: [1, 1], white: [2, 1] },
    eyes: [[281.1, 412], [470.6, 387.9]], iris: 32.4, mouth: [394.8, 531.2], nose: [388, 455], belly: [385, 850], cheek: [255, 500], cap: [385, 120],
    white: [252, 421], eye: [281, 412], head: [385, 400], neck: [385, 640], hands: [[165, 555], [613, 528]], feet: [[300, 1259], [428, 1312]] };
  var CLOTHES = [null, [248, 190, 165], [160, 196, 232], [248, 220, 150]], SKINS = [[1, 1, 1], [.84, .73, .64], [.55, .44, .37]];
  var ORDER = ['open', 'smile', 'white', 'blink', 'laugh', 'yawn'];

  // where a point of the painting goes: the same sum in the page (places) and in the chip (drawing)
  function warp(s, x, y) {
    var dx = (x - 385) / 230, dy = (y - 880) / 260, w = Math.exp(-dx * dx - dy * dy), px = x + (x - 385) * w * .03 * s.breath, py = y + (y - 880) * w * .022 * s.breath;
    var t = Math.min(1, Math.max(0, (y - 560) / 120)), hw = 1 - t * t * (3 - 2 * t), qx = (x - 385) / 270, qy = (y - 400) / 330, depth = Math.max(0, 1 - qx * qx - qy * qy) * hw;
    px += s.turn * 46 * depth; py += s.nod * 24 * depth - s.breath * 1.6 * hw;
    var a = s.tilt * hw, c = Math.cos(a), n = Math.sin(a), rx = px - 385, ry = py - 640; px = 385 + rx * c - ry * n; py = 640 + rx * n + ry * c;
    var pull = function (c, r, by) { var u = (x - c[0]) / r, v = (y - c[1]) / r, k = Math.exp(-u * u - v * v); px += by[0] * k; py += by[1] * k; };
    pull(MAP.hands[0], 88, s.hands[0]); pull(MAP.hands[1], 88, s.hands[1]); pull(MAP.feet[0], 105, s.feet[0]); pull(MAP.feet[1], 105, s.feet[1]);
    return [px, py];
  }
  var VS = 'attribute vec2 g; uniform vec4 rect, uvr, cell; uniform vec3 view; uniform vec2 size; uniform float breath, turn, nod, tilt; uniform vec4 hands, feet; varying vec2 uv, clip;' +
    'vec2 pull(vec2 o, vec2 c, float r, vec2 by) { vec2 d = (o - c) / r; return by * exp(-dot(d, d)); }' +
    'void main() { vec2 o = rect.xy + rect.zw * g; uv = uvr.xy + uvr.zw * g; clip = (o - vec2(165.4, 224.6)) / cell.zw * cell.xy + cell.xy * vec2(2.0, 1.0);' +
    ' vec2 d = (o - vec2(385.0, 880.0)) / vec2(230.0, 260.0); float w = exp(-dot(d, d)); vec2 p = o + (o - vec2(385.0, 880.0)) * w * vec2(0.03, 0.022) * breath;' +
    ' float hw = 1.0 - smoothstep(560.0, 680.0, o.y); vec2 q = (o - vec2(385.0, 400.0)) / vec2(270.0, 330.0); float depth = max(0.0, 1.0 - dot(q, q)) * hw;' +
    ' p.x += turn * 46.0 * depth; p.y += nod * 24.0 * depth - breath * 1.6 * hw;' +
    ' float a = tilt * hw, c = cos(a), n = sin(a); vec2 r = p - vec2(385.0, 640.0); p = vec2(385.0 + r.x * c - r.y * n, 640.0 + r.x * n + r.y * c);' +
    ' p += pull(o, vec2(165.0, 555.0), 88.0, hands.xy) + pull(o, vec2(613.0, 528.0), 88.0, hands.zw) + pull(o, vec2(300.0, 1259.0), 105.0, feet.xy) + pull(o, vec2(428.0, 1312.0), 105.0, feet.zw);' +
    ' p = p * view.x + view.yz; gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }';
  var FS = 'precision mediump float; varying vec2 uv, clip; uniform sampler2D tex, tint, faces; uniform float alpha, mode, dyed; uniform vec3 cloth, skin;' +
    'void main() { vec4 c; if (mode < 3.5) c = texture2D(tex, uv); else { float r = length(uv - 0.5) * 2.0; c = vec4(1.0, 0.97, 0.94, 1.0) * (1.0 - smoothstep(0.72, 1.0, r)); }' +
    ' if (mode < 0.5) { vec4 m = texture2D(tint, uv); float t = dot(c.rgb, vec3(0.3, 0.59, 0.11)) / 0.755; vec3 k = mix(cloth * t, vec3(c.a), smoothstep(1.0, 1.5, t) * 0.5);' +
    '  c.rgb = mix(c.rgb, k, m.r * dyed) * mix(vec3(1.0), skin, m.g); }' +
    ' else if (mode < 1.5) c.rgb *= skin; else if (mode > 2.5) c *= texture2D(faces, clip).a;' +
    ' c.rgb = min(c.rgb, vec3(c.a)); gl_FragColor = c * alpha; }';

  function create(canvas, im) {
    var N = 28, gl = null, U = {}, tex = {}, count = 0, look = { cloth: 0, skin: 0 }, c2 = null, lost = false;
    function build() {
      var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
      ['rect', 'uvr', 'cell', 'view', 'size', 'breath', 'turn', 'nod', 'tilt', 'hands', 'feet', 'tex', 'tint', 'faces', 'alpha', 'mode', 'dyed', 'cloth', 'skin'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
      var g = [], idx = [], i, j; for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) g.push(i / N, j / N);
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } count = idx.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      var at = gl.getAttribLocation(p, 'g'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      ['baby', 'faces', 'iris', 'tint'].forEach(function (n) {
        tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[n]);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im[n]);
      });
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.tint); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.faces); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(U.tex, 0); gl.uniform1i(U.tint, 1); gl.uniform1i(U.faces, 2); gl.uniform4f(U.cell, 1 / 3, 1 / 2, MAP.cell[0], MAP.cell[1]);
    }
    try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (gl) build(); } catch (e) { gl = null; var fresh = canvas.cloneNode(false); canvas.parentNode.replaceChild(fresh, canvas); canvas = fresh; }   // a canvas that once gave WebGL never gives the plain drawing
    if (!gl) c2 = canvas.getContext('2d');
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', function () { try { build(); lost = false; } catch (e) {} });

    function piece(t, mode, alpha, r, u) { gl.bindTexture(gl.TEXTURE_2D, tex[t]); gl.uniform1f(U.mode, mode); gl.uniform1f(U.alpha, alpha); gl.uniform4fv(U.rect, r); gl.uniform4fv(U.uvr, u); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); }
    // s: breath, turn, nod, tilt, hands, feet, gaze [x, y], face { open, smile, blink, laugh, yawn } from 0 to 1; v: { k, x, y } in canvas pixels
    function draw(s, v) {
      if (c2) return flat(s, v); if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(U.view, v.k, v.x, v.y); gl.uniform2f(U.size, canvas.width, canvas.height);
      gl.uniform1f(U.breath, s.breath); gl.uniform1f(U.turn, s.turn); gl.uniform1f(U.nod, s.nod); gl.uniform1f(U.tilt, s.tilt);
      gl.uniform4f(U.hands, s.hands[0][0], s.hands[0][1], s.hands[1][0], s.hands[1][1]); gl.uniform4f(U.feet, s.feet[0][0], s.feet[0][1], s.feet[1][0], s.feet[1][1]);
      var dye = CLOTHES[look.cloth] || [255, 255, 255]; gl.uniform1f(U.dyed, look.cloth ? 1 : 0); gl.uniform3f(U.cloth, dye[0] / 255, dye[1] / 255, dye[2] / 255); gl.uniform3fv(U.skin, SKINS[look.skin]);
      piece('baby', 0, 1, [0, 0, 770, 1400], [0, 0, 1, 1]);
      ORDER.forEach(function (n) {
        var a = n === 'white' ? 1 : s.face[n], c = MAP.cells[n]; if (a <= .004) return;
        piece('faces', n === 'white' ? 2 : 1, a, [MAP.cellAt[0], MAP.cellAt[1], MAP.cell[0], MAP.cell[1]], [c[0] / 3, c[1] / 2, 1 / 3, 1 / 2]);
        if (n !== 'white') return;
        MAP.eyes.forEach(function (e, i) {
          var R = MAP.iris * 1.02, x = e[0] + s.gaze[0] * 11.5, y = e[1] + s.gaze[1] * 7;
          piece('iris', 3, 1, [x - R, y - R, R * 2, R * 2], [0, 0, 1, 1]);
          var hx = e[0] + (i ? 10 : 11) + s.gaze[0] * 6, hy = e[1] - (i ? 13.5 : 11) + s.gaze[1] * 3.5; piece('iris', 4, .95, [hx - 6.6, hy - 6.6, 13.2, 13.2], [0, 0, 1, 1]);
        });
      });
    }
    // no graphics chip: the painting without bending, with the painted expressions
    var toned = { skin: -1 };       // the paintings in his tone of skin, made again only when the tone changes
    function flat(s, v) {
      if (toned.skin !== look.skin) { var S = root.BabyScene; toned = { skin: look.skin, baby: S.dye(im.baby, toned.mask || S.skinOf(im.tint), SKINS[look.skin]), faces: S.dye(im.faces, null, SKINS[look.skin]), mask: toned.mask || S.skinOf(im.tint) }; }
      c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, canvas.width, canvas.height); c2.setTransform(v.k, 0, 0, v.k, v.x, v.y); c2.drawImage(toned.baby, 0, 0, 770, 1400);
      ORDER.forEach(function (n) { var c = MAP.cells[n], a = s.face[n]; if (n === 'white' || a <= .004) return; c2.globalAlpha = a; c2.drawImage(toned.faces, c[0] * im.faces.width / 3, c[1] * im.faces.height / 2, im.faces.width / 3, im.faces.height / 2, MAP.cellAt[0], MAP.cellAt[1], MAP.cell[0], MAP.cell[1]); c2.globalAlpha = 1; });
    }
    return { canvas: canvas, draw: draw, look: look, alive: !!gl };
  }
  root.BabyArt = { MAP: MAP, warp: warp, create: create, CLOTHES: CLOTHES.length, SKINS: SKINS };
})(window);
