// The skeleton of the painted character without a browser: only the numbers (pose, body).
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { Math, Object, Set, Map, Float32Array, Uint32Array, Uint16Array, Array }; box.globalThis = box;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', 'painted-rig.js'), 'utf8'), box);
module.exports = box.PaintedRig;
