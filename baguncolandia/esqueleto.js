/* Bagunçolândia — body reader (pose library hosted in the shared folder ../libs/mediapipe/, "lite" model).
   It only loads when the person turns it on (about 20 MB once; the service worker keeps it). It runs on the phone
   (or on the device itself in "only this device" mode). One reader per child: each reader looks for ONE person
   in the whole picture with the other child's column painted grey, so the big sister never hides the small one
   and nobody swaps avatars when they cross (spec docs/specs/baguncolandia-leitura-do-corpo.md; the rules of who
   is who, jump and crouch live in gestures.js). The camera picture never leaves the device; only numbers go out.

   Esqueleto.carregar({ aoProgresso }) → Promise
   Esqueleto.read(source, tsMs, players, frameMs) → null | { k: [[13 points, mirrored], ...], s: [one per player] }
     s[i] = { n: index of her skeleton in k (-1: no fresh reading), o: reading counts, w: why not, r: ready,
              j: jumping, c: crouching, x: hip (mirrored), h: where she stood when she got ready }              */
(function (root) {
  'use strict';
  var BASE = '../libs/mediapipe/';
  var IDX = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];   // nose, shoulders, elbows, wrists, hips, knees, ankles
  var MAX_W = 480, GREY = '#808080';
  var readers = [], make = null, loading = null, second = null, lastTs = [-1, -1], canvases = [], trk = null, trkKey = '', cost = 0, both = true, due = 0, made = 0;
  function now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }
  function tamanhoMB() { return 20; }
  function carregar(opts) {
    opts = opts || {};
    if (readers[0]) return Promise.resolve(readers[0]);
    if (loading) return loading;
    loading = import('./' + BASE + 'vision_bundle.mjs').then(function (mod) {
      opts.aoProgresso && opts.aoProgresso(0.2);
      return mod.FilesetResolver.forVisionTasks(BASE).then(function (fs) {
        opts.aoProgresso && opts.aoProgresso(0.6);
        function o(delegate) { return { baseOptions: { modelAssetPath: BASE + 'pose_landmarker_lite.task', delegate: delegate }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5 }; }
        make = function () { return mod.PoseLandmarker.createFromOptions(fs, o('GPU')).catch(function () { return mod.PoseLandmarker.createFromOptions(fs, o('CPU')); }); };
        return make();
      });
    }).then(function (lm) { readers[0] = lm; opts.aoProgresso && opts.aoProgresso(1); return lm; }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  /* the second reader is only made when two children share one camera */
  function another() { if (readers[1] || second || !make) return; second = make().then(function (lm) { readers[1] = lm; }, function () { setTimeout(function () { second = null; }, 5000); }); }   // it could not be made: tried again in a while
  function detect(r, src, w, h, masks, ts) {
    var lm = readers[r]; if (!lm) return undefined;
    var input = src;
    if (masks.length) {
      var c = canvases[r] || (canvases[r] = document.createElement('canvas')), k = Math.min(1, MAX_W / w), cw = Math.round(w * k), ch = Math.round(h * k);
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
      var ctx = c.getContext('2d'); ctx.drawImage(src, 0, 0, cw, ch); ctx.fillStyle = GREY;
      masks.forEach(function (m) { var x0 = Math.floor(m[0] * cw); ctx.fillRect(x0, 0, Math.ceil(m[1] * cw) - x0, ch); });
      input = c;
    }
    if (ts <= lastTs[r]) ts = lastTs[r] + 1; lastTs[r] = ts;
    var res; try { res = lm.detectForVideo(input, ts); } catch (e) { return undefined; }
    return res && res.landmarks && res.landmarks[0] ? res.landmarks[0] : null;
  }
  function read(src, ts, players, frameMs) {
    if (!readers[0] || !src) return null;
    var w = src.videoWidth || src.width, h = src.videoHeight || src.height; if (!w || !h) return null;
    // RN-9 of the measurement sheet: a camera that gives more pictures than asked is read about once every frameMs, on average
    if (frameMs) { if (ts < due - 8) return null; due = Math.max(due, ts - 20) + frameMs; }
    var n = players === 2 ? 2 : 1, key = n + ':' + w + 'x' + h;
    if (key !== trkKey) { trk = root.Gestures.tracker(n, { aspect: w / h }); trkKey = key; }
    if (n === 2) another();
    // two children: both readings on the same camera frame while they fit in 80 % of it; otherwise one at a time
    both = n === 2 && !!readers[1] && cost * 2 <= (frameMs || 50) * 0.8;
    var spent = 0, count = 0;
    trk.step(function (r, masks) { var t0 = now(), lm = detect(r, src, w, h, masks, Math.round(ts)); if (lm !== undefined) { spent += now() - t0; count++; } return lm; }, ts / 1000, both);
    if (count) cost = cost ? cost + (spent / count - cost) * 0.2 : spent / count;
    made = count;
    var k = [], s = [];
    for (var i = 0; i < n; i++) {
      var st = trk.state(i), v = st.view, at = -1;
      if (st.points) { at = k.length; k.push(IDX.map(function (j) { var p = st.points[j] || { x: 0.5, y: 0.5 }; return [+(1 - p.x).toFixed(3), +p.y.toFixed(3)]; })); }
      s.push({ n: at, o: v.ok ? 1 : 0, w: v.why, r: v.ready ? 1 : 0, j: v.jump ? 1 : 0, c: v.crouch ? 1 : 0, x: +v.x.toFixed(3), h: v.home == null ? null : +v.home.toFixed(3) });
    }
    return { k: k, s: s };
  }
  function pronto() { return !!readers[0]; }
  function fechar() { readers.forEach(function (lm) { try { lm && lm.close(); } catch (e) {} }); readers = []; make = null; loading = null; second = null; trk = null; trkKey = ''; cost = 0; due = 0; }
  /* the match starts: each child's standing height and standing place are measured again */
  function again() { if (trk) trk.again(); }
  root.Esqueleto = { carregar: carregar, read: read, again: again, pronto: pronto, fechar: fechar, tamanhoMB: tamanhoMB, stats: function () { return { ms: cost, both: made === 2 }; } };   // ms: one child's reading; both: the last picture gave two readings
})(typeof self !== 'undefined' ? self : this);
