// The two QR codes of the host screen (spec docs/specs/modo-servidor.md, CA-4): what a phone reads is exactly the network. No browser.
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const root = path.join(__dirname, '../..');
const { wifiText } = require('../app/src/main/assets/host/wifi.js');
const qrcode = require(path.join(root, 'libs/qrcode.js')), jsQR = require(path.join(root, 'libs/jsQR.js'));

// draws the code as a picture and reads it back
function read(text) {
  const q = qrcode(0, 'M'); q.addData(text, 'Byte'); q.make();
  const n = q.getModuleCount(), k = 6, side = (n + 8) * k, px = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const r = Math.floor(y / k) - 4, c = Math.floor(x / k) - 4; if (r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c)) { const i = (y * side + x) * 4; px[i] = px[i + 1] = px[i + 2] = 0; } }
  const got = jsQR(px, side, side); return got && Buffer.from(got.binaryData).toString('utf8');
}
// as a phone takes it apart (the format of the "join a network" code: \ before \ ; , : ")
function join(t) { const m = /^WIFI:((?:\\.|[^\\])*);;$/.exec(t); assert.ok(m, t); const o = {}; m[1].split(/(?<!\\)(?:\\\\)*;/).length; let cur = '', key = null;
  for (let i = 0; i < m[1].length; i++) { const c = m[1][i]; if (c === '\\') { cur += m[1][++i]; } else if (c === ':' && key === null) { key = cur; cur = ''; } else if (c === ';') { o[key] = cur; key = null; cur = ''; } else cur += c; } o[key] = cur; return o; }

test('CA-4 the name and the password come out of the code exactly as they are, with accents and signs', () => {
  for (const [s, p] of [['AndroidShare_1234', 'abcd1234efgh'], ['Bolinho; do "Sítio"', 'pão\\de:queijo,;'], ['a:b', '12345678']]) {
    const t = read(wifiText(s, p)); assert.ok(t, 'the code was not read: ' + s);
    const o = join(t); assert.strictEqual(o.T, 'WPA'); assert.strictEqual(o.S, s); assert.strictEqual(o.P, p);
  }
});
