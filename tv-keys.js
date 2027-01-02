/* Shared piece of the kids shelf: on a real TV, the arrows of the remote walk through the buttons of a game and OK presses the
   chosen one. On a phone, a tablet or a computer it does nothing at all. Spec: docs/specs/setas-na-tv.md. Test: teste/tv-keys.test.js.
   Written in old JavaScript on purpose (the 2021 LG TV runs a Chromium 79). Load it after ../navegacao.js and before the game.

     BolinhoTvKeys.start({ playing: function () { return true while the game itself owns the arrows },
                           first:   function () { return the button to choose when a screen opens (optional) },
                           window:  function () { return the open window that keeps the arrows, or null (optional; without it,
                                                  any role="dialog" aria-modal="true" in sight) },
                           big:     true = on a TV the base letter of the page grows with the screen (docs/specs/tv-tela-grande.md) })
     BolinhoTvKeys.on            true only on a real TV
     BolinhoTvKeys.chosen()      the chosen element, or null
     BolinhoTvKeys.choose(el)    puts the choice on el (it comes into sight)
     BolinhoTvKeys.from(el, way) where the arrow 'left' | 'right' | 'up' | 'down' leads from el, or null
     BolinhoTvKeys.from(el, way, list) the same, only among the elements given, in or out of sight (works off the TV too)
     BolinhoTvKeys.big()         on a TV, makes the base letter of the page grow with the screen (class "real-tv" on <html>)

   The Back key stays with each game. A window (role="dialog" aria-modal="true", not hidden) keeps the choice inside it.
   It only works when a key is pressed or the page changes: no loop in the background. */
(function (root) {
  'use strict';
  var doc = root.document, nav = root.navigator || {}, ua = nav.userAgent || '';
  var touch = ('ontouchstart' in root) || (nav.maxTouchPoints || 0) > 0;
  var named = /AFT|SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|Android TV|GoogleTV|CrKey|HbbTV|AppleTV|Roku|Viera|Philips|Hisense|VIDAA/i.test(ua);
  var computer = /Windows NT|Macintosh|X11|CrOS/i.test(ua);
  // the same rule as the shelf (kids.js, docs/specs/tv-de-verdade.md)
  var on = named || (!touch && !computer);
  var MARK = 'data-tvk', WHAT = 'button, a[href], [role="button"], input, select, textarea';
  var opts = null, now = null, spot = null, timer = 0, held = {}, owned = {}, theirs = {}, watching = false;

  // the game owns the arrows while it plays, unless a window is open over it
  function quiet() { if (windowOpen()) return false; try { return !!(opts && opts.playing && opts.playing()); } catch (e) { return false; } }
  // the window that is open, if any: the last one in the page wins
  function windowOpen() {
    var all, i, r;
    if (opts && opts.window) { try { return opts.window() || null; } catch (e) { return null; } }
    all = doc.querySelectorAll('[role="dialog"][aria-modal="true"]');
    for (i = all.length - 1; i >= 0; i--) {
      if (all[i].hidden || (all[i].closest && all[i].closest('[hidden]'))) continue;
      r = all[i].getBoundingClientRect();
      if (r.width > 1 && r.height > 1 && root.getComputedStyle(all[i]).visibility !== 'hidden') return all[i];
    }
    return null;
  }
  function box(el) { var r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  // can it be pressed: shown, switched on, on the screen and on top at its middle
  function fit(el, b) {
    var s, top;
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true' || el.getAttribute('tabindex') === '-1' && el.tagName !== 'BUTTON') return false;
    b = b || box(el);
    if (b.w < 2 || b.h < 2) return false;
    s = root.getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || s.pointerEvents === 'none' || +s.opacity < 0.05) return false;
    if (away(el, b)) return true;   // out of sight only because its box scrolls: it comes into sight when chosen
    if (b.b <= 0 || b.r <= 0 || b.t >= root.innerHeight || b.l >= root.innerWidth) return false;
    top = doc.elementFromPoint(Math.min(root.innerWidth - 1, Math.max(0, b.x)), Math.min(root.innerHeight - 1, Math.max(0, b.y)));
    return !!top && (top === el || el.contains(top));
  }
  // is its middle outside the box that scrolls it (a list, a panel, the page itself)? gives the part of that box in sight, or null
  function away(el, b) {
    var u, s, r, top, bottom;
    for (u = el.parentElement; u && u !== doc.body && u !== doc.documentElement; u = u.parentElement) {
      s = root.getComputedStyle(u).overflowY;
      if ((s === 'auto' || s === 'scroll') && u.scrollHeight > u.clientHeight + 1) {
        r = u.getBoundingClientRect(); top = Math.max(0, r.top); bottom = Math.min(root.innerHeight, r.bottom);
        if (r.width < 2 || bottom - top < 2) return null;
        return b.y < top || b.y > bottom ? { t: top, b: bottom } : null;
      }
    }
    u = doc.scrollingElement || doc.documentElement;
    return u.scrollHeight > root.innerHeight + 1 && (b.y < 0 || b.y > root.innerHeight) ? { t: 0, b: root.innerHeight } : null;
  }
  // a button scrolled out of sight is told as lying at the edge of its box, in the order it has there
  function edge(b, c) {
    var d = b.y > c.b ? b.y - c.b : c.t - b.y, y = b.y > c.b ? c.b - 20 + 20 * d / (d + 200) : c.t + 20 - 20 * d / (d + 200);
    return { l: b.l, r: b.r, w: b.w, h: 1, x: b.x, y: y, t: y, b: y + 1 };
  }
  function list() {
    var home = windowOpen() || doc, all = home.querySelectorAll(WHAT), out = [], i, b, c;
    for (i = 0; i < all.length; i++) { b = box(all[i]); if (fit(all[i], b)) { c = away(all[i], b); out.push({ el: all[i], b: c ? edge(b, c) : b }); } }
    return out;
  }
  // where an arrow leads: the nearest button that way
  function from(el, way, items) {
    var a, best = null, cost = 1e12, i, b, along, aside, gap, c;
    if (!el) return null;
    a = box(el); items = items || list();
    for (i = 0; i < items.length; i++) {
      if (items[i].el === el) continue;
      b = items[i].b;
      if (way === 'left' || way === 'right') {
        along = way === 'right' ? b.x - a.x : a.x - b.x;
        gap = way === 'right' ? b.l - a.r : a.l - b.r;
        aside = Math.max(0, Math.max(b.t - a.b, a.t - b.b));
        c = Math.abs(b.y - a.y);
      } else {
        along = way === 'down' ? b.y - a.y : a.y - b.y;
        gap = way === 'down' ? b.t - a.b : a.t - b.b;
        aside = Math.max(0, Math.max(b.l - a.r, a.l - b.r));
        c = Math.abs(b.x - a.x);
      }
      // it must be that way for real: past the middle, and not mostly behind
      if (along < 4 || gap < -Math.min(a.w, a.h, b.w, b.h) / 2) continue;
      gap = Math.max(0, gap);
      // first what stands in the same row or column, then what is more that way than aside, and only then anything on that side
      c = aside === 0 ? gap + c * 0.01 : aside <= along ? 1e6 + gap + aside * 2 : 2e6 + along + aside * 2;
      if (c < cost) { cost = c; best = items[i].el; }
    }
    return best;
  }
  function nearest(items, p) {
    var best = null, d = 1e12, i, q;
    for (i = 0; i < items.length; i++) { q = Math.pow(items[i].b.x - p.x, 2) + Math.pow(items[i].b.y - p.y, 2); if (q < d) { d = q; best = items[i].el; } }
    return best;
  }
  // partly cut by the box that scrolls it
  function hidden(el, b) {
    var u, s, r;
    for (u = el.parentElement; u && u !== doc.body; u = u.parentElement) {
      s = root.getComputedStyle(u).overflowY;
      if (s === 'auto' || s === 'scroll') { r = u.getBoundingClientRect(); return b.t < r.top - 1 || b.b > r.bottom + 1; }
    }
    return false;
  }
  function choose(el) {
    var old = doc.querySelectorAll('[' + MARK + ']'), i;
    for (i = 0; i < old.length; i++) if (old[i] !== el) old[i].removeAttribute(MARK);
    now = el || null;
    if (!el) return;
    el.setAttribute(MARK, '');
    try { el.focus({ preventScroll: true }); } catch (e) { /* the mark is enough */ }
    spot = box(el);
    if (spot.t < 0 || spot.b > root.innerHeight || away(el, spot) || !fit(el, spot) || hidden(el, spot)) { try { el.scrollIntoView({ block: 'center' }); } catch (e2) { el.scrollIntoView(); } spot = box(el); }
  }
  // keeps one button chosen whenever the game is not playing; a choice that went away goes to the nearest one
  function settle() {
    var items, i, ok = false, want = null, home;
    timer = 0;
    if (!opts) return;
    if (quiet()) { if (now || doc.querySelector('[' + MARK + ']')) choose(null); return; }
    items = list();
    for (i = 0; i < items.length; i++) if (items[i].el === now) { ok = true; break; }
    if (ok) { if (!now.hasAttribute(MARK)) now.setAttribute(MARK, ''); spot = box(now); return; }
    home = windowOpen();
    if (home !== settle.home || !spot) {   // a screen or a window opened (or closed): its first button
      try { want = opts.first && opts.first(home); } catch (e) { want = null; }
      if (want) for (ok = false, i = 0; i < items.length; i++) if (items[i].el === want) ok = true;
      if (!want || !ok) want = home && items.length ? items[0].el : (spot ? nearest(items, spot) : (items.length ? items[0].el : null));
    } else want = nearest(items, spot);
    settle.home = home;
    choose(want);
  }
  function soon() { if (!timer) timer = root.setTimeout(settle, 60); }

  function wayOf(e) {
    var k = e.key || '', c = e.keyCode || e.which || 0;
    if (k === 'ArrowLeft' || k === 'Left' || c === 37) return 'left';
    if (k === 'ArrowUp' || k === 'Up' || c === 38) return 'up';
    if (k === 'ArrowRight' || k === 'Right' || c === 39) return 'right';
    if (k === 'ArrowDown' || k === 'Down' || c === 40) return 'down';
    if (k === 'Enter' || k === 'OK' || c === 13) return 'ok';
    return '';
  }
  // a TV may tell one press as key down, key press and key up, or as only one of them: the first that comes does the work
  function key(e) {
    var way = wayOf(e), first, el, t, text;
    if (!way || !opts) return;
    if (quiet()) {
      // the rest of a press the piece took (its "pressed" and "went up", after OK closed the window) is not for the page behind
      if (owned[way] && e.type !== 'keydown') { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); if (e.type === 'keyup') delete owned[way]; return; }
      if (e.type === 'keydown') theirs[way] = 1; else if (e.type === 'keyup') delete theirs[way];
      owned = {}; held = {}; if (now) choose(null); return;
    }
    // the rest of a press the page took while the piece was quiet (its OK opened a window): not a new press for the piece
    if (theirs[way]) { if (e.type === 'keydown') delete theirs[way]; else { if (e.type === 'keyup') delete theirs[way]; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); return; } }
    el = doc.activeElement; t = el && el.tagName;
    text = t === 'TEXTAREA' || t === 'SELECT' || (t === 'INPUT' && !/^(button|submit|checkbox|radio|range)$/i.test(el.type || ''));
    if (text && (way === 'left' || way === 'right' || way === 'ok')) return;   // the keys of what is being written
    // key down always counts (held down, it repeats: the arrows walk on, OK does not press again);
    // "pressed" and "went up" count only when nothing of the same press was seen before
    if (e.type === 'keydown') { first = !e.repeat || way !== 'ok'; held[way] = Date.now(); }
    else if (e.type === 'keypress') { first = !held[way] || Date.now() - held[way] > 80; if (first) held[way] = -1; }
    else { first = !held[way]; delete held[way]; }
    e.preventDefault();
    // OK, and any key with a window open, are the piece's alone: nothing else of the page hears them (a page that also listens on the window
    // would press what is behind the window that OK has just closed)
    if (way === 'ok' || windowOpen()) { e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); if (e.type === 'keyup') delete owned[way]; else owned[way] = 1; }
    if (!first) return;
    if (timer) { root.clearTimeout(timer); settle(); } else settle();
    if (!now) return;
    if (way === 'ok') { now.click(); soon(); return; }
    el = from(now, way);
    if (el) choose(el);
  }

  // the base letter of the page follows the screen of the TV: its width over 72, never past its height over 40.5, never under 16
  function big() {
    var root2 = doc.documentElement;
    if (!on) return;
    function fit2() { root2.style.fontSize = (Math.round(Math.max(16, Math.min(root.innerWidth / 72, root.innerHeight / 40.5)) * 100) / 100) + 'px'; }
    if (!big.on) { big.on = true; root2.classList.add('real-tv'); root.addEventListener('resize', fit2); }
    fit2();
  }
  function start(o) {
    var style;
    opts = o || {};
    if (on && opts.big) big();
    if (!on || watching) return;
    watching = true;
    style = doc.createElement('style'); style.setAttribute('data-tvk-style', '');
    // the mark of the choice is an attribute, never a class: pages compare the class names of their buttons
    style.textContent = '[' + MARK + ']{outline:5px solid #ffd166 !important;outline-offset:3px !important;box-shadow:0 0 0 9px rgba(20,12,60,.8),0 0 0 12px #fff !important}' +
      '[' + MARK + ']:focus{outline:5px solid #ffd166 !important}';
    doc.head.appendChild(style);
    ['keydown', 'keypress', 'keyup'].forEach(function (t) { root.addEventListener(t, key, true); });
    if (root.MutationObserver) new MutationObserver(soon).observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'disabled', 'style', 'aria-hidden'] });
    root.addEventListener('resize', soon); root.addEventListener('load', soon); root.addEventListener('popstate', soon);
    settle();
  }

  root.BolinhoTvKeys = { on: on, start: start, big: big, chosen: function () { return now; }, choose: function (el) { if (on && opts && el) choose(el); }, from: function (el, way, els) { return from(el, way, els ? [].map.call(els, function (e) { return { el: e, b: box(e) }; }) : null); } };
})(window);
