/* Rabiscolândia — "🎬 Gravar vídeo": records a canvas on the device, with the browser's own recorder. Spec: docs/specs/video-do-desenho.md.
   No library, no sound, nothing sent anywhere. MP4 (H.264) first, because messaging apps open it everywhere; WebM otherwise. */
(function (root) {
  'use strict';
  var TYPES = ['video/mp4;codecs=avc1.42E028', 'video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  function supported() { return !!(root.MediaRecorder && root.MediaRecorder.isTypeSupported && root.HTMLCanvasElement && HTMLCanvasElement.prototype.captureStream && formats().length); }
  function formats() { return TYPES.filter(function (type) { return root.MediaRecorder.isTypeSupported(type); }); }

  /* draw(seconds) paints the canvas; progress(0 to 1). done({ blob, type, ext }) or fail(), never both and never after cancel() */
  function record(canvas, draw, progress, done, fail) {
    var list = formats(), over = false, stopNow = null;
    function attempt(i) {
      if (over) return;
      if (i >= list.length) { over = true; fail(); return; }
      var parts = [], ended = false, stream = null, rec = null, frame = 0, start = 0, last = -1;
      function next() { if (ended) return; ended = true; release(); attempt(i + 1); }
      function release() { root.cancelAnimationFrame(frame); try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) { /* already stopped */ } if (stream) stream.getTracks().forEach(function (track) { track.stop(); }); }
      stopNow = function () { ended = true; release(); };
      function step(now) {
        if (ended) return;
        if (!start) start = now;
        var s = (now - start) / 1000;
        if (s >= api.SECONDS) { progress(1); root.setTimeout(function () { if (!ended) try { rec.stop(); } catch (e) { next(); } }, 80); return; }
        frame = root.requestAnimationFrame(step);
        if (s - last < 0.03) return;                                       // about 30 pictures per second
        last = s; draw(s); progress(s / api.SECONDS);
      }
      try {
        draw(0); stream = canvas.captureStream(30);
        rec = new root.MediaRecorder(stream, { mimeType: list[i], videoBitsPerSecond: 5000000 });
        rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
        rec.onerror = next;
        rec.onstop = function () {
          if (ended) return;
          if (!parts.length) { next(); return; }
          ended = over = true; release();
          var type = (rec.mimeType || list[i]).split(';')[0]; done({ blob: new Blob(parts, { type: type }), type: type, ext: type.indexOf('mp4') >= 0 ? 'mp4' : 'webm' });
        };
        rec.start(500);
        frame = root.requestAnimationFrame(step);
      } catch (e) { next(); }
    }
    attempt(0);
    return { cancel: function () { if (over) return; over = true; if (stopNow) stopNow(); } };
  }
  var api = { SECONDS: 8, supported: supported, record: record };
  root.DesenhoVideo = api;
})(window);
