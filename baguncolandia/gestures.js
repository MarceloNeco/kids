/* Bagunçolândia — body reading rules, with no screen and no camera (spec docs/specs/baguncolandia-leitura-do-corpo.md).
   Input: the 33 body points of one person ({ x, y, visibility }, 0..1 in the picture, not mirrored) or null.
   Everything is measured in TRUNKS (middle of the shoulders to middle of the hips); the ruler is the biggest
   trunk of the last 3 s. A reading only counts with shoulders and hips in sight, body not tiny and upright.

   Gestures.create({ aspect }) → { read(points, tSeconds) → view, reset() }
     view = { ok, why ('' | 'none' | 'cut' | 'far' | 'odd'), ready, jump, crouch, x (hip, mirrored), home, trunk, sub }
   Gestures.tracker(n, { aspect }) → who is who with one reader per child (RN-9 to RN-13):
     step(detect, tSeconds, both) where detect(reader, masks) → points | null (nobody) | undefined (could not read)
     state(i) → { points (fresh this step or null), view }                                                       */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.Gestures = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var LIM = {
    seen: 0.5,        // confidence of shoulders, hips and feet
    far: 0.07,        // smallest trunk, in picture heights
    lean: 60,         // degrees
    ruler: 3,         // s of trunks kept
    still: 1,         // s standing still to take the standing height
    range: 0.10,      // hip may wander this much (trunks) while "still"
    late: 5,          // s of good readings after which the median is taken anyway
    follow: 0.08,     // within this of the standing height, the height follows slowly…
    tau: 4,           // …with this time constant (s)
    jump: 0.12, feet: 0.08, jumpOff: 0.048,
    crouch: 0.28, crouchOff: 0.126,
    land: 0.35,       // s after a jump in which the dip of the landing is not a crouch
    hold: 0.4,        // s the last command lasts without a good reading
    jumpMax: 1.2,     // s: a longer "jump" is a step back
    crouchMax: 4,     // s: a longer "crouch" is a step forward
    back: 0.6,        // s of hip heights kept for that
    gone: 5           // s without a good reading: measure again
  };
  var L_SH = 11, R_SH = 12, L_HIP = 23, R_HIP = 24, L_ANK = 27, R_ANK = 28;

  function vis(p) { return p && p.visibility != null ? p.visibility : (p ? 1 : 0); }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; }

  /* shoulders, hips and trunk of one reading; why it does not count, if it does not */
  function measure(lm, aspect) {
    if (!lm || !lm[L_HIP] || !lm[R_HIP] || !lm[L_SH] || !lm[R_SH]) return { why: 'none' };
    var a = lm[L_SH], b = lm[R_SH], c = lm[L_HIP], d = lm[R_HIP];
    var sx = (a.x + b.x) / 2, sy = (a.y + b.y) / 2, hx = (c.x + d.x) / 2, hy = (c.y + d.y) / 2;
    var dx = (sx - hx) * aspect, dy = hy - sy, trunk = Math.sqrt(dx * dx + dy * dy);
    var m = { why: '', hx: hx, hy: hy, trunk: trunk, feet: null };
    if (Math.min(vis(a), vis(b), vis(c), vis(d)) < LIM.seen || hy > 1.02) m.why = 'cut';
    else if (trunk < LIM.far) m.why = 'far';
    else if (dy <= 0 || Math.abs(Math.atan2(dx, dy)) * 180 / Math.PI > LIM.lean) m.why = 'odd';
    var e = lm[L_ANK], f = lm[R_ANK];
    if (e && f && Math.min(vis(e), vis(f)) >= LIM.seen) { var fy = Math.max(e.y, f.y); if (fy < 0.99) m.feet = fy; }
    return m;
  }

  /* the hip heights between two moments: how many, how far apart, how much they wander */
  function quiet(list, from, to) {
    var ys = [], feet = [], i, q, t0 = null, t1 = null;
    for (i = 0; i < list.length; i++) { q = list[i]; if (q[0] < from - 1e-6 || q[0] > to + 1e-6) continue; if (t0 == null) t0 = q[0]; t1 = q[0]; ys.push(q[1]); if (q[2] != null) feet.push(q[2]); }
    return ys.length ? { ys: ys, feet: feet, n: ys.length, from: t0, to: t1, range: Math.max.apply(null, ys) - Math.min.apply(null, ys) } : null;
  }

  function create(opts) {
    var aspect = (opts && opts.aspect) || 16 / 9;
    var s, view = { ok: false, why: 'none', ready: false, jump: false, crouch: false, x: 0.5, home: null, trunk: 0, sub: 0 };
    function reset() { s = { hip0: null, feet0: null, ruler: [], calib: [], recent: [], good: 0, tPrev: null, lastOk: -1e9, jumpAt: 0, crouchAt: 0, landed: -1e9 }; view.ready = false; view.jump = false; view.crouch = false; view.home = null; view.sub = 0; }
    reset();
    function read(lm, t) {
      var m = measure(lm, aspect);
      if (m.hx != null) view.x = 1 - m.hx;
      if (m.why) {
        view.ok = false; view.why = m.why;
        if (t - s.lastOk > LIM.hold) { if (view.jump) s.landed = t; view.jump = false; view.crouch = false; }
        if (s.lastOk > -1e8 && t - s.lastOk > LIM.gone) reset();
        return view;
      }
      if (s.lastOk > -1e8 && t - s.lastOk > LIM.gone) reset();   // no reading at all for that long is nobody for that long
      var dt = s.tPrev == null ? 0 : Math.min(0.25, Math.max(0, t - s.tPrev)), gap = s.lastOk > -1e8 ? t - s.lastOk : 0;
      s.tPrev = t; s.lastOk = t; view.ok = true; view.why = '';
      s.ruler.push([t, m.trunk]); while (t - s.ruler[0][0] > LIM.ruler) s.ruler.shift();
      var T = 0, i; for (i = 0; i < s.ruler.length; i++) if (s.ruler[i][1] > T) T = s.ruler[i][1];
      s.recent.push([t, m.hy]); while (t - s.recent[0][0] > LIM.back) s.recent.shift();
      view.trunk = T;
      if (!view.ready) {
        if (gap > LIM.hold) s.calib = [];   // a hole in the readings: the 2 s start again (the 5 s do not)
        s.good += gap > LIM.hold ? 0 : dt;
        s.calib.push([t, m.hy, m.feet]); while (t - s.calib[0][0] > LIM.late) s.calib.shift();
        var win = quiet(s.calib, t - LIM.still, t), full = win && t - win.from >= LIM.still - 0.15 && win.n >= 4;
        if (!(full && win.range <= LIM.range * T) && s.good >= LIM.late) {
          // she never stood still: the calmest second of the last 5 is the best guess of her standing height
          win = null;
          for (i = 0; i < s.calib.length; i++) { var w = quiet(s.calib, s.calib[i][0], s.calib[i][0] + LIM.still); if (w && w.n >= 4 && w.to - w.from >= LIM.still - 0.3 && (!win || w.range < win.range)) win = w; }
          full = !!win;
        } else if (!(full && win.range <= LIM.range * T)) full = false;
        if (full) { s.hip0 = median(win.ys); s.feet0 = win.feet.length ? median(win.feet) : null; view.ready = true; view.home = view.x; }
        view.sub = 0; return view;
      }
      var sub = (s.hip0 - m.hy) / T, subFeet = m.feet != null && s.feet0 != null ? (s.feet0 - m.feet) / T : null;
      if (Math.abs(sub) < LIM.follow) {
        var k = 1 - Math.exp(-dt / LIM.tau); s.hip0 += (m.hy - s.hip0) * k;
        if (m.feet != null) s.feet0 = s.feet0 == null ? m.feet : s.feet0 + (m.feet - s.feet0) * k;
      }
      if (!view.jump && sub > LIM.jump && (subFeet == null || subFeet > LIM.feet)) { view.jump = true; s.jumpAt = t; }
      else if (view.jump && sub < LIM.jumpOff) { view.jump = false; s.landed = t; }
      if (!view.crouch && -sub > LIM.crouch && !view.jump && t - s.landed > LIM.land) { view.crouch = true; s.crouchAt = t; }
      else if (view.crouch && -sub < LIM.crouchOff) view.crouch = false;
      if (view.jump && view.crouch) view.crouch = false;
      // the child walked: what looked like a long jump or a long crouch is the new standing height. It is taken from
      // the last moments (the lowest hip after a "jump", the highest after a "crouch"), so that jumps in a row,
      // which never come all the way down between two readings, end on the floor and not in the air
      if ((view.jump && t - s.jumpAt > LIM.jumpMax) || (view.crouch && t - s.crouchAt > LIM.crouchMax)) {
        var ys2 = s.recent.map(function (q) { return q[1]; });
        s.hip0 = view.jump ? Math.max.apply(null, ys2) : Math.min.apply(null, ys2);
        if (m.feet != null) s.feet0 = m.feet; view.jump = false; view.crouch = false; sub = (s.hip0 - m.hy) / T;
        if (sub > LIM.jump) { view.jump = true; s.jumpAt = t; }
      }
      view.sub = sub;
      return view;
    }
    /* the reader could not read at all (the library failed, or is not there): a command is let go like with a bad reading */
    function rest(t) { if (t - s.lastOk > LIM.hold) { if (view.jump) s.landed = t; view.jump = false; view.crouch = false; } }
    /* what she is now, to come back to if the next readings turn out to be somebody else's */
    function keep() { var c = {}, k; for (k in s) c[k] = s[k] && s[k].slice ? s[k].slice() : s[k]; return { s: c, v: [view.ok, view.why, view.ready, view.jump, view.crouch, view.x, view.home, view.trunk, view.sub] }; }
    function back(c) { var k; for (k in c.s) s[k] = c.s[k] && c.s[k].slice ? c.s[k].slice() : c.s[k]; view.ok = c.v[0]; view.why = c.v[1]; view.ready = c.v[2]; view.jump = c.v[3]; view.crouch = c.v[4]; view.x = c.v[5]; view.home = c.v[6]; view.trunk = c.v[7]; view.sub = c.v[8]; }
    return { read: read, reset: reset, rest: rest, keep: keep, back: back, view: view };
  }

  /* ---------- who is who: one reader per child ---------- */
  var KEEP = 1.0,      // s a child stays "followed" after her last reading
      PAD = 0.04,      // widening of the column painted over the other child (picture widths)
      ODD = 0.5,       // a reading this many trunks away (sideways) from where she was going is a jump (running and braking stays under it)
      GROWN = 0.25,    // and so is a body this much bigger or smaller (in logarithm: 0.25 = 28 %) than in the reading before
      FORGET = 2,      // s for a jump to fade from a reader's record
      SAME = 0.2;      // two readers are on the same person when hips AND shoulders are within this many trunks, on bodies of the same size
  function column(lm) {
    var lo = 2, hi = -1, i, p;
    for (i = 0; i < lm.length; i++) { p = lm[i]; if (!p || (i > 10 && vis(p) < 0.3)) continue; if (p.x < lo) lo = p.x; if (p.x > hi) hi = p.x; }
    return hi < lo ? null : [Math.max(0, lo - PAD), Math.min(1, hi + PAD)];
  }
  function tracker(n, opts) {
    var aspect = (opts && opts.aspect) || 16 / 9, P = [], rd = [0, 1], turn = 0, i;
    // player 0 is on the left of the TV, which is the right half of the (not mirrored) picture
    for (i = 0; i < n; i++) P.push({ g: create(opts), col: null, hip: null, sh: null, size: 0, at: -1e9, odd: 0, vx: 0, fresh: null, safe: null, marked: -1e9 });
    function live(p, t) { return !!p.col && t - p.at <= KEEP; }
    function gap(a, b) { return Math.sqrt(Math.pow((a[0] - b[0]) * aspect, 2) + Math.pow(a[1] - b[1], 2)); }
    // the readings since her reader was marked were the sister's: her ruler, standing height, commands and avatar go back
    function lose(p, t) { p.col = null; p.hip = null; p.at = -1e9; p.fresh = null; if (p.safe) { p.g.back(p.safe); p.safe = null; p.g.read(null, t); } else { p.g.read(null, t); p.g.view.x = p.was; } }
    // a reading that may be the sister's: what the child was just before the first of a run of them is kept
    function mark(p, t) { if (!p.safe || t - p.marked > KEEP) p.safe = p.g.keep(); p.marked = t; }
    function feed(i, lm, t) {
      var p = P[i]; p.fresh = null;
      if (lm === undefined) { p.g.rest(t); return; }
      var col = lm ? column(lm) : null, c = lm && lm[L_HIP], d = lm && lm[R_HIP];
      if (!lm || !col || !c || !d) { p.g.read(null, t); return; }
      var hip = [(c.x + d.x) / 2, (c.y + d.y) / 2], e = lm[L_SH] || c, f = lm[R_SH] || d, sh = [(e.x + f.x) / 2, (e.y + f.y) / 2];
      // her reader's record: a reader that arrives, or jumps sideways away from where she was going, is marked for a
      // while; when both readers end up on one person, the marked one is the one that came from the sister
      var dt = t - p.at, size = Math.max(gap(hip, sh), LIM.far);
      if (p.hip && dt <= KEEP && dt > 0) {
        var off = Math.abs(hip[0] - (p.hip[0] + p.vx * dt)) * aspect / size, grown = Math.abs(Math.log(size / Math.max(p.size, LIM.far)));
        p.odd = p.odd * Math.exp(-dt / FORGET) + (off > ODD ? off : 0) + (grown > GROWN ? grown : 0);
        p.vx = (hip[0] - p.hip[0]) / dt;
        if (off > ODD || grown > GROWN) mark(p, t); else if (p.odd < 0.1) p.safe = null;
      } else { p.odd = 1; p.vx = 0; mark(p, t); }
      p.was = p.g.view.x;   // where her avatar was, in case this reading turns out to be her sister
      p.col = col; p.hip = hip; p.sh = sh; p.size = gap(hip, sh); p.at = t; p.fresh = lm;
      p.g.read(lm, t);
    }
    function masks(i, t) {
      if (n === 1) return [];
      var me = P[i], other = P[1 - i];
      if (live(other, t)) return live(me, t) && me.col[0] < other.col[1] && other.col[0] < me.col[1] ? [] : [other.col];
      return [];   // the other one is not followed: the whole picture (with nobody followed, step() looks for whoever is there)
    }
    function step(detect, t, both) {
      for (var z = 0; z < n; z++) P[z].fresh = null;
      if (n === 1) { feed(0, detect(0, []), t); return; }
      if (!live(P[0], t) && !live(P[1], t)) {
        // nobody followed: look at the whole picture; who is found belongs to the player of that side
        var used = 0, lm = detect(rd[0], []);
        if (lm === undefined) { used = 1; lm = detect(rd[1], []); }   // that reader is not there (yet): look through the other
        if (lm === undefined) { P[0].g.rest(t); P[1].g.rest(t); return; }
        if (!lm || !lm[L_HIP] || !lm[R_HIP]) { feed(0, null, t); feed(1, null, t); return; }
        var who = 1 - (lm[L_HIP].x + lm[R_HIP].x) / 2 < 0.5 ? 0 : 1;
        if (who !== used) rd = [rd[1], rd[0]];
        feed(who, lm, t);
        if (both && P[who].col) feed(1 - who, detect(rd[1 - who], [P[who].col]), t);
        return;
      }
      var order = both ? [0, 1] : [turn]; turn = 1 - turn;
      for (var q = 0; q < order.length; q++) {
        var w = order[q], got = detect(rd[w], masks(w, t));
        feed(w, got, t);
        if (got === undefined && !both) feed(1 - w, detect(rd[1 - w], masks(1 - w, t)), t);   // her reader is not there: the turn goes to the sister
      }
      var a = P[0], b = P[1];
      if (live(a, t) && live(b, t) && (a.fresh || b.fresh)) {
        // (read one at a time, the older reading is taken to where she was going)
        var big = Math.max(a.size, b.size, LIM.far), small = Math.min(a.size, b.size), da = a.vx * (t - a.at), db = b.vx * (t - b.at);
        if (small > 0.75 * big && gap([a.hip[0] + da, a.hip[1]], [b.hip[0] + db, b.hip[1]]) < SAME * big && gap([a.sh[0] + da, a.sh[1]], [b.sh[0] + db, b.sh[1]]) < SAME * big) {
          // both readers on the same person: the one that jumped there loses her; on a tie, the one away from its side
          lose(P[a.odd > b.odd + 0.1 ? 0 : b.odd > a.odd + 0.1 ? 1 : (1 - a.hip[0] < 0.5 ? 1 : 0)], t);
        }
      }
    }
    return {
      n: n, step: step,
      state: function (i) { return { points: P[i].fresh, view: P[i].g.view }; },
      masks: masks, reader: function (i) { return rd[i]; },
      /* the match starts: standing height and standing place are measured again; who is who stays */
      again: function () { for (var z = 0; z < n; z++) { P[z].g.reset(); P[z].safe = null; } }
    };
  }

  return { create: create, tracker: tracker, measure: measure, LIM: LIM };
});
