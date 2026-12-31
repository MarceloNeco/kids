/* Baby care: the whole paintings, mother with him and the baby in the crib (docs/specs/bebe-fatia-1.md). Several paintings with
   the same frame are laid one over the other, and a mesh bends them a little: two breaths, one push (a pat, a suck), a part
   carried somewhere else and the sway of the arms. Without the graphics chip they are only laid, without bending. `dye` changes a colour by multiplying it. */
(function (root) {
  'use strict';
  var VS = 'attribute vec2 g; uniform vec4 rect, uvr, b1, b2; uniform vec3 view, spot, sway, part; uniform vec2 size, by, lift; varying vec2 uv;' +
    'vec2 swell(vec2 o, vec4 b) { vec2 d = o - b.xy; return d * b.w * exp(-dot(d, d) / (b.z * b.z)); }' +
    'void main() { vec2 o = rect.xy + rect.zw * g; uv = uvr.xy + uvr.zw * g; vec2 p = o + swell(o, b1) + swell(o, b2); vec2 d = (o - spot.xy) / spot.z; p += by * exp(-dot(d, d)); d = (o - part.xy) / part.z; p += lift * exp(-dot(d, d));' +
    ' float c = cos(sway.z), n = sin(sway.z); vec2 r = p - sway.xy; p = sway.xy + vec2(r.x * c - r.y * n, r.x * n + r.y * c);' +
    ' p = p * view.x + view.yz; gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }';
  var FS = 'precision mediump float; varying vec2 uv; uniform sampler2D tex; uniform float alpha; void main() { gl_FragColor = texture2D(tex, uv) * alpha; }';

  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // mask: a picture whose solidness says where the colour goes; none = everywhere
  function dye(im, mask, rgb) {
    var c = sheet(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); if (rgb[0] === 1 && rgb[1] === 1 && rgb[2] === 1) return c;
    // its soft edges are made solid first: a color multiplied over a see-through point lays itself there too, and a light line showed around a painted face
    for (var i = 0; i < 6; i++) x.drawImage(c, 0, 0);
    var t = sheet(im.width, im.height), y = t.getContext('2d'); y.drawImage(mask || im, 0, 0, t.width, t.height); y.globalCompositeOperation = 'source-in'; y.fillStyle = 'rgb(' + rgb.map(function (v) { return Math.round(v * 255); }).join() + ')'; y.fillRect(0, 0, t.width, t.height);
    x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return c;
  }
  // the green of `tint` (what is skin) as solidness
  function skinOf(tint) {
    var c = sheet(tint.width, tint.height), x = c.getContext('2d'); x.drawImage(tint, 0, 0); var d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (var i = 0; i < p.length; i += 4) { p[i + 3] = p[i + 1]; p[i] = p[i + 1] = p[i + 2] = 255; } x.putImageData(d, 0, 0); return c;
  }

  function create(canvas) {
    var N = 26, NONE = [0, 0, 90, 0, 0], given = [], gl = null, U = {}, tex = {}, from = {}, count = 0, flat = null, lost = false;
    function build() {
      var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader'); return s; };
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
      ['rect', 'uvr', 'b1', 'b2', 'view', 'spot', 'by', 'part', 'lift', 'sway', 'size', 'alpha'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
      var g = [], idx = [], i, j; for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) g.push(i / N, j / N); for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } count = idx.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      var at = gl.getAttribLocation(p, 'g'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tex = {};
    }
    try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (gl) build(); } catch (e) { gl = null; var fresh = canvas.cloneNode(false); canvas.parentNode.replaceChild(fresh, canvas); canvas = fresh; }
    if (!gl) flat = canvas.getContext('2d');
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', function () { try { build(); lost = false; } catch (e) {} });
    function use(name) {
      if (tex[name]) { gl.bindTexture(gl.TEXTURE_2D, tex[name]); return; } tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[name]);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from[name]);
    }
    // groups: { view: [scale, x, y] in canvas pixels, alpha, swell: [[x, y, reach, how much], ...], push: [x, y, reach, dx, dy], carry: the same, for a part
    // of the painting that goes somewhere else in a change of scene (none = nothing), sway: [x, y, angle], layers: [[name, alpha, [x, y, w, h], [u, v, w, h]], ...] }
    function draw(groups) {
      given = groups; if (lost) return; if (flat) { flat.setTransform(1, 0, 0, 1, 0, 0); flat.clearRect(0, 0, canvas.width, canvas.height); } else { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.size, canvas.width, canvas.height); }
      groups.forEach(function (g) {
        if (g.alpha <= .003) return; var v = g.view, s = g.sway;
        if (flat) { flat.setTransform(v[0], 0, 0, v[0], v[1], v[2]); flat.translate(s[0], s[1]); flat.rotate(s[2]); flat.translate(-s[0], -s[1]); }
        else { gl.uniform3f(U.view, v[0], v[1], v[2]); gl.uniform4fv(U.b1, g.swell[0]); gl.uniform4fv(U.b2, g.swell[1]); gl.uniform3f(U.spot, g.push[0], g.push[1], g.push[2]); gl.uniform2f(U.by, g.push[3], g.push[4]); var c = g.carry || NONE; gl.uniform3f(U.part, c[0], c[1], c[2]); gl.uniform2f(U.lift, c[3], c[4]); gl.uniform3f(U.sway, s[0], s[1], s[2]); }
        g.layers.forEach(function (l) {
          var a = l[1] * g.alpha, r = l[2], u = l[3], i = from[l[0]]; if (a <= .003 || !i) return;
          if (flat) { flat.globalAlpha = Math.min(1, a); flat.drawImage(i, u[0] * i.width, u[1] * i.height, u[2] * i.width, u[3] * i.height, r[0], r[1], r[2], r[3]); flat.globalAlpha = 1; return; }
          use(l[0]); gl.uniform1f(U.alpha, Math.min(1, a)); gl.uniform4fv(U.rect, r); gl.uniform4fv(U.uvr, u); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        });
      });
    }
    // given: the groups of the last drawing, as they came (the tests compare them with what the game tells)
    return { canvas: canvas, draw: draw, given: function () { return given; }, has: function (n) { return !!from[n]; }, set: function (n, im) { if (gl && tex[n]) gl.deleteTexture(tex[n]); delete tex[n]; from[n] = im; } };
  }
  root.BabyScene = { create: create, dye: dye, skinOf: skinOf, sheet: sheet };
})(window);
