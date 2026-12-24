// Dança na Sala on a 2021 TV browser (Chromium 79). Spec: docs/specs/danca-tv-antiga.md.
// No browser needed: reads the files. Run from the repository root: node --test teste/danca-old-tv.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const { tooNewSyntax } = require('./old-syntax.js');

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
