// Shared by danca-old-tv.test.js and old-browser.test.js.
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
module.exports = { tooNewSyntax };
