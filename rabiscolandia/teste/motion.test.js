// "Dar vida" (pure part): node --test rabiscolandia/teste/motion.test.js — spec docs/specs/dar-vida.md, CA-1 to CA-3
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../motion.js');

const box = { x: 1000, y: 1000, w: 300, h: 400 };
const corners = [[1000, 1000], [1300, 1000], [1000, 1400], [1300, 1400], [1150, 1200]];

test('CA-1: nine motions, each named in Portuguese, English and Spanish', () => {
  assert.deepEqual(M.MOTIONS.map(m => m.id), ['jump', 'dance', 'wave', 'spin', 'pulse', 'fly', 'swim', 'walk', 'jelly']);
  for (const m of M.MOTIONS) for (const k of ['icon', 'pt', 'en', 'es']) assert.ok(m[k], m.id + ' without ' + k);
});

test('CA-1: every motion moves the part, stays near it and is continuous', () => {
  for (const { id } of M.MOTIONS) {
    let far = 0, step = 0, before = null;
    for (let t = 0; t < 20; t += 1 / 60) {
      const now = corners.map(([x, y]) => M.map(id, x, y, box, t, 1));
      now.forEach(([x, y], i) => {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), id + ' invalid number');
        far = Math.max(far, Math.hypot(x - corners[i][0], y - corners[i][1]));
        if (before) step = Math.max(step, Math.hypot(x - before[i][0], y - before[i][1]));
      });
      before = now;
    }
    assert.ok(far > 12, id + ' hardly moves: ' + far);
    assert.ok(far < 700, id + ' runs away: ' + far);
    assert.ok(step < 60, id + ' jumps between frames: ' + step);
  }
});

test('CA-1: with amount 0 the part rests exactly where it was drawn', () => {
  for (const { id } of M.MOTIONS) for (const [x, y] of corners) {
    const p = M.map(id, x, y, box, 3.7, 0);
    assert.ok(Math.hypot(p[0] - x, p[1] - y) < 1e-6, id);
  }
});

function grid(rows) { const w = rows[0].length, ink = new Uint8Array(w * rows.length); rows.forEach((r, j) => [...r].forEach((c, i) => { ink[j * w + i] = c === '#' ? 1 : 0; })); return { ink, w, h: rows.length }; }

test('CA-2: separate ink becomes separate parts; what is inside a closed line stays with it', () => {
  const g = grid([
    '....................',
    '.#######............',
    '.#.....#......###...',
    '.#..#..#......###...',
    '.#.....#......###...',
    '.#######............',
    '....................']);
  const s = M.split(g.ink, g.w, g.h, 0, 24);
  assert.equal(s.count, 2);
  assert.equal(s.owner[3 * g.w + 4], s.owner[1 * g.w + 1], 'the eye goes with the face');
  assert.notEqual(s.owner[3 * g.w + 15], s.owner[1 * g.w + 1]);
});

test('CA-2: strokes that almost touch are the same part; too many parts are grouped', () => {
  const g = grid(['..........', '.###..###.', '..........']);
  assert.equal(M.split(g.ink, g.w, g.h, 0, 24).count, 2);
  assert.equal(M.split(g.ink, g.w, g.h, 1, 24).count, 1);
  const dots = grid(Array.from({ length: 41 }, (_, j) => Array.from({ length: 41 }, (_, i) => (i % 4 === 2 && j % 4 === 2 ? '#' : '.')).join('')));
  const many = M.split(dots.ink, dots.w, dots.h, 0, 24);
  assert.ok(many.count <= 24, 'got ' + many.count);
  dots.ink.forEach((v, i) => { if (v) assert.ok(many.owner[i] >= 0, 'ink without a part'); });
});

test('CA-2: the outline of a part contains its ink and not the neighbour', () => {
  const g = grid(['..........', '.###......', '.###...##.', '.###...##.', '..........']);
  const s = M.split(g.ink, g.w, g.h, 0, 24), a = s.owner[1 * g.w + 1], poly = M.contour(s.owner, a, g.w, g.h);
  assert.ok(M.inside(poly, 2.5, 2.5)); assert.ok(!M.inside(poly, 7.5, 2.5)); assert.ok(!M.inside(poly, 5.5, 2.5));
});

test('CA-3: a broken or old saved state opens without motion', () => {
  for (const bad of [undefined, null, 7, 'x', [], {}, { all: 'explode' }, { all: null, parts: 'no' }, { parts: [{ motion: 'nope', tap: [1, 2] }, { motion: 'jump' }, { motion: 'jump', tap: ['a', 1] }, { motion: 'jump', loop: [1, 2, 3] }] }]) assert.equal(M.readState(bad), null, JSON.stringify(bad));
  const ok = { all: 'magic', parts: [{ motion: 'wave', shapes: [3, 4] }, { motion: 'still', tap: [10, 20] }, { motion: 'spin', loop: [0, 0, 100, 0, 100, 100] }] };
  assert.deepEqual(M.readState(JSON.parse(JSON.stringify(ok))), ok);
});

test('magic gives different motions and always the same ones for the same drawing', () => {
  const area = { x: 0, y: 0, w: 1000, h: 1000 }, parts = [{ x: 100, y: 500, w: 300, h: 400 }, { x: 600, y: 700, w: 120, h: 120 }, { x: 700, y: 80, w: 130, h: 130 }, { x: 200, y: 90, w: 220, h: 90 }];
  const a = M.magic(parts, area), b = M.magic(parts, area);
  assert.deepEqual(a, b); assert.equal(a.length, 4); assert.ok(new Set(a).size >= 3, a.join());
  for (const m of a) assert.ok(M.MOTIONS.some(x => x.id === m));
});
