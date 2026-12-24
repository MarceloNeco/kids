// The goal of each mode: juice (slice) and bowling pins (balls). Spec: docs/specs/baguncolandia-objetivos.md
const test = require('node:test'), assert = require('node:assert/strict'), B = require('../jogo.js');
const FIGS = [{ id: 'melancia', papel: 'fruta', raio: 48 }, { id: 'donut', papel: 'doce', raio: 40 }, { id: 'pimentao', papel: 'vilao', raio: 44 }, { id: 'coelho', papel: 'bicho', raio: 40, tam: 100 }, { id: 'bola', papel: 'bola', raio: 34 }];
const match = (o) => { const p = B.criarPartida(Object.assign({ modo: 'corta', jogadores: 1, duracao: 0, dificuldade: 'normal', figuras: FIGS, aleatorio: () => 0.5 }, o)); p.comecar(); return p; };
const pts = (p, j) => p.estado().jogadores[j || 0].pontos, goal = (p, j) => p.estado().goals[j || 0];
let clock = 0;
function slice(p, j, fig) { const r = p.estado().jogadores[j || 0].raia, c = p.lancar({ fig: fig || 'melancia', x: r.x + r.w / 2, y: 300, j: j || 0 }, j || 0); clock += 1000; p.movimento(j || 0, [[0.5, 300 / r.h, 100]], clock); return c; }
const wait = (p, ms) => { for (let t = 0; t < ms; t += 50) p.avancar(50); };

test('CA-1: 8 cuts make a glass of juice, +30', () => {
  const p = match(); for (let i = 0; i < 7; i++) slice(p, 0, i % 2 ? 'donut' : 'melancia');
  assert.equal(goal(p).n, 7); assert.equal(goal(p).done, 0); p.eventos(); slice(p); const before = pts(p);
  assert.equal(goal(p).phase, 'mix'); wait(p, 1500);
  assert.equal(goal(p).done, 1); assert.equal(goal(p).n, 0); assert.equal(pts(p) - before, 30); assert.ok(p.eventos().some(e => e.t === 'juice' && e.j === 0 && e.pontos === 30));
});
test('CA-2: what is cut while it blends goes into the next one', () => { const p = match(); for (let i = 0; i < 8; i++) slice(p); slice(p); slice(p); assert.equal(goal(p).n, 8); wait(p, 1500); assert.equal(goal(p).n, 2); });
test('CA-3: a villain does not change the juice', () => { const p = match(); slice(p); slice(p, 0, 'pimentao'); assert.equal(goal(p).n, 1); });
function roll(p, j, touched) { const g = goal(p, j), pin = g.pins.find(k => k.up); const c = p.lancar({ fig: 'bola', x: pin.x + 90, y: pin.y - 40, vx: -600, vy: 0, j: j || 0, estilo: 'quica' }, j || 0); if (touched) { c.touched = 1; c.knocked = 0; } return c; }
test('CA-4: only a ball somebody touched knocks a pin, +5', () => {
  const p = match({ modo: 'bolas' }), up = () => goal(p).pins.filter(k => k.up).length; assert.equal(up(), 6); const before = pts(p);
  roll(p, 0, false); wait(p, 300); assert.equal(up(), 6); roll(p, 0, true); wait(p, 300); assert.ok(up() < 6); assert.equal(pts(p) - before, (6 - up()) * 5);
});
test('CA-4: touching a ball marks it, for the child', () => { const p = match({ modo: 'bolas' }), c = p.lancar({ fig: 'bola', x: 640, y: 300, j: 0, estilo: 'quica' }, 0); p.movimento(0, [[0.5, 300 / 720, 100]], clock += 1000); assert.ok(c.touched); });
test('CA-5: all six down is a strike, +30, and they stand up again', () => {
  const p = match({ modo: 'bolas' }); let n = 0; while (goal(p).done === 0 && n++ < 40) { roll(p, 0, true); wait(p, 200); }
  assert.equal(goal(p).done, 1); assert.ok(p.eventos().some(e => e.t === 'strike' && e.pontos === 30)); p.estado().coisas.forEach(c => { c.morta = true; }); wait(p, 1700); assert.equal(goal(p).pins.filter(k => k.up).length, 6);
});
test('CA-6: two players, each with their own', () => { const p = match({ jogadores: 2 }); slice(p, 1); assert.equal(goal(p, 0).n, 0); assert.equal(goal(p, 1).n, 1); const q = match({ modo: 'bolas', jogadores: 2 }); roll(q, 0, true); wait(q, 300); assert.ok(goal(q, 0).pins.some(k => !k.up)); assert.ok(goal(q, 1).pins.every(k => k.up)); });
test('CA-7: total mayhem keeps the juice level when its part comes back', () => { const p = match({ modo: 'mistura' }); slice(p); slice(p); const kinds = [], n = []; for (let k = 0; k < 5; k++) { kinds.push(p.estado().goals && goal(p).kind); if (kinds[k] === 'juice') n.push(goal(p).n); while (p.estado().tempo < (k + 1) * 20000) p.avancar(100); } assert.deepEqual(kinds, ['juice', null, null, null, 'pins']); assert.equal(p.estado().modo, 'corta'); assert.equal(goal(p).n, 2); });
test('CA-8: the other modes have none', () => { ['pega', 'chuta', 'pula'].forEach(m => assert.equal(match({ modo: m }).estado().goals, null)); });
test('RN-6: double points count for the juice', () => { const p = match({ figuras: FIGS.concat({ id: 'estrela', papel: 'poder', raio: 36, poder: 'x2' }) }); for (let i = 0; i < 8; i++) slice(p); slice(p, 0, 'estrela'); const before = pts(p); wait(p, 1500); assert.equal(pts(p) - before, 60); });
test('CA-10: touching balls without aiming gives 1 to 8 strikes a minute', () => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, all = [];
  [{ w: 1280, h: 720 }, { w: 720, h: 1356 }].forEach(stage => { for (let g = 0; g < 4; g++) { const p = match({ modo: 'bolas', aleatorio: rnd, stage }); let next = 0;
    for (let t = 0; t < 60000; t += 33) { p.avancar(33); if (t >= next) { next = t + 700; const b = p.estado().coisas.filter(c => c.papel === 'bola' && !c.morta), c = b[Math.floor(rnd() * b.length)]; if (c) p.movimento(0, [[(c.x + (rnd() - 0.5) * 50) / stage.w, (c.y + (rnd() - 0.5) * 50) / stage.h, 100]], clock += 700); } } all.push(goal(p).done); } });
  console.log('strikes', all.join()); assert.ok(all.every(n => n >= 1 && n <= 8), all.join());
});
