// Shared libs/ folder and "Jogar pertinho" at the root (spec docs/specs/libs-comum.md).
// Run from the repository root: node --test teste/libs-comum.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const exists = (f) => fs.existsSync(path.join(root, f));

test('CA-1: libs/ has each shared library with its license', () => {
  for (const f of [
    'libs/supabase.js', 'libs/LICENSE-supabase.txt',
    'libs/qrcode.js', 'libs/LICENSE-qrcode-generator.txt',
    'libs/jsQR.js', 'libs/LICENSE-jsQR.txt',
    'libs/mediapipe/LICENSE', 'libs/mediapipe/vision_bundle.mjs', 'libs/mediapipe/vision_wasm_internal.js',
    'libs/mediapipe/vision_wasm_internal.wasm', 'libs/mediapipe/hand_landmarker.task', 'libs/mediapipe/pose_landmarker_lite.task',
    'pertinho.js', 'qr.js'
  ]) assert.ok(exists(f), 'missing ' + f);
});

test('CA-2: no code points to the old copies inside game folders, and the copies are gone', () => {
  for (const f of ['baguncolandia/libs', 'batalha-naval/libs', 'batalha-naval/pertinho.js', 'batalha-naval/qr.js']) {
    assert.ok(!exists(f), f + ' should not exist anymore');
  }
  const old = /baguncolandia\/libs\/|batalha-naval\/libs\/|batalha-naval\/(pertinho|qr)\.js/;
  const skip = new Set(['.git', 'node_modules', 'motor-pixel', 'docs']);
  const bad = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = dir ? dir + '/' + e.name : e.name;
      if (e.isDirectory()) { if (!skip.has(e.name)) walk(rel); continue; }
      if (!/\.(js|mjs|html|json|css|webmanifest|yml)$/.test(e.name) || rel === 'teste/libs-comum.test.js') continue;
      if (old.test(fs.readFileSync(path.join(root, rel), 'utf8'))) bad.push(rel);
    }
  })('');
  assert.deepEqual(bad, [], 'old paths still used in: ' + bad.join(', '));
});

test('CA-3: every ../libs/ file a game keeps on the device exists', () => {
  for (const g of fs.readdirSync(root)) {
    const sw = path.join(root, g, 'sw.js');
    if (!fs.existsSync(sw)) continue;
    for (const m of fs.readFileSync(sw, 'utf8').matchAll(/'\.\.\/((?:libs\/[^']+)|pertinho\.js|qr\.js)'/g)) {
      assert.ok(exists(m[1]), g + '/sw.js lists missing ' + m[1]);
    }
  }
});
