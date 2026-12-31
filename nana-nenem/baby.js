/* Baby care: the drawing of the living baby (docs/specs/bebe-prova-viva.md). One painting bent by a mesh in the graphics chip; the
   expressions are painted pieces laid over the same face; only the iris moves on its own. Places are in points of the painting
   (770 x 1400). Numbers of the newborn come from make.py (repository frentes, passagens/materiais/cuidar-do-bebe/prova-viva). */
(function (root) {
  'use strict';
  // One map for each age (docs/specs/bebe-fatia-5.md): the paintings and where things are in them. The bending: `chest` breathes
  // [x, y, how wide, how tall]; `skull` turns and nods [x, y, how wide, how tall] by `sway` points; the head ends between the two rows of
  // `band` and tilts around `pivot`; a hand or a foot pulls what is within `reach`. `shine` = the light of each eye [dx, dy, size].
  // `look` = where his eyes look from, and how far away a thing makes him look all the way. `low` = below this row a tap is on his
  // legs; `side` = the column between his feet. `mask` = what is skin in the painted faces (none: all of each piece is skin).
  // The numbers of `seven` come from make.py (repository frentes, passagens/materiais/cuidar-do-bebe/fatia-5).
  var CELLS = { blink: [0, 0], smile: [1, 0], laugh: [2, 0], open: [0, 1], yawn: [1, 1], white: [2, 1] };
  var MAPS = {
    newborn: { pics: ['baby', 'faces', 'iris', 'tint'], mask: null, size: [770, 1400], cell: [427, 441], cellAt: [165.4, 224.6], cells: CELLS,
      eyes: [[281.1, 412], [470.6, 387.9]], iris: 32.4, mouth: [394.8, 531.2], nose: [388, 455], belly: [385, 850], cheek: [255, 500], cap: [385, 120],
      white: [252, 421], eye: [281, 412], head: [385, 400], neck: [385, 640], hands: [[165, 555], [613, 528]], feet: [[300, 1259], [428, 1312]],
      chest: [385, 880, 230, 260], skull: [385, 400, 270, 330], sway: [46, 24], band: [560, 680], pivot: [385, 640], reach: [88, 105], shine: [[11, -11, 6.6], [10, -13.5, 6.6]], look: [376, 400, 323], low: 868, side: 364 },
    seven: { pics: ['baby7', 'faces7', 'iris', 'tint7'], mask: 'faces7-skin', size: [770, 1400], cell: [430, 372], cellAt: [185.5, 276.5], cells: CELLS,
      eyes: [[317.5, 438.2], [478.6, 417.9]], iris: 27, mouth: [412.3, 547], nose: [405.4, 483], belly: [406.5, 823.2], cheek: [266.9, 509.2], cap: [399.5, 134],
      white: [290, 446], eye: [317.5, 438.2], head: [399.5, 381.2], neck: [399.5, 613.8], hands: [[60.5, 916.3], [708.9, 955.2]], feet: [[290.2, 1195.4], [499.6, 1211.1]],
      chest: [406.5, 817.4, 200, 200], skull: [399.5, 381.2, 250, 268], sway: [38, 20], band: [545, 660], pivot: [399.5, 613.8], reach: [96, 110], shine: [[12, -9, 5], [6, -10.5, 5]], look: [399.5, 381, 300], low: 998, side: 395 }
  };
  // the map in use: always this same object, so who holds it sees the age change
  var MAP = Object.assign({}, MAPS.newborn);
  var CLOTHES = [null, [248, 190, 165], [160, 196, 232], [248, 220, 150]], SKINS = [[1, 1, 1], [.84, .73, .64], [.55, .44, .37]];
  var ORDER = ['open', 'smile', 'white', 'blink', 'laugh', 'yawn'];

  // where a point of the painting goes: the same sum in the page (places) and in the chip (drawing)
  function warp(s, x, y) {
    var C = MAP.chest, K = MAP.skull, B = MAP.band, P = MAP.pivot, R = MAP.reach;
    var dx = (x - C[0]) / C[2], dy = (y - C[1]) / C[3], w = Math.exp(-dx * dx - dy * dy), px = x + (x - C[0]) * w * .03 * s.breath, py = y + (y - C[1]) * w * .022 * s.breath;
    var t = Math.min(1, Math.max(0, (y - B[0]) / (B[1] - B[0]))), hw = 1 - t * t * (3 - 2 * t), qx = (x - K[0]) / K[2], qy = (y - K[1]) / K[3], depth = Math.max(0, 1 - qx * qx - qy * qy) * hw;
    px += s.turn * MAP.sway[0] * depth; py += s.nod * MAP.sway[1] * depth - s.breath * 1.6 * hw;
    var a = s.tilt * hw, c = Math.cos(a), n = Math.sin(a), rx = px - P[0], ry = py - P[1]; px = P[0] + rx * c - ry * n; py = P[1] + rx * n + ry * c;
    var pull = function (c, r, by) { var u = (x - c[0]) / r, v = (y - c[1]) / r, k = Math.exp(-u * u - v * v); px += by[0] * k; py += by[1] * k; };
    pull(MAP.hands[0], R[0], s.hands[0]); pull(MAP.hands[1], R[0], s.hands[1]); pull(MAP.feet[0], R[1], s.feet[0]); pull(MAP.feet[1], R[1], s.feet[1]);
    return [px, py];
  }
  var VS = 'attribute vec2 g; uniform vec4 rect, uvr, cell; uniform vec3 view; uniform vec2 size; uniform float breath, turn, nod, tilt; uniform vec4 hands, feet, chest, skull, handAt, footAt; uniform vec2 cellAt, sway, band, pivot, reach; varying vec2 uv, clip;' +
    'vec2 pull(vec2 o, vec2 c, float r, vec2 by) { vec2 d = (o - c) / r; return by * exp(-dot(d, d)); }' +
    'void main() { vec2 o = rect.xy + rect.zw * g; uv = uvr.xy + uvr.zw * g; clip = (o - cellAt) / cell.zw * cell.xy + cell.xy * vec2(2.0, 1.0);' +
    ' vec2 d = (o - chest.xy) / chest.zw; float w = exp(-dot(d, d)); vec2 p = o + (o - chest.xy) * w * vec2(0.03, 0.022) * breath;' +
    ' float hw = 1.0 - smoothstep(band.x, band.y, o.y); vec2 q = (o - skull.xy) / skull.zw; float depth = max(0.0, 1.0 - dot(q, q)) * hw;' +
    ' p.x += turn * sway.x * depth; p.y += nod * sway.y * depth - breath * 1.6 * hw;' +
    ' float a = tilt * hw, c = cos(a), n = sin(a); vec2 r = p - pivot; p = vec2(pivot.x + r.x * c - r.y * n, pivot.y + r.x * n + r.y * c);' +
    ' p += pull(o, handAt.xy, reach.x, hands.xy) + pull(o, handAt.zw, reach.x, hands.zw) + pull(o, footAt.xy, reach.y, feet.xy) + pull(o, footAt.zw, reach.y, feet.zw);' +
    ' p = p * view.x + view.yz; gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }';
  var FS = 'precision mediump float; varying vec2 uv, clip; uniform sampler2D tex, tint, faces; uniform float alpha, mode, dyed; uniform vec3 cloth, skin;' +
    'void main() { vec4 c; if (mode < 3.5) c = texture2D(tex, uv); else { float r = length(uv - 0.5) * 2.0; c = vec4(1.0, 0.97, 0.94, 1.0) * (1.0 - smoothstep(0.72, 1.0, r)); }' +
    ' if (mode < 0.5) { vec4 m = texture2D(tint, uv); float t = dot(c.rgb, vec3(0.3, 0.59, 0.11)) / 0.755; vec3 k = mix(cloth * t, vec3(c.a), smoothstep(1.0, 1.5, t) * 0.5);' +
    '  c.rgb = mix(c.rgb, k, m.r * dyed) * mix(vec3(1.0), skin, m.g); }' +
    ' else if (mode < 1.5) c.rgb *= skin; else if (mode > 2.5) c *= texture2D(faces, clip).a;' +
    ' c.rgb = min(c.rgb, vec3(c.a)); gl_FragColor = c * alpha; }';

  function create(canvas, im) {
    var N = 28, gl = null, U = {}, tex = {}, count = 0, look = { cloth: 0, skin: 0 }, c2 = null, lost = false, cur = 'newborn', dyed = '';
    function build() {
      var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
      ['rect', 'uvr', 'cell', 'view', 'size', 'breath', 'turn', 'nod', 'tilt', 'hands', 'feet', 'chest', 'skull', 'handAt', 'footAt', 'cellAt', 'sway', 'band', 'pivot', 'reach', 'tex', 'tint', 'faces', 'alpha', 'mode', 'dyed', 'cloth', 'skin'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
      var g = [], idx = [], i, j; for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) g.push(i / N, j / N);
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } count = idx.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      var at = gl.getAttribLocation(p, 'g'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      tex = {}; dyed = ''; gl.uniform1i(U.tex, 0); gl.uniform1i(U.tint, 1); gl.uniform1i(U.faces, 2); wear();
    }
    // the four paintings of his age in the chip: the first time, they are sent there
    function wear() {
      ['baby', 'faces', 'iris', 'tint'].forEach(function (n, i) {
        var k = cur + ':' + n; if (tex[k]) return; tex[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[k]);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im[MAP.pics[i]]);
      });
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[cur + ':tint']); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex[cur + ':faces']); gl.activeTexture(gl.TEXTURE0); dyed = '';
      gl.uniform4f(U.cell, 1 / 3, 1 / 2, MAP.cell[0], MAP.cell[1]); gl.uniform2fv(U.cellAt, MAP.cellAt); gl.uniform4fv(U.chest, MAP.chest); gl.uniform4fv(U.skull, MAP.skull); gl.uniform2fv(U.sway, MAP.sway); gl.uniform2fv(U.band, MAP.band); gl.uniform2fv(U.pivot, MAP.pivot); gl.uniform2fv(U.reach, MAP.reach);
      gl.uniform4f(U.handAt, MAP.hands[0][0], MAP.hands[0][1], MAP.hands[1][0], MAP.hands[1][1]); gl.uniform4f(U.footAt, MAP.feet[0][0], MAP.feet[0][1], MAP.feet[1][0], MAP.feet[1][1]);
    }
    // his age: the map and the paintings change (the paintings of that age must have come already)
    function age(id) { if (!MAPS[id] || id === cur) return; cur = id; Object.assign(MAP, MAPS[id]); toned = { key: '' }; if (gl && !lost) wear(); }
    // an age whose painted faces have a mask of skin: the faces come to the chip already in his tone, made again only when the tone changes
    function faces() {
      var k = cur + ':' + look.skin; if (!MAP.mask || dyed === k) return; dyed = k;
      gl.bindTexture(gl.TEXTURE_2D, tex[cur + ':faces']); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, root.BabyScene.dye(im[MAP.pics[1]], im[MAP.mask], SKINS[look.skin]));
    }
    try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (gl) build(); } catch (e) { gl = null; var fresh = canvas.cloneNode(false); canvas.parentNode.replaceChild(fresh, canvas); canvas = fresh; }   // a canvas that once gave WebGL never gives the plain drawing
    if (!gl) c2 = canvas.getContext('2d');
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', function () { try { build(); lost = false; } catch (e) {} });

    function piece(t, mode, alpha, r, u) { gl.bindTexture(gl.TEXTURE_2D, tex[cur + ':' + t]); gl.uniform1f(U.mode, mode); gl.uniform1f(U.alpha, alpha); gl.uniform4fv(U.rect, r); gl.uniform4fv(U.uvr, u); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); }
    // s: breath, turn, nod, tilt, hands, feet, gaze [x, y], face { open, smile, blink, laugh, yawn } from 0 to 1; v: { k, x, y } in canvas pixels
    function draw(s, v) {
      if (c2) return flat(s, v); if (lost) return;
      faces(); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(U.view, v.k, v.x, v.y); gl.uniform2f(U.size, canvas.width, canvas.height);
      gl.uniform1f(U.breath, s.breath); gl.uniform1f(U.turn, s.turn); gl.uniform1f(U.nod, s.nod); gl.uniform1f(U.tilt, s.tilt);
      gl.uniform4f(U.hands, s.hands[0][0], s.hands[0][1], s.hands[1][0], s.hands[1][1]); gl.uniform4f(U.feet, s.feet[0][0], s.feet[0][1], s.feet[1][0], s.feet[1][1]);
      var dye = CLOTHES[look.cloth] || [255, 255, 255]; gl.uniform1f(U.dyed, look.cloth ? 1 : 0); gl.uniform3f(U.cloth, dye[0] / 255, dye[1] / 255, dye[2] / 255); gl.uniform3fv(U.skin, SKINS[look.skin]);
      piece('baby', 0, 1, [0, 0, 770, 1400], [0, 0, 1, 1]);
      ORDER.forEach(function (n) {
        var a = n === 'white' ? 1 : s.face[n], c = MAP.cells[n]; if (a <= .004) return;
        piece('faces', n === 'white' || MAP.mask ? 2 : 1, a, [MAP.cellAt[0], MAP.cellAt[1], MAP.cell[0], MAP.cell[1]], [c[0] / 3, c[1] / 2, 1 / 3, 1 / 2]);
        if (n !== 'white') return;
        MAP.eyes.forEach(function (e, i) {
          var R = MAP.iris * 1.02, x = e[0] + s.gaze[0] * 11.5, y = e[1] + s.gaze[1] * 7;
          piece('iris', 3, 1, [x - R, y - R, R * 2, R * 2], [0, 0, 1, 1]);
          var sh = MAP.shine[i], hx = e[0] + sh[0] + s.gaze[0] * 6, hy = e[1] + sh[1] + s.gaze[1] * 3.5; piece('iris', 4, .95, [hx - sh[2], hy - sh[2], sh[2] * 2, sh[2] * 2], [0, 0, 1, 1]);
        });
      });
    }
    // no graphics chip: the painting without bending, with the painted expressions
    var toned = { key: '' };       // the paintings in his tone of skin, made again only when the tone or the age changes
    function flat(s, v) {
      if (toned.key !== cur + ':' + look.skin) { var S = root.BabyScene, P = MAP.pics; toned = { key: cur + ':' + look.skin, baby: S.dye(im[P[0]], S.skinOf(im[P[3]]), SKINS[look.skin]), faces: S.dye(im[P[1]], MAP.mask ? im[MAP.mask] : null, SKINS[look.skin]) }; }
      var F = toned.faces; c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, canvas.width, canvas.height); c2.setTransform(v.k, 0, 0, v.k, v.x, v.y); c2.drawImage(toned.baby, 0, 0, 770, 1400);
      ORDER.forEach(function (n) { var c = MAP.cells[n], a = s.face[n]; if (n === 'white' || a <= .004) return; c2.globalAlpha = a; c2.drawImage(F, c[0] * F.width / 3, c[1] * F.height / 2, F.width / 3, F.height / 2, MAP.cellAt[0], MAP.cellAt[1], MAP.cell[0], MAP.cell[1]); c2.globalAlpha = 1; });
    }
    return { canvas: canvas, draw: draw, look: look, alive: !!gl, age: age };
  }
  root.BabyArt = { MAP: MAP, MAPS: MAPS, warp: warp, create: create, CLOTHES: CLOTHES.length, SKINS: SKINS };
})(window);
