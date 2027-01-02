// Runs every *.test.js, one file at a time (the repository rule), and prints a summary.
// Usage: node ferramentas/testar.js            -> every folder
//        node ferramentas/testar.js vruuum teste -> only these folders
//        node ferramentas/testar.js --rapido     -> only the quick files (no browser), every folder
// A file is "quick" when neither it nor a local helper it requires or imports (./x.js) starts a browser.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const quickOnly = process.argv.includes('--rapido');
const wanted = process.argv.slice(2).filter(a => a !== '--rapido');
const BROWSER = /playwright|chromium/;

function usesBrowser(file, seen = new Set()) {
  if (seen.has(file) || !fs.existsSync(file)) return false;
  seen.add(file);
  const text = fs.readFileSync(file, 'utf8');
  if (BROWSER.test(text)) return true;
  const helpers = [...text.matchAll(/(?:require\(\s*|\bfrom\s+)['"](\.\/[^'"]+)['"]/g)]
    .map(m => path.join(path.dirname(file), m[1].endsWith('.js') ? m[1] : m[1] + '.js'));
  return helpers.some(h => usesBrowser(h, seen));
}

module.exports = { usesBrowser };
if (require.main !== module) return;   // required by a test (teste/slide-home.test.js): only the rule above, nothing runs

function testFiles(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter(f => f.endsWith('.test.js')).sort().map(f => path.join(dir, f))
    .filter(f => !quickOnly || !usesBrowser(path.join(root, f)));
}

const folders = wanted.length ? wanted : fs.readdirSync(root, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('.') && d.name !== 'node_modules')
  .flatMap(d => d.name === 'teste' ? ['teste'] : [path.join(d.name, 'teste')])
  .filter(d => testFiles(d).length);

const failed = [];
let count = 0;
for (const folder of folders) {
  for (const file of testFiles(folder)) {
    count++;
    const start = Date.now();
    const r = spawnSync(process.execPath, ['--test', file], { cwd: root, encoding: 'utf8', timeout: 30 * 60 * 1000 });
    const secs = Math.round((Date.now() - start) / 1000);
    const ok = r.status === 0;
    if (r.error && r.error.code === 'ETIMEDOUT') console.log('  (stopped after 30 minutes)');
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${file} (${secs}s)`);
    if (!ok) {
      failed.push(file);
      process.stdout.write((r.stdout || '') + (r.stderr || ''));
    }
  }
}
console.log(`\n${count - failed.length} of ${count} test files passed.`);
if (failed.length) {
  console.log('Failed:\n  ' + failed.join('\n  '));
  process.exit(1);
}
