// Dança na Sala on a 2021 TV browser (Chromium 79). Spec: docs/specs/danca-tv-antiga.md.
// No browser needed: reads the files. Run from the repository root: node --test teste/danca-old-tv.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// Finds syntax a Chromium 79 cannot parse: optional chaining (?.), nullish coalescing (??) and its assignment (??=).
// A small scanner that skips strings, comments, template text and regular expressions; returns the offending snippets.
function tooNewSyntax(src) {
  const found = [];
  const KEYWORDS = /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/;
  let i = 0, last = '';           // last significant token: '' (start), 'value' (identifier, number, ), ]), or the punctuator/keyword text
  const stack = [];               // template nesting: each entry is the open-brace depth inside a ${ … }
  let depth = 0;
  const n = src.length;
  function skipString(q) { i++; while (i < n && src[i] !== q) { if (src[i] === '\\') i++; i++; } i++; }
  function skipTemplateText() {   // from just after a backtick or a closing } of ${…}; stops after ` or after ${
    while (i < n) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '`') { i++; return false; }
      if (src[i] === '$' && src[i + 1] === '{') { i += 2; return true; }
      i++;
    }
    return false;
  }
  function skipRegex() {
    i++; let cls = false;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '\n') return;
      if (c === '[') cls = true; else if (c === ']') cls = false; else if (c === '/' && !cls) { i++; break; }
      i++;
    }
    while (i < n && /[a-z]/i.test(src[i])) i++;
  }
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
    if (c === '"' || c === "'") { skipString(c); last = 'value'; continue; }
    if (c === '`') { i++; if (skipTemplateText()) { stack.push(depth); depth = 0; last = '('; } else last = 'value'; continue; }
    if (c === '{') { depth++; i++; last = '{'; continue; }
    if (c === '}') {
      if (depth === 0 && stack.length) { depth = stack.pop(); i++; if (skipTemplateText()) { stack.push(depth); depth = 0; last = '('; } else last = 'value'; continue; }
      depth--; i++; last = '}'; continue;
    }
    if (c === '/') {
      const regexAllowed = last === '' || (last !== 'value' && last !== ')' && last !== ']' && last !== '}');
      if (regexAllowed) { skipRegex(); last = 'value'; continue; }
      i += d === '=' ? 2 : 1; last = '/'; continue;
    }
    if (c === '?') {
      if (d === '?') { found.push(src.slice(Math.max(0, i - 20), i + 12)); i += src[i + 2] === '=' ? 3 : 2; last = '?'; continue; }
      if (d === '.' && !/[0-9]/.test(src[i + 2] || '')) { found.push(src.slice(Math.max(0, i - 20), i + 12)); i += 2; last = '.'; continue; }
      i++; last = '?'; continue;
    }
    if (/[A-Za-z_$]/.test(c) || c > '\x7f') {
      let j = i + 1; while (j < n && (/[A-Za-z0-9_$]/.test(src[j]) || src[j] > '\x7f')) j++;
      const w = src.slice(i, j); i = j; last = KEYWORDS.test(w) ? w : 'value'; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d || ''))) {
      let j = i + 1; while (j < n && /[0-9a-zA-Z_.]/.test(src[j])) j++;
      i = j; last = 'value'; continue;
    }
    if (c === ')' || c === ']') { i++; last = c; continue; }
    i++; last = c;
  }
  return found;
}

function pageScripts(page) {
  const dir = path.posix.dirname(page);
  return [...read(page).matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    .filter((s) => !/^https?:/.test(s)).map((s) => path.posix.normalize(dir + '/' + s.split('?')[0]));
}

test('CA-3: the scanner tells new syntax from look-alikes', () => {
  for (const bad of ['a?.b', 'a?.[0]', 'a?.()', 'a ?? b', 'a ??= b', 'x = `t${a?.b}`', 'f(/re/, a?.b)']) {
    assert.ok(tooNewSyntax(bad).length > 0, 'should flag: ' + bad);
  }
  for (const ok of ['a?.5:1', 'a ? .5 : 1', '"a?.b ?? c"', "'a??b'", '// a?.b ?? c\nx', '/* a?.b */ x', 'x = `a?.b ?? c`',
    'x = /a?.b??/g', 'x = a / b ? c : d', 'x = `${a ? b : c} ?? ${d}`', 'return /\\?\\?/.test(s)', 'a = b[/x?.y/]']) {
    assert.deepEqual(tooNewSyntax(ok), [], 'should not flag: ' + ok);
  }
});

test('CA-1: every script the Dança na Sala page loads can be parsed by a Chromium 79', () => {
  const scripts = pageScripts('danca-na-sala/index.html');
  assert.ok(scripts.includes('danca-na-sala/app.js') && scripts.some((s) => /^libs\/supabase/.test(s)), 'page scripts not found: ' + scripts.join(', '));
  for (const s of scripts) {
    const bad = tooNewSyntax(read(s));
    assert.deepEqual(bad.slice(0, 3), [], s + ' has ' + bad.length + ' uses of ?. / ?? the TV cannot parse');
  }
});

test('CA-2: the TV side of the stylesheet uses nothing a Chromium 79 ignores, or gives it a fallback', () => {
  const css = read('danca-na-sala/estilo.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const at = css.indexOf('@supports not (inset:0)');
  const main = at < 0 ? css : css.slice(0, at), fallback = at < 0 ? '' : css.slice(at);
  assert.ok(!/\binset\s*:/.test(main), 'estilo.css uses inset (Chromium 87+): write top/right/bottom/left');
  const bad = [];
  for (const m of main.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const body = m[2];
    if (!/(^|;)\s*(gap|row-gap|column-gap)\s*:/.test(body) || /display\s*:\s*grid/.test(body)) continue;
    for (const sel of m[1].split(',').map((x) => x.trim())) {
      if (!/^(#tv|\.tile|\.col$|\.row$)/.test(sel)) continue;
      // flex gap (Chromium 84+): the old-browser block must space the children of this very selector with margins
      if (!fallback.includes(sel + '>')) bad.push(sel);
    }
  }
  assert.deepEqual(bad, [], 'flex gap in TV-side rules without a margin fallback in "@supports not (inset:0)": ' + bad.join(' | '));
});
