/* Shared piece of the kids shelf: the look of the games on an old browser (the 2021 LG TV runs a Chromium 79).
   That browser ignores "inset", "gap" in flex boxes, "dvh", ":focus-visible" and "aspect-ratio", so the TV screens fall apart.
   Only there, this piece rewrites every stylesheet of the page with what it understands; in any other browser it leaves on the
   first line. The stylesheets of the games stay as they are. Put it after the page content and before the scripts of the
   game. Written in old JavaScript on purpose. Spec: docs/specs/salas-tv-antiga.md. Test: teste/old-browser.test.js.
   BolinhoOld.translate(css, href) → css for the old browser */
(function (root) {
  'use strict';
  var doc = root.document;
  if (doc && root.CSS && CSS.supports && CSS.supports('inset', '0px')) return;

  var facts = [];   // every flex/grid declaration seen: { sel, media, display, dir, wrap, row, col }

  // splits by a separator outside parentheses and quotes
  function split(txt, sep) {
    var out = [], depth = 0, quote = '', from = 0, i, c;
    for (i = 0; i < txt.length; i++) {
      c = txt.charAt(i);
      if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (!depth && (sep === ' ' ? /\s/.test(c) : c === sep)) { out.push(txt.slice(from, i)); from = i + 1; }
    }
    out.push(txt.slice(from));
    return out.map(function (s) { return s.trim(); }).filter(Boolean);
  }
  // css text → [{ head, body }] (rules) and [{ head, rules }] (@media, @supports)
  function parse(css) {
    var out = [], i = 0, from = 0, n = css.length, c, quote = '', depth, open, head;
    while (i < n) {
      c = css.charAt(i);
      if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; i++; continue; }
      if (c === '"' || c === "'") { quote = c; i++; continue; }
      if (c === ';') { out.push({ head: css.slice(from, i + 1).trim(), body: null }); from = ++i; continue; }   // @import, @charset
      if (c !== '{') { i++; continue; }
      head = css.slice(from, i).trim(); open = ++i; depth = 1;
      while (i < n && depth) {
        c = css.charAt(i);
        if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; }
        else if (c === '"' || c === "'") quote = c; else if (c === '{') depth++; else if (c === '}') depth--;
        i++;
      }
      if (/^@(media|supports)/.test(head)) out.push({ head: head, rules: parse(css.slice(open, i - 1)) });
      else out.push({ head: head, body: css.slice(open, i - 1) });
      from = i;
    }
    return out;
  }

  function sides(v) { var p = split(v, ' '); return [p[0], p[1] || p[0], p[2] || p[0], p[3] || p[1] || p[0]]; }
  function declarations(body, fact) {
    var out = [];
    split(body, ';').forEach(function (d) {
      var k = d.indexOf(':'), name = d.slice(0, k).trim().toLowerCase(), v = d.slice(k + 1).trim(), imp = /!\s*important$/.test(v) ? ' !important' : '', s;
      if (imp) v = v.replace(/\s*!\s*important$/, '');
      v = v.replace(/(\d)[dsl]v(h|w|min|max)\b/g, '$1v$2');
      if (name === 'inset') { s = sides(v); out.push('top:' + s[0] + imp, 'right:' + s[1] + imp, 'bottom:' + s[2] + imp, 'left:' + s[3] + imp); return; }
      if (name === 'gap') { s = split(v, ' '); fact.row = s[0]; fact.col = s[1] || s[0]; }
      else if (name === 'row-gap') fact.row = v;
      else if (name === 'column-gap') fact.col = v;
      else if (name === 'display') fact.display = v;
      else if (name === 'flex-direction') fact.dir = v;
      else if (name === 'flex-wrap') fact.wrap = v;
      else if (name === 'flex-flow') split(v, ' ').forEach(function (x) { if (/wrap/.test(x)) fact.wrap = x; else fact.dir = x; });
      else if (name === 'position' && /absolute|fixed/.test(v)) fact.loose = true;
      else if (name === 'aspect-ratio' && (s = /^([\d.]+)\s*(?:\/\s*([\d.]+))?$/.exec(v))) fact.ratio = +((s[2] || 1) / s[1] * 100).toFixed(3) + '%';
      else if (/^margin(-left|-right|-top|-bottom)?$/.test(name) && /\bauto\b/.test(v)) fact.auto = (fact.auto || []).concat(name === 'margin'
        ? sides(v).map(function (x, i) { return x === 'auto' ? 'margin-' + ['top', 'right', 'bottom', 'left'][i] + ':auto!important' : ''; }).filter(Boolean) : [name + ':auto!important']);
      if (name === 'place-items' && /^center/.test(v)) fact.middle = true;
      if (/^margin/.test(name)) fact.margin = true;
      out.push(name + ':' + v + imp);
    });
    return out.join(';');
  }

  function applies(media) { return media.every(function (m) { return !/^@media/.test(m) || !root.matchMedia || root.matchMedia(m.slice(6)).matches; }); }
  function last(sel) { return (sel.split(/[\s>+~]+/).pop().match(/[#.]?[\w-]+/g) || []).sort(); }
  // what a box matching this selector really is: the declarations of every rule that reaches all of them, in order
  function resolve(sel, own) {
    var all = [], r = { dirs: {} }, mine = last(sel);
    try { if (doc) all = [].slice.call(doc.querySelectorAll(sel), 0, 20); } catch (e) { /* selector this browser does not know */ }
    facts.forEach(function (f) {
      var hit = f.sel === sel;
      if (!hit && all.length) { try { hit = all.every(function (el) { return el.matches(f.sel); }); } catch (e) { /* idem */ } }
      else if (!hit) hit = !/[\s>+~]/.test(f.sel) && last(f.sel).every(function (x) { return mine.indexOf(x) >= 0; });
      if (!hit || (f !== own && !applies(f.media))) return;
      ['display', 'dir', 'wrap', 'row', 'col'].forEach(function (k) { if (f[k] && !(k === 'display' && f[k] === 'none')) r[k] = f[k]; });
      if (f.dir || f.display) r.dirs[/^column/.test(r.dir || '') ? 'c' : 'r'] = 1;
    });
    ['dir', 'wrap', 'row', 'col'].forEach(function (k) { if (own[k]) r[k] = own[k]; });
    return r;
  }
  function margins(f) {
    if (/::|:(before|after)/.test(f.sel)) return '';
    var r = resolve(f.sel, f), column = /^column/.test(r.dir || ''), back = /reverse/.test(r.dir || ''), side, other;
    if (/grid/.test(r.display || '') || !(r.row || r.col)) return '';   // gap in a grid works there; everything else with gap is a flex box
    if (/^wrap/.test(r.wrap || '')) return f.sel + '{gap:0}' + f.sel + '>*{margin:calc((' + (r.row || '0px') + ')/2) calc((' + (r.col || '0px') + ')/2)}\n';
    side = column ? (back ? 'bottom' : 'top') : (back ? 'right' : 'left'); other = column ? 'left' : 'top';
    return f.sel + '{gap:0}' + f.sel + '>*+*{margin-' + side + ':' + ((column ? r.row : r.col) || '0px') + (f.dir || (r.dirs.c && r.dirs.r) ? ';margin-' + other + ':0' : '') + '}' +
      f.sel + '>[hidden]:first-child+*{margin-' + side + ':0}\n';
  }

  function translate(css, href) {
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    if (href) css = css.replace(/url\(\s*(["']?)(?!data:|blob:|https?:|\/|#)([^"')]+)\1\s*\)/g, function (_, q, u) { return 'url("' + new URL(u, href).href + '")'; });
    var mine = [];
    function rules(list, media) {
      return list.map(function (r) {
        if (r.rules) return r.head + '{\n' + rules(r.rules, media.concat(r.head)) + '}\n';
        if (r.body === null) return r.head + '\n';
        if (r.head.charAt(0) === '@') return r.head + '{' + r.body + '}\n';
        var head = r.head.replace(/:focus-visible/g, ':focus'), f = {}, body = declarations(r.body, f);
        if (Object.keys(f).length) split(head, ',').forEach(function (sel) {
          var one = { sel: sel, media: media }; Object.keys(f).forEach(function (k) { one[k] = f[k]; }); facts.push(one); mine.push(one);
        });
        return head + '{' + body + '}\n';
      }).join('');
    }
    var out = rules(parse(css), []);
    function wrap(f, txt) { return txt ? f.media.map(function (m) { return m + '{'; }).join('') + txt + f.media.map(function () { return '}'; }).join('') + '\n' : ''; }
    mine.forEach(function (f) { if (f.dir || f.wrap || f.row || f.col) out += wrap(f, margins(f)); });
    // a box out of the flow takes no part in the gap
    mine.forEach(function (f) {
      if (!f.loose || /::|:(before|after)/.test(f.sel)) return;
      if (!f.margin) out += wrap(f, f.sel + '{margin:0!important}');
      var side = leads(f.sel); if (side) out += wrap(f, f.sel + ':first-child+*{margin-' + side + ':0!important}');
    });
    mine.forEach(function (f) { if (f.auto) out += wrap(f, f.sel + '{' + f.auto.join(';') + '}'); });
    // a grid does not work on a <button> before Chromium 83: a column in the middle gives the same picture
    mine.forEach(function (f) {
      if (!f.middle || !/^grid/.test(f.display || '')) return;
      var el = null; try { el = doc && doc.querySelector(f.sel); } catch (e) { /* idem */ }
      if (doc && (!el || el.tagName === 'BUTTON')) out += wrap(f, f.sel + '{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}' +
        (f.row ? f.sel + '>*+*{margin-top:' + f.row + '}' : ''));
    });
    mine.forEach(function (f) { if (f.ratio && !/::/.test(f.sel) && !replaced(f.sel)) out += wrap(f, f.sel + '::before{content:"";float:left;padding-top:' + f.ratio + '}'); });
    return out;
  }
  // is it the first child of a box with gap? Then the next one is the first that counts
  function leads(sel) {
    var el = null; try { el = doc && doc.querySelector(sel); } catch (e) { /* idem */ }
    if (!el || el.parentNode.firstElementChild !== el) return '';
    var box = facts.filter(function (f) { try { return (f.row || f.col) && el.parentNode.matches(f.sel); } catch (e) { return false; } }).pop();
    return box ? (/^column/.test(resolve(box.sel, box).dir || '') ? 'top' : 'left') : '';
  }
  // pictures, canvases and videos have their own proportion
  function replaced(sel) {
    var el = null; try { el = doc && doc.querySelector(sel); } catch (e) { /* idem */ }
    return /^(IMG|CANVAS|VIDEO|SVG|IFRAME)$/i.test(el ? el.tagName : (/(?:^|[\s>+~])([a-z]+)[^\s>+~]*$/.exec(sel) || [])[1] || '');
  }

  root.BolinhoOld = { translate: translate };
  if (!doc) return;
  doc.documentElement.classList.add('old-browser');   // for a page that wants a rule of its own only here

  function link(l) {
    var x = new XMLHttpRequest(); x.open('GET', l.href, false);   // at once, before the page is painted; the file is already on the device
    try { x.send(); } catch (e) { return; }
    if (x.status !== 200 && x.status !== 0) return;
    var s = doc.createElement('style'); s.setAttribute('data-old', ''); s.textContent = translate(x.responseText, l.href);
    l.parentNode.insertBefore(s, l.nextSibling); l.disabled = true;
  }
  function style(s) { s.setAttribute('data-old', ''); s.textContent = translate(s.textContent, ''); }
  function visit(n) {
    if (n.nodeType !== 1 || n.hasAttribute('data-old')) return;
    if (n.tagName === 'STYLE') style(n);
    else if (n.tagName === 'LINK' && n.rel === 'stylesheet' && n.href.indexOf(root.location.origin) === 0) { n.setAttribute('data-old', ''); link(n); }
  }
  [].forEach.call(doc.querySelectorAll('style,link[rel=stylesheet]'), visit);
  // the shared pieces (🏠 🚪 bar, music, install…) bring their own styles later
  var eye = new MutationObserver(function (list) { list.forEach(function (m) { [].forEach.call(m.addedNodes, visit); }); });
  eye.observe(doc.head, { childList: true }); if (doc.body) eye.observe(doc.body, { childList: true });
})(typeof window !== 'undefined' ? window : this);
